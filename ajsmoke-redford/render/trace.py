"""Trace AJ Smoke Shop's storefront channel letters (HOOKAH / SMOKE SHOP) into SVG paths.
Source: srcimg/sign.png, a crop of the sign over 14631 Telegraph Rd from a May 2026 photo on the
shop's Google Maps listing. The shop has no downloadable logo, so the lit sign is the brand mark.
Out: parts.json (one path per letter, viewBox of the sign crop x4) + debug.png
"""
import cv2, numpy as np, json, subprocess, tempfile, os, re, sys
here = os.path.dirname(os.path.abspath(__file__))
img = cv2.imread(os.path.join(here, 'srcimg/sign.png'))
SC = 4
big = cv2.resize(img, None, fx=SC, fy=SC, interpolation=cv2.INTER_CUBIC)
big = cv2.bilateralFilter(big, 9, 40, 9)
hsv = cv2.cvtColor(big, cv2.COLOR_BGR2HSV)
b, g, r = [big[..., i].astype(int) for i in range(3)]
H, W = big.shape[:2]
yellow = ((r > 150) & (g > 140) & (b < 140) & (r - b > 70)).astype(np.uint8) * 255
white = ((r > 175) & (g > 175) & (b > 175) & (hsv[..., 1] < 70)).astype(np.uint8) * 255
white[: int(0.44 * H)] = 0          # drop the Executive script and sky above the SMOKE SHOP line
yellow[:, : int(0.27 * W)] = 0      # drop the script's warm fringe left of HOOKAH
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
def clean(m):
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, k)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, k)
    return cv2.GaussianBlur(m, (0, 0), 2.2) > 120
def letters(mask, minarea):
    n, lab, st, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), 8)
    out = [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > minarea]
    out.sort(key=lambda i: st[i, cv2.CC_STAT_LEFT])
    return [(lab == i, st[i]) for i in out]
def potrace(m):
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, 'm.pbm')
        cv2.imwrite(p, np.where(m, 0, 255).astype(np.uint8))
        subprocess.run(['potrace', p, '-s', '-o', os.path.join(d, 'm.svg'), '-t', '20', '-a', '1.1', '-O', '0.4'], check=True)
        s = open(os.path.join(d, 'm.svg')).read()
    tr = re.search(r'<g transform="([^"]+)"', s).group(1)
    ds = re.findall(r'<path d="([^"]+)"', s)
    return tr, ds
parts = {'viewBox': [0, 0, W, H], 'hookah': [], 'smoke': []}
for key, mask, mn in (('hookah', clean(yellow), 4000), ('smoke', clean(white), 6000)):
    for m, st in letters(mask, mn):
        tr, ds = potrace(m)
        parts[key].append({'x': int(st[0]), 'y': int(st[1]), 'w': int(st[2]), 'h': int(st[3]), 'transform': tr, 'd': ' '.join(ds)})
json.dump(parts, open(os.path.join(here, 'parts.json'), 'w'))
dbg = big.copy()
for key, col in (('hookah', (0, 255, 255)), ('smoke', (255, 0, 255))):
    for p in parts[key]:
        cv2.rectangle(dbg, (p['x'], p['y']), (p['x'] + p['w'], p['y'] + p['h']), col, 3)
cv2.imwrite(os.path.join(here, 'debug.png'), cv2.resize(dbg, None, fx=.5, fy=.5))
print({k: len(parts[k]) for k in ('hookah', 'smoke')}, W, H)
