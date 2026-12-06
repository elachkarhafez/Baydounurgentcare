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

build(os.path.dirname(HERE), key='furnbeaino', modules=['sign', 'ui'],
      # the 16-32 px icon: their four lines on white, like the app icon's mark
      favicon={'parts': ['mark'], 'bg': '#ffffff', 'pad': .16, 'rx': .22})

# the real menu (order.furnbeaino.com, Lebanon, USD) goes in where site.js has /*MENU*/
import json
menu = json.load(open(os.path.join(HERE, 'menu.json')))
idx = os.path.join(os.path.dirname(HERE), 'index.html')
html = open(idx).read().replace('/*MENU*/', json.dumps(menu, ensure_ascii=False, separators=(',', ':')))
open(idx, 'w').write(html)
