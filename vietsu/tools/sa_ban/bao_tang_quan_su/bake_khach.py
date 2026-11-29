# Bảo tàng Quân sự 3D — nướng nhân vật tham quan: lưới có xương (Mixamo) + bộ động tác chung → một GLB.
# Chạy (bpy làm thư viện):  python3 bake_khach.py <nguồn .glb|.blend|.fbx> <ra.glb> <cao m> [tam_giac] [kho _KHO-CHUNG]
# Động tác (tên trong GLB): dung (Happy Idle), di (Walk, bỏ trôi gốc), chi (Pointing — chỉ tay vào hiện vật/bảng),
#   ngoi (Male Sitting Pose — ngồi ghế xe). Cách chuyển động tác giống nhan_vat_lai/bake_glb.py: xoay thế giới từng xương
#   so với tư thế nghỉ; hông đặt bằng cách hạ khớp thấp nhất chạm đất (riêng "ngoi": hạ mông xuống z = 0, chân thòng xuống dưới).
import bpy, sys, os, math
import numpy as np
from mathutils import Vector, Matrix
SRC, RA, CAO = sys.argv[1], sys.argv[2], float(sys.argv[3])
DT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dong_tac') + '/'   # động tác lái xe (Mixamo) đi kèm công cụ
import re
TAM_GIAC = int(sys.argv[4]) if len(sys.argv) > 4 else 8000
KHO = (sys.argv[5] if len(sys.argv) > 5 else '/mnt/user-data/uploads/_KHO-CHUNG').rstrip('/') + '/'
CLIP = [('dung', 'dong-tac/_nguon_fbx/Happy Idle.fbx', 1, 61, 2), ('di', 'dong-tac/_nguon_fbx/Walk.fbx', 1, 31, 1),
        ('chi', 'dong-tac/_nguon_fbx/Pointing.fbx', 1, 84, 2), ('ngoi', 'nhan-vat/LinhQDVN1972/Male Sitting Pose (5).fbx', 1, 2, 1),
        ('lai', DT + 'Driving_1.fbx', 1, 151, 3), ('coi', DT + 'Honking_Horn.fbx', 1, 101, 2)]
if os.environ.get('NGOI'): CLIP[3] = ('ngoi', os.environ['NGOI'], 1, 2, 1)
if os.environ.get('CHI_NGOI'): CLIP = CLIP[3:]
def duong(f): return f if f.startswith('/') else KHO + f
def chuan_ten(src):   # mixamorig4:Hips → mixamorig:Hips
    for b in src.data.bones: b.name = re.sub(r'^mixamorig\d*:', 'mixamorig:', b.name)   # chỉ thử dáng ngồi
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.fps = 30
if SRC.endswith('.blend'):
    bpy.ops.wm.open_mainfile(filepath=SRC); sc = bpy.context.scene; sc.render.fps = 30
elif SRC.endswith('.fbx'): bpy.ops.import_scene.fbx(filepath=SRC)
else: bpy.ops.import_scene.gltf(filepath=SRC)
arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
me = [o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)][0]
if arm.animation_data:                                    # bỏ động tác cũ đi kèm tệp nguồn (GLB nhập vào thành rãnh NLA)
    arm.animation_data.action = None
    for tr in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(tr)
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
for o in list(bpy.data.objects):
    if o not in (arm, me) and o.type == 'MESH': bpy.data.objects.remove(o, do_unlink=True)   # bỏ súng, đồ kèm
arm.name = 'rig'; me.name = os.path.splitext(os.path.basename(RA))[0]
for pb in arm.pose.bones: pb.location = (0, 0, 0); pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = (1, 0, 0, 0); pb.scale = (1, 1, 1)
bpy.context.view_layer.update()

def levels(a):
    lv = {}
    for b in a.data.bones:
        n = 0; p = b.parent
        while p: n += 1; p = p.parent
        lv.setdefault(n, []).append(b.name)
    return [lv[k] for k in sorted(lv)]
LV = levels(arm)
NGON = ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky', '_End', 'HeadTop')
KEY = [b.name for b in arm.data.bones if not any(t in b.name for t in NGON)]
tw = arm.matrix_world
Ht0 = tw @ arm.data.bones['mixamorig:Hips'].matrix_local
CHAM = ['mixamorig:LeftToeBase', 'mixamorig:RightToeBase', 'mixamorig:LeftFoot', 'mixamorig:RightFoot', 'mixamorig:Hips', 'mixamorig:LeftLeg', 'mixamorig:RightLeg']
bb = [me.matrix_world @ Vector(v) for v in me.bound_box]; z0 = min(v.z for v in bb)

