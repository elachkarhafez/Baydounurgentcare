"""Builds ../index.html from tpl.html + parts.json (the traced logo) + menu.json, plus ../favicon.svg,
../media/icon.png and logo-lit.svg / logo-white.svg (for the link preview card).
Run: /usr/bin/python3 -I build.py   (after trace.py and prep.py)

The logo is one inline SVG. Every traced letter is defined once in a hidden <defs> sprite and reused with <use>:
  ring   fitted circle, drawn with stroke-dashoffset (pathLength 1); a blurred copy is the glow
  dot    the green centre, with a radial glow
  S0..Y7 the SUSHI ZEY letters: a dim 'off' tube under a lit white face with a warm blurred edge
  chop   two chopsticks (their Virtual Menu highlight icon has red chopsticks), slice = the knife light,
  shine  a light bar clipped to the logo, seeds = sesame flicked off the cut."""
import os, json, re
from PIL import Image, ImageDraw

D = os.path.dirname(os.path.abspath(__file__)) + '/'
P = json.load(open(D + 'parts.json'))
M = json.load(open(D + 'menu.json'))
ring, dot, letters = P['ring'], P['dot'], P['letters']
x0, y0, x1, y1 = P['vb']
VB = '%g %g %g %g' % (x0, y0, x1 - x0, y1 - y0)
CX, CY, RR, RW = ring['cx'], ring['cy'], ring['r'], ring['w']
DX, DY, DR = dot['cx'], dot['cy'], dot['r']
RED, GREEN, CORAL = '#DE3915', '#198F25', '#F24B41'


def rnd(d):
    return re.sub(r'-?\d+\.\d+', lambda m: ('%.1f' % float(m.group())).rstrip('0').rstrip('.'), d)


sprite = ['<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>']
for l in letters:
    sprite.append('<path id="p-%s" d="%s"/>' % (l['k'], rnd(l['d'])))
sprite.append('<filter id="f-glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.6"/></filter>')
sprite.append('<filter id="f-glow-s" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.3"/></filter>')
sprite.append('<radialGradient id="g-dotglow"><stop offset="0" stop-color="#3fd35a" stop-opacity=".85"/><stop offset=".55" stop-color="%s" stop-opacity=".35"/><stop offset="1" stop-color="%s" stop-opacity="0"/></radialGradient>' % (GREEN, GREEN))
sprite.append('<linearGradient id="g-shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>')
sprite.append('<clipPath id="c-shine">' + ''.join('<use href="#p-%s"/>' % l['k'] for l in letters) +
              '<circle cx="%g" cy="%g" r="%g"/></clipPath>' % (DX, DY, DR))
sprite.append('</defs></svg>')
sprite.append('<script>window.__LOGO=%s;</script>' % json.dumps({'cx': CX, 'cy': CY, 'r': RR, 'dx': DX, 'dy': DY, 'vb': [x0, y0, x1, y1]}))

ringc = 'cx="%g" cy="%g" r="%g" fill="none" pathLength="1" transform="rotate(-90 %g %g)"' % (CX, CY, RR, CX, CY)
h = ['<svg class="logo" viewBox="%s" role="img" aria-label="Sushi ZeY">' % VB]
h.append('<circle class="ring-off" cx="%g" cy="%g" r="%g" fill="none" stroke="#3a1a12" stroke-width="%g"/>' % (CX, CY, RR, RW))
h.append('<g class="lg-ring"><circle class="ring-glow" %s stroke="%s" stroke-width="%g" filter="url(#f-glow)" stroke-dasharray="1 1"/>'
         '<circle class="ring" %s stroke="%s" stroke-width="%g" stroke-dasharray="1 1"/></g>' % (ringc, CORAL, RW + 2, ringc, RED, RW))
