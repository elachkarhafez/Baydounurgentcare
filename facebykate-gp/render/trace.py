"""Trace the Face by Kate logo into SVG parts.

Source: the business's own Vagaro logo (1024x1024 PNG, uploaded 2025-09-02,
assets.vagaro.com/business/myjthz7jq1b1bzib2wfxos/...), captured as a 600x600
crop in render/srcimg/logo600.png.
Output: render/parts.json (paths in a 0 0 600 600 space) and render/debug.png.
"""
import cv2, numpy as np, subprocess, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__))
S = 4
im = cv2.imread(os.path.join(H, 'srcimg/logo600.png'))
big = cv2.resize(im, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC)
big = cv2.bilateralFilter(big, 9, 40, 9)
g = cv2.cvtColor(big, cv2.COLOR_BGR2GRAY)
ink = (g < 168).astype(np.uint8)
# white sparkles inside the blush disc
yy, xx = np.mgrid[0:big.shape[0], 0:big.shape[1]]
inside = ((xx - 300*S)**2 + (yy - 300*S)**2) < (270*S)**2
white = ((g > 238) & inside).astype(np.uint8)
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
ink = cv2.morphologyEx(ink, cv2.MORPH_OPEN, k)

def trace(mask):
    tmp = os.path.join(H, '_m.pbm')
    cv2.imwrite(tmp, ((1 - mask) * 255).astype(np.uint8))
    out = subprocess.run(['potrace', tmp, '-s', '-o', '-', '-t', '4', '-a', '1.1', '-O', '0.4'], capture_output=True, text=True).stdout
    os.remove(tmp)
    tr = re.search(r'transform="([^"]+)"', out).group(1)
    ds = re.findall(r' d="([^"]+)"', out)
    return {'transform': tr, 'd': ' '.join(ds)}

n, cc, st, _ = cv2.connectedComponentsWithStats(ink, 8)
comps = []
for i in range(1, n):
    x, y, w, h, a = st[i]
    if a < 40*S: continue
    comps.append((i, x/S, y/S, w/S, h/S))
parts = {'script': [], 'caps': [], 'small': [], 'arcs': [], 'spark': []}
for i, x, y, w, h in comps:
    m = (cc == i).astype(np.uint8)
    if w > 200 or (x < 140 and y > 340):
        key = 'arcs'
    elif y < 290:
        key = 'script'
    elif h > 40:
        key = 'caps'
    else:
        key = 'small'
    p = trace(m); p['box'] = [x, y, w, h]
    parts[key].append(p)
n2, cc2, st2, _ = cv2.connectedComponentsWithStats(white, 8)
for i in range(1, n2):
    x, y, w, h, a = st2[i]
    if a < 30*S or w < 8*S or h < 8*S: continue
    p = trace((cc2 == i).astype(np.uint8)); p['box'] = [x/S, y/S, w/S, h/S]
    parts['spark'].append(p)
for k2 in parts: parts[k2].sort(key=lambda p: (p['box'][0]))
parts['scale'] = S
json.dump(parts, open(os.path.join(H, 'parts.json'), 'w'))
dbg = big.copy()
for k2, col in [('script', (0,0,255)), ('caps', (0,160,0)), ('small', (255,0,0)), ('arcs', (0,200,200)), ('spark', (200,0,200))]:
    for p in parts[k2]:
        x, y, w, h = [int(v*S) for v in p['box']]
        cv2.rectangle(dbg, (x, y), (x+w, y+h), col, 4)
cv2.imwrite(os.path.join(H, 'debug.png'), cv2.resize(dbg, (800, 800)))
print({k2: len(v) for k2, v in parts.items() if isinstance(v, list)})
