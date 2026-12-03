"""ElaSystems brand mockups: shared Blender helpers.

1 Blender unit = 1 cm. Run scenes with scenes.py (bpy module, Cycles).
Logo geometry follows the brand SVG (#mark, viewBox 0 0 100 100):
  tile 100x100 r24, bars (26,24,14x52) (26,24,48x14) (26,62,48x14),
  gold bar (26,43,34x14), gold dot (69,50) r5.5, bar radius 3.
"""
import bpy, math, os
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = lambda n: os.path.join(HERE, 'fonts', n)
TEX = lambda m, k: os.path.join(HERE, 'tex', m, k + '.webp')

GROOVE = 0.6
NAVY = '#0B1A33'; GOLD = '#E2B04A'; COBALT = '#2D5BFF'; INK = '#0E1116'
SLATE = '#586174'; MIST = '#E9EDF5'; PAPER = '#FFFFFF'


def lin(hexs, a=1.0):
    h = hexs.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return (f(c[0]), f(c[1]), f(c[2]), a)


# ---------------------------------------------------------------- scene
def reset(res=(1600, 1200), samples=96):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.unit_settings.system = 'METRIC'
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.02
    sc.cycles.use_denoising = True
    try:
        sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception:
        pass
    sc.cycles.max_bounces = 8
    sc.cycles.glossy_bounces = 4
    sc.cycles.transmission_bounces = 6
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    sc.cycles.blur_glossy = 0.6
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = False
    sc.view_settings.view_transform = 'AgX'
    try:
        sc.view_settings.look = 'AgX - Medium High Contrast'
    except Exception:
        pass
    sc.view_settings.exposure = 0.0
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_depth = '8'
    return sc


def world(hdr=None, strength=0.6, rot=0.0, color=None):
    w = bpy.data.worlds.new('W'); bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree; n = nt.nodes; l = nt.links
    n.clear()
    out = n.new('ShaderNodeOutputWorld'); bg = n.new('ShaderNodeBackground')
    bg.inputs['Strength'].default_value = strength
    if hdr:
        env = n.new('ShaderNodeTexEnvironment')
        env.image = bpy.data.images.load(os.path.join(HERE, hdr))
        mp = n.new('ShaderNodeMapping'); tc = n.new('ShaderNodeTexCoord')
        mp.inputs['Rotation'].default_value[2] = rot
        l.new(tc.outputs['Generated'], mp.inputs['Vector'])
        l.new(mp.outputs['Vector'], env.inputs['Vector'])
        if color:  # camera sees a flat colour, reflections still see the HDRI
            mix = n.new('ShaderNodeMixShader'); lp = n.new('ShaderNodeLightPath')
            bg2 = n.new('ShaderNodeBackground'); bg2.inputs['Color'].default_value = lin(color)
            bg2.inputs['Strength'].default_value = 1.0
            l.new(env.outputs['Color'], bg.inputs['Color'])
            l.new(lp.outputs['Is Camera Ray'], mix.inputs['Fac'])
            l.new(bg.outputs[0], mix.inputs[1]); l.new(bg2.outputs[0], mix.inputs[2])
            l.new(mix.outputs[0], out.inputs['Surface'])
            return w
        l.new(env.outputs['Color'], bg.inputs['Color'])
    else:
        bg.inputs['Color'].default_value = lin(color or '#808080')
    l.new(bg.outputs[0], out.inputs['Surface'])
    return w


def area(name, loc, target, size, power, color=(1, 1, 1), shape='RECTANGLE', size_y=None, spread=None):
    d = bpy.data.lights.new(name, 'AREA'); d.energy = power; d.color = color
    d.shape = shape; d.size = size
    if size_y:
        d.size_y = size_y
    if spread:
        d.spread = spread
    o = bpy.data.objects.new(name, d); bpy.context.collection.objects.link(o)
    o.location = loc; aim(o, target)
    return o


