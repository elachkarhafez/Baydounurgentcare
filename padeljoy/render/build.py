"""Builds ../index.html (prime engine + tpl.html + site.css + site.js + the kit/booking scripts + club.json + parts.json),
../admin/index.html (staff front desk), ../owner/index.html (owner dashboard) and ../account/index.html (member area) from kit/booking, and the logo files: ../media/logo.svg (round logo, JOY outlined like the real
one), ../media/wordmark.svg (PADEL JOY + SERVING SMILES, for the nav), ../favicon.svg and ../media/icon.png.
Run: /usr/bin/python3 -I padeljoy/render/build.py      (after make-logo.py has written parts.json)"""
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)
root = HERE
while not os.path.exists(os.path.join(root, '.claude/skills/ela-studio/kit/prime/sitebuild.py')) and os.path.dirname(root) != root:
    root = os.path.dirname(root)
kit = os.path.join(root, '.claude/skills/ela-studio/kit/prime')
sys.path.insert(0, kit)
from sitebuild import build
from svgpath import raster

ICON = os.path.join(SITE, 'media/icon.png'); icon_before = open(ICON, 'rb').read() if os.path.exists(ICON) else None
build(SITE, key='padeljoy', favicon={'parts': ['disc', 'ring', 'netL', 'netR'], 'pad': .02}, modules=['ui', 'sign'])
import importlib.util as _iu
_sp = _iu.spec_from_file_location('booking_build', os.path.join(root, '.claude/skills/ela-studio/kit/booking/build.py')); booking = _iu.module_from_spec(_sp); _sp.loader.exec_module(booking)

read = lambda f: open(os.path.join(HERE, f)).read()
CLUB = json.load(open(os.path.join(HERE, 'club.json')))
idx = os.path.join(SITE, 'index.html')
html = open(idx).read().replace('/*CLUB*/', 'window.CLUB = ' + json.dumps(CLUB, ensure_ascii=False) + ';window.CLUB_ROOT = new URL("./", location.href).href;')
html = html.replace('/*KIT*/', booking.scripts(['store', 'emails', 'assistant']))
open(idx, 'w').write(html)

P = json.load(open(os.path.join(HERE, 'parts.json')))
LIME = '#A2FE05'

def paths(parts, joy_stroke=4.2):
    out = []
    for p in parts:
        if p['group'] == 'joy':
            out.append('<path d="%s" fill="none" stroke="%s" stroke-width="%s" stroke-linejoin="round"/>' % (p['d'], LIME, joy_stroke))
        else:
            out.append('<path d="%s" fill="%s"%s/>' % (p['d'], p['fill'], ' opacity=".9"' if p['group'].startswith('net') else ''))
    return ''.join(out)

logo = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" role="img" aria-label="PadelJoy, serving smiles">%s</svg>' % paths(P['parts'])
open(os.path.join(SITE, 'media/logo.svg'), 'w').write(logo)
wm = [p for p in P['parts'] if p['group'] in ('padel', 'joy', 'tag')]
x0 = min(p['bbox'][0] for p in wm) - 6; y0 = min(p['bbox'][1] for p in wm) - 6
x1 = max(p['bbox'][2] for p in wm) + 6; y1 = max(p['bbox'][3] for p in wm) + 6
wsvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%.1f %.1f %.1f %.1f" role="img" aria-label="PadelJoy, serving smiles">%s</svg>' % (x0, y0, x1 - x0, y1 - y0, paths(wm, 5))
open(os.path.join(SITE, 'media/wordmark.svg'), 'w').write(wsvg)
# favicon: the round mark without the small type (reads at 16 px)
fav = [p for p in P['parts'] if p['group'] in ('disc', 'ring', 'netL', 'netR', 'padel')]
open(os.path.join(SITE, 'favicon.svg'), 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">%s</svg>' % paths(fav))
# 512 px icon (card.mjs makes the apple-touch-icon from it): full logo, JOY as an outline (ring of the glyph)
# keep the 512 px icon made by render/icon.mjs (the full logo rendered in Chromium); sitebuild's raster can't stroke JOY
if icon_before:
    open(ICON, 'wb').write(icon_before)

# staff front desk + member area from the kit, in PadelJoy's fonts and colours
BRAND_CSS = '''
@font-face{font-family:Poppins;font-weight:400;font-display:swap;src:url(../media/fonts/poppins-latin-400-normal.woff2) format('woff2')}
@font-face{font-family:Poppins;font-weight:500;font-display:swap;src:url(../media/fonts/poppins-latin-500-normal.woff2) format('woff2')}
@font-face{font-family:Poppins;font-weight:600;font-display:swap;src:url(../media/fonts/poppins-latin-600-normal.woff2) format('woff2')}
@font-face{font-family:Poppins;font-weight:700;font-display:swap;src:url(../media/fonts/poppins-latin-700-normal.woff2) format('woff2')}
@font-face{font-family:Poppins;font-style:italic;font-weight:800;font-display:swap;src:url(../media/fonts/poppins-latin-800-italic.woff2) format('woff2')}
:root{--brand:#0058E6;--deep:#02174E;--accent:#A2FE05;--on-accent:#02174E;--paper:#EEF3FF;--font-display:Poppins;--font-body:Poppins}
'''
booking.build_pages(SITE, CLUB, BRAND_CSS, logo='../media/wordmark.svg', favicon='../favicon.svg')
