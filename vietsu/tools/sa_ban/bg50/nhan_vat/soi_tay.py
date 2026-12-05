"""Ảnh soi cận cảnh hai bàn tay của một glb có xương (tư thế nghỉ hoặc một khung động tác).
python3 -I soi_tay.py <vao.glb> <ra.png> [Action[:khung]] [DONG_TAC=glb động tác]  — Cycles CPU, 3 góc × 2 tay."""
import bpy, sys, os, math
from mathutils import Vector
VAO, RA = sys.argv[1], sys.argv[2]; ACT = sys.argv[3] if len(sys.argv) > 3 else ''
bpy.ops.wm.read_factory_settings(use_empty=True)
if os.environ.get('DONG_TAC'):
    bpy.ops.import_scene.gltf(filepath=os.environ['DONG_TAC'])
    for a in bpy.data.actions: a.use_fake_user = True
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.import_scene.gltf(filepath=VAO)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
for o in list(bpy.data.objects):
    if o.type == 'MESH' and o.name.startswith('Icosphere'): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
if ACT:
    an, _, fr = ACT.partition(':'); a = bpy.data.actions[an]; arm.animation_data_create(); arm.animation_data.action = a
    try: arm.animation_data.action_slot = a.slots[0]
    except Exception: pass
    sc.frame_set(int(float(fr)) if fr else int(a.frame_range[0]))
bpy.context.view_layer.update()
sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.device = 'CPU'; sc.render.resolution_x = 360; sc.render.resolution_y = 360
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.75, 0.78, 0.82, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.2
L = bpy.data.lights.new('s', 'SUN'); L.energy = 3; lo = bpy.data.objects.new('s', L); sc.collection.objects.link(lo); lo.rotation_euler = (0.6, 0.3, 0.8)
cd = bpy.data.cameras.new('c'); cd.lens = 50; cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam
from PIL import Image
tiles = []
for s in ('Right', 'Left'):
    pb = arm.pose.bones['mixamorig:%sHand' % s]; H = arm.matrix_world @ pb.head; I = arm.matrix_world @ arm.pose.bones['mixamorig:%sHandIndex1' % s].head
    c = H + (I - H) * 0.9; ax = (I - H).normalized()
    up = Vector((0, 0, 1)); side = ax.cross(up).normalized() if abs(ax.dot(up)) < 0.95 else Vector((1, 0, 0)); nrm = side.cross(ax).normalized()
    for i, d in enumerate((side, -side, nrm * 0.6 + side * 0.4 + ax * 0.3)):
        cam.location = c + d.normalized() * 0.42; cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
        f = '/tmp/_soi_%s%d.png' % (s, i); sc.render.filepath = f; bpy.ops.render.render(write_still=True); tiles.append(Image.open(f).convert('RGB'))
im = Image.new('RGB', (360 * 3, 720))
for i, t in enumerate(tiles): im.paste(t, ((i % 3) * 360, (i // 3) * 360))
im.save(RA); print('xong', RA)
