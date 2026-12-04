import re, json, sys
D = sys.argv[1]; out = sys.argv[2]
cols = json.load(open(f'{D}/cols.json'))
def paths(n, minlen=60):
    t = open(f'{D}/{n}.svg').read()
    ps = re.findall(r'<path d="([^"]+)"', t, re.S)
    return [re.sub(r'\s+', ' ', p).strip() for p in ps if len(p) > minlen]
T = 'transform="translate(0,1200) scale(0.1,-0.1)"'
def grp(n, cls, fill, minlen=60, each=False):
    ps = paths(n, minlen)
    if each:
        body = ''.join(f'<path class="{cls}-p" d="{p}"/>' for p in ps)
    else:
        body = f'<path d="{" ".join(ps)}"/>'
    return f'<g class="{cls}" fill="{fill}" {T}>{body}</g>'
svg = f'''<svg class="badge" viewBox="128 123 960 960" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Tima's Dough, artisan sourdough">
<defs>
<radialGradient id="bgc" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#fdf9ee"/><stop offset=".75" stop-color="#f8f0dc"/><stop offset="1" stop-color="#efe2c4"/></radialGradient>
<linearGradient id="ink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5126"/><stop offset=".55" stop-color="#563414"/><stop offset="1" stop-color="#4a2c10"/></linearGradient>
<linearGradient id="goldg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9bd88"/><stop offset=".5" stop-color="#a88450"/><stop offset="1" stop-color="#c9a66b"/></linearGradient>
<clipPath id="loafclip"><circle cx="594" cy="620" r="104"/></clipPath>
<clipPath id="badgeclip"><circle cx="608" cy="603" r="480"/></clipPath>
<linearGradient id="shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<g class="b-disc"><circle cx="608" cy="603" r="478" fill="url(#bgc)"/></g>
<g class="b-rings" fill="none" stroke="url(#goldg)"><circle class="ring1" cx="608" cy="603" r="446" stroke-width="11" pathLength="1"/><circle class="ring2" cx="608" cy="603" r="470" stroke-width="3" pathLength="1"/></g>
<g class="b-wreath">{grp('w1','w1',cols['w1'],80,True)}{grp('w2','w2',cols['w2'],80,True)}{grp('w3','w3','#8a7d57',80,True)}</g>
<g class="b-tima">{grp('tima','tima','url(#ink)',40)}</g>
<g class="b-dough">{grp('dough','dough','url(#ink)',40)}</g>
<g class="b-loaf" clip-path="url(#loafclip)"><image href="LOAFSRC" x="484" y="510" width="220" height="220"/><path class="slash" d="M560 548 C 585 600, 600 650, 612 700" fill="none" stroke="#fbf5e6" stroke-width="9" stroke-linecap="round" pathLength="1"/></g>
<g class="b-artisan"><text x="594" y="779" text-anchor="middle" font-family="Libre Caslon Text, serif" font-size="27" letter-spacing="6" fill="#5b3a1c">ARTISAN SOURDOUGH</text><path d="M338 768h46M804 768h46" stroke="#8a6a44" stroke-width="3"/></g>
<g class="b-heart">{grp('heart','heart','#a88450',10)}</g>
<g class="b-phone"><circle cx="460" cy="874" r="27" fill="#e3cda2"/><path d="M451 862c3-2 6 0 7 3l2 6c1 2 0 4-2 5l-2 1c2 5 6 9 11 11l1-2c1-2 3-3 5-2l6 2c3 1 4 4 3 7-2 6-8 8-14 5-10-5-17-12-21-22-2-6 0-12 4-14z" fill="#4a3420"/><text x="500" y="890" font-family="Libre Caslon Text, serif" font-size="46" fill="#4a3420">3135881417</text></g>
<g class="b-shine" clip-path="url(#badgeclip)"><rect class="shine-bar" x="-300" y="0" width="260" height="1300" fill="url(#shine)" transform="rotate(18 608 603)"/></g>
</svg>'''
open(out, 'w').write(svg)
print(len(svg))
