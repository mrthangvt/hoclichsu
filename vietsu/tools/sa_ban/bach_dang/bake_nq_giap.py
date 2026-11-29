# Bạch Đằng 938 · nướng Ngô Quyền mặc giáp (29/11/2026)
# Nguồn: _KHO-CHUNG/nhan-vat/NgoQuyen/giap/ — mixamo/*.fbx (lưới Tripo gắn xương Mixamo, mỗi tệp 1 động tác) + ảnh 2048 lấy từ ngo-quyen-giap.glb
# Chạy: Blender --background --factory-startup -noaudio --python bake_nq_giap.py
import bpy, numpy as np, base64, json, os, sys, shutil, struct
from mathutils import Vector
G = '/Volumes/xMABUx/99_CA_NHAN/Hoc-lich-su/_KHO-CHUNG/nhan-vat/NgoQuyen/giap/'
OUT = '/Volumes/xMABUx/99_CA_NHAN/Hoc-lich-su/SabanBachDang/web_v2/nhanvat/'
COPY = os.path.expanduser('~/Downloads/BachDang_V2/nhanvat/')
os.makedirs(COPY, exist_ok=True)
LOG = open(OUT + '_bake_log.txt', 'a')
def log(*a):
    s = ' '.join(str(x) for x in a); print(s); LOG.write(s + '\n'); LOG.flush()
WEB, H, TRI = 'ngo-quyen', 1.75, 6500          # cao 1,75 m · giảm lưới còn ~6 500 tam giác
# (tên trong sa bàn, tệp fbx, khung đầu, khung cuối, bước, loop|once)
CLIPS = [('dung', 'dung', 1, 181, 7, 'loop'), ('di', 'di', 1, 38, 2, 'loop'), ('chay', 'chay', 1, 22, 2, 'loop'),
         ('chihuy', 'chi-huy', 1, 172, 5, 'once')]          # mung (Victory) chưa dùng trong phim: thêm ('mung', 'mung', 1, 257, 6, 'once') khi cần

def fcurves(a):
    out = []
    try:
        for L in a.layers:
            for st in L.strips:
                for cb in st.channelbags: out += list(cb.fcurves)
    except Exception: pass
    if not out:
        try: out = list(a.fcurves)
        except Exception: pass
    return out
def setact(arm, a):
    if not arm.animation_data: arm.animation_data_create()
    arm.animation_data.action = a
    try:
        if a.slots: arm.animation_data.action_slot = a.slots[0]
    except Exception: pass
def evmesh(M):
    dg = bpy.context.evaluated_depsgraph_get(); ev = M.evaluated_get(dg); return ev, ev.to_mesh()
def topo(M):
    ev, me = evmesh(M); me.calc_loop_triangles(); uvl = me.uv_layers.active.data
    key = {}; vids = []; uvs = []; idx = []
    for t in me.loop_triangles:
        for li in t.loops:
            vi = me.loops[li].vertex_index; u = uvl[li].uv; k = (vi, round(u[0], 4), round(u[1], 4))
            if k not in key: key[k] = len(vids); vids.append(vi); uvs.append((u[0], u[1]))
            idx.append(key[k])
    nv = len(me.vertices); ev.to_mesh_clear()
    return np.array(vids), np.array(uvs, np.float32), np.array(idx, np.uint32), nv
T3 = lambda a: np.stack([a[..., 0], a[..., 2], -a[..., 1]], -1)
def frame_data(M, S, off, vids, nv):
    ev, me = evmesh(M); n = len(me.vertices); assert n == nv, (n, nv)
    co = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    no = np.empty(n * 3, np.float32); me.vertex_normals.foreach_get('vector', no); no = no.reshape(-1, 3)
    ev.to_mesh_clear()
    W = np.array(M.matrix_world); co = co @ W[:3, :3].T + W[:3, 3]; no = no @ W[:3, :3].T; no /= np.linalg.norm(no, axis=1, keepdims=True) + 1e-9
    co[:, 0] -= off[0]; co[:, 1] -= off[1]; co *= S
    return T3(co[vids]), T3(no[vids])
def grip(arm, side, S, off):
    pb = arm.pose.bones['mixamorig:' + side + 'Hand']; Mw = arm.matrix_world @ pb.matrix
    R = Mw.to_3x3(); g = R.col[0].normalized(); y = R.col[1].normalized(); p = R.col[2].normalized(); h = Mw.translation
    o = h + y * (0.085 / S) + p * (0.03 / S); o = Vector(((o.x - off[0]) * S, (o.y - off[1]) * S, o.z * S))
    if side == 'Left': g = -g
    return np.array(g), np.array(p), np.array(o)


def glb_basecolor(path, dst):
    b = open(path, 'rb').read(); assert b[:4] == b'glTF'
    n0 = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n0]); bin0 = 20 + n0 + 8
    mat = J['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']
    im = J['images'][J['textures'][mat]['source']]; bv = J['bufferViews'][im['bufferView']]
    data = b[bin0 + bv.get('byteOffset', 0): bin0 + bv.get('byteOffset', 0) + bv['byteLength']]
    ext = '.png' if im.get('mimeType', '').endswith('png') else '.jpg'
    tmp = OUT + '_tmp_nq' + ext; open(tmp, 'wb').write(data)
    img = bpy.data.images.load(tmp); log('ảnh màu glb', img.size[0], 'x', img.size[1], im.get('mimeType'))
    img.filepath_raw = dst; img.file_format = 'JPEG'; bpy.context.scene.render.image_settings.quality = 86; img.save(); os.remove(tmp)

