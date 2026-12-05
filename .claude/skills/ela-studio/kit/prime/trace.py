"""Generic logo tracer: one image in, separately animatable SVG parts out.

  /usr/bin/python3 -I trace.py <logo.png|jpg> <outdir> [--spec spec.json] [--mode both|components|colors]
                               [--k N] [--scale N] [--min-area PX] [--crop x0,y0,x1,y1] [--bg auto|#hex] [--alphamax 1.0]

Writes <outdir>/parts.json  {viewBox:[x,y,w,h], source, scale, parts:[{id, d, fill, bbox:[x0,y0,x1,y1], group, area}]}
       <outdir>/preview.png every traced outline drawn over the faded source, with its bbox and id (LOOK AT IT)
       <outdir>/preview.svg the traced logo itself
Coordinates are source-image pixels (after --crop), so bboxes in the spec can be read straight off the source.

How it splits:
  1. small sources are upscaled 2-8x (Lanczos, premultiplied alpha) so potrace has smooth edges to follow
  2. ink = alpha (transparent PNG) or distance from the border colour (flat background), lightly smoothed
  3. colours: k-means on solid ink pixels, near-duplicate clusters merged, specks dropped (--k fixes the count)
  4. mode 'colors' = one part per colour; 'components' = one part per connected shape; 'both' (default) = shapes within each colour
  5. dots (i, j, umlauts) are merged into the letter under them; parts sorted into lines (top to bottom) then left to right,
     ids p0, p1 ... and group 'line0', 'line1' ...
Spec (JSON, applied in this order, ids as printed by the previous run):
  {"mode": "both", "k": 3, "scale": 4, "minArea": 6, "crop": [x0,y0,x1,y1], "dots": true,
   "split":  [{"from": "p2", "bbox": [x0,y0,x1,y1], "id": "tail"}],      pixels of p2 inside the box become a new part
   "merge":  [{"ids": ["p3", "p4"], "id": "ring"}],
   "drop":   ["p9"],
   "rename": {"p0": "R", "p1": "I"},
   "fills":  {"ring": "#DE3915"},                                        exact brand colours win over sampled ones
   "groups": {"letters": ["R", "I"], "mark": ["ring"]},
   "order":  ["ring", "R", "I"]}                                         optional final order (others follow)
Needs: potrace CLI, Pillow, numpy, scipy (setup: apt-get install -y potrace && pip install pillow numpy scipy)."""
import os, sys, json, re, subprocess, tempfile, argparse, colorsys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
from svgpath import flatten, svg as svg_doc

ap = argparse.ArgumentParser()
ap.add_argument('image'); ap.add_argument('outdir')
ap.add_argument('--spec'); ap.add_argument('--mode'); ap.add_argument('--k', type=int); ap.add_argument('--scale', type=int)
ap.add_argument('--min-area', type=float); ap.add_argument('--crop'); ap.add_argument('--bg'); ap.add_argument('--alphamax', type=float)
A = ap.parse_args()
spec = json.load(open(A.spec)) if A.spec else {}
opt = lambda k, cli, d: cli if cli is not None else spec.get(k, d)
mode = opt('mode', A.mode, 'both')
os.makedirs(A.outdir, exist_ok=True)

# ---- load, crop, upscale
src = Image.open(A.image).convert('RGBA')
crop = opt('crop', [float(v) for v in A.crop.split(',')] if A.crop else None, None)
if crop:
    src = src.crop(tuple(int(round(v)) for v in crop))
W0, H0 = src.size
K = opt('scale', A.scale, None) or max(1, min(8, int(np.ceil(1400 / max(W0, H0)))))
big = src.convert('RGBa').resize((W0 * K, H0 * K), Image.LANCZOS).convert('RGBA') if K > 1 else src
a = np.asarray(big).astype(np.float32)
rgb, alpha = a[..., :3], a[..., 3] / 255
H, W = alpha.shape

# ---- ink weight: alpha, or distance from the border colour
border = np.concatenate([alpha[0], alpha[-1], alpha[:, 0], alpha[:, -1]])
bgarg = opt('bg', A.bg, 'auto')
if bgarg == 'auto' and border.min() < .9:
    ink, bg = alpha, None
