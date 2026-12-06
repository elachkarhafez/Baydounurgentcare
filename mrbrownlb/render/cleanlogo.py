"""Rebuilds the Mr. Brown logo cleanly for tracing, from srcimg/logo.jpg (their 820x444 logo file from mrbrowndiner.com).
The letters are their own letter shapes (thresholded at 4x). The diagonal hatch shadow on the left edge of each BROWN
letter is too thin to trace from an 820 px JPEG, so it is redrawn as vector lines where the logo has it: a 15 px band (source
pixels) to the left of each letter's left edge, filled with '/' lines at the logo's pitch. Writes srcimg/letters.png,
which trace.py turns into the letter parts, then writes parts.json (letters + hatch)."""
import os, sys, json, subprocess
from PIL import Image, ImageFilter
import numpy as np
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'srcimg')
K = 4
src = Image.open(os.path.join(SRC, 'logo.jpg')).convert('RGB')
big = src.resize((src.size[0] * K, src.size[1] * K), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
# letters are white: every channel high. The logo's own thin tan hatch lines (blue about 135) stay out of the mask.
L = np.asarray(big).min(axis=2) > 172
L = ndimage.binary_opening(L, iterations=3)       # cuts any whisker a hatch line leaves on a letter edge
H, W = L.shape
lab, n = ndimage.label(L)
objs = ndimage.find_objects(lab)
letters = []
for i, sl in enumerate(objs):
    area = int((lab[sl] == i + 1).sum())
    if area < 3000: continue
    letters.append((i + 1, sl, area))
keep = np.zeros_like(L)
for idx, sl, area in letters: keep |= lab == idx
L = keep
out = np.zeros((H, W, 3), dtype='uint8'); out[L] = (255, 255, 255)
Image.fromarray(out).save(os.path.join(SRC, 'letters.png'))
yy, xx = np.mgrid[0:H, 0:W]
band, gap, pitch, thick = 15 * K, 3, 22, 6
low = sorted([l for l in letters if l[1][0].start > 200 * K], key=lambda l: l[1][1].start)
names = ['b', 'r2', 'o', 'w', 'n']
HATCH = {}
for (idx, sl, area), name in zip(low, names):
    m = lab == idx
    has = m.any(axis=1)
    lx = np.where(has, m.argmax(axis=1), 10 ** 6).astype(float)
    x0, x1 = sl[1].start, sl[1].stop
    ok = has & (lx <= x0 + .5 * (x1 - x0))        # left edge only (not the foot of the R's leg)
    lx = ndimage.uniform_filter1d(lx, 9)           # steady edge, so the line ends are clean
    ys = np.arange(H)
    d, polys = [], 0
    for c in range(int(x0 - band + sl[0].start) // pitch * pitch, int(x1 + sl[0].stop), pitch):
        x = c - ys                                  # a '/' line: x + y = c
        on = ok & (x >= lx - band) & (x + thick <= lx - gap)
        idxs = np.flatnonzero(on)
        if not len(idxs): continue
        for run in np.split(idxs, np.flatnonzero(np.diff(idxs) > 1) + 1):
            if len(run) < 8: continue
            ya, yb = int(run[0]), int(run[-1]) + 1
            d.append('M%d %dL%d %dL%d %dL%d %dZ' % (c - ya, ya, c - ya + thick, ya, c - yb + thick, yb, c - yb, yb)); polys += 1
    xs = [int(v) for seg in d for v in seg.replace('M', ' ').replace('L', ' ').replace('Z', '').split()][0::2]
    HATCH[name] = {'id': 'h_' + name, 'd': ''.join(d), 'fill': '#EA8720', 'group': 'hatch',
                   'bbox': [float(min(xs)), float(sl[0].start), float(max(xs)), float(sl[0].stop)], 'area': polys * thick * band}
print('letters', len(letters), 'hatch for', names)

# trace: letters as components (the dot of MR. split from the W under it), each hatch as one colour layer
def kit():
    r = HERE
    while not os.path.exists(os.path.join(r, '.claude/skills/ela-studio/kit/prime/trace.py')) and os.path.dirname(r) != r:
        r = os.path.dirname(r)
    return os.path.join(r, '.claude/skills/ela-studio/kit/prime/trace.py')
import tempfile
tmp = tempfile.mkdtemp()
spec = os.path.join(tmp, 'spec.json')
json.dump({'split': [{'from': 'p5', 'bbox': [2060, 580, 2190, 700], 'id': 'dot'}],
           'rename': {'p0': 'm', 'p1': 'r', 'p2': 'b', 'p3': 'r2', 'p4': 'o', 'p5': 'w', 'p6': 'n'}}, open(spec, 'w'))
def run(img, out, *a):
    subprocess.run([sys.executable, '-I', kit(), img, out, '--bg', '#000000', '--scale', '1'] + list(a), check=True, stdout=subprocess.DEVNULL)
    return json.load(open(os.path.join(out, 'parts.json')))['parts']
lp = {x['id']: x for x in run(os.path.join(SRC, 'letters.png'), os.path.join(tmp, 'l'), '--mode', 'components', '--spec', spec)}
parts = []
for i in ['m', 'r', 'dot']:
    x = lp[i]; x['group'] = 'mr'; x['fill'] = '#FFFFFF'; parts.append(x)
for nme in names:
    parts.append(HATCH[nme])
for i in names:
    x = lp[i]; x['group'] = 'brown'; x['fill'] = '#FFFFFF'; parts.append(x)
x0 = min(p['bbox'][0] for p in parts); y0 = min(p['bbox'][1] for p in parts)
x1 = max(p['bbox'][2] for p in parts); y1 = max(p['bbox'][3] for p in parts)
pad = 16
json.dump({'viewBox': [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad], 'parts': parts}, open(os.path.join(HERE, 'parts.json'), 'w'))
svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s %s %s %s"><rect x="-9999" y="-9999" width="99999" height="99999" fill="#060709"/>%s</svg>' % (
    x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad, ''.join('<path d="%s" fill="%s"/>' % (p['d'], p['fill']) for p in parts))
open(os.path.join(HERE, 'preview.svg'), 'w').write(svg)
print([(p['id'], p['group'], [round(v) for v in p['bbox']], len(p['d'])) for p in parts])
