"""A2 Mobile Detailing logo -> render/parts.json (the Sign engine's format).

Source: srcimg/logo.png, a 200x200 crop of their IG avatar from the user's screenshot (src/user/ig-profile.png).
- A, 2, the car line, taillight and speed streaks: colour masks of the source, upscaled 8x, potraced.
- the silver ring and the red ring: measured from the source (centre 100,99.5; r 93.7 and 89) and drawn as true circles.
- MOBILE / DETAILING: the logo's wide caps are Michroma (rendered over the crop and matched), so each letter is the
  Michroma outline fitted to the letter's measured box in the source.
- the rules and the four-point sparkle under the wordmark: measured and drawn.
Run: /usr/bin/python3 -I render/logo.py  (needs potrace, Pillow, numpy, scipy, fontTools; Michroma TTF path via $MICHROMA)
"""
import os, re, json, subprocess, tempfile, math
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
K = 8
src = Image.open(os.path.join(HERE, 'srcimg/logo.png')).convert('RGB')
W0, H0 = src.size
big = np.array(src.resize((W0 * K, H0 * K), Image.LANCZOS)).astype(float)
R, G, B = big[..., 0], big[..., 1], big[..., 2]
br = big.mean(2)
sat = big.max(2) - big.min(2)
red = R - (G + B) / 2
yy, xx = np.mgrid[0:H0 * K, 0:W0 * K] / K
rad = np.hypot(xx - 100, yy - 99.5)
inside = rad < 86
tmp = tempfile.mkdtemp()


def trace(m, alpha=1.0, turd=None):
    ys, xs = np.nonzero(m)
    y0, x0 = max(0, ys.min() - 4), max(0, xs.min() - 4)
    y1, x1 = ys.max() + 5, xs.max() + 5
    Image.fromarray(~m[y0:y1, x0:x1]).save(tmp + '/c.pbm')
    subprocess.run(['potrace', tmp + '/c.pbm', '-s', '-a', str(alpha), '-O', '0.4', '-t', str(turd or int(1.5 * K * K)), '-o', tmp + '/c.svg'], check=True)
    s = open(tmp + '/c.svg').read()
    tx, ty, sx, sy = map(float, re.search(r'translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)', s).groups())
    out = []
    for d in re.findall(r'<path d="([^"]+)"', s):
        o, pair, cmd = [], [], None
        for tok in re.findall(r'[a-zA-Z]|-?[\d.]+', d):
            if tok.isalpha():
                cmd = tok; o.append(tok); pair = []; continue
            pair.append(float(tok))
            if len(pair) == 2:
                x, y = pair
                X, Y = (sx * x / K, sy * y / K) if cmd.islower() else ((tx + sx * x + x0) / K, (ty + sy * y + y0) / K)
                o.append('%.2f %.2f' % (X, Y)); pair = []
        out.append(' '.join(o))
    return re.sub(r' ?([a-zA-Z]) ?', r'\1', ' '.join(out))


def bbox_of(m):
    ys, xs = np.nonzero(m)
    return [round(xs.min() / K, 2), round(ys.min() / K, 2), round((xs.max() + 1) / K, 2), round((ys.max() + 1) / K, 2)]


def clean(m, close=2, open_=1):
    if close: m = ndimage.binary_closing(m, iterations=close)
    if open_: m = ndimage.binary_opening(m, iterations=open_)
    return m


parts = []


def add(pid, d, fill, bb, group):
    parts.append({'id': pid, 'd': d, 'fill': fill, 'bbox': bb, 'group': group})


# ---- rings (true circles, two arcs each way so nonzero and evenodd both punch the hole)
def circle(cx, cy, r, cw=True):
    k = r * 0.5523
    if cw:
        return ('M%.2f %.2fC%.2f %.2f %.2f %.2f %.2f %.2fC%.2f %.2f %.2f %.2f %.2f %.2fC%.2f %.2f %.2f %.2f %.2f %.2fC%.2f %.2f %.2f %.2f %.2f %.2fZ' %
                (cx, cy - r, cx + k, cy - r, cx + r, cy - k, cx + r, cy, cx + r, cy + k, cx + k, cy + r, cx, cy + r,
                 cx - k, cy + r, cx - r, cy + k, cx - r, cy, cx - r, cy - k, cx - k, cy - r, cx, cy - r))
    return ('M%.2f %.2fC%.2f %.2f %.2f %.2f %.2f %.2fC%.2f %.2f %.2f %.2f %.2f %.2fC%.2f %.2f %.2f %.2f %.2f %.2fC%.2f %.2f %.2f %.2f %.2f %.2fZ' %
            (cx, cy - r, cx - k, cy - r, cx - r, cy - k, cx - r, cy, cx - r, cy + k, cx - k, cy + r, cx, cy + r,
             cx + k, cy + r, cx + r, cy + k, cx + r, cy, cx + r, cy - k, cx + k, cy - r, cx, cy - r))


