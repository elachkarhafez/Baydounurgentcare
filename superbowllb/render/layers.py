"""SUPERBOWL logo -> render/parts.json, as three stacked layers the intro can move on their own.

Source: srcimg/logo-menu.png, their own vector logo rendered out of the PDF menu in their bio
(menu.omegasoftware.ca/omenuPDF/superbowl.pdf, page 1, top right). srcimg/logo-app.jpeg (superbowlgrill.com/logo.jpeg,
the same art as their Instagram picture) is the colour reference: red #B01E29.

The art is flat: a white tortilla chip with three red stripes, a white sticker over it, red letters cut into the sticker.
One flat trace would give a chip with a bite out of it and a sticker full of holes, so this builds three layer images
(same pixel grid) and runs kit/prime/trace.py on each:
  chip     the whole rounded triangle: its two visible edges are followed pixel for pixel, the corner the sticker hides
           is closed where those edges meet. Four pieces (body + the three slices of the tip).
  sticker  the white blob around the letters, solid.
  letters  S U P E R / B O W L, red, with their counters.
Run:  $HOME/.local/ela-py/bin/python -I layers.py     (cloud container: /usr/bin/python3 -I layers.py)"""
import os, sys, json, subprocess, tempfile
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import ConvexHull

HERE = os.path.dirname(os.path.abspath(__file__))
root = HERE
while not os.path.exists(os.path.join(root, '.claude/skills/ela-studio/kit/prime/trace.py')):
    root = os.path.dirname(root)
TRACE = os.path.join(root, '.claude/skills/ela-studio/kit/prime/trace.py')
K = 4
RED, WHITE = '#B01E29', '#FFFFFF'

src = Image.open(os.path.join(HERE, 'srcimg/logo-menu.png')).convert('RGB')
big = src.resize((src.width * K, src.height * K), Image.LANCZOS)
g = np.asarray(big).astype(np.float32)[..., 1]            # green: ~47 on the red, ~250 on the white
white = nd.gaussian_filter(g, 1.2) > 150
H, W = white.shape
lab, n = nd.label(~white)
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(edge))                              # the red field and the stripes that run out into it
letters = (~white) & ~bg
ll, ln = nd.label(letters)
sizes = nd.sum(letters, ll, range(1, ln + 1))
letters = np.isin(ll, [i + 1 for i, s in enumerate(sizes) if s > 900 * K * K])
solid = ~bg                                                # white art with the letters filled in
bl, bn = nd.label(solid)
bsz = nd.sum(solid, bl, range(1, bn + 1))
main = bl == (int(np.argmax(bsz)) + 1)
tips = solid & ~main & np.isin(bl, [i + 1 for i, s in enumerate(bsz) if s > 60 * K * K])
print('letters', int(nd.label(letters)[1]), 'tip slices', int(nd.label(tips)[1]))


def fit(pts):
    """robust line through points -> (point, unit direction)"""
    pts = np.asarray(pts, np.float64)
    for _ in range(6):
        c = pts.mean(0)
        d = np.linalg.svd(pts - c)[2][0]
        r = np.abs((pts - c) @ np.array([-d[1], d[0]]))
        keep = r <= max(1.5, np.percentile(r, 80))
        if keep.all():
            break
        pts = pts[keep]
    return c, d


def cross(a, b):
    (p, d), (q, e) = a, b
    t = np.linalg.solve(np.array([d, -e]).T, q - p)
    return p + d * t[0]


k = K
cols = lambda x0, x1: range(int(x0 * k), int(x1 * k), 3)
# top edge: first white pixel in each column, from the left end of the visible edge to just before the tip
top = fit([(x, np.argmax(solid[:, x])) for x in cols(300, 610) if solid[:, x].any()])
# right edge: last white pixel in each row, above and below the sticker
right = fit([(W - 1 - np.argmax(solid[y, ::-1]), y) for y in list(cols(160, 226)) + list(cols(556, 604))])
# lower left edge: last white pixel in each column, where the chip comes out from under the sticker
low = fit([(x, H - 1 - np.argmax(solid[::-1, x])) for x in cols(425, 530)])
vt, vb_, vl = cross(top, right), cross(right, low), cross(top, low)
print('vertices (source px): tip %s bottom %s hidden left %s' % tuple(np.round(v / k, 1) for v in (vt, vb_, vl)))


