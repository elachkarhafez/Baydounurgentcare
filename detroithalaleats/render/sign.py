"""Builds the lit sign for Detroit Halal Eats as SVG paths.

There is no logo (her IG, Threads, TikTok and YouTube avatars are photos of her; detroithalaleats.com is offline),
so the sign is the name set in her own reel caption faces:
  - spot-name serif: Literata 900 (closest free match to the heavy serif on her reel covers, rendered over crops)
  - caption-line sans: Sofia Sans Semi Condensed 500 (closest free match to the condensed sans in her black pills)
Glyphs are shaped with HarfBuzz (kerning) and flattened to absolute SVG paths, one path per glyph, so the
tubes can be drawn with stroke-dasharray and every glyph keeps the same stroke width.
usage: python3 sign.py <fontdir> <out.json>
"""
import json, sys
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

fdir, out = sys.argv[1], sys.argv[2]


def shape(path, text, size, x, base, anchor='middle'):
    blob = hb.Blob.from_file_path(path); face = hb.Face(blob); font = hb.Font(face)
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
    hb.shape(font, buf, {'kern': True, 'liga': True})
    tt = TTFont(path); gs = tt.getGlyphSet(); upm = tt['head'].unitsPerEm; order = tt.getGlyphOrder()
    s = size / upm
    width = sum(p.x_advance for p in buf.glyph_positions) * s
    x0 = x - width / 2 if anchor == 'middle' else x
    pen_x = 0; glyphs = []
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        name = order[info.codepoint]
        sp = SVGPathPen(gs, lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
        gx = x0 + (pen_x + pos.x_offset) * s
        tp = TransformPen(sp, (s, 0, 0, -s, gx, base - pos.y_offset * s))
        gs[name].draw(tp)
        d = sp.getCommands()
        if d:
            glyphs.append({'d': d, 'x': round(gx, 1), 'w': round(pos.x_advance * s, 1)})
        pen_x += pos.x_advance
    return {'glyphs': glyphs, 'x0': round(x0, 1), 'width': round(width, 1)}


L = f'{fdir}/Literata-900.ttf'; P = f'{fdir}/SofiaSansSemiCondensed-500.ttf'
data = {
    'view': [640, 380],
    'pill': shape(P, 'Metro Detroit’s halal food guide', 25, 320, 63),
    'l1': shape(L, 'Detroit Halal', 84, 320, 174),
    'l2': shape(L, 'Eats', 124, 320, 292),
    'nav': shape(L, 'Detroit Halal Eats', 40, 0, 40, 'start'),
}
json.dump(data, open(out, 'w'))
print({k: (v['width'] if isinstance(v, dict) else v) for k, v in data.items()})
