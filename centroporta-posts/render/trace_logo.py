"""Trace the Centro logo (centroporta.com/logo.png, 180x65, the only logo file on their site) into SVG paths.
python3 trace_logo.py <logo.png> <out_dir>
Writes mark.svg (the pin), word.svg (CENTRO), script.svg (All About You) and logo.svg (full lockup, for light-on-dark use)."""
import sys, os, subprocess, re
import numpy as np
from PIL import Image, ImageFilter

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
S = 12
im = Image.open(SRC).convert('RGBA')
W, H = im.size
# premultiply-safe upscale: upscale each channel of a premultiplied image
a = np.asarray(im).astype(np.float32) / 255
pm = a.copy(); pm[..., :3] *= pm[..., 3:4]
up = np.stack([np.asarray(Image.fromarray((pm[..., c] * 255).astype(np.uint8)).resize((W * S, H * S), Image.LANCZOS)).astype(np.float32) / 255 for c in range(4)], -1)
al = np.clip(up[..., 3], 1e-4, 1)
rgb = np.clip(up[..., :3] / al[..., None], 0, 1)
BLUE, RED, WHITE = np.array([22, 117, 169]) / 255, np.array([166, 24, 18]) / 255, np.array([1, 1, 1.])
def near(c, tol=.32):
    d = np.linalg.norm(rgb - c, axis=-1)
    return np.clip(1 - d / tol, 0, 1) * up[..., 3]
yy, xx = np.mgrid[0:H * S, 0:W * S]
pin = xx < 47 * S
masks = {
    'pinwhite': up[..., 3] * pin,
    'pinred': near(RED, .45) * pin,
    'pinblue': near(BLUE, .4) * pin,
    'word': near(BLUE, .4) * (~pin) * (yy < 40 * S),
    'script': near(WHITE, .35) * (~pin) * (yy >= 39 * S),
}
paths = {}
for k, m in masks.items():
    g = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(S * .28))
    bw = (np.asarray(g) < 128).astype(np.uint8) * 255   # potrace traces black
    pbm = f'{OUT}/_{k}.pbm'; Image.fromarray(bw).convert('1').save(pbm)
    svg = subprocess.run(['potrace', pbm, '-s', '-o', '-', '-t', '6', '-a', '1.1', '-O', '0.4', '--flat'], capture_output=True, text=True).stdout
    tr = re.search(r'<g transform="([^"]+)"', svg).group(1)
    ds = re.findall(r' d="([^"]+)"', svg)
    paths[k] = (tr, ds); os.remove(pbm)
def group(k, fill):
    tr, ds = paths[k]
    return f'<g transform="{tr}" fill="{fill}">' + ''.join(f'<path d="{d}"/>' for d in ds) + '</g>'
VB = f'0 0 {W * S} {H * S}'
def svg(body, vb=VB): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{body}</svg>'
mark = group('pinwhite', '#fff') + group('pinred', '#a61812') + group('pinblue', '#1675a9')
open(f'{OUT}/mark.svg', 'w').write(svg(mark, f'0 0 {47 * S} {H * S}'))
open(f'{OUT}/word.svg', 'w').write(svg(group('word', '#1675a9')))
open(f'{OUT}/script.svg', 'w').write(svg(group('script', '#fff')))
open(f'{OUT}/logo.svg', 'w').write(svg(mark + group('word', '#1675a9') + group('script', '#fff')))
print('ok', {k: len(v[1]) for k, v in paths.items()})
# colour variants of the lockup
open(f'{OUT}/logo-white.svg', 'w').write(svg(mark + group('word', '#fff') + group('script', '#fff')))  # on red / blue / photos
open(f'{OUT}/logo-ink.svg', 'w').write(svg(mark + group('word', '#1675a9') + group('script', '#222')))  # on light grounds
open(f'{OUT}/word-white.svg', 'w').write(svg(group('word', '#fff')))
