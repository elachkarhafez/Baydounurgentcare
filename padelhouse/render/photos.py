"""Their own website photos -> media/*.jpg at web sizes (whole photos, clean rectangular crops only)."""
from PIL import Image, ImageOps
import os
S = 'render/src/site/'
def out(src, name, w, ratio=None, crop_y=.5, trim=None):
    im = Image.open(S + src)
    if im.mode in ('P', 'RGBA', 'LA'):
        im = im.convert('RGBA'); im = im.convert('RGB')  # drop Framer's 30% opacity alpha; RGB is intact
    else:
        im = im.convert('RGB')
    im = ImageOps.exif_transpose(im)
    if trim: im = im.crop(trim)
    if ratio:
        W, H = im.size; r = ratio[0] / ratio[1]
        if W / H > r:
            nw = int(H * r); x = (W - nw) // 2; im = im.crop((x, 0, x + nw, H))
        else:
            nh = int(W / r); y = int((H - nh) * crop_y); im = im.crop((0, y, W, y + nh))
    if im.size[0] > w: im = im.resize((w, int(im.size[1] * w / im.size[0])), Image.LANCZOS)
    im.save('media/%s.jpg' % name, quality=80, optimize=True, progressive=True)
    print(name, im.size, os.path.getsize('media/%s.jpg' % name) // 1024, 'KB')
# branches (their facility cards, in their site order)
out('6xcLmxWE9TpNZ8Es696cl1LWCBg.jpeg', 'b-zalka', 720, (3, 4), .55)
out('mo7NXB1Miei6slLh5DzWfSjFBI8.png', 'b-countrylodge', 720, (3, 4), .5)
out('wXeIJi54y6AunEA1kP5ijsWvjw.jpeg', 'b-sinelfil', 720, (3, 4), .5)
out('mfOg27AYGOWDoA5UPQD7cyZXxg.png', 'b-klayaat', 720, (3, 4), .6)
out('WavOalVkM5Fmv9S1ufOdoHxxbXQ.png', 'b-fouadchehab', 720, (3, 4), .45)
out('uroJOA2VkPJtQQI8oM6NK8Payfc.png', 'b-kaslik', 720, (3, 4), .5)
out('IW36dUHTtF3bHXqbE72YmIdis.png', 'b-damour', 720, (3, 4), .5)
out('wNESjGL4OAeYmXGXkoOeupzYWPk.png', 'b-zahle', 720, (3, 4), .45, trim=(0, 120, 591, 1170))
# academy, rewards, highlights, tournaments
out('crPlMDo1JutUGlkehU2jF47zc.png', 'academy-kids', 1000, (4, 3), .5)
out('RW6NkhXr1sEo8ZuFr8xnOCfh8.jpg', 'academy-circle', 900, (3, 4), .7)
out('ToVg19QBvS0k1TaulIFr0zIZI4.jpg', 'academy-huddle', 900, (3, 4), .6)
out('E72pgOyaOFnCpOg0rcKBRSkDm8.png', 'match-1', 1000, (4, 3), .5)
out('WqKE9uYFJPXtyH6LoTKX0GWGIk.jpeg', 'match-2', 1000, (4, 3), .5)
out('ymu73IQpyNqAuNPmeziHIHuM.jpg', 'match-3', 1000, (4, 3), .5)
out('tu7HF1HHtMChW7rMgQi3iw1T8.jpeg', 'match-4', 1000, (4, 3), .5)
out('ydk2mKpPpLjMBwW6ZyHh5k1gQJU.png', 'aerial', 1000, (1, 1), .5)
out('e361wBul8ZO3pGaWDIm31ZCaUs.png', 'r-balls', 600, (1, 1), .5)
out('yRmNTD2otWzEUz2i8gnLRAxdco4.png', 'r-bottle', 600, (1, 1), .45)
out('Qe5QH17TrBv0yGjoTd3FPaOwtI.jpeg', 'team', 900, (3, 4), .5)
out('2FL1q9zHEqDjIr0NMdF6uC5gG0.png', 'hl-1', 700)
out('hwvZQZFdOme8XK38ZB2Prls990.png', 'hl-2', 700)
out('i1KOeKLxfj1zlzwh9V8pMeaLDD4.png', 'smash', 720, (3, 4), .35)
out('q8qfbceQ1t3TrSe9zUOJ1Subi58.png', 'rally', 800, (3, 4), .4)
# coaches: their own designed cards, shown whole
for f, n in [('1v2DMjXVFnhxWpKRt563o5ssDUQ.jpg', 'c-ralph'), ('P24xYK34919Z4EunBZp2GCXlOuo.jpeg', 'c-edy'), ('Rvnzd07SlElu0vUaIrxP5MI9Dto.jpg', 'c-pep'),
             ('S5W9N2TQQxeGtEVmZ6Ox38OHg.jpeg', 'c-albert'), ('k54IDGC2tpYXEYb7OSoIsUscq0.jpeg', 'c-phelemon'), ('lMQNSEGSVQrUIn6h92FJYTAFnA.jpg', 'c-elie'),
             ('my27eVZm2sNHRrimugpk4UT1Zmo.jpeg', 'c-patricia'), ('rDAZvLJFBX7gmtGt8YyDg4N20.jpeg', 'c-ali')]:
    out(f, n, 480)
