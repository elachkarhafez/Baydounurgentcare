import sys
from PIL import Image, ImageFilter
import numpy as np
src, outdir = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB').crop((866,138,1154,296))
print('corner px', im.getpixel((2,2)), im.getpixel((277,2)), im.getpixel((2,142)), im.getpixel((277,142)))
N = 10
big = im.resize((im.width*N, im.height*N), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.2))
a = np.asarray(big).astype(float)
r,g,b = a[...,0],a[...,1],a[...,2]
orange = (g > 92)
dark = (~orange) & (g > 14)
# report sampled colours
src_a = np.asarray(im).astype(float)
so = src_a[(src_a[...,1]>130)&(src_a[...,0]>220)]
sd = src_a[(src_a[...,0]<50)]
print('orange median', np.median(so,axis=0), len(so)); print('dark median', np.median(sd,axis=0), len(sd))
H,W = orange.shape
def save(mask, col, name):
    out = np.zeros((H,W,4),np.uint8); out[mask] = (*col,255); Image.fromarray(out).save(f'{outdir}/{name}')
save(orange,(244,154,52),'orange.png')
sm = np.asarray(Image.fromarray(((orange|dark)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7))) > 127   # smooth the plate edge: far fewer nodes
sm = sm.copy(); sm[1150:] = (orange|dark)[1150:]   # the thin tagline under the plate keeps its own edge
save(sm,(34,24,22),'sil.png')
both = np.zeros((H,W,4),np.uint8); both[dark]=(34,24,22,255); both[orange]=(244,154,52,255); Image.fromarray(both).save(f'{outdir}/both.png')
