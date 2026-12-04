"""Builds ../index.html from tpl.html + site.css + site.js + parts.json and the prime engine (kit/prime).
Run: /usr/bin/python3 -I build.py      (after kit/prime/trace.py has written parts.json here)
Zo's extras: the red disc under the traced logo is added to parts.json here, and the menu + locations
(menu.json, locations.json, read from order.zosgoodburger.com on 2026-12-04) replace /*CONFIG*/ in index.html."""
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__))
root, kit = HERE, ''
while not os.path.exists(os.path.join(root, '.claude/skills/ela-studio/kit/prime/sitebuild.py')) and os.path.dirname(root) != root:
    root = os.path.dirname(root)
if os.path.exists(os.path.join(root, '.claude/skills/ela-studio/kit/prime/sitebuild.py')):
    kit = os.path.join(root, '.claude/skills/ela-studio/kit/prime')
if not kit:
    sys.exit('kit/prime/sitebuild.py not found above ' + HERE)
sys.path.insert(0, kit)
from sitebuild import build

# the red disc the white logo sits on (the ring's outer edge is a circle: centre 300,304, radius 299 in source px)
pp = os.path.join(HERE, 'parts.json'); P = json.load(open(pp))
import re
for p in P['parts']:  # the potrace shim in this container emits each part's crop frame as a first subpath: drop it
    subs = re.findall(r'M[^M]*', p['d'])
    if len(subs) > 1 and re.fullmatch(r'M[-\d. ]+(?:L[-\d. ]+)+[Zz]?\s*', subs[0]):
        p['d'] = ''.join(subs[1:])
# the red face the white logo sits on: the logo's filled silhouette, eroded 3 px (render/disc.json, traced from srcimg/silhouette.png)
P['parts'] = [p for p in P['parts'] if p['id'] != 'disc']
D = json.load(open(os.path.join(HERE, 'disc.json')))
P['parts'].insert(0, {'id': 'disc', 'group': 'disc', 'fill': '#D30B1A', 'bbox': D['bbox'], 'area': 0, 'd': D['d']})
json.dump(P, open(pp, 'w'))

build(os.path.dirname(HERE), key='zosgoodburger', modules=['hours', 'ui', 'sign'], favicon={'parts': None, 'bg': None, 'iconBg': '#5A0606', 'pad': .02})

menu, locs = json.load(open(os.path.join(HERE, 'menu.json'))), json.load(open(os.path.join(HERE, 'locations.json')))
idx = os.path.join(os.path.dirname(HERE), 'index.html'); s = open(idx).read()
s = s.replace('/*CONFIG*/', json.dumps({'menu': menu['groups'], 'locations': locs}, ensure_ascii=False, separators=(',', ':')))
open(idx, 'w').write(s)
