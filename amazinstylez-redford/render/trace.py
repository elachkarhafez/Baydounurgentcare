"""Trace the Amazin Stylez wordmark into SVG paths.

Source: render/srcimg/logo-jar.png, a close-up of the label on their own
"Amazin Stylez Growth Balm" jar, from an owner photo on the business's Google
Maps listing (Sep 2020), screenshotted 1 Dec 2026 (image CDN blocked here).
The mark is: "Amazin" in purple brush script, a purple blow-dryer, "stylez"
in a heavy black script and a black rat-tail comb under it.

Method (after holybaklava/render/trace.py): upscale 3x, bilateral filter,
split purple ink from black ink by HSV, morphology clean-up, potrace CLI per
connected part, parts sorted left to right. "Growth Balm" is cropped off.
Writes render/parts.json, render/logo.svg and render/debug.png.
"""
import json, os, re, subprocess, tempfile
import cv2, numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
src = cv2.imread(os.path.join(HERE, 'srcimg', 'logo-jar.png'))
src = src[0:512, 30:990]                      # wordmark + tail of the A
S = 3
im = cv2.resize(src, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC)
im = cv2.bilateralFilter(im, 9, 40, 9)
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
H_, S_, V_ = [hsv[..., i].astype(int) for i in range(3)]
lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(int)
L = lab[..., 0]
# ink = clearly darker than the local label colour (a big blur of L), joined
# with the strict purple and black masks so the glittery thick strokes close.
bgL = cv2.GaussianBlur(L.astype(np.float32), (0, 0), 40)
strict_dark = (V_ < 95)
strict_purple = (S_ > 95) & (V_ >= 95) & (V_ < 215) & (H_ > 120) & (H_ < 165)
ink = ((L < bgL - 28) | strict_dark | strict_purple).astype(np.uint8) * 255
ink = cv2.morphologyEx(ink, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
ink = cv2.morphologyEx(ink, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
def fill_holes(m):
    cs, hier = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    out = m.copy()
    if hier is not None:
        for i, c in enumerate(cs):
            if hier[0][i][3] >= 0 and cv2.contourArea(c) < 2500:
                cv2.drawContours(out, [c], -1, 255, -1)
    return out
ink = fill_holes(ink)
def clean(m, mn):
    n, labl, st, _ = cv2.connectedComponentsWithStats(m)
    out = np.zeros_like(m)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] >= mn:
            out[labl == i] = 255
    return out
# drop "Growth Balm" (below y 395 right of the A's tail) and the jar's side text
ink[395 * S:, 370 * S:] = 0
ink[330 * S:, :40 * S] = 0
ink = clean(ink, 1200)
# "stylez" and the comb are printed black and sit right of the "n" (x > 1940
# at 3x); everything left of that, dryer included, is the purple ink.
xx = np.arange(ink.shape[1])[None, :].repeat(ink.shape[0], 0)
dark = np.where(xx > 1940, ink, 0).astype(np.uint8)
purple = np.where(xx <= 1940, ink, 0).astype(np.uint8)

def potrace(m):
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, 'm.pbm'); cv2.imwrite(p, 255 - m)
        out = os.path.join(d, 'm.svg')
        subprocess.run(['potrace', p, '-s', '-o', out, '--turdsize', '40',
                        '--alphamax', '1.0', '--opttolerance', '0.4', '--flat'], check=True)
        svg = open(out).read()
    tr = re.search(r'<g transform="([^"]+)"', svg)
    return (tr.group(1) if tr else ''), ' '.join(re.findall(r'<path d="([^"]+)"', svg))

ys, xs = np.where((dark | purple) > 0)
x0, x1 = max(0, xs.min() - 10), min(dark.shape[1], xs.max() + 10)
y0, y1 = max(0, ys.min() - 10), min(dark.shape[0], ys.max() + 10)
W, Hh = int(x1 - x0), int(y1 - y0)
parts = []
for ink, m in (('purple', purple), ('black', dark)):
    m = m[y0:y1, x0:x1]
    n, labl, st, _ = cv2.connectedComponentsWithStats(m)
    for i in range(1, n):
        mm = np.where(labl == i, 255, 0).astype(np.uint8)
        tr, d = potrace(mm)
        parts.append({'ink': ink, 'x': int(st[i, 0]), 'y': int(st[i, 1]), 'w': int(st[i, 2]),
                      'h': int(st[i, 3]), 'area': int(st[i, 4]), 'transform': tr, 'd': d})
parts.sort(key=lambda p: p['x'])
json.dump({'w': W, 'h': Hh, 'parts': parts}, open(os.path.join(HERE, 'parts.json'), 'w'))
col = {'purple': '#7d3c98', 'black': '#1b1420'}
gs = ''.join(f'<path fill="{col[p["ink"]]}" transform="{p["transform"]}" d="{p["d"]}"/>' for p in parts)
open(os.path.join(HERE, 'logo.svg'), 'w').write(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {Hh}">{gs}</svg>')
dbg = np.full((Hh, W, 3), 255, np.uint8)
dbg[purple[y0:y1, x0:x1] > 0] = (152, 60, 125)
dbg[dark[y0:y1, x0:x1] > 0] = (32, 20, 27)
cv2.imwrite(os.path.join(HERE, 'debug.png'), dbg)
# palette samples
pm = purple > 0; dm = dark > 0
print('purple median BGR', np.median(im[pm], axis=0), 'black median', np.median(im[dm], axis=0))
bg = ~(pm | dm); print('label bg median', np.median(im[bg], axis=0))
print(W, Hh, len(parts), [(p['ink'], p['x'], p['area']) for p in parts])
