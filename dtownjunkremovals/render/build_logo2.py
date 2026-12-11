"""Assemble parts.json: traced lettering (D, DTOWN, JUNK, REMOVALS) + drawn skyline, ring, banner, truck and junk in the
logo's style + the tagline set in Plus Jakarta Sans ExtraBold Italic (their site font; too small to trace at 150 px)."""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glyphs import place, line, bbox as gbbox, rounded
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
D = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
letters = json.load(open(D + '/tr/letters.json'))
PINK, LIME, WHITE = '#F02F7B', '#8CD43A', '#FFFFFF'
parts = []


def poly(pts):
    return 'M' + 'L'.join('%.1f %.1f' % p for p in pts) + 'Z'


def rect(x0, y0, x1, y1):
    return poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


def rrect(cx, cy, w, h, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    pts = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]
    return poly([(cx + x * c - y * s, cy + x * s + y * c) for x, y in pts])


def circle(cx, cy, r):
    k = .5523 * r
    return ('M%.1f %.1fC%.1f %.1f %.1f %.1f %.1f %.1fC%.1f %.1f %.1f %.1f %.1f %.1fC%.1f %.1f %.1f %.1f %.1f %.1fC%.1f %.1f %.1f %.1f %.1f %.1fZ' % (
        cx + r, cy, cx + r, cy + k, cx + k, cy + r, cx, cy + r, cx - k, cy + r, cx - r, cy + k, cx - r, cy, cx - r, cy - k, cx - k, cy - r, cx, cy - r,
        cx + k, cy - r, cx + r, cy - k, cx + r, cy))


