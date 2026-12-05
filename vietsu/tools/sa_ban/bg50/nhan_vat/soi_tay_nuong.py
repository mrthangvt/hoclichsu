"""Cận cảnh MỘT bàn tay của nhân vật đã nướng (XEM npz), 4 góc quanh bàn tay — soát ngón cái, ngón xoè.
python3 -I soi_tay_nuong.py <ảnh màu .jpg> <ra.png> <R|L> <x-ten.npz> ..."""
import bpy, sys, math, numpy as np
from mathutils import Vector
JPG, RA, S = sys.argv[1], sys.argv[2], sys.argv[3]; FS = sys.argv[4:]
from PIL import Image, ImageDraw
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.render.resolution_x = sc.render.resolution_y = 260
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.72, 0.76, 0.8, 1)
L = bpy.data.lights.new('s', 'SUN'); L.energy = 3.2; lo = bpy.data.objects.new('s', L); sc.collection.objects.link(lo); lo.rotation_euler = (0.7, 0.2, 2.4)
cd = bpy.data.cameras.new('c'); cd.lens = 60; cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam
img = bpy.data.images.load(JPG); mat = bpy.data.materials.new('m'); mat.use_nodes = True
tx = mat.node_tree.nodes.new('ShaderNodeTexImage'); tx.image = img; bs = mat.node_tree.nodes['Principled BSDF']
mat.node_tree.links.new(tx.outputs['Color'], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = 0.9
hang = []
for f in FS:
    Z = np.load(f); X = Z['X']; idx = Z['idx'].reshape(-1, 3); uv = Z['uv']
    me = bpy.data.meshes.new('n'); me.from_pydata([Vector((x, -z, y)) for x, y, z in X], [], idx.tolist()); me.update()
    ul = me.uv_layers.new()
    for l in me.loops: ul.data[l.index].uv = tuple(uv[l.vertex_index])
    me.materials.append(mat); o = bpy.data.objects.new('n', me); sc.collection.objects.link(o)
    for p in me.polygons: p.use_smooth = True
    nb = len(Z['tay' + S]); Pn = np.array([[x, -z, y] for x, y, z in X]); wt = Z['tay' + S]
    c = Vector(Pn[:nb][wt > 0.9].mean(0)); anh = []
    for k in range(4):
        a = k * math.pi / 2 + 0.4; d = Vector((math.cos(a), math.sin(a), 0.5)).normalized()
        cam.location = c + d * 0.36; cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = '/tmp/_st.png'; bpy.ops.render.render(write_still=True); anh.append(Image.open('/tmp/_st.png').convert('RGB'))
    bpy.data.objects.remove(o, do_unlink=True)
    h = Image.new('RGB', (1040, 260), 'white')
    for i, a in enumerate(anh): h.paste(a, (i * 260, 0))
    ImageDraw.Draw(h).text((6, 4), f.split('/')[-1].replace('.npz', '') + ' ' + S, fill=(0, 0, 0)); hang.append(h)
im = Image.new('RGB', (1040, 260 * len(hang)), 'white')
for i, h in enumerate(hang): im.paste(h, (0, i * 260))
im.save(RA); print('xong', RA)
