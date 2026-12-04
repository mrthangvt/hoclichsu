"""Tổ cối 3 người (anh Thắng 04/12/2026, Bình Giã: "tổ chiến đấu với pháo cối có 3 người ... thao tác với pháo chứ không cầm AK47").
Từ mẫu bộ đội có xương (mtb_sua2.glb: mtb + súng gắn tay phải + các động tác) làm mẫu KHÔNG SÚNG với ba động tác đứng tại chỗ:
  ngamcoi — pháo thủ số 1 quỳ một gối cạnh cối (chân của 'quy'), hai tay đặt lên kính ngắm / thân nòng bên phải người, chỉnh nhẹ
  napcoi  — pháo thủ số 2 đứng cạnh nòng, cúi người, hai tay đưa quả đạn lên miệng nòng rồi thả (vòng 2,4 s), quả đạn trong tay
  chihuy  — tổ trưởng đứng phía sau, tay phải giơ cao chỉ hướng mục tiêu rồi phất xuống ra lệnh bắn, tay trái chống hông (04/12: bản trước hai tay buông bị IK kéo ra sau lưng)
Vị trí tay tính theo hệ toạ độ thân người từng khung (hông, hướng mặt), IK hai đoạn cho mỗi tay, nướng thành khung khoá.
Kích thước cối 82: miệng nòng cao 1,13 m, trước bệ 0,6 m (props/khi-tai/coi82.glb, mũi +Z). Đặt người trong cảnh: bien_dao_bg_canh.js › COI.
/tmp/bpyenv/bin/python lam_to_coi.py <mtb_sua2.glb> <ra.glb>          (bpy làm thư viện)"""
import bpy, sys, math
from mathutils import Vector, Matrix
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
VAO, RA = argv[0], argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=VAO)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); sc = bpy.context.scene; PB = arm.pose.bones; W = arm.matrix_world; W3 = W.to_3x3()
for o in [o for o in bpy.data.objects if o.type == 'MESH' and (o.parent_type == 'BONE' or o.name.lower().startswith(('sung', 'ak', 'icosphere')))]: bpy.data.objects.remove(o, do_unlink=True)
for a in bpy.data.actions: a.use_fake_user = True
arm.animation_data_create()
N_ = lambda s: 'mixamorig:' + s
A = lambda n: next(a for a in bpy.data.actions if a.name.split('_')[0] == n)
def dat(a):
    arm.animation_data.action = a
    if a is not None:
        try: arm.animation_data.action_slot = a.slots[0]
        except Exception: pass
up = lambda: bpy.context.view_layer.update()
dat(None)
for pb in PB: pb.matrix_basis.identity()
up()
P = lambda n: W @ PB[N_(n)].head
PH = (P('RightArm') - P('LeftArm')); PH.z = 0; PH.normalize(); TR = Vector((0, 0, 1)).cross(PH).normalized()   # bên phải người, phía trước mặt
if TR.dot(Vector((0, -1, 0))) < 0: TR = -TR
H0 = P('HeadTop_End').z - min(P('LeftToeBase').z, P('LeftFoot').z); K = H0 / 1.68; print('cao', round(H0, 3), 'phải', PH, 'trước', TR)
Z0 = min(P('LeftToeBase').z, P('LeftFoot').z)
E = {}
for t in ('L', 'R', 'pL', 'pR'): E[t] = bpy.data.objects.new('e' + t, None); bpy.context.collection.objects.link(E[t])
IK = {}
for s, fa in (('L', 'LeftForeArm'), ('R', 'RightForeArm')):
    c = PB[N_(fa)].constraints.new('IK'); c.target = E[s]; c.pole_target = E['p' + s]; c.chain_count = 2; c.pole_angle = math.radians(-90 if s == 'R' else -90); c.mute = True; IK[s] = c
def chinh_cuc():
    dat(A('dung')); sc.frame_set(1); up(); B = {pb.name: pb.matrix_basis.copy() for pb in PB}; dat(None)
    for pb in PB: pb.matrix_basis = B[pb.name]
    up(); hip = P('Hips'); g = Vector((hip.x, hip.y, Z0))
    E['L'].location = g - PH * (0.15 * K) + TR * (0.40 * K) + Vector((0, 0, 1.1 * K)); E['R'].location = g + PH * (0.15 * K) + TR * (0.40 * K) + Vector((0, 0, 1.1 * K))
    E['pL'].location = g - PH * (0.5 * K) + Vector((0, 0, 0.6 * K)) - TR * (0.1 * K); E['pR'].location = g + PH * (0.5 * K) + Vector((0, 0, 0.6 * K)) - TR * (0.1 * K)
    for s_, fa in (('L', 'LeftForeArm'), ('R', 'RightForeArm')):
        tot = None
        for a in range(-180, 180, 15):
            IK[s_].pole_angle = math.radians(a); IK[s_].mute = False; up(); z = P(fa).z; IK[s_].mute = True
            if tot is None or z < tot[0]: tot = (z, a)
        IK[s_].pole_angle = math.radians(tot[1]); print('góc cực', s_, tot[1])
    up()
chinh_cuc()
def cui(do):                                                           # cúi người: xoay Spine, Spine1 quanh trục ngang
    for n in ('Spine', 'Spine1'):
        pb = PB[N_(n)]; h = pb.matrix.translation.copy(); ax = (W3.inverted() @ PH).normalized()
        pb.matrix = Matrix.Translation(h) @ Matrix.Rotation(math.radians(-do / 2), 4, ax) @ Matrix.Translation(-h) @ pb.matrix; up()
