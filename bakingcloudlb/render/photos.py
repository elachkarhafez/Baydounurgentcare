"""Their Instagram posts -> media/*.jpg. Whole frames or clean rectangle crops only (no cut-outs).  python -I photos.py <brief/img dir>"""
import os, sys
from PIL import Image
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'media'); os.makedirs(OUT, exist_ok=True)
def save(src, name, box=None, w=1080, q=80):
    im = Image.open(os.path.join(SRC, src)).convert('RGB')
    if box: im = im.crop(box)
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(OUT, name), quality=q, optimize=True, progressive=True); print(name, im.size)
save('post-05-DbDKghqiqjS.jpg', 'pinsa-salad.jpg', (0, 1130, 2250, 2812), 1200)     # the photo under their combo card, 4:3
save('post-02-DcDRGxtKpyb.jpg', 'cloud-spicy.jpg', (0, 500, 1217, 1413), 1080)        # 4:3
save('post-12-DaUXZ2sBd-O.jpg', 'cloud-pesto.jpg', (0, 760, 1217, 1673), 1080)        # 4:3
save('post-03-DcAifS0hlb4.jpg', 'dough.jpg', (0, 330, 640, 810), 640, 84)             # 4:3, their reel cover line
save('post-05-DbDKghqiqjS.jpg', 'combo-pinsa.jpg', None, 900)
save('post-05-DbDKghqiqjS-3.jpg', 'combo-wrap.jpg', None, 900)
save('post-10-DXXGa0fihOl.jpg', 'brown-1.jpg', None, 900)
save('post-10-DXXGa0fihOl-3.jpg', 'brown-2.jpg', None, 900)
save('post-04-DbLZ61uivo0.jpg', 'caesar.jpg', None, 810)
save('post-06-Da8fglBClKu.jpg', 'fattoush.jpg', None, 810)
save('post-08-Da4oVH1ivGg-3.jpg', 'strawberry.jpg', None, 810)
save('post-11-DYJvzJ-isQp.jpg', 'prosciutto.jpg', None, 512, 86)
save('post-09-Da3A_uuqxIq.jpg', 'table.jpg', (0, 1000, 1217, 1913), 1080)             # 4:3
