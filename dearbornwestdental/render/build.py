import json, sys, pathlib
here = pathlib.Path(__file__).parent
p = json.loads((here/'parts.json').read_text())
t = (here/'template.html').read_text()
big = ' '.join(x['d'] for x in p['big']); small = ' '.join(x['d'] for x in p['small'])
rep = {
 '{{TOOTH}}': p['tooth']['d'], '{{SW}}': str(p['tooth']['sw']), '{{SW2}}': str(p['tooth']['sw']+3),
 '{{TOOTH_FILL}}': p['tooth_fill'] if isinstance(p['tooth_fill'],str) else p['tooth_fill']['d'],
 '{{BIG}}': big, '{{SMALL}}': small,
 '{{BIG_PATHS}}': ''.join(f'<path d="{x["d"]}" fill="currentColor" fill-rule="evenodd"/>' for x in p['big']),
 '{{SMALL_PATHS}}': ''.join(f'<path d="{x["d"]}" fill="currentColor" fill-rule="evenodd"/>' for x in p['small']),
 '{{BIG_PATHS_CLIP}}': ''.join(f'<path d="{x["d"]}"/>' for x in p['big']),
 '{{SMALL_PATHS_CLIP}}': ''.join(f'<path d="{x["d"]}"/>' for x in p['small']),
}
for k,v in rep.items(): t = t.replace(k, v)
assert '{{' not in t, 'unreplaced'
(here.parent/'index.html').write_text(t)
# favicon: tooth only, deep teal
tb = p['tooth']['bbox']
fav = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -14 218 193"><rect x="-20" y="-14" width="218" height="193" rx="40" fill="#E6F1F1"/><path d="{p["tooth"]["d"]}" fill="none" stroke="#013936" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>'
(here.parent/'favicon.svg').write_text(fav)
print(len(t), tb)
