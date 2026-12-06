"""Their logo file (omenu, 1101x1101: red lettering on a striped beige awning) -> red lettering alone on transparent, for trace.py."""
import os
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
im = Image.open(os.path.join(H, 'srcimg/logo-omenu.jpg')).convert('RGB').resize((2202, 2202), Image.LANCZOS)
a = np.asarray(im).astype(float)
red = np.array([205, 68, 33.]); bg = np.median(a[:40].reshape(-1, 3), axis=0)
print('bg', bg, 'centre red sample', a[1500, 1100])
dr = np.linalg.norm(a - red, axis=2); db = np.minimum(np.linalg.norm(a - bg, axis=2), np.linalg.norm(a - np.array([221, 211, 199.]), axis=2))
alpha = np.clip(db / (dr + db + 1e-6) * 2 - .5, 0, 1)
out = np.zeros(a.shape[:2] + (4,), np.uint8); out[..., :3] = red.astype(np.uint8); out[..., 3] = (alpha * 255).astype(np.uint8)
Image.fromarray(out).save(os.path.join(H, 'srcimg/logo-clean.png'))
