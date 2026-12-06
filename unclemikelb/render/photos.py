"""Crops the public TikTok post covers of @unclemikelb (from the official creator embed, saved in render/srcimg/tt) into media/.
Whole rectangles only, no cut-outs. Run: python -I render/photos.py"""
import os, glob
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, 'srcimg', 'tt'); OUT = os.path.join(os.path.dirname(HERE), 'media')
os.makedirs(OUT, exist_ok=True)
def src(n): return glob.glob(os.path.join(SRC, '%02d-*.jpg' % n))[0]
def cut(n, box, size, name, q=80):
    im = Image.open(src(n)).convert('RGB')
    if box: im = im.crop(box)
    im = im.resize(size, Image.LANCZOS); p = os.path.join(OUT, name)
    im.save(p, quality=q, method=6) if name.endswith('.webp') else im.save(p, quality=q)
    print(name, im.size, os.path.getsize(p) // 1024, 'KB')
# hero and "how hungry" frames, 4:3
cut(1, (0, 420, 1080, 1230), (960, 720), 'tray.webp')            # broasted pieces on the draining tray, between the two baked captions
cut(5, (0, 430, 900, 1105), (960, 720), 'tender.webp')           # a tender in hand over the red set
cut(9, (0, 400, 1080, 1210), (960, 720), 'box.webp')            # the yellow box opened: chicken and fries
cut(3, (0, 1485, 2160, 2700), (1280, 720), 'boxfront.webp', 82)   # their box front: UNCLE MIKE / GOOD FREAK'N CHICKEN
# feed rail, 3:4
cut(6, (0, 330, 900, 1530), (720, 960), 'feed-shades.webp')
cut(8, (0, 330, 900, 1530), (720, 960), 'feed-pour.webp')
cut(7, (0, 330, 900, 1530), (720, 960), 'feed-dips.webp')
cut(4, (0, 330, 900, 1530), (720, 960), 'feed-delivery.webp')
cut(3, None, (864, 1080), 'poster.webp', 82)                     # the sandwich poster, whole 4:5
cut(5, (0, 330, 900, 1455), (720, 900), 'pick-tender.webp')
cut(1, (0, 430, 1080, 1780), (720, 900), 'pick-tray.webp')
cut(3, None, (1080, 1350), 'og-photo.jpg', 88)
