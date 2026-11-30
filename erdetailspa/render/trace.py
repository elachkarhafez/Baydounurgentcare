"""Traces the E&R DetailSpa badge into separate SVG parts for the opening and the live badge -> parts.json
(+ logo-traced.svg preview, trace-debug.png).

Source: srcimg/logo-from-profile-screenshot.png, the profile picture cropped out of the user's screenshot of
@e_rdetailspa (about 258px across, the largest public copy; the IG embed only serves 150px, and their TikTok
@erdetailspa still shows an older shower-head logo). Run: /usr/bin/python3 -I trace.py

1. Upscale 4x (Lanczos) and split the pixels: chrome (bright, low saturation) and blue (b well above r).
2. The ring is fitted, not traced: centre and radii come from the radial profile of the badge (r 122-128 px,
   centre 160,160), so it can be drawn as one clean stroke. Its colour runs blue at the top-left to chrome
   at the bottom like the logo.
3. Group the rest by position: car line (chrome + blue strokes above the letters), sparkle, E / & / R,
   the 9 DETAILSPA letters and the two blue rules beside them. Each part is potraced on its own, and the car
   line also gets skeleton centrelines so it can be drawn as a streak of light.
Coordinates are in source pixels of the screenshot crop."""
import os, json, subprocess, tempfile, re
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage.morphology import skeletonize

D = os.path.dirname(os.path.abspath(__file__)) + '/'
K = 4
CX, CY, R_IN, R_OUT, R_EDGE = 160.0, 160.0, 121.5, 128.0, 129.5
src = Image.open(D + 'srcimg/logo-from-profile-screenshot.png').convert('RGB')
W0, H0 = src.size
a = np.asarray(src.resize((W0 * K, H0 * K), Image.LANCZOS)).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
L = a.mean(-1); mx, mn = a.max(-1), a.min(-1)
sat = (mx - mn) / np.maximum(mx, 1)
H, W = L.shape
yy, xx = (np.mgrid[0:H, 0:W] + .5) / K
rr = np.hypot(xx - CX, yy - CY)
inside = rr < R_IN - 2.5
chrome = (L > 88) & (sat < .3) & inside
blue = (b > r + 38) & (b > 85) & inside
ink = chrome | blue
tmp = tempfile.mkdtemp()


def trace(mask, t=4, alpha=1.15):
    ys, xs = np.nonzero(mask)
    if not len(ys):
        return ''
    y0, y1, x0, x1 = ys.min() - 4, ys.max() + 5, xs.min() - 4, xs.max() + 5
    sub = mask[y0:y1, x0:x1]
    Image.fromarray(((~sub) * 255).astype(np.uint8)).save(tmp + '/c.pbm')
    subprocess.run(['potrace', tmp + '/c.pbm', '-s', '-a', str(alpha), '-O', '0.5', '-t', str(t), '-o', tmp + '/c.svg'], check=True)
    s = open(tmp + '/c.svg').read()
    tx, ty, sx, sy = map(float, re.search(r'translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)', s).groups())
    out = []
    for d in re.findall(r'<path d="([^"]+)"', s):
        o, pair, cmd = [], [], None
        for tok in re.findall(r'[a-zA-Z]|-?[\d.]+', d):
            if tok.isalpha():
                cmd = tok; o.append(tok); pair = []; continue
            pair.append(float(tok))
            if len(pair) == 2:
                x, y = pair
                if cmd.islower():
                    X, Y = sx * x / K, sy * y / K
                else:
                    X, Y = (tx + sx * x + x0) / K, (ty + sy * y + y0) / K
                o.append('%.2f %.2f' % (X, Y)); pair = []
        out.append(' '.join(o))
    return ' '.join(out)


