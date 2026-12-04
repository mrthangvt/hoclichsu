"""Người dân Nam Bộ cho đám đông (anh Thắng 04/12/2026, Bình Giã): đứng thì đứng thẳng, chỉ đưa tay nhẹ; dân công chuyển gạo phải có vật trên tay.
Từ mẫu có xương của bảo tàng (bao-tang-quan-su/nv/dan-nam-bo.glb, đã giải nén bằng giai_nen_glb.mjs) tạo ba động tác rồi xuất .glb để nướng .nvz:
  dung — động tác đứng của mẫu, đầu cổ lấy theo dáng đi (nhìn thẳng, không ngửa mặt), hai tay đưa nhẹ trước sau (±5°, lệch pha)
  di   — đi bộ của mẫu
  vac  — đi bộ vác bao gạo trên vai phải: tay phải giữ miệng bao (IK hai đoạn, đích theo vai từng khung), tay trái đánh theo bước
Bao gạo (0,55 × 0,30 × 0,22 m) gắn xương Spine2; nướng với PHU_U=232 để bao mang màu cói / bao tải của dải màu phụ.
/tmp/bpyenv/bin/python lam_dan_nam_bo.py <dan.plain.glb> <ra.glb>      (bpy làm thư viện, không mở Blender của anh Thắng)"""
import bpy, sys, math
from mathutils import Vector, Matrix
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
VAO, RA = argv[0], argv[1]; BAO = '--khong-bao' not in argv     # --khong-bao: mẫu dân thường (không bao gạo); mặc định: mẫu dân công vác gạo
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=VAO)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); sc = bpy.context.scene; PB = arm.pose.bones; W = arm.matrix_world
for a in bpy.data.actions: a.use_fake_user = True
arm.animation_data_create()
A = lambda n: next(a for a in bpy.data.actions if a.name.split('_')[0] == n)
def dat(a):
    arm.animation_data.action = a
    if a is not None:
        try: arm.animation_data.action_slot = a.slots[0]
        except Exception: pass
def up(): bpy.context.view_layer.update()
def khoa(a, f):
    arm.animation_data.action = a
    for pb in PB:
        pb.rotation_mode = 'QUATERNION'
        for k in ('location', 'rotation_quaternion', 'scale'): pb.keyframe_insert(k, frame=f, group=pb.name)
def hien():
    return {pb.name: pb.matrix_basis.copy() for pb in PB}
def ap(B):
    dat(None)
    for pb in PB: pb.matrix_basis = B[pb.name]
    up()
N_ = lambda s: 'mixamorig:' + s
# hướng thân: tay phải ở phía nào, mặt nhìn phía nào (tư thế nghỉ)
dat(None)
for pb in PB: pb.matrix_basis.identity()
up(); W3 = W.to_3x3()
ph = (W @ PB[N_('RightArm')].head - W @ PB[N_('LeftArm')].head).normalized(); len_ = (W @ PB[N_('HeadTop_End')].head - W @ PB[N_('LeftFoot')].head).length
len_ = len_ if len_ > 0.3 else 1.65
LEN = len_ / 1.6     # đơn vị mẫu trên một mét người 1,6 m (tỉ lệ đặt đích IK, bao gạo)
print('tay phải →', [round(x, 2) for x in ph], 'cao', round(len_, 3))
# 1. ĐỨNG THẲNG
dung, di = A('dung'), A('di'); f0, f1 = [int(x) for x in dung.frame_range]
dat(di); sc.frame_set(int(di.frame_range[0])); up(); DAU = {n: PB[n].matrix_basis.copy() for n in (N_('Spine'), N_('Spine1'), N_('Spine2'), N_('Neck'), N_('Head'))}   # thân trên thẳng như dáng đi (động tác đứng gốc ngả người, ngửa mặt)
moi = bpy.data.actions.new('dung2'); moi.use_fake_user = True; NF = f1 - f0
for f in range(f0, f1 + 1):
    dat(dung); sc.frame_set(f); up(); B = hien(); B.update(DAU); ap(B)
    t = 2 * math.pi * (f - f0) / max(NF, 1)
    for ten, g in ((N_('RightArm'), 5 * math.sin(t)), (N_('LeftArm'), -4 * math.sin(t + 0.6)), (N_('RightForeArm'), 4 * max(0, math.sin(t))), (N_('LeftForeArm'), 4 * max(0, -math.sin(t + 0.6)))):
        pb = PB[ten]; h = pb.matrix.translation.copy(); ax = (W3.inverted() @ ph).normalized()
        pb.matrix = Matrix.Translation(h) @ Matrix.Rotation(math.radians(g), 4, ax) @ Matrix.Translation(-h) @ pb.matrix; up()
    khoa(moi, f)
# 2. VÁC BAO GẠO: đích tay phải theo vai từng khung, IK hai đoạn rồi nướng thành động tác
g0, g1 = [int(x) for x in di.frame_range]
E = bpy.data.objects.new('dich', None); Pl = bpy.data.objects.new('khuyu', None); bpy.context.collection.objects.link(E); bpy.context.collection.objects.link(Pl)
dat(di)
for f in range(g0, g1 + 1):
    sc.frame_set(f); up()
    vai = W @ PB[N_('RightArm')].head; c = W @ PB[N_('Neck')].head; s2 = PB[N_('Spine2')]; tren = (W3 @ (s2.matrix.to_3x3() @ Vector((0, 1, 0)))).normalized()
    ngang = (vai - c); ngang = (ngang - tren * ngang.dot(tren)).normalized(); truoc = tren.cross(ngang).normalized()
    if truoc.dot(W3 @ Vector((0, -1, 0))) < 0: truoc = -truoc
    E.location = vai + tren * (0.12 * LEN) + ngang * (0.03 * LEN) + truoc * (0.21 * LEN)   # nắm đầu bao phía trước; E.keyframe_insert('location', frame=f)
    Pl.location = vai + ngang * (0.25 * LEN) - tren * (0.45 * LEN) + truoc * (0.30 * LEN); Pl.keyframe_insert('location', frame=f)
