"""The mascot on its own, for the page (peeking, waving, the 'squeaky clean' badge): erases the wordmark from
srcimg/flat.png, traces what is left with kit/prime/trace.py into mascot/, and writes the SVG into tpl.html
between the MASCOT markers. Run after flatten.py:  /usr/bin/python3 -I mkmascot.py"""
import json, os, re, subprocess, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.join(HERE, '..', '..', '.claude/skills/ela-studio/kit/prime/trace.py')
a = np.array(Image.open(os.path.join(HERE, 'srcimg/flat.png')))
a[:, 222:] = 0          # everything right of the squeegee head
a[88:, 186:] = 0        # the S starts below the squeegee
Image.fromarray(a).crop((0, 0, 224, 231)).save(os.path.join(HERE, 'srcimg/mascot.png'))
out = os.path.join(HERE, 'mascot')
os.makedirs(out, exist_ok=True)
subprocess.run([sys.executable, '-I', KIT, os.path.join(HERE, 'srcimg/mascot.png'), out, '--k', '7', '--min-area', '20', '--scale', '2'], check=True, stdout=subprocess.DEVNULL)
P = json.load(open(os.path.join(out, 'parts.json')))
x, y, w, h = P['viewBox']
paths = ''.join('<path d="%s" fill="%s"/>' % (p['d'], p['fill']) for p in P['parts'])
svg = '<svg class="mascot" viewBox="%g %g %g %g" aria-hidden="true"><g class="body">%s</g></svg>' % (x, y, w, h, paths)
tpl = os.path.join(HERE, 'tpl.html')
s = open(tpl).read()
s = re.sub(r'<!--MASCOT-->.*?<!--/MASCOT-->', lambda m: '<!--MASCOT--><template id="mascot-tpl">' + svg + '</template><!--/MASCOT-->', s, flags=re.S)
open(tpl, 'w').write(s)
print('mascot: %d parts, %d KB, viewBox %s' % (len(P['parts']), len(svg) // 1024, P['viewBox']))
