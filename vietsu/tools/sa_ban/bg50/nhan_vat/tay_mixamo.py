"""Bộ đội gắn xương Mixamo (anh Thắng, _KHO-CHUNG/nhan-vat-mpfb/bodoidienbien.fbx) → glb tư thế nghỉ với MỘT dáng bàn tay đặt sẵn,
để khop_rig.py (TAY_CUNG=1) gắn vào khung Rig_QDND_V2 — khung này chỉ có ngón trỏ, nên dáng ngón phải đặt trước khi gộp vào bàn tay.
Biên Giới 1950 (anh Thắng 05/12): sửa triệt để bàn tay — ngón khép (không xoè), ngón cái ôm vào (không chĩa ra), hai dáng:
  cam  nắm quanh ống ~3 cm (báng / ốp lót MAT-49, cán xẻng, dây kéo, tay cầm xe) — ngón cái vòng qua đốt giữa ngón trỏ, ngón giữa
  nam  nắm kín khi tay không (ngồi, ngã, đi tay không) — không còn khe hở giữa các ngón, ngón cái gập lên đốt hai ngón trỏ
python3 -I tay_mixamo.py bodoidienbien.fbx <cam|nam> ra.glb
Trục gập của mọi đốt ngón Mixamo (FBX, automatic_bone_orientation=False) là trục X cục bộ; dương = gập vào lòng bàn tay.
Bước bỏ mặt vải lật, sửa đuôi xương giống tools/nhan_vat_mpfb/tu_mixamo.py."""
import sys, math, bpy, bmesh
from mathutils import Matrix, Vector, Quaternion
from mathutils.kdtree import KDTree
from mathutils.geometry import intersect_point_line
IN, DANG, OUT = sys.argv[-3], sys.argv[-2], sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=IN, automatic_bone_orientation=False)
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
A = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]; M = [o for o in bpy.data.objects if o.type == 'MESH'][0]
if A.animation_data: A.animation_data.action = None
for pb in A.pose.bones: pb.matrix_basis.identity()
vl = bpy.context.view_layer; vl.update()
vl.objects.active = A
with bpy.context.temp_override(active_object=A, object=A, selected_objects=[A]):
    bpy.ops.object.mode_set(mode='EDIT')
    E = A.data.edit_bones
    for a_, b_ in (('Arm', 'ForeArm'), ('ForeArm', 'Hand'), ('UpLeg', 'Leg'), ('Leg', 'Foot'), ('Foot', 'ToeBase'), ('Shoulder', 'Arm'), ('Neck', 'Head')):
        for s_ in ('Left', 'Right', ''):
            x, y = E.get('mixamorig:' + s_ + a_), E.get('mixamorig:' + s_ + b_)
            if x and y and (y.head - x.head).length > 1e-4: x.tail = y.head.copy()
    bpy.ops.object.mode_set(mode='OBJECT')
bm = bmesh.new(); bm.from_mesh(M.data); bm.faces.ensure_lookup_table(); bm.normal_update()
kd = KDTree(len(bm.faces))
for f in bm.faces: kd.insert(f.calc_center_median(), f.index)
kd.balance(); mw = M.matrix_world; xoa = set()
DOAN = [(A.matrix_world @ b.head_local, A.matrix_world @ b.tail_local) for b in A.data.bones]
def xa_truc(p):
    best = 1e9
    for h, t in DOAN:
        q, u = intersect_point_line(p, h, t); u = min(max(u, 0), 1); q = h + (t - h) * u; best = min(best, (p - q).length)
    return best
for f in bm.faces:
    if f.index in xoa: continue
    c = f.calc_center_median()
    for (co, j, d) in kd.find_range(c, 0.0025):
        if j == f.index or j in xoa: continue
        g = bm.faces[j]
        if f.normal.dot(g.normal) < -0.8: xoa.add(j if xa_truc(mw @ co) < xa_truc(mw @ c) else f.index); break
bmesh.ops.delete(bm, geom=[bm.faces[i] for i in xoa], context='FACES_ONLY')
bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
bm.to_mesh(M.data); bm.free()
print('bo mat lat', len(xoa), 'con dinh', len(M.data.vertices))

