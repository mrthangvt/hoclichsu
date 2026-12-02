# Bộ đội ĐBP 1954 (Tripo, đã gắn xương Mixamo) → gắn vào khung xương Thành cổ Rig_QDND_V2 (giữ 60 động tác)
import bpy,sys,mathutils,math
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='linh_raw.glb')
rig=bpy.data.objects['Rig_QDND_V2'];RW=rig.matrix_world.copy();RWi=RW.inverted()
old_ids=set(bpy.data.objects)
bpy.ops.import_scene.fbx(filepath='bd/tripo_convert_1b51320d-cd2f-4ffd-bd09-e2c3db5a07ac.fbx')
new=[o for o in bpy.data.objects if o not in old_ids]
A2=[o for o in new if o.type=='ARMATURE'][0];N=[o for o in new if o.type=='MESH'][0]
bpy.context.view_layer.update()
# toạ độ thế giới của khớp xương mới
J={b.name:(A2.matrix_world@b.head_local) for b in A2.data.bones}
Nv=[N.matrix_world@v.co for v in N.data.vertices]
H=max(v.z for v in Nv)-min(v.z for v in Nv);z0=min(v.z for v in Nv)
old_mesh=bpy.data.objects['QDND_V2_Nguoi'];Ov=[old_mesh.matrix_world@v.co for v in old_mesh.data.vertices];OH=max(v.z for v in Ov)
k=OH/H
oh=RW@rig.data.bones['mixamorig:Hips'].head_local
nh=J['mixamorig:Hips']
def T(p):return Vector(((p.x-nh.x)*k+oh.x,(p.y-nh.y)*k+oh.y,(p.z-z0)*k))
hipRatio=T(nh).z/oh.z
print('scale',k,'hip new',T(nh).z,'old',oh.z,'ratio',hipRatio)
# 1) chỉnh vị trí khớp của khung xương cũ theo người mới, GIỮ hướng xương (động tác không đổi)
bpy.context.view_layer.objects.active=rig;bpy.ops.object.mode_set(mode='EDIT')
eb=rig.data.edit_bones
info={}
for b in eb:info[b.name]=(b.head.copy(),b.tail.copy(),b.roll,[c.name for c in b.children])
for b in eb:b.use_connect=False
for b in eb:
    if b.name not in J:print('thiếu',b.name);continue
    h0,t0,roll,ch=info[b.name];d=(t0-h0);L0=d.length;d.normalize()
    hn=RWi@T(J[b.name])
    cand=[c for c in ch if c in J]
    if cand:
        c=cand[0] if len(cand)==1 else min(cand,key=lambda c:((RWi@T(J[c]))-hn).angle(d) if ((RWi@T(J[c]))-hn).length>1e-6 else 9)
        L=((RWi@T(J[c]))-hn).length
        if L<1e-4:L=L0
    else:L=L0*(k*0.997/1.0) if False else L0
    b.head=hn;b.tail=hn+d*L;b.roll=roll
bpy.ops.object.mode_set(mode='OBJECT')
# 2) bỏ lưới cũ
for n in ['QDND_V2_Nguoi','TC_LinhPhap_1954','Icosphere']:
    o=bpy.data.objects.get(n)
    if o:bpy.data.objects.remove(o,do_unlink=True)
# 3) lưới mới: đưa về toạ độ thế giới, gắn vào rig với trọng số Tripo
me=N.data;M=N.matrix_world.copy()
for v in me.vertices:v.co=T(M@v.co)
N.parent=None;N.matrix_world=mathutils.Matrix.Identity(4)
for m in list(N.modifiers):N.modifiers.remove(m)
bones=set(b.name for b in rig.data.bones)
# gộp nhóm ngón tay không có trong rig vào bàn tay
for vg in list(N.vertex_groups):
    if vg.name in bones:continue
    tgt='mixamorig:LeftHand' if 'Left' in vg.name else ('mixamorig:RightHand' if 'Right' in vg.name else None)
    if tgt is None:print('bỏ nhóm',vg.name);N.vertex_groups.remove(vg);continue
    tg=N.vertex_groups.get(tgt) or N.vertex_groups.new(name=tgt);gi=vg.index
    for v in me.vertices:
        for g in v.groups:
            if g.group==gi and g.weight>0:tg.add([v.index],g.weight,'ADD')
    N.vertex_groups.remove(vg)
N.data.transform(RWi);N.parent=rig;N.matrix_parent_inverse=mathutils.Matrix.Identity(4)
mod=N.modifiers.new('Armature','ARMATURE');mod.object=rig
N.name='QDND_V2_Nguoi';me.name='QDND_V2_Nguoi'
bpy.data.objects.remove(A2,do_unlink=True)
# 4) vật liệu: chỉ ảnh màu 1024 px
mat=me.materials[0];img=None
for nd in mat.node_tree.nodes:
    if nd.type=='TEX_IMAGE' and nd.outputs[0].links and nd.outputs[0].links[0].to_socket.name=='Base Color':img=nd.image
im2=img.copy();im2.name='BoDoi1954_mau';im2.scale(1024,1024)
m2=bpy.data.materials.new('QDND_V2_QuanPhuc');m2.use_nodes=True;bs=m2.node_tree.nodes['Principled BSDF'];bs.inputs['Roughness'].default_value=.85;bs.inputs['Metallic'].default_value=0
tx=m2.node_tree.nodes.new('ShaderNodeTexImage');tx.image=im2;m2.node_tree.links.new(tx.outputs[0],bs.inputs['Base Color'])
me.materials.clear();me.materials.append(m2)
# 5) độ cao hông trong động tác theo chân mới
n=0
for a in bpy.data.actions:
    fcs=[]
    for L in getattr(a,'layers',[]):
        for st in L.strips:
            for cb in st.channelbags:fcs+=list(cb.fcurves)
    for fc in fcs:
        if fc.data_path=='pose.bones["mixamorig:Hips"].location':
            for kp in fc.keyframe_points:kp.co.y*=hipRatio;kp.handle_left.y*=hipRatio;kp.handle_right.y*=hipRatio
            n+=1
print('hips fcurves scaled',n)
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/nv/bodoi_v3.blend')
bpy.ops.export_scene.gltf(filepath='/home/claude/nv/linh_v3_raw.glb',export_format='GLB',export_animation_mode='ACTIONS',export_image_format='JPEG',export_jpeg_quality=85)
print('xong',len(me.polygons))
