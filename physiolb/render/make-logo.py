"""CONCEPT ONLY. Draws the invented 'Qawam Physio' mark (head dot + five vertebrae on a gentle S) and wordmark
so trace.py has something to trace. Not a real business. Run: /usr/bin/python3 -I make-logo.py <YoungSerif.ttf> <Schibsted.ttf>"""
import os, sys, math
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)) + '/'
serif, grot = sys.argv[1], sys.argv[2]
S = 4
W, H = 520 * S, 150 * S
INK, CLAY = (29, 42, 56, 255), (180, 85, 60, 255)
im = Image.new('RGBA', (W, H), (0, 0, 0, 0))

def pill(cx, cy, w, h, ang, col):
    t = Image.new('RGBA', (int(w + 8), int(h + 8)), (0, 0, 0, 0))
    ImageDraw.Draw(t).rounded_rectangle((4, 4, 4 + w, 4 + h), radius=h / 2, fill=col)
    t = t.rotate(ang, resample=Image.BICUBIC, expand=True)
    im.alpha_composite(t, (int(cx - t.width / 2), int(cy - t.height / 2)))

# the spine: x follows a soft S, each vertebra tilts with the curve and gets a little wider going down
dr = ImageDraw.Draw(im)
hx, hy, hr = 64 * S, 22 * S, 11 * S
dr.ellipse((hx - hr, hy - hr, hx + hr, hy + hr), fill=CLAY)
for i in range(5):
    t = i / 4
    y = (46 + i * 21) * S
    x = (64 + 7 * math.sin(t * math.pi * 1.6 - .3)) * S
    dx = 9 * 1.6 * math.pi / 4 * math.cos(t * math.pi * 1.6 - .3)
    ang = -math.degrees(math.atan2(dx, 20)) * .28
    w = (30 + i * 4) * S
    pill(x, y, w, 12.5 * S, ang, INK)

big = ImageFont.truetype(serif, 68 * S)
dr.text((116 * S, 22 * S), 'Qawam', font=big, fill=INK)
small = ImageFont.truetype(grot, 17 * S)
try:
    small.set_variation_by_name('SemiBold')
except Exception:
    pass
x = 120 * S
for ch in 'PHYSIOTHERAPY':
    dr.text((x, 112 * S), ch, font=small, fill=CLAY)
    x += dr.textlength(ch, font=small) + 6.2 * S
os.makedirs(D + 'srcimg', exist_ok=True)
im.save(D + 'srcimg/logo.png')
print('srcimg/logo.png', im.size)