# ---- dáng bàn tay ----
# gập (độ) đốt 1, 2, 3 từng ngón; 'khep' = xoay đốt 1 quanh pháp tuyến mu bàn tay về phía ngón giữa (độ, theo góc xoè đo được lúc nghỉ)
DANG_TAY = {
  'cam': {'Index': (38, 62, 30), 'Middle': (44, 66, 30), 'Ring': (50, 66, 30), 'Pinky': (56, 64, 28), 'khep': 0.85,
          'Thumb': {'ra': 1.3}},
  'nam': {'Index': (78, 98, 60), 'Middle': (82, 98, 60), 'Ring': (86, 96, 58), 'Pinky': (90, 92, 55), 'khep': 0.95,
          'Thumb': {'ra': 1.1}},
}
import os
for k, v in os.environ.items():                                                  # chỉnh nhanh khi soi: TAY_Index=40,60,30
    if k.startswith('TAY_') and k[4:] in DANG_TAY[DANG]: DANG_TAY[DANG][k[4:]] = tuple(float(x) for x in v.split(','))
D = DANG_TAY[DANG]
MA = A.matrix_world
def W(b): return MA @ b.matrix_local
for s in ('Left', 'Right'):
    H = A.data.bones['mixamorig:%sHand' % s]
    gm = (A.data.bones['mixamorig:%sHandMiddle2' % s].head_local - A.data.bones['mixamorig:%sHandMiddle1' % s].head_local).normalized()
    Hh, I1, P1 = H.head_local, A.data.bones['mixamorig:%sHandIndex1' % s].head_local, A.data.bones['mixamorig:%sHandPinky1' % s].head_local
    nP = (P1 - Hh).cross(I1 - Hh).normalized()                                  # pháp tuyến mặt bàn tay (hệ khung)
    def truc(b, s=s):                                                           # trục gập (hệ khung): vuông góc hướng đốt và pháp tuyến bàn tay — Mixamo FBX ra ±X cục bộ,
        ax = b.matrix_local.to_3x3().col[1].normalized().cross(nP).normalized()   # khung MPFB (lính Pháp) ra ±Z cục bộ
        return -ax if s == 'Right' else ax
    for ng in ('Index', 'Middle', 'Ring', 'Pinky'):
        b1 = A.data.bones['mixamorig:%sHand%s1' % (s, ng)]
        x1 = truc(b1)                                                           # trục gập (hệ khung)
        d1 = (A.data.bones['mixamorig:%sHand%s2' % (s, ng)].head_local - b1.head_local).normalized()
        # khép: xoay hướng đốt 1 về phía hướng ngón giữa, quanh trục vuông góc trục gập (pháp tuyến mặt phẳng ngón)
        dm = gm - x1 * gm.dot(x1); dm.normalize(); dd = d1 - x1 * d1.dot(x1); dd.normalize()
        q_khep = dd.rotation_difference(dm); q_khep = Quaternion(q_khep.axis, q_khep.angle * D['khep']) if ng != 'Middle' else Quaternion()
        for j, a in enumerate(D[ng]):
            pb = A.pose.bones['mixamorig:%sHand%s%d' % (s, ng, j + 1)]; pb.rotation_mode = 'QUATERNION'
            R0 = pb.bone.matrix_local.to_3x3(); q = Quaternion((R0.inverted() @ truc(pb.bone)).normalized(), math.radians(a))
            if j == 0:                                                           # q_khep ở hệ khung → hệ xương
                R = pb.bone.matrix_local.to_3x3(); qk = (R.inverted() @ q_khep.to_matrix() @ R).to_quaternion(); q = qk @ q
            pb.rotation_quaternion = q
