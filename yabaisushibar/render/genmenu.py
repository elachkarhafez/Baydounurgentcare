"""Writes the DATA block in tpl.html from their public menu (tamr.link/m/yabai, read 6 Dec 2026; raw copy in srcdata/menu-raw.json)
and the heading lettering traced from their PDF menu (srcdata/heads.json). Names, descriptions and prices are theirs, untouched
apart from sentence case on the few names their menu types in capitals.
  $HOME/.local/ela-py/bin/python -I genmenu.py"""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
raw = json.load(open(HERE + '/srcdata/menu-raw.json'))
heads = json.load(open(HERE + '/srcdata/heads.json'))
items = raw['items']

def sent(s):
    s = s.strip()
    if s.isupper():
        s = s.capitalize()
    return s

def desc(s):
    s = re.sub(r'\s+', ' ', s.strip())
    return s[:1].upper() + s[1:] if s else ''

SUSHI = ['sashimi', 'nigiri', 'hosomaki', 'crispy', 'sesame-wrap', 'uramakis', 'no-rice-rolls', 'gunkan', 'temakis', 'specialties', 'hand-rolls']
catname = dict(raw['cats'])
secs, nums = [], []
for c in SUSHI:
    m = re.match(r'^(.*?)\s*\((\d+\s*pc)\)\s*$', catname[c])
    label, pc = (m.group(1), m.group(2)) if m else (catname[c], '')
    xs = sorted([i for i in items if i['cat'] == c and i['n']], key=lambda i: i['n'])
    secs.append([c, label, pc, xs[0]['n'], xs[-1]['n']])
    for i in xs:
        nums.append([i['n'], sent(i['name']), desc(i['desc']), i['price'], len(secs) - 1, i.get('img', '')])
nums.sort()
assert [n[0] for n in nums] == list(range(1, len(nums) + 1)), 'numbers are not continuous'

sets = []
for i in items:
    if i['cat'] != 'sushi-sets':
        continue
    name = i['name']
    m = re.search(r'\((\d+)\s*PCS\)', name, re.I)
    pcs = int(m.group(1)) if m else (int(re.sub(r'\D', '', i['portion'])) if i.get('portion') else 0)
    name = sent(re.sub(r'\s*\(.*?\)', '', name))
    rolls = [r.strip() for r in re.split(r'[\n,]+', i['desc']) if r.strip()]
    sets.append([i['id'], name, pcs, i['price'], rolls])

TABS = [['soups', 'Soups', 'hot-soups', ['hot-soups']], ['nibbles', 'Nibbles', 'nibbles', ['nibbles-to-begin-with']], ['bites', 'Hot bites', 'hot-bites', ['hot-bites']],
        ['baos', 'Bai baos', 'bai-baos', ['bai-baos']], ['salads', 'Salads', 'salads', ['salads-sensations']], ['raws', 'Raws', 'raws', ['our-marinated-raws']],
        ['mains', 'Mains', 'main-dishes', ['main-dishes']], ['dezato', 'Dezato', 'dezato', ['dezato']],
        ['drinks', 'Drinks', 'beverages', ['soft-drinks', 'hot-beverages']], ['bar', 'Bar', 'beverages', ['sake-beers', 'whiskey-cognac', 'spirits', 'wine', 'champagne-prosecco']]]
kitchen = []
for key, label, head, cats in TABS:
    for c in cats:
        for i in items:
            if i['cat'] != c:
                continue
            it = {'id': i['id'], 'name': sent(i['name']), 'price': i['price'], 'cat': key}
            d = desc(i['desc'])
            if c == 'bai-baos' and not d: d = '2 pc'
            if d: it['desc'] = d
            if i.get('img'): it['photo'] = 'media/d/%s.webp' % i['img']
            v = i.get('variants') or []
            if len(v) > 1:
                base = v[0]['priceCents']
                it['price'] = base / 100
                it['options'] = [{'name': 'Serving', 'choices': [[x['label'], (x['priceCents'] - base) / 100] for x in v]}]
            kitchen.append(it)
# the hand rolls bundle sits in the sushi section on their menu but has no number
for i in items:
    if i['cat'] in SUSHI and not i['n']:
        print('unnumbered sushi item:', i['name'], i['price'])
        extra = {'id': i['id'], 'name': sent(i['name']), 'desc': desc(i['desc']), 'price': i['price']}

data = {'secs': secs, 'nums': nums, 'sets': sets, 'tabs': [[t[0], t[1], t[2]] for t in TABS], 'kitchen': kitchen, 'bundle': extra,
        'heads': {k: [v['w'], v['h'], v['tr'], v['d']] for k, v in heads.items()}}
js = 'window.DATA = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';'
tpl = open(HERE + '/tpl.html').read()
a, b = tpl.index('/*DATA:START*/'), tpl.index('/*DATA:END*/')
open(HERE + '/tpl.html', 'w').write(tpl[:a] + '/*DATA:START*/\n' + js + '\n' + tpl[b:])
print(len(nums), 'numbered pieces,', len(sets), 'sets,', len(kitchen), 'kitchen and bar items;', len(js) // 1024, 'KB')
