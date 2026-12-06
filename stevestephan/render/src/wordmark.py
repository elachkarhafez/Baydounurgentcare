"""Steve has no logo, so his mark is his own caption box: the white rounded box his reels open with, with his name set in
Barlow Semi Condensed SemiBold (closest free cut of the condensed DIN-style Latin in his caption boxes) and, for the opening
only, the Arabic line "رفيقك يلي..." shaped with HarfBuzz in Cairo 700 (closest free match to the Arabic in the same boxes).
Writes ../parts.json for kit/prime (Sign.intro) with parts: box, ar (Arabic, hidden on the page), n0..n11 (letters, group name).
Run: /usr/bin/python3 -I src/wordmark.py   (from stevestephan/render)"""
import json, os
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.varLib import instancer

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = os.path.join(R, 'fonts')
ink, white = '#17181F', '#FFFFFF'


def cairo700():
    out = os.path.join(F, 'Cairo-700.ttf')
    if not os.path.exists(out):
        instancer.instantiateVariableFont(TTFont(os.path.join(F, 'Cairo-var.ttf')), {'wght': 700, 'slnt': 0}).save(out)
    return out


def shape(path, text, size, x0, base, per_glyph=False):
    """returns [(d, bbox)] per glyph (or one joined path), placed with the baseline at y=base (svg y down)"""
    blob = hb.Blob.from_file_path(path); face = hb.Face(blob); font = hb.Font(face)
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(font, buf, {})
    tt = TTFont(path); gs = tt.getGlyphSet(); order = tt.getGlyphOrder(); k = size / tt['head'].unitsPerEm
    out, x, joined = [], 0, SVGPathPen(gs)
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        name = order[info.codepoint]
        tr = (k, 0, 0, -k, x0 + (x + pos.x_offset) * k, base - pos.y_offset * k)
        if per_glyph:
            sp = SVGPathPen(gs); gs[name].draw(TransformPen(sp, tr))
            bp = BoundsPen(gs); gs[name].draw(TransformPen(bp, tr))
            if bp.bounds:
                out.append((sp.getCommands(), bp.bounds))
        else:
            gs[name].draw(TransformPen(joined, tr))
        x += pos.x_advance
    width = x * k
    if not per_glyph:
        return joined.getCommands(), width
    return out, width


def rrect(x, y, w, h, r):
    return (f'M{x+r} {y}H{x+w-r}A{r} {r} 0 0 1 {x+w} {y+r}V{y+h-r}A{r} {r} 0 0 1 {x+w-r} {y+h}'
            f'H{x+r}A{r} {r} 0 0 1 {x} {y+h-r}V{y+r}A{r} {r} 0 0 1 {x+r} {y}Z')


def rnd(v):
    return [round(a, 1) for a in v]


SIZE = 100
lat = os.path.join(F, 'BarlowSemiCondensed-SemiBold.ttf')
# measure the name first
_, nw = shape(lat, 'Steve Stephan', SIZE, 0, 0, per_glyph=True)
padx, h = 34, 120
W = round(nw + padx * 2)
base = 92                       # baseline inside a 120-high box: cap height ~70 sits centred
glyphs, _ = shape(lat, 'Steve Stephan', SIZE, padx, base, per_glyph=True)
parts = [{'id': 'box', 'd': rrect(0, 0, W, h, 26), 'fill': white, 'bbox': [0, 0, W, h], 'group': 'box'}]
# Arabic line, centred, for the opening only
ard, aw = shape(cairo700(), 'رفيقك يلي…', 78, 0, 0)
ax = (W - aw) / 2
ard, aw = shape(cairo700(), 'رفيقك يلي…', 78, ax, 84)
parts.append({'id': 'ar', 'd': ard, 'fill': ink, 'bbox': rnd([ax, 14, ax + aw, 112]), 'group': 'ar'})
for i, (d, b) in enumerate(glyphs):
    parts.append({'id': f'n{i}', 'd': d, 'fill': ink, 'bbox': rnd(b), 'group': 'name'})  # BoundsPen ran after the flip, so b is in svg space
doc = {'name': 'Steve Stephan', 'viewBox': [0, 0, W, h], 'parts': parts}
json.dump(doc, open(os.path.join(R, 'parts.json'), 'w'), ensure_ascii=False)
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {h}">' + ''.join(f'<path d="{p["d"]}" fill="{p["fill"]}" stroke="#c00" stroke-width=".5"/>' for p in parts) + '</svg>'
open(os.path.join(R, 'preview.svg'), 'w').write(svg)
print('viewBox', W, h, 'parts', len(parts), 'name width', round(nw), 'arabic width', round(aw))
