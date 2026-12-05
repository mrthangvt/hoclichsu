# Thay thân Base_Male đã cắt mặt nạ (thiếu cổ tay, cổ, cổ chân dưới mép áo MPFB cũ) bằng thân đầy đủ từ tt5.blend, giảm đỉnh
import bpy
def than_day_du(R, nguon='/opt/ao/out/tt5.blend', tam_giac=7000):
    cu = bpy.data.objects['Base_Male']; cu.name = 'Base_Male_cu'
    with bpy.data.libraries.load(nguon) as (src, dst): dst.objects = ['Base_Male']
    B = dst.objects[0]; bpy.context.scene.collection.objects.link(B)
    for m in list(B.modifiers): B.modifiers.remove(m)
    vl = bpy.context.view_layer
    with bpy.context.temp_override(object=B, active_object=B):
        if B.data.shape_keys: bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
    # bỏ hình phụ MPFB (váy, quần tất, khối khớp…): chỉ giữ đỉnh thuộc nhóm 'body' như bộ biến đổi MASK
    import bmesh
    gi = B.vertex_groups['body'].index
    bm = bmesh.new(); bm.from_mesh(B.data); bm.verts.ensure_lookup_table(); dl = bm.verts.layers.deform.active
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v[dl].get(gi, 0.0) <= 0.0], context='VERTS'); bm.to_mesh(B.data); bm.free()
    n = sum(len(p.vertices) - 2 for p in B.data.polygons)
    d = B.modifiers.new('giam', 'DECIMATE'); d.ratio = min(1.0, tam_giac / n)
    with bpy.context.temp_override(object=B, active_object=B): bpy.ops.object.modifier_apply(modifier='giam')
    mw = B.matrix_world.copy(); B.parent = R; B.matrix_world = mw
    md = B.modifiers.new('Armature', 'ARMATURE'); md.object = R
    # mắt (lưới low-poly của MPFB) — bản web cũ đã bỏ nhầm
    if 'Base_Male.low-poly' not in bpy.data.objects:
        with bpy.data.libraries.load(nguon) as (src, dst): dst.objects = ['Base_Male.low-poly']
        E = dst.objects[0]; bpy.context.scene.collection.objects.link(E)
        for m in list(E.modifiers): E.modifiers.remove(m)
        mw = E.matrix_world.copy(); E.parent = R; E.matrix_world = mw
        E.modifiers.new('Armature', 'ARMATURE').object = R
    bpy.data.objects.remove(cu)
    for o in list(bpy.data.objects):
        if o.name.startswith('Base_Male.rig.'): bpy.data.objects.remove(o)
    return B
