"""Builds srcimg/logo-src.png, the flat logo image trace.py reads.
Their logo is only public small (150 px avatar), so two of their own sources are joined:
  branch + "mediterranean table": the end card of their reel DgXYnA2IhBu at 27.8 s (720 px frame, white on olive)
  "olivera" lettering: the 3240 px poster DgE_xalCCnF slide 1 ("olivera's", the 's is left out), scaled onto the
  end card's own wordmark box so the lock-up keeps their proportions.
Run: python -I make-logo-src.py <endcard.png> <poster.jpg>"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
end_p, post_p = sys.argv[1], sys.argv[2]
K = 10
x0, y0, x1, y1 = 205, 185, 515, 400
end = Image.open(end_p).convert('RGB').crop((x0, y0, x1, y1)).resize(((x1 - x0) * K, (y1 - y0) * K), Image.LANCZOS)
lum = np.asarray(end).astype(float).min(axis=2)
soft = np.clip((lum - 110) / 90, 0, 1)                      # white ink on olive -> 0..1 coverage
wy0, wy1 = (293 - y0) * K, (362 - y0) * K
ys, xs = np.where(soft[wy0:wy1] > .5)
bx0, bx1, by0, by1 = xs.min(), xs.max() + 1, ys.min() + wy0, ys.max() + 1 + wy0
soft[wy0:wy1] = 0                                           # drop the low-res wordmark

post = np.asarray(Image.open(post_p).convert('L').crop((950, 280, 2100, 580))).astype(float)
pm = np.clip((170 - post) / 90, 0, 1)[:, 90:1090]           # "olivera" only: stops before the apostrophe
rows = np.where((pm > .5).sum(1) > 0)[0]
# keep the first run of rows (the script line under it starts after a gap)
cut = rows[0]
for r in rows:
    if r - cut > 1 and r > rows[0] + 150: break
    cut = r
pm = pm[rows[0]:cut + 1]
cols = np.where((pm > .5).sum(0) > 0)[0]
pm = pm[:, cols[0]:cols[-1] + 1]
wm = Image.fromarray((pm * 255).astype('uint8')).resize((bx1 - bx0, by1 - by0), Image.LANCZOS)
canvas = Image.fromarray((soft * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(5))   # smooths the video-compression ragged edge
canvas.paste(wm.filter(ImageFilter.GaussianBlur(2.5)), (bx0, by0))
ink = np.asarray(canvas).astype(float) / 255
out = np.zeros(ink.shape + (4,), 'uint8')
out[..., 0], out[..., 1], out[..., 2] = 0x38, 0x45, 0x34    # their poster ink
out[..., 3] = (np.clip((ink - .42) / .16, 0, 1) * 255).astype('uint8')
Image.fromarray(out).save(os.path.join(HERE, 'srcimg/logo-src.png'))
print('logo-src.png', out.shape[1], 'x', out.shape[0], 'wordmark box', bx0, by0, bx1, by1, 'poster wordmark', pm.shape)
