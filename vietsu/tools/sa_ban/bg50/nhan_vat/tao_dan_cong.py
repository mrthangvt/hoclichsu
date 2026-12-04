"""Dân công: thêm động tác 'khieng' (đi, hai tay buông dọc thân nắm đòn cáng) và 'vac' (đi, tay phải giơ đỡ hòm / đòn gánh trên vai) từ 'di_bo'.
Xoay đoạn xương tay tới hướng đích ở từng khung rồi ghi khoá (hệ Blender: mặt −Y, trái +X, lên +Z — đổi sang hệ khung xương).
Lính Pháp: 'TuBinhDi' (đi, hai tay đặt lên đầu — tù binh), 'TuBinhNgoi' (quỳ, tay trên đầu) — chạy với đối số thứ ba 'tubinh'.
python3 tao_dan_cong.py <vào.plain.glb> <ra.plain.glb> [dancong|tubinh]"""
import bpy, sys
from mathutils import Vector
bo_ = sys.argv[-1] if sys.argv[-1] in ('dancong', 'tubinh') else 'dancong'
vao, ra = [a for a in sys.argv if a.endswith('.glb')][-2:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=vao)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
for a in bpy.data.actions: a.use_fake_user = True
Mi = arm.matrix_world.to_3x3().inverted()
T, Tr, L = Vector((0, -1, 0)), Vector((1, 0, 0)), Vector((0, 0, 1))
def h(*v):
    r = Vector((0, 0, 0))
    for k, d in v: r += d * k
    return (Mi @ r.normalized()).normalized()
DANG = {'khieng': [('LeftArm', h((1, -L), (0.12, T), (0.12, Tr))), ('RightArm', h((1, -L), (0.12, T), (-0.12, Tr))),
                   ('LeftForeArm', h((1, -L), (0.55, T))), ('RightForeArm', h((1, -L), (0.55, T)))],
        'vac': [('RightArm', h((0.75, -Tr), (0.55, L), (0.1, T))), ('RightForeArm', h((0.85, L), (0.55, Tr), (0.1, T)))]}
TAY_DAU = [('LeftArm', h((0.85, Tr), (0.45, L), (0.15, T))), ('RightArm', h((0.85, -Tr), (0.45, L), (0.15, T))),
           ('LeftForeArm', h((0.75, -Tr), (0.6, L), (0.1, T))), ('RightForeArm', h((0.75, Tr), (0.6, L), (0.1, T)))]
NGUON = {'khieng': 'di_bo', 'vac': 'di_bo', 'TuBinhDi': 'DiCamSung_TaiCho', 'TuBinhNgoi': 'QuyNghi'}
if bo_ == 'tubinh': DANG = {'TuBinhDi': TAY_DAU, 'TuBinhNgoi': TAY_DAU}
bpy.context.view_layer.objects.active = arm; sc = bpy.context.scene
for ten, Ls in DANG.items():
    A = bpy.data.actions[NGUON[ten]].copy(); A.name = ten; A.use_fake_user = True; arm.animation_data_create(); arm.animation_data.action = A
    try: arm.animation_data.action_slot = A.slots[0]
    except Exception: pass
    f0, f1 = int(A.frame_range[0]), int(A.frame_range[1])
    for fr in range(f0, f1 + 1):
        sc.frame_set(fr); bpy.context.view_layer.update()
        for b, d in Ls:
            pb = arm.pose.bones['mixamorig:' + b]; pb.rotation_mode = 'QUATERNION'; M = pb.matrix.copy(); y = (M.to_3x3() @ Vector((0, 1, 0))).normalized()
            R = y.rotation_difference(d).to_matrix().to_4x4(); hd = M.translation.copy(); M2 = R @ M; M2.translation = hd; pb.matrix = M2; bpy.context.view_layer.update()
            pb.keyframe_insert('rotation_quaternion', frame=fr)
    print('động tác', ten, f0, f1)
arm.animation_data.action = None
for pb in arm.pose.bones: pb.matrix_basis.identity()
bpy.ops.export_scene.gltf(filepath=ra, export_format='GLB', export_animations=True, export_animation_mode='ACTIONS')
print('xong', ra)
