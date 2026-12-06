"""Crops Qatch's own Instagram photos (whole rectangles, no cut-outs) into ../media/*.webp.
Run: python -I render/photos.py <dir with the downloaded post images>"""
import sys, os
from PIL import Image
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'media')
os.makedirs(OUT, exist_ok=True)
J = [  # name, source, crop box (None = whole), output width
    ('share', 'post-04-Dfzn5FojbOL.jpg', (0, 540, 1080, 1350), 960),      # their "Made for sharing" spread
    ('moules', 'post-09-DfHv6OhikFr.jpg', (0, 650, 1080, 1460), 960),     # Thursday moules et frites pot
    ('room', 'post-03-DgFZopNGEKR.jpg', (0, 0, 1080, 760), 960),          # scale wall, black fish, teal slats
    ('table', 'post-11-De1gn3OkqXB.jpg', (0, 760, 1080, 1570), 960),      # open sushi plates and the paper menu
    ('riceless', 'post-12-DewdEsIgmB4.jpg', (0, 400, 720, 940), 720),     # rice-less salmon rolls
    ('mat', 'post-10-De9clY9FUAY.jpg', (0, 128, 512, 512), 512),          # rice-less rolls on the bamboo mat
    ('pick', 'post-02-DgP2CgTjSCy.jpg', (0, 0, 512, 512), 512),           # chopsticks
    ('crunch', 'post-06-DfhiRgGmjPH.jpg', (0, 64, 512, 576), 512),        # crunchy roll
    ('wine', 'post-08-DfSgmIqjPGj.jpg', (0, 128, 512, 512), 512),         # plate and a glass
]
for name, src, box, w in J:
    im = Image.open(os.path.join(SRC, src)).convert('RGB')
    if box: im = im.crop(box)
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=80, method=6)
    print(name, im.size, os.path.getsize(os.path.join(OUT, name + '.webp')) // 1024, 'KB')
