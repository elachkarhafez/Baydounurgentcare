"""Draws the thefoodblog.lb wordmark as she writes her handle (TikTok Sans ExtraBold, the face her TikTok profile sets it in),
with the dot of .lb drawn as the map pin she puts on every highlight. Output: srcimg/logo.png, traced by kit/prime/trace.py.
Run: /usr/bin/python3 -I make-logo.py <TikTokSans-ExtraBold.ttf>"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
font = ImageFont.truetype(sys.argv[1], 400)
INK, PIN = (70, 42, 29, 255), (189, 30, 54, 255)
W, H = 3400, 640
img = Image.new('RGBA', (W, H), (255, 255, 255, 0))
d = ImageDraw.Draw(img)
x, base = 40, 470
for ch in 'thefoodblog':
    d.text((x, base), ch, font=font, fill=INK, anchor='ls')
    x += font.getlength(ch) - 6
# the pin: a teardrop whose tip sits on the baseline, with a round hole
cx, r = x + 105, 82
top = base - 250
d.ellipse((cx - r, top, cx + r, top + 2 * r), fill=PIN)
d.polygon([(cx - r * .86, top + r * 1.5), (cx + r * .86, top + r * 1.5), (cx, base)], fill=PIN)
hr = 32
d.ellipse((cx - hr, top + r - hr, cx + hr, top + r + hr), fill=(255, 255, 255, 0))
x = cx + r + 26
for ch in 'lb':
    d.text((x, base), ch, font=font, fill=INK, anchor='ls')
    x += font.getlength(ch) - 6
img = img.crop(img.getbbox())
pad = Image.new('RGBA', (img.width + 40, img.height + 40), (255, 255, 255, 0))
pad.paste(img, (20, 20))
pad.save(os.path.join(HERE, 'srcimg', 'logo.png'))
print(pad.size)
