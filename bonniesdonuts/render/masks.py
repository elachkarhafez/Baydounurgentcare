"""Cleans their logo before tracing: inside the wordmark rows, anything that is not a letter (the logo's soft shadows,
the big donut's edge and hole, the apron) is painted the donut's own pink, so the traced letters have letter-shaped
edges instead of the straight edges of the cut boxes. A letter = the area enclosed by its dark-brown outline.
Writes srcimg/logo-clean.png.  Run: /usr/bin/python3 -I render/masks.py"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
src = Image.open(os.path.join(HERE, 'srcimg/fb-avatar.jpg')).convert('RGB')
im = np.asarray(src).astype(float)
BG = np.array([251, 185, 185])            # the donut's pink icing behind the letters (sampled)
ROWS = [(100, 268, 625, 446), (95, 550, 625, 692)]

out = im.copy()
for x0, y0, x1, y1 in ROWS:
    a = im[y0:y1, x0:x1]
    lum = .3 * a[..., 0] + .59 * a[..., 1] + .11 * a[..., 2]
    blue = (a[..., 2] > a[..., 0] + 60) & (a[..., 2] > a[..., 1] + 40)
    ink = (lum < 46) & ~blue                                   # the outline ink (#2B0F14), darker than chocolate icing
    wall = nd.binary_dilation(ink, iterations=2)
    letters = nd.binary_fill_holes(wall)
    if y0 == 268:  # the B's outline has gaps where the drizzle crosses it: close them with a wider wall there
        # so for the B, the letter is whatever is clearly not the donut's pink, inside the B's own corner of the row
        yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
        zone = (xx >= 14) & (xx < 126) & (yy >= 28) & (yy < 176) & (yy - 28 > (70 - xx) * .8)   # not the donut edge top-left
        far = (np.sqrt(((a - BG) ** 2).sum(-1)) > 72) & ~blue
        b = nd.binary_opening(nd.binary_fill_holes(nd.binary_closing(far & zone, iterations=2)), iterations=3)
        lab, n = nd.label(b)
        if n:
            b = lab == (np.argmax(nd.sum(b, lab, range(1, n + 1))) + 1)
            letters = (letters & ~zone) | nd.binary_fill_holes(b)
    letters = nd.binary_opening(letters, iterations=4)          # thin arcs (donut edge, hole) and specks drop out
    lab, n = nd.label(letters)
    sz = nd.sum(letters, lab, range(1, n + 1))
    letters = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s >= 400])
    letters = nd.binary_dilation(letters, iterations=2)
    soft = nd.gaussian_filter(letters.astype(float), 1.0)[..., None]
    out[y0:y1, x0:x1] = a * soft + BG * (1 - soft)
    print('row', (x0, y0), 'letters px', int(letters.sum()))
Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(os.path.join(HERE, 'srcimg/logo-clean.png'))
