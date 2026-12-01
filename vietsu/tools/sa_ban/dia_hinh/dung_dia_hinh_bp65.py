"""Dựng terrain/ cho sa bàn Miền Bắc 1965–1968 – Bầu trời rực lửa (bộ máy 2.2: meta.json, height.png [R·256+G = độ cao 16 bit, B = nước], color.jpg).

python3 dung_dia_hinh_bp65.py <banpha1965_du-lieu.json> <thư mục gói>

- Tệp vào do Chrome trên máy anh Thắng dựng bằng tools/sa_ban/bp65/tai_du_lieu_banpha1965.html: DEM Terrarium nội suy ra lưới N×N (Int16, 0,5 m, hàng 0 = Bắc)
  quanh tâm (lat0, lon0) nửa cạnh half; OSM rút gọn (Douglas–Peucker) cho tầng quang-binh, ham-rong (tầng mien-bac chỉ có độ cao: dùng làm nền thẻ bản đồ).
- Tầng 'quang-binh' (mặc định, cảnh 1, 3, 4, 7, 8, 10, 11) ghi vào <gói>/terrain/, 'ham-rong' (cảnh 5, 12) vào terrain/ham-rong/. Tầng 'ha-noi' chép từ gói Điện Biên Phủ trên không 1972.
- Lọc theo năm 1965 (sơ bộ, PHỎNG DỰNG): bỏ hồ chứa > 0,3 km² (hầu hết xây sau 1965), lấp lòng hồ nội suy từ bờ; không vẽ đường Hồ Chí Minh, cao tốc,
  cầu mới (cầu Gianh 1998, cầu Hoàng Long…) — sông Gianh năm 1965 qua bằng phà.
- Biển (DEM ≤ 0,5 m) hạ xuống −6 m; sông lớn vùng đồng bằng đào xuống −1,5 m; sông vùng núi chỉ tô màu. Màu đất là MINH HOẠ: ruộng lúa, làng lũy tre, rừng núi, cồn cát ven biển.
"""
import json, math, re, sys, base64, os
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, binary_dilation, distance_transform_edt, median_filter

F = json.load(open(sys.argv[1])); GOI = sys.argv[2]
TANG = {'quang-binh': dict(R=82000.0, C=4096, ra='terrain'), 'ham-rong': dict(R=15200.0, C=4096, ra='terrain/ham-rong')}
GIU_HO = re.compile(r'Bàu Tró|Hồ Thành|Hồ Nam', re.I)   # hồ tự nhiên / có từ trước 1965
HO_MOI = re.compile(r'điều hòa|điều hoà|Yên Sở|Harmony|Trung Tâm|Nam Cường|Times|Vinhomes|Ecopark|Hồ Tai Trâu|Phú Đô|Mễ Trì|Lai Ốc', re.I)
DUONG_MOI = re.compile(r'cao tốc|Cao tốc|Hồ Chí Minh|Đại lộ|Võ Nguyên Giáp|Hoàng Long|Cầu Gianh|Nguyễn Hoàng|CT\d|AH\d|ven biển|Ven biển|Vành đai|tránh', re.I)
# nội thành Hà Nội cũ (ƯỚC LƯỢNG theo ranh giới bốn khu phố nội thành ~1961–1974): đa giác (vĩ, kinh)
NOI_THANH = [(21.0560, 105.8370), (21.0520, 105.8530), (21.0430, 105.8600), (21.0230, 105.8620), (21.0050, 105.8640), (20.9930, 105.8600),
             (20.9930, 105.8400), (20.9990, 105.8260), (21.0080, 105.8150), (21.0220, 105.8100), (21.0390, 105.8110), (21.0470, 105.8190), (21.0530, 105.8290)]

