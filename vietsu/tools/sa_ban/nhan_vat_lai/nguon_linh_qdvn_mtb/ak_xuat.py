import bpy
bpy.ops.wm.open_mainfile(filepath='/mnt/user-data/uploads/_KHO-CHUNG/sung/ak47/ak47.blend')
ms=[o for o in bpy.data.objects if o.type=='MESH']
for o in ms:
    w=o.matrix_world.copy(); o.parent=None; o.matrix_world=w
for o in bpy.data.objects:
    if o.type!='MESH': bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.object.select_all(action='DESELECT')
for o in ms: o.select_set(True)
than=bpy.data.objects['than']; bpy.context.view_layer.objects.active=than
with bpy.context.temp_override(active_object=than, selected_editable_objects=ms, object=than): bpy.ops.object.join()
than.name='ak47'; than.data.name='ak47'
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
print('tam giac', sum(len(p.vertices)-2 for p in than.data.polygons), [round(v,3) for v in than.dimensions])
bpy.ops.export_scene.gltf(filepath='/home/claude/linh/ak47_sung.glb', export_format='GLB', use_selection=False)
