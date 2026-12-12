"""Builds the Padel Town site.
  /usr/bin/python3 -I padeltown/render/build.py
1. the public page: kit/prime builds ../index.html from tpl.html + site.css + site.js + parts.json, then the shared
   booking kit (kit/booking: store, emails, assistant) and render/club.json are inlined where tpl.html says /*CLUB*/ and /*KIT*/.
2. /admin, /account (and /owner when the kit has it): kit/booking/build.py, styled with Padel Town's fonts and colours."""
import os, sys, json, importlib.util
sys.dont_write_bytecode = True  # never leave __pycache__ in the shared kit
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)
root = HERE
while not os.path.exists(os.path.join(root, '.claude/skills/ela-studio/kit/prime/sitebuild.py')) and os.path.dirname(root) != root:
    root = os.path.dirname(root)
KIT = os.path.join(root, '.claude/skills/ela-studio/kit')
sys.path.insert(0, os.path.join(KIT, 'prime'))
from sitebuild import build

spec = importlib.util.spec_from_file_location('bookingkit', os.path.join(KIT, 'booking/build.py'))
bk = importlib.util.module_from_spec(spec); spec.loader.exec_module(bk)
CLUB = json.load(open(os.path.join(HERE, 'club.json')))

build(SITE, key='padeltown', favicon={'parts': ['player', 'ball', 'seam'], 'bg': '#0B1B3A', 'pad': .14, 'rx': .24, 'iconBg': '#ffffff'})
idx = os.path.join(SITE, 'index.html')
html = open(idx).read()
html = html.replace('/*CLUB*/', 'window.CLUB = ' + json.dumps(CLUB, ensure_ascii=False) + ';window.CLUB_ROOT = new URL("./", location.href).href;', 1)
html = html.replace('/*KIT*/', bk.scripts(), 1)
open(idx, 'w').write(html)
print('index.html with booking kit: %d KB' % (len(html.encode()) // 1024))

# their own fonts and sampled colours for the staff and member pages
FONTS = [('Poppins', 400, 'normal', 'poppins-latin-400-normal'), ('Poppins', 600, 'normal', 'poppins-latin-600-normal'), ('Poppins', 700, 'normal', 'poppins-latin-700-normal'),
         ('Poppins', 800, 'italic', 'poppins-latin-800-italic'), ('Poppins', 700, 'italic', 'poppins-latin-700-italic'), ('Barlow Condensed', 700, 'italic', 'barlow-condensed-latin-700-italic')]
BRAND_CSS = ''.join("@font-face{font-family:'%s';font-weight:%d;font-style:%s;font-display:swap;src:url(../assets/fonts/%s.woff2) format('woff2')}" % f for f in FONTS) + (
    ":root{--brand:#1D48A5;--deep:#0B1B3A;--accent:#CDEB2E;--on-accent:#0B1B3A;--paper:#EEF2F6;--font-display:Poppins,Arial,sans-serif;--font-body:Poppins,Arial,sans-serif}"
    ".disp{text-transform:uppercase;letter-spacing:-.01em}")
bk.build_pages(SITE, CLUB, BRAND_CSS, logo='../media/logo-white.svg', favicon='../favicon.svg')

# a reversed logo for dark bars (desk + account headers): white letters and player, their lime ball and swoosh
svg = open(os.path.join(SITE, 'media/logo.svg')).read()
open(os.path.join(SITE, 'media/logo-white.svg'), 'w').write(svg.replace('#0A0F18', '#FFFFFF').replace('#0B1B3A', '#FFFFFF').replace('#8FB21A', '#CDEB2E').replace('#F3FAD2', '#0B1B3A'))

# the owner page has a light header (and a dark mode), so it gets the logo on a small white plate
import re as _re
svg = open(os.path.join(SITE, 'media/logo.svg')).read()
m = _re.search(r'viewBox="([-\d. ]+)"', svg); x, y, w, h = [float(v) for v in m.group(1).split()]
pad = w * .06
plate = svg.replace(m.group(0), 'viewBox="%g %g %g %g"' % (x - pad, y - pad, w + 2 * pad, h + 2 * pad), 1)
plate = _re.sub(r'(<svg[^>]*>)', r'\1<rect x="%g" y="%g" width="%g" height="%g" rx="%g" fill="#fff"/>' % (x - pad, y - pad, w + 2 * pad, h + 2 * pad, w * .08), plate, count=1)
open(os.path.join(SITE, 'media/logo-plate.svg'), 'w').write(plate)
op = os.path.join(SITE, 'owner/index.html')
oh = open(op).read().replace('../media/logo-white.svg', '../media/logo-plate.svg')
open(op, 'w').write(oh)
