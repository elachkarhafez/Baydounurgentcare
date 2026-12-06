"""Papa Pranzo media: every picture is theirs. Menu product shots come from their public menu PDF (bio link), rendered image-only
by pdf.js and set back on the menu's own flat panel colours as plain rectangles; posts and reel covers come from their public Instagram."""
import os, json, shutil
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
S = '/private/tmp/claude-501/s/177707340290/scratchpad/leb/papapranzo'
OUT = '/Users/hafezelachkar/client-sites/Baydounurgentcare/papapranzolb/media'
for d in ['pz', 'dn', 'deal', 'sc', 'grid']: os.makedirs(OUT + '/' + d, exist_ok=True)
D = {1: Image.open(S + '/work/pdf/D1.png'), 2: Image.open(S + '/work/pdf/D2.png')}
GREY, OFF, PALE, ORANGE, WHITE = (122, 134, 148), (237, 238, 240), (245, 246, 247), (242, 66, 34), (255, 255, 255)
def tile(page, box, bg, out, ar=4 / 3, pad=.10, size=(520, 390), q=82, ymax=None):
    x0, y0, x1, y1 = box; w, h = x1 - x0, y1 - y0; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    W = w * (1 + 2 * pad); H = W / ar
    if H < h * (1 + 2 * pad): H = h * (1 + 2 * pad); W = H * ar
    r = (int(cx - W / 2), int(cy - H / 2), int(cx + W / 2), int(cy + H / 2))
    src = D[page].crop(r)
    # keep only this photo: drop neighbours that fall inside the padded window
    im = Image.new('RGBA', src.size, bg + (255,)); im.alpha_composite(src)
    if ymax and ymax < r[3]: im.paste(bg + (255,), (0, ymax - r[1], im.width, im.height))   # the next photo on the menu starts here
    im = im.convert('RGB').resize(size, Image.LANCZOS); im.save(OUT + '/' + out, quality=q, method=6); return im
PZ = {  # id: (page, box, bg)
 'margherita': [572, 1384, 1136, 1744], 'veggie': [1632, 1380, 2196, 1736], 'hawaiian': [580, 2280, 1144, 2636], 'pepperoni': [1628, 2276, 2208, 2640],
 'bianca': [580, 3072, 1144, 3420], 'merguez': [1640, 3080, 2180, 3412], 'classic-turkey': [900, 3876, 1456, 4228],
 'texas': [2952, 1312, 3520, 1672], 'chicken-bacon': [4004, 1316, 4568, 1660], 'buffalo-chicken': [2960, 2160, 3512, 2508], 'chicken-mexican': [4020, 2156, 4576, 2508],
 'spinach-artichoke': [2960, 3064, 3512, 3404], 'pulled-beef': [4040, 3044, 4596, 3396], 'hot-honey': [2960, 3888, 3524, 4248], 'burrito': [4016, 3888, 4580, 4244],
 'ranchy-dynamite': [5520, 152, 6076, 504], 'bbq': [6532, 152, 7088, 504]}
REG = ['margherita', 'veggie', 'hawaiian', 'pepperoni', 'bianca', 'merguez', 'classic-turkey']
for k, b in PZ.items(): tile(2, b, GREY if k in REG else OFF, 'pz/%s.webp' % k, pad=.09)
for k, b in {'nutella': [5388, 3744, 6104, 4264], 'kinder': [6388, 3752, 7116, 4268], 'oreo': [5372, 4480, 6104, 4992], 'strawberry-jam': [6384, 4480, 7116, 4984]}.items():
    tile(2, b, PALE, 'dn/%s.webp' % k, pad=.06)
tile(2, [5096, 1528, 5776, 1712], ORANGE, 'crust-regular.webp', ar=2.4, pad=.08, size=(480, 200))
tile(2, [6156, 1556, 6816, 1716], ORANGE, 'crust-thin.webp', ar=2.4, pad=.08, size=(480, 200))
tile(2, [4984, 2180, 5480, 2480], ORANGE, 'crust-stuffed.webp', ar=1.6, pad=.06, size=(400, 250))
for k, b in {'single': [3524, 1536, 4452, 2320], 'double': [3608, 2416, 4536, 3156], 'triple': [3512, 3224, 4632, 4028], 'double-wrap': [3508, 4044, 4620, 4896]}.items():
    tile(1, b, ORANGE, 'deal/%s.webp' % k, pad=.05, size=(600, 450), ymax=4036 if k == 'triple' else None)
