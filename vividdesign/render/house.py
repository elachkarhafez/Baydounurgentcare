"""Vivid Design Studio sample house, rendered as 360 equirectangular panoramas for the site's walkthrough.

Modelled after the studio's own published work (warm white walls, black-framed window grids, oak, marble
waterfall island, two-storey foyer and great room, limestone entry). It is a sample house, not a client project.

  bpe run vividdesign/render/house.py -m quality -- <view> <out.png> [width] [samples]
  view: ext | foyer | great | kitchen      width defaults to 4096 (2:1), samples to 512
Writes <out>.json beside the image with the camera and hotspot angles (yaw right-positive, pitch up-positive,
both relative to the image centre).
"""
import bpy, bmesh, math, sys, json, os, random
from mathutils import Vector
from bpe_assets import asset

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
VIEW = argv[0] if argv else 'great'
OUT = os.path.abspath(argv[1]) if len(argv) > 1 else os.path.abspath(f'pano-{VIEW}.png')
WIDTH = int(argv[2]) if len(argv) > 2 else 4096
SAMPLES = int(argv[3]) if len(argv) > 3 else 512
random.seed(7)

# ------------------------------------------------------------------ reset
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
for m in list(bpy.data.meshes): bpy.data.meshes.remove(m)
scene = bpy.context.scene
col = scene.collection

# ------------------------------------------------------------------ materials
MATS = {}
def node_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    return m, nt, out

def pmat(name, color, rough=0.5, metal=0.0, emit=None, estr=0.0, coat=0.0, spec=0.5, sheen=0.0, trans=0.0):
    m, nt, out = node_mat(name)
    b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Specular IOR Level'].default_value = spec
    b.inputs['Sheen Weight'].default_value = sheen
    b.inputs['Transmission Weight'].default_value = trans
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = estr
    nt.links.new(b.outputs[0], out.inputs[0])
    MATS[name] = m; return m

