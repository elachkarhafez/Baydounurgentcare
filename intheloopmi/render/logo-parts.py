"""Assemble render/parts.json for the In The Loop badge from the traced layers (layers/t-*/parts.json) plus the
geometric pieces of the badge: white disc, navy sky dome, gold ring, pin hole and the little teal MI seal.
Every traced shape is in the 6x space of the 262 px IG avatar crop (ring centre 789,791).
Run after logo-layers.py and trace.py on each mask:  /usr/bin/python3 -I logo-parts.py"""
import json, math, os
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
L = lambda n: json.load(open(os.path.join(HERE, 'layers', 't-' + n, 'parts.json')))['parts']
CX, CY = 789, 791
NAVY, GOLD, TEAL, WHITE = '#152846', '#DAB055', '#5EBFB2', '#FFFFFF'


def arc(cx, cy, r, a0, a1, move=True):
    """cubic bezier arc from angle a0 to a1 (radians, screen coords), split into pieces of at most 90 degrees"""
    n = max(1, math.ceil(abs(a1 - a0) / (math.pi / 2) - 1e-9))
    da = (a1 - a0) / n
    k = 4 / 3 * math.tan(da / 4)
    pt = lambda a: (cx + r * math.cos(a), cy + r * math.sin(a))
    x, y = pt(a0)
    d = f'M{x:.1f} {y:.1f}' if move else ''
    for i in range(n):
        b0, b1 = a0 + i * da, a0 + (i + 1) * da
        x0, y0 = pt(b0); x3, y3 = pt(b1)
        x1, y1 = x0 - k * r * math.sin(b0), y0 + k * r * math.cos(b0)
        x2, y2 = x3 + k * r * math.sin(b1), y3 - k * r * math.cos(b1)
        d += f'C{x1:.1f} {y1:.1f} {x2:.1f} {y2:.1f} {x3:.1f} {y3:.1f}'
    return d


def circ(cx, cy, r, ccw=False):
    return arc(cx, cy, r, math.pi, -math.pi if ccw else 3 * math.pi) + 'Z'


def part(id, d, fill, bbox, group):
    return {'id': id, 'd': d, 'fill': fill, 'bbox': [round(v, 1) for v in bbox], 'group': group}


parts = []
parts.append(part('disc', circ(CX, CY, 690), WHITE, [CX - 690, CY - 690, CX + 690, CY + 690], 'base'))
R, HY = 548, 772
hx = math.sqrt(R * R - (HY - CY) ** 2)
e = math.asin((CY - HY) / R)   # the horizon sits a little above the ring centre
parts.append(part('dome', arc(CX, CY, R, -math.pi + e, -e) + 'Z', NAVY, [CX - hx, CY - R, CX + hx, HY], 'dome'))
for k, p in enumerate(sorted(L('sky'), key=lambda p: p['bbox'][0])):
    parts.append(part('b%d' % k, p['d'], WHITE, p['bbox'], 'sky'))
parts.append(part('ring', circ(CX, CY, 620) + circ(CX, CY, 546, ccw=True), GOLD, [CX - 620, CY - 620, CX + 620, CY + 620], 'ring'))
pin = L('pin')[0]
parts.append(part('pin', pin['d'], TEAL, pin['bbox'], 'pin'))
parts.append(part('hole', circ(789.5, 449.5, 63.5), WHITE, [726, 386, 853, 513], 'pin'))
word = sorted(L('word'), key=lambda p: (p['bbox'][1] > 990, p['bbox'][0]))
for k, p in enumerate(word):
    parts.append(part('w%d' % k, p['d'], NAVY, p['bbox'], 'top' if k < 5 else 'loop'))

# the MI seal: teal dot measured from the posterized badge, letters drawn as blocks (too small in the source to trace)
a = np.asarray(Image.open(os.path.join(HERE, 'srcimg/logo-clean.png')))
teal = (a[..., 0] == 94) & (a[..., 3] > 0)
teal[:1150] = False
ys, xs = np.nonzero(ndimage.binary_fill_holes(teal))
mx, my = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
mr = ((xs.max() - xs.min()) + (ys.max() - ys.min())) / 4
parts.append(part('seal', circ(round(mx, 1), round(my, 1), round(mr, 1)), TEAL, [mx - mr, my - mr, mx + mr, my + mr], 'seal'))
h, t = mr * .62, mr * .15          # letter height and stroke
x0, y0, y1 = mx - mr * .5, my - h / 2, my + h / 2
mw = mr * .62
M = (f'M{x0:.1f} {y1:.1f}V{y0:.1f}H{x0 + t:.1f}L{x0 + mw / 2:.1f} {y0 + h * .48:.1f}L{x0 + mw - t:.1f} {y0:.1f}H{x0 + mw:.1f}V{y1:.1f}'
     f'H{x0 + mw - t:.1f}V{y0 + h * .3:.1f}L{x0 + mw / 2:.1f} {y0 + h * .72:.1f}L{x0 + t:.1f} {y0 + h * .3:.1f}V{y1:.1f}Z')
ix = x0 + mw + mr * .16
I = f'M{ix:.1f} {y0:.1f}H{ix + t:.1f}V{y1:.1f}H{ix:.1f}Z'
parts.append(part('mi', M + I, WHITE, [x0, y0, ix + t, y1], 'seal'))

vb = [CX - 700, CY - 700, 1400, 1400]
json.dump({'viewBox': vb, 'name': 'In The Loop', 'parts': parts}, open(os.path.join(HERE, 'parts.json'), 'w'))
print(len(parts), 'parts; seal', round(mx), round(my), round(mr))
