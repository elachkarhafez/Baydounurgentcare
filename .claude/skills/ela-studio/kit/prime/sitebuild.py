"""The prime site build, called by each site's render/build.py.

  build(site_dir, key='<folder>', favicon={'parts': ['mark'], 'bg': '#111', 'pad': .12, 'rx': .22}, modules=None)

render/tpl.html  markup with these placeholders:
  <!--PRIME_HEAD-->  intro gate (runs before first paint) + prime.css      <!--PRIME_JS-->  the engine as one classic script
  /*SITE_CSS*/       render/site.css                                        /*SITE_JS*/      render/site.js
  /*PARTS*/          render/parts.json (from trace.py), numbers rounded     (allowed inside site.js too)
Writes <site>/index.html, <site>/favicon.svg, <site>/media/logo.svg (full logo, for the no-JS fallback and og.html)
and <site>/media/icon.png (512px, card.mjs turns it into the apple-touch-icon).
The link-preview tags card.mjs wrote into the previous index.html are carried over, so a rebuild never breaks the unfurl."""
import os, re, json, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from svgpath import raster, svg as svg_doc

ORDER = ['hours', 'ui', 'menu', 'order', 'sign']
NAMES = {'hours': 'Hours', 'ui': 'UI', 'menu': 'Menu', 'order': 'Order', 'sign': 'Sign'}
OG = r'\n?<(?:link rel="(?:canonical|apple-touch-icon)"[^>]*|meta (?:property|name)="(?:og:[a-z:_]+|twitter:[a-z:_]+)" content="[^"]*")>'


def slim(js):
    """drop blank lines, full-line // comments and indentation, but never inside a multi-line `template`"""
    out, inside = [], False
    for line in js.split('\n'):
        t = line if inside else line.strip()
        if not inside and (not t or t.startswith('//')):
            continue
        out.append(t)
        if len(re.findall(r'(?<!\\)`', line)) % 2:
            inside = not inside
    return '\n'.join(out)


def module(name):
    s = open(os.path.join(HERE, name + '.js')).read()
    deps = re.findall(r"^import \{[^}]*\} from '\./(\w+)\.js';", s, re.M)
    s = re.sub(r"^import [^\n]*;\n", '', s, flags=re.M)
    s = re.sub(r'^export const (\w+) =', r'const \1 =', s, flags=re.M)
    return deps, 'const %s = (() => {\n%s\nreturn %s;\n})();' % (NAMES[name], s, NAMES[name])


def engine(names):
    need, todo = set(), list(names)
    while todo:
        n = todo.pop()
        if n in need:
            continue
        need.add(n); todo += module(n)[0]
    mods = [n for n in ORDER if n in need]
    body = '\n'.join(module(n)[1] for n in mods)
    return slim("(function () {\n'use strict';\n%s\nwindow.Prime = { %s };\n})();" % (body, ', '.join(NAMES[n] for n in mods))), mods


def gate(key):
    # before first paint: mark js, and cover the page for the intro unless it played this visit or motion is reduced.
    # If the engine never starts (script error), the cover lifts itself after 4 s.
    return ("<script>(function(d){d.classList.add('js');d.dataset.introKey=%s;try{if(!/[?&]nointro\\b/.test(location.search)&&"
            "!matchMedia('(prefers-reduced-motion: reduce)').matches&&!sessionStorage.getItem(%s)){d.classList.add('pr-intro','pr-lock');"
            "setTimeout(function(){if(!d.classList.contains('pr-run'))d.classList.remove('pr-intro','pr-lock')},4000)}}catch(e){}})(document.documentElement);</script>"
            % (json.dumps(key), json.dumps(key)))


