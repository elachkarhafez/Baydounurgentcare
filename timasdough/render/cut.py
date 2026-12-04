import numpy as np, subprocess, sys, os
S = '/tmp/claude-0/-home-user-Baydounurgentcare/d614465f-65b2-511b-9847-8ee0665a973e/scratchpad/tima'
OUT = sys.argv[1]
def load(path, scale=1):
    subprocess.run(['convert', path, '-filter', 'Lanczos', '-resize', f'{scale*100}%', '-unsharp', '0x1.2+0.8+0', '-depth', '8', 'rgb:/tmp/claude-0/-home-user-Baydounurgentcare/d614465f-65b2-511b-9847-8ee0665a973e/scratchpad/tima/_c.raw'], check=True)
    w, h = map(int, subprocess.check_output(['identify', '-format', '%w %h', path]).split())
    w, h = round(w * scale), round(h * scale)
    a = np.fromfile(f'{S}/_c.raw', np.uint8).reshape(h, w, 3)
    return a
rng = np.random.default_rng(3)
def cut(a, name, cx, cy, rx, ry, rot=0, feather=4, wob=0.035, size=360, warm=1.0):
    h, w, _ = a.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    t = np.radians(rot)
    dx, dy = xx - cx, yy - cy
    u = (dx * np.cos(t) + dy * np.sin(t)) / rx
    v = (-dx * np.sin(t) + dy * np.cos(t)) / ry
    ang = np.arctan2(v, u)
    # organic edge: low-freq wobble
    k = rng.uniform(0, 6.28, 4)
    wobble = 1 + wob * (np.sin(3 * ang + k[0]) + 0.6 * np.sin(5 * ang + k[1]) + 0.4 * np.sin(7 * ang + k[2]))
    r = np.sqrt(u * u + v * v) / wobble
    rmin = min(rx, ry)
    alpha = np.clip((1 - r) * rmin / feather, 0, 1)
    rgba = np.dstack([a.astype(float), alpha * 255])
    x0, x1 = int(max(cx - max(rx, ry) * 1.1, 0)), int(min(cx + max(rx, ry) * 1.1, w))
    y0, y1 = int(max(cy - max(rx, ry) * 1.1, 0)), int(min(cy + max(rx, ry) * 1.1, h))
    crop = rgba[y0:y1, x0:x1].clip(0, 255).astype(np.uint8)
    p = f'{S}/_cut.raw'; crop.tofile(p)
    subprocess.run(['convert', '-size', f'{x1-x0}x{y1-y0}', '-depth', '8', f'rgba:{p}', '-trim', '+repage', '-modulate', f'{100*warm:.0f},108,100', '-resize', f'{size}x{size}>', '-quality', '82', '-define', 'webp:alpha-quality=90', f'{OUT}/{name}.webp'], check=True)
    print(name, x1 - x0, y1 - y0)

r = load(f'{S}/logo/reel1.png', 3)   # 1290 x 2280
# coordinates in the x3 image; boule pile region starts ~y=1290 (reel1 y 430)
B = 1290
cut(r, 'b-floured', 1125, B + 275, 160, 128, rot=-8)
cut(r, 'b-scored', 360, B + 500, 228, 128, rot=-4)
cut(r, 'b-seeded', 160, B + 318, 150, 135, rot=0)
cut(r, 'b-dark', 500, B + 295, 170, 92, rot=4)
cut(r, 'b-top', 1105, B + 110, 168, 100, rot=-6)
cut(r, 'b-light', 820, B + 375, 165, 100, rot=2)
t6 = load(f'{S}/web/t6.jpg', 1)
cut(t6, 'manoushe-cut', 330, 520, 300, 300, feather=6, wob=0.02)
t7 = load(f'{S}/web/t7.jpg', 1)
cut(t7, 'flat-cut', 322, 590, 300, 372, feather=6, wob=0.015)
