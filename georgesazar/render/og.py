from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H=1200,630
cyan=(0x23,0xAC,0xCE); ink=(0x0D,0x10,0x14); sand=(0xF6,0xF0,0xE8)
im=Image.new('RGB',(W,H),cyan); d=ImageDraw.Draw(im)
B=lambda s:ImageFont.truetype('render/heros-bold.ttf',s)
R=lambda s:ImageFont.truetype('render/heros-regular.ttf',s)
def card(path,box,ang):
    c=Image.open(path).convert('RGB').resize(box,Image.LANCZOS)
    pad=10; f=Image.new('RGB',(box[0]+pad*2,box[1]+pad*2),(255,255,255)); f.paste(c,(pad,pad))
    f=f.convert('RGBA').rotate(ang,expand=True,resample=Image.BICUBIC)
    sh=Image.new('RGBA',f.size,(0,0,0,0)); sh.paste((0,0,0,90),mask=f.split()[3]); sh=sh.filter(ImageFilter.GaussianBlur(14))
    return f,sh
for p,box,ang,xy in [('media/hayat.webp',(290,290),6,(840,160)),('media/anghami.webp',(330,330),-5,(670,104))]:
    f,sh=card(p,box,ang); im.paste(sh,(xy[0]+8,xy[1]+16),sh); im.paste(f,xy,f)
av=Image.open('media/avatar-lg.webp').convert('RGB').resize((96,96),Image.LANCZOS)
m=Image.new('L',(96,96),0); ImageDraw.Draw(m).ellipse((0,0,95,95),fill=255)
d.ellipse((60,58,164,162),fill=(255,255,255)); im.paste(av,(64,62),m)
def outlined(xy,t,font):
    d.text((xy[0]+4,xy[1]+5),t,font=font,fill=ink,stroke_width=5,stroke_fill=ink)
    d.text(xy,t,font=font,fill=(255,255,255),stroke_width=5,stroke_fill=ink)
d.text((184,80),'@georgesazar',font=B(30),fill=ink)
d.text((184,120),'aka Basit Nation',font=R(26),fill=ink)
outlined((60,210),'Georges',B(92)); outlined((60,312),'Azar',B(92))
d.text((62,440),'Comedy reels in Lebanese Arabic and English',font=R(28),fill=ink)
x=60
for t in ['330K on Instagram','5.2M views on one reel']:
    w=d.textlength(t,font=B(26))+40
    d.rounded_rectangle((x,494,x+w,544),radius=25,fill=ink); d.text((x+20,503),t,font=B(26),fill=(255,255,255)); x+=w+14
d.rectangle((0,H-46,W,H),fill=ink)
d.text((60,H-36),'Concept site by ElaSystems  ·  Design proof, not his official page',font=R(22),fill=sand)
im.save('media/og.jpg',quality=88)
