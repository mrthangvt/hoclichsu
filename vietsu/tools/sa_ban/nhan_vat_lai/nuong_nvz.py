"""Nướng nhân vật có xương (.glb thường, đã giải nén bằng giai_nen_glb.mjs) thành đám đông .nvz + ảnh màu .jpg cho bộ máy sa bàn (dongTai).
python3 nuong_nvz.py <vào.plain.glb> <ra.nvz> <ra.jpg> <số tam giác> <cao m> <ten=Action:số_khung[:1 = một lần, lấy khung cuối]> ...
Ví dụ: python3 nuong_nvz.py qdnd.plain.glb linh-qgp.nvz linh-qgp.jpg 1800 1.68 dung=DungNgam:8 ban=DungBan:10 nam=NgaXuong_TaiCho:1:1
- bpy làm thư viện (không mở Blender của anh Thắng). Giảm lưới ở tư thế nghỉ rồi mới cho xương kéo (giữ trọng số), cắt theo đường nối UV.
- Toạ độ ra: Y lên, mặt nhân vật theo +Z (như các .nvz khác của bộ máy)."""
import bpy, bmesh, sys, os, json, base64, math
import numpy as np
from mathutils import Matrix, Vector, Quaternion
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
VAO, RA, JPG, TRI, CAO = argv[0], argv[1], argv[2], int(argv[3]), float(argv[4])
CLIP = []
for a in argv[5:]:
    ten, _, r = a.partition('='); p = r.split(':'); CLIP.append((ten, p[0], int(p[1]), len(p) > 2 and p[2] == '1'))
bpy.ops.wm.read_factory_settings(use_empty=True)
DT = os.environ.get('DONG_TAC')                                                # mẫu chỉ có lưới + xương (lính Thành cổ mũ tai bèo / đầu trần): lấy động tác từ mẫu khác cùng bộ xương
if DT:
    bpy.ops.import_scene.gltf(filepath=DT)
    for a in list(bpy.data.actions): a.use_fake_user = True
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
TAY_B = os.environ.get('TAY_B')                                                # V3 (Biên Giới 1950, anh Thắng 05/12): bàn tay hai dáng — VAO nắm quanh ống (cầm súng, dây, cán), TAY_B nắm kín (tay không)
if TAY_B:                                                                       # cùng lưới, cùng thứ tự đỉnh (tay_mixamo.py cam|nam → khop_rig.py TAY_CUNG=1)
    _tr = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=TAY_B)
    _mb = max((o for o in bpy.data.objects if o not in _tr and o.type == 'MESH'), key=lambda o: len(o.data.vertices))
    _Wb = _mb.matrix_world; TB_P = np.array([_Wb @ v.co for v in _mb.data.vertices]); TB_N = np.array([(_Wb.to_3x3() @ v.normal).normalized() for v in _mb.data.vertices])
    def _uv_dinh(m):                                                            # UV từng đỉnh (glTF tách đỉnh theo UV/pháp tuyến → thứ tự đỉnh hai bản có thể khác: ghép theo UV + gần nhất)
        U = np.zeros((len(m.vertices), 2)); d = m.uv_layers.active.data
        for l in m.loops: U[l.vertex_index] = d[l.index].uv
        return U
    TB_U = _uv_dinh(_mb.data)
    for o in [o for o in bpy.data.objects if o not in _tr]: bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.import_scene.gltf(filepath=VAO)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
for a in list(bpy.data.actions): a.use_fake_user = True
arm.animation_data_create(); arm.animation_data.action = None
for pb in arm.pose.bones: pb.matrix_basis = Matrix()
bpy.context.view_layer.update()
mes = [o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)]   # thân có trọng số xương
mes.sort(key=lambda o: -len(o.data.polygons)); me_o = mes[0]
SUNG_CAM = os.environ.get('SUNG_CAM', '')                                     # V2 (Biên Giới 1950, anh Thắng 04/12): súng đặt theo hai bàn tay từng khung như sa bàn ĐBP (holdMAT) thay cho súng gắn cứng vào xương
if os.environ.get('KHONG_SUNG') == '1' or SUNG_CAM:                                        # lính không cầm súng (kíp thao tác tên lửa, ĐBP trên không 26/11): bỏ súng gắn vào xương
    for o in list(bpy.data.objects):
        if o.type == 'MESH' and o.parent == arm and o.parent_type == 'BONE': bpy.data.objects.remove(o, do_unlink=True)
PHU = []; PHU_U = float(os.environ.get('PHU_U', 264))                        # cột màu của đồ gắn xương trên dải phụ 64 px: 264 súng (gỗ sẫm), 232 cán tre / bao tải
for o in bpy.data.objects:                                                     # súng… gắn cứng vào một xương: đổi thành nhóm đỉnh của xương đó (trọng số 1)
    if o.type == 'MESH' and o.parent == arm and o.parent_type == 'BONE' and o.parent_bone:
        if os.environ.get('SUNG_XOAY'):                                          # xoay súng quanh trục nòng (độ) — mẫu Thành cổ: băng đạn quay ngang, cần quay xuống đất (anh Thắng 24/11)
            P_ = np.array([v.co[:] for v in o.data.vertices]); c_ = P_.mean(0); ax_ = np.linalg.svd(P_ - c_)[2][0]; ax_ = -ax_ if ax_[1] > 0 else ax_   # chiều trục cố định (mẫu Thành cổ: nòng theo −Y cục bộ)
            o.data.transform(Matrix.Translation(Vector(c_)) @ Matrix.Rotation(math.radians(float(os.environ['SUNG_XOAY'])), 4, Vector(ax_)) @ Matrix.Translation(-Vector(c_)))
        Mw = o.matrix_world.copy(); xb = o.parent_bone; o.parent = None; o.matrix_world = Mw
        vg = o.vertex_groups.new(name=xb); vg.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
        if not o.data.uv_layers: o.data.uv_layers.new(name=me_o.data.uv_layers.active.name)
        for d in o.data.uv_layers.active.data: d.uv = (PHU_U / 512, 0.02)                  # màu súng ở dải phụ (PHU_U=232: màu cán tre — bao gạo, đòn gánh)
        o.data.uv_layers.active.name = me_o.data.uv_layers.active.name
        PHU.append(o); mes.append(o)
