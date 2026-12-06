"""Separate the logo's five flat colours before tracing.
trace.py's k-means merges the wing red #E22726 and orange #F05423 as near-duplicates, so this upscales the
source 4x and snaps every pixel to the nearest of the five real logo colours, written out as five far-apart
stand-in colours. trace-spec.json puts the real colours back with `fills`."""
import os, numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
im = Image.open(os.path.join(here, 'srcimg', 'logo.png')).convert('RGBA')
a = np.asarray(im).astype(np.float32) / 255
pm = a.copy(); pm[..., :3] *= a[..., 3:4]
W, H = im.size
big = np.stack([np.asarray(Image.fromarray((pm[..., i] * 255).astype(np.uint8)).resize((W * 4, H * 4), Image.LANCZOS)).astype(np.float32) for i in range(4)], -1)
al = big[..., 3:4]
rgb = np.where(al > 1, big[..., :3] / np.maximum(al, 1) * 255, 0)
real = np.array([[0xE2, 0x27, 0x26], [0xF0, 0x54, 0x23], [0xFF, 0xCE, 0x07], [0x4C, 0x4D, 0x4F], [0xFF, 0xFF, 0xFF]], np.float32)
stand = np.array([[255, 0, 0], [0, 0, 255], [0, 200, 0], [40, 40, 40], [255, 0, 255]], np.uint8)
d = ((rgb[:, :, None, :] - real[None, None]) ** 2).sum(-1)
idx = d.argmin(-1)
out = np.zeros((H * 4, W * 4, 4), np.uint8)
out[..., :3] = stand[idx]
out[..., 3] = np.where(al[..., 0] > 127, 255, 0)
Image.fromarray(out).save(os.path.join(here, 'srcimg', 'logo-sep.png'))
print('wrote logo-sep.png', out.shape)
