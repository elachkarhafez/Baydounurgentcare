"""Trace the Touch of Elegance business card into SVG paths.

Source: render/srcimg/card.png, a region screenshot of the owner's own photo
on the salon's Google Maps listing ("By owner" tab): the gold business card
that reads "Touch of Elegance / Hair and Nail Salon / MsCee / Professional
Licensed Stylist / (313) 516-6125" beside a black silhouette of a woman with
an afro and a hoop earring. Captured 1 Dec 2026 (the image CDN is blocked by
the proxy, so it was screenshotted in the browser).

Method (adapted from winkboutique-gp/render/trace.py): crop each printed area,
upscale 3x, bilateral filter, keep the dark ink, morphology clean-up, potrace
CLI, split into connected parts sorted left to right so the opening can write
them one by one. Writes render/parts.json and render/debug.png.
"""
import json, os, subprocess, tempfile, re
import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
src = cv2.imread(os.path.join(HERE, 'srcimg', 'card.png'))
G = cv2.cvtColor(src, cv2.COLOR_BGR2GRAY)

# areas on the 1265x949 capture: (x0, y0, x1, y1, threshold, min area)
# threshold > 0: plain dark-ink cut; < 0: local contrast (ink darker than the
# blurred card by |t|), which keeps the hairlines that the card's gloss washes out
AREAS = {
    'title':  (120, 160, 1080, 310, -18, 40),
    'sub':    (330, 305, 880, 385, -14, 25),
    'mark':   (10, 445, 430, 905, 70, 60),
    'name':   (450, 380, 1045, 765, -8, 30),
    'phone':  (660, 740, 1150, 870, -18, 30),
}
SCALE = 3


def potrace(m):
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, 'm.pbm')
        cv2.imwrite(p, 255 - m)
        out = os.path.join(d, 'm.svg')
        subprocess.run(['potrace', p, '-s', '-o', out, '--turdsize', '30',
                        '--alphamax', '1.15', '--opttolerance', '0.4', '--flat'], check=True)
        svg = open(out).read()
    tr = re.search(r'<g transform="([^"]+)"', svg)
    ds = re.findall(r'<path d="([^"]+)"', svg)
    return (tr.group(1) if tr else ''), ' '.join(ds)


out = {}
dbg_rows = []
for key, (x0, y0, x1, y1, th, amin) in AREAS.items():
    g = G[y0:y1, x0:x1]
    g = cv2.resize(g, None, fx=SCALE, fy=SCALE, interpolation=cv2.INTER_CUBIC)
    g = cv2.bilateralFilter(g.astype(np.float32), 9, 30, 9)
    if th > 0:
        bw = np.where(g < th, 255, 0).astype(np.uint8)
    else:
        bw = np.where(g < cv2.GaussianBlur(g, (0, 0), 40) + th, 255, 0).astype(np.uint8)
    bw = cv2.morphologyEx(bw, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    k = 7 if key == 'name' else 5
    bw = cv2.morphologyEx(bw, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    if key == 'name':
        # drop the "Professional Licensed Stylist" line that sits under MsCee
        sx0, sy0 = (660 - x0) * SCALE, (640 - y0) * SCALE
        bw[sy0:, sx0:] = 0
    if key == 'mark':
        # the card edge at the far left: keep only the big blobs (head, earring)
        pass
    n, lab, stats, _ = cv2.connectedComponentsWithStats(bw)
    keep = np.zeros_like(bw)
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] > amin * SCALE * SCALE:
            keep[lab == i] = 255
    ys, xs = np.where(keep > 0)
    cx0, cx1, cy0, cy1 = max(xs.min() - 6, 0), xs.max() + 6, max(ys.min() - 6, 0), ys.max() + 6
    crop = keep[cy0:cy1, cx0:cx1]
    H, W = crop.shape
    n, lab, stats, _ = cv2.connectedComponentsWithStats(crop)
    parts = []
    for i in sorted(range(1, n), key=lambda i: stats[i, cv2.CC_STAT_LEFT]):
        m = np.where(lab == i, 255, 0).astype(np.uint8)
        tr, d = potrace(m)
        if not d:
            continue
        a = int(stats[i, cv2.CC_STAT_AREA])
        # specks: the title's stray underline, gloss dots at the name's right edge
        if (key == 'title' and a < 2000) or (key == 'name' and a < 700) or (key == 'sub' and a < 280):
            continue
        parts.append({'x': int(stats[i, cv2.CC_STAT_LEFT]), 'y': int(stats[i, cv2.CC_STAT_TOP]),
                      'w': int(stats[i, cv2.CC_STAT_WIDTH]), 'h': int(stats[i, cv2.CC_STAT_HEIGHT]),
                      'area': int(stats[i, cv2.CC_STAT_AREA]), 'transform': tr, 'd': d})
    out[key] = {'w': W, 'h': H, 'ox': x0 + cx0 / SCALE, 'oy': y0 + cy0 / SCALE,
                'k': 1 / SCALE, 'parts': parts}
    dbg_rows.append(cv2.resize(255 - crop, (900, int(900 * H / W))))
    print(key, W, H, len(parts), [p['area'] for p in parts][:30])

json.dump(out, open(os.path.join(HERE, 'parts.json'), 'w'))
dbg = np.vstack(dbg_rows)
cv2.imwrite(os.path.join(HERE, 'debug.png'), dbg)
