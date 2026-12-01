"""placement.json cho sa bàn Miền Bắc 1965–1968 – Bầu trời rực lửa.
- tầng ha-noi: chép phần Hà Nội của gói Điện Biên Phủ trên không 1972 (nhà phố MINH HOẠ, phố, cầu Long Biên, đường băng Nội Bài).
- tầng quang-binh, ham-rong: tuyến từ OSM hôm nay (banpha1965_du-lieu.json) dò bằng đường ngắn nhất trên mạng đường cùng mã:
  Quốc lộ 1 (bỏ đường tránh, cầu mới), Quốc lộ 12A (Ba Đồn → đèo Mụ Giạ), đường sắt Bắc – Nam (qua cầu Hàm Rồng), hai bến phà Gianh (hai đầu cầu Gianh 1 hôm nay);
  làng: nhà tranh, lũy tre quanh điểm làng OSM; ruộng: điểm trên đất bằng thấp gần làng. Tất cả là MINH HOẠ vị trí, số nhà.
- In ra toạ độ mốc dò được (đầu cầu, núi hai bờ cầu Hàm Rồng) để chép vào MOC.

python3 dung_placement_bp65.py <banpha1965_du-lieu.json> <placement.json gói ĐBPK 1972> <thư mục gói>"""
import json, math, sys, re, heapq, base64
import numpy as np
F = json.load(open(sys.argv[1])); DB = json.load(open(sys.argv[2])); GOI = sys.argv[3]
DEM = {d['name']: d for d in F['dem']}
R = {'quang-binh': 82000.0, 'ham-rong': 15200.0}
rng = np.random.default_rng(1965)

def khung(tang):
    L = DEM[tang]; kx = 111320.0 * math.cos(math.radians(L['lat0'])); ky = 110574.0
    H = np.frombuffer(base64.b64decode(L['i16']), np.int16).reshape(L['N'], L['N']).astype(np.float64) * L['donVi']
    N, half = L['N'], L['half']
    def h(x, z):   # x Đông, z Nam (m)
        c = (x + half) / (2 * half) * N - 0.5; r = (z + half) / (2 * half) * N - 0.5
        c = min(max(c, 0), N - 1.001); r = min(max(r, 0), N - 1.001); i, j = int(r), int(c); fr, fc = r - i, c - j
        return (H[i, j] * (1 - fc) + H[i, j + 1] * fc) * (1 - fr) + (H[i + 1, j] * (1 - fc) + H[i + 1, j + 1] * fc) * fr
    T = lambda lo, la: (round((lo - L['lon0']) * kx, 1), round(-(la - L['lat0']) * ky, 1))
    return T, h, L

def do_thi(ways, noi_m=60):
    """đồ thị trên các đoạn (kinh, vĩ); nối thêm các điểm cách nhau < noi_m mét (chỗ giao bị rút gọn mất, đoạn đứt) với trọng số phạt"""
    G = {}
    for g in ways:
        for a, b in zip(g, g[1:]):
            a, b = tuple(a), tuple(b); d = math.dist(a, b) * 111000
            G.setdefault(a, []).append((b, d)); G.setdefault(b, []).append((a, d))
    o = noi_m / 111000; luoi = {}
    for p in G: luoi.setdefault((int(p[0] / o), int(p[1] / o)), []).append(p)
    for (i, j), L in luoi.items():
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                for q in luoi.get((i + di, j + dj), []):
                    for p in L:
                        if p < q and math.dist(p, q) < o: d = math.dist(p, q) * 111000 * 2 + 30; G[p].append((q, d)); G[q].append((p, d))
    return G

def ngan_nhat(G, A, B):
    seen, best = set(), []          # chỉ đi trong thành phần liên thông lớn nhất
    for p in G:
        if p in seen: continue
        st, c = [p], []; seen.add(p)
        while st:
            u = st.pop(); c.append(u)
            for v, _ in G[u]:
                if v not in seen: seen.add(v); st.append(v)
        if len(c) > len(best): best = c
    keep = set(best); G = {p: [(v, w) for v, w in G[p] if v in keep] for p in best}
    s = min(G, key=lambda p: math.dist(p, A)); t = min(G, key=lambda p: math.dist(p, B))
    D = {s: 0}; P = {}; q = [(0, s)]
    while q:
        d, u = heapq.heappop(q)
        if u == t: break
        if d > D[u]: continue
        for v, w in G[u]:
            if d + w < D.get(v, 1e18): D[v] = d + w; P[v] = u; heapq.heappush(q, (d + w, v))
    if t not in D: t = min(D, key=lambda p: math.dist(p, B)); print('  không tới được đích, dừng ở', t)
    out = [t]
    while out[-1] != s: out.append(P[out[-1]])
    return out[::-1]

