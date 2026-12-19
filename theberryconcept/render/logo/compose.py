"""Builds render/parts.json for The Berry Concept logo.
- ring, BC monogram, rules and bow: traced (kit/prime/trace.py, components) from their IG avatar, upscaled 8x (ink_nob.png, made by ink.py,
  with the strawberry erased because at 30px it is too small to trace).
- wordmark letters: traced from the "THE BERRY CONCEPT" title on their own menu post (word_bin.png), each letter centred on the
  matching letter of the avatar's wordmark so the logo's spacing is kept.
- the dipped strawberry: drawn as vector in the same pose and colours as the one in their logo.
Run: /usr/bin/python3 -I compose.py   (after trace.py has written tr_ink/ and tr_word/ next to this file)"""
import json, math, os, re
H = os.path.dirname(os.path.abspath(__file__))
ink = json.load(open(os.path.join(H, 'tr_ink/parts.json')))['parts']
word = json.load(open(os.path.join(H, 'tr_word/parts.json')))['parts']
INK, CREAM, RED, RED_D, CHOC, CHOC_L, LEAF, LEAF_D, DRIZ = '#512f1b', '#f7efe7', '#8c1929', '#6a1220', '#3d2212', '#7a5134', '#646b2b', '#4b521f', '#efe2d0'

def tf(d, s, tx, ty):
    out, toks = [], re.findall(r'[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?', d)
    cmd, i, first = None, 0, True
    nums = []
    def flush():
        pass
    res = []
    k = 0
    while k < len(toks):
        t = toks[k]
        if re.match('[A-Za-z]', t):
            cmd = t; res.append(t); k += 1
            if cmd in 'zZ': continue
            continue
        # numbers come in pairs for M m l L c C
        x, y = float(toks[k]), float(toks[k + 1]); k += 2
        if cmd in 'MLC':
            res.append('%.1f %.1f' % (x * s + tx, y * s + ty))
        else:
            res.append('%.1f %.1f' % (x * s, y * s))
    return ' '.join(res)

def bbox_of(b, s, tx, ty): return [b[0] * s + tx, b[1] * s + ty, b[2] * s + tx, b[3] * s + ty]

by = {p['id']: p for p in ink}
parts = []
def add(id, d, fill, group, bbox): parts.append({'id': id, 'd': d, 'fill': fill, 'group': group, 'bbox': [round(v, 1) for v in bbox]})
def circ(cx, cy, r, rev=False):
    k = r * 0.5523
    if not rev:
        return 'M%.1f %.1f C%.1f %.1f %.1f %.1f %.1f %.1f C%.1f %.1f %.1f %.1f %.1f %.1f C%.1f %.1f %.1f %.1f %.1f %.1f C%.1f %.1f %.1f %.1f %.1f %.1f Z' % (
            cx, cy - r, cx + k, cy - r, cx + r, cy - k, cx + r, cy, cx + r, cy + k, cx + k, cy + r, cx, cy + r, cx - k, cy + r, cx - r, cy + k, cx - r, cy, cx - r, cy - k, cx - k, cy - r, cx, cy - r)
    return 'M%.1f %.1f C%.1f %.1f %.1f %.1f %.1f %.1f C%.1f %.1f %.1f %.1f %.1f %.1f C%.1f %.1f %.1f %.1f %.1f %.1f C%.1f %.1f %.1f %.1f %.1f %.1f Z' % (
        cx, cy - r, cx - k, cy - r, cx - r, cy - k, cx - r, cy, cx - r, cy + k, cx - k, cy + r, cx, cy + r, cx + k, cy + r, cx + r, cy + k, cx + r, cy, cx + r, cy - k, cx + k, cy - r, cx, cy - r)
# the thin ring: a clean circle fitted to the traced ring (centre and radius from its bbox), instead of the jagged screenshot edge
RX, RY, RR = 1034, 1042, 916
add('ring', circ(RX, RY, RR + 7) + ' ' + circ(RX, RY, RR - 7, True), INK, 'ring', [RX - RR - 7, RY - RR - 7, RX + RR + 7, RY + RR + 7])
add('B', by['p1']['d'], INK, 'mark', by['p1']['bbox'])
cb = [min(by['p2']['bbox'][0], by['p3']['bbox'][0]), by['p2']['bbox'][1], max(by['p2']['bbox'][2], by['p3']['bbox'][2]), by['p3']['bbox'][3]]
add('C', by['p2']['d'] + ' ' + by['p3']['d'], INK, 'mark', cb)

# wordmark: avatar letters p5..p19 give the slots, menu letters give the shapes
slots = [by['p%d' % i]['bbox'] for i in range(5, 20)]
letters = 'THEBERRYCONCEPT'
for n, (slot, wp) in enumerate(zip(slots, word)):
    b = wp['bbox']; s = (slot[3] - slot[1]) / (b[3] - b[1]) * 0.98
    cx = (slot[0] + slot[2]) / 2; tx = cx - (b[0] + b[2]) / 2 * s; ty = slot[3] - b[3] * s
    add('w%d' % n, tf(wp['d'], s, tx, ty), INK, 'word', bbox_of(b, s, tx, ty))
