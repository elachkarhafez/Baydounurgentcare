"""Crops their own Instagram images into media/. Whole frames or clean rectangular crops only, no cut-outs."""
import os
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); SRC=os.path.join(H,'srcimg'); OUT=os.path.join(H,'..','media')
J=[ # out, source, crop box, max width
 ('hero.jpg','post-12-DfzktuNIkbx.jpg',(0,300,1170,1470),1000),
 ('open.jpg','post-06-DgDAX1mtgIe.jpg',None,585),
 ('x-boxes.jpg','post-05-DgPZ35ptLm5.jpg',(150,1010,1170,2030),900),
 ('x-hands.jpg','post-03-DgYVVTGt92c.jpg',(0,40,525,565),525),
 ('x-trays.jpg','post-01-DgibZJNDYyX-3.jpg',(0,150,941,1091),900),
 ('x-candles.jpg','post-07-DgC4-lXNNbn.jpg',(0,1020,1320,2340),900),
 ('batroun.jpg','post-11-Df1lcqSNhIb.jpg',None,720),
 ('og-photo.jpg','post-12-DfzktuNIkbx.jpg',(0,640,1170,1500),1170),
]
for out,src,box,mw in J:
    im=Image.open(os.path.join(SRC,src)).convert('RGB')
    if box: im=im.crop(box)
    if im.width>mw: im=im.resize((mw,round(im.height*mw/im.width)),Image.LANCZOS)
    im.save(os.path.join(OUT,out),quality=84,optimize=True,progressive=True); print(out,im.size,os.path.getsize(os.path.join(OUT,out))//1024,'KB')
