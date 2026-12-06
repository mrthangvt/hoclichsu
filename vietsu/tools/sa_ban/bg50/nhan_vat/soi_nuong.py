"""Ảnh soát nhân vật ĐÃ NƯỚNG (khung đầu mỗi động tác, tệp XEM-<ten>.npz của nuong_nvz.py) — đúng lưới, súng, bàn tay sẽ lên web.
python3 -I soi_nuong.py <ảnh màu .jpg> <ra.png> <x-dung.npz> ...   mỗi động tác một hàng: toàn thân + cận tay phải + cận tay trái (Cycles CPU)"""
import bpy, sys, os, math, numpy as np
from mathutils import Vector
JPG, RA = sys.argv[1], sys.argv[2]; FS = sys.argv[3:]
from PIL import Image, ImageDraw
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 20; sc.render.resolution_x = sc.render.resolution_y = 300
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.72, 0.76, 0.8, 1)
L = bpy.data.lights.new('s', 'SUN'); L.energy = 3.2; lo = bpy.data.objects.new('s', L); sc.collection.objects.link(lo); lo.rotation_euler = (0.7, 0.2, 2.4)
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam
img = bpy.data.images.load(JPG); mat = bpy.data.materials.new('m'); mat.use_nodes = True
tx = mat.node_tree.nodes.new('ShaderNodeTexImage'); tx.image = img; bs = mat.node_tree.nodes['Principled BSDF']
mat.node_tree.links.new(tx.outputs['Color'], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = 0.9
hang = []
for f in FS:
    Z = np.load(f); X = Z['X']; idx = Z['idx'].reshape(-1, 3); uv = Z['uv']
    P = [Vector((x, -z, y)) for x, y, z in X]                                    # Y lên → Z lên Blender
    me = bpy.data.meshes.new('n'); me.from_pydata(P, [], idx.tolist()); me.update()
    ul = me.uv_layers.new(); 
    for l in me.loops: ul.data[l.index].uv = (uv[l.vertex_index][0], uv[l.vertex_index][1])
    me.materials.append(mat); o = bpy.data.objects.new('n', me); sc.collection.objects.link(o)
    for p in me.polygons: p.use_smooth = True
    nb = len(Z['tayR']) if 'tayR' in Z else 0; Pn = np.array([[x, -z, y] for x, y, z in X])
    anh = []
    vw = [('toan', None)] + [(s_, Z['tay' + s_]) for s_ in ('R', 'L') if 'tay' + s_ in Z]
    VONG = os.environ.get('SOI_VONG')                                            # SOI_VONG=1: 4 góc quanh nửa thân trên (soát thế tì vai, áp má)
    if VONG: vw = [('v%d' % k, k) for k in range(4)]
    for ten, wt in vw:
        if VONG:
            c = Vector(Pn.mean(0)); c.z = Pn[:, 2].max() - 0.35; r = 1.5; an = wt * math.pi / 2 + 0.6; d = Vector((math.cos(an), math.sin(an), 0.15))
        elif wt is None: c = Vector(Pn.mean(0)); c.z = (Pn[:, 2].max() + Pn[:, 2].min()) / 2; r = 2.6; d = Vector((0.55, -1, 0.25))
        else:
            c = Vector(Pn[:nb][wt > 0.5].mean(0)); r = 0.5; tt = Vector(Pn.mean(0)); d = (c - tt); d.z = 0; d = d.normalized() if d.length > 1e-3 else Vector((0, -1, 0)); d = d + Vector((0, -0.8, 0.45))
        cam.location = c + d.normalized() * r; cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler(); cd.lens = 50
        sc.render.filepath = '/tmp/_sn.png'; bpy.ops.render.render(write_still=True); anh.append(Image.open('/tmp/_sn.png').convert('RGB'))
    bpy.data.objects.remove(o, do_unlink=True)
    h = Image.new('RGB', (300 * len(anh), 300), 'white')
    for i, a in enumerate(anh): h.paste(a, (i * 300, 0))
    ImageDraw.Draw(h).text((6, 4), f.split('-')[-1].replace('.npz', ''), fill=(0, 0, 0)); hang.append(h)
im = Image.new('RGB', (max(x.width for x in hang), 300 * len(hang)), 'white')
for i, h in enumerate(hang): im.paste(h, (0, i * 300))
im.save(RA); print('xong', RA)
