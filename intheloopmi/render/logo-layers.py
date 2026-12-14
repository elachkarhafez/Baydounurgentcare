"""Split the posterized In The Loop badge (srcimg/logo-clean.png, 6x of the 262 px IG avatar crop) into layer masks,
so each layer can be traced on its own: skyline buildings, the IN THE LOOP letters, the teal pin + loop arrow, the pin hole.
Run: /usr/bin/python3 -I logo-layers.py <outdir>"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1]
os.makedirs(out, exist_ok=True)

# 1. posterize the avatar crop into the four brand inks (6x upscale, hue rules, mode filter)
im = Image.open(os.path.join(HERE, 'srcimg/logo.png')).convert('RGB')
S = 6
big = np.asarray(im.resize((im.width * S, im.height * S), Image.BICUBIC)).astype(float)
R, G, B = big[..., 0], big[..., 1], big[..., 2]
L = .3 * R + .59 * G + .11 * B
lab = np.where(L > 150, 0, 1)
lab[(G - R > 45) & (B - R > 30)] = 3
lab[(R - B > 55) & (R > 120)] = 2
h, w = lab.shape
yy, xx = np.mgrid[:h, :w]
cols = np.array([[255, 255, 255, 0], [21, 40, 70, 255], [218, 176, 85, 255], [94, 191, 178, 255]], np.uint8)
o = cols[lab]
o[np.hypot(xx - w / 2, yy - h / 2) >= .455 * w] = [255, 255, 255, 0]
a = np.asarray(Image.fromarray(o, 'RGBA').filter(ImageFilter.ModeFilter(9)))
Image.fromarray(a, 'RGBA').save(os.path.join(HERE, 'srcimg/logo-clean.png'))

# 2. layers (ring centre 789,791; dome inside r 545; horizon y 772)
r = np.hypot(xx - 789, yy - 791)
white = a[..., 3] == 0
navy = (a[..., 0] == 21) & (a[..., 3] > 0)
teal = (a[..., 0] == 94) & (a[..., 3] > 0)

sky = white & (r < 540) & (yy < 772)
lb, n = ndimage.label(sky)
keep = np.zeros_like(sky)
for i in range(1, n + 1):
    m = lb == i
    if np.nonzero(m)[0].max() >= 760 and m.sum() > 150:
        keep |= m

pin_raw = teal & (yy < 1100)
pin = ndimage.binary_fill_holes(pin_raw)
hole = pin & ~pin_raw & (yy < 760)


def save(m, name, col):
    o = np.zeros((h, w, 4), np.uint8)
    o[m] = col
    Image.fromarray(o, 'RGBA').save(os.path.join(out, name))


save(keep, 'm-sky.png', (21, 40, 70, 255))
save(navy & (yy > 830) & (r < 540), 'm-word.png', (21, 40, 70, 255))
save(pin, 'm-pin.png', (94, 191, 178, 255))
save(hole, 'm-hole.png', (21, 40, 70, 255))
ys, xs = np.nonzero(hole)
print('hole bbox', xs.min(), xs.max(), ys.min(), ys.max(), 'skyline parts', ndimage.label(keep)[1])
