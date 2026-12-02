"""Traces the CLV Auto Styling logo into separate SVG parts for the opening and the live badge -> parts.json
(+ logo-traced.svg preview, trace-debug.png).

Source: srcimg/reel-endcard-DgW7g7pARs3.png, the end card of their 'WINTER IS HERE' reel (frame at 24.9 s,
720x1280, the logo flat on black). It is the sharpest copy they have posted: the profile picture is 150 px.
Run: /usr/bin/python3 -I trace.py

1. Crop the logo (x 40-690, y 440-810), upscale 4x (Lanczos).
2. Masks: red = r well above g and b; bright = max channel over the black. Each mask is Gaussian-softened
   before the threshold so JPEG blocks don't trace as teeth.
3. Bands (crop px): car swoosh above y 146 plus the red tail that hangs down by the V, CLV 146-262,
   AUTO STYLING 268-320. The red underline glow is not traced (it's a light, drawn as a gradient).
4. Parts: swoosh red pieces (one path each, so they can streak on in turn), swoosh silver roof line,
   C, L, V, and the 11 letters of AUTO STYLING. potrace per part, coordinates in crop px."""
import os, json, subprocess, tempfile, re
import numpy as np
from PIL import Image
from scipy import ndimage as nd

D = os.path.dirname(os.path.abspath(__file__)) + '/'
K = 4
X0, Y0, X1, Y1 = 40, 440, 690, 810
src = Image.open(D + 'srcimg/reel-endcard-DgW7g7pARs3.png').convert('RGB').crop((X0, Y0, X1, Y1))
W0, H0 = src.size
a = np.asarray(src.resize((W0 * K, H0 * K), Image.LANCZOS)).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
mx = a.max(-1)
soft = lambda m, s=1.6: nd.gaussian_filter(m.astype(float), s) > .5
red = soft((r > 120) & (r > g * 1.7) & (r > b * 1.7))
bright = soft(mx > 58)
yy = np.arange(H0 * K)[:, None] / K + np.zeros((1, W0 * K))
xx = np.arange(W0 * K)[None, :] / K + np.zeros((H0 * K, 1))
tmp = tempfile.mkdtemp()


def trace(mask, tt=8, alpha=1.0):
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


def comps(mask, min_area=12):
    lab, n = nd.label(mask)
    out = []
    for i, sl in enumerate(nd.find_objects(lab)):
        m = lab == i + 1
        area = m.sum() / K / K
        if area < min_area:
            continue
        out.append({'m': m, 'x0': sl[1].start / K, 'x1': sl[1].stop / K, 'y0': sl[0].start / K, 'y1': sl[0].stop / K, 'area': area})
    return out


def box(m):
    ys, xs = np.nonzero(m)
    return [xs.min() / K, ys.min() / K, (xs.max() + 1) / K, (ys.max() + 1) / K]


parts = {}
# CLV: bright, not red, in the letter band; the three biggest pieces
clv_band = bright & ~red & (yy >= 144) & (yy < 264)
cl = sorted(comps(clv_band, 200), key=lambda o: -o['area'])[:3]
cl.sort(key=lambda o: o['x0'])
clv_mask = np.zeros_like(bright)
for k, o in zip('CLV', cl):
    parts[k] = {'d': trace(o['m']), 'box': box(o['m'])}
    clv_mask |= o['m']
# AUTO STYLING
as_band = bright & ~red & (yy >= 266) & (yy < 322)
al = sorted(comps(as_band, 15), key=lambda o: o['x0'])
print('AUTO STYLING comps', len(al), [round(o['x0']) for o in al])
for i, o in enumerate(al):
    parts['a%d' % i] = {'d': trace(o['m'], 4), 'box': box(o['m'])}
# swoosh: everything bright or red above the AUTO band that isn't CLV (the red tail hangs into the CLV band).
# Each piece is red or silver by its share of red pixels; the white-hot specks inside the red stay in their piece.
sw = (bright | red) & (yy < 262) & ~nd.binary_dilation(clv_mask, iterations=3)
sw = soft(sw, 3.2)
# the silver roof line: bright, not red, well away from red, above the CLV band
sil_m = soft(sw & ~nd.binary_dilation(red, iterations=6) & (yy < 140), 3.0)
sil_m = max(comps(sil_m, 120), key=lambda o: o['area'])['m']  # only the roof line; the other grey bits are glow
red_m = soft(sw & ~sil_m & nd.binary_dilation(red, iterations=2), 4.5)
ri = 0
for o in sorted(comps(red_m, 40), key=lambda o: o['x0']):
    parts['r%d' % ri] = {'d': trace(o['m'], 14, 1.15), 'box': box(o['m'])}; ri += 1
si = 0
for o in sorted(comps(sil_m, 120), key=lambda o: o['x0']):
    parts['s%d' % si] = {'d': trace(o['m'], 14, 1.15), 'box': box(o['m'])}; si += 1
print('swoosh', [(k, [round(v) for v in p['box']]) for k, p in parts.items() if k[0] in 'rs'])

x0 = min(p['box'][0] for p in parts.values()); y0 = min(p['box'][1] for p in parts.values())
x1 = max(p['box'][2] for p in parts.values()); y1 = max(p['box'][3] for p in parts.values())
vb = [float(x0), float(y0), float(x1), float(y1)]
json.dump({'vb': vb, 'src': [X0, Y0, X1, Y1], 'parts': parts,
           'colors': {'red': '#E3101C', 'chrome': '#D9DCE0', 'black': '#000000'}}, open(D + 'parts.json', 'w'), indent=1)
svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="%g %g %g %g">' % (x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 60),
       '<rect x="-100" y="-100" width="2000" height="2000" fill="#000"/>']
for k, p in parts.items():
    c = '#e3101c' if k[0] == 'r' else ('#9aa0a8' if k[0] == 's' else ('#dfe3e8' if k in 'CLV' else '#ffffff'))
    svg.append('<path fill="%s" fill-rule="evenodd" d="%s"/>' % (c, p['d']))
svg.append('</svg>')
open(D + 'logo-traced.svg', 'w').write('\n'.join(svg))
print('vb', [round(v, 1) for v in vb], 'parts', list(parts))
