"""Builds ../index.html from tpl.html + site.css + site.js + parts.json and the prime engine (kit/prime).
Run: /usr/bin/python3 -I blossom.py   (once, after trace.py: the rebuilt mon + media/*.svg)
     /usr/bin/python3 -I build.py
The og/twitter tags that kit/og/card.mjs wrote into ../index.html are kept across rebuilds."""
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

SITE = os.path.dirname(HERE)
build(SITE, key='mitsukolb', favicon={'parts': ['p0'], 'bg': '#FFE8EC', 'pad': .14})

# the traced p0 is too coarse for the stamen lines and centre ring, so the files people see use the rebuilt mon
B = json.load(open(os.path.join(HERE, 'blossom.json')))
idx = os.path.join(SITE, 'index.html')
html = open(idx).read().replace('/*BLOSSOM*/', json.dumps(B, separators=(',', ':')))
open(idx, 'w').write(html)
M = os.path.join(SITE, 'media')
open(os.path.join(M, 'logo.svg'), 'w').write(open(os.path.join(M, 'lockup.svg')).read())
mon = open(os.path.join(M, 'mon.svg')).read()
inner = mon[mon.index('>') + 1:mon.rindex('</svg>')]
bb = B['bbox']; s = max(bb[2] - bb[0], bb[3] - bb[1]) * 1.3; cx, cy = (bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2
fav = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%.2f %.2f %.2f %.2f"><rect x="%.2f" y="%.2f" width="%.2f" height="%.2f" rx="%.2f" fill="#FFE8EC"/>%s</svg>' % (
    cx - s / 2, cy - s / 2, s, s, cx - s / 2, cy - s / 2, s, s, s * .2, inner)
open(os.path.join(SITE, 'favicon.svg'), 'w').write(fav)
print('index.html + favicon.svg + media/logo.svg (rebuilt mon)')