def radius(v, a, b):
    """corner radius at a visible vertex: how far the real corner sits back from where the edges meet"""
    u1, u2 = (a - v) / np.linalg.norm(a - v), (b - v) / np.linalg.norm(b - v)
    bis = (u1 + u2) / np.linalg.norm(u1 + u2)
    half = np.arccos(np.clip(u1 @ u2, -1, 1)) / 2
    t = 0
    while t < 200 * k and not solid[int(round(v[1] + bis[1] * t)), int(round(v[0] + bis[0] * t))]:
        t += 1
    return t / (1 / np.sin(half) - 1), bis, half


r_tip = radius(vt, vl, vb_)[0]
r_bot = radius(vb_, vt, vl)[0]
rc = (r_tip + r_bot) / 2
print('corner radius (source px): tip %.1f bottom %.1f' % (r_tip / k, r_bot / k))
u1, u2 = (vt - vl) / np.linalg.norm(vt - vl), (vb_ - vl) / np.linalg.norm(vb_ - vl)
bis = (u1 + u2) / np.linalg.norm(u1 + u2)
half = np.arccos(np.clip(u1 @ u2, -1, 1)) / 2
cc = vl + bis * rc / np.sin(half)                          # centre of the hidden corner's arc
ang = np.linspace(0, 2 * np.pi, 90)
arc = np.stack([cc[0] + rc * np.cos(ang), cc[1] + rc * np.sin(ang)], 1)

# the part of the chip you can see: white art away from the letters, plus the tip slices
near = nd.binary_dilation(letters, iterations=1) | (nd.distance_transform_edt(~letters) < 34 * k)
seen = (main & ~near) | tips
seen = nd.binary_opening(seen, iterations=2)
ys, xs = np.nonzero(seen & ~nd.binary_erosion(seen))
pts = np.concatenate([np.stack([xs, ys], 1)[::7], arc])
hull = pts[ConvexHull(pts).vertices]
tri = Image.new('1', (W, H), 0)
ImageDraw.Draw(tri).polygon([tuple(p) for p in hull], fill=1)
tri = np.asarray(tri)
chip = tri & solid
# the sticker: everything of the white art outside the triangle, plus a band around the letters inside it.
# Inside the triangle the sticker's own edge can't be seen (white on white), so the band only has to be a clean blob:
# 12 px around the letters with the narrow gaps between them closed. It never covers a stripe (it is cut to the art).
dl = nd.distance_transform_edt(~letters)
band = dl < 12 * k
RC = 20 * k
grown = nd.distance_transform_edt(~band) < RC
band = (nd.distance_transform_edt(grown) >= RC) | band     # closing: fills the slits between S-U, W-L and the like
sticker = main & (band | ~nd.binary_dilation(tri, iterations=2))
sl, sn = nd.label(sticker)
sticker = sl == (int(np.argmax(nd.sum(sticker, sl, range(1, sn + 1)))) + 1)
sticker = nd.binary_fill_holes(sticker)
left = main & ~(chip | sticker)
print('white art not covered by chip + sticker: %d px (source px^2: %.1f)' % (left.sum(), left.sum() / k / k))
sticker |= nd.binary_dilation(left, iterations=2) & main   # hairlines between the two layers go to the sticker
chip_out = chip

