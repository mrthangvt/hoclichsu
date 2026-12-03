import bpy,sys,math
from mathutils import Vector
f=sys.argv[-2]; clips=sys.argv[-1].split(',')
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=f)
for o in list(bpy.data.objects):
    if o.name=='Icosphere' or o.name in __import__('os').environ.get('BO','').split(','): bpy.data.objects.remove(o)
arm=next(o for o in bpy.data.objects if o.type=='ARMATURE')
for a in bpy.data.actions: a.use_fake_user=True
sc=bpy.context.scene; sc.render.engine='BLENDER_WORKBENCH'; sc.render.resolution_x=int(__import__("os").environ.get("RX",260)); sc.render.resolution_y=int(__import__("os").environ.get("RY",360))
sc.display.shading.color_type='TEXTURE'
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam
cam.data.type='ORTHO'; cam.data.ortho_scale=float(__import__("os").environ.get("OS",2.2))
for i,c in enumerate(clips):
    nm,_,fr=c.partition('@'); a=bpy.data.actions[nm]
    arm.animation_data_create(); arm.animation_data.action=a
    if a.slots: arm.animation_data.action_slot=a.slots[0]
    f0=a.frame_range[0]+(a.frame_range[1]-a.frame_range[0])*float(fr or 0)
    sc.frame_set(int(f0))
    bb=[arm.matrix_world@Vector(b.head) for b in arm.pose.bones]
    cx=sum(v.x for v in bb)/len(bb); cy=sum(v.y for v in bb)/len(bb)
    # glTF imports Y-up converted to Z-up; character faces -Y? place camera front at -Y? try +... 
    cam.location=(cx,-5,0.85); cam.rotation_euler=(math.pi/2,0,0)
    sc.render.filepath=f'/tmp/dang_{i}.png'; bpy.ops.render.render(write_still=True)
