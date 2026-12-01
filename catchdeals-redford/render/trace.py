"""Trace the Catch Deals logo into SVG parts.
Source: render/srcimg/logo.png, cropped from the owner's "End of Summer Deals" flyer posted on the
Catch Deals Google Maps listing (By owner photos, Aug 2026), captured 2026-12-01 at 345x220.
Black "Catch", red "Deals", the red price tag, its black hook, the black LIQUIDATION OUTLET pill
and the pill's white letters are split by colour (nearest of three LAB centres sampled by k-means:
#f2f6f7 paper, #060807 ink, #cf1a25 red), masks are Gaussian-softened, and each letter is traced on
its own with potrace so the opening can draw them one by one. Writes render/parts.json + debug.png.
Run: python3 -I render/trace.py <site dir>
"""
import sys, os, json, subprocess, tempfile, re
import cv2, numpy as np
D = sys.argv[1]
src = cv2.imread(os.path.join(D, 'render/srcimg/logo.png'))
SC = 4
im = cv2.resize(src, None, fx=SC, fy=SC, interpolation=cv2.INTER_CUBIC)
im = cv2.bilateralFilter(im, 9, 40, 9)
H, W = im.shape[:2]
lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
P = {'paper': '#f2f6f7', 'ink': '#060807', 'red': '#cf1a25'}
def hex2lab(h):
    b = np.uint8([[[int(h[5:7], 16), int(h[3:5], 16), int(h[1:3], 16)]]])
    return cv2.cvtColor(b, cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
names = list(P); C = np.stack([hex2lab(P[n]) for n in names])
L = ((lab[:, :, None, :] - C[None, None]) ** 2).sum(-1).argmin(-1)
def clean(x, sig=3.0):
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    x = cv2.morphologyEx(x, cv2.MORPH_OPEN, k)
    return (cv2.GaussianBlur(x.astype(np.float32), (0, 0), sig) > 0.5).astype(np.uint8)
ink = clean((L == 1).astype(np.uint8)); red = clean((L == 2).astype(np.uint8))

def potrace(mask):
    with tempfile.TemporaryDirectory() as t:
        p = os.path.join(t, 'm.pbm'); o = os.path.join(t, 'm.svg')
        cv2.imwrite(p, ((1 - mask) * 255).astype(np.uint8))
        subprocess.run(['potrace', p, '-s', '-o', o, '--flat', '-t', '6', '-a', '1.1', '-O', '0.4'], check=True)
        s = open(o).read()
    g = re.search(r'<g transform="translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)"', s)
    ds = re.findall(r'<path d="([^"]+)"', s)
    return {'t': [float(v) for v in g.groups()], 'd': ' '.join(ds)}

def comps(mask, minarea):
    n, lb, st, _ = cv2.connectedComponentsWithStats(mask, 8)
    return [(i, st[i]) for i in range(1, n) if st[i][4] >= minarea], lb

parts = []
def add(name, color, m, bbox):
    tr = potrace(m)
    parts.append({'name': name, 'fill': color, 'bbox': [int(v) for v in bbox], **tr})

# ink: Catch letters (top band), hook, pill
cs, lb = comps(ink, 300)
pill = max(cs, key=lambda c: c[1][2] * (c[1][1] > H * 0.75))
catch = sorted([c for c in cs if c[1][1] + c[1][3] < H * 0.48 and c[1][4] > 3000], key=lambda c: c[1][0])
hook = [c for c in cs if c not in catch and c[0] != pill[0] and c[1][0] > W * 0.6]
for j, (i, s) in enumerate(catch):
    add('catch%d' % j, '#0e0f0f', (lb == i).astype(np.uint8), s[:4])
for i, s in hook:
    add('hook', '#0e0f0f', (lb == i).astype(np.uint8), s[:4])
add('pill', '#0e0f0f', (lb == pill[0]).astype(np.uint8), pill[1][:4])
# pill letters = paper pixels inside the pill box
x, y, w, h = pill[1][:4]
inside = np.zeros_like(ink); inside[y:y + h, x:x + w] = 1
pw = clean(((L == 0).astype(np.uint8) * inside), 1.6)
# drop the paper outside the rounded corners: keep comps not touching the box edge
ws, lb2 = comps(pw, 60)
ws = [c for c in ws if c[1][0] > x + 4 and c[1][0] + c[1][2] < x + w - 4 and c[1][1] > y + 2 and c[1][1] + c[1][3] < y + h - 2]
m = np.zeros_like(ink)
for i, s in ws: m |= (lb2 == i).astype(np.uint8)
add('outlet', '#f2f6f7', m, [x, y, w, h])
# red: Deals letters + tag (rightmost / largest-right comp)
cs, lb = comps(red, 300)
tag = max(cs, key=lambda c: c[1][0] + c[1][2])
deals = sorted([c for c in cs if c[0] != tag[0]], key=lambda c: c[1][0])
for j, (i, s) in enumerate(deals):
    add('deals%d' % j, '#d01c27', (lb == i).astype(np.uint8), s[:4])
tm = (lb == tag[0]).astype(np.uint8)
add('tag', '#d01c27', tm, tag[1][:4])
# the tag's string hole: the paper region enclosed by the tag
ff = tm.copy() * 255; h_, w_ = ff.shape; msk = np.zeros((h_ + 2, w_ + 2), np.uint8)
cv2.floodFill(ff, msk, (0, 0), 255)
holes = (ff == 0).astype(np.uint8)
ys_, xs_ = np.nonzero(holes)
parts[-1]['hole'] = [float(xs_.mean()), float(ys_.mean())] if len(xs_) else None

json.dump({'w': W, 'h': H, 'scale': SC, 'parts': parts}, open(os.path.join(D, 'render/parts.json'), 'w'))
dbg = np.full((H, W, 3), 255, np.uint8)
cols = [(30, 30, 30), (40, 40, 210), (200, 120, 0), (0, 160, 0), (160, 0, 160)]
for k, p in enumerate(parts):
    x, y, w, h = p['bbox']; cv2.rectangle(dbg, (x, y), (x + w, y + h), cols[k % 5], 2)
    cv2.putText(dbg, p['name'], (x, y + 18), 0, .6, cols[k % 5], 2)
dbg = np.where(((ink | red)[:, :, None] > 0), (dbg * .5 + 100).astype(np.uint8), dbg)
cv2.imwrite(os.path.join(D, 'render/debug.png'), dbg)
print(len(parts), [p['name'] for p in parts])
