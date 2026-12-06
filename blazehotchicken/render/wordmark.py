"""Adds the BLAZE / HOT CHICKEN lockup to parts.json, beside the traced rooster.
Their own headings are set in Impact (blaze-menu.com CSS: --font-heading: Impact, ...). Impact is commercial, so the
letters are drawn from Anton (OFL), the free cut of the same advertising grotesque, leaned like the BLAZE on their boxes.
Run after trace.py: /usr/bin/python3 -I wordmark.py <Anton-Regular.ttf>"""
import json, math, os, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

HERE = os.path.dirname(os.path.abspath(__file__))
font = TTFont(sys.argv[1])
gs, cmap, hmtx = font.getGlyphSet(), font.getBestCmap(), font['hmtx']
CAP = font['OS/2'].sCapHeight
LEAN = math.tan(math.radians(11))
P = json.load(open(os.path.join(HERE, 'parts.json')))
P['parts'] = [p for p in P['parts'] if p.get('group') not in ('word', 'wout', 'sub')]


def setline(text, x0, base, cap, prefix, group, fill, track=0.0):
    s = cap / CAP
    x, out = x0, []
    for i, ch in enumerate(text):
        g = cmap[ord(ch)]
        adv = hmtx[g][0] * s
        if ch != ' ':
            # font units (y up) -> viewBox (y down), leaned right
            t = (s, 0, s * LEAN, -s, x, base)
            pen = SVGPathPen(gs)
            gs[g].draw(TransformPen(pen, t))
            bp = BoundsPen(gs)
            gs[g].draw(TransformPen(bp, t))
            b = bp.bounds
            out.append({'id': f'{prefix}{i}', 'd': pen.getCommands(), 'fill': fill, 'group': group,
                        'bbox': [round(v, 1) for v in b], 'area': round((b[2] - b[0]) * (b[3] - b[1]), 1)})
        x += adv + track * cap
    return out, x


word, xend = setline('BLAZE', 1270, 860, 600, 'L', 'word', '#D01425', .02)
outl = [dict(p, id='o' + p['id'][1:], group='wout', fill='#FFFFFF') for p in word]
sub, xend2 = setline('HOT CHICKEN', 1250, 1050, 140, 'h', 'sub', '#FFFFFF', .42)
P['parts'] += outl + word + sub
xs = [p['bbox'][2] for p in P['parts']]
x0, y0 = P['viewBox'][0], P['viewBox'][1]
P['viewBox'] = [x0, y0, round(max(xs) + 40 - x0, 1), P['viewBox'][3]]
json.dump(P, open(os.path.join(HERE, 'parts.json'), 'w'))
print('viewBox', P['viewBox'], 'BLAZE ends', round(xend), 'sub ends', round(xend2))
