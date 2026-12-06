"""Builds render/parts.json: the Sawma badge as separate parts the opening can draw.

- The Arabic lettering (الصوما) is traced from the logo at the foot of their own menu PDF (qrco.de/sawma),
  via kit/prime/trace.py -> render/trace-raw.json. Never set in a font.
- SAWMA CHICKEN and SINCE 1990 are Montserrat outlines (closest free cut of the Gotham-style caps on their menu and badge).
- The tile ring is fully drawn here in the style of their menu's Art Nouveau frame: teal bands, curling teal leaves,
  copper buds and dark berries, repeated round the ring.
Run: /usr/bin/python3 -I render/badge.py   (then render/build.py)
"""
import json, math, os, re
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

HERE = os.path.dirname(os.path.abspath(__file__))
CX = CY = 500.0
TEAL_D, TEAL, TEAL_L, BROWN, COPPER, CREAM, BERRY = '#274142', '#3B5F60', '#649997', '#743720', '#C8662E', '#F3DCC6', '#8C3A1E'
parts = []


def add(pid, d, fill, group):
    parts.append({'id': pid, 'd': d, 'fill': fill, 'group': group})


def circle(r, cx=CX, cy=CY, rev=False):
    k = 0.5523 * r
    pts = [(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)]
    ctl = [((cx + k, cy - r), (cx + r, cy - k)), ((cx + r, cy + k), (cx + k, cy + r)), ((cx - k, cy + r), (cx - r, cy + k)), ((cx - r, cy - k), (cx - k, cy - r))]
    if not rev:
        d = 'M%.1f %.1f' % pts[0]
        for i in range(4):
            a, b = ctl[i]; e = pts[(i + 1) % 4]
            d += 'C%.1f %.1f %.1f %.1f %.1f %.1f' % (*a, *b, *e)
        return d + 'Z'
    d = 'M%.1f %.1f' % pts[0]
    for i in range(3, -1, -1):
        b, a = ctl[i]; e = pts[i]
        d += 'C%.1f %.1f %.1f %.1f %.1f %.1f' % (*a, *b, *e)
    return d + 'Z'


def ring(r0, r1):
    return circle(r1) + circle(r0, rev=True)


# ---- the tile band: polar mapping, u along the ring, v outward from the band's middle radius
RM = 420.0


def P(theta, u, v):
    a = theta + u / RM; r = RM + v
    return CX + r * math.sin(a), CY - r * math.cos(a)


def shape(theta, cmds, flip=1):
    out = []
    for c, pts in cmds:
        q = [P(theta, flip * u, v) for u, v in pts]
        out.append(c + ' '.join('%.1f %.1f' % p for p in q))
    return ''.join(out) + 'Z'


LEAF = [('M', [(-6, -40)]), ('C', [(-30, -52), (-92, -30), (-104, 30)]), ('C', [(-80, 6), (-52, 0), (-34, 14)]),
        ('C', [(-58, 14), (-70, 30), (-72, 44)]), ('C', [(-40, 22), (-14, 4), (-6, -40)])]
BUD = [('M', [(0, -12)]), ('C', [(26, -12), (32, 16), (22, 32)]), ('C', [(14, 44), (-14, 44), (-22, 32)]), ('C', [(-32, 16), (-26, -12), (0, -12)])]
HL = [('M', [(-6, -2)]), ('C', [(8, -2), (13, 14), (8, 30)]), ('C', [(3, 35), (-8, 33), (-11, 26)]), ('C', [(-14, 12), (-12, -2), (-6, -2)])]
STEM = [('M', [(-3, -38)]), ('C', [(-2, -26), (-3, -18), (-4, -10)]), ('L', [(4, -10)]), ('C', [(3, -18), (4, -28), (3, -38)])]


def dot(theta, u, v, r):
    x, y = P(theta, u, v)
    return circle(r, x, y)


N = 12
for i in range(N):
    th = 2 * math.pi * i / N
    add('lf%dL' % i, shape(th, LEAF), TEAL, 'leaf')
    add('lf%dR' % i, shape(th, LEAF, -1), TEAL_L, 'leaf')
    add('bd%d' % i, shape(th, BUD) + shape(th, STEM), COPPER, 'bud')
    add('hl%d' % i, shape(th, HL), CREAM, 'hl')
    half = math.pi * RM / N
    add('be%d' % i, dot(th, half, -14, 9) + dot(th, half - 16, -32, 6) + dot(th, half + 16, -32, 6) + dot(th, half, 30, 7), BERRY, 'berry')

