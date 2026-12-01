"""SALON Biondo: builds index.html from render/index.src.html.

Why no potrace: no clean logo file exists anywhere. The only images are a 2023
listing photo on Google Maps (srcimg/front.png, plaque.png, sign.png crops) and a
June 2026 Street View frame. The roof-sign letters sit behind tree branches and
the door plaque is ~500 px of blur, so a potrace breaks into dashes (tested).
Instead the name is set in the closest free cuts of the lettering on their own
signs, matched by rendering candidates over the crops (see the report):
  roof sign caps "SALON / BIONDO" -> Federo   (flared caps, no bracketed serifs)
  plaque script "Salon Biondo"    -> Pinyon Script (formal roundhand, looped S/B)
  plaque line "THE GREENHOUSE"    -> Cabin    (humanist sans)
Glyph outlines come out of the font files with fontTools as one <path> per
letter, so the opening can draw each letter as a stroke and then fill it.
Run from the repo root: python3 -I salonbiondo-gp/render/build.py salonbiondo-gp
"""
import sys, os, re
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

site = sys.argv[1]
def setline(fontfile, text, size, tracking=0, ox=0, baseline=0):
    """Returns letters [(ch, d)] with the baseline at y=baseline, starting at x=ox, plus bbox."""
    f = TTFont(os.path.join(site, 'fonts', fontfile))
    gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm; hm = f['hmtx']
    sc = size / upm; x = ox; out = []; bb = [1e9, 1e9, -1e9, -1e9]
    for ch in text:
        if ch == ' ':
            x += hm[cmap[32]][0] * sc; continue
        gn = cmap[ord(ch)]
        pen = SVGPathPen(gs, ntos=lambda v: ('%.1f' % v).rstrip('0').rstrip('.'))
        gs[gn].draw(TransformPen(pen, (sc, 0, 0, -sc, x, baseline)))
        bp = BoundsPen(gs); gs[gn].draw(bp)
        if bp.bounds:
            a, b, c, d = bp.bounds
            bb = [min(bb[0], x + a*sc), min(bb[1], baseline - d*sc), max(bb[2], x + c*sc), max(bb[3], baseline - b*sc)]
        out.append((ch, pen.getCommands()))
        x += hm[gn][0] * sc + tracking
    return out, bb

def width(fontfile, text, size, tracking):
    _, bb = setline(fontfile, text, size, tracking); return bb[2] - bb[0], bb

# ---- roof sign: black oval plate, SALON small above-left, BIONDO across it (viewBox 0 20 560 170)
W = 560
bw, bb = width('federo.woff2', 'BIONDO', 104, 8)
biondo, bb = setline('federo.woff2', 'BIONDO', 104, 8, ox=(W - bw) / 2 - bb[0], baseline=150)
salon, sb = setline('federo.woff2', 'SALON', 34, 5, ox=58, baseline=58)
def letters(ls, cls):
    return ''.join(f'<g class="{cls}" data-i="{i}"><path d="{d}"/></g>' for i, (ch, d) in enumerate(ls))
clip = ''.join(f'<path d="{d}"/>' for _, d in biondo + salon)
sign = (f'<svg class="sign" viewBox="0 20 560 170" aria-hidden="true" focusable="false">'
        f'<defs><clipPath id="SIDclip">{clip}</clipPath>'
        f'<linearGradient id="SIDshine" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'
        f'<ellipse class="plate" cx="280" cy="122" rx="268" ry="62"/>'
        f'<ellipse class="rim" cx="280" cy="122" rx="262" ry="57"/>'
        f'<g class="w-biondo">{letters(biondo, "lt")}</g><g class="w-salon">{letters(salon, "ls")}</g>'
        f'<g clip-path="url(#SIDclip)"><rect class="shine" x="-140" y="20" width="120" height="170" fill="url(#SIDshine)"/></g></svg>')

# ---- plaque script "Salon Biondo" (viewBox fitted)
sw, sbb = width('pinyon-script.woff2', 'Salon Biondo', 100, 0)
script, sbb = setline('pinyon-script.woff2', 'Salon Biondo', 100, 0, baseline=100)
pad = 8
vb = f'{sbb[0]-pad:.0f} {sbb[1]-pad:.0f} {sbb[2]-sbb[0]+2*pad:.0f} {sbb[3]-sbb[1]+2*pad:.0f}'
scr = f'<svg class="script" viewBox="{vb}" role="img" aria-label="Salon Biondo">' + ''.join(f'<path class="sc" d="{d}"/>' for _, d in script) + '</svg>'

src = open(os.path.join(site, 'render', 'index.src.html')).read()
src = src.replace('{{SIGN_INTRO}}', sign.replace('SID', 'si'))
src = src.replace('{{SIGN_NAV}}', sign.replace('SID', 'sn'))
src = src.replace('{{SIGN_FOOT}}', sign.replace('SID', 'sf'))
src = src.replace('{{SCRIPT}}', scr)
# favicon: the oval plate with a B
fav = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#27242b"/>'
       f'<ellipse cx="32" cy="32" rx="27" ry="19" fill="none" stroke="#f4f1eb" stroke-opacity=".35" stroke-width="1.5"/>'
       f'<g transform="translate(32 32) scale(.42) translate({-(bb[0]+ (bb[2]-bb[0])/6/2*0)} 0)"></g></svg>')
b_d = biondo[0][1]
fav = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#27242b"/>'
       f'<ellipse cx="32" cy="32" rx="27" ry="19" fill="none" stroke="#f4f1eb" stroke-opacity=".4" stroke-width="1.6"/>'
       f'<g transform="translate(19.5 13) scale(.5) translate({-bb[0]:.1f} {-(bb[1]):.1f})"><path fill="#f4f1eb" d="{b_d}"/></g></svg>')
open(os.path.join(site, 'favicon.svg'), 'w').write(fav)
og = open(os.path.join(site, 'render', 'og.src.html')).read().replace('{{SIGN_OG}}', sign.replace('SID', 'so'))
open(os.path.join(site, 'render', 'og.html'), 'w').write(og)
open(os.path.join(site, 'index.html'), 'w').write(src)
print('built', len(src), 'bytes; biondo bbox', [round(v) for v in bb], 'salon bbox', [round(v) for v in sb], 'script vb', vb)
