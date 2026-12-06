"""Flatten the 150 px Instagram avatar to the badge's own flat colours at 6x, so potrace gets clean edges.
Run: /usr/bin/python3 -I render/flatten.py   (from followmybuds/)  ->  render/srcimg/badge-flat.png
Mid-tone colours are only allowed where they really occur (beard, tongue, drops), so the dark fringes round the
black lettering and outlines can't turn into stray brown or red specks."""
import os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
S = 6
src = Image.open(os.path.join(HERE, 'srcimg/avatar-150.jpg')).convert('RGB')
big = src.resize((150 * S, 150 * S), Image.LANCZOS).filter(ImageFilter.MedianFilter(5))
a = np.asarray(big).astype(np.float32)
H, W = a.shape[:2]
yy, xx = np.mgrid[0:H, 0:W] / S  # source pixel coords

PAL = {
    'bg': (247, 247, 247), 'yellow': (253, 220, 3), 'skin': (248, 230, 206), 'ink': (28, 23, 20),
    'beard': (165, 139, 65), 'tongue': (196, 84, 92), 'blue': (108, 203, 236),
}
names = list(PAL)
cols = np.array([PAL[n] for n in names], np.float32)
d = ((a[:, :, None, :] - cols[None, None]) ** 2).sum(-1)


def only(name, mask):
    i = names.index(name)
    d[..., i][~mask] = 1e12


inside = (xx - 75) ** 2 + (yy - 75) ** 2 < 74.5 ** 2
brows = (xx < 58) & (yy > 48) & (yy < 64)
only('beard', ((xx < 68) & (yy > 95) & (yy < 132)) | brows)
only('bg', ~inside)
only('yellow', ~((xx < 60) & (yy > 22) & (yy < 108)) & ~brows | ((xx > 44) & (yy < 50)))
only('tongue', (xx > 20) & (xx < 58) & (yy > 98) & (yy < 116))
only('blue', (xx > 55) & (xx < 100) & (yy > 88) & (yy < 125))
lab = d.argmin(-1)

lab[~inside] = names.index('bg')

# mode filter to kill one-pixel fringes
out = lab.copy()
for i in range(len(names)):
    m = nd.uniform_filter((lab == i).astype(np.float32), 5)
    if i == 0:
        best, bi = m, np.zeros_like(lab)
    else:
        sel = m > best
        best = np.where(sel, m, best)
        bi = np.where(sel, i, bi)
out = bi
img = cols[out].astype(np.uint8)
alpha = np.where(inside, 255, 0).astype(np.uint8)
Image.fromarray(np.dstack([img, alpha])).save(os.path.join(HERE, 'srcimg/badge-flat.png'))
print('wrote badge-flat.png', W, H)
