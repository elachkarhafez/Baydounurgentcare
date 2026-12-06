# Rebuilds a clean, large, one-colour logo from the only public copies of it (150 px Instagram
# avatar and the 150 px [ABOUT] highlight cover): ink = darkness against the flat butter ground,
# 12x Lanczos, light blur, threshold. No letter is re-set in a font; every shape is their pixels.
import sys
from PIL import Image, ImageFilter, ImageChops
import numpy as np
here = __file__.rsplit('/', 1)[0]
def ink(path, box, scale=12, blur=2.2, thr=0.46):
    im = Image.open(path).convert('RGB').crop(box)
    a = np.asarray(im).astype(float)
    bg = np.array(Image.open(path).convert('RGB').getpixel((4, 4)), float)
    lum = lambda c: 0.299 * c[..., 0] + 0.587 * c[..., 1] + 0.114 * c[..., 2]
    d = np.clip((lum(bg) - lum(a)) / (lum(bg) - 28.0), 0, 1)
    g = Image.fromarray((d * 255).astype('uint8'))
    g = g.resize((g.width * scale, g.height * scale), Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur))
    return g.point(lambda v: 255 if v > thr * 255 else 0)
ufo = ink(here + '/srcimg/avatar-150.jpg', (10, 38, 140, 116), blur=3.4, thr=0.34)
word = ink(here + '/srcimg/highlight-about-150.jpg', (20, 89, 130, 112), scale=12, blur=3.4, thr=0.5)
ufo.save(here + '/srcimg/_ufo.png'); word.save(here + '/srcimg/_word.png')
W = max(ufo.width, word.width) + 80
# wordmark sits under the saucer as on their [ABOUT] cover (cover ratio: word width ~0.92 of the saucer width)
ww = int(ufo.width * 0.92); word2 = word.resize((ww, int(word.height * ww / word.width)), Image.LANCZOS).point(lambda v: 255 if v > 127 else 0)
H = ufo.height + word2.height + 60
m = Image.new('L', (W, H), 0)
m.paste(ufo, ((W - ufo.width) // 2, 20)); m.paste(word2, ((W - ww) // 2, ufo.height + 30))
out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); out.paste(Image.new('RGBA', (W, H), (22, 20, 18, 255)), mask=m)
out.save(here + '/srcimg/logo-clean.png')
prev = Image.new('RGB', (W, H), (246, 223, 147)); prev.paste(out, mask=out); prev.save(sys.argv[1] if len(sys.argv) > 1 else here + '/srcimg/_clean-preview.png')
print(W, H)
