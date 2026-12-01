"""Trace The Village Groom Room logo (green paw badge: four toe pads, one a heart, a heart palm pad,
comb and scissors crossed inside) into SVG parts for the opening, nav, favicon and og card.
Source: srcimg/logo.png, their Facebook profile picture (facebook.com/thevillagegroom), captured at 4x
from the public page on 2026-12-01 (760x760; the largest copy reachable without a login).
Usage: python3 -I trace.py  -> parts.json + debug.png. viewBox is 0 0 760 760, disc centre CX,CY radius R."""
import os, json, re, subprocess, tempfile
import cv2, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
S = 3
src = cv2.imread(os.path.join(HERE, 'srcimg/logo.png'))
img = cv2.resize(src, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC)
img = cv2.bilateralFilter(img, 9, 30, 9)
H, W = img.shape[:2]
yy, xx = np.mgrid[0:H, 0:W]
CX, CY, R = 371.5, 379.5, 335.5
inside = ((xx - CX * S) ** 2 + (yy - CY * S) ** 2) < ((R - 8) * S) ** 2
b, g, r = [img[..., i].astype(int) for i in range(3)]
lum = (r * 3 + g * 6 + b) / 10
dark = inside & (lum < 95)
comb = dark & (r > g + 6)
def disk(k): return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * k + 1, 2 * k + 1))
def clean(m, o=1, c=2):
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, disk(o)); return cv2.morphologyEx(m, cv2.MORPH_CLOSE, disk(c)).astype(bool)
dark = clean(dark); comb = clean(comb, 1, 3)
line = dark & ~cv2.dilate(comb.astype(np.uint8), disk(1)).astype(bool)

def potrace(mask):
    with tempfile.TemporaryDirectory() as t:
        p = os.path.join(t, 'm.pbm'); cv2.imwrite(p, np.where(mask, 0, 255).astype(np.uint8))
        out = os.path.join(t, 'm.svg')
        subprocess.run(['potrace', p, '-s', '-o', out, '-t', '8', '-a', '1.0', '-O', '0.4', '--flat'], check=True)
        s = open(out).read()
    tr = re.search(r'transform="translate\(([-\d.]+),([-\d.]+)\) scale\(([-\d.]+),([-\d.]+)\)"', s)
    tx, ty, sx, sy = map(float, tr.groups())
    paths = re.findall(r'<path d="([^"]+)"', s)
    return dict(d=' '.join(paths), tf=f'translate({tx/S:.3f},{ty/S:.3f}) scale({sx/S:.6f},{sy/S:.6f})')

# split line art into components, keep order: toes left->right then palm heart + scissors
n, lab, st, cen = cv2.connectedComponentsWithStats(line.astype(np.uint8), 8)
parts = []
for i in range(1, n):
    if st[i][4] < 300 * S: continue
    x, y, w, h, a = st[i]
    parts.append(dict(x=x / S, y=y / S, w=w / S, h=h / S, cx=cen[i][0] / S, cy=cen[i][1] / S, m=lab == i))
parts.sort(key=lambda p: (p['cy'] > 300, p['cx']))
out = {'viewBox': [0, 0, 760, 760], 'disc': [CX, CY, R], 'line': [], 'comb': potrace(comb)}
for k, p in enumerate(parts):
    t = potrace(p['m']); t.update(bbox=[round(p['x'], 1), round(p['y'], 1), round(p['w'], 1), round(p['h'], 1)]); out['line'].append(t)
json.dump(out, open(os.path.join(HERE, 'parts.json'), 'w'))
vis = np.full((H, W, 3), 255, np.uint8); vis[inside] = (68, 207, 14); vis[line] = (11, 55, 24); vis[comb] = (13, 36, 55)
for k, p in enumerate(parts): cv2.putText(vis, str(k), (int(p['cx'] * S), int(p['cy'] * S)), 0, 4, (0, 0, 255), 8)
cv2.imwrite(os.path.join(HERE, 'debug.png'), cv2.resize(vis, None, fx=1 / S, fy=1 / S, interpolation=cv2.INTER_AREA))
print(len(parts), 'line parts', [p['w'] for p in parts])

# --- the cover art: poodle and papillon silhouettes with bath bubbles (srcimg/cover.png, their Facebook
# cover photo captured at 1.66x on the same day). Traced as one filled part, viewBox in cover pixels.
cv_ = cv2.imread(os.path.join(HERE, 'srcimg/cover.png'))
CX0, CY0, CX1, CY1 = 120, 170, 1490, 480
c = cv2.resize(cv_[CY0:CY1, CX0:CX1], None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
c = cv2.bilateralFilter(c, 9, 30, 9)
cl = c.astype(int).sum(-1) / 3
cm = cl < 70
cm = cv2.morphologyEx(cm.astype(np.uint8), cv2.MORPH_OPEN, disk(1)).astype(bool)
S_save = S; S = 2
cov = potrace(cm); S = S_save
json.dump({'viewBox': [0, 0, CX1 - CX0, CY1 - CY0], **cov}, open(os.path.join(HERE, 'cover.json'), 'w'))
cv2.imwrite(os.path.join(HERE, 'debug-cover.png'), np.where(cm, 0, 255).astype(np.uint8)[::2, ::2])
print('cover traced', len(cov['d']))
