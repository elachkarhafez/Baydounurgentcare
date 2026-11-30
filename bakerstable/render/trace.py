"""Trace The Bakers Table's logo into separate SVG parts for the sign, the nav, the favicon and the og card.
Sources (both theirs, both public):
  srcimg/avatar-screenshot.png  their profile picture (the illustrated woman in the white blazer sipping from a cup), cropped
                                from the user's screenshot of @thebakrstable (270 px, the largest copy we have; the public
                                embed only serves it at 150 px = srcimg/avatar-150.jpg)
  srcimg/cart-frame-25s.jpg     a frame at 25.4 s of their cart reel (instagram.com/p/DgWZyr6g4eB, a collab with
                                @_coffeetalks): the "The Bakers Table" script vinyl on the front of their white cart,
                                shot square on. It is their real signage, so the wordmark is traced from it, never set.
The lockup puts her on the left and the cart script on the right, in one 1000 x 700 coordinate space.
Parts:
  blazer, blazersh, shirt     the white blazer (light grey), its shadow tones, the white shirt inside it
  skin, hair, band, shades    face/neck/hand, blonde hair, black headband, brows + sunglasses
  cup                         the white cup at her lips
  The, Bakers, Table          the cart script, one part per word (each word is one connected stroke group)
  meta.lines                  skeleton centrelines of the three words (for writing them in light) and the woman's
                              part contours (for drawing her as one line, like their line-art highlight covers)
Usage: /usr/bin/python3 -I trace.py   (cv2, numpy, scikit-image, potrace CLI). Writes parts.json + debug.png."""
import os, json, re, subprocess, tempfile
import cv2, numpy as np
from skimage.morphology import skeletonize

HERE = os.path.dirname(os.path.abspath(__file__))
LW, LH = 1000, 700

def disk(r): return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
def close(m, r): return cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, disk(r)).astype(bool)
def opn(m, r): return cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, disk(r)).astype(bool)
def dil(m, r): return cv2.dilate(m.astype(np.uint8), disk(r)).astype(bool)
def ero(m, r): return cv2.erode(m.astype(np.uint8), disk(r)).astype(bool)
def fill_holes(m, max_area=1e12):
    inv = (~m).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(inv, 4); out = m.copy(); H, W = m.shape
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < max_area and x > 0 and y > 0 and x + w < W and y + h < H: out[lab == i] = True
    return out
def biggest(m, k=1):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), 8)
    if n <= 1: return m
    idx = np.argsort(-st[1:, 4])[:k] + 1
    return np.isin(lab, idx)
def drop_small(m, a):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), 8); out = np.zeros_like(m)
    for i in range(1, n):
        if st[i][4] >= a: out[lab == i] = True
    return out

# ---------------------------------------------------------------- the woman (avatar), worked at 6x
S1 = 6
av = cv2.imread(os.path.join(HERE, 'srcimg/avatar-screenshot.png'))
# their thin lockup lettering sits over the blazer: paint it out first (it is replaced by the cart script)
g0 = cv2.cvtColor(av, cv2.COLOR_BGR2GRAY)
let = np.zeros_like(g0, bool); let[165:228, 50:222] = True
letm = (let & (g0 < 185)).astype(np.uint8) * 255
letm = cv2.dilate(letm, disk(1))
av = cv2.inpaint(av, letm, 4, cv2.INPAINT_TELEA)
img = cv2.resize(av, None, fx=S1, fy=S1, interpolation=cv2.INTER_CUBIC)
img = cv2.bilateralFilter(img, 11, 30, 11)
H1, W1 = img.shape[:2]
yy, xx = np.mgrid[0:H1, 0:W1]
o1 = lambda v: int(round(v * S1))
circle = ((xx - 135 * S1) ** 2 + (yy - 128 * S1) ** 2) < (124 * S1) ** 2
PAL = {'white': '#fcfcfc', 'g1': '#e9e9eb', 'g2': '#dddcdc', 'g3': '#cecfd0', 'g4': '#b9b9ba', 'skin': '#be9078', 'skind': '#a87a63',
       'hair': '#cfc2b0', 'hairl': '#e3dccb', 'band': '#0f0d0c', 'shade': '#3c2f26', 'line': '#999897'}
