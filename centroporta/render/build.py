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

build(os.path.dirname(HERE), key='centroporta',
      # the 16-32 px icon: the pin mark from their logo
      favicon={'parts': ['mark'], 'bg': None, 'pad': .08, 'iconBg': '#131F4A'}, modules=['ui', 'sign'])

# the directory (render/stores.json, normalised from centroporta.com's own store list) goes into CONFIG.stores
idx = os.path.join(os.path.dirname(HERE), 'index.html')
page = open(idx).read()
page = page.replace('/*STORES*/', open(os.path.join(HERE, 'stores.json')).read().replace('</', '<\\/'))
open(idx, 'w').write(page)
