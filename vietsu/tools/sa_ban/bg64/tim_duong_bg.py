"""Đường xe trên mạng đường OSM, nhà trong ấp chiến lược Bình Giã và thị trấn Ngãi Giao (Đức Thạnh) → placement.json › duong, nha, ap.
python3 tim_duong_bg.py <thư mục osm_*.json> <placement.json>
Đường hôm nay ≈ đường 1964 ở các trục chính (QL56 = Đường số 2, ĐT.991 Ngãi Giao – Bình Giã). Nhà, ngõ, đồn, chòi canh, nhà thờ: MINH HOẠ theo khung ấp ước lượng."""
import json, sys, math, heapq
OD, PL = sys.argv[1], sys.argv[2]
KX = 111320 * math.cos(math.radians(10.585)); KY = 110574
def do_thi(chi=None):
    O = json.load(open(f'{OD}/osm_duong.json'))['elements']; G = {}
    for e in O:
        t = e.get('tags', {})
        if e['type'] != 'way' or 'highway' not in t or not e.get('geometry'): continue
        if chi and t['highway'] not in chi: continue
        w = {'trunk': 1, 'primary': 1, 'secondary': 1.1, 'tertiary': 1.3, 'unclassified': 2.2, 'track': 3}.get(t['highway'], 3)
        g = [(round(p['lat'], 5), round(p['lon'], 5)) for p in e['geometry']]
        for a, b in zip(g, g[1:]):
            d = math.hypot((a[0] - b[0]) * KY, (a[1] - b[1]) * KX) * w
            G.setdefault(a, []).append((b, d)); G.setdefault(b, []).append((a, d))
    return G
def tim(G, *diem):
    gan = lambda la, lo: min(G, key=lambda n: ((n[0] - la) * KY) ** 2 + ((n[1] - lo) * KX) ** 2)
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
        p = p[::-1]; out += p if not out else p[1:]
    r = [out[0]]
    for q in out[1:]:
        if math.hypot((q[0] - r[-1][0]) * KY, (q[1] - r[-1][1]) * KX) > 10: r.append(q)
    L = sum(math.hypot((a[0] - b[0]) * KY, (a[1] - b[1]) * KX) for a, b in zip(r, r[1:]))
    return [[round(a, 6), round(b, 6)] for a, b in r], round(L)
P = json.load(open(PL)) if __import__('os').path.exists(PL) else {}
P['duong'] = {}; G = do_thi(('trunk', 'primary', 'secondary', 'tertiary'))
P['duong']['ql56'], L1 = tim(G, (10.5287, 107.1830), (10.5940, 107.2317), (10.6470, 107.2458))          # Bà Rịa → Ngãi Giao (Đường số 2)
P['duong']['ql56_bac'], L1b = tim(G, (10.6470, 107.2458), (10.6906, 107.2464))                            # Ngãi Giao → bắc
P['duong']['dt991'], L2 = tim(G, (10.6470, 107.2458), (10.6440, 107.2960), (10.6390, 107.3330))         # Ngãi Giao → Bình Giã → đông (Quảng Giao)
P['duong']['dt996'], L3 = tim(G, (10.6470, 107.2900), (10.6170, 107.2595))                                # Bình Giã → nam (Đá Bạc)
print({k: (len(v), L) for (k, v), L in zip(P['duong'].items(), [L1, L1b, L2, L3])})
# ---- ấp chiến lược Bình Giã: khung (u dọc đường, v ngang), ngõ dọc ở v ≡ 0 (mod 140), ngõ giữa trùng đường tỉnh 991, ngõ ngang ở u ≡ 35 (mod 90) — trùng ảnh màu dung_dia_hinh_bg.py
AP = dict(lat=10.64595, lon=107.28555, dai=1300.0, rong=700.0, goc=math.radians(-8.4))
ca, sa = math.cos(AP['goc']), math.sin(AP['goc'])
def tu_ap(u, v):   # (u, v) khung ấp → lat, lon
    x = u * ca - v * sa; y = u * sa + v * ca
    return round(AP['lat'] + y / KY, 6), round(AP['lon'] + x / KX, 6)
