"""Build ../index.html from index.src.html: inject the traced logo (parts.json) as grouped paths, write favicon.svg and media/icon.png source."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(H, 'parts.json')))
# groups by part index (see trace.py output, sorted left to right)
GROUP = {7: 'dryer', 8: 'dryer', 16: 'comb', 18: 'comb'}
COL = {'purple': '#754e91', 'black': '#23182a'}
out = []
for i, p in enumerate(d['parts']):
    g = GROUP.get(i, 'amazin' if p['ink'] == 'purple' else 'stylez')
    out.append(f'<g class="g k-{g}"><path fill="{COL[p["ink"]]}" transform="{p["transform"]}" d="{p["d"]}"/></g>')
paths = ''.join(out)
src = open(os.path.join(H, 'index.src.html')).read()
open(os.path.join(H, '..', 'index.html'), 'w').write(src.replace('<!--MARK-->', paths))
flat = ''.join(f'<path fill="{COL[p["ink"]]}" transform="{p["transform"]}" d="{p["d"]}"/>' for p in d['parts'])
fav = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1600"><circle cx="800" cy="800" r="800" fill="#b7a5d1"/>'
       f'<g transform="translate(110,430) scale(.4855)">{flat}</g></svg>')
open(os.path.join(H, '..', 'favicon.svg'), 'w').write(fav)
print('ok', len(paths))
