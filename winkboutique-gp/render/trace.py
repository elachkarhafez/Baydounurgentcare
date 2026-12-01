"""Trace the Wink Boutique logo into SVG paths.

Source: render/srcimg/logo_big.png, cropped from the profile picture on the
business's public Facebook page (facebook.com/WinkBoutiqueGP), screenshotted
1 Dec 2026 (the image CDN is blocked here). The logo is white copperplate
"Wink" lettering with a soft glow on a black disc. Only the lettering is kept.

Method (adapted from holybaklava/render/trace.py): crop to the disc, upscale,
bilateral filter, keep the bright core of the lettering (the glow is dropped),
morphology clean-up, then the potrace CLI for smooth outline paths, split into
connected parts sorted left to right so the opening can write them in order.
Writes render/parts.json, ../favicon.svg-ready mark (render/mark.svg) and
render/debug.png.
"""
import json, os, subprocess, tempfile, re
import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
src = cv2.imread(os.path.join(HERE, 'srcimg', 'logo_big.png'))
g = cv2.cvtColor(src, cv2.COLOR_BGR2GRAY)
h, w = g.shape
# keep the inside of the black disc only
mask = np.zeros_like(g)
cv2.circle(mask, (w // 2, h // 2), int(w * 0.46), 255, -1)
g = cv2.bitwise_and(g, mask)
g = cv2.resize(g, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC)
g = cv2.bilateralFilter(g, 9, 40, 9)
_, bw = cv2.threshold(g, 200, 255, cv2.THRESH_BINARY)
bw = cv2.morphologyEx(bw, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
bw = cv2.morphologyEx(bw, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))

# drop specks
n, lab, stats, _ = cv2.connectedComponentsWithStats(bw)
keep = np.zeros_like(bw)
for i in range(1, n):
    if stats[i, cv2.CC_STAT_AREA] > 120:
        keep[lab == i] = 255
ys, xs = np.where(keep > 0)
x0, x1, y0, y1 = xs.min() - 12, xs.max() + 12, ys.min() - 12, ys.max() + 12
crop = keep[y0:y1, x0:x1]
H, W = crop.shape

def potrace(m):
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, 'm.pbm')
        cv2.imwrite(p, 255 - m)
        out = os.path.join(d, 'm.svg')
        subprocess.run(['potrace', p, '-s', '-o', out, '--turdsize', '20',
                        '--alphamax', '1.1', '--opttolerance', '0.3', '--flat'], check=True)
        svg = open(out).read()
    tr = re.search(r'<g transform="([^"]+)"', svg)
    ds = re.findall(r'<path d="([^"]+)"', svg)
    return tr.group(1) if tr else '', ds

# split into parts, left to right
n, lab, stats, _ = cv2.connectedComponentsWithStats(crop)
parts = []
order = sorted(range(1, n), key=lambda i: stats[i, cv2.CC_STAT_LEFT])
for i in order:
    if stats[i, cv2.CC_STAT_AREA] < 120:
        continue
    m = np.where(lab == i, 255, 0).astype(np.uint8)
    tr, ds = potrace(m)
    parts.append({'x': int(stats[i, cv2.CC_STAT_LEFT]), 'area': int(stats[i, cv2.CC_STAT_AREA]),
                  'transform': tr, 'd': ' '.join(ds)})

json.dump({'w': W, 'h': H, 'parts': parts}, open(os.path.join(HERE, 'parts.json'), 'w'))
gs = ''.join(f'<path transform="{p["transform"]}" d="{p["d"]}"/>' for p in parts)
open(os.path.join(HERE, 'mark.svg'), 'w').write(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}"><g fill="#fff">{gs}</g></svg>')
dbg = cv2.cvtColor(crop, cv2.COLOR_GRAY2BGR)
cv2.imwrite(os.path.join(HERE, 'debug.png'), dbg)
print(W, H, len(parts), [p['area'] for p in parts])
