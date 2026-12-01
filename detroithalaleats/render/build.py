"""Assembles detroithalaleats/index.html from render/tpl.html + render/sign.json.

The sign SVG: every glyph of "Detroit Halal" / "Eats" (Literata 900, her reel spot-name serif) is a defs path with
pathLength=1, drawn as four <use> layers (dead tube, wide glow, glow, hot core) so the tubes can be written with
stroke-dashoffset and lit with opacity only. The caption pill above it is her black caption box with the line set
in Sofia Sans Semi Condensed 500 (her caption-line sans). The fork and knife come from the 🍴 in her bio and every
caption ("🍴: @spot"), the skyline is downtown Detroit's line (RenCen in the middle) for the pins to land on.
usage: python3 build.py   (run from anywhere)
"""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(f'{H}/sign.json'))

B = 364  # skyline ground


def skyline():
    # (x0, x1, top, shape)
    bl = [(84, 100, 352, 'flat'), (100, 112, 345, 'flat'), (112, 124, 352, 'flat'),
          (142, 160, 340, 'step'), (176, 190, 330, 'spire'), (204, 222, 346, 'flat'),
          (244, 258, 336, 'dome'), (272, 284, 348, 'flat'),
          (296, 306, 338, 'flat'), (308, 332, 318, 'dome'), (334, 344, 338, 'flat'),
          (362, 378, 346, 'flat'), (392, 408, 334, 'step'), (426, 440, 344, 'flat'),
          (458, 472, 326, 'spire'), (490, 504, 348, 'flat'), (518, 532, 338, 'flat'), (540, 552, 352, 'flat')]
    d = f'M40 {B}'
    for x0, x1, top, sh in bl:
        d += f' H{x0} V{top}'
        if sh == 'flat':
            d += f' H{x1}'
        elif sh == 'dome':
            m = (x0 + x1) / 2; d += f' Q{m:.0f} {top - (x1 - x0) * .55:.0f} {x1} {top}'
        elif sh == 'spire':
            m = (x0 + x1) / 2; d += f' L{m:.0f} {top - 12} L{x1} {top}'
        elif sh == 'step':
            q = (x1 - x0) / 4; d += f' H{x0 + q:.0f} V{top - 8} H{x1 - q:.0f} V{top} H{x1}'
        d += f' V{B}'
    d += ' H600'
    return d


FORK = 'M120 212 V240 M131 212 V240 M142 212 V240 M120 240 Q131 252 142 240 M131 247 V296'
KNIFE = 'M514 296 V256 M508 256 V222 Q508 210 521 208 V256 Z'
PINS = [(132, B), (232, B), (320, 318 - 13), (448, B), (546, B)]
PIN_D = 'M0 0 C-6 -8 -11 -14 -11 -21 A11 11 0 1 1 11 -21 C11 -14 6 -8 0 0 Z'


def sign_svg():
    W, Hh = S['view']
    glyphs = S['l1']['glyphs'] + S['l2']['glyphs']
    n1 = len(S['l1']['glyphs'])
    defs = []
    for i, g in enumerate(glyphs):
        defs.append(f'<path id="sg{i}" d="{g["d"]}" pathLength="1"/>')
    defs.append(f'<path id="sgF" d="{FORK}" pathLength="1"/>')
    defs.append(f'<path id="sgK" d="{KNIFE}" pathLength="1"/>')
    defs.append(f'<path id="sgS" d="{skyline()}" pathLength="1"/>')
    mask_uses = ''.join(f'<use href="#sg{i}"/>' for i in range(len(glyphs)))
    defs.append('<linearGradient id="shg" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/>'
                '<stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>')
    defs.append(f'<mask id="shm" maskUnits="userSpaceOnUse" x="0" y="0" width="{W}" height="{Hh}">'
                f'<g fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round">{mask_uses}</g></mask>')
    pill = S['pill']; pw = pill['width'] + 40; px = 320 - pw / 2
    pill_d = ' '.join(g['d'] for g in pill['glyphs'])

    def tube(i, cls, ref):
        return (f'<g class="t {cls}" data-i="{i}"><use class="off" href="#{ref}"/><g class="lit"><use class="w2" href="#{ref}"/>'
                f'<use class="w1" href="#{ref}"/><use class="core" href="#{ref}"/></g></g>')
    tubes = [tube(i, 'l1' if i < n1 else 'l2', f'sg{i}') for i in range(len(glyphs))]
    pins = ''.join(f'<g class="pin" transform="translate({x} {y})"><g class="pin-in"><ellipse class="pin-sh" cx="0" cy="1" rx="8" ry="2.4"/>'
                   f'<path class="pin-b" d="{PIN_D}"/><circle class="pin-s" cx="0" cy="-21" r="4"/></g></g>' for x, y in PINS)
    sparks = ''
    for sx, sy in [(131, 205), (521, 202)]:
        rays = ''.join(f'<line x1="0" y1="-7" x2="0" y2="-15" transform="rotate({a})"/>' for a in range(0, 360, 45))
        sparks += f'<g class="spk" transform="translate({sx} {sy})"><g class="spk-in">{rays}</g></g>'
    return (f'<svg class="sign-svg" viewBox="0 0 {W} {Hh}" role="img" aria-label="Detroit Halal Eats, lit sign">'
            f'<defs>{"".join(defs)}</defs>'
            f'<g class="pill"><rect class="pill-b" x="{px:.1f}" y="36" width="{pw:.1f}" height="38" rx="10"/>'
            f'<path class="pill-t" d="{pill_d}"/></g>'
            f'<g class="tubes">{"".join(tubes)}{tube("F", "cut", "sgF")}{tube("K", "cut", "sgK")}{tube("S", "sky", "sgS")}</g>'
            f'<g class="pins">{pins}</g><g class="sparks">{sparks}</g>'
            f'<g class="shine" mask="url(#shm)"><rect class="shine-r" x="-160" y="80" width="120" height="240" fill="url(#shg)"/></g>'
            f'</svg>')


tpl = open(f'{H}/tpl.html', encoding='utf8').read()
out = tpl.replace('<!--SIGN-->', sign_svg())
open(f'{H}/../index.html', 'w', encoding='utf8').write(out)
print('index.html', len(out))
og = open(f'{H}/og-tpl.html', encoding='utf8').read().replace('<!--SIGN-->', sign_svg())
open(f'{H}/og.html', 'w', encoding='utf8').write(og)
