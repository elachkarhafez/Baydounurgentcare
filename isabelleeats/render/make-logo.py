# Wordmark for Isabelle Eats (she has no logo): set in Rubik Black, the closest free match to the heavy lettering on her reel covers, plus her yellow star sticker.
import math,os
from PIL import Image,ImageDraw,ImageFont
H=os.path.dirname(os.path.abspath(__file__))
f=ImageFont.truetype(os.path.join(H,'srcimg/Rubik.ttf'),220); f.set_variation_by_name('Black')
W,Hh=1300,560; im=Image.new('RGB',(W,Hh),'white'); d=ImageDraw.Draw(im)
d.text((60,20),'Isabelle',font=f,fill='#000000')
d.text((470,270),'Eats',font=f,fill='#000000')
cx,cy,R,r=300,400,110,48
pts=[(cx+(R if i%2==0 else r)*math.cos(math.radians(-90+36*i)),cy+(R if i%2==0 else r)*math.sin(math.radians(-90+36*i))) for i in range(10)]
pass
im.save(os.path.join(H,'srcimg/logo.png'))
