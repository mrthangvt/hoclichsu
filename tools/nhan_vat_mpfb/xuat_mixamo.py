# Xuất bộ đội cho Mixamo: python3 -I xuat_mixamo.py BoDoi_DBP1954_v3.blend ra.fbx
# một lưới tĩnh (bỏ khung xương), tư thế nghỉ chữ A, tay xoè; da dưới áo đã xoá; ảnh màu nhúng trong FBX
import sys, bpy, bmesh
from mathutils.bvhtree import BVHTree
bpy.ops.wm.open_mainfile(filepath=sys.argv[1]); vl = bpy.context.view_layer
R = bpy.data.objects['Base_Male.rig']
sys.path.insert(0, '/opt/ao'); from than_day_du import than_day_du
B = than_day_du(R)
for n in ('Nap_Phai', 'Nap_Trai', 'Tui_Phai', 'Tui_Trai'):
    if n in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[n])
vai = [o for o in bpy.data.objects if o.name.startswith('BoDoi_')]
bm = bmesh.new()
for o in vai:
    me = o.data.copy(); me.transform(o.matrix_world); bm.from_mesh(me); bpy.data.meshes.remove(me)
bvh = BVHTree.FromBMesh(bm)
ten = {g.index: g.name for g in B.vertex_groups}
KHOP = [(R.matrix_world @ R.data.bones['mixamorig:' + n].head_local, r) for n, r in
        (('LeftHand', .09), ('RightHand', .09), ('LeftFoot', .12), ('RightFoot', .12), ('Neck', .10), ('Head', .12))]   # giữ da quanh cổ tay, cổ chân, cổ (mép vải)
xoa = []
for v in B.data.vertices:
    gs = [x for x in v.groups if ten[x.group].startswith('mixamorig')]   # chỉ xét nhóm xương (thân MPFB còn nhóm 'body', 'Left'… trọng số 1)
    if not gs: continue
    g = max(gs, key=lambda x: x.weight)
    if any(k in ten[g.group] for k in ('Hand', 'Foot', 'Toe', 'Head', 'Neck')): continue
    h = bvh.find_nearest(B.matrix_world @ v.co)
    if h[0] is not None and h[3] < 0.06 and all((B.matrix_world @ v.co - k).length > r for k, r in KHOP): xoa.append(v.index)   # chỉ da nằm phía trong vải (cổ tay, cổ, cổ chân ngoài mép vải giữ lại)
b2 = bmesh.new(); b2.from_mesh(B.data); b2.verts.ensure_lookup_table()
bmesh.ops.delete(b2, geom=[b2.verts[i] for i in xoa], context='VERTS'); b2.to_mesh(B.data); b2.free()
luoi = [o for o in bpy.data.objects if o.type == 'MESH']
for o in luoi:
    mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
    for m in list(o.modifiers): o.modifiers.remove(m)
    o.vertex_groups.clear()
    if o.data.shape_keys:
        vl.objects.active = o
        with bpy.context.temp_override(object=o, active_object=o): bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
bpy.data.objects.remove(R)
# mỗi lưới một lớp UV cùng tên → khi gộp, UV của vải (UVBake) không bị bỏ
for o in luoi:
    uv = o.data.uv_layers.active
    for l in [l for l in o.data.uv_layers if l != uv]: o.data.uv_layers.remove(l)
    o.data.uv_layers.active.name = 'UVMap'
for o in luoi: o.select_set(True)
vl.objects.active = luoi[0]
with bpy.context.temp_override(active_object=luoi[0], selected_editable_objects=luoi, selected_objects=luoi): bpy.ops.object.join()
N = vl.objects.active; N.name = 'BoDoi_DBP1954'
with bpy.context.temp_override(active_object=N, object=N, selected_editable_objects=[N]): bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
# vật liệu MPFB dùng nhóm nút (FBX không nhận ảnh) → dựng lại đơn giản: ảnh màu → Base Color
def anh_dau(nt):
    for nd in nt.nodes:
        if nd.type == 'TEX_IMAGE' and nd.image and 'normal' not in nd.image.name.lower() and 'chi_may' not in nd.image.name: return nd.image
    for nd in nt.nodes:
        if nd.type == 'GROUP' and nd.node_tree:
            r = anh_dau(nd.node_tree)
            if r: return r
for m in bpy.data.materials:
    if not m.use_nodes or m.name.startswith('BoDoi_'): continue
    im = anh_dau(m.node_tree); nt = m.node_tree
    for nd in list(nt.nodes): nt.nodes.remove(nd)
    out = nt.nodes.new('ShaderNodeOutputMaterial'); bs = nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(bs.outputs[0], out.inputs[0])
    if im:
        tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = im; nt.links.new(tx.outputs['Color'], bs.inputs['Base Color'])
        if any(k in m.name for k in ('eyebrow', 'eyelash')): nt.links.new(tx.outputs['Alpha'], bs.inputs['Alpha'])
    else: bs.inputs['Base Color'].default_value = m.diffuse_color
