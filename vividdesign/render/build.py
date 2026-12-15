"""Builds ../index.html from tpl.html + site.css + site.js + parts.json and the prime engine (kit/prime).
Run: /usr/bin/python3 -I build.py      (after kit/prime/trace.py has written parts.json here)
Also writes ../favicon.svg, ../media/logo.svg and ../media/icon.png. The og/twitter tags that kit/og/card.mjs wrote into
../index.html are kept across rebuilds, so card.mjs only needs re-running when the card itself changes."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
root, kit = HERE, '/home/user/Baydounurgentcare/.claude/worktrees/agent-ab031f70f2ba2670d/.claude/skills/ela-studio/kit/prime'  # the repo's kit (found by walking up), else the one that scaffolded this site
while not os.path.exists(os.path.join(root, '.claude/skills/ela-studio/kit/prime/sitebuild.py')) and os.path.dirname(root) != root:
    root = os.path.dirname(root)
if os.path.exists(os.path.join(root, '.claude/skills/ela-studio/kit/prime/sitebuild.py')):
    kit = os.path.join(root, '.claude/skills/ela-studio/kit/prime')
if not kit:
    sys.exit('kit/prime/sitebuild.py not found above ' + HERE)
sys.path.insert(0, kit)
from sitebuild import build

build(os.path.dirname(HERE), key='vividdesign',
      # the 16-32 px icon: a mark usually reads better than the full wordmark. parts = ids or groups from parts.json
      favicon={'parts': None, 'bg': None, 'pad': .1})

# the walkthrough rooms: camera + hotspot angles come straight from the Blender renders (render/out/pano-*.json)
import json
OUT = os.path.join(HERE, 'out')
NAMES = {'ext': 'Front walk', 'foyer': 'Foyer', 'great': 'Great room', 'kitchen': 'Kitchen'}
YAW0 = {'ext': 0, 'foyer': 0, 'great': -40, 'kitchen': 55}
rooms = {}
for rid in NAMES:
    m = json.load(open(os.path.join(OUT, f'pano-{rid}.json')))
    rooms[rid] = {'name': NAMES[rid], 'cam': m['camera'][:2], 'yaw0': YAW0[rid],
                  'lo': f'media/pano/{rid}-2k.webp', 'hi': f'media/pano/{rid}-4k.webp',
                  'hotspots': [{'to': h['to'], 'yaw': h['yaw'], 'pitch': h['pitch'], 'label': h['label']} for h in m['hotspots']]}
idx = os.path.join(os.path.dirname(HERE), 'index.html')
html = open(idx).read().replace('/*ROOMS*/', json.dumps(rooms, separators=(',', ':')))
open(idx, 'w').write(html)