def annulus(cx, cy, r0, r1):
    return circle(cx, cy, r1, True) + circle(cx, cy, r0, False)


add('ring', annulus(100, 99.5, 92.7, 94.7), '#D9D9D9', [5.3, 4.8, 194.7, 194.2], 'ring')
add('redring', annulus(100, 99.5, 88.2, 89.8), '#B3261C', [10.2, 9.7, 189.8, 189.3], 'ring')

# ---- chrome A and red 2
chrome = (br > 95) & (sat < 45) & inside
lab, n = ndimage.label(clean(chrome, 1, 0))
sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
a_id = int(np.argmax(sizes)) + 1
chrome2 = (br > 60) & (sat < 45) & inside
lab, n = ndimage.label(clean(chrome2, 1, 0))
sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
a0 = lab == (int(np.argmax(sizes)) + 1)
ys_, xs_ = np.nonzero(a0)
A = np.zeros_like(a0)
for i in range(1, n + 1):
    c = lab == i
    if sizes[i - 1] > 30 * K * K / 4:
        cy_, cx_ = np.nonzero(c)
        if 60 * K < cy_.mean() < 122 * K and cx_.mean() < 115 * K: A |= c
A = clean(A, 2, 1)
add('A', trace(A), '#D9D9D9', bbox_of(A), 'mark')

redm = (red > 55) & (R > 110) & inside
lab2, n2 = ndimage.label(clean(redm, 2, 1))
s2 = ndimage.sum(np.ones_like(lab2), lab2, range(1, n2 + 1))
two = lab2 == (int(np.argmax(s2)) + 1)
add('two', trace(two), '#B3261C', bbox_of(two), 'mark')

# ---- car silhouette line (bright, thin, above the A) + taillight + streaks
abox = bbox_of(A)
carzone = (yy < 72) & (yy > 35) & inside
light = (br > 70) & (sat < 60) & carzone & ~ndimage.binary_dilation(A, iterations=6)
light = ndimage.binary_closing(light, iterations=2)
lab3, n3 = ndimage.label(light)
keep = np.zeros_like(light)
for i in range(1, n3 + 1):
    c = lab3 == i
    if c.sum() > 40 * K: keep |= c
add('car', trace(keep, 1.0, 8), '#E7E7E7', bbox_of(keep), 'car')

tz = (red > 40) & (R > 100) & (xx < 40) & (yy > 55) & (yy < 75)
if tz.any():
    tz = ndimage.binary_dilation(tz, iterations=2)
    add('tail', trace(tz, 1.0, 4), '#E0452E', bbox_of(tz), 'car')
st = (red > 35) & (R > 70) & (xx > 125) & (yy > 35) & (yy < 70) & inside
st = ndimage.binary_closing(st, iterations=2)
lab4, n4 = ndimage.label(st)
si = 0
for i in range(1, n4 + 1):
    c = lab4 == i
    if c.sum() > 12 * K:
        add('streak%d' % si, trace(c, 1.0, 4), '#B3261C', bbox_of(c), 'streaks'); si += 1

# ---- wordmark letters, Michroma outlines fitted to each measured letter box
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
font = TTFont(os.environ.get('MICHROMA', os.path.join(HERE, 'srcimg/Michroma-Regular.ttf')))
gs, cmap = font.getGlyphSet(), font.getBestCmap()


def glyph_bounds(ch):
    from fontTools.pens.boundsPen import BoundsPen
    bp = BoundsPen(gs); gs[cmap[ord(ch)]].draw(bp); return bp.bounds