else:
    edge = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    bg = np.median(edge, 0) if bgarg == 'auto' else np.array([int(bgarg.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)], np.float32)
    dist = np.sqrt(((rgb - bg) ** 2).sum(-1))
    ink = np.clip((dist - 24) / 70, 0, 1) * alpha
mask = nd.gaussian_filter(ink, .35 * K) > .5

# ---- colours: k-means on solid pixels, merge near clusters, drop specks
solid = rgb[(ink > .92) & mask]
if len(solid) == 0:
    sys.exit('no ink found: try --bg #hex or --crop')
rs = np.random.default_rng(1)
samp = solid[rs.choice(len(solid), min(len(solid), 30000), replace=False)]
kk = opt('k', A.k, None)
C = samp[[0]]
for _ in range((kk or 6) - 1):  # k-means++ seeding
    d = ((samp[:, None] - C[None]) ** 2).sum(-1).min(1)
    if d.sum() == 0:
        break
    C = np.vstack([C, samp[rs.choice(len(samp), p=d / d.sum())]])
for _ in range(25):
    lab = ((samp[:, None] - C[None]) ** 2).sum(-1).argmin(1)
    C = np.array([samp[lab == j].mean(0) if (lab == j).any() else C[j] for j in range(len(C))])
if not kk:
    while True:
        lab = ((samp[:, None] - C[None]) ** 2).sum(-1).argmin(1)
        share = np.bincount(lab, minlength=len(C)) / len(samp)
        dd = np.sqrt(((C[:, None] - C[None]) ** 2).sum(-1)) + np.eye(len(C)) * 1e9
        i, j = np.unravel_index(dd.argmin(), dd.shape)
        if dd[i, j] < 48:
            C[i] = (C[i] * share[i] + C[j] * share[j]) / max(share[i] + share[j], 1e-9); C = np.delete(C, j, 0); continue
        if share.min() < .004 and len(C) > 1:
            C = np.delete(C, share.argmin(), 0); continue
        break
hexc = ['#%02X%02X%02X' % tuple(int(round(v)) for v in c) for c in C]
cl = np.full((H, W), -1, np.int16)
ys, xs = np.nonzero(mask)
px = rgb[ys, xs]
best = np.zeros(len(px), np.int16); bd = np.full(len(px), np.inf)
for j, c in enumerate(C):
    d = ((px - c) ** 2).sum(-1); m = d < bd; best[m] = j; bd[m] = d[m]
cl[ys, xs] = best
print('scale %dx  colours %s' % (K, ' '.join(hexc)))

# ---- parts
min_area = opt('minArea', A.min_area, None)
if min_area is None:
    min_area = max(4.0, mask.sum() / K / K * .0004)
st8 = np.ones((3, 3), bool)
parts = []


def add(m, col):
    area = m.sum() / K / K
    if area < min_area:
        return
    yy, xx = np.nonzero(m)
    parts.append({'m': m, 'fill': hexc[col], 'col': col, 'area': area,
                  'box': [xx.min() / K, yy.min() / K, (xx.max() + 1) / K, (yy.max() + 1) / K]})


for j in range(len(C)):
    cm = cl == j
    if K >= 3:
        cm = nd.binary_opening(cm, iterations=1)  # drop anti-alias fringes of other colours
    if mode == 'colors':
        add(cm, j); continue
    if mode == 'components':
        continue
    lab, n = nd.label(cm, st8)
    for s in range(1, n + 1):
        add(lab == s, j)
if mode == 'components':
    lab, n = nd.label(mask, st8)
    for s in range(1, n + 1):
        m = lab == s
        add(m, int(np.bincount(cl[m][cl[m] >= 0], minlength=len(C)).argmax()))

