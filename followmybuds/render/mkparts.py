"""After trace.py --spec: make the yellow disc a full circle (it was traced as only the visible yellow), group the parts
and put them in paint order. Run from followmybuds/: /usr/bin/python3 -I render/mkparts.py"""
import os, json
HERE = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(HERE, 'parts.json')
d = json.load(open(P))
LET = ['F', 'O1', 'L1', 'L2', 'O2', 'W', 'M', 'Y', 'B', 'U', 'D', 'S']
by = {p['id']: p for p in d['parts']}
# the IG circle: centre 450,450, r 447 in the 900 px flattened source
r, c = 447, 450
by['disc']['d'] = f'M{c - r} {c}a{r} {r} 0 1 0 {2 * r} 0a{r} {r} 0 1 0 {-2 * r} 0z'
by['disc']['bbox'] = [c - r, c - r, c + r, c + r]
for p in d['parts']:
    i, f = p['id'], p['fill'].upper()
    if i == 'disc': g = 'disc'
    elif i in LET: g = 'word'
    elif i in ('fallInk', 'fallBlue'): g = 'fall'
    elif i in ('drip', 'tongue'): g = 'mouth'
    elif f == '#F8E6CE': g = 'skin'
    elif f == '#A58B41': g = 'hair'
    else: g = 'line'
    p['group'] = g
rank = {'disc': 0, 'skin': 1, 'hair': 2, 'mouth': 3, 'line': 4, 'fall': 5, 'word': 6}
d['parts'].sort(key=lambda p: (rank[p['group']], LET.index(p['id']) if p['id'] in LET else 0, p['id'] != 'fallBlue'))
d['viewBox'] = [0, 0, 900, 900]
json.dump(d, open(P, 'w'))
from collections import Counter
print(Counter(p['group'] for p in d['parts']))