def tmat(name, folder, scale, tint=(1, 1, 1), rough_lo=0.3, rough_hi=0.9, nstr=0.5, coat=0.0, bright=1.0, sat=1.0, spec=0.5, weather=False):
    m, nt, out = node_mat(name)
    n = nt.nodes; L = nt.links.new
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1 / scale, 1 / scale, 1 / scale)
    L(tc.outputs['Object'], mp.inputs[0])
    def img(f, noncolor):
        t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(asset(f'{folder}/{f}.jpg'), check_existing=True)
        if noncolor: t.image.colorspace_settings.name = 'Non-Color'
        t.projection = 'BOX'; t.projection_blend = 0.25; L(mp.outputs[0], t.inputs[0]); return t
    c = img('color', False); r = img('rough', True); nm = img('normal', True)
    hsv = n.new('ShaderNodeHueSaturation'); hsv.inputs['Saturation'].default_value = sat; hsv.inputs['Value'].default_value = bright
    L(c.outputs[0], hsv.inputs['Color'])
    mul = n.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1
    L(hsv.outputs[0], mul.inputs[6]); mul.inputs[7].default_value = (*tint, 1)
    col_out = mul.outputs[2]
    if weather:
        # large soft colour drift between bricks, darker and dirtier near the ground and under the eaves
        vn = n.new('ShaderNodeTexNoise'); vn.inputs['Scale'].default_value = 3.0; vn.inputs['Detail'].default_value = 2; L(tc.outputs['Object'], vn.inputs[0])
        vr = n.new('ShaderNodeMapRange'); vr.inputs[3].default_value = 0.9; vr.inputs[4].default_value = 1.08; L(vn.outputs['Fac'], vr.inputs[0])
        sep = n.new('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], sep.inputs[0])
        g1 = n.new('ShaderNodeMapRange'); g1.inputs[1].default_value = 0.0; g1.inputs[2].default_value = 1.1; g1.inputs[3].default_value = 0.78; g1.inputs[4].default_value = 1.0
        L(sep.outputs['Z'], g1.inputs[0])
        m1 = n.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; L(vr.outputs[0], m1.inputs[0]); L(g1.outputs[0], m1.inputs[1])
        mm = n.new('ShaderNodeMix'); mm.data_type = 'RGBA'; mm.blend_type = 'MULTIPLY'; mm.inputs['Factor'].default_value = 1
        L(col_out, mm.inputs[6]); L(m1.outputs[0], mm.inputs[7]); col_out = mm.outputs[2]
    b = n.new('ShaderNodeBsdfPrincipled'); L(col_out, b.inputs['Base Color'])
    mr = n.new('ShaderNodeMapRange'); mr.inputs[3].default_value = rough_lo; mr.inputs[4].default_value = rough_hi
    L(r.outputs[0], mr.inputs[0]); L(mr.outputs[0], b.inputs['Roughness'])
    nmap = n.new('ShaderNodeNormalMap'); nmap.inputs[0].default_value = nstr
    L(nm.outputs[0], nmap.inputs[1]); L(nmap.outputs[0], b.inputs['Normal'])
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = 0.08
    b.inputs['Specular IOR Level'].default_value = spec
    L(b.outputs[0], out.inputs[0])
    MATS[name] = m; return m

def glass_mat():
    m, nt, out = node_mat('glass'); n = nt.nodes; L = nt.links.new
    g = n.new('ShaderNodeBsdfGlass'); g.inputs['IOR'].default_value = 1.5; g.inputs['Roughness'].default_value = 0.0
    g.inputs['Color'].default_value = (0.93, 0.96, 0.96, 1)
    tr = n.new('ShaderNodeBsdfTransparent')
    lp = n.new('ShaderNodeLightPath')
    mx = n.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'
    L(lp.outputs['Is Shadow Ray'], mx.inputs[0]); L(lp.outputs['Is Diffuse Ray'], mx.inputs[1])
    # mostly see-through for the camera too, with a real reflection on top (thin architectural glazing)
    fr = n.new('ShaderNodeLayerWeight'); fr.inputs[0].default_value = 0.25
    gl = n.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = 0.02
    thin = n.new('ShaderNodeMixShader'); L(fr.outputs['Fresnel'], thin.inputs[0]); L(tr.outputs[0], thin.inputs[1]); L(gl.outputs[0], thin.inputs[2])
    mix = n.new('ShaderNodeMixShader'); L(mx.outputs[0], mix.inputs[0]); L(thin.outputs[0], mix.inputs[1]); L(tr.outputs[0], mix.inputs[2])
    L(mix.outputs[0], out.inputs[0]); MATS['glass'] = m; return m

def leaf_mat(name, c1, c2):
    m, nt, out = node_mat(name); n = nt.nodes; L = nt.links.new
    oi = n.new('ShaderNodeObjectInfo'); ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 9
    tc = n.new('ShaderNodeTexCoord'); L(tc.outputs['Object'], ns.inputs[0])
    add = n.new('ShaderNodeMath'); add.operation = 'ADD'; L(oi.outputs['Random'], add.inputs[0]); L(ns.outputs[0], add.inputs[1])
    mul = n.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 0.6; L(add.outputs[0], mul.inputs[0])
    ramp = n.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (*c1, 1); ramp.color_ramp.elements[1].color = (*c2, 1)
    L(mul.outputs[0], ramp.inputs[0])
    b = n.new('ShaderNodeBsdfPrincipled'); L(ramp.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.6
    t = n.new('ShaderNodeBsdfTranslucent'); L(ramp.outputs[0], t.inputs[0])
    mx = n.new('ShaderNodeMixShader'); mx.inputs[0].default_value = 0.25
    L(b.outputs[0], mx.inputs[1]); L(t.outputs[0], mx.inputs[2])
    bump = n.new('ShaderNodeBump'); vor = n.new('ShaderNodeTexVoronoi'); vor.inputs['Scale'].default_value = 140
    L(tc.outputs['Object'], vor.inputs[0]); L(vor.outputs['Distance'], bump.inputs['Height']); bump.inputs['Strength'].default_value = 1.0
    L(bump.outputs[0], b.inputs['Normal'])
    L(mx.outputs[0], out.inputs[0]); MATS[name] = m; return m

def art_mat():
    m, nt, out = node_mat('art'); n = nt.nodes; L = nt.links.new
    tc = n.new('ShaderNodeTexCoord'); w = n.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = 1.2
    w.inputs['Distortion'].default_value = 6; w.inputs['Detail'].default_value = 3
    L(tc.outputs['Object'], w.inputs[0])
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].color = (0.85, 0.80, 0.74, 1); e[1].color = (0.20, 0.27, 0.36, 1); e[1].position = 0.9
    a = e.new(0.45); a.color = (0.78, 0.56, 0.48, 1)
    L(w.outputs[1], r.inputs[0])
    b = n.new('ShaderNodeBsdfPrincipled'); L(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.8
    L(b.outputs[0], out.inputs[0]); MATS['art'] = m; return m

tmat('plaster_ext', 'ivory_brick', 1.05, tint=(1.0, 0.93, 0.80), rough_lo=0.75, rough_hi=0.95, nstr=1.8, bright=1.55, sat=0.75, weather=True)
tmat('stone_ext', 'ivory_brick', 2.8, tint=(0.98, 0.86, 0.68), rough_lo=0.7, rough_hi=0.95, nstr=1.8, bright=1.6, sat=0.8, weather=True)
pmat('plaster_int', (0.86, 0.84, 0.80), rough=0.9, spec=0.3)
pmat('ceiling', (0.88, 0.87, 0.85), rough=0.95, spec=0.2)
tmat('floor', 'oak_wood_planks', 1.3, tint=(1.0, 0.95, 0.88), rough_lo=0.3, rough_hi=0.6, nstr=0.3, coat=0.1, bright=1.6, sat=0.6)
tmat('oak', 'white_oak_veneer', 1.2, tint=(0.95, 0.85, 0.72), rough_lo=0.35, rough_hi=0.6, nstr=0.3, bright=1.0)
tmat('walnut', 'white_oak_veneer', 1.2, tint=(0.30, 0.19, 0.12), rough_lo=0.25, rough_hi=0.45, nstr=0.3, coat=0.3)
tmat('roof', 'grey_roof_01', 1.6, tint=(0.55, 0.55, 0.57), rough_lo=0.6, rough_hi=0.95, nstr=1.0, sat=0.2)
tmat('lawn', 'leafy_grass', 2.5, tint=(0.55, 0.85, 0.42), rough_lo=0.85, rough_hi=1.0, nstr=0.8, spec=0.15)
tmat('concrete', 'smooth_concrete_floor', 1.2, tint=(1.0, 0.95, 0.87), rough_lo=0.6, rough_hi=0.9, nstr=0.4, bright=1.75, sat=0.2, spec=0.3)
def boucle(name, c):
    m, nt, out = node_mat(name); n = nt.nodes; L = nt.links.new
    tc = n.new('ShaderNodeTexCoord'); v = n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 260
    ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 120; ns.inputs['Detail'].default_value = 6
    L(tc.outputs['Object'], v.inputs[0]); L(tc.outputs['Object'], ns.inputs[0])
    mx = n.new('ShaderNodeMath'); mx.operation = 'ADD'; L(v.outputs['Distance'], mx.inputs[0]); L(ns.outputs[0], mx.inputs[1])
    bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.6; bump.inputs['Distance'].default_value = 0.003; L(mx.outputs[0], bump.inputs['Height'])
    b = n.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = 0.95
    b.inputs['Sheen Weight'].default_value = 0.6; b.inputs['Sheen Roughness'].default_value = 0.4; b.inputs['Specular IOR Level'].default_value = 0.2
    L(bump.outputs[0], b.inputs['Normal']); L(b.outputs[0], out.inputs[0]); MATS[name] = m
boucle('boucle', (0.80, 0.76, 0.69)); boucle('boucle_dark', (0.035, 0.03, 0.028))
boucle('rug', (0.62, 0.58, 0.52))
pmat('black', (0.018, 0.018, 0.02), rough=0.35, metal=0.5, spec=0.5)
pmat('black_matte', (0.03, 0.03, 0.03), rough=0.6)
pmat('brass', (0.80, 0.60, 0.36), rough=0.22, metal=1.0)
pmat('white_lacquer', (0.86, 0.85, 0.82), rough=0.3, coat=0.3)
pmat('ceramic', (0.82, 0.80, 0.76), rough=0.25, coat=0.6)
pmat('ceramic_dark', (0.12, 0.11, 0.10), rough=0.35, coat=0.4)
pmat('travertine', (0.78, 0.72, 0.64), rough=0.55)
pmat('lamp', (1, 0.9, 0.75), rough=0.5, emit=(1.0, 0.78, 0.52), estr=18)
pmat('lamp_soft', (1, 0.9, 0.75), rough=0.5, emit=(1.0, 0.78, 0.52), estr=10)
pmat('can', (1, 1, 1), emit=(1.0, 0.86, 0.68), estr=12)
pmat('fire', (0.1, 0.05, 0.02), emit=(1.0, 0.42, 0.12), estr=6)
pmat('bark', (0.16, 0.12, 0.09), rough=0.9)
pmat('soil', (0.07, 0.05, 0.04), rough=1.0)
pmat('mirror', (0.9, 0.9, 0.9), rough=0.02, metal=1.0)
pmat('asphalt', (0.06, 0.06, 0.065), rough=0.85)
glass_mat(); art_mat()
leaf_mat('leaf', (0.05, 0.11, 0.03), (0.22, 0.32, 0.08))
leaf_mat('box', (0.012, 0.035, 0.01), (0.03, 0.07, 0.02))     # dark core inside the boxwood
def leafinst(name, c1, c2, trans=0.35, rough=0.45):
    m, nt, out = node_mat(name); n = nt.nodes; L = nt.links.new
    pi = n.new('ShaderNodeParticleInfo'); oi = n.new('ShaderNodeObjectInfo')
    wr = n.new('ShaderNodeMath'); wr.operation = 'FRACT'
    mul = n.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 7.31
    L(pi.outputs['Index'], mul.inputs[0]); L(mul.outputs[0], wr.inputs[0])
    ramp = n.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (*c1, 1); ramp.color_ramp.elements[1].color = (*c2, 1)
    L(oi.outputs['Random'], ramp.inputs[0])
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['Factor'].default_value = 0.5
    L(wr.outputs[0], mx.inputs['Factor']); mx.inputs[6].default_value = (*c1, 1); mx.inputs[7].default_value = (*c2, 1)
    b = n.new('ShaderNodeBsdfPrincipled'); L(mx.outputs[2], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough
    b.inputs['Specular IOR Level'].default_value = 0.45
    t = n.new('ShaderNodeBsdfTranslucent'); L(mx.outputs[2], t.inputs[0])
    sh = n.new('ShaderNodeMixShader'); sh.inputs[0].default_value = trans
    L(b.outputs[0], sh.inputs[1]); L(t.outputs[0], sh.inputs[2]); L(sh.outputs[0], out.inputs[0])
    MATS[name] = m; return m
leafinst('leafinst', (0.025, 0.065, 0.015), (0.09, 0.17, 0.035))          # boxwood: small glossy dark leaves
leafinst('treeleaf', (0.05, 0.11, 0.025), (0.2, 0.28, 0.06), trans=0.4, rough=0.55)
leafinst('oliveleaf', (0.16, 0.2, 0.13), (0.3, 0.34, 0.24), trans=0.3, rough=0.6)

def marble_mat():
    """Slab-scale veining from world position: continuous across the top and down the waterfall, no tiles."""
    m, nt, out = node_mat('marble'); n = nt.nodes; L = nt.links.new
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.9, 0.55, 0.9)
    mp.inputs['Rotation'].default_value = (0.3, 0.2, 0.6); L(tc.outputs['Object'], mp.inputs[0])
    ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 1.6; ns.inputs['Detail'].default_value = 10; ns.inputs['Roughness'].default_value = 0.6
    L(mp.outputs[0], ns.inputs[0])
    wv = n.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = 1.1; wv.inputs['Distortion'].default_value = 9; wv.inputs['Detail'].default_value = 8
    wv.inputs['Detail Roughness'].default_value = 0.7; L(mp.outputs[0], wv.inputs[0])
    add = n.new('ShaderNodeMix'); add.data_type = 'FLOAT'; add.inputs['Factor'].default_value = 0.35
    L(wv.outputs['Fac'], add.inputs[2]); L(ns.outputs['Fac'], add.inputs[3])
    ramp = n.new('ShaderNodeValToRGB'); e = ramp.color_ramp.elements
    e[0].position = 0.0; e[0].color = (0.94, 0.935, 0.92, 1)
    e[1].position = 1.0; e[1].color = (0.95, 0.945, 0.93, 1)
    for pos, c in [(0.455, (0.94, 0.93, 0.915)), (0.485, (0.66, 0.62, 0.56)), (0.5, (0.42, 0.40, 0.38)), (0.515, (0.66, 0.62, 0.56)), (0.545, (0.94, 0.93, 0.915)),
                   (0.7, (0.93, 0.925, 0.91)), (0.715, (0.78, 0.76, 0.72)), (0.73, (0.93, 0.925, 0.91))]:
        el = e.new(pos); el.color = (*c, 1)
    L(add.outputs[0], ramp.inputs[0])
    fine = n.new('ShaderNodeTexNoise'); fine.inputs['Scale'].default_value = 40; L(mp.outputs[0], fine.inputs[0])
    ov = n.new('ShaderNodeMix'); ov.data_type = 'RGBA'; ov.blend_type = 'OVERLAY'; ov.inputs['Factor'].default_value = 0.06
    L(ramp.outputs[0], ov.inputs[6]); L(fine.outputs['Color'], ov.inputs[7])
    b = n.new('ShaderNodeBsdfPrincipled'); L(ov.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.12; b.inputs['Coat Weight'].default_value = 0.6; b.inputs['Coat Roughness'].default_value = 0.04
    b.inputs['Subsurface Weight'].default_value = 0.08; b.inputs['Subsurface Radius'].default_value = (0.02, 0.02, 0.02)
    L(b.outputs[0], out.inputs[0]); MATS['marble'] = m
marble_mat()

# ------------------------------------------------------------------ geometry helpers
def mesh_obj(name, bm, mat, smooth=False):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth: me.shade_smooth()
    o = bpy.data.objects.new(name, me); col.objects.link(o)
    if mat: o.data.materials.append(MATS[mat] if isinstance(mat, str) else mat)
    return o

def box(name, x0, y0, z0, x1, y1, z1, mat, bevel=0.0, seg=3):
    bm = bmesh.new()
    x0, x1 = sorted((x0, x1)); y0, y1 = sorted((y0, y1)); z0, z1 = sorted((z0, z1))
    v = [bm.verts.new(p) for p in [(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]]
    for f in [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]: bm.faces.new([v[i] for i in f])
    o = mesh_obj(name, bm, mat)
    if bevel > 0:
        m = o.modifiers.new('bev', 'BEVEL'); m.width = bevel; m.segments = seg; m.harden_normals = True
        o.data.shade_smooth()
    return o

def cyl(name, x, y, z0, z1, r, mat, seg=48, r_top=None, bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r_top is None else r_top, depth=z1 - z0)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(x, y, (z0 + z1) / 2))
    o = mesh_obj(name, bm, mat, smooth=True)
    if bevel > 0:
        m = o.modifiers.new('bev', 'BEVEL'); m.width = bevel; m.segments = 3; m.harden_normals = True; m.limit_method = 'ANGLE'
    return o

def sphere(name, loc, r, mat, sub=3, scale=(1, 1, 1)):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    for v in bm.verts: v.co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2])) + Vector(loc)
    return mesh_obj(name, bm, mat, smooth=True)

