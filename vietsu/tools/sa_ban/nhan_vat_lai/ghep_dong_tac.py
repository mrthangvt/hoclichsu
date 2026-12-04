"""Lấy một số động tác từ .glb khác (cùng bộ xương mixamorig, vd. ra của chuyen_dong_tac.py) đặt vào .glb nhân vật, thay động tác cùng tên.
/tmp/bpyenv/bin/python ghep_dong_tac.py <gốc.glb> <ra.glb> <nguồn.glb> ten[=ten_moi] ...
vd. ghep_dong_tac.py mtb_sua.glb mtb_sua2.glb mtb_chay.glb chay chay=xung   (bpy làm thư viện)"""
import bpy, sys
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
GOC, RA, NGUON, DS = argv[0], argv[1], argv[2], [a.partition('=') for a in argv[3:]]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=GOC); arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
for a in bpy.data.actions: a.use_fake_user = True
goc_acts = set(bpy.data.actions)
truoc = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=NGUON); moi = [o for o in bpy.data.objects if o not in truoc]
nguon_acts = [a for a in bpy.data.actions if a not in goc_acts]
ngan = lambda a: a.name.split('_')[0]
for o in moi: bpy.data.objects.remove(o, do_unlink=True)
for ten, _, moi_ten in DS:
    moi_ten = moi_ten or ten; src = next(a for a in nguon_acts if ngan(a) == ten)
    cu = [a for a in goc_acts if ngan(a) == moi_ten]
    for a in cu: bpy.data.actions.remove(a); goc_acts.discard(a)
    b = src.copy(); b.name = moi_ten; b.use_fake_user = True; goc_acts.add(b); print('ghép', moi_ten, '←', src.name, tuple(b.frame_range))
for a in nguon_acts: bpy.data.actions.remove(a)
arm.animation_data_create(); arm.animation_data.action = None
for t_ in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(t_)
for a in bpy.data.actions:
    tr = arm.animation_data.nla_tracks.new(); tr.name = ngan(a); tr.strips.new(tr.name, int(a.frame_range[0]), a); tr.mute = True
bpy.ops.export_scene.gltf(filepath=RA, export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=True)
print('xong', RA, sorted(ngan(a) for a in bpy.data.actions))