def css_min(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    return re.sub(r'\s*\n\s*', '', css).strip()


def rnd(d, n=1):
    return re.sub(r'-?\d+\.\d+', lambda m: (('%.' + str(n) + 'f') % float(m.group())).rstrip('0').rstrip('.'), d)


def build(site, key=None, favicon=None, modules=None, decimals=1):
    site = os.path.abspath(site)
    R = os.path.join(site, 'render')
    key = 'pr:' + (key or os.path.basename(site))
    read = lambda f: open(os.path.join(R, f)).read() if os.path.exists(os.path.join(R, f)) else ''
    tpl, css, js = read('tpl.html'), read('site.css'), read('site.js')
    if not tpl:
        sys.exit('no render/tpl.html in ' + site)

    P = json.load(open(os.path.join(R, 'parts.json'))) if os.path.exists(os.path.join(R, 'parts.json')) else None
    if P:
        P = {'viewBox': P['viewBox'], 'parts': [{'id': p['id'], 'd': rnd(p['d'], decimals), 'fill': p.get('fill'), 'group': p.get('group'),
                                                 'bbox': [round(v, 1) for v in p['bbox']]} for p in P['parts']]}
        pj = json.dumps(P, separators=(',', ':'))
    else:
        print('WARNING: no render/parts.json yet (run kit/prime/trace.py); the sign will be empty')
        pj = '{"viewBox":[0,0,100,100],"parts":[]}'

    used = modules or [n for n in ORDER if re.search(r'\b%s\b' % NAMES[n], js + tpl)]
    eng, mods = engine(used)
    prime_css = css_min(open(os.path.join(HERE, 'prime.css')).read())
    out = tpl.replace('<!--PRIME_HEAD-->', gate(key) + '\n<style>' + prime_css + '</style>')
    out = out.replace('<!--PRIME_JS-->', '<script>' + eng + '</script>')
    out = out.replace('/*SITE_CSS*/', css).replace('/*SITE_JS*/', js).replace('/*PARTS*/', pj)

    idx = os.path.join(site, 'index.html')
    if os.path.exists(idx):
        tags = re.findall(OG, open(idx).read())
        if any('og:image' in t for t in tags):
            out = re.sub(r'\n?<meta (property|name)="(og:[a-z:_]+|twitter:[a-z:_]+)" content="[^"]*">', '', out)
            out = re.sub(r'\n?<link rel="(canonical|apple-touch-icon)"[^>]*>', '', out)
            block = '\n'.join(t.lstrip('\n') for t in tags)
            out = out.replace('<link rel="icon"', block + '\n<link rel="icon"', 1) if '<link rel="icon"' in out else out.replace('</head>', block + '\n</head>', 1)
    open(idx, 'w').write(out)

    if P and P['parts']:
        os.makedirs(os.path.join(site, 'media'), exist_ok=True)
        open(os.path.join(site, 'media/logo.svg'), 'w').write(svg_doc(P['parts'], P['viewBox']))
        f = favicon or {}
        sel = f.get('parts')
        fp = [p for p in P['parts'] if not sel or p['id'] in sel or p.get('group') in sel]
        x0 = min(p['bbox'][0] for p in fp); y0 = min(p['bbox'][1] for p in fp)
        vb = [x0, y0, max(p['bbox'][2] for p in fp) - x0, max(p['bbox'][3] for p in fp) - y0]
        open(os.path.join(site, 'favicon.svg'), 'w').write(svg_doc(fp, vb, bg=f.get('bg'), square=True, pad=f.get('pad', .1), rx=f.get('rx', .2) if f.get('bg') else 0))
        raster(fp, vb, 512, bg=f.get('bg') or f.get('iconBg') or '#ffffff', pad=f.get('pad', .1) + .04).convert('RGB').save(os.path.join(site, 'media/icon.png'))

    left = re.findall(r'REPLACE[^\n]{0,60}', out)
    print('index.html %d KB (engine: %s, %d KB)' % (len(out.encode()) // 1024, ' '.join(mods), len(eng) // 1024))
    if left:
        print('%d REPLACE markers still in the page, first: %s' % (len(left), left[0]))
    if 'noai' not in out:
        print('WARNING: <meta name="robots" content="noai, noimageai"> is missing')
    return out
