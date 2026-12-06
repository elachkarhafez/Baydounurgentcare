# Run after trace.py, before build.py: tidies stray slivers the trace attaches to the wrong part.
import json, re, os
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'parts.json')
p = json.load(open(P))
by = {q['id']: q for q in p['parts']}
def subs(d): return re.findall(r'M[^M]*', d)
def start(s):
    m = re.match(r'M\s*(-?[\d.]+)[ ,]+(-?[\d.]+)', s); return float(m.group(1)), float(m.group(2))
word, extra = [], []
for s in subs(by['sobhi']['d']):
    x, y = start(s)
    if y > 500 and x < 860: word.append(s)
    elif x > 800: extra.append(s)          # a spit shadow sliver: belongs to shade
by['sobhi']['d'] = ''.join(word); by['sobhi']['bbox'] = [60.0, 568.0, 842.0, 736.0]
keep = [s for s in subs(by['shade']['d']) if start(s)[0] > 800] + extra   # drop JPEG fringe slivers beside the letters
by['shade']['d'] = ''.join(keep); by['shade']['bbox'] = [850.0, 213.0, 1386.0, 907.0]
json.dump(p, open(P, 'w'))
print('post: sobhi', len(word), 'subpaths; shade', len(keep))
