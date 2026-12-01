"""Trace the Sun Valley Supermarket logo (sun, valley V, wordmark) into SVG parts.

Source: render/srcimg/logo-wall.webp, a crop of the store's own photo of the logo wall
inside 9291 Telegraph Rd (Google Maps listing, photo posted by the owner, Oct 2022).
Run: python3 -I render/trace.py <site-dir>   -> render/parts.json, render/debug.png
"""
import sys, os, json, subprocess, tempfile, re
import cv2, numpy as np

site = sys.argv[1] if len(sys.argv) > 1 else '.'
im = cv2.imread(os.path.join(site, 'render/srcimg/logo-wall.webp'))
h, w = im.shape[:2]
ROT = float(os.environ.get('ROT', '-3.2'))
M = cv2.getRotationMatrix2D((w / 2, h / 2), ROT, 1.0)
im = cv2.warpAffine(im, M, (w, h), borderMode=cv2.BORDER_REPLICATE)
im = cv2.resize(im, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
im = cv2.bilateralFilter(im, 9, 40, 9)
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(int)
H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
# orange wall: hue ~8-20 (opencv); letters/sun/leaf: hue 22-80
fg = ((H >= 21) & (H <= 85) & (S > 90) & (V > 95)).astype(np.uint8) * 255
fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
fg[:60] = 0
n, lab, st, cen = cv2.connectedComponentsWithStats(fg)
comps = [i for i in range(1, n) if st[i][4] > 900]
ys, xs = np.where(np.isin(lab, comps))
x0, y0, x1, y1 = xs.min() - 8, ys.min() - 8, xs.max() + 8, ys.max() + 8
W, Hh = int(x1 - x0), int(y1 - y0)
tmp = tempfile.mkdtemp()
parts = []
for k, i in enumerate(sorted(comps, key=lambda i: (st[i][0]))):
    m = np.where(lab == i, 0, 255).astype(np.uint8)[y0:y1, x0:x1]
    pbm = os.path.join(tmp, f'{k}.pbm'); svg = os.path.join(tmp, f'{k}.svg')
    cv2.imwrite(pbm, m)
    subprocess.run(['potrace', pbm, '-s', '-o', svg, '--flat', '-t', '12', '-a', '1.1', '-O', '0.4'], check=True)
    txt = open(svg).read()
    tr = re.search(r'<g transform="([^"]+)"', txt).group(1)
    ds = re.findall(r' d="([^"]+)"', txt)
    # mean colour of the part in the (rotated) photo
    col = cv2.mean(im, mask=(lab == i).astype(np.uint8))[:3]
    parts.append({'k': k, 'x': int(st[i][0] - x0), 'y': int(st[i][1] - y0), 'w': int(st[i][2]), 'h': int(st[i][3]),
                  'area': int(st[i][4]), 'cx': float(cen[i][0] - x0), 'cy': float(cen[i][1] - y0),
                  'rgb': '#%02x%02x%02x' % (int(col[2]), int(col[1]), int(col[0])), 'transform': tr, 'd': ds})
json.dump({'w': W, 'h': Hh, 'parts': parts}, open(os.path.join(site, 'render/parts.json'), 'w'))
dbg = cv2.cvtColor(fg[y0:y1, x0:x1], cv2.COLOR_GRAY2BGR)
for p in parts:
    cv2.rectangle(dbg, (p['x'], p['y']), (p['x'] + p['w'], p['y'] + p['h']), (0, 0, 255), 1)
    cv2.putText(dbg, str(p['k']), (p['x'], p['y'] + 30), 0, 1.0, (0, 0, 255), 2)
cv2.imwrite(os.path.join(site, 'render/debug.png'), dbg)
print(W, Hh, len(parts))
for p in parts: print(p['k'], p['x'], p['y'], p['w'], p['h'], p['area'], p['rgb'])