def kx_of(L): return 111320.0 * math.cos(math.radians(L['lat0']))
def tuyen(tang, ways, A, B, rut=8, noi_m=60):
    """A, B: (kinh, vĩ). Trả về [[x, z]] (three), rút gọn mỗi ~rut m"""
    T, h, L = khung(tang); G = do_thi(ways, noi_m); P = ngan_nhat(G, A, B)
    out = [T(lo, la) for lo, la in P]; r = [out[0]]
    for p in out[1:]:
        if math.dist(p, r[-1]) >= rut: r.append(p)
    if r[-1] != out[-1]: r.append(out[-1])
    return [list(p) for p in r if math.hypot(*p) < R[tang] * 0.985]

out = {'note': 'Toạ độ three (x Đông, z Nam, m) theo tầng. Hà Nội từ gói Điện Biên Phủ trên không 1972; quang-binh, ham-rong: tuyến từ OSM hôm nay, '
               'nhà, cây, ruộng là MINH HOẠ. Dựng bằng tools/sa_ban/bp65/dung_placement_bp65.py.',
       'inst': {}, 'groups': [], 'duong': DB['duong'], 'vung': DB['vung'], 'nha': DB['nha'], 'tang': {}}
MOC = {}
for tang in ['quang-binh', 'ham-rong']:
    O = F['osm'][tang]; T, h, L = khung(tang); kx = kx_of(L); ky = 110574.0
    W = lambda f: [e['g'] for e in O if e['t'] == 'w' and f(e['tags'])]
    du = {}
    ray = W(lambda t: t.get('railway') == 'rail')
    if tang == 'quang-binh':
        ql1 = W(lambda t: 'QL.1' in (t.get('ref') or '').split(';') and t.get('highway') in ('trunk', 'primary') and not re.search(r'tránh|Tuyến tránh|Võ Nguyên Giáp|ven biển|Cầu Gianh 2|Quán Hàu 2|mở rộng', t.get('name') or ''))
        du['ql1'] = tuyen(tang, ql1, (106.46, 17.96), (107.05, 17.0))
        d12 = W(lambda t: 'QL.12A' in (t.get('ref') or '') and t.get('highway') in ('trunk', 'primary') and not re.search(r'tránh|Tránh|song hành', t.get('name') or ''))
        mg = next(e for e in O if e['t'] == 'n' and e['tags'].get('name') == 'Đèo Mụ Giạ')['g'][0]
        du['d12'] = tuyen(tang, d12 + ql1, (106.42, 17.755), tuple(mg), noi_m=400)
        du['ds'] = tuyen(tang, ray, (106.40, 17.93), (107.0, 16.97), noi_m=400)
        cg = next(e for e in O if e['t'] == 'w' and e['tags'].get('name') == 'Cầu Gianh 1')['g']
        a, b = T(*cg[0]), T(*cg[-1]); f = ((b[0] - a[0]), (b[1] - a[1])); n_ = math.hypot(*f)
        du['phaA'] = [[a[0] - f[0] / n_ * 20, a[1] - f[1] / n_ * 20]]; du['phaB'] = [[b[0] + f[0] / n_ * 20, b[1] + f[1] / n_ * 20]]
        MOC['muGia'] = (mg[1], mg[0]); MOC['phagianh'] = ((cg[0][1] + cg[-1][1]) / 2, (cg[0][0] + cg[-1][0]) / 2)
        for k, nm in [('donghoi', 'Đồng Hới')]:
            e = next(e for e in O if e['t'] == 'n' and e['tags'].get('name') == nm); MOC[k] = (e['g'][0][1], e['g'][0][0])
    else:
        cau = next(e for e in O if e['t'] == 'w' and e['tags'].get('name') == 'Cầu Hàm Rồng')['g']
        du['cauhr'] = [list(T(lo, la)) for lo, la in cau]
        du['ds'] = tuyen(tang, ray, (105.76, 20.07), (105.80, 19.80))
        du['ql1'] = [[x + 6.0, z] for x, z in du['ds']]   # 1965: đường bộ đi chung cầu Hàm Rồng với đường sắt; ngoài cầu đi song song (MINH HOẠ)
        le = next(e for e in O if e['t'] == 'w' and e['tags'].get('name') == 'Cầu Lèn')['g']
        cx, cz = (T(*cau[0])[0] + T(*cau[-1])[0]) / 2, (T(*cau[0])[1] + T(*cau[-1])[1]) / 2
        MOC['hamrong'] = ((cau[0][1] + cau[-1][1]) / 2, (cau[0][0] + cau[-1][0]) / 2); MOC['dolen'] = ((le[0][1] + le[-1][1]) / 2, (le[0][0] + le[-1][0]) / 2)
        # hai quả núi sát hai đầu cầu (đỉnh DEM gần nhất mỗi bờ: tây ~76 m, đông ~31 m) — tên núi Rồng / núi Ngọc gán theo bờ là ƯỚC LƯỢNG
        for k, dx, dz in [('nuirong', -340, -280), ('nuingoc', 220, 93)]:
            x, z = cx + dx, cz + dz; MOC[k] = (L['lat0'] - z / ky, L['lon0'] + x / kx); print(k, 'cao', round(h(x, z)), 'm')
    # làng → nhà tranh + lũy tre; ruộng
    nha, cay, dong = [], [], []
    lang = [e['g'][0] for e in O if e['t'] == 'n' and e['tags'].get('place') in ('village', 'hamlet', 'town', 'suburb', 'quarter')]
    for lo, la in lang:
        x0, z0 = T(lo, la)
        if math.hypot(x0, z0) > R[tang] * 0.95 or h(x0, z0) < 0.8 or h(x0, z0) > 120: continue
        n = 34 if tang == 'ham-rong' else 22; rg = 170 if tang == 'ham-rong' else 220
        for i in range(n):
            a = rng.uniform(0, 6.283); r = rg * math.sqrt(rng.uniform(0.02, 1)); x, z = x0 + math.cos(a) * r, z0 + math.sin(a) * r
            if h(x, z) < 0.8: continue
            nha.append([round(x, 1), round(z, 1), round(rng.uniform(0, 6.28), 2), round(rng.uniform(7, 10), 1), round(rng.uniform(4.5, 6), 1), round(rng.uniform(2.2, 2.8), 1), int(rng.integers(0, 4))])
        for i in range(26):
            a = i / 26 * 6.283; r = rg * rng.uniform(1.0, 1.25); x, z = x0 + math.cos(a) * r, z0 + math.sin(a) * r
            if h(x, z) > 0.8: cay.append([round(x, 1), round(z, 1), round(rng.uniform(3, 6), 1)])
        for i in range(3):
            a = rng.uniform(0, 6.283); r = rg * rng.uniform(1.6, 2.6); x, z = x0 + math.cos(a) * r, z0 + math.sin(a) * r
            if 0.8 < h(x, z) < 25 and abs(h(x + 30, z) - h(x - 30, z)) < 3: dong.append([round(x, 1), round(z, 1)])
    if tang == 'quang-binh':   # thêm xóm ven Quốc lộ 1 (đồng bằng ven biển ít điểm làng trong OSM) — MINH HOẠ
        Q = du['ql1']; acc = 0
        for (x1, z1), (x2, z2) in zip(Q, Q[1:]):
            acc += math.dist((x1, z1), (x2, z2))
            if acc < 700: continue
            acc = 0; f = ((x2 - x1), (z2 - z1)); n_ = math.hypot(*f) or 1; nx, nz = -f[1] / n_, f[0] / n_
            for sg in (-1, 1):
                x0, z0 = x2 + nx * sg * rng.uniform(120, 300), z2 + nz * sg * rng.uniform(120, 300)
                if not (0.8 < h(x0, z0) < 40): continue
                for i in range(14):
                    a = rng.uniform(0, 6.283); r = 120 * math.sqrt(rng.uniform(0.02, 1)); x, z = x0 + math.cos(a) * r, z0 + math.sin(a) * r
                    if h(x, z) > 0.8: nha.append([round(x, 1), round(z, 1), round(rng.uniform(0, 6.28), 2), round(rng.uniform(7, 10), 1), round(rng.uniform(4.5, 6), 1), round(rng.uniform(2.2, 2.8), 1), int(rng.integers(0, 4))])
                for i in range(12):
                    a = i / 12 * 6.283; x, z = x0 + math.cos(a) * 150, z0 + math.sin(a) * 150
                    if h(x, z) > 0.8: cay.append([round(x, 1), round(z, 1), round(rng.uniform(3, 6), 1)])
                if rng.uniform() < 0.5:
                    x, z = x0 + nx * sg * 320, z0 + nz * sg * 320
                    if 0.8 < h(x, z) < 20: dong.append([round(x, 1), round(z, 1)])
    out['tang'][tang] = {'duong': du, 'nha': nha, 'cay': cay, 'dong': dong}
    print(tang, {k: len(v) for k, v in du.items()}, 'nhà', len(nha), 'cây', len(cay), 'ruộng', len(dong), 'làng', len(lang))
json.dump(out, open(f'{GOI}/placement.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('MOC', {k: (round(a, 5), round(b, 5)) for k, (a, b) in MOC.items()})
