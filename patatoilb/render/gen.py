"""Patatoi: resizes their own photos into ../media and writes the menu data into tpl.html from tpl.src.html.
Run with the Pillow python:  python -I gen.py <scratch dir holding items.json, mp/ and brief/img/>
Menu, prices and item photos: https://menu.omegasoftware.ca/patatoi (read 6 Dec 2026). Other photos: @patatoi.lb posts."""
import json, os, re, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)
SRC = sys.argv[1]
os.makedirs(os.path.join(SITE, 'media', 'm'), exist_ok=True)

def save(im, name, w=760, q=80):
    im = im.convert('RGB')
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(SITE, 'media', name), 'WEBP', quality=q, method=6)
    return im.size

# which form of the potato each menu group belongs to; the rest goes to the plain lists
FORM = {'Signature Poffle': 'poffle', 'Kids Meal': 'poffle', 'Gnocchi': 'gnocchi', 'Burgers': 'bun',
        'Meal-Sized Salads': 'bowl', 'Hot Bowls': 'bowl', 'Appetizers': 'mash', 'Homemade Desserts': 'sweet',
        'Breakfast': 'breakfast', 'Fresh Drinks': 'drinks', 'Coffee Drinks': 'coffee', 'Soft Drinks': 'soft', 'Add Ons': 'addons'}
SKIP_PHOTO = {'Cheesy Potato Croquettes'}          # their menu copy of this photo is posterised; left out rather than shown badly
FIX = {'Chicken Tikka Caesar': 'A classic Caesar salad with our marinated chicken strips, iceberg and croutons, served with a creamy Caesar dressing.'}
IG = {  # own-post crops (clean rectangles) for desserts that have no menu photo
    'Waffle Stick': ('post-02-DfCMg3WgouB.jpg', (0, 500, 720, 1040)),
    'Apple Crumble': ('post-05-DerAAd6AZNC.jpg', (0, 400, 720, 940)),
}
items = json.load(open(os.path.join(SRC, 'items.json')))
out, seen = [], set()
for it in items:
    name = re.sub(r'\s+', ' ', it['name']).replace(' - 3 Psc', ', 3 pieces').replace(' - 5 Psc', ', 5 pieces')
    iid = re.sub(r'[^a-z0-9]+', '-', (FORM[it['cat']] + '-' + name).lower()).strip('-')
    while iid in seen: iid += '2'
    seen.add(iid)
    desc = FIX.get(it['name'], re.sub(r'\s+', ' ', it['desc'] or '')).replace(' ,', ',').replace(',with', ', with')
    o = {'id': iid, 'name': name, 'price': it['price'], 'cat': FORM[it['cat']], 'desc': desc}
    if it['pop']: o['pop'] = 1
    src = None
    if it.get('file') and it['name'] not in SKIP_PHOTO:
        for ext in ('.jpg', '.jpeg'):
            p = os.path.join(SRC, 'mp', it['file'].rsplit('.', 1)[0] + ext)
            if os.path.exists(p): src = Image.open(p)
    if it['name'] in IG:
        f, box = IG[it['name']]
        src = Image.open(os.path.join(SRC, 'brief', 'img', f)).crop(box)
    if src is not None:
        save(src, 'm/' + iid + '.webp')
        o['photo'] = 'media/m/' + iid + '.webp'
    out.append(o)

# hero reel (their menu photos, whole), the shopfront (own reel cover DeMEbZsguhB, top 4:3) and the link-card photo
for k, f in [('poffle', 'signature-plain-poffles.jpg'), ('gnocchi', 'gnocchi-creamy-pesto-gnocchi.jpg'),
             ('bun', 'burgers-the-hearty-burger.jpg'), ('bowl', 'meal-sized-musakhan-potato.jpg')]:
    save(Image.open(os.path.join(SRC, 'mp', f)), 'hero-' + k + '.webp', 1100, 82)
save(Image.open(os.path.join(SRC, 'brief', 'img', 'post-10-DeMEbZsguhB.jpg')).crop((0, 0, 720, 540)), 'shop.webp', 720, 82)
og = Image.open(os.path.join(SRC, 'mp', 'signature-plain-poffles.jpg')).convert('RGB')
og.save(os.path.join(SITE, 'media', 'og-photo.jpg'), quality=90)

tpl = open(os.path.join(HERE, 'tpl.src.html'), encoding='utf-8').read()
js = '[\n' + ',\n'.join('    ' + json.dumps(o, ensure_ascii=False) for o in out) + '\n  ]'
open(os.path.join(HERE, 'tpl.html'), 'w', encoding='utf-8').write(tpl.replace('/*MENU*/', js))
print(len(out), 'items,', sum(1 for o in out if 'photo' in o), 'with photos')
