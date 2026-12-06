"""Builds a flat one-colour logo for trace.py from two public sources of their own lettering:
 - the letters: the PIZZARTE sign on their black mosaic oven (frame at 17.3 s of reel Dge-5TrjUos, 720x1280).
   The sign is 3D and seen slightly from one side: the letter faces read 235-253, their side walls 175-205, the tiles
   under 120, so a threshold of 220 keeps the faces only.
 - the accent on the E: their Instagram avatar (150 px), scaled to the E it sits on (the oven sign has no accent).
Run: ~/.local/ela-py/bin/python -I cleanlogo.py   -> srcimg/logo-clean.png (+ logo-clean-preview.png)"""
import os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
H = os.path.dirname(os.path.abspath(__file__))
S = 8
box = (130, 528, 640, 692)
im = Image.open(os.path.join(H, 'srcimg/oven-sign-frame.jpg')).convert('L').crop(box)
big = im.resize((im.width * S, im.height * S), Image.BICUBIC).filter(ImageFilter.GaussianBlur(S * .28))
lum = np.asarray(big).astype(float)
thr = np.full(lum.shape, 220.)
thr[int(lum.shape[0] * .70):, :] = 184          # the bottom bars sit in the shadow of the letters above them
ink = lum > thr
ink = ndi.binary_opening(ink, iterations=2)
lab, n = ndi.label(ink); objs = ndi.find_objects(lab)
keep = np.zeros_like(ink)
for i, sl in enumerate(objs):
    h = sl[0].stop - sl[0].start; area = (lab[sl] == i + 1).sum()
    if h > 60 * S and area > 300 * S * S: keep |= lab == i + 1          # letter-height shapes only (drops tile glints)
ys, xs = np.where(keep); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
for i, sl in enumerate(objs):                                             # pieces the print texture cut off a letter (the Z feet)
    m = lab == i + 1
    cy = (sl[0].start + sl[0].stop) / 2; cx = (sl[1].start + sl[1].stop) / 2
    if not keep[sl].any() and y0 - S <= cy <= y1 + S and x0 <= cx <= x1 and m.sum() > 10 * S * S: keep |= m
keep = ndi.binary_closing(keep, iterations=1)
holes = ndi.binary_fill_holes(keep) & ~keep
hl, hn = ndi.label(holes)
for i, s in enumerate(ndi.sum(holes, hl, range(1, hn + 1))):
    if s < 1.5 * S * S: keep[hl == i + 1] = True
# accent from the avatar
AS = 12
av = Image.open(os.path.join(H, 'srcimg/avatar.jpg')).convert('L')
al = np.asarray(av.resize((150 * AS, 150 * AS), Image.BICUBIC).filter(ImageFilter.GaussianBlur(AS * .3))).astype(float) < 128
lab3, n3 = ndi.label(al); o3 = ndi.find_objects(lab3)
acc = None; eb = None
for i, sl in enumerate(o3):
    yc = (sl[0].start + sl[0].stop) / 2 / AS; xc = (sl[1].start + sl[1].stop) / 2 / AS; ar = (lab3[sl] == i + 1).sum() / AS / AS
    if 126 < xc < 142 and 52 < yc < 62 and ar > 4: acc = (sl, lab3[sl] == i + 1)
    if 126 < xc < 143 and 62 < yc < 94 and ar > 3:
        eb = sl if eb is None else (slice(min(eb[0].start, sl[0].start), max(eb[0].stop, sl[0].stop)), slice(min(eb[1].start, sl[1].start), max(eb[1].stop, sl[1].stop)))
pad = 150
full = np.zeros((keep.shape[0] + pad, keep.shape[1]), bool); full[pad:, :] = keep
if acc and eb:
    lab4, n4 = ndi.label(ndi.binary_closing(keep, iterations=S)); o4 = ndi.find_objects(lab4)
    last = max(o4, key=lambda s: s[1].stop)                               # the E on the oven
    k = (last[0].stop - last[0].start) / (eb[0].stop - eb[0].start)
    am = np.asarray(Image.fromarray((acc[1] * 255).astype(np.uint8)).resize((int(acc[1].shape[1] * k), int(acc[1].shape[0] * k)), Image.LANCZOS)) > 127
    ax = int(last[1].start + (acc[0][1].start - eb[1].start) * k); ay = max(0, int(pad + last[0].start + (acc[0][0].start - eb[0].start) * k))
    full[ay:ay + am.shape[0], ax:ax + am.shape[1]] |= am
# the oven is round and the camera stands to the right of centre: the letters get about 12% shorter towards the P.
# Level the cap line by stretching each column up from the baseline.
ys, xs = np.where(full); base = ys.max(); xa, xb = xs.min(), xs.max()
flat_ = np.zeros_like(full)
for x in range(xa, xb + 1):
    k = 1 + .123 * (1 - (x - xa) / (xb - xa))
    src = np.clip(np.round(base - (base - np.arange(full.shape[0])) / k).astype(int), 0, full.shape[0] - 1)
    flat_[:, x] = full[src, x]
full = flat_
out = np.zeros(full.shape + (4,), np.uint8); out[full] = (242, 236, 222, 255)
o = Image.fromarray(out); o = o.resize((o.width // 2, o.height // 2), Image.LANCZOS)
a2 = np.asarray(o).copy(); a2[..., :3] = (242, 236, 222); a2[..., 3] = np.where(a2[..., 3] > 127, 255, 0)
a2[470:, 411:427, 3] = 0                      # the I and the first Z share a shadow at the foot: part them
Image.fromarray(a2).save(os.path.join(H, 'srcimg/logo-clean.png'))
flat = Image.new('RGB', (out.shape[1], out.shape[0]), (20, 20, 20)); flat.paste(Image.fromarray(out), (0, 0), Image.fromarray(out))
flat.resize((flat.width // 2, flat.height // 2)).save(os.path.join(H, 'srcimg/logo-clean-preview.png'))
