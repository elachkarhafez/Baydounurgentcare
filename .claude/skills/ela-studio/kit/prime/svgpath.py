"""Small SVG path helpers shared by trace.py and sitebuild.py (PIL + numpy only, no cairo).
flatten(d)       -> list of subpaths, each a list of (x, y) points (M/L/C/Q/Z, absolute and relative)
raster(parts, vb, size, bg) -> PIL RGBA image of the parts (even-odd fill, 4x supersampled)
svg(parts, vb, ...)         -> a standalone SVG string of the logo"""
import re
from PIL import Image, ImageDraw, ImageChops

TOK = re.compile(r'[MmLlHhVvCcQqZz]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?')


def flatten(d, seg=10):
    toks, out, cur, i = TOK.findall(d), [], None, 0
    x = y = sx = sy = 0.0
    cmd = None

    def num():
        nonlocal i
        v = float(toks[i]); i += 1
        return v
    while i < len(toks):
        if toks[i].isalpha():
            cmd = toks[i]; i += 1
            if cmd in 'Zz':
                if cur:
                    cur.append((sx, sy)); out.append(cur); cur = None
                x, y = sx, sy
                continue
        rel = cmd.islower()
        c = cmd.upper()
        if c == 'M':
            nx, ny = num(), num()
            x, y = (x + nx, y + ny) if rel else (nx, ny)
            if cur:
                out.append(cur)
            cur, sx, sy = [(x, y)], x, y
            cmd = 'l' if rel else 'L'
        elif c in 'LHV':
            if c == 'H':
                v = num(); x = x + v if rel else v
            elif c == 'V':
                v = num(); y = y + v if rel else v
            else:
                nx, ny = num(), num()
                x, y = (x + nx, y + ny) if rel else (nx, ny)
            cur = cur or [(x, y)]
            cur.append((x, y))
        elif c in 'CQ':
            n = 3 if c == 'C' else 2
            pts = [(num(), num()) for _ in range(n)]
            if rel:
                pts = [(x + a, y + b) for a, b in pts]
            p0 = (x, y)
            cur = cur or [p0]
            for k in range(1, seg + 1):
                t = k / seg
                if n == 3:
                    (x1, y1), (x2, y2), (x3, y3) = pts
                    u = 1 - t
                    cur.append((u**3 * p0[0] + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t**3 * x3,
                                u**3 * p0[1] + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t**3 * y3))
                else:
                    (x1, y1), (x2, y2) = pts
                    u = 1 - t
                    cur.append((u * u * p0[0] + 2 * u * t * x1 + t * t * x2, u * u * p0[1] + 2 * u * t * y1 + t * t * y2))
            x, y = pts[-1]
        else:
            raise ValueError('unsupported path command ' + cmd)
    if cur:
        out.append(cur)
    return out


def hex_rgb(h):
    h = h.lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    return tuple(int(h[k:k + 2], 16) for k in (0, 2, 4))


def raster(parts, vb, size, bg=None, pad=0.0, ss=4):
    """parts: [{d, fill}], vb: [x, y, w, h]. Square image of `size` px, logo centred with `pad` (fraction) margin."""
    S = size * ss
    x0, y0, w, h = vb
    k = S * (1 - 2 * pad) / max(w, h)
    ox, oy = (S - w * k) / 2 - x0 * k, (S - h * k) / 2 - y0 * k
    im = Image.new('RGBA', (S, S), hex_rgb(bg) + (255,) if bg else (0, 0, 0, 0))
    for p in parts:
        mask = Image.new('1', (S, S), 0)
        for sub in flatten(p['d']):
            if len(sub) < 3:
                continue
            m = Image.new('1', (S, S), 0)
            ImageDraw.Draw(m).polygon([(ox + a * k, oy + b * k) for a, b in sub], fill=1)
            mask = ImageChops.logical_xor(mask, m)
        fill = p.get('fill') or '#000'
        im.paste(Image.new('RGBA', (S, S), hex_rgb(fill) + (255,)), (0, 0), mask.convert('L'))
    return im.resize((size, size), Image.LANCZOS)


def svg(parts, vb, bg=None, square=False, pad=0.0, rx=0):
    x0, y0, w, h = vb
    if square:
        m = max(w, h) * (1 + 2 * pad)
        x0, y0, w, h = x0 - (m - w) / 2, y0 - (m - h) / 2, m, m
    out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="%g %g %g %g">' % (round(x0, 2), round(y0, 2), round(w, 2), round(h, 2))]
    if bg:
        out.append('<rect x="%g" y="%g" width="%g" height="%g" rx="%g" fill="%s"/>' % (round(x0, 2), round(y0, 2), round(w, 2), round(h, 2), rx * w, bg))
    out += ['<path fill="%s" fill-rule="evenodd" d="%s"/>' % (p.get('fill') or '#000', p['d']) for p in parts]
    out.append('</svg>')
    return ''.join(out)
