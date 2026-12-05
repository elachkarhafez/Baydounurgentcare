"""Flatten their logo (srcimg/logo.webp, 800x231 from squeakswindowcleaning.com) into the exact brand colours so
trace.py gives clean parts: the mascot keeps its six tones, the wordmark becomes ink + blue letters + grey shadow.
Run: /usr/bin/python3 -I flatten.py   -> srcimg/flat.png"""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
im = np.array(Image.open(os.path.join(HERE, 'srcimg/logo.webp')).convert('RGBA')).astype(float)
rgb, a = im[..., :3], im[..., 3]
H, W = a.shape
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
MARK = ['#030D29', '#1F6FB5', '#1C9CF1', '#48C9ED', '#9CDEF0', '#F0F5FA', '#B9C0C8']
WORD = ['#030D29', '#1C9CF1', '#C3C7CB']
SPLIT = 214  # x where the mascot ends and the S begins

def nearest(px, pal):
    P = np.stack([hexc(h) for h in pal])
    d = ((px[..., None, :] - P[None, None]) ** 2).sum(-1)
    return P[d.argmin(-1)]

out = np.zeros((H, W, 4), np.uint8)
xs = np.arange(W)[None, :].repeat(H, 0)
m = nearest(rgb, MARK)
w = nearest(rgb, WORD)
col = np.where((xs < SPLIT)[..., None], m, w)
out[..., :3] = col
out[..., 3] = np.where(a > 110, 255, 0)
Image.fromarray(out).save(os.path.join(HERE, 'srcimg/flat.png'))
print('wrote srcimg/flat.png')