h.append('<circle cx="%g" cy="%g" r="%g" fill="#10260f"/>' % (DX, DY, DR))
h.append('<g class="lg-dot"><circle class="dot-glow" cx="%g" cy="%g" r="%g" fill="url(#g-dotglow)"/><circle class="dot" cx="%g" cy="%g" r="%g" fill="%s"/>'
         '<circle class="dot" cx="%g" cy="%g" r="%g" fill="#fff" opacity=".22"/></g>' % (DX, DY, DR * 1.9, DX, DY, DR, GREEN, DX - DR * .35, DY - DR * .38, DR * .22))
for l in letters:
    h.append('<g class="L" data-k="%s"><use class="off" href="#p-%s" fill="#2c2c2c"/><g class="on"><use class="glow" href="#p-%s" fill="none" stroke="#ffd9c2" stroke-width="2.2" filter="url(#f-glow-s)"/>'
             '<use href="#p-%s" fill="#fff"/></g></g>' % (l['k'], l['k'], l['k'], l['k']))
h.append('<g class="seeds"></g>')
# chopsticks: tips meet just off the ring's top right, they pivot on the tips
tx, ty = CX + RR * .62, CY - RR * .98
h.append('<g class="chop"><rect x="%g" y="%g" width="74" height="3.2" rx="1.6" fill="%s" opacity="0"/><rect x="%g" y="%g" width="74" height="3.2" rx="1.6" fill="%s" opacity="0"/></g>'
         % (tx, ty - 3.4, CORAL, tx, ty + .4, RED))
h.append('<g transform="rotate(-28 %g %g)"><rect class="slice" x="%g" y="%g" width="%g" height="1.8" rx=".9" fill="#fff" opacity="0" filter="url(#f-glow-s)"/></g>'
         % (CX, CY, CX - RR - 14, CY - .9, 2 * RR + 28))
h.append('<g clip-path="url(#c-shine)"><rect class="shine" x="%g" y="%g" width="46" height="%g" fill="url(#g-shine)" opacity="0"/></g>' % (x0 - 60, y0, y1 - y0))
h.append('</svg>')
hero = ''.join(h)


def small(cls, letter_fill='#fff'):
    s = ['<svg class="%s" viewBox="%s" role="img" aria-label="Sushi ZeY">' % (cls, VB)]
    s.append('<circle cx="%g" cy="%g" r="%g" fill="none" stroke="%s" stroke-width="%g"/>' % (CX, CY, RR, RED, RW))
    s.append('<circle cx="%g" cy="%g" r="%g" fill="%s"/>' % (DX, DY, DR, GREEN))
    s += ['<use href="#p-%s" fill="%s"/>' % (l['k'], letter_fill) for l in letters]
    s.append('</svg>')
    return ''.join(s)


