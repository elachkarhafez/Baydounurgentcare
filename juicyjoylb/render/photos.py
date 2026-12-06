"""Clean rectangle crops of their own Instagram photos (public post images, /media/?size=l). Nothing is cut out or masked."""
import os, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(H, '..', 'media')
J = [  # name, source file, crop box, max width
 ('kinder',    'p01-Dax65TMIaM7.jpg', (0, 400, 720, 1120), 720),
 ('redvelvet', 'p02-DbBZOTIoIlw.jpg', (0, 300, 720, 1200), 720),
 ('mini',      'p03-Da5sAv-CB15.jpg', (0, 44, 1080, 1394), 900),
 ('dip',       'p04-Da5i2eVogHY.jpg', (0, 150, 720, 1050), 720),
 ('smores',    'p05-Daqby0FosR0.jpg', (0, 200, 720, 1100), 720),
 ('scoop',     'p08-DaT0geqIPqM.jpg', (0, 330, 720, 1230), 720),
 ('bueno',     'p09-DaOTBfeor2p.jpg', (0, 60, 1080, 1410), 900),
 ('boxes',     'p06-Dan-IOcoPrp.jpg', (0, 600, 720, 1280), 720),
 ('cups',      'p07-DaV0GiCoaTO.jpg', (0, 300, 1080, 1650), 900),
 ('grapes',    'p10-DaDMAY1o8rm.jpg', (0, 120, 720, 1020), 720),
 ('torch',     'p11-DXtr0gYiHJ_.jpg', (0, 300, 640, 1100), 640),
 ('sign',      'p12-DVtr7_1iG65.jpg', (0, 150, 640, 950), 640),
]
sheet = Image.new('RGB', (6 * 260, 2 * 330), 'white')
for i, (n, f, box, mw) in enumerate(J):
    im = Image.open(os.path.join(SRC, f)).convert('RGB').crop(box)
    if im.width > mw: im = im.resize((mw, round(im.height * mw / im.width)), Image.LANCZOS)
    im.save(os.path.join(OUT, n + '.webp'), 'WEBP', quality=80, method=6)
    print(n, im.size, os.path.getsize(os.path.join(OUT, n + '.webp')) // 1024, 'KB')
    t = im.copy(); t.thumbnail((250, 320)); sheet.paste(t, ((i % 6) * 260 + 5, (i // 6) * 330 + 5))
sheet.save(os.path.join(SRC, '..', 'crops.jpg'), quality=85)
