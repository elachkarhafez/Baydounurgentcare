"""PadelJoy logo -> render/parts.json (+ preview.svg), rebuilt as clean vector geometry from their own art.

Sources (all theirs):
  - the ring, disc and net: the IG avatar (render/src/user/ig-profile.png, avatar at x48-305 y371-628). The net is 31
    straight strands digitised by hand over a 6x zoom of that avatar (render/net-segs.json), in the avatar's own pixels.
  - PADEL and JOY: measured off the white wordmark in their outdoor-court post (srcimg/outdoor-hit2.jpg, the same art as
    padeljoylb.com's 'Hit the court' upload) and the lime one at the end of the smash reel (srcimg/logo-reel-end.png).
    The letters are built from those measurements (stems, bars, corner radii), PADEL solid and JOY as an outline, exactly
    how the logo draws them. Units below are 'view units' = 3x the post's pixels: cap top y40, baseline y213, stroke 28.
  - SERVING SMILES: Montserrat Regular (their site's heading face; matches the logo's spaced caps), turned into paths.
Run: /usr/bin/python3 -I padeljoy/render/make-logo.py <montserrat-400.ttf>
"""
import json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))

BLUE, LIME, NET = '#0058E6', '#A2FE05', '#E4ECFF'

# ---- avatar -> logo coordinates (logo viewBox 0 0 1000 1000, disc r 480 at the centre)
AX, AY, AR = 176.5, 499.5, 128.5
K = 480 / AR
def av(x, y):
    return 500 + (x - AX) * K, 500 + (y - AY) * K

# ---- wordmark view units -> logo
WX0, WX1, LX0, LX1, LY0 = 38, 1465, 83.5, 924, 606
WS = (LX1 - LX0) / (WX1 - WX0)
def wm(x, y):
    return LX0 + (x - WX0) * WS, LY0 + (y - 40) * WS

def fmt(v):
    return ('%.2f' % v).rstrip('0').rstrip('.')

class Path:
    """tiny path builder in view units, mapped through a point function. Arcs keep their radii scaled."""
    def __init__(self, f, s):
        self.f, self.s, self.d = f, s, []
    def M(self, x, y): X, Y = self.f(x, y); self.d.append('M%s %s' % (fmt(X), fmt(Y))); return self
    def L(self, x, y): X, Y = self.f(x, y); self.d.append('L%s %s' % (fmt(X), fmt(Y))); return self
    def A(self, r, x, y, sweep=1, large=0, ry=None):
        X, Y = self.f(x, y)
        self.d.append('A%s %s 0 %d %d %s %s' % (fmt(r * self.s), fmt((ry or r) * self.s), large, sweep, fmt(X), fmt(Y))); return self
    def Z(self): self.d.append('Z'); return self
    def __str__(self): return ''.join(self.d)


def arc_to_cubic(x1, y1, rx, ry, large, sweep, x2, y2):
    """SVG elliptical arc (no rotation) -> list of cubic segments [(c1x,c1y,c2x,c2y,x,y)]"""
    if rx == 0 or ry == 0: return [(x1, y1, x2, y2, x2, y2)]
    dx, dy = (x1 - x2) / 2, (y1 - y2) / 2
    lam = dx * dx / (rx * rx) + dy * dy / (ry * ry)
    if lam > 1: s_ = math.sqrt(lam); rx *= s_; ry *= s_
    num = rx * rx * ry * ry - rx * rx * dy * dy - ry * ry * dx * dx
    den = rx * rx * dy * dy + ry * ry * dx * dx
    co = math.sqrt(max(0, num / den)) if den else 0
    if large == sweep: co = -co
    cxp, cyp = co * rx * dy / ry, -co * ry * dx / rx
    cx, cy = cxp + (x1 + x2) / 2, cyp + (y1 + y2) / 2
    ang = lambda ux, uy, vx, vy: math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)
    t1 = ang(1, 0, (dx - cxp) / rx, (dy - cyp) / ry)
    dt = ang((dx - cxp) / rx, (dy - cyp) / ry, (-dx - cxp) / rx, (-dy - cyp) / ry)
    if not sweep and dt > 0: dt -= 2 * math.pi
    if sweep and dt < 0: dt += 2 * math.pi
    n = max(1, int(math.ceil(abs(dt) / (math.pi / 2) - 1e-9)))
    d = dt / n; k = 4 / 3 * math.tan(d / 4); out = []
    for i in range(n):
        a, b = t1 + i * d, t1 + (i + 1) * d
        p0 = (cx + rx * math.cos(a), cy + ry * math.sin(a)); p3 = (cx + rx * math.cos(b), cy + ry * math.sin(b))
        c1 = (p0[0] - k * rx * math.sin(a), p0[1] + k * ry * math.cos(a)); c2 = (p3[0] + k * rx * math.sin(b), p3[1] - k * ry * math.cos(b))
        out.append((c1[0], c1[1], c2[0], c2[1], p3[0], p3[1]))
    return out

