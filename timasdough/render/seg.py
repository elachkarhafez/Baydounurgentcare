import numpy as np, colorsys, subprocess, sys, os
D = sys.argv[1]
W = 1200
a = np.fromfile(f'{D}/badge.raw', np.uint8).reshape(W, W, 4)[:, :, :3].astype(float) / 255
mx = a.max(2); mn = a.min(2); s = (mx - mn) / np.maximum(mx, 1e-3); v = mx
r, g, b = a[..., 0], a[..., 1], a[..., 2]
# hue
h = np.zeros_like(v)
d = np.maximum(mx - mn, 1e-6)
h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
yy, xx = np.mgrid[0:W, 0:W]
cx, cy = 608, 603
rad = np.hypot(xx - cx, yy - cy)
ang = np.degrees(np.arctan2(yy - cy, xx - cx))
L = 0.3 * r + 0.59 * g + 0.11 * b

def save(name, m):
    m = m.astype(np.uint8)
    with open(f'{D}/{name}.pbm', 'wb') as f:
        f.write(f'P4\n{W} {W}\n'.encode()); f.write(np.packbits(m, axis=1).tobytes())
    subprocess.run(['potrace', f'{D}/{name}.pbm', '-s', '-o', f'{D}/{name}.svg', '-t', '12', '-a', '1.1', '-O', '0.4'], check=True)
    print(name, int(m.sum()))

brown = (L < 0.50) & (h > 0.04) & (h < 0.13) & (s > 0.40)
inner = rad < 420
# loaf o
lcx, lcy, lr = 594, 620, 110
loaf = np.hypot(xx - lcx, yy - lcy) < lr
tima = brown & inner & (yy > 200) & (yy < 545) & ~loaf
# Tima's descends into Dough row (T stem); split by y around 530 except keep 'T' tail
dough = brown & inner & (yy >= 540) & (yy < 742) & ~loaf & ~((np.hypot(xx - lcx, yy - lcy) < 132) & (yy > 690))
artisan = (L < 0.55) & inner & (yy >= 742) & (yy < 790) & (s < 0.5)
heart = (L < 0.75) & (s > 0.35) & (yy >= 790) & (yy < 830) & (abs(xx - 590) < 30)
ring_in = (rad > 425) & (rad < 448) & (s > 0.25) & (L < 0.8)
ring_out = (rad > 448) & (rad < 470) & (s > 0.2) & (L < 0.82)
cream = np.array([0.984, 0.961, 0.902])
diff = np.sqrt(((a - cream) ** 2).sum(2))
txt = (tima | dough) & (abs(xx - cx) < 330)
from numpy.lib.stride_tricks import sliding_window_view as sw
k = 9
pad = np.pad(txt, k)
dil = sw(pad, 2 * k + 1, axis=0).max(-1)
dil = sw(dil, 2 * k + 1, axis=1).max(-1)
wreath = (rad > 290) & (rad < 432) & (yy > 200) & (yy < 990) & ~dil & (abs(xx - cx) > 235)
phone = (L < 0.55) & inner & (yy >= 835) & (yy < 915) & (xx > 400) & (xx < 800)
import json
cols = {}
for n, lo, hi in [('w1', 0.0, 0.89), ('w2', 0.0, 0.78), ('w3', 0.0, 0.64)]:
    m = wreath & (L > lo) & (L < hi) & (diff > (0.19 if n == "w1" else 0.11))
    save(n, m)
    band = wreath & (L < hi) & (L > hi - 0.13) & (diff > 0.10)
    cols[n] = '#%02x%02x%02x' % tuple(int(x * 255) for x in a[band].mean(0))
for n, m in [('tima', tima), ('dough', dough), ('artisan', artisan), ('heart', heart), ('phone', phone)]:
    save(n, m)
json.dump(cols, open(f'{D}/cols.json', 'w')); print(cols)
