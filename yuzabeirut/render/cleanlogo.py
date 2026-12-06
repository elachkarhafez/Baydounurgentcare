import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
src, out = sys.argv[1], sys.argv[2]
K = 8
im = Image.open(src).convert('RGB')
a = np.asarray(im).astype(np.float32) / 255
R, G, B = a[..., 0], a[..., 1], a[..., 2]
white = np.minimum(np.minimum(R, G), B)
red = np.clip(R - np.maximum(G, B), 0, 1)
# core reds for colour sampling
core = (red > .45)
print('red core median', (np.median(a[core], axis=0) * 255).round().astype(int), 'n', core.sum())
print('white core median', (np.median(a[white > .85], axis=0) * 255).round().astype(int))
print('bg median', (np.median(a[(white < .05) & (red < .05)], axis=0) * 255).round().astype(int))
def up(m, sigma):
    big = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((im.width * K, im.height * K), Image.BICUBIC)).astype(np.float32) / 255
    return ndi.gaussian_filter(big, sigma)
wu = up(white, K * .22)
thr = np.full(wu.shape, .46, np.float32)
thr[int(243 * K):int(276 * K), :] = float(sys.argv[3]) if len(sys.argv) > 3 else .26   # the small 'by Mitsu-Ya' line: thin strokes are dim in the 720p frame
wm = wu > thr
rm = up(red / max(red.max(), 1e-6), K * .55) > .27
rm &= ~wm
def clean(m, min_area):
    lab, n = ndi.label(m)
    sizes = ndi.sum(m, lab, range(1, n + 1))
    keep = np.zeros(n + 1, bool); keep[1:] = sizes >= min_area
    return keep[lab]
wm = clean(wm, K * K * 2.0)
rm = clean(rm, K * K * 6)
# fill pinholes in red strokes a little (brush texture stays as real gaps > threshold)
rm = ndi.binary_closing(rm, iterations=2)
out_im = np.zeros((im.height * K, im.width * K, 4), np.uint8)
out_im[rm] = (200, 30, 45, 255)
out_im[wm] = (20, 20, 20, 255)
Image.fromarray(out_im).save(out)
print('saved', out, out_im.shape, 'white comps', ndi.label(wm)[1], 'red comps', ndi.label(rm)[1])
