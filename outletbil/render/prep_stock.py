"""Compact the stock snapshot (render/src/cars.json, read from outletbil.se/bilar-till-salu and each listing page on
5 Dec 2026) into render/stock.json, which build.py inlines into the page. Photos were saved by the research step to
../media/cars/<key>/t.webp (card) and 0..5.webp (gallery).
Run: /usr/bin/python3 -I prep_stock.py"""
import os, re, json
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)
src = json.load(open(os.path.join(HERE, 'src/cars.json')))

GENERIC = ('Välkommen till oss', 'Vi hjälper till med', 'Vi rekommenderar våra', 'Tel:')
eq_names, eq_idx = [], {}
cars = []
for c in src['cars']:
    s = c['spec']
    key = c['key']
    n = len([f for f in os.listdir(os.path.join(SITE, 'media/cars', key)) if re.match(r'\d+\.webp$', f)])
    eq = []
    for e in c['equipment']:
        e = e.strip()
        if not e or e.startswith('Tel:') or len(e) > 60:
            continue
        if e not in eq_idx:
            eq_idx[e] = len(eq_names); eq_names.append(e)
        if eq_idx[e] not in eq:
            eq.append(eq_idx[e])
    desc, insp, tax = [], '', ''
    for l in c['desc']:
        if l.startswith(GENERIC):
            continue
        m = re.match(r'Besiktas senast:\s*(\S+)', l)
        if m: insp = m.group(1); continue
        m = re.match(r'Årlig skatt:\s*([\d\s]+)\s*kr', l, re.I)
        if m: tax = m.group(1).replace(' ', ''); continue
        desc.append(l)
    title = (c['line1'] + ' ' + c['line2']).strip()
    alltext = (title + ' ' + ' '.join(eq_names[i] for i in eq) + ' ' + ' '.join(desc)).lower()
    seats = re.search(r'\b([7-9])[- ]?(sits|sitsig|sitsar|sittplatser)', alltext)
    mil = int(re.sub(r'\D', '', s.get('Miltal', '0')) or 0)
    cars.append({
        'k': key,
        'mk': c['make'] or s.get('Märke', ''),
        'h': c['line1'],                       # e.g. "Volkswagen Golf"
        'v': c['line2'],                       # variant line as they wrote it
        'p': c['price'],
        'x': int(re.sub(r'\D', '', c['exVat'])) if c.get('exVat') else 0,
        'y': int(s.get('Årsmodell', '0') or 0),
        'm': mil,
        'g': s.get('Växellåda', ''),
        'f': s.get('Drivmedel', ''),
        'c': s.get('Färg', ''),
        'b': s.get('Kaross', ''),
        'r': s.get('Reg.nummer', ''),
        'i': insp, 't': tax,
        'n': n, 'N': len(c['images']),
        'e': eq, 'd': desc[:28],
        'fl': ''.join([
            'a' if s.get('Växellåda') == 'Automatisk' else '',
            'h' if re.search(r'hybrid|^el$', s.get('Drivmedel', ''), re.I) else '',
            's' if seats else '',
            'd' if re.search(r'\bdrag', alltext) else '',
            'v' if c.get('exVat') else '',
        ]),
        'u': c['url'].replace('https://outletbil.se', ''),
    })
out = {'fetched': '2026-12-05', 'source': 'https://outletbil.se/bilar-till-salu/', 'eq': eq_names, 'cars': cars}
json.dump(out, open(os.path.join(HERE, 'stock.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(cars), 'cars,', len(eq_names), 'equipment names,', os.path.getsize(os.path.join(HERE, 'stock.json')) // 1024, 'KB')
