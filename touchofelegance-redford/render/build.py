"""Assemble index.html from render/index.src.html and the traced card parts.

Placeholders:
  {{CARD}}   the full card front (silhouette, title, sub line, MsCee, phone)
  {{MARK}}   the silhouette alone, in its own viewBox (nav, back of card, favicon)
  {{TITLE}}  the traced "Touch of Elegance" line alone (nav)
  {{PHONE}}  the traced phone number alone (closing call button)
Also writes ../favicon.svg and render/mark.svg.
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
P = json.load(open(os.path.join(HERE, 'parts.json')))


def f(v):
    return ('%.2f' % v).rstrip('0').rstrip('.')


def group(key, cls, local=False, each=True):
    a = P[key]
    ox, oy = (0, 0) if local else (a['ox'], a['oy'])
    out = []
    for i, p in enumerate(a['parts']):
        inner = f'<path transform="{p["transform"]}" d="{p["d"]}"/>'
        out.append(f'<g class="{cls}" style="--i:{i}"><g transform="translate({f(ox)} {f(oy)}) scale({f(a["k"])})">{inner}</g></g>' if each
                   else f'<g transform="translate({f(ox)} {f(oy)}) scale({f(a["k"])})">{inner}</g>')
    return ''.join(out)


def vb(key):
    a = P[key]
    return f'0 0 {f(a["w"] * a["k"])} {f(a["h"] * a["k"])}'


mark_path = P['mark']['parts'][0]
mk = P['mark']['k']
card = (
    f'<g class="c-mark"><g transform="translate({f(P["mark"]["ox"])} {f(P["mark"]["oy"])}) scale({f(mk)})">'
    f'<path class="c-mark-p" pathLength="1" transform="{mark_path["transform"]}" d="{mark_path["d"]}"/></g></g>'
    f'<g class="c-title">{group("title", "lt")}</g>'
    f'<g class="c-sub">{group("sub", "ls")}</g>'
    f'<g class="c-name">{group("name", "ln")}</g>'
    '<text class="c-lic" x="668" y="694" transform="rotate(-3.2 668 694)">Professional Licensed Stylist</text>'
    f'<g class="c-phone">{group("phone", "lp")}</g>'
)
mark = group('mark', 'm', local=True, each=False)
title = group('title', 't', local=True, each=False)
phone = group('phone', 'p', local=True, each=False)

src = open(os.path.join(HERE, 'index.src.html')).read()
html = (src.replace('{{CARD}}', card)
           .replace('{{MARK}}', mark).replace('{{MARK_VB}}', vb('mark'))
           .replace('{{TITLE}}', title).replace('{{TITLE_VB}}', vb('title'))
           .replace('{{PHONE}}', phone).replace('{{PHONE_VB}}', vb('phone')))
open(os.path.join(ROOT, 'index.html'), 'w').write(html)

w, h = P['mark']['w'] * mk, P['mark']['h'] * mk
s = max(w, h) * 1.25
fav = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(s)} {f(s)}">'
       f'<rect width="{f(s)}" height="{f(s)}" rx="{f(s*.22)}" fill="#c4ab7f"/>'
       f'<g fill="#18140f" transform="translate({f((s-w)/2)} {f((s-h)/2 + s*.04)})">{mark}</g></svg>')
open(os.path.join(ROOT, 'favicon.svg'), 'w').write(fav)
open(os.path.join(HERE, 'mark.svg'), 'w').write(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb("mark")}"><g fill="#18140f">{mark}</g></svg>')
og = open(os.path.join(HERE, 'og.src.html')).read()
og = og.replace('{{CARD}}', card).replace('{{MARK}}', mark).replace('{{MARK_VB}}', vb('mark'))
open(os.path.join(HERE, 'og.html'), 'w').write(og)
print('ok', len(html))
