import bpy,math
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='mau.plain.glb')
for o in list(bpy.data.objects):
    if o.name!='SonPhao_75': bpy.data.objects.remove(o)
o=bpy.data.objects['SonPhao_75']; o.rotation_euler=(0,0,-math.pi/2); o.location=(0,0,0)
bpy.context.view_layer.objects.active=o; o.select_set(True)
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
o.name='than'
bpy.ops.export_scene.gltf(filepath='/home/claude/bg50/nv/sonphao75.raw.glb',export_format='GLB',use_selection=True)
