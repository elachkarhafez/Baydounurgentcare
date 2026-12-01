"""Inject the traced sign (render/parts.json) into index.html as a hidden defs sprite + window.MR.
Run after trace.py: python3 render/build.py"""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); SITE = os.path.dirname(HERE)
P = json.load(open(os.path.join(HERE, 'parts.json')))
def g(id_, part, fill, extra=''):
    return f'<g id="{id_}" fill="{fill}"{extra}><path transform="{part["transform"]}" d="{part["d"]}"/></g>'
RED, HALO, SLATE, WHITE = '#8f2445', '#e9e7ef', '#5e7086', '#f6f3ee'
defs = []
defs.append(g('mr-title-shadow', P['title_shadow'], SLATE, ' transform="translate(8,14)"'))
defs.append(g('mr-title-halo', P['title_halo'], HALO))
letters = []
for i, L in enumerate(P['title_letters']):
    defs.append(g(f'mr-l{i}', L, RED)); letters.append(f'mr-l{i}')
# the mascot ships as a raster (media/mascot.webp from mascot-px.png); only its outline path is used for the line draw
defs.append(g('mr-slogan-rule', P['slogan_rule'], SLATE))
slog = []
for i, L in enumerate(P['slogan_letters']):
    defs.append(g(f'mr-s{i}', L, WHITE)); slog.append(f'mr-s{i}')
defs.append('<g id="mr-title"><use href="#mr-title-shadow"/><use href="#mr-title-halo"/>' + ''.join(f'<use href="#{l}"/>' for l in letters) + '</g>')
tb = P['title_box']
MR = dict(w=P['w'], h=P['h'], letters=[[l, b['x'], b['y'], b['w'], b['h']] for l, b in zip(letters, P['title_letters'])], slogan=[[l, b['x'], b['y'], b['w'], b['h']] for l, b in zip(slog, P['slogan_letters'])], pizza=P['pizza_center'], haloOutline=P['halo_outline'], mascotOutline=P['mascot_outline'])
block = ('<!--DEFS--><svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' + ''.join(defs) + '</defs></svg>'
         f'<script>window.MR={json.dumps(MR)};window.MR_TITLE_BOX={json.dumps(tb)};</script><!--/DEFS-->')
f = os.path.join(SITE, 'index.html'); s = open(f).read()
s = re.sub(r'<!--DEFS-->.*?<!--/DEFS-->', lambda m: block, s, flags=re.S)
open(f, 'w').write(s)
# favicon: the title's capital M on the awning crimson
M = P['title_letters'][0]
x, y, w, h = M['x'], M['y'], M['w'], M['h']; pad = max(w, h) * .22; side = max(w, h) + 2 * pad
fav = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x + w/2 - side/2:.0f} {y + h/2 - side/2:.0f} {side:.0f} {side:.0f}">'
       f'<rect x="{x + w/2 - side/2:.0f}" y="{y + h/2 - side/2:.0f}" width="{side:.0f}" height="{side:.0f}" rx="{side*.22:.0f}" fill="#972a4c"/>'
       f'<path fill="#f4efe6" transform="{M["transform"]}" d="{M["d"]}"/></svg>')
open(os.path.join(SITE, 'favicon.svg'), 'w').write(fav)
print('defs', len(block) // 1024, 'KB', 'title box', tb)
