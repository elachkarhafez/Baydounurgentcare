"""Crops their own Instagram post images (public embeds) into the site's media/. Whole rectangles only, no cut-outs."""
import sys, os
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
J = [  # name, file, crop box, output width
 ('hero',    'post-02-DetdfXmTLtg.jpg', (0, 215, 720, 1175), 720),   # 3:4 the lid coming off the warak enab pot
 ('warak',   'post-05-DgaGEadCBTe.jpg', (0, 560, 1200, 1460), 960),  # 4:3 both loaves on the board (their studio shot)
 ('ras',     'post-01-DehAvNVoI6l.jpg', (0, 640, 720, 1180), 720),   # 4:3
 ('sanat',   'post-03-De37VnNI0Ca.jpg', (0, 540, 720, 1080), 720),   # 4:3
 ('snasel',  'post-07-DgPXNpnze0G.jpg', (0, 380, 720, 920), 720),    # 4:3
 ('offer',   'post-04-DgfizFUMfwv.jpg', (0, 500, 720, 1040), 720),   # 4:3
 ('teta',    'post-12-Df1li-YKjbz.jpg', (0, 120, 720, 1080), 720),   # 3:4
 ('branch',  'post-08-DgHng0NIIIW.jpg', (0, 400, 720, 1120), 720),   # 1:1
]
for name, f, box, w in J:
    im = Image.open(os.path.join(src, f)).convert('RGB').crop(box)
    if im.width != w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(out, name + '.webp'), quality=84, method=6)
    print(name, im.size, os.path.getsize(os.path.join(out, name + '.webp')) // 1024, 'KB')
