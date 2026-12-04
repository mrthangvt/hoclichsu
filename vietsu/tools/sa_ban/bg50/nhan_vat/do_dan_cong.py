"""Lưới đồ dân công (hệ đồ: +X phía trước người, +Y lên, +Z bên phải; gốc ở đỉnh vai) cho nuong_nvz.py (SUNG_CAM):
nhóm 'hop' — hòm đạn vác trên vai phải; nhóm 'ganh' — đòn gánh tre trên vai, hai hòm đạn treo hai đầu (trước, sau).
python3 do_dan_cong.py <ra.json>"""
import json, sys, numpy as np
def hop(x0, x1, y0, y1, z0, z1):
    c = np.array([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]); V = np.array([[x, y, z] for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)])
    T = []
    for a in range(3):
        for s in (0, 1):
            q = [i for i in range(8) if ((i >> (2 - a)) & 1) == s]; q = [q[0], q[1], q[3], q[2]]
            for t in ([q[0], q[1], q[2]], [q[0], q[2], q[3]]):
                P = V[t]; n = np.cross(P[1] - P[0], P[2] - P[0]); 
                if n @ (P.mean(0) - c) < 0: t = [t[0], t[2], t[1]]
                T.append(V[t])
    return np.concatenate(T)
def bo(L, mau, nhom): return {'p': [round(float(v), 4) for v in np.concatenate(L).ravel()], 'mau': mau, 'nhom': nhom}
ra = []
ra.append(bo([hop(-0.30, 0.30, 0.0, 0.22, -0.16, 0.16)], 'hom', 'hop'))                                   # hòm đạn 0,6 × 0,32 × 0,22 m nằm dọc trên vai
ra.append(bo([hop(-0.30, 0.30, 0.215, 0.235, -0.16, 0.16)], 'go', 'hop'))                                 # nắp hòm
ra.append(bo([hop(-0.95, 0.95, -0.02, 0.025, -0.022, 0.022)], 'tre', 'ganh'))                           # đòn gánh tre 1,9 m
for x in (-0.78, 0.78):
    ra.append(bo([hop(x - 0.012, x + 0.012, -0.62, 0.0, -0.13, -0.11), hop(x - 0.012, x + 0.012, -0.62, 0.0, 0.11, 0.13)], 'tre', 'ganh'))   # quang (dây treo)
    ra.append(bo([hop(x - 0.2, x + 0.2, -0.92, -0.62, -0.15, 0.15)], 'hom', 'ganh'))                      # hòm đạn treo
json.dump(ra, open(sys.argv[1], 'w')); print(sum(len(r['p']) // 9 for r in ra), 'tam giác')
