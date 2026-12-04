import bpy,sys
vao,ra,bo=sys.argv[-3],sys.argv[-2],sys.argv[-1].split(',')
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=vao)
for o in list(bpy.data.objects):
    if o.name in bo or o.name=='Icosphere': bpy.data.objects.remove(o)
for a in bpy.data.actions: a.use_fake_user=True
arm=next(o for o in bpy.data.objects if o.type=='ARMATURE'); arm.animation_data_create(); arm.animation_data.action=None
bpy.ops.export_scene.gltf(filepath=ra,export_format='GLB',export_animations=True,export_animation_mode='ACTIONS')
print('ok',ra)
