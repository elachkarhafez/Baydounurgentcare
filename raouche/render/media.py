"""Makes every image the page uses -> ../media/  (run after fetch.sh)
Run: /usr/bin/python3 -I media.py

Sources are their own photos, all from raouchecafe.com (Owner.com CDN, static-content.owner.com):
  srcimg/menu/<slug>.jpg    the menu item photos from raouchecafe.com/menu (studio shots on linen)
  srcimg/site/<name>.jpg    homepage and catering page photos
fetch.sh downloads the originals and stores them here at 1200px, JPEG q85.

Outputs
  media/t/<slug>.webp      160px square thumbs for the menu rows
  media/m/<slug>.webp      720px square photos for the item sheets
  media/plate/<slug>.webp  the plate cut out of the studio shot (ellipse fitted to the plate rim) for the
                           mezza table, transparent outside the plate
  media/<name>.webp        hero / room / store / catering photos at 2 widths"""
import os, glob, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd


D = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = D + '../media/'
for sub in ('t', 'm', 'plate'):
    os.makedirs(OUT + sub, exist_ok=True)

# ---- menu photos
for p in (sorted(glob.glob(D + "srcimg/menu/*.jpg")) if not os.environ.get("PLATES_ONLY") else []):
    slug = os.path.basename(p)[:-4]
    im = Image.open(p).convert('RGB')
    w, h = im.size
    s = min(w, h)
    sq = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))
    sq.resize((720, 720), Image.LANCZOS).save(OUT + 'm/%s.webp' % slug, quality=78, method=6)
    sq.resize((160, 160), Image.LANCZOS).save(OUT + 't/%s.webp' % slug, quality=74, method=6)

def conic(p):
    """axis-aligned ellipse through points: A x^2 + B y^2 + C x + D y = 1 -> cx, cy, a, b"""
    x, y = p[:, 0], p[:, 1]
    M = np.column_stack([x * x, y * y, x, y])
    try:
        A, B, C, Dd = np.linalg.lstsq(M, np.ones(len(p)), rcond=None)[0]
    except np.linalg.LinAlgError:
        return None
    if A * B <= 0:
        return None
    cx, cy = -C / (2 * A), -Dd / (2 * B)
    k = 1 + A * cx * cx + B * cy * cy
    if k / A <= 0 or k / B <= 0:
        return None
    return cx, cy, np.sqrt(k / A), np.sqrt(k / B)


def fit_ellipse(pts, trials=2500, thr=2.5):
    """RANSAC: the plate rim is the ellipse most outline points agree with"""
    rnd = np.random.default_rng(7)
    best, bn = None, 0
    for _ in range(trials):
        e = conic(pts[rnd.choice(len(pts), 5, replace=False)])
        if e is None or not (60 < e[2] < 420 and 40 < e[3] < 420):
            continue
        cx, cy, a, b = e
        r = np.abs(np.hypot((pts[:, 0] - cx) / a, (pts[:, 1] - cy) / b) - 1) * min(a, b)
        n = (r < thr).sum()
        if n > bn:
            best, bn = e, n
    cx, cy, a, b = best
    r = np.abs(np.hypot((pts[:, 0] - cx) / a, (pts[:, 1] - cy) / b) - 1) * min(a, b)
    return conic(pts[r < thr]) or best


# ---- plate cut-outs for the table
MANUAL = {'hummus': (600, 560, 585, 425), 'fattoush': (585, 590, 600, 362), 'falafel-platter': (600, 597, 615, 388), 'sambossa': (600, 600, 610, 372),
          'kibbeh': (570, 627, 555, 373), 'fatayer': (569, 557, 506, 384), 'grape-leaves': (596, 641, 452, 326)}
PLATES = ['hummus', 'baba-ghannouj', 'foul', 'falafel-platter', 'kibbeh', 'labneh', 'fatayer', 'grape-leaves',
          'sambossa', 'halloumi', 'pickles', 'tabouleh', 'fattoush', 'lentil-soup', 'baklava',
          'halawet']
