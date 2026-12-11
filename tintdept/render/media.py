"""Builds tintdept/media/* from their own Instagram posts and reels (public embeds, read 7 Dec 2026).
Usage: /usr/bin/python3 -I tintdept/render/media.py <research dir with img/> <reel dir with frames>
Sources (all @tintdept.mi grid posts):
  Dd9IShPhBSB  reel, Maybach fully tinted with XPEL Prime XR        -> may.webp (visualiser), job-maybach.webp
  Dd2HqhRj2Ox  carousel, 2025 Corvette C8, XPEL Prime XR + 70% windshield -> c8.webp (visualiser), job-c8.webp, g-c8.webp
  DgqYtoeh_GG  reel, white Bronco, premium window tint, same day    -> bronco.mp4, job-bronco.webp, shop.webp
  DVJeCYTDR9J  Wrapstarz collab post, C7 Z06, 20% nano ceramic tint -> job-z06.webp
  DZNpbtZlHpQ / DZIacZiFISf / DXubOQ_FCwk / DXHbyEtjfMv / DdW_PTaFIS5 / DT_LezFgUVu  Wrapstarz collab posts shot at 2113 -> g-*.webp
Photos are shown whole (clean rectangle crops), at no more than their native resolution."""
import os, sys
from PIL import Image

R, F = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'media')
os.makedirs(OUT, exist_ok=True)


def save(im, name, size=None, q=84):
    if size and im.size != size:
        im = im.resize(size, Image.LANCZOS)
    p = os.path.join(OUT, name)
    im.convert('RGB').save(p, 'WEBP', quality=q, method=6)
    print('%-18s %4dx%-4d %4d KB' % (name, im.size[0], im.size[1], os.path.getsize(p) // 1024))


img = lambda f: Image.open(os.path.join(R, 'img', f))
fr = lambda f: Image.open(os.path.join(F, f))

# visualiser cars (crop coordinates match the glass outlines in tpl.html CONFIG.cars)
save(fr('may0.png').crop((0, 180, 720, 900)), 'may.webp', q=88)
save(img('post-04-Dd2HqhRj2Ox.jpg').crop((160, 1000, 3520, 3520)), 'c8.webp', (1200, 900), q=86)

# tint jobs
save(fr('may59.png').crop((0, 520, 720, 1060)), 'job-maybach.webp')
save(img('post-04-Dd2HqhRj2Ox-3.jpg').crop((0, 600, 4096, 3672)), 'job-c8.webp', (1200, 900))
save(fr('br195.png').crop((0, 400, 720, 940)), 'job-bronco.webp')
save(img('post-10-DVJeCYTDR9J.jpg').crop((0, 180, 1440, 1260)), 'job-z06.webp', (1200, 900))
save(fr('br195.png').crop((0, 220, 720, 940)), 'shop.webp')

# out front of 2113 (squares, whole frames)
for name, f in [('g-c8', 'post-04-Dd2HqhRj2Ox.jpg'), ('g-i7', 'post-06-DZNpbtZlHpQ.jpg'), ('g-urus', 'post-07-DZIacZiFISf.jpg'),
                ('g-760i', 'post-08-DXubOQ_FCwk.jpg'), ('g-cyber', 'post-09-DXHbyEtjfMv.jpg'), ('g-ct4v', 'post-05-DdW_PTaFIS5.jpg'),
                ('g-m3', 'post-11-DT_LezFgUVu.jpg'), ('g-z06', 'post-10-DVJeCYTDR9J-2.jpg')]:
    save(img(f), name + '.webp', (800, 800), q=80)

# the opening's og/hero helpers
save(fr('br195.png').crop((0, 160, 720, 940)), 'og-bronco.webp', q=90)
