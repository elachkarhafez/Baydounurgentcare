"""After trace.py: add the hairline parts of their logo as clean geometry. On the only public sources (a 1080 px poster
where the whole logo is 143 px wide, and the 150 px avatar) these are 1 px lines, too thin to trace: the sub icon (two bun
outlines, the wavy sauce line, the straight line), the two rules beside "Sub", the rule under "marine" and the spaced
monoline SNACK with its bar-less A. Positions and sizes are measured off the poster crop (10x scale, same space as the trace).
Run: python -I fixparts.py"""
import json, math, os
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'parts.json')
d = json.load(open(P))
d['parts'] = [p for p in d['parts'] if p.get('group') in ('sub', 'marine')]
OR, INK = '#D96314', '#4A433D'
f = lambda v: ('%.1f' % v).rstrip('0').rstrip('.')

def rrect(x0, y0, x1, y1, tl, tr, br, bl, ccw=False):
    if not ccw:
        return (f'M{f(x0+tl)} {f(y0)}L{f(x1-tr)} {f(y0)}A{f(tr)} {f(tr)} 0 0 1 {f(x1)} {f(y0+tr)}L{f(x1)} {f(y1-br)}A{f(br)} {f(br)} 0 0 1 {f(x1-br)} {f(y1)}'
                f'L{f(x0+bl)} {f(y1)}A{f(bl)} {f(bl)} 0 0 1 {f(x0)} {f(y1-bl)}L{f(x0)} {f(y0+tl)}A{f(tl)} {f(tl)} 0 0 1 {f(x0+tl)} {f(y0)}Z')
    return (f'M{f(x0+tl)} {f(y0)}A{f(tl)} {f(tl)} 0 0 0 {f(x0)} {f(y0+tl)}L{f(x0)} {f(y1-bl)}A{f(bl)} {f(bl)} 0 0 0 {f(x0+bl)} {f(y1)}L{f(x1-br)} {f(y1)}'
            f'A{f(br)} {f(br)} 0 0 0 {f(x1)} {f(y1-br)}L{f(x1)} {f(y0+tr)}A{f(tr)} {f(tr)} 0 0 0 {f(x1-tr)} {f(y0)}Z')

def ring(x0, y0, x1, y1, tl, tr, br, bl, t):
    g = lambda r: max(r - t, 2)
    return rrect(x0, y0, x1, y1, tl, tr, br, bl) + rrect(x0 + t, y0 + t, x1 - t, y1 - t, g(tl), g(tr), g(br), g(bl), ccw=True)

def bar(x0, x1, y, t):
    return rrect(x0, y - t / 2, x1, y + t / 2, t / 2, t / 2, t / 2, t / 2)

def wave(x0, x1, y, amp, n, t):
    """a band following n sine waves"""
    N = n * 16
    top = [(x0 + (x1 - x0) * i / N, y + amp * math.sin(2 * math.pi * n * i / N)) for i in range(N + 1)]
    pts = [(x, yy - t / 2) for x, yy in top] + [(x, yy + t / 2) for x, yy in reversed(top)]
    return 'M' + 'L'.join(f'{f(x)} {f(yy)}' for x, yy in pts) + 'Z'

def seg(a, b, t):
    (x0, y0), (x1, y1) = a, b
    L = math.hypot(x1 - x0, y1 - y0); nx, ny = -(y1 - y0) / L * t / 2, (x1 - x0) / L * t / 2
    ex, ey = (x1 - x0) / L * t / 2, (y1 - y0) / L * t / 2
    pts = [(x0 - ex + nx, y0 - ey + ny), (x1 + ex + nx, y1 + ey + ny), (x1 + ex - nx, y1 + ey - ny), (x0 - ex - nx, y0 - ey - ny)]
    return 'M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in pts) + 'Z'

def poly(pts, t):
    return ''.join(seg(pts[i], pts[i + 1], t) for i in range(len(pts) - 1))

