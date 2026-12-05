"""Builds ../index.html from tpl.html + site.css + site.js + parts.json and the prime engine (kit/prime), then inlines
the stock snapshot (stock.json, from prep_stock.py) at /*STOCK*/.
Run: /usr/bin/python3 -I logo2parts.py && /usr/bin/python3 -I prep_stock.py && /usr/bin/python3 -I build.py
Also writes ../favicon.svg, ../media/logo.svg and ../media/icon.png. The og/twitter tags that kit/og/card.mjs wrote into
../index.html are kept across rebuilds."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
root = HERE
while not os.path.exists(os.path.join(root, '.claude/skills/ela-studio/kit/prime/sitebuild.py')) and os.path.dirname(root) != root:
    root = os.path.dirname(root)
kit = os.path.join(root, '.claude/skills/ela-studio/kit/prime')
if not os.path.exists(os.path.join(kit, 'sitebuild.py')):
    sys.exit('kit/prime/sitebuild.py not found above ' + HERE)
sys.path.insert(0, kit)
from sitebuild import build

SITE = os.path.dirname(HERE)
# site.css is v1 (layout, tokens, sections); site2.css is v2 (showroom, choreography, premium flows). sitebuild reads
# render/site.css only, so the two are joined into it under a marker on every build.
css = open(os.path.join(HERE, 'site.css')).read().split('\n/*V2*/\n')[0]
open(os.path.join(HERE, 'site.css'), 'w').write(css + '\n/*V2*/\n' + open(os.path.join(HERE, 'site2.css')).read())
# favicon: their own favicon is the white O on black
build(SITE, key='outletbil', favicon={'parts': ['o'], 'bg': '#030712', 'pad': .18, 'rx': .18})

idx = os.path.join(SITE, 'index.html')
html = open(idx).read()
stock = open(os.path.join(HERE, 'stock.json')).read().replace('</', '<\\/')
assert '/*STOCK*/' in html
html = html.replace('/*STOCK*/', stock, 1)
open(idx, 'w').write(html)
print('index.html with stock: %d KB' % (len(html.encode()) // 1024))