tmp = tempfile.mkdtemp()
layers = [('chip', chip_out, '#FFD400'), ('sticker', sticker, '#00B3FF'), ('letters', letters, '#B01E29')]
merged = []
for name, m, col in layers:
    rgba = np.zeros((H, W, 4), np.uint8)
    rgba[m] = [int(col[i:i + 2], 16) for i in (1, 3, 5)] + [255]
    f = os.path.join(HERE, 'srcimg/layer-%s.png' % name)
    Image.fromarray(rgba).save(f)
    out = os.path.join(tmp, name)
    subprocess.run([sys.executable, '-I', TRACE, f, out, '--scale', '1', '--k', '1', '--mode', 'both'], check=True)
    P = json.load(open(os.path.join(out, 'parts.json')))
    os.replace(os.path.join(out, 'preview.png'), os.path.join(HERE, 'preview-%s.png' % name))
    merged.append((name, P['parts']))

parts = []
chip_parts = sorted(merged[0][1], key=lambda p: -p['area'])
names = ['chip'] + ['slice%d' % i for i in range(1, len(chip_parts))]
tip_sorted = sorted(chip_parts[1:], key=lambda p: p['bbox'][0])        # left to right = body side to the point
for p, nm in zip([chip_parts[0]] + tip_sorted, names):
    parts.append(dict(p, id=nm, fill=WHITE, group='chip'))
for p in merged[1][1]:
    parts.append(dict(p, id='sticker', fill=WHITE, group='sticker'))
lp = merged[2][1]
mid = (min(p['bbox'][1] for p in lp) + max(p['bbox'][3] for p in lp)) / 2
rows = [sorted([p for p in lp if (p['bbox'][1] + p['bbox'][3]) / 2 < mid], key=lambda p: p['bbox'][0]),
        sorted([p for p in lp if (p['bbox'][1] + p['bbox'][3]) / 2 >= mid], key=lambda p: p['bbox'][0])]
for word, row, grp in (('SUPER', rows[0], 'super'), ('BOWL', rows[1], 'bowl')):
    if len(row) != len(word):
        sys.exit('expected %d letters in %s, got %d' % (len(word), word, len(row)))
    for ch, p in zip(word, row):
        parts.append(dict(p, id=('b' if grp == 'bowl' else 's') + ch, fill=RED, group=grp))
bx = np.array([p['bbox'] for p in parts])
pad = max(bx[:, 2].max() - bx[:, 0].min(), bx[:, 3].max() - bx[:, 1].min()) * .02
vb = [round(float(bx[:, 0].min() - pad), 1), round(float(bx[:, 1].min() - pad), 1)]
vb += [round(float(bx[:, 2].max() + pad) - vb[0], 1), round(float(bx[:, 3].max() + pad) - vb[1], 1)]
json.dump({'viewBox': vb, 'source': 'logo-menu.png (3 layers, see layers.py)', 'scale': K, 'parts': parts},
          open(os.path.join(HERE, 'parts.json'), 'w'), indent=1)
print('parts:', ' '.join(p['id'] for p in parts), '| viewBox', vb)

# check picture: the stacked layers on their red next to the source, and each layer on its own
sys.path.insert(0, os.path.dirname(TRACE))
from svgpath import raster
full = raster(parts, vb, 900, bg=RED, pad=0).convert('RGB')
sheet = Image.new('RGB', (900 * 3 + 40, 900), '#444')
sheet.paste(big.resize((900, int(900 * big.height / big.width))), (0, 0))
sheet.paste(full, (920, 0))
alone = raster([p for p in parts if p['group'] == 'chip'], vb, 440, bg='#222222', pad=0).convert('RGB')
alone2 = raster([p for p in parts if p['group'] == 'sticker'], vb, 440, bg='#222222', pad=0).convert('RGB')
sheet.paste(alone, (1840, 0)); sheet.paste(alone2, (1840 + 450, 0))
alone3 = raster([p for p in parts if p['group'] in ('super', 'bowl')], vb, 440, bg='#F5F5F5', pad=0).convert('RGB')
sheet.paste(alone3, (1840, 450))
sheet.save(os.path.join(HERE, 'preview.png'))
