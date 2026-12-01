"""Build index.html from render/page.html by inlining the traced sign (parts.json) as the logo template."""
import json, os
here = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(here, 'parts.json')))
def grp(arr, cls, extra=''):
    out = []
    for i, p in enumerate(arr):
        out.append(f'<g class="{cls}" style="--i:{i}"{extra}><g transform="{p["transform"]}"><path d="{p["d"]}"/></g></g>')
    return ''.join(out)
svg = ('<svg class="logo" viewBox="20 30 3090 660" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Redford Smoke &amp; Vape">'
       f'<g class="pipe">{grp(P["pipe"], "pb")}</g>'
       f'<g class="inlay">{grp(P["inlay"], "pi")}</g>'
       f'<g class="flame">{grp(P["flame"], "pf")}</g>'
       f'<g class="red">{grp(P["redford"], "rl")}</g>'
       f'<g class="white">{grp(P["smoke"], "wl")}</g>'
       f'<g class="tick">{grp(P["tick"][:1], "tk")}</g>'
       '</svg>')
src = open(os.path.join(here, 'page.html')).read()
open(os.path.join(here, '..', 'index.html'), 'w').write(src.replace('{{LOGO}}', svg))
# favicon: the pipe alone
fav = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 80 520 620"><rect x="30" y="80" width="520" height="620" rx="90" fill="#161a1d"/>'
       + ''.join(f'<g transform="{p["transform"]}"><path d="{p["d"]}" fill="#0b0c0e" stroke="#eef1f4" stroke-width="40"/></g>' for p in P['pipe'])
       + ''.join(f'<g transform="{p["transform"]}"><path d="{p["d"]}" fill="#eef1f4"/></g>' for p in P['inlay'])
       + ''.join(f'<g transform="{p["transform"]}"><path d="{p["d"]}" fill="#c8262f"/></g>' for p in P['flame'])
       + '</svg>')
open(os.path.join(here, '..', 'favicon.svg'), 'w').write(fav)
open(os.path.join(here, 'logo.svg'), 'w').write(svg.replace('class="logo"', 'class="logo" width="1545" height="330"'))
print('built', len(svg))
