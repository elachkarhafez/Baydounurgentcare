"""Builds render/parts.json: the foodz.crewz wordmark set in Rajdhani Bold (the face that matches her reel-caption
lettering, see srcimg/caption-lettering.png), one part per letter so the opening can draw, fill and pull them apart.
Groups: foodz (f o o d z), dot, crewz (c r e w z).   Run: /usr/bin/python3 -I render/wordmark.py"""
import os, json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

HERE = os.path.dirname(os.path.abspath(__file__))
font = TTFont(os.path.join(HERE, 'srcimg/Rajdhani-Bold.ttf'))
gs, cmap, hmtx = font.getGlyphSet(), font.getBestCmap(), font['hmtx']
TEXT, TRACK, ASC = 'foodz.crewz', 18, 760
parts, x = [], 0
counts = {}
for i, ch in enumerate(TEXT):
    g = cmap[ord(ch)]
    pen = SVGPathPen(gs)
    gs[g].draw(TransformPen(pen, (1, 0, 0, -1, x, ASC)))
    bp = BoundsPen(gs)
    gs[g].draw(TransformPen(bp, (1, 0, 0, -1, x, ASC)))
    group = 'foodz' if i < 5 else 'dot' if ch == '.' else 'crewz'
    counts[ch] = counts.get(ch, 0) + 1
    pid = 'dot' if ch == '.' else ch + str(counts[ch])
    b = bp.bounds
    parts.append({'id': pid, 'd': pen.getCommands(), 'fill': '#f8fefa', 'group': group, 'bbox': [b[0], b[1], b[2], b[3]]})
    x += hmtx[g][0] + TRACK
x0 = min(p['bbox'][0] for p in parts); y0 = min(p['bbox'][1] for p in parts)
x1 = max(p['bbox'][2] for p in parts); y1 = max(p['bbox'][3] for p in parts)
pad = 28
out = {'viewBox': [round(x0 - pad), round(y0 - pad), round(x1 - x0 + 2 * pad), round(y1 - y0 + 2 * pad)], 'parts': parts}
json.dump(out, open(os.path.join(HERE, 'parts.json'), 'w'))
print('parts', [p['id'] for p in parts], 'viewBox', out['viewBox'])
