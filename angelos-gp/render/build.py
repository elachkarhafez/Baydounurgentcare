"""Build index.html from render/page.html + render/parts.json (traced logo)."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(H)
P = json.load(open(os.path.join(H, 'parts.json')))
W, Hh, tr = P['w'], P['h'], P['script_transform']
T = f'scale({1/P["scale"]:.6f}) {tr}'
script = '<use href="#lsp"/>'
defs = f'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><path id="lsp" transform="{T}" d="{P["script"]}"/><path id="lgp" transform="{T}" d="{P["gold_all"]}"/></defs></svg>'
gold = ''.join(f'<g class="gl" style="--i:{i}"><g transform="{T}"><path d="{d}"/></g></g>' for i, d in enumerate(P['gold_letters']))
pens = ''.join(f'<path d="{s["d"]}" pathLength="1" style="--x:{s["x"]/W:.3f};--l:{s["len"]:.0f}"/>' for s in P['pen'])
vb = f'0 0 {W} {Hh}'
intro = f'''<svg class="mark" viewBox="{vb}" aria-hidden="true"><defs>
<clipPath id="logoclip"><use href="#lsp"/><use href="#lgp"/></clipPath>
<linearGradient id="shine" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#ffe2a8" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<g class="pens" fill="none" stroke="var(--ox)" stroke-width="{P["stroke"]:.1f}" stroke-linecap="round" stroke-linejoin="round">{pens}</g><g class="script" fill="var(--ox)">{script}</g>
<g class="gold" fill="var(--gold)">{gold}</g>
<g clip-path="url(#logoclip)"><g class="sweep"><rect x="-420" y="-40" width="300" height="{Hh+80}" fill="url(#shine)" transform="skewX(-18)"/></g></g></svg>'''
nav = f'<svg viewBox="{vb}" aria-hidden="true"><g fill="currentColor">{script}</g><g fill="var(--gold)"><use href="#lgp"/></g></svg>'
script_only = f'<svg viewBox="{vb}" aria-hidden="true"><g fill="currentColor">{script}</g></svg>'
# longest pen segment = the big loop of the A, reused as the divider flourish
seg = max(P['pen'], key=lambda s: s['len'])
pts = [tuple(map(float, q.strip().lstrip('ML').split())) for q in seg['d'].replace('M', 'L').split('L') if q.strip()]
xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
fvb = f'{min(xs)-12:.0f} {min(ys)-12:.0f} {max(xs)-min(xs)+24:.0f} {max(ys)-min(ys)+24:.0f}'
flour = f'<svg class="flourish" viewBox="{fvb}" aria-hidden="true"><path d="{seg["d"]}" pathLength="1" fill="none" stroke="currentColor" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/></svg>'
html = open(os.path.join(H, 'page.html')).read()
html = html.replace('{{INTRO}}', intro).replace('{{NAVLOGO}}', nav).replace('{{SCRIPT}}', script_only).replace('{{FLOURISH}}', flour).replace('{{DEFS}}', defs)
open(os.path.join(R, 'index.html'), 'w').write(html)
fav = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#4a2728"/><svg x="3" y="6" width="58" height="52" viewBox="-6 140 520 580"><g fill="#f2eee8"><path transform="{T}" d="{P["script"]}"/></g></svg></svg>'
open(os.path.join(R, 'favicon.svg'), 'w').write(fav)
print('ok', len(html))
