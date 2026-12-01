"""Builds ../index.html from page.html by inlining the sign lockup SVG (from parts.json),
and writes ../favicon.svg and icon.html (for media/icon.png). Re-run card.mjs after this."""
import os, json, re
here = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(here, 'parts.json')))
capH, W = P['capH'], P['W']
gap = capH * 0.64
b1, b2 = capH, capH * 2 + gap
k = W / 1040.0
def first(d):  # outer contour only for the drawing stroke
    m = re.match(r'(M[^M]*)', d); return m.group(1) if m else d
def letters(arr, base, row):
    out = []
    for i, l in enumerate(arr):
        tr = f'translate({l["x"]:.0f} {base:.0f}) scale(1 -1)'
        cx = l['x'] + l['bx'] + l['bw'] / 2
        out.append(
            f'<g class="pk-l pk-{row}" style="--i:{i};transform-origin:{cx:.0f}px {base - capH/2:.0f}px">'
            f'<path class="pk-ret" transform="translate({l["x"] + 34:.0f} {base + 46:.0f}) scale(1 -1)" d="{l["d"]}"/>'
            f'<path class="pk-face" transform="{tr}" d="{l["d"]}"/>'
            f'<path class="pk-draw" transform="{tr}" d="{first(l["d"])}" pathLength="1" vector-effect="non-scaling-stroke"/>'
            f'</g>')
    return ''.join(out)
def shoe(s, cls, py_base):
    tr = f'translate({-50 * k:.1f} {b2 - py_base * k:.1f}) scale({k:.3f})'
    return f'<g class="pk-shoe {cls}"><g transform="{tr}"><g transform="{s["transform"]}"><path d="{s["d"]}"/></g></g></g>'
x0, x1 = -140, W + 290
y0, y1 = -60, b2 + 120
vb = f'{x0} {y0} {x1 - x0} {y1 - y0}'
svg = (f'<svg class="pk-sign" viewBox="{vb}" role="img" aria-label="Privileged Kicks" xmlns="http://www.w3.org/2000/svg">'
       f'<defs><linearGradient id="pkShine" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/>'
       f'<stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
       f'<clipPath id="pkClip">' + ''.join(f'<path transform="translate({l["x"]:.0f} {b:.0f}) scale(1 -1)" d="{l["d"]}"/>' for arr, b in ((P['top'], b1), (P['bot'], b2)) for l in arr) + '</clipPath></defs>'
       + letters(P['top'], b1, 'a') + letters(P['bot'], b2, 'b')
       + shoe(P["shoeL"], "pk-shoeL", 285) + shoe(P["shoeR"], "pk-shoeR", 285)
       + f'<g clip-path="url(#pkClip)"><rect class="pk-shine" x="-1800" y="{y0}" width="1400" height="{y1 - y0}" fill="url(#pkShine)"/></g>'
       '</svg>')
page = open(os.path.join(here, 'page.html')).read()
stat = lambda n: svg.replace('pkShine', 'pkShine' + n).replace('pkClip', 'pkClip' + n).replace('class="pk-sign"', 'class="pk-sign pk-static"').replace('role="img"', 'role="img" focusable="false"')
open(os.path.join(here, '..', 'index.html'), 'w').write(page.replace('<!--SIGN-->', svg).replace('<!--SIGN2-->', stat('2')).replace('<!--SIGN3-->', stat('3')))
# favicon: PK from the same glyphs
def g(ch):
    for l in P['top'] + P['bot']:
        if l['ch'] == ch: return l
pP, kK = g('P'), g('K')
tot = pP['bw'] + 140 + kK['bw']; sc = 48 / tot
fx = 32 - tot * sc / 2 - pP['bx'] * sc; fy = 32 + capH * sc / 2
fav = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#1a1b18"/>'
       f'<g fill="#e0544f" transform="translate({fx:.2f} {fy:.2f}) scale({sc:.5f} {-sc:.5f})"><path d="{pP["d"]}"/><path transform="translate({pP["bx"] + pP["bw"] + 140 - kK["bx"]:.0f} 0)" d="{kK["d"]}"/></g></svg>')
open(os.path.join(here, '..', 'favicon.svg'), 'w').write(fav)
open(os.path.join(here, 'icon.html'), 'w').write('<!doctype html><html><body style="margin:0;background:#1a1b18">' + fav.replace('<svg ', '<svg width="512" height="512" ') + '</body></html>')
print('ok', len(svg))
# link-preview card (render/og.html) using the same lockup
og = f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:"Archivo";src:url(../fonts/archivo.woff2) format("woff2");font-weight:100 900;font-stretch:62% 125%}}
body{{margin:0;width:1200px;height:630px;overflow:hidden;background:#151613;font-family:"Archivo";color:#ecebe7;position:relative}}
.bg{{position:absolute;inset:0;background:linear-gradient(90deg,rgba(15,16,14,.92) 30%,rgba(15,16,14,.55)),url(../media/pour-floor.webp) center/cover}}
.left{{position:absolute;left:56px;top:56px;width:560px;bottom:56px;display:flex;flex-direction:column;justify-content:space-between}}
.left .pk-sign{{width:520px;height:auto}}
h1{{font-size:50px;line-height:1.06;margin:0;font-stretch:125%;font-weight:700;text-transform:uppercase}}
h1 em{{font-style:normal;color:#e0544f}}
.fact{{font-size:26px;color:#d0d1cd}}
.frame{{position:absolute;padding:9px;border-radius:6px;background:linear-gradient(135deg,#d7d8da,#8d8e92 40%,#c4c5c8 60%,#7e7f84);box-shadow:0 18px 40px rgba(0,0,0,.5)}}
.frame img{{display:block;width:100%;height:100%;object-fit:cover}}
.a{{right:236px;top:48px;width:330px;height:330px}} .b{{right:44px;top:250px;width:290px;height:330px}}
.pk-face{{fill:#e0544f}}.pk-ret{{fill:#5c5d63}}.pk-draw{{display:none}}.pk-shoeL path{{fill:#8f8f96}}.pk-shoeR path{{fill:#eeeeef}}.pk-shine{{opacity:0}}
</style></head><body><div class="bg"></div>
<div class="frame a"><img src="../media/wall-red.webp"></div><div class="frame b"><img src="../media/wall-black.webp"></div>
<div class="left">{stat('og')}<div><h1>Rare pairs and <em>hard-to-find</em> sizes</h1><p class="fact">6623 N Wayne Rd · Westland Plaza, Westland MI</p></div></div>
</body></html>'''
open(os.path.join(here, 'og.html'), 'w').write(og)