def arc(cx, cy, r, a0, a1, t):
    """band along a circle arc from angle a0 to a1 (degrees, clockwise on screen)"""
    N = 28
    an = [math.radians(a0 + (a1 - a0) * i / N) for i in range(N + 1)]
    o = [(cx + (r + t / 2) * math.cos(a), cy + (r + t / 2) * math.sin(a)) for a in an]
    i_ = [(cx + (r - t / 2) * math.cos(a), cy + (r - t / 2) * math.sin(a)) for a in reversed(an)]
    return 'M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in o + i_) + 'Z'

def bbox(dstr):
    import re
    n = [float(v) for v in re.findall(r'-?\d+\.?\d*', re.sub(r'A[^LMZ]*?(-?\d+\.?\d* -?\d+\.?\d*)(?=[LMZA])', r'L\1', dstr))]
    xs, ys = n[0::2], n[1::2]
    return [min(xs), min(ys), max(xs), max(ys)]

new = []
def add(i, dstr, fill, group, bb):
    new.append({'id': i, 'd': dstr, 'fill': fill, 'bbox': bb, 'group': group, 'area': (bb[2] - bb[0]) * (bb[3] - bb[1])})

T = 11
add('bunTop', ring(694, 125, 1210, 229, 84, 84, 14, 14, T), OR, 'bun', [694, 125, 1210, 229])
add('sauce', wave(690, 1214, 243, 5.5, 7, 9), INK, 'fill', [690, 233, 1214, 253])
add('layer', bar(690, 1214, 268, 10), INK, 'fill', [690, 263, 1214, 273])
add('bunBot', ring(700, 289, 1204, 377, 14, 14, 58, 58, T), OR, 'bun', [700, 289, 1204, 377])
add('ruleL', bar(265, 585, 722, 6), INK, 'rules', [265, 719, 585, 725])
add('ruleR', bar(1350, 1688, 722, 6), INK, 'rules', [1350, 719, 1688, 725])
add('ruleU', bar(265, 1688, 1054, 6), INK, 'rules', [265, 1051, 1688, 1057])
# SNACK: monoline caps, cap height 44, measured centres
y0, y1, t, w = 1119, 1163, 6.5, 17
r = (y1 - y0) / 4
cx = 535
add('sS', arc(cx, y0 + r, r, -20, -270, t) + arc(cx, y1 - r, r, -90, 160, t), INK, 'snack', [cx - r - 4, y0 - 4, cx + r + 4, y1 + 4])
cx = 738
add('sN', poly([(cx - w, y1), (cx - w, y0), (cx + w, y1), (cx + w, y0)], t), INK, 'snack', [cx - w - 4, y0 - 4, cx + w + 4, y1 + 4])
cx = 972
add('sA', poly([(cx - w - 2, y1), (cx, y0), (cx + w + 2, y1)], t), INK, 'snack', [cx - w - 6, y0 - 4, cx + w + 6, y1 + 4])
cx = 1206; R = (y1 - y0) / 2
add('sC', arc(cx + 2, (y0 + y1) / 2, R, 42, 318, t), INK, 'snack', [cx - R - 4, y0 - 4, cx + R + 4, y1 + 4])
cx = 1412
add('sK', poly([(cx - w + 4, y0), (cx - w + 4, y1)], t) + poly([(cx + w, y0), (cx - w + 4, (y0 + y1) / 2 + 3), (cx + w + 1, y1)], t), INK, 'snack', [cx - w, y0 - 4, cx + w + 5, y1 + 4])

letters = d['parts']
d['parts'] = new[:4] + letters[:3] + new[4:6] + letters[3:] + new[6:]
d['viewBox'] = [245, 105, 1463, 1080]
json.dump(d, open(P, 'w'))
print([p['id'] for p in d['parts']])
# a flat preview
open(os.path.join(os.path.dirname(P), 'preview2.svg'), 'w').write(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{" ".join(map(str, d["viewBox"]))}" width="1463" height="1080"><rect x="245" y="105" width="1463" height="1080" fill="#F7EBDD"/>'
    + ''.join(f'<path d="{p["d"]}" fill="{p["fill"]}"/>' for p in d['parts']) + '</svg>')
