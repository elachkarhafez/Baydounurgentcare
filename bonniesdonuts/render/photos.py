"""Their own Instagram photos -> media/*.webp, shown whole or as a clean rectangle crop (no cut-outs, no children).
Sources: render/srcimg/ig/ (post shortcodes in the names). Run: /usr/bin/python3 -I render/photos.py"""
import os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
SRC, OUT = os.path.join(HERE, 'srcimg/ig'), os.path.join(HERE, '../media')
JOBS = [  # out, source, crop box (None = whole), long edge
    ('glazed', 'post-01-DgkN_CCxatY.jpg', (0, 1100, 1206, 2144), 900),          # the glazed donut on wax paper
    ('coconut-rolls', 'post-02-DgjrclKxSxK.jpg', (0, 0, 1080, 1407), 900),        # coconut croissant cinnamon rolls
    ('five-pound', 'post-04-DgiYsrvPsM6.jpg', (520, 450, 1080, 870), 900),       # the 5 lb roll in its box
    ('pumpkin', 'post-05-DgSZqFXpd6C.jpg', None, 900),
    ('apple-cider', 'post-05-DgSZqFXpd6C-3.jpg', None, 900),
    ('christmas', 'post-06-DgSTkaFpeBE.jpg', None, 900),
    ('christmas-white', 'post-06-DgSTkaFpeBE-3.jpg', None, 900),
]
for name, src, box, edge in JOBS:
    im = Image.open(os.path.join(SRC, src)).convert('RGB')
    if box:
        im = im.crop(box)
    s = edge / max(im.size)
    if s < 1:
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.webp'), quality=80, method=6)
    print(name, im.size)
