"""Adds the ribbon lettering ("PERSONAL TRAINING") to parts.json as real outlines.
The badge source is ~9 px tall at that line, too small to trace, so the letters are set in Montserrat SemiBold
(the same geometric sans the badge and the flyers use) and converted to paths, sized to the traced ribbon.
Run after trace.py:  /usr/bin/python3 -I jdelites/render/ribbon-text.py"""
import json, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

HERE = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(HERE, 'parts.json')))
P['parts'] = [p for p in P['parts'] if p.get('group') != 'tag']
font = TTFont(os.path.join(HERE, 'srcimg', 'Montserrat-SemiBold.ttf'))
gs, cmap = font.getGlyphSet(), font.getBestCmap()
upm = font['head'].unitsPerEm
TEXT, X0, X1, CAP_TOP, CAP_H = 'PERSONAL TRAINING', 214, 930, 639, 33
cap = font['OS/2'].sCapHeight or 700
s = CAP_H / cap
track = 0.30 * upm  # wide tracking like the badge
names = [cmap[ord(c)] for c in TEXT]
adv = sum(gs[n].width + track for n in names) - track
s = min(s, (X1 - X0) / adv)
x = X0 + ((X1 - X0) - adv * s) / 2
base = CAP_TOP + cap * s
for i, (ch, n) in enumerate(zip(TEXT, names)):
    if ch != ' ':
        pen = SVGPathPen(gs)
        gs[n].draw(TransformPen(pen, (s, 0, 0, -s, x, base)))
        bp = BoundsPen(gs); gs[n].draw(TransformPen(bp, (s, 0, 0, -s, x, base)))
        b = bp.bounds
        P['parts'].append({'id': 't%d' % i, 'd': pen.getCommands(), 'fill': '#F6F4EC', 'bbox': [round(v, 1) for v in b], 'group': 'tag', 'area': round((b[2] - b[0]) * (b[3] - b[1]))})
    x += (gs[n].width + track) * s
json.dump(P, open(os.path.join(HERE, 'parts.json'), 'w'))
print('parts', len(P['parts']))
