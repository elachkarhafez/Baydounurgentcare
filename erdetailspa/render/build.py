"""Builds ../index.html from tpl.html + parts.json (the traced badge), plus ../favicon.svg, logo-lit.svg
(for the link preview card) and ../media/icon.png's source.
Run: /usr/bin/python3 -I build.py

The badge is one inline SVG. Every traced part is defined once in a hidden <defs> sprite and reused with <use>:
  ring      fitted circle, drawn with stroke-dashoffset (pathLength 1) plus a comet arc running ahead
  car       unlit tubes, the skeleton centrelines that draw as a light streak, then the lit chrome + blue fills
  spark     the four-point star
  E amp R   chrome gradient faces with a blue LED edge glow behind them
  D0-D8     DETAILSPA letters, rule0/rule1 the blue rules
  beads     water beads on the black field (clipped to the disc), the buffer-pad shine clipped to the lettering"""
import os, json, re
D = os.path.dirname(os.path.abspath(__file__)) + '/'
P = json.load(open(D + 'parts.json'))
parts, ring, streak = P['parts'], P['ring'], P['streak']
x0, y0, x1, y1 = P['vb']
VB = '%g %g %g %g' % (x0, y0, x1 - x0, y1 - y0)
CX, CY, RR, RW, RE = ring['cx'], ring['cy'], ring['r'], ring['w'], ring['edge']


def rnd(d):  # one decimal: well under a pixel at any size the badge is shown, a third of the bytes
    return re.sub(r'-?\d+\.\d+', lambda m: ('%.1f' % float(m.group())).rstrip('0').rstrip('.'), d)


LET = ['E', 'amp', 'R']
DS = ['D%d' % i for i in range(9)]
sprite = ['<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>']
for k, p in parts.items():
    sprite.append('<path id="p-%s" fill-rule="evenodd" d="%s"/>' % (k, rnd(p['d'])))
# chrome: the E stem sampled top to bottom (#d2d5d8 #c6c9cd #f6f5f8 #f0f0f2 #b5b9ba #7e8185 #747779 #a4a8aa #dadee6)
sprite.append('<linearGradient id="g-chrome" gradientUnits="userSpaceOnUse" x1="0" y1="136" x2="0" y2="197">'
              '<stop offset="0" stop-color="#e4e6e9"/><stop offset=".14" stop-color="#c6c9cd"/><stop offset=".3" stop-color="#f6f5f8"/>'
              '<stop offset=".44" stop-color="#eeeef1"/><stop offset=".55" stop-color="#b5b9ba"/><stop offset=".66" stop-color="#7e8185"/>'
              '<stop offset=".76" stop-color="#8b8f90"/><stop offset=".9" stop-color="#bec1c6"/><stop offset="1" stop-color="#dadee6"/></linearGradient>')
sprite.append('<linearGradient id="g-car" gradientUnits="userSpaceOnUse" x1="0" y1="79" x2="0" y2="132">'
              '<stop offset="0" stop-color="#f4f6f9"/><stop offset=".5" stop-color="#cfd3d8"/><stop offset="1" stop-color="#9da2a8"/></linearGradient>')
# ring: ice blue at the top, ring blue down the left, dark at the sides, chrome along the bottom (sampled every 15 deg)
sprite.append('<linearGradient id="g-ring" gradientUnits="userSpaceOnUse" x1="120" y1="%g" x2="200" y2="%g">'
              '<stop offset="0" stop-color="#cef9fa"/><stop offset=".12" stop-color="#9cd2f6"/><stop offset=".3" stop-color="#5894d2"/>'
              '<stop offset=".5" stop-color="#22324d"/><stop offset=".7" stop-color="#4675ac"/><stop offset=".86" stop-color="#c5dae6"/>'
              '<stop offset="1" stop-color="#dbdbdb"/></linearGradient>' % (CY - RR, CY + RR))
