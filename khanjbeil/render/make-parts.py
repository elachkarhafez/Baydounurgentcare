"""Khan Jbeil logo -> parts.json.
The only clean copy of the logo (their Dinesty profile image, render/srcimg/logo.jpg, 652x632) is cropped at the seal's edge,
so the lettering is traced (kit/prime/trace.py --bg '#44a2a5' --mode components -> srcimg/letters-trace.json) and the teal
seal behind it is rebuilt as a scalloped disc fitted to the traced edge: centre (328, 312), 52 teeth, radius 312 to 327 px.
Run: python -I make-parts.py   then build.py"""
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = json.load(open(os.path.join(HERE, 'srcimg/letters-trace.json')))
P = {p['id']: p for p in src['parts']}
CX, CY, N, R0, R1 = 328, 312, 52, 312.5, 327
pts = []
for i in range(N * 14):
    t = 2 * math.pi * i / (N * 14)
    u = abs(math.cos(N * t / 2)) ** .55            # round tooth, narrow notch
    r = R0 + (R1 - R0) * u
    pts.append((CX + r * math.sin(t), CY - r * math.cos(t)))
seal = 'M' + 'L'.join('%.1f %.1f' % p for p in pts) + 'Z'
TEAL, WHITE = '#43A5A3', '#FFFFFF'
names = [('arcL', 'p13', 'arcs'), ('arcR', 'p20', 'arcs'),
         ('kha', 'p12', 'khan'), ('khadot', 'p18', 'khan'), ('noon', 'p14', 'khan'),
         ('jbeil', 'p19', 'jbeil'), ('dot1', 'p23', 'dots'), ('dot2', 'p24', 'dots'), ('dot3', 'p25', 'dots'),
         ('K', 'p10', 'caps'), ('H', 'p7', 'caps'), ('A', 'p8', 'caps'), ('N', 'p6', 'caps'),
         ('J', 'p9', 'caps'), ('B', 'p11', 'caps'), ('E', 'p3', 'caps'), ('I', 'p16', 'caps'), ('L', 'p17', 'caps'),
         ('t1', 'p27', 'tag'), ('t2', 'p30', 'tag'), ('t3', 'p29', 'tag'), ('t4', 'p28', 'tag'), ('t5', 'p26', 'tag'), ('t6', 'p21', 'tag')]
parts = [{'id': 'seal', 'd': seal, 'fill': TEAL, 'bbox': [CX - R1, CY - R1, CX + R1, CY + R1], 'group': 'seal', 'area': math.pi * R0 * R0}]
for nid, pid, grp in names:
    p = dict(P[pid]); p.update(id=nid, group=grp, fill=WHITE); parts.append(p)
pad = 10
out = {'viewBox': [CX - R1 - pad, CY - R1 - pad, 2 * (R1 + pad), 2 * (R1 + pad)], 'parts': parts}
json.dump(out, open(os.path.join(HERE, 'parts.json'), 'w'))
vb = ' '.join('%.1f' % v for v in out['viewBox'])
open(os.path.join(HERE, 'preview.svg'), 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">%s</svg>' % (vb, ''.join('<path d="%s" fill="%s"/>' % (p['d'], p['fill']) for p in parts)))
print(len(parts), 'parts', out['viewBox'])