def aim(o, target):
    v = Vector(target) - Vector(o.location)
    o.rotation_euler = v.to_track_quat('-Z', 'Y').to_euler()


def camera(loc, target, lens=85, fstop=None, focus=None, sensor=36, shift=(0, 0)):
    c = bpy.data.cameras.new('Cam'); c.lens = lens; c.sensor_width = sensor
    c.shift_x, c.shift_y = shift
    o = bpy.data.objects.new('Cam', c); bpy.context.collection.objects.link(o)
    o.location = loc; aim(o, target)
    if fstop:
        c.dof.use_dof = True; c.dof.aperture_fstop = fstop
        c.dof.focus_distance = focus if focus else (Vector(target) - Vector(loc)).length
    bpy.context.scene.camera = o
    return o


# ---------------------------------------------------------------- materials
def mat(name, color, rough=0.4, metal=0.0, coat=0.0, coat_rough=0.05, spec=0.5, sss=0.0, aniso=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(color) if isinstance(color, str) else color
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = coat_rough
    b.inputs['Specular IOR Level'].default_value = spec
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (0.2, 0.2, 0.2)
        b.inputs['Subsurface Scale'].default_value = 0.05
    if aniso:
        b.inputs['Anisotropic'].default_value = aniso
    return m


def gold_foil():
    # brushed warm gold, slightly lighter than the flat brand gold so it reads as metal
    m = mat('Gold', (0.86, 0.58, 0.22, 1), rough=0.24, metal=1.0, aniso=0.35)
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 900
    nz.inputs['Detail'].default_value = 2
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1, 40, 1)  # stretch = brushed lines
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs[0], nz.inputs['Vector'])
    rr = nt.nodes.new('ShaderNodeMapRange'); rr.inputs[3].default_value = 0.17; rr.inputs[4].default_value = 0.32
    nt.links.new(nz.outputs['Fac'], rr.inputs[0]); nt.links.new(rr.outputs[0], b.inputs['Roughness'])
    return m


def pbr(name, folder, scale=1.0, tint=None, tint_mix=0.0, rough_mul=1.0, bump=0.3, box=False):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; n = nt.nodes; L = nt.links
    b = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (scale, scale, scale)
    L.new(tc.outputs['Object' if box else 'UV'], mp.inputs['Vector'])

    def img(key, non_color=False):
        p = TEX(folder, key)
        if not os.path.exists(p):
            return None
        t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(p)
        if box:
            t.projection = 'BOX'; t.projection_blend = 0.2
        if non_color:
            t.image.colorspace_settings.name = 'Non-Color'
        L.new(mp.outputs[0], t.inputs['Vector'])
        return t

    c = img('color')
    if c:
        if tint:
            mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'
            mx.inputs['Factor'].default_value = tint_mix
            mx.inputs[7].default_value = lin(tint)
            L.new(c.outputs['Color'], mx.inputs[6]); L.new(mx.outputs[2], b.inputs['Base Color'])
        else:
            L.new(c.outputs['Color'], b.inputs['Base Color'])
    r = img('rough', True)
    if r:
        mm = n.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = rough_mul
        L.new(r.outputs['Color'], mm.inputs[0]); L.new(mm.outputs[0], b.inputs['Roughness'])
    else:
        b.inputs['Roughness'].default_value = 0.6 * rough_mul
    nm = img('normal', True)
    if nm:
        nmap = n.new('ShaderNodeNormalMap'); nmap.inputs['Strength'].default_value = bump
        L.new(nm.outputs['Color'], nmap.inputs['Color']); L.new(nmap.outputs[0], b.inputs['Normal'])
    return m


def paper_mat(name, color, grain=0.15, rough=0.82):
    """Uncoated card stock: flat colour with a fine fibre bump."""
    m = mat(name, color, rough=rough, spec=0.35)
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 260
    nz.inputs['Detail'].default_value = 8; nz.inputs['Roughness'].default_value = 0.7
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = grain
    bp.inputs['Distance'].default_value = 0.002
    nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    return m


