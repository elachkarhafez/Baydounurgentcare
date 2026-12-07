"""Rebuild the TINT DEPT. wordmark as clean geometry.
Every number below was measured from render/srcimg/logo-clean.png, which is their Instagram avatar (150 px)
upscaled 12x and thresholded at mid-grey (see the trace in render/preview.png). The letters are straight stems
and bars plus elliptical bowls, so they are rebuilt as exact shapes instead of the lumpy potrace curves.
Writes render/parts.json (the format kit/prime/trace.py writes) and render/rebuild-check.png (overlay vs the bitmap).
Run: /usr/bin/python3 -I tintdept/render/logo-rebuild.py"""
import json, math, os
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OX, OY = 40, 40           # bitmap origin of the wordmark
TOP, BASE = 40, 291       # cap top / baseline in bitmap px


def q(v):
    return round(v - 0, 2)


class P:
    def __init__(self):
        self.cmds = []
        self.pts = []

    def M(self, x, y):
        self.cmds.append('M%.1f %.1f' % (x - OX, y - OY)); self.pts.append([(x, y)]); return self

    def L(self, x, y):
        self.cmds.append('L%.1f %.1f' % (x - OX, y - OY)); self.pts[-1].append((x, y)); return self

    def E(self, cx, cy, rx, ry, a0, a1, n=24):
        # elliptical arc approximated with points for the check raster, written as cubic beziers for the SVG
        segs = max(1, int(abs(a1 - a0) / (math.pi / 2) + .999))
        da = (a1 - a0) / segs
        for s in range(segs):
            t0, t1 = a0 + s * da, a0 + (s + 1) * da
            k = 4 / 3 * math.tan((t1 - t0) / 4)
            x0, y0 = cx + rx * math.cos(t0), cy + ry * math.sin(t0)
            x3, y3 = cx + rx * math.cos(t1), cy + ry * math.sin(t1)
            x1, y1 = x0 - k * rx * math.sin(t0), y0 + k * ry * math.cos(t0)
            x2, y2 = x3 + k * rx * math.sin(t1), y3 - k * ry * math.cos(t1)
            self.cmds.append('C%.1f %.1f %.1f %.1f %.1f %.1f' % (x1 - OX, y1 - OY, x2 - OX, y2 - OY, x3 - OX, y3 - OY))
        for j in range(1, n + 1):
            t = a0 + (a1 - a0) * j / n
            self.pts[-1].append((cx + rx * math.cos(t), cy + ry * math.sin(t)))
        return self

    def Z(self):
        self.cmds.append('Z'); return self

    @property
    def d(self):
        return ''.join(self.cmds)


def rect(p, x0, y0, x1, y1):
    return p.M(x0, y0).L(x1, y0).L(x1, y1).L(x0, y1).Z()


def T(x0, x1, sx0, sx1, bar=100):
    p = P()
    p.M(x0, TOP).L(x1, TOP).L(x1, bar).L(sx1, bar).L(sx1, BASE).L(sx0, BASE).L(sx0, bar).L(x0, bar).Z()
    return p


def N():
    p = P()
    ls0, ls1, rs0, rs1 = 315, 375, 458, 517
    # diagonal edges measured on rows 0.05-0.3 (right edge) and 0.7-0.95 (left edge)
    re = lambda y: 382 + .635 * (y - 52)
    le = lambda y: 411 + .65 * (y - 215)
    y_r = 52 + (rs0 - 382) / .635          # where the right edge meets the right stem
    y_l = 215 + (ls1 - 411) / .65          # where the left edge meets the left stem
    p.M(ls0, BASE).L(ls0, TOP).L(re(TOP), TOP).L(rs0, y_r).L(rs0, TOP).L(rs1, TOP).L(rs1, BASE).L(le(BASE), BASE).L(ls1, y_l).L(ls1, BASE).Z()
    return p


def D():
    p = P()
    x0, x1, xa = 755, 951, 851
    cy = (TOP + BASE) / 2
    p.M(x0, TOP).L(xa, TOP).E(xa, cy, x1 - xa, cy - TOP, -math.pi / 2, math.pi / 2).L(x0, BASE).Z()
    # counter (drawn the other way round so it cuts a hole with nonzero and evenodd alike)
    c0, ct, cb, cr, cxa = 816, 100, 228, 889, 846
    ccy = (ct + cb) / 2
    p.M(c0, ct).L(c0, cb).L(cxa, cb).E(cxa, ccy, cr - cxa, ccy - ct, math.pi / 2, -math.pi / 2).Z()
    return p