# dots: a small shape sitting right above a bigger one of the same colour joins it (i, j, umlauts)
if spec.get('dots', True) and mode != 'colors' and len(parts) > 2:
    med = float(np.median([p['area'] for p in parts]))
    for p in sorted(parts, key=lambda p: p['area']):
        if p['area'] > .3 * med or p.get('gone'):
            continue
        cx, h = (p['box'][0] + p['box'][2]) / 2, p['box'][3] - p['box'][1]
        for q in parts:
            if q is p or q.get('gone') or q['col'] != p['col'] or q['area'] < 2 * p['area']:
                continue
            qw, qh = q['box'][2] - q['box'][0], q['box'][3] - q['box'][1]
            if q['box'][0] - .15 * qw <= cx <= q['box'][2] + .15 * qw and 0 <= q['box'][1] - p['box'][3] <= max(h * 1.5, qh * .35):
                q['m'] = q['m'] | p['m']; q['area'] += p['area']; p['gone'] = True
                q['box'] = [min(q['box'][0], p['box'][0]), min(q['box'][1], p['box'][1]), max(q['box'][2], p['box'][2]), max(q['box'][3], p['box'][3])]
                break
    parts = [p for p in parts if not p.get('gone')]

# lines: seeded by the smaller shapes (letters), so a tall mark joins the line it sits beside instead of swallowing every line
lines = []
for p in sorted(parts, key=lambda p: p['box'][3] - p['box'][1]):
    h, c = p['box'][3] - p['box'][1], (p['box'][1] + p['box'][3]) / 2
    for L in lines:
        if abs(c - L['c']) < .5 * min(h, L['h']):
            L['p'].append(p); break
    else:
        lines.append({'c': c, 'h': h, 'p': [p]})
lines.sort(key=lambda L: min(p['box'][1] for p in L['p']))
parts = []
for li, L in enumerate(lines):
    for p in sorted(L['p'], key=lambda p: p['box'][0]):
        p['group'] = 'line%d' % li; parts.append(p)
for i, p in enumerate(parts):
    p['id'] = 'p%d' % i


# ---- spec edits
def byid(i):
    for p in parts:
        if p['id'] == i:
            return p
    sys.exit('spec: no part %r (ids: %s)' % (i, ' '.join(p['id'] for p in parts)))


def rebox(p):
    yy, xx = np.nonzero(p['m'])
    p['box'] = [xx.min() / K, yy.min() / K, (xx.max() + 1) / K, (yy.max() + 1) / K]; p['area'] = p['m'].sum() / K / K


for s in spec.get('split', []):
    p = byid(s['from']); x0, y0, x1, y1 = [int(round(v * K)) for v in s['bbox']]
    box = np.zeros_like(p['m']); box[y0:y1, x0:x1] = True
    q = dict(p, m=p['m'] & box, id=s['id'])
    if not q['m'].any():  # nothing of that part inside the box: skip it (a later drop/group of the id is skipped too)
        print('spec: split %s from %s is empty, skipped' % (s['id'], s['from'])); continue
    p['m'] = p['m'] & ~box
    if p['m'].any(): rebox(p)
    rebox(q); parts.insert(next(k for k, x in enumerate(parts) if x is p) + 1, q)
for s in spec.get('merge', []):
    ps = [byid(i) for i in s['ids']]
    for q in ps[1:]:
        ps[0]['m'] = ps[0]['m'] | q['m']; parts[:] = [x for x in parts if x is not q]  # by identity: dicts hold numpy masks
    ps[0]['id'] = s.get('id', ps[0]['id']); rebox(ps[0])
for i in spec.get('drop', []):
    d = byid(i); parts[:] = [x for x in parts if x is not d]
for o, n in spec.get('rename', {}).items():
    byid(o)['id'] = n
for i, f in spec.get('fills', {}).items():
    byid(i)['fill'] = f
for g, ids in spec.get('groups', {}).items():
    for i in ids:
        if any(p['id'] == i for p in parts):  # ids of skipped (empty) splits are left out quietly
            byid(i)['group'] = g
if spec.get('order'):
    first = [byid(i) for i in spec['order']]
    parts = first + [p for p in parts if not any(p is f for f in first)]

# ---- potrace each part, coordinates back to source pixels
tmp = tempfile.mkdtemp()
am = opt('alphamax', A.alphamax, 1.0)


