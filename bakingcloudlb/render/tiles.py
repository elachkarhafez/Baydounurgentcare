"""Square tiles for the pair card, clean rectangle crops of their own photos (no cut-outs).  python -I tiles.py"""
import os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); M = os.path.join(os.path.dirname(H), 'media'); SRC = os.path.join(H, 'srcimg')  # sources live in srcimg (not deployed)
def tile(src, name, box, w=560):
    im = Image.open(os.path.join(SRC, src)).convert('RGB').crop(box).resize((w, w), Image.LANCZOS)
    im.save(os.path.join(M, name), quality=80, optimize=True, progressive=True); print(name)
tile('pinsa-salad.jpg', 't-margarita.jpg', (590, 150, 1200, 760))
tile('prosciutto.jpg', 't-prosciutto.jpg', (0, 128, 512, 640))
tile('strawberry.jpg', 't-strawberry.jpg', (0, 100, 810, 910))
tile('caesar.jpg', 't-caesar.jpg', (0, 230, 810, 1040))
tile('fattoush.jpg', 't-fattoush.jpg', (0, 240, 810, 1050))
tile('cloud-pesto.jpg', 't-cloudmozz.jpg', (135, 0, 945, 810))
tile('cloud-spicy.jpg', 't-cloudspicy.jpg', (135, 0, 945, 810))
# hero: drop the scallop of their card along the top edge, keep 4:3
im = Image.open(os.path.join(SRC, 'pinsa-salad.jpg')).convert('RGB'); im.crop((0, 22, 1200, 897)).resize((1100, 802), Image.LANCZOS).save(os.path.join(M, 'hero.jpg'), quality=80, optimize=True, progressive=True)