add('ruleL', by['p22']['d'], INK, 'rules', by['p22']['bbox'])
add('ruleR', by['p23']['d'], INK, 'rules', by['p23']['bbox'])
add('bow', by['p21']['d'], INK, 'bow', by['p21']['bbox'])

# the strawberry, local coords: crown up (y=-180), tip down (y=+180); rotated so the tip sits lower-left as in the logo
ANG, CX, CY, SC = math.radians(42), 1036, 1062, 0.93
def P(x, y):
    x, y = x * SC, y * SC
    return (CX + x * math.cos(ANG) - y * math.sin(ANG), CY + x * math.sin(ANG) + y * math.cos(ANG))
def path(cmds):
    out, pts = [], []
    for c in cmds:
        op, xy = c[0], c[1:]
        q = [P(xy[i], xy[i + 1]) for i in range(0, len(xy), 2)]; pts += q
        out.append(op + ' '.join('%.1f %.1f' % p for p in q))
    out.append('Z')
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return ' '.join(out), [min(xs), min(ys), max(xs), max(ys)]
body = [('M', 0, 182), ('C', -46, 172, -118, 64, -116, -58), ('C', -114, -148, -52, -178, 0, -168), ('C', 52, -178, 114, -148, 116, -58), ('C', 118, 64, 46, 172, 0, 182)]
d, b = path(body); add('berry', d, RED, 'berry', b)
coat = [('M', -116, -70), ('C', -78, -96, -40, -62, -8, -88), ('C', 26, -112, 70, -80, 116, -96), ('C', 118, 64, 46, 172, 0, 182), ('C', -46, 172, -117, 64, -116, -40)]
d, b = path(coat); add('coat', d, CHOC, 'coat', b)
# a drip running off the coat edge
drip = [('M', 30, -100), ('C', 40, -104, 50, -96, 50, -84), ('C', 50, -64, 46, -46, 40, -40), ('C', 34, -46, 30, -64, 30, -84), ('C', 30, -92, 26, -98, 30, -100)]
d, b = path(drip); add('drip', d, CHOC, 'coat', b)
gloss = [('M', -84, -10), ('C', -88, 30, -74, 78, -48, 118), ('C', -54, 82, -66, 40, -70, -6), ('C', -72, -16, -80, -18, -84, -10)]
d, b = path(gloss); add('gloss', d, CHOC_L, 'coat', b)
# white chocolate drizzle bands, wrapping across the coat
for i, (y0, w) in enumerate([(-30, 108), (18, 104), (66, 88), (112, 62)]):
    t = 9
    band = [('M', -w, y0 - 14), ('C', -w * .4, y0 + 12, w * .4, y0 + 12, w, y0 - 14), ('C', w + 2, y0 - 14 + t, w, y0 - 14 + t, w - 2, y0 - 14 + t),
            ('C', w * .4, y0 + 12 + t, -w * .4, y0 + 12 + t, -w + 2, y0 - 14 + t), ('C', -w, y0 - 14 + t, -w - 2, y0 - 14, -w, y0 - 14)]
    d, b = path(band); add('drizzle%d' % i, d, DRIZ, 'drizzle', b)
# sepals fanning out of the crown
for i, a in enumerate([-70, -35, 0, 35, 70]):
    r = math.radians(a); L = 92 if a == 0 else 80
    tip = (math.sin(r) * L, -150 - math.cos(r) * L)
    bl = (math.sin(r - .5) * 18, -156 - math.cos(r - .5) * 18); br = (math.sin(r + .5) * 18, -156 - math.cos(r + .5) * 18)
    leaf = [('M', *bl), ('C', bl[0] + (tip[0] - bl[0]) * .4 - 10 * math.cos(r), bl[1] + (tip[1] - bl[1]) * .4 - 10 * math.sin(r), tip[0] - 4 * math.cos(r), tip[1], *tip),
            ('C', tip[0] + 4 * math.cos(r), tip[1], br[0] + (tip[0] - br[0]) * .4 + 10 * math.cos(r), br[1] + (tip[1] - br[1]) * .4 + 10 * math.sin(r), *br)]
    d, b = path(leaf); add('leaf%d' % i, d, LEAF if i % 2 == 0 else LEAF_D, 'leaves', b)

xs = [p['bbox'][0] for p in parts] + [p['bbox'][2] for p in parts]; ys = [p['bbox'][1] for p in parts] + [p['bbox'][3] for p in parts]
pad = 8
vb = [round(min(xs) - pad), round(min(ys) - pad), round(max(xs) - min(xs) + 2 * pad), round(max(ys) - min(ys) + 2 * pad)]
json.dump({'viewBox': vb, 'parts': parts}, open(os.path.join(H, '..', 'parts.json'), 'w'))
# a flat preview with a cream disc behind it
svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s"><circle cx="%s" cy="%s" r="%s" fill="%s"/>%s</svg>' % (
    ' '.join(map(str, vb)), RX, RY, RR + 30, CREAM,
    ''.join('<path fill="%s" fill-rule="evenodd" d="%s"/>' % (p['fill'], p['d']) for p in parts))
open(os.path.join(H, 'logo-flat.svg'), 'w').write(svg)
print(len(parts), 'parts', vb)
