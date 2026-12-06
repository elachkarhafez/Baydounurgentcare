"""Flatten the ASFOUR badge (screenshot crop, 302 px) into a clean transparent PNG for trace.py:
letters white, spatulas grey, hat silver, flame orange. Everything else transparent. Upscaled 8x first."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

src, out, prev = sys.argv[1], sys.argv[2], sys.argv[3]
S = 8
im = Image.open(src).convert('RGB')
big = im.resize((im.width * S, im.height * S), Image.LANCZOS)
a = np.asarray(big).astype(np.float32)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
lum = .299 * r + .587 * g + .114 * b
mx, mn = a.max(-1), a.min(-1)
sat = (mx - mn) / (mx + 1)
H, W = lum.shape
yy, xx = np.mgrid[0:H, 0:W] / S  # source coords

def box(x0, y0, x1, y1):
    return (xx >= x0) & (xx <= x1) & (yy >= y0) & (yy <= y1)

# letters: chrome faces (bright) + warm gold lower faces; exclude the face/hair under OU
band = box(36, 76, 252, 128)
warm = (r > 135) & (r - b > 45) & (g > 70)
letters = band & ((lum > 118) | warm)
face = (((xx - 147) / 23) ** 2 + ((yy - 140) / 27) ** 2 < 1) & (yy > 117.5)
letters &= ~face
letters = nd.gaussian_filter(letters.astype(np.float32), 2.2) > .5
D = nd.generate_binary_structure(2, 1)
letters = nd.binary_closing(letters, structure=D, iterations=12)
letters = nd.binary_opening(letters, structure=D, iterations=10)
lab, n = nd.label(letters)
for i in range(1, n + 1):
    m = lab == i
    ys, xs = np.nonzero(m)
    cx = xs.mean() / S
    if m.sum() < 900 * 4 or cx < 46 or cx > 244:
        letters[m] = False
holes = nd.binary_fill_holes(letters) & ~letters
hl, hn = nd.label(holes)
for i in range(1, hn + 1):
    m = hl == i
    if m.sum() < 2500:
        letters[m] = True

# spatulas: grey metal on black, two boxes
spat_box = box(86, 42, 134, 77) | box(164, 42, 211, 77)
spat = spat_box & (lum > 70) & (sat < .45)
spat = nd.gaussian_filter(spat.astype(np.float32), 2.0) > .5

# hat: silver/white
hat_box = box(120, 44, 177, 78)
hat = hat_box & (lum > 60) & (sat < .5)
hat = nd.gaussian_filter(hat.astype(np.float32), 2.0) > .5
hat = nd.binary_closing(hat, iterations=22)
hat = nd.binary_fill_holes(hat)
spat &= ~hat_box | ~hat

# flame: orange above the hat
fl_box = box(132, 24, 166, 52)
flame = fl_box & (r > 150) & (r - b > 80)
flame = nd.gaussian_filter(flame.astype(np.float32), 2.0) > .5
hat &= ~flame

o = np.zeros((H, W, 4), np.uint8)
def put(m, col):
    o[m] = col
put(spat, (150, 150, 158, 255))
put(hat, (235, 235, 240, 255))
put(flame, (255, 140, 30, 255))
# letters are hand-traced (letters.json)
img = Image.fromarray(o, 'RGBA')
img.save(out)
bg = Image.new('RGBA', img.size, (20, 30, 60, 255)); bg.alpha_composite(img)
bg.crop((30 * S, 20 * S, 262 * S, 135 * S)).resize((1160, 575)).save(prev)
print(img.size)