print('phụ', [o.name for o in PHU])
MA0_INV = arm.matrix_world.inverted()                                           # toạ độ nghỉ (mốc, TAY_B) đo lúc khung ở vị trí gốc
MOC = {}                                                                         # mốc cầm (tay_mixamo.py cam): tâm lỗ nắm + điểm trên trục lỗ nắm, mỗi tay
_uvm = me_o.data.uv_layers.active.data if me_o.data.uv_layers else None
if _uvm is not None:
    _mv = {}
    for l in me_o.data.loops:
        u_ = _uvm[l.index].uv
        for k_, uu in ((0, 0.0002), (1, 0.0004)):
            if abs(u_[0] - uu) < 2e-5 and abs(u_[1] - uu) < 2e-5: _mv[l.vertex_index] = k_
    if _mv:
        _gn = {g.index: g.name for g in me_o.vertex_groups}; _W0 = me_o.matrix_world; _acc = {}
        for vi, k_ in _mv.items():
            v = me_o.data.vertices[vi]; nb = max(v.groups, key=lambda e: e.weight); s_ = 'R' if 'Right' in _gn[nb.group] else 'L'
            _acc.setdefault((s_, k_), []).append(np.array(_W0 @ v.co))
        for (s_, k_), L_ in _acc.items(): MOC[(s_, k_)] = np.mean(L_, 0)
        bm_ = bmesh.new(); bm_.from_mesh(me_o.data); bm_.verts.ensure_lookup_table()
        bmesh.ops.delete(bm_, geom=[bm_.verts[i] for i in _mv], context='VERTS'); bm_.to_mesh(me_o.data); bm_.free()
        print('mốc cầm', {k: v.round(3).tolist() for k, v in MOC.items()})
if TAY_B:
    _W0 = me_o.matrix_world; TA_P = np.array([_W0 @ v.co for v in me_o.data.vertices])
    TA_U = _uv_dinh(me_o.data); _bu = {}
    for j_, u_ in enumerate(TB_U): _bu.setdefault((round(u_[0], 4), round(u_[1], 4)), []).append(j_)
    _ab = np.zeros(len(TA_P), int); _lo = 0
    for i_, u_ in enumerate(TA_U):                                              # đỉnh A ↔ đỉnh B cùng UV, gần nhất (tay trái / phải có thể chung đảo UV)
        c_ = _bu.get((round(u_[0], 4), round(u_[1], 4)))
        if not c_: c_ = [int(np.argmin(np.linalg.norm(TB_P - TA_P[i_], axis=1)))]; _lo += 1
        _ab[i_] = c_[int(np.argmin(np.linalg.norm(TB_P[c_] - TA_P[i_], axis=1)))] if len(c_) > 1 else c_[0]
    TB_P, TB_N = TB_P[_ab], TB_N[_ab]
    _dd = np.linalg.norm(TB_P - TA_P, axis=1); print('TAY_B: ghép đỉnh, không khớp UV', _lo, '· đỉnh dời > 1 mm', int((_dd > 1e-3).sum()), '· dời lớn nhất', round(float(_dd.max()), 3), 'm')
    from mathutils.kdtree import KDTree as _KD
    TKD = _KD(len(TA_P))
    for i_, p_ in enumerate(TA_P): TKD.insert(p_, i_)
    TKD.balance()
_gt = {g.name: g.index for g in me_o.vertex_groups}
if os.environ.get('AN_DA'):                                                      # V0.4 (lính Pháp MPFB): bỏ da thân bị quần áo che (thân trần nằm dưới áo, quần, giày) — không bỏ thì giảm lưới làm da đâm xuyên áo thành gai
    from mathutils.bvhtree import BVHTree as _BVH
    u0_, u1_, v0_, v1_ = (float(x) for x in os.environ['AN_DA'].split(','))
    bm_ = bmesh.new(); bm_.from_mesh(me_o.data); bm_.faces.ensure_lookup_table(); ul_ = bm_.loops.layers.uv.active
    la_da = lambda fc: all(u0_ <= l[ul_].uv[0] <= u1_ and v0_ <= l[ul_].uv[1] <= v1_ for l in fc.loops)
    da_ = [fc for fc in bm_.faces if la_da(fc)]; ao_ = [fc for fc in bm_.faces if not la_da(fc)]
    bv_ = _BVH.FromPolygons([v.co.copy() for v in bm_.verts], [[v.index for v in fc.verts] for fc in ao_])
    def che(v):                                                                  # đỉnh da bị che: tia ra ngoài theo pháp tuyến chạm quần áo trong 6 cm
        h_ = bv_.ray_cast(v.co + v.normal * 1e-4, v.normal, float(os.environ.get('AN_DA_D', '0.06'))); return h_[0] is not None
    an_ = {v.index for fc in da_ for v in fc.verts if che(v)}
    bo_ = [fc for fc in da_ if all(v.index in an_ for v in fc.verts)]
    bmesh.ops.delete(bm_, geom=bo_, context='FACES_ONLY'); bmesh.ops.delete(bm_, geom=[v for v in bm_.verts if not v.link_faces], context='VERTS')
    bm_.to_mesh(me_o.data); bm_.free(); me_o.data.update(); print('AN_DA: bỏ', len(bo_), 'mặt da bị áo che /', len(da_))
_th = [_gt[n] for n in ('mixamorig:RightHand', 'mixamorig:LeftHand') if n in _gt]
if _th and os.environ.get('GIU_TAY', '1' if TAY_B else '0') == '1':             # bàn tay ít bị giảm lưới (ngón rõ khi quay cận)
    _vg = me_o.vertex_groups.new(name='giu_tay')
    for v in me_o.data.vertices:
        w_ = sum(e.weight for e in v.groups if e.group in _th)
        if w_ > 0.3: _vg.add([v.index], 1.0, 'REPLACE')
tri0 = sum(len(p.vertices) - 2 for p in me_o.data.polygons)                    # giảm lưới THÂN trước khi ghép súng (súng ít tam giác, giảm chung thì mất hình súng)
wm = me_o.modifiers.new('han', 'WELD'); wm.merge_threshold = float(os.environ.get('HAN', '1e-5'))                     # V1.4 (anh Thắng: lính thủng lỗ): hàn đỉnh trùng ở đường nối UV trước khi giảm lưới — không hàn thì giảm lưới xé toang đường nối
with bpy.context.temp_override(object=me_o, active_object=me_o):
    while me_o.modifiers[0].name != 'han': bpy.ops.object.modifier_move_up(modifier='han')
    bpy.ops.object.modifier_apply(modifier='han')
