"""Đường, sông cho sa bàn Việt Bắc 1947 → placement.json › duong (toạ độ [lat, lon]).
rc4: Đường số 4 Cao Bằng → Đông Khê → Thất Khê (QL4A hôm nay ≈ RC4, như Biên Giới 1950) — dùng ở đèo Bông Lau.
ql3: Đường số 3 Chợ Mới → Bắc Kạn → Phủ Thông (QL3 hôm nay ≈ RC3 năm 1947).
lo_dh, lo_kl: tim sông Lô qua ngã ba Đoan Hùng (sông Chảy) và Khe Lau (sông Gâm) — đường tàu chạy.
python3 tim_duong_vb47.py <thư mục osm_*.json> <placement.json>"""
import json, sys, math, heapq, os
OD, PL = sys.argv[1], sys.argv[2]
KX = 111320 * math.cos(math.radians(22.15)); KY = 110574
dist = lambda a, b: math.hypot((a[0] - b[0]) * KY, (a[1] - b[1]) * KX)
def graph(ways, wfn):
    G = {}
    for e in ways:
        w = wfn(e.get('tags', {}))
        if w is None: continue
        g = [(round(p['lat'], 5), round(p['lon'], 5)) for p in e['geometry']]
        for a, b in zip(g, g[1:]):
            d = dist(a, b) * w; G.setdefault(a, []).append((b, d)); G.setdefault(b, []).append((a, d))
    return G
def tim(G, *diem):
    gan = lambda p: min(G, key=lambda n: dist(n, p))
    out = []
    for A, B in zip(diem, diem[1:]):
        s, g = gan(A), gan(B); D = {s: 0}; P = {}; Q = [(0, s)]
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
        if dist(q, r[-1]) > 12: r.append(q)
    return [[round(a, 6), round(b, 6)] for a, b in r], round(sum(dist(a, b) for a, b in zip(r, r[1:])))
O = [e for e in json.load(open(f'{OD}/osm_duong.json'))['elements'] if e['type'] == 'way' and e.get('geometry')]
W = [e for e in json.load(open(f'{OD}/osm_nuoc.json'))['elements'] if e['type'] == 'way' and e.get('geometry')]
P = json.load(open(PL)) if os.path.exists(PL) else {}
P['duong'] = {}
def wd(ref_):
    def f(t):
        if 'highway' not in t or t['highway'] not in ('trunk', 'primary', 'secondary', 'tertiary', 'unclassified'): return None
        if ref_ in (t.get('ref') or '').split(';') or ref_ in (t.get('ref') or ''): return 1
        return {'trunk': 1.6, 'primary': 1.8, 'secondary': 2, 'tertiary': 2.4}.get(t['highway'], 3)
    return f
G4 = graph(O, wd('4A'))
P['duong']['rc4'], L = tim(G4, (22.6640, 106.2620), (22.4300, 106.4310), (22.2580, 106.4740)); print('rc4', L)
G3 = graph(O, wd('QL.3'))
P['duong']['ql3'], L = tim(G3, (21.9015, 105.7938), (21.985, 105.820), (22.1514, 105.8377), (22.2731, 105.8794)); print('ql3', L)
GL = graph(W, lambda t: 1 if t.get('name') == 'Sông Lô' else (1.3 if t.get('waterway') == 'river' else None))
P['duong']['lo_kl'], L = tim(GL, (21.945, 105.172), (21.9046, 105.1923), (21.875, 105.205)); print('lo_kl', L)   # Khe Lau: từ thượng lưu (bắc) xuôi qua ngã ba Lô – Gâm
P['duong']['lo_dh'], L = tim(GL, (21.690, 105.215), (21.6432, 105.1905), (21.615, 105.215)); print('lo_dh', L)   # Đoan Hùng: qua ngã ba Lô – Chảy
json.dump(P, open(PL, 'w'), ensure_ascii=False)
