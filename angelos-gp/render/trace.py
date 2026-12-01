"""Trace the Angelo's Fine Italian logo into SVG parts.

Source: angelos-gp/render/srcimg/logo.png, a 1496x803 capture of the logo file
"Asset 25@300x.png" on angelosfineitalian.com (Squarespace CDN), oxblood monoline
script "Angelo's" plus gold caps "FINE ITALIAN".

Outputs render/parts.json: script outline path (potrace), script centreline
segments (skeleton, for the pen-writing intro), gold letters (one path each),
stroke width, viewBox. Plus render/debug.png.
"""
import cv2, numpy as np, json, subprocess, tempfile, os, re
from skimage.morphology import skeletonize
H = os.path.dirname(os.path.abspath(__file__))
im = cv2.imread(os.path.join(H, 'srcimg/logo.png')).astype(np.int32)
h, w = im.shape[:2]
S = 3  # upscale
b, g, r = im[..., 0], im[..., 1], im[..., 2]
lum = (r + g + b) / 3
gold = ((r - b) > 45) & (lum < 200)
dark = (lum < 140) & ~gold
dark[-6:, :] = False; gold[-6:, :] = False; dark[:, -3:] = False
def up(m):
    m = cv2.resize(m.astype(np.uint8) * 255, (w * S, h * S), interpolation=cv2.INTER_CUBIC)
    m = cv2.GaussianBlur(m, (5, 5), 0)
    return m > 127
dark_u, gold_u = up(dark), up(gold)
dark_u = cv2.morphologyEx(dark_u.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
gold_u = cv2.morphologyEx(gold_u.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0

def potrace(mask):
    with tempfile.TemporaryDirectory() as t:
        p = os.path.join(t, 'm.pbm')
        cv2.imwrite(p, ((~mask) * 255).astype(np.uint8))
        subprocess.run(['potrace', p, '-s', '-o', os.path.join(t, 'o.svg'), '-t', '6', '-a', '1.0', '-O', '0.8', '-u', '2', '--flat'], check=True)
        s = open(os.path.join(t, 'o.svg')).read()
    tr = re.search(r'transform="([^"]+)"', s).group(1)
    ds = re.findall(r' d="([^"]+)"', s)
    return tr, ' '.join(ds)

# script outline
tr_dark, d_dark = potrace(dark_u)
# gold letters, one component per letter, sorted line then x
n, lab, st, _ = cv2.connectedComponentsWithStats(gold_u.astype(np.uint8))
letters = []
for i in range(1, n):
    x, y, ww, hh, a = st[i]
    if a < 400: continue
    letters.append((y > (h * S * 0.69), x, i))
letters.sort()
gold_paths = []
for line, x, i in letters:
    _, d = potrace(lab == i)
    gold_paths.append(d)
_, d_gold_all = potrace(gold_u)

# centreline of the script for the pen intro
dist = cv2.distanceTransform(dark_u.astype(np.uint8), cv2.DIST_L2, 5)
sk = skeletonize(dark_u)
sw = float(np.median(dist[sk]) * 2)
ys, xs = np.nonzero(sk)
pts = set(zip(xs.tolist(), ys.tolist()))
def nb(p):
    x, y = p
    return [(x + dx, y + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx or dy) and (x + dx, y + dy) in pts]
deg = {p: len(nb(p)) for p in pts}
nodes = {p for p in pts if deg[p] != 2}
seen_e = set(); segs = []
for s0 in nodes:
    for n1 in nb(s0):
        if (s0, n1) in seen_e: continue
        path = [s0, n1]; prev, cur = s0, n1
        while cur not in nodes:
            nx = [q for q in nb(cur) if q != prev and q not in path[-3:]]
            if not nx: break
            prev, cur = cur, nx[0]; path.append(cur)
        seen_e.add((s0, n1)); seen_e.add((path[-1], path[-2]))
        if len(path) > 12: segs.append(path)
# dedupe reversed duplicates
uniq = []; keys = set()
for p in segs:
    k = (min(p[0], p[-1]), max(p[0], p[-1]), len(p) // 4)
    if k in keys: continue
    keys.add(k); uniq.append(p)
def simp(p):
    a = np.array(p, np.float32).reshape(-1, 1, 2)
    a = cv2.approxPolyDP(a, 1.2, False).reshape(-1, 2)
    return a
out = []
for p in uniq:
    a = simp(p)
    if a[0][0] > a[-1][0]: a = a[::-1]  # write left to right
    L = float(np.sum(np.linalg.norm(np.diff(a, axis=0), axis=1)))
    d = 'M' + ' L'.join(f'{x/S:.1f} {y/S:.1f}' for x, y in a)
    out.append({'d': d, 'len': L / S, 'x': float(a[:, 0].min() / S)})
out.sort(key=lambda s: s['x'])
json.dump({'w': w, 'h': h, 'scale': S, 'stroke': sw / S, 'script_transform': tr_dark, 'script': d_dark,
           'gold_letters': gold_paths, 'gold_all': d_gold_all, 'pen': out}, open(os.path.join(H, 'parts.json'), 'w'))
dbg = np.full((h * S, w * S, 3), 255, np.uint8)
dbg[dark_u] = (200, 200, 230); dbg[gold_u] = (120, 190, 230)
for k, p in enumerate(uniq):
    c = tuple(int(v) for v in np.random.RandomState(k).randint(0, 200, 3))
    cv2.polylines(dbg, [np.array(p, np.int32)], False, c, 3)
cv2.imwrite(os.path.join(H, 'debug.png'), cv2.resize(dbg, (w, h)))
print('segments', len(out), 'stroke', sw / S, 'gold letters', len(gold_paths), 'transform', tr_dark)
