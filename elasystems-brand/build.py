"""Assemble index.html and the logo files. python3 build.py"""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
wm = json.load(open(os.path.join(H, 'render/wordmark.json')))
L = wm['letters']
src = open(os.path.join(H, 'src.html')).read()
src = src.replace('{{WM}}', ' '.join(L))
src = src.replace('{{WM_LETTERS}}', ''.join(f'<path class="l" d="{d}"/>' for d in L))
open(os.path.join(H, 'index.html'), 'w').write(src)

MARK = '''<rect width="100" height="100" rx="24" fill="{bg}"/><rect x="26" y="24" width="14" height="52" rx="3" fill="{fg}"/><rect x="26" y="24" width="48" height="14" rx="3" fill="{fg}"/><rect x="26" y="43" width="34" height="14" rx="3" fill="#E2B04A"/><rect x="26" y="62" width="48" height="14" rx="3" fill="{fg}"/><circle cx="69" cy="50" r="5.5" fill="#E2B04A"/>'''
os.makedirs(os.path.join(H, 'files'), exist_ok=True)
def w(name, vb, body):
    open(os.path.join(H, 'files', name), 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><title>ElaSystems</title>{body}</svg>\n')
w('elasystems-lockup.svg', '0 0 432 100', MARK.format(bg='#0B1A33', fg='#FFFFFF') + f'<path fill="#0B1A33" d="{" ".join(L)}"/>')
w('elasystems-lockup-reversed.svg', '0 0 432 100', MARK.format(bg='#FFFFFF', fg='#0B1A33') + f'<path fill="#FFFFFF" d="{" ".join(L)}"/>')
w('elasystems-mark.svg', '0 0 100 100', MARK.format(bg='#0B1A33', fg='#FFFFFF'))
print('ok', len(src))
