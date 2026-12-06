"""Flatten the 150 px Instagram avatar's wordmark into clean two-colour art for trace.py.
White "Foodie" = bright, low-saturation pixels. Gold "Moe" = warm, saturated pixels.
Run: /usr/bin/python3 -I flat.py srcimg/avatar-150.jpg srcimg/wordmark-flat.png"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
S = 10
im = Image.open(src).convert('RGB')
box = (24, 76, 128, 138)
im = im.crop(box)
im = im.resize((im.width * S, im.height * S), Image.LANCZOS)
im = im.filter(ImageFilter.GaussianBlur(S * .35))
a = np.asarray(im).astype(float) / 255
r, g, b = a[..., 0], a[..., 1], a[..., 2]
mx, mn = a.max(-1), a.min(-1)
sat = (mx - mn) / (mx + 1e-6)
lum = .299 * r + .587 * g + .114 * b
white = (lum > .62) & (sat < .28)
gold = (r > .38) & (r - b > .16) & (sat > .3) & ~white
H, W = lum.shape
yy = np.arange(H)[:, None] / S + box[1]
xx = np.arange(W)[None, :] / S + box[0]
# "Moe" sits low, "Foodie" sits high: keep each colour in its own band
gold &= (yy > 101) & (yy < 136) & (xx > 44) & (xx < 105)
white &= (yy < 113) & (xx > 27.5) & (xx < 126.5)
# the fries plate at the far left and the pizza crust on the right are not lettering
white &= ~((xx < 31) & (yy > 96))
# the fork tip (bottom left) and the spoon tip (bottom right) are doodles, not lettering
gold &= ~((xx < 50) & (yy > 130))
gold &= ~((xx > 99) & (yy > 130))
o = np.zeros((H, W, 3), np.uint8)
o[white] = (255, 255, 255)
o[gold] = (216, 160, 96)
img = Image.fromarray(o)
img = img.filter(ImageFilter.MedianFilter(7))
img.save(out)
print(out, img.size)
