import bpy,math
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='mau.plain.glb')
for o in list(bpy.data.objects):
    if o.name!='SonPhao_75': bpy.data.objects.remove(o)
from mathutils import Matrix
o=bpy.data.objects['SonPhao_75']; o.location=(0,0,0); bpy.context.view_layer.update()
o.matrix_world=Matrix.Rotation(-math.pi/2,4,'Z')@o.matrix_world   # V0.2: nòng +X → −Y Blender (+Z three). Bản V0.1 đặt rotation_euler nhưng vật thể ở chế độ quaternion nên không xoay — pháo đi ngang đường
bpy.context.view_layer.objects.active=o; o.select_set(True)
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
o.name='than'
bpy.ops.export_scene.gltf(filepath='/home/claude/bg50/nv/sonphao75.raw.glb',export_format='GLB',use_selection=True)
