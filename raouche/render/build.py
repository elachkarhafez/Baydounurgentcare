"""Builds ../index.html from tpl.html + parts.json (the traced logo) + menu.json + plates.json, and ../favicon.svg.
Run: /usr/bin/python3 -I build.py   (after trace.py and media.py)

The logo is defined once in a hidden sprite (lg-arabic, lg-ad0..4, lg-script, lg-cedar, lg-mc0..19) and reused with <use>
by the intro, the nav and the footer. The intro svg also carries the ink-flood bands of each part (b-s-*, b-a-*, b-c-*)
twice over: as the ink mask (the shape appears band by band) and as the light mask (a warm glow that runs just ahead of
the ink and fades, so the script looks written in warm light and then set in black)."""
import os, json, re

D = os.path.dirname(os.path.abspath(__file__)) + '/'
P = json.load(open(D + 'parts.json'))
M = json.load(open(D + 'menu.json'))
PL = json.load(open(D + 'plates.json'))
parts = P['parts']
x0, y0, x1, y1 = P['vb']
VB = '%g %g %g %g' % (x0, y0, x1 - x0, y1 - y0)
INK = '#141210'
LIGHT = '#E7A257'


def rnd(d):
    return re.sub(r'-?\d+\.\d+', lambda m: ('%.1f' % float(m.group())).rstrip('0').rstrip('.'), d)


mc = parts['mc']['letters']
ad = parts['arabic']['dots']
sprite = ['<svg width="0" height="0" style="position:absolute;overflow:hidden" aria-hidden="true" focusable="false"><defs>']
sprite.append('<path id="lg-arabic" d="%s"/>' % rnd(parts['arabic']['d']))
for i, d in enumerate(ad):
    sprite.append('<path id="lg-ad%d" d="%s"/>' % (i, rnd(d['d'])))
sprite.append('<path id="lg-script" d="%s"/>' % rnd(parts['script']['d']))
sprite.append('<path id="lg-cedar" d="%s"/>' % rnd(parts['cedar']['d']))
for i, l in enumerate(mc):
    sprite.append('<path id="lg-mc%d" d="%s"/>' % (i, rnd(l['d'])))
sprite.append('<g id="lg-all"><use href="#lg-arabic"/>%s<use href="#lg-script"/><use href="#lg-cedar"/>%s</g>' % (
    ''.join('<use href="#lg-ad%d"/>' % i for i in range(len(ad))), ''.join('<use href="#lg-mc%d"/>' % i for i in range(len(mc)))))
# the small terracotta plate (their glazed plates: terracotta with cream petals) for items without a photo
pet = ''.join('<ellipse cx="50" cy="12" rx="7" ry="4.6" transform="rotate(%d 50 50)"/>' % (a * 30) for a in range(12))
sprite.append('<g id="plate-ico"><circle cx="50" cy="50" r="48" fill="#8A4A3B"/><g fill="#EADFD3">%s</g><circle cx="50" cy="50" r="31" fill="#F2EAE1"/><circle cx="50" cy="50" r="31" fill="none" stroke="#7D4236" stroke-opacity=".25" stroke-width="2"/></g>' % pet)
sprite.append('</defs></svg>')
SPRITE = ''.join(sprite)


def logo(cls, label=True):
    a = ' role="img" aria-label="Raouche Mediterranean Cuisine"' if label else ' aria-hidden="true"'
    return '<svg class="%s" viewBox="%s"%s><use href="#lg-all"/></svg>' % (cls, VB, a)


# ---- the intro logo
I = ['<svg class="ilogo" viewBox="%s" aria-hidden="true"><defs>' % VB]
for key, k in (('script', 's'), ('arabic', 'a'), ('cedar', 'c')):
    for i, d in enumerate(parts[key]['bands']):
        I.append('<path id="b-%s-%d" d="%s"/>' % (k, i, rnd(d)))
    for mk, cls in (('mk', 'bi'), ('ml', 'bl')):
        I.append('<mask id="%s-%s" maskUnits="userSpaceOnUse" x="0" y="0" width="1100" height="470">' % (mk, k))
        I += ['<use class="%s %s-%s" href="#b-%s-%d" fill="#fff" opacity="0"/>' % (cls, cls, k, k, i) for i in range(len(parts[key]['bands']))]
        I.append('</mask>')
