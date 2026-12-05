# Khớp lưới nhân vật MPFB (đã mặc trang phục) vào khung xương mixamo của mẫu sa bàn cũ.
# python3 -I khop_rig.py <mau_cu_raw.glb> <ten_rig_cu> <ten_luoi_cu> <mpfb.glb> <ra.glb>
# 1) đặt khung MPFB theo tư thế nghỉ của khung cũ (đầu khớp trùng, hướng xương trùng, kéo dài theo chiều xương)
# 2) áp lưới theo tư thế đó, gộp mọi mảnh (thân, áo, quần, mũ, dép, phụ kiện) thành một lưới
# 3) gộp nhóm đỉnh ngón giữa/áp út/út vào ngón trỏ, ngón cái vào bàn tay (khung cũ chỉ có ngón trỏ)
# 4) gắn vào khung cũ, xuất chỉ khung + lưới mới (không động tác) → web gắn lại vào khung cũ theo tên xương
import bpy, sys
from mathutils import Matrix, Vector

cu, rig_cu, luoi_cu, mpfb, ra = sys.argv[1:6]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=cu)
A0 = bpy.data.objects[rig_cu]
truoc = set(bpy.data.objects)
act_truoc = set(bpy.data.actions)
bpy.ops.import_scene.gltf(filepath=mpfb)
moi = [o for o in bpy.data.objects if o not in truoc]
for a in list(bpy.data.actions):
    if a not in act_truoc: bpy.data.actions.remove(a)
A1 = [o for o in moi if o.type == 'ARMATURE'][0]
M1 = [o for o in moi if o.type == 'MESH' and o.parent == A1]
for o in moi:
    if o.type == 'MESH' and o.parent != A1: bpy.data.objects.remove(o)
for A in (A0, A1):
    if A.animation_data: A.animation_data.action = None
    for pb in A.pose.bones: pb.matrix_basis = Matrix()
A0.data.pose_position = 'REST'
vl = bpy.context.view_layer
vl.update()

# xương không kế thừa co giãn (để kéo dài xương cha không làm méo xương con)
vl.objects.active = A1
with bpy.context.temp_override(active_object=A1, object=A1, selected_objects=[A1]):
    bpy.ops.object.mode_set(mode='EDIT')
    for eb in A1.data.edit_bones: eb.inherit_scale = 'NONE'
    # đuôi xương tay chân = đầu xương con (glTF không lưu đuôi xương, trình nhập đoán sai với khung Mixamo → kéo dài sai, cẳng tay thành dải)
    E1 = A1.data.edit_bones
    for a_, b_ in (('Arm', 'ForeArm'), ('ForeArm', 'Hand'), ('UpLeg', 'Leg'), ('Leg', 'Foot')):
        for s_ in ('Left', 'Right'):
            x, y = E1.get('mixamorig:' + s_ + a_), E1.get('mixamorig:' + s_ + b_)
            if x and y and (y.head - x.head).length > 1e-4: x.tail = y.head.copy()
    bpy.ops.object.mode_set(mode='OBJECT')

inv1 = A1.matrix_world.inverted()
def thu_tu(b):
    yield b
    for c in b.children: yield from thu_tu(c)
goc = [b for b in A1.data.bones if b.parent is None]
for r in goc:
    for b in thu_tu(r):
        b0 = A0.data.bones.get(b.name)
        if not b0: continue
        oh = inv1 @ (A0.matrix_world @ b0.head_local)
        ot = inv1 @ (A0.matrix_world @ b0.tail_local)
        d = ot - oh
        rest = b.matrix_local
        y = rest.to_3x3().col[1].normalized()
        R = y.rotation_difference(d.normalized()).to_matrix() @ rest.to_3x3()
        # ngón tay: giữ hướng MPFB (đã co sẵn thành tư thế nắm ở bước hoàn thiện) — chỉ dời đầu khớp về khung cũ
        if 'Hand' in b.name and b.name[-1] in '123': R = rest.to_3x3()
        # chỉ kéo dài xương tay chân; đầu, cổ, thân, bàn tay, bàn chân giữ nguyên tỉ lệ MPFB
        s = d.length / b.length if any(k in b.name for k in ('UpLeg', 'Leg', 'Arm', 'ForeArm')) and 'Toe' not in b.name else 1.0
        A1.pose.bones[b.name].matrix = Matrix.Translation(oh) @ (R @ Matrix.Diagonal((1, s, 1))).to_4x4()
        vl.update()

# áp tư thế vào lưới, gộp
for o in M1:
    for m in list(o.modifiers):
        if m.type == 'ARMATURE':
            with bpy.context.temp_override(object=o, active_object=o):
                bpy.ops.object.modifier_apply(modifier=m.name)
        else:
            o.modifiers.remove(m)
for o in M1: o.select_set(True)
vl.objects.active = M1[0]
with bpy.context.temp_override(active_object=M1[0], selected_editable_objects=M1, selected_objects=M1):
    bpy.ops.object.join()
N = M1[0]
N.matrix_world = N.matrix_world.copy()

