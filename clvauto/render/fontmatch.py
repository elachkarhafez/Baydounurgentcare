"""Scores the candidate renders from fontmatch.mjs against the logo lettering (IoU after fitting each render's
ink box onto the logo's ink box). Run: /usr/bin/python3 -I fontmatch.py <outDir>
Writes <outDir>/scores.txt and <outDir>/best-<tag>.png (the top 4 overlaid on the logo: logo red, font cyan)."""
import os, sys, json
import numpy as np
from PIL import Image

D = os.path.dirname(os.path.abspath(__file__)) + '/'
out = sys.argv[1]
src = np.asarray(Image.open(D + 'srcimg/reel-endcard-DgW7g7pARs3.png').convert('RGB').crop((40, 440, 690, 810))).astype(float)
r, g, b = src[..., 0], src[..., 1], src[..., 2]
ink = (src.max(-1) > 58) & ~((r > 120) & (r > g * 1.7))
bands = {'as': (266, 322), 'clv': (144, 264)}
K = 3


def crop(m):
    ys, xs = np.nonzero(m)
    return m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


ref = {}
for t, (y0, y1) in bands.items():
    m = ink.copy(); m[:y0] = 0; m[y1:] = 0
    if t == 'clv':
        m[:, :70] = 0; m[:, 560:] = 0  # keep the swoosh tail out
    c = crop(m)
    ref[t] = np.asarray(Image.fromarray((c * 255).astype(np.uint8)).resize((c.shape[1] * K, c.shape[0] * K), Image.BILINEAR)) > 127

rows = []
for it in json.load(open(out + '/list.json')):
    a = np.asarray(Image.open(it['f']).convert('L')) < 128
    if a.sum() < 50:
        continue
    c = crop(a)
    R = ref[it['tag']]
    fit = np.asarray(Image.fromarray((c * 255).astype(np.uint8)).resize((R.shape[1], R.shape[0]), Image.BILINEAR)) > 127
    iou = (fit & R).sum() / (fit | R).sum()
    aspect = (c.shape[1] / c.shape[0]) / (R.shape[1] / R.shape[0])
    rows.append((it['tag'], iou, aspect, it['name'], fit))
with open(out + '/scores.txt', 'w') as f:
    for t in bands:
        rs = sorted([x for x in rows if x[0] == t], key=lambda x: -x[1])
        for x in rs:
            f.write('%s %.3f aspect %.2f %s\n' % (t, x[1], x[2], x[3]))
        R = ref[t]
        tiles = []
        for x in rs[:4]:
            im = np.zeros(R.shape + (3,), np.uint8); im[R] = [255, 60, 60]; im[x[4]] = im[x[4]] // 2 + np.array([0, 110, 110], np.uint8)
            tiles.append(im)
        Image.fromarray(np.concatenate(tiles, 0)).save(out + '/best-%s.png' % t)
print(open(out + '/scores.txt').read())
