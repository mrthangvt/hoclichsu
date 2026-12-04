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

# gộp nhóm đỉnh
ten0 = {b.name for b in A0.data.bones}
def dich(n):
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
