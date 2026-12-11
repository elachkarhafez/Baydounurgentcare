"""Clean vector redraw of the Dtown lettering: blocky heavy italic letters built as polygons with rounded corners,
placed on each letter's box measured from the avatar. Writes tr/letters2.json (same shape as letters.json)."""
import json, math, os, re
D = os.path.dirname(os.path.abspath(__file__))
H = 10.0


def glyph(ch, w, s):
    h2 = H / 2
    if ch == 'D':
        return [[(0, 0), (w - 2.6, 0), (w, 2.6), (w, H - 2.6), (w - 2.6, H), (0, H)],
                [(s, s), (w - s - 1.0, s), (w - s, s + 1.0), (w - s, H - s - 1.0), (w - s - 1.0, H - s), (s, H - s)]]
    if ch == 'T':
        return [[(0, 0), (w, 0), (w, s), (w / 2 + s / 2, s), (w / 2 + s / 2, H), (w / 2 - s / 2, H), (w / 2 - s / 2, s), (0, s)]]
    if ch == 'O':
        return [[(0, 0), (w, 0), (w, H), (0, H)], [(s, s), (w - s, s), (w - s, H - s), (s, H - s)]]
    if ch == 'W':
        m = w / 2
        return [[(0, 0), (s, 0), (s + .5, H - s), (m - s * .45, H - s), (m - s * .5, 2.6), (m + s * .5, 2.6), (m + s * .45, H - s),
                 (w - s - .5, H - s), (w - s, 0), (w, 0), (w - .6, H), (.6, H)]]
    if ch == 'N':
        return [[(0, H), (0, 0), (s + .2, 0), (w - s, H * .58), (w - s, 0), (w, 0), (w, H), (w - s - .2, H), (s, H * .42), (s, H)]]
    if ch == 'J':
        return [[(w - s, 0), (w, 0), (w, H), (0, H), (0, H - 3.4), (s, H - 3.4), (s, H - s), (w - s, H - s)]]
    if ch == 'U':
        return [[(0, 0), (s, 0), (s, H - s), (w - s, H - s), (w - s, 0), (w, 0), (w, H), (0, H)]]
    if ch == 'K':
        return [[(0, 0), (s, 0), (s, 3.9), (w - s * 1.15, 0), (w, 0), (s + 1.7, h2), (w, H), (w - s * 1.15, H), (s, 6.1), (s, H), (0, H)]]
    if ch == 'R':
        return [[(0, 0), (w, 0), (w, 6), (w - 1.6, 6), (w, H), (w - s * 1.1, H), (w - s * 1.1 - 1.3, 6), (s, 6), (s, H), (0, H)],
                [(s, s * .85), (w - s, s * .85), (w - s, 6 - s * .85), (s, 6 - s * .85)]]
    if ch == 'P':
        return [[(0, 0), (w, 0), (w, 6.2), (s, 6.2), (s, H), (0, H)],
                [(s, s * .85), (w - s, s * .85), (w - s, 6.2 - s * .85), (s, 6.2 - s * .85)]]
    if ch == 'E':
        a = s * .82
        return [[(0, 0), (w, 0), (w, a), (s, a), (s, h2 - a / 2), (w - .9, h2 - a / 2), (w - .9, h2 + a / 2), (s, h2 + a / 2), (s, H - a), (w, H - a), (w, H), (0, H)]]
    if ch == 'M':
        m = w / 2
        return [[(0, H), (0, 0), (s + .5, 0), (m, 4.3), (w - s - .5, 0), (w, 0), (w, H), (w - s, H), (w - s, 3.8), (m + .6, 7.4), (m - .6, 7.4), (s, 3.8), (s, H)]]
    if ch == 'V':
        m = w / 2
        return [[(0, 0), (s, 0), (m, H - s * 1.5), (w - s, 0), (w, 0), (m + s * .75, H), (m - s * .75, H)]]
    if ch == 'A':
        m = w / 2
        return [[(0, H), (m - s * .7, 0), (m + s * .7, 0), (w, H), (w - s, H), (w - s * 1.18, H - 2.3), (s * 1.18, H - 2.3), (s, H)],
                [(m, 2.9), (m + 1.05, H - 2.3 - s * .5), (m - 1.05, H - 2.3 - s * .5)]]
    if ch == 'L':
        a = s * .85
        return [[(0, 0), (s, 0), (s, H - a), (w, H - a), (w, H), (0, H)]]
    if ch == 'S':
        a = s * .82
        return [[(0, 0), (w, 0), (w, a), (s, a), (s, h2 - a / 2), (w, h2 - a / 2), (w, H), (0, H), (0, H - a), (w - s, H - a), (w - s, h2 + a / 2), (0, h2 + a / 2)]]
    if ch == 'Y':
        m = w / 2
        return [[(0, 0), (s * 1.05, 0), (m, 3.6), (w - s * 1.05, 0), (w, 0), (m + s / 2, 5.6), (m + s / 2, H), (m - s / 2, H), (m - s / 2, 5.6)]]
    if ch == 'I':
        return [[(0, 0), (s, 0), (s, H), (0, H)]]
    if ch == 'H':
        a = s * .82
        return [[(0, 0), (s, 0), (s, h2 - a / 2), (w - s, h2 - a / 2), (w - s, 0), (w, 0), (w, H), (w - s, H), (w - s, h2 + a / 2), (s, h2 + a / 2), (s, H), (0, H)]]
    if ch == '.':
        return [[(0, H - s), (s, H - s), (s, H), (0, H)]]
    raise KeyError(ch)