def no_arcs(d):
    import re as _re
    toks = _re.findall(r'[MLAZC]|-?\d+\.?\d*(?:e-?\d+)?', d)
    out, i, x, y, sx, sy, cmd = [], 0, 0, 0, 0, 0, None
    while i < len(toks):
        t = toks[i]
        if t.isalpha(): cmd = t; i += 1
        if cmd == 'Z': out.append('Z'); x, y = sx, sy; cmd = None; continue
        if cmd == 'M': x, y = float(toks[i]), float(toks[i + 1]); i += 2; sx, sy = x, y; out.append('M%s %s' % (fmt(x), fmt(y))); cmd = 'L'
        elif cmd == 'L': x, y = float(toks[i]), float(toks[i + 1]); i += 2; out.append('L%s %s' % (fmt(x), fmt(y)))
        elif cmd == 'C': v = [float(q) for q in toks[i:i + 6]]; i += 6; out.append('C' + ' '.join(fmt(q) for q in v)); x, y = v[4], v[5]
        elif cmd == 'A':
            rx, ry, rot, lg, sw, nx, ny = [float(q) for q in toks[i:i + 7]]; i += 7
            for c in arc_to_cubic(x, y, rx, ry, int(lg), int(sw), nx, ny): out.append('C' + ' '.join(fmt(q) for q in c))
            x, y = nx, ny
        else: i += 1
    return ''.join(out)

def P(): return Path(wm, WS)

def rrect(p, x0, y0, x1, y1, tl=0, tr=0, br=0, bl=0, rev=False):
    """rounded rectangle; rev draws it anticlockwise (a counter under the nonzero rule)"""
    if not rev:
        p.M(x0 + tl, y0).L(x1 - tr, y0)
        if tr: p.A(tr, x1, y0 + tr)
        p.L(x1, y1 - br)
        if br: p.A(br, x1 - br, y1)
        p.L(x0 + bl, y1)
        if bl: p.A(bl, x0, y1 - bl)
        p.L(x0, y0 + tl)
        if tl: p.A(tl, x0 + tl, y0)
    else:
        p.M(x0 + tl, y0)
        if tl: p.A(tl, x0, y0 + tl, 0)
        p.L(x0, y1 - bl)
        if bl: p.A(bl, x0 + bl, y1, 0)
        p.L(x1 - br, y1)
        if br: p.A(br, x1, y1 - br, 0)
        p.L(x1, y0 + tr)
        if tr: p.A(tr, x1 - tr, y0, 0)
        p.L(x0 + tl, y0)
    return p.Z()

T, TOP, BASE = 28, 40, 213
letters = {}

# P: square stem, bowl with round right corners
p = P(); p.M(38, TOP).L(146, TOP).A(52, 198, 92).L(198, 108).A(52, 146, 160).L(66, 160).L(66, BASE).L(38, BASE).Z()
rrect(p, 66, 68, 170, 132, 0, 24, 24, 0, rev=True)
letters['P'] = p
# A: round shoulders, flat bar, open bottom
p = P(); p.M(215, BASE).L(215, 105).A(65, 280, TOP).L(313, TOP).A(65, 378, 105).L(378, BASE).L(350, BASE).L(350, 158).L(243, 158).L(243, BASE).Z()
rrect(p, 243, 68, 350, 130, 37, 37, 0, 0, rev=True)
letters['A'] = p
# D: square left, big round right corners
p = rrect(P(), 398, TOP, 558, BASE, 0, 70, 70, 0)
rrect(p, 426, 68, 530, 185, 0, 42, 42, 0, rev=True)
letters['D'] = p
# E: round outer left corners, three bars
p = P(); p.M(621, TOP).L(720, TOP).L(720, 68).L(621, 68).A(17, 604, 85, 0).L(604, 112).L(715, 112).L(715, 138).L(604, 138).L(604, 168).A(17, 621, 185, 0) \
    .L(720, 185).L(720, BASE).L(621, BASE).A(45, 576, 168).L(576, 85).A(45, 621, TOP).Z()
