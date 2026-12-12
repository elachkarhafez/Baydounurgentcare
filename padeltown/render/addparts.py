# Builds render/parts.json: the traced letters + player (trace/ink-parts.json, traced at 6x from srcimg/logo-ink6x.png,
# which comes from srcimg/logo.png, the logo in their Monthly Membership post) plus the ball, its seam and the swoosh,
# drawn at the logo's own positions (measured on the 360x220 source, scaled x6).
import json, os, re
H = os.path.dirname(os.path.abspath(__file__))
S = 6
src = json.load(open(os.path.join(H, 'trace/ink-parts.json')))
names = {'p0': 'P', 'p1': 'a', 'p2': 'd', 'p3': 'e', 'p4': 'l', 'p5': 'player', 'p6': 'o', 'p7': 'w', 'p8': 'n'}
groups = {'P': 'padel', 'a': 'padel', 'd': 'padel', 'e': 'padel', 'l': 'padel', 'o': 'town', 'w': 'town', 'n': 'town', 'player': 'mark'}
parts = []
for q in src['parts']:
    if q['id'] not in names: continue
    i = names[q['id']]
    parts.append({**q, 'id': i, 'group': groups[i], 'fill': '#0A0F18' if i == 'player' else '#0B1B3A'})
sc = lambda d: re.sub(r'-?\d+(?:\.\d+)?', lambda m: '%g' % round(float(m.group()) * S, 1), d)
def circ(cx, cy, r):
    k = r * 0.5523  # four cubic quarter arcs (the rasteriser has no arc command)
    f = lambda *v: ' '.join('%g' % round(x, 1) for x in v)
    return ('M' + f(cx - r, cy) + 'C' + f(cx - r, cy - k, cx - k, cy - r, cx, cy - r) + 'C' + f(cx + k, cy - r, cx + r, cy - k, cx + r, cy) +
            'C' + f(cx + r, cy + k, cx + k, cy + r, cx, cy + r) + 'C' + f(cx - k, cy + r, cx - r, cy + k, cx - r, cy) + 'Z')
cx, cy, r = 273.6 * S, 106.6 * S, 17.6 * S
parts += [
 {'id': 'swoosh', 'group': 'swoosh', 'fill': '#8FB21A', 'bbox': [36 * S, 124 * S, 300 * S, 194 * S], 'area': 900 * S * S,
  'd': sc('M36 192C96 166 190 172 262 152C280 147 292 139 299 125C298 141 287 154 268 161C196 182 104 172 36 192Z')},
 {'id': 'trail1', 'group': 'swoosh', 'fill': '#8FB21A', 'bbox': [286 * S, 128 * S, 304 * S, 157 * S], 'area': 60 * S * S,
  'd': sc('M286 154C296 148 302 139 302 128C305 140 300 150 288 157Z')},
 {'id': 'trail2', 'group': 'swoosh', 'fill': '#8FB21A', 'bbox': [297 * S, 130 * S, 312 * S, 159 * S], 'area': 60 * S * S,
  'd': sc('M297 157C306 151 311 141 310 130C314 143 309 153 299 159Z')},
 {'id': 'ball', 'group': 'ball', 'fill': '#CDEB2E', 'bbox': [cx - r, cy - r, cx + r, cy + r], 'area': 3.1416 * r * r, 'd': circ(cx, cy, r)},
 {'id': 'seam', 'group': 'ball', 'fill': '#F3FAD2', 'bbox': [cx - 12 * S, cy - 13 * S, cx + 2 * S, cy + 15 * S], 'area': 40 * S * S,
  'd': sc('M262.6 95.6C272.6 102.6 272.6 112.6 264.6 119.6L266.1 121.1C275.1 112.6 275.1 101.6 264.1 94.1Z')},
]
x0 = min(q['bbox'][0] for q in parts); y0 = min(q['bbox'][1] for q in parts)
x1 = max(q['bbox'][2] for q in parts); y1 = max(q['bbox'][3] for q in parts)
pad = 4 * S
out = {'viewBox': [round(x0 - pad), round(y0 - pad), round(x1 - x0 + 2 * pad), round(y1 - y0 + 2 * pad)], 'parts': parts}
json.dump(out, open(os.path.join(H, 'parts.json'), 'w'))
print([q['id'] for q in parts], out['viewBox'])
