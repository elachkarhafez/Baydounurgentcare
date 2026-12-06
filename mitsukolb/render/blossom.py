"""Splits the traced blossom (parts.json p0) into its outer outline and its stamen holes, in absolute coordinates.
Writes blossom.json, which build.py inlines as BLOSSOM for the opening and the tasting dial.
Run: /usr/bin/python3 -I blossom.py"""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(HERE, 'parts.json')))
d = next(p for p in P['parts'] if p['id'] == 'p0')['d']
tok = re.findall(r'[MmclLz]|-?\d*\.?\d+', d)
subs, cur, cx, cy, sx, sy, i, cmd = [], None, 0.0, 0.0, 0.0, 0.0, 0, None
def num():
    global i
    v = float(tok[i]); i += 1; return v
while i < len(tok):
    t = tok[i]
    if re.match(r'[A-Za-z]', t):
        cmd = t; i += 1
        if cmd == 'z':
            cur['d'] += 'Z'; cx, cy = sx, sy; continue
    if cmd in 'Mm':
        x, y = num(), num()
        if cmd == 'm': x, y = cx + x, cy + y
        cx, cy, sx, sy = x, y, x, y
        cur = {'d': 'M%.2f %.2f' % (x, y), 'pts': [(x, y)]}; subs.append(cur)
        cmd = 'l' if cmd == 'm' else 'L'
    elif cmd == 'c':
        a = [num() for _ in range(6)]
        pts = [(cx + a[0], cy + a[1]), (cx + a[2], cy + a[3]), (cx + a[4], cy + a[5])]
        cur['d'] += 'C' + ' '.join('%.2f %.2f' % p for p in pts); cx, cy = pts[2]; cur['pts'] += pts
    elif cmd in 'lL':
        x, y = num(), num()
        if cmd == 'l': x, y = cx + x, cy + y
        cur['d'] += 'L%.2f %.2f' % (x, y); cx, cy = x, y; cur['pts'].append((x, y))
def bb(s):
    xs = [p[0] for p in s['pts']]; ys = [p[1] for p in s['pts']]
    return [min(xs), min(ys), max(xs), max(ys)]
for s in subs: s['bb'] = bb(s); s['area'] = (s['bb'][2] - s['bb'][0]) * (s['bb'][3] - s['bb'][1])
subs.sort(key=lambda s: -s['area'])
outer, holes = subs[0], subs[1:]
# centre: the hole whose box is most central and roughly square (the centre disc and its stamens are one hole)
ob = outer['bb']
c = ((ob[0] + ob[2]) / 2, None)
big = holes[0]['bb']
cxx, cyy = (big[0] + big[2]) / 2, (big[1] + big[3]) / 2
out = {'outer': outer['d'], 'holes': [h['d'] for h in holes], 'hb': [[round(v, 2) for v in h['bb']] for h in holes],
       'cx': round(cxx, 2), 'cy': round(cyy, 2), 'bbox': [round(v, 2) for v in ob]}
json.dump(out, open(os.path.join(HERE, 'blossom.json'), 'w'))
print(len(holes), 'holes; centre', out['cx'], out['cy'], 'outer', out['bbox'], 'biggest hole', [round(v, 1) for v in big])

# ---- the mon, rebuilt from the trace: the traced silhouette cut into five petals along the crest's radial gaps,
# the traced stamen dots, drawn stamen lines and the centre ring (too fine for potrace at this source size)
import math
CX, CY = 175.6, 111.57          # solved from the stamen dots (equal radius at -90 and 54 degrees)
dots = [((h[0] + h[2]) / 2, (h[1] + h[3]) / 2) for h in out['hb'] if (h[2] - h[0]) > 4 and (h[3] - h[1]) > 4]
GAP, FAR = 1.4, 80
def wedge(a1, a2):
    r = math.radians; b = (a1 + a2) / 2; half = r((a2 - a1) / 2)
    apex = (CX + (GAP / 2) / math.sin(half) * math.cos(r(b)), CY + (GAP / 2) / math.sin(half) * math.sin(r(b)))
    def edge(a, side):
        nx, ny = -math.sin(r(a)) * side, math.cos(r(a)) * side
        return (CX + FAR * math.cos(r(a)) + GAP / 2 * nx, CY + FAR * math.sin(r(a)) + GAP / 2 * ny)
    pts = [apex, edge(a1, 1), (CX + FAR * 1.4 * math.cos(r(b)), CY + FAR * 1.4 * math.sin(r(b))), edge(a2, -1)]
    return ' '.join('%.2f,%.2f' % p for p in pts)