vl.update()
# ngón cái: CCD hướng đầu ngón cái (đầu xương Thumb4) tới đích, tính trong hệ khung sau khi đã gập bốn ngón:
#   nam: nằm ngang trên đốt giữa ngón trỏ – ngón giữa (mặt trước nắm đấm); cam: vòng qua ống, đè lên đốt ngoài ngón trỏ – ngón giữa
for s in ('Left', 'Right'):
    def P(n, s=s):                                                                # khung không có đốt cuối (…4): lấy đuôi đốt 3 (thân MPFB của lính Pháp)
        pb = A.pose.bones.get('mixamorig:%sHand%s' % (s, n))
        return pb.head.copy() if pb else A.pose.bones['mixamorig:%sHand%s3' % (s, n[:-1])].tail.copy()
    H = A.pose.bones['mixamorig:%sHand' % s].head.copy()
    DV = (P('Middle1') - H).length / 9.5                                          # đơn vị khung: cm (Mixamo FBX) hay m (MPFB) → quy về cm
    if DANG == 'nam': T = (P('Index2') + P('Index3') + P('Middle2') + P('Middle3')) / 4
    else: T = (P('Index3') * 2 + P('Index4') + P('Middle3')) / 4
    lc = (P('Index1') + P('Pinky1') + H) / 3                                      # tâm lòng bàn tay
    T = T + (T - lc).normalized() * D['Thumb'].get('ra', 1.2) * DV                     # đè lên mặt ngoài ngón (đơn vị khung: cm)
    xs = ['mixamorig:%sHandThumb%d' % (s, j) for j in (3, 2, 1)]
    for it in range(14):
        for n in xs:
            pb = A.pose.bones[n]; h = pb.head.copy(); E = P('Thumb4')
            q = (E - h).rotation_difference(T - h); q = Quaternion(q.axis, min(q.angle, math.radians(25)))
            pb.matrix = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ pb.matrix; vl.update()
    print(s, 'ngón cái lệch đích', round((P('Thumb4') - T).length / DV, 2), 'cm')
vl.update()
if os.environ.get('CHI_XEM'):                                                       # soi dáng tay, không xuất
    bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.glb', '.blend')); sys.exit(0)
md = [m for m in M.modifiers if m.type == 'ARMATURE'][0]
with bpy.context.temp_override(object=M, active_object=M): bpy.ops.object.modifier_apply(modifier=md.name)
vl.objects.active = A
with bpy.context.temp_override(active_object=A, object=A, selected_objects=[A]):
    bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode='OBJECT')
# MỐC CẦM (chỉ bản cam): hai tam giác nhỏ mỗi tay, UV riêng (0,0002 / 0,0004), trọng số 1 vào xương bàn tay —
#   mốc 1 tâm lỗ nắm (giữa hàng khớp gốc ngón và hàng khớp đốt ba), mốc 2 cách tâm 2 cm theo trục lỗ nắm (phía ngón trỏ → phía ngón út).
#   nuong_nvz.py đọc rồi xoá: súng đặt theo lỗ nắm tay phải, tay trái nắm băng đạn.
if DANG == 'cam':
    bm = bmesh.new(); bm.from_mesh(M.data); uvl = bm.loops.layers.uv.active; dfl = bm.verts.layers.deform.verify()
    gi = {g.name: g.index for g in M.vertex_groups}; Mi = M.matrix_world.inverted()
    for s in ('Left', 'Right'):
        P = lambda n: A.matrix_world @ A.pose.bones['mixamorig:%sHand%s' % (s, n)].head
        mcp = sum((P(n + '1') for n in ('Index', 'Middle', 'Ring', 'Pinky')), Vector()) / 4
        dip = sum((P(n + '3') for n in ('Index', 'Middle', 'Ring', 'Pinky')), Vector()) / 4
        c = mcp * 0.5 + dip * 0.5; t = (P('Pinky1') - P('Index1')).normalized()
        k = gi['mixamorig:%sHand' % s]
        for j, (p0, u) in enumerate(((c, 0.0002), (c + t * 0.02, 0.0004))):
            vs = [bm.verts.new(Mi @ (p0 + Vector(d))) for d in ((0, 0, 0), (0.0004, 0, 0), (0, 0.0004, 0))]
            for v in vs: v[dfl][k] = 1.0
            f = bm.faces.new(vs)
            for l in f.loops: l[uvl].uv = (u, u)
        print(s, 'mốc cầm', [round(x, 3) for x in c], 'trục', [round(x, 2) for x in t])
    bm.to_mesh(M.data); bm.free()
M.modifiers.new('Armature', 'ARMATURE').object = A
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animations=False, export_skins=True, export_yup=True)
print('xong', DANG, OUT)