def torus(name, loc, R, r, mat, seg=96, ring=16):
    bm = bmesh.new(); rows = []
    for i in range(seg):
        a = 2 * math.pi * i / seg; row = []
        for j in range(ring):
            b = 2 * math.pi * j / ring
            row.append(bm.verts.new((loc[0] + (R + r * math.cos(b)) * math.cos(a), loc[1] + (R + r * math.cos(b)) * math.sin(a), loc[2] + r * math.sin(b))))
        rows.append(row)
    for i in range(seg):
        for j in range(ring):
            bm.faces.new([rows[i][j], rows[(i + 1) % seg][j], rows[(i + 1) % seg][(j + 1) % ring], rows[i][(j + 1) % ring]])
    return mesh_obj(name, bm, mat, smooth=True)

def wall(name, axis, c0, c1, a0, a1, z0, z1, mat, holes=()):
    """axis 'x': wall runs along x from a0..a1, occupying y in [c0,c1]. axis 'y': runs along y, occupying x in [c0,c1].
    holes: (h0, h1, hz0, hz1) along the run."""
    def piece(s0, s1, zz0, zz1):
        if s1 - s0 < 1e-4 or zz1 - zz0 < 1e-4: return
        if axis == 'x': box(name, s0, c0, zz0, s1, c1, zz1, mat)
        else: box(name, c0, s0, zz0, c1, s1, zz1, mat)
    cur = a0
    for h0, h1, hz0, hz1 in sorted(holes):
        piece(cur, h0, z0, z1); piece(h0, h1, z0, hz0); piece(h0, h1, hz1, z1); cur = h1
    piece(cur, a1, z0, z1)

def window(name, axis, c, a0, a1, z0, z1, cols, rows, fw=0.07, mw=0.035, depth=0.08, transom=None):
    """Black-framed grid window in plane axis-coord c (centre of frame depth)."""
    def bar(s0, s1, zz0, zz1, d=depth):
        if axis == 'x': box(name, s0, c - d / 2, zz0, s1, c + d / 2, zz1, 'black')
        else: box(name, c - d / 2, s0, zz0, c + d / 2, s1, zz1, 'black')
    bar(a0, a1, z0, z0 + fw); bar(a0, a1, z1 - fw, z1); bar(a0, a0 + fw, z0, z1); bar(a1 - fw, a1, z0, z1)
    for i in range(1, cols):
        s = a0 + (a1 - a0) * i / cols; bar(s - mw / 2, s + mw / 2, z0, z1, depth * 0.8)
    for j in range(1, rows):
        z = z0 + (z1 - z0) * j / rows; bar(a0, a1, z - mw / 2, z + mw / 2, depth * 0.8)
    if transom:
        bar(a0, a1, transom - fw / 2, transom + fw / 2)
    if axis == 'x': box(name + '_glass', a0, c - 0.004, z0, a1, c + 0.004, z1, 'glass')
    else: box(name + '_glass', c - 0.004, a0, z0, c + 0.004, a1, z1, 'glass')

def displaced(o, strength, scale, tex_type='CLOUDS'):
    t = bpy.data.textures.new(o.name + '_t', tex_type); t.noise_scale = scale
    m = o.modifiers.new('disp', 'DISPLACE'); m.texture = t; m.strength = strength; m.texture_coords = 'GLOBAL'
    return o

# ------------------------------------------------------------------ foliage: real leaf geometry instanced on emitters
from mathutils import Matrix
def leaf_mesh(name, length, width, curl=0.25, mat='leafinst'):
    """One leaf: a pointed ellipse, cupped along its midrib and arched along its length. Origin at the stem."""
    bm = bmesh.new(); rows = []
    nu, nv = 7, 5
    for i in range(nu):
        t = i / (nu - 1); w = width * math.sin(math.pi * min(1, t * 1.08)) ** 0.8 * 0.5
        row = []
        for j in range(nv):
            u = (j / (nv - 1)) * 2 - 1
            z = curl * width * u * u - 0.12 * length * (t - 0.4) ** 2
            row.append(bm.verts.new((u * w, t * length, z)))
        rows.append(row)
    for i in range(nu - 1):
        for j in range(nv - 1):
            bm.faces.new([rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]])
    o = mesh_obj(name, bm, mat, smooth=True); o.hide_render = False
    o.location = (0, 0, -500); return o     # parked far below the scene, used only as an instance

def foliage(emitter, leaf, count, size, rand=0.4, seed=1):
    ps = emitter.modifiers.new('leaves', 'PARTICLE_SYSTEM').particle_system
    ps.seed = seed; st = ps.settings
    st.type = 'HAIR'; st.count = count; st.hair_length = 1.0; st.use_advanced_hair = True
    st.emit_from = 'FACE'; st.distribution = 'RAND'; st.use_emit_random = True; st.hair_step = 2; st.display_step = 1; st.render_step = 1
    st.render_type = 'OBJECT'; st.instance_object = leaf; st.particle_size = size; st.size_random = rand
    st.use_rotations = True; st.rotation_mode = 'NOR'; st.rotation_factor_random = 0.45; st.phase_factor_random = 2.0
    st.use_rotation_instance = False
    return ps

def limb(p0, p1, r0, r1, mat='bark'):
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=r0, radius2=r1, depth=d.length)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, d.length / 2))
    q = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_matrix()
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=q); bmesh.ops.translate(bm, verts=bm.verts, vec=p0)
    return mesh_obj('limb', bm, mat, smooth=True)

# ------------------------------------------------------------------ house shell
H2 = 6.4          # eave height (two storeys)
CI = 6.1          # double-height ceiling
C1 = 3.3          # first-floor ceiling (kitchen, front rooms)
T = 0.3

# front wall y in [0, 0.3]: entry door + transom, two windows per floor
front_holes = [(-1.0, 1.0, 0.0, 5.6), (-6.3, -4.1, 0.6, 2.8), (4.1, 6.3, 0.6, 2.8)]
front_up = [(-6.2, -4.2, 3.9, 5.6), (4.2, 6.2, 3.9, 5.6)]
for nm, c0, c1, mat in [('fw_ext', 0.0, 0.25, 'plaster_ext'), ('fw_int', 0.25, 0.3, 'plaster_int')]:
    holes = front_holes + front_up
    # merge same-x holes: the lower and upper windows are stacked, handle by building two bands
    wall(nm + 'a', 'x', c0, c1, -8, 8, 0, 3.3, mat, [h for h in front_holes if True and h[3] <= 3.3] + [(-1.0, 1.0, 0.0, 3.3 + 0.0001)])
    wall(nm + 'b', 'x', c0, c1, -8, 8, 3.3, H2, mat, [(h[0], h[1], h[2], h[3]) for h in front_up] + [(-1.0, 1.0, 3.3 - 0.0001, 5.6)])
window('win_front_door', 'x', 0.12, -1.0, 1.0, 0.0, 2.85, 2, 1, fw=0.08, mw=0.06)
window('win_front_transom', 'x', 0.12, -1.0, 1.0, 2.85, 5.6, 3, 3)
for x0, x1 in [(-6.3, -4.1), (4.1, 6.3)]: window('win_f1', 'x', 0.12, x0, x1, 0.6, 2.8, 3, 2)
for x0, x1 in [(-6.2, -4.2), (4.2, 6.2)]: window('win_f2', 'x', 0.12, x0, x1, 3.9, 5.6, 3, 2)

# back wall y in [12.7, 13]: great-room window wall, kitchen window
back_lo = [(-6.6, 1.6, 0.0, 3.0001), (3.8, 6.4, 1.1, 2.6)]
back_hi = [(-6.6, 1.6, 2.9999, 5.7), (3.8, 6.4, 3.9, 5.6)]
for nm, c0, c1, mat in [('bw_int', 12.7, 12.75, 'plaster_int'), ('bw_ext', 12.75, 13.0, 'plaster_ext')]:
    wall(nm + 'a', 'x', c0, c1, -8, 8, 0, 3.0, mat, [(a, b, z0, min(z1, 3.0) + 0.0001) for a, b, z0, z1 in back_lo])
    wall(nm + 'b', 'x', c0, c1, -8, 8, 3.0, H2, mat, [(a, b, max(z0, 3.0) - 0.0001, z1) for a, b, z0, z1 in back_hi])
