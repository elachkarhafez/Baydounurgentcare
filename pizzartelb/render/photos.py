"""Crops their own post images and reel frames (whole rectangles, nothing cut out) into media/*.webp.
Run: ~/.local/ela-py/bin/python -I photos.py"""
import os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(H, 'srcimg'); OUT = os.path.join(os.path.dirname(H), 'media')
os.makedirs(OUT, exist_ok=True)
def crop(src, name, ratio, y=.5, x=.5, w=None, q=80):
    im = Image.open(os.path.join(SRC, src)).convert('RGB'); W, Hh = im.size
    cw, ch = (W, round(W / ratio)) if W / Hh < ratio else (round(Hh * ratio), Hh)
    x0 = round((W - cw) * x); y0 = round((Hh - ch) * y)
    im = im.crop((x0, y0, x0 + cw, y0 + ch))
    if w and im.width > w: im = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
    im.save(os.path.join(OUT, name), quality=q, method=6); return im.size
J = [
  # the hero sequence, 4:3 from reel DfhLPguCE_M and Dge-5TrjUos
  ('frames/DfhLPguCE_M-0033.jpg', 'seq-1.webp', 4/3, .52), ('frames/DfhLPguCE_M-0053.jpg', 'seq-2.webp', 4/3, .62),
  ('frames/Dge-5TrjUos-0063.jpg', 'seq-3.webp', 4/3, .42), ('frames/DfhLPguCE_M-0093.jpg', 'seq-4.webp', 4/3, .55),
  ('frames/DfhLPguCE_M-0103.jpg', 'seq-5.webp', 4/3, .50), ('frames/DfhLPguCE_M-0113.jpg', 'seq-6.webp', 4/3, .50),
  # on the marble, 1:1
  ('post-04-DgZ4DBgolOp.jpg', 'm-table.webp', 1, .55), ('post-07-Df106yDhV2Q.jpg', 'm-goat.webp', 1, 1.0),
  ('frames/DfCVKXTFdZr-0053.jpg', 'm-two.webp', 1, .22), ('frames/Dge-5TrjUos-0093.jpg', 'm-pair.webp', 1, .55),
  ('post-10-DfHkTt_lLzQ.jpg', 'm-zahle.webp', 1, .7), ('post-08-Dfo88Val8ys.jpg', 'm-oven.webp', 1, .45),
  # posters whole
  ('post-01-Df7Sfm_hgg_.jpg', 'thursday.webp', 4/5, .5), ('post-02-Df7Djy4BinN-2.jpg', 'pinsa-1.webp', 4/5, .5), ('post-02-Df7Djy4BinN-3.jpg', 'pinsa-2.webp', 4/5, .5),
  # find us
  ('frames/Dge-5TrjUos-0173.jpg', 'oven.webp', 1, .42, 480),
]
for j in J: print(j[1], crop(j[0], j[1], j[2], j[3], w=j[4] if len(j) > 4 else 900))
# the link preview photo: a frame of reel DfCVKXTFdZr, 8:9
im = Image.open(os.path.join(SRC, 'frames/DfCVKXTFdZr-0053.jpg')).convert('RGB').crop((0, 150, 720, 960)); im.save(os.path.join(OUT, 'og-photo.jpg'), quality=88)
