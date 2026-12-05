"""Their logo is already a vector (outletbil.se/wp-content/uploads/logo-outletbil.svg, Illustrator export): a black plate
with nine white italic letters. This turns that file into parts.json for the kit/prime Sign engine without re-tracing,
so every curve is exactly theirs: one part for the plate, one per letter.
Run: /usr/bin/python3 -I logo2parts.py"""
import os, re, json, sys
HERE = os.path.dirname(os.path.abspath(__file__))
root = HERE
while not os.path.exists(os.path.join(root, '.claude/skills/ela-studio/kit/prime/svgpath.py')):
    root = os.path.dirname(root)
sys.path.insert(0, os.path.join(root, '.claude/skills/ela-studio/kit/prime'))
from svgpath import flatten

src = open(os.path.join(HERE, 'srcimg/logo-outletbil.svg')).read()
vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', src).group(1).split()]
shapes = []
for m in re.finditer(r'<(path|polyline)[^>]*?(?:d|points)="([^"]+)"', src, re.S):
    kind, v = m.group(1), ' '.join(m.group(2).split())
    if kind == 'polyline':
        nums = re.findall(r'-?\d+\.?\d*', v)
        pts = [(nums[i], nums[i + 1]) for i in range(0, len(nums) - 1, 2)]
        v = 'M' + ' L'.join('%s,%s' % p for p in pts) + 'Z'
    shapes.append(v)
ids = ['o', 'u', 't1', 'l1', 'e', 't2', 'b', 'i', 'l2']
assert len(shapes) == len(ids), len(shapes)

def bbox(d):
    pts = [p for sub in flatten(d) for p in sub]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return [min(xs), min(ys), max(xs), max(ys)]

# Their file pads the plate 22 units above the letters; trimmed to an even ~11 units round the word so it reads at
# 32 px in the nav (the letters and their spacing are untouched).
W = vb[2]; Y0, Y1 = 11.0, 52.6
vb = [0, Y0, W, Y1 - Y0]
parts = [{'id': 'plate', 'd': 'M0,%.1fH%.3fV%.1fH0Z' % (Y0, W, Y1), 'fill': '#000000', 'group': 'plate', 'bbox': [0, Y0, W, Y1]}]
for i, d in zip(ids, shapes):
    parts.append({'id': i, 'd': d, 'fill': '#FFFFFF', 'group': 'word', 'bbox': bbox(d)})
json.dump({'viewBox': vb, 'parts': parts}, open(os.path.join(HERE, 'parts.json'), 'w'), indent=1)
print('parts', len(parts), vb)
