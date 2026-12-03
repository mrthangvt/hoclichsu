"""Đổi màu ÁO của mẫu dân (ảnh màu .jpg ra từ nuong_nvz.py, 512 × 576, dải phụ 64 px ở đáy) — vùng áo tìm theo trọng số xương, không đoán theo màu:
tam giác mà mọi đỉnh thuộc chủ yếu các xương Spine*/Shoulder/Arm/ForeArm (không phải bàn tay, cổ, đầu, hông, chân) → tô lên ảnh theo UV → mặt nạ áo.
Giữ sáng tối nếp vải.  /tmp/bpyenv/bin/python mau_ao_dan.py <mẫu.plain.glb có xương> <ảnh.jpg> <tiền tố ra> ten=r,g,b ...
ví dụ: mau_ao_dan.py dan.plain.glb dan-nam-bo-1.jpg dan-nam-bo den=0.10,0.10,0.11 trang=0.86,0.84,0.78"""
import bpy, sys
import numpy as np
from PIL import Image, ImageDraw
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
VAO, JPG, RA = argv[:3]; MAU = {a.split('=')[0]: tuple(float(x) for x in a.split('=')[1].split(',')) for a in argv[3:]}
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=VAO)
o = max((x for x in bpy.data.objects if x.type == 'MESH' and x.vertex_groups), key=lambda x: len(x.data.polygons)); me = o.data
ten = {g.index: g.name for g in o.vertex_groups}
AO = ('Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Arm', 'ForeArm')
def la_ao(v):
    w = {}
    for e in v.groups: w[ten[e.group]] = w.get(ten[e.group], 0) + e.weight
    tot = sum(w.values()) or 1; a = sum(x for k, x in w.items() if any(k.endswith(s) for s in AO) and 'Hand' not in k and 'Leg' not in k)
    return a / tot > 0.6
Z = [(o.matrix_world @ v.co).z for v in me.vertices]; z0, z1 = min(Z), max(Z)
ok = [la_ao(v) and (Z[i] - z0) > 0.47 * (z1 - z0) for i, v in enumerate(me.vertices)]
uvl = me.uv_layers.active.data; N = 512   # áo bà ba dài tới hông: bỏ phần dưới (quần)
mk = Image.new('L', (N, N), 0); d = ImageDraw.Draw(mk)
for p in me.polygons:
    if all(ok[i] for i in p.vertices): d.polygon([(uvl[li].uv[0] * N, (1 - uvl[li].uv[1]) * N) for li in p.loop_indices], fill=255)
A = np.asarray(Image.open(JPG).convert('RGB')).astype(np.float32) / 255; H = A.shape[0]
m = np.zeros(A.shape[:2], bool); m[:N] = np.asarray(mk) > 128
lum = A[..., 0] * 0.3 + A[..., 1] * 0.59 + A[..., 2] * 0.11; k = lum / max(lum[m].mean(), 1e-3)
for t, c in MAU.items():
    B = A.copy(); B[m] = np.clip(np.array(c)[None] * np.clip(k[m], 0.6, 1.35)[:, None], 0, 1)
    Image.fromarray((B * 255).astype(np.uint8)).save(f'{RA}-{t}.jpg', quality=90); print('xong', f'{RA}-{t}.jpg', round(m.mean(), 3))
