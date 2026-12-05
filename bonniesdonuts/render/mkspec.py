"""Writes render/trace-spec.json: the wordmark area of their logo traced in colour layers, then every layer cut into
letters (boxes in source pixels of srcimg/fb-avatar.jpg, read off the logo). Leftovers (the address, the TikTok badge,
apron blue) are dropped. Run trace.py afterwards:
  /usr/bin/python3 -I render/mkspec.py && /usr/bin/python3 -I ../.claude/skills/ela-studio/kit/prime/trace.py \
     render/srcimg/logo-clean.png render --spec render/trace-spec.json"""
import os, json
HERE = os.path.dirname(os.path.abspath(__file__))
import subprocess, tempfile, sys
TRACE = os.path.join(HERE, '../../.claude/skills/ela-studio/kit/prime/trace.py')
BASE = {'mode': 'colors', 'k': 8, 'scale': 2, 'minArea': 25, 'alphamax': 1.15, 'crop': [97, 268, 625, 690], 'bg': '#FBB9B9'}
# first pass without cuts, to learn which id each colour layer got
tmp = tempfile.mkdtemp(); json.dump(BASE, open(tmp + '/s.json', 'w'))
subprocess.run([sys.executable, '-I', TRACE, os.path.join(HERE, 'srcimg/logo-clean.png'), tmp, '--spec', tmp + '/s.json'], check=True, capture_output=True)
P = json.load(open(tmp + '/parts.json'))['parts']
rgb = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
def near(h):
    return min(P, key=lambda p: sum((x - y) ** 2 for x, y in zip(rgb(p['fill']), rgb(h))))['id']
NAMED = {'dough': '#D36C21', 'shade': '#742819', 'ink': '#250E14', 'pink': '#C22757', 'teal': '#41B3C7', 'purple': '#735374', 'cream': '#F1DEE4'}
IDS = {k: near(v) for k, v in NAMED.items()}
print(IDS, [(p['id'], p['fill']) for p in P])
LAYERS = [IDS[k] for k in ['dough', 'shade', 'ink', 'pink', 'teal', 'purple', 'cream']]
BLUE = [p['id'] for p in P if p['id'] not in LAYERS]
CX, CY = 97, 268   # split boxes are relative to the crop
TOP, BOT = (268, 442), (553, 690)
BOX = {   # id: (x0, y0, x1, y1), trimmed so the donut's edge, its hole and the aprons stay out
    'b0': (108, 300, 222, TOP[1]), 'b1': (222, 300, 297, 425), 'b2': (297, 292, 366, 412),
    'b3': (366, 292, 440, 412), 'b4': (440, 286, 473, 412), 'b5': (515, TOP[0], 578, 322),
    'b6': (473, 322, 542, 432), 'b7': (542, 300, 616, TOP[1]),
    'd0': (99, BOT[0], 213, BOT[1]), 'd1': (213, BOT[0], 295, BOT[1]), 'd2': (295, 568, 375, BOT[1]),
    'd3': (375, 572, 455, BOT[1]), 'd4': (455, BOT[0], 530, BOT[1]), 'd5': (530, BOT[0], 619, BOT[1]),
}
# b5 (the heart apostrophe) is cut before e and s so it keeps its pixels
ORDER = ['b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'd0', 'd1', 'd2', 'd3', 'd4', 'd5']
split, groups = [], {}
for L in ORDER:
    groups[L] = []
    for p in LAYERS:
        nid = f'{L}{p}'
        x0, y0, x1, y1 = BOX[L]
        split.append({'from': p, 'bbox': [x0 - CX, y0 - CY, x1 - CX, y1 - CY], 'id': nid})
        groups[L].append(nid)
groups['bonnies'] = [i for L in ORDER if L[0] == 'b' for i in groups[L]]
groups['donuts'] = [i for L in ORDER if L[0] == 'd' for i in groups[L]]
groups['ink'] = [f"{L}{IDS['ink']}" for L in ORDER]
order = [f'{L}{i}' for L in ORDER for i in LAYERS]
spec = dict(BASE, split=split, drop=LAYERS + BLUE, groups=groups)
json.dump(spec, open(os.path.join(HERE, 'trace-spec.json'), 'w'), indent=1)
print(len(split), 'splits')
