"""The logo's vine ring is three brushed hairlines, too fine to trace cleanly from the 960 px Facebook JPEG (they come out
ragged). This redraws them as tapered arcs fitted to the source (centre and radius measured off srcimg/logo-clean.png:
left edge x 18, top y 51, bottom y 1198) and swaps them into parts.json as the 'ring' part. Letters, leaves, stems and
flowers stay traced. Run after trace.py:  python -I ring.py"""
import os, json, math
HERE = os.path.dirname(os.path.abspath(__file__))
def strand(cx, cy, R, a0, a1, w0, wmid, w1, n=90):
    out, inn = [], []
    for i in range(n + 1):
        u = i / n; t = math.radians(a0 + (a1 - a0) * u)
        w = (w0 + (w1 - w0) * u) + (wmid - (w0 + w1) / 2) * math.sin(math.pi * u) ** .8
        out.append((cx + (R + w / 2) * math.cos(t), cy + (R + w / 2) * math.sin(t)))
        inn.append((cx + (R - w / 2) * math.cos(t), cy + (R - w / 2) * math.sin(t)))
    pts = out + inn[::-1]
    return 'M' + 'L'.join('%.1f %.1f' % p for p in pts) + 'Z'
d = ''.join([
    strand(588, 626, 570, -74, -271, 8, 11, 8),      # the main line, joins both sprigs
    strand(596, 632, 553, -112, -266, .5, 6, .5),    # second line, inside, crosses the first at the left
    strand(604, 622, 541, -128, -258, .5, 3.5, .5),  # hairline
])
p = os.path.join(HERE, 'parts.json'); j = json.load(open(p))
for part in j['parts']:
    if part['id'] == 'ring':
        part['d'] = d; part['bbox'] = [18, 51, 745, 1198]
json.dump(j, open(p, 'w'))
svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">%s</svg>' % (' '.join(str(v) for v in j['viewBox']),
      ''.join('<path fill="%s" fill-rule="evenodd" d="%s"/>' % (q['fill'], q['d']) for q in j['parts']))
open(os.path.join(HERE, 'preview-ring.svg'), 'w').write(svg)
print('ring redrawn,', len(d), 'chars')
