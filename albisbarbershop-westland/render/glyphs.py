"""Builds the wordmark letter paths for Albi's Barbershop from Open Sans glyph outlines.
No logo exists anywhere (Google listing, door decal too small and generic), so the lettering is
Open Sans, matched to the white vinyl '6647' numerals on the shop's glass (owner photo, Google listing, Dec 2025).
Run: python3 render/glyphs.py  -> render/glyphs.json"""
import json, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
def word(ttf, text, size=100):
    f = TTFont(ttf); gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm
    s = size / upm; asc = f['hhea'].ascent * s
    x = 0; out = []
    for ch in text:
        g = cmap[ord(ch)]; pen = SVGPathPen(gs)
        tp = TransformPen(pen, (s, 0, 0, -s, x, asc))
        gs[g].draw(tp)
        out.append({'ch': ch, 'd': pen.getCommands(), 'x': round(x, 2), 'w': round(gs[g].width * s, 2)})
        x += gs[g].width * s
    return {'letters': out, 'width': round(x, 2), 'height': round((f['hhea'].ascent - f['hhea'].descent) * s, 2), 'asc': round(asc, 2)}
d = {'albis': word('render/srcimg/os800.ttf', 'Albi’s'), 'barber': word('render/srcimg/os700.ttf', 'BARBERSHOP', 100), 'num': word('render/srcimg/os700.ttf', '6647', 100)}
json.dump(d, open('render/glyphs.json', 'w'))
for k, v in d.items(): print(k, v['width'], v['height'], v['asc'])
