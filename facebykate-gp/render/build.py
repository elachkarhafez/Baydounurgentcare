"""Builds ../index.html from template.html by inlining the traced logo (parts.json).
Also writes ../favicon.svg and the logo SVG used by og.html."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(H, 'parts.json')))
M = 'matrix(.025 0 0 -.025 0 600)'
def g(p, cls, extra=''):
    return f'<g class="{cls}"{extra}><path transform="{M}" pathLength="1" d="{p["d"]}"/></g>'
def logo(idp='', full=True):
    s = [f'<svg class="fbk" viewBox="0 0 600 600" role="img" aria-label="Face by Kate, a skin studio"{idp}>',
         '<defs><clipPath id="disc{0}"><circle cx="299.5" cy="299.5" r="282.5"/></clipPath>'
         '<linearGradient id="shine{0}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>',
         '<circle class="disc" cx="299.5" cy="299.5" r="282.5"/>',
         '<g class="arcs">' + ''.join(g(p, 'pt arc') for p in P['arcs']) + '</g>',
         '<g class="script">' + ''.join(g(p, 'pt sc') for p in P['script']) + '</g>',
         '<g class="caps">' + ''.join(g(p, 'pt cap') for p in P['caps']) + '</g>',
         '<g class="small">' + ''.join(g(p, 'pt sm') for p in P['small']) + '</g>',
         '<g class="sparks">' + ''.join(g(p, 'pt spk') for p in P['spark']) + '</g>']
    if full:
        s.append('<g clip-path="url(#disc{0})"><rect class="shine" x="-260" y="-100" width="200" height="800" fill="url(#shine{0})" transform="rotate(18 300 300)"/></g>')
    s.append('</svg>')
    return ''.join(s)
tpl = open(os.path.join(H, 'template.html')).read()
out = tpl.replace('<!--LOGO_INTRO-->', logo(' id="introLogo"').replace('{0}', 'I')) \
         .replace('<!--LOGO_HERO-->', logo(' id="heroLogo"').replace('{0}', 'H')) \
         .replace('<!--LOGO_NAV-->', logo('', False).replace('{0}', 'N')) \
         .replace('<!--LOGO_SMALL-->', logo('', False).replace('{0}', 'S'))
open(os.path.join(H, '..', 'index.html'), 'w').write(out)
# favicon / og logo: plain filled colours
fav = logo('', False).replace('{0}', 'F').replace('<svg class="fbk"', '<svg xmlns="http://www.w3.org/2000/svg" class="fbk"') \
      .replace('<circle class="disc"', '<circle class="disc" fill="#f0d4c8"').replace('<g class="sparks">', '<g class="sparks" fill="#fff">') \
      .replace('<path ', '<path fill="#8d614e" ')
fav = fav.replace('<g class="sparks" fill="#fff"><g class="pt spk"><path fill="#8d614e"', '<g class="sparks" fill="#fff"><g class="pt spk"><path fill="#fff"')
import re
fav = re.sub(r'(<g class="pt spk"><path) fill="#8d614e"', r'\1 fill="#fff"', fav)
open(os.path.join(H, '..', 'favicon.svg'), 'w').write(fav)
open(os.path.join(H, 'logo.svg'), 'w').write(fav)
print('built', len(out))
