"""Run after trace.py (trace.py srcimg/logo-clean.png . --k 2 --scale 1): names the traced letters and adds the hatch disc.
The disc behind the wordmark is plain geometry (parallel lines clipped to a circle), so it is rebuilt from the centre, radius,
angle and pitch measured on their own logo (the copy on their PDF menu cover) instead of being traced from a 70 px raster.
  $HOME/.local/ela-py/bin/python -I fixparts.py <path to the 12x render of the PDF logo>"""
import json, math, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(HERE + '/parts.json'))
K = 2
parts = [p for p in P['parts'] if not p['id'].startswith('h')]
word = sorted([p for p in parts if p['bbox'][3] - p['bbox'][1] > 250], key=lambda p: p['bbox'][0])
sub = sorted([p for p in parts if p['bbox'][3] - p['bbox'][1] <= 250 and p.get('area', 9999) > 900], key=lambda p: p['bbox'][0])
assert len(word) == 5, len(word)
for p, n in zip(word, ['Y', 'A1', 'B', 'A2', 'I']):
    p['id'], p['group'], p['fill'] = n, 'word', '#882A2A'
for i, p in enumerate(sub):
    p['id'], p['group'], p['fill'] = 's%d' % i, 'sub', '#8E6F58'
print(len(sub), 'subline letters (JAPANESE SUSHI BAR = 16)')

# hatch disc, measured on the render
src = sys.argv[1] if len(sys.argv) > 1 else None
ang, pitch = 45.0, 41.0
cx, cy, R, n0, col = 592.0, 412.0, 356.0, None, '#DDC7B0'
if src:
    a = np.asarray(Image.open(src).convert('RGB')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lum = (r + g + b) / 3
    tan = (lum < 216) & (lum > 175) & ((r - g) < 34) & ((r - b) > 22)
    tan[:, 1010:] = False; tan[:, :180] = False
    tan[520:620, 460:] = False  # the subline
    ys, xs = np.where(tan)
    t = math.radians(ang)
    n = xs * math.sin(t) + ys * math.cos(t)      # across the lines
    u = xs * math.cos(t) - ys * math.sin(t)      # along the lines
    nlo, nhi = np.percentile(n, [1, 99]); ulo, uhi = np.percentile(u, [1, 99])
    nc, uc = (nlo + nhi) / 2, (ulo + uhi) / 2
    R = ((nhi - nlo) + (uhi - ulo)) / 4
    cx = nc * math.sin(t) + uc * math.cos(t); cy = nc * math.cos(t) - uc * math.sin(t)
    h, edges = np.histogram(n, bins=np.arange(n.min(), n.max(), 1.0))
    hh = h - h.mean()
    ac = np.correlate(hh, hh, 'full')[len(hh) - 1:]
    pitch = float(25 + int(np.argmax(ac[25:70])))
    ph = max(range(int(pitch)), key=lambda p: h[p::int(pitch)].sum())
    n0 = float(edges[0] + ph + .5)
    col = '#%02X%02X%02X' % tuple(int(v) for v in np.median(a[tan], axis=0))
    print('disc', round(cx), round(cy), 'r', round(R), 'pitch', pitch, 'n0', round(n0), 'colour', col)
cx, cy, R = 594.0, 414.0, 360.0   # read off the render by eye: the measured mask is polluted by the paper texture
t = math.radians(ang)
nc = cx * math.sin(t) + cy * math.cos(t)
if n0 is None: n0 = nc
th = 11.0
lines = []
k0 = math.ceil((nc - R - n0) / pitch); k1 = math.floor((nc + R - n0) / pitch)
for k in range(k0, k1 + 1):
    nn = n0 + k * pitch
    d = nn - nc
    if abs(d) > R - 6: continue
    half = math.sqrt(R * R - d * d)
    # centre of the chord, then its two ends along the line direction (cos t, -sin t)
    mx, my = cx + d * math.sin(t), cy + d * math.cos(t)
    dx, dy = math.cos(t), -math.sin(t)
    nx, ny = math.sin(t) * th / 2, math.cos(t) * th / 2
    pts = [(mx - dx * half + nx, my - dy * half + ny), (mx + dx * half + nx, my + dy * half + ny),
           (mx + dx * half - nx, my + dy * half - ny), (mx - dx * half - nx, my - dy * half - ny)]
    pts = [(x * K, y * K) for x, y in pts]
    dd = 'M' + ' L'.join('%.1f %.1f' % p for p in pts) + ' Z'
    xs_ = [p[0] for p in pts]; ys_ = [p[1] for p in pts]
    lines.append({'id': 'h%d' % len(lines), 'd': dd, 'fill': col, 'group': 'hatch', 'bbox': [min(xs_), min(ys_), max(xs_), max(ys_)], 'area': half * 2 * th * K * K})
allp = lines + word + sub
x0 = min(p['bbox'][0] for p in allp); y0 = min(p['bbox'][1] for p in allp)
x1 = max(p['bbox'][2] for p in allp); y1 = max(p['bbox'][3] for p in allp)
pad = 24
P['viewBox'] = [round(float(x0 - pad), 1), round(float(y0 - pad), 1), round(float(x1 - x0 + 2 * pad), 1), round(float(y1 - y0 + 2 * pad), 1)]
P['parts'] = allp
json.dump(P, open(HERE + '/parts.json', 'w'))
print(len(lines), 'hatch lines; viewBox', P['viewBox'])
