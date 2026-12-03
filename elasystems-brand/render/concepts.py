"""Client logo concepts for the brand book (Big Wiss Matcha, D'Moda Shoes).
  python3 concepts.py <scene> <out.png> [samples] [size]
Scenes: bw_cards, bw_review, bw_sign, dm_box, dm_review, dm_sign
Logos come from tex/clients (masks cut from the real logo files).
"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = math.radians
CL = lambda n: os.path.join(HERE, 'tex', 'clients', n)

BW_GREEN = '#123826'; BW_GOLD = '#E8C274'; BW_CREAM = '#F3EBDC'
DM_GREY = '#EAE8E4'; DM_BLACK = '#121212'; DM_RED = '#C0182A'


def foil(name, color):
    m = mat(name, color, rough=0.3, metal=1.0, aniso=0.3)
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 700
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1, 30, 1)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs[0], nz.inputs['Vector'])
    rr = nt.nodes.new('ShaderNodeMapRange'); rr.inputs[3].default_value = 0.24; rr.inputs[4].default_value = 0.38
    nt.links.new(nz.outputs['Fac'], rr.inputs[0]); nt.links.new(rr.outputs[0], b.inputs['Roughness'])
    return m


def decal(name, img, width, ink, loc=(0, 0, 0), parent=None, rot=0.0):
    """Print or foil an image's alpha onto a surface. width in cm, height from the image."""
    im = bpy.data.images.load(CL(img))
    w, h = im.size
    H = width * h / w
    m = ink.copy(); m.name = name + 'Ink'
    nt = m.node_tree; n = nt.nodes; L = nt.links
    out = n['Material Output']; b = n['Principled BSDF']
    t = n.new('ShaderNodeTexImage'); t.image = im; t.interpolation = 'Cubic'; t.extension = 'CLIP'
    tr = n.new('ShaderNodeBsdfTransparent'); mx = n.new('ShaderNodeMixShader')
    L.new(t.outputs['Alpha'], mx.inputs['Fac'])
    L.new(tr.outputs[0], mx.inputs[1]); L.new(b.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], out.inputs['Surface'])
    pts = [(-width / 2, -H / 2), (width / 2, -H / 2), (width / 2, H / 2), (-width / 2, H / 2)]
    o = uv_face(name, pts, 0.0, m, parent, loc)
    o.rotation_euler = (0, 0, rot)
    return o


def table(kind='Marble004', rep=2.4, rot=120):
    world('studio.hdr', 0.6, R(rot))
    stone = pbr('Table', kind, rough_mul=0.9, bump=0.15)
    fl = plane('Table', 90, 90, m=stone)
    for d in fl.data.uv_layers.active.data:
        d.uv = (d.uv[0] * rep, d.uv[1] * rep)
    return fl


def bw_cards(res, smp):
    reset(res, smp); table()
    W, H, T = 8.56, 5.4, 0.07
    green = paper_mat('GreenStock', BW_GREEN, grain=0.25, rough=0.85)
    cream = paper_mat('CreamStock', BW_CREAM, grain=0.2, rough=0.84)
    gold = foil('BWGold', BW_GOLD)
    gink = mat('GreenInk', BW_GREEN, rough=0.7)
    back = empty('Back', (-2.4, 2.0, 0), (0, 0, R(12)))
    slab('BackStock', rr_points(W, H, 0.3), T, bevel=0.01, m=cream, parent=back)
    decal('Leaf', 'leaf-mask.png', 1.4, gink, (0, 0, T + 0.001), back)
    front = empty('Front', (1.9, -1.7, T + 0.002), (0, 0, R(-10)))
    slab('FrontStock', rr_points(W, H, 0.3), T, bevel=0.01, m=green, parent=front)
    decal('Logo', 'bw-mask.png', 4.0, gold, (0, 0.05, T + 0.001), front)
    area('Window', (-40, 25, 45), (0, 0, 0), 40, 9000, (1, 0.97, 0.92), size_y=60)
    area('Fill', (35, -30, 30), (0, 0, 0), 50, 900, (0.92, 0.95, 1.0))
    area('Glint', (24, 10, 22), (0, 0, 0), 10, 1500, (1, 0.9, 0.75))
    camera((1.5, -16, 21), (0, 0.1, 0), lens=60, fstop=5.6)
    bpy.context.scene.view_settings.exposure = 0.45


