"""Trace the Dollar Value Plus sign into SVG parts.
Source: render/srcimg/sign.png, a close-up of the storefront photo on the Google Maps listing for
Dollar Value Plus, 14681 Telegraph Rd (Heritage Plaza), captured 2026-12-01.
Splits the sign by colour (k-means in LAB): red DOLLAR faces, green Value faces, the four white
chips and their lettering (LOTTO, TOBACCO, PERFUME, PLUS+). Each letter is traced on its own
with potrace so the opening can draw and light them one by one. Writes render/parts.json + debug.png.
Run: python3 -I render/trace.py <site dir>
"""
import sys, os, json, subprocess, tempfile, re
import cv2, numpy as np
D = sys.argv[1]
src = cv2.imread(os.path.join(D, 'render/srcimg/sign.png'))
SC = 3
im = cv2.resize(src, None, fx=SC, fy=SC, interpolation=cv2.INTER_CUBIC)
im = cv2.bilateralFilter(im, 9, 40, 9)
H, W = im.shape[:2]
lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
# palette centres from k-means on the original (see km.png)
P = {'white': '#cad2dc', 'navy': '#1d3461', 'green': '#006551', 'dark': '#3d4446', 'red': '#7d0e2d',
     'grey': '#737578', 'deep': '#0a1730', 'orange': '#a6433a', 'silver': '#9ba3ad'}
def hex2lab(h):
    b = np.uint8([[[int(h[5:7], 16), int(h[3:5], 16), int(h[1:3], 16)]]])
    return cv2.cvtColor(b, cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
names = list(P); C = np.stack([hex2lab(P[n]) for n in names])
dist = ((lab[:, :, None, :] - C[None, None]) ** 2).sum(-1)
L = dist.argmin(-1)
m = lambda *ns: np.isin(L, [names.index(n) for n in ns]).astype(np.uint8)
k3 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
def clean(x, sig=6):
    x = cv2.morphologyEx(cv2.morphologyEx(x, cv2.MORPH_OPEN, k3), cv2.MORPH_CLOSE, k3)
    # smooth the photo's ragged edges: blur the mask and re-threshold at half
    return (cv2.GaussianBlur(x.astype(np.float32), (0, 0), sig) > 0.5).astype(np.uint8)
split = int(228 * SC)  # top band = channel letters, below = chips

def trace(mask, minarea=400):
    """connected components -> list of (bbox, path d in image px)"""
    n, lab_, st, _ = cv2.connectedComponentsWithStats(mask, 8)
    out = []
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < minarea: continue
        comp = (lab_ == i).astype(np.uint8)
        # fill tiny pinholes only
        out.append(((x, y, w, h), potrace(comp)))
    out.sort(key=lambda t: t[0][0])
    return out

def potrace(comp):
    with tempfile.TemporaryDirectory() as td:
        pbm = os.path.join(td, 'a.pbm'); svg = os.path.join(td, 'a.svg')
        img = (1 - comp) * 255
        cv2.imwrite(pbm, img.astype(np.uint8))
        subprocess.run(['potrace', pbm, '-s', '--flat', '-t', '20', '-a', '1.25', '-O', '0.4', '-o', svg], check=True)
        s = open(svg).read()
    d = re.search(r'<path d="([^"]+)"', s, re.S).group(1)
    # potrace: transform translate(0,H) scale(0.1,-0.1); convert numbers to image px
    return xform(d, comp.shape[0])

def xform(d, h):
    toks = re.findall(r'[MmLlCcZz]|-?\d+(?:\.\d+)?', d)
    out = []; cmd = None; buf = []; absx = absy = 0
    # potrace --flat uses absolute M then relative c/l; convert using scale 0.1 and flip
    res = []
    i = 0; cx = cy = 0; sx = sy = 0
    def P(x, y): return x * 0.1 / SC, (h - y * 0.1) / SC  # back to source px (unflip later via abs)
    while i < len(toks):
        t = toks[i]
        if t in 'MmLlCcZz':
            cmd = t; i += 1
            if t in 'Zz': res.append('Z'); cx, cy = sx, sy
            continue
        if cmd in 'Mm':
            x, y = float(toks[i]), float(toks[i + 1]); i += 2
            if cmd == 'm': x += cx; y += cy
            cx, cy = x, y; sx, sy = x, y
            res.append('M%.1f %.1f' % P(x, y)); cmd = 'l' if cmd == 'm' else 'L'
        elif cmd in 'Ll':
            x, y = float(toks[i]), float(toks[i + 1]); i += 2
            if cmd == 'l': x += cx; y += cy
            cx, cy = x, y; res.append('L%.1f %.1f' % P(x, y))
        elif cmd in 'Cc':
            v = [float(z) for z in toks[i:i + 6]]; i += 6
            if cmd == 'c': v = [v[0] + cx, v[1] + cy, v[2] + cx, v[3] + cy, v[4] + cx, v[5] + cy]
            cx, cy = v[4], v[5]
            a, b, c = P(v[0], v[1]), P(v[2], v[3]), P(v[4], v[5])
            res.append('C%.1f %.1f %.1f %.1f %.1f %.1f' % (a + b + c))
    return ''.join(res)

top = np.zeros_like(L, np.uint8); top[:split] = 1
red = clean(m('red') * top, 9); green = clean(m('green') * top, 9)
# white letter returns (sides) next to faces, for the 3D look
parts = {'w': W / SC, 'h': H / SC}
parts['dollar'] = [dict(b=[v / SC for v in bb], d=d) for bb, d in trace(red, 3000)]
parts['value'] = [dict(b=[v / SC for v in bb], d=d) for bb, d in trace(green, 3000)]
# chips: white boxes in lower band
bot = 1 - top
chipm = cv2.morphologyEx(m('white', 'silver') * bot, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_RECT, (61, 41)))
n, cl, st, _ = cv2.connectedComponentsWithStats(chipm, 8)
boxes = sorted([st[i][:4] for i in range(1, n) if st[i][4] > 20000 * SC], key=lambda b: b[0])
chips = []
for (x, y, w, h) in boxes:
    inset = np.zeros_like(L, np.uint8); inset[y + 6 * SC:y + h - 8 * SC, x + 6 * SC:x + w - 6 * SC] = 1
    txt = clean((1 - m('white', 'silver', 'grey')) * inset, 2.2)
    letters = [t for t in trace(txt, 600) if t[0][2] < 120 * SC]
    chips.append(dict(b=[x / SC, y / SC, w / SC, h / SC], letters=[dict(b=[v / SC for v in bb], d=d) for bb, d in letters]))
parts['chips'] = chips
json.dump(parts, open(os.path.join(D, 'render/parts.json'), 'w'))
# debug
dbg = np.full((H, W, 3), 255, np.uint8)
dbg[red > 0] = (45, 20, 200); dbg[green > 0] = (80, 140, 0)
for (x, y, w, h) in boxes: cv2.rectangle(dbg, (x, y), (x + w, y + h), (200, 0, 0), 6)
cv2.imwrite(os.path.join(D, 'render/debug.png'), cv2.resize(dbg, None, fx=1 / SC, fy=1 / SC))
print('dollar', len(parts['dollar']), 'value', len(parts['value']), 'chips', [len(c['letters']) for c in chips])
