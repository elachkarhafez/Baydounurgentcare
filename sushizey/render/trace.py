"""Traces the Sushi ZeY logo into separate parts for the opening and the live logo -> parts.json
(+ logo-traced.svg preview).

Source: srcimg/logo-sushi-from-sushizey-com.png, the 290x96 transparent PNG logo on their own site
(sushizey.com/images/logo-sushi.png). It is the same lockup as the Instagram profile picture
(srcimg/ig-avatar-150.jpg) but sharper and without JPEG noise. Colours are taken from the current
Instagram avatar, not the older site PNG (see the header of ../index.html).
Run: /usr/bin/python3 -I trace.py

1. Upscale 8x (Lanczos) onto white.
2. The ring and the centre dot are fitted, not traced: centre and radii from the red and green masks,
   so the ring can be drawn as one clean stroke and the dot can be lit as a circle.
3. The black lettering is split into its two lines (SUSHI / ZEY), each letter is a connected
   component, smoothed a touch and potraced on its own. Coordinates are in source pixels."""
import os, json, subprocess, tempfile, re
import numpy as np
from PIL import Image
from scipy import ndimage as nd

D = os.path.dirname(os.path.abspath(__file__)) + '/'
K = 8
src = Image.open(D + 'srcimg/logo-sushi-from-sushizey-com.png').convert('RGBA')
W0, H0 = src.size
big = src.resize((W0 * K, H0 * K), Image.LANCZOS)
bg = Image.new('RGBA', big.size, (255, 255, 255, 255)); bg.alpha_composite(big)
a = np.asarray(bg.convert('RGB')).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
H, W = r.shape
yy, xx = (np.mgrid[0:H, 0:W] + .5) / K

red = (r > 150) & (g < 150) & (b < 140) & (r - g > 70)
green = (g > r + 40) & (g > b + 15)
dark = a.max(-1) < 110

# ring: centroid of the red mask, inner/outer radius from the radial profile
# the PNG clips the ring's outer edge at the left and bottom, so fit on the hole (always complete)
hole = nd.binary_fill_holes(red) & ~red
cy, cx = [float(v) / K for v in nd.center_of_mass(hole)]
r_in = float(np.sqrt(hole.sum() / np.pi) / K)
# ring width measured along the unclipped top-right quadrant
rr = np.hypot(xx - cx, yy - cy)
quad = red & (xx > cx) & (yy < cy)
r_out = float(np.percentile(rr[quad], 99.5))
ring = {'cx': round(cx, 2), 'cy': round(cy, 2), 'r': round((r_in + r_out) / 2, 2), 'w': round(r_out - r_in, 2)}
gy, gx = [float(v) / K for v in nd.center_of_mass(green)]
dot = {'cx': round(gx, 2), 'cy': round(gy, 2), 'r': round(float(np.sqrt(green.sum() / np.pi) / K), 2)}
print('ring', ring, 'dot', dot)

tmp = tempfile.mkdtemp()


def trace(mask, t=6, alpha=1.0):
    ys, xs = np.nonzero(mask)
    y0, y1, x0, x1 = ys.min() - 4, ys.max() + 5, xs.min() - 4, xs.max() + 5
    sub = mask[y0:y1, x0:x1]
    Image.fromarray(((~sub) * 255).astype(np.uint8)).save(tmp + '/c.pbm')
    subprocess.run(['potrace', tmp + '/c.pbm', '-s', '-a', str(alpha), '-O', '0.4', '-t', str(t), '-o', tmp + '/c.svg'], check=True)
    s = open(tmp + '/c.svg').read()
    tx, ty, sx, sy = map(float, re.search(r'translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)', s).groups())
    out = []
    for d in re.findall(r'<path d="([^"]+)"', s):
        o, pair, cmd = [], [], None
        for tok in re.findall(r'[a-zA-Z]|-?[\d.]+', d):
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


ink = dark & (xx > ring['cx'] + ring['r'] + ring['w'])
ink = nd.gaussian_filter(ink.astype(float), .35 * K) > .5
rows = np.nonzero(ink.any(1))[0]
gap = int(np.argmax(np.diff(rows)))
lines = [(rows[0], rows[gap] + 1), (rows[gap + 1], rows[-1] + 1)]
letters = []
for li, (y0, y1), word in zip(range(2), lines, ['SUSHI', 'ZEY']):
    band = np.zeros_like(ink); band[y0:y1] = ink[y0:y1]
    lab, n = nd.label(band)
    cs = []
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() / K / K < 4:
            continue
        xs = np.nonzero(m.any(0))[0]
        cs.append((xs.mean(), m))
    cs.sort(key=lambda c: c[0])
    assert len(cs) == len(word), (word, len(cs))
    for ch, (_, m) in zip(word, cs):
        ys, xs = np.nonzero(m)
        letters.append({'k': '%s%d' % (ch, len(letters)), 'ch': ch, 'line': li, 'd': trace(m),
                        'box': [round(xs.min() / K, 2), round(ys.min() / K, 2), round((xs.max() + 1) / K, 2), round((ys.max() + 1) / K, 2)]})

x0 = ring['cx'] - ring['r'] - ring['w'] / 2 - 2
x1 = max(l['box'][2] for l in letters) + 2
y0 = ring['cy'] - ring['r'] - ring['w'] / 2 - 2
y1 = ring['cy'] + ring['r'] + ring['w'] / 2 + 2
vb = [round(float(v), 2) for v in (x0, y0, x1, y1)]
json.dump({'ring': ring, 'dot': dot, 'letters': letters, 'vb': vb}, open(D + 'parts.json', 'w'), indent=1)
svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="%g %g %g %g" width="%g" height="%g">' % (vb[0], vb[1], vb[2] - vb[0], vb[3] - vb[1], (vb[2] - vb[0]) * 6, (vb[3] - vb[1]) * 6),
       '<rect x="-50" y="-50" width="500" height="300" fill="#fff"/>',
       '<circle cx="%g" cy="%g" r="%g" fill="none" stroke="#DE3915" stroke-width="%g"/>' % (ring['cx'], ring['cy'], ring['r'], ring['w']),
       '<circle cx="%g" cy="%g" r="%g" fill="#198F25"/>' % (dot['cx'], dot['cy'], dot['r'])]
svg += ['<path fill="#050505" d="%s"/>' % l['d'] for l in letters]
svg.append('</svg>')
open(D + 'logo-traced.svg', 'w').write('\n'.join(svg))
print('letters', [l['k'] for l in letters], 'vb', vb)
