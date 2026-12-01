"""Build the Sun Valley Supermarket lockup as clean SVG parts.

The store's logo (render/srcimg/logo-wall.png, owner photo of the logo wall, Google Maps,
Oct 2022) is 3D lettering under spotlights, so a straight potrace came out lumpy (see
trace.py / debug.png). The mark is redrawn here to the photo's proportions: sun disc with
rays, the two-leaf V with its dark green tip. The wordmark is set from Fredoka 600 glyph
outlines (closest free match to the sign's rounded single-storey lettering), as paths.
Run: python3 -I render/logo.py .   -> render/logo.json (paths for index.html, og, favicon)
"""
import sys, os, json, math
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
site = sys.argv[1] if len(sys.argv) > 1 else '.'
f = TTFont(os.path.join(site, 'fonts/fredoka.woff2'))
f = instantiateVariableFont(f, {'wght': 600, 'wdth': 100} if 'wdth' in [a.axisTag for a in f['fvar'].axes] else {'wght': 600})
gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm
def word(text, x, base, size, track=0):
    out = []; s = size / upm
    for ch in text:
        g = cmap[ord(ch)]
        pen = SVGPathPen(gs)
        tp = TransformPen(pen, (s, 0, 0, -s, x, base))
        gs[g].draw(tp)
        out.append({'ch': ch, 'd': pen.getCommands(), 'x': round(x, 1)})
        x += gs[g].width * s + track
    return out, x
# lockup in a 1000 x 470 box
sun, xe = word('sun', 8, 340, 250, -4)
vx = xe + 104                      # centre of the V mark
alley, xa = word('alley', vx + 100, 340, 250, -4)
sm, xs = word('supermarket', 0, 450, 92, 9)
shift = (vx - 40) - (xs / 2)      # centre "supermarket" a little left of the V like the sign
for l in sm: l['x'] += shift
sm, _ = word('supermarket', shift, 450, 92, 9)
cx, cy, r = vx, 150, 92
rays = []
n = 44
for i in range(n):
    a = -math.pi / 2 + (i - n / 2 + .5) * (2 * math.pi / n)
    deg = math.degrees(a) % 360
    if 52 < deg < 128:   # no rays under the sun, the V sits there
        continue
    L = 178 if i % 2 == 0 else 160
    w = 0.038
    p0 = (cx + math.cos(a - w) * (r + 10), cy + math.sin(a - w) * (r + 10))
    p1 = (cx + math.cos(a) * L, cy + math.sin(a) * L)
    p2 = (cx + math.cos(a + w) * (r + 10), cy + math.sin(a + w) * (r + 10))
    rays.append({'d': 'M%.1f %.1fL%.1f %.1fL%.1f %.1fZ' % (*p0, *p1, *p2), 'x1': round((p0[0]+p2[0])/2,1), 'y1': round((p0[1]+p2[1])/2,1), 'x2': round(p1[0],1), 'y2': round(p1[1],1)})
top = 178; bot = 348; hw = 100
V = {
 'left': f'M{cx-hw} {top}Q{cx-40} {top-12} {cx-4} {top+16}L{cx} {bot}Q{cx-hw+4} {top+110} {cx-hw} {top}Z',
 'right': f'M{cx+hw} {top}Q{cx+40} {top-12} {cx+4} {top+16}L{cx} {bot}Q{cx+hw-4} {top+110} {cx+hw} {top}Z',
 'tip': f'M{cx-24} {top+96}Q{cx} {top+40} {cx+24} {top+96}Q{cx+18} {bot-40} {cx} {bot}Q{cx-18} {bot-40} {cx-24} {top+96}Z',
}
json.dump({'w': int(xa) + 12, 'h': 480, 'sun': {'cx': cx, 'cy': cy, 'r': r}, 'rays': rays, 'V': V,
           'word1': sun, 'word2': alley, 'small': sm, 'end': round(xa, 1)}, open(os.path.join(site, 'render/logo.json'), 'w'))
print('V centre', vx, 'alley ends', xa, 'small', shift, xs)
