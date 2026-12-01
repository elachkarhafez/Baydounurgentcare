"""Inject the traced mural lettering (render/parts.json) into render/page.tpl.html -> index.html."""
import json, sys, os
site = sys.argv[1] if len(sys.argv) > 1 else '.'
p = json.load(open(os.path.join(site, 'render/parts.json')))
letters = ''.join(f'<g id="{q["id"]}" transform="{q["transform"]}">' + ''.join(f'<path d="{d}"/>' for d in q['d']) + '</g>' for q in p['parts'])
t = open(os.path.join(site, 'render/page.tpl.html')).read()
t = t.replace('%%LETTERS%%', letters).replace('%%W%%', str(p['w'])).replace('%%H%%', str(p['h']))
open(os.path.join(site, 'index.html'), 'w').write(t)
print('ok', len(t))