sprite.append('<radialGradient id="g-bead" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9cd2f6" stop-opacity=".05"/>'
              '<stop offset=".72" stop-color="#9cd2f6" stop-opacity=".16"/><stop offset=".92" stop-color="#e8f6ff" stop-opacity=".75"/>'
              '<stop offset="1" stop-color="#e8f6ff" stop-opacity="0"/></radialGradient>')
sprite.append('<radialGradient id="g-pad"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#e8f6ff" stop-opacity=".55"/>'
              '<stop offset="1" stop-color="#9cd2f6" stop-opacity="0"/></radialGradient>')
sprite.append('<radialGradient id="g-pad2"><stop offset="0" stop-color="#cfe9ff" stop-opacity=".28"/><stop offset=".55" stop-color="#5894d2" stop-opacity=".12"/><stop offset="1" stop-color="#5894d2" stop-opacity="0"/></radialGradient>')
sprite.append('<filter id="f-led" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.2"/></filter>')
sprite.append('<filter id="f-led-s" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.6"/></filter>')
sprite.append('<clipPath id="c-disc"><circle cx="%g" cy="%g" r="%g"/></clipPath>' % (CX, CY, RR - RW / 2 - .5))
sprite.append('<clipPath id="c-shine">' + ''.join('<use href="#p-%s"/>' % k for k in LET + DS + ['carC', 'carB', 'spark']) + '</clipPath>')
sprite.append('</defs></svg>')

b = ['<svg class="bsvg" viewBox="%s" role="img" aria-label="E&amp;R DetailSpa badge">' % VB]
b.append('<circle class="disc" cx="%g" cy="%g" r="%g" fill="#000"/>' % (CX, CY, RE))
b.append('<circle class="ring-off" cx="%g" cy="%g" r="%g" fill="none" stroke="#171c24" stroke-width="%g"/>' % (CX, CY, RR, RW))
ringc = 'cx="%g" cy="%g" r="%g" fill="none" pathLength="1" transform="rotate(-135 %g %g)"' % (CX, CY, RR, CX, CY)
b.append('<g class="ring-lit"><circle class="ring-glow" %s stroke="#5894d2" stroke-width="%g" filter="url(#f-led)" stroke-dasharray="1 1"/>'
         '<circle class="ring" %s stroke="url(#g-ring)" stroke-width="%g" stroke-dasharray="1 1"/></g>' % (ringc, RW + 3, ringc, RW))
b.append('<circle class="comet" %s stroke="#effbff" stroke-width="%g" stroke-linecap="round" stroke-dasharray=".05 .95" stroke-dashoffset=".05" opacity="0" filter="url(#f-led-s)"/>' % (ringc, RW + 1.5))
# car: unlit tubes, lit fills (with a blue glow), then the streak strokes on top
b.append('<g class="car-off"><use href="#p-carC" fill="#262b33"/><use href="#p-carB" fill="#18233a"/></g>')
b.append('<g class="car-lit"><use class="glow" href="#p-carB" fill="#5aa6ff" filter="url(#f-led-s)" opacity=".9"/>'
         '<use href="#p-carC" fill="url(#g-car)"/><use href="#p-carB" fill="#5b93d4"/></g>')
b.append('<g class="streak" fill="none" stroke-linecap="round" stroke-linejoin="round">')
for i, s in enumerate(streak):
    b.append('<g class="sk" data-x="%g"><path d="%s" stroke="#7fc4ff" stroke-width="3.2" filter="url(#f-led-s)" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>'
             '<path d="%s" stroke="#f4fbff" stroke-width="1.1" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/></g>' % (s['x0'], s['d'], s['d']))
b.append('</g>')
sx0, sy0, sx1, sy1 = parts['spark']['box']
scx, scy = (sx0 + sx1) / 2, (sy0 + sy1) / 2
b.append('<g class="spark" data-cx="%g" data-cy="%g"><use href="#p-spark" fill="#9cd2f6" filter="url(#f-led-s)"/><use href="#p-spark" fill="#c8e6fb"/>'
         '<circle cx="%g" cy="%g" r="1.2" fill="#fff"/></g>' % (scx, scy, scx, scy))