tri0 = sum(len(p.vertices) - 2 for p in me_o.data.polygons)
TAY_TRI = int(os.environ.get('TAY_TRI', '0'))                                   # V0.4 (lính Pháp MPFB: bàn tay rất nhiều mặt): giảm RIÊNG bàn tay còn TAY_TRI tam giác, thân lấy phần còn lại
if TAY_TRI and 'giu_tay' in me_o.vertex_groups:
    _gk = me_o.vertex_groups['giu_tay'].index
    _ot = lambda v: any(e.group == _gk for e in v.groups)
    bpy.ops.object.select_all(action='DESELECT'); me_o.select_set(True); bpy.context.view_layer.objects.active = me_o
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
    for p_ in me_o.data.polygons: p_.select = all(_ot(me_o.data.vertices[i]) for i in p_.vertices)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.separate(type='SELECTED'); bpy.ops.object.mode_set(mode='OBJECT')
    _tay = next(o for o in bpy.context.selected_objects if o is not me_o)
    _tt = sum(len(p.vertices) - 2 for p in _tay.data.polygons); _tb = sum(len(p.vertices) - 2 for p in me_o.data.polygons)
    for o_, r_ in ((_tay, min(1.0, TAY_TRI / max(_tt, 1))), (me_o, min(1.0, max(TRI - TAY_TRI, 500) / max(_tb, 1)))):
        dm = o_.modifiers.new('giam', 'DECIMATE'); dm.ratio = r_
        with bpy.context.temp_override(object=o_, active_object=o_):
            while o_.modifiers[0].name != 'giam': bpy.ops.object.modifier_move_up(modifier='giam')
            bpy.ops.object.modifier_apply(modifier='giam')
    with bpy.context.temp_override(active_object=me_o, object=me_o, selected_objects=[me_o, _tay], selected_editable_objects=[me_o, _tay]): bpy.ops.object.join()
    print('TAY_TRI: tay', _tt, '→', TAY_TRI, '· thân', _tb, '→', TRI - TAY_TRI)
else:
    dm = me_o.modifiers.new('giam', 'DECIMATE'); dm.ratio = min(1.0, TRI / max(tri0, 1))
    if 'giu_tay' in me_o.vertex_groups: dm.vertex_group = 'giu_tay'; dm.invert_vertex_group = True; dm.vertex_group_factor = float(os.environ.get('GIU_TAY_K', '8'))
    with bpy.context.temp_override(object=me_o, active_object=me_o):
        while me_o.modifiers[0].name != 'giam': bpy.ops.object.modifier_move_up(modifier='giam')
        bpy.ops.object.modifier_apply(modifier='giam')
for o in mes: o.select_set(True)
bpy.context.view_layer.objects.active = me_o
if len(mes) > 1:
    with bpy.context.temp_override(active_object=me_o, object=me_o, selected_objects=mes, selected_editable_objects=mes): bpy.ops.object.join()
print('lưới', me_o.name, len(me_o.data.polygons))
tm = me_o.modifiers.new('tamgiac', 'TRIANGULATE')
with bpy.context.temp_override(object=me_o, active_object=me_o):
    while me_o.modifiers[0].name != 'tamgiac': bpy.ops.object.modifier_move_up(modifier='tamgiac')
    bpy.ops.object.modifier_apply(modifier='tamgiac')
# ĐỒ CẦM TAY (CAM=co: cờ Mặt trận cán tre; CAM=hoa: bó hoa) gắn vào bàn tay phải — ảnh màu nới thêm dải 64 px phía dưới để vẽ cờ, hoa, cán
CAM = os.environ.get('CAM', '')
me = me_o.data
for p_ in me.polygons:                                                         # ảnh màu nới dải 64 px phía dưới: đỉnh thân dồn lên, đỉnh súng (uv.y 0,02) giữ ở dải
    for li in p_.loop_indices:
        d = me.uv_layers.active.data[li]
        if not (abs(d.uv[1] - 0.02) < 1e-6 and abs(d.uv[0] - PHU_U / 512) < 1e-6): d.uv[1] = (d.uv[1] * 512 + 64) / 576
        else: d.uv[1] = 32 / 576
if CAM:
    uvn = me.uv_layers.active.name
    W = me_o.matrix_world; inv = W.inverted()
    # vị trí, hướng bàn tay lấy ngay trên lưới (tư thế buộc xương của lưới có thể khác tư thế nghỉ của xương): tâm các đỉnh thuộc bàn tay / cẳng tay phải
    gi = {g.name: g.index for g in me_o.vertex_groups}
    def tam(ten):
        k = gi.get(ten); P_ = [W @ v.co for v in me.vertices if any(e.group == k and e.weight > 0.5 for e in v.groups)]
        return sum(P_, Vector()) / len(P_) if P_ else None
    H = tam('mixamorig:RightHand'); Fa = tam('mixamorig:RightForeArm'); Y = (H - Fa).normalized()
    Z = Y.cross(Vector((0, 0, 1))); Z = Z.normalized() if Z.length > 1e-4 else Vector((1, 0, 0)); X = Y.cross(Z).normalized()
    zz = [(W @ v.co).z for v in me.vertices]; s = (max(zz) - min(zz)) / CAO; print('đồ cầm tay: s', round(s, 4))
    bm = bmesh.new(); uvb = bm.loops.layers.uv.new(uvn)
    def quad(a, b, c, d, u0, u1, v0, v1):
        vs = [bm.verts.new(p) for p in (a, b, c, d)]; f = bm.faces.new(vs)   # toạ độ thế giới: khi ghép, Blender tự đổi về hệ của lưới thân; f = bm.faces.new(vs)
        for l, uvv in zip(f.loops, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))): l[uvb].uv = (uvv[0] / 512, uvv[1] / 576)
    if CAM == 'co':
        y0, y1, w = -0.10, 0.62, 0.012
        for e in (X, Z): quad(H + Y * y0 * s - e * w * s, H + Y * y0 * s + e * w * s, H + Y * y1 * s + e * w * s, H + Y * y1 * s - e * w * s, 226, 238, 4, 60)
        a0, a1, fw = 0.36, 0.62, 0.40                                  # lá cờ 0,40 × 0,26 m: trên đỏ, dưới xanh, sao vàng (cờ Mặt trận DTGPMNVN)
        quad(H + Y * a0 * s, H + Y * a0 * s + Z * fw * s, H + Y * a1 * s + Z * fw * s, H + Y * a1 * s, 1, 95, 1, 63)
    else:
        for e in (X, Z, (X + Z).normalized()):
            quad(H - e * 0.12 * s + Y * 0.02 * s, H + e * 0.12 * s + Y * 0.02 * s, H + e * 0.12 * s + Y * 0.32 * s, H - e * 0.12 * s + Y * 0.32 * s, 129, 191, 1, 63)
    om = bpy.data.meshes.new('cam'); bm.to_mesh(om); bm.free(); oo = bpy.data.objects.new('cam', om); bpy.context.collection.objects.link(oo)
    vg = oo.vertex_groups.new(name='mixamorig:RightHand'); vg.add(list(range(len(om.vertices))), 1.0, 'REPLACE')
    with bpy.context.temp_override(active_object=me_o, object=me_o, selected_objects=[me_o, oo], selected_editable_objects=[me_o, oo]): bpy.ops.object.join()
    with bpy.context.temp_override(object=me_o, active_object=me_o):
        tm2 = me_o.modifiers.new('tamgiac2', 'TRIANGULATE')
        while me_o.modifiers[0].name != 'tamgiac2': bpy.ops.object.modifier_move_up(modifier='tamgiac2')
        bpy.ops.object.modifier_apply(modifier='tamgiac2')
