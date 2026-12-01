"""Inject the traced sign letters (parts.json) into page.html -> ../index.html"""
import json, os, re
here = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(here, 'parts.json')))
def outer(d):
    subs = re.split(r'(?=M)', d.strip())
    return subs[0] if subs[0] else subs[1]
def static(arr): return ''.join(f'<g transform="{p["transform"]}"><path d="{p["d"]}"/></g>' for p in arr)
def anim(arr, cls, start):
    return ''.join(f'<g class="L {cls}"><g transform="{p["transform"]}"><path class="f" d="{p["d"]}"/><path class="s" pathLength="1" d="{outer(p["d"])}"/></g></g>' for i, p in enumerate(arr))
h = open(os.path.join(here, 'page.html')).read()
h = (h.replace('{{HOOKAH_STATIC}}', static(P['hookah'])).replace('{{SMOKE_STATIC}}', static(P['smoke']))
      .replace('{{HOOKAH_ANIM}}', anim(P['hookah'], 'h', 0)).replace('{{SMOKE_ANIM}}', anim(P['smoke'], 'w', 6)))
open(os.path.join(here, '..', 'index.html'), 'w').write(h)
print('index.html', len(h))
