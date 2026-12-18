"""Traces the Raouche logo into its four parts for the opening and the nav logo -> parts.json
(+ logo-traced.svg preview, bands-preview.png).

Source: srcimg/logo-raouchecafe-com.png, the 1080x459 transparent PNG logo their own site uses
(static-content.owner.com/e5a6a6cb-d187-47b5-b37d-c1ed0f19a262, the "logo" in raouchecafe.com's JSON-LD).
Run: /usr/bin/python3 -I trace.py

Parts (connected components of the alpha mask):
  arabic  the four letter bodies of the Arabic name plus its five dots (top centre)
  script  the "Raouche" script: R with its top swash and the underline swash, "aou", "che"
  cedar   the cedar (one brush shape with slits)
  mc      "Mediterranean Cuisine", one path per letter, i dots joined to their stems

For the drawing animation each of arabic / script / cedar also gets "bands": the shape split by geodesic
distance through the ink from a start point (an ink-flood), so revealing the bands in order looks like the
pen (or the tree) running along the strokes. The script floods from the start of the R's top swash, then
"aou", then "che", the Arabic floods right to left from the top of the alif, the cedar grows from its trunk
foot up and out into the branches. Bands are traced coarse and dilated: they are only used as a mask over
the precise shape, so their edges never show."""
import os, json, subprocess, tempfile, re
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage.graph import MCP_Geometric

D = os.path.dirname(os.path.abspath(__file__)) + '/'
K = 4
src = Image.open(D + 'srcimg/logo-raouchecafe-com.png').convert('RGBA')
W0, H0 = src.size
alpha = np.asarray(src.resize((W0 * K, H0 * K), Image.LANCZOS))[..., 3].astype(float) / 255
ink = nd.gaussian_filter(alpha, .3 * K) > .5
lab0 = np.asarray(src)[..., 3] > 127
lab, n = nd.label(lab0)
objs = nd.find_objects(lab)
H, W = ink.shape
tmp = tempfile.mkdtemp()


def comp_box(i):
    s = objs[i - 1]
    return s[1].start, s[0].start, s[1].stop, s[0].stop  # x0 y0 x1 y1 (source px)


# assign every component to a part by position
groups = {'arabic': [], 'arabic_dots': [], 'script': [], 'cedar': [], 'mc': []}
for i in range(1, n + 1):
    x0, y0, x1, y1 = comp_box(i)
    area = (lab == i).sum()
    if area < 30:
        continue
    if y0 >= 385:
        groups['mc'].append(i)
    elif x0 >= 780 and area > 20000:
        groups['cedar'].append(i)
    elif y1 <= 185 and x0 >= 425 and x1 <= 710:
        (groups['arabic_dots'] if area < 300 else groups['arabic']).append(i)
    else:
        groups['script'].append(i)
print({k: v for k, v in groups.items()})


def big_mask(ids):
    m = np.isin(lab, ids).astype(np.uint8) * 255
    big = np.asarray(Image.fromarray(m).resize((W0 * K, H0 * K), Image.NEAREST)) > 0
    # the precise ink, restricted to the dilated component area
    return ink & nd.binary_dilation(big, iterations=2 * K)


def trace(mask, t=4, alpha=1.0, opt='0.3'):
    if not mask.any():
        return ''
    ys, xs = np.nonzero(mask)
    y0, y1, x0, x1 = max(ys.min() - 4, 0), ys.max() + 5, max(xs.min() - 4, 0), xs.max() + 5
    sub = mask[y0:y1, x0:x1]
    Image.fromarray(((~sub) * 255).astype(np.uint8)).save(tmp + '/c.pbm')
    subprocess.run(['potrace', tmp + '/c.pbm', '-s', '-a', str(alpha), '-O', opt, '-t', str(t), '-o', tmp + '/c.svg'], check=True)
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
                o.append('%.1f %.1f' % (X, Y)); pair = []
        out.append(' '.join(o))
    return ' '.join(out)


def flood(mask, seeds):
    """geodesic distance through the ink from the seed points (source px), in big px"""
    cost = np.where(mask, 1.0, 1e6)
    m = MCP_Geometric(cost)
    pts = []
    for sx, sy in seeds:
        # nearest ink pixel to the seed
        ys, xs = np.nonzero(mask)
        j = np.argmin((xs - sx * K) ** 2 + (ys - sy * K) ** 2)
        pts.append((ys[j], xs[j]))
    dist, _ = m.find_costs(pts)
    dist[~mask] = np.inf
    return dist