window('win_back_great', 'x', 12.88, -6.6, 1.6, 0.0, 5.7, 6, 3, transom=3.0)
window('win_back_kitchen', 'x', 12.88, 3.8, 6.4, 1.1, 2.6, 3, 1)
window('win_back_up', 'x', 12.88, 3.8, 6.4, 3.9, 5.6, 3, 2)

# side walls
west = [(5.0, 6.3, 0.4, 5.5), (10.9, 12.2, 0.4, 5.5)]
for nm, c0, c1, mat in [('ww_ext', -8.0, -7.75, 'plaster_ext'), ('ww_int', -7.75, -7.7, 'plaster_int')]:
    wall(nm, 'y', c0, c1, 0, 13, 0, H2, mat, west)
for y0, y1 in [(5.0, 6.3), (10.9, 12.2)]: window('win_w', 'y', -7.87, y0, y1, 0.4, 5.5, 2, 4)
east = [(1.4, 3.4, 0.6, 2.8), (1.4, 3.4, 3.9001, 5.6)]
for nm, c0, c1, mat in [('ew_int', 7.7, 7.75, 'plaster_int'), ('ew_ext', 7.75, 8.0, 'plaster_ext')]:
    wall(nm + 'a', 'y', c0, c1, 0, 13, 0, 3.3, mat, [east[0]])
    wall(nm + 'b', 'y', c0, c1, 0, 13, 3.3, H2, mat, [(1.4, 3.4, 3.9, 5.6)])
window('win_e1', 'y', 7.87, 1.4, 3.4, 0.6, 2.8, 3, 2); window('win_e2', 'y', 7.87, 1.4, 3.4, 3.9, 5.6, 3, 2)

# interior walls
wall('iw_front', 'x', 4.8, 5.0, -7.7, 7.7, 0, CI, 'plaster_int', [(-1.9, 1.9, 0.0, 3.6)])
wall('iw_foyer_l', 'y', -2.4, -2.2, 0.3, 4.8, 0, CI, 'plaster_int')
wall('iw_foyer_r', 'y', 2.2, 2.4, 0.3, 4.8, 0, CI, 'plaster_int')
wall('iw_kitchen', 'y', 2.6, 2.9, 5.0, 12.7, 0, CI, 'plaster_int', [(6.2, 11.2, 0.0, 3.0)])
# cased-opening trim
for nm, a in [('trim', 0)]:
    box('trim_head', -2.0, 4.75, 3.6, 2.0, 5.05, 3.75, 'white_lacquer')
    box('trim_l', -2.0, 4.75, 0, -1.9, 5.05, 3.75, 'white_lacquer'); box('trim_r', 1.9, 4.75, 0, 2.0, 5.05, 3.75, 'white_lacquer')

# floors and ceilings
box('floor', -7.7, 0.3, -0.1, 7.7, 12.7, 0.0, 'floor')
box('ceil_main', -7.7, 0.3, CI, 7.7, 12.7, CI + 0.3, 'ceiling')
box('ceil_kitchen', 2.9, 5.0, C1, 7.7, 12.7, C1 + 0.3, 'ceiling')
box('ceil_fl', -7.7, 0.3, C1, -2.4, 4.8, C1 + 0.3, 'ceiling'); box('ceil_fr', 2.4, 0.3, C1, 7.7, 4.8, C1 + 0.3, 'ceiling')
# baseboards
for x0, y0, x1, y1 in [(-7.7, 12.6, 2.6, 12.7), (-7.7, 5.0, -7.6, 12.7), (-7.7, 5.0, -1.9, 5.1), (1.9, 5.0, 2.6, 5.1),
                       (-2.2, 0.3, -2.1, 4.8), (2.1, 0.3, 2.2, 4.8), (-2.2, 0.3, -1.0, 0.4), (1.0, 0.3, 2.2, 0.4)]:
    box('base', x0, y0, 0, x1, y1, 0.14, 'plaster_int')

# foyer wall panel mouldings
def panels(axis, c, a0, a1, z0, z1, n, inward):
    w = (a1 - a0) / n
    for i in range(n):
        s0 = a0 + i * w + 0.18; s1 = a0 + (i + 1) * w - 0.18
        for (p0, p1, q0, q1) in [(s0 + 0.03, s1 - 0.03, z0, z0 + 0.03), (s0 + 0.03, s1 - 0.03, z1 - 0.03, z1), (s0, s0 + 0.03, z0, z1), (s1 - 0.03, s1, z0, z1)]:
            if axis == 'y': box('mould', c, p0, q0, c + 0.02 * inward, p1, q1, 'plaster_int')
            else: box('mould', p0, c, q0, p1, c + 0.02 * inward, q1, 'plaster_int')
for c, inw in [(-2.2, 1), (2.2, -1)]:
    panels('y', c, 0.3, 4.8, 0.3, 1.0, 3, inw); panels('y', c, 0.3, 4.8, 1.25, 3.0, 3, inw); panels('y', c, 0.3, 4.8, 3.3, 5.7, 3, inw)
panels('x', 4.8, -7.7, -2.4, 1.2, 4.6, 3, -1); panels('x', 4.8, -7.7, -2.4, 0.3, 0.95, 3, -1)

# ------------------------------------------------------------------ exterior architecture
# limestone entry surround, projecting
box('entry_l', -2.7, -0.6, 0, -1.2, 0.0, 7.0, 'stone_ext', bevel=0.01)
box('entry_r', 1.2, -0.6, 0, 2.7, 0.0, 7.0, 'stone_ext', bevel=0.01)
box('entry_head', -2.7, -0.6, 5.9, 2.7, 0.0, 7.0, 'stone_ext', bevel=0.01)
box('entry_cap', -2.85, -0.75, 7.0, 2.85, 0.1, 7.18, 'stone_ext', bevel=0.01)
box('entry_soffit_l', -1.2, -0.6, 5.85, 1.2, 0.0, 5.9, 'stone_ext')
box('step1', -2.0, -1.5, -0.02, 2.0, 0.0, 0.16, 'concrete', bevel=0.01)
box('step0', -2.4, -2.1, -0.02, 2.4, -1.5, 0.0, 'concrete')
# horizontal band between floors, cornice
for nm, y0, y1 in [('band', -0.08, 0.0)]:
    box('band_l', -8.08, -0.08, 3.3, -2.7, 0.0, 3.45, 'stone_ext'); box('band_r', 2.7, -0.08, 3.3, 8.08, 0.0, 3.45, 'stone_ext')
# sconces at the door
for x in (-1.75, 1.75):
    box('sconce_back', x - 0.08, -0.65, 2.3, x + 0.08, -0.6, 2.9, 'black')
    box('sconce_cage', x - 0.11, -0.86, 2.25, x + 0.11, -0.64, 2.95, 'black')
    box('sconce_glow', x - 0.09, -0.84, 2.3, x + 0.09, -0.66, 2.9, 'lamp_soft')
for x in (-1.75, 1.75):
    pl = bpy.data.lights.new('sconce_pt', 'POINT'); pl.energy = 9; pl.color = (1.0, 0.75, 0.48); pl.shadow_soft_size = 0.05
    po = bpy.data.objects.new('sconce_pt', pl); po.location = (x, -0.75, 2.6); col.objects.link(po)
box('threshold', -1.15, -0.05, 0.0, 1.15, 0.3, 0.03, 'stone_ext')
for x in (-1.0, 1.0): box('door_jamb', x - 0.06, -0.02, 0, x + 0.06, 0.26, 2.95, 'black')
box('door_head', -1.06, -0.02, 2.85, 1.06, 0.26, 2.95, 'black')
# door handles
for x in (-0.12, 0.12): box('handle', x - 0.015, -0.02, 0.8, x + 0.015, 0.0, 1.9, 'brass')

def hip_roof(name, x0, y0, x1, y1, z, pitch=math.radians(34)):
    bm = bmesh.new(); w = x1 - x0; d = y1 - y0
    if w >= d:
        h = d / 2 * math.tan(pitch); r0 = (x0 + d / 2, (y0 + y1) / 2, z + h); r1 = (x1 - d / 2, (y0 + y1) / 2, z + h)
    else:
        h = w / 2 * math.tan(pitch); r0 = ((x0 + x1) / 2, y0 + w / 2, z + h); r1 = ((x0 + x1) / 2, y1 - w / 2, z + h)
    a, b, c_, d_ = [bm.verts.new(p) for p in [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)]]
    p, q = bm.verts.new(r0), bm.verts.new(r1)
    if w >= d:
        bm.faces.new([a, b, q, p]); bm.faces.new([b, c_, q]); bm.faces.new([c_, d_, p, q]); bm.faces.new([d_, a, p])
    else:
        bm.faces.new([a, b, p]); bm.faces.new([b, c_, q, p]); bm.faces.new([c_, d_, q]); bm.faces.new([d_, a, p, q])
    bm.faces.new([a, d_, c_, b])
    o = mesh_obj(name, bm, 'roof'); s = o.modifiers.new('sol', 'SOLIDIFY'); s.thickness = 0.12
    box(name + '_fascia', x0, y0, z - 0.28, x1, y0 + 0.06, z, 'black'); box(name + '_fascia', x0, y1 - 0.06, z - 0.28, x1, y1, z, 'black')
    box(name + '_fascia', x0, y0, z - 0.28, x0 + 0.06, y1, z, 'black'); box(name + '_fascia', x1 - 0.06, y0, z - 0.28, x1, y1, z, 'black')
    for a0, b0, a1, b1 in [(x0, y0, x1, y0 + 0.7), (x0, y1 - 0.7, x1, y1), (x0, y0, x0 + 0.7, y1), (x1 - 0.7, y0, x1, y1)]:
        box(name + '_soffit', a0, b0, z - 0.3, a1, b1, z - 0.29, 'white_lacquer')
