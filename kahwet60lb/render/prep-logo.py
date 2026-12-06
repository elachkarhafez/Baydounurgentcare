"""Clean the 225px Omega menu logo into flat brand layers before tracing.
Source: https://s3.eu-central-1.amazonaws.com/act.omegapos.com/OmegaCloud/13948/brand/kahwet60.png
Output srcimg/logo-flat.png: red calligraphy, dark shadow/subline, transparent ground, 8x upscaled.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
S = 8
big = im.resize((im.width * S, im.height * S), Image.LANCZOS).filter(ImageFilter.GaussianBlur(3))
a = np.asarray(big).astype(float)
pal = {
    'red': np.array([182, 77, 68]),
    'dark': np.array([80, 72, 72]),
    'white': np.array([255, 255, 255]),
}
names = list(pal)
d = np.stack([np.linalg.norm(a - pal[n], axis=2) for n in names], -1)
lab = d.argmin(-1)
# the subline is dark ink only; its anti-aliased edges read as red, so fold them into dark
sub = np.zeros(lab.shape, bool); sub[1165:, :] = True
lab[(lab == 0) & sub] = 1
o = np.zeros((a.shape[0], a.shape[1], 4), np.uint8)
o[lab == 0] = [182, 77, 68, 255]
o[lab == 1] = [74, 62, 60, 255]
Image.fromarray(o).save(out)
print('ok', o.shape)
