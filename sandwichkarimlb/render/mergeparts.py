"""Merges the two trace.py passes into render/parts.json.
The logo was cropped from their own post DgaGEadCBTe (1200x1500) and cleaned to flat colours by cleanlogo.py:
  orange.png -> the orange lettering (trace.py --mode components)
  sil.png    -> the black plate behind it as one solid silhouette, plus the tagline under it
Usage: python -I mergeparts.py <orange parts.json> <sil parts.json> <site dir>"""
import json, sys, os
o = json.load(open(sys.argv[1])); s = json.load(open(sys.argv[2])); site = sys.argv[3]
INK, ORANGE = '#201C18', '#F49D3C'   # medians sampled from the same post: (32,28,24) and (244,157,60)
parts = []
pl = dict(s['parts'][0]); pl.update(id='plate', group='plate', fill=INK); parts.append(pl)
names = {'p2': 'ar1', 'p4': 'dot1', 'p1': 'ar2', 'p0': 'ar3', 'p3': 'dot2', 'p5': 'K', 'p6': 'A', 'p7': 'R', 'p8': 'I', 'p9': 'M'}
by = {p['id']: p for p in o['parts']}
for src, nid in names.items():
    q = dict(by[src]); q.update(id=nid, group='word' if nid in 'KARIM' else 'ar', fill=ORANGE); parts.append(q)
for i, p in enumerate(sorted(s['parts'][1:], key=lambda p: -p['bbox'][0])):
    q = dict(p); q.update(id='t%d' % i, group='tag', fill=INK); parts.append(q)
out = dict(s); out['parts'] = parts; out['source'] = 'post DgaGEadCBTe, cleaned'
json.dump(out, open(os.path.join(site, 'render/parts.json'), 'w'))
doc = lambda ps, vb: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">' % ' '.join('%.1f' % v for v in vb) + ''.join('<path d="%s" fill="%s"/>' % (p['d'], p['fill']) for p in ps) + '</svg>'
open(os.path.join(site, 'render/preview.svg'), 'w').write(doc(parts, out['viewBox']))
b = pl['bbox']; pad = 20
os.makedirs(os.path.join(site, 'media'), exist_ok=True)
open(os.path.join(site, 'media/navlogo.svg'), 'w').write(doc([p for p in parts if p['group'] != 'tag'], [b[0] - pad, b[1] - pad, b[2] - b[0] + 2 * pad, b[3] - b[1] + 2 * pad]))
print([p['id'] for p in parts], out['viewBox'], 'plate', b)