def comps(mask, min_area=1.0):
    lab, n = nd.label(mask)
    res = []
    for i, sl in enumerate(nd.find_objects(lab)):
        m = lab == i + 1
        area = m.sum() / K / K
        if area < min_area:
            continue
        y0, y1, x0, x1 = sl[0].start / K, sl[0].stop / K, sl[1].start / K, sl[1].stop / K
        res.append({'m': m, 'box': [x0, y0, x1, y1], 'cx': (x0 + x1) / 2, 'cy': (y0 + y1) / 2, 'area': area})
    return res


parts = {}
debug = np.zeros((H, W, 3), np.uint8)
def add(name, mask, col, t=4, alpha=1.15, dbg=(255, 255, 255), sm=0):
    if sm:  # smooth the edge before tracing: the source is a 258px avatar, its letters wobble at 4x
        mask = nd.gaussian_filter(mask.astype(float), sm * K) > .5
    ys, xs = np.nonzero(mask)
    parts[name] = {'d': trace(mask, t, alpha), 'col': col,
                   'box': [round(xs.min() / K, 2), round(ys.min() / K, 2), round((xs.max() + 1) / K, 2), round((ys.max() + 1) / K, 2)]}
    debug[mask] = dbg

# ---- bands (source px) measured on the crop
CAR = (yy > 72) & (yy < 133)
LET = (yy >= 133) & (yy < 200)
DS = (yy >= 203) & (yy < 226)

# E & R: chrome letters (their dark bevel edges are blue-grey, so take chrome|blue, close, fill)
let = ink & LET & (xx > 34) & (xx < 290)
let = nd.binary_closing(let, iterations=K)
cs = [c for c in comps(let, 30)]
cs.sort(key=lambda c: c['cx'])
big = sorted(cs, key=lambda c: -c['area'])[:3]
big.sort(key=lambda c: c['cx'])
names = ['E', 'amp', 'R']
lm = {n: np.zeros_like(let) for n in names}
for n, c in zip(names, big):
    lm[n] |= c['m']
for c in cs:  # specks to the nearest letter
    if any(c is x for x in big):
        continue
    j = int(np.argmin([abs(c['cx'] - x['cx']) for x in big]))
    lm[names[j]] |= c['m']
for n in names:
    m = nd.binary_fill_holes(lm[n]) if n == 'E' else lm[n]
    if n != 'E':  # keep & and R counters, fill only pin holes
        holes = nd.binary_fill_holes(m) & ~m
        hl, hn = nd.label(holes)
        if hn:
            sz = nd.sum(holes, hl, range(1, hn + 1)) / K / K
            m = m | np.isin(hl, np.nonzero(sz < 12)[0] + 1)
    m = nd.binary_opening(m, iterations=1)
    add(n, m, 'chrome', 6, 1.0, (230, 230, 235), .55)

# DETAILSPA letters (chrome) and the blue rules either side
ds = chrome & DS
ds = nd.binary_closing(ds, iterations=1)
dcs = [c for c in comps(ds, 4) if (c['box'][3] - c['box'][1]) > 6]
dcs.sort(key=lambda c: c['cx'])
print('DETAILSPA comps', len(dcs), [round(c['cx']) for c in dcs])
for i, c in enumerate(dcs[:9]):
    add('D%d' % i, c['m'], 'chrome', 3, 1.0, (200, 200, 255), .3)
rules = (blue | chrome) & (yy > 208) & (yy < 218) & ((xx < min(c['box'][0] for c in dcs) - 2) | (xx > max(c['box'][2] for c in dcs) + 2))
rules = nd.binary_closing(rules, iterations=K)
rl = [c for c in comps(rules, 2)]
rl.sort(key=lambda c: c['cx'])
for i, c in enumerate([rl[0], rl[-1]]):
    add('rule%d' % i, c['m'], 'blue', 2, 1.3, (60, 120, 255))

# sparkle: the blue star at the upper right
spk = (blue | chrome) & (yy > 72) & (yy < 100) & (xx > 220) & (xx < 252)
spk = nd.binary_closing(spk, iterations=1)
sc = max(comps(spk, 1), key=lambda c: c['area'])
add('spark', sc['m'], 'blue', 1, 1.0, (120, 200, 255), .2)

