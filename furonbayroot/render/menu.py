"""Turns doordash-menu.json into the site's menu: resized photos in ../media/menu/ and the MENU literal in tpl.html
(between the MENU-START / MENU-END markers). Run before build.py:
  /usr/bin/python3 -I menu.py && /usr/bin/python3 -I build.py
Prices are DoorDash's. 'Most Ordered' is DoorDash's popularity list, so it becomes the #1-#3 tags, not a category."""
import json, os, re, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)
d = json.load(open(os.path.join(HERE, 'doordash-menu.json')))
out_dir = os.path.join(SITE, 'media', 'menu')
os.makedirs(out_dir, exist_ok=True)

ORDER = [('Manakish', 'Manakish', 'man'), ('Kaak', 'Kaak', 'kaak'), ('Wraps', 'Wraps', 'wrap'),
         ('Mini Pies', 'Mini pies', 'pies'), ('Large Pies', 'Large pies', 'pies'),
         ('Croissant', 'Croissants', 'crois'), ('Beverages', 'Drinks', 'drink')]
MEATY = ('Meat', 'Kafta', 'Sojok')  # these manakish get the meat token on the peel

tops = {}
for c in d['categories']:
    if c['name'] == 'Most Ordered':
        for it in c['items']:
            if it.get('badge'):
                tops[it['doordashItemId']] = it['badge'].replace(' Best seller', '')

def photo(it):
    if not it['image']:
        return None
    name = os.path.basename(it['image'])
    dst = os.path.join(out_dir, name)
    if not os.path.exists(dst):  # whole photo, longest side 480, the page crops it to a clean square
        subprocess.run(['sips', '-Z', '480', '-s', 'format', 'jpeg', '-s', 'formatOptions', '78',
                        os.path.join(HERE, it['image']), '--out', dst], check=True, capture_output=True)
    return 'media/menu/' + name

cats = []
by = {c['name']: c for c in d['categories']}
for src, label, tok in ORDER:
    rows = []
    for it in by[src]['items']:
        size = next((o for o in it['options'] if o['group'] == 'Size Choice'), None)
        large = next((ch['priceCents'] for ch in size['choices'] if ch['name'] == 'Large'), None) if size else None
        t = 'lahm' if src == 'Manakish' and it['name'].startswith(MEATY) else tok
        row = {'id': it['doordashItemId'], 'n': it['name'], 'p': it['priceCents'], 'tok': t}
        if large is not None: row['l'] = large
        img = photo(it)
        if img: row['img'] = img
        if it['doordashItemId'] in tops: row['top'] = tops[it['doordashItemId']]
        rows.append(row)
    cats.append({'name': label, 'items': rows})

# their own specials from Instagram, not on DoorDash, so no price
cats.append({'name': 'Ask us', 'items': [
    {'id': 'titanic', 'n': 'Titanic manooshi', 'p': None, 'tok': 'titanic', 'note': 'The massive boat with different flavours down the middle.'},
    {'id': 'tray', 'n': 'Party tray', 'p': None, 'tok': 'tray', 'note': 'For a family dinner, a gathering or a party.'}]})

lit = json.dumps(cats, ensure_ascii=False, separators=(',', ':'))
tpl_p = os.path.join(HERE, 'tpl.html')
tpl = open(tpl_p).read()
tpl, n = re.subn(r'(/\*MENU-START\*/).*?(/\*MENU-END\*/)', lambda m: m.group(1) + lit + m.group(2), tpl, flags=re.S)
assert n == 1, 'MENU markers not found in tpl.html'
open(tpl_p, 'w').write(tpl)
print(sum(len(c['items']) for c in cats), 'items,', len(os.listdir(out_dir)), 'photos in media/menu')