I.append('<filter id="f-warm" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>')
I.append('<linearGradient id="g-shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#FFF4E2" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>')
ALLUSES = '<use href="#lg-arabic"/>' + ''.join('<use href="#lg-ad%d"/>' % i for i in range(len(ad))) + '<use href="#lg-script"/><use href="#lg-cedar"/>' + ''.join('<use href="#lg-mc%d"/>' % i for i in range(len(mc)))
I.append('<clipPath id="c-logo">%s</clipPath>' % ALLUSES)
I.append('</defs>')
I.append('<g class="ink" fill="%s">' % INK)
I.append('<g mask="url(#mk-c)"><use href="#lg-cedar"/></g>')
I.append('<g mask="url(#mk-a)"><use href="#lg-arabic"/></g>')
for i, d in enumerate(ad):
    cx, cy = d['c']
    I.append('<use class="adot" href="#lg-ad%d" style="transform-origin:%gpx %gpx"/>' % (i, cx, cy))
I.append('<g mask="url(#mk-s)"><use href="#lg-script"/></g>')
for i, l in enumerate(mc):
    I.append('<use class="mcl" href="#lg-mc%d"/>' % i)
I.append('</g>')
I.append('<g class="light" fill="%s" filter="url(#f-warm)">' % LIGHT)
I.append('<g mask="url(#ml-c)"><use href="#lg-cedar"/></g><g mask="url(#ml-a)"><use href="#lg-arabic"/></g><g mask="url(#ml-s)"><use href="#lg-script"/></g>')
I.append('</g>')
I.append('<g class="flecks"></g>')
I.append('<g clip-path="url(#c-logo)"><rect class="shine" x="%g" y="%g" width="90" height="%g" fill="url(#g-shine)" opacity="0" transform="skewX(-18)"/></g>' % (x0 - 200, y0, y1 - y0))
I.append('</svg>')
INTRO = ''.join(I)

LOGO = {'vb': [x0, y0, x1, y1], 'nb': {k: len(parts[kk]['bands']) for kk, k in (('script', 's'), ('arabic', 'a'), ('cedar', 'c'))},
        'cedarTop': [990, 70]}

data = {'menu': M}
tpl = open(D + 'tpl.html').read()
html = (tpl.replace('{{SPRITE}}', SPRITE).replace('{{INTRO}}', INTRO)
        .replace('{{NAVLOGO}}', logo('nlogo')).replace('{{FOOTLOGO}}', logo('flogo'))
        .replace('{{CHECK}}', '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.2" fill="#7D4236"/><path d="M4.6 8.3l2.2 2.2 4.6-4.8" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>')
        .replace('{{DATA}}', json.dumps(data, separators=(',', ':')))
        .replace('{{LOGO}}', json.dumps(LOGO, separators=(',', ':'))))
assert '{{' not in html, re.findall(r'\{\{\w+\}\}', html)
open(D + '../index.html', 'w').write(html)

# favicon: the cedar alone, black on linen
cb = [783, 61, 1066, 407]
fav = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%g %g %g %g"><rect x="%g" y="%g" width="%g" height="%g" rx="60" fill="#F3ECE4"/>'
       '<path fill="%s" d="%s"/></svg>') % (cb[0] - 40, cb[1] - 20, 370, 370, cb[0] - 40, cb[1] - 20, 370, 370, INK, rnd(parts['cedar']['d']))
open(D + '../favicon.svg', 'w').write(fav)
print('index.html', len(html) // 1024, 'KB')

# standalone logo for the link preview card
paths = [parts['arabic']['d'], parts['script']['d'], parts['cedar']['d']] + [d['d'] for d in ad] + [l['d'] for l in mc]
open(D + 'logo.svg', 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">%s</svg>' % (VB, ''.join('<path fill="%s" d="%s"/>' % (INK, rnd(p)) for p in paths)))
