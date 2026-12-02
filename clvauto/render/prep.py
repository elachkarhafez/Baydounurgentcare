"""Crops their posted photos and reel frames into the WebPs the page uses -> ../media/.
Reel frames are cropped above the burned-in captions. Run: /usr/bin/python3 -I prep.py"""
import os
from PIL import Image

D = os.path.dirname(os.path.abspath(__file__)) + '/'
M = D + '../media/'
os.makedirs(M, exist_ok=True)
S = D + 'srcimg/'
# name: (source, crop box or None, output width)
JOBS = {
    'bay-black': ('ig-DgEUdOigHOQ.jpg', (0, 0, 1080, 1440), 720),        # black sedan in the OSB bay, hex lights on top
    'bay-truck': ('ig-DgW29CWgRTn.jpg', (0, 0, 1080, 1440), 720),        # white Chevy, hex grid in the glass
    'bay-corolla': ('ig-DgB3goCgBRX.jpg', (0, 0, 1080, 1440), 720),      # white Toyota, hex reflections
    'bay-silver': ('ig-DgW3Uc0AFXD.jpg', (0, 0, 1080, 1440), 720),       # silver sedan, coating bottles on the wall
    'lot-grey': ('ig-DgW3HU-g19W.jpg', (0, 0, 1080, 1440), 720),         # grey sedan outside
    'carlos': ('ig-DgW7g7pARs3-reel-cover.jpg', (0, 330, 1080, 1410), 720),  # Carlos by the river, square, above the caption
    'squeegee': ('reel-DgW7g7pARs3-8.5.jpg', (0, 330, 720, 1050), 720),    # film going on with their pink card
    'film-on': ('reel-DgW7g7pARs3-6.5.jpg', (0, 250, 720, 970), 720),     # laying the film on the door glass
    'hex-glass': ('reel-DgW7g7pARs3-9.5.jpg', (0, 200, 720, 920), 720),   # hex grid in fresh film
    'drive-back': ('reel-DgW7g7pARs3-16.5.jpg', (0, 300, 720, 1020), 720),  # finished back glass
    'osb': ('ig-DgW3Uc0AFXD.jpg', (480, 20, 1080, 380), 600),           # their OSB bay wall, behind the shade picker
}
for name, (src, box, w) in JOBS.items():
    im = Image.open(S + src).convert('RGB')
    if box:
        im = im.crop(box)
    h = round(im.height * w / im.width)
    im = im.resize((w, h), Image.LANCZOS)
    im.save(M + name + '.webp', 'WEBP', quality=78, method=6)
    print(name, im.size, os.path.getsize(M + name + '.webp') // 1024, 'KB')
