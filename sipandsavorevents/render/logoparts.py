"""Builds parts.json for the opening and the live sign.
The S-and-oval flourish is traced from their logo (parts-trace.json, made by kit/prime/trace.py from srcimg/logo-flat.png).
The small lettering is only ~15 px tall in the public avatar, so a trace of it comes out lumpy. It is rebuilt from the
fonts the logo was set in (matched by rendering candidates over the crop): Abril Fatface for "ip&" / "avor" (the
ampersand is identical) and Montserrat Bold for EVENTS, each glyph placed on the traced letter's position and size.
Run: /usr/bin/python3 -I logoparts.py <fonts dir with AbrilFatface-Regular.ttf and Montserrat.ttf>"""
import json, os, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.varLib.instancer import instantiateVariableFont

HERE = os.path.dirname(os.path.abspath(__file__))
FD = sys.argv[1]
tr = json.load(open(os.path.join(HERE, 'parts-trace.json')))
P = {p['id']: p for p in tr['parts']}

abril = TTFont(os.path.join(FD, 'AbrilFatface-Regular.ttf'))
mont = instantiateVariableFont(TTFont(os.path.join(FD, 'Montserrat.ttf')), {'wght': 700})

def bbox_of(ids):
    bs = [P[i]['bbox'] for i in ids]
    return [min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs)]

def glyph(font, ch, scale, cx, base):
    gs = font.getGlyphSet(); name = font.getBestCmap()[ord(ch)]
    bp = BoundsPen(gs); gs[name].draw(bp); x0, y0, x1, y1 = bp.bounds
    dx = cx - (x0 + x1) / 2 * scale
    pen = SVGPathPen(gs)
    gs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, dx, base)))
    return pen.getCommands(), [x0 * scale + dx, base - y1 * scale, x1 * scale + dx, base - y0 * scale]

def word(font, letters, ref_h, ref_ids_h, base):
    """letters: [(id, ch, traced ids)]. Scale so the font's x-height (or cap height) equals ref_h."""
    out = []
    os2 = font['OS/2']
    h = os2.sxHeight if ref_ids_h == 'x' else os2.sCapHeight
    s = ref_h / h
    for pid, ch, ids in letters:
        b = bbox_of(ids)
        d, bb = glyph(font, ch, s, (b[0] + b[2]) / 2, base)
        out.append({'id': pid, 'd': d, 'fill': '#141210', 'bbox': [round(v, 1) for v in bb], 'area': (bb[2] - bb[0]) * (bb[3] - bb[1])})
    return out

parts = []
m = dict(P['p0']); m['id'] = 'mark'; m['group'] = 'mark'; m['fill'] = '#141210'; parts.append(m)
for p in word(abril, [('i', 'i', ['p1', 'p2']), ('p', 'p', ['p3', 'p4']), ('amp', '&', ['p5', 'p6'])], 422 - 352, 'x', 422):
    p['group'] = 'sip'; parts.append(p)
for p in word(abril, [('a', 'a', ['p7', 'p9']), ('v', 'v', ['p10']), ('o', 'o', ['p11', 'p12']), ('r', 'r', ['p13', 'p8'])], 623 - 552, 'x', 623):
    p['group'] = 'savor'; parts.append(p)
ev = [('e1', 'E', ['p14']), ('v2', 'V', ['p15']), ('e2', 'E', ['p16']), ('n', 'N', ['p17']), ('t', 'T', ['p18']), ('s', 'S', ['p19'])]
for p in word(mont, ev, 830 - 779, 'cap', 830):
    p['group'] = 'events'; parts.append(p)

xs0 = min(p['bbox'][0] for p in parts); ys0 = min(p['bbox'][1] for p in parts)
xs1 = max(p['bbox'][2] for p in parts); ys1 = max(p['bbox'][3] for p in parts)
pad = 12
out = {'viewBox': [round(xs0 - pad, 1), round(ys0 - pad, 1), round(xs1 - xs0 + 2 * pad, 1), round(ys1 - ys0 + 2 * pad, 1)], 'parts': parts}
json.dump(out, open(os.path.join(HERE, 'parts.json'), 'w'))
print('parts', len(parts), out['viewBox'])
