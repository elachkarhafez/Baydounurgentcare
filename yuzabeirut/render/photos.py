"""Crops Yu-Za's own posts and reel frames into the site's photos (whole rectangles only, no cut-outs).
Run: python -I photos.py <scratch dir with big/ and fx/>   Sources are listed per file below."""
import sys, os
from PIL import Image
S = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'media', 'photos')
JOBS = [
    # name, source, crop box, output width, quality
    ('ramen',      'big/DfzQUvcob4V.jpg',        (0, 700, 2256, 2392),  1500, 80),  # post DfzQUvcob4V 'Wagyu meets the ultimate shoyu ramen'
    ('ramen-tall', 'big/DfzQUvcob4V.jpg',        (600, 608, 2256, 2816), 900, 80),
    ('flames',     'fx/Df9rBAOoPfK-10.8.png',    (0, 0, 720, 960),       720, 82),  # reel Df9rBAOoPfK 'the Kushi Yaki station'
    ('chef',       'fx/Df9rBAOoPfK-3.3.png',     (0, 150, 720, 1110),    720, 82),
    ('wagyu',      'fx/Df9rBAOoPfK-16.8.png',    (0, 150, 720, 1110),    720, 82),
    ('plated',     'fx/Df9rBAOoPfK-21.3.png',    (0, 120, 720, 1080),    720, 82),
    ('table',      'fx/DgW9xY3oUkF-0.3.png',     (0, 560, 720, 1280),    720, 82),  # reel DgW9xY3oUkF 'You ordered the whole table'
    ('sando',      'big/DgezOHRIGTS.jpg',        (72, 0, 2184, 2816),    900, 80),  # post DgezOHRIGTS 'Chicken Katsu Sando > everything else'
    ('gyoza',      'big/DgPSyvTIcia.jpg',        (35, 0, 1046, 1348),    900, 80),  # post DgPSyvTIcia 'straight to the gyoza'
    ('spread',     'big/DgHbwrLozyM.jpg',        (72, 0, 2184, 2816),    900, 80),  # post DgHbwrLozyM
    ('room',       'big/Df7TzO6I8Ks.jpg',        (0, 290, 1136, 1142),  1136, 82),  # post Df7TzO6I8Ks 'No wrong orders here'
    ('sign',       'fx/DgAkDuKonR2-1.9.png',     (0, 130, 720, 850),     720, 84),  # collab reel DgAkDuKonR2 by @chefayacooks, on Yu-Za's grid
    ('front',      'fx/DgAkDuKonR2-72.6.png',    (0, 370, 720, 910),     720, 84),
]
os.makedirs(OUT, exist_ok=True)
for name, src, box, w, q in JOBS:
    im = Image.open(os.path.join(S, src)).convert('RGB').crop(box)
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    f = os.path.join(OUT, name + '.webp'); im.save(f, 'WEBP', quality=q, method=6)
    print(name, im.size, os.path.getsize(f) // 1024, 'KB')
