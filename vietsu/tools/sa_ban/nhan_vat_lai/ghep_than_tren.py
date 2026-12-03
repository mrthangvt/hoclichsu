"""Ghép THÂN TRÊN của một động tác (tay cầm súng đúng) lên CHÂN của động tác khác — sửa đứng ngắm / đứng bắn của mẫu lính QĐVN (mtb):
động tác Mixamo "đứng ngắm" làm súng lơ lửng trước ngực, tay trái không đỡ ốp lót; động tác "quỳ bắn" của cùng mẫu thì tay phải nắm tay cầm có cò,
tay trái đỡ ốp lót, báng tì vai. Lấy hướng xương thân trên (từ Spine trở lên, toạ độ khung xương) của 'quy' đặt lên hông + chân của 'ngam'/'ban'.
Anh Thắng 04/12/2026 (Bình Giã): "một tay trái đỡ thân súng và một tay cầm cò súng của AK47".

/tmp/bpyenv/bin/python ghep_than_tren.py <vào.glb có xương + súng + động tác> <ra.glb> <nguồn thân trên> <đích>[,<đích>...]
ví dụ: ghep_than_tren.py mtb_ak_0.5.glb mtb_ak_sua.glb quy ngam,ban
bpy làm thư viện (không mở Blender của anh Thắng)."""
import bpy, sys
from mathutils import Matrix
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
VAO, RA, NGUON, DICH = argv[0], argv[1], argv[2], argv[3].split(',')
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=VAO)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); sc = bpy.context.scene
for a in bpy.data.actions: a.use_fake_user = True
def act(ten): return next(a for a in bpy.data.actions if a.name == ten or a.name.startswith(ten + '_'))
def dat(a):
    arm.animation_data.action = a
    try: arm.animation_data.action_slot = a.slots[0]
    except Exception: pass
arm.animation_data_create()
def con(b):
    while b:
        if b.name.endswith(':Spine'): return True
        b = b.parent
    return False
TREN = [pb for pb in arm.pose.bones if con(pb.bone)]        # Spine và mọi xương con (cổ, đầu, vai, tay, ngón)
TREN.sort(key=lambda pb: len(pb.bone.parent_recursive))
SP = next(pb for pb in TREN if pb.name.endswith(':Spine'))
A_n = act(NGUON); fn0, fn1 = A_n.frame_range
for ten in DICH:
    A_d = act(ten); f0, f1 = A_d.frame_range; moi = bpy.data.actions.new(A_d.name + '_ghep'); moi.use_fake_user = True
    for f in range(int(f0), int(f1) + 1):
        u = (f - f0) / max(1, f1 - f0); fq = fn0 + (fn1 - fn0) * u
        dat(A_n); sc.frame_set(int(fq), subframe=fq - int(fq)); bpy.context.view_layer.update()
        M = {pb.name: pb.matrix.copy() for pb in TREN}; sp_n = SP.matrix.translation.copy()
        dat(A_d); sc.frame_set(f); bpy.context.view_layer.update()
        d = SP.matrix.translation - sp_n; CHAN = {pb.name: pb.matrix_basis.copy() for pb in arm.pose.bones if pb not in TREN}
        arm.animation_data.action = None
        for pb in arm.pose.bones:
            if pb.name in CHAN: pb.matrix_basis = CHAN[pb.name]
        bpy.context.view_layer.update()
        for pb in TREN:
            m = M[pb.name].copy(); m.translation = m.translation + d; pb.matrix = m; bpy.context.view_layer.update()
        arm.animation_data.action = moi
        for pb in arm.pose.bones:
            pb.rotation_mode = 'QUATERNION'
            pb.keyframe_insert('location', frame=f, group=pb.name); pb.keyframe_insert('rotation_quaternion', frame=f, group=pb.name); pb.keyframe_insert('scale', frame=f, group=pb.name)
        arm.animation_data.action = None
    ten_cu = A_d.name; A_d.name = ten_cu + '_bo'; moi.name = ten_cu; bpy.data.actions.remove(A_d); print('ghép', ten_cu, '←', A_n.name, int(f1 - f0 + 1), 'khung')
arm.animation_data.action = None
for pb in arm.pose.bones: pb.matrix_basis = Matrix()
for t_ in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(t_)   # bỏ rãnh NLA cũ của lúc nhập (trùng tên)
for a in bpy.data.actions:                                  # xuất mọi động tác (NLA)
    tr = arm.animation_data.nla_tracks.new(); tr.name = a.name; st = tr.strips.new(a.name, int(a.frame_range[0]), a); tr.mute = True
bpy.ops.export_scene.gltf(filepath=RA, export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=True)
print('xong', RA)