# gộp mọi vật liệu thành MỘT ảnh ghép (atlas 4×4, ô 512) → mỗi nhân vật một lệnh vẽ trên web
import numpy as np
from PIL import Image
def anh_cua(m):
    if not m or not m.use_nodes: return None
    for nd in m.node_tree.nodes:
        if nd.type == 'TEX_IMAGE' and nd.image and any(l.to_socket.name == 'Base Color' for l in nd.outputs['Color'].links): return nd.image
    for nd in m.node_tree.nodes:
        if nd.type == 'TEX_IMAGE' and nd.image: return nd.image
    return None
mats = list(N.data.materials); n = len(mats); C = 4 if n > 9 else 3; T = 512
# một vật liệu (nhân vật gắn xương Mixamo đã có sẵn ảnh ghép): giữ nguyên ảnh, thu về 2048
if n == 1: C, T = 1, 2048
AT = np.zeros((C * T, C * T, 4), np.uint8)
for i, m in enumerate(mats):
    im = anh_cua(m)
    if im:
        w, h = im.size; px = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(px)
        a8 = (np.clip(px.reshape(h, w, 4), 0, 1) * 255).astype(np.uint8)[::-1]
    else:
        col = m.diffuse_color if m else (0.5, 0.5, 0.5, 1); a8 = np.full((4, 4, 4), [int(c * 255) for c in col], np.uint8)
    t = np.array(Image.fromarray(a8, 'RGBA').resize((T, T), Image.LANCZOS))
    if not any(k in (m.name if m else '') for k in ('eyebrow', 'eyelash', 'short', 'hair')): t[..., 3] = 255
    r, c = divmod(i, C); AT[r * T:(r + 1) * T, c * T:(c + 1) * T] = t
uvl = N.data.uv_layers.active.data; e = 4 / T if C > 1 else 0.0
for po in N.data.polygons:
    r, c = divmod(po.material_index, C)
    for li in po.loop_indices:
        u, v = uvl[li].uv; u = min(max(u, 0), 1); v = min(max(v, 0), 1)
        uvl[li].uv = ((c + e + u * (1 - 2 * e)) / C, 1 - (r + e + (1 - v) * (1 - 2 * e)) / C)
img = bpy.data.images.new('NhanVat_Atlas', C * T, C * T, alpha=True)
img.pixels.foreach_set((AT[::-1].astype(np.float32) / 255).ravel()); img.pack()
mat = bpy.data.materials.new('NhanVat_Atlas'); mat.use_nodes = True
bs = mat.node_tree.nodes['Principled BSDF']; tx = mat.node_tree.nodes.new('ShaderNodeTexImage'); tx.image = img
mat.node_tree.links.new(tx.outputs['Color'], bs.inputs['Base Color']); mat.node_tree.links.new(tx.outputs['Alpha'], bs.inputs['Alpha'])
bs.inputs['Roughness'].default_value = 0.85
N.data.materials.clear(); N.data.materials.append(mat)
for po in N.data.polygons: po.material_index = 0

# gộp nhóm đỉnh
ten0 = {b.name for b in A0.data.bones}
import os
# TAY_CUNG=1 (nhân vật Mixamo 5 ngón): mọi ngón gộp vào bàn tay — khung cũ chỉ có ngón trỏ, động tác cũ gập ngón trỏ
# kéo cả ba ngón gộp theo thành dải dị dạng (kéo pháo, đào hầm — anh Thắng 05/12/2026); bàn tay giữ dáng nắm sẵn
TAY_CUNG = os.environ.get('TAY_CUNG') == '1'
def dich(n):
    if TAY_CUNG and 'Hand' in n and n.rstrip('1234')[-4:] != 'Hand': return n.split('Hand')[0] + 'Hand'
    if n in ten0: return n
    for k in ('Middle', 'Ring', 'Pinky'):
        if k in n: return n.replace(k, 'Index')
    if 'Thumb' in n: return n.split('HandThumb')[0] + 'Hand'
    b = A1.data.bones.get(n)
    while b is not None and b.name not in ten0: b = b.parent
    return b.name if b else 'mixamorig:Hips'
nhom = {vg.index: vg.name for vg in N.vertex_groups}
w = {}
for v in N.data.vertices:
    acc = {}
    for g in v.groups:
        t = dich(nhom[g.group])
        acc[t] = acc.get(t, 0) + g.weight
    w[v.index] = acc
for vg in list(N.vertex_groups): N.vertex_groups.remove(vg)
G = {}
for v, acc in w.items():
    for t, x in acc.items():
        if t not in G: G[t] = N.vertex_groups.new(name=t)
        G[t].add([v], x, 'REPLACE')

# gắn vào khung cũ
mw = N.matrix_world.copy()
N.parent = A0
N.matrix_world = mw
md = N.modifiers.new('Armature', 'ARMATURE'); md.object = A0
old = bpy.data.objects[luoi_cu]; old.name = luoi_cu + '_cu'
N.name = luoi_cu; N.data.name = luoi_cu
bpy.data.objects.remove(A1)
for o in list(bpy.data.objects):
    if o not in (A0, N): bpy.data.objects.remove(o)
A0.data.pose_position = 'POSE'
print('dinh', len(N.data.vertices), 'nhom', len(N.vertex_groups), 'vat lieu', len(N.data.materials), 'cao', round(N.dimensions.z, 3), N.dimensions[:])
bpy.ops.export_scene.gltf(filepath=ra, export_format='GLB', export_animations=False, export_skins=True, export_yup=True)
