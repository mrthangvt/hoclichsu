"""Đo nhịp bước (m/s) trên XƯƠNG của mẫu có động tác (.glb thường): bàn chân chạm đất trôi ra sau bao nhiêu mét mỗi giây.
Tốc độ đi / chạy trong phim của mẫu đó phải bằng số này, hoặc tua động tác cho khớp (bảng NHIP trong mã cảnh) — người không trượt.
/tmp/bpyenv/bin/python do_nhip.py -- <mẫu.glb> <cao người m> di chay ...     (bpy làm thư viện)"""
import bpy, sys, numpy as np
argv = sys.argv[sys.argv.index('--') + 1:]; VAO, CAO = argv[0], float(argv[1]); TEN = argv[2:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=VAO)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); arm.animation_data_create(); sc = bpy.context.scene
W = arm.matrix_world
def P(n): b = arm.pose.bones[n]; return np.array(W @ b.head)
for pb in arm.pose.bones: pb.matrix_basis.identity()
bpy.context.view_layer.update(); h0 = P('mixamorig:HeadTop_End')[2] - min(P('mixamorig:LeftToe_End')[2], P('mixamorig:LeftFoot')[2]) if 'mixamorig:HeadTop_End' in arm.pose.bones else 1.7
k = CAO / h0
for t in TEN:
    a = next(x for x in bpy.data.actions if x.name.startswith(t + '_') or x.name == t); arm.animation_data.action = a
    try: arm.animation_data.action_slot = a.slots[0]
    except Exception: pass
    f0, f1 = a.frame_range; N = int((f1 - f0) * 4); X = []
    for i in range(N + 1):
        f = f0 + (f1 - f0) * i / N; sc.frame_set(int(f), subframe=f - int(f)); X.append([P('mixamorig:LeftToeBase'), P('mixamorig:RightToeBase')])
    X = np.array(X) * k; dt = (f1 - f0) / N / 24.0; v = []
    for s in range(2):
        z = X[:, s, 2]; fwd = X[:, s, 1]   # Blender: Z lên, nhân vật nhìn −Y? lấy trục ngang có biên độ lớn nhất
        ax = 0 if np.ptp(X[:, s, 0]) > np.ptp(X[:, s, 1]) else 1; q = X[:, s, ax]; g = z < z.min() + 0.03
        dv = np.diff(q) / dt; gg = g[:-1] & g[1:]
        if gg.sum() > 2: v.append(abs(np.median(dv[gg])))
    print(t, 'nhịp', round(float(np.mean(v)), 2) if v else None, 'm/s', 'chu kỳ', round((f1 - f0) / 24, 2), 's')