hip_roof('roof_main', -8.6, -0.6, 8.6, 13.6, H2)
# garage wing
for nm, c0, c1, mat in [('gw', 1.5, 1.75, 'plaster_ext')]:
    wall('gar_front', 'x', 1.5, 1.75, 8.0, 14.5, 0, 3.6, 'plaster_ext', [(8.7, 11.1, 0, 2.5), (11.5, 13.9, 0, 2.5)])
box('gar_side', 14.25, 1.5, 0, 14.5, 13.0, 3.6, 'plaster_ext'); box('gar_back', 8.0, 12.75, 0, 14.5, 13.0, 3.6, 'plaster_ext')
box('gar_in', 8.0, 1.75, 0, 14.25, 12.75, 0.02, 'concrete'); box('gar_ceil', 8.0, 1.5, 3.3, 14.5, 13.0, 3.6, 'ceiling')
for x0, x1 in [(8.7, 11.1), (11.5, 13.9)]:
    box('gdoor', x0, 1.6, 0, x1, 1.68, 2.5, 'black_matte')
    for k in range(4):
        z = 0.62 * k; box('gdoor_groove', x0 + 0.05, 1.585, z + 0.6, x1 - 0.05, 1.6, z + 0.62, 'black')
    window('gdoor_win', 'x', 1.58, x0 + 0.1, x1 - 0.1, 1.95, 2.35, 6, 1, fw=0.03, mw=0.025, depth=0.03)
for x in (8.45, 11.3, 14.15):
    box('gsconce', x - 0.07, 1.42, 2.6, x + 0.07, 1.5, 3.05, 'black'); box('gsconce_l', x - 0.05, 1.4, 2.65, x + 0.05, 1.43, 3.0, 'lamp_soft')
hip_roof('roof_garage', 7.9, 0.9, 15.1, 13.6, 3.6)

# ------------------------------------------------------------------ great room furniture
# fireplace wall
box('chimney', -7.7, 7.1, 0, -7.25, 10.1, CI, 'plaster_int')
box('firebox', -7.27, 7.6, 0.35, -7.22, 9.6, 0.95, 'black_matte')
box('flame', -7.265, 7.7, 0.42, -7.235, 9.5, 0.5, 'fire')
box('hearth', -7.25, 7.1, 0.0, -6.95, 10.1, 0.32, 'marble', bevel=0.006)
box('art_frame', -7.26, 7.85, 2.0, -7.2, 9.35, 3.35, 'oak')
box('art', -7.205, 7.9, 2.05, -7.19, 9.3, 3.3, 'art')
# rug, sofa, chairs, coffee table
box('rug', -7.0, 6.3, 0.0, -2.6, 10.9, 0.012, 'rug', bevel=0.005)
def sofa(x0, y0, x1, y1, face):   # back on +x side when face == -1
    box('sofa_base', x0, y0, 0.08, x1, y1, 0.42, 'boucle', bevel=0.06, seg=4)
    if face < 0: box('sofa_back', x1 - 0.25, y0, 0.3, x1, y1, 0.85, 'boucle', bevel=0.1, seg=5)
    n = 3; w = (y1 - y0 - 0.4) / n
    for i in range(n):
        box('sofa_cush', x0 + 0.04, y0 + 0.2 + i * w + 0.01, 0.4, x1 - 0.28, y0 + 0.2 + (i + 1) * w - 0.01, 0.58, 'boucle', bevel=0.07, seg=5)
    box('sofa_arm', x0, y0, 0.3, x1, y0 + 0.22, 0.68, 'boucle', bevel=0.1, seg=5); box('sofa_arm', x0, y1 - 0.22, 0.3, x1, y1, 0.68, 'boucle', bevel=0.1, seg=5)
    for yy in (y0 + 0.4, (y0 + y1) / 2 - 0.3, (y0 + y1) / 2 + 0.3, y1 - 0.4):
        box('pillow', x1 - 0.42, yy - 0.25, 0.55, x1 - 0.26, yy + 0.25, 0.98, 'rug', bevel=0.07, seg=4)
sofa(-3.9, 7.0, -2.9, 10.2, -1)
for yy in (7.4, 9.8):
    cyl('chair_base', -6.2, yy, 0.0, 0.42, 0.46, 'boucle_dark', bevel=0.12)
    cyl('chair_seat', -6.2, yy, 0.4, 0.5, 0.4, 'boucle_dark', bevel=0.04)
    o = torus('chair_back', (-6.2, yy, 0.62), 0.38, 0.14, 'boucle_dark'); o.scale = (1, 1, 1.4)
cyl('ctable', -5.0, 8.6, 0.0, 0.38, 0.55, 'travertine', bevel=0.02)
cyl('ctable_top', -5.0, 8.6, 0.38, 0.42, 0.6, 'travertine', bevel=0.015)
cyl('vase', -5.1, 8.5, 0.42, 0.7, 0.09, 'ceramic_dark', r_top=0.06)
for i, (dx, dy) in enumerate([(0.15, 0.12), (0.22, -0.05)]):
    box('book', -5.0 + dx - 0.15, 8.6 + dy - 0.11, 0.42 + i * 0.035, -5.0 + dx + 0.15, 8.6 + dy + 0.11, 0.455 + i * 0.035, 'ceramic' if i else 'walnut')
# side table + lamp by the sofa
cyl('stable', -3.4, 10.7, 0, 0.55, 0.25, 'walnut', bevel=0.01)
cyl('lamp_base', -3.4, 10.7, 0.55, 0.95, 0.07, 'ceramic', r_top=0.05)
cyl('lamp_shade', -3.4, 10.7, 0.95, 1.25, 0.22, 'lamp_soft', r_top=0.17)
# ring chandelier
torus('ring', (-5.0, 8.6, 4.0), 0.95, 0.04, 'black')
torus('ring_glow', (-5.0, 8.6, 3.955), 0.95, 0.018, 'lamp')
for a in (0, 2.09, 4.19):
    cyl('cable', -5.0 + 0.95 * math.cos(a), 8.6 + 0.95 * math.sin(a), 4.0, CI, 0.004, 'black', seg=8)
# olive tree in a planter by the windows
cyl('planter', 1.6, 12.0, 0, 0.55, 0.32, 'ceramic_dark', r_top=0.36, bevel=0.02)
cyl('soil', 1.6, 12.0, 0.5, 0.53, 0.33, 'soil')
OLIVE = leaf_mesh('olive_leaf', 0.075, 0.016, curl=0.4)
limb((1.6, 12.0, 0.5), (1.62, 12.02, 1.35), 0.045, 0.03)
for k, (dx, dy, dz) in enumerate([(-0.35, 0.1, 0.55), (0.3, -0.15, 0.6), (0.05, 0.3, 0.75), (-0.1, -0.3, 0.45), (0.35, 0.25, 0.35), (-0.3, -0.05, 0.85)]):
    tip = (1.62 + dx, 12.02 + dy, 1.35 + dz)
    limb((1.62, 12.02, 1.25 + 0.05 * k), tip, 0.022, 0.008)
    em = sphere('olive_cluster', tip, random.uniform(0.17, 0.24), None, sub=2, scale=(1.2, 1.2, 0.8))
    displaced(em, 0.08, 0.1)
    em.show_instancer_for_render = False
    foliage(em, OLIVE, 520, 1.0, 0.35, seed=k + 3)
# recessed cans
for x, y in [(-1.0, 1.4), (1.0, 1.4), (-1.0, 3.6), (1.0, 3.6)]:
    cyl('can', x, y, CI - 0.002, CI, 0.06, 'can', seg=24)
for x in (-6.2, -3.8, -1.4):
    for y in (6.0, 11.6):
        cyl('can', x, y, CI - 0.002, CI, 0.06, 'can', seg=24)

# ------------------------------------------------------------------ foyer
box('console', -2.2, 1.6, 0.0, -1.8, 3.2, 0.82, 'walnut', bevel=0.01)
box('console_in', -2.18, 1.65, 0.12, -1.85, 3.15, 0.7, 'black_matte')
for nm, r, x0, x1, mt in [('mirror_frame', 0.6, -2.2, -2.17, 'brass'), ('mirror', 0.56, -2.2, -2.165, 'mirror')]:
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=72, radius1=r, radius2=r, depth=x1 - x0)
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=__import__('mathutils').Matrix.Rotation(math.pi / 2, 3, 'Y'))
    bmesh.ops.translate(bm, verts=bm.verts, vec=((x0 + x1) / 2, 2.4, 1.75)); mesh_obj(nm, bm, mt, smooth=True)
