"""Trace the Upscale Spaces logo into SVG paths.

Sources (both captured 1 Dec 2026 as region screenshots in the browser, since
the image CDN is blocked by the proxy for direct downloads):
- render/srcimg/mark.png: the gold "U" line mark on the storefront sign, from
  the owner's own exterior photo on the Google Maps listing ("By owner" tab,
  photo 1), shown at 4032 px and cropped around the mark.
- render/srcimg/word2.png: the same sign, wordmark + contact line. The
  wordmark matches Montserrat SemiBold (rendered over the crop and compared),
  so the letters are built from Montserrat glyph outlines (fontTools) rather
  than a blurry trace of an overcast phone photo.

Method: bilateral filter, gold mask = Otsu on the LAB b* (yellow) channel, deskew by the mark's outer box
(minAreaRect), upscale 4x, blur the mask a little, potrace the filled shape,
and take the outer contours as stroke paths for the draw-in. Writes
render/parts.json and render/debug.png.
"""
import json, os, re, subprocess, tempfile
import cv2
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

HERE = os.path.dirname(os.path.abspath(__file__))
im = cv2.imread(os.path.join(HERE, 'srcimg', 'mark.png'))
im = cv2.bilateralFilter(im, 9, 40, 9)
b = cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2LAB)[..., 2], (0, 0), 1.5)
roi = b[100:450, 160:510]  # the sign panel around the mark
t, _ = cv2.threshold(roi, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
keep = np.zeros_like(b)
keep[100:450, 160:510] = np.where(roi > t, 255, 0)
ys, xs = np.nonzero(keep)
rect = cv2.minAreaRect(np.column_stack([xs, ys]).astype(np.float32))
ang = rect[2]
if ang > 45:
    ang -= 90
if ang < -45:
    ang += 90
ang = -1.3  # measured from the two top rules of the mark (minAreaRect is pulled by the round bowl)
Mrot = cv2.getRotationMatrix2D(rect[0], ang, 1.0)
rot = cv2.warpAffine(keep, Mrot, (keep.shape[1], keep.shape[0]), flags=cv2.INTER_CUBIC)
ys, xs = np.nonzero(rot > 127)
x0, x1, y0, y1 = xs.min() - 4, xs.max() + 5, ys.min() - 4, ys.max() + 5
crop = rot[y0:y1, x0:x1]
S = 4
big = cv2.resize(crop, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC)
big = cv2.GaussianBlur(big, (0, 0), 3)
bw = np.where(big > 127, 255, 0).astype(np.uint8)
h, w = bw.shape


def potrace(mask):
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, 'm.pbm')
        cv2.imwrite(p, 255 - mask)
        out = os.path.join(d, 'm.svg')
        subprocess.run(['potrace', p, '-s', '-o', out, '--turdsize', '60',
                        '--alphamax', '0.9', '--opttolerance', '0.3', '--flat'], check=True)
        svg = open(out).read()
    tr = re.search(r'<g transform="([^"]+)"', svg).group(1)
    ds = re.findall(r'<path d="([^"]+)"', svg)
    return tr, ' '.join(ds)


tr, d = potrace(bw)
# outer contours as simple polylines for the stroke draw-in
cs, _ = cv2.findContours(bw, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
strokes = []
for c in sorted(cs, key=lambda c: cv2.boundingRect(c)[0]):
    if cv2.contourArea(c) < 20000:
        continue
    c = cv2.approxPolyDP(c, 2.5, True)
    pts = c.reshape(-1, 2)
    strokes.append('M' + ' L'.join(f'{x},{y}' for x, y in pts) + ' Z')

# wordmark from Montserrat SemiBold glyphs
f = TTFont(os.path.join(HERE, '..', 'fonts', 'montserrat.woff2'))
if 'fvar' in f:
    from fontTools.varLib.instancer import instantiateVariableFont
    f = instantiateVariableFont(f, {'wght': 620})
gs = f.getGlyphSet()
cmap = f.getBestCmap()
upm = f['head'].unitsPerEm
cap = f['OS/2'].sCapHeight
track = 0.03 * upm
letters, x = [], 0
for ch in 'UPSCALE SPACES':
    gname = cmap[ord(ch)]
    if ch != ' ':
        pen = SVGPathPen(gs)
        tp = TransformPen(pen, (1, 0, 0, -1, x, cap))
        gs[gname].draw(tp)
        letters.append({'ch': ch, 'd': pen.getCommands(), 'x': x, 'w': gs[gname].width})
    x += gs[gname].width + track
word_w = x - track

json.dump({'mark': {'w': w, 'h': h, 'transform': tr, 'd': d, 'strokes': strokes},
           'word': {'w': round(word_w), 'h': cap, 'letters': letters}},
          open(os.path.join(HERE, 'parts.json'), 'w'))

dbg = cv2.cvtColor(bw, cv2.COLOR_GRAY2BGR)
for s in cs:
    cv2.drawContours(dbg, [s], -1, (0, 0, 255), 3)
cv2.imwrite(os.path.join(HERE, 'debug.png'), dbg)
print('mark', w, h, 'angle', round(ang, 2), 'strokes', len(strokes), 'word', round(word_w), cap)
