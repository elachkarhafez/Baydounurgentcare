"""Copies her Instagram post images (whole, uncropped) into media/p as webp. Run: ~/.local/ela-py/bin/python -I photos.py <brief/img dir>"""
import os, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); SRC = sys.argv[1]; OUT = os.path.join(H, '..', 'media', 'p')
M = {'house': 'post-03-Df9YTxCs8_o.jpg', 'housekit': 'post-12-Dfr5mg-MqOF.jpg', 'tin': 'post-07-Df6eFwJs4Hg.jpg', 'cookiekit': 'post-09-DfzMDbEMFfg.jpg',
     'friends': 'post-01-DgMw7fmsebL.jpg', 'jam': 'post-02-DfwqZsYMGKS.jpg', 'tarts': 'post-06-Df_-0aQMJPw.jpg', 'butter': 'post-08-DfrXob9sMhI.jpg'}
for k, f in M.items():
    im = Image.open(os.path.join(SRC, f)).convert('RGB')
    im.save(os.path.join(OUT, k + '.webp'), quality=84, method=6)
    print(k, im.size, os.path.getsize(os.path.join(OUT, k + '.webp')))
    if k in ('house', 'housekit'): im.save(os.path.join(OUT, k + '.jpg'), quality=88)
