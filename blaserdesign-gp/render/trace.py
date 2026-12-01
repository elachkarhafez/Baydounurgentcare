"""Trace Blaser Design Group's engraved card logo into SVG parts.
Source: render/srcimg/logo-card.png, a 4x close-up screenshot of the logo image on
The Hill Association member directory (thehillgp.org/members, Blaser Design Group entry), 1 Dec 2026.
The source is small (about 240px wide), so it is upscaled and smoothed before potrace.
Outputs parts.json (paths in a 0 0 W H viewBox) and debug.png."""
import cv2, numpy as np, subprocess, json, re, os, tempfile
H0 = os.path.dirname(os.path.abspath(__file__))
src = cv2.imread(os.path.join(H0, 'srcimg/logo-card.png'), cv2.IMREAD_GRAYSCALE)
UP = 3
g = cv2.resize(src, None, fx=UP, fy=UP, interpolation=cv2.INTER_CUBIC)
g = cv2.bilateralFilter(g, 9, 40, 9)
g = cv2.GaussianBlur(g, (3, 3), 0)
ink = (g < 125).astype(np.uint8)
txt = (g < 192).astype(np.uint8)
ink[:12*UP, :] = 0; ink[-12*UP:, :] = 0; ink[:, :12*UP] = 0; ink[:, -12*UP:] = 0   # drop card border
h, w = ink.shape
def region(y0, y1, x0, x1, src_=None):
    src_ = ink if src_ is None else src_
    m = np.zeros_like(ink); m[y0*UP:y1*UP, x0*UP:x1*UP] = src_[y0*UP:y1*UP, x0*UP:x1*UP]; return m
def trace(mask):
    with tempfile.TemporaryDirectory() as t:
        pbm = os.path.join(t, 'm.pbm'); out = os.path.join(t, 'm.svg')
        cv2.imwrite(pbm.replace('.pbm', '.png'), (1 - mask) * 255)
        subprocess.run(['convert', pbm.replace('.pbm', '.png'), pbm], check=False) if False else None
        # write PBM directly (P4)
        rows = np.packbits(mask.astype(np.uint8), axis=1)
        with open(pbm, 'wb') as f: f.write(b'P4\n%d %d\n' % (w, h)); f.write(rows.tobytes())
        subprocess.run(['potrace', pbm, '-s', '--flat', '-t', '6', '-a', '1.1', '-O', '0.4', '-o', out], check=True)
        s = open(out).read()
    tr = re.search(r'transform="([^"]+)"', s).group(1)
    ds = re.findall(r'<path d="([^"]+)"', s)
    return {'transform': tr, 'd': ' '.join(ds)}
parts = {}
# emblem split by x: left lion, topiary+urn, right lion
emb = region(60, 365, 230, 750)
n, lab, st, _ = cv2.connectedComponentsWithStats(emb, 8)
lionL = np.zeros_like(ink); lionR = np.zeros_like(ink); tree = np.zeros_like(ink); urn = np.zeros_like(ink)
for i in range(1, n):
    x, y, ww, hh, a = st[i]
    if a < 6: continue
    cx = (x + ww / 2) / UP; cy = (y + hh / 2) / UP
    m = (lab == i).astype(np.uint8)
    if cx < 420: lionL |= m
    elif cx > 565: lionR |= m
    elif cy > 285: urn |= m
    else: tree |= m
# urn and stem can touch the lower ball: split tree/urn at y=280 within the middle column
mid = lionL * 0
both = tree | urn
tree = both.copy(); tree[280*UP:, :] = 0
urn = both.copy(); urn[:280*UP, :] = 0
def outer(m):
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    o = np.zeros_like(m); big = [c for c in cs if cv2.contourArea(c) > 400 * UP * UP]
    cv2.drawContours(o, big, -1, 1, -1); return o
for k, m in [('lionL', lionL), ('lionR', lionR), ('tree', tree), ('urn', urn)]:
    parts[k] = trace(m); parts[k]['outline'] = trace(outer(m))['d']
# wordmark letters, one path each, left to right
wm = region(388, 448, 80, 900, txt)
# letters: split the wordmark at empty columns (gaps between letters)
col = wm.sum(0) > 0
spans = []; x = 0
while x < w:
    if col[x]:
        x0 = x
        while x < w and col[x]: x += 1
        spans.append([x0, x])
    x += 1
merged = []
for a, b in spans:
    if merged and a - merged[-1][1] < 2 * UP: merged[-1][1] = b
    else: merged.append([a, b])
letters = []
for a, b in merged:
    m = np.zeros_like(wm); m[:, a:b] = wm[:, a:b]
    if m.sum() < 30 * UP * UP: continue
    t = trace(m); t['x'] = int(a / UP); letters.append(t)
parts['letters'] = letters
parts['tagline'] = trace(region(455, 492, 50, 920, txt))
parts['rule'] = trace(region(518, 545, 100, 870))
parts['viewBox'] = [0, 0, w, h]
json.dump(parts, open(os.path.join(H0, 'parts.json'), 'w'))
dbg = cv2.cvtColor(src, cv2.COLOR_GRAY2BGR); dbg = cv2.resize(dbg, (w, h))
for m, c in [(lionL, (0, 0, 255)), (lionR, (255, 0, 0)), (tree, (0, 160, 0)), (urn, (0, 160, 255))]:
    dbg[m > 0] = c
cv2.imwrite(os.path.join(H0, 'debug.png'), cv2.resize(dbg, None, fx=.5, fy=.5))
print('letters', len(letters), 'size', w, h)