# ---- the tube (viewBox 0 -70 200 620): back wall, plunger, column (filled by JS), glass, label, rim
lx0 = min(l['box'][0] for l in letters); lx1 = max(l['box'][2] for l in letters)
ly0 = min(l['box'][1] for l in letters)
sc = .5
ltx, lty = 100 - (lx0 + lx1) / 2 * sc, 350 - ly0 * sc
tube = '''<svg viewBox="0 -70 200 620">
<defs>
<pattern id="pt-rice" width="9" height="7" patternUnits="userSpaceOnUse"><rect width="9" height="7" fill="#f6f3ea"/><ellipse cx="2.5" cy="2" rx="2" ry="1" fill="#fffdf8"/><ellipse cx="7" cy="5" rx="2" ry="1" fill="#fffdf8" transform="rotate(30 7 5)"/><ellipse cx="5" cy="4" rx="1.4" ry=".6" fill="#e6e0d1"/></pattern>
<pattern id="pt-salmon" width="12" height="10" patternUnits="userSpaceOnUse"><rect width="12" height="10" fill="#f47a4f"/><path d="M-2 8 L8 -2 M4 12 L14 2" stroke="#ffd2bd" stroke-width="1.3" opacity=".7"/></pattern>
<pattern id="pt-smoked" width="12" height="10" patternUnits="userSpaceOnUse"><rect width="12" height="10" fill="#e0683e"/><path d="M-2 8 L8 -2 M4 12 L14 2" stroke="#f7b08f" stroke-width="1.1" opacity=".6"/></pattern>
<pattern id="pt-tuna" width="12" height="10" patternUnits="userSpaceOnUse"><rect width="12" height="10" fill="#c4243a"/><path d="M-2 8 L8 -2 M4 12 L14 2" stroke="#e0566a" stroke-width="1" opacity=".55"/></pattern>
<linearGradient id="g-avo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7d468"/><stop offset="1" stop-color="#6f9a35"/></linearGradient>
<pattern id="pt-cuc" width="10" height="8" patternUnits="userSpaceOnUse"><rect width="10" height="8" fill="#7fbf5a"/><ellipse cx="3" cy="4" rx="1.4" ry=".8" fill="#e3f2cc"/><ellipse cx="8" cy="2" rx="1.2" ry=".7" fill="#e3f2cc"/></pattern>
<linearGradient id="pt-crab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4492f"/><stop offset=".3" stop-color="#e4492f"/><stop offset=".32" stop-color="#fff3ee"/><stop offset="1" stop-color="#fbe9e2"/></linearGradient>
<linearGradient id="g-eel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a5a2c"/><stop offset=".25" stop-color="#6b3a1f"/><stop offset="1" stop-color="#4b2611"/></linearGradient>
<pattern id="pt-shrimp" width="14" height="10" patternUnits="userSpaceOnUse"><rect width="14" height="10" fill="#f6a38a"/><path d="M0 7 Q7 1 14 7" fill="none" stroke="#fff1ea" stroke-width="1.4"/></pattern>
<pattern id="pt-panko" width="8" height="7" patternUnits="userSpaceOnUse"><rect width="8" height="7" fill="#d8a24f"/><circle cx="2" cy="2" r="1.1" fill="#f0c77c"/><circle cx="6" cy="5" r="1" fill="#a86f2a"/></pattern>
<pattern id="pt-tobiko" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#e94e14"/><circle cx="1.4" cy="1.4" r="1.15" fill="#ff8a4d"/><circle cx="3.8" cy="3.6" r="1.15" fill="#ff7535"/></pattern>
<pattern id="pt-chuka" width="10" height="6" patternUnits="userSpaceOnUse"><rect width="10" height="6" fill="#4c8f2c"/><path d="M0 3 Q2.5 0 5 3 T10 3" fill="none" stroke="#86c94f" stroke-width="1"/></pattern>
<pattern id="pt-flakes" width="9" height="6" patternUnits="userSpaceOnUse"><rect width="9" height="6" fill="#e7d5b4"/><path d="M1 2 l3 1 M5 4 l3 -1" stroke="#b58d5c" stroke-width="1"/></pattern>
<pattern id="pt-baked" width="10" height="8" patternUnits="userSpaceOnUse"><rect width="10" height="8" fill="#f1b36a"/><circle cx="3" cy="3" r="1.5" fill="#c06a2c"/><circle cx="8" cy="6" r="1" fill="#fff1d6"/></pattern>
<linearGradient id="g-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".12" stop-color="#fff" stop-opacity=".08"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient>
<linearGradient id="g-lab" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9e9e9"/><stop offset=".18" stop-color="#fff"/><stop offset=".75" stop-color="#fff"/><stop offset="1" stop-color="#dedede"/></linearGradient>
<linearGradient id="g-cyl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".18" stop-color="#fff" stop-opacity=".18"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".26"/></linearGradient>
<clipPath id="c-lab"><path d="M48 300 H152 V502 Q152 512 142 512 H58 Q48 512 48 502 Z"/></clipPath>
</defs>
<ellipse cx="100" cy="548" rx="52" ry="6" fill="#000" opacity=".08"/>
<g id="tback"><rect x="48" y="108" width="104" height="404" rx="10" fill="#efefef"/></g>
<g id="plunger"><rect x="52" y="498" width="96" height="10" rx="3" fill="#ececec" stroke="#cdcdcd"/><rect x="87" y="508" width="26" height="36" rx="6" fill="#fff" stroke="#cdcdcd"/></g>
<g id="col"></g>
<g id="tbody">
<rect x="48" y="108" width="104" height="404" rx="10" fill="url(#g-glass)" stroke="#d2d2d2" stroke-width="1.5"/>
<rect x="56" y="118" width="6" height="170" rx="3" fill="#fff" opacity=".6"/>
<g clip-path="url(#c-lab)"><rect x="48" y="300" width="104" height="212" fill="url(#g-lab)"/>
<image href="media/sketch.png" x="44" y="414" width="112" height="98" preserveAspectRatio="xMidYMid slice" opacity=".9"/></g>
<path d="M48 300 H152" stroke="#d6d6d6"/>
<circle cx="100" cy="326" r="13" fill="none" stroke="%s" stroke-width="3.4"/><circle cx="100" cy="326" r="5" fill="%s"/>
<g transform="translate(%.2f %.2f) scale(%g)" fill="#050505">%s</g>
<text x="100" y="392" text-anchor="middle" font-family="Lora,serif" font-style="italic" font-size="9" fill="#333">Your happy day</text>
<text x="100" y="404" text-anchor="middle" font-family="Figtree,sans-serif" font-size="5.6" font-weight="700" letter-spacing=".8" fill="#777">TASTE · SHARE · ENJOY</text>
<rect x="44" y="102" width="112" height="10" rx="5" fill="#fafafa" stroke="#cfcfcf"/>
</g>
<circle id="pop" cx="100" cy="106" r="30" fill="none" stroke="%s" stroke-width="3" opacity="0"/>
<g id="burst"></g>
</svg>''' % (RED, GREEN, ltx, lty, sc, ''.join('<use href="#p-%s"/>' % l['k'] for l in letters), RED)
tube = re.sub(r'\n', '', tube)