def assign(o, m):
    o.data.materials.clear(); o.data.materials.append(m)


# ---------------------------------------------------------------- geometry
def rr_points(w, h, r, seg=12):
    r = min(r, w / 2, h / 2)
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90),
                       (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def circle_points(r, seg=48):
    return [(r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg)) for i in range(seg)]


def slab(name, pts, depth, bevel=0.0, loc=(0, 0, 0), m=None, parent=None, bres=3):
    """Filled 2D outline extruded to `depth` (sits from z=0 to z=depth)."""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, (x, y) in zip(sp.points, pts):
        p.co = (x, y, 0, 1)
    sp.use_cyclic_u = True
    bev = min(bevel, depth / 2 * 0.95)
    cu.extrude = max(depth / 2 - bev, 0.0001)
    cu.bevel_depth = bev; cu.bevel_resolution = bres; cu.offset = 0
    if bev:
        cu.offset = -bev
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o)
    o.location = (loc[0], loc[1], loc[2] + depth / 2)
    if parent:
        o.parent = parent
    if m:
        o.data.materials.append(m)
    return o


def empty(name, loc=(0, 0, 0), rot=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(e)
    e.location = loc; e.rotation_euler = rot
    return e


def fillet(poly, r, seg=8):
    """Round every corner of a simple polygon (convex or concave) with radius r."""
    out = []
    n = len(poly)
    for i in range(n):
        P = Vector((*poly[i], 0)); A = Vector((*poly[i - 1], 0)); B = Vector((*poly[(i + 1) % n], 0))
        u = (A - P).normalized(); v = (B - P).normalized()
        th = u.angle(v)
        if th < 1e-3 or abs(th - math.pi) < 1e-3:
            out.append(poly[i]); continue
        d = r / math.tan(th / 2)
        d = min(d, (A - P).length / 2, (B - P).length / 2)
        rr = d * math.tan(th / 2)
        T1 = P + u * d; T2 = P + v * d
        C = P + (u + v).normalized() * (rr / math.sin(th / 2))
        a1 = math.atan2(T1.y - C.y, T1.x - C.x); a2 = math.atan2(T2.y - C.y, T2.x - C.x)
        da = a2 - a1
        while da > math.pi: da -= 2 * math.pi
        while da < -math.pi: da += 2 * math.pi
        for k in range(seg + 1):
            a = a1 + da * k / seg
            out.append((C.x + rr * math.cos(a), C.y + rr * math.sin(a)))
    return out


def svgpoly(pts, s):
    """SVG (y-down, 0..100) points to centred BU points at scale s."""
    return [((x - 50) * s, (50 - y) * s) for x, y in pts]


def mark(size, tile_h, relief, m_tile, m_bar, m_gold, parent=None, tile=True, bevel_k=1.0):
    """The ElaSystems mark, size cm wide, lying in XY, tile top at z=tile_h.
    relief = how far the bars stand above the tile (0 = flush foil)."""
    s = size / 100.0
    root = empty('Mark')
    if parent:
        root.parent = parent
    if tile:
        slab('Tile', rr_points(100 * s, 100 * s, 24 * s, 16), tile_h, bevel=min(0.12 * size / 10 * bevel_k, tile_h * 0.4), m=m_tile, parent=root)
    z0 = tile_h if tile else 0.0
    rel = max(relief, 0.0006)
    bev = min(rel * 0.45, 0.06 * s * 10)
    g = GROOVE  # hairline groove between the white E and the gold bar (0 = flat logo)
    upper = [(26, 24), (74, 24), (74, 38), (40, 38), (40, 43 - g), (26, 43 - g)]
    lower = [(26, 57 + g), (40, 57 + g), (40, 62), (74, 62), (74, 76), (26, 76)]
    for nm, poly in (('E_up', upper), ('E_lo', lower)):
        pts = svgpoly(fillet(poly, 3, 8), s)
        slab(nm, pts, rel, bevel=bev, m=m_bar, parent=root, loc=(0, 0, z0))
    slab('BarG', rr_points(34 * s, (14 - 2 * g) * s, 3 * s, 8), rel, bevel=bev, loc=((43 - 50) * s, 0, z0), m=m_gold, parent=root)
    slab('Dot', circle_points(5.5 * s, 40), rel, bevel=bev, loc=((69 - 50) * s, 0, z0), m=m_gold, parent=root)
    return root


def em_k(font):
    from fontTools.ttLib import TTFont
    t = TTFont(FONT(font)); h = t['hhea']
    return t['head'].unitsPerEm / (h.ascent - h.descent)


def text(name, body, font, size, depth=0.0, bevel=0.0, loc=(0, 0, 0), m=None, parent=None, align='LEFT', spacing=1.0, rot=(0, 0, 0)):
    cu = bpy.data.curves.new(name, 'FONT'); cu.body = body
    cu.font = bpy.data.fonts.load(FONT(font)); cu.size = size / em_k(font)  # size = CSS font-size
    cu.align_x = align; cu.space_character = spacing
    if depth:
        cu.extrude = depth / 2; cu.bevel_depth = bevel; cu.bevel_resolution = 2
        if bevel:
            cu.offset = -bevel * 0.6
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o)
    o.location = (loc[0], loc[1], loc[2] + depth / 2); o.rotation_euler = rot
    if parent:
        o.parent = parent
    if m:
        o.data.materials.append(m)
    return o


