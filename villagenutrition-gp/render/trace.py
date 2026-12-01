"""Trace the hand-painted "Village Nutrition" mural lettering into SVG letter paths.

Source: render/srcimg/mural-lettering.png, a crop of the wall mural inside the shop
(16837 Kercheval Ave), from a customer photo on the business's Google Maps listing (May 2026).
Run: python3 -I render/trace.py <site-dir>
Writes render/letters.svg, render/parts.json and render/debug.png.
"""
import sys, os, json, subprocess, tempfile
import cv2, numpy as np

site = sys.argv[1] if len(sys.argv) > 1 else '.'
src = os.path.join(site, 'render/srcimg/mural-lettering.png')
im = cv2.imread(src)
im = cv2.resize(im, None, fx=5, fy=5, interpolation=cv2.INTER_CUBIC)
im = cv2.bilateralFilter(im, 9, 30, 9)
L = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(int)
# soft green paint on a pink wall: green has a < 128, the dark fronds are low L
mask = ((L[..., 1] < 122) & (L[..., 0] > 150)).astype(np.uint8) * 255
mask[:120] = 0; mask[950:] = 0; mask[:, :140] = 0; mask[:, 1520:] = 0
mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
mask = cv2.GaussianBlur(mask, (19, 19), 0)
mask = (mask > 127).astype(np.uint8) * 255

n, lab, st, cen = cv2.connectedComponentsWithStats(mask)
comps = [i for i in range(1, n) if st[i][4] > 3000]
ys, xs = np.where(mask > 0)
x0, y0, x1, y1 = xs.min() - 10, ys.min() - 10, xs.max() + 10, ys.max() + 10
W, H = int(x1 - x0), int(y1 - y0)
# line 1 = "Village" (top), line 2 = "Nutrition"; order left to right within each line
def line_of(i):
    return 0 if st[i][1] + st[i][3] / 2 < 560 else 1
comps.sort(key=lambda i: (line_of(i), st[i][0]))

parts = []
tmp = tempfile.mkdtemp()
for k, i in enumerate(comps):
    m = np.where(lab == i, 0, 255).astype(np.uint8)[y0:y1, x0:x1]
    pbm = os.path.join(tmp, f'{k}.pbm'); svg = os.path.join(tmp, f'{k}.svg')
    cv2.imwrite(pbm, m)
    subprocess.run(['potrace', pbm, '-s', '-o', svg, '--flat', '-t', '20', '-a', '1.2', '-O', '0.4'], check=True)
    txt = open(svg).read()
    import re
    tr = re.search(r'<g transform="([^"]+)"', txt).group(1)
    ds = re.findall(r' d="([^"]+)"', txt)
    parts.append({'id': f'l{k}', 'line': line_of(i), 'x': int(st[i][0] - x0), 'transform': tr, 'd': ds})

out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">']
for p in parts:
    out.append(f'<g id="{p["id"]}" transform="{p["transform"]}">' + ''.join(f'<path d="{d}"/>' for d in p['d']) + '</g>')
out.append('</svg>')
open(os.path.join(site, 'render/letters.svg'), 'w').write('\n'.join(out))
json.dump({'w': W, 'h': H, 'parts': parts}, open(os.path.join(site, 'render/parts.json'), 'w'))
dbg = cv2.cvtColor(mask[y0:y1, x0:x1], cv2.COLOR_GRAY2BGR)
for k, i in enumerate(comps):
    cv2.putText(dbg, str(k), (int(st[i][0] - x0), int(st[i][1] - y0) + 40), 0, 1.4, (0, 0, 255), 3)
cv2.imwrite(os.path.join(site, 'render/debug.png'), dbg)
print(W, H, len(parts), [(p['id'], p['line']) for p in parts])
