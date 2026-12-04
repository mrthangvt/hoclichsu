import bpy, sys
argv = sys.argv[sys.argv.index('--') + 1:]; VAO, RA = argv
def nap():
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=VAO)
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    for o in list(bpy.data.objects):
        if o != arm: bpy.data.objects.remove(o, do_unlink=True)
    arm.animation_data_create()
    for t_ in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(t_)
    return arm
arm = nap(); ten_all = [a.name for a in bpy.data.actions]
for tn in ten_all:
    arm = nap()
    for a in list(bpy.data.actions):
        if a.name != tn: bpy.data.actions.remove(a)
    a = bpy.data.actions[tn]; arm.animation_data.action = a
    try: arm.animation_data.action_slot = a.slots[0]
    except Exception: pass
    bpy.ops.export_scene.gltf(filepath=f'{RA}/{tn.split("_")[0]}.glb', export_format='GLB', export_animations=True, export_animation_mode='ACTIONS', export_force_sampling=True)
    print('tách', tn, tuple(a.frame_range))