cyl('fvase', -2.0, 2.0, 0.82, 1.2, 0.1, 'ceramic', r_top=0.07)
cyl('fbowl', -2.0, 2.85, 0.82, 0.9, 0.16, 'ceramic_dark', r_top=0.18)
# lantern pendant
lx, ly, lz = 0.0, 2.5, 3.7
for sx in (-1, 1):
    for sy in (-1, 1):
        box('lant_post', lx + sx * 0.3 - 0.015, ly + sy * 0.3 - 0.015, lz, lx + sx * 0.3 + 0.015, ly + sy * 0.3 + 0.015, lz + 0.9, 'black')
box('lant_top', lx - 0.33, ly - 0.33, lz + 0.88, lx + 0.33, ly + 0.33, lz + 0.92, 'black')
box('lant_bot', lx - 0.33, ly - 0.33, lz - 0.02, lx + 0.33, ly + 0.33, lz + 0.02, 'black')
cyl('lant_bulb', lx, ly, lz + 0.3, lz + 0.55, 0.05, 'lamp', seg=16)
cyl('lant_cable', lx, ly, lz + 0.92, CI, 0.006, 'black', seg=8)
for x0, y0, x1, y1 in [(-0.3, -0.3, 0.3, -0.29), (-0.3, 0.29, 0.3, 0.3), (-0.3, -0.3, -0.29, 0.3), (0.29, -0.3, 0.3, 0.3)]:
    box('lant_glass', lx + x0, ly + y0, lz + 0.02, lx + x1, ly + y1, lz + 0.88, 'glass')

# ------------------------------------------------------------------ kitchen
# tall oak wall (east), door panels with shadow gaps and brass pulls
box('tall_carcass', 7.15, 5.0, 0, 7.7, 12.7, C1, 'oak')
y = 5.05; i = 0
while y < 12.6:
    w = 0.6 if not (9.55 < y < 10.9) else 0
    if 9.55 < y < 10.9:      # open niche with shelves
        box('niche_back', 7.12, 9.6, 1.0, 7.15, 10.8, 2.35, 'marble')
        for z in (1.0, 1.45, 1.9): box('shelf', 6.75, 9.6, z, 7.15, 10.8, z + 0.035, 'oak')
        box('niche_top', 6.75, 9.6, 2.35, 7.15, 10.8, C1, 'oak'); box('niche_bot', 6.75, 9.6, 0.1, 7.15, 10.8, 1.0, 'oak')
        cyl('niche_vase', 6.95, 9.95, 1.035, 1.35, 0.08, 'ceramic', r_top=0.05); cyl('niche_vase', 6.95, 10.4, 1.035, 1.25, 0.1, 'ceramic_dark', r_top=0.09)
        cyl('niche_bowl', 6.95, 10.2, 1.485, 1.56, 0.15, 'ceramic', r_top=0.17)
        y = 10.95; continue
    box('tall_door', 6.75, y, 0.1, 7.15, y + 0.596, C1 - 0.02, 'oak')
    if i % 2 == 0: box('pull', 6.71, y + 0.56, 0.9, 6.75, y + 0.58, 1.6, 'brass')
    else: box('pull', 6.71, y + 0.02, 0.9, 6.75, y + 0.04, 1.6, 'brass')
    y += 0.6; i += 1
box('toe', 6.8, 5.0, 0, 7.15, 12.7, 0.1, 'black_matte')
# back run under the window
box('run_base', 2.9, 12.1, 0.1, 6.75, 12.7, 0.88, 'oak'); box('run_toe', 2.9, 12.15, 0, 6.75, 12.7, 0.1, 'black_matte')
for k in range(6):
    yy = 2.9 + k * 0.64; box('run_gap', yy, 12.095, 0.12, yy + 0.006, 12.1, 0.86, 'black_matte')
box('run_top', 2.9, 12.05, 0.88, 6.75, 12.7, 0.92, 'marble', bevel=0.004)
box('splash', 2.9, 12.68, 0.92, 6.75, 12.7, 1.1, 'marble')
box('sink', 4.75, 12.2, 0.8, 5.45, 12.6, 0.921, 'black_matte')
cyl('faucet', 5.1, 12.62, 0.92, 1.3, 0.016, 'brass', seg=16)
box('faucet_arm', 5.085, 12.38, 1.27, 5.115, 12.64, 1.3, 'brass')
# island with waterfall marble
box('island_top', 4.55, 7.66, 0.88, 5.75, 10.54, 0.94, 'marble')
box('island_fall', 4.55, 7.6, 0.0, 5.75, 7.66, 0.94, 'marble')
box('island_fall', 4.55, 10.54, 0.0, 5.75, 10.6, 0.94, 'marble')
box('island_base', 4.95, 7.66, 0.08, 5.7, 10.54, 0.88, 'oak')
box('island_toe', 5.0, 7.66, 0.0, 5.65, 10.54, 0.08, 'black_matte')
for yy in (8.3, 9.1, 9.9):
    box('stool_seat', 4.05, yy - 0.22, 0.62, 4.45, yy + 0.22, 0.72, 'boucle', bevel=0.04, seg=4)
    box('stool_back', 3.98, yy - 0.22, 0.72, 4.06, yy + 0.22, 1.02, 'boucle', bevel=0.035, seg=4)
    for dx in (4.08, 4.42):
        for dy in (-0.19, 0.19): box('stool_leg', dx - 0.012, yy + dy - 0.012, 0, dx + 0.012, yy + dy + 0.012, 0.62, 'black')
    box('stool_ring', 4.08, yy - 0.19, 0.25, 4.42, yy + 0.19, 0.27, 'black')
for yy in (8.4, 9.8):     # dome pendants
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=0.24)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -0.001], context='VERTS')
    bmesh.ops.translate(bm, verts=bm.verts, vec=(5.15, yy, 2.05)); o = mesh_obj('pend', bm, 'white_lacquer', smooth=True)
    s = o.modifiers.new('sol', 'SOLIDIFY'); s.thickness = 0.008
    cyl('pend_bulb', 5.15, yy, 2.02, 2.06, 0.14, 'lamp', seg=32)
    cyl('pend_cable', 5.15, yy, 2.29, C1, 0.004, 'black', seg=8)
# dining
box('dtable', 3.7, 5.45, 0.72, 6.1, 6.45, 0.77, 'walnut', bevel=0.006)
for xx in (3.85, 5.95):
    box('dleg', xx - 0.05, 5.55, 0, xx + 0.05, 6.35, 0.72, 'walnut')
for xx in (4.2, 4.9, 5.6):
    for yy, face in ((5.15, -1), (6.75, 1)):
        box('dchair_seat', xx - 0.24, yy - 0.22, 0.42, xx + 0.24, yy + 0.22, 0.5, 'boucle', bevel=0.04, seg=4)
        yb = yy + face * 0.2
        box('dchair_back', xx - 0.24, yb - 0.04, 0.5, xx + 0.24, yb + 0.04, 0.88, 'boucle', bevel=0.035, seg=4)
        for dx in (-0.2, 0.2):
            for dy in (-0.18, 0.18): box('dchair_leg', xx + dx - 0.012, yy + dy - 0.012, 0, xx + dx + 0.012, yy + dy + 0.012, 0.42, 'walnut')
cyl('dvase', 4.9, 5.95, 0.77, 0.9, 0.18, 'ceramic', r_top=0.2)
box('linear', 3.9, 5.92, 1.95, 5.9, 5.98, 1.98, 'brass')
for k in range(9):
    xx = 4.0 + k * 0.225
    cyl('lin_stem', xx, 5.95, 1.86, 1.95, 0.006, 'brass', seg=8)
    sphere('lin_bulb', (xx, 5.95, 1.84), 0.03, 'lamp', sub=2)
for xx in (4.2, 5.6): cyl('lin_cable', xx, 5.95, 1.98, C1, 0.003, 'black', seg=6)
for x in (3.6, 6.2):
    for y in (7.2, 11.0): cyl('can', x, y, C1 - 0.002, C1, 0.05, 'can', seg=24)

