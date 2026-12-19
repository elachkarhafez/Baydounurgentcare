import sys, numpy as np
from PIL import Image, ImageFilter, ImageDraw
src = Image.open(sys.argv[1]).convert('RGB')
S = 8
im = src.resize((src.width*S, src.height*S), Image.LANCZOS).filter(ImageFilter.GaussianBlur(S*0.45))
a = np.asarray(im).astype(float)
R,G,B = a[...,0],a[...,1],a[...,2]
L = .3*R+.59*G+.11*B
band = (np.mgrid[0:a.shape[0],0:a.shape[1]][0] > 154*S) & (np.mgrid[0:a.shape[0],0:a.shape[1]][0] < 171*S)
ink = np.where(band, L < 200, L < 165) & ~((R-G) > 55) & ~((G-R) > 10)
# disc mask: drop instagram ring and outside (centre ~131,131, inner disc radius ~ 118)
yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
cx, cy, r = 131*S, 131*S, 117.5*S
ink &= ((xx-cx)**2 + (yy-cy)**2) < r*r
m = Image.fromarray(np.where(ink, 0, 255).astype('uint8'))
# erase the strawberry (redrawn as vector)
if len(sys.argv) > 3:
    d = ImageDraw.Draw(m)
    pts = [tuple(float(v)*S for v in p.split(',')) for p in sys.argv[3].split(';')]
    d.polygon(pts, fill=255)
m.save(sys.argv[2])
print(m.size)
