import bpy,json,numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='/home/claude/bg50/nv/linh_balo.plain.glb')
o=bpy.data.objects['SungTruong_1954']; s=np.array(o.scale)
L=np.array([v.co[:] for v in o.data.vertices])*s
k=1.0/(L[:,1].max()-L[:,1].min())
G=np.stack([-(L[:,1]-0.20), L[:,2]-0.03, L[:,0]],1)*k      # +X mũi súng, +Y nóc, +Z bên phải (soi gương: tay kéo khoá nòng sang phải)
tris=[]
for p in o.data.polygons:
    vs=list(p.vertices)
    for i in range(1,len(vs)-1): tris.append([vs[0],vs[i+1],vs[i]])   # soi gương → đảo chiều tam giác
out=[{'ten':'sung','p':[round(float(c),5) for t in tris for v in t for c in G[v]]}]
json.dump(out,open('/tmp/mat/sung_truong.json','w')); print(len(tris),'tam giác, dài',(G[:,0].max()-G[:,0].min()).round(3),'x',G[:,0].min().round(3),G[:,0].max().round(3))
