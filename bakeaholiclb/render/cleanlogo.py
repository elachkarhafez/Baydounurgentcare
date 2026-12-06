"""Cleans the 150 px Instagram avatar (the only public copy of the logo) into a flat ink image for trace.py.
Run: ~/.local/ela-py/bin/python -I cleanlogo.py  -> srcimg/logo-clean.png (1200x1200, ink black on white)
The lettering (script + the two arcs of caps) is kept; the disc and the thin ring are geometric and are drawn in site.js."""
import os
from PIL import Image, ImageFilter
import numpy as np
H = os.path.dirname(os.path.abspath(__file__))
S = 8
im = Image.open(os.path.join(H, 'srcimg/avatar.jpg')).convert('RGB')
big = im.resize((im.width * S, im.height * S), Image.BICUBIC).filter(ImageFilter.GaussianBlur(2.2))
a = np.asarray(big).astype(float)
r = a[..., 0]
n = big.width
yy, xx = np.mgrid[0:n, 0:n]
rad = np.hypot(xx - n / 2, yy - n / 2)
ink = (r > 188) & (rad < 66 * S)          # pink / cream lettering is far redder than the sage disc (R 142)
out = Image.fromarray(np.where(ink, 0, 255).astype('uint8'))
out.save(os.path.join(H, 'srcimg/logo-clean.png'))
