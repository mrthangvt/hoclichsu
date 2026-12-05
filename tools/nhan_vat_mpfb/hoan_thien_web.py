# Bước 2 sau xuat_web.py: python3 -I hoan_thien_web.py BoDoi_DBP1954_v3.blend ra.glb
# 1) xoá da thân nằm dưới quần áo (trong 6 cm cách vải, trừ tay, chân, đầu, cổ) → khi cử động da không đâm xuyên áo
# 2) co ngón tay thành tư thế nắm (khung web chỉ có ngón trỏ: các ngón gộp theo ngón trỏ) → tay ôm báng/ốp lót súng, không xoè
import sys, math, bpy, bmesh
from mathutils.bvhtree import BVHTree
bpy.ops.wm.open_mainfile(filepath=sys.argv[1]); vl = bpy.context.view_layer
R = bpy.data.objects['Base_Male.rig']; B = bpy.data.objects['Base_Male']
for n in ('Nap_Phai', 'Nap_Trai', 'Tui_Phai', 'Tui_Trai'):
    if n in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[n])
vai = [o for o in bpy.data.objects if o.name.startswith('BoDoi_')]
bm = bmesh.new()
for o in vai:
    me = o.data.copy(); me.transform(o.matrix_world); bm.from_mesh(me); bpy.data.meshes.remove(me)
bvh = BVHTree.FromBMesh(bm)
GIU = ('Hand', 'Foot', 'Toe', 'Head', 'Neck')
ten = {g.index: g.name for g in B.vertex_groups}
xoa = []
for v in B.data.vertices:
    if not v.groups: continue
    g = max(v.groups, key=lambda x: x.weight)
    if any(k in ten[g.group] for k in GIU): continue
    hit = bvh.find_nearest(B.matrix_world @ v.co)
    if hit[0] is not None and hit[3] < 0.06: xoa.append(v.index)
bmb = bmesh.new(); bmb.from_mesh(B.data); bmb.verts.ensure_lookup_table()
bmesh.ops.delete(bmb, geom=[bmb.verts[i] for i in xoa], context='VERTS'); bmb.to_mesh(B.data); bmb.free()
print('xoa da', len(xoa), 'con', len(B.data.vertices))
# co ngón
for pb in R.pose.bones:
    n = pb.name
    if 'Hand' in n and n[-1] in '123':
        pb.rotation_mode = 'XYZ'; a = 42
        pb.rotation_euler = (math.radians(a * .45), 0, math.radians(-a * .3 if 'Right' in n else a * .3)) if 'Thumb' in n else (math.radians(a), 0, 0)
vl.update()
luoi = [o for o in bpy.data.objects if o.type == 'MESH' and o.parent == R]
for o in luoi:
    vl.objects.active = o
    if o.data.shape_keys:
        with bpy.context.temp_override(object=o, active_object=o): bpy.ops.object.shape_key_remove(all=True, apply_mix=True)
    for m in list(o.modifiers):
        with bpy.context.temp_override(object=o, active_object=o):
            if m.type == 'ARMATURE': bpy.ops.object.modifier_apply(modifier=m.name)
vl.objects.active = R
with bpy.context.temp_override(active_object=R, object=R, selected_objects=[R]):
    bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode='OBJECT')
for o in luoi:
    md = o.modifiers.new('Armature', 'ARMATURE'); md.object = R
bpy.ops.export_scene.gltf(filepath=sys.argv[2], export_format='GLB', export_animations=False, export_skins=True, export_yup=True)
bpy.ops.wm.save_as_mainfile(filepath=sys.argv[2].replace('.glb', '.blend'))
print('xong')
