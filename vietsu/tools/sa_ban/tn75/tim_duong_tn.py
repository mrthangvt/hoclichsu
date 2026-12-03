"""Tìm đường xe chạy trên mạng đường OSM (đường lớn được ưu tiên) cho sa bàn Tây Nguyên 1975 → ghi [lat, lon] vào placement.json › duong.
python3 tim_duong_tn.py <thư mục osm_*.json> <placement.json>
Đường hôm nay ≈ đường 1975 ở các trục chính (QL14, QL26 = đường 21, QL25 = đường 7); phố nội thị là phố hôm nay — MINH HOẠ."""
import json, sys, math, heapq
OD, PL = sys.argv[1], sys.argv[2]
def do_thi(f, chi=None):
    O = json.load(open(f'{OD}/{f}'))['elements']; G = {}; kx = 111320 * math.cos(math.radians(13)); ky = 110574
    for e in O:
        t = e.get('tags', {})
        if e['type'] != 'way' or 'highway' not in t or not e.get('geometry'): continue
        if chi and t['highway'] not in chi: continue
        w = {'trunk': 1, 'primary': 1, 'secondary': 1.15, 'tertiary': 1.3, 'unclassified': 1.8, 'residential': 1.6, 'track': 2.5}.get(t['highway'], 3)
        g = [(round(p['lat'], 4), round(p['lon'], 4)) for p in e['geometry']]
        for a, b in zip(g, g[1:]):
            d = math.hypot((a[0] - b[0]) * ky, (a[1] - b[1]) * kx) * w
            G.setdefault(a, []).append((b, d)); G.setdefault(b, []).append((a, d))
    return G, kx, ky
def tim(G, kx, ky, *diem):
    gan = lambda la, lo: min(G, key=lambda n: ((n[0] - la) * ky) ** 2 + ((n[1] - lo) * kx) ** 2)
    out = []
    for (la1, lo1), (la2, lo2) in zip(diem, diem[1:]):
        s, g = gan(la1, lo1), gan(la2, lo2); D = {s: 0}; P = {}; Q = [(0, s)]
        while Q:
            d, u = heapq.heappop(Q)
            if u == g: break
            if d > D[u]: continue
            for v, w in G[u]:
                if d + w < D.get(v, 1e18): D[v] = d + w; P[v] = u; heapq.heappush(Q, (d + w, v))
        p = [g]
        while p[-1] != s: p.append(P[p[-1]])
        p = p[::-1]
        out += p if not out else p[1:]
    # tỉa điểm dày (< 12 m)
    r = [out[0]]
    for q in out[1:]:
        if math.hypot((q[0] - r[-1][0]) * ky, (q[1] - r[-1][1]) * kx) > 12: r.append(q)
    L = sum(math.hypot((a[0] - b[0]) * ky, (a[1] - b[1]) * kx) for a, b in zip(r, r[1:]))
    return [[round(a, 6), round(b, 6)] for a, b in r], round(L)
P = json.load(open(PL)); P['duong'] = {}
G = do_thi('osm_bmt.json')
P['duong']['xetang'], L1 = tim(*G, (12.7000, 107.9990), (12.6700, 108.0240), (12.6728, 108.0411), (12.6798, 108.0448))
P['duong']['sd23'], L2 = tim(*G, (12.6798, 108.0448), (12.6703, 108.0418), (12.6660, 108.0378))
P['duong']['rut_bmt'], L3 = tim(*G, (12.6798, 108.0448), (12.6929, 108.0640), (12.6720, 108.1300))
P['duong']['ql14_bac'], L3b = tim(*G, (12.7330, 108.0330), (12.6973, 108.0553), (12.6805, 108.0447))
G = do_thi('osm_phuoc-an.json')
P['duong']['ql21'], L4 = tim(*G, (12.7130, 108.3300), (12.7100, 108.3070), (12.6990, 108.1700))
G = do_thi('osm_duong-7.json', ('trunk',))
P['duong']['ql7'], L5 = tim(*G, (13.4650, 108.3960), (13.4401, 108.4165), (13.4052, 108.4429), (13.3813, 108.4455), (13.3601, 108.4809), (13.3450, 108.5150))
json.dump(P, open(PL, 'w'), ensure_ascii=False)
print('xetang', L1, 'sd23', L2, 'rut', L3, 'ql14', L3b, 'ql21', L4, 'ql7', L5, {k: len(v) for k, v in P['duong'].items()})
# ---- nhà phố dọc phố OSM trong lõi đô thị 1975 (ước lượng — MINH HOẠ): [lat, lon, yaw (three, mặt nhà +Z quay ra đường), sâu, rộng]
LOI = {'buon-ma-thuot': ('osm_bmt.json', [(12.6802, 108.0447, 2500, 3000)]), 'phuoc-an': ('osm_phuoc-an.json', [(12.710, 108.307, 700, 400)]), 'duong-7': ('osm_duong-7.json', [(13.400, 108.445, 1100, 900)])}
P['nha'] = {}
for tang, (f, ds) in LOI.items():
    O = json.load(open(f'{OD}/{f}'))['elements']; kx = 111320 * math.cos(math.radians(13)); ky = 110574; out = []; chiem = set()
    for la0, lo0, r0, nmax in ds:
        dsw = [e for e in O if e['type'] == 'way' and e.get('tags', {}).get('highway') in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'trunk') and e.get('geometry')]
        dsw.sort(key=lambda e: ['primary', 'trunk', 'secondary', 'tertiary', 'residential', 'unclassified'].index(e['tags']['highway']))
        for e in dsw:
            hw = e['tags']['highway']; lech = {'primary': 13, 'trunk': 13, 'secondary': 11, 'tertiary': 10}.get(hw, 9)
            g = [(p['lat'], p['lon']) for p in e['geometry']]
            for (a1, b1), (a2, b2) in zip(g, g[1:]):
                dx, dy = (b2 - b1) * kx, (a2 - a1) * ky; L = math.hypot(dx, dy)
                if L < 1: continue
                ux, uy = dx / L, dy / L
                for k in range(int(L // 9)):
                    for sd in (1, -1):
                        x = (b1 - lo0) * kx + ux * (k * 9 + 4.5) - uy * lech * sd; y = (a1 - la0) * ky + uy * (k * 9 + 4.5) + ux * lech * sd
                        if x * x + y * y > r0 * r0 or len([q for q in out if True]) >= nmax and False: continue
                        key = (round(x / 7), round(y / 7))
                        if key in chiem: continue
                        chiem.add(key)
                        # mặt nhà hướng về đường: vector (uy*sd, -ux*sd) theo (Đông, Bắc) → three (x, z = −Bắc)
                        fx, fy = uy * sd, -ux * sd; yaw = math.atan2(fx, -fy)
                        out.append([round(la0 + y / ky, 6), round(lo0 + x / kx, 6), round(yaw, 3), 11 + (k % 3), 6 + (k % 2)])
        if len(out) > nmax:
            # giữ nhà gần tâm trước (đô thị 1975 nhỏ hơn hôm nay)
            out.sort(key=lambda q: ((q[0] - la0) * ky) ** 2 + ((q[1] - lo0) * kx) ** 2); out = out[:nmax]
    P['nha'][tang] = out
json.dump(P, open(PL, 'w'), ensure_ascii=False)
print('nhà', {k: len(v) for k, v in P['nha'].items()})
