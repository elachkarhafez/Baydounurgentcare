"""Their logo lettering, taken from the 1080 px Tawouk poster (reel cover Da2QBFkMbS1), where it sits about 143 px wide
on a wood texture. Upscale, keep only the orange lettering by colour, and write a flat PNG for trace.py.
The hairline parts (bun outline, sauce lines, rules) are too thin there to trace; fixparts.py redraws them as clean geometry
at the measured positions."""
import sys
from PIL import Image, ImageFilter
import numpy as np
src, out = sys.argv[1], sys.argv[2]
p = Image.open(src).convert('RGB').crop((450, 1765, 645, 1895))
K = 10
big = p.resize((p.width * K, p.height * K), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.4))
a = np.asarray(big).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
orange = (r > 150) & (r - b > 96) & (g > .42 * r) & (g < .8 * r)
orange[:425, :] = False            # the bun icon is redrawn
orange[:, :240] = False; orange[:, 1700:] = False
# smooth the wood-grain lumps out of the edges: blur the mask and cut it again at half
m = Image.fromarray((orange * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(8))
orange = np.asarray(m) > 127
o = np.zeros(a.shape[:2] + (4,), np.uint8)
o[orange] = (246, 144, 46, 255)
Image.fromarray(o).save(out)