def letters(word, band, fill, group, prefix, mask):
    """band: (y0, y1) rows of the word in source px. Letter columns come from the mask's column profile."""
    y0, y1 = band
    rows = (yy >= y0) & (yy <= y1)
    m = mask & rows
    cols = m.any(0)
    xs = np.nonzero(cols)[0]
    runs, start = [], xs[0]
    for a, b in zip(xs, xs[1:]):
        if b - a > K * .9:
            runs.append((start, a)); start = b
    runs.append((start, xs[-1]))
    runs = [(a / K, (b + 1) / K) for a, b in runs if (b - a) > K * .6]
    if len(runs) != len(word):
        print('WARN', word, 'columns found', len(runs), [(round(a, 1), round(b, 1)) for a, b in runs])
        # fall back: spread the word evenly over the measured span
        x0, x1 = runs[0][0], runs[-1][1]
        widths = [glyph_bounds(c)[2] - glyph_bounds(c)[0] for c in word]
        gap = (x1 - x0 - sum(widths) * ((y1 - y0) / 1100)) / max(1, len(word) - 1)
        runs, x = [], x0
        for w in widths:
            ww = w * ((y1 - y0) / 1100); runs.append((x, x + ww)); x += ww + gap
    ys = np.nonzero(m.any(1))[0]
    ty0, ty1 = ys.min() / K, (ys.max() + 1) / K
    for k, (ch, (a, b)) in enumerate(zip(word, runs)):
        gx0, gy0, gx1, gy1 = glyph_bounds(ch)
        sx = (b - a) / (gx1 - gx0) if ch != 'I' else (ty1 - ty0) / (gy1 - gy0)
        sy = (ty1 - ty0) / (gy1 - gy0)
        if ch == 'I':
            cx = (a + b) / 2; a = cx - (gx1 - gx0) * sx / 2
        pen = SVGPathPen(gs)
        tp = TransformPen(pen, (sx, 0, 0, -sy, a - gx0 * sx, ty1 + gy0 * sy))
        gs[cmap[ord(ch)]].draw(tp)
        d = re.sub(r'(-?\d+\.\d{3,})', lambda q: '%.2f' % float(q.group()), pen.getCommands())
        add('%s%d' % (prefix, k), d, fill, [round(a, 2), round(ty0, 2), round(a + (gx1 - gx0) * sx, 2), round(ty1, 2)], group)


white = (br > 120) & (sat < 50) & inside
letters('MOBILE', (121.5, 135), '#E7E7E7', 'mobile', 'm', white)
redt = (red > 25) & (R > 60) & inside
letters('DETAILING', (135.5, 144), '#C42A1E', 'detailing', 'd', redt)

# ---- rules and the sparkle (measured)
def rect(x0, y0, x1, y1):
    return 'M%.2f %.2fH%.2fV%.2fH%.2fZ' % (x0, y0, x1, y1, x0)


rule_y = 128.3
add('ruleL', rect(30.5, rule_y - .35, 45.5, rule_y + .35), '#7A1A15', [30.5, rule_y - .35, 45.5, rule_y + .35], 'rules')
add('ruleR', rect(154.5, rule_y - .35, 169.5, rule_y + .35), '#7A1A15', [154.5, rule_y - .35, 169.5, rule_y + .35], 'rules')
add('ruleB0', rect(46, 148.55, 96.5, 149.15), '#6E6D6D', [46, 148.55, 96.5, 149.15], 'rules')
add('ruleB1', rect(104.5, 148.55, 155, 149.15), '#6E6D6D', [104.5, 148.55, 155, 149.15], 'rules')
cx, cy, s = 100.6, 148.9, 4.2
add('spark', 'M%.2f %.2fQ%.2f %.2f %.2f %.2fQ%.2f %.2f %.2f %.2fQ%.2f %.2f %.2f %.2fQ%.2f %.2f %.2f %.2fZ' % (
    cx, cy - s, cx, cy, cx + s * .8, cy, cx, cy, cx, cy + s, cx, cy, cx - s * .8, cy, cx, cy, cx, cy - s), '#FFFFFF', [cx - s * .8, cy - s, cx + s * .8, cy + s], 'rules')

out = {'viewBox': [3, 3, 194, 194], 'source': 'logo.png (IG avatar crop)', 'parts': parts}
json.dump(out, open(os.path.join(HERE, 'parts.json'), 'w'), indent=1)

# preview: traced parts over the faded source, side by side with the source
import sys
sys.path.insert(0, os.path.join(HERE, '../../.claude/skills/ela-studio/kit/prime'))
from svgpath import raster
Z = 800
r = raster(parts, [0, 0, 200, 200], Z, bg='#000000')
srcz = src.resize((Z, Z), Image.LANCZOS)
pv = Image.new('RGB', (Z * 2, Z))
pv.paste(srcz, (0, 0)); pv.paste(r.convert('RGB'), (Z, 0))
pv.save(os.path.join(HERE, 'preview.png'))
print(len(parts), 'parts:', ' '.join(p['id'] for p in parts))