def import_fbx(f):
    before = set(bpy.data.objects); bpy.ops.import_scene.fbx(filepath=G + 'mixamo/' + f + '.fbx')
    return [o for o in bpy.data.objects if o not in before]

def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.fps = 30
    # sao lưu bản áo dài cũ
    bk = OUT + '_ngo-quyen-ao-dai/'; os.makedirs(bk, exist_ok=True)
    for fn in ('nv_ngo-quyen.json', 'ngo-quyen.jpg'):
        if os.path.exists(OUT + fn) and not os.path.exists(bk + fn): shutil.copy(OUT + fn, bk + fn)
    objs = import_fbx('dung')
    arm = [o for o in objs if o.type == 'ARMATURE'][0]; M = [o for o in objs if o.type == 'MESH'][0]
    acts = {'dung': arm.animation_data.action}
    for _, f, *_r in CLIPS:
        if f in acts: continue
        new = import_fbx(f); a2 = [o for o in new if o.type == 'ARMATURE'][0]
        acts[f] = a2.animation_data.action; acts[f].use_fake_user = True
        for o in new: bpy.data.objects.remove(o, do_unlink=True)
    log('động tác', {k: (v.name, tuple(int(x) for x in v.frame_range)) for k, v in acts.items()})
    glb_basecolor(G + 'ngo-quyen-giap.glb', OUT + WEB + '.jpg')
    # tư thế nghỉ
    arm.animation_data.action = None
    for pb in arm.pose.bones: pb.location = (0, 0, 0); pb.rotation_quaternion = (1, 0, 0, 0); pb.rotation_euler = (0, 0, 0)
    sc.frame_set(1); bpy.context.view_layer.update()
    ev, me = evmesh(M); W = M.matrix_world; zs = [(W @ v.co).z for v in me.vertices]; ntri = sum(len(p.vertices) - 2 for p in me.polygons); ev.to_mesh_clear()
    S = H / (max(zs) - min(zs)); zmin = min(zs)
    log(WEB, 'giáp · tam giác', ntri, 'cao gốc', round(max(zs) - min(zs), 3), 'S', round(S, 5))
    wd = M.modifiers.new('weld', 'WELD'); wd.merge_threshold = 0.0005 / S / max(1e-9, M.matrix_world.to_scale()[0])   # hàn đỉnh trùng (đường may UV) ≤ 0,5 mm thật
    d = M.modifiers.new('dec', 'DECIMATE'); d.ratio = min(1.0, TRI / ntri); d.use_collapse_triangulate = True
    M.modifiers.move(M.modifiers.find('weld'), 0); M.modifiers.move(M.modifiers.find('dec'), 1)
    vids, uvs, idx, nv = topo(M)
    log('  sau giảm lưới: đỉnh', len(uvs), 'tam giác', len(idx) // 3)
    out = {}
    for name, f, a0, a1, step, mode in CLIPS:
        a = acts[f]; setact(arm, a); once = mode == 'once'
        r1 = int(a.frame_range[1]); a1 = min(a1, r1)
        frames = list(range(a0, a1 + 1, step)) if once else list(range(a0, a1, step))
        sc.frame_set(frames[0]); hip = arm.pose.bones['mixamorig:Hips']; h0 = arm.matrix_world @ hip.head
        P = []; N = []; MG = []
        for fr in frames:
            sc.frame_set(fr); hw = arm.matrix_world @ hip.head
            off = (h0.x, h0.y) if once else (hw.x, hw.y)
            co, no = frame_data(M, S, off, vids, nv); co[:, 1] -= zmin * S
            P.append(co); N.append(no)
            g, p, o = grip(arm, 'Right', S, off); o = o.copy(); o[2] -= zmin * S
            MG.append(np.concatenate([T3(g), T3(p), T3(o)]))
        foot = min(float(c[:, 1].min()) for c in P)
        for c in P: c[:, 1] -= foot
        for m in MG: m[7] -= foot
        out[name] = dict(fps=round(30 / step, 3), once=once, P=P, N=N, mg=np.array(MG))
        log('  ', name, a.name, len(frames), 'khung', 'hạ chân', round(foot, 3), 'cao nhất', round(max(float(c[:, 1].max()) for c in P), 3))
    b64 = lambda x: base64.b64encode(np.ascontiguousarray(x).tobytes()).decode()
    q = max(float(np.abs(p).max()) for c in out.values() for p in c['P']) / 32767.0
    big = int(idx.max()) > 65535
    J = dict(v=3, q=q, idx32=big, idx=b64(idx.astype(np.uint32 if big else np.uint16)), uv=b64(uvs.astype(np.float32)), tex=WEB + '.jpg', h=H, clips={})
    for k, c in out.items():
        e = dict(fps=c['fps'], pos=[b64(np.round(p / q).astype(np.int16)) for p in c['P']], nor=[b64(np.round(n * 127).astype(np.int8)) for n in c['N']],
                 mg=[round(float(x), 3) for x in c['mg'].ravel()])
        if c['once']: e['once'] = 1
        J['clips'][k] = e
    s = json.dumps(J, separators=(',', ':')); fn = 'nv_' + WEB + '.json'
    open(OUT + fn, 'w').write(s)
    shutil.copy(OUT + fn, COPY + fn); shutil.copy(OUT + WEB + '.jpg', COPY + WEB + '.jpg')
    log(fn, len(s) // 1024, 'KB · đỉnh', len(uvs), '· tam giác', len(idx) // 3)

try: main()
except Exception:
    import traceback; log('LỖI', traceback.format_exc())
log('XONG NQ giáp')
