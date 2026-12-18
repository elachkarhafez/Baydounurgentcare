# Wordmark for Bighamzzz Reviews (he has no logo): his reel caption lettering, Roboto Condensed Black Italic
# (matched over the "KINGS BAKERY Protein dough" caption on reel Dg_R2tPNJEk), stacked two lines like his caption blocks.
import os
from PIL import Image,ImageDraw,ImageFont
H=os.path.dirname(os.path.abspath(__file__))
f=ImageFont.truetype(os.path.join(H,'srcimg/RobotoCondensed-Italic.ttf'),240); f.set_variation_by_name('Black Italic')
W,Hh=1240,560; im=Image.new('RGB',(W,Hh),'white'); d=ImageDraw.Draw(im)
d.text((40,10),'BIGHAMZZZ',font=f,fill='#000000')
d.text((40,270),'REVIEWS',font=f,fill='#000000')
bb=im.convert('L').point(lambda v:255-v).getbbox(); print(bb)
im.save(os.path.join(H,'srcimg/logo.png'))