def adv(font, s, size, track=0.0):
    """Width in BU of string s at size (fontTools advances, no kerning)."""
    from fontTools.ttLib import TTFont
    f = TTFont(FONT(font)); cmap = f.getBestCmap(); hm = f['hmtx']; upm = f['head'].unitsPerEm
    w = sum(hm[cmap[ord(ch)]][0] for ch in s)
    return w / upm * size + track * size * (len(s) - 1)


def wordmark(height, m, depth=0.0, bevel=0.0, loc=(0, 0, 0), parent=None):
    """'ela' Syne 800 + 'systems' Syne 500, cap-ish height = height. Baseline at loc."""
    size = height
    sp = 0.97
    a = text('WM_ela', 'ela', 'sy800.ttf', size, depth, bevel, loc, m, parent, spacing=sp)
    wa = adv('sy800.ttf', 'ela', size) * sp + size * -0.012
    b = text('WM_sys', 'systems', 'sy500.ttf', size, depth, bevel, (loc[0] + wa, loc[1], loc[2]), m, parent, spacing=sp)
    total = wa + adv('sy500.ttf', 'systems', size) * sp
    return a, b, total


def lockup(mark_size, m_tile, m_bar, m_gold, m_word, tile_h=0.0, relief=0.0, word_depth=0.0, loc=(0, 0, 0), parent=None):
    """Mark + wordmark per the SVG lockup (viewBox 432x100: text at x124, baseline y66, size 50)."""
    s = mark_size / 100.0
    root = empty('Lockup', loc)
    if parent:
        root.parent = parent
    mk = mark(mark_size, tile_h, relief, m_tile, m_bar, m_gold, parent=root)
    mk.location = (50 * s, 0, 0)
    wordmark(50 * s, m_word, depth=max(word_depth, 0.0006), loc=(124 * s, (50 - 66) * s, tile_h * 0 if True else 0), parent=root)
    return root, 432 * s


def plane(name, w, h, loc=(0, 0, 0), rot=(0, 0, 0), m=None, uv_scale=1.0):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = (w, h, 1)
    bpy.ops.object.transform_apply(scale=True)
    if uv_scale != 1.0:
        for d in o.data.uv_layers.active.data:
            d.uv = (d.uv[0] * uv_scale * w / max(w, h), d.uv[1] * uv_scale * h / max(w, h))
    if m:
        o.data.materials.append(m)
    return o


