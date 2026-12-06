"""Builds ../index.html from tpl.html + site.css + site.js + parts.json and the prime engine (kit/prime).
Run: /usr/bin/python3 -I build.py      (after kit/prime/trace.py has written parts.json here)
Also writes ../favicon.svg, ../media/logo.svg and ../media/icon.png. The og/twitter tags that kit/og/card.mjs wrote into
../index.html are kept across rebuilds, so card.mjs only needs re-running when the card itself changes."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
root, kit = HERE, ''  # the repo's kit (found by walking up), else the one that scaffolded this site
while not os.path.exists(os.path.join(root, '.claude/skills/ela-studio/kit/prime/sitebuild.py')) and os.path.dirname(root) != root:
    root = os.path.dirname(root)
if os.path.exists(os.path.join(root, '.claude/skills/ela-studio/kit/prime/sitebuild.py')):
    kit = os.path.join(root, '.claude/skills/ela-studio/kit/prime')
if not kit:
    sys.exit('kit/prime/sitebuild.py not found above ' + HERE)
sys.path.insert(0, kit)
from sitebuild import build

build(os.path.dirname(HERE), key='stevestephan',
      # the icon: the S of his name in ink on his white caption box
      favicon={'parts': ['n0'], 'bg': '#FFFFFF', 'pad': .2, 'rx': .3})

# media/logo.svg (nav fallback, footer, link card) is the box and his name only: the Arabic line belongs to the opening
import json
from svgpath import svg as svg_doc
P = json.load(open(os.path.join(HERE, 'parts.json')))
keep = [p for p in P['parts'] if p['id'] != 'ar']
open(os.path.join(os.path.dirname(HERE), 'media/logo.svg'), 'w').write(svg_doc(keep, P['viewBox']))
