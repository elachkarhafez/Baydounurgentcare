"""Clean, traceable copy of their logo from the only public raster (the logo on their PDF menu cover, rendered 12x).
Letters: their own pixels (burgundy mask), smoothed. The three hairline strokes that the hatch lines break up are re-drawn
as straight strokes between the ends that are visible. Writes srcimg/logo-clean.png (letters + subline, black on white)
and prints the hatch disc geometry (centre, radius, angle, pitch) measured from the same render."""
import sys, json
from PIL import Image, ImageFilter, ImageDraw
import numpy as np

S = '/private/tmp/claude-501/s/177707340290/scratchpad/yabai'
OUT = sys.argv[1]
im = Image.open(S + '/pdf/hi/logo.png').convert('RGB')
a = np.asarray(im).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
lum = (r + g + b) / 3
K = 2  # work at 2x of the 12x render
W, H = im.size[0] * K, im.size[1] * K

# letters: burgundy = strong red-green difference
let = Image.fromarray(np.clip((r - g - 22) * 3.2, 0, 255).astype('uint8')).resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(3.5))
L = np.asarray(let) > 105
Lm = Image.fromarray((L * 255).astype('uint8'))
d = ImageDraw.Draw(Lm)
# hairlines (coordinates in the 2x space; read off the first trace preview, crop origin 960,500)
ox, oy = 960, 500
def hair(x0, y0, x1, y1, w=8):
    d.line([(ox + x0, oy + y0), (ox + x1, oy + y1)], fill=255, width=w)
hair(383, 103, 298, 272)      # Y right arm
hair(545, 112, 418, 482)      # first A, left stroke
hair(1259, 112, 1132, 482)    # second A, left stroke
Lm = Lm.filter(ImageFilter.GaussianBlur(3))
L = np.asarray(Lm) > 120

# subline: brown ink in its own band, not red
band = np.zeros(lum.shape, bool); band[528:612, 460:1380] = True
sub = np.clip((205 - lum) * 5, 0, 255) * band
sb = Image.fromarray(sub.astype('uint8')).resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(3))
Sb = np.asarray(sb) > 100

out = np.full((H, W, 3), 255, 'uint8')
out[L] = (136, 42, 42)
out[Sb] = (120, 84, 60)
Image.fromarray(out).save(OUT + '/logo-clean.png')
print('sub colour', np.median(a[band & (lum < 170)], axis=0))

# hatch disc: tan lines, lighter than ink, darker than paper, not red
tan = (lum < 222) & (lum > 150) & ((r - g) < 40)
tan[:, 1000:] = False
ys, xs = np.where(tan)
print('hatch colour', np.median(a[tan], axis=0), 'n', tan.sum())
x0, x1 = np.percentile(xs, [.5, 99.5]); y0, y1 = np.percentile(ys, [.5, 99.5])
cx, cy, rad = (x0 + x1) / 2, (y0 + y1) / 2, ((x1 - x0) + (y1 - y0)) / 4
print('disc', cx, cy, rad, (x1 - x0), (y1 - y0))
best = None
for ang in np.arange(15, 60, .5):
    t = np.radians(ang)
    # line direction (cos t, -sin t) going up-right; normal coordinate n = x sin t + y cos t
    n = xs * np.sin(t) + ys * np.cos(t)
    h, _ = np.histogram(n, bins=np.arange(n.min(), n.max(), 1.0))
    v = h.var()
    if best is None or v > best[0]: best = (v, ang, h, n.min())
v, ang, h, n0 = best
hh = h - h.mean()
ac = np.correlate(hh, hh, 'full')[len(hh) - 1:]
per = 12 + int(np.argmax(ac[12:80]))
# phase: position of the first line centre
ph = max(range(per), key=lambda p: h[p::per].sum())
thick = (h > h.max() * .5).sum() / max(1, len(h) / per)
print('angle', ang, 'pitch', per, 'phase n', n0 + ph, 'thick ~', thick)
json.dump({'cx': cx, 'cy': cy, 'r': rad, 'angle': float(ang), 'pitch': per, 'n0': float(n0 + ph), 'thick': float(thick), 'K': K}, open(OUT + '/hatch.json', 'w'))
