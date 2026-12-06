"""Raya's mark: her name in Poppins Bold (the face on her reel captions) plus a drawn cherry pair (her bio emoji).
Writes parts.json in the prime engine format and preview.png. Run: /usr/bin/python3 -I make-logo.py"""
import os, json, math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

HERE = os.path.dirname(os.path.abspath(__file__))
font = TTFont(os.path.join(HERE, 'fonts/Poppins-Bold.ttf'))
gs, cmap = font.getGlyphSet(), font.getBestCmap()
S = 0.2
INK, CHERRY, DEEP, LEAF, GLOSS = '#221B19', '#DC383B', '#5E1002', '#579D84', '#FFF4F1'

parts, x = [], 0.0
ids = ['R', 'a1', 'y', 'a2']
for ch, pid in zip('Raya', ids):
    g = cmap[ord(ch)]
    pen = SVGPathPen(gs)
    tp = TransformPen(pen, (S, 0, 0, -S, x, 0))
    gs[g].draw(tp)
    bp = BoundsPen(gs)
    gs[g].draw(TransformPen(bp, (S, 0, 0, -S, x, 0)))
    b = bp.bounds
    parts.append({'id': pid, 'd': pen.getCommands(), 'fill': INK, 'group': 'word', 'bbox': [b[0], b[1], b[2], b[3]]})
    x += gs[g].width * S - 4   # Poppins Bold, tracked in a touch like her captions

def f(v): return ('%.2f' % v).rstrip('0').rstrip('.')

def cherry(cx, cy, r):
    # a round fruit with a soft dimple where the stem goes in
    k = 0.5523 * r
    top, d = cy - r * 0.86, r * 0.18
    return ('M%s %s' % (f(cx), f(top + d)) +
            'C%s %s %s %s %s %s' % (f(cx + r * .25), f(top - d * .6), f(cx + r), f(cy - r * .9), f(cx + r), f(cy)) +
            'C%s %s %s %s %s %s' % (f(cx + r), f(cy + k), f(cx + k), f(cy + r), f(cx), f(cy + r)) +
            'C%s %s %s %s %s %s' % (f(cx - k), f(cy + r), f(cx - r), f(cy + k), f(cx - r), f(cy)) +
            'C%s %s %s %s %s %s' % (f(cx - r), f(cy - r * .9), f(cx - r * .25), f(top - d * .6), f(cx), f(top + d)) + 'Z')

def ribbon(p0, p1, p2, w0, w1, n=24):
    # a quadratic stem drawn as a filled ribbon that tapers from w0 to w1
    L, R = [], []
    for i in range(n + 1):
        t = i / n
        px = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0]
        py = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]
        dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0])
        dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1])
        m = math.hypot(dx, dy) or 1
        nx, ny = -dy / m, dx / m
        w = (w0 + (w1 - w0) * t) / 2
        L.append((px + nx * w, py + ny * w)); R.append((px - nx * w, py - ny * w))
    pts = L + R[::-1]
    return 'M' + ' L'.join('%s %s' % (f(a), f(b)) for a, b in pts) + 'Z'

def gloss(cx, cy, r):
    # a crescent highlight on the upper left of the fruit
    a = (cx - r * .62, cy - r * .12); b = (cx - r * .12, cy - r * .62)
    return ('M%s %s' % (f(a[0]), f(a[1])) +
            'Q%s %s %s %s' % (f(cx - r * .62), f(cy - r * .66), f(b[0]), f(b[1])) +
            'Q%s %s %s %s' % (f(cx - r * .44), f(cy - r * .4), f(a[0]), f(a[1])) + 'Z')

def leaf(px, py, ang, ln, wd):
    ca, sa = math.cos(ang), math.sin(ang)
    P = lambda u, v: (px + u * ca - v * sa, py + u * sa + v * ca)
    tip, c1, c2, c3, c4 = P(ln, 0), P(ln * .35, -wd), P(ln * .8, -wd * .6), P(ln * .8, wd * .55), P(ln * .35, wd * .9)
    return ('M%s %s' % (f(px), f(py)) + 'C%s %s %s %s %s %s' % (f(c1[0]), f(c1[1]), f(c2[0]), f(c2[1]), f(tip[0]), f(tip[1])) +
            'C%s %s %s %s %s %s' % (f(c3[0]), f(c3[1]), f(c4[0]), f(c4[1]), f(px), f(py)) + 'Z')

r = 27
c1 = (x + 38, -r + 1)          # front cherry sits on the baseline
c2 = (x + 90, -r - 12)         # back cherry hangs a little higher
knot = (x + 80, -146)          # where the stems meet, level with the cap height
cherry_parts = [
    {'id': 'stem1', 'd': ribbon((c1[0] + 1, c1[1] - r * .72), (c1[0] + 8, -100), knot, 5.2, 3.4), 'fill': DEEP, 'group': 'stem'},
    {'id': 'stem2', 'd': ribbon((c2[0], c2[1] - r * .72), (c2[0] + 6, -110), knot, 5.2, 3.4), 'fill': DEEP, 'group': 'stem'},
    {'id': 'leaf', 'd': leaf(knot[0] - 1, knot[1] + 2, math.radians(-12), 46, 13), 'fill': LEAF, 'group': 'stem'},
    {'id': 'fruit1', 'd': cherry(c1[0], c1[1], r), 'fill': CHERRY, 'group': 'fruit'},
    {'id': 'fruit2', 'd': cherry(c2[0], c2[1], r), 'fill': CHERRY, 'group': 'fruit'},
    {'id': 'gloss1', 'd': gloss(c1[0], c1[1], r), 'fill': GLOSS, 'group': 'gloss'},
    {'id': 'gloss2', 'd': gloss(c2[0], c2[1], r), 'fill': GLOSS, 'group': 'gloss'},
]

# bbox from sampled path points (good enough for staging and particles)
import re
def bbox(d):
    nums = [float(v) for v in re.findall(r'-?\d+(?:\.\d+)?', d)]
    xs, ys = nums[0::2], nums[1::2]
    return [min(xs), min(ys), max(xs), max(ys)]
for p in cherry_parts:
    p['bbox'] = bbox(p['d'])
parts += cherry_parts

x0 = min(p['bbox'][0] for p in parts) - 6; y0 = min(p['bbox'][1] for p in parts) - 6
x1 = max(p['bbox'][2] for p in parts) + 6; y1 = max(p['bbox'][3] for p in parts) + 6
P = {'viewBox': [round(x0, 1), round(y0, 1), round(x1 - x0, 1), round(y1 - y0, 1)], 'parts': parts}
json.dump(P, open(os.path.join(HERE, 'parts.json'), 'w'))
svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s" width="%d" height="%d"><rect x="%s" y="%s" width="100%%" height="100%%" fill="#F2E6E3"/>%s</svg>' % (
    ' '.join(map(str, P['viewBox'])), P['viewBox'][2] * 3, P['viewBox'][3] * 3, P['viewBox'][0], P['viewBox'][1],
    ''.join('<path d="%s" fill="%s"/>' % (p['d'], p['fill']) for p in parts))
open(os.path.join(HERE, 'preview.svg'), 'w').write(svg)
print('viewBox', P['viewBox'], len(parts), 'parts')