add('ringO', ring(470, 494), TEAL_D, 'ring')
add('ringI', ring(360, 372), TEAL_D, 'ring')
add('ringT', ring(344, 349), TEAL, 'ring')

# ---- traced Arabic, fitted into the centre (right-to-left order so it writes the way it reads)
raw = json.load(open(os.path.join(HERE, 'trace-raw.json')))
ar = [p for p in raw['parts'] if p['id'] in ('p0', 'p1', 'p2')]
x0 = min(p['bbox'][0] for p in ar); x1 = max(p['bbox'][2] for p in ar)
y0 = min(p['bbox'][1] for p in ar); y1 = max(p['bbox'][3] for p in ar)
S = 590.0 / (x1 - x0); TX = CX - (x0 + x1) / 2 * S; TY = 338 - y0 * S
TOK = re.compile(r'[MmLlHhVvCcQqSsTtZz]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?')


def xform(d):
    out, cmd, nums = [], None, []
    toks = TOK.findall(d)

    def flush():
        if cmd is None: return
        if cmd in 'Zz': out.append('Z'); return
        ab = cmd.isupper(); c = cmd.upper(); v = []
        for j, n in enumerate(nums):
            n = float(n)
            if c == 'H': v.append(n * S + (TX if ab else 0))
            elif c == 'V': v.append(n * S + (TY if ab else 0))
            else: v.append(n * S + ((TX if j % 2 == 0 else TY) if ab else 0))
        out.append(cmd + ' '.join('%.1f' % x for x in v))
    for t in toks:
        if t.isalpha():
            flush(); cmd, nums = t, []
            if t in 'Zz': flush(); cmd = None
        else:
            nums.append(t)
    flush()
    return ''.join(out)


for k, pid in enumerate(['p2', 'p1', 'p0']):
    p = next(q for q in ar if q['id'] == pid)
    add('ar%d' % k, xform(p['d']), BROWN, 'ar')


# ---- Latin lines as Montserrat outlines, one part per letter
def line(text, font, width, base, group, prefix, track=0.0):
    f = TTFont(os.path.join(HERE, 'fonts', font)); gs = f.getGlyphSet(); cmap = f.getBestCmap(); hm = f['hmtx']; upm = f['head'].unitsPerEm
    adv = [hm[cmap[ord(ch)]][0] + (track * upm if ch != text[-1] else 0) for ch in text]
    total = sum(adv); s = width / total; x = CX - width / 2; k = 0
    for ch, a in zip(text, adv):
        if ch != ' ':
            pen = SVGPathPen(gs)
            gs[cmap[ord(ch)]].draw(TransformPen(pen, (s, 0, 0, -s, x, base)))
            add('%s%d' % (prefix, k), pen.getCommands(), BROWN, group); k += 1
        x += a * s


line('SAWMA CHICKEN', 'Montserrat-800.ttf', 520, 650, 'name', 'n', .02)
line('SINCE 1990', 'Montserrat-700.ttf', 190, 718, 'since', 's', .08)


def bbox(d):
    nums = [float(n) for n in re.findall(r'-?\d+\.?\d*', d)]
    return nums


# bboxes via the kit's flattener (handles relative commands)
import sys
sys.path.insert(0, os.path.join(HERE, '..', '..', '.claude/skills/ela-studio/kit/prime'))
from svgpath import flatten
for p in parts:
    pts = [q for sp in flatten(p['d']) for q in sp]
    xs = [q[0] for q in pts]; ys = [q[1] for q in pts]
    p['bbox'] = [round(min(xs), 1), round(min(ys), 1), round(max(xs), 1), round(max(ys), 1)]
    p['area'] = round((p['bbox'][2] - p['bbox'][0]) * (p['bbox'][3] - p['bbox'][1]), 1)

json.dump({'viewBox': [0, 0, 1000, 1000], 'parts': parts}, open(os.path.join(HERE, 'parts.json'), 'w'))
print(len(parts), 'parts -> parts.json')
