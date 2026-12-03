"""Flat, exact-colour render of the reversed lockup (for the link preview card).
python3 flat.py out.png width"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit; kit.GROOVE = 0.0
out, W = sys.argv[1], int(sys.argv[2])
sc = reset((W, int(W * 100 / 432)), 1)
sc.render.film_transparent = True
sc.view_settings.view_transform = 'Standard'
try: sc.view_settings.look = 'None'
except Exception: pass
sc.cycles.use_denoising = False
sc.cycles.samples = 16
sc.cycles.filter_width = 1.0
def em(hexs):
    m = bpy.data.materials.new(hexs); m.use_nodes = True
    n = m.node_tree.nodes; n.clear()
    o = n.new('ShaderNodeOutputMaterial'); e = n.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = lin(hexs); m.node_tree.links.new(e.outputs[0], o.inputs[0])
    return m
lk, lw = lockup(100, em('#FFFFFF'), em('#0B1A33'), em('#E2B04A'), em('#FFFFFF'), tile_h=0.01, relief=0.01, word_depth=0.01)
c = bpy.data.cameras.new('C'); c.type = 'ORTHO'; c.ortho_scale = 432
o = bpy.data.objects.new('C', c); bpy.context.collection.objects.link(o)
o.location = (216, 0, 100); sc.camera = o
render(os.path.abspath(out))
