"""V0.5 (anh Thắng 06/12: "thùng đạn đang chèn vào đầu dân quân"): dời hòm đạn của động tác 'vac' trong dan-cong.nvz sang vai phải, khỏi đầu.
Lưới gốc dân công (dancong2.plain.glb) không còn → sửa thẳng khối vị trí trong .nvz (đỉnh đồ vật: uv.y = 32/576), giữ nguyên pháp tuyến.
python3 sua_dan_cong_nvz.py dan-cong.nvz [dx dy]   (mặc định dx −0.17, dy +0.07; trục x nhân vật: −x là phía vai phải)"""
import sys, gzip, json, struct, numpy as np
f = sys.argv[1]; dx = float(sys.argv[2]) if len(sys.argv) > 2 else -0.17; dy = float(sys.argv[3]) if len(sys.argv) > 3 else 0.07
b = gzip.open(f).read(); n = struct.unpack('<I', b[4:8])[0]; H = json.loads(b[8:8 + n]); o = 8 + n; o += (-o) % 4; D = bytearray(b[o:])
g = lambda r, dt: np.frombuffer(bytes(D[r[0]:r[0] + r[1]]), dt)
uv = g(H['uv'], np.float32).reshape(-1, 2); pr = np.abs(uv[:, 1] - 32 / 576) < 1e-3
C = H['clips']['vac']; q = H['q']; d = g(C['pos'], np.int16).reshape(C['n'], -1, 3).astype(np.int64)
A = ((np.cumsum(d, 0) + 32768) % 65536) - 32768                      # toạ độ lượng tử từng khung
A[:, pr, 0] += round(dx / q); A[:, pr, 1] += round(dy / q)
if np.abs(A).max() > 32767: raise SystemExit('tràn int16')
d2 = np.diff(A, axis=0, prepend=0).astype(np.int16).tobytes(); assert len(d2) == C['pos'][1]
D[C['pos'][0]:C['pos'][0] + C['pos'][1]] = d2
open(f, 'wb').write(gzip.compress(b[:o] + bytes(D), 9)); print('xong', f, 'đỉnh đồ vật', int(pr.sum()), 'dời', dx, dy)
