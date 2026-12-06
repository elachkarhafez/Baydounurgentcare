"""Builds ../index.html from tpl.html + site.css + site.src.js + parts.json + words.json and the prime engine (kit/prime).
Run: $HOME/.local/ela-py/bin/python -I build.py   (cloud container: /usr/bin/python3 -I build.py)
words.json is their menu lettering (every Kirgina string in their menu PDF, traced by words.py); it is inlined into site.js.
Also writes ../favicon.svg, ../media/logo.svg and ../media/icon.png. The og/twitter tags that kit/og/card.mjs wrote into
../index.html are kept across rebuilds, so card.mjs only needs re-running when the card itself changes."""
import os, sys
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

src = open(os.path.join(HERE, 'site.src.js')).read()
open(os.path.join(HERE, 'site.js'), 'w').write(src.replace('/*WORDS*/', open(os.path.join(HERE, 'words.json')).read().strip()))
build(os.path.dirname(HERE), key='papapranzolb', modules=['ui', 'sign'],
      favicon={'parts': ['P1'], 'bg': '#F24222', 'pad': .2, 'rx': .22})
