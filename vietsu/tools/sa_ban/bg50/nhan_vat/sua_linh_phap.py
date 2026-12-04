import bpy,bmesh,numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='linh_balo.plain.glb')
o=bpy.data.objects['TC_LinhPhap_1954']; arm=o.parent
print('mats',[s.material.name for s in o.material_slots])
a=bpy.data.actions['DiCamSung_TaiCho']; arm.animation_data_create(); arm.animation_data.action=a
if a.slots: arm.animation_data.action_slot=a.slots[0]
bpy.context.scene.frame_set(int(a.frame_range[0]))
dg=bpy.context.evaluated_depsgraph_get(); ev=o.evaluated_get(dg); m=ev.to_mesh()
P=np.array([(o.matrix_world@v.co)[:] for v in m.vertices])
print(P.min(0),P.max(0))
# find body center
cx=np.median(P[:,0]); cy=np.median(P[:,1])
far=np.where((np.abs(P[:,0]-cx)>0.27)&(P[:,2]>0.45)&(P[:,2]<1.2))[0]
print('far',len(far))
mats=np.array([p.material_index for p in o.data.polygons])
fv={}
for p in o.data.polygons:
    for v in p.vertices: fv.setdefault(v,set()).add(p.material_index)
from collections import Counter
print(Counter(min(fv[v]) for v in far))
print(Counter(mats))
bm=bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
bmesh.ops.delete(bm,geom=[bm.verts[i] for i in far],context='VERTS'); bm.to_mesh(o.data); o.data.update(); print('xoá',len(far))
bpy.data.objects.remove(bpy.data.objects['QDND_V2_Nguoi'])
for x in list(bpy.data.objects):
    if x.name=='Icosphere': bpy.data.objects.remove(x)
arm.animation_data.action=None
for pb in arm.pose.bones: pb.matrix_basis.identity()
for a in bpy.data.actions: a.use_fake_user=True
bpy.ops.export_scene.gltf(filepath='/home/claude/bg50/nv/phap50.plain.glb',export_format='GLB',export_animations=True,export_animation_mode='ACTIONS')
print('xuất')
