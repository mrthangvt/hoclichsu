"""Chuyển động tác Mixamo (FBX) sang khung bộ đội ĐBP (Rig_QDND_V2 của linh_balo / linh_moi), xuất .glb CHỈ có khung + động tác
(web nạp như xucdat.glb, gắn vào CLIPS_L0 / CLIPS_L theo tên xương). Giữ nguyên biến đổi nút khung (xoay 90°, tỉ lệ 0,9865) để
rãnh hông khớp với khung trên web — khác chuyen_dong_tac.py (áp biến đổi vào xương).

python3 -I dong_tac_dbp.py <khung_cu_raw.glb> <ra.glb> <thư mục FBX> ten=Tệp.fbx[:tc][@a-b] ...
  :tc   tại chỗ (bỏ dời ngang của hông)      @a-b  chỉ lấy khung a..b

Cách đổi: mỗi xương xoay tối thiểu cho trùng hướng xương nguồn lúc nghỉ (hướng xương = đầu xương con − đầu xương, không dùng đuôi
xương vì glTF/FBX không lưu đuôi), rồi mỗi khung áp độ xoay thế giới của xương nguồn so với lúc nghỉ; hông dời theo tỉ lệ chiều cao hông."""
import bpy, sys, os
from mathutils import Matrix, Vector
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
VAO, RA, THU_MUC = argv[0], argv[1], argv[2]
CLIP = []
for a in argv[3:]:
    ten, _, r = a.partition('='); p = r.split(':'); tep, _, kh = p[0].partition('@')
    CLIP.append((ten, tep, 'tc' in p[1:], tuple(int(x) for x in kh.split('-')) if kh else None))
bpy.ops.wm.read_factory_settings(use_empty=True)
def nhap(f):
    truoc = set(bpy.data.objects)
    (bpy.ops.import_scene.fbx if f.lower().endswith('.fbx') else bpy.ops.import_scene.gltf)(filepath=f)
    return [o for o in bpy.data.objects if o not in truoc]
def nghi(arm):
    if arm.animation_data: arm.animation_data.action = None
    for pb in arm.pose.bones: pb.matrix_basis = Matrix()
    bpy.context.view_layer.update()
def rq(M): return M.to_3x3().normalized().to_quaternion()
def huong(M, b):                                                   # hướng xương (thế giới) theo đầu xương con
    c = next((c for c in b.children if (c.head_local - b.head_local).length > 1e-4), None)
    d = (c.head_local - b.head_local) if c else (b.tail_local - b.head_local)
    return (M.to_3x3() @ d).normalized()
def mat_truoc(M, arm):
    r = (M @ arm.data.bones['mixamorig:RightArm'].head_local) - (M @ arm.data.bones['mixamorig:LeftArm'].head_local)
    f = Vector((0, 0, 1)).cross(r); f.z = 0; return f.normalized()

moi = nhap(VAO)
ARM = next(o for o in moi if o.type == 'ARMATURE')
for o in moi:
    if o.type != 'ARMATURE': bpy.data.objects.remove(o, do_unlink=True)
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
nghi(ARM)
MA = ARM.matrix_world.copy(); MAi = MA.inverted(); sA = MA.to_scale()[0]
TEN = [b.name for b in ARM.data.bones]
REST = {b.name: MA @ b.matrix_local for b in ARM.data.bones}                  # nghỉ, thế giới (có tỉ lệ khung)
fT = mat_truoc(MA, ARM); hipT = REST['mixamorig:Hips'].translation.z
print('khung', ARM.name, len(TEN), 'xương · hông cao', round(hipT, 3))

def doi(ten, tep, taiCho, kh=None):
    src = nhap(os.path.join(THU_MUC, tep)); S = next(o for o in src if o.type == 'ARMATURE')
    A = S.animation_data.action if S.animation_data else None
    if not A: print('không có động tác', tep); return None
    S.animation_data.action = None; nghi(S)
    Ms = S.matrix_world.copy()
    q = mat_truoc(Ms, S).rotation_difference(fT); Q = q.to_matrix().to_4x4()
    restS = {b.name: (Q @ Ms @ b.matrix_local) for b in S.data.bones}; rS = {n: rq(m) for n, m in restS.items()}
    hipS = restS['mixamorig:Hips'].translation.z; k = hipT / max(1e-6, hipS)
    REF = {}
    for n in TEN:
        Rt = rq(REST[n])
        if n in restS and n != 'mixamorig:Hips':
            Rt = huong(MA, ARM.data.bones[n]).rotation_difference(huong(Q @ Ms, S.data.bones[n])) @ Rt
        REF[n] = Rt
    S.animation_data.action = A
    try: S.animation_data.action_slot = A.slots[0]
    except Exception: pass
    act = bpy.data.actions.new(ten); act.use_fake_user = True
    ARM.animation_data_create(); ARM.animation_data.action = act
    f0, f1 = int(A.frame_range[0]), int(A.frame_range[1]); sc = bpy.context.scene; p0 = None
    if kh: f0, f1 = max(f0, kh[0]), min(f1, kh[1])
    SC = Matrix.Scale(sA, 4)
    for j, f in enumerate(range(f0, f1 + 1)):
        sc.frame_set(f); bpy.context.view_layer.update()
        WS = {pb.name: (Q @ Ms @ pb.matrix) for pb in S.pose.bones}
        hp = WS['mixamorig:Hips'].translation
        if p0 is None: p0 = hp.copy()
        MW = {}
        for n in TEN:
            b = ARM.data.bones[n]
            if n in WS: R = rq(WS[n]) @ rS[n].inverted() @ REF[n]
            else: R = rq(MW[b.parent.name] @ REST[b.parent.name].inverted() @ REST[n])
            if b.parent: t = (MW[b.parent.name] @ (REST[b.parent.name].inverted() @ REST[n])).translation
            else:
                d = (hp - p0) * k; t = REST[n].translation + Vector((0 if taiCho else d.x, 0 if taiCho else d.y, 0))
                t.z = REST[n].translation.z + (hp.z - restS[n].translation.z) * k
            MW[n] = Matrix.Translation(t) @ R.to_matrix().to_4x4() @ SC
        for n in TEN:                                                           # thế giới → không gian khung → cục bộ xương
            pb = ARM.pose.bones[n]; b = pb.bone
            mA = MAi @ MW[n]
            if b.parent: pb.matrix_basis = (b.parent.matrix_local.inverted() @ b.matrix_local).inverted() @ (MAi @ MW[b.parent.name]).inverted() @ mA
            else: pb.matrix_basis = b.matrix_local.inverted() @ mA
            pb.keyframe_insert('location', frame=j + 1); pb.keyframe_insert('rotation_quaternion', frame=j + 1)
    for o in src: bpy.data.objects.remove(o, do_unlink=True)
    print('động tác', ten, '←', tep, kh or '', f1 - f0 + 1, 'khung', '(tại chỗ)' if taiCho else '')
    return act
for pb in ARM.pose.bones: pb.rotation_mode = 'QUATERNION'
ACTS = {}
for ten, tep, tc, kh in CLIP:
    a = doi(ten, tep, tc, kh)
    if a: ACTS[ten] = a
for a in list(bpy.data.actions):
    if a.name not in ACTS: bpy.data.actions.remove(a)
nghi(ARM)
bpy.ops.export_scene.gltf(filepath=RA, export_format='GLB', export_animations=True, export_animation_mode='ACTIONS', export_skins=False,
                          export_force_sampling=True, export_frame_step=2)
print('xong', RA, list(ACTS))