def review(res, smp, pvc_hex, wall_hex, logo, logo_w, inks, logo_y):
    reset(res, smp)
    logo_ink, arc_m = inks()
    world('studio.hdr', 0.3, R(200))
    wood = pbr('Wood', 'Wood002', rough_mul=0.8, bump=0.25)
    fl = plane('Counter', 120, 80, m=wood)
    for d in fl.data.uv_layers.active.data:
        d.uv = (d.uv[0] * 3, d.uv[1] * 2)
    plane('Wall', 120, 60, loc=(0, 22, 30), rot=(R(90), 0, 0), m=mat('Wall', wall_hex, rough=0.9))
    W, H, T = 5.4, 8.56, 0.08
    stand = empty('Stand', (0, 0, 0), (0, 0, R(-16)))
    slab('Base', rr_points(7.0, 2.6, 0.4), 0.6, bevel=0.08, m=gold_foil(), parent=stand)
    card = empty('Card', (0, 0.1, 0.4), (R(80), 0, 0)); card.parent = stand
    pvc = mat('PVC', pvc_hex, rough=0.38, coat=0.8, coat_rough=0.12)
    slab('PVC', rr_points(W, H, 0.32), T, bevel=0.015, m=pvc, loc=(0, H / 2, 0), parent=card)
    decal('Logo', logo, logo_w, logo_ink, (0, H * logo_y, T + 0.001), card)
    for i, r in enumerate((0.45, 0.75, 1.05)):
        pts = [(r * math.cos(R(-50 + 100 * k / 24)), r * math.sin(R(-50 + 100 * k / 24))) for k in range(25)]
        inner = [(p[0] * (r - 0.12) / r, p[1] * (r - 0.12) / r) for p in reversed(pts)]
        slab('Arc%d' % i, pts + inner, 0.003, m=arc_m, loc=(-0.55, H * 0.24, T), parent=card)
    area('Window', (-45, -10, 40), (0, 0, 4), 45, 7000, (1, 0.95, 0.88), size_y=60)
    area('Fill', (35, -40, 20), (0, 0, 4), 40, 700, (0.88, 0.92, 1.0))
    area('Rim', (18, 15, 20), (0, 0, 6), 10, 900, (1, 0.88, 0.7))
    wl = area('WallWash', (10, -20, 40), (0, 22, 20), 30, 9000, (1, 0.96, 0.9)); wl.visible_glossy = False
    camera((6, -27, 10.5), (0.2, 0, 4.4), lens=75, fstop=2.8)
    bpy.context.scene.view_settings.exposure = 0.7


def bw_review(res, smp):
    def inks():
        g = foil('BWGold', BW_GOLD); return g, g
    review(res, smp, BW_GREEN, BW_CREAM, 'bw-mask.png', 3.7, inks, 0.66)


def dm_review(res, smp):
    inks = lambda: (mat('WhiteInk', '#F4F4F2', rough=0.5), mat('RedInk', DM_RED, rough=0.45))
    review(res, smp, DM_BLACK, DM_GREY, 'dm-ink.png', 5.0, inks, 0.66)


def sign(res, smp, wall_tint, mats, shape, logo, logo_w, standoff_r):
    reset(res, smp)
    panel, ink = mats()
    world('studio.hdr', 0.2, R(80))
    plaster = pbr('Plaster', 'Plaster001', rough_mul=1.0, bump=0.6, tint=wall_tint, tint_mix=0.6)
    wall = plane('Wall', 400, 240, rot=(R(90), 0, 0), m=plaster)
    for d in wall.data.uv_layers.active.data:
        d.uv = (d.uv[0] * 8, d.uv[1] * 4.8)
    P = empty('Panel', (0, -2.4, 0), (R(90), 0, 0))
    slab('Acrylic', shape, 1.2, bevel=0.15, m=panel, parent=P)
    gold = gold_foil()
    for (x, y) in standoff_r:
        slab('Standoff', circle_points(0.9, 32), 3.6, bevel=0.15, m=gold, loc=(x, y, -2.4), parent=P)
    decal('Logo', logo, logo_w, ink, (0, 0, 1.21), P)
    area('Graze', (-70, -14, 50), (0, 0, 0), 20, 30000, (1, 0.95, 0.88))
    f = area('Fill', (40, -120, 30), (0, 0, 0), 80, 1800, (0.9, 0.93, 1.0)); f.visible_glossy = False
    d = area('Down', (30, -30, 60), (0, 0, 0), 30, 4000, (1, 0.9, 0.78)); d.visible_glossy = False
    camera((-50, -118, -4), (4, 0, 0), lens=48, fstop=6)
    bpy.context.scene.view_settings.exposure = 0.6