def retarget(src, f):
    sc.frame_set(int(f)); sw = src.matrix_world
    Hs0 = sw @ src.data.bones['mixamorig:Hips'].matrix_local
    Gi = (Ht0.to_quaternion() @ Hs0.to_quaternion().inverted()).inverted()
    for pb in arm.pose.bones: pb.location = (0, 0, 0); pb.rotation_quaternion = (1, 0, 0, 0)
    bpy.context.view_layer.update()
    for lv in LV:
        for n in lv:
            if n not in src.pose.bones or n not in arm.pose.bones or any(t in n for t in NGON): continue
            sp, tp = src.pose.bones[n], arm.pose.bones[n]
            Ms, Ms0 = sw @ sp.matrix, sw @ src.data.bones[n].matrix_local
            Mt0 = tw @ arm.data.bones[n].matrix_local
            Rq = Ms.to_quaternion() @ Ms0.to_quaternion().inverted() @ Gi @ Mt0.to_quaternion()
            pos = (tw @ tp.matrix).translation
            tp.matrix = tw.inverted() @ (Matrix.Translation(pos) @ (Rq.to_matrix() @ Matrix.Diagonal(Mt0.to_scale())).to_4x4())
        bpy.context.view_layer.update()

def ground(ngoi):
    hp = arm.pose.bones['mixamorig:Hips']
    if ngoi: dz = z0 - (tw @ hp.head).z                     # mông (khớp hông) ở z = 0 → đặt nhân vật lên mặt ghế
    else: dz = z0 + 0.02 - min((tw @ arm.pose.bones[n].head).z for n in CHAM if n in arm.pose.bones)
    M = Matrix.Translation((0, 0, dz)) @ (tw @ hp.matrix); hp.matrix = tw.inverted() @ M
    bpy.context.view_layer.update()

# ---- giảm lưới
bpy.context.view_layer.objects.active = me
for m in list(me.modifiers):
    if m.type != 'ARMATURE': me.modifiers.remove(m)
n_tri = sum(len(p.vertices) - 2 for p in me.data.polygons)
if n_tri > TAM_GIAC * 1.1:
    w = me.modifiers.new('Weld', 'WELD'); w.merge_threshold = 0.0004 * max(me.dimensions)
    dm = me.modifiers.new('Dec', 'DECIMATE'); dm.ratio = TAM_GIAC / n_tri
    for nm in ('Weld', 'Dec'):
        me.modifiers.move(me.modifiers.find(nm), 0 if nm == 'Weld' else 1)
        with bpy.context.temp_override(object=me, active_object=me): bpy.ops.object.modifier_apply(modifier=nm)
print('tam giác', n_tri, '→', sum(len(p.vertices) - 2 for p in me.data.polygons))
with bpy.context.temp_override(object=me, active_object=me):
    bpy.ops.object.vertex_group_limit_total(limit=4); bpy.ops.object.vertex_group_normalize_all(lock_active=False)
# tệp .blend của kho: dựng lại vật liệu đơn giản (ảnh màu) để xuất glTF đúng màu
if SRC.endswith('.blend'):
    im = [i for i in bpy.data.images if 'basecolor' in i.name.lower() or 'color' in i.name.lower()][0]
    mat = bpy.data.materials.new('vai'); mat.use_nodes = True; nt = mat.node_tree; bs = nt.nodes['Principled BSDF']
    tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = im; nt.links.new(tx.outputs['Color'], bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value = 0.85; bs.inputs['Metallic'].default_value = 0
    me.data.materials.clear(); me.data.materials.append(mat)
# ảnh màu ≤ 1024
for im in bpy.data.images:
    if im.size[0] > 1024: im.scale(1024, 1024)

# ---- đưa tư thế nghỉ của lưới về đúng tư thế nghỉ của bộ động tác (T-pose Mixamo). Nguồn A-pose mà chuyển thẳng
#      sẽ lệch cả tay ra sau lưng (như bị trói) → xoay từng xương cho trùng hướng xương nguồn rồi "áp làm tư thế nghỉ".
def canh_nghi():
    before = set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=KHO + CLIP[0][1])
    new = [o for o in bpy.data.objects if o not in before]; src = [o for o in new if o.type == 'ARMATURE'][0]
    sw = src.matrix_world; Hs0 = sw @ src.data.bones['mixamorig:Hips'].matrix_local
    G = Ht0.to_quaternion() @ Hs0.to_quaternion().inverted()
    lech = 0
    for lv in LV:
        for n in lv:
            if n not in src.data.bones or n not in arm.pose.bones or any(t in n for t in NGON) or not any(k in n for k in ('Shoulder', 'Arm', 'Hand')): continue   # chỉ chuỗi tay
            sb = src.data.bones[n]; d_s = G @ ((sw @ sb.tail_local) - (sw @ sb.head_local)).normalized()
            tp = arm.pose.bones[n]; h, t = tw @ tp.head, tw @ tp.tail; d_t = (t - h).normalized()
            q = d_t.rotation_difference(d_s); lech = max(lech, q.angle)
            if q.angle > math.radians(8): print('  xương', n, round(math.degrees(q.angle)))
            M = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ (tw @ tp.matrix)
            tp.matrix = tw.inverted() @ M
        bpy.context.view_layer.update()
    for o in new: bpy.data.objects.remove(o, do_unlink=True)
    print('lệch tư thế nghỉ tối đa %.0f°' % math.degrees(lech))
    if lech < math.radians(4): return
    if me.data.shape_keys: me.shape_key_clear()
    am = [m for m in me.modifiers if m.type == 'ARMATURE'][0]; nm = am.name
    with bpy.context.temp_override(object=me, active_object=me): bpy.ops.object.modifier_apply(modifier=nm)
    a2 = me.modifiers.new(nm, 'ARMATURE'); a2.object = arm
    bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='POSE')
    bpy.ops.pose.select_all(action='SELECT'); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode='OBJECT')
    for pb in arm.pose.bones: pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
    bpy.context.view_layer.update()
