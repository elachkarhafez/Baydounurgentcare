"""og.src.html -> og.html with the Anton font inlined as base64 (card.mjs renders from file://, where fonts can't load)."""
import base64, os
H = os.path.dirname(os.path.abspath(__file__))
font = base64.b64encode(open(os.path.join(H, '../media/fonts/anton-latin.woff2'), 'rb').read()).decode()
open(os.path.join(H, 'og.html'), 'w').write(open(os.path.join(H, 'og.src.html')).read().replace('__ANTON__', font))
print('og.html written')
