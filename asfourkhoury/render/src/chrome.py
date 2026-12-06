"""Writes media/asfour.svg: the traced ASFOUR badge title rendered like the badge (chrome faces with the gold underlight,
a dark-orange extrusion down-left, steel spatulas, silver hat, orange flame). Used by the nav, the no-JS fallback and og.html.
Run after build.py: /usr/bin/python3 -I render/src/chrome.py"""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = json.load(open(os.path.join(R, 'parts.json')))
vx, vy, vw, vh = P['viewBox']
G = '''<defs>
<linearGradient id="ch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".38" stop-color="#E4E5EA"/><stop offset=".5" stop-color="#9A9DA8"/><stop offset=".56" stop-color="#F2D7A6"/><stop offset=".8" stop-color="#E7B975"/><stop offset="1" stop-color="#C7652B"/></linearGradient>
<linearGradient id="ex" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A4318"/><stop offset="1" stop-color="#2B1307"/></linearGradient>
<linearGradient id="st" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9EAEE"/><stop offset=".5" stop-color="#8D8F99"/><stop offset="1" stop-color="#C9CBD2"/></linearGradient>
<linearGradient id="fi" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#DC7935"/><stop offset=".6" stop-color="#ECA954"/><stop offset="1" stop-color="#F2CD82"/></linearGradient>
<linearGradient id="ht" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#E2E3E8"/><stop offset="1" stop-color="#8D8F99"/></linearGradient>
</defs>'''
body = []
for p in P['parts']:
    g = p.get('group')
    if g == 'title':
        for k in range(7, 0, -1):
            body.append(f'<path d="{p["d"]}" fill="url(#ex)" transform="translate({-k * 2.6:.1f} {k * 3.4:.1f})"/>')
        body.append(f'<path d="{p["d"]}" fill="url(#ch)" stroke="#05070F" stroke-width="3" paint-order="stroke"/>')
    elif g == 'tools':
        body.append(f'<path d="{p["d"]}" fill="url(#st)" fill-rule="evenodd"/>')
    elif g == 'fire':
        body.append(f'<path d="{p["d"]}" fill="url(#fi)"/>')
    else:
        body.append(f'<path d="{p["d"]}" fill="url(#ht)" stroke="#05070F" stroke-width="3" paint-order="stroke"/>')
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vx} {vy} {vw} {vh + 30}">{G}{"".join(body)}</svg>'
open(os.path.join(os.path.dirname(R), 'media/asfour.svg'), 'w').write(svg)
print('media/asfour.svg', len(svg) // 1024, 'KB')
