"""Trace the Mama Rosa's awning sign into SVG parts.

Source: render/srcimg/awning-sign.png, a 4x region screenshot of the Google Maps
listing photo of the storefront awning (15134 Mack Ave, photo Jul 2025).
Parts: title halo (the light outline around "Mama Rosa's"), title letters (red,
one path per letter), mascot colour layers, slogan banner rule, slogan letters.
Writes parts.json and debug.png next to this script.

Run: python3 render/trace.py
"""
import json, os, subprocess, tempfile
import cv2, numpy as np
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
src = cv2.imread(os.path.join(HERE, 'srcimg', 'awning-sign.png'))
S = 2
im = cv2.resize(src, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC)
im = cv2.bilateralFilter(im, 9, 40, 9)
H, W = im.shape[:2]
lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)

# background = awning crimson
bg = np.array(cv2.cvtColor(np.uint8([[[0x4c, 0x2a, 0x97]]]), cv2.COLOR_BGR2LAB)[0, 0], np.float32)
d_bg = np.linalg.norm(lab - bg, axis=2)
L = lab[..., 0] * 100 / 255
sat = hsv[..., 1].astype(int)
hue = hsv[..., 0].astype(int)

light = (L > 62) & (sat < 90)
blue = (hue > 95) & (hue < 125) & (sat > 90)
slate = (L > 28) & (L < 62) & (sat < 110) & (hue > 90) & (hue < 140)
skin = (L > 62) & (sat >= 25) & (sat < 90) & ((hue < 40) | (hue > 160))
redfill = (d_bg < 24)

def clean(m, k=3, it=1):
    m = m.astype(np.uint8)
    ker = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, ker, iterations=it)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, ker, iterations=it)
    return m > 0

def drop_small(m, mn):
    n, lab_, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), 8)
    out = np.zeros_like(m)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] >= mn:
            out |= lab_ == i
    return out

def potrace(mask, smooth=1.2, t=6):
    mask = cv2.GaussianBlur(mask.astype(np.uint8) * 255, (0, 0), smooth) > 127
    with tempfile.TemporaryDirectory() as td:
        p = os.path.join(td, 'm.pbm')
        cv2.imwrite(p, np.where(mask, 0, 255).astype(np.uint8))
        out = os.path.join(td, 'm.svg')
        subprocess.run(['potrace', p, '-s', '-o', out, '-t', str(t), '-a', '1.1', '-O', '0.4', '--flat'], check=True)
        svg = open(out).read()
    import re
    tr = re.search(r'<g transform="([^"]+)"', svg)
    ds = re.findall(r' d="([^"]+)"', svg)
    return {'transform': tr.group(1) if tr else '', 'd': ' '.join(ds)}

# Split the sign into its three pieces. The hair touches the title outline, so the
# split uses two hand-placed polylines (half-scale debug coords x2) between the pieces.
fg = drop_small(clean(d_bg > 30, 5), 2000)
def below(poly):
    pts = np.array([[x * 2, y * 2] for x, y in poly] + [[W, H], [0, H]], np.int32)
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [pts], 1); return m > 0
cut1 = below([(0, 318), (130, 312), (400, 252), (520, 214), (600, 208), (700, 206), (800, 216), (1000, 242), (1260, 262)])
cut2 = below([(0, 700), (300, 726), (600, 736), (900, 728), (1260, 688)])
title_band = ndi.binary_fill_holes(fg & ~cut1)
slog_band = ndi.binary_fill_holes(cv2.dilate((fg & cut2).astype(np.uint8), np.ones((9, 9))) > 0) & cut2
body = drop_small(fg & cut1 & ~cut2, 20000)
body = ndi.binary_fill_holes(clean(body, 5))

parts = {'w': W, 'h': H}

# Title: halo = light pixels; letters = red holes inside the outline
outer = title_band
halo = clean(light & title_band, 3)
letters = drop_small(clean(title_band & ~halo & (d_bg < 40), 3), 300)
parts['title_halo'] = potrace(outer)
n2, lb2, st2, _ = cv2.connectedComponentsWithStats(letters.astype(np.uint8), 8)
comps = sorted([i for i in range(1, n2) if st2[i, cv2.CC_STAT_AREA] > 1500 or (st2[i, cv2.CC_STAT_AREA] > 300 and 1880 < st2[i, 0] < 2040 and st2[i, 3] > 30)], key=lambda i: st2[i, cv2.CC_STAT_LEFT])
parts['title_letters'] = [dict(potrace(lb2 == i), x=int(st2[i, 0]), y=int(st2[i, 1]), w=int(st2[i, 2]), h=int(st2[i, 3])) for i in comps]
# the slate drop line sits just under the halo
tsl = drop_small(clean(slate & ~title_band & (cv2.dilate(title_band.astype(np.uint8), np.ones((31, 31))) > 0), 3), 300)
parts['title_shadow'] = potrace(tsl | title_band)