# Mixamo hiển thị theo kênh alpha: da MPFB có alpha < 1 → tay, cổ, chân như bị mất. Bỏ alpha mọi vật liệu trừ lông mày, lông mi
for m in bpy.data.materials:
    if not m.use_nodes or any(k in m.name for k in ('eyebrow', 'eyelash')): continue
    bs = m.node_tree.nodes.get('Principled BSDF')
    if bs:
        for l in list(bs.inputs['Alpha'].links): m.node_tree.links.remove(l)
        bs.inputs['Alpha'].default_value = 1.0
    m.blend_method = 'OPAQUE'
import numpy as np
for im in bpy.data.images:
    try: im.pixels[0]                                   # nạp ảnh đóng gói
    except Exception: continue
    if not im.has_data or 'chi_may' in im.name: continue
    if any(k in im.name for k in ('eyebrow', 'eyelash')):
        if im.packed_file is None: im.pack()
        continue
    px = np.empty(len(im.pixels), np.float32); im.pixels.foreach_get(px); px[3::4] = 1.0; im.pixels.foreach_set(px); im.update()
    import os; f = '/tmp/mixamo_tex/' + bpy.path.clean_name(im.name).replace('_png', '') + '.png'; os.makedirs('/tmp/mixamo_tex', exist_ok=True)
    im.filepath_raw = f; im.file_format = 'PNG'; im.save(); im.unpack(method='REMOVE') if im.packed_file else None; im.filepath = f; im.reload()
# ---- Mixamo: một vật liệu + một ảnh ghép (nhiều ảnh nhúng Mixamo hiện đen), bỏ lông mày/mi (kênh trong suốt), vải hai mặt ----
import numpy as np
from PIL import Image
mats = list(N.data.materials)
bmN = bmesh.new(); bmN.from_mesh(N.data)
bo = [f for f in bmN.faces if any(k in mats[f.material_index].name for k in ('eyebrow', 'eyelash'))]
bmesh.ops.delete(bmN, geom=bo, context='FACES')
vai_i = {i for i, m in enumerate(mats) if m.name.startswith('BoDoi_')}
mat_vai = [f for f in bmN.faces if f.material_index in vai_i]
kq = bmesh.ops.duplicate(bmN, geom=mat_vai)
mf = [g for g in kq['geom'] if isinstance(g, bmesh.types.BMFace)]
bmesh.ops.reverse_faces(bmN, faces=mf)
bmN.normal_update()
for v in {v for f in mf for v in f.verts}: v.co -= v.normal * 0.0012
bmN.to_mesh(N.data); bmN.free()
def anh_cua(m):
    for nd in m.node_tree.nodes:
        if nd.type == 'TEX_IMAGE' and nd.image: return nd.image
C, T = 4, 1024; AT = np.zeros((C * T, C * T, 4), np.uint8); AT[..., 3] = 255
for i, m in enumerate(mats):
    im = anh_cua(m)
    if im:
        w, h = im.size; px = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(px)
        t = (np.clip(px.reshape(h, w, 4), 0, 1) * 255).astype(np.uint8)[::-1]
        t = np.array(Image.fromarray(t, 'RGBA').resize((T, T), Image.LANCZOS))
    else: t = np.full((T, T, 4), [int(c * 255) for c in m.diffuse_color], np.uint8)
    if m.name.startswith('BoDoi_'):   # vải nướng ra sẫm (màu ô-liu #4E4F35 + bụi, AO) → sáng lên cho ra màu xanh bộ đội dưới ánh sáng phẳng của Mixamo/web
        f = t[..., :3].astype(np.float32); f = f * np.array([1.18, 1.25, 1.08]); t[..., :3] = np.clip(f, 0, 255).astype(np.uint8)
    t[..., 3] = 255; r, c = divmod(i, C); AT[r * T:(r + 1) * T, c * T:(c + 1) * T] = t
uvl = N.data.uv_layers.active.data; e = 4 / T
for po in N.data.polygons:
    r, c = divmod(po.material_index, C)
    for li in po.loop_indices:
        u, v = uvl[li].uv; u = min(max(u, 0), 1); v = min(max(v, 0), 1)
        uvl[li].uv = ((c + e + u * (1 - 2 * e)) / C, 1 - (r + e + (1 - v) * (1 - 2 * e)) / C)
Image.fromarray(AT[..., :3], 'RGB').save('/tmp/BoDoi_DBP1954_Atlas.png')
img = bpy.data.images.load('/tmp/BoDoi_DBP1954_Atlas.png')
mat = bpy.data.materials.new('BoDoi_DBP1954'); nt = mat.node_tree
bs = nt.nodes['Principled BSDF']; tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = img; nt.links.new(tx.outputs['Color'], bs.inputs['Base Color'])
bs.inputs['Roughness'].default_value = 0.85
N.data.materials.clear(); N.data.materials.append(mat)
for po in N.data.polygons: po.material_index = 0
print('dinh', len(N.data.vertices), 'mat', len(N.data.materials), 'cao', N.dimensions.z)
bpy.ops.export_scene.fbx(filepath=sys.argv[2], use_selection=False, object_types={'MESH'}, path_mode='COPY', embed_textures=True, apply_unit_scale=True, axis_forward='-Z', axis_up='Y')
print('xong')
