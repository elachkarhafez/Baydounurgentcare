"""Rebuilds a flat logo for tracing from two of their own sources:
 - the dripping ring from the 150 px Instagram avatar (flat artwork, 16x Lanczos, thresholded on G-B = yellow on pink);
 - the lettering from the photo of their lit sign (Ramadan event post DVtr7_1iG65, 640x1136), which is the same artwork
   about 4x larger: 8x Lanczos, thresholded on G-B (yellow letters on the pink acrylic), then fitted to the avatar's
   lettering box. Output: srcimg/logo.png (yellow ring, pink blob, yellow letters on transparent)."""
import os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
H = os.path.dirname(os.path.abspath(__file__))
def yellowness(im, blur):
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(blur))).astype(np.float32)
    return a[..., 1] - a[..., 2]
def comps(m):
    lab, n = ndi.label(m)
    sizes = ndi.sum(np.ones_like(lab), lab, range(1, n + 1))
    return lab, sizes
# --- ring from the avatar
K = 16
av = Image.open(os.path.join(H, 'srcimg/avatar.jpg')).convert('RGB')
av = av.resize((av.width * K, av.height * K), Image.LANCZOS)
y = yellowness(av, 10)
yel = y > 70
lab, sizes = comps(yel)
ring = lab == 1 + int(np.argmax(sizes))
blob = ndi.binary_fill_holes(ring) & ~ring
avlet = yel & ndi.binary_erosion(blob | (yel & ~ring), iterations=3) & ~ring
ys, xs = np.where(avlet); abox = (xs.min(), ys.min(), xs.max(), ys.max())
# --- letters from the sign
KS = 8
sg = Image.open(os.path.join(H, 'srcimg/sign-DVtr7_1iG65.jpg')).convert('RGB').crop((140, 300, 450, 560))
sg = sg.resize((sg.width * KS, sg.height * KS), Image.LANCZOS)
ysn = yellowness(sg, 5)
a = np.asarray(sg).astype(np.float32)
let = (ysn > 88) & (a[..., 0] > 190)
lab, sizes = comps(let)
h, w = let.shape
keep = np.zeros_like(let)
for i, s in enumerate(sizes):
    if s < 500: continue
    m = lab == i + 1
    yy, xx = np.where(m)
    if xx.min() <= 2 or yy.min() <= 2 or xx.max() >= w - 3 or yy.max() >= h - 3: continue   # touches the crop edge: plate, not a letter
    keep |= m
let = keep
ys, xs = np.where(let); sbox = (xs.min(), ys.min(), xs.max(), ys.max())
letc = Image.fromarray((let[sbox[1]:sbox[3] + 1, sbox[0]:sbox[2] + 1] * 255).astype(np.uint8))
aw, ah = abox[2] - abox[0], abox[3] - abox[1]
sc = aw / letc.width
letc = letc.resize((int(round(letc.width * sc)), int(round(letc.height * sc))), Image.LANCZOS)
ox = abox[0]; oy = int(round((abox[1] + abox[3]) / 2 - letc.height / 2))
L = np.zeros(ring.shape, bool)
la = np.asarray(letc) > 127
L[oy:oy + la.shape[0], ox:ox + la.shape[1]] = la
out = np.zeros(ring.shape + (4,), np.uint8)
out[ring] = (251, 197, 49, 255)
out[blob] = (236, 47, 138, 255)
out[L] = (251, 197, 49, 255)
ys, xs = np.where(ring); p = 40
o = Image.fromarray(out).crop((xs.min() - p, ys.min() - p, xs.max() + p, ys.max() + p))
o.save(os.path.join(H, 'srcimg/logo.png'))
bg = Image.new('RGB', o.size, (40, 40, 40)); bg.paste(o, mask=o.split()[3]); bg.resize((o.width // 2, o.height // 2)).save(os.path.join(H, 'srcimg/logo-check.png'))
print(o.size, 'avatar letter box', abox, 'sign letter box', sbox, 'scale', sc)
