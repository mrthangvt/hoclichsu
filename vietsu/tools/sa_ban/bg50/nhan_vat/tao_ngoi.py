"""Thêm hai dáng ngồi ghế (một khung) vào mẫu có xương mixamo: 'NgoiGhe' (ngồi thùng xe, tay đặt trên đùi) và 'LaiXe' (tay đưa ra vô lăng).
Dáng dựng từ tư thế nghỉ bằng cách xoay từng đoạn xương tới hướng đích (hệ Blender: mặt −Y, trái +X, lên +Z).
python3 tao_ngoi.py <vào.plain.glb> <ra.plain.glb>"""
import bpy, sys
from mathutils import Vector
vao, ra = sys.argv[-2], sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=vao)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
for a in bpy.data.actions: a.use_fake_user = True
TRUOC, TRAI, LEN = Vector((0, -1, 0)), Vector((1, 0, 0)), Vector((0, 0, 1))
def huong(*v):
    r = Vector((0, 0, 0))
    for k, d in v: r += d * k
    return r.normalized()
DUI = [('LeftUpLeg', huong((1, TRUOC), (0.08, TRAI), (-0.05, LEN))), ('RightUpLeg', huong((1, TRUOC), (-0.08, TRAI), (-0.05, LEN))),
       ('LeftLeg', huong((1, -LEN), (0.15, TRUOC))), ('RightLeg', huong((1, -LEN), (0.15, TRUOC))),
       ('LeftFoot', huong((1, TRUOC), (-0.5, LEN))), ('RightFoot', huong((1, TRUOC), (-0.5, LEN)))]
DANG = {
  'NgoiGhe': DUI + [('LeftArm', huong((1, -LEN), (0.25, TRUOC), (0.12, TRAI))), ('RightArm', huong((1, -LEN), (0.25, TRUOC), (-0.12, TRAI))),
                    ('LeftForeArm', huong((1, TRUOC), (-0.35, LEN), (-0.1, TRAI))), ('RightForeArm', huong((1, TRUOC), (-0.35, LEN), (0.1, TRAI)))],
  'LaiXe': DUI + [('LeftArm', huong((0.7, -LEN), (0.7, TRUOC), (0.1, TRAI))), ('RightArm', huong((0.7, -LEN), (0.7, TRUOC), (-0.1, TRAI))),
                  ('LeftForeArm', huong((1, TRUOC), (0.15, LEN), (-0.25, TRAI))), ('RightForeArm', huong((1, TRUOC), (0.15, LEN), (0.25, TRAI)))]}
bpy.context.view_layer.objects.active = arm
for ten, L in DANG.items():
    for pb in arm.pose.bones: pb.matrix_basis.identity()
    bpy.context.view_layer.update()
    for b, d in L:
        pb = arm.pose.bones['mixamorig:' + b]; M = pb.matrix.copy(); d = (arm.matrix_world.to_3x3().inverted() @ d).normalized(); y = (M.to_3x3() @ Vector((0, 1, 0))).normalized()
        q = y.rotation_difference(d); R = q.to_matrix().to_4x4(); h = M.translation.copy()
        M2 = R @ M; M2.translation = h; pb.matrix = M2; bpy.context.view_layer.update()
    A = bpy.data.actions.new(ten); A.use_fake_user = True; arm.animation_data_create(); arm.animation_data.action = A
    for pb in arm.pose.bones:
        pb.rotation_mode = 'QUATERNION'; pb.keyframe_insert('rotation_quaternion', frame=1); pb.keyframe_insert('location', frame=1)
    print('dáng', ten, len(A.fcurves) if hasattr(A, 'fcurves') else '')
arm.animation_data.action = None
for pb in arm.pose.bones: pb.matrix_basis.identity()
bpy.ops.export_scene.gltf(filepath=ra, export_format='GLB', export_animations=True, export_animation_mode='ACTIONS')
print('xong', ra)