def lam(ten, goc, n_kh, tay, cui_do=0.0, buong=False):
    """tay(u) → (đích tay trái, đích tay phải) theo (phải, trước, cao tính từ mặt đất) đơn vị mét; u = 0..1 trong vòng động tác"""
    src = A(goc); f0, f1 = [int(x) for x in src.frame_range]; moi = bpy.data.actions.new(ten); moi.use_fake_user = True
    for i in range(n_kh):
        u = i / n_kh; fs = f0 + (f1 - f0) * (0.5 if buong or goc in ('quy',) else u)
        dat(src); sc.frame_set(int(fs)); up(); B = {pb.name: pb.matrix_basis.copy() for pb in PB}
        dat(None)
        for pb in PB: pb.matrix_basis = B[pb.name]
        up(); cui(cui_do)
        hip = P('Hips'); goc_ = Vector((hip.x, hip.y, Z0))
        (lx, ly, lz), (rx, ry, rz) = tay(u)
        E['L'].location = goc_ + PH * (lx * K) + TR * (ly * K) + Vector((0, 0, lz * K)); E['R'].location = goc_ + PH * (rx * K) + TR * (ry * K) + Vector((0, 0, rz * K))
        E['pL'].location = goc_ - PH * (0.5 * K) + Vector((0, 0, 0.6 * K)) - TR * (0.1 * K); E['pR'].location = goc_ + PH * (0.5 * K) + Vector((0, 0, 0.6 * K)) - TR * (0.1 * K)
        for c in IK.values(): c.mute = False
        up(); M = {pb.name: pb.matrix.copy() for pb in PB}
        for c in IK.values(): c.mute = True
        for pb in sorted(PB, key=lambda p: len(p.bone.parent_recursive)): pb.matrix = M[pb.name]; up()
        arm.animation_data.action = moi
        for pb in PB:
            pb.rotation_mode = 'QUATERNION'
            for k in ('location', 'rotation_quaternion', 'scale'): pb.keyframe_insert(k, frame=1 + i, group=pb.name)
        arm.animation_data.action = None
    print('động tác', ten, '←', goc, n_kh, 'khung')
ss = lambda x: x * x * (3 - 2 * x)
# pháo thủ 1: quỳ, nòng ở bên phải người 0,55 m; tay phải ôm thân nòng, tay trái chỉnh kính ngắm; xoay nhẹ tay chỉnh
lam('ngamcoi', 'quy', 24, lambda u: ((0.30, 0.44 + 0.02 * math.sin(2 * math.pi * u), 0.60), (0.52, 0.30, 0.70 + 0.015 * math.sin(2 * math.pi * u + 1))))
# pháo thủ 2: đứng cạnh nòng (miệng nòng trước mặt 0,5 m, cao 1,13 m); nâng đạn lên miệng nòng (0–55 %), thả (55–70 %), hạ tay lấy quả mới (70–100 %)
def nap(u):
    if u < 0.55: k = ss(u / 0.55); z = 0.95 + 0.33 * k; y = 0.30 + 0.16 * k
    elif u < 0.7: k = (u - 0.55) / 0.15; z = 1.28 - 0.10 * k; y = 0.46
    else: k = ss((u - 0.7) / 0.3); z = 1.18 - 0.23 * k; y = 0.46 - 0.16 * k
    return ((-0.10, y, z), (0.10, y, z))
lam('napcoi', 'dung', 24, nap, cui_do=14)
# tổ trưởng: tay phải giơ cao chỉ mục tiêu (0–45 %), phất xuống ra lệnh (45–60 %), giữ (60–80 %), giơ lại (80–100 %); tay trái chống hông
def lenh(u):
    if u < 0.45: k = 0.0
    elif u < 0.6: k = ss((u - 0.45) / 0.15)
    elif u < 0.8: k = 1.0
    else: k = 1 - ss((u - 0.8) / 0.2)
    return ((-0.30, 0.02, 0.98), (0.30, 0.42 + 0.14 * k, 1.58 - 0.40 * k))
lam('chihuy', 'dung', 16, lenh, buong=True)
# quả đạn cối 82 trong tay pháo thủ 2: hình thoi dài 0,33 m, dính xương bàn tay phải (cả ba động tác đều có, đặt dọc cẳng tay — ở 'ngamcoi', 'chihuy' tay không cầm gì nên co nhỏ lại 0)
for c in list(IK.values()): c.id_data.pose.bones[c.id_data.pose.bones[0].name]  # (giữ tham chiếu)
for o in list(E.values()): bpy.data.objects.remove(o, do_unlink=True)
for n in ('RightForeArm', 'LeftForeArm'):
    for c in list(PB[N_(n)].constraints): PB[N_(n)].constraints.remove(c)
for a in list(bpy.data.actions):
    if a.name not in ('ngamcoi', 'napcoi', 'chihuy'): bpy.data.actions.remove(a)
for t_ in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(t_)
for a in bpy.data.actions:
    tr = arm.animation_data.nla_tracks.new(); tr.name = a.name; tr.strips.new(tr.name, 1, a); tr.mute = True
dat(None)
for pb in PB: pb.matrix_basis.identity()
bpy.ops.export_scene.gltf(filepath=RA, export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=True)
print('xong', RA)
