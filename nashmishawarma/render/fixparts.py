"""After trace.py: (1) fill the holes in 'skin' (the brows, eyes and nose sit on top, so they can move in the intro
without the page showing through), (2) drop the white rims around the brows/eyes/nose from 'kdots' (they belong to the face, not the
keffiyeh), so the brows can move in the intro without white ghosts showing under them.
Run: /usr/bin/python3 -I fixparts.py   (from anywhere; edits parts.json next to this file)"""
import json, os, re
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'parts.json')
d = json.load(open(P))
k = next(p for p in d['parts'] if p['id'] == 'kdots')
subs = [s for s in re.split(r'(?=M)', k['d']) if s.strip()]
keep = []
for s in subs:
    x, y = [float(v) for v in re.findall(r'-?\d+\.?\d*', s)[:2]]
    if not (150 < x < 590 and 380 < y < 690):
        keep.append(s)
print('kdots subpaths', len(subs), '->', len(keep))
k['d'] = ''.join(keep)
sk = next(p for p in d['parts'] if p['id'] == 'skin')
parts = [s for s in re.split(r'(?=[Mm])', sk['d']) if s.strip()]
outer = [s for s in parts if s[0] == 'M']
print('skin subpaths', len(parts), '-> outer only', len(outer))
sk['d'] = ''.join(outer)
json.dump(d, open(P, 'w'))
