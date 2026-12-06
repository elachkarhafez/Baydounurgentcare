"""photos.py: crops whole rectangles out of frames of their public reels (captured in headless Chromium, no ffmpeg) into ../media/*.webp.
Run: ~/.local/ela-py/bin/python -I render/photos.py <frames dir>   (frames dir holds full/ and clean/ with <code>-<seconds>.jpg)
Nothing is masked or cut out: every output is one plain rectangle of one frame."""
import os, sys
from PIL import Image, ImageEnhance
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'media'); SRC = sys.argv[1]
CROPS = {
  # name: (frame, box, out width)
  'hero-1':  ('clean/DgXn63dhLuk-024.30.jpg', (0, 560, 720, 1100), 720),   # Burger Bomb whole, their reel
  'hero-2':  ('full/DgXn63dhLuk-005.17.jpg',  (0, 700, 720, 1240), 720),   # on the board, cut
  'hero-3':  ('full/DgXn63dhLuk-019.65.jpg',  (0, 700, 720, 1240), 720),   # inside
  't-bomb':  ('full/DgaMs5FBBnb-055.91.jpg',  (0, 700, 720, 1240), 640),
  't-royal': ('full/DaiXOZQiANh-000.88.jpg',  (0, 480, 720, 1020), 640),   # @foostlb reel
  't-pizza': ('full/DaiXOZQiANh-014.97.jpg',  (0, 420, 720, 960), 640),
  't-burrito': ('full/DaiXOZQiANh-025.54.jpg', (0, 420, 720, 960), 640),
  't-pie':   ('full/DaiXOZQiANh-029.06.jpg',  (0, 400, 720, 940), 640),
  't-pop':   ('full/DaiXOZQiANh-011.45.jpg',  (0, 380, 720, 920), 640),
  't-new':   ('full/Dgcxb4SBd3K-032.90.jpg',  (27, 780, 693, 1280), 640),
  't-boat':  ('clean/Dgh7DZ4hnLq-001.50.jpg', (0, 730, 720, 1270), 640),
  'card':    ('full/DgaMs5FBBnb-004.79.jpg',  (0, 700, 720, 1240), 640),
  'roots':   ('full/DgNUx00hhD8-027.72.jpg',  (0, 330, 720, 870), 720),
  'faraya':  ('clean/DgSeQirhZAJ-043.30.jpg', (0, 380, 720, 920), 720),
  'soup':    ('clean/DgfaJhxMu73-014.70.jpg', (0, 400, 720, 940), 640),
}
os.makedirs(OUT, exist_ok=True)
for name, (f, box, w) in CROPS.items():
    im = Image.open(os.path.join(SRC, f)).convert('RGB').crop(box)
    if im.width != w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im = ImageEnhance.Sharpness(im).enhance(1.15)
    im.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=80, method=6)
    print(name, im.size, os.path.getsize(os.path.join(OUT, name + '.webp')) // 1024, 'KB')