def trace(m):
    yy, xx = np.nonzero(m)
    y0, y1, x0, x1 = max(0, yy.min() - 4), yy.max() + 5, max(0, xx.min() - 4), xx.max() + 5
    Image.fromarray(~m[y0:y1, x0:x1]).save(tmp + '/c.pbm')
    subprocess.run(['potrace', tmp + '/c.pbm', '-s', '-a', str(am), '-O', '0.4', '-t', str(max(2, int(1.5 * K * K))), '-o', tmp + '/c.svg'], check=True)
    s = open(tmp + '/c.svg').read()
    tx, ty, sx, sy = map(float, re.search(r'translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)', s).groups())
    out = []
    for d in re.findall(r'<path d="([^"]+)"', s):
        o, pair, cmd = [], [], None
        for tok in re.findall(r'[a-zA-Z]|-?[\d.]+', d):
            if tok.isalpha():
                cmd = tok; o.append(tok); pair = []; continue
            pair.append(float(tok))
            if len(pair) == 2:  # relative pairs only scale, absolute ones also move by the crop + potrace translate
                x, y = pair
                X, Y = (sx * x / K, sy * y / K) if cmd.islower() else ((tx + sx * x + x0) / K, (ty + sy * y + y0) / K)
                o.append('%.2f %.2f' % (X, Y)); pair = []
        out.append(' '.join(o))
    return re.sub(r' ?([a-zA-Z]) ?', r'\1', ' '.join(out))


for p in parts:
    p['d'] = trace(p['m'])

# ---- write
bx = np.array([p['box'] for p in parts])
pad = max(bx[:, 2].max() - bx[:, 0].min(), bx[:, 3].max() - bx[:, 1].min()) * .02
vb = [round(float(bx[:, 0].min() - pad), 2), round(float(bx[:, 1].min() - pad), 2)]
vb += [round(float(bx[:, 2].max() + pad) - vb[0], 2), round(float(bx[:, 3].max() + pad) - vb[1], 2)]
out = {'viewBox': vb, 'source': os.path.basename(A.image), 'scale': K,
       'parts': [{'id': p['id'], 'd': p['d'], 'fill': p['fill'], 'bbox': [round(float(v), 2) for v in p['box']],
                  'group': p['group'], 'area': round(float(p['area']), 1)} for p in parts]}
json.dump(out, open(os.path.join(A.outdir, 'parts.json'), 'w'), indent=1)
open(os.path.join(A.outdir, 'preview.svg'), 'w').write(svg_doc(out['parts'], vb))

# preview: faded source, every traced outline in its own hue, bbox and id
Z = max(1, int(np.ceil(1100 / max(W0, H0))))
pv = Image.new('RGB', (W0 * Z, H0 * Z), (255, 255, 255))
pv.paste(Image.blend(Image.new('RGB', src.size, (255, 255, 255)), Image.alpha_composite(Image.new('RGBA', src.size, (235, 235, 235, 255)), src).convert('RGB'), .35).resize(pv.size))
dr = ImageDraw.Draw(pv)
try:
    font = ImageFont.truetype('DejaVuSans-Bold.ttf', 15)
except OSError:
    font = ImageFont.load_default()
for i, p in enumerate(out['parts']):
    col = tuple(int(v * 255) for v in colorsys.hsv_to_rgb((i * .618) % 1, .85, .8))
    for sub in flatten(p['d']):
        dr.line([(x * Z, y * Z) for x, y in sub], fill=col, width=2)
    x0, y0, x1, y1 = [v * Z for v in p['bbox']]
    dr.rectangle([x0, y0, x1, y1], outline=col, width=1)
    tw = dr.textlength(p['id'], font=font)
    ty = y0 - 18 if y0 > 18 else y1 + 2
    dr.rectangle([x0, ty, x0 + tw + 6, ty + 17], fill=col)
    dr.text((x0 + 3, ty + 1), p['id'], fill=(255, 255, 255), font=font)
pv.save(os.path.join(A.outdir, 'preview.png'))
print('%d parts -> %s/parts.json (viewBox %s)' % (len(parts), A.outdir, vb))
for p in out['parts']:
    print('  %-10s %-7s %-6s bbox %s area %s' % (p['id'], p['fill'], p['group'], p['bbox'], p['area']))
print('look at', os.path.join(A.outdir, 'preview.png'))
