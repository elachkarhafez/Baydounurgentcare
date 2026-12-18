"""Adds the hand-drawn car silhouette (drawn over the logo's tiny gold car; the source is too small to trace cleanly) to parts.json.
Coordinates are drawn on a 3x crop of srcimg/logo.png at (320,140); mapped back to source pixels here."""
import json, re, os
H = os.path.dirname(os.path.abspath(__file__))
def m(d):
    toks = re.findall(r'[MCLAZ]|-?\d+\.?\d*', d); out = []; i = 0; cmd = None
    while i < len(toks):
        t = toks[i]
        if t in 'MCLAZ': cmd = t; out.append(t); i += 1; continue
        if cmd == 'A':
            rx, ry, rot, la, sw, x, y = toks[i:i+7]; i += 7
            out += [f'{float(rx)/3:.1f}', f'{float(ry)/3:.1f}', rot, la, sw, f'{320+float(x)/3:.1f}', f'{140+float(y)/3:.1f}']
        else:
            x, y = toks[i:i+2]; i += 2; out += [f'{320+float(x)/3:.1f}', f'{140+float(y)/3:.1f}']
    return ' '.join(out)
import math
def circ(cx, cy, r, n=40):
    pts = [(cx + r * math.cos(2 * math.pi * k / n), cy + r * math.sin(2 * math.pi * k / n)) for k in range(n)]
    return 'M ' + ' L '.join(f'{x:.1f} {y:.1f}' for x, y in pts) + ' Z'
def arch(x0, y0, x1, y1, r, n=18):
    # circular arc over the top from (x0,y0) to (x1,y1), as line segments
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2; h = math.hypot(x1 - x0, y1 - y0) / 2; d = math.sqrt(max(r * r - h * h, 0))
    cx, cy = mx, my + d
    a0 = math.atan2(y0 - cy, x0 - cx); a1 = math.atan2(y1 - cy, x1 - cx)
    if a1 > a0: a1 -= 2 * math.pi
    return ' '.join(f'L {cx + r*math.cos(a0 + (a1-a0)*k/n):.1f} {cy + r*math.sin(a0 + (a1-a0)*k/n):.1f}' for k in range(1, n + 1))
BODY = ('M 68 210 C 160 178 300 156 452 128 C 525 84 610 62 705 60 C 860 66 1010 100 1140 128 C 1205 138 1255 136 1268 148 '
        'C 1262 190 1240 250 1205 318 L 1150 320 ' + arch(1150, 320, 918, 322, 118) + ' L 410 340 ' + arch(410, 340, 175, 336, 118) + ' L 74 330 C 84 296 88 250 68 210 Z')
WIN = 'M 462 140 C 540 102 640 84 740 86 C 815 90 830 112 808 136 C 700 136 580 138 462 140 Z'
CREASE = 'M 640 290 C 720 278 820 276 900 282 C 820 292 720 296 640 290 Z'
parts = {
  'carbody': (BODY, '#BDA068'), 'carwin': (WIN, '#0E0E0E'), 'carline': (CREASE, '#0E0E0E'),
  'tireR': (circ(290, 290, 112), '#0E0E0E'), 'tireF': (circ(1035, 290, 112), '#0E0E0E'),
  'wheelR': (circ(290, 290, 96), '#BDA068'), 'wheelF': (circ(1035, 290, 96), '#BDA068'),
}
P = json.load(open(os.path.join(H, 'parts.json')))
P['parts'] = [p for p in P['parts'] if not p.get('group') == 'car']
def bbox(d):
    n = [float(v) for v in re.findall(r'-?\d+\.?\d*', d)]
    xs, ys = [], []
    toks = re.findall(r'[MCLAZ]|-?\d+\.?\d*', d); cmd = None; i = 0
    while i < len(toks):
        t = toks[i]
        if t in 'MCLAZ': cmd = t; i += 1; continue
        if cmd == 'A': xs.append(float(toks[i+5])); ys.append(float(toks[i+6])); r = float(toks[i]); i += 7; xs += [xs[-1]-r*0, ]; continue
        xs.append(float(toks[i])); ys.append(float(toks[i+1])); i += 2
    return [min(xs), min(ys), max(xs), max(ys)]
new = []
for k, (d, f) in parts.items():
    dd = m(d); b = bbox(dd)
    if k.startswith(('wheel','tire')):
        r = (96 if k.startswith('wheel') else 112)/3; cy = 140+290/3; b = [b[0], cy - r, b[2], cy + r]
    new.append({'id': k, 'd': dd, 'fill': f, 'bbox': b, 'group': 'car', 'area': (b[2]-b[0])*(b[3]-b[1])})
i = next(i for i, p in enumerate(P['parts']) if p['id'] == 'disc') + 1
P['parts'][i:i] = new
json.dump(P, open(os.path.join(H, 'parts.json'), 'w'))
print('car parts added:', [p['id'] for p in new])
