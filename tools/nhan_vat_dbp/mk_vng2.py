import bpy,json,mathutils
from mathutils import Vector,Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='/home/claude/nv/linh_raw.glb')
rig=bpy.data.objects['Rig_QDND_V2'];RW=rig.matrix_world.copy();RWi=RW.inverted()
with bpy.data.libraries.load('/home/claude/nv/vng_T.blend') as (s,d):d.objects=['VNG_T']
N=d.objects[0];bpy.context.scene.collection.objects.link(N)
J={k:Vector(v) for k,v in json.load(open('/home/claude/nv/vng_T_joints.json')).items()}
Nv=[v.co.copy() for v in N.data.vertices];H=max(v.z for v in Nv);z0=min(v.z for v in Nv)
old_mesh=bpy.data.objects['QDND_V2_Nguoi'];OH=max((old_mesh.matrix_world@v.co).z for v in old_mesh.data.vertices)
k=OH/H*0.985
oh=RW@rig.data.bones['mixamorig:Hips'].head_local;nh=J['mixamorig:Hips']
def T(p):return Vector(((p.x-nh.x)*k+oh.x,(p.y-nh.y)*k+oh.y,(p.z-z0)*k))
ratio=T(nh).z/oh.z;print('k',k,'hip ratio',ratio)
bpy.context.view_layer.objects.active=rig;bpy.ops.object.mode_set(mode='EDIT');eb=rig.data.edit_bones
info={b.name:(b.head.copy(),b.tail.copy(),b.roll,[c.name for c in b.children]) for b in eb}
for b in eb:b.use_connect=False
for b in eb:
    h0,t0,roll,ch=info[b.name];d_=(t0-h0);L0=d_.length;d_.normalize();hn=RWi@T(J[b.name]);cand=[c for c in ch if c in J];L=L0
    if cand:
        L=((RWi@T(J[cand[0]]))-hn).length
        if L<1e-4:L=L0
    b.head=hn;b.tail=hn+d_*L;b.roll=roll
bpy.ops.object.mode_set(mode='OBJECT')
for n in['QDND_V2_Nguoi','TC_LinhPhap_1954','Icosphere','SungTruong_1954']:
    o=bpy.data.objects.get(n)
    if o:bpy.data.objects.remove(o,do_unlink=True)
me=N.data
for v in me.vertices:v.co=T(v.co)
bones=set(b.name for b in rig.data.bones)
for vg in list(N.vertex_groups):
    if vg.name in bones:continue
    tgt='mixamorig:LeftHand' if 'Left' in vg.name else ('mixamorig:RightHand' if 'Right' in vg.name else None)
    if tgt:
        tg=N.vertex_groups.get(tgt) or N.vertex_groups.new(name=tgt);gi=vg.index
        for v in me.vertices:
            for g in v.groups:
                if g.group==gi and g.weight>0:tg.add([v.index],g.weight,'ADD')
    N.vertex_groups.remove(vg)
me.transform(RWi);N.parent=rig;N.matrix_parent_inverse=Matrix.Identity(4)
mod=N.modifiers.new('Armature','ARMATURE');mod.object=rig
N.name='DaiTuong_V2';me.name='DaiTuong_V2'
img=None
for mt in N.data.materials:
    for nd in mt.node_tree.nodes:
        if nd.type=='TEX_IMAGE' and nd.outputs[0].links and nd.outputs[0].links[0].to_socket.name=='Base Color':img=nd.image
print('ảnh màu',img.name,img.size[:])
im2=img.copy();im2.name='DaiTuong1954_mau';im2.scale(1024,1024)
m2=bpy.data.materials.new('DaiTuong_V2_Mat');m2.use_nodes=True;bs=m2.node_tree.nodes['Principled BSDF'];bs.inputs['Roughness'].default_value=.85
tx=m2.node_tree.nodes.new('ShaderNodeTexImage');tx.image=im2;m2.node_tree.links.new(tx.outputs[0],bs.inputs['Base Color'])
me.materials.clear();me.materials.append(m2)
pre=set(bpy.data.actions);oldobj=set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath='/home/claude/nv/giap_raw.glb')
newacts=[a for a in bpy.data.actions if a not in pre]
for o in [o for o in bpy.data.objects if o not in oldobj]:bpy.data.objects.remove(o,do_unlink=True)
keep={a.name for a in newacts}|{'DungNgam','NgoiNghi','QuyNghi','DiCamSung_TaiCho'}
for a in list(bpy.data.actions):
    if a.name not in keep:bpy.data.actions.remove(a);continue
    for L in a.layers:
        for st in L.strips:
            for cb in st.channelbags:
                for fc in cb.fcurves:
                    if fc.data_path=='pose.bones["mixamorig:Hips"].location':
                        for kp in fc.keyframe_points:kp.co.y*=ratio;kp.handle_left.y*=ratio;kp.handle_right.y*=ratio
print('giữ',[a.name for a in bpy.data.actions])
rig.animation_data.action=None
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/nv/vng_v3.blend')
bpy.ops.export_scene.gltf(filepath='/home/claude/nv/giap_v3_raw.glb',export_format='GLB',export_animation_mode='ACTIONS',export_image_format='JPEG',export_jpeg_quality=85)
print('xong',len(me.polygons))
