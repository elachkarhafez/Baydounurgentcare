"""Builds ../index.html from tpl.html + parts.json (the traced wordmark), plus ../favicon.svg and logo-lit.svg
(the sign on its own, for the link preview card and icon).
Run: /usr/bin/python3 -I build.py

Every traced part is defined once in a hidden <defs> sprite and reused with <use>:
  dot0 dot1 dot2   the three diamond dots over the T
  T u1 u2 m        the letters (uum is cut at its hairline joins in trace.py)
The live sign is their lit box: an orange rounded box (unlit + lit layers), each letter as a white face over a
cool return (the ice-blue sides of the real channel letters), a blurred glow copy, a shine clipped to the
letters, steam over the dots and embers along the bottom edge."""
import os, json, re

D = os.path.dirname(os.path.abspath(__file__)) + '/'
P = json.load(open(D + 'parts.json'))
parts = P['parts']
LET = ['T', 'u1', 'u2', 'm']
DOTS = ['dot0', 'dot1', 'dot2']
ALL = LET + DOTS


def rnd(d):
    return re.sub(r'-?\d+\.\d+', lambda m: ('%.1f' % float(m.group())).rstrip('0').rstrip('.'), d)


# box of the real sign: the letters sit inside it with the T bar and the dots standing up over the top edge
BX, BY, BW, BH, BR = 108, 452, 870, 250, 62
VB = '70 250 950 500'

sprite = ['<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>']
for k in ALL:
    sprite.append('<path id="p-%s" d="%s"/>' % (k, rnd(parts[k]['d'])))
sprite.append('<g id="p-word">' + ''.join('<use href="#p-%s"/>' % k for k in ALL) + '</g>')
sprite.append('<linearGradient id="g-box" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB13D"/>'
              '<stop offset=".45" stop-color="#F19B20"/><stop offset="1" stop-color="#DB8510"/></linearGradient>')
sprite.append('<radialGradient id="g-hot" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#FFE3A6" stop-opacity=".55"/>'
              '<stop offset="1" stop-color="#FFE3A6" stop-opacity="0"/></radialGradient>')
sprite.append('<linearGradient id="g-shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/>'
              '<stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>')
sprite.append('<filter id="f-glow" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>')
sprite.append('<filter id="f-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>')
sprite.append('<clipPath id="c-lets">' + ''.join('<use href="#p-%s"/>' % k for k in ALL) + '</clipPath>')
sprite.append('</defs></svg>')

s = ['<svg class="sign-svg" viewBox="%s" role="img" aria-label="Tuum sign">' % VB]
s.append('<rect class="box-shadow" x="%d" y="%d" width="%d" height="%d" rx="%d" fill="#000" opacity=".35" filter="url(#f-soft)"/>' % (BX + 6, BY + 16, BW, BH, BR))
s.append('<rect class="box-side" x="%d" y="%d" width="%d" height="%d" rx="%d" fill="#9a5c0c"/>' % (BX, BY + 9, BW, BH, BR))
s.append('<rect class="box-off" x="%d" y="%d" width="%d" height="%d" rx="%d" fill="#6f4a19"/>' % (BX, BY, BW, BH, BR))
s.append('<g class="box-on"><rect x="%d" y="%d" width="%d" height="%d" rx="%d" fill="url(#g-box)"/>'
         '<rect x="%d" y="%d" width="%d" height="%d" rx="%d" fill="url(#g-hot)"/></g>' % (BX, BY, BW, BH, BR, BX, BY, BW, BH, BR))
s.append('<g class="lglow" filter="url(#f-glow)">' + ''.join('<use class="gl gl-%s" href="#p-%s" fill="#fff"/>' % (k, k) for k in ALL) + '</g>')
for k in ALL:
    s.append('<g class="L L-%s" data-k="%s"><use class="ret" href="#p-%s" transform="translate(3 8)" fill="#B9CCE8"/>'
             '<use class="off" href="#p-%s" fill="#8f8a84"/><use class="face" href="#p-%s" fill="#fff"/></g>' % (k, k, k, k, k))
s.append('<g class="shine" clip-path="url(#c-lets)"><rect class="sh" x="-260" y="250" width="170" height="500" fill="url(#g-shine)" transform="skewX(-18)"/></g>')
# steam over the dots, embers along the box's bottom edge (positions set in the page script)
s.append('<g class="steam" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="7" filter="url(#f-soft)">'
         '<path d="M236 342c-10-14 10-24 0-40s8-24 2-36"/><path d="M262 336c9-13-8-22 2-38s-6-22 3-34"/><path d="M290 344c-8-12 11-20 2-34"/></g>')
s.append('<g class="embers"></g>')
s.append('</svg>')

lit =['<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s"><defs>' % VB]
lit += [x for x in sprite[1:-1]]
lit.append('</defs>')
lit.append('<rect x="%d" y="%d" width="%d" height="%d" rx="%d" fill="#000" opacity=".35" filter="url(#f-soft)"/>' % (BX + 6, BY + 16, BW, BH, BR))
lit.append('<rect x="%d" y="%d" width="%d" height="%d" rx="%d" fill="#9a5c0c"/>' % (BX, BY + 9, BW, BH, BR))
lit.append('<rect x="%d" y="%d" width="%d" height="%d" rx="%d" fill="url(#g-box)"/>' % (BX, BY, BW, BH, BR))
lit.append('<rect x="%d" y="%d" width="%d" height="%d" rx="%d" fill="url(#g-hot)"/>' % (BX, BY, BW, BH, BR))
lit.append('<g filter="url(#f-glow)" opacity=".8">' + ''.join('<use href="#p-%s" fill="#fff"/>' % k for k in ALL) + '</g>')
lit.append(''.join('<use href="#p-%s" transform="translate(3 8)" fill="#B9CCE8"/><use href="#p-%s" fill="#fff"/>' % (k, k) for k in ALL))
lit.append('</svg>')
open(D + 'logo-lit.svg', 'w').write(''.join(lit))

# favicon: their profile picture, an orange disc with a white ring and the white wordmark
x0, y0, x1, y1 = P['vb']
cx, cy, w = (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0
R = w * .62
fav = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="%g %g %g %g">' % (cx - R, cy - R, 2 * R, 2 * R),
       '<circle cx="%g" cy="%g" r="%g" fill="#F19B20"/>' % (cx, cy, R),
       '<circle cx="%g" cy="%g" r="%g" fill="none" stroke="#fff" stroke-width="%g"/>' % (cx, cy, R * .9, R * .035),
       '<g transform="translate(%g %g) scale(.82) translate(%g %g)" fill="#fff">' % (cx, cy + 6, -cx, -cy)]
fav += ['<path d="%s"/>' % rnd(parts[k]['d']) for k in ALL]
fav.append('</g></svg>')
open(D + '../favicon.svg', 'w').write(''.join(fav))

word = lambda cls: '<svg class="%s" viewBox="%g %g %g %g" aria-hidden="true"><use href="#p-word"/></svg>' % (cls, x0 - 2, y0 - 2, w + 4, y1 - y0 + 4)

tpl = open(D + 'tpl.html').read()
html = (tpl.replace('<!--SPRITE-->', ''.join(sprite))
        .replace('<!--SIGN-->', ''.join(s))
        .replace('<!--WORD-->', word('word'))
        .replace('<!--WORDBIG-->', word('word word-big')))
open(D + '../index.html', 'w').write(html)
print('index.html', len(html), 'bytes')
