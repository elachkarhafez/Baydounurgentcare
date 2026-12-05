"""Clean rectangle crops of their own photos -> ../media/*.webp. Sources (downloaded to srcimg/photos/):
squeakswindowcleaning.com /assets (hero, about, hire pages) and public Instagram post covers of
@squeakswindowcleaningmi, @squeakscommercial. Whole photos, plain crops only, never cut-outs.
Run: /usr/bin/python3 -I photos.py <folder with the downloaded files>"""
import os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1]
OUT = os.path.join(HERE, '..', 'media')
os.makedirs(OUT, exist_ok=True)

# name: (file, aspect w/h, focus x 0-1, focus y 0-1, max width)
JOBS = {
    'hero': ('site-09.webp', 4 / 3, .5, .5, 1200),
    'storefront': ('site-05.webp', 1, .55, .42, 800),
    'signs': ('IMG_8542_1774659471629-Cctb0jkk.webp', 4 / 3, .5, .5, 900),
    'homeowner': ('site-08.webp', 4 / 3, .5, .5, 900),
    'cleaneats': ('post-01-Df2LY04RiD7.jpg', 1, .5, .5, 800),
    'solar': ('post-02-Da1qE7GMo8S.jpg', 1, .5, .78, 640),
    'kiki': ('com-post-02-DVNAe95jLFo.jpg', 1, .5, .55, 640),
    'restaurant': ('com-post-01-DWNMyfGjNh4.jpg', 1, .5, .45, 640),
}

for name, (f, ar, fx, fy, mw) in JOBS.items():
    im = Image.open(os.path.join(SRC, f)).convert('RGB')
    W, H = im.size
    if W / H > ar:
        w, h = round(H * ar), H
    else:
        w, h = W, round(W / ar)
    x = min(max(0, round(fx * W - w / 2)), W - w)
    y = min(max(0, round(fy * H - h / 2)), H - h)
    c = im.crop((x, y, x + w, y + h))
    if c.width > mw:
        c = c.resize((mw, round(mw / ar)), Image.LANCZOS)
    c.save(os.path.join(OUT, name + '.webp'), quality=78, method=6)
    print(name, c.size)
