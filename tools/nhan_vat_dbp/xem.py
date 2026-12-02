import bpy,sys,math
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
f=sys.argv[-2];clips=sys.argv[-1].split(',');out=f.replace('.blend','').replace('.glb','')+'_xem.png'
if f.endswith('.blend'):bpy.ops.wm.open_mainfile(filepath=f)
else:bpy.ops.import_scene.gltf(filepath=f)
rig=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
for o in bpy.data.objects:
    if o.type=='MESH' and o.parent!=rig:o.hide_render=True
objs=[rig]+[o for o in bpy.data.objects if o.parent==rig]
sc=bpy.context.scene
for i,c in enumerate(clips):
    if i==0:R=rig
    else:
        R=rig.copy();R.data=rig.data;sc.collection.objects.link(R);R.animation_data_create()
        for o in [o for o in bpy.data.objects if o.parent==rig and not o.hide_render]:
            o2=o.copy();sc.collection.objects.link(o2);o2.parent=R
            for m in o2.modifiers:
                if m.type=='ARMATURE':m.object=R
    a=bpy.data.actions.get(c)
    R.animation_data.action=a
    if a and hasattr(R.animation_data,'action_slot') and a.slots:R.animation_data.action_slot=a.slots[0]
    R.location.x=i*1.6
sc.frame_set(10)
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));sc.collection.objects.link(cam);sc.camera=cam
n=len(clips);cx=(n-1)*1.6/2;cam.location=(cx,-6.5-n*.5,1.4);cam.rotation_euler=(math.radians(85),0,0);cam.data.lens=35
sun=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN'));sc.collection.objects.link(sun);sun.rotation_euler=(.8,.2,.5)
sc.render.engine='BLENDER_WORKBENCH';sc.display.shading.color_type='TEXTURE';sc.display.shading.light='STUDIO'
sc.render.resolution_x=300*n;sc.render.resolution_y=520;sc.render.filepath=out
bpy.ops.render.render(write_still=True);print('ok',out)
