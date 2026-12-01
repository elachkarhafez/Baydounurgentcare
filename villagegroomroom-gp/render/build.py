"""Inline the traced logo and cover art into ../index.html from index.src.html.
Usage: python3 -I build.py  (run trace.py first)."""
import os, json
HERE = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(HERE, 'parts.json')))
C = json.load(open(os.path.join(HERE, 'cover.json')))
CX, CY, R = P['disc']

def path(part, cls):
    return f'<path class="{cls}" pathLength="1" transform="{part["tf"]}" d="{part["d"]}"/>'

L = P['line']
toes = ''.join(path(L[i], 'ln') for i in (0, 1, 2, 3))
heart = path(L[6], 'ln')
comb = f'<path class="cb" transform="{P["comb"]["tf"]}" d="{P["comb"]["d"]}"/>' + ''.join(path(L[i], 'ln') for i in (4, 9))
scis = ''.join(path(L[i], 'ln') for i in (5, 7, 8))

def logo(idp, full=True):
    """The badge. full=True adds the shine rect used by the opening."""
    shine = (f'<g clip-path="url(#{idp}c)"><rect class="shine" x="-260" y="0" width="200" height="760" fill="url(#{idp}g)"/></g>' if full else '')
    defs = (f'<defs><clipPath id="{idp}c"><circle cx="{CX}" cy="{CY}" r="{R}"/></clipPath>'
            f'<linearGradient id="{idp}g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/>'
            f'<stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>')
    return (f'<svg viewBox="0 0 760 760" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">{defs}'
            f'<circle class="disc" cx="{CX}" cy="{CY}" r="{R}"/>'
            f'<g clip-path="url(#{idp}c)"><g class="toes">{toes}</g></g><g class="heart">{heart}</g>'
            f'<g class="combg">{comb}</g><g class="scis">{scis}</g>{shine}</svg>')

cover = (f'<svg viewBox="0 0 {C["viewBox"][2]} {C["viewBox"][3]}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
         f'<path transform="{C["tf"]}" d="{C["d"]}"/></svg>')

# standalone favicon / og mark
fav = logo('f', False).replace('class="disc"', 'fill="#0ecf44"').replace('class="ln"', 'fill="#18370b"').replace('class="cb"', 'fill="#37240d"')
fav = fav.replace(' pathLength="1"', '')
open(os.path.join(HERE, '..', 'favicon.svg'), 'w').write(fav)
open(os.path.join(HERE, 'mark.svg'), 'w').write(fav)
open(os.path.join(HERE, 'cover.svg'), 'w').write(cover.replace('<path ', '<path fill="#040522" '))

src = open(os.path.join(HERE, 'index.src.html')).read()
out = (src.replace('{{LOGO_INTRO}}', logo('i')).replace('{{LOGO_NAV}}', logo('n', False))
          .replace('{{LOGO_CLOSE}}', logo('k', False)).replace('{{COVER}}', cover))
open(os.path.join(HERE, '..', 'index.html'), 'w').write(out)
print('index.html', len(out) // 1024, 'KB')
