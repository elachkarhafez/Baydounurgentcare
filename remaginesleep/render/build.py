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

build(os.path.dirname(HERE), key='remaginesleep',
      # the 16-32 px icon: a mark usually reads better than the full wordmark. parts = ids or groups from parts.json
      favicon={'parts': ['mark'], 'bg': None, 'pad': .08})

# light versions for the navy nav/hero and the closer mark (same traced paths, white wordmark, teal "sleep centers")
import json
from svgpath import svg as svg_doc
site = os.path.dirname(HERE)
P = json.load(open(os.path.join(HERE, 'parts.json')))
light = [dict(p, fill=('#ffffff' if p['group'] != 'sub' else '#00A5B6')) for p in P['parts']]
open(os.path.join(site, 'media/logo-light.svg'), 'w').write(svg_doc(light, P['viewBox']))
mark = [dict(p, fill='#182845') for p in P['parts'] if p['group'] == 'mark']
x0 = min(p['bbox'][0] for p in mark); y0 = min(p['bbox'][1] for p in mark); x1 = max(p['bbox'][2] for p in mark); y1 = max(p['bbox'][3] for p in mark)
s = max(x1 - x0, y1 - y0) + 4
open(os.path.join(site, 'media/mark-light.svg'), 'w').write(svg_doc(mark, [x0 - 2 - (s - 4 - (x1 - x0)) / 2, y0 - 2 - (s - 4 - (y1 - y0)) / 2, s, s]))
