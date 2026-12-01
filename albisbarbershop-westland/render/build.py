"""Builds index.html from render/src.html: injects the Open Sans 800 wordmark (fontTools outlines from
render/glyphs.json) into the opening and the nav, and writes favicon.svg.
Run from the site folder: python3 render/glyphs.py && python3 render/build.py, then re-run card.mjs."""
import json, re
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
G = json.load(open('render/glyphs.json'))
def r(d): return re.sub(r'-?\d+\.\d+', lambda m: ('%.1f' % float(m.group())).rstrip('0').rstrip('.'), d)
def bounds(ttf, text, size=100):
    f = TTFont(ttf); gs = f.getGlyphSet(); cm = f.getBestCmap(); s = size / f['head'].unitsPerEm; asc = f['hhea'].ascent * s
    x = 0; ys = []
    for ch in text:
        bp = BoundsPen(gs); gs[cm[ord(ch)]].draw(bp)
        if bp.bounds: ys += [asc - bp.bounds[3] * s, asc - bp.bounds[1] * s]
        x += gs[cm[ord(ch)]].width * s
    return min(ys), max(ys)
y0, y1 = bounds('render/srcimg/os800.ttf', 'Albi’s')
W = G['albis']['width']
vb = '%.1f %.1f %.1f %.1f' % (-1, y0 - 1, W + 2, (y1 - y0) + 2)
def mark(cls, anim):
    parts = []
    for i, L in enumerate(G['albis']['letters']):
        d = r(L['d']); first = d.split('Z')[0] + 'Z'
        if anim:
            parts.append('<g class="ab-l" style="transform-box:fill-box;transform-origin:50%% 100%%"><path class="ab-o" pathLength="1" d="%s"/><path class="ab-f" d="%s"/></g>' % (first, d))
        else:
            parts.append('<path d="%s"/>' % d)
    return '<svg class="%s" viewBox="%s" aria-hidden="true" focusable="false">%s</svg>' % (cls, vb, ''.join(parts))
s = open('render/src.html').read()
s = s.replace('<!--WORDMARK_INTRO-->', mark('wm', True)).replace('<!--WORDMARK_NAV-->', mark('nm', False))
s = s.replace('<!--BS-->', ''.join('<span>%s</span>' % c for c in 'BARBERSHOP'))
open('index.html', 'w').write(s)
# favicon: the A from the wordmark on window glass with a pole stripe
A = G['albis']['letters'][0]; aw = A['w']
fav = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><pattern id="p" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
       '<rect width="3" height="12" fill="#c8434f"/><rect x="3" width="3" height="12" fill="#f6f6f3"/><rect x="6" width="3" height="12" fill="#4f6fae"/><rect x="9" width="3" height="12" fill="#f6f6f3"/></pattern></defs>'
       '<rect width="64" height="64" rx="12" fill="#2f3539"/><rect y="52" width="64" height="12" fill="url(#p)"/>'
       '<g transform="translate(%.2f %.2f) scale(.58)" fill="#f6f6f3"><path d="%s"/></g></svg>') % ((64 - aw * .58) / 2, 7 - 35.2 * .58, r(A["d"]))
open('favicon.svg', 'w').write(fav)
print('vb', vb)