# E & R
for k in LET:
    b.append('<g class="L" data-k="%s"><use class="off" href="#p-%s" fill="#2a2e35"/><g class="on"><use class="glow" href="#p-%s" fill="none" stroke="#4aa0ff" stroke-width="3.4" filter="url(#f-led)"/>'
             '<use href="#p-%s" fill="url(#g-chrome)" stroke="#9cd2f6" stroke-width=".55" stroke-opacity=".7"/></g></g>' % (k, k, k, k))
for i in range(2):
    b.append('<g class="rule" data-i="%d"><use href="#p-rule%d" fill="#4c86c9"/></g>' % (i, i))
for k in DS:
    b.append('<g class="ds"><use href="#p-%s" fill="#dde0e4"/></g>' % k)
# beads (positions in badge units; JS adds and animates them)
b.append('<g class="beads" clip-path="url(#c-disc)"></g>')
b.append('<g class="sheen" clip-path="url(#c-disc)"><circle class="pad2" cx="%g" cy="160" r="64" fill="url(#g-pad2)" opacity="0" style="mix-blend-mode:screen"/></g>' % (x0 - 40))
b.append('<g class="shine" clip-path="url(#c-shine)"><circle class="pad" cx="%g" cy="160" r="46" fill="url(#g-pad)" opacity="0"/></g>' % (x0 - 40))
b.append('</svg>')
badge = ''.join(b)

# nav mark: E&R + DETAILSPA in flat chrome, no glow
mark = ('<svg class="mark" viewBox="%g %g %g %g" aria-hidden="true">%s%s</svg>' % (
    parts['E']['box'][0] - 2, parts['E']['box'][1] - 2, parts['R']['box'][2] - parts['E']['box'][0] + 4, parts['D0']['box'][3] - parts['E']['box'][1] + 4,
    ''.join('<use href="#p-%s" fill="url(#g-chrome)"/>' % k for k in LET), ''.join('<use href="#p-%s" fill="#cfd3d8"/>' % k for k in DS + ['rule0', 'rule1'])))
# small static badge (closer, footer): lit colours, no filters
mini = ['<svg class="mini" viewBox="%s" aria-hidden="true"><circle cx="%g" cy="%g" r="%g" fill="#000"/>' % (VB, CX, CY, RE),
        '<circle cx="%g" cy="%g" r="%g" fill="none" stroke="url(#g-ring)" stroke-width="%g"/>' % (CX, CY, RR, RW),
        '<use href="#p-carC" fill="url(#g-car)"/><use href="#p-carB" fill="#5b93d4"/><use href="#p-spark" fill="#c8e6fb"/>']
mini += ['<use href="#p-%s" fill="url(#g-chrome)"/>' % k for k in LET]
mini += ['<use href="#p-rule%d" fill="#4c86c9"/>' % i for i in range(2)] + ['<use href="#p-%s" fill="#dde0e4"/>' % k for k in DS]
mini.append('</svg>')
mini = ''.join(mini)

t = open(D + 'tpl.html').read()
t = t.replace('<!--SPRITE-->', ''.join(sprite)).replace('<!--BADGE-->', badge).replace('<!--MARK-->', mark).replace('<!--MINI-->', mini)
open(D + '../index.html', 'w').write(t)

# standalone lit badge (favicon, link preview card, home-screen icon), self-contained
defs = ''.join(sprite).replace('<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">', '').replace('</defs></svg>', '</defs>')
solo = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">%s%s</svg>' % (VB, defs, mini[mini.index('>') + 1:-6])
open(D + 'logo-lit.svg', 'w').write(solo)
open(D + '../favicon.svg', 'w').write(solo)
print('index.html', len(t), 'bytes; badge', len(badge), '; favicon', len(solo))
