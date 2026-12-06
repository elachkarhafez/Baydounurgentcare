"""The engine's rasteriser (favicon/icon) has no SVG arc support: flatten the arcs fixparts.py wrote into short lines.
Run: python -I dearc.py   (after fixparts.py)"""
import json, math, os, re
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'parts.json')
d = json.load(open(P))
f = lambda v: ('%.1f' % v).rstrip('0').rstrip('.')
def arc(x1, y1, rx, ry, phi, fa, fs, x2, y2, n=10):
    # endpoint -> centre parameterisation (circular arcs here, phi 0)
    dx, dy = (x1 - x2) / 2, (y1 - y2) / 2
    r = rx; lam = (dx * dx + dy * dy) / (r * r)
    if lam > 1: r *= math.sqrt(lam)
    q = max(0, (r * r * r * r - r * r * dy * dy - r * r * dx * dx) / (r * r * dy * dy + r * r * dx * dx or 1))
    s = math.sqrt(q) * (-1 if fa == fs else 1)
    cx_, cy_ = s * dy, -s * dx
    cx, cy = cx_ + (x1 + x2) / 2, cy_ + (y1 + y2) / 2
    a1 = math.atan2(y1 - cy, x1 - cx); a2 = math.atan2(y2 - cy, x2 - cx); da = a2 - a1
    if fs and da < 0: da += 2 * math.pi
    if not fs and da > 0: da -= 2 * math.pi
    return [(cx + r * math.cos(a1 + da * k / n), cy + r * math.sin(a1 + da * k / n)) for k in range(1, n + 1)]
for p in d['parts']:
    if 'A' not in p['d']: continue
    toks = re.findall(r'[MLAZ]|-?\d*\.?\d+', p['d']); i = 0; out = []; x = y = 0
    while i < len(toks):
        c = toks[i]; i += 1
        if c in 'ML': x, y = float(toks[i]), float(toks[i + 1]); i += 2; out.append(f'{c}{f(x)} {f(y)}')
        elif c == 'A':
            rx, ry, phi, fa, fs, x2, y2 = map(float, toks[i:i + 7]); i += 7
            out += [f'L{f(a)} {f(b)}' for a, b in arc(x, y, rx, ry, phi, int(fa), int(fs), x2, y2)]; x, y = x2, y2
        elif c == 'Z': out.append('Z')
    p['d'] = ''.join(out)
json.dump(d, open(P, 'w'))
print('ok')
