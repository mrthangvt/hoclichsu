"""Biên Giới 1950 V0.6 (anh Thắng 06/12: "quân Pháp dùng chung súng với quân BĐVN"): thay súng trường Pháp trong linh-phap*.nvz
(mẫu lính Pháp cũ V0.3 — không còn .glb gốc để nướng lại) bằng MAT-49 báng kéo của bộ đội (sung_mat49_bang.json).
Súng cũ là 480 đỉnh cuối (uv.y = 32/576, sung_truong_phap.json đặt cứng theo tay từng khung) → mỗi khung tìm phép quay + tỉ lệ + dời
(Umeyama) từ súng cũ ở hệ súng sang khung đó, rồi đặt MAT-49 bằng đúng phép đó. Gốc hai súng đều ở chỗ tay phải nắm; MAT-49 dời lên
DOI m theo nòng để đế báng (dài hơn báng súng trường 8 cm) không đâm vào vai lúc tì vai.
python3 doi_sung_phap.py <vào.nvz> <ra.nvz> [DOI=0.04]"""
import sys, os, gzip, json, struct, base64
import numpy as np
D_ = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D_, '..', '..'))
import nv_sang_nvz
VAO, RA = sys.argv[1], sys.argv[2]; DOI = float(sys.argv[3]) if len(sys.argv) > 3 else 0.04
b = gzip.open(VAO).read(); n = struct.unpack('<I', b[4:8])[0]; H = json.loads(b[8:8 + n]); o = 8 + n; o += (-o) % 4; D = b[o:]
g = lambda r, dt: np.frombuffer(D[r[0]:r[0] + r[1]], dt)
idx = g(H['idx'], np.uint32 if H.get('idx32') else np.uint16).astype(np.int64); uv = g(H['uv'], np.float32).reshape(-1, 2).copy()
q = H['q']
CU = np.array(json.load(open(os.path.join(D_, 'sung_truong_phap.json')))[0]['p'], np.float64).reshape(-1, 3)
MOI_ = json.load(open(os.path.join(D_, 'sung_mat49_bang.json')))
MOI = np.concatenate([np.array(p['p'], np.float64).reshape(-1, 3) for p in MOI_]); MOI[:, 0] += DOI
MAU = {'thep': 290, 'go': 306}
MOI_U = np.concatenate([[MAU.get(p.get('mau'), 290)] * (len(p['p']) // 3) for p in MOI_])
nv = len(uv); sg = np.abs(uv[:, 1] - 32 / 576) < 1e-4; i0 = int(np.argmax(sg))
assert sg[i0:].all() and nv - i0 == len(CU), ('súng cũ không ở cuối', nv - i0, len(CU))
assert (idx[idx >= i0] == np.arange(i0, nv)).all() and (idx[-(nv - i0):] == np.arange(i0, nv)).all()
idx_moi = np.concatenate([idx[:len(idx) - (nv - i0)], i0 + np.arange(len(MOI))])
uv_moi = np.concatenate([uv[:i0], np.stack([MOI_U / 512, np.full(len(MOI), 32 / 576)], 1)]).astype(np.float32)
T = MOI.reshape(-1, 3, 3); NM = np.repeat(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), 3, 0); NM /= np.linalg.norm(NM, axis=1, keepdims=True) + 1e-12
def oct_dec(e):
    e = e.astype(np.float64) / 127; x, y = e[:, 0], e[:, 1]; z = 1 - np.abs(x) - np.abs(y)
    xs = np.where(z < 0, (1 - np.abs(y)) * np.sign(x + 1e-12), x); ys = np.where(z < 0, (1 - np.abs(x)) * np.sign(y + 1e-12), y)
    v = np.stack([xs, ys, z], 1); return v / (np.linalg.norm(v, axis=1, keepdims=True) + 1e-12)
def umeyama(A, B):
    ma, mb = A.mean(0), B.mean(0); a, b_ = A - ma, B - mb; va = (a ** 2).sum() / len(A)
    U, S, Vt = np.linalg.svd(b_.T @ a / len(A)); d = np.sign(np.linalg.det(U @ Vt)); E = np.diag([1, 1, d])
    R = U @ E @ Vt; s = (S * np.diag(E)).sum() / va; t = mb - s * R @ ma
    return s, R, t
clips = {}; maxe = 0; an = 0
for ten, C in H['clips'].items():
    nf = C['n']; P = g(C['pos'], np.int16).reshape(nf, -1); P = ((np.cumsum(P.astype(np.int64), 0) + 32768) % 65536 - 32768) * q
    N_ = g(C['nor'], np.int8).reshape(nf, -1); N_ = ((np.cumsum(N_.astype(np.int64), 0) + 128) % 256 - 128)
    pos, nor = [], []
    for k in range(nf):
        X = P[k].reshape(-1, 3); Nn = oct_dec(N_[k].reshape(-1, 2)); G = X[i0:]
        if np.ptp(G, 0).max() < 0.05:                                            # súng cất (tù binh, tay trên đầu): thu về một điểm như cũ
            Xg = np.repeat(G.mean(0, keepdims=True), len(MOI), 0); Ng = np.tile([0, 1, 0], (len(MOI), 1)); an += 1
        else:
            s, R, t = umeyama(CU, G); e = np.abs((s * (R @ CU.T)).T + t - G).max(); maxe = max(maxe, e)
            Xg = (s * (R @ MOI.T)).T + t; Ng = (R @ NM.T).T
        Xn = np.concatenate([X[:i0], Xg]); Nw = np.concatenate([Nn[:i0], Ng])
        pos.append(base64.b64encode(np.round(Xn / q).astype(np.int16).tobytes()).decode())
        nor.append(base64.b64encode(np.clip(np.round(Nw * 127), -127, 127).astype(np.int8).tobytes()).decode())
    mg = g(C['mg'], np.float32).tolist() if 'mg' in C else [0, 0, 0]
    clips[ten] = {'fps': C['fps'], 'pos': pos, 'nor': nor, 'mg': mg}
    if C.get('once'): clips[ten]['once'] = 1
J = {'q': q, 'idx': base64.b64encode(idx_moi.astype(np.uint16).tobytes()).decode(), 'uv': base64.b64encode(uv_moi.tobytes()).decode(), 'clips': clips}
for k, v in H.items():
    if k not in ('v', 'q', 'type', 'idx', 'idx32', 'uv', 'clips'): J[k] = v
out, err = nv_sang_nvz.convert(J, q); open(RA, 'wb').write(out)
print('xong', RA, 'đỉnh', nv, '→', len(uv_moi), 'sai khớp súng cũ tối đa', round(maxe, 4), 'm, khung súng cất', an, round(len(out) / 1e6, 2), 'MB')