fits = {}
for slug in PLATES:
    im = Image.open(D + 'srcimg/menu/%s.jpg' % slug).convert('RGB')
    S = 700
    sm = im.resize((S, S), Image.LANCZOS)
    a = np.asarray(sm).astype(float)
    border = np.concatenate([a[:12].reshape(-1, 3), a[-12:].reshape(-1, 3), a[:, :12].reshape(-1, 3), a[:, -12:].reshape(-1, 3)])
    lin = np.median(border, 0)
    blur = nd.gaussian_filter(a, (2, 2, 0))
    dist = np.sqrt(((blur - lin) ** 2).sum(-1))
    bri = blur.mean(-1)
    rg = blur[..., 0] - blur[..., 1]
    # the plate's own shadow on the linen is darker linen of the same hue: keep it out of the mask
    shadow = (bri < lin.mean() - 6) & (rg < lin[0] - lin[1] + 12) & (dist < 90)
    m = (dist > 30) & ~shadow
    m = nd.binary_opening(m, iterations=3)
    lab, n = nd.label(m)
    sizes = nd.sum(m, lab, range(1, n + 1))
    m = lab == (1 + int(np.argmax(sizes)))
    m = nd.binary_fill_holes(nd.binary_closing(m, iterations=6))
    # robust ellipse on the outline: garnish and lemon wedges that hang over the rim are outliers
    edge = m & ~nd.binary_erosion(m)
    ys, xs = np.nonzero(edge)
    pts = np.column_stack([xs, ys]).astype(float)
    cx, cy, A0, B0 = fit_ellipse(pts)
    if slug in MANUAL:  # rim read by eye off a grid of the 1200px source (cx, cy, a, b)
        cx, cy, A0, B0 = [v * S / 1200 for v in MANUAL[slug]]
    ax = np.array([B0, A0]) * .99
    ang = 0.0
    fits[slug] = {'cx': round(cx / S, 4), 'cy': round(cy / S, 4), 'a': round(ax[1] / S, 4), 'b': round(ax[0] / S, 4), 'ang': round(float(ang), 1)}
    # draw the mask at full res, supersampled for a soft edge
    W, H = im.size
    F = 2
    mk = Image.new('L', (W * F, H * F), 0)
    dr = ImageDraw.Draw(mk)
    k = W / S * F
    A, B = ax[1] * k, ax[0] * k
    # rotated ellipse as polygon
    t = np.linspace(0, 2 * np.pi, 720)
    th = np.radians(ang)
    px = cx * k + A * np.cos(t) * np.cos(th) - B * np.sin(t) * np.sin(th)
    py = cy * k + A * np.cos(t) * np.sin(th) + B * np.sin(t) * np.cos(th)
    dr.polygon(list(zip(px, py)), fill=255)
    mk = mk.resize((W, H), Image.LANCZOS)
    # keep food that stands up over the back rim (kibbeh, falafel, pastries): ink mask above the plate centre
    over = nd.binary_erosion(m & (dist > 60), iterations=2)
    over = nd.binary_opening(over, iterations=4)
    yy = np.arange(S)[:, None]
    over &= yy < cy - B0 * .2
    ov = Image.fromarray((over * 255).astype(np.uint8)).resize((W, H), Image.LANCZOS)
    mk = Image.fromarray(np.maximum(np.asarray(mk), np.asarray(ov))).filter(ImageFilter.GaussianBlur(1.2))
    rgba = im.copy(); rgba.putalpha(mk)
    bb = mk.point(lambda v: 255 if v > 8 else 0).getbbox()
    cut = rgba.crop(bb)
    tw = 440
    cut = cut.resize((tw, round(cut.height * tw / cut.width)), Image.LANCZOS)
    cut.save(OUT + 'plate/%s.webp' % slug, quality=80, method=6)
    fits[slug]['ratio'] = round(cut.height / cut.width, 3)
json.dump(fits, open(D + 'plates.json', 'w'), indent=1)

# ---- site photos
SITE = {
    'hero': ('home-6dee', [1600, 900], None),          # their top-down mezza spread on linen (the current hero)
    'room': ('home-6ed5', [1200, 700], None),          # the dining room, full
    'store': ('home-hero', [1000, 640], None),         # the storefront on Gallows Rd
    'night': ('home-a411', [1200, 700], None),         # mezza on the dark table
    'cat-lamb': ('cat-3107727d', [800, 480], None),     # lamb over yellow rice on big trays
    'cat-rustic': ('cat-ba109a5b', [800, 480], None),   # event spread on a rustic wood table with flowers
    'cat-line': ('cat-9c219312', [800, 480], None),     # guests at the buffet line
    'cat-dessert': ('cat-58a84810', [800, 480], None),  # wedding dessert and fruit table
}
for name, (srcname, widths, _) in SITE.items():
    p = D + 'srcimg/site/%s.jpg' % srcname
    if not os.path.exists(p):
        print('missing', p); continue
    im = Image.open(p).convert('RGB')
    for w in widths:
        r = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        r.save(OUT + '%s-%d.webp' % (name, w), quality=76, method=6)
print('done', len(fits), 'plates')