def bw_sign(res, smp):
    PW, PH = 56, 48
    sign(res, smp, BW_CREAM, lambda: (mat('PanelGreen', BW_GREEN, rough=0.3, coat=1.0, coat_rough=0.12), foil('BWGold', BW_GOLD)),
         rr_points(PW, PH, 2.0), 'bw-mask.png', 40,
         [(sx * (PW / 2 - 4), sy * (PH / 2 - 4)) for sx in (-1, 1) for sy in (-1, 1)])


def dm_sign(res, smp):
    r = 28
    sign(res, smp, DM_GREY, lambda: (mat('PanelBlack', DM_BLACK, rough=0.28, coat=1.0, coat_rough=0.1), mat('WhiteVinyl', '#F4F4F2', rough=0.45)),
         circle_points(r, 96), 'dm-ink.png', 2 * r * 0.98,
         [(r * 0.86 * math.cos(R(a)), r * 0.86 * math.sin(R(a))) for a in (45, 135, 225, 315)])


def dm_box(res, smp):
    reset(res, smp)
    world('studio.hdr', 0.3, R(60))
    sweep('Sweep', 300, 150, 120, 40, mat('Backdrop', DM_GREY, rough=0.8), loc=(0, 30, 0))
    black = mat('BoxBlack', DM_BLACK, rough=0.55, spec=0.4)
    grey = paper_mat('BoxGrey', '#B9B3A9', grain=0.2, rough=0.8)
    white = mat('WhiteInk', '#F4F4F2', rough=0.5)
    ink = mat('BlackInk', DM_BLACK, rough=0.6)
    red = mat('Red', DM_RED, rough=0.5, sss=0.05)

    def box(name, loc, rz, body, lid, logo, logo_ink, band=None):
        e = empty(name, loc, (0, 0, R(rz)))
        BW_, BD, BH = 33, 20, 11.5
        slab(name + 'Base', rr_points(BW_, BD, 0.3), BH - 3, bevel=0.06, m=body, parent=e)
        slab(name + 'Lid', rr_points(BW_ + 0.6, BD + 0.6, 0.35), 3.2, bevel=0.06, m=lid, loc=(0, 0, BH - 3.2), parent=e)
        if band:
            slab(name + 'Band', rr_points(BW_ + 0.64, BD + 0.64, 0.36), 0.55, m=band, loc=(0, 0, BH - 1.6), parent=e)
        decal(name + 'Logo', logo, 19, logo_ink, (0, 0, BH + 0.002), e)
        return e
    box('Low', (-1, 0, 0), -6, grey, grey, 'dm-disc.png', ink)
    box('Top', (1.5, -1, 11.52), 9, black, black, 'dm-ink.png', white, band=red)
    area('Key', (-45, -35, 55), (0, 0, 10), 40, 14000, (1, 0.96, 0.9))
    area('Fill', (45, -40, 20), (0, 0, 8), 50, 2200, (0.9, 0.93, 1.0))
    area('Rim', (20, 40, 40), (0, 0, 15), 20, 4000, (1, 0.92, 0.82))
    camera((30, -82, 58), (0, 0, 9), lens=55, fstop=8)
    bpy.context.scene.view_settings.exposure = 0.15


SCENES = dict(bw_cards=bw_cards, bw_review=bw_review, bw_sign=bw_sign, dm_box=dm_box, dm_review=dm_review, dm_sign=dm_sign)

if __name__ == '__main__':
    name, out = sys.argv[1], sys.argv[2]
    smp = int(sys.argv[3]) if len(sys.argv) > 3 else 48
    s = int(sys.argv[4]) if len(sys.argv) > 4 else 600
    SCENES[name]((s, s), smp)
    render(os.path.abspath(out))
