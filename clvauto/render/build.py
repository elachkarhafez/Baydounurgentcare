"""Builds ../index.html from tpl.html + parts.json (the traced logo) + car.svg, plus ../favicon.svg,
../media/icon.png's source (icon.svg) and logo-lit.svg (the badge on its own, for the link preview card).
Run: /usr/bin/python3 -I build.py

Every traced part is defined once in a hidden <defs> sprite and reused with <use>:
  r0..r6  the red pieces of the car swoosh      s0  its silver roof line
  C L V   the chrome letters                     a0..a10  AUTO STYLING
The live badge: a blurred glow copy of the swoosh, the swoosh fills, streak outlines (real <path>s with
pathLength=1 so the opening can draw them as light), chrome letters (an unlit copy under each face),
the white AUTO STYLING, the red underline light, and a shine clipped to the letters."""
import os, json, re

D = os.path.dirname(os.path.abspath(__file__)) + '/'
P = json.load(open(D + 'parts.json'))
parts = P['parts']
RED = sorted([k for k in parts if k[0] == 'r'], key=lambda k: parts[k]['box'][0])
SIL = [k for k in parts if k[0] == 's']
CLV = ['C', 'L', 'V']
AS = sorted([k for k in parts if k[0] == 'a'], key=lambda k: int(k[1:]))
LETTERS = CLV + AS
VB = '20 8 616 352'


def rnd(d):
    return re.sub(r'-?\d+\.\d+', lambda m: ('%.1f' % float(m.group())).rstrip('0').rstrip('.'), d)


GRADS = (
    '<linearGradient id="g-chrome" x1="0" y1="0" x2="0" y2="1">'
    '<stop offset="0" stop-color="#FFFFFF"/><stop offset=".3" stop-color="#E0DFDF"/><stop offset=".47" stop-color="#828181"/>'
    '<stop offset=".53" stop-color="#575656"/><stop offset=".62" stop-color="#BABABA"/><stop offset=".86" stop-color="#FFFFFF"/>'
    '<stop offset="1" stop-color="#E0DFDF"/></linearGradient>'
    '<linearGradient id="g-white" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#F1F1F1"/>'
    '<stop offset="1" stop-color="#BABABA"/></linearGradient>'
    '<linearGradient id="g-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FB5B61"/><stop offset=".35" stop-color="#F30001"/>'
    '<stop offset="1" stop-color="#B30002"/></linearGradient>'
    '<linearGradient id="g-silver" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#575656"/><stop offset=".6" stop-color="#BABABA"/>'
    '<stop offset="1" stop-color="#E0DFDF"/></linearGradient>'
    '<linearGradient id="g-ul" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F30001" stop-opacity="0"/>'
    '<stop offset=".5" stop-color="#F30001"/><stop offset="1" stop-color="#F30001" stop-opacity="0"/></linearGradient>'
    '<linearGradient id="g-ulhot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/>'
    '<stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
    '<linearGradient id="g-shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/>'
    '<stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
    '<filter id="f-glow" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>'
    '<filter id="f-soft" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="4"/></filter>'
)

sprite = ['<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>']
for k in parts:
    sprite.append('<path id="p-%s" d="%s"/>' % (k, rnd(parts[k]['d'])))
sprite.append(GRADS)
sprite.append('<clipPath id="c-lets">' + ''.join('<use href="#p-%s"/>' % k for k in LETTERS) + '</clipPath>')
# the flat lockup, for the nav, footer, closer and favicon
mark = ['<g id="p-mark">']
mark += ['<use href="#p-%s" fill="url(#g-red)"/>' % k for k in RED]
mark += ['<use href="#p-%s" fill="url(#g-silver)"/>' % k for k in SIL]
mark += ['<use href="#p-%s" fill="url(#g-chrome)"/>' % k for k in CLV]
mark += ['<use href="#p-%s" fill="url(#g-white)"/>' % k for k in AS]
mark.append('<rect x="92" y="336" width="470" height="3" rx="1.5" fill="url(#g-ul)"/>')
mark.append('</g>')
sprite += mark
sprite.append('</defs></svg>')


