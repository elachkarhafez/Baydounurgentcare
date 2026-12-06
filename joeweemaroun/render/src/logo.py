"""Joewee has no logo, so this builds one from what she uses: a drawn curl (her bio's 'curls', her hair) and her name in
Lalezar, the lettering on her own reel cover ('POV ضاهر مع اصحابك بس صار عمرك فوق التلاتين', post DglMzjdR-zv).
The small line is Cairo Bold, the face of the auto-captions burned into her reels (post DgYMZ8RxNOy).
Glyph outlines come from the font files with fontTools, so every letter is a real path the intro can draw.
Writes ../parts.json for kit/prime. Run: /usr/bin/python3 -I joeweemaroun/render/src/logo.py"""
import json, math, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen

HERE = os.path.dirname(os.path.abspath(__file__))
R = os.path.dirname(HERE)
GOLD, HONEY, PINK, INK, LEAF = '#C99A5B', '#A5875A', '#DB4581', '#2E1C18', '#42451F'
parts = []
fonts = {}


def font(name):
    if name not in fonts:
        fonts[name] = TTFont(os.path.join(R, 'fonts', name))
    return fonts[name]


def glyph(fname, ch, x, base, size, pid, fill, group, track=0):
    f = font(fname)
    gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm
    name = cmap[ord(ch)]; s = size / upm
    t = (s, 0, 0, -s, x, base)
    pen = SVGPathPen(gs); gs[name].draw(TransformPen(pen, t))
    bp = BoundsPen(gs); gs[name].draw(TransformPen(bp, t))
    b = bp.bounds
    if b:
        parts.append({'id': pid, 'd': pen.getCommands(), 'fill': fill, 'group': group, 'bbox': [b[0], b[1], b[2], b[3]]})
    return x + gs[name].width * s + track


def band(center, widths):
    """a filled ribbon around a centre line, width per point"""
    L, Rr = [], []
    n = len(center)
    for i, (x, y) in enumerate(center):
        x0, y0 = center[max(0, i - 1)]; x1, y1 = center[min(n - 1, i + 1)]
        dx, dy = x1 - x0, y1 - y0; l = math.hypot(dx, dy) or 1
        nx, ny = -dy / l, dx / l; w = widths[i] / 2
        L.append((x + nx * w, y + ny * w)); Rr.append((x - nx * w, y - ny * w))
    pts = L + Rr[::-1]
    return 'M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in pts) + 'Z', pts


def bb(pts):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    return [min(xs), min(ys), max(xs), max(ys)]


# --- the curl: a ringlet that winds out from its centre and drops into a tail ------------------------------------------
cx, cy = 62, 66
cl, ws = [], []
T = 2.25 * 2 * math.pi
N = 160
for k in range(N + 1):
    t = T * k / N
    r = 4 + 4.3 * t
    a = t - math.pi / 2
    cl.append((cx + r * math.cos(a), cy + r * math.sin(a) * 0.92))
    u = k / N
    ws.append(2.5 + 13.5 * min(1, u * 1.35) ** .9)
# tail: carry on from the last point and drop down, curling back in
lx, ly = cl[-1]
for k in range(1, 41):
    u = k / 40
    cl.append((lx - 3 * math.sin(u * math.pi) - 16 * u * u, ly + 50 * u))
    ws.append(max(2.2, 16 * (1 - u) ** 1.1))
d, pts = band(cl, ws)
parts.append({'id': 'curl', 'd': d, 'fill': GOLD, 'group': 'mark', 'bbox': bb(pts)})
# a highlight strand on the curl
hl, hw = [], []
for k in range(0, 70):
    t = T * (0.5 + 0.3 * k / 69)
    r = 4 + 4.3 * t
    a = t - math.pi / 2
    hl.append((cx + (r - 2) * math.cos(a), cy + (r - 2) * math.sin(a) * .92))
    hw.append(2 + 3 * math.sin(math.pi * k / 69))
d2, pts2 = band(hl, hw)
parts.append({'id': 'shine', 'd': d2, 'fill': '#F3D9A8', 'group': 'mark', 'bbox': bb(pts2)})

# --- the name ---------------------------------------------------------------------------------------------------------
x = 140
base = 118
for i, ch in enumerate('Joewee'):
    x = glyph('Lalezar-400.ttf', ch, x, base, 132, 'w%d' % i, INK, 'word', track=1)
# the small line, her bio
x2 = 144
for i, ch in enumerate('beauty, curls & vibes'):
    if ch == ' ':
        x2 += 9
        continue
    x2 = glyph('Cairo-700.ttf', ch, x2, 166, 30, 's%d' % i, PINK, 'sub', track=.6)

allb = [p['bbox'] for p in parts]
x0 = min(b[0] for b in allb) - 6; y0 = min(b[1] for b in allb) - 6
x1 = max(b[2] for b in allb) + 6; y1 = max(b[3] for b in allb) + 6
out = {'viewBox': [round(x0, 1), round(y0, 1), round(x1 - x0, 1), round(y1 - y0, 1)], 'parts': parts}
json.dump(out, open(os.path.join(R, 'parts.json'), 'w'))
print('parts', len(parts), 'viewBox', out['viewBox'])