wedges = [wedge(-126 + 72 * k, -54 + 72 * k) for k in range(5)]
mon = {'outer': out['outer'], 'cx': CX, 'cy': CY, 'wedges': wedges, 'dots': [[round(x, 2), round(y, 2)] for x, y in dots],
       'ring': 7.0, 'disc': 5.1, 'dot': 2.5, 'line': .75, 'bbox': out['bbox']}
json.dump(mon, open(os.path.join(HERE, 'blossom.json'), 'w'))

def mon_svg(fg='#6E021B', bg='#FFE8EC', pid='m'):
    s = ['<defs>'] + ['<clipPath id="%s%d"><polygon points="%s"/></clipPath>' % (pid, k, w) for k, w in enumerate(wedges)] + ['</defs>']
    s += ['<path clip-path="url(#%s%d)" fill="%s" d="%s"/>' % (pid, k, fg, out['outer']) for k in range(5)]
    for x, y in dots:
        a = math.atan2(y - CY, x - CX)
        s.append('<line x1="%.2f" y1="%.2f" x2="%.2f" y2="%.2f" stroke="%s" stroke-width=".75" stroke-linecap="round"/>' % (CX + 7 * math.cos(a), CY + 7 * math.sin(a), x, y, bg))
        s.append('<circle cx="%.2f" cy="%.2f" r="2.5" fill="%s"/>' % (x, y, bg))
    s.append('<circle cx="%.2f" cy="%.2f" r="7" fill="%s"/><circle cx="%.2f" cy="%.2f" r="5.1" fill="%s"/>' % (CX, CY, bg, CX, CY, fg))
    return ''.join(s)
media = os.path.join(os.path.dirname(HERE), 'media')
bb = out['bbox']; pad = 2
vb = '%.2f %.2f %.2f %.2f' % (bb[0] - pad, bb[1] - pad, bb[2] - bb[0] + 2 * pad, bb[3] - bb[1] + 2 * pad)
open(os.path.join(media, 'mon.svg'), 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">%s</svg>' % (vb, mon_svg()))
open(os.path.join(media, 'mon-light.svg'), 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">%s</svg>' % (vb, mon_svg('#FFE8EC', '#6E021B', 'l')))
word = ''.join('<path fill="#6E021B" d="%s"/>' % p['d'] for p in P['parts'] if p['id'] != 'p0')
wordl = ''.join('<path fill="#FFE8EC" d="%s"/>' % p['d'] for p in P['parts'] if p['id'] != 'p0')
V = ' '.join(map(str, P['viewBox']))
open(os.path.join(media, 'lockup.svg'), 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">%s%s</svg>' % (V, mon_svg(pid='k'), word))
open(os.path.join(media, 'lockup-light.svg'), 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">%s%s</svg>' % (V, mon_svg('#FFE8EC', '#6E021B', 'q'), wordl))
# nav: mon + Mitsuko on one line
wb = [1e9, 1e9, -1e9, -1e9]
for p in P['parts']:
    if p['group'] == 'line1':
        b = p['bbox']; wb = [min(wb[0], b[0]), min(wb[1], b[1]), max(wb[2], b[2]), max(wb[3], b[3])]
sc = (wb[3] - wb[1]) / (bb[3] - bb[1]) * 1.2
mw = (bb[2] - bb[0]) * sc
x0 = wb[0] - mw - 8
tx = x0 - bb[0] * sc; ty = (wb[1] + wb[3]) / 2 - (bb[3] - bb[1]) * sc / 2 - bb[1] * sc
top = (wb[1] + wb[3]) / 2 - (bb[3] - bb[1]) * sc / 2 - 1; hgt = (bb[3] - bb[1]) * sc + 2
navw = ''.join('<path fill="#6E021B" d="%s"/>' % p['d'] for p in P['parts'] if p['group'] == 'line1')
open(os.path.join(media, 'nav.svg'), 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%.2f %.2f %.2f %.2f"><g transform="translate(%.2f %.2f) scale(%.4f)">%s</g>%s</svg>' % (x0 - 1, top, wb[2] - x0 + 2, hgt, tx, ty, sc, mon_svg(pid='n'), navw))
print('mon:', len(dots), 'dots; wrote media/mon.svg, mon-light.svg, lockup.svg, lockup-light.svg, nav.svg')
