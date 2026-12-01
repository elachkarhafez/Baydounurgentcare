"""Trace Redford Smoke & Vape's storefront sign (pipe mark, Redford script, SMOKE & VAPE channel letters)
into SVG paths. Source: srcimg/sign.png, a crop of the sign over 26000 Plymouth Rd from the owner's
May 2021 photo on the shop's Google Maps listing. The shop has no logo file anywhere online, so the sign
itself is the brand mark.
Out: parts.json (paths in the crop's own pixel space x2) + debug.png
"""
import cv2, numpy as np, json, subprocess, tempfile, os, re
here = os.path.dirname(os.path.abspath(__file__))
img = cv2.imread(os.path.join(here, 'srcimg/sign.png'))
SC = 2
big = cv2.resize(img, None, fx=SC, fy=SC, interpolation=cv2.INTER_CUBIC)
big = cv2.bilateralFilter(big, 9, 30, 9)
H, W = big.shape[:2]
b, g, r = [big[..., i].astype(int) for i in range(3)]
lum = (r + g + b) / 3
sat = big.max(2).astype(int) - big.min(2).astype(int)
yy, xx = np.mgrid[0:H, 0:W]

red = (r > 110) & (r - g > 55) & (r - b > 40)
white = (lum > 212) & (sat < 40)
dark = lum < 80

k5 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
def clean(m, blur=2.0, o=5):
    m = m.astype(np.uint8) * 255
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (o, o))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, k)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, k)
    return cv2.GaussianBlur(m, (0, 0), blur) > 120

def comps(mask, minarea):
    n, lab, st, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), 8)
    out = [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > minarea]
    out.sort(key=lambda i: st[i, cv2.CC_STAT_LEFT])
    return [(lab == i, st[i]) for i in out]

def potrace(m):
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, 'm.pbm')
        cv2.imwrite(p, np.where(m, 0, 255).astype(np.uint8))
        subprocess.run(['potrace', p, '-s', '-o', os.path.join(d, 'm.svg'), '-t', '30', '-a', '1.1', '-O', '0.5'], check=True)
        s = open(os.path.join(d, 'm.svg')).read()
    tr = re.search(r'<g transform="([^"]+)"', s).group(1)
    ds = re.findall(r'<path d="([^"]+)"', s)
    return tr, ' '.join(ds)

# regions (in x2 pixels of the 1565x442 crop)
mainband = (yy > 2 * 150) & (yy < 2 * 335) & (xx > 2 * 200)
redford = (yy < 2 * 165) & (xx > 2 * 470) & (xx < 2 * 1120)
pipezone = (((xx < 2 * 200) & (yy > 2 * 60) & (yy < 2 * 330)) | ((xx < 2 * 262) & (yy > 2 * 85) & (yy < 2 * 150)))

parts = {'viewBox': [0, 0, W, H]}
def add(key, mask, minarea):
    parts[key] = []
    for m, st in comps(mask, minarea):
        tr, d = potrace(m)
        parts[key].append({'x': int(st[0]), 'y': int(st[1]), 'w': int(st[2]), 'h': int(st[3]), 'transform': tr, 'd': d})

def fillholes(m, maxhole):
    inv = (~m).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(inv, 4)
    out = m.copy()
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < maxhole:
            out[lab == i] = True
    return out
smokemask = fillholes(clean(white & mainband, 2.2, 9), 900)
add('smoke', smokemask, 6000)
add('redford', fillholes(clean(red & redford, 1.6, 5), 400), 1500)
# K's red tick sits inside the main band, just above the K
add('tick', clean(red & mainband & (yy < 2 * 190) & (xx > 2 * 600), 1.2, 3), 150)
# pipe: dark body silhouette (filled), white inlay, red flame
body = clean((dark | red | white) & pipezone, 2.5, 9)
body = cv2.morphologyEx(body.astype(np.uint8) * 255, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))) > 0
add('pipe', body, 8000)
add('inlay', clean(white & pipezone & (yy > 2 * 95), 1.4, 3), 300)
add('flame', clean(red & pipezone, 1.6, 3), 400)

json.dump(parts, open(os.path.join(here, 'parts.json'), 'w'))
dbg = (big * 0.35).astype(np.uint8)
cols = {'smoke': (255, 255, 255), 'redford': (60, 60, 230), 'tick': (0, 200, 255), 'pipe': (120, 120, 120), 'inlay': (255, 200, 0), 'flame': (0, 120, 255)}
for k, c in cols.items():
    for p in parts[k]:
        cv2.rectangle(dbg, (p['x'], p['y']), (p['x'] + p['w'], p['y'] + p['h']), c, 2)
for name, m in (('smoke', smokemask), ('redford', clean(red & redford, 1.6, 5)), ('pipe', body)):
    dbg[m] = (dbg[m] * 0.4 + np.array(cols[name]) * 0.6).astype(np.uint8)
cv2.imwrite(os.path.join(here, 'debug.png'), dbg)
print({k: len(v) for k, v in parts.items() if k != 'viewBox'}, W, H)
