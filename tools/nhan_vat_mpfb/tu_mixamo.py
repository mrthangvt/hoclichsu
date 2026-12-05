# Nhân vật bộ đội đã gắn xương trên Mixamo (anh Thắng) → glb cho khop_rig.py
#   python3 -I tu_mixamo.py bodoidienbien.fbx ra.glb
# - bỏ động tác Mixamo, bỏ mặt vải lật (bản tải lên Mixamo có vải hai lớp mặt để Mixamo vẽ hai mặt; web tự vẽ hai mặt)
# - co ngón thành tư thế nắm rồi đưa vào tư thế nghỉ (tay ôm súng)
import sys, math, bpy, bmesh
from mathutils.kdtree import KDTree
IN, OUT = sys.argv[1], sys.argv[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=IN, automatic_bone_orientation=False)
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
A = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]; M = [o for o in bpy.data.objects if o.type == 'MESH'][0]
if A.animation_data: A.animation_data.action = None
for pb in A.pose.bones: pb.matrix_basis.identity()
vl = bpy.context.view_layer; vl.update()
# FBX không có đuôi xương: Blender tự đặt độ dài → khop_rig tính tỉ lệ kéo dài tay chân sai (cẳng tay bị kéo thành dải mỏng).
# Đặt đuôi xương tay chân về đầu xương con thật
vl.objects.active = A
with bpy.context.temp_override(active_object=A, object=A, selected_objects=[A]):
    bpy.ops.object.mode_set(mode='EDIT')
    E = A.data.edit_bones
    for a_, b_ in (('Arm', 'ForeArm'), ('ForeArm', 'Hand'), ('UpLeg', 'Leg'), ('Leg', 'Foot'), ('Foot', 'ToeBase'), ('Shoulder', 'Arm'), ('Neck', 'Head')):
        for s_ in ('Left', 'Right', ''):
            x, y = E.get('mixamorig:' + s_ + a_), E.get('mixamorig:' + s_ + b_)
            if x and y and (y.head - x.head).length > 1e-4:
                x.tail = y.head.copy()
    bpy.ops.object.mode_set(mode='OBJECT')
# mặt vải lật: cặp mặt tâm cách nhau < 2,5 mm, pháp tuyến ngược nhau → bỏ mặt quay vào trong (gần trục thân hơn)
bm = bmesh.new(); bm.from_mesh(M.data); bm.faces.ensure_lookup_table(); bm.normal_update()
kd = KDTree(len(bm.faces))
for f in bm.faces: kd.insert(f.calc_center_median(), f.index)
kd.balance()
mw = M.matrix_world
xoa = set()
from mathutils.geometry import intersect_point_line
DOAN = [(A.matrix_world @ b.head_local, A.matrix_world @ b.tail_local) for b in A.data.bones if 'Hand' not in b.name[-6:] or True]
def xa_truc(p):   # khoảng cách tới đoạn xương gần nhất (mặt trong gần xương hơn)
    best = 1e9
    for h, t in DOAN:
        q, u = intersect_point_line(p, h, t); u = min(max(u, 0), 1); q = h + (t - h) * u
        best = min(best, (p - q).length)
    return best
for f in bm.faces:
    if f.index in xoa: continue
    c = f.calc_center_median()
    for (co, j, d) in kd.find_range(c, 0.0025):
        if j == f.index or j in xoa: continue
        g = bm.faces[j]
        if f.normal.dot(g.normal) < -0.8:
            xoa.add(j if xa_truc(mw @ co) < xa_truc(mw @ c) else f.index); break
bmesh.ops.delete(bm, geom=[bm.faces[i] for i in xoa], context='FACES_ONLY')
bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
bm.to_mesh(M.data); bm.free()
print('bo mat lat', len(xoa), 'con dinh', len(M.data.vertices))
# co ngón
for pb in A.pose.bones:
    n = pb.name
    if 'Hand' in n and n[-1] in '123':
        pb.rotation_mode = 'XYZ'; a = 58
        pb.rotation_euler = (math.radians(a * .45), 0, math.radians(-a * .3 if 'Right' in n else a * .3)) if 'Thumb' in n else (math.radians(a), 0, 0)
vl.update()
md = [m for m in M.modifiers if m.type == 'ARMATURE'][0]
with bpy.context.temp_override(object=M, active_object=M): bpy.ops.object.modifier_apply(modifier=md.name)
vl.objects.active = A
with bpy.context.temp_override(active_object=A, object=A, selected_objects=[A]):
    bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode='OBJECT')
M.modifiers.new('Armature', 'ARMATURE').object = A
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animations=False, export_skins=True, export_yup=True)
print('xong')