def sweep(name, w, depth, height, radius, m=None, loc=(0, 0, 0)):
    """Seamless studio backdrop: floor that curves up into a wall (+Y is back)."""
    import bmesh
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    prof = []
    prof.append((-depth, 0))
    seg = 24
    for i in range(seg + 1):
        a = -math.pi / 2 + (math.pi / 2) * i / seg
        prof.append((radius * math.cos(a) + 0, radius + radius * math.sin(a)))
    prof = [(y, z) for (y, z) in prof]
    prof.append((radius, height))
    # shift so the curve starts at y=0 behind the subject
    vs = []
    for x in (-w / 2, w / 2):
        row = [bm.verts.new((x, y, z)) for (y, z) in prof]
        vs.append(row)
    for i in range(len(prof) - 1):
        bm.faces.new((vs[0][i], vs[1][i], vs[1][i + 1], vs[0][i + 1]))
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o.location = loc
    for p in me.polygons:
        p.use_smooth = True
    if m:
        me.materials.append(m)
    return o


def render(path):
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def uv_face(name, pts, z=0.0, m=None, parent=None, loc=(0, 0, 0)):
    """Flat ngon from 2D points with planar UVs over its bounding box."""
    import bmesh
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    vs = [bm.verts.new((x, y, z)) for x, y in pts]
    f = bm.faces.new(vs)
    uv = bm.loops.layers.uv.new('UVMap')
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    for lp in f.loops:
        lp[uv].uv = ((lp.vert.co.x - x0) / (x1 - x0), (lp.vert.co.y - y0) / (y1 - y0))
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o.location = loc
    if parent:
        o.parent = parent
    if m:
        me.materials.append(m)
    return o


def screen_mat(img_path, strength=1.0):
    m = bpy.data.materials.new('Screen'); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(img_path)
    t.interpolation = 'Cubic'
    b.inputs['Base Color'].default_value = (0.0, 0.0, 0.0, 1)
    b.inputs['Roughness'].default_value = 0.03
    b.inputs['Coat Weight'].default_value = 1.0; b.inputs['Coat Roughness'].default_value = 0.02
    nt.links.new(t.outputs['Color'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = strength
    return m


def phone(img_path, frame_color='#2B2F36', parent=None, W=7.15, H=14.7, D=0.8):
    root = empty('Phone')
    if parent:
        root.parent = parent
    frame = mat('Frame', frame_color, rough=0.28, metal=0.9)
    back = mat('BackGlass', frame_color, rough=0.45, coat=1.0, coat_rough=0.3)
    glass = mat('Black', '#050607', rough=0.05, coat=1.0, coat_rough=0.01)
    slab('Body', rr_points(W, H, 1.1, 20), D, bevel=0.2, m=frame, parent=root, bres=5)
    slab('Front', rr_points(W - 0.08, H - 0.08, 1.06, 20), 0.02, bevel=0.008, m=glass, parent=root, loc=(0, 0, D - 0.005))
    sw, sh = W - 0.5, H - 0.5
    uv_face('ScreenFace', rr_points(sw, sh, 0.85, 20), z=D + 0.0175, m=screen_mat(img_path), parent=root)
    isl = mat('Island', '#000000', rough=0.1)
    slab('Island', rr_points(1.95, 0.58, 0.29, 10), 0.004, m=isl, parent=root, loc=(0, H / 2 - 0.25 - 0.62, D + 0.018))
    for y, h in ((3.2, 0.7), (2.1, 1.25), (0.6, 1.25)):  # side buttons
        slab('Btn', rr_points(0.12, h, 0.05), 0.3, m=frame, parent=root, loc=(-W / 2 - 0.03, y, D / 2 - 0.15))
    slab('Pwr', rr_points(0.12, 1.9, 0.05), 0.3, m=frame, parent=root, loc=(W / 2 + 0.03, 2.4, D / 2 - 0.15))
    return root