letters['E'] = p
# L
p = P(); p.M(755, TOP).L(783, TOP).L(783, 173).A(12, 795, 185, 0).L(915, 185).L(915, BASE).L(795, BASE).A(40, 755, 173).Z()
letters['L'] = p
# J (outline in the logo): right stem into a round bowl, left terminal at the bowl's centre line
cx, cy, R = 1027.5, 135.5, 77.5
p = P(); p.M(1077, TOP).L(1105, TOP).L(1105, cy).A(R, 950, cy).L(978, cy).A(R - T, 1077, cy, 0).Z()
letters['J'] = p
# O
p = P(); ox, oy, rx, ry = 1200, 126.5, 85, 86.5
p.M(ox - rx, oy).A(rx, ox + rx, oy, 1, 0, ry).A(rx, ox - rx, oy, 1, 0, ry).Z()
p.M(ox - rx + T, oy).A(rx - T, ox + rx - T, oy, 0, 0, ry - T).A(rx - T, ox - rx + T, oy, 0, 0, ry - T).Z()
letters['O'] = p
# Y: two arms into a cup, stem from the cup
yc, yr = 1382.5, 82.5; ycy = 55.5
sy = lambda x: ycy + math.sqrt(yr * yr - (x - yc) ** 2)
p = P(); p.M(1300, TOP).L(1328, TOP).L(1328, ycy).A(yr - T, 1437, ycy, 0).L(1437, TOP).L(1465, TOP).L(1465, ycy) \
    .A(yr, 1395, sy(1395)).L(1395, BASE).L(1367, BASE).L(1367, sy(1367)).A(yr, 1300, ycy).Z()
letters['Y'] = p

def bbox_of(pts):
    xs, ys = [q[0] for q in pts], [q[1] for q in pts]
    return [round(min(xs), 1), round(min(ys), 1), round(max(xs), 1), round(max(ys), 1)]

parts = []
# disc
parts.append({'id': 'disc', 'group': 'disc', 'fill': BLUE, 'd': 'M20 500A480 480 0 1 1 980 500A480 480 0 1 1 20 500Z', 'bbox': [20, 20, 980, 980]})
# ring: radius 430, 7.5 thick, broken where the wordmark runs through it (y 590..730)
RR, RT = 430, 7.5
def arc_band(y_from, y_to, top):
    # an annular band from the left side at y_from over the top (or under the bottom) to the right side
    def ang(r, y): return math.asin((y - 500) / r)
    out = []
    for r in (RR + RT / 2, RR - RT / 2):
        a0 = ang(r, y_from)
        out.append((r, a0))
    (ro, ao), (ri, ai) = out
    lx = lambda r, a: 500 - r * math.cos(a); rx_ = lambda r, a: 500 + r * math.cos(a); yy = lambda r, a: 500 + r * math.sin(a)
    sweep, lg = (1, 1) if top else (0, 0)
    d = 'M%s %sA%s %s 0 %d %d %s %sL%s %sA%s %s 0 %d %d %s %sZ' % (
        fmt(lx(ro, ao)), fmt(yy(ro, ao)), fmt(ro), fmt(ro), lg, sweep, fmt(rx_(ro, ao)), fmt(yy(ro, ao)),
        fmt(rx_(ri, ai)), fmt(yy(ri, ai)), fmt(ri), fmt(ri), lg, 1 - sweep, fmt(lx(ri, ai)), fmt(yy(ri, ai)))
    return d
parts.append({'id': 'ringTop', 'group': 'ring', 'fill': LIME, 'd': arc_band(592, None, True), 'bbox': [66, 66, 934, 600]})
parts.append({'id': 'ringBot', 'group': 'ring', 'fill': LIME, 'd': arc_band(728, None, False), 'bbox': [130, 720, 870, 934]})

