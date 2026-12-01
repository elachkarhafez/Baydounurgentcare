"""Traces the Tuum wordmark into separate SVG parts for the opening and the live sign -> parts.json
(+ logo-traced.svg preview).

Source: srcimg/ig-teaser-logo-DYvntJFjNM8.jpg, slide 1 of their 'Summer 2026' teaser carousel (1080px, the
orange wordmark flat on their navy). It is the cleanest copy of the logo they have posted; the profile picture
is 150px and the sign is only ever shot at an angle.
Run: /usr/bin/python3 -I trace.py

1. Upscale 4x (Lanczos), measure how far each pixel sits from the navy towards the orange, threshold at half.
2. Connected parts: the three diamond dots over the T, the T, and 'uum' as one shape (the letters touch at
   hairlines). 'uum' is cut at the two hairline joins (x 480 and 666 in source px, the columns with the least
   ink) into u1, u2, m.
3. Each part is potraced on its own. Coordinates stay in source pixels."""
import os, json, subprocess, tempfile, re
import numpy as np
from PIL import Image
from scipy import ndimage as nd

D = os.path.dirname(os.path.abspath(__file__)) + '/'
K = 4
src = Image.open(D + 'srcimg/ig-teaser-logo-DYvntJFjNM8.jpg').convert('RGB')
W0, H0 = src.size
a = np.asarray(src.resize((W0 * K, H0 * K), Image.LANCZOS)).astype(float)
NAVY, ORG = np.array([42, 68, 105.]), np.array([241, 155, 32.])
d = ORG - NAVY
t = ((a - NAVY) @ d) / (d @ d)
ink = t > .5
tmp = tempfile.mkdtemp()


def trace(mask, tt=6, alpha=1.0):
    ys, xs = np.nonzero(mask)
    y0, y1, x0, x1 = ys.min() - 4, ys.max() + 5, xs.min() - 4, xs.max() + 5
    sub = mask[y0:y1, x0:x1]
    Image.fromarray(((~sub) * 255).astype(np.uint8)).save(tmp + '/c.pbm')
    subprocess.run(['potrace', tmp + '/c.pbm', '-s', '-a', str(alpha), '-O', '0.4', '-t', str(tt), '-o', tmp + '/c.svg'], check=True)
    s = open(tmp + '/c.svg').read()
    tx, ty, sx, sy = map(float, re.search(r'translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)', s).groups())
    out = []
    for dd in re.findall(r'<path d="([^"]+)"', s):
        o, pair, cmd = [], [], None
        for tok in re.findall(r'[a-zA-Z]|-?[\d.]+', dd):
            if tok.isalpha():
                cmd = tok; o.append(tok); pair = []; continue
            pair.append(float(tok))
            if len(pair) == 2:
                x, y = pair
                if cmd.islower():
                    X, Y = sx * x / K, sy * y / K
                else:
                    X, Y = (tx + sx * x + x0) / K, (ty + sy * y + y0) / K
                o.append('%.2f %.2f' % (X, Y)); pair = []
        out.append(' '.join(o))
    return ' '.join(out)


lab, n = nd.label(ink)
objs = []
for i, sl in enumerate(nd.find_objects(lab)):
    m = lab == i + 1
    area = m.sum() / K / K
    if area < 50:
        continue
    objs.append({'m': m, 'x0': sl[1].start / K, 'x1': sl[1].stop / K, 'y0': sl[0].start / K, 'y1': sl[0].stop / K, 'area': area})
objs.sort(key=lambda o: -o['area'])
uum, T = objs[0], objs[1]
dots = sorted(objs[2:5], key=lambda o: (o['y0'], o['x0']))  # top dot first, then left, right
parts = {}
for k, o in zip(['dot0', 'dot1', 'dot2'], dots):
    parts[k] = {'d': trace(o['m'], 2), 'box': [o['x0'], o['y0'], o['x1'], o['y1']]}
parts['T'] = {'d': trace(T['m']), 'box': [T['x0'], T['y0'], T['x1'], T['y1']]}
xx = np.arange(W0 * K)[None, :] / K
cuts = [uum['x0'] - 1, 480, 666, uum['x1'] + 1]
for k, (c0, c1) in zip(['u1', 'u2', 'm'], zip(cuts, cuts[1:])):
    m = uum['m'] & (xx >= c0) & (xx < c1)
    ys, xs = np.nonzero(m)
    parts[k] = {'d': trace(m), 'box': [xs.min() / K, ys.min() / K, (xs.max() + 1) / K, (ys.max() + 1) / K]}

x0 = min(p['box'][0] for p in parts.values()); y0 = min(p['box'][1] for p in parts.values())
x1 = max(p['box'][2] for p in parts.values()); y1 = max(p['box'][3] for p in parts.values())
vb = [x0, y0, x1, y1]
json.dump({'vb': vb, 'parts': parts, 'colors': {'orange': '#F19B20', 'navy': '#2A4469'}}, open(D + 'parts.json', 'w'), indent=1)
svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="%g %g %g %g">' % (x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 40),
       '<rect x="%g" y="%g" width="%g" height="%g" fill="#2A4469"/>' % (x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 40)]
cols = ['#F19B20', '#ffd08a', '#F19B20', '#ffffff', '#F19B20', '#ffd08a', '#ffffff']
for (k, p), c in zip(parts.items(), cols):
    svg.append('<path fill="%s" fill-rule="evenodd" d="%s"/>' % (c, p['d']))
svg.append('</svg>')
open(D + 'logo-traced.svg', 'w').write('\n'.join(svg))
print('vb', vb, {k: [round(v, 1) for v in p['box']] for k, p in parts.items()})
