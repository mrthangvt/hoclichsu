# Xuất bộ đội ĐBP 1954 (áo, quần, trấn thủ, mũ nan mẫu 7, dép cao su) cho web:
#   python3 -I xuat_web.py tt5.blend ra.glb
# - đường cong (lưới mũ, viền) → lưới; áp mọi bộ biến đổi trừ chia mịn (nhẹ cho đám đông)
# - gộp đồ mặc thành 3 nhóm (trấn thủ | áo quần | mũ dép), giảm đỉnh, trải UV mới, nướng màu (selected→active) từ vật liệu thủ tục
# - trọng số xương chép từ thân Base_Male (Data Transfer); mũ gắn cứng vào xương đầu
# - thân: áp mặt nạ (bỏ phần da bị áo che), giảm đỉnh; bỏ răng, lưỡi
# - xuất khung mixamo + lưới (không động tác) → đưa vào tools/nhan_vat_mpfb/khop_rig.py
import sys, bpy, bmesh
IN, OUT = sys.argv[1], sys.argv[2]
bpy.ops.wm.open_mainfile(filepath=IN); sc = bpy.context.scene; vl = bpy.context.view_layer
RIG = bpy.data.objects['Base_Male.rig']; BODY = bpy.data.objects['Base_Male']
dg = bpy.context.evaluated_depsgraph_get()
NHOM = {'TranThu': lambda n: n.startswith('TranThu'),
        'MuDep': lambda n: n.startswith(('MuNan', 'DepCaoSu')),
        'AoQuan': lambda n: True}
DICH = {'TranThu': 4000, 'AoQuan': 7000, 'MuDep': 3600}     # số tam giác đích mỗi nhóm
nguon = [o for o in bpy.data.objects if o.type in ('MESH', 'CURVE') and not o.name.startswith('Base_Male')
         and not o.hide_render and not o.hide_get()]
for o in nguon:
    for m in o.modifiers:
        if m.type == 'SUBSURF': m.show_viewport = False
for m in BODY.modifiers:
    if m.type == 'MASK': m.show_viewport = False                # chép trọng số từ thân đầy đủ
dg = bpy.context.evaluated_depsgraph_get()

def ban_sao(objs, ten):
    """gộp bản đã áp biến đổi của các vật thể thành một lưới (toạ độ thế giới)"""
    bm = bmesh.new()
    for o in objs:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world)
        bm.from_mesh(me); bpy.data.meshes.remove(me)
    bm.faces.ensure_lookup_table()
    me = bpy.data.meshes.new(ten); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.material_index = 0
    while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
    me.uv_layers.new(name='UVBake')
    for a in list(me.attributes):
        if a.name.startswith('chi') or a.domain == 'CORNER' and a.data_type == 'FLOAT2' and a.name != 'UVBake': pass
    ob = bpy.data.objects.new(ten, me); sc.collection.objects.link(ob); return ob

def chon(objs, act):
    for o in vl.objects: o.select_set(False)
    for o in objs: o.select_set(True)
    vl.objects.active = act

sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 8; sc.cycles.use_denoising = False
sc.render.bake.use_selected_to_active = True; sc.render.bake.cage_extrusion = 0.012; sc.render.bake.max_ray_distance = 0.04
sc.render.bake.margin = 6; sc.render.bake.use_pass_direct = False; sc.render.bake.use_pass_indirect = False
con_lai = list(nguon); dau_ra = []
for ten, loc in NHOM.items():
    objs = [o for o in con_lai if loc(o.name)]; con_lai = [o for o in con_lai if o not in objs]
    # đích nướng: MỘT lớp vải (tắt solidify) — hai lớp sau khi giảm đỉnh đâm xuyên nhau, tia nướng trượt → vệt đen
    for o in objs:
        for m in o.modifiers:
            if m.type == 'SOLIDIFY' and not o.name.startswith(('DepCaoSu_De', 'MuNan_QH', 'Khuy', 'TranThu_Khuy')): m.show_viewport = False
    dg = bpy.context.evaluated_depsgraph_get()
    T = ban_sao(objs, 'BoDoi_' + ten)
    for o in objs:
        for m in o.modifiers:
            if m.type == 'SOLIDIFY': m.show_viewport = True
    dg = bpy.context.evaluated_depsgraph_get()
    n0 = sum(1 for p in T.data.polygons for _ in range(len(p.vertices) - 2))
    if n0 > DICH[ten]:
        d = T.modifiers.new('giam', 'DECIMATE'); d.ratio = DICH[ten] / n0
        chon([T], T); bpy.ops.object.modifier_apply(modifier='giam')
    # UV mới
    chon([T], T); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.004, area_weight=0.0); bpy.ops.object.mode_set(mode='OBJECT')
    img = bpy.data.images.new('Nuong_' + ten, 1024, 1024, alpha=False)
    mat = bpy.data.materials.new('BoDoi_' + ten); mat.use_nodes = True
    tx = mat.node_tree.nodes.new('ShaderNodeTexImage'); tx.image = img; mat.node_tree.nodes.active = tx
    mat.node_tree.links.new(tx.outputs['Color'], mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
    T.data.materials.append(mat)
    chon(objs + [T], T)
    # nguồn đường cong không nướng trực tiếp được → đổi sang lưới tạm
    tam = []
    for o in objs:
        if o.type == 'CURVE':
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); oo = bpy.data.objects.new(o.name + '_m', me)
            oo.matrix_world = o.matrix_world; sc.collection.objects.link(oo); tam.append(oo)
            for m in o.data.materials: me.materials.append(m)
    chon([o for o in objs if o.type == 'MESH'] + tam + [T], T)
    # đích nằm lồng trong vỏ nguồn: tắt hiển thị tia của đích, nút AO chỉ xét chính vật thể (nếu không AO đụng đích → vệt đen)
    for k in ('visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_shadow', 'visible_volume_scatter'): setattr(T, k, False)
    for m in {s.material for o in objs for s in o.material_slots if s.material and s.material.use_nodes}:
        for nd in m.node_tree.nodes:
            if nd.type == 'AMBIENT_OCCLUSION': nd.only_local = True
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'})
    img.pack()
    for oo in tam: bpy.data.objects.remove(oo)
    n1 = sum(1 for p in T.data.polygons for _ in range(len(p.vertices) - 2))
    print('nhom', ten, len(objs), 'vat the', n0, '→', n1, 'tam giac')
    dau_ra.append(T)

# trọng số xương
for T in dau_ra:
    dt = T.modifiers.new('tr', 'DATA_TRANSFER'); dt.object = BODY; dt.use_vert_data = True
    dt.data_types_verts = {'VGROUP_WEIGHTS'}; dt.vert_mapping = 'POLYINTERP_NEAREST'
    dt.layers_vgroup_select_src = 'ALL'; dt.layers_vgroup_select_dst = 'NAME'
    chon([T], T)
    bpy.ops.object.datalayout_transfer(modifier='tr'); bpy.ops.object.modifier_apply(modifier='tr')
    for vg in list(T.vertex_groups):
        if not vg.name.startswith('mixamorig:'): T.vertex_groups.remove(vg)
    if T.name == 'BoDoi_MuDep':                              # mũ: cứng theo đầu
        H = T.vertex_groups.get('mixamorig:Head') or T.vertex_groups.new(name='mixamorig:Head')
        mu = [v.index for v in T.data.vertices if v.co.z > 1.3]
        for vg in T.vertex_groups:
            if vg != H: vg.remove(mu)
        H.add(mu, 1.0, 'REPLACE')
    T.parent = RIG; md = T.modifiers.new('Armature', 'ARMATURE'); md.object = RIG

# thân: áp mặt nạ, giảm đỉnh
for m in BODY.modifiers:
    if m.type == 'MASK': m.show_viewport = True
chon([BODY], BODY)
if BODY.data.shape_keys: bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
bpy.ops.object.modifier_apply(modifier=[m.name for m in BODY.modifiers if m.type == 'MASK'][0])
nb = sum(1 for p in BODY.data.polygons for _ in range(len(p.vertices) - 2))
d = BODY.modifiers.new('giam', 'DECIMATE'); d.ratio = min(1.0, 7000 / nb)
bpy.ops.object.modifier_apply(modifier='giam')
for n in ('Base_Male.teeth_base', 'Base_Male.tongue01', 'Base_Male.low-poly'):
    if n in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[n])
for o in nguon: bpy.data.objects.remove(o)
for o in list(bpy.data.objects):
    if o.type not in ('MESH', 'ARMATURE'): bpy.data.objects.remove(o)
for o in bpy.data.objects:
    if o.type == 'MESH': print(o.name, len(o.data.vertices), 'dinh', [m.name for m in o.data.materials])
bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.glb', '.blend'))
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animations=False, export_skins=True, export_yup=True)
print('xong', OUT)