me = me_o.data; uvl = me.uv_layers.active.data
# đỉnh tách theo UV
key, idx, uv, vid = {}, [], [], []
for p in me.polygons:
    for li in p.loop_indices:
        v = me.loops[li].vertex_index; u = tuple(round(c, 5) for c in uvl[li].uv); k = (v, u)
        if k not in key: key[k] = len(vid); vid.append(v); uv.append((u[0], u[1]))   # three: TextureLoader flipY → v Blender dùng thẳng
        idx.append(key[k])
if SUNG_CAM:                                                                    # lưới súng (hệ súng: +X mũi, +Y nóc, +Z bên phải, gốc ở chỗ tay phải nắm) — ghép sau, đỉnh riêng, màu ở dải phụ
    _sj = json.load(open(SUNG_CAM)); _sp = []; _su = []; _sn = []                 # nhóm: 'sung' (mặc định); đồ dân công: 'hop' (hòm vác vai), 'ganh' (đòn gánh hai hòm)
    for _ph in _sj:
        _p = np.array(_ph['p'], np.float64).reshape(-1, 3); _sp.append(_p); _sn += [_ph.get('nhom', 'sung')] * len(_p)
        _x0 = {'thep': 290, 'go': 306, 'hom': 322, 'tre': 232}.get(_ph.get('mau', ''), 264)
        if _ph.get('mau') == 'hai':                                             # súng trường: nòng thép trên, báng gỗ dưới (theo tâm tam giác)
            _c = _p.reshape(-1, 3, 3).mean(1); _t = (_c[:, 1] > 0.035) & (_c[:, 0] > 0.12)
            _su += [(290 if t_ else 306) for t_ in _t for _ in range(3)]
        else: _su += [_x0] * len(_p)
    SG = np.concatenate(_sp) * float(os.environ.get('SUNG_TL', '1')); n0 = len(vid) + 0
    for i_ in range(len(SG)): idx.append(len(uv)); uv.append((_su[i_] / 512, 32 / 576))
    _T = SG.reshape(-1, 3, 3); SGN = np.repeat(np.cross(_T[:, 1] - _T[:, 0], _T[:, 2] - _T[:, 0]), 3, 0); SGN /= np.linalg.norm(SGN, axis=1, keepdims=True) + 1e-12
    SUNG_K = float(os.environ.get('SUNG_NGHIENG', '0.7'))
    SG_N = np.array(_sn)
SUNG_DANG = dict(x.split(':') for x in os.environ.get('SUNG_DANG', '').split(',') if ':' in x); DANG_HT = ['']
vid = np.array(vid)
TAY_DANG = dict(x.split(':') for x in os.environ.get('TAY_DANG', '').split(',') if ':' in x)   # ten:<phải><trái>, c = nắm quanh ống, n = nắm kín; mặc định cc
if TAY_B:
    _gi = {g.name: g.index for g in me_o.vertex_groups}; _W1 = me_o.matrix_world
    TW = {}; TD = np.zeros((len(vid), 3)); TN = np.zeros((len(vid), 3)); TK_ = np.zeros(len(vid))
    for s_, nb in (('R', 'mixamorig:RightHand'), ('L', 'mixamorig:LeftHand')): TW[s_] = np.zeros(len(vid))
    for k_, vi in enumerate(vid):
        v = me.vertices[int(vi)]
        for e in v.groups:
            if e.group == _gi.get('mixamorig:RightHand'): TW['R'][k_] = e.weight
            if e.group == _gi.get('mixamorig:LeftHand'): TW['L'][k_] = e.weight
        if TW['R'][k_] + TW['L'][k_] > 0.01:
            _, j_, dk_ = TKD.find(_W1 @ v.co); TD[k_] = TB_P[j_] - TA_P[j_]; TN[k_] = TB_N[j_]; TK_[k_] = dk_
    print('bàn tay: đỉnh phải', int((TW['R'] > 0.5).sum()), 'trái', int((TW['L'] > 0.5).sum()), 'lệch lớn nhất', round(float(np.abs(TD).max()), 4), '· đỉnh tay lệch chỗ so với gốc > 2 mm:', int((TK_ > 0.002).sum()))