def arc(cx, cy, r0, r1, a0, a1, n=40):
    o = [(cx + r1 * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r1 * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
    i_ = [(cx + r0 * math.cos(math.radians(a1 - (a1 - a0) * i / n)), cy + r0 * math.sin(math.radians(a1 - (a1 - a0) * i / n))) for i in range(n + 1)]
    return poly(o + i_)


def bbox_of(pts):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    return [min(xs), min(ys), max(xs), max(ys)]


def add(id, group, fill, d, bb):
    parts.append({'id': id, 'group': group, 'fill': fill, 'd': d, 'bbox': [round(v, 1) for v in bb]})


# ring (lime, behind everything)
add('ring0', 'ring', LIME, arc(600, 560, 462, 476, 128, 250), [124, 84, 600, 930])
add('ring1', 'ring', LIME, arc(600, 560, 462, 476, 292, 410), [600, 84, 1076, 930])

# skyline (drawn, Detroit: a spire on the left, the RenCen cylinders on the right)
SKY = '#34322C'
sky = [
    [(150, 700), (150, 440), (215, 440), (215, 700)],
    [(228, 700), (228, 345), (252, 345), (265, 210), (278, 345), (302, 345), (302, 700)],
    [(312, 700), (312, 395), (365, 395), (365, 700)],
    [(520, 700), (520, 330), (560, 310), (600, 330), (600, 700)],
    [(640, 700), (640, 270), (720, 270), (720, 700)],
    [(870, 700), (870, 340), (930, 340), (930, 700)],
    [(935, 700), (935, 250), (952, 232), (968, 175), (984, 232), (1010, 250), (1010, 700)],
    [(1015, 700), (1015, 325), (1062, 325), (1062, 700)],
    [(1066, 700), (1066, 430), (1110, 430), (1110, 700)],
]
for k, p in enumerate(sky):
    add('s%d' % k, 'sky', SKY, poly(p), bbox_of(p))

# the big D, redrawn as clean vector: italic D with the top-left brush flick and a dark 3D side
T_ = .176
def sk(p): return (p[0] + (733 - p[1]) * T_, p[1])
def cub(pts):
    return pts
def dpath(off=(0, 0)):
    ox, oy = off
    P = lambda x, y: '%.1f %.1f' % (sk((x, y))[0] + ox, y + oy)
    outer = 'M' + P(336, 133) + 'L' + P(600, 133) + 'C' + P(745, 133) + ' ' + P(822, 250) + ' ' + P(822, 410) + 'C' + P(822, 575) + ' ' + P(742, 733) + ' ' + P(600, 733) + 'L' + P(336, 733) + 'Z'
    hole = 'M' + P(500, 246) + 'L' + P(500, 606) + 'L' + P(612, 606) + 'C' + P(676, 606) + ' ' + P(708, 520) + ' ' + P(708, 420) + 'C' + P(708, 320) + ' ' + P(676, 246) + ' ' + P(612, 246) + 'Z'
    return outer + hole
add('bigDx', 'bigD', '#A3195A', dpath((20, 16)), [356, 149, 916, 749])
add('bigD', 'bigD', PINK, dpath(), [336, 133, 928, 733])
flick = [(300, 146), (352, 126), (470, 132), (452, 206), (392, 196), (348, 214), (326, 186)]
add('bigDf', 'bigD', PINK, rounded(flick, 8), [300, 126, 470, 214])
add('bigDh', 'bigD', '#FF8DBA', 'M' + ' L'.join('%.1f %.1f' % sk(p) for p in [(352, 150), (590, 150), (590, 162), (352, 162)]) + 'Z', [350, 150, 700, 162])

# truck (drawn in the logo's style: dark box with a lime trim, white cab)
add('t-box', 'truck', '#111215', rect(150, 470, 470, 655), [150, 470, 470, 655])
add('t-trim', 'truck', LIME, rect(150, 470, 470, 655) + rect(160, 480, 460, 645)[0:0] + poly([(160, 480), (160, 645), (460, 645), (460, 480)]), [150, 470, 470, 655])
add('t-chassis', 'truck', '#1C1C21', rect(150, 650, 665, 686), [150, 650, 665, 686])
cab = 'M478 522L585 522C606 522 618 530 627 548L657 606L664 692L478 692Z'
add('t-cab', 'truck', '#F3F3F3', cab, [478, 522, 664, 692])
add('t-win', 'truck', '#1B2430', 'M498 540L580 540C592 540 599 546 605 558L629 608L498 608Z', [498, 540, 629, 608])
add('t-bumper', 'truck', '#9A9AA2', rect(596, 664, 672, 700), [596, 664, 672, 700])
add('t-lamp', 'truck', '#FFD34D', rect(646, 632, 662, 648), [646, 632, 662, 648])
for k, cx in enumerate([238, 572]):
    add('t-wheel%d' % k, 'wheels', '#0C0C0E', circle(cx, 700, 46), [cx - 46, 654, cx + 46, 746])
    add('t-hub%d' % k, 'wheels', '#8C8C94', circle(cx, 700, 17), [cx - 17, 683, cx + 17, 717])

# the load (drawn boxes, a chair, a mattress)
junk = [
    ('k0', '#9B7447', rrect(205, 436, 82, 68, -4)),
    ('k1', '#B88B57', rrect(288, 446, 70, 50, 3)),
    ('k2', '#86633E', rrect(362, 430, 66, 80, -7)),
    ('k3', '#D9D2C2', rrect(430, 425, 34, 96, 12)),
    ('k4', '#A87F50', rrect(250, 396, 56, 40, 8)),
    ('k5', '#6E5034', poly([(318, 410), (318, 360), (330, 360), (330, 392), (362, 392), (362, 410)])),
]
for id, col, d in junk:
    import re
    nums = list(map(float, re.findall(r'-?[\d.]+', d)))
    pts = list(zip(nums[0::2], nums[1::2]))
    add(id, 'load', col, d, bbox_of(pts))

# banner behind DTOWN (white outline, black slab)
ban_o = [(80, 760), (1135, 690), (1150, 735), (1128, 742), (1112, 980), (1060, 1062), (70, 1075), (58, 1035), (84, 1018)]
ban_i = [(96, 774), (1120, 706), (1128, 728), (1108, 735), (1094, 972), (1048, 1046), (86, 1060), (78, 1040), (100, 1024)]
add('ban0', 'banner', WHITE, poly(ban_o), bbox_of(ban_o))
add('ban1', 'banner', '#0B0B0E', poly(ban_i), bbox_of(ban_i))

DK = '#5E0F33'
for k, (ch, box) in enumerate(line('DTOWN', 150, 958, 1105, 903, 186, 0, .2, .08, .7, [1.05, .85, 1, 1.25, 1])):
    add('w%dx' % k, 'dtownx', DK, place(ch, [box[0] + 9, box[1] + 9, box[2] + 9, box[3] + 9], 2.55, .2, .7), box)
    add('w%d' % k, 'dtown', PINK, place(ch, box, 2.55, .2, .7), box)
for k, (ch, box) in enumerate(line('JUNK', 214, 1060, 496, 1043, 70, 0, .22, .1, .6, [.85, 1, 1, 1])):
    add('j%d' % k, 'junk', WHITE, place(ch, box, 2.15, .22, .6), box)
for k, (ch, box) in enumerate(line('REMOVALS', 528, 1029, 1068, 990, 68, 0, .22, .1, .6, [1, .9, 1.25, 1, 1, 1.05, .82, .95])):
    add('r%d' % k, 'removals', LIME, place(ch, box, 2.1, .22, .6), box)

# tagline and the truck box lettering in the same blocky italic
TAG = 'YOU POINT. WE HAUL.'
TW = [1, 1, 1, .45, 1, 1, .4, 1, .9, .4, .45, 1.3, .9, .45, 1, 1, 1, .85, .4]
x0, x1 = 372, 892
for k, (ch, box) in enumerate(line(TAG, x0, 1112, x1, 1110, 30, 0, .2, .14, .5, TW)):
    add('g%02d' % k, 'tag', WHITE if k < 9 else LIME, place(ch, box, 2.0, .2, .5), box)
add('dash0', 'tagdash', PINK, rect(x0 - 62, 1094, x0 - 20, 1102), [x0 - 62, 1094, x0 - 20, 1102])
add('dash1', 'tagdash', PINK, rect(x1 + 14, 1094, x1 + 56, 1102), [x1 + 14, 1094, x1 + 56, 1102])
BW = [1, 1, 1, .45, 1, 1, .4, 1, .9, .4]
for k, (ch, box) in enumerate(line('YOU POINT.', 174, 548, 452, 548, 34, 0, .2, .14, .5, BW)):
    add('b%d' % k, 'boxtxt', WHITE, place(ch, box, 2.0, .2, .5), box)
for k, (ch, box) in enumerate(line('WE HAUL.', 174, 606, 410, 606, 34, 0, .2, .14, .5, [1.3, .9, .45, 1, 1, 1, .85, .4])):
    add('c%d' % k, 'boxtxt', LIME, place(ch, box, 2.0, .2, .5), box)

xs = [v for p in parts for v in (p['bbox'][0], p['bbox'][2])]
ys = [v for p in parts for v in (p['bbox'][1], p['bbox'][3])]
pad = 12
vb = [round(min(xs) - pad), round(min(ys) - pad), round(max(xs) - min(xs) + 2 * pad), round(max(ys) - min(ys) + 2 * pad)]
json.dump({'viewBox': vb, 'source': 'redrawn vector from the avatar: measured letter boxes, drawn letters, D, truck, skyline', 'parts': parts}, open(OUT, 'w'), indent=1)
print(vb, len(parts))
