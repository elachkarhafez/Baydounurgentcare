"""Rebuilds a clean logo from the cover of reel Df79xWUouGC (their logo set large in white over a blurred photo).
The only other public copy is the 150 px avatar. White top-hat (thin bright strokes minus the smooth backdrop),
hysteresis threshold, specks dropped. Output: srcimg/logo.png (dark ink on transparent), 2x."""
import os
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
H=os.path.dirname(os.path.abspath(__file__))
im=Image.open(os.path.join(H,'srcimg/reelcover-Df79xWUouGC.jpg')).convert('RGB')
box=(215,665,1005,1065)
c=im.crop(box)
c=c.resize((c.width*3,c.height*3),Image.LANCZOS)
a=np.asarray(c).astype(float)
th=np.zeros(a.shape[:2])
for i in range(3):
    ch=ndi.gaussian_filter(a[...,i],2.2)
    th=np.maximum(th, ch-ndi.grey_opening(ch,size=(51,51)))
# half-maximum of each stroke's own peak, so the weight is true whatever sits behind it
peak=ndi.gaussian_filter(ndi.grey_dilation(th,size=(41,41)),6)
k=np.full(th.shape,.5); k[870:,:]=.4   # the script is a hairline: keep a little more of it
m=(th>k*peak)&(peak>26)&(th>12)
m[:45,:]=False; m[1150:,:]=False   # bits of the other brand's logo above and below
lab,n=ndi.label(m)
sizes=ndi.sum(m,lab,range(1,n+1))
m=np.isin(lab,[i+1 for i,s in enumerate(sizes) if s>=260])
# the hairline rule between the wordmark and the script is a plain rule: redraw it clean at its measured place
ys,xs=np.nonzero(m[790:850,:]); 
ry=int(np.median(ys))+790; rx0,rx1=xs.min(),xs.max()
m[770:870,:]=False
m[ry-3:ry+3,rx0:rx1]=True
al=ndi.gaussian_filter(m.astype(float),1.6)
al=np.clip((al-.3)/.4,0,1)
print('rule',ry,rx0,rx1)
out=np.zeros(a.shape[:2]+(4,),np.uint8); out[...,:3]=(62,47,41); out[...,3]=(al*255).astype(np.uint8)
Image.fromarray(out).save(os.path.join(H,'srcimg/logo.png'))
bgp=Image.new('RGB',c.size,(243,234,224)); bgp.paste(Image.fromarray(out),(0,0),Image.fromarray(out)); bgp.save(os.path.join(H,'srcimg/logo-check.png'))