# net strands: thin quads, avatar zoom pixels -> avatar -> logo
segs = json.load(open(os.path.join(HERE, 'net-segs.json')))
NW = 2.0
for i, (a, b) in enumerate(segs):
    (x0, y0), (x1, y1) = [av(80 + q[0] / 6, 420 + q[1] / 6) for q in (a, b)]
    L = math.hypot(x1 - x0, y1 - y0); nx, ny = -(y1 - y0) / L * NW, (x1 - x0) / L * NW
    pts = [(x0 + nx, y0 + ny), (x1 + nx, y1 + ny), (x1 - nx, y1 - ny), (x0 - nx, y0 - ny)]
    d = 'M' + 'L'.join('%s %s' % (fmt(x), fmt(y)) for x, y in pts) + 'Z'
    side = 'netL' if (x0 + x1) / 2 < 500 else 'netR'
    parts.append({'id': 'n%02d' % i, 'group': side, 'fill': NET, 'd': d, 'bbox': bbox_of(pts)})

# wordmark
for ch, gid in [('P', 'padel'), ('A', 'padel'), ('D', 'padel'), ('E', 'padel'), ('L', 'padel'), ('J', 'joy'), ('O', 'joy'), ('Y', 'joy')]:
    d = str(letters[ch])
    import re
    nums = [float(v) for v in re.findall(r'-?\d+\.?\d*', d)]
    parts.append({'id': ch + ('1' if ch in 'J' else ''), 'group': gid, 'fill': LIME, 'd': d, 'bbox': None})

# tagline from Montserrat
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
font = TTFont(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'montserrat-400.ttf'))
gs, cmap, upm = font.getGlyphSet(), font.getBestCmap(), font['head'].unitsPerEm
TEXT, CAP, TX0, TX1, TY = 'SERVING SMILES', 31, 245, 757, 805  # cap height and span in logo units, TY = baseline
cap_units = font['OS/2'].sCapHeight or 700
sc = CAP / cap_units
glyphs = [(c, cmap.get(ord(c))) for c in TEXT]
adv = sum(gs[g].width for c, g in glyphs) * sc
track = (TX1 - TX0 - adv + 0 * sc) / (len(TEXT) - 1)
x = TX0
for k, (c, g) in enumerate(glyphs):
    if c != ' ':
        pen = SVGPathPen(gs)
        tp = TransformPen(pen, (sc, 0, 0, -sc, x, TY))
        gs[g].draw(tp)
        bp = BoundsPen(gs); gs[g].draw(bp)
        b = bp.bounds
        parts.append({'id': 't%02d' % k, 'group': 'tag', 'fill': '#DCE6FF', 'd': pen.getCommands(),
                      'bbox': [round(x + b[0] * sc, 1), round(TY - b[3] * sc, 1), round(x + b[2] * sc, 1), round(TY - b[1] * sc, 1)]})
    x += gs[g].width * sc + track

# letter boxes from the view-unit extents
EXT = {'P': (38, 198), 'A': (215, 378), 'D': (398, 558), 'E': (576, 720), 'L': (755, 915), 'J': (950, 1105), 'O': (1115, 1285), 'Y': (1300, 1465)}
for p_ in parts:
    if p_['bbox'] is None:
        a, b = EXT[p_['id'][0]]
        (X0, Y0), (X1, Y1) = wm(a, TOP), wm(b, BASE)
        p_['bbox'] = [round(X0, 1), round(Y0, 1), round(X1, 1), round(Y1, 1)]

for p_ in parts:
    if p_['group'] != 'tag': p_['d'] = no_arcs(p_['d'])
out = {'viewBox': [0, 0, 1000, 1000], 'parts': parts}
json.dump(out, open(os.path.join(HERE, 'parts.json'), 'w'))
# preview: JOY outlined like the real logo
body = []
for p_ in parts:
    if p_['group'] == 'joy':
        body.append('<path d="%s" fill="none" stroke="%s" stroke-width="4.2"/>' % (p_['d'], LIME))
    else:
        body.append('<path d="%s" fill="%s"%s/>' % (p_['d'], p_['fill'], ' opacity=".9"' if p_['group'].startswith('net') else ''))
open(os.path.join(HERE, 'preview.svg'), 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">%s</svg>' % ''.join(body))
print(len(parts), 'parts')
