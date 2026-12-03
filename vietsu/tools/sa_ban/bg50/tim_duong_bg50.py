"""Đường số 4 (RC4) Cao Bằng → Đông Khê → Thất Khê trên mạng đường OSM (QL4A hôm nay ≈ RC4 năm 1950) → placement.json › duong.
python3 tim_duong_bg50.py <thư mục osm_*.json> <placement.json>"""
import json, sys, math, heapq, os
OD, PL = sys.argv[1], sys.argv[2]
KX = 111320 * math.cos(math.radians(22.46)); KY = 110574
O = json.load(open(f'{OD}/osm_duong.json'))['elements']; G = {}
for e in O:
    t = e.get('tags', {})
    if e['type'] != 'way' or 'highway' not in t or not e.get('geometry'): continue
    if t['highway'] not in ('trunk', 'primary', 'secondary', 'tertiary', 'unclassified'): continue
    w = 1 if '4A' in (t.get('ref') or '') + (t.get('name') or '') else {'trunk': 1.6, 'primary': 1.8, 'secondary': 2, 'tertiary': 2.4}.get(t['highway'], 3)
    g = [(round(p['lat'], 5), round(p['lon'], 5)) for p in e['geometry']]
    for a, b in zip(g, g[1:]):
        d = math.hypot((a[0] - b[0]) * KY, (a[1] - b[1]) * KX) * w
        G.setdefault(a, []).append((b, d)); G.setdefault(b, []).append((a, d))
def tim(*diem):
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
        if math.hypot((q[0] - r[-1][0]) * KY, (q[1] - r[-1][1]) * KX) > 12: r.append(q)
    L = sum(math.hypot((a[0] - b[0]) * KY, (a[1] - b[1]) * KX) for a, b in zip(r, r[1:]))
    return [[round(a, 6), round(b, 6)] for a, b in r], round(L)
P = json.load(open(PL)) if os.path.exists(PL) else {}
P['duong'] = {}
P['duong']['rc4'], L = tim((22.6640, 106.2620), (22.4300, 106.4310), (22.2580, 106.4740))
print('rc4', L, 'm', len(P['duong']['rc4']), 'điểm')
# điểm trên RC4 cách Đông Khê ~10 km về phía Cao Bằng (Nậm Nàng, ƯỚC LƯỢNG)
R = P['duong']['rc4']; d = 0; k0 = min(range(len(R)), key=lambda i: (R[i][0] - 22.43) ** 2 + (R[i][1] - 106.431) ** 2)
i = k0
while i > 0 and d < 10000: d += math.hypot((R[i][0] - R[i - 1][0]) * KY, (R[i][1] - R[i - 1][1]) * KX); i -= 1
print('Nậm Nàng ~', R[i], 'cách ĐK', round(d))
json.dump(P, open(PL, 'w'), ensure_ascii=False)
