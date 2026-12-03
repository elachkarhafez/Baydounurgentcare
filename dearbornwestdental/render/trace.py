"""Trace the Dearborn West Dental logo.
Source: header logo LOGO.svg on dearbornwestdental.com, rendered in the browser at 4x
(render/srcimg/logo-4x.png). potrace isn't in this container, so: the tooth is a constant-width
single line -> skeleton centreline -> ordered points -> smoothed stroke path (so it can draw itself);
the letters are filled outlines from marching-squares contours at 4x.
"""
import json, numpy as np
from PIL import Image
from skimage import measure, morphology
im = np.asarray(Image.open('render/srcimg/logo-4x.png').convert('L')).astype(float)
ink = im < 128
H, W = ink.shape
lab = measure.label(ink, connectivity=2)
props = sorted(measure.regionprops(lab), key=lambda p: (p.bbox[1]))
out = {'w': W, 'h': H, 'tooth': None, 'big': [], 'small': []}
# ink colour
print('ink rgb', np.asarray(Image.open('render/srcimg/logo-4x.png').convert('RGB'))[ink].mean(0))
def simplify(pts, tol=0.6):
    return measure.approximate_polygon(pts, tol)
G = 1 - im/255.0
from scipy import ndimage as _nd
def contour_path(mask, off):
    # subpixel contours on the antialiased grey, limited to this component
    dil = _nd.binary_dilation(mask, iterations=3)
    y0, x0 = off
    g = G[y0:y0+mask.shape[0], x0:x0+mask.shape[1]] * dil
    m = np.pad(g, 1)
    m = _nd.zoom(m, 2, order=3)
    cs = [c/2.0 for c in measure.find_contours(m, 0.5)]
    d = ''
    for c in cs:
        c = simplify(c, 0.25)
        d += 'M' + ' '.join(f'{x-1+off[1]:.1f},{y-1+off[0]:.1f}' for y, x in c) + 'Z'
    return d
for p in props:
    y0, x0, y1, x1 = p.bbox
    mask = (lab[y0:y1, x0:x1] == p.label)
    if x0 < 190:  # tooth
        sk = morphology.skeletonize(mask)
        ys, xs = np.nonzero(sk)
        pts = set(zip(ys, xs))
        nb = lambda q: [(q[0]+dy, q[1]+dx) for dy in (-1,0,1) for dx in (-1,0,1) if (dy or dx) and (q[0]+dy, q[1]+dx) in pts]
        ends = [q for q in pts if len(nb(q)) == 1]
        # stroke width
        from scipy import ndimage
        dt = ndimage.distance_transform_edt(mask)
        sw = 2*np.median(dt[sk])
        # walk from the end nearest top-right (the little flick) along the line
        start = min(ends, key=lambda q: (q[1] < 100, q[0])) if ends else next(iter(pts))
        order = [start]; seen = {start}
        while True:
            n = [q for q in nb(order[-1]) if q not in seen]
            if not n: break
            nxt = min(n, key=lambda q: abs(q[0]-order[-1][0]) + abs(q[1]-order[-1][1]))
            order.append(nxt); seen.add(nxt)
        arr = np.array(order, float)
        # smooth
        k = 7
        sm = np.array([arr[max(0,i-k):i+k+1].mean(0) for i in range(len(arr))])
        sm[:3] = arr[:3]
        sp = simplify(sm, 1.2)
        P = [(x+x0, y+y0) for y, x in sp]
        # Catmull-Rom -> cubic Bezier for a smooth line
        d = f'M{P[0][0]:.1f},{P[0][1]:.1f}'
        for i in range(len(P)-1):
            p0 = P[i-1] if i else P[i]; p1 = P[i]; p2 = P[i+1]; p3 = P[i+2] if i+2 < len(P) else P[i+1]
            c1 = (p1[0]+(p2[0]-p0[0])/6, p1[1]+(p2[1]-p0[1])/6); c2 = (p2[0]-(p3[0]-p1[0])/6, p2[1]-(p3[1]-p1[1])/6)
            d += f' C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}'
        out['tooth'] = {'d': d, 'sw': round(float(sw), 2), 'npts': len(order), 'skel': len(pts), 'ends': len(ends), 'bbox': [x0, y0, x1, y1]}
        out['tooth_fill'] = contour_path(mask, (y0, x0))
    elif y1 < 100:
        out['big'].append({'d': contour_path(mask, (y0, x0)), 'bbox': [x0, y0, x1, y1]})
    else:
        out['small'].append({'d': contour_path(mask, (y0, x0)), 'bbox': [x0, y0, x1, y1]})
print(out['tooth']['sw'], out['tooth']['npts'], out['tooth']['skel'], out['tooth']['ends'], len(out['big']), len(out['small']))
json.dump(out, open('render/parts.json', 'w'))
# debug svg
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W*2}" height="{H*2}"><rect width="100%" height="100%" fill="#fff"/>'
svg += f'<path d="{out["tooth_fill"]}" fill="#eee"/><path d="{out["tooth"]["d"]}" fill="none" stroke="#c00" stroke-width="2"/>'
for g in out['big']+out['small']: svg += f'<path d="{g["d"]}" fill="#123" fill-rule="evenodd"/>'
svg += '</svg>'
open('render/debug.svg','w').write(svg)
