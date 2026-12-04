"""Đặt TAY TRÁI lên ốp lót (thân súng phía trước tay cầm) ở các động tác chỉ định — sửa mẫu mà tay trái buông / xoè lơ lửng
(anh Thắng 04/12/2026: "để một tay trái đỡ thân súng và một tay cầm cò súng"; tay phải đã nắm tay cầm vì súng là con của xương bàn tay phải).
Mỗi khung: lấy hình học súng (lưới con của RightHand) → trục súng (PCA), đầu nòng = đầu xa bàn tay phải; đích tay trái = điểm trên trục
cách tay phải `d` m về phía nòng, lệch xuống dưới trục 3 cm; IK hai đoạn (góc cực chọn tự động cho khuỷu tay thấp nhất); nướng thành khung khoá.
/tmp/bpyenv/bin/python tay_trai_op_lot.py <vào.glb> <ra.glb> dung,di [d=0.26]          (bpy làm thư viện)"""
import bpy, sys, math
import numpy as np
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
VAO, RA, DS = argv[0], argv[1], argv[2].split(','); D = float(argv[3].split('=')[1]) if len(argv) > 3 else 0.26
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=VAO)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); sc = bpy.context.scene; PB = arm.pose.bones; W = arm.matrix_world
sung = next(o for o in bpy.data.objects if o.type == 'MESH' and o.parent == arm and o.parent_type == 'BONE')
for a in bpy.data.actions: a.use_fake_user = True
arm.animation_data_create()
N_ = lambda s: next(pb.name for pb in PB if pb.name.endswith(':' + s) or pb.name == s)
RH, LF = N_('RightHand'), N_('LeftForeArm')
up = lambda: bpy.context.view_layer.update()
def dat(a):
    arm.animation_data.action = a
    if a is not None:
        try: arm.animation_data.action_slot = a.slots[0]
        except Exception: pass
V0 = np.array([v.co[:] for v in sung.data.vertices])
def truc():
    M = np.array(sung.matrix_world); G = V0 @ M[:3, :3].T + M[:3, 3]; c = G.mean(0); ax = np.linalg.svd(G - c)[2][0]
    tay = np.array(W @ PB[RH].head); t = (G - c) @ ax; a_, b_ = c + ax * t.min(), c + ax * t.max()
    if np.linalg.norm(a_ - tay) > np.linalg.norm(b_ - tay): ax = -ax
    g = G[np.argmin(np.linalg.norm(G - tay, axis=1))]; g = c + ax * ((g - c) @ ax)   # chỗ tay phải trên trục
    duoi = np.array([0, 0, -1.0]); duoi -= ax * (duoi @ ax); duoi /= np.linalg.norm(duoi) + 1e-9
    return g, ax, duoi
E = bpy.data.objects.new('dich', None); Pl = bpy.data.objects.new('cuc', None)
for o in (E, Pl): bpy.context.collection.objects.link(o)
ik = PB[LF].constraints.new('IK'); ik.target = E; ik.pole_target = Pl; ik.chain_count = 2; ik.mute = True
def dich():
    g, ax, duoi = truc(); p = g + ax * D + duoi * 0.03; E.location = Vector(p.tolist())
    vai = W @ PB[N_('LeftArm')].head; Pl.location = vai + Vector((0, 0, -0.6)) + (Vector(p.tolist()) - vai) * 0.3
# góc cực: khuỷu tay thấp nhất
dat(next(a for a in bpy.data.actions if a.name.split('_')[0] == DS[0])); sc.frame_set(1); up(); dich()
tot = None
for g in range(-180, 180, 15):
    ik.pole_angle = math.radians(g); ik.mute = False; up(); z = (W @ PB[LF].head).z; ik.mute = True; up()
    if tot is None or z < tot[0]: tot = (z, g)
ik.pole_angle = math.radians(tot[1]); print('góc cực', tot[1])
for ten in DS:
    src = next(a for a in bpy.data.actions if a.name.split('_')[0] == ten); f0, f1 = [int(x) for x in src.frame_range]
    moi = bpy.data.actions.new(src.name + '_tt'); moi.use_fake_user = True; xa = []
    for f in range(f0, f1 + 1):
        dat(src); sc.frame_set(f); up(); dich(); ik.mute = False; up()
        M = {pb.name: pb.matrix.copy() for pb in PB}; ik.mute = True
        xa.append((W @ PB[N_('LeftHand')].head - E.location).length)
        dat(None)
        for pb in sorted(PB, key=lambda p: len(p.bone.parent_recursive)): pb.matrix = M[pb.name]; up()
        arm.animation_data.action = moi
        for pb in PB:
            pb.rotation_mode = 'QUATERNION'
            for k in ('location', 'rotation_quaternion', 'scale'): pb.keyframe_insert(k, frame=f, group=pb.name)
        arm.animation_data.action = None
    ten_cu = src.name; bpy.data.actions.remove(src); moi.name = ten_cu
    print('tay trái → ốp lót', ten, f1 - f0 + 1, 'khung · tay cách đích tb', round(float(np.mean(xa)), 3), 'm')
PB[LF].constraints.remove(ik)
for o in (E, Pl): bpy.data.objects.remove(o, do_unlink=True)
for t_ in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(t_)
for a in bpy.data.actions:
    tr = arm.animation_data.nla_tracks.new(); tr.name = a.name; tr.strips.new(tr.name, int(a.frame_range[0]), a); tr.mute = True
dat(None)
bpy.ops.export_scene.gltf(filepath=RA, export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=True)
print('xong', RA)