def area(p):
    return sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))) / 2


def rounded(poly, r):
    n = len(poly); out = []
    for i in range(n):
        p0, p1, p2 = poly[i - 1], poly[i], poly[(i + 1) % n]
        d1 = math.dist(p0, p1); d2 = math.dist(p1, p2)
        rr = min(r, d1 / 2.05, d2 / 2.05)
        a = (p1[0] + (p0[0] - p1[0]) * rr / d1, p1[1] + (p0[1] - p1[1]) * rr / d1)
        b = (p1[0] + (p2[0] - p1[0]) * rr / d2, p1[1] + (p2[1] - p1[1]) * rr / d2)
        out.append((a, p1, b))
    d = 'M%.1f %.1f' % out[0][0]
    for k, (a, c, b) in enumerate(out):
        if k: d += 'L%.1f %.1f' % a
        d += 'Q%.1f %.1f %.1f %.1f' % (c[0], c[1], b[0], b[1])
    return d + 'Z'


def place(ch, box, s, slant=.2, r=.7, wmul=1.0):
    """box = [x0, y0, x1, y1] of the slanted letter; returns path d"""
    x0, y0, x1, y1 = box
    sc = (y1 - y0) / H
    w = (x1 - x0) / sc - H * slant
    w *= wmul
    rings = glyph(ch, w, s)
    d = ''
    for k, ring in enumerate(rings):
        ar = area(ring)
        if (k == 0 and ar < 0) or (k > 0 and ar > 0): ring = ring[::-1]
        pts = [(x0 + (x + (H - y) * slant) * sc, y0 + y * sc) for x, y in ring]
        d += rounded(pts, r * sc)
    return d


def bbox(d):
    n = list(map(float, re.findall(r'-?[\d.]+', d)))
    xs, ys = n[0::2], n[1::2]
    return [min(xs), min(ys), max(xs), max(ys)]


def line(text, x0, base_y0, x1, base_y1, height, s, slant, gap, r, widths):
    """set a word along a sloped baseline; widths = relative widths per char"""
    tot = sum(widths) + gap * (len(text) - 1)
    out = []
    x = x0
    span = x1 - x0
    for ch, wr in zip(text, widths):
        lw = span * wr / tot
        t = ((x + lw / 2) - x0) / span
        by = base_y0 + (base_y1 - base_y0) * t
        if ch != ' ':
            out.append((ch, [x, by - height, x + lw, by]))
        x += lw + span * gap / tot
    return out
