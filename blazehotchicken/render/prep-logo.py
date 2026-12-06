"""Prepare clean logo sources for trace.py.
rooster: their 192x144 site logo (red line art on white) -> 8x, red ink + a white body filled inside the outline.
blaze:   the BLAZE wordmark printed on their liner paper (og.jpg), levelled and upscaled -> red letters on transparent."""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

src, og, out = sys.argv[1], sys.argv[2], sys.argv[3]

def redness(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    return a[..., 0] - (a[..., 1] + a[..., 2]) / 2

def disk(r):
    y, x = np.ogrid[-r:r + 1, -r:r + 1]
    return x * x + y * y <= r * r

S = 8
im = Image.open(src).convert('RGB')
im = im.resize((im.width * S, im.height * S), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.6))
r = redness(im)
ink = r > 22
ink = nd.binary_opening(ink, disk(1))
lab, n = nd.label(ink)
sizes = nd.sum(ink, lab, range(1, n + 1))
ink = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > 120])
body = nd.binary_closing(ink, disk(26))
body = nd.binary_fill_holes(body)
body = nd.binary_dilation(body, disk(10))
H, W = ink.shape
rgba = np.zeros((H, W, 4), np.uint8)
rgba[body] = (255, 255, 255, 255)
rgba[ink] = (208, 20, 37, 255)
Image.fromarray(rgba).save(out + '/rooster-src.png')

# BLAZE from the liner: crop, level, upscale
o = Image.open(og).convert('RGB').crop((600, 240, 840, 440))
o = o.resize((o.width * 8, o.height * 8), Image.LANCZOS).rotate(-20.5, resample=Image.BICUBIC, fillcolor=(235, 230, 230), expand=True)
o = o.filter(ImageFilter.GaussianBlur(1.4))
A = np.asarray(o).astype(np.float32)
let = (A[..., 0] - A[..., 1] > 75) & (A[..., 2] >= A[..., 1] - 6)
let = nd.binary_opening(let, disk(3))
lab, n = nd.label(let)
sizes = nd.sum(let, lab, range(1, n + 1))
cy = nd.center_of_mass(let, lab, range(1, n + 1))
keep = [i + 1 for i, s in enumerate(sizes) if s > 1500 and 440 < cy[i][0] < 800 and 600 < cy[i][1] < 1500]
print('word comps', [(int(sizes[k-1]), [int(v) for v in cy[k-1]]) for k in keep])
let = np.isin(lab, keep)
ys, xs = np.where(let)
let = let[ys.min() - 10:ys.max() + 10, xs.min() - 10:xs.max() + 10]
rgba = np.zeros(let.shape + (4,), np.uint8)
rgba[let] = (208, 20, 37, 255)
Image.fromarray(rgba).save(out + '/blaze-src.png')
print('ok', ink.shape, let.shape, len(keep))
