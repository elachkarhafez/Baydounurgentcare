import sys,os
from PIL import Image, ImageDraw
files=sys.argv[2:]; out=sys.argv[1]
W=300; H=225; cols=8
rows=(len(files)+cols-1)//cols
S=Image.new('RGB',(cols*(W+6),rows*(H+28)),'white'); d=ImageDraw.Draw(S)
for k,f in enumerate(files):
    try:
        im=Image.open(f); sz=im.size; im=im.convert('RGB'); im.thumbnail((W,H))
    except Exception as e: continue
    x=k%cols*(W+6); y=k//cols*(H+28)
    S.paste(im,(x+(W-im.width)//2,y+(H-im.height)//2))
    d.text((x+2,y+H+4),f"{os.path.basename(f)[:26]} {sz[0]}x{sz[1]}",fill='black')
S.save(out,quality=82)
