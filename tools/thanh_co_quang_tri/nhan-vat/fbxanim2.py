import bpy,sys,re
for f in sys.argv[sys.argv.index('--')+1:]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=f,automatic_bone_orientation=False)
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];act=arm.animation_data.action
    names=[b.name for b in arm.data.bones]
    # chuẩn hoá tên xương về mixamorig:<Tên>
    for b in arm.data.bones:
        m=re.match(r'^mixamorig\d*:(.+)$',b.name)
        if m and not b.name.startswith('mixamorig:'):b.name='mixamorig:'+m.group(1)
    sc=bpy.context.scene;fr=act.frame_range;W=arm.matrix_world
    out='/home/claude/nv/anim/'+f.split('/')[-1].replace('.fbx','').replace(' ','_').replace('(','').replace(')','')+'.glb'
    for o in bpy.data.objects:
        if o.type!='ARMATURE':o.select_set(False)
    pb=arm.pose.bones
    sc.frame_set(int(fr[0]));h0=W@pb['mixamorig:Hips'].head
    sc.frame_set(int(fr[1]));h1=W@pb['mixamorig:Hips'].head
    print('==',out.split('/')[-1],'frames',fr[:],'bones0',names[0],'hips',[round(v,2) for v in h0],'->',[round(v,2) for v in h1])
    bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_animations=True,export_skins=True,export_yup=True,export_force_sampling=True,export_animation_mode='ACTIVE_ACTIONS')
