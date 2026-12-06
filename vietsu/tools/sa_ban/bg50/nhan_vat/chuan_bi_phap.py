"""Lính Pháp 1954 (anh Thắng, _KHO-CHUNG/nhan-vat-mpfb/trang-phuc-1954-v2/LinhPhap_DBP1954.glb — thân MPFB có đủ xương ngón Mixamo) → MỘT lưới, MỘT ảnh màu (atlas 2048)
để tay_mixamo.py đặt dáng ngón (cam/nam) rồi khop_rig.py gắn vào khung Rig_QDND_V2 như bộ đội V0.3. Bỏ lông mày, lông mi (tấm trong suốt).
python3 -I chuan_bi_phap.py LinhPhap_DBP1954.glb ra.fbx"""
import sys, bpy, numpy as np
IN, OUT = sys.argv[-2], sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=IN)
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
A = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
for o in list(bpy.data.objects):
    if o.type == 'MESH' and any(k in o.name for k in ('eyebrow', 'eyelash', 'Icosphere')): bpy.data.objects.remove(o)
MS = [o for o in bpy.data.objects if o.type == 'MESH']
# ô trong atlas (x0, y0, cỡ) theo điểm ảnh, gốc dưới trái (như UV)
O = {'young_lightskinned_male_diffuse': (0, 1024, 1024), 'ao_phap_1954_diffuse': (1024, 1024, 1024), 'quan_phap_1954_diffuse': (0, 0, 1024),
     'giay_phap_1954_diffuse': (1024, 512, 512), 'mu_phap_1954_diffuse': (1536, 512, 512), 'short02_diffuse': (1024, 0, 512),
     'dai_phap_1954_diffuse': (1536, 256, 256), 'brown_eye': (1792, 256, 256)}
def anh(mat):
    for n in mat.node_tree.nodes:
        if n.type == 'TEX_IMAGE' and n.image: return n.image
AT = np.zeros((2048, 2048, 4), np.float32); AT[..., 3] = 1; xong = set()
for o in MS:
    me = o.data; uvl = me.uv_layers.active.data
    for p in me.polygons:
        m = o.material_slots[p.material_index].material if o.material_slots else None; im = anh(m) if m else None
        k = None
        if im:
            for key in O:
                if im.name.startswith(key): k = key
        if k is None: print('thiếu ô', o.name, im and im.name); continue
        x0, y0, s = O[k]
        for li in p.loop_indices:
            u, v = uvl[li].uv; u -= np.floor(u) if (u < 0 or u > 1) else 0; v -= np.floor(v) if (v < 0 or v > 1) else 0
            uvl[li].uv = ((x0 + 2 + u * (s - 4)) / 2048, (y0 + 2 + v * (s - 4)) / 2048)
        if k not in xong:
            xong.add(k); im.scale(s, s); px = np.array(im.pixels[:], np.float32).reshape(s, s, 4); AT[y0:y0 + s, x0:x0 + s] = px; AT[y0:y0 + s, x0:x0 + s, 3] = 1
print('ô đã ghép', sorted(xong))
img = bpy.data.images.new('phap_atlas', 2048, 2048); img.pixels = AT.ravel()
mt = bpy.data.materials.new('phap_atlas'); mt.use_nodes = True; tn = mt.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = img
mt.node_tree.links.new(tn.outputs[0], mt.node_tree.nodes['Principled BSDF'].inputs[0])
for o in MS: o.data.materials.clear(); o.data.materials.append(mt)
bpy.ops.object.select_all(action='DESELECT')
for o in MS: o.select_set(True)
bpy.context.view_layer.objects.active = MS[0]; bpy.ops.object.join(); M = bpy.context.view_layer.objects.active; M.name = 'LinhPhap'
img.filepath_raw = OUT.replace('.fbx', '_atlas.png'); img.file_format = 'PNG'; img.save()
tn.image = bpy.data.images.load(img.filepath_raw)
bpy.ops.export_scene.fbx(filepath=OUT, use_selection=False, add_leaf_bones=False, bake_anim=False, path_mode='COPY', embed_textures=True, armature_nodetype='NULL')
print('xong', OUT, len(M.data.vertices), 'đỉnh')
