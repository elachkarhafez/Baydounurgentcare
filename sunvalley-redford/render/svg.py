"""Turn render/logo.json into the lockup SVG markup used by the page, OG card and favicon."""
import json, os, sys
site = sys.argv[1] if len(sys.argv) > 1 else '.'
J = json.load(open(os.path.join(site, 'render/logo.json')))
def mark(prefix='m'):
    s = J['sun']; o = []
    o.append(f'<g class="rays" fill="#f8c623">' + ''.join(f'<path class="ray" style="--i:{i}" d="{r["d"]}"/>' for i, r in enumerate(J['rays'])) + '</g>')
    o.append(f'<circle class="disc" cx="{s["cx"]}" cy="{s["cy"]}" r="{s["r"]}" fill="url(#{prefix}sun)"/>')
    v = J['V']
    o.append(f'<g class="vee"><path class="vl" d="{v["left"]}" fill="url(#{prefix}vl)"/><path class="vr" d="{v["right"]}" fill="url(#{prefix}vr)"/><path class="vt" d="{v["tip"]}" fill="#0b7a1e"/></g>')
    return ''.join(o)
def defs(prefix='m'):
    return (f'<defs><radialGradient id="{prefix}sun" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#fff27a"/><stop offset=".55" stop-color="#fce600"/><stop offset="1" stop-color="#f6c21c"/></radialGradient>'
            f'<linearGradient id="{prefix}vl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7ec2a"/><stop offset="1" stop-color="#b9d832"/></linearGradient>'
            f'<linearGradient id="{prefix}vr" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7cc2c"/><stop offset="1" stop-color="#5fae25"/></linearGradient>'
            f'<linearGradient id="{prefix}w1" x1="0" x2="1"><stop offset="0" stop-color="#f2c21d"/><stop offset="1" stop-color="#f4dc3a"/></linearGradient>'
            f'<linearGradient id="{prefix}w2" x1="0" x2="1"><stop offset="0" stop-color="#b4d136"/><stop offset="1" stop-color="#8fb81c"/></linearGradient>'
            f'<linearGradient id="{prefix}w3" x1="0" x2="1"><stop offset="0" stop-color="#a5bf2a"/><stop offset=".45" stop-color="#c9c22c"/><stop offset="1" stop-color="#e9b733"/></linearGradient></defs>')
def lockup(prefix='m', cls='lockup'):
    o = [f'<svg class="{cls}" viewBox="0 0 {J["w"]} {J["h"]}" role="img" aria-label="Sun Valley Supermarket">', defs(prefix)]
    o.append(f'<g class="mark">{mark(prefix)}</g>')
    o.append(f'<g class="w1" fill="url(#{prefix}w1)">' + ''.join(f'<g class="lt" style="--i:{i}"><path d="{l["d"]}"/></g>' for i, l in enumerate(J['word1'])) + '</g>')
    o.append(f'<g class="w2" fill="url(#{prefix}w2)">' + ''.join(f'<g class="lt" style="--i:{i+3}"><path d="{l["d"]}"/></g>' for i, l in enumerate(J['word2'])) + '</g>')
    o.append(f'<g class="w3" fill="url(#{prefix}w3)">' + ''.join(f'<g class="lt sm" style="--i:{i}"><path d="{l["d"]}"/></g>' for i, l in enumerate(J['small'])) + '</g>')
    o.append('</svg>')
    return ''.join(o)
def icon(prefix='i', size=None):
    s = J['sun']; x0 = s['cx'] - 160; return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0+10} -40 300 400">' + defs(prefix) + mark(prefix) + '</svg>')
if __name__ == '__main__':
    open(os.path.join(site, 'render/lockup.svg'), 'w').write(lockup().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ', 1))
    open(os.path.join(site, 'favicon.svg'), 'w').write(icon())
    print('ok')
