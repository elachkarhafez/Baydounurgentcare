"""DEMO ONLY. Draws the fake 'Demo Diner' logo from text so the tracer has something to trace.
It is not a real business. Run: /usr/bin/python3 -I make-logo.py  -> srcimg/demo-logo.png (transparent, deliberately small
so trace.py has to upscale it)."""
import os
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)) + '/'
W, H, S = 460, 150, 4  # drawn 4x then shrunk, like a logo saved small off a profile picture
im = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
dr = ImageDraw.Draw(im)
ORANGE, YELLOW, CREAM = (242, 107, 29, 255), (255, 197, 49, 255), (246, 231, 200, 255)
cx, cy, r, w = 75 * S, 75 * S, 58 * S, 13 * S
dr.ellipse((cx - r, cy - r, cx + r, cy + r), outline=ORANGE, width=w)       # the ring
dr.ellipse((cx - 24 * S, cy - 24 * S, cx + 24 * S, cy + 24 * S), fill=YELLOW)  # the yolk
big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', 74 * S)
small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30 * S)
dr.text((158 * S, 12 * S), 'DEMO', font=big, fill=CREAM)
x = 162 * S
for ch in 'DINER':  # letter-spaced second line
    dr.text((x, 100 * S), ch, font=small, fill=ORANGE)
    x += dr.textlength(ch, font=small) + 14 * S
im.resize((W, H), Image.LANCZOS).save(D + 'srcimg/demo-logo.png')
print('srcimg/demo-logo.png', W, H)
