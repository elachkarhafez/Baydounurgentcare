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

build(os.path.dirname(HERE), key='submarinelb',
      # the 16-32 px icon: a mark usually reads better than the full wordmark. parts = ids or groups from parts.json
      favicon={'parts': ['bun', 'fill'], 'bg': None, 'pad': .1})

# nav pieces from the same trace: the bun mark alone, and "Sub" + "marine" set on one line (traced lettering, not a font)
import json
P = json.load(open(os.path.join(HERE, 'parts.json')))['parts']
def svg(parts, pad=6, shift=None):
    shift = shift or {}
    xs, ys, out = [], [], []
    for p in parts:
        dx, dy = shift.get(p['group'], (0, 0)); b = p['bbox']
        xs += [b[0] + dx, b[2] + dx]; ys += [b[1] + dy, b[3] + dy]
        out.append(f'<path transform="translate({dx} {dy})" fill="{p["fill"]}" d="{p["d"]}"/>')
    x0, y0, x1, y1 = min(xs) - pad, min(ys) - pad, max(xs) + pad, max(ys) + pad
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.0f} {y0:.0f} {x1-x0:.0f} {y1-y0:.0f}">' + ''.join(out) + '</svg>'
media = os.path.join(os.path.dirname(HERE), 'media')
open(os.path.join(media, 'mark.svg'), 'w').write(svg([p for p in P if p['group'] in ('bun', 'fill')]))
open(os.path.join(media, 'word.svg'), 'w').write(svg([p for p in P if p['group'] in ('sub', 'marine')], shift={'marine': (1318 + 34 - 272, 743 - 1000)}))
