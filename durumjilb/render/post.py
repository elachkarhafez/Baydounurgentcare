"""Run after trace.py: makes the red body a solid silhouette (drops the holes potrace cut under the white script),
so no hairline shows between the white letters and the red behind them. Usage: python -I post.py"""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(HERE, 'parts.json')
j = json.load(open(p))
for part in j['parts']:
    if part['id'] != 'body':
        continue
    subs = re.findall(r'M[^M]*', part['d'])          # absolute starts: fleck, main (outer + relative holes), j counter
    out = []
    for s in subs:
        first = s.split('z')[0] + 'z'                # the outer contour is the first closed subpath
        out.append(first)
    part['d'] = ''.join(out[:2])                     # fleck in the flame + the solid body
json.dump(j, open(p, 'w'))
print('body solid:', len([x for x in j['parts'] if x['id'] == 'body'][0]['d']), 'chars')
