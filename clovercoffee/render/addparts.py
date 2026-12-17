"""Adds the logo's thin double ring and its two small lines (COFFEE CO. / EST. 2026) to parts.json.
The screenshot avatar is too small (about 6 px letters) to trace those lines, so they are set as outlines from
Montserrat 600 (closest match) at the logo's measured positions. Run after trace.py --spec."""
import json, math, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
FONT = sys.argv[1]
P = json.load(open('parts.json'))
P['parts'] = [p for p in P['parts'] if p.get('group') not in ('ring', 'sub', 'est', 'rule')]
cx, cy = 1040, 1072
def annulus(r, w):
    a, b = r + w / 2, r - w / 2
    return (f'M{cx-a} {cy}A{a} {a} 0 1 0 {cx+a} {cy}A{a} {a} 0 1 0 {cx-a} {cy}Z'
            f'M{cx-b} {cy}A{b} {b} 0 1 1 {cx+b} {cy}A{b} {b} 0 1 1 {cx-b} {cy}Z')
ink, tan = '#343C2C', '#8C7660'
add = []
for i, (r, w) in enumerate([(938, 13), (910, 5)]):
    add.append({'id': f'ring{i}', 'd': annulus(r, w), 'fill': ink, 'group': 'ring', 'bbox': [cx-r-w, cy-r-w, cx+r+w, cy+r+w], 'area': 2*math.pi*r*w})
f = TTFont(FONT); gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm; capH = f['OS/2'].sCapHeight
def text(s, cap, track, x_center, y_base, idp, group, fill):
    sc = cap / capH; adv = []
    for ch in s:
        g = cmap[ord(ch)]; adv.append((ch, g, f['hmtx'][g][0] * sc))
    total = sum(a for _, _, a in adv) + track * (len(s) - 1)
    x = x_center - total / 2; out = []
    for k, (ch, g, a) in enumerate(adv):
        if ch != ' ':
            pen = SVGPathPen(gs); gs[g].draw(TransformPen(pen, (sc, 0, 0, -sc, x, y_base)))
            d = pen.getCommands()
            if d:
                out.append({'id': f'{idp}{k}', 'd': d, 'fill': fill, 'group': group, 'bbox': [x, y_base - cap, x + a, y_base], 'area': a * cap})
        x += a + track
    return out, x_center - total / 2, x_center + total / 2
sub, x0, x1 = text('COFFEE CO.', 70, 30, 1040, 1690, 'sub', 'sub', tan)
est, _, _ = text('EST. 2026', 46, 22, 1040, 1838, 'est', 'est', ink)
rule = []
for k, (a, b) in enumerate([(x0 - 175, x0 - 45), (x1 + 45, x1 + 175)]):
    rule.append({'id': f'rule{k}', 'd': f'M{a} 1652h{b-a}v5h{a-b}Z', 'fill': '#A99E7F', 'group': 'rule', 'bbox': [a, 1652, b, 1657], 'area': (b-a)*5})
for k, x in enumerate([1040 - 300, 1040 + 300]):
    r = 9; rule.append({'id': f'dot{k}', 'd': f'M{x-r} 1815a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0Z', 'fill': ink, 'group': 'est', 'bbox': [x-r, 1806, x+r, 1824], 'area': 3.14*r*r})
P['parts'] = add + P['parts'] + rule + sub + est
P['viewBox'] = [cx - 955, cy - 955, 1910, 1910]
json.dump(P, open('parts.json', 'w'))
print(len(P['parts']), 'parts')
