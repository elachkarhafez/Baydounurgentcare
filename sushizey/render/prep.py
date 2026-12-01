"""Builds ../media/* and menu.json (the menu data build.py inlines into the page).
Run: /usr/bin/python3 -I prep.py <dir with the product photos>

Sources
- srcdata/menu-sushizey-com.json: every product on sushizey.com/us/full-menu (name, price, category, product
  page), plus the ingredient and allergen icons listed on each product page. Scraped 2026-12-01.
- the product photos are the first image on each product page (sushizey.com/components/com_jshopping/files/
  img_products/<file>), numbered by their index in the json. They are not kept in the repo (20 MB); download
  them again from the 'imgs' field.
- srcimg/reels/*: Instagram @sushi_zey reel covers from the public embed (shortcode in the name), and the pinned
  'NEW SUSHI TUBES' reel cropped from the user's screenshot of the profile."""
import os, sys, json, re
from PIL import Image, ImageOps

D = os.path.dirname(os.path.abspath(__file__)) + '/'
SITE = D + '../'
PHOTOS = sys.argv[1]
os.makedirs(SITE + 'media/menu/t', exist_ok=True)
M = json.load(open(D + 'srcdata/menu-sushizey-com.json'))

ING = {'rice': 'rice', 'nori': 'nori', 'cream-cheese': 'cream cheese', 'cream-cheese-d': 'cream cheese', 'crab-sticks': 'crab sticks',
       'avocado': 'avocado', 'kneading-caps': 'baked cap', 'salmon': 'salmon', 'salmon-d': 'salmon', 'tobiko': 'tobiko',
       'mussels': 'mussels', 'smoked-eel': 'smoked eel', 'smoked-eel-d': 'smoked eel', 'cucumber': 'cucumber', 'sesame': 'sesame',
       'salmon-teriyaki': 'salmon teriyaki', 'tuna-flakes': 'tuna flakes', 'mayonnaise': 'mayo', 'shrimps': 'shrimp',
       'omlet': 'Japanese omelet', 'tuna': 'tuna', 'pickled-ginger': 'pickled ginger', 'chuka': 'chuka seaweed',
       'spicy-dinamit-sause': 'spicy dynamite sauce', 'crispy-panko-ebi': 'panko shrimp', 'bell-pepper': 'bell pepper',
       'carrots': 'carrots', 'kimchee': 'kimchi', 'smoced-salmon': 'smoked salmon', 'spice-sauce': 'spicy sauce',
       'vasabi': 'wasabi', 'fish-broth': 'fish broth', 'mushrooms': 'mushrooms', 'cheese-tofu': 'tofu', 'wakame': 'wakame'}
ALG = {'cow-milk': 'milk', 'eggs': 'eggs', 'gluten-wheat': 'wheat', 'seafood': 'fish', 'shellfish': 'shellfish', 'soy-products': 'soy'}
CAT = {'rolls': 'rolls', 'baked-exclusives': 'baked', 'fried-tempura-rolls': 'tempura', 'maki': 'maki', 'sets': 'sets',
       'snacks-appetizers': 'starters', 'soups': 'starters', 'salads': 'starters', 'drinks': 'drinks', 'wine-and-beer': 'drinks',
       'dessserts': 'drinks', 'promotions': 'drinks'}
# from the set pages ('Set composition') and the salad / cake pages
NOTE = {'Baked vs Fried': 'Baked Melt, Hotto, Baked Melt V.2 and Yanta.',
        'LUX Set': 'Philadelphia Ebi, On Fire, YODJI, Baked Melt, Kani Fiesta and Chuka.',
        'Ready Mix': 'Philadelphia, Bonito, Chikara and Onigara.',
        'Veggi': 'Ura maki, Chuka maki, Delight, Veggi roll and Fresh Dragon.',
        'Chuka salad': 'Wakame seaweed salad, a light dressing by the chef, sesame and tobiko.',
        'Сake "Sweet Dream"': 'Contains milk, egg, wheat, condensed milk, honey, coconut and soy.',
        'Gift Card': 'A $50 Sushi ZeY gift card.'}
