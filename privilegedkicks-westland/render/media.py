"""Crops the owner's Google Maps photos (Dec 2020 / Jan 2021, posted 'By owner') to WebP and draws
the poured-resin textures in code (domain-warped noise in colours sampled from the walls).
The fireplace crop starts below the TV so nobody on screen is shown."""
import os, cv2, numpy as np
here = os.path.dirname(os.path.abspath(__file__)); src = os.path.join(here, 'srcimg'); out = os.path.join(here, '..', 'media')
def save(name, im, w):
    h = int(im.shape[0] * w / im.shape[1]); im = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(out, name), im, [cv2.IMWRITE_WEBP_QUALITY, 80]); print(name, w, h)
r = cv2.imread(os.path.join(src, 'redwall.jpg')); save('wall-red.webp', r[215:1005, 115:905], 900)
y = cv2.imread(os.path.join(src, 'yellowwall.jpg')); save('wall-yellow.webp', y[160:1080, 240:930], 690)
b = cv2.imread(os.path.join(src, 'blackwall.jpg')); save('wall-black.webp', b[125:835, 150:860], 710)
f = cv2.imread(os.path.join(src, 'fireplace.jpg')); save('fireplace.webp', f[660:1095, 200:780], 580)
s = cv2.imread(os.path.join(src, 'storefront.jpg')); save('storefront.webp', s, 700)
save('storefront-sm.webp', s, 360)
# poured resin textures
rng = np.random.default_rng(7)
def noise(h, w, cells):
    g = rng.random((cells + 1, int(cells * w / h) + 1)).astype(np.float32)
    return cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC)
def fbm(h, w):
    return sum(noise(h, w, c) / (i + 1) for i, c in enumerate((3, 6, 12, 24)))
def pour(name, stops, h=640, w=960, seed=0):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    q = fbm(h, w); r2 = fbm(h, w)
    mx = (xx + 160 * q).clip(0, w - 1); my = (yy + 220 * r2).clip(0, h - 1)
    v = cv2.remap(fbm(h, w), mx, my, cv2.INTER_LINEAR)
    v = (v - v.min()) / (v.max() - v.min())
    v = (np.sin(v * 9.0 + xx / w * 2.0) * .5 + .5)          # banding like a pour
    pos = np.array([p for p, _ in stops], np.float32); cols = np.array([c for _, c in stops], np.float32)
    img = np.stack([np.interp(v, pos, cols[:, k]) for k in range(3)], -1)
    img = cv2.GaussianBlur(img, (0, 0), 1.2)
    cv2.imwrite(os.path.join(out, name), img[..., ::-1].astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 72]); print(name)
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
pour('pour-red.webp', [(0, hx('#e9e8e4')), (.42, hx('#d8d7d4')), (.55, hx('#b83836')), (.62, hx('#8f2a29')), (.72, hx('#d8d7d4')), (.86, hx('#9a9a98')), (1, hx('#ecebe7'))])
pour('pour-yellow.webp', [(0, hx('#16171a')), (.3, hx('#2b2c2e')), (.45, hx('#cac030')), (.58, hx('#e4dc6a')), (.68, hx('#d8d7d4')), (.8, hx('#2b3762')), (1, hx('#101114'))])
pour('pour-black.webp', [(0, hx('#0f100e')), (.35, hx('#2a2b26')), (.5, hx('#d8d7d4')), (.6, hx('#8b8c8a')), (.75, hx('#1a1b18')), (1, hx('#0c0c0b'))])
pour('pour-floor.webp', [(0, hx('#0d0e0c')), (.5, hx('#1d1e1a')), (.62, hx('#3a3b35')), (.7, hx('#bea56f')), (.74, hx('#1d1e1a')), (1, hx('#0d0e0c'))])
