"""Joins the two traces of the badge into parts.json.
The figure comes from a colour-layer trace (trace-spec.json -> figure/parts.json): sun, fork, skin, shading, shirt, line.
The lettering comes from an ink trace (text-spec.json -> text/parts.json), which keeps the full weight of the letters.
Both use the same crop, so their coordinates already line up.
  /usr/bin/python3 -I .claude/skills/ela-studio/kit/prime/trace.py biteswithomar/render/srcimg/badge.png biteswithomar/render/figure --spec biteswithomar/render/trace-spec.json
  /usr/bin/python3 -I .claude/skills/ela-studio/kit/prime/trace.py biteswithomar/render/srcimg/badge.png biteswithomar/render/text --spec biteswithomar/render/text-spec.json
  /usr/bin/python3 -I biteswithomar/render/combine.py"""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
fig = json.load(open(os.path.join(H, 'figure/parts.json')))
txt = json.load(open(os.path.join(H, 'text/parts.json')))
keep = ['sun', 'fork', 'skin', 'shadeA', 'shadeB', 'shirt', 'line']
parts = [p for k in keep for p in fig['parts'] if p['id'] == k]
parts += [p for p in txt['parts'] if p['id'][0] in 'bo' and p['id'][1:].isdigit()]
x0 = min(p['bbox'][0] for p in parts); y0 = min(p['bbox'][1] for p in parts)
x1 = max(p['bbox'][2] for p in parts); y1 = max(p['bbox'][3] for p in parts)
out = dict(fig, parts=parts, viewBox=[round(x0 - 1, 2), round(y0 - 1, 2), round(x1 - x0 + 2, 2), round(y1 - y0 + 2, 2)])
json.dump(out, open(os.path.join(H, 'parts.json'), 'w'))
print(len(parts), 'parts', out['viewBox'], [p['id'] for p in parts])