names = list(PAL)
cols = np.array([[int(PAL[n][5:7], 16), int(PAL[n][3:5], 16), int(PAL[n][1:3], 16)] for n in names], np.float32)
lab_img = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)
lab_pal = cv2.cvtColor(cols.reshape(1, -1, 3).astype(np.uint8), cv2.COLOR_BGR2LAB).reshape(-1, 3).astype(np.float32)
L = (((lab_img[:, :, None, :] - lab_pal[None, None, :, :]) ** 2).sum(-1)).argmin(-1)
M = {n: (L == i) & circle for i, n in enumerate(names)}
def box(x0, y0, x1, y1): return (xx >= o1(x0)) & (xx < o1(x1)) & (yy >= o1(y0)) & (yy < o1(y1))
if os.environ.get('PROBE'):
    vis = np.zeros((H1, W1, 3), np.uint8)
    for i, n in enumerate(names): vis[L == i] = cols[i]
    cv2.imwrite(os.environ['PROBE'], vis); raise SystemExit
TABLE_Y = 236                                                      # she is cut off by the table edge here
body = circle & (yy < o1(TABLE_Y))
band = biggest(opn(close(M['band'] & box(95, 15, 185, 85), 2), 2))
shade = drop_small(opn(M['shade'] & box(110, 60, 180, 100) & ~band, 1), 40 * S1)
skin = (M['skin'] | M['skind']) & body
skin = drop_small(fill_holes(close(skin, 3), 60 * S1 * S1) & ~shade, 300 * S1)
hair = (M['hair'] | M['hairl']) & box(80, 20, 200, 135) & ~skin & ~band
hair = biggest(opn(close(hair, 3), 2), 2)
head = close(band | hair | skin | shade, 3)
cup = fill_holes(head & box(115, 70, 175, 125), 2000 * S1 * S1) & ~head
cup = biggest(opn(cup | (M['white'] & box(140, 84, 166, 118) & dil(head, 4)), 2))
cup = fill_holes(close(cup, 2)) & ~skin
blaz = (M['g1'] | M['g2'] | M['g3'] | M['g4'] | M['line']) & body & (yy > o1(112)) & ~skin & ~hair
blaz = drop_small(opn(close(blaz, 3), 2), 400 * S1 * S1)
fig = fill_holes(close(blaz | skin | hair, 14)) & body & (yy > o1(112))
shirt = opn((M['g1'] | M['white']) & fig & ~skin & ~hair, 3)
shirt = drop_small(fill_holes(close(shirt, 2), 30 * S1 * S1), 60 * S1 * S1)
# the source is only 270 px: soften the fabric masks so they trace as calm shapes, not posterised blotches
soft = lambda m, s: cv2.GaussianBlur(m.astype(np.float32), (0, 0), s * S1) > .5
fig = soft(fig, 1.2) & body
shirt = drop_small(soft(shirt, 2.2) & fig, 50 * S1 * S1)
blaz = fig & ~skin & ~hair & ~shirt
blazsh = drop_small(soft(opn((M['g3'] | M['g4']) & blaz, 2), 2.6) & blaz, 45 * S1 * S1)  # the blazer itself is g2; g1 is the shirt
hair = soft(hair, .8) & ~skin
W_PARTS = {'blazer': ('blazer', blaz), 'blazersh': ('blazersh', blazsh), 'shirt': ('shirt', shirt), 'hair': ('hair', hair),
           'skin': ('skin', skin), 'band': ('band', band), 'shades': ('shades', shade), 'cup': ('cup', cup)}
