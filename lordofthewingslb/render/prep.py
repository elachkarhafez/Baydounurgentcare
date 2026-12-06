"""One-off media and menu prep. Reads the public e-menu scrape (menu.json + downloaded photos) from the scratch dir
given as argv[1] and writes ../media/** plus render/menu-data.json. Photos are only resized and re-encoded, never cut out."""
import json, os, re, sys, html, urllib.parse
from PIL import Image
S = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); M = os.path.join(os.path.dirname(HERE), 'media')
for d in ('menu', 'sauce', 'post'): os.makedirs(os.path.join(M, d), exist_ok=True)
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower().replace("'", '')).strip('-')
def fn(u): return re.sub(r'[^A-Za-z0-9.]+', '-', urllib.parse.unquote(html.unescape(u).split('/')[-1]))
def save(src, dst, size, q=78, flat=True):
    im = Image.open(src)
    if im.mode in ('RGBA', 'P', 'LA'):
        im = im.convert('RGBA'); bg = Image.new('RGB', im.size, '#fff'); bg.paste(im, mask=im.split()[3]); im = bg
    im = im.convert('RGB'); im.thumbnail((size, size), Image.LANCZOS); im.save(dst, 'WEBP', quality=q, method=6); return im.size
BADGE = ('new1.png', '1xorange.png', '1xred.png', '2xred.png', 'hot-pepper-1f336-fe0f.png')
items = json.load(open(os.path.join(S, 'menu.json')))
CAT = {'Our Famous Wings': 'wings', 'Better Burgers': 'burgers', 'Chicken Sandwiches': 'sandwiches', 'Shareable Appetizers': 'apps', 'Sides': 'sides',
       'Large Plates': 'plates', 'Fresh Salads': 'salads', 'Kids Meal': 'kids', 'Drinks': 'drinks', 'Dessert': 'dessert'}
HEAT = {}; sauces = []; menu = []; seen = set()
# toppings and chili counts exactly as the wings' "17 Signature Flavors" option list prints them
FLAV = """Citrus Pepper|1|chives
Cajun Buffalo|2|green chilies
Honey Hot|1|toasted sesame
Buffalo Suicide|3|red chilies
BBQ Classic|0|toasted sesame
Buffalo Hot|2|green chilies
BBQ Smoky|0|toasted sesame
Buffalo Mild|1|chives
BBQ Honey|0|crushed peanuts
Sriracha Mayo|1|toasted sesame
BBQ Hot & Spicy|1|chives
Garlic Parmesan|0|parmesan & chives
BBQ Gold|0|toasted sesame
Spicy Garlic Parmesan|1|parmesan & chives
Creamy Cajun|1|toasted sesame
Comeback|0|sweet relish
Honey Mustard|0|sweet relish"""
top = {a: (int(b), c) for a, b, c in (l.split('|') for l in FLAV.split('\n'))}
def photo(it, folder, size):
    for u in it['img']:
        f = fn(u)
        if 'storage/photos' in u and f not in BADGE and os.path.exists(os.path.join(S, 'dl', f)):
            out = slug(os.path.splitext(f)[0]) + '.webp'; dst = os.path.join(M, folder, out)
            if not os.path.exists(dst): save(os.path.join(S, 'dl', f), dst, size)
            return f'media/{folder}/{out}'
    return ''
for it in items:
    name = re.sub(r'\s*[\U0001F336️]+', '', it['name']).strip(); price = float(it['price']) if it['price'] else None
    if it['cat'] == 'Sauces':
        if name in top:
            sauces.append({'id': slug(name), 'name': name, 'heat': top[name][0], 'top': top[name][1], 'desc': it['desc'], 'photo': photo(it, 'sauce', 420)})
        continue
    if it['cat'] not in CAT or (name, it['cat']) in seen or (name == "The Winger's Combo" and it['cat'] == 'Large Plates'): continue
    seen.add((name, it['cat']))
    desc = it['desc']; boosts = []
    m = re.search(r'Boost your \w+:\s*(.*)$', desc)
    if m:
        boosts = [[a.strip().capitalize(), float(b)] for a, b in re.findall(r'([A-Za-z0-9 ]+?):\s*\$\s*([\d.]+)', m.group(1))]
    unsmash = re.search(r'Make it Un-Smash style, replace by (\d+g) thick patty', desc)
    protein = 'Replace with Protein Bun' in desc
    desc = re.split(r'\s*(Make it Un-Smash|Replace with Protein Bun|Boost your|Make it crunchy)', desc)[0].strip()
    desc = desc.replace('BBQ Smoky Served', 'BBQ Smoky. Served').replace('red onion,dill', 'red onion, dill')
    o = []
    names = [s['name'] for s in sauces] or None
    e = {'id': slug(it['cat'][:3] + '-' + name), 'name': name, 'desc': desc, 'price': price, 'cat': CAT[it['cat']], 'photo': photo(it, 'menu', 480)}
    if 'tossed in one of our signature sauces' in it['desc']: e['sauce'] = 1; e['dip'] = 1
    if 'choice of two sauces' in it['desc']: e['sauce'] = 2
    if 'choice of one sauce' in it['desc']: e['sauce'] = 1
    ex = []
    if unsmash: ex.append([f'Un-Smash style, {unsmash.group(1)} thick patty', 0])
    if protein: ex.append(['Protein bun', 1])
    if ex: o.append({'name': 'Make it yours', 'multi': True, 'choices': ex})
    if boosts: o.append({'name': 'Boost it', 'multi': True, 'choices': boosts})
    if o: e['options'] = o
    menu.append(e)
# posts and posters, whole
B = os.path.join(S, 'brief', 'img')
for src, dst, size in [(B + '/post-01-DWYe8B8gq7S.jpg', 'post/open-wings.webp', 640), (S + '/dl/LOTW-Hot-Wings-Challenge.png', 'post/challenge.webp', 720),
                       (B + '/post-02-DWV2nFIAj3A-2.webp', 'post/big-lunch.webp', 800), (B + '/post-08-Df4bURkofbl.jpg', 'post/together.webp', 640),
                       (S + '/dl/Traditional-Wings-r.jpg', 'hero-wings.webp', 600), (S + '/dl/Tenders-r.jpg', 'hero-tenders.webp', 600),
                       (B + '/post-07-Df9epYpCGdb.jpg', 'post/messy.webp', 640)]:
    print(dst, save(src, os.path.join(M, dst), size, q=82))
order = {s['name']: i for i, s in enumerate(sorted(sauces, key=lambda s: s['heat']))}
sauces.sort(key=lambda s: (s['heat'], s['name']))
json.dump({'sauces': sauces, 'menu': menu}, open(os.path.join(HERE, 'menu-data.json'), 'w'), ensure_ascii=False, indent=1)
print(len(sauces), 'sauces', len(menu), 'items', [s['name'] for s in sauces if not s['photo']], [m['name'] for m in menu if not m['photo']])
