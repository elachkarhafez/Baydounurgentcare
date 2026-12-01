"""Build index.html from render/page.tpl.html, injecting the lockup SVGs made from render/logo.json."""
import os, sys, json
here = os.path.dirname(os.path.abspath(__file__)); site = os.path.dirname(here)
sys.argv = [sys.argv[0], site]
import importlib.util
spec = importlib.util.spec_from_file_location('svg', os.path.join(here, 'svg.py')); svg = importlib.util.module_from_spec(spec); spec.loader.exec_module(svg)
J = svg.J; s = J['sun']
t = open(os.path.join(here, 'page.tpl.html')).read()
sunmark = svg.icon('a').replace('<svg ', '<svg class="sunmark" aria-hidden="true" ', 1)
t = (t.replace('{{LOCKUP_NAV}}', svg.lockup('n', 'lockup'))
      .replace('{{LOCKUP_INTRO}}', svg.lockup('i', 'lockup'))
      .replace('{{LOCKUP_CLOSER}}', svg.lockup('c', 'lockup').replace('role="img"', 'aria-hidden="true"', 1))
      .replace('{{SUNMARK}}', sunmark)
      .replace('const S = window.__SUN || { cx: 495, cy: 150 };', f'const S = {{ cx: {s["cx"]:.2f}, cy: {s["cy"]} }};'))
assert '{{' not in t
open(os.path.join(site, 'index.html'), 'w').write(t)
print('index.html', len(t))

# link preview card (render/og.html) and a square icon for the home-screen icon
og = f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:Fredoka;src:url(../fonts/fredoka.woff2) format("woff2");font-weight:300 700}}
html,body{{margin:0;width:1200px;height:630px;overflow:hidden;font-family:Fredoka,sans-serif}}
.c{{position:relative;width:1200px;height:630px;background:#c96a2c;display:grid;grid-template-columns:640px 560px}}
.l{{padding:58px 0 0 64px;color:#2b1a0e}}
.l .lockup{{width:520px;height:auto;display:block;margin-left:-14px}}
h1{{margin:26px 0 0;font-weight:600;font-size:44px;line-height:1.1;color:#fff8ec}}
p{{margin:16px 0 0;font-size:26px;font-weight:500;color:#2b1a0e}}
.chip{{display:inline-block;margin-top:22px;background:#0b7a1e;color:#fff;font-weight:600;font-size:24px;padding:10px 22px;border-radius:999px}}
.r{{position:relative;padding:34px 34px 34px 0;display:grid;grid-template-rows:1fr 1fr;gap:18px}}
.r img{{width:100%;height:100%;object-fit:cover;border-radius:22px;display:block}}
.hedge{{position:absolute;left:0;right:0;bottom:0;height:26px;background:radial-gradient(circle at 7px 7px,#2f6a34 0 5px,transparent 6px) 0 0/14px 13px,radial-gradient(circle at 7px 7px,#1b4020 0 5px,transparent 6px) 7px 6px/14px 13px,#224928}}
</style></head><body><div class="c"><div class="l">{svg.lockup('o','lockup')}
<h1>Your full grocery store at Telegraph and W Chicago</h1>
<p>9291 Telegraph Rd, Redford Plaza</p><span class="chip">Open every day 8 AM to 8 PM</span></div>
<div class="r"><img src="../media/storefront.webp" style="object-position:58% 50%"><img src="../media/meats.webp"></div><div class="hedge"></div></div></body></html>'''
open(os.path.join(here, 'og.html'), 'w').write(og)
ic = svg.icon('q').replace('<svg ', '<svg width="512" height="512" preserveAspectRatio="xMidYMid meet" ', 1)
open(os.path.join(here, 'icon.html'), 'w').write(f'<!doctype html><html><body style="margin:0;width:512px;height:512px;background:#c96a2c;display:grid;place-items:center"><div style="width:430px;height:430px">{ic.replace("width=\"512\" height=\"512\"","width=\"430\" height=\"430\"")}</div></body></html>')
print('og.html, icon.html')