def badge():
    s = ['<svg class="badge-svg" viewBox="%s" role="img" aria-label="CLV Auto Styling">' % VB]
    s.append('<g class="ul"><ellipse cx="326" cy="339" rx="250" ry="7" fill="url(#g-ul)" filter="url(#f-soft)"/>'
             '<rect x="92" y="337" width="470" height="3.4" rx="1.7" fill="url(#g-ul)"/>'
             '<rect x="226" y="337.6" width="200" height="2.2" rx="1.1" fill="url(#g-ulhot)"/></g>')
    s.append('<g class="sw-glow" filter="url(#f-glow)">' + ''.join('<use href="#p-%s" fill="#ff1010"/>' % k for k in RED) + '</g>')
    s.append('<g class="sw">' + ''.join('<use class="swp" href="#p-%s" fill="url(#g-red)"/>' % k for k in RED)
             + ''.join('<use class="swp sil" href="#p-%s" fill="url(#g-silver)"/>' % k for k in SIL) + '</g>')
    s.append('<g class="streak" fill="none" stroke-linecap="round" stroke-linejoin="round">'
             + ''.join('<path class="stk" pathLength="1" stroke="%s" stroke-width="2.6" d="%s"/>' % ('#ff6a6a' if k[0] == 'r' else '#ffffff', rnd(parts[k]['d'])) for k in RED + SIL)
             + '</g>')
    s.append('<g class="clv">' + ''.join('<g class="L L-%s"><use class="off" href="#p-%s" fill="#232427"/><use class="face" href="#p-%s" fill="url(#g-chrome)"/>'
                                         '<use class="edge" href="#p-%s" fill="none" stroke="#fff" stroke-width="1.2"/></g>' % (k, k, k, k) for k in CLV) + '</g>')
    s.append('<g class="as">' + ''.join('<use class="A" href="#p-%s" fill="url(#g-white)"/>' % k for k in AS) + '</g>')
    s.append('<g class="shine" clip-path="url(#c-lets)"><polygon class="sh" points="-60,0 40,0 -60,400 -160,400" fill="url(#g-shine)"/></g>')
    s.append('</svg>')
    return ''.join(s)


# standalone lit badge for the og card
lit = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s"><defs>' % VB]
lit += [x for x in sprite[1:-1]]
lit.append('</defs>')
lit.append('<ellipse cx="326" cy="339" rx="250" ry="7" fill="url(#g-ul)" filter="url(#f-soft)"/><rect x="92" y="337" width="470" height="3.4" rx="1.7" fill="url(#g-ul)"/>'
           '<rect x="226" y="337.6" width="200" height="2.2" rx="1.1" fill="url(#g-ulhot)"/>')
lit.append('<g filter="url(#f-glow)" opacity=".55">' + ''.join('<use href="#p-%s" fill="#ff1010"/>' % k for k in RED) + '</g>')
lit.append('<use href="#p-mark"/></svg>')
open(D + 'logo-lit.svg', 'w').write(''.join(lit))

# favicon + icon: their profile picture, the lockup on a black disc
fav = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360"><defs>'] + [x for x in sprite[1:-1]] + ['</defs>',
       '<circle cx="180" cy="180" r="180" fill="#000"/>',
       '<g transform="translate(180 184) scale(.5) translate(-326 -184)"><use href="#p-mark"/></g></svg>']
open(D + '../favicon.svg', 'w').write(''.join(fav))
open(D + 'icon.svg', 'w').write(''.join(fav).replace('<circle cx="180" cy="180" r="180" fill="#000"/>', '<rect width="360" height="360" fill="#000"/>'))

mk = lambda cls, label='': '<svg class="%s" viewBox="%s" %s><use href="#p-mark"/></svg>' % (cls, VB, ('role="img" aria-label="%s"' % label) if label else 'aria-hidden="true"')
car = open(D + 'car.svg').read().replace(' xmlns="http://www.w3.org/2000/svg"', '')
tpl = open(D + 'tpl.html').read()
html = (tpl.replace('<!--SPRITE-->', ''.join(sprite))
        .replace('<!--BADGE-->', badge())
        .replace('<!--MARK-->', mk('mark', 'CLV Auto Styling'))
        .replace('<!--MARKSM-->', mk('mark mark-sm'))
        .replace('<!--CAR-->', car))
open(D + '../index.html', 'w').write(html)
print('index.html', len(html), 'bytes')
