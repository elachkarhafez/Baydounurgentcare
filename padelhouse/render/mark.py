"""Writes ../js/mark.js (the traced ball-H mark as inline-SVG data) and ../media/mail-mark.png (email header mark)."""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../.claude/skills/ela-studio/kit/prime'))
from svgpath import raster
from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); S = os.path.dirname(H)
P = json.load(open(os.path.join(H, 'parts.json')))
parts = {p['id']: p for p in P['parts']}
ring = parts['ring']; x0, y0, x1, y1 = ring['bbox']; pad = 4
vb = [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad]
seams = ' '.join(parts[k]['d'] for k in ('seamL', 'seamR', 'bar'))
cx, cy, r = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2
data = {'vb': ' '.join('%.1f' % v for v in vb), 'ring': ring['d'], 'seams': seams, 'cx': round(cx, 1), 'cy': round(cy, 1), 'r': round(r - 2, 1)}
open(os.path.join(S, 'js/mark.js'), 'w').write('window.PH_MARK=' + json.dumps(data, separators=(',', ':')) + ';\n')
svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s" width="144" height="144"><circle cx="%s" cy="%s" r="%s" fill="#191D26"/><path d="%s" fill="#fff"/><path d="%s" fill="#C9DF48"/></svg>' % (data['vb'], cx, cy, r - 2, ring['d'], seams)
open(os.path.join(H, 'mail-mark.svg'), 'w').write(svg)
im = raster([ring, {'d': seams, 'fill': '#C9DF48'}], vb, 144, pad=.0)
bg = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(bg).ellipse((4, 4, 140, 140), fill=(25, 29, 38, 255)); bg.alpha_composite(im)
bg.resize((72, 72), Image.LANCZOS).save(os.path.join(S, 'media/mail-mark.png'))
print('js/mark.js + media/mail-mark.png')
