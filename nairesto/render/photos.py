"""Crops their own reel frames, post images and menu photos (whole rectangles, nothing cut out) into ../media.
Sources sit in the build scratch dir (frames pulled from their public reels, item photos from their public menu).
Run: ~/.local/ela-py/bin/python -I photos.py <scratch dir>"""
import os, sys
from PIL import Image
S = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'media'); os.makedirs(OUT, exist_ok=True)
def fr(src, name, box, w=None, q=80):
    im = Image.open(os.path.join(S, src)).convert('RGB')
    if box: im = im.crop(box)
    if w and im.width > w: im = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
    im.save(os.path.join(OUT, name), quality=q, optimize=True, progressive=True); print(name, im.size)
# the hero walk up the slide, 4:3, reel DfhjX5BtOgX
fr('frames/DfhjX5BtOgX-0203.jpg', 'slide-1.jpg', (0, 330, 720, 870))
fr('frames/DfhjX5BtOgX-0243.jpg', 'slide-2.jpg', (0, 360, 720, 900))
fr('frames/DfhjX5BtOgX-0263.jpg', 'slide-3.jpg', (0, 330, 720, 870))
fr('frames/DfhjX5BtOgX-0283.jpg', 'slide-4.jpg', (0, 180, 720, 720))
# the build
fr('frames/DfhjX5BtOgX-0383.jpg', 'b-towers.jpg', (0, 40, 720, 580))
fr('frames/DgIZNcfNl1k-0183.jpg', 'b-crew.jpg', (0, 420, 720, 960))
# Sunday Funday, reel DfF8esMiRkp (their overlay text left out of the crop)
fr('frames/DfF8esMiRkp-0003.jpg', 'f-trampoline.jpg', (0, 215, 720, 755))
fr('frames/DfF8esMiRkp-0103.jpg', 'f-inflatable.jpg', (95, 180, 595, 555))
# the New Year's Eve poster, whole (post DgcisRVNtPj)
fr('brief/img/post-02-DgcisRVNtPj.jpg', 'nye.jpg', None, q=88)
# menu photos, whole squares
for src, name in [('Mix_Grill_Plate', 'm-mixgrill'), ('1_Kg_Mix_Grill', 'm-kilo'), ('Tawook_Plate', 'm-tawook'), ('Grilled_Kabab_Halbi_with_Pistachio', 'm-kabab'),
                  ('Grilled_Baby_Chicken', 'm-baby'), ('Nai_Tower', 'm-tower'), ('Nai_Big_Fish_Combo_Plate', 'm-fish'), ('Hommos_Dish', 'm-hommos'),
                  ('Fattouch', 'm-fattouch'), ('Pepperoni', 'm-pizza'), ('Ghazle_Ice', 'm-ghazle'), ('Nai_Escalope', 'm-escalope'), ('Grilled_Kafta_Plate', 'm-kafta')]:
    fr('food/' + src + '.jpg', name + '.jpg', None, w=450, q=78)
fr('food/Mix_Grill_Plate.jpg', 'og-photo2.jpg', None, q=90)
fr('frames/DfhjX5BtOgX-0203.jpg', 'og-photo.jpg', (0, 250, 720, 1060), q=90)