menu = json.dumps([{k: m[k] for k in ('id', 'n', 'p', 'c', 'pcs', 'ing', 'alg', 'note')} for m in M], ensure_ascii=False, separators=(',', ':'))
t = open(D + 'tpl.html').read()
t = t.replace('/*LOGO_DEFS*/', ''.join(sprite)).replace('<!--LOGO_HERO-->', hero).replace('<!--LOGO_NAV-->', small('navlogo'))
t = t.replace('<!--LOGO_FOOT-->', small('footlogo')).replace('<!--TUBE-->', tube).replace('/*MENU*/', menu)
open(D + '../index.html', 'w').write(t)

# favicon: the ring and the green centre on white
fav = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="31" fill="#fff"/>'
       '<circle cx="32" cy="32" r="21" fill="none" stroke="%s" stroke-width="7"/><circle cx="32" cy="32" r="8" fill="%s"/></svg>' % (RED, GREEN))
open(D + '../favicon.svg', 'w').write(fav)
im = Image.new('RGB', (512, 512), 'white'); dr = ImageDraw.Draw(im)
dr.ellipse((256 - 190, 256 - 190, 256 + 190, 256 + 190), outline=RED, width=56)
dr.ellipse((256 - 70, 256 - 70, 256 + 70, 256 + 70), fill=GREEN)
im.save(D + '../media/icon.png')
# logo files for the link preview card
full = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">' % VB,
        '<circle cx="%g" cy="%g" r="%g" fill="none" stroke="%s" stroke-width="%g"/>' % (CX, CY, RR, RED, RW),
        '<circle cx="%g" cy="%g" r="%g" fill="%s"/>' % (DX, DY, DR, GREEN)]
for fill, name in (('#050505', 'logo-black.svg'), ('#ffffff', 'logo-white.svg')):
    open(D + name, 'w').write(''.join(full + ['<path fill="%s" d="%s"/>' % (fill, rnd(l['d'])) for l in letters] + ['</svg>']))
print('index.html', os.path.getsize(D + '../index.html') // 1024, 'KB')
