"""Turns the Clemenceau O-Menu (menu.omegasoftware.ca/xndclemanceau(twelvesal), read 2026-12-06, saved as menu-items.json)
into the CONFIG.menu block in tpl.html (between the MENU-START / MENU-END markers). Real names and prices only.
Run: /usr/bin/python3 -I mkmenu.py"""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
items = json.load(open(os.path.join(HERE, 'menu-items.json')))
CAT = {'Croissant': 'croissant', 'Donuts': 'donuts', 'MINI DONUTS': 'minis', 'Cookie Dough': 'cookiedough', 'Pain Perdu': 'painperdu',
       'Pressed Doughnuts': 'dwaffle', 'LIL Dough & Dwaffle': 'dwaffle', 'Towers': 'towers', 'Bouquet Donut': 'towers', 'Club Sandwich': 'club',
       'Ice Cream scoop': 'icecream', 'Ice Cream Sandwich': 'icecream', 'Ice Cream Sticks': 'icecream', 'Ice Cream Tubs': 'icecream'}
SKIP = {'EXTRA- FILLING'}
FIX = {'Apple Cinammon': 'Apple Cinnamon', 'Small Munckin Powder Sugar Tower': 'Small Munchkin Powder Sugar Tower',
       'Large Chocolate Munchkin Powder': 'Large Chocolate Munchkin Tower', 'StackedDonut Tower - 3 LAYERS': 'Stacked Donut Tower, 3 layers',
       'Mixed Stacked Tower- minimum order 8 donuts': 'Mixed Stacked Tower', 'Bouquet Donut- 5 Pieces': 'Donut Bouquet, 5 pieces',
       'Bouquet Donut- 9 Pieces': 'Donut Bouquet, 9 pieces', 'Smores Ice Cream Ice Cream Tub': "S'mores Ice Cream Tub", 'Fruitty Pebbles': 'Fruity Pebbles',
       'Blueberry Cheese cake': 'Blueberry Cheesecake', 'Spicy Fetta': 'Spicy Feta', 'Cinnamon Apple Crumble Mini': 'Cinnamon Apple Crumble Mini'}
SMALL = {'and', 'of', 'the', 'with'}


def tidy(n):
    n = n.strip().strip('.`').strip()
    n = FIX.get(n, n)
    if n.upper() == n and any(c.isalpha() for c in n):
        n = ' '.join(w.lower() if w.lower() in SMALL and i else ('OG' if w == 'OG' else ('Kg' if w == 'KG' else w.capitalize())) for i, w in enumerate(n.split()))
    return n


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


out, seen = [], set()
for i, o in enumerate(items):
    c = CAT.get(o['cat'])
    if not c or o['name'].strip() in SKIP:
        continue
    name = tidy(o['name'])
    sid = c[:3] + '-' + slug(name)
    while sid in seen:
        sid += '-2'
    seen.add(sid)
    it = {'id': sid, 'name': name, 'price': o['price'] or None, 'cat': c}
    d = (o['desc'] or '').strip()
    if 'EXTRA LAYER' in d:
        d = 'Extra layer $10, extra filling $12'
    elif d == 'Price per piece':
        d = 'Minimum 8 donuts, priced per piece. Ask the branch for the price.'
    elif d:
        d = d.replace(',', ', ').replace('  ', ' ')
        d = d[0].upper() + d[1:]
    if d:
        it['desc'] = d
    if o['pic'] and os.path.exists(os.path.join(HERE, '..', 'media', 'm', '%d.webp' % i)):
        it['photo'] = 'media/m/%d.webp' % i
    if c == 'donuts' and o['price'] == 3:
        it['classic'] = 1
    out.append(it)

block = 'menu: [\n' + ',\n'.join('    ' + json.dumps(x, ensure_ascii=False) for x in out) + '\n  ]'
p = os.path.join(HERE, 'tpl.html')
t = open(p).read()
t2 = re.sub(r'/\*MENU-START\*/.*?/\*MENU-END\*/', lambda m: '/*MENU-START*/' + block + '/*MENU-END*/', t, flags=re.S)
open(p, 'w').write(t2)
print(len(out), 'items', 'written' if t2 != t else 'unchanged')