# Slogan: banner rule (slate) + light letters inside
srule = drop_small(clean(slate & slog_band, 3), 800)
inner = slog_band & ~cv2.dilate(srule.astype(np.uint8), np.ones((3, 3))).astype(bool)
sletters = drop_small(clean(light & slog_band, 3), 60)
parts['slogan_rule'] = potrace(srule)
n3, lb3, st3, _ = cv2.connectedComponentsWithStats(sletters.astype(np.uint8), 8)
comps = sorted([i for i in range(1, n3) if st3[i, cv2.CC_STAT_AREA] > 60], key=lambda i: st3[i, cv2.CC_STAT_LEFT])
parts['slogan_letters'] = [dict(potrace(lb3 == i, 0.9), x=int(st3[i, 0]), y=int(st3[i, 1]), w=int(st3[i, 2]), h=int(st3[i, 3])) for i in comps]

# Mascot: k-means posterise inside the body, one path per colour, warmed a little
pix = lab[body]
K = 7
_, lab_k, cen = cv2.kmeans(pix, K, None, (3, 30, 1), 4, cv2.KMEANS_PP_CENTERS)
lab_img = np.full((H, W), -1, int); lab_img[body] = lab_k.ravel()
layers = []
for k in np.argsort(cen[:, 0]):
    m = drop_small(clean(lab_img == k, 5), 500)
    if m.sum() < 800: continue
    c = cen[k].copy()
    c[0] = min(255, c[0] * 1.08 + 6)  # lift
    c[2] = c[2] + 4                    # warm (b+)
    bgr = cv2.cvtColor(np.uint8([[c]]), cv2.COLOR_LAB2BGR)[0, 0]
    layers.append(dict(potrace(m, 1.8, 40), fill='#%02x%02x%02x' % (bgr[2], bgr[1], bgr[0])))
    mlast = m
tr = drop_small(clean(body & (d_bg < 45) & (sat > 70), 3), 150)
tg = drop_small(clean(body & (hue > 35) & (hue < 95) & (sat > 55), 3), 120)
layers.append(dict(potrace(tr, 1.0), fill='#c23a3a'))
layers.append(dict(potrace(tg, 1.0), fill='#3e9a4a'))
parts['mascot_base'] = potrace(body, 1.6)
parts['mascot_layers'] = layers
cnts, _ = cv2.findContours(body.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_TC89_KCOS)
c = max(cnts, key=cv2.contourArea)
c = cv2.approxPolyDP(c, 2.5, True)
parts['mascot_outline'] = 'M' + ' L'.join(f'{p[0][0]},{p[0][1]}' for p in c) + 'Z'
cnts, _ = cv2.findContours(title_band.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_TC89_KCOS)
c = cv2.approxPolyDP(max(cnts, key=cv2.contourArea), 2.5, True)
parts['halo_outline'] = 'M' + ' L'.join(f'{p[0][0]},{p[0][1]}' for p in c) + 'Z'
ty, tx = np.where(title_band)
parts['title_box'] = [int(tx.min()) - 10, int(ty.min()) - 10, int(tx.max() - tx.min()) + 40, int(ty.max() - ty.min()) + 50]
ys, xs = np.where(body)
parts['pizza_center'] = [int(np.percentile(xs, 72)), int(np.percentile(ys, 70))]
mlight = mblue = mslate = mskin = mtop_r = mtop_g = np.zeros((H, W), bool)

json.dump(parts, open(os.path.join(HERE, 'parts.json'), 'w'))

dbg = np.full((H, W, 3), (76, 42, 151), np.uint8)
for m, col in [(outer, (230, 220, 214)), (letters, (69, 36, 143)), (srule, (134, 112, 94)), (sletters, (240, 240, 240))]:
    dbg[m] = col
for i, k in enumerate(np.argsort(cen[:, 0])):
    c = cen[k].copy(); c[0] = min(255, c[0] * 1.08 + 6); c[2] += 4
    dbg[lab_img == k] = cv2.cvtColor(np.uint8([[c]]), cv2.COLOR_LAB2BGR)[0, 0]
cv2.imwrite(os.path.join(HERE, 'debug.png'), cv2.resize(dbg, None, fx=.5, fy=.5))
print('title letters', len(parts['title_letters']), 'slogan letters', len(parts['slogan_letters']), 'size', W, H)

# Raster mascot straight from the posterised labels (keeps the face line work the smoothed paths lose).
col = np.zeros((H, W, 3), np.uint8)
for k in range(K):
    c = cen[k].copy(); c[0] = min(255, c[0] * 1.08 + 6); c[2] += 4
    col[lab_img == k] = cv2.cvtColor(np.uint8([[c]]), cv2.COLOR_LAB2BGR)[0, 0]
col[tr] = (58, 58, 194); col[tg] = (74, 154, 62)
col = cv2.medianBlur(col, 5)
alpha = (cv2.GaussianBlur(body.astype(np.uint8) * 255, (0, 0), 1.5))
rgba = np.dstack([col, alpha])
rgba = cv2.resize(rgba, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
cv2.imwrite(os.path.join(HERE, 'mascot-px.png'), rgba)
