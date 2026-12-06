"""Writes ../media/mark.svg (the UFO) and ../media/word.svg (the traced SUPERCHIEF) from parts.json."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); P = json.load(open(os.path.join(H, 'parts.json')))
def out(name, ids, col='#161412', pad=8):
    ps = [p for p in P['parts'] if p['id'] in ids or p.get('group') in ids]
    x0 = min(p['bbox'][0] for p in ps) - pad; y0 = min(p['bbox'][1] for p in ps) - pad
    x1 = max(p['bbox'][2] for p in ps) + pad; y1 = max(p['bbox'][3] for p in ps) + pad
    body = ''.join(f'<path d="{p["d"]}"/>' for p in ps)
    open(os.path.join(H, '..', 'media', name), 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.0f} {y0:.0f} {x1-x0:.0f} {y1-y0:.0f}"><g fill="{col}" fill-rule="evenodd">{body}</g></svg>')
    print(name, x1 - x0, y1 - y0)
out('mark.svg', ['mark', 'beam']); out('word.svg', ['word'])
