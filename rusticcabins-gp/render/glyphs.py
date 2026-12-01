"""Rustic Cabins: sign lettering as SVG paths.
Their sign has no logo file: it is individual board letters (brown, square-cornered, monoline) mounted on a
slate-teal painted band with cream diamonds (source: Google Street View Jul 2026 + Kim Delaney's Google photo
Oct 2018). Closest free match rendered over the crop: Squada One (square bowls, squared S).
This writes each letter of RUSTIC / CABINS as its own path (font units -> px) to letters.json."""
import json, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
f = TTFont(sys.argv[1]); gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm
asc = f['hhea'].ascent; S = 100 / upm
out = {}
for word in ['RUSTIC', 'CABINS']:
    x = 0; parts = []
    for i, ch in enumerate(word):
        g = cmap[ord(ch)]; pen = SVGPathPen(gs)
        tp = TransformPen(pen, (S, 0, 0, -S, x, 0))
        gs[g].draw(tp)
        adv = gs[g].width * S
        parts.append({'ch': ch, 'd': pen.getCommands(), 'x': round(x, 2), 'w': round(adv, 2)})
        x += adv + 9  # board letters on the sign are spaced wide apart
    out[word] = {'parts': parts, 'width': round(x - 9, 2)}
cap = f['OS/2'].sCapHeight * S
out['capHeight'] = round(cap, 2)
json.dump(out, open('letters.json', 'w'))
print(out['RUSTIC']['width'], out['CABINS']['width'], cap)
