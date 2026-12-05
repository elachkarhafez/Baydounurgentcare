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

import json
from svgpath import raster
P = json.load(open(os.path.join(HERE, 'parts.json')))
# favicon: the traced B (their first letter donut) on their donut pink
build(os.path.dirname(HERE), key='bonniesdonuts',
      favicon={'parts': [p['id'] for p in P['parts'] if p['id'].startswith('b0')], 'bg': '#FDB7B7', 'pad': .08, 'rx': .5})
# small no-JS fallback for the hero (the full logo.svg is ~750 KB of paths; the page draws the logo from inline data)
vb = P['viewBox']
raster(P['parts'], [263 - 300, 224 - 300, 600, 600], 600, bg=None).save(os.path.join(HERE, '../media/logo.webp'), quality=82)
