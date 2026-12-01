"""Privileged Kicks sign lockup.
Source: srcimg/storefront.png, the owner's Dec 2020 storefront photo on the Google Maps listing
(6623 N Wayne Rd). The sign crop is only ~350 px wide, so a potrace of the channel letters came out
lumpy; the letters are rebuilt from the closest free cut, Archivo at wdth 125 (matched by overlay,
see cmp in the report), with the sign's own spacing. The two sneaker cut-outs on the sign are traced
with potrace from srcimg/sign.png (3x crop).
Out: parts.json (letters for PRIVILEGED and KICKS, two shoe paths) + debug.png
"""
import os, json, re, subprocess, tempfile
import cv2, numpy as np
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
here = os.path.dirname(os.path.abspath(__file__))
f = instancer.instantiateVariableFont(TTFont(os.path.join(here, 'srcimg/archivo-var.woff2')), {'wght': 640, 'wdth': 125})
gs = f.getGlyphSet(); cmap = f.getBestCmap(); capH = f['OS/2'].sCapHeight
def word(text, track):
    out, x = [], 0
    for ch in text:
        g = gs[cmap[ord(ch)]]
        bp = BoundsPen(gs); g.draw(bp); b = bp.bounds
        pen = SVGPathPen(gs); g.draw(pen)
        out.append({'ch': ch, 'x': x, 'd': pen.getCommands(), 'bx': b[0], 'bw': b[2] - b[0]})
        x += g.width + track
    return out, x - track
top, w1 = word('PRIVILEGED', 70)
bot, w2 = word('KICKS', 150)
# sign geometry (font units): PRIVILEGED on line 1, KICKS centred on line 2, shoes either side of KICKS
gap = capH * 0.36
W = w1
off2 = (W - w2) / 2
for l in bot: l['x'] += off2
# shoes from the sign photo
img = cv2.imread(os.path.join(here, 'srcimg/sign.png'))
H0, W0 = img.shape[:2]
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
def trace(mask):
    mask = cv2.GaussianBlur(mask.astype(np.uint8) * 255, (0, 0), 3) > 127
    n, lab, st, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), 8)
    i = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])); m = lab == i
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)) > 0
    ys, xs = np.where(m); bb = (xs.min(), ys.min(), xs.max() - xs.min(), ys.max() - ys.min())
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, 'm.pbm'); cv2.imwrite(p, np.where(m, 0, 255).astype(np.uint8))
        subprocess.run(['potrace', p, '-s', '-o', os.path.join(d, 'm.svg'), '-t', '40', '-a', '1.2', '-O', '0.6'], check=True)
        s = open(os.path.join(d, 'm.svg')).read()
    return {'transform': re.search(r'<g transform="([^"]+)"', s).group(1), 'd': ' '.join(re.findall(r'<path d="([^"]+)"', s)), 'bb': [int(v) for v in bb], 'mask': m}
left = np.zeros(hsv.shape[:2], bool); right = left.copy()
reg = (slice(170, 300), slice(30, 252))
sub = hsv[reg]; left[reg] = (sub[..., 1] < 60) & (sub[..., 2] > 95)            # grey high-top + white sole
reg2 = (slice(160, 285), slice(870, 1115))
sub2 = hsv[reg2]; right[reg2] = (sub2[..., 1] < 45) & (sub2[..., 2] > 150)     # white runner
L, Rr = trace(left), trace(right)
dbg = img.copy()
for s_, c in ((L, (0, 255, 0)), (Rr, (255, 0, 255))):
    cnt, _ = cv2.findContours(s_['mask'].astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    cv2.drawContours(dbg, cnt, -1, c, 2)
cv2.imwrite(os.path.join(here, 'debug.png'), dbg)
for s_ in (L, Rr): s_.pop('mask')
json.dump({'upm': f['head'].unitsPerEm, 'capH': capH, 'W': W, 'gap': gap, 'top': top, 'bot': bot,
           'shoeL': L, 'shoeR': Rr, 'signPx': [W0, H0]}, open(os.path.join(here, 'parts.json'), 'w'))
print('W', W, 'capH', capH, 'kicks', w2, L['bb'], Rr['bb'])
