"""Crops the public @snackd.lb post images (saved by kit/research/brand.mjs) into the site's media/. Whole rectangles only.
Run: python -I render/photos.py <brief/img dir>"""
import os, sys
from PIL import Image
SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'media')
os.makedirs(OUT, exist_ok=True)
def cut(src, box, size, name, q=80):
    im = Image.open(os.path.join(SRC, src)).convert('RGB')
    if box: im = im.crop(box)
    im = im.resize(size, Image.LANCZOS)
    im.save(os.path.join(OUT, name), quality=q, method=6) if name.endswith('.webp') else im.save(os.path.join(OUT, name), quality=q)
    print(name, im.size, os.path.getsize(os.path.join(OUT, name)) // 1024, 'KB')
# "what I would feed" slides: the product spread under their baked heading, full width (red matches the page red)
for s, n in (('post-03-DZrc8YfAExo-2.jpg', 'crush'), ('post-03-DZrc8YfAExo-3.jpg', 'ex'), ('post-03-DZrc8YfAExo-4.jpg', 'bestfriend')):
    cut(s, (0, 500, 1485, 1740), (1080, 902), 'feed-%s.webp' % n, 82)
# "a post you can taste" close-ups: the half under the baked caption for the hero, the half above it for the cards
for s, n in (('post-07-DWnvdUuAMq0-2.jpg', 'glaze'), ('post-07-DWnvdUuAMq0-3.jpg', 'chicken'), ('post-07-DWnvdUuAMq0-4.jpg', 'smash')):
    cut(s, (180, 990, 1261, 1801), (960, 720), 'taste-%s.webp' % n, 78)
cut('post-07-DWnvdUuAMq0-4.jpg', (153, 0, 1287, 850), (720, 540), 'card-smash.webp', 78)
cut('post-01-DVOt1CbAn80.jpg', (0, 620, 640, 1100), (640, 480), 'card-strips.webp', 80)
cut('post-10-DV_ZTY3AoDx.jpg', (0, 40, 640, 520), (640, 480), 'card-popcorn.webp', 80)
cut('post-08-DWlRJXegCQm.jpg', (40, 520, 720, 1030), (640, 480), 'card-wrap.webp', 80)
# "which sauce are you?" slides, whole
for s, n in (('post-11-DVyZYkJAjO8.jpg', 'cover'), ('post-11-DVyZYkJAjO8-3.jpg', 'honey'), ('post-11-DVyZYkJAjO8-4.jpg', 'secret')):
    cut(s, None, (720, 900), 'sauce-%s.webp' % n, 80)
cut('post-03-DZrc8YfAExo-4.jpg', (0, 500, 1485, 1740), (1080, 902), 'og-photo.jpg', 88)
