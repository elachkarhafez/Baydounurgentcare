"""Cleans the 960 px Facebook profile logo (JPEG, soft edges, grey card) into a flat 3-colour transparent PNG for trace.py.
Run: python -I cleanlogo.py   -> srcimg/logo-clean.png
Classes: letter/flower red, flower shadow red (only inside the flower boxes), vine green. Colours are medians of the source pixels."""
import os
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
src = Image.open(os.path.join(HERE, 'srcimg/logo-facebook-960.jpg')).convert('RGB').crop((60, 150, 870, 790))
K = 4
big = src.resize((src.width * K, src.height * K), Image.LANCZOS)
from PIL import ImageFilter
a = np.asarray(big.filter(ImageFilter.GaussianBlur(K * .9))).astype(np.int32)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
redall = (r - np.maximum(g, b)) > 62
a2 = np.asarray(big.filter(ImageFilter.GaussianBlur(K * .5))).astype(np.int32)
green = ((a2[..., 1] - a2[..., 0]) > 20) & ((a2[..., 1] - a2[..., 2]) > 13) & ~redall
# flower boxes in crop px (x0,y0,x1,y1): shadows only count inside these
boxes = [(445, 95, 660, 250), (380, 495, 520, 580)]
inbox = np.zeros(r.shape, bool)
for x0, y0, x1, y1 in boxes:
    inbox[y0 * K:y1 * K, x0 * K:x1 * K] = True
shadow = redall & inbox & (r < 150)
from scipy import ndimage as ndi
shadow = ndi.binary_opening(shadow, iterations=K)
lab, n = ndi.label(shadow)
if n:
    sizes = ndi.sum(shadow, lab, range(1, n + 1))
    shadow = np.isin(lab, [i + 1 for i, v in enumerate(sizes) if v > 60 * K * K])
red = redall & ~shadow
def med(m):
    return tuple(int(v) for v in np.median(a[m], axis=0))
print('red', med(red & (r > 170)), 'shadow', med(shadow) if shadow.any() else None, 'green', med(green & (g - r > 40)))
out = np.zeros(a.shape[:2] + (4,), np.uint8)
RED, SH, GR = (200, 16, 30), (122, 8, 18), (46, 110, 40)
out[red] = RED + (255,); out[shadow] = SH + (255,); out[green & ~red & ~shadow] = GR + (255,)
Image.fromarray(out).resize((src.width * 2, src.height * 2), Image.LANCZOS).save(os.path.join(HERE, 'srcimg/logo-clean.png'))
Image.fromarray(out).convert('RGB').resize((src.width, src.height), Image.LANCZOS).save('/private/tmp/claude-501/s/177707340290/scratchpad/leb/nasmabeyrouth/work/clean-view.png')