# car line: chrome strokes and blue strokes, everything above the letters but the sparkle
car = ink & CAR & ~nd.binary_dilation(sc['m'], iterations=3 * K)
car = car & ~(nd.binary_dilation(let, iterations=K) & (yy > 125))
car = nd.binary_closing(car, iterations=1)
car = nd.binary_opening(car, iterations=1)
cc = [c for c in comps(car, 3)]
carm = np.zeros_like(car)
for c in cc:
    carm |= c['m']
carC = carm & chrome
carB = carm & ~chrome
carC = nd.binary_closing(carC, iterations=1); carB = nd.binary_closing(carB, iterations=1)
add('carC', carC & carm, 'chrome', 3, 1.2, (255, 220, 120), .22)
add('carB', carB & carm, 'blue', 3, 1.2, (60, 140, 255), .22)

# skeleton centrelines of the car line, ordered into polylines (for the light-streak draw)
sk = skeletonize(nd.binary_closing(carm, iterations=2))
pts = set(zip(*np.nonzero(sk)))
def nbrs(p):
    y, x = p
    return [(y + dy, x + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy or dx) and (y + dy, x + dx) in pts]
lines = []
seen = set()
ends = [p for p in pts if len(nbrs(p)) == 1]
ends.sort(key=lambda p: p[1])
for st in ends + list(pts):
    if st in seen:
        continue
    line = [st]; seen.add(st); cur = st
    while True:
        nx = [q for q in nbrs(cur) if q not in seen]
        if not nx:
            break
        cur = nx[0]; seen.add(cur); line.append(cur)
    if len(line) > 6 * K:
        lines.append(line)
polys = []
for line in lines:
    pts2 = [(x / K, y / K) for (y, x) in line[::K]] + [(line[-1][1] / K, line[-1][0] / K)]
    # streak runs left to right
    if pts2[0][0] > pts2[-1][0]:
        pts2 = pts2[::-1]
    polys.append(pts2)
polys.sort(key=lambda p: p[0][0])
streak = []
for p in polys:
    ln = sum(np.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) for i in range(len(p) - 1))
    streak.append({'d': 'M' + ' L'.join('%.1f %.1f' % q for q in p), 'len': round(float(ln), 1), 'x0': round(p[0][0], 1)})
print('car skeleton lines', len(streak), [s['len'] for s in streak])

VB = [CX - R_EDGE - 2, CY - R_EDGE - 2, CX + R_EDGE + 2, CY + R_EDGE + 2]
ring = {'cx': CX, 'cy': CY, 'r': (R_IN + R_OUT) / 2, 'w': R_OUT - R_IN, 'edge': R_EDGE}
json.dump({'vb': VB, 'ring': ring, 'parts': parts, 'streak': streak}, open(D + 'parts.json', 'w'))
COL = {'chrome': '#d9dde2', 'blue': '#4f8fdc'}
svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="%g %g %g %g">' % (VB[0], VB[1], VB[2] - VB[0], VB[3] - VB[1]),
       '<circle cx="%g" cy="%g" r="%g" fill="#000"/>' % (CX, CY, R_EDGE),
       '<circle cx="%g" cy="%g" r="%g" fill="none" stroke="#4f8fdc" stroke-width="%g"/>' % (CX, CY, ring['r'], ring['w'])]
for k, p in parts.items():
    svg.append('<path fill="%s" fill-rule="evenodd" d="%s"/>' % (COL[p['col']], p['d']))
for s in streak:
    svg.append('<path fill="none" stroke="#ff3b6b" stroke-width=".6" d="%s"/>' % s['d'])
svg.append('</svg>')
open(D + 'logo-traced.svg', 'w').write('\n'.join(svg))
Image.fromarray(debug).save(D + 'trace-debug.png')
print({k: (len(v['d']), v['box']) for k, v in parts.items()})
