# cleanlogo.py: the logo as printed on their takeaway bag (public reel DaiXOZQiANh, frames 2.27-2.40 s), averaged, upscaled and
# reduced to two flat colours: swirl (red print) and lettering (white print), on transparent.
from PIL import Image, ImageFilter
import numpy as np, glob, sys
from scipy import ndimage as ndi
fs=sorted(glob.glob('frames/logo/*.jpg'))[8:]
box=(150,430,640,860)
ims=[np.asarray(Image.open(f).convert('RGB').crop(box),float) for f in fs]
ref=ims[-1]; g=lambda a:a.mean(2)
def shift_of(a,b):
    best=(1e9,0,0)
    for dy in range(-6,7):
        for dx in range(-6,7):
            s=np.roll(np.roll(a,dy,0),dx,1); d=np.abs(s[20:-20,20:-20]-b[20:-20,20:-20]).mean()
            if d<best[0]: best=(d,dy,dx)
    return best
acc=np.zeros_like(ref); n=0
for a in ims:
    d,dy,dx=shift_of(g(a),g(ref)); print('shift',dy,dx,round(d,2))
    if d<6: acc+=np.roll(np.roll(a,dy,0),dx,1); n+=1
avg=(acc/n).clip(0,255).astype('uint8'); print('averaged',n)
K=8
big=Image.fromarray(avg).resize((avg.shape[1]*K,avg.shape[0]*K),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.6))
a=np.asarray(big,float); R,G,B=a[...,0],a[...,1],a[...,2]
H,W=R.shape
# disc: dark or red, largest blob, filled
dark=(R+G+B)/3<150
red0=(R-G>45)
blob=ndi.binary_closing(dark|red0,iterations=6)
lab,nl=ndi.label(blob); sizes=ndi.sum(blob,lab,range(1,nl+1)); disc=lab==(1+int(np.argmax(sizes)))
disc=ndi.binary_fill_holes(disc); disc=ndi.binary_erosion(disc,iterations=10)
yy,xx=np.mgrid[0:H,0:W]
disc=(((xx/K-211.7)/151.0)**2+((yy/K-271.0)/146.0)**2)<0.955**2
sat=R-np.minimum(G,B)
red=(sat>52)&(R>105)&disc
white=(np.minimum(np.minimum(R,G),B)>132)&(sat<60)&disc
# the white letters S and A sit on top of the swirl: paint the swirl through underneath them, so it is one solid brush stroke
yy2,xx2=np.ogrid[-34:35,-34:35]; ball=(xx2**2+yy2**2)<=34**2
closed=ndi.binary_closing(red,structure=ball)
red=red|(closed&ndi.binary_dilation(white,iterations=14))
out=np.zeros((H,W,4),'uint8')
out[red]=(228,64,48,255); out[white]=(26,23,23,255)
Image.fromarray(out).save('logo-clean.png')
prev=Image.new('RGB',(W,H),(246,239,226)); prev.paste(Image.fromarray(out),(0,0),Image.fromarray(out)); prev.crop((60*K,125*K,365*K,420*K)).resize((1220,1180),Image.LANCZOS).save('logo-clean-preview.png')
Image.fromarray(out).crop((60*K,125*K,365*K,420*K)).save('logo-clean.png')
sw=np.zeros((H,W,4),'uint8'); sw[red]=(228,64,48,255)
Image.fromarray(sw).crop((60*K,125*K,365*K,420*K)).save('logo-swirl-only.png')
