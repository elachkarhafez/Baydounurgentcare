"""Build index.html and favicon.svg from template.html + parts.json (the traced wall-sign script)."""
import os, json
HERE = os.path.dirname(os.path.abspath(__file__)); SITE = os.path.dirname(HERE)
j = json.load(open(os.path.join(HERE, 'parts.json')))
W, H = j['viewBox'][2], j['viewBox'][3]
paths = ''.join(f'<path d="{p["d"]}"/>' for p in j['parts'].values())
sc = 'V4 ' + ' '.join(f'Q{400 - i * 20 - 10} 14 {400 - (i + 1) * 20} 4' for i in range(20)) + ' V0'
t = open(os.path.join(HERE, 'template.html')).read()
t = t.replace('__VBW__', str(W)).replace('__VBH__', str(H)).replace('__TR__', j['transform']).replace('__PATHS__', paths).replace('V2 __SCALLOP__', sc)
open(os.path.join(SITE, 'index.html'), 'w').write(t)
L = j['parts']['L']['d']
fav = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#1e2433"/>'
       f'<g transform="translate(9 8) scale(.046)"><g transform="{j["transform"]}" fill="#f4efe6"><path d="{L}"/></g></g></svg>')
open(os.path.join(SITE, 'favicon.svg'), 'w').write(fav)
og = open(os.path.join(HERE, 'og-template.html')).read()
og = og.replace('__VBW__', str(W)).replace('__VBH__', str(H)).replace('__TR__', j['transform']).replace('__PATHS__', paths)
open(os.path.join(HERE, 'og.html'), 'w').write(og)
print('built', len(t))
