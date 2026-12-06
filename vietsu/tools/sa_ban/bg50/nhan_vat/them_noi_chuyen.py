"""Biên Giới 1950 V0.6 (anh Thắng 06/12): thêm động tác 'noi' (Bác Hồ đứng nói chuyện trước hàng quân) vào .glb đã có động tác 'dung'
(Standing Idle của Mixamo, đổi bằng chuyen_dong_tac.py). Kho động tác chưa có Mixamo "Talking" nên dựng tay: lấy 'dung' làm nền,
tay phải co khuỷu đưa ra trước ngang bụng-ngực, lòng bàn tay nhịp lên xuống theo câu nói, đầu gật nhẹ; tay trái thả tự nhiên.
python3 -I them_noi_chuyen.py <vào.glb> <ra.glb> [số giây, mặc định 6]"""
import bpy, sys, math
from mathutils import Matrix, Vector, Quaternion
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
VAO, RA = argv[0], argv[1]; GIAY = float(argv[2]) if len(argv) > 2 else 6.0
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=VAO)
for a in bpy.data.actions: a.use_fake_user = True
A = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); sc = bpy.context.scene; vl = bpy.context.view_layer
A.animation_data_create()
# Động tác Mixamo tải "with skin" (Standing Idle, Waving) qua chuyen_dong_tac.py ra nằm ngửa (trục lên của hông lệch 90° quanh X):
# dựng đứng lại từng khung — xoay hông quanh trục X thế giới cho đầu ở trên hông, đặt hông về cao lúc nghỉ.
_W = A.matrix_world; _Wi = _W.inverted(); vl.update()
for pb in A.pose.bones: pb.matrix_basis.identity()
vl.update(); HIP0 = (_W @ A.pose.bones['mixamorig:Hips'].head).copy()
for a in list(bpy.data.actions):
    A.animation_data.action = a; g0, g1 = (int(x) for x in a.frame_range); sc.frame_set(g0); vl.update()
    hb = A.pose.bones['mixamorig:Hips']; d = (_W @ A.pose.bones['mixamorig:Head'].head) - (_W @ hb.head)
    if d.z > 0.3: continue
    q = d.normalized().rotation_difference(Vector((0, 0, 1))); print('dựng đứng', a.name, [round(x, 2) for x in d])
    for f in range(g0, g1 + 1):
        sc.frame_set(f); vl.update(); h = _W @ hb.head
        Mn = Matrix.Translation(Vector((h.x, h.y, HIP0.z + (h.z - HIP0.z) * 0))) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ (_W @ hb.matrix)
        hb.matrix = _Wi @ Mn; vl.update(); hb.rotation_mode = 'QUATERNION'
        hb.keyframe_insert('location', frame=f, group=hb.name); hb.keyframe_insert('rotation_quaternion', frame=f, group=hb.name)
nen = next(a for a in bpy.data.actions if a.name.split('_')[0] == 'dung' or a.name == 'dung')
f0, f1 = (int(x) for x in nen.frame_range); fps = 30; N = int(GIAY * fps)
B = lambda n: A.pose.bones['mixamorig:' + n]
W = A.matrix_world; Wi = W.inverted()
def wpos(n, tail=False): b = B(n); return W @ (b.tail if tail else b.head)
A.animation_data.action = nen; sc.frame_set(f0); vl.update()
up = Vector((0, 0, 1))
ph = (wpos('RightShoulder') - wpos('LeftShoulder')); ph.z = 0; ph.normalize()      # bên phải nhân vật
fw = up.cross(ph).normalized()
if (wpos('LeftToeBase') - wpos('LeftFoot')).dot(fw) < 0: fw = -fw
print('fw', fw, 'phai', ph)
moi = bpy.data.actions.new('noi'); moi.use_fake_user = True
def huong(n, d):
    """xoay xương n (quanh đầu xương) cho trục xương trùng hướng thế giới d"""
    b = B(n); vl.update(); h = W @ b.head; t = W @ b.tail; cur = (t - h).normalized()
    q = cur.rotation_difference(d.normalized()); Mw = W @ b.matrix
    Mn = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ Mw
    b.matrix = Wi @ Mn; vl.update()
for k in range(N + 1):
    t = k / fps; fn = f0 + (k % max(1, (f1 - f0)))
    A.animation_data.action = nen; sc.frame_set(fn); vl.update()
    # nhịp nói: hai nhịp chồng nhau (câu dài + nhấn chữ), không đều cho đỡ máy móc
    s = 0.6 * math.sin(2 * math.pi * t / 2.3) + 0.4 * math.sin(2 * math.pi * t / 0.9 + 1.1)
    huong('RightArm', -up * 0.88 + fw * 0.30 + ph * 0.12)
    huong('RightForeArm', fw * 0.80 + up * (0.30 + 0.22 * s) - ph * 0.30)
    huong('RightHand', fw * 0.85 + up * (0.20 + 0.25 * s) - ph * 0.15)
    huong('LeftArm', -up * 0.97 + fw * 0.06 - ph * 0.10)
    huong('LeftForeArm', -up * 0.90 + fw * 0.25 - ph * 0.02)
    hd = B('Head'); vl.update(); h = W @ hd.head
    q = Quaternion(ph, math.radians(3.5 * s - 2)); hd.matrix = Wi @ (Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ (W @ hd.matrix)); vl.update()
    A.animation_data.action = moi
    for pb in A.pose.bones:
        pb.rotation_mode = 'QUATERNION'
        for p_ in ('location', 'rotation_quaternion'): pb.keyframe_insert(p_, frame=1 + k, group=pb.name)
    A.animation_data.action = nen
A.animation_data.action = None
print('noi', N + 1, 'khung')
bpy.ops.export_scene.gltf(filepath=RA, export_format='GLB', export_animations=True, export_animation_mode='ACTIONS', export_skins=True, export_force_sampling=True, export_frame_range=False)
print('xong', RA, [a.name for a in bpy.data.actions])