nha = []
DOC = [-280, -140, 0, 140, 280]; NGANG = [35 + 90 * k for k in range(-8, 8) if abs(35 + 90 * k) < AP['dai'] / 2 - 20]
cho_rieng = [(0, 80, 60), (-560, -250, 70), (-560, 250, 40), (560, 250, 40), (560, -250, 40)]   # nhà thờ, đồn bảo an, chòi canh — để trống
for v0 in DOC:
    for sd in (1, -1):
        v = v0 + sd * (13 if v0 == 0 else 11)
        if abs(v) > AP['rong'] / 2 - 14: continue
        u = -AP['dai'] / 2 + 22
        k = 0
        while u < AP['dai'] / 2 - 20:
            k += 1
            if any(abs(u - c) < 9 for c in NGANG) or any(abs(u - a) < r and abs(v - b) < r for a, b, r in cho_rieng): u += 9; continue
            la, lo = tu_ap(u, v)
            yaw = AP['goc'] + (0 if sd > 0 else math.pi)            # mặt nhà quay ra ngõ (yaw theo hướng Bắc/Đông → three tính trong rieng.js)
            loai = 'la' if (k * 7 + v0) % 5 else 'ton'              # phần lớn nhà lá, một phần nhà tôn (MINH HOẠ)
            nha.append([la, lo, round(-sd, 0), loai])
            u += 24 + (k % 3) * 2
P['ap'] = dict(lat=AP['lat'], lon=AP['lon'], dai=AP['dai'], rong=AP['rong'], goc=round(AP['goc'], 5), doc=DOC, ngang=NGANG,
               nhaTho=tu_ap(0, 80), don=tu_ap(-560, -250), choi=[tu_ap(a, b) for a, b in [(-640, -340), (-640, 340), (640, -340), (640, 340), (0, -340), (0, 340)]],
               cong=[tu_ap(-655, 0), tu_ap(655, 0)], note='Khung ấp, ngõ, nhà, đồn bảo an, chòi canh, cổng: MINH HOẠ (ước lượng theo khu dân cư Bình Giã hôm nay và đường tỉnh 991).')
# ---- thị trấn Ngãi Giao (chi khu Đức Thạnh) — nhà dọc QL56, ĐT.991 trong 600 m
NG = (10.6471, 107.2458); thi = []
O = json.load(open(f'{OD}/osm_duong.json'))['elements']; chiem = set()
for e in O:
    t = e.get('tags', {}); hw = t.get('highway')
    if hw not in ('trunk', 'primary', 'secondary', 'tertiary') or not e.get('geometry'): continue
    g = [(p['lat'], p['lon']) for p in e['geometry']]
    for (a1, b1), (a2, b2) in zip(g, g[1:]):
        dx, dy = (b2 - b1) * KX, (a2 - a1) * KY; L = math.hypot(dx, dy)
        if L < 1: continue
        ux, uy = dx / L, dy / L
        for k in range(int(L // 15)):
            for sd in (1, -1):
                x = (b1 - NG[1]) * KX + ux * (k * 15 + 7) - uy * 12 * sd; y = (a1 - NG[0]) * KY + uy * (k * 15 + 7) + ux * 12 * sd
                if x * x + y * y > 560 ** 2: continue
                key = (round(x / 12), round(y / 12))
                if key in chiem: continue
                chiem.add(key); fx, fy = uy * sd, -ux * sd
                thi.append([round(NG[0] + y / KY, 6), round(NG[1] + x / KX, 6), round(math.atan2(fx, -fy), 3), 'ton' if k % 3 else 'la'])
thi.sort(key=lambda q: ((q[0] - NG[0]) * KY) ** 2 + ((q[1] - NG[1]) * KX) ** 2); P['nha'] = {'ap': nha, 'ngaigiao': thi[:280]}
P['chiKhu'] = dict(lat=10.6510, lon=107.2492, note='đồn chi khu Đức Thạnh — MINH HOẠ vị trí')
json.dump(P, open(PL, 'w'), ensure_ascii=False)
print('nhà ấp', len(nha), 'Ngãi Giao', len(thi))
