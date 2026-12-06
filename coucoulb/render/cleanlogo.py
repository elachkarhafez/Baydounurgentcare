"""Rebuilds srcimg/logo.png from their own burger poster (reel cover DaxlMkpIN0U, 1080x1920), the largest public copy of
the logo (white lettering over blurred leaves, about 185 px wide).
Local contrast against an opened background, 8x upscale, hysteresis threshold. The two rows are the same three letters,
so the cleaner top row is reused for the bottom row (645 px lower at 8x). The "bistro bar" line is only about 7 px tall in
every public copy and does not trace cleanly, so it is left out of the traced logo rather than faked.
Run: python -I cleanlogo.py <poster.jpg>"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
c = Image.open(sys.argv[1]).convert('RGB').crop((420, 70, 660, 370))
w = np.asarray(c).astype(float).min(2)
bg = ndi.gaussian_filter(ndi.grey_opening(w, size=(15, 15)), 4)
rel = np.clip((w - bg) / np.maximum(255 - bg, 40), 0, 1)
im = Image.fromarray((rel * 255).astype('uint8')).resize((c.width * 8, c.height * 8), Image.BICUBIC).filter(ImageFilter.GaussianBlur(2.0))
r = np.asarray(im).astype(float) / 255
lab, n = ndi.label(r > .24)
keep = np.unique(lab[r > .5])
ink = np.isin(lab, keep[keep > 0])
ink[1430:2060, :] = False
ink[1445:2045, :] = ink[800:1400, :]        # bottom row = top row, 645 px down
ink[2060:, :] = False                       # "bistro bar": too small to trace
import os
Image.fromarray(np.where(ink, 0, 255).astype('uint8')).convert('RGB').save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'srcimg', 'logo.png'))
