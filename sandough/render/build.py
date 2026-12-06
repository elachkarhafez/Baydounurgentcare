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

SITE = os.path.dirname(HERE)
build(SITE, key='sandough', modules=['hours', 'ui', 'sign'],
      # the icon is the running loaf alone (their profile picture), in the logo blue on white
      favicon={'parts': ['mark', 'speed'], 'bg': None, 'pad': .08})
# a white copy of the traced lockup for the blue hero's no-JS fallback and the link-preview card
logo = open(os.path.join(SITE, 'media/logo.svg')).read()
open(os.path.join(SITE, 'media/logo-white.svg'), 'w').write(logo.replace('#093DA9', '#fff'))
