"""Writes the Koraytem menu (render/menu.json, parsed from https://rest.thrubits.com/restaurant/qatch on 6 Dec 2026)
into render/site.js between /*MENU:start*/ and /*MENU:end*/. Run before build.py whenever menu.json changes.
Names are title-cased and descriptions sentence-cased from their all-caps source; words and prices are theirs."""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__))
src = json.load(open(os.path.join(H, 'menu.json'), encoding='utf8'))
FISHERY = {'soups', 'tartars', 'marinated carpaccio', 'salads', 'appetizers', 'main courses', 'desserts', 'beverages'}
out = []
for c in src:
    m = re.match(r'^(.*?)\s*\((\d+)\s*pcs?\)\s*$', c['name'], re.I)
    name, pcs = (m.group(1), int(m.group(2))) if m else (c['name'], 0)
    name = name.title() if name.isupper() else name
    items = []
    for n, p, d in c['items']:
        d = '' if d.lower().startswith('http') else d.replace('*', ' ').strip()
        d = re.sub(r'\s+', ' ', d)
        d = re.sub(r'\s*/?\s*\bstuff(?:ed|ing)\s*:\s*', lambda k: '. ' + ('Stuffed: ' if 'ed' in k.group(0) else 'Stuffing: '), d) if re.match(r'(?i)wrap', d) else d
        n = n.replace('L.a Bowl', 'L.A Bowl')
        items.append([n, p, d])
    out.append({'n': name, 'pcs': pcs, 'side': 'f' if name.lower() in FISHERY else 's', 'items': items})
js = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
p = os.path.join(H, 'site.js'); s = open(p, encoding='utf8').read()
s2, n = re.subn(r'/\*MENU:start\*/.*?/\*MENU:end\*/', lambda _: '/*MENU:start*/' + js + '/*MENU:end*/', s, flags=re.S)
assert n == 1, 'MENU markers not found'
open(p, 'w', encoding='utf8').write(s2)
print(len(out), 'sections,', sum(len(c['items']) for c in out), 'lines,', len(js) // 1024, 'KB')
for c in out: print(' ', c['side'], c['n'], c['pcs'] or '', len(c['items']))
