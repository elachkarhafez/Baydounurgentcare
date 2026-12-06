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
build(SITE, key='foodzcrewz',
      # the icon is her f, white on crumble brown with the caption outline added below
      favicon={'parts': ['f1'], 'bg': '#36170a', 'pad': .16, 'rx': .22})

# her caption look: white letters with the red outline behind them (paint-order puts the stroke under the fill)
OUT = '<path fill="#f8fefa" stroke="#b23433" stroke-width="%d" stroke-linejoin="round" paint-order="stroke"'
for f, w in (('media/logo.svg', 70), ('favicon.svg', 60)):
    p = os.path.join(SITE, f)
    s = open(p).read().replace('<path fill="#f8fefa"', OUT % w)
    s = s.replace('viewBox="-5 29 5133 759"', 'viewBox="-30 4 5183 809"')
    open(p, 'w').write(s)
