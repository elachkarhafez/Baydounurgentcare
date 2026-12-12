"""kit/booking/build.py: drops the booking system into a site.

    import sys; sys.path.insert(0, '<repo>/.claude/skills/ela-studio/kit/booking'); from build import build_pages, scripts
    build_pages(site_dir, club, brand_css, logo='../media/wordmark.svg', favicon='../favicon.svg')
        -> writes <site>/admin/ (staff front desk, PIN), <site>/owner/ (owner dashboard, PIN) and <site>/account/ (member area)
    scripts(['store', 'emails', 'assistant']) -> the JS to inline into the public page (one string)

club: the CLUB dict (see README.md). brand_css: @font-face rules + a :root block with
--brand --deep --accent --on-accent --paper --font-display --font-body (paths relative to /admin/ and /account/, so '../media/...').
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))


def read(name):
    return open(os.path.join(HERE, name)).read()


def scripts(names=('store', 'emails', 'assistant')):
    return '\n'.join(read(n + '.js') for n in names)


def fill(tpl, club, brand_css, logo, favicon, site='../'):
    out = tpl.replace('/*CLUB*/', 'window.CLUB = ' + json.dumps(club, ensure_ascii=False) + ';window.CLUB_ROOT = new URL("../", location.href).href;')
    out = out.replace('/*BRAND_CSS*/', brand_css).replace('/*STORE*/', read('store.js')).replace('/*EMAILS*/', read('emails.js'))
    for k, v in {'{{NAME}}': club['name'], '{{LOGO}}': logo, '{{FAVICON}}': favicon, '{{SITE}}': site}.items():
        out = out.replace(k, v)
    return out


def build_pages(site, club, brand_css, logo='../media/wordmark.svg', favicon='../favicon.svg'):
    for folder, tpl in (('admin', 'admin.html'), ('account', 'account.html'), ('owner', 'owner.html')):
        os.makedirs(os.path.join(site, folder), exist_ok=True)
        html = fill(read(tpl), club, brand_css, logo, favicon)
        open(os.path.join(site, folder, 'index.html'), 'w').write(html)
        print('%s/index.html %d KB' % (folder, len(html.encode()) // 1024))
