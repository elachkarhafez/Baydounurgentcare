"""Build the sign SVG from parts.json and inject it into index.html (and og.html, favicon.svg).
Run: python3 -I render/build.py <site dir>"""
import sys, os, json, re
D = sys.argv[1]
p = json.load(open(os.path.join(D, 'render/parts.json')))
W, H = p['w'], p['h']
CHIP_INK = ['#c7623f', '#33363b', '#1e56b0', '#c8183a']

def letters(group, cls, fill):
    out = []
    for i, l in enumerate(group):
        x, y, w, h = l['b']
        # channel letter: a light "return" copy offset down-right, then the face
        out.append(f'<g class="lt {cls}" style="--i:{i};transform-origin:{x + w / 2:.0f}px {y + h:.0f}px">'
                   f'<path class="ret" d="{l["d"]}" transform="translate(3 4)"/>'
                   f'<path class="face" fill="{fill}" d="{l["d"]}"/></g>')
    return ''.join(out)

def chips():
    out = []
    for ci, c in enumerate(p['chips']):
        ls = c['letters']
        x0 = min(l['b'][0] for l in ls) - 14; x1 = max(l['b'][0] + l['b'][2] for l in ls) + 14
        y0 = min(l['b'][1] for l in ls) - 10; y1 = max(l['b'][1] + l['b'][3] for l in ls) + 12
        # keep the chip widths the sign uses (the chips are wider than their words)
        bx, by, bw, bh = c['b']
        x0 = min(x0, bx + 4); x1 = max(x1, min(bx + bw - 4, x1 + 40))
        g = [f'<g class="chip" style="--i:{ci};transform-origin:{(x0 + x1) / 2:.0f}px {(y0 + y1) / 2:.0f}px">',
             f'<rect class="cb" x="{x0:.0f}" y="{y0 + 5:.0f}" width="{x1 - x0:.0f}" height="{y1 - y0:.0f}" rx="9"/>',
             f'<rect class="cf" x="{x0:.0f}" y="{y0:.0f}" width="{x1 - x0:.0f}" height="{y1 - y0:.0f}" rx="9"/>']
        for li, l in enumerate(ls):
            ink = CHIP_INK[ci]
            if ci == 3 and li == len(ls) - 1: ink = '#0b8a4f'
            cls = ' plus' if (ci == 3 and li == len(ls) - 1) else ''
            lx, ly, lw, lh = l['b']
            g.append(f'<path class="cl{cls}" fill="{ink}" d="{l["d"]}" style="transform-origin:{lx + lw / 2:.0f}px {ly + lh / 2:.0f}px"/>')
        g.append('</g>'); out.append(''.join(g))
    return ''.join(out)

face = letters(p['dollar'], 'dl', 'var(--red)') + letters(p['value'], 'vl', 'var(--green)')
full = (f'<svg class="sign" viewBox="-12 -10 {W + 24:.0f} {H + 22:.0f}" role="img" aria-label="Dollar Value Plus: Lotto, Tobacco, Perfume, Plus">'
        f'<rect class="panel" x="-12" y="-10" width="{W + 24:.0f}" height="{H + 22:.0f}" rx="10"/>'
        f'{face}{chips()}<rect class="shine" x="-300" y="-10" width="160" height="{H + 22:.0f}"/></svg>')
navface = ''.join(f'<path class="ret" d="{l["d"]}" transform="translate(3 4)"/><path fill="{f}" d="{l["d"]}"/>'
                  for grp, f in ((p['dollar'], '#c8183a'), (p['value'], '#0f8a60')) for l in grp)
nav = f'<svg class="navsign" viewBox="0 0 {W:.0f} 232" aria-hidden="true">{navface}</svg>'

def inject(path, tag, html):
    if not os.path.exists(path): return
    s = open(path).read()
    s2 = re.sub(rf'<!--{tag}-->.*?<!--/{tag}-->', lambda m: f'<!--{tag}-->{html}<!--/{tag}-->', s, flags=re.S)
    open(path, 'w').write(s2)

for f in ('index.html', 'render/og.html'):
    inject(os.path.join(D, f), 'SIGN', full); inject(os.path.join(D, f), 'NAV', nav)
# favicon: the red D on the navy panel
d0 = p['dollar'][0]; x, y, w, h = d0['b']; s = max(w, h) + 40
fav = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x - (s - w) / 2:.0f} {y - (s - h) / 2:.0f} {s:.0f} {s:.0f}">'
       f'<rect x="{x - (s - w) / 2:.0f}" y="{y - (s - h) / 2:.0f}" width="{s:.0f}" height="{s:.0f}" rx="{s * .2:.0f}" fill="#1f3566"/>'
       f'<path d="{d0["d"]}" fill="#eef1f4" transform="translate(3 4)"/><path d="{d0["d"]}" fill="#c8183a"/></svg>')
open(os.path.join(D, 'favicon.svg'), 'w').write(fav)
print('ok', len(full), len(nav))
