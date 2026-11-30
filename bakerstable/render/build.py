"""Build ../index.html and ../favicon.svg from page.html + parts.json (trace.py).
Every traced part becomes ONE <path id="p-<name>"> in a hidden <defs>. Logos on the page are <use> of symbols built from
those paths, and the canvas sign builds its Path2D objects from the same paths, so the data ships once.
Placeholders in page.html: <!--DEFS--> and /*META*/ (part boxes, centrelines, outlines, cup lip, sampled colours).
Run kit/og/card.mjs AFTER this (it rewrites the head of index.html with the og tags).
Usage: /usr/bin/python3 -I build.py"""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)
P = json.load(open(os.path.join(HERE, 'parts.json')))
M = P.pop('_meta')

# their colours, sampled by trace.py: the woman from their profile picture, the ink from the vinyl on their cart
C = {'blazer': '#d5d6d7', 'blazersh': '#c3c4c6', 'shirt': '#ebebed', 'hair': '#d5c7b0', 'skin': '#bf9077', 'band': '#0c0a08',
     'shades': '#3b2718', 'cup': '#f2ece8'}
INK, LINE, MAUVE = '#130507', '#999897', '#977978'
paths = ''.join(f'<path id="p-{n}" d="{v["d"]}"/>' for n, v in P.items())
u = lambda n, c=None, extra='': f'<use href="#p-{n}"' + (f' fill="{c}"' if c else '') + extra + '/>'
woman = (u('blazer', C['blazer']) + u('blazersh', C['blazersh']) + u('shirt', C['shirt']) + u('hair', C['hair']) + u('skin', C['skin']) +
         u('band', C['band']) + u('shades', C['shades']) + u('cup', C['cup'], f' stroke="{LINE}" stroke-width="3"'))
script = f'<g fill="{INK}">' + u('The') + u('Bakers') + u('Table') + '</g>'
# one-line script for the nav: the three words baseline-aligned in a row
b = {n: P[n]['box'] for n in ('The', 'Bakers', 'Table')}
base = {'The': b['The'][3], 'Bakers': b['Bakers'][3] - 14, 'Table': b['Table'][3] - 14}
x, row, top, bot = 0, '', 0, 0
for n, gap in (('The', 26), ('Bakers', 14), ('Table', 0)):
    tx, ty = x - b[n][0], -base[n]
    row += f'<use href="#p-{n}" transform="translate({tx:.1f} {ty:.1f})"/>'
    top = min(top, b[n][1] - base[n]); bot = max(bot, b[n][3] - base[n]); x += b[n][2] - b[n][0] + gap
RW = round(x); RT = round(top) - 4; RH = round(bot - top) + 8
defs = ('<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' + paths +
        f'<symbol id="sb-lockup" viewBox="0 0 1000 700">{woman}{script}</symbol>'
        f'<symbol id="sb-woman" viewBox="10 10 530 652">{woman}</symbol>'
        f'<symbol id="sb-head" viewBox="100 0 300 330">{woman}</symbol>'
        f'<symbol id="sb-row" viewBox="0 {RT} {RW} {RH}"><g fill="currentColor">{row}</g></symbol>'
        '</defs></svg>')
meta = {'parts': {n: [v['c'], v['box']] for n, v in P.items()}, 'lines': M['lines'], 'outline': M['outline'], 'cupTop': M['cupTop'],
        'tableY': M['tableY'], 'colours': M['colours'], 'row': [RW, RT, RH]}
page = open(os.path.join(HERE, 'page.html')).read()
out = page.replace('<!--DEFS-->', defs).replace('/*META*/', json.dumps(meta, separators=(',', ':'))).replace('__ROWAR__', f'{RW / RH:.3f}').replace('__ROWVB__', f'0 0 {RW} {RH}')
open(os.path.join(SITE, 'index.html'), 'w').write(out)

# favicon: her head and the cup on the mauve of their Stuffed Dates card (paths rounded to whole units)
def slim(d): return re.sub(r'(-?\d+\.\d)', lambda m: str(round(float(m.group(1)))), d)
head = ''.join(f'<path fill="{C[n]}" d="{slim(P[n]["d"])}"/>' for n in ('hair', 'skin', 'band', 'shades', 'cup'))
fav = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><clipPath id="c"><rect width="64" height="64" rx="14"/></clipPath>'
       '<g clip-path="url(#c)"><rect width="64" height="64" fill="' + MAUVE + '"/>'
       f'<g transform="translate(6 7) scale(.205) translate(-110 -10)">{head}</g></g></svg>')
open(os.path.join(SITE, 'favicon.svg'), 'w').write(fav)
open(os.path.join(HERE, 'icon.html'), 'w').write('<html><body style="margin:0">' + fav.replace('<svg ', '<svg width="512" height="512" ') + '</body></html>')
print('index.html', len(out) // 1024, 'KB; favicon', len(fav) // 1024, 'KB; row', RW, RT, RH)
