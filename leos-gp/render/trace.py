"""Trace the Leo's wall logo (brushed-steel 'Leo's' script over 'SALON' caps) into SVG parts.
Source: srcimg/fb-photo-thumbs.png, a 4x region screenshot of the Photos grid on the salon's own Facebook page
(facebook.com/p/Leos-Salon-100063577090261). The full photo sits behind Facebook's login, so this thumbnail is the
largest public copy. Only the lettering is traced; the person standing beside the sign in that photo is cropped out
and never shipped.
Usage: python3 -I trace.py   (cv2, numpy, potrace CLI). Writes parts.json + debug.png next to this file.
Parts: L, e, o, ap, s (the script "Leo's"). SALON is set in Marcellus, not traced. Coordinates share one viewBox (printed)."""
import os, json, re, subprocess, tempfile
import cv2, numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
X0, Y0, X1, Y1 = 80, 16, 302, 230          # sign area inside the thumbnail strip (person is to the right/below)
S = 8
src = cv2.imread(os.path.join(HERE, 'srcimg/fb-photo-thumbs.png'))[Y0:Y1, X0:X1]
img = cv2.resize(src, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC)
img = cv2.bilateralFilter(img, 9, 30, 9)
g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
# letters are charcoal; the wall is cream and the shadows a mid grey. Local contrast keeps the shadows out.
bg = cv2.GaussianBlur(g, (0, 0), 40)
b, gr, r = [img[:, :, k].astype(np.float32) for k in range(3)]
ink = (g < 95) | ((g < bg - 55) & (g < 120)) | ((b - r > 14) & (g > 120))   # charcoal, plus the blue-white steel highlight
yy, xx = np.mgrid[0:img.shape[0], 0:img.shape[1]]
ink &= ~((xx > (285 - X0) * S) & (yy > (172 - Y0) * S))                        # never anything of the person
def disk(r): return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
m = ink.astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, disk(3))
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, disk(9))
# the small letters (eo's, SALON) are thin brushed steel only 2-3 source px wide: a looser local-contrast
# threshold in their band, then a light close, so they trace as whole strokes instead of broken specks
band = (yy > 0.52 * m.shape[0]) & (xx > 0.36 * m.shape[1])
loose = ((g < bg - 30) & (g < 150) & band & ~((xx > (285 - X0) * S) & (yy > (172 - Y0) * S))).astype(np.uint8)
loose = cv2.morphologyEx(loose, cv2.MORPH_OPEN, disk(2))
loose = cv2.morphologyEx(loose, cv2.MORPH_CLOSE, disk(6))
sal = (yy > 0.78 * m.shape[0]).astype(np.uint8)
m = np.where(band, np.maximum(m, loose), m).astype(np.uint8)
m = np.where(sal.astype(bool), cv2.dilate(m, disk(2)), m).astype(np.uint8)
H, W = m.shape
n, lab, stats, cen = cv2.connectedComponentsWithStats(m, 8)
comps = [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] > 900]
def letter(i):
    cx, cy = cen[i]
    if cy > H * 0.76: return None            # SALON: too soft at this size to trace honestly, set in Marcellus instead
    if cx < 900: return 'L'
    if cx < 1150: return 'e'
    if cx < 1450: return 'o'
    return 'ap' if cy < 900 else 's'

def trace(mask):
    mask = (cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 3.5) > 0.5).astype(np.uint8)   # soften the pixel steps
    with tempfile.TemporaryDirectory() as t:
        p = os.path.join(t, 'm.pbm')
        cv2.imwrite(p, ((1 - mask) * 255).astype(np.uint8))
        subprocess.run(['potrace', p, '-s', '-o', os.path.join(t, 'o.svg'), '-t', '60', '-a', '1.25', '-O', '0.6', '--flat'], check=True)
        svg = open(os.path.join(t, 'o.svg')).read()
    tr = re.search(r'<g transform="([^"]+)"', svg).group(1)
    return tr, ' '.join(re.findall(r' d="([^"]+)"', svg))

parts = {}
dbg = np.full((H, W, 3), 245, np.uint8)
cols = {'L': (40, 40, 160), 'e': (40, 140, 40), 'o': (160, 60, 40), 'ap': (20, 120, 160), 's': (140, 40, 140)}
for nm in ['L', 'e', 'o', 'ap', 's']:
    ids = [i for i in comps if letter(i) == nm]
    mk = np.isin(lab, ids).astype(np.uint8)
    if nm == 'L':   # the glare on the steel breaks the stem where it meets the foot: bridge it along the stroke
        cv2.line(mk, (520, 880), (470, 1000), 1, 26); cv2.line(mk, (470, 1000), (440, 1040), 1, 20)
    mk = cv2.morphologyEx(mk, cv2.MORPH_CLOSE, disk(22 if nm == 'L' else 10))   # bridge the gaps the steel glare leaves
    ys, xs = np.nonzero(mk)
    tr, d = trace(mk)
    parts[nm] = {'d': d, 'box': [int(xs.min()), int(ys.min()), int(xs.max() - xs.min()), int(ys.max() - ys.min())]}
    dbg[mk.astype(bool)] = cols[nm]
Hc = int(H * 0.76)
json.dump({'viewBox': [0, 0, W, Hc], 'transform': tr, 'parts': parts}, open(os.path.join(HERE, 'parts.json'), 'w'))
cv2.imwrite(os.path.join(HERE, 'debug.png'), np.hstack([img, dbg]))
print('viewBox', W, H, 'transform', tr)
