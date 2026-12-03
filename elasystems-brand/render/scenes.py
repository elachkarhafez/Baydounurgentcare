"""ElaSystems brand mockups. Usage:
  python3 scenes.py <scene> <out.png> [samples] [width] [height]
Scenes: hero, cards, nfc, sign
"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

R = math.radians


def hero(res, smp):
    reset(res, smp)
    world('studio.hdr', 0.35, R(40), color=None)
    navy_bd = mat('Backdrop', NAVY, rough=0.75, spec=0.3)
    sweep('Sweep', 400, 200, 200, 60, navy_bd, loc=(0, 12, 0))
    root = empty('Obj', (0, 0, 0), (R(90), 0, R(-24)))  # stand the tile up, turn to camera
    tile = mat('NavyLacquer', NAVY, rough=0.32, coat=1.0, coat_rough=0.06, spec=0.5)
    pearl = mat('Pearl', '#F4F5F8', rough=0.28, sss=0.15, coat=0.6, coat_rough=0.08)
    mark(12, 2.2, 0.45, tile, pearl, gold_foil(), parent=root)
    root.location = (0, 0, 6)  # centre of the 12 cm tile, base on the floor
    # floor contact: tile base sits at z=0 (tile is 12 tall)
    area('Key', (-22, -38, 24), (0, 0, 6), 34, 6500, (1, 0.97, 0.93))
    area('Rim', (30, 16, 20), (0, 0, 7), 14, 3200, (1.0, 0.84, 0.58))
    area('Fill', (26, -34, 6), (0, 0, 5), 36, 1100, (0.85, 0.9, 1.0))
    area('Strip', (-36, -20, 8), (0, 0, 6), 5, 2600, (1, 0.98, 0.95), size_y=34)
    area('Pool', (0, -10, 70), (0, 30, 10), 50, 6000)  # light pool on the backdrop
    sc = bpy.context.scene; sc.view_settings.exposure = 0.35
    camera((10, -46, 14), (0.4, 0, 6.0), lens=85, fstop=4.0)


def cards(res, smp):
    reset(res, smp)
    world('studio.hdr', 0.25, R(120))
    stone = pbr('Marble', 'Marble004', scale=1.0, rough_mul=0.9, bump=0.15)
    fl = plane('Table', 90, 90, m=stone)
    fl.data.uv_layers.active  # default UV 0..1 → one 512 tile over 90cm is soft; repeat it
    for d in fl.data.uv_layers.active.data:
        d.uv = (d.uv[0] * 2.4, d.uv[1] * 2.4)
    W, H, T = 8.9, 5.1, 0.06
    navy_stock = paper_mat('NavyStock', NAVY, grain=0.25, rough=0.86)
    white_stock = paper_mat('WhiteStock', '#FBFBF8', grain=0.2, rough=0.84)
    gold = gold_foil()
    ink = mat('NavyInk', NAVY, rough=0.7)
    slate = mat('SlateInk', SLATE, rough=0.7)

    # back card (navy, gold foil mark), lying flat, turned a little
    back = empty('Back', (-2.6, 2.2, 0), (0, 0, R(-14)))
    slab('BackStock', rr_points(W, H, 0.25), T, bevel=0.01, m=navy_stock, parent=back)
    mk = mark(2.6, 0.0, 0.004, None, gold, gold, parent=back, tile=False)
    mk.location = (0, 0.2, T)
    wordmark(0.34, gold, depth=0.003, loc=(-0.85, -1.55, T), parent=back)

    # front card (white, navy lockup) on top
    front = empty('Front', (2.1, -2.0, T + 0.002), (0, 0, R(9)))
    slab('FrontStock', rr_points(W, H, 0.25), T, bevel=0.01, m=white_stock, parent=front)
    lk, lw = lockup(1.05, ink, white_stock, gold, ink, tile_h=0.0012, relief=0.0012, word_depth=0.0012,
                    loc=(-W / 2 + 0.6 + 0.0, 1.35, T), parent=front)
    for o in [o for o in bpy.data.objects if o.parent == lk or (o.parent and o.parent.parent == lk)]:
        pass
    # mark tile in the lockup should be the navy tile with white bars
    text('Line1', 'Websites, ads and booking', 'is500.ttf', 0.3, 0.0012, 0, (-W / 2 + 0.6, -1.05, T), ink, front)
    text('Line2', 'for Metro Detroit businesses', 'is400.ttf', 0.3, 0.0012, 0, (-W / 2 + 0.6, -1.5, T), slate, front)
    rule = slab('Rule', rr_points(0.9, 0.05, 0.02), 0.0015, m=gold, loc=(-W / 2 + 0.6 + 0.45, -0.45, T), parent=front)

    # a short stack of white cards under the front one
    for i, (dx, dy, rz) in enumerate(((0.25, -0.15, 6), (-0.2, 0.1, 12))):
        st = empty('Stack%d' % i, (2.1 + dx, -2.0 + dy, T * i), (0, 0, R(rz)))
        slab('StackStock%d' % i, rr_points(W, H, 0.25), T, bevel=0.01, m=white_stock, parent=st)
    front.location.z = T * 2 + 0.002
    area('Window', (-40, 25, 45), (0, 0, 0), 40, 9000, (1, 0.97, 0.92), size_y=60)
    area('Fill', (35, -30, 30), (0, 0, 0), 50, 900, (0.9, 0.93, 1.0))
    area('Rim', (20, 40, 12), (0, 0, 0), 12, 1100, (1, 0.9, 0.75))
    camera((2.5, -21, 27), (0.2, -0.2, 0), lens=65, fstop=5.6)
    bpy.context.scene.view_settings.exposure = 0.45


def nfc(res, smp):
    reset(res, smp)
    world('studio.hdr', 0.3, R(200))
    wood = pbr('Wood', 'Wood002', rough_mul=0.8, bump=0.25)
    fl = plane('Counter', 120, 80, m=wood)
    for d in fl.data.uv_layers.active.data:
        d.uv = (d.uv[0] * 3, d.uv[1] * 2)
    wall = mat('Wall', MIST, rough=0.9)
    plane('Wall', 120, 60, loc=(0, 22, 30), rot=(R(90), 0, 0), m=wall)

    # acrylic stand + PVC card standing in it
    acr = mat('Acrylic', '#FFFFFF', rough=0.02)
    b = acr.node_tree.nodes['Principled BSDF']; b.inputs['Transmission Weight'].default_value = 1.0
    b.inputs['IOR'].default_value = 1.49
    W, H, T = 5.4, 8.56, 0.08  # portrait CR80
    stand = empty('Stand', (0, 0, 0), (0, 0, R(-18)))
    slab('Base', rr_points(7.0, 2.6, 0.4), 0.6, bevel=0.08, m=gold_foil(), parent=stand)
    card = empty('Card', (0, 0.1, 0.4), (R(90 - 10), 0, 0))
    card.parent = stand
    pvc = mat('PVCNavy', NAVY, rough=0.38, coat=0.8, coat_rough=0.12)
    gold = gold_foil()
    white = mat('WhiteInk', '#F4F5F8', rough=0.5)
    slab('PVC', rr_points(W, H, 0.32), T, bevel=0.015, m=pvc, loc=(0, H / 2, 0), parent=card)
    z = T
    mk = mark(1.5, 0.0, 0.003, None, white, gold, parent=card, tile=False)
    mk.location = (0, H - 1.35, z)
    # contactless symbol: three gold arcs
    import bmesh
    for i, r in enumerate((0.45, 0.75, 1.05)):
        pts = []
        for k in range(25):
            a = R(-50 + 100 * k / 24)
            pts.append((r * math.cos(a), r * math.sin(a)))
        inner = [(p[0] * (r - 0.12) / r, p[1] * (r - 0.12) / r) for p in reversed(pts)]
        slab('Arc%d' % i, pts + inner, 0.003, m=gold, loc=(-0.55, H * 0.52, z), parent=card)
    text('Tap', 'Tap your phone', 'sy700.ttf', 0.5, 0.003, 0, (0, H * 0.27, z), white, card, align='CENTER')
    text('Tap2', 'to leave a review', 'sy500.ttf', 0.42, 0.003, 0, (0, H * 0.27 - 0.62, z), white, card, align='CENTER')
    wordmark(0.26, gold, depth=0.003, loc=(-0.78, 0.55, z), parent=card)

    # a coffee cup shape would be clutter; keep a small plant pot out of focus? keep it clean.
    area('Window', (-45, -10, 40), (0, 0, 4), 45, 7000, (1, 0.95, 0.88), size_y=60)
    area('Fill', (35, -40, 20), (0, 0, 4), 40, 700, (0.88, 0.92, 1.0))
    area('Rim', (18, 15, 20), (0, 0, 6), 10, 900, (1, 0.88, 0.7))
    wl = area('WallWash', (10, -20, 40), (0, 22, 20), 30, 9000, (1, 0.96, 0.9)); wl.visible_glossy = False
    camera((7, -30, 11), (0.3, 0, 4.6), lens=75, fstop=2.8)
    bpy.context.scene.view_settings.exposure = 0.7


def sign(res, smp):
    reset(res, smp)
    world('studio.hdr', 0.2, R(80))
    plaster = pbr('Plaster', 'Plaster001', rough_mul=1.0, bump=0.6, tint=MIST, tint_mix=0.5)
    wall = plane('Wall', 400, 240, loc=(0, 0, 0), rot=(R(90), 0, 0), m=plaster)
    for d in wall.data.uv_layers.active.data:
        d.uv = (d.uv[0] * 8, d.uv[1] * 4.8)
    # navy acrylic panel on four brass standoffs, raised brushed-gold lockup
    navy = mat('PanelNavy', NAVY, rough=0.3, coat=1.0, coat_rough=0.12)
    gold = gold_foil()
    pearl = mat('Pearl', '#F4F5F8', rough=0.3, coat=0.5)
    P = empty('Panel', (0, -2.4, 0), (R(90), 0, 0))  # face toward -Y
    PW, PH = 92, 34
    slab('Acrylic', rr_points(PW, PH, 2.0), 1.2, bevel=0.15, m=navy, parent=P)
    for sx in (-1, 1):
        for sy in (-1, 1):
            o = slab('Standoff', circle_points(0.9, 32), 3.6, bevel=0.15, m=gold, loc=(sx * (PW / 2 - 4), sy * (PH / 2 - 4), -2.4), parent=P)
    lk, lw = lockup(20, navy, pearl, gold, gold, tile_h=0.5, relief=0.35, word_depth=0.5, loc=(0, 0, 1.2), parent=P)
    lk.location = (-lw / 2 * 0.96, 0, 1.2)
    area('Graze', (-70, -14, 50), (0, 0, 0), 20, 30000, (1, 0.95, 0.88))
    fl2 = area('Fill', (40, -120, 30), (0, 0, 0), 80, 1800, (0.9, 0.93, 1.0)); fl2.visible_glossy = False
    dn = area('Down', (30, -30, 60), (0, 0, 0), 30, 4000, (1, 0.9, 0.78)); dn.visible_glossy = False
    camera((-62, -128, -6), (6, 0, 0), lens=42, fstop=6)
    bpy.context.scene.view_settings.exposure = 0.6


def phones(res, smp):
    reset(res, smp)
    world('studio.hdr', 0.3, R(150))
    stone = pbr('Marble', 'Marble004', rough_mul=0.9, bump=0.15)
    fl = plane('Table', 90, 90, m=stone)
    for d in fl.data.uv_layers.active.data:
        d.uv = (d.uv[0] * 2.4, d.uv[1] * 2.4)
    a = phone(os.path.join(HERE, 'screens/albunn-s.png'), '#1B2A44')
    a.location = (-4.4, 0.6, 0); a.rotation_euler = (0, 0, R(6))
    b = phone(os.path.join(HERE, 'screens/opplemans-s.png'), '#2B2F36')
    b.location = (4.3, -0.8, 0); b.rotation_euler = (0, 0, R(-7))
    # the navy business card tucked beside them
    W, H, T = 8.9, 5.1, 0.06
    navy_stock = paper_mat('NavyStock', NAVY, grain=0.25, rough=0.86)
    gold = gold_foil()
    c = empty('Card', (11.5, 7.6, 0), (0, 0, R(-24)))
    slab('Stock', rr_points(W, H, 0.25), T, bevel=0.01, m=navy_stock, parent=c)
    mk = mark(2.4, 0.0, 0.004, None, gold, gold, parent=c, tile=False); mk.location = (0, 0.25, T)
    area('Window', (-40, 25, 45), (0, 0, 0), 40, 9000, (1, 0.97, 0.92), size_y=60)
    area('Fill', (35, -30, 30), (0, 0, 0), 50, 1200, (0.9, 0.93, 1.0))
    camera((1.5, -22, 28), (0.6, 0.2, 0), lens=62, fstop=5.6)
    bpy.context.scene.view_settings.exposure = 0.45


SCENES = dict(hero=hero, cards=cards, nfc=nfc, sign=sign, phones=phones)

if __name__ == '__main__':
    name, out = sys.argv[1], sys.argv[2]
    smp = int(sys.argv[3]) if len(sys.argv) > 3 else 64
    w = int(sys.argv[4]) if len(sys.argv) > 4 else 800
    h = int(sys.argv[5]) if len(sys.argv) > 5 else 600
    SCENES[name]((w, h), smp)
    render(os.path.abspath(out))
