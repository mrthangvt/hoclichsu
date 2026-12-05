# ảnh soát bản web: python3 -I xem_web.py file.blend ra_tien_to
import sys, bpy, math
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=sys.argv[1]); sc = bpy.context.scene
for n in ('Nap_Phai','Nap_Trai','Tui_Phai','Tui_Trai'):
    if n in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects[n])
sc.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'CYCLES'
sc.render.engine='CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = True; sc.view_settings.view_transform = 'AgX'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.75,0.75,0.75,1)
l = bpy.data.objects.new('s', bpy.data.lights.new('s','SUN')); l.data.energy = 3; l.rotation_euler = (0.8,0.2,0.6); sc.collection.objects.link(l)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 50
sc.render.resolution_x, sc.render.resolution_y = 700, 1000
for ten, az, z, d in (('toan', 30, 0.9, 5.0), ('dau', 25, 1.5, 1.4)):
    a = math.radians(az); t = Vector((0, 0, z)); p = t + Vector((math.sin(a) * -d, -math.cos(a) * d, 0.1 * d))
    cam.location = p; cam.rotation_euler = (t - p).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = f'{sys.argv[2]}_{ten}.png'; bpy.ops.render.render(write_still=True)