def rings_of(e):
    if e['t'] == 'w': return [(e['g'], True)] if len(e['g']) > 3 and e['g'][0] == e['g'][-1] else []
    out = []
    for role in ('outer', 'inner'):
        segs = [list(map(tuple, m['g'])) for m in e['m'] if m['role'] == role and len(m['g']) > 1]
        while segs:
            r = segs.pop(0); changed = True
            while r[0] != r[-1] and changed:
                changed = False
                for i, s in enumerate(segs):
                    if s[0] == r[-1]: r += s[1:]
                    elif s[-1] == r[-1]: r += s[::-1][1:]
                    elif s[-1] == r[0]: r = s[:-1] + r
                    elif s[0] == r[0]: r = s[::-1][:-1] + r
                    else: continue
                    segs.pop(i); changed = True; break
            if len(r) > 3: out.append((r, role == 'outer'))
    return out

def area_km2(g, kx, ky):
    a = sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(g, g[1:]))
    return abs(a) / 2 * kx * ky / 1e6

for L in F['dem']:
    tang = L['name']
    if tang not in TANG: continue
    T = TANG[tang]; O = F['osm'].get(tang, [])
    for e in O:
        if e['t'] == 'n' and 'c' not in e: e['c'] = e['g'][0]
    N, half, R, C = L['N'], L['half'], T['R'], T['C']
    kx = 111320.0 * math.cos(math.radians(L['lat0'])); ky = 110574.0
    H = np.frombuffer(base64.b64decode(L['i16']), np.int16).reshape(N, N).astype(np.float64) * L['donVi']
    P = lambda g, S: [((lo - L['lon0']) * kx / (2 * half) * S + S / 2, -(la - L['lat0']) * ky / (2 * half) * S + S / 2) for lo, la in g]
    nuoc = Image.new('L', (C, C), 0); dn = ImageDraw.Draw(nuoc)
    homoi = Image.new('L', (N, N), 0); dh = ImageDraw.Draw(homoi); bo_ho = []
    for e in O:
        t = e['tags']
        if t.get('natural') != 'water' or e['t'] == 'n': continue
        rs = rings_of(e); ten = t.get('name') or ''
        a = sum(area_km2(g, kx, ky) for g, o in rs if o)
        moi = (t.get('water') == 'reservoir' and a > 0.3 and not GIU_HO.search(ten)) or 'thủy điện' in ten.lower()
        if moi:
            bo_ho.append((ten or '?', round(a, 2)))
            for g, o in rs: dh.polygon(P(g, N), fill=255 if o else 0)
            continue
        for g, o in rs: dn.polygon(P(g, C), fill=255 if o else 0)
    mpp = 2 * half / C
    for e in O:
        w = e['tags'].get('waterway')
        if e['t'] != 'w' or not w: continue
        if tang == 'quang-binh' and w not in ('river', 'canal'): continue
        rong = {'river': 70 if tang == 'quang-binh' else 45, 'canal': 10, 'stream': 4, 'drain': 3}.get(w, 3)
        dn.line(P(e['g'], C), fill=255, width=max(1, round(rong / mpp)))
    hm = np.array(homoi) > 127
    if hm.any():
        bo = binary_dilation(hm, iterations=2) & ~hm
        idx = distance_transform_edt(~bo, return_distances=False, return_indices=True)
        H[hm] = gaussian_filter(H[idx[0], idx[1]], 4)[hm]
        song = Image.new('L', (N, N), 0); ds = ImageDraw.Draw(song)
        for e in O:
            if e['t'] == 'w' and e['tags'].get('waterway') in ('river', 'stream'): ds.line(P(e['g'], N), fill=255, width=2)
        s = (np.array(song) > 127) & binary_dilation(hm, iterations=3); H[s] -= 4
        dn.bitmap((0, 0), Image.fromarray((s * 255).astype(np.uint8)).resize((C, C), Image.NEAREST), fill=255)
    nuocC = np.array(nuoc) > 127
    nuocN = np.array(nuoc.resize((N, N), Image.BILINEAR)) > 100
    bien = None
    if True:
        bien = (H <= 0.5) & (gaussian_filter((H <= 0.5).astype(float), 6) > 0.5)   # biển: vùng thấp liền khối lớn (bỏ ô trũng lẻ trong đồng)
        H = np.where(bien, -6.0, H)
        dong_bang = gaussian_filter(H, 3) < (25 if tang == 'quang-binh' else 15)
        dao = nuocN & dong_bang
        H = np.where(dao, np.minimum(H, -1.5), np.maximum(H, 0.6))
        nuocN = nuocN | bien
        H = np.where(~(nuocN), np.maximum(H, 0.8), H)
    H = np.maximum(H, -8.0)                                       # đáy biển, lòng sông sâu: không cần sâu hơn 8 m
    hmin, hmax = float(H.min()), float(H.max())
    q = np.round((H - hmin) / (hmax - hmin) * 65535).astype(np.uint32)
    hp = np.stack([(q >> 8).astype(np.uint8), (q & 255).astype(np.uint8), (nuocN * 255).astype(np.uint8)], -1)
    ra = os.path.join(GOI, T['ra']); os.makedirs(ra, exist_ok=True)
    Image.fromarray(hp).save(f'{ra}/height.png', optimize=True)
    # ------- ảnh màu (MINH HOẠ): tháng 12 mùa khô — ruộng đã gặt (vàng nâu), làng lũy tre (xanh sẫm), phố mái ngói nội thành, núi rừng
    Hc = np.array(Image.fromarray(H.astype(np.float32)).resize((C, C), Image.BILINEAR))
    px = 2 * half / C; ex = 2.0 if tang == 'mien-bac' else 1.0
    gy, gx = np.gradient(Hc * ex, px); sl = np.arctan(np.hypot(gx, gy)); asp = np.arctan2(-gx, gy)
    s = np.clip(np.sin(np.radians(42)) * np.cos(sl) + np.cos(np.radians(42)) * np.sin(sl) * np.cos(np.radians(315) - asp), 0, 1)
    rng = np.random.default_rng(7)
    nz = gaussian_filter(rng.standard_normal((C, C)), 1.6)
    # đồng bằng: ruộng lúa xanh – vàng loang lổ; đồi núi: rừng (xanh sẫm) theo độ cao; ven biển thấp: cồn cát (Quảng Bình) — MINH HOẠ
    t_ = np.interp(Hc, [0, 8, 30, 120, 400, 1200], [0, .2, .4, .6, .8, 1]); T6 = [0, .2, .4, .6, .8, 1]
    land = np.stack([np.interp(t_, T6, v) for v in ([128, 122, 96, 66, 62, 92], [146, 140, 118, 92, 84, 100], [86, 80, 66, 52, 50, 76])], -1)
    o = gaussian_filter(rng.standard_normal((C, C)), 5 if tang == 'ham-rong' else 2)
    ruong = np.array([132, 148, 80]) * (1 + 0.10 * o[..., None]) + np.array([18, 6, -10]) * np.clip(o[..., None] * 2, 0, 1)
    k_r = np.clip(1 - (Hc - 6) / 14, 0, 1)[..., None]
    img = (land * (1 - k_r) + ruong * k_r) * (0.55 + 0.6 * s[..., None]) * (1 + 0.06 * nz[..., None])
    if bien is not None:
        bc0 = np.array(Image.fromarray((bien * 255).astype(np.uint8)).resize((C, C), Image.BILINEAR)) / 255.0
        gan_bien = gaussian_filter(bc0, (2500 if tang == 'quang-binh' else 500) / px) > 0.06
        cat = gan_bien & (Hc < (30 if tang == 'quang-binh' else 6)) & (bc0 < 0.5)
        img[cat] = img[cat] * 0.25 + np.array([206, 192, 150]) * 0.75
    lang = Image.new('L', (C, C), 0); dl = ImageDraw.Draw(lang)
    for e in O:                                                        # làng: điểm dân cư OSM hôm nay → cụm lũy tre (MINH HOẠ)
        t = e['tags']
        if e['t'] == 'n' and t.get('place') in ('village', 'hamlet', 'town', 'quarter', 'neighbourhood', 'suburb'):
            (x, y), = P([e['c']], C); r = (220 if tang == 'quang-binh' else 110) / px; dl.ellipse([x - r, y - r * 0.8, x + r, y + r * 0.8], fill=255)
    lm = (gaussian_filter(np.array(lang) / 255.0, 3) > 0.35) & (Hc < 60)
    img[lm] = img[lm] * 0.4 + np.array([60, 88, 50]) * 0.6
    img[nuocC] = [70, 94, 98]
    if bien is not None:
        bc = np.array(Image.fromarray((bien * 255).astype(np.uint8)).resize((C, C), Image.BILINEAR)) > 127; img[bc] = [58, 82, 96]
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    bo_duong = 0
    if tang == 'quang-binh': KIEU = {'secondary': (30, (150, 132, 104)), 'primary': (45, (156, 134, 104)), 'trunk': (60, (160, 136, 104))}
    else: KIEU = {'tertiary': (5, (150, 132, 108)), 'secondary': (7, (156, 136, 110)), 'primary': (9, (160, 140, 112)), 'trunk': (11, (160, 140, 112))}
    for hw in ['tertiary', 'secondary', 'primary', 'trunk']:
        if hw not in KIEU: continue
        rong, mau = KIEU[hw]
        for e in O:
            t = e['tags']
            if e['t'] != 'w' or t.get('highway') != hw: continue
            if DUONG_MOI.search((t.get('name') or '') + ' ' + (t.get('ref') or '')): bo_duong += 1; continue
            d.line(P(e['g'], C), fill=mau, width=max(1, round(rong / px)))
    for e in O:                                                         # đường sắt (đã có từ trước 1972: Hà Nội – Hải Phòng, Lào Cai, Lạng Sơn, Thái Nguyên)
        if e['t'] == 'w' and e['tags'].get('railway') == 'rail':
            d.line(P(e['g'], C), fill=(88, 80, 72), width=max(1, round((4 if tang == 'ham-rong' else 35) / px)))
    k = (np.arange(C) + .5) / C * 2 * half - half; X, Y = np.meshgrid(k, -k)
    a = np.array(im); ngoai = X ** 2 + Y ** 2 > R ** 2; a[ngoai] = (a[ngoai] * 0.55 + 40).astype(np.uint8)
    Image.fromarray(a).save(f'{ra}/color.jpg', quality=85, optimize=True)
    places = []
    for e in O:
        t = e['tags']
        if e['t'] == 'n' and t.get('place') in (('city', 'town') if tang == 'quang-binh' else ('city', 'town', 'suburb', 'village')):
            x = (e['c'][0] - L['lon0']) * kx; y = (e['c'][1] - L['lat0']) * ky
            if x * x + y * y < R * R: places.append([t['place'], t.get('name:vi') or t.get('name'), round(x), round(y)])
    meta = dict(lat0=L['lat0'], lon0=L['lon0'], R=R, half=half, N=N, hmin=round(hmin, 2), hmax=round(hmax, 2), places=places,
                ghiChu='Toạ độ m: x Đông, y Bắc (Blender). Độ cao thật (chưa phóng đại)'
                       + '. Lọc 1965 (sơ bộ, PHỎNG DỰNG): bỏ hồ ' + (', '.join(f'{n} ({a} km²)' for n, a in bo_ho[:40]) or 'không có')
                       + f'; không vẽ {bo_duong} đoạn đường làm sau 1965 (theo tên). Nhãn places là tên hiện nay.',
                nguon='DEM: AWS Terrain Tiles (Terrarium); sông, hồ, đường: © OpenStreetMap contributors (ODbL), tải ' + F.get('tao', '')[:10])
    json.dump(meta, open(f'{ra}/meta.json', 'w'), ensure_ascii=False)
    print(tang, 'hmin %.1f hmax %.1f' % (hmin, hmax), 'nuoc %.2f%%' % (nuocN.mean() * 100), 'bo ho', len(bo_ho), bo_ho[:12], 'bo duong', bo_duong, 'nhan', len(places))
