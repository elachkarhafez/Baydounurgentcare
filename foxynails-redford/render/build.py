"""Build index.html from render/src.html + the traced wordmark (parts.json). Usage: python3 -I build.py <parts.json>"""
import json, sys, os
here = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(sys.argv[1]))
W, H = P['viewBox'][2], P['viewBox'][3]; tf = P['transform']
paths = ''.join('<path d="%s"/>' % l['d'] for l in P['letters'])
letters = ''.join('<g class="lt" data-ch="%s"><g transform="%s"><path class="o" pathLength="1" d="%s"/><path class="f" d="%s"/></g></g>' % (l['ch'], tf, l['d'], l['d']) for l in P['letters'])
s = open(os.path.join(here, 'src.html')).read()
rep = {'__VB__': '0 0 %d %d' % (W, H), '__TF__': tf, '__PATHS__': paths, '__CLIP__': paths, '__LETTERS__': letters,
       '__BY__': str(int(H * .64)), '__BY1__': str(int(H * .5)), '__BY2__': str(int(H * .78)), '__BX__': str(W - 20), '__SH__': str(H + 40)}
for k, v in rep.items(): s = s.replace(k, v)
open(os.path.join(here, '..', 'index.html'), 'w').write(s)
# favicon: the F alone on the aqua tile
F = P['letters'][0]
fav = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#3d94b7"/><g transform="translate(11,8) scale(%.4f)"><g transform="%s"><path fill="#fbf6ee" d="%s"/></g></g></svg>' % (48 / H, tf, F['d'])
open(os.path.join(here, '..', 'favicon.svg'), 'w').write(fav)
print('built', len(s), 'bytes')