def bands_from(mask, t_field, nb):
    """split mask into nb bands of the time field (0..1), each dilated so neighbours overlap"""
    out = []
    edges = np.linspace(0, 1, nb + 1)
    for b in range(nb):
        sel = mask & (t_field >= edges[b]) & (t_field <= edges[b + 1] + 1e-6)
        if b == nb - 1:
            sel = mask & (t_field >= edges[b])
        sel = nd.binary_dilation(sel, iterations=3 * K // 2) & nd.binary_dilation(mask, iterations=2 * K)
        out.append(trace(sel, t=12, alpha=1.2, opt='1.0'))
    return out


def comp_masks(ids):
    return [(i, big_mask([i])) for i in ids]


parts = {}

# ---- script: R (+ swashes) from the swash tip, then aou, then che, overlapping in time
sc = sorted(groups['script'], key=lambda i: comp_box(i)[0])
scr_mask = big_mask(sc)
tf = np.full(ink.shape, np.inf)
windows = [(0.0, 0.62), (0.34, 0.74), (0.52, 1.0)]
for (i, m), (a, b) in zip(comp_masks(sc), windows):
    x0, y0, x1, y1 = comp_box(i)
    if i == sc[0]:
        seed = [(38, 91)]  # tip of the R's top swash
    else:
        ys, xs = np.nonzero(m)
        j = np.argmin(xs); seed = [(xs[j] / K, ys[j] / K)]
    dd = flood(m, seed)
    fin = np.isfinite(dd)
    tf[fin] = a + (b - a) * dd[fin] / dd[fin].max()
parts['script'] = {'d': trace(scr_mask), 'bands': bands_from(scr_mask, tf, 30)}

# ---- arabic: right to left. Each letter body floods from its top-right, letters in order from the right
ar = sorted(groups['arabic'], key=lambda i: -comp_box(i)[2])
ar_mask = big_mask(ar)
tf = np.full(ink.shape, np.inf)
na = len(ar)
for k, (i, m) in enumerate(comp_masks(ar)):
    ys, xs = np.nonzero(m)
    j = np.argmax(xs * 1.0 - ys * 0.6)  # top right of the letter
    dd = flood(m, [(xs[j] / K, ys[j] / K)])
    fin = np.isfinite(dd)
    a = k / na * .8; b = a + .35
    tf[fin] = np.minimum(1, a + (b - a) * dd[fin] / dd[fin].max())
parts['arabic'] = {'d': trace(ar_mask), 'bands': bands_from(ar_mask, tf, 16)}
dots = []
for i in sorted(groups['arabic_dots'], key=lambda i: -comp_box(i)[0]):
    x0, y0, x1, y1 = comp_box(i)
    dots.append({'d': trace(big_mask([i])), 'c': [round((x0 + x1) / 2, 1), round((y0 + y1) / 2, 1)]})
parts['arabic']['dots'] = dots

# ---- cedar: grows from the foot of the trunk
ce = groups['cedar']
ce_mask = big_mask(ce)
dd = flood(ce_mask, [(936, 404)])
fin = np.isfinite(dd)
tf = np.full(ink.shape, np.inf)
tf[fin] = (dd[fin] / dd[fin].max()) ** .9
parts['cedar'] = {'d': trace(ce_mask), 'bands': bands_from(ce_mask, tf, 18)}

# ---- Mediterranean Cuisine: letters; i dots join the stem below them
mc = groups['mc']
stems = [i for i in mc if (lab == i).sum() > 200 or comp_box(i)[3] - comp_box(i)[1] > 20]
dotsmc = [i for i in mc if i not in stems]
join = {i: [i] for i in stems}
for d_ in dotsmc:
    dx = (comp_box(d_)[0] + comp_box(d_)[2]) / 2
    best = min(stems, key=lambda s: abs((comp_box(s)[0] + comp_box(s)[2]) / 2 - dx))
    join[best].append(d_)
letters = []
for s in sorted(stems, key=lambda i: comp_box(i)[0]):
    ids = join[s]
    bx = [comp_box(i) for i in ids]
    box = [min(b[0] for b in bx), min(b[1] for b in bx), max(b[2] for b in bx), max(b[3] for b in bx)]
    letters.append({'d': trace(big_mask(ids)), 'box': box})
parts['mc'] = {'letters': letters}
print('mc letters', len(letters))

vb = [8, 2, 1072, 456]
json.dump({'vb': vb, 'parts': parts}, open(D + 'parts.json', 'w'))

svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="%g %g %g %g" width="%g" height="%g">' % (vb[0], vb[1], vb[2] - vb[0], vb[3] - vb[1], (vb[2] - vb[0]) * 1.5, (vb[3] - vb[1]) * 1.5),
       '<rect x="0" y="0" width="1100" height="470" fill="#fff"/>']
for k in ('arabic', 'script', 'cedar'):
    svg.append('<path fill="#111" d="%s"/>' % parts[k]['d'])
svg += ['<path fill="#111" d="%s"/>' % d['d'] for d in parts['arabic']['dots']]
svg += ['<path fill="#111" d="%s"/>' % l['d'] for l in letters]
svg.append('</svg>')
open(D + 'logo-traced.svg', 'w').write('\n'.join(svg))

# bands preview: colour by band index
cols = []
svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="%g %g %g %g" width="%g" height="%g">' % (vb[0], vb[1], vb[2] - vb[0], vb[3] - vb[1], (vb[2] - vb[0]) * 1.5, (vb[3] - vb[1]) * 1.5),
       '<rect x="0" y="0" width="1100" height="470" fill="#fff"/>']
for k in ('arabic', 'script', 'cedar'):
    nb = len(parts[k]['bands'])
    for b, d in enumerate(parts[k]['bands']):
        h = int(300 * b / max(1, nb - 1))
        svg.append('<path fill="hsl(%d,80%%,50%%)" opacity=".55" d="%s"/>' % (h, d))
    svg.append('<path fill="none" stroke="#000" stroke-width=".6" d="%s"/>' % parts[k]['d'])
svg.append('</svg>')
open(D + 'bands-preview.svg', 'w').write('\n'.join(svg))
print('sizes', {k: len(json.dumps(v)) for k, v in parts.items()})
