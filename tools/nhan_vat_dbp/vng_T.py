import bpy,math
from mathutils import Vector,Matrix
bpy.ops.wm.open_mainfile(filepath='/home/claude/nv/vng_gx.blend')
arm=bpy.data.objects['NV_VNG1954_Rig'];me=bpy.data.objects['NV_VNG1954']
if not any(m.type=='ARMATURE' for m in me.modifiers):
    m=me.modifiers.new('Armature','ARMATURE');m.object=arm
AW=arm.matrix_world
bpy.context.view_layer.objects.active=arm;bpy.ops.object.mode_set(mode='POSE')
def align(bn,tn,target):
    bpy.context.view_layer.update()
    pb=arm.pose.bones[bn];a=pb.head.copy();b=arm.pose.bones[tn].head.copy()
    q=(b-a).normalized().rotation_difference(target.normalized());R=q.to_matrix().to_4x4()
    pb.matrix=Matrix.Translation(a)@R@Matrix.Translation(-a)@pb.matrix
for side,s in(('Left',1),('Right',-1)):
    t=Vector((s,0,-0.02))
    align('mixamorig:%sArm'%side,'mixamorig:%sForeArm'%side,t)
    align('mixamorig:%sForeArm'%side,'mixamorig:%sHand'%side,t)
bpy.ops.object.mode_set(mode='OBJECT');bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get();ev=me.evaluated_get(dg)
co=[me.matrix_world@ev.data.vertices[i].co for i in range(len(me.data.vertices))]
for v,c in zip(me.data.vertices,co):v.co=c
for m in list(me.modifiers):me.modifiers.remove(m)
me.parent=None;me.matrix_world=Matrix.Identity(4)
# vị trí khớp (đã nâng tay) lưu vào thuộc tính
J={pb.name:list(AW@pb.head) for pb in arm.pose.bones}
import json;json.dump(J,open('/home/claude/nv/vng_T_joints.json','w'))
bpy.data.objects.remove(arm,do_unlink=True)
me.name='VNG_T'
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/nv/vng_T.blend');print('ok')