def E():
    p = P()
    x0, s1, xr, xm = 957, 1018, 1114, 1104
    p.M(x0, TOP).L(xr, TOP).L(xr, 99).L(s1, 99).L(s1, 135).L(xm, 135).L(xm, 193).L(s1, 193).L(s1, 230).L(xr, 230).L(xr, BASE).L(x0, BASE).Z()
    return p


def Pp():
    p = P()
    x0, s1, xa, xr, bt, bb = 1127, 1189, 1226, 1305, TOP, 209
    cy = (bt + bb) / 2
    p.M(x0, TOP).L(xa, TOP).E(xa, cy, xr - xa, cy - bt, -math.pi / 2, math.pi / 2).L(s1, bb).L(s1, BASE).L(x0, BASE).Z()
    ct, cbm, cxa, cr = 98, 152, 1222, 1248
    ccy = (ct + cbm) / 2
    p.M(s1, ct).L(s1, cbm).L(cxa, cbm).E(cxa, ccy, cr - cxa, ccy - ct, math.pi / 2, -math.pi / 2).Z()
    return p


def dot():
    p = P()
    x0, y0, x1, y1, r = 1456, 225, 1524, 291, 7
    p.M(x0 + r, y0).L(x1 - r, y0).E(x1 - r, y0 + r, r, r, -math.pi / 2, 0, 6).L(x1, y1 - r).E(x1 - r, y1 - r, r, r, 0, math.pi / 2, 6) \
     .L(x0 + r, y1).E(x0 + r, y1 - r, r, r, math.pi / 2, math.pi, 6).L(x0, y0 + r).E(x0 + r, y0 + r, r, r, math.pi, math.pi * 1.5, 6).Z()
    return p


glyphs = [
    ('t1', 'tint', T(40, 223, 101, 167)),
    ('i', 'tint', (lambda p: rect(p, 238, TOP, 299, BASE))(P())),
    ('n', 'tint', N()),
    ('t2', 'tint', T(525, 697, 578, 643)),
    ('d', 'dept', D()),
    ('e', 'dept', E()),
    ('p', 'dept', Pp()),
    ('t3', 'dept', T(1308, 1484, 1366, 1430)),
    ('dot', 'dot', dot()),
]

# check against the bitmap
bmp = np.array(Image.open(os.path.join(HERE, 'srcimg/logo-clean.png')).convert('L')) > 128
im = Image.new('L', (bmp.shape[1], bmp.shape[0]), 0)
dr = ImageDraw.Draw(im)
for gid, grp, p in glyphs:
    for k, poly in enumerate(p.pts):
        dr.polygon(poly, fill=0 if k else 255)
ours = np.array(im) > 128
iou = (ours & bmp).sum() / (ours | bmp).sum()
rgb = np.stack([bmp * 255, ours * 255, np.zeros_like(bmp, np.uint8)], -1).astype(np.uint8)
Image.fromarray(rgb).save(os.path.join(HERE, 'rebuild-check.png'))
print('IoU vs traced bitmap: %.4f' % iou)

W, Hh = 1524 - OX, BASE - OY
parts = []
for gid, grp, p in glyphs:
    xs = [x for poly in p.pts for x, y in poly]; ys = [y for poly in p.pts for x, y in poly]
    parts.append({'id': gid, 'd': p.d, 'fill': '#FFFFFF', 'group': grp,
                  'bbox': [round(min(xs) - OX, 1), round(min(ys) - OY, 1), round(max(xs) - OX, 1), round(max(ys) - OY, 1)]})
json.dump({'viewBox': [0, 0, W, Hh], 'source': 'srcimg/logo-clean.png (avatar, rebuilt by logo-rebuild.py)', 'parts': parts},
          open(os.path.join(HERE, 'parts.json'), 'w'), indent=1)
print('parts.json: %d parts, viewBox 0 0 %d %d' % (len(parts), W, Hh))