def tay_kin(P, N):                                                              # đổi bàn tay sang dáng nắm kín theo TAY_DANG của động tác đang nướng
    if not TAY_B: return P, N
    d = TAY_DANG.get(DANG_HT[0], 'cc'); Ma = arm.matrix_world; Mi = Ma.inverted()
    if MOC and SUNG_CAM:                                                        # tay nào không nắm súng ở khung này thì nắm kín (không để dáng nắm-ống rỗng như móng vuốt)
        d = ('c' if CAM_TAY['R'] else 'n') + ('c' if CAM_TAY['L'] else 'n') if DANG_HT[0] not in TAY_DANG else d
    if os.environ.get('DEBUG_MOC'): print('DBGTAY', DANG_HT[0], d, np.round(np.linalg.svd(np.array(_sk('Left').to_3x3()))[1], 3), np.round(np.linalg.svd(np.array(_sk('Right').to_3x3()))[1], 3))
    for c_, s_, nb in ((d[0], 'R', 'Right'), (d[1:2] or 'c', 'L', 'Left')):
        if c_ != 'n': continue
        Sk = np.array(_sk(nb).to_3x3())
        w_ = TW[s_]; m_ = w_ > 0.01
        P[m_] += (w_[m_, None] * TD[m_]) @ Sk.T
        m2 = w_ > 0.5; Nn = TN[m2] @ Sk.T; N[m2] = Nn / (np.linalg.norm(Nn, axis=1, keepdims=True) + 1e-9)
    return P, N
