import bpy, sys
# L-19 cho gói Ấp Bắc:  python3 xuat_l19.py <_KHO-CHUNG>/khi-tai/maybay-L19-BirdDog/dung_l19.py /tmp/l19.raw.glb  rồi  npx @gltf-transform/cli meshopt /tmp/l19.raw.glb <gói>/props/khi-tai/l19.glb
bpy.ops.wm.read_factory_settings(use_empty=True)
g = {"__name__": "__main__"}
exec(open(sys.argv[-2]).read(), g)
# sa bàn Ấp Bắc: tư thế bay (than.rotation.x = 0), bỏ giá rocket (O-1 chỉ điểm bằng rocket khói từ 1965)
for o in list(bpy.data.objects):
    if o.name.startswith('gia_rocket'): bpy.data.objects.remove(o, do_unlink=True)
bpy.data.objects['than'].rotation_euler.x = 0
bpy.context.view_layer.update()
bpy.ops.export_scene.gltf(filepath=sys.argv[-1], export_format='GLB', export_extras=True, export_apply=True, export_yup=True)
