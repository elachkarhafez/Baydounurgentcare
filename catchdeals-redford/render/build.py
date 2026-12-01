"""Build the inline logo SVG (render/logo.svg) and favicon.svg from render/parts.json.
Each part is wrapped in an outer <g class="p-NAME"> so CSS transforms never fight the potrace matrix.
Run: python3 -I render/build.py <site dir>
"""
import sys, os, json, re
D = sys.argv[1]
J = json.load(open(os.path.join(D, 'render/parts.json')))
W, H = J['w'], J['h']
# crop to the ink
xs = [p['bbox'][0] for p in J['parts']]; ys = [p['bbox'][1] for p in J['parts']]
xe = [p['bbox'][0] + p['bbox'][2] for p in J['parts']]; ye = [p['bbox'][1] + p['bbox'][3] for p in J['parts']]
x0, y0, x1, y1 = min(xs) - 6, min(ys) - 6, max(xe) + 6, max(ye) + 6
def g(p, cls=True):
    tx, ty, sx, sy = p['t']
    bx, by, bw, bh = p['bbox']
    c = ' class="lp p-%s" style="transform-origin:%dpx %dpx"' % (p['name'], bx + bw / 2, by + bh / 2) if cls else ''
    return '<g%s><g transform="translate(%s,%s) scale(%s,%s)"><path d="%s"/></g></g>' % (c, tx, ty, sx, sy, p['d'])
body = ''.join(g(p) for p in J['parts'])
svg = '<svg class="cdlogo" viewBox="%d %d %d %d" role="img" aria-label="Catch Deals, Liquidation Outlet">%s</svg>' % (x0, y0, x1 - x0, y1 - y0, body)
open(os.path.join(D, 'render/logo.svg'), 'w').write(svg)
# colour-filled standalone version for og/favicon use
fill = ''.join('<g fill="%s">%s</g>' % (p['fill'], g(p, False)) for p in J['parts'])
open(os.path.join(D, 'render/logo-color.svg'), 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%d %d %d %d">%s</svg>' % (x0, y0, x1 - x0, y1 - y0, fill))
tag = [p for p in J['parts'] if p['name'] == 'tag'][0]; hook = [p for p in J['parts'] if p['name'] == 'hook']
bx, by, bw, bh = tag['bbox']
if hook:
    hx, hy, hw, hh = hook[0]['bbox']; bx2 = min(bx, hx); by2 = min(by, hy); bw = max(bx + bw, hx + hw) - bx2; bh = max(by + bh, hy + hh) - by2; bx, by = bx2, by2
s = max(bw, bh) + 40
fav = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%d %d %d %d"><rect x="%d" y="%d" width="%d" height="%d" rx="%d" fill="#f2f6f7"/><g fill="#d01c27">%s</g>%s</svg>' % (
    bx + bw / 2 - s / 2, by + bh / 2 - s / 2, s, s, bx + bw / 2 - s / 2, by + bh / 2 - s / 2, s, s, s * .22, g(tag, False), ''.join('<g fill="#0e0f0f">%s</g>' % g(h, False) for h in hook))
open(os.path.join(D, 'favicon.svg'), 'w').write(fav)
print('viewBox', x0, y0, x1 - x0, y1 - y0)

# --- tag pieces for the page (their own traced tag + hook) ---
HOLE = (1112, 482)  # string hole, read off the debug render (the hook breaks the red rim, so no closed hole in the mask)
tagp = [p for p in J['parts'] if p['name'] in ('hook', 'tag')]
inner = ''.join('<g fill="%s">%s</g>' % (p['fill'], g(p, False)) for p in sorted(tagp, key=lambda p: p['name'] != 'tag'))
xs = [p['bbox'][0] for p in tagp]; ys = [p['bbox'][1] for p in tagp]
xe = [p['bbox'][0] + p['bbox'][2] for p in tagp]; ye = [p['bbox'][1] + p['bbox'][3] for p in tagp]
hero = '<svg class="ttag" viewBox="%d %d %d %d" aria-hidden="true">%s</svg>' % (min(xs) - 4, min(ys) - 4, max(xe) - min(xs) + 8, max(ye) - min(ys) + 8, inner)
big = '<svg class="ttag up" viewBox="0 0 10 10" aria-hidden="true"><g class="rot"><g transform="rotate(45 %d %d)">%s</g></g></svg>' % (HOLE[0], HOLE[1], inner)
logo = open(os.path.join(D, 'render/logo.svg')).read()
# swing the tag from its hole in the opening
logo = re.sub(r'(class="lp p-tag" style="transform-origin:)[^"]*', r'\g<1>%dpx %dpx' % HOLE, logo)
page = open(os.path.join(D, 'render/page.html')).read()
page = page.replace('<!--LOGO-->', logo).replace('<!--TAG-->', hero).replace('<!--BIGTAG-->', big)
open(os.path.join(D, 'index.html'), 'w').write(page)
print('index.html', len(page))
