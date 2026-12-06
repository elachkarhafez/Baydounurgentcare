"""Joy Mukbangs has no logo, so this builds one from what she uses: her bio's lollipop and the lettering of her
reel covers. "Joy" is set in Courgette (the script on her 'Beautiful Christmas Pastries' / 'in Beirut' covers) with a
drawn lollipop as the o; "Mukbangs" is Fredoka Bold (the rounded face on her 'Smushkies Viral Cloud Cake' cover).
Glyph outlines come straight from the font files with fontTools, so every letter is a real path the intro can draw.
Writes ../parts.json for kit/prime (Sign.mount / Sign.intro).
Run: /usr/bin/python3 -I render/src/logo.py"""
import json, math, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen

HERE = os.path.dirname(os.path.abspath(__file__))
R = os.path.dirname(HERE)
RED, PINK, DEEP, YEL, WHITE, INK, SOFT = '#D71C22', '#F0699B', '#C04471', '#FDE30A', '#FFFFFF', '#3A0A0C', '#FDC5DC'

parts = []


def bbox_of(pts):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    return [min(xs), min(ys), max(xs), max(ys)]


def glyph(font, ch, x, base, size, pid, fill, group):
    f = TTFont(os.path.join(R, 'fonts', font))
    gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm
    name = cmap[ord(ch)]; s = size / upm
    t = (s, 0, 0, -s, x, base)
    pen = SVGPathPen(gs); gs[name].draw(TransformPen(pen, t))
    bp = BoundsPen(gs); gs[name].draw(TransformPen(bp, t))
    b = bp.bounds
    adv = gs[name].width * s
    if b:
        parts.append({'id': pid, 'd': pen.getCommands(), 'fill': fill, 'group': group, 'bbox': [b[0], b[1], b[2], b[3]]})
    return x + adv


def circle(cx, cy, r):
    k = 0.5523 * r
    return (f'M{cx + r:.2f} {cy:.2f}C{cx + r:.2f} {cy + k:.2f} {cx + k:.2f} {cy + r:.2f} {cx:.2f} {cy + r:.2f}'
            f'C{cx - k:.2f} {cy + r:.2f} {cx - r:.2f} {cy + k:.2f} {cx - r:.2f} {cy:.2f}'
            f'C{cx - r:.2f} {cy - k:.2f} {cx - k:.2f} {cy - r:.2f} {cx:.2f} {cy - r:.2f}'
            f'C{cx + k:.2f} {cy - r:.2f} {cx + r:.2f} {cy - k:.2f} {cx + r:.2f} {cy:.2f}Z')


def arcband(cx, cy, r1, r2, a0, a1, n=24):
    o = [(cx + r2 * math.cos(a0 + (a1 - a0) * k / n), cy + r2 * math.sin(a0 + (a1 - a0) * k / n)) for k in range(n + 1)]
    i = [(cx + r1 * math.cos(a0 + (a1 - a0) * k / n), cy + r1 * math.sin(a0 + (a1 - a0) * k / n)) for k in range(n + 1)]
    return o + i[::-1]


def poly(pts):
    return 'M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in pts) + 'Z'


def spiral_arm(cx, cy, R0, rot, w, turns=1.6):
    """one band of a lollipop swirl: r grows linearly with angle, band width w, ends at the candy edge"""
    out, inn = [], []
    n = 90
    tmax = turns * 2 * math.pi
    for k in range(n + 1):
        t = tmax * k / n
        r = R0 * (t / tmax)
        ro, ri = min(R0, r + w * (0.25 + 0.75 * t / tmax)), max(0, r - w * 0.1)
        a = t + rot
        out.append((cx + ro * math.cos(a), cy + ro * math.sin(a)))
        inn.append((cx + ri * math.cos(a), cy + ri * math.sin(a)))
    return out + inn[::-1]


# --- wordmark -------------------------------------------------------------------------------------------------------
S = 120            # Courgette size
base = 120
x = 0
x = glyph('Courgette-400.ttf', 'J', x, base, S, 'J', RED, 'joy')
# the lollipop sits where the o would be: x-height of Courgette ~ 0.5 em
oc = x + S * 0.33
ocy = base - S * 0.29
rr = S * 0.3
x = oc + rr + S * 0.02
x = glyph('Courgette-400.ttf', 'y', x - S * 0.04, base, S, 'y', RED, 'joy')

# stick + bow under the candy (drawn before the candy so the candy overlaps)
sw = S * 0.055
stick_top, stick_bot = ocy + rr * 0.6, base + S * 0.30
parts.append({'id': 'stick', 'd': f'M{oc - sw / 2:.2f} {stick_top:.2f}h{sw:.2f}v{stick_bot - stick_top - sw / 2:.2f}a{sw / 2:.2f} {sw / 2:.2f} 0 0 1 {-sw:.2f} 0Z',
              'fill': '#E2A86A', 'group': 'stem', 'bbox': [oc - sw / 2, stick_top, oc + sw / 2, stick_bot]})
