"""Build ../index.html from index.src.html + parts.json (traced mark, Montserrat wordmark) + the ElaSystems badge."""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__))
p = json.load(open(os.path.join(H, 'parts.json')))
src = open(os.path.join(H, 'index.src.html')).read()
bp = open(os.path.join(H, '..', '..', '.claude/skills/ela-studio/references/boilerplate.md')).read()
badge = re.search(r'## ElaSystems badge.*?```html\n(.*?)```', bp, re.S).group(1).strip()
m, w = p['mark'], p['word']
allw = ' '.join(l['d'] for l in w['letters'])
letters = ''.join(f'<g><path d="{l["d"]}"/></g>' for l in w['letters'])
rep = {'MW': m['w'], 'MH': m['h'], 'MT': m['transform'], 'MD': m['d'], 'MS': ' '.join(m['strokes']),
       'WW': w['w'], 'WH': w['h'], 'WPATHS': f'<path d="{allw}"/>', 'WLETTERS': letters, 'BADGE': badge}
for k, v in rep.items():
    src = src.replace('{{' + k + '}}', str(v))
assert '{{' not in src, re.findall(r'\{\{\w+\}\}', src)
open(os.path.join(H, '..', 'index.html'), 'w').write(src)
# favicon: the gold U on the sign's white
open(os.path.join(H, '..', 'favicon.svg'), 'w').write(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-160 -160 {m["w"]+320} {m["h"]+320}"><rect x="-160" y="-160" width="{m["w"]+320}" height="{m["h"]+320}" rx="260" fill="#f3f1ec"/><g fill="#b39a6c" transform="{m["transform"]}"><path d="{m["d"]}"/></g></svg>')
print('ok', len(src))
# og card source -> og.html
og = open(os.path.join(H, 'og.src.html')).read()
for k, v in {'MW': m['w'], 'MH': m['h'], 'MT': m['transform'], 'MD': m['d'], 'WW': w['w'], 'WH': w['h'], 'WALL': allw}.items():
    og = og.replace('{{' + k + '}}', str(v))
open(os.path.join(H, 'og.html'), 'w').write(og)
