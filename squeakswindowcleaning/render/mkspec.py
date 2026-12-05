"""Writes trace-spec.json from the first trace of srcimg/flat.png: groups the mascot, its squeegee arm, the ink
outline, the seven letter faces (renamed L0..L6, left to right) and the grey drop shadow.
Run after a plain trace:  /usr/bin/python3 -I mkspec.py  then trace again with --spec trace-spec.json"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(HERE, 'parts.json')))['parts']
cx = lambda p: (p['bbox'][0] + p['bbox'][2]) / 2
ink = [p['id'] for p in P if p['fill'].upper() == '#040E2A']
letters = sorted([p for p in P if p['fill'].upper() == '#1C9CF1' and p['area'] > 3000], key=cx)
lid = [p['id'] for p in letters]
grey_word = [p['id'] for p in P if p['fill'].upper() == '#CCD1D6' and cx(p) > 218]
squeegee = [p['id'] for p in P if p['id'] not in ink and p['bbox'][0] >= 139 and cx(p) < 222 and p['id'] not in lid]
mark = [p['id'] for p in P if cx(p) < 214 and p['id'] not in ink and p['id'] not in squeegee and p['id'] not in lid]
spec = {
    'rename': {i: 'L%d' % n for n, i in enumerate(lid)},
    'fills': {'L%d' % n: '#1C9CF1' for n in range(len(lid))},
    'groups': {
        'ink': ink,
        'word': ['L%d' % n for n in range(len(lid))],
        'shadow': grey_word,
        'arm': squeegee,
        'mark': mark,
    },
}
json.dump(spec, open(os.path.join(HERE, 'trace-spec.json'), 'w'), indent=1)
print({k: len(v) for k, v in spec['groups'].items()}, 'letters', lid)