# ------------------------------------------------------------------ landscape
ground = box('ground', -300, -300, -0.2, 300, 300, -0.02, 'lawn')
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=1)
for v in bm.verts: v.co = Vector((v.co.x * 36 + 3, v.co.y * 42 + 3, -0.012))     # front yard to the back fence
lawn = mesh_obj('lawn_hair', bm, 'lawn')
box('drive', 8.4, -40, -0.02, 14.3, 1.6, 0.0, 'concrete')
box('walk', -0.8, -40, -0.02, 0.8, -2.1, 0.0, 'concrete')
box('road', -300, -46, -0.03, 300, -40, -0.005, 'asphalt')
for yy in range(-38, 0, 3): box('joint', 8.4, yy, -0.004, 14.3, yy + 0.012, 0.0005, 'black_matte'); box('joint', -0.8, yy, -0.004, 0.8, yy + 0.012, 0.0005, 'black_matte')
box('patio', -6.8, 13.0, -0.02, 1.8, 16.2, 0.03, 'concrete')
# mown grass: short blades, colour varied per blade, light and dark mowing stripes 1.6 m wide
gm = pmat('grass', (0.1, 0.22, 0.05), rough=0.55)
gnt = gm.node_tree; GN = gnt.nodes; GL = gnt.links.new; gb = GN['Principled BSDF']
hi = GN.new('ShaderNodeHairInfo'); rr = GN.new('ShaderNodeValToRGB')
rr.color_ramp.elements[0].color = (0.13, 0.29, 0.06, 1); rr.color_ramp.elements[1].color = (0.3, 0.45, 0.1, 1)
y1 = rr.color_ramp.elements.new(0.9); y1.color = (0.3, 0.36, 0.12, 1)
GL(hi.outputs['Random'], rr.inputs[0])
tcg = GN.new('ShaderNodeTexCoord'); sg = GN.new('ShaderNodeSeparateXYZ'); GL(tcg.outputs['Object'], sg.inputs[0])
sw = GN.new('ShaderNodeMath'); sw.operation = 'SINE'; sm = GN.new('ShaderNodeMath'); sm.operation = 'MULTIPLY'; sm.inputs[1].default_value = math.pi / 1.6
GL(sg.outputs['X'], sm.inputs[0]); GL(sm.outputs[0], sw.inputs[0])
sgn = GN.new('ShaderNodeMapRange'); sgn.inputs[1].default_value = -0.15; sgn.inputs[2].default_value = 0.15; sgn.inputs[3].default_value = 0.94; sgn.inputs[4].default_value = 1.05
GL(sw.outputs[0], sgn.inputs[0])
stm = GN.new('ShaderNodeMix'); stm.data_type = 'RGBA'; stm.blend_type = 'MULTIPLY'; stm.inputs['Factor'].default_value = 1
GL(rr.outputs[0], stm.inputs[6]); GL(sgn.outputs[0], stm.inputs[7])
root = GN.new('ShaderNodeMapRange'); root.inputs[3].default_value = 0.7; root.inputs[4].default_value = 1.05; GL(hi.outputs['Intercept'], root.inputs[0])
rm = GN.new('ShaderNodeMix'); rm.data_type = 'RGBA'; rm.blend_type = 'MULTIPLY'; rm.inputs['Factor'].default_value = 1
GL(stm.outputs[2], rm.inputs[6]); GL(root.outputs[0], rm.inputs[7]); GL(rm.outputs[2], gb.inputs['Base Color'])
gb.inputs['Subsurface Weight'].default_value = 0.0
lawn.data.materials.append(gm)
# the soil-level lawn texture carries the same stripes so gaps between blades don't break them
lm = MATS['lawn']; ln = lm.node_tree.nodes; lbsdf = ln['Principled BSDF']; lcol = lbsdf.inputs['Base Color'].links[0].from_socket
tcl = ln.new('ShaderNodeTexCoord'); sl = ln.new('ShaderNodeSeparateXYZ'); lm.node_tree.links.new(tcl.outputs['Object'], sl.inputs[0])
sl2 = ln.new('ShaderNodeMath'); sl2.operation = 'MULTIPLY'; sl2.inputs[1].default_value = math.pi / 1.6; lm.node_tree.links.new(sl.outputs['X'], sl2.inputs[0])
sl3 = ln.new('ShaderNodeMath'); sl3.operation = 'SINE'; lm.node_tree.links.new(sl2.outputs[0], sl3.inputs[0])
sl4 = ln.new('ShaderNodeMapRange'); sl4.inputs[1].default_value = -0.15; sl4.inputs[2].default_value = 0.15; sl4.inputs[3].default_value = 0.93; sl4.inputs[4].default_value = 1.04
lm.node_tree.links.new(sl3.outputs[0], sl4.inputs[0])
far = ln.new('ShaderNodeTexNoise'); far.inputs['Scale'].default_value = 0.04; far.inputs['Detail'].default_value = 3; lm.node_tree.links.new(tcl.outputs['Object'], far.inputs[0])
fr2 = ln.new('ShaderNodeMapRange'); fr2.inputs[3].default_value = 0.75; fr2.inputs[4].default_value = 1.15; lm.node_tree.links.new(far.outputs['Fac'], fr2.inputs[0])
lmul = ln.new('ShaderNodeMath'); lmul.operation = 'MULTIPLY'; lm.node_tree.links.new(sl4.outputs[0], lmul.inputs[0]); lm.node_tree.links.new(fr2.outputs[0], lmul.inputs[1])
lmix = ln.new('ShaderNodeMix'); lmix.data_type = 'RGBA'; lmix.blend_type = 'MULTIPLY'; lmix.inputs['Factor'].default_value = 1
lm.node_tree.links.new(lcol, lmix.inputs[6]); lm.node_tree.links.new(lmul.outputs[0], lmix.inputs[7]); lm.node_tree.links.new(lmix.outputs[2], lbsdf.inputs['Base Color'])
ps_mod = lawn.modifiers.new('grass', 'PARTICLE_SYSTEM'); ps = ps_mod.particle_system.settings
ps.type = 'HAIR'; ps.count = 380000; ps.hair_length = 0.042; ps.material = 2; ps.use_advanced_hair = False
ps.emit_from = 'FACE'; ps.use_emit_random = True; ps.distribution = 'RAND'
ps.child_type = 'INTERPOLATED'; ps.rendered_child_count = 4; ps.child_length = 0.85; ps.child_length_threshold = 0.3
ps.roughness_1 = 0.12; ps.roughness_1_size = 1.0; ps.roughness_2 = 0.03; ps.roughness_endpoint = 0.035
ps.root_radius = 1.0; ps.tip_radius = 0.0; ps.radius_scale = 0.0028; ps.display_step = 2; ps.render_step = 2
ps.child_parting_factor = 0.0; ps.clump_factor = 0.0

# keep hair off the paving, the house and the patio
for nm, x0, y0, x1, y1 in [('cut_drive', 8.35, -60, 14.35, 2.0), ('cut_walk', -0.85, -60, 0.85, 2.0), ('cut_house', -8.0, 0.0, 14.5, 13.0),
                           ('cut_steps', -2.5, -2.2, 2.5, 0.0), ('cut_patio', -6.85, 12.9, 1.85, 16.25)]:
    cutter = box(nm, x0, y0, -1, x1, y1, 1, None); cutter.hide_render = True; cutter.display_type = 'WIRE'
    b = lawn.modifiers.new(nm, 'BOOLEAN'); b.operation = 'DIFFERENCE'; b.object = cutter; b.solver = 'EXACT'
    lawn.modifiers.move(len(lawn.modifiers) - 1, 0)

# boxwood: a dark, noise-broken core carrying thousands of small leaf instances
BOXLEAF = leaf_mesh('box_leaf', 0.022, 0.012, curl=0.5)
def boxwood(loc, r, scale=(1, 1, 1), n=None, seed=0):
    core = sphere('boxwood', loc, r * 0.94, 'box', sub=4, scale=scale)
    displaced(core, r * 0.12, r * 0.25); displaced(core, r * 0.05, r * 0.06)
    em = sphere('boxwood_em', loc, r, None, sub=4, scale=scale)
    displaced(em, r * 0.12, r * 0.25); displaced(em, r * 0.05, r * 0.06)
    em.show_instancer_for_render = False
    area = 4 * math.pi * r * r * (scale[0] * scale[1] * scale[2]) ** (2 / 3)
    foliage(em, BOXLEAF, n or int(area * 6500), 1.0, 0.45, seed=seed)
def hedge(x0, x1, y, h=0.46, seed=0):
    x = x0; k = 0
    while x < x1:
        boxwood((x, y + random.uniform(-0.05, 0.05), h * 0.92), random.uniform(0.42, 0.5) * h / 0.46, scale=(1, 0.9, 0.95), seed=seed + k)
        x += random.uniform(0.52, 0.62); k += 1
hedge(-7.6, -3.1, -0.85, seed=10); hedge(3.1, 7.6, -0.85, seed=40)
for x in (-1.85, 1.85):
    box('planter', x - 0.32, -1.38, 0.16, x + 0.32, -0.74, 0.86, 'black_matte', bevel=0.01)
    boxwood((x, -1.06, 1.5), 0.36, scale=(1, 1, 2.0), seed=int(x * 10) + 90)
# back yard: a clipped hedge along the patio, the property-line hedge, a tree line beyond
def long_hedge(x0, x1, y, h, d, seed, leaf=1.1, dens=2400):
    """A clipped hedge as one rounded block carrying leaves (cheaper than spheres for long runs)."""
    core = box('hedge_core', x0, y - d / 2, 0, x1, y + d / 2, h, 'box', bevel=0.18, seg=4)
    em = box('hedge_em', x0 - 0.03, y - d / 2 - 0.03, 0, x1 + 0.03, y + d / 2 + 0.03, h + 0.03, None, bevel=0.2, seg=4)
    rm = em.modifiers.new('rm', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = 0.12
    displaced(em, 0.05, 0.3); em.show_instancer_for_render = False
    area = 2 * (x1 - x0) * h + (x1 - x0) * d
    foliage(em, BOXLEAF, int(area * dens), leaf, 0.45, seed=seed)
long_hedge(-7.6, 1.6, 16.9, 0.75, 0.6, 200, leaf=1.1, dens=7000)
long_hedge(-34, 40, 44.5, 1.9, 1.2, 201, leaf=2.6, dens=420)
# tree line: Poly Haven scanned trees (CC0), each imported once and placed as linked duplicates
def import_tree(name, target_h):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=asset(f'trees/{name}/{name}.gltf'))
    objs = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in objs if o.type == 'MESH']
    zs = [(o.matrix_world @ Vector(c)).z for o in meshes for c in o.bound_box]
    k = target_h / (max(zs) - min(zs))
    alpha_img = bpy.data.images.load(asset(f'trees/{name}/textures/{name}_leaves_alpha_1k.jpg'), check_existing=True)
    alpha_img.colorspace_settings.name = 'Non-Color'
    for o in meshes:
        for slot in o.material_slots:
            m = slot.material
            if not m or 'leaves' not in m.name: continue
            nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
            diff = next(n for n in nt.nodes if n.type == 'TEX_IMAGE' and 'diff' in n.image.name)
            t = nt.nodes.new('ShaderNodeTexImage'); t.image = alpha_img
            if diff.inputs[0].links: nt.links.new(diff.inputs[0].links[0].from_socket, t.inputs[0])
            nt.links.new(t.outputs[0], b.inputs['Alpha'])
            b.inputs['Subsurface Weight'].default_value = 0.0
            b.inputs['Transmission Weight'].default_value = 0.0
    for o in objs:
        for c in list(o.users_collection): c.objects.unlink(o)
    parts = []
    for o in meshes:
        o.matrix_world = o.matrix_world  # keep import transform
        parts.append((o.data, o.matrix_world.copy()))
    return parts, k