tile(1, [972, 1352, 2308, 2080], WHITE, 'mixbox.webp', ar=16 / 9, pad=.04, size=(720, 405))
tile(1, [1456, 2316, 2336, 2812], WHITE, 'wraps.webp', ar=16 / 9, pad=.05, size=(640, 360))
for k, x in zip(['bbq', 'buffalo', 'garlic-butter', 'hot-honey', 'ranch', 'dynamite', 'cajun', 'sweet-chili'], [96, 388, 680, 972, 1260, 1552, 1840, 2136]):
    tile(1, [x, 3628, x + 172, 3784], WHITE, 'sc/%s.webp' % k, ar=1, pad=.12, size=(144, 144))
# the six-post grid, cropped 3:4 the way their profile grid shows it
codes = ['DfCajEBIdNs', 'DfCafo8IPB4', 'DfCUKlsKpi8', 'DfCUFqGKoT1', 'DfCUAuvqLPF', 'DfCT7AaRhC2']
for i, c in enumerate(codes):
    im = Image.open(S + '/brief/img/post-0%d-%s.jpg' % (i + 1, c)).convert('RGB'); w, h = im.size; cw = h * 3 // 4
    im.crop(((w - cw) // 2, 0, (w - cw) // 2 + cw, h)).save(OUT + '/grid/%d.webp' % (i + 1), quality=86, method=6)
Image.open(S + '/brief/img/post-07-DfroSOSKoyR.jpg').convert('RGB').save(OUT + '/crew.webp', quality=86, method=6)
Image.open(S + '/brief/img/post-08-Dd38lgiqyiM.jpg').convert('RGB').save(OUT + '/haret.webp', quality=86, method=6)
# reels (their own, whole) + poster frames
for code, name, t in [('DcAujYNEhs6', 'cut', '4'), ('Db7lCuvlOx1', 'oven', '2')]:
    shutil.copy(S + '/dl/reels/%s.mp4' % code, OUT + '/%s.mp4' % name)
    Image.open(S + '/dl/frames/%s-%s.jpg' % (code, t)).convert('RGB').resize((540, 960), Image.LANCZOS).save(OUT + '/%s.jpg' % name, quality=80)
# og photo: the six tiles joined
ims = [Image.open(OUT + '/grid/%d.webp' % (i + 1)) for i in range(6)]
M = Image.new('RGB', (3 * 480 + 2 * 6, 2 * 640 + 6), (5, 81, 42))
for i, im in enumerate(ims): M.paste(im, ((i % 3) * 486, (i // 3) * 646))
M.save(OUT + '/og-photo.jpg', quality=88)
tot = 0
for r, _, fs in os.walk(OUT):
    for f in fs: tot += os.path.getsize(os.path.join(r, f))
print('media', tot // 1024, 'KB')
# contact sheet
fs = ['pz/%s.webp' % k for k in PZ] + ['dn/nutella.webp', 'dn/kinder.webp', 'dn/oreo.webp', 'dn/strawberry-jam.webp', 'deal/single.webp', 'deal/double.webp', 'deal/triple.webp', 'deal/double-wrap.webp', 'mixbox.webp', 'wraps.webp', 'crust-regular.webp', 'crust-thin.webp', 'crust-stuffed.webp', 'sc/bbq.webp', 'sc/sweet-chili.webp']
Sh = Image.new('RGB', (6 * 264, 6 * 204), (20, 20, 20))
for i, f in enumerate(fs):
    im = Image.open(OUT + '/' + f).convert('RGB'); im.thumbnail((260, 200)); Sh.paste(im, ((i % 6) * 264, (i // 6) * 204))
Sh.save(S + '/work/assets-sheet.jpg', quality=82)