# woman source box -> lockup
WX0, WY0, WS = 52, 16, 3.0                                       # lockup = (src - WX0/WY0) * WS
# ---------------------------------------------------------------- the cart script, worked at 3x
S2 = 3
cart = cv2.imread(os.path.join(HERE, 'srcimg/cart-frame-25s.jpg'))[40:640, 0:560]
c2 = cv2.resize(cart, None, fx=S2, fy=S2, interpolation=cv2.INTER_CUBIC)
c2 = cv2.bilateralFilter(c2, 9, 26, 9)
gray = cv2.cvtColor(c2, cv2.COLOR_BGR2GRAY)
bg = cv2.GaussianBlur(cv2.dilate(gray, disk(14 * S2)), (0, 0), 20 * S2).astype(np.float32)   # the cart's shading, letters removed
norm = np.clip(gray.astype(np.float32) / np.maximum(bg, 1) * 200, 0, 255)
ink = norm < 125
ink = drop_small(opn(close(ink, 1), 1), 500)
ink[:62 * S2, :125 * S2] = False                                 # the cart's top edge (left of the T)
n, labi, st, cen = cv2.connectedComponentsWithStats(ink.astype(np.uint8), 8)
words = {'The': np.zeros_like(ink), 'Bakers': np.zeros_like(ink), 'Table': np.zeros_like(ink)}
for i in range(1, n):
    cy = cen[i][1] / S2
    if st[i][4] < 80 * S2 * S2: continue                                                            # specks
    if st[i][1] < 70 * S2 and st[i][3] < st[i][2] * .2: print('drop edge', st[i][:4] // S2); continue   # the cart's top edge
    w = 'The' if cy < 180 else ('Bakers' if cy < 385 else 'Table')
    words[w] |= labi == i
    print('ink comp', i, w, st[i][:4] // S2, st[i][4] // (S2 * S2))
CX, CY, CS = 452, 58, 0.97                                       # lockup = src * CS + (CX, CY)
# ---------------------------------------------------------------- tracing
def trace(mask, sc, ox, oy, turd=2):
    with tempfile.TemporaryDirectory() as td:
        pbm, svg = os.path.join(td, 'm.pbm'), os.path.join(td, 'm.svg')
        cv2.imwrite(pbm, np.where(mask, 0, 255).astype(np.uint8))
        subprocess.run(['potrace', '-s', '-t', str(turd), '-a', '1.1', '-O', '0.5', '-o', svg, pbm], check=True)
        t = open(svg).read()
    tx, ty, sx, sy = map(float, re.search(r'translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)', t).groups())
    out = []
    for dd in re.findall(r' d="([^"]+)"', t):
        toks = re.findall(r'[MmLlCcZz]|-?\d+(?:\.\d+)?', dd); res_, cmd, nums = [], None, []
        def flush():
            if cmd is None: return
            if cmd == 'M': pts = [f'{(tx + sx * nums[j]) * sc + ox:.1f} {(ty + sy * nums[j + 1]) * sc + oy:.1f}' for j in range(0, len(nums), 2)]
            else: pts = [f'{sx * nums[j] * sc:.1f} {sy * nums[j + 1] * sc:.1f}' for j in range(0, len(nums), 2)]
            res_.append(cmd + ' '.join(pts))
        for tk in toks:
            if tk in 'MmLlCcZz':
                flush(); cmd, nums = tk, []
                if tk in 'Zz': res_.append('z'); cmd = None
            else: nums.append(float(tk))
        flush(); out.append(''.join(res_))
    return re.sub(r'(?<=\d)\.0(?=[ a-zA-Z-]|$)', '', ''.join(out)).replace(' -', '-')

def polylines(m, S, sc, ox, oy, minlen=10):
    sk = skeletonize(ero(m, 1))
    pts = set(zip(*np.nonzero(sk)))
    nb = lambda p: [(p[0] + dy, p[1] + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy or dx) and (p[0] + dy, p[1] + dx) in pts]
    deg = {p: len(nb(p)) for p in pts}; nodes = {p for p in pts if deg[p] != 2}
    seen = set(); lines = []
    def walk(a, b):
        line = [a, b]; seen.add(frozenset((a, b))); prev, cur = a, b
        while cur not in nodes:
            nxt = [q for q in nb(cur) if q != prev and frozenset((cur, q)) not in seen]
            if not nxt: break
            q = nxt[0]; seen.add(frozenset((cur, q))); prev, cur = cur, q; line.append(cur)
        return line
    for a in sorted(nodes, key=lambda p: (p[1], p[0])):
        for b in nb(a):
            if frozenset((a, b)) not in seen: lines.append(walk(a, b))
    rest = [p for p in pts if not any(frozenset((p, q)) in seen for q in nb(p))]
    while rest:
        p = rest[0]; q = nb(p)
        if not q: rest = rest[1:]; continue
        lines.append(walk(p, q[0])); rest = [p for p in pts if not any(frozenset((p, q)) in seen for q in nb(p))]
    dtm = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5)
    out = []
    for ln_ in lines:
        if len(ln_) < minlen * S: continue
        arr = np.array([[p[1], p[0]] for p in ln_], np.float32).reshape(-1, 1, 2)
        ap = cv2.approxPolyDP(arr, 0.6 * S, False).reshape(-1, 2)
        out.append([[round(float(x) * sc + ox, 1), round(float(y) * sc + oy, 1)] for x, y in ap])
    out.sort(key=lambda l: -len(l))
    width = float(np.percentile(dtm[sk], 90)) * 2 * sc if sk.any() else 6
    return out, round(width, 1)

def contours(m, S, sc, ox, oy, minlen=12):
    cs, _ = cv2.findContours(m.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    out = []
    for c in cs:
        if cv2.arcLength(c, True) < minlen * S: continue
        ap = cv2.approxPolyDP(c, 0.7 * S, True).reshape(-1, 2)
        pl = [[round(float(x) * sc + ox, 1), round(float(y) * sc + oy, 1)] for x, y in ap]
        pl.append(pl[0]); out.append(pl)
    return out

res, meta = {}, {'lines': {}, 'outline': {}}
wsc, wox, woy = WS / S1, -WX0 * WS, -WY0 * WS
for n, (c, m) in W_PARTS.items():
    if m.sum() < 50: print('empty', n); continue
    ys, xs = np.nonzero(m)
    res[n] = {'c': c, 'd': trace(m, wsc, wox, woy, 8 if n in ('blazersh', 'shirt') else 4),
              'box': [round(xs.min() * wsc + wox, 1), round(ys.min() * wsc + woy, 1), round(xs.max() * wsc + wox, 1), round(ys.max() * wsc + woy, 1)]}
    print('part', n, int(m.sum()) // (S1 * S1))
for n in ['band', 'hair', 'skin', 'shades', 'cup', 'blazer', 'shirt']:
    if n in W_PARTS: meta['outline'][n] = contours(W_PARTS[n][1], S1, wsc, wox, woy, 6 if n in ('shades', 'cup') else 14)
csc, cox, coy = CS / S2, CX, CY
for n, m in words.items():
    ys, xs = np.nonzero(m)
    res[n] = {'c': 'ink', 'd': trace(m, csc, cox, coy, 6), 'box': [round(xs.min() * csc + cox, 1), round(ys.min() * csc + coy, 1), round(xs.max() * csc + cox, 1), round(ys.max() * csc + coy, 1)]}
    ls, w = polylines(m, S2, csc, cox, coy); meta['lines'][n] = {'w': w, 'p': ls}
    print('word', n, 'strokes', len(ls), 'w', w)
# where the cup's lip is (for the steam)
ys, xs = np.nonzero(cup)
meta['cupTop'] = [round(float(np.median(xs[ys < ys.min() + 4 * S1])) * wsc + wox, 1), round(ys.min() * wsc + woy, 1)]
meta['tableY'] = round(TABLE_Y * S1 * wsc + woy, 1)
# sampled colours (median of each part in the source)
cs = {}
orig = cv2.resize(av, None, fx=S1, fy=S1, interpolation=cv2.INTER_NEAREST)
for n, (c, m) in W_PARTS.items():
    mm = ero(m, 2)
    if mm.any(): b, g, r = np.median(orig[mm], 0); cs[n] = '#%02x%02x%02x' % (int(r), int(g), int(b))
corig = cv2.resize(cart, None, fx=S2, fy=S2, interpolation=cv2.INTER_NEAREST)
allink = ero(words['The'] | words['Bakers'] | words['Table'], 2)
b, g, r = np.median(corig[allink], 0); cs['ink'] = '#%02x%02x%02x' % (int(r), int(g), int(b))
b, g, r = np.median(corig[~dil(allink, 8)], 0); cs['cart'] = '#%02x%02x%02x' % (int(r), int(g), int(b))
print('colours', cs); meta['colours'] = cs; meta['size'] = [LW, LH]
res['_meta'] = meta
json.dump(res, open(os.path.join(HERE, 'parts.json'), 'w'))
# debug: every part filled in a flat colour + the centrelines in green
dbg = np.full((LH, LW, 3), 140, np.uint8)
pc = {'blazer': (220, 220, 222), 'blazersh': (190, 190, 196), 'shirt': (255, 255, 255), 'hair': (176, 194, 207), 'skin': (120, 144, 190),
      'band': (12, 13, 15), 'shades': (38, 47, 60), 'cup': (250, 250, 240)}
def paint(m, S, sc, ox, oy, col):
    M2 = cv2.warpAffine(m.astype(np.uint8) * 255, np.float32([[sc, 0, ox], [0, sc, oy]]), (LW, LH)) > 127
    dbg[M2] = col
for n, (c, m) in W_PARTS.items(): paint(m, S1, wsc, wox, woy, pc[n])
for n, m in words.items(): paint(m, S2, csc, cox, coy, (40, 30, 60))
for n, v in meta['lines'].items():
    for ln_ in v['p']: cv2.polylines(dbg, [np.array(ln_, np.int32)], False, (0, 200, 0), 2)
for n, v in meta['outline'].items():
    for ln_ in v: cv2.polylines(dbg, [np.array(ln_, np.int32)], False, (0, 0, 255), 1)
cv2.circle(dbg, tuple(int(v) for v in meta['cupTop']), 6, (255, 0, 255), -1)
cv2.imwrite(os.path.join(HERE, 'debug.png'), dbg)
print(len(res) - 1, 'parts', sum(len(v['d']) for k, v in res.items() if k != '_meta') // 1024, 'KB')
