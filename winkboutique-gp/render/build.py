"""Build ../index.html from index.src.html, injecting the traced logo paths (parts.json) and favicon."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(H, 'parts.json')))
paths = ''.join(f'<path transform="{p["transform"]}" d="{p["d"]}"/>' for p in d['parts'])
src = open(os.path.join(H, 'index.src.html')).read()
open(os.path.join(H, '..', 'index.html'), 'w').write(src.replace('<!--MARK-->', paths))
fav = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1644 1644"><circle cx="822" cy="822" r="822" fill="#0f0d0d"/>'
       f'<g transform="translate(150,520) scale(.82)" fill="#f3efe9">{paths}</g></svg>')
open(os.path.join(H, '..', 'favicon.svg'), 'w').write(fav)
print('ok', len(paths))