by = ocy + rr + S * 0.10
bw = S * 0.13
bow = (f'M{oc:.2f} {by:.2f}C{oc - bw * .6:.2f} {by - bw * .7:.2f} {oc - bw * 1.3:.2f} {by - bw * .5:.2f} {oc - bw * 1.2:.2f} {by + bw * .1:.2f}'
       f'C{oc - bw * 1.1:.2f} {by + bw * .6:.2f} {oc - bw * .5:.2f} {by + bw * .4:.2f} {oc:.2f} {by:.2f}Z'
       f'M{oc:.2f} {by:.2f}C{oc + bw * .6:.2f} {by - bw * .7:.2f} {oc + bw * 1.3:.2f} {by - bw * .5:.2f} {oc + bw * 1.2:.2f} {by + bw * .1:.2f}'
       f'C{oc + bw * 1.1:.2f} {by + bw * .6:.2f} {oc + bw * .5:.2f} {by + bw * .4:.2f} {oc:.2f} {by:.2f}Z'
       f'M{oc - bw * .2:.2f} {by:.2f}L{oc - bw * .55:.2f} {by + bw * 1.0:.2f}L{oc - bw * .25:.2f} {by + bw * .85:.2f}L{oc:.2f} {by + bw * .2:.2f}'
       f'L{oc + bw * .25:.2f} {by + bw * .85:.2f}L{oc + bw * .55:.2f} {by + bw * 1.0:.2f}L{oc + bw * .2:.2f} {by:.2f}Z')
parts.append({'id': 'bow', 'd': bow, 'fill': PINK, 'group': 'stem', 'bbox': [oc - bw * 1.3, by - bw * .6, oc + bw * 1.3, by + bw]})

# candy: dark rim (the sticker outline her titles have), white disc, two point-symmetric swirl bands, a gloss
parts.append({'id': 'rim', 'd': circle(oc, ocy, rr + S * 0.022), 'fill': INK, 'group': 'candy', 'bbox': [oc - rr - 3, ocy - rr - 3, oc + rr + 3, ocy + rr + 3]})
parts.append({'id': 'disc', 'd': circle(oc, ocy, rr), 'fill': WHITE, 'group': 'candy', 'bbox': [oc - rr, ocy - rr, oc + rr, ocy + rr]})
for pid, col, rot in (('swR', RED, 0), ('swP', PINK, math.pi / 2)):
    a1 = spiral_arm(oc, ocy, rr, rot, rr * 0.25)
    a2 = spiral_arm(oc, ocy, rr, rot + math.pi, rr * 0.25)
    b = bbox_of(a1 + a2)
    # pad to a box centred on the candy so the band turns round the candy's centre (transform-box: fill-box)
    m = max(oc - b[0], b[2] - oc, ocy - b[1], b[3] - ocy)
    parts.append({'id': pid, 'd': poly(a1) + poly(a2), 'fill': col, 'group': 'swirl', 'bbox': [oc - m, ocy - m, oc + m, ocy + m]})
parts.append({'id': 'swY', 'd': circle(oc, ocy, rr * 0.16), 'fill': YEL, 'group': 'swirl', 'bbox': [oc - rr * .16, ocy - rr * .16, oc + rr * .16, ocy + rr * .16]})
gp = arcband(oc, ocy, rr * .58, rr * .76, math.pi * 1.05, math.pi * 1.45)
parts.append({'id': 'gloss', 'd': poly(gp), 'fill': WHITE, 'group': 'gloss', 'bbox': bbox_of(gp)})

# Mukbangs in Fredoka Bold, on the same baseline
x += S * 0.10
FS = S * 0.62
for k, ch in enumerate('Mukbangs'):
    x = glyph('Fredoka-700.ttf', ch, x, base, FS, 'm%d' % k, DEEP, 'muk') + FS * 0.01

# order: stick under candy, candy under swirl, gloss on top
order = ['stick', 'bow', 'rim', 'disc', 'swR', 'swP', 'swY', 'gloss', 'J', 'y'] + ['m%d' % k for k in range(8)]
parts.sort(key=lambda p: order.index(p['id']))
x0 = min(p['bbox'][0] for p in parts) - 6; y0 = min(p['bbox'][1] for p in parts) - 6
x1 = max(p['bbox'][2] for p in parts) + 6; y1 = max(p['bbox'][3] for p in parts) + 6
out = {'viewBox': [round(x0, 1), round(y0, 1), round(x1 - x0, 1), round(y1 - y0, 1)], 'parts': parts}
json.dump(out, open(os.path.join(R, 'parts.json'), 'w'))
print('parts', len(parts), 'viewBox', out['viewBox'])
