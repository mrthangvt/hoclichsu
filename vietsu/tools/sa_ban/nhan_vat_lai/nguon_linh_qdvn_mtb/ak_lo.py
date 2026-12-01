import bpy
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath='/home/claude/linh/ak47_sung.glb')
o=[x for x in bpy.data.objects if x.type=='MESH'][0]; m=o.modifiers.new('d','DECIMATE'); m.ratio=0.5
bpy.context.view_layer.objects.active=o
with bpy.context.temp_override(object=o, active_object=o): bpy.ops.object.modifier_apply(modifier='d')
print('tg', sum(len(p.vertices)-2 for p in o.data.polygons)); o.name='ak47'
bpy.ops.export_scene.gltf(filepath='/home/claude/linh/ak47_0.5.glb', export_format='GLB')