canh_nghi()
bb = [me.matrix_world @ Vector(v) for v in me.bound_box]; z0 = min(v.z for v in bb)

acts = []
CHAN = [b for b in KEY if any(k in b for k in ('Leg', 'Foot', 'ToeBase')) and 'UpLeg' not in b]; CHAN_NGOI = {}
for ten, f, f0, f1, buoc in CLIP:
    before = set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=duong(f))
    new = [o for o in bpy.data.objects if o not in before]; src = [o for o in new if o.type == 'ARMATURE'][0]; chuan_ten(src)
    for o in new:
        if o is not src: bpy.data.objects.remove(o, do_unlink=True)
    act = bpy.data.actions.new(ten); ad = arm.animation_data or arm.animation_data_create(); ad.action = act
    frames = list(range(f0, f1 + 1, buoc)) if f1 > f0 else [f0]
    for i, fr in enumerate(frames):
        retarget(src, fr)
        if ten == 'ngoi' and i == 0: CHAN_NGOI.update({n: arm.pose.bones[n].rotation_quaternion.copy() for n in CHAN})
        if ten in ('lai', 'coi') and CHAN_NGOI:   # ghế Jeep thấp: chân lấy theo dáng ngồi ghế (đùi ngang, cẳng chân thẳng đứng)
            for n in CHAN: arm.pose.bones[n].rotation_quaternion = CHAN_NGOI[n]
            bpy.context.view_layer.update()
        ground(ten in ('ngoi', 'lai', 'coi'))
        for n in KEY:
            pb = arm.pose.bones[n]; pb.keyframe_insert('rotation_quaternion', frame=i * buoc + 1)
            if n == 'mixamorig:Hips': pb.keyframe_insert('location', frame=i * buoc + 1)
    if len(frames) == 1:                                    # dáng tĩnh: thêm một khoá để có độ dài
        for n in KEY:
            pb = arm.pose.bones[n]; pb.keyframe_insert('rotation_quaternion', frame=31)
            if n == 'mixamorig:Hips': pb.keyframe_insert('location', frame=31)
    act.use_fake_user = True; acts.append(act); bpy.data.objects.remove(src, do_unlink=True)
    print('clip', ten, len(frames), 'khung')
for a in list(bpy.data.actions):
    if a not in acts: bpy.data.actions.remove(a)
ad = arm.animation_data; ad.action = None
for a in acts:
    tr = ad.nla_tracks.new(); tr.name = a.name; st = tr.strips.new(a.name, 1, a); st.name = a.name
# tỉ lệ: dáng đứng → cao CAO m, tâm ở gốc, chân ở z = 0
for tr in ad.nla_tracks: tr.mute = True
ad.action = acts[0]
def do():
    sc.frame_set(1); bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); ev = me.evaluated_get(dg); mm = ev.to_mesh()
    co = np.array([me.matrix_world @ v.co for v in mm.vertices]); ev.to_mesh_clear(); return co
co = do(); k2 = CAO / np.ptp(co[:, 2])
# đưa rig + lưới về một gốc chung trước khi đổi tỉ lệ
if me.parent is not arm: me.parent = arm; me.matrix_parent_inverse = arm.matrix_world.inverted()
arm.scale = [s * k2 for s in arm.scale]; bpy.context.view_layer.update(); co = do()
arm.location.x -= (co[:, 0].max() + co[:, 0].min()) / 2; arm.location.y -= (co[:, 1].max() + co[:, 1].min()) / 2; arm.location.z -= co[:, 2].min()
bpy.context.view_layer.update(); co = do(); print('cao %.2f' % np.ptp(co[:, 2]))
# độ cao mông khi ngồi (để đặt lên ghế xe)
ad.action = [a for a in acts if a.name == 'lai'][0] if any(a.name == 'lai' for a in acts) else acts[-1]; sc.frame_set(1); bpy.context.view_layer.update()
print('mong_ngoi', round((arm.matrix_world @ arm.pose.bones['mixamorig:Hips'].head).z, 3))
ad.action = None
for tr in ad.nla_tracks: tr.mute = False
bpy.ops.export_scene.gltf(filepath=RA, export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS',
                          export_force_sampling=False, export_optimize_animation_size=True, export_def_bones=True,
                          export_image_format='JPEG', export_jpeg_quality=82, export_normals=True, export_tangents=False,
                          export_morph=False, export_skins=True, export_all_influences=False, export_apply=False)
print('xong', RA, os.path.getsize(RA) // 1024, 'KB')