RENAME = {'Сake "Sweet Dream"': 'Cake "Sweet Dream"', 'Philadelphia Fresh Сucumbers': 'Philadelphia Fresh Cucumbers',
          'BOTTLE SOFT WATER': 'Bottled water', 'COCA COLA / SPRITE / CANADA DRY / DIET COLA': 'Coke, Sprite, Canada Dry or Diet Coke (can)',
          'COCA COLA BOTTLE': 'Coca-Cola glass bottle', 'NATURAL JUICE': 'Natural juice', 'SPARKLING PERRIER BOTTLE': 'Perrier',
          'Tempura Calamari Rings 5pc': 'Tempura Calamari Rings', 'Tempura Crab Fingers 5pc': 'Tempura Crab Fingers',
          'Tempura Shrimps 5pc': 'Tempura Shrimp', 'Valdobbiadene Prosecco Superiore D.O.C.G.': 'Valdobbiadene Prosecco',
          'Veggi': 'Veggi Set', 'Dinamit Maki': 'Dynamite Maki', 'Philadelphia Chakme': 'Philadelphia Chakme'}
BUBBLE = {8: 'Bubble Tea, Inotea can', 9: 'Bubble Tea, Popple'}


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


out = []
for i, o in enumerate(M):
    name = BUBBLE.get(i) or RENAME.get(o['name'], o['name'])
    sid = slug(name)
    cat = CAT[o['cat']]
    pcs = ''
    if cat in ('rolls', 'baked', 'tempura', 'maki') and o['name'] != 'Baked mussels':
        pcs = '8 pcs'
    if o['name'] == 'Baked mussels':
        pcs = '4 pcs'
    if '5pc' in o['name']:
        pcs = '5 pcs'
    ing = [ING[k] for k in o['ing'] if k in ING]
    ing = list(dict.fromkeys(ing))
    src = PHOTOS + '/%d.jpg' % i
    im = Image.open(src).convert('RGB')
    s = min(im.size); im = im.crop(((im.width - s) // 2, (im.height - s) // 2, (im.width + s) // 2, (im.height + s) // 2))
    im.resize((600, 600), Image.LANCZOS).save(SITE + 'media/menu/%s.webp' % sid, 'WEBP', quality=74, method=6)
    im.resize((160, 160), Image.LANCZOS).save(SITE + 'media/menu/t/%s.webp' % sid, 'WEBP', quality=72, method=6)
    out.append({'id': sid, 'n': name, 'p': float(o['price'].strip('$')), 'c': cat, 'pcs': pcs, 'ing': [] if cat in ('drinks',) else ing,
                'raw': o['ing'], 'alg': [ALG[a] for a in o['allergy'] if a in ALG], 'note': NOTE.get(o['name'], ''),
                'url': 'https://sushizey.com' + o['href']})
json.dump(out, open(D + 'menu.json', 'w'), ensure_ascii=False, indent=0)

# reel covers -> media/reels/*.webp (540 wide)
os.makedirs(SITE + 'media/reels', exist_ok=True)
R = {'pinned-new-sushi-tubes-from-screenshot.png': 'tubes', 'DgYvh5VNqy_-55-pounds.jpg': 'mega-roll', 'DgI_HkdB--b-viral-push.jpg': 'push',
     'DgGq7LrtS1M-tube-meditation.jpg': 'car', 'Df07wdMN70g-kinder-crunchy.jpg': 'kinder', 'Dfo1k07RLoi-sets-at-home.jpg': 'home'}
for f, n in R.items():
    im = Image.open(D + 'srcimg/reels/' + f).convert('RGB')
    w = min(540, im.width); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(SITE + 'media/reels/%s.webp' % n, 'WEBP', quality=76, method=6)
st = Image.open(D + 'srcimg/reels/Df5Ase8tj_z-storefront.jpg').convert('RGB')
st.resize((720, 720), Image.LANCZOS).save(SITE + 'media/reels/storefront.webp', 'WEBP', quality=76, method=6)
# the ink sketch printed on their tube and bag (the umbrellas on the bag in the storefront post), as a dark-on-clear strip
sk = st.crop((672, 900, 960, 1080)).convert('L')
sk = ImageOps.autocontrast(sk, cutoff=2)
alpha = sk.point(lambda v: max(0, min(255, int((215 - v) * 1.6))))
rgba = Image.new('RGBA', sk.size, (24, 24, 24, 0)); rgba.putalpha(alpha)
rgba = rgba.resize((rgba.width * 2 // 2, rgba.height * 2 // 2), Image.LANCZOS)
rgba.save(SITE + 'media/sketch.png', optimize=True)
print(len(out), 'menu items')
