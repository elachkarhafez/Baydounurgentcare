"""Trace the Foxy Nails wordmark into SVG paths, one per letter.

Source: there is no logo for Foxy Nails anywhere we could find (unclaimed Google listing, no website,
no social pages). The wordmark is their name set in Shrikhand (OFL), rendered letter by letter by
word.mjs into masks/lNN.png. This script blurs each mask a little, traces it with the potrace CLI and
writes parts.json (viewBox + one path per letter) and debug.png.

Usage: python3 -I trace.py <masksDir> <outDir>
"""
import json, subprocess, sys, os, re
import cv2, numpy as np

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
meta = json.load(open(os.path.join(src, 'meta.json')))
allm = cv2.imread(os.path.join(src, 'all.png'), 0)
ink = allm < 128
ys, xs = np.where(ink)
pad = 6
x0, y0, x1, y1 = xs.min() - pad, ys.min() - pad, xs.max() + pad, ys.max() + pad
W, H = int(x1 - x0), int(y1 - y0)

def trace(mask):
    m = mask[y0:y1, x0:x1].astype(np.uint8) * 255
    m = cv2.GaussianBlur(m, (0, 0), 1.2)
    m = (m > 127).astype(np.uint8)
    pbm = os.path.join(out, '_t.pbm')
    with open(pbm, 'wb') as f:
        f.write(b'P4\n%d %d\n' % (W, H))
        f.write(np.packbits(m, axis=1).tobytes())
    svg = subprocess.run(['potrace', pbm, '-b', 'svg', '-o', '-', '-t', '4', '-a', '1.0', '-O', '0.4'],
                         capture_output=True, check=True).stdout.decode()
    ds = re.findall(r'<path d="([^"]+)"', svg)
    return ' '.join(d.replace('\n', ' ') for d in ds)

letters = []
word = meta['word']
for i, ch in enumerate(word):
    if ch == ' ':
        continue
    m = cv2.imread(os.path.join(src, 'l%02d.png' % i), 0) < 128
    ys2, xs2 = np.where(m[y0:y1, x0:x1])
    letters.append({'ch': ch, 'd': trace(m), 'cx': float(xs2.mean()), 'cy': float(ys2.mean())})

# potrace paths are in 0.1 units, y-up; the page wraps them in <g transform="translate(0,H) scale(0.1,-0.1)">
parts = {'viewBox': [0, 0, W, H], 'transform': 'translate(0,%d) scale(0.1,-0.1)' % H, 'letters': letters}
json.dump(parts, open(os.path.join(out, 'parts.json'), 'w'))

# debug: render the paths back with cairosvg-free route (draw via the masks' contours) for a look
dbg = np.full((H, W, 3), 245, np.uint8)
cols = [(70, 150, 190), (60, 95, 180), (150, 120, 200), (90, 170, 120)]
for k, i in enumerate([j for j, c in enumerate(word) if c != ' ']):
    m = (cv2.imread(os.path.join(src, 'l%02d.png' % i), 0) < 128)[y0:y1, x0:x1].astype(np.uint8)
    cs, _ = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    cv2.drawContours(dbg, cs, -1, cols[k % 4], 3)
cv2.imwrite(os.path.join(out, 'debug.png'), dbg)
print('parts', W, H, len(letters), [l['ch'] for l in letters], sum(len(l['d']) for l in letters), 'chars')
