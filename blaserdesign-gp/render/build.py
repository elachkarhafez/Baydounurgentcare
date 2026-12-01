"""Assemble ../index.html from page.html and the traced parts in parts.json."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
p = json.load(open(os.path.join(H, 'parts.json')))
T = p['lionL']['transform']
def g(k, cls='', draw=False, d=None):
    d = d or p[k]['d']
    path = f'<path class="o" pathLength="1" d="{d}"/>' if draw else f'<path d="{d}"/>'
    return f'<g class="{cls}"><g transform="{T}">{path}</g></g>'
EVB, WVB = '740 205 1470 880', '280 1176 2395 150'
LVB, RVB, TVB = '1130 700 600 1000', '2000 700 600 1000', '1880 330 450 720'
fill = lambda s: f'<g fill="currentColor">{s}</g>'
emb_fill = fill(g('lionL') + g('tree') + g('urn') + g('lionR'))
def layer(k, cls):
    d = p[k]['d']
    sv = lambda c, inner: f'<svg class="{c} {cls}" viewBox="{EVB}" preserveAspectRatio="xMidYMid meet">{inner}</svg>'
    return sv('f', f'<g transform="{T}" fill="#141414"><path d="{d}"/></g>') + sv('s', f'<g transform="{T}"><path class="o" pathLength="1" d="{p[k]["outline"]}"/></g>')
emb_draw = layer('lionL', 'gL') + layer('tree', 'tr') + layer('urn', 'gU') + layer('lionR', 'gR')
wm_fill = fill(''.join(f'<g transform="{T}"><path d="{l["d"]}"/></g>' for l in p['letters']))
wm_draw = ''.join(f'<svg class="l" viewBox="{WVB}"><g transform="{T}" fill="#141414"><path d="{l["d"]}"/></g></svg>' for l in p['letters'])
# lion-only and tree-only svgs need their own viewBoxes (computed below from emblem layout)
rep = {'{{EVB}}': EVB, '{{WVB}}': WVB, '{{EMBLEM_FILL}}': emb_fill, '{{EMBLEM_DRAW}}': emb_draw,
       '{{WORDMARK_FILL}}': wm_fill, '{{WORDMARK_DRAW}}': wm_draw,
       '{{LVB}}': '750 470 500 600', '{{RVB}}': '1700 470 500 600', '{{TVB}}': '1270 215 410 870',
       '{{LIONL_FILL}}': fill(g('lionL')), '{{LIONR_FILL}}': fill(g('lionR')), '{{TREE_FILL}}': fill(g('tree') + g('urn'))}
s = open(os.path.join(H, 'page.html')).read()
for k, v in rep.items(): s = s.replace(k, v)
open(os.path.join(H, '..', 'index.html'), 'w').write(s)
fav = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{EVB}"><rect x="740" y="205" width="1470" height="880" fill="#fbfaf6"/>{emb_fill.replace("currentColor","#141414")}</svg>'
open(os.path.join(H, '..', 'favicon.svg'), 'w').write(fav)
print('built', len(s))

wm_svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{WVB}">{wm_fill.replace("currentColor","#141414")}</svg>'
open(os.path.join(H, 'wm.svg'), 'w').write(wm_svg)