ik = PB[N_('RightForeArm')].constraints.new('IK'); ik.target = E; ik.pole_target = Pl; ik.chain_count = 2; ik.pole_angle = math.radians(-90)
vac = bpy.data.actions.new('vac'); vac.use_fake_user = True
# anh Thắng 04/12 (V0.3): cánh tay phải nhấp nháy — IK giải lại từng khung làm khuỷu tay lật qua lại. Giải IK MỘT lần (khung giữa bước),
# giữ nguyên góc các khớp tay phải (so với xương cha) cho mọi khung: tay đi theo vai, luôn ở đầu bao, không giật
TAYP = [N_(n) for n in ('RightShoulder', 'RightArm', 'RightForeArm', 'RightHand')] + [pb.name for pb in PB if pb.name.startswith(N_('RightHand')) and pb.name != N_('RightHand')]
dat(di); sc.frame_set((g0 + g1) // 2); up(); M = {pb.name: pb.matrix.copy() for pb in PB}; dat(None); ik.mute = True
for pb in sorted(PB, key=lambda p: len(p.bone.parent_recursive)): pb.matrix = M[pb.name]; up()
GIU = {n: PB[n].matrix_basis.copy() for n in TAYP}
for f in range(g0, g1 + 1):
    dat(di); sc.frame_set(f); up(); B = {pb.name: pb.matrix_basis.copy() for pb in PB}; dat(None)
    for pb in PB: pb.matrix_basis = GIU.get(pb.name, B[pb.name])
    up(); khoa(vac, f)
PB[N_('RightForeArm')].constraints.remove(ik)
# bao gạo: hộp bo cạnh nằm dọc trên vai phải, gắn xương Spine2 (tư thế nghỉ)
if BAO:
    dat(None)
    for pb in PB: pb.matrix_basis.identity()
    up()
    vai = W @ PB[N_('RightArm')].head; c = W @ PB[N_('Neck')].head; tren = Vector((0, 0, 1)); ngang = (vai - c); ngang.z = 0; ngang.normalize(); truoc = tren.cross(ngang).normalized()
    if truoc.dot(Vector((0, -1, 0))) < 0: truoc = -truoc
    bpy.ops.mesh.primitive_cube_add(size=1); bao = bpy.context.active_object; bao.name = 'BaoGao'
    bao.scale = (0.26 * LEN, 0.46 * LEN, 0.18 * LEN); bpy.ops.object.transform_apply(scale=True)
    bv = bao.modifiers.new('bo', 'BEVEL'); bv.width = 0.06 * LEN; bv.segments = 2
    with bpy.context.temp_override(object=bao, active_object=bao): bpy.ops.object.modifier_apply(modifier='bo')
    R = Matrix((ngang, truoc, tren)).transposed().to_4x4(); R.translation = vai + ngang * (0.03 * LEN) + tren * (0.11 * LEN) - truoc * (0.04 * LEN)
    bao.matrix_world = R; up()
    # bao dính vào lưới thân (nhóm đỉnh Spine2, trọng số 1) — gắn kiểu "con của xương" thì xuất glTF dưới khung xương co 0,017 bị lệch chỗ.
    # Màu bao: lấy một điểm ảnh màu cói / bao tải (vàng nhạt, ít bão hoà) ngay trên ảnh màu của mẫu (vùng nón lá)
    import numpy as np
    than = next(o for o in bpy.data.objects if o.type == 'MESH' and o.name != 'BaoGao' and any(m.type == 'ARMATURE' for m in o.modifiers))
    img = next(n.image for m in than.data.materials if m and m.use_nodes for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image)
    w_, h_ = img.size; px = np.array(img.pixels[:], np.float32).reshape(h_, w_, 4)[..., :3]; mx, mn = px.max(-1), px.min(-1)
    # nuong_nvz.py dồn ảnh màu lên 64 px và đặt dải màu phụ ở đáy (cột 224–240 = màu cán tre, vàng cói): v = −0,06 sau khi dồn rơi vào dải đó
    u0, v0 = 232 / 512, -0.06
    uvl = bao.data.uv_layers.active or bao.data.uv_layers.new(); 
    for d in uvl.data: d.uv = (u0, v0)
    uvl.name = than.data.uv_layers.active.name
    vg = bao.vertex_groups.new(name=N_('Spine2')); vg.add(list(range(len(bao.data.vertices))), 1.0, 'REPLACE')
    bao.data.materials.clear(); bao.data.materials.append(than.data.materials[0])
    bpy.ops.object.select_all(action='DESELECT')
    with bpy.context.temp_override(active_object=than, object=than, selected_objects=[than, bao], selected_editable_objects=[than, bao]): bpy.ops.object.join()
# xuất: dung (đã sửa), di, vac
for a in list(bpy.data.actions):
    if a.name not in ('dung2', 'vac') and not a.name.startswith('di_'): bpy.data.actions.remove(a)
A('dung2').name = 'dung'
for o in (E, Pl): bpy.data.objects.remove(o, do_unlink=True)
for t_ in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(t_)   # bỏ rãnh NLA cũ của lúc nhập (trùng tên)
for a in bpy.data.actions:
    tr = arm.animation_data.nla_tracks.new(); tr.name = a.name.split('_')[0]; tr.strips.new(tr.name, int(a.frame_range[0]), a); tr.mute = True
dat(None)
bpy.ops.export_scene.gltf(filepath=RA, export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=True)
print('xong', RA, [a.name for a in bpy.data.actions])