print('tam giác', len(idx) // 3, 'đỉnh', len(vid), '(gốc', tri0, ')')
# ảnh màu: ảnh đầu tiên của vật liệu
img = next((n.image for m in me.materials if m and m.use_nodes for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image), None)
if img:
    img.scale(512, 512)
    if True:
        A = np.array(img.pixels[:], np.float32).reshape(512, 512, 4); S = np.zeros((64, 512, 4), np.float32); S[..., 3] = 1
        S[:, 248:280] = (0.16, 0.13, 0.1, 1)                                                                   # súng: gỗ sẫm, thép
        S[:, 284:298] = (0.20, 0.20, 0.19, 1); S[:, 300:314] = (0.30, 0.17, 0.08, 1)                          # súng cầm tay (SUNG_CAM): thép xám, gỗ báng
        S[:, 316:328] = (0.30, 0.31, 0.19, 1)                                                                   # hòm đạn xanh ô liu (đồ dân công)
        yy, xx = np.mgrid[0:64, 0:512]
        S[(xx < 96) & (yy >= 32)] = (0.80, 0.08, 0.10, 1); S[(xx < 96) & (yy < 32)] = (0.05, 0.28, 0.72, 1)        # đỏ trên, xanh dưới (hàng 0 = đáy)
        ang = np.arctan2(yy - 32, xx - 48); rr = np.hypot(xx - 48, yy - 32)
        star = rr < 13 * (0.5 + 0.5 * np.abs(np.cos(2.5 * (ang - np.pi / 2)))) ** 2.2 + 4.5
        S[star & (xx < 96)] = (1.0, 0.85, 0.12, 1)
        hoa = (xx >= 128) & (xx < 192); S[hoa] = (0.18, 0.45, 0.15, 1)
        rng = np.random.default_rng(5)
        for k in range(26):
            cx, cy, r = 130 + rng.random() * 60, 4 + rng.random() * 56, 4 + rng.random() * 4; c = [(0.95, 0.2, 0.3), (1, 0.55, 0.7), (1, 0.9, 0.3), (1, 1, 0.95), (0.9, 0.1, 0.1)][k % 5]
            S[hoa & ((xx - cx) ** 2 + (yy - cy) ** 2 < r * r)] = (*c, 1)
        S[(xx >= 224) & (xx < 240)] = (0.72, 0.62, 0.42, 1)                                                     # cán tre
        B2 = np.concatenate([S, A], 0); img2 = bpy.data.images.new('ra', 512, 576); img2.pixels = B2.ravel(); img = img2
    img.filepath_raw = JPG; img.file_format = 'JPEG'; img.save()
sc = bpy.context.scene; dg = bpy.context.evaluated_depsgraph_get()
TAY_IK = os.environ.get('TAY_TRAI_IK') == '1'                                     # V3 (Biên Giới 1950): tay trái nắm băng đạn MAT-49 như holdMAT + ik2 của sa bàn ĐBP
MAG = np.array([float(x) for x in os.environ.get('SUNG_MAG', '0.150,0.03,0').split(',')])   # chỗ tay trái nắm, hệ súng
def _ik2(T, ben='Left'):                                                                    # IK hai đoạn cánh tay trái (như ik2 của dien-bien-phu/js/app.js), hệ thế giới
    Mw = arm.matrix_world; Mi = Mw.inverted(); P_ = lambda n: Mw @ arm.pose.bones['mixamorig:' + n].head
    T = Vector(T)
    def xoay(n, v1, v2):
        pb = arm.pose.bones['mixamorig:' + n]; h = pb.head.copy()
        q = (Mi.to_3x3() @ v1).normalized().rotation_difference((Mi.to_3x3() @ v2).normalized())
        pb.matrix = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ pb.matrix; bpy.context.view_layer.update()
    A_, B_, C_ = P_(ben + 'Arm'), P_(ben + 'ForeArm'), P_(ben + 'Hand'); a_, b_ = (B_ - A_).length, (C_ - B_).length
    d = T - A_; dl = d.length
    if dl < 1e-4: return
    dl = min(a_ + b_ - 1e-3, max(abs(a_ - b_) + 1e-3, dl)); d.normalize()
    ca = (a_ * a_ + dl * dl - b_ * b_) / (2 * a_ * dl); sa = math.sqrt(max(0, 1 - ca * ca))
    pp = (B_ - A_) - d * (B_ - A_).dot(d)
    if pp.length < 1e-6: pp = Vector((0, 0, -1))
    pp.normalize(); nb = A_ + d * a_ * ca + pp * a_ * sa
    xoay(ben + 'Arm', B_ - A_, nb - A_)
    B2, C2 = P_(ben + 'ForeArm'), P_(ben + 'Hand'); xoay(ben + 'ForeArm', C2 - B2, T - B2)
CAN = np.array([float(x) for x in os.environ.get('SUNG_CAN', '-0.25,-1,0').split(',')]); CAN /= np.linalg.norm(CAN)      # trục báng tay cầm (hệ súng), từ phía ngón trỏ xuống ngón út
MAG_L = np.array([float(x) for x in os.environ.get('SUNG_MAG_L', '0.15,-0.06,0').split(',')])                         # tâm lỗ nắm tay trái trên băng đạn (hệ súng)
CAN_L = np.array([float(x) for x in os.environ.get('SUNG_CAN_L', '0.1,-1,0').split(',')]); CAN_L /= np.linalg.norm(CAN_L)
def _sk(nb):
    Ma = arm.matrix_world; pb = arm.pose.bones['mixamorig:%sHand' % nb]; return Ma @ pb.matrix @ pb.bone.matrix_local.inverted() @ MA0_INV   # khung có thể dời cả vật thể khung (động tác quỳ, nằm)
def moc_cam(s_):                                                                # tâm lỗ nắm và trục lỗ nắm (đơn vị) của tay s_ ở khung hiện tại, hệ thế giới
    S = _sk('Right' if s_ == 'R' else 'Left'); c = np.array(S @ Vector(MOC[(s_, 0)])); a = np.array(S @ Vector(MOC[(s_, 1)]))
    t = a - c; return c, t / (np.linalg.norm(t) + 1e-12)
def xoay_tay(n, v1, v2):                                                        # xoay xương bàn tay quanh khớp cổ tay cho v1 → v2 (thế giới)
    Mi = arm.matrix_world.inverted(); pb = arm.pose.bones['mixamorig:' + n]; h = pb.head.copy()
    q = (Mi.to_3x3() @ Vector(v1)).normalized().rotation_difference((Mi.to_3x3() @ Vector(v2)).normalized())
    gh = math.radians(float(os.environ.get('CO_TAY_MAX', '55')))                 # giới hạn vặn cổ tay (vặn quá → da cổ tay xoắn, lòi khỏi tay áo)
    if q.angle > gh: q = Quaternion(q.axis, gh)
    pb.matrix = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ pb.matrix; bpy.context.view_layer.update()
CAM_TAY = {'R': False, 'L': False}
# V0.4 (anh Thắng 05/12, ảnh mẫu bộ đội ngắm bắn): THẾ TÌ VAI — báng súng tì hõm vai phải, má áp báng, tay phải nắm báng tay cầm (ngón trỏ ở cò),
#   tay trái duỗi ra trước đỡ dưới ốp lót/nòng; dùng cho mọi động tác ngắm, bắn (đứng, quỳ) của cả hai bên. Toạ độ hệ súng: +X mũi, +Y nóc, gốc ở tay cầm.
BANG = np.array([float(x) for x in os.environ.get('SUNG_BANG', '-0.405,0.03,0').split(',')])      # đế báng (chỗ tì vai)
OP = np.array([float(x) for x in os.environ.get('SUNG_OP', '0.24,0.065,0').split(',')])          # tâm lỗ nắm tay trái ôm ống bọc nòng (ống: x 0.18–0.33, trục y ≈ 0.097)
CAN_OP = np.array([float(x) for x in os.environ.get('SUNG_CAN_OP', '-1,-0.35,0').split(',')]); CAN_OP /= np.linalg.norm(CAN_OP)
TAY_DAU = set(x for x in os.environ.get('TAY_DAU', '').split(',') if x)        # động tác hai tay đặt trên đầu (tù binh)
def _xoay_xuong(n, v1, v2, gh=None):
    Mi = arm.matrix_world.inverted(); pb = arm.pose.bones['mixamorig:' + n]; h = pb.head.copy()
    q = (Mi.to_3x3() @ Vector(v1)).normalized().rotation_difference((Mi.to_3x3() @ Vector(v2)).normalized())
    if gh is not None and q.angle > gh: q = Quaternion(q.axis, gh)
    pb.matrix = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ pb.matrix; bpy.context.view_layer.update()
def _nam_vao(s_, T, truc, lap=3):                                              # đưa tâm lỗ nắm tay s_ tới T, trục lỗ nắm theo 'truc' (IK cánh tay + xoay cổ tay)
    nb = 'Right' if s_ == 'R' else 'Left'; Mw = arm.matrix_world
    for it_ in range(lap):
        c, _ = moc_cam(s_); _ik2(T - (c - np.array(Mw @ arm.pose.bones['mixamorig:%sHand' % nb].head)), nb)
        if truc is not None: _, t = moc_cam(s_); xoay_tay(nb + 'Hand', t, truc)
    c, _ = moc_cam(s_); _ik2(T - (c - np.array(Mw @ arm.pose.bones['mixamorig:%sHand' % nb].head)), nb)
def khung():
    G = None; luuR = None; luuTV = None; CAM_TAY['R'] = CAM_TAY['L'] = False
    if SUNG_CAM:
        Mw = arm.matrix_world; bn = lambda t: np.array(Mw @ arm.pose.bones['mixamorig:' + t].head)
        R, RI, L, LI = bn('RightHand'), bn('RightHandIndex1'), bn('LeftHand'), bn('LeftHandIndex1')
        g = R + (RI - R) * 0.6; Lc = L + (LI - L) * 0.5; f = Lc - g; dl = np.linalg.norm(f)
        up_ = np.array([0, 0, 1.0]); vai = bn('LeftShoulder') - bn('RightShoulder'); vai[2] = 0
        fw = np.cross(vai, up_); fw /= np.linalg.norm(fw) + 1e-9; tr = np.cross(up_, fw)       # mặt và bên trái theo vai (động tác quỳ, nằm có thể xoay thân khỏi gốc)
        dang = SUNG_DANG.get(DANG_HT[0], 'ngam'); hai = False
        if dang in ('an', 'vai', 'ganh'):                                                  # đồ dân công đặt trên vai; nhóm khác thu về một điểm (ẩn)
            nb = {'vai': 'hop', 'ganh': 'ganh'}.get(dang); co = bn('RightArm') * 0.7 + bn('Neck') * 0.3
            g = co + up_ * (0.03 if dang == 'vai' else 0.01) + tr * (0.03 if dang == 'vai' else 0.05); M = np.stack([fw, up_, np.cross(fw, up_)], 1)
            Q = SG @ M.T + g; Q[SG_N != nb] = g; G = (Q, SGN @ M.T)
            if DANG_HT[0] in TAY_DAU and MOC:                                        # tù binh: hai bàn tay úp lên đỉnh đầu (động tác gốc tay buông)
                luuTV = {n: arm.pose.bones['mixamorig:' + n].matrix_basis.copy() for n in ('RightArm', 'RightForeArm', 'RightHand', 'LeftArm', 'LeftForeArm', 'LeftHand')}
                dd_ = bn('Head') + up_ * float(os.environ.get('TAY_DAU_CAO', '0.22')) + fw * 0.02
                _nam_vao('R', dd_ - tr * 0.06, fw * 0.3 - tr); _nam_vao('L', dd_ + tr * 0.06, fw * 0.3 + tr)
        else:
            if dang in ('tivai', 'hong') and MOC:                                      # hong (V0.5, anh Thắng: thế súng khi chạy xung phong): báng kẹp nách / sườn phải, mũi hướng trước hơi ngẩng, tay trái đỡ ốp nòng
                XG = ['RightArm', 'RightForeArm', 'RightHand', 'LeftArm', 'LeftForeArm', 'LeftHand', 'Neck', 'Head']
                luuTV = {n: arm.pose.bones['mixamorig:' + n].matrix_basis.copy() for n in XG}
                fc = f / (dl + 1e-9); fc[2] = np.clip(fc[2], -0.15, 0.1); f = fc if fc @ fw > 0.5 else fw * 0.82 + tr * 0.55 - up_ * 0.04; f /= np.linalg.norm(f)
                if dang == 'hong': f = fw + tr * float(os.environ.get('HONG_TR', '0.25')) + up_ * float(os.environ.get('HONG_UP', '0.18')); f /= np.linalg.norm(f)
                if f @ fw < 0.8: h_ = f - up_ * (f @ up_); h_ = (fw * 0.8 + tr * 0.6 * np.sign(h_ @ tr)); f = h_ / np.linalg.norm(h_) + up_ * f[2]; f /= np.linalg.norm(f)   # thân xoay nghiêng tối đa ~37° so với súng   # hướng súng theo động tác gốc (thân nghiêng kiểu ngắm)
                u = up_ - f * (f @ up_); u /= np.linalg.norm(u); M = np.stack([f, u, np.cross(f, u)], 1)
                vR, nk = bn('RightArm'), bn('Neck'); pk = vR + (nk - vR) * 0.22 + fw * 0.05 - up_ * 0.03          # hõm vai phải
                if dang == 'hong': pk = vR - up_ * float(os.environ.get('HONG_HA', '0.22')) + (nk - vR) * 0.1 + fw * 0.06        # báng kẹp dưới nách phải
                g = pk - M @ BANG
                _nam_vao('R', g, M @ CAN); _nam_vao('L', g + M @ OP, M @ CAN_OP)
                if dang == 'tivai': dau = bn('Head'); dich = g + M @ np.array([-0.16, 0.2, 0]); _xoay_xuong('Neck', dau - nk, dich - nk, math.radians(12))   # áp má vào báng
                gR, _ = moc_cam('R')
                if os.environ.get('DEBUG_TV'): gL_, _ = moc_cam('L'); print('DBGTV', DANG_HT[0], 'pk', np.round(pk, 3), 'g', np.round(g, 3), 'gR', np.round(gR, 3), 'gL-dich', np.round(gL_ - (g + M @ OP), 3), 'fw', np.round(fw, 2))
                g = g * 0.5 + gR * 0.5
                G = (SG @ M.T + g, SGN @ M.T); CAM_TAY['R'] = CAM_TAY['L'] = True; hai = False
            else:
             if dang == 'mang': f = tr * 0.55 + up_ * 0.8 + fw * 0.3; hai = True               # mang súng chéo trước ngực, mũi chếch lên vai trái (tay trái đỡ băng đạn)
             elif dang == 'thap': f = fw + tr * 0.45 + up_ * 0.35                             # chạy: súng chếch trước, mũi hơi ngẩng
             elif dang == 'thang': f = up_ + fw * 0.15                                        # ngồi nghỉ: súng dựng đứng
             elif dang == 'lung': g = bn('Spine2') - fw * float(os.environ.get('SUNG_LUNG', '0.2')); f = tr * 0.55 + up_ * 0.8      # khoác súng sau lưng (kéo, đẩy, khiêng)
             elif dang == 'xuong': f = fw * 0.5 + tr * 0.3 - up_ * 0.8                        # xách súng chúc mũi xuống
             elif 0.1 < dl < 0.78 and (f / dl) @ fw > -0.2: f = f / dl + fw * SUNG_K; hai = True   # ngắm, bắn: theo hai bàn tay
             else: f = fw + np.array([0, 0, -0.12])
             f /= np.linalg.norm(f); u = np.array([0, 0, 1.0]) - f * f[2]
             if u @ u < 0.03: u = fw - f * (fw @ f)
             u /= np.linalg.norm(u); z = np.cross(f, u); M = np.stack([f, u, z], 1)
             if MOC and dang not in ('lung', 'thang'):                              # súng nằm trong lỗ nắm tay phải: báng tay cầm theo trục lỗ nắm, nòng gần hướng f nhất
                 gR, tR = moc_cam('R'); u2 = -(tR - f * (f @ tR))                      # nòng giữ hướng f; xoay quanh nòng cho báng tay cầm gần trục lỗ nắm nhất
                 if np.linalg.norm(u2) > 0.25 and (u2 / np.linalg.norm(u2)) @ u > 0.3:
                     u2 /= np.linalg.norm(u2); M = np.stack([f, u2, np.cross(f, u2)], 1)
                 else:                                                               # bàn tay động tác gốc lật ngửa / nghiêng quá → súng giữ thẳng (nóc lên), xoay cổ tay phải cho lỗ nắm theo báng
                     luuR = arm.pose.bones['mixamorig:RightHand'].matrix_basis.copy(); xoay_tay('RightHand', tR, M @ CAN); gR, _ = moc_cam('R')
                 g = gR
            if dang != 'tivai': G = (SG @ M.T + g, SGN @ M.T); CAM_TAY['R'] = bool(MOC) and dang not in ('lung', 'thang'); CAM_TAY['L'] = bool(TAY_IK and hai)
            if TAY_IK and hai:
                luu = {n: arm.pose.bones['mixamorig:' + n].matrix_basis.copy() for n in ('LeftArm', 'LeftForeArm', 'LeftHand')}
                if MOC:                                                             # tâm lỗ nắm tay trái vào băng đạn, trục lỗ nắm dọc băng đạn
                    T_ = g + M @ MAG_L
                    for it_ in range(2):
                        cL, _ = moc_cam('L'); _ik2(T_ - (cL - np.array(Mw @ arm.pose.bones['mixamorig:LeftHand'].head)))
                        _, tL = moc_cam('L'); xoay_tay('LeftHand', tL, M @ CAN_L)
                    cL, _ = moc_cam('L'); _ik2(T_ - (cL - np.array(Mw @ arm.pose.bones['mixamorig:LeftHand'].head)))
                else: _ik2(g + M @ MAG - (LI - L) * 0.55)
    dg.update(); ev = me_o.evaluated_get(dg); m = ev.to_mesh(); W = me_o.matrix_world
    P = np.array([W @ v.co for v in m.vertices]); N = np.array([(W.to_3x3() @ v.normal).normalized() for v in m.vertices]); ev.to_mesh_clear()
    P, N = tay_kin(P[vid], N[vid])
    if os.environ.get("DEBUG_MOC") and MOC and TAY_B: print("DBG", DANG_HT[0], "moc", np.round(moc_cam("R")[0], 3), "tay", np.round(P[TW["R"] > 0.9].mean(0), 3), "dau tay", np.round(np.array(arm.matrix_world @ arm.pose.bones["mixamorig:RightHand"].head), 3))
    if SUNG_CAM and TAY_IK and hai:
        for n, mb in luu.items(): arm.pose.bones['mixamorig:' + n].matrix_basis = mb
        bpy.context.view_layer.update()
    if luuR is not None: arm.pose.bones['mixamorig:RightHand'].matrix_basis = luuR; bpy.context.view_layer.update()
    if luuTV is not None:
        for n, mb in luuTV.items(): arm.pose.bones['mixamorig:' + n].matrix_basis = mb
        bpy.context.view_layer.update()
    if G is None: return P, N
    return np.concatenate([P, G[0]]), np.concatenate([N, G[1]])
# chiều cao: theo tư thế nghỉ
P0, _ = khung()
A1 = bpy.data.actions.get(CLIP[0][1])                                           # đo chiều cao theo khung đầu của động tác đầu (đứng): có mẫu (dân SG) động tác co giãn khác tư thế nghỉ
if A1:
    arm.animation_data.action = A1
    try: arm.animation_data.action_slot = A1.slots[0]
    except Exception: pass
    sc0 = bpy.context.scene; sc0.frame_set(int(A1.frame_range[0])); P0, _ = khung()
h0 = P0[:, 2].max() - P0[:, 2].min(); k = CAO / h0; z0 = P0[:, 2].min(); cx, cy = P0[:, 0].mean(), P0[:, 1].mean()
print('cao gốc', round(h0, 3), '→', CAO)
q = 0.001; clips = {}
NHIP = {k: float(v) for k, v in (x.split(':') for x in os.environ.get('NHIP', '').split(',') if ':' in x)}   # ten:m/s
for ten, act, n, once in CLIP:
    A = bpy.data.actions.get(act)
    if not A: print('thiếu động tác', act); continue
    DANG_HT[0] = ten
    arm.animation_data.action = A
    try:
        if not arm.animation_data.action_slot and len(A.slots): arm.animation_data.action_slot = A.slots[0]
    except Exception: pass
    f0, f1 = A.frame_range; fs = [f1] if once else [f0 + (f1 - f0) * i / n for i in range(n)]
    pos, nor = [], []; XS = []                                                          # XS: toạ độ từng khung (đo nhịp bước chân)
    for f in fs:
        sc.frame_set(int(f), subframe=f - int(f)); P, N = khung()
        X = np.stack([(P[:, 0] - cx) * k, (P[:, 2] - z0) * k, -(P[:, 1] - cy) * k], 1)          # Z lên → Y lên
        Nn = np.stack([N[:, 0], N[:, 2], -N[:, 1]], 1)
        if os.environ.get('SOI') and f == fs[0]:                                       # ảnh soi kiểm tra tư thế (nhìn ngang)
            from PIL import Image, ImageDraw
            im = Image.new('RGB', (240, 240), 'white'); dd = ImageDraw.Draw(im); U2 = np.array(uv)
            for i_, p_ in enumerate(X[::3]): dd.point((120 + p_[2] * 100, 220 - p_[1] * 100), fill='red' if U2[i_ * 3][1] < 64 / 576 else 'black')
            im.save(os.environ['SOI'] + '-' + ten + '.png')
        if os.environ.get('XEM') and f == fs[0]: np.savez(os.environ['XEM'] + '-' + ten + '.npz', X=X, N=Nn, idx=np.array(idx), uv=np.array(uv), **({'tayR': TW['R'], 'tayL': TW['L']} if TAY_B else {}))
        XS.append(X); pos.append(base64.b64encode(np.round(X / q).astype(np.int16).tobytes()).decode())
        nor.append(base64.b64encode(np.clip(np.round(Nn * 127), -127, 127).astype(np.int8).tobytes()).decode())
    dur = max(0.2, (f1 - f0) / 24.0)
    if len(XS) > 2:                                                                  # nhịp bước: động tác tại chỗ → bàn chân chạm đất trôi ngược ra sau với tốc độ v
        dt_ = dur / len(XS); vs = []
        for A_, B_ in zip(XS, XS[1:] + XS[:1]):
            g = (A_[:, 1] < 0.06) & (B_[:, 1] < 0.06)
            if g.sum() > 3: vs.append(-(B_[g, 2] - A_[g, 2]).mean() / dt_)
        if vs: print('nhịp bước', ten, round(float(np.median(vs)), 2), 'm/s')
    fps_ = 1.0 if once else n / dur
    if ten in NHIP and len(XS) > 2 and vs and float(np.median(vs)) > 0.2:      # khớp tốc độ dời chỗ của bộ máy (TOC_DI, TOC_CHAY): phát nhanh / chậm lại cho chân không trượt
        fps_ *= NHIP[ten] / float(np.median(vs)); print('  phát ×', round(NHIP[ten] / float(np.median(vs)), 3), '→', NHIP[ten], 'm/s')
    clips[ten] = {'fps': round(fps_, 3), 'pos': pos, 'nor': nor, 'mg': [0, 0, 0]}
    if once: clips[ten]['once'] = 1
    print(ten, act, len(fs), 'khung')
J = {'q': q, 'idx': base64.b64encode(np.array(idx, np.uint16).tobytes()).decode(), 'uv': base64.b64encode(np.array(uv, np.float32).tobytes()).decode(), 'clips': clips, 'h': CAO}
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import nv_sang_nvz
out, err = nv_sang_nvz.convert(J, q); open(RA, 'wb').write(out); print('xong', RA, round(len(out) / 1e6, 2), 'MB')
