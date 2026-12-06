"""Adds the hand-traced ASFOUR letters (src/letters.json, polygons in screenshot-badge pixels, traced over a 12x
zoom grid of the avatar) and the chef hat (drawn over the badge's hat outline) to render/parts.json, which trace.py
wrote with the flame and the two spatulas (traced from srcimg/badge-flat.png at 8x).
Run after trace.py: /usr/bin/python3 -I render/src/addletters.py"""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = json.load(open(os.path.join(R, 'parts.json')))
L = json.load(open(os.path.join(R, 'src/letters.json')))
S = 8  # parts.json is in 8x badge pixels


def area(ring):
    return sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(ring, ring[1:] + ring[:1])) / 2


def path(rings):
    out = []
    for k, ring in enumerate(rings):
        ring = [[x * S, y * S] for x, y in ring]
        a = area(ring)
        if (k == 0 and a < 0) or (k > 0 and a > 0):  # outer clockwise (screen), holes the other way
            ring = ring[::-1]
        out.append('M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in ring) + 'Z')
    return ''.join(out)


parts = [p for p in P['parts'] if p['id'] in ('flame', 'spatL', 'spatR')]
hat = [
    ('hat', 'M1100 552C1020 552 985 505 1000 462C1015 410 1080 392 1122 414C1140 372 1242 372 1260 414C1302 392 1367 410 1382 462C1397 505 1362 552 1282 552Z', [985, 380, 1397, 552]),
    ('band', 'M1104 561Q1191 549 1278 561L1272 626Q1191 618 1110 626Z', [1104, 549, 1278, 626]),
]
for i, d, bb in hat:
    parts.append({'id': i, 'd': d, 'fill': '#ECECF2', 'bbox': bb, 'group': 'chef', 'area': 0})
for k in 'ASFOUR':
    rings = L[k]
    xs = [x * S for x, y in rings[0]]; ys = [y * S for x, y in rings[0]]
    parts.append({'id': k, 'd': path(rings), 'fill': '#ECECF2', 'bbox': [min(xs), min(ys), max(xs), max(ys)], 'group': 'title', 'area': 0})
x0 = min(p['bbox'][0] for p in parts) - 40; y0 = min(p['bbox'][1] for p in parts) - 40
x1 = max(p['bbox'][2] for p in parts) + 40; y1 = max(p['bbox'][3] for p in parts) + 40
P['parts'] = parts
P['viewBox'] = [round(x0), round(y0), round(x1 - x0), round(y1 - y0)]
json.dump(P, open(os.path.join(R, 'parts.json'), 'w'))
print('parts', [p['id'] for p in parts], 'viewBox', P['viewBox'])