def haze(material_names, color=(0.72, 0.78, 0.86), start=25.0, full=260.0, amount=0.42):
    """Soft aerial perspective on far objects: blend toward the sky colour with ray distance."""
    for mn in material_names:
        m = bpy.data.materials.get(mn)
        if not m or not m.use_nodes: continue
        nt = m.node_tree; out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
        src = out.inputs['Surface'].links[0].from_socket
        lp = nt.nodes.new('ShaderNodeLightPath'); mr = nt.nodes.new('ShaderNodeMapRange')
        mr.inputs[1].default_value = start; mr.inputs[2].default_value = full; mr.inputs[3].default_value = 0; mr.inputs[4].default_value = amount
        nt.links.new(lp.outputs['Ray Length'], mr.inputs[0])
        cam = nt.nodes.new('ShaderNodeMath'); cam.operation = 'MULTIPLY'
        nt.links.new(mr.outputs[0], cam.inputs[0]); nt.links.new(lp.outputs['Is Camera Ray'], cam.inputs[1])
        em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (*color, 1); em.inputs[1].default_value = 1.0
        mx = nt.nodes.new('ShaderNodeMixShader'); nt.links.new(cam.outputs[0], mx.inputs[0])
        nt.links.new(src, mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs['Surface'])

TREE_KINDS = {'island_tree_02': import_tree('island_tree_02', 9.0), 'tree_small_02': import_tree('tree_small_02', 11.0)}
haze([m.name for m in bpy.data.materials if m.name.startswith(('island_tree_02', 'tree_small_02'))])
rt = random.Random(11)
SPOTS = []
for row, (y0, n, x0, x1) in enumerate([(49, 8, -44, 46), (58, 7, -40, 42), (68, 6, -48, 50)]):
    for k in range(n):
        SPOTS.append((x0 + (x1 - x0) * (k + rt.uniform(-0.35, 0.35)) / (n - 1), y0 + rt.uniform(-3, 4)))
SPOTS += [(-38, 30), (41, 33)]
for k, (x, y) in enumerate(SPOTS):
    kind = 'tree_small_02' if (k + (k // 3)) % 2 == 0 else 'island_tree_02'
    parts, base_k = TREE_KINDS[kind]
    sc = base_k * rt.uniform(0.85, 1.35); rz = rt.uniform(0, 2 * math.pi)
    M = Matrix.Translation((x, y, -0.02)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Scale(sc, 4)
    for me, mw in parts:
        o = bpy.data.objects.new(f'tree_{k}', me); o.matrix_world = M @ mw; col.objects.link(o)

# ------------------------------------------------------------------ world + views
world = bpy.data.worlds.get('World') or bpy.data.worlds.new('World'); scene.world = world
world.use_nodes = True; wn = world.node_tree; wn.nodes.clear()
env = wn.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(asset('meadow_4k.hdr'))
tc = wn.nodes.new('ShaderNodeTexCoord'); mp = wn.nodes.new('ShaderNodeMapping')
bg = wn.nodes.new('ShaderNodeBackground'); wo = wn.nodes.new('ShaderNodeOutputWorld')
wn.links.new(tc.outputs['Generated'], mp.inputs[0]); wn.links.new(mp.outputs[0], env.inputs[0])
wn.links.new(env.outputs[0], bg.inputs[0]); wn.links.new(bg.outputs[0], wo.inputs[0])

# find the HDRI sun so it can be turned to where each view wants it
import numpy as np
img = env.image; W, Hh = img.size
px = np.empty(W * Hh * 4, dtype=np.float32); img.pixels.foreach_get(px)
lum = px.reshape(Hh, W, 4)[..., :3].sum(-1); iy, ix = np.unravel_index(np.argmax(lum), lum.shape)
sun_u = (ix + 0.5) / W; sun_v = (iy + 0.5) / Hh         # pixels are bottom-up in Blender
sun_az_img = math.pi - (sun_u - 0.5) * 2 * math.pi      # Blender equirect: u = atan2(d.y, -d.x)/2pi + 0.5
sun_el = (sun_v - 0.5) * math.pi
print(f'[house] HDRI sun at u={sun_u:.3f} v={sun_v:.3f} elevation={math.degrees(sun_el):.1f}')

VIEWS = {
    #        camera position     sun from (world azimuth deg, atan2 convention)   exposure  strength
    'ext':     ((0.4, -9.0, 1.62), 235, 0.3, 1.0),
    'foyer':   ((0.0, 2.3, 1.62),   100, 1.3, 1.0),
    'great':   ((-1.3, 7.6, 1.62),  100, 1.2, 1.0),
    'kitchen': ((3.7, 7.4, 1.62),   100, 1.3, 1.0),
}
HOTSPOTS = {
    'ext':     [('foyer', (0.0, 0.0, 1.5), 'Step inside')],
    'foyer':   [('great', (0.0, 6.5, 1.3), 'Great room'), ('ext', (0.0, -1.0, 1.4), 'Front walk')],
    'great':   [('kitchen', (4.4, 8.8, 1.2), 'Kitchen'), ('foyer', (0.0, 3.0, 1.3), 'Foyer')],
    'kitchen': [('great', (1.2, 8.6, 1.3), 'Great room')],
}
cam_pos, sun_az, expo, wstr = VIEWS[VIEW]
mp.inputs['Rotation'].default_value[2] = sun_az_img - math.radians(sun_az)   # lookup is R*d, so the sky turns by -theta
bg.inputs['Strength'].default_value = wstr
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 4.0 if VIEW == 'ext' else 3.2; sun.angle = math.radians(1.2); sun.color = (1.0, 0.95, 0.86)
sun_o = bpy.data.objects.new('sun', sun); col.objects.link(sun_o)
el = max(sun_el, math.radians(28)); az = math.radians(sun_az)
to_sun = Vector((math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el)))
sun_o.rotation_euler = to_sun.to_track_quat('Z', 'Y').to_euler()
print(f'[house] sun lamp az={sun_az} el={math.degrees(el):.1f}')

cam_data = bpy.data.cameras.new('pano'); cam_data.type = 'PANO'
try:
    cam_data.panorama_type = 'EQUIRECTANGULAR'
except AttributeError:
    cam_data.cycles.panorama_type = 'EQUIRECTANGULAR'
cam = bpy.data.objects.new('pano', cam_data); col.objects.link(cam)
cam.location = cam_pos; cam.rotation_euler = (math.pi / 2, 0, 0)      # image centre looks along +Y
scene.camera = cam

hs = []
for target, p, label in HOTSPOTS[VIEW]:
    d = Vector(p) - Vector(cam_pos)
    yaw = math.degrees(math.atan2(d.x, d.y))                         # + is to the right when facing +Y
    pitch = math.degrees(math.atan2(d.z, math.hypot(d.x, d.y)))
    hs.append({'to': target, 'yaw': round(yaw, 2), 'pitch': round(pitch, 2), 'label': label, 'dist': round(d.length, 2)})

# ------------------------------------------------------------------ render settings
r = scene.render; r.engine = 'CYCLES'
r.resolution_x = WIDTH; r.resolution_y = WIDTH // 2; r.resolution_percentage = 100
cy = scene.cycles; cy.samples = SAMPLES; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.01
cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
cy.max_bounces = 12; cy.diffuse_bounces = 5; cy.glossy_bounces = 4; cy.transmission_bounces = 8; cy.transparent_max_bounces = 16
cy.sample_clamp_indirect = 6.0; cy.caustics_reflective = False; cy.caustics_refractive = False
scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = expo
r.image_settings.file_format = 'PNG'; r.image_settings.color_depth = '8'
r.filepath = OUT
os.makedirs(os.path.dirname(OUT), exist_ok=True)
meta = {'view': VIEW, 'camera': cam_pos, 'hotspots': hs, 'width': WIDTH, 'samples': SAMPLES, 'hdri_sun_uv': [round(sun_u, 4), round(sun_v, 4)], 'sun_el': round(math.degrees(el), 1), 'sun_az': sun_az}
json.dump(meta, open(os.path.splitext(OUT)[0] + '.json', 'w'), indent=1)
print('[house]', json.dumps(meta))
bpy.ops.render.render(write_still=True)
