"""Dựng terrain/ cho hai tầng mới của sa bàn Tết Mậu Thân 1968 (bộ máy 2.2: meta.json, height.png [R·256+G = độ cao 16 bit, B = nước], color.jpg),
cùng ảnh nền thẻ bản đồ miền Nam (props/ban-do-mien-nam.jpg + .json khung chiếu).

python3 dung_dia_hinh_mt.py <mauthan1968_du-lieu.json> <thư mục gói>

- Tệp vào do Chrome trên máy anh Thắng dựng (26/11/2026): DEM Terrarium (AWS Terrain Tiles) đã nội suy ra lưới N×N (Int16, đơn vị 0,5 m, hàng 0 = Bắc)
  quanh tâm (lat0, lon0) nửa cạnh half; OSM Overpass rút gọn (Douglas–Peucker).
- 'hue': Huế (tâm 16,465 B · 107,585 Đ, R 4 km): Kinh thành, sông Hương, Nam sông Hương → <gói>/terrain/hue/.
- 'mien-nam': miền Nam Việt Nam (tâm 13,0 B · 106,3 Đ, R 520 km) → <gói>/terrain/mien-nam/.
- Lọc theo năm 1968 (sơ bộ, PHỎNG DỰNG): Huế bỏ đường, cầu làm sau 1968 theo tên (cầu Phú Xuân — khánh thành 1971, Dã Viên, Nguyễn Hoàng, Tố Hữu,
  Võ Nguyên Giáp, Võ Chí Công, cầu vượt…); bỏ hồ chứa làm sau 1968 (Dầu Tiếng, Trị An, Thác Mơ, Yaly, Hàm Thuận…) ở tầng miền Nam (lấp bằng nội suy từ bờ).
- Mặt nước của bộ máy cố định 0,3 m: Huế hạ địa hình 2 m rồi đào sông, hồ, hào xuống −1,5 m (mặt sông Hương ước lượng); miền Nam: biển (DEM ≤ 0,5 m) xuống −6 m.
"""
import json, math, re, sys, base64, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, binary_dilation, distance_transform_edt, median_filter

F = json.load(open(sys.argv[1])); GOI = sys.argv[2]
TANG = {'hue': dict(R=4000.0, C=4096, ra='terrain/hue'), 'mien-nam': dict(R=520000.0, C=4096, ra='terrain/mien-nam')}
DUONG_MOI = re.compile(r'cao tốc|Phú Xuân|Dã Viên|Nguyễn Hoàng|Tố Hữu|Võ Nguyên Giáp|Võ Chí Công|Cầu vượt|cầu vượt|Ironwood|Trường Chinh|Nguyễn Văn Linh|Tránh|AH\d|CT\d', re.I)
HO_MOI = re.compile(r'Dầu Tiếng|Trị An|Thác Mơ|Yaly|Ialy|Hàm Thuận|Đa Mi|Sông Hinh|Kanak|Plei Krông|Sê San|Buôn Kuốp|Srêpốk|Thác Bà|Đơn Dương|Phú Ninh|Định Bình|Tả Trạch|Hương Điền|Bình Điền|Kẻ Gỗ|Sông Ray|Đa Nhim|Hồ Sông|Hồ Núi Một|Đồng Nai', re.I)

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
    tang = L['name']; T = TANG[tang]; O = F['osm'][tang]
    N, half, R, C = L['N'], L['half'], T['R'], T['C']
    kx = 111320.0 * math.cos(math.radians(L['lat0'])); ky = 110574.0
    H = np.frombuffer(base64.b64decode(L['i16']), np.int16).reshape(N, N).astype(np.float64) * L['donVi']
    if tang == 'hue': H = gaussian_filter(median_filter(H, 5), 1.2)    # bỏ nhiễu nhà, cây trong DEM
    P = lambda g, S: [((lo - L['lon0']) * kx / (2 * half) * S + S / 2, -(la - L['lat0']) * ky / (2 * half) * S + S / 2) for lo, la in g]
    nuoc = Image.new('L', (C, C), 0); dn = ImageDraw.Draw(nuoc)
    homoi = Image.new('L', (N, N), 0); dh = ImageDraw.Draw(homoi); bo_ho = []
    for e in O:
        t = e['tags']
        if t.get('natural') != 'water' or e['t'] == 'n': continue
        rs = rings_of(e); ten = t.get('name') or ''
        a = sum(area_km2(g, kx, ky) for g, o in rs if o)
        moi = tang == 'mien-nam' and (t.get('water') == 'reservoir' and a > 2 or HO_MOI.search(ten) and 'hồ' in ten.lower())
        if moi:
            bo_ho.append((ten or '?', round(a, 1)))
            for g, o in rs: dh.polygon(P(g, N), fill=255 if o else 0)
            continue
        for g, o in rs: dn.polygon(P(g, C), fill=255 if o else 0)
    mpp = 2 * half / C
    for e in O:
        w = e['tags'].get('waterway')
        if e['t'] != 'w' or not w: continue
        if tang == 'mien-nam' and w != 'river': continue
        rong = {'river': 900 if tang == 'mien-nam' else 30, 'canal': 10, 'stream': 4, 'drain': 3, 'ditch': 2}.get(w, 3)
        if tang == 'mien-nam' and re.search(r'Mekong|Tiền|Hậu', e['tags'].get('name') or ''): rong = 1800
        dn.line(P(e['g'], C), fill=255, width=max(1, round(rong / mpp)))
    hm = np.array(homoi) > 127
    if hm.any():
        bo = binary_dilation(hm, iterations=2) & ~hm
        idx = distance_transform_edt(~bo, return_distances=False, return_indices=True)
        H[hm] = gaussian_filter(H[idx[0], idx[1]], 4)[hm]
    nuocC = np.array(nuoc) > 127
    nuocN = np.array(nuoc.resize((N, N), Image.BILINEAR)) > 100
    bien = None
    if tang == 'mien-nam':
        from scipy.ndimage import label
        thap = gaussian_filter(H, 0.7) <= 0.5; lb, n = label(thap)
        bien = np.isin(lb, [l for l in np.unique(np.concatenate([lb[-1], lb[:, -1], lb[0, N // 2:]])) if l])   # chỉ vùng thấp nối ra mép Đông, Nam: biển (ô lỗi DEM ở đồng bằng không thành biển)
        H = np.where(bien, -6.0, np.maximum(H, 0.8))
        nuocN = bien.copy()                                   # sông vùng này chỉ tô màu (rộng < 1 ô lưới)
    else:
        H = H - 2.0
        H = np.where(nuocN, -1.5, np.maximum(H, 0.6))
    hmin, hmax = float(H.min()), float(H.max())
    q = np.round((H - hmin) / (hmax - hmin) * 65535).astype(np.uint32)
    hp = np.stack([(q >> 8).astype(np.uint8), (q & 255).astype(np.uint8), (nuocN * 255).astype(np.uint8)], -1)
    ra = os.path.join(GOI, T['ra']); os.makedirs(ra, exist_ok=True)
    Image.fromarray(hp).save(f'{ra}/height.png', optimize=True)
    # ------- ảnh màu (MINH HOẠ)
    Hc = np.array(Image.fromarray(H.astype(np.float32)).resize((C, C), Image.BILINEAR))
    px = 2 * half / C; ex = 8.0 if tang == 'mien-nam' else 1.0
    gy, gx = np.gradient(Hc * ex, px); sl = np.arctan(np.hypot(gx, gy)); asp = np.arctan2(-gx, gy)
    s = np.clip(np.sin(np.radians(42)) * np.cos(sl) + np.cos(np.radians(42)) * np.sin(sl) * np.cos(np.radians(315) - asp), 0, 1)
    rng = np.random.default_rng(1968)
    nz = gaussian_filter(rng.standard_normal((C, C)), 1.6)
    if tang == 'mien-nam':
        # đồng bằng lúa (tháng Giêng: lúa chín vàng xanh), cao nguyên đất đỏ – rừng, núi rừng xanh sẫm (MINH HOẠ)
        T6 = [0, .15, .35, .55, .8, 1]; t_ = np.interp(Hc, [0, 8, 60, 400, 1000, 2400], T6)
        land = np.stack([np.interp(t_, T6, v) for v in ([150, 120, 92, 98, 76, 110], [152, 138, 112, 92, 92, 112], [92, 82, 66, 60, 62, 92])], -1)
        img = land * (0.5 + 0.65 * s[..., None]) * (1 + 0.06 * nz[..., None])
    else:
        img = np.zeros((C, C, 3)) + np.array([92, 118, 70])            # vườn cây xanh của Huế
        o = gaussian_filter(rng.standard_normal((C, C)), 5)
        img = img * (1 + 0.10 * o[..., None]) * (1 + 0.06 * nz[..., None])
        ldu = Image.new('L', (C, C), 0); dl = ImageDraw.Draw(ldu)
        for e in O:
            t = e['tags']
            if e['t'] in ('w', 'r') and t.get('landuse') in ('residential', 'commercial', 'retail'):
                for g, ou in rings_of(e): dl.polygon(P(g, C), fill=255 if ou else 0)
        lm = gaussian_filter(np.array(ldu) / 255.0, 2)
        pho = np.array([132, 104, 86]) * (1 + 0.14 * gaussian_filter(rng.standard_normal((C, C)), 0.7)[..., None])   # mái ngói
        img = img * (1 - 0.75 * lm[..., None]) + pho * 0.75 * lm[..., None]
        for e in O:                                                   # ruộng, bãi cỏ
            t = e['tags']
            if t.get('landuse') in ('farmland', 'grass', 'meadow') or t.get('leisure') == 'park':
                m = Image.new('L', (C, C), 0); d_ = ImageDraw.Draw(m)
                for g, ou in rings_of(e): d_.polygon(P(g, C), fill=255 if ou else 0)
                mm = np.array(m) > 127; img[mm] = img[mm] * 0.4 + np.array([128, 140, 84]) * 0.6
        img = img * (0.86 + 0.14 * s[..., None])
    img[nuocC] = [64, 92, 96] if tang == 'hue' else [66, 98, 104]
    if bien is not None:
        bc = np.array(Image.fromarray((bien * 255).astype(np.uint8)).resize((C, C), Image.BILINEAR)) > 127; img[bc] = [46, 78, 104]
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    bo_duong = 0
    if tang == 'mien-nam': KIEU = {}
    else: KIEU = {'residential': (3, (150, 134, 112)), 'tertiary': (5, (156, 138, 112)), 'secondary': (8, (160, 142, 114)), 'primary': (10, (164, 146, 116)), 'trunk': (12, (164, 146, 116))}
    for hw in ['residential', 'tertiary', 'secondary', 'primary', 'trunk']:
        if hw not in KIEU: continue
        rong, mau = KIEU[hw]
        for e in O:
            t = e['tags']
            if e['t'] != 'w' or t.get('highway') != hw: continue
            if DUONG_MOI.search((t.get('name') or '') + ' ' + (t.get('ref') or '')): bo_duong += 1; continue
            d.line(P(e['g'], C), fill=mau, width=max(1, round(rong / px)))
    for e in O:
        if e['t'] == 'w' and e['tags'].get('railway') == 'rail':
            d.line(P(e['g'], C), fill=(88, 80, 72), width=max(1, round(3 / px)))
    if tang == 'mien-nam':                                            # biên giới quốc gia (nét mảnh, không vẽ đường hàng hải)
        for e in O:
            t = e['tags']
            if e['t'] == 'w' and t.get('boundary') == 'administrative' and t.get('admin_level') == '2' and t.get('maritime') != 'yes' and t.get('border_type') != 'territorial':
                d.line(P(e['g'], C), fill=(214, 196, 150), width=3)
    k = (np.arange(C) + .5) / C * 2 * half - half; X, Y = np.meshgrid(k, -k)
    a = np.array(im); ngoai = X ** 2 + Y ** 2 > R ** 2; a[ngoai] = (a[ngoai] * 0.55 + 40).astype(np.uint8)
    Image.fromarray(a).save(f'{ra}/color.jpg', quality=85, optimize=True)
    meta = dict(lat0=L['lat0'], lon0=L['lon0'], R=R, half=half, N=N, hmin=round(hmin, 2), hmax=round(hmax, 2), places=[],
                ghiChu='Toạ độ m: x Đông, y Bắc (Blender). Độ cao thật (chưa phóng đại)' + ('; hạ 2 m để mặt sông Hương ngang mặt nước chung (ước lượng)' if tang == 'hue' else '')
                       + '. Lọc 1968 (sơ bộ, PHỎNG DỰNG): bỏ hồ ' + (', '.join(f'{n} ({a} km²)' for n, a in bo_ho[:40]) or 'không có')
                       + f'; không vẽ {bo_duong} đoạn đường làm sau 1968 (theo tên). Nhãn đặt ở rieng.js theo tên năm 1968.',
                nguon='DEM: AWS Terrain Tiles (Terrarium); sông, hồ, đường, biên giới: © OpenStreetMap contributors (ODbL), tải 26/11/2026')
    json.dump(meta, open(f'{ra}/meta.json', 'w'), ensure_ascii=False)
    print(tang, 'hmin %.1f hmax %.1f' % (hmin, hmax), 'nuoc %.2f%%' % (nuocN.mean() * 100), 'bo ho', len(bo_ho), bo_ho[:12], 'bo duong', bo_duong)
    # ------- thẻ bản đồ miền Nam (ảnh nền 2D cho lớp phủ, khung chiếu tuyến tính kinh – vĩ)
    if tang == 'mien-nam':
        la0, la1, lo0, lo1 = 17.4, 8.4, 102.4, 110.0                       # khung thẻ: bắc, nam, tây, đông
        W, Hh = 900, 1100
        LO = lo0 + (np.arange(W) + .5) / W * (lo1 - lo0); LA = la0 + (np.arange(Hh) + .5) / Hh * (la1 - la0)
        GX, GY = np.meshgrid((LO - L['lon0']) * kx, (LA - L['lat0']) * ky)
        ci = np.clip(((GX + half) / (2 * half) * C).astype(int), 0, C - 1); ri = np.clip(((half - GY) / (2 * half) * C).astype(int), 0, C - 1)
        card = np.array(im)[ri, ci].astype(np.float64)
        sea = np.array(Image.fromarray((bien * 255).astype(np.uint8)).resize((C, C), Image.BILINEAR))[ri, ci] > 127
        card[sea] = [28, 44, 62]
        # nước ngoài (Lào, Campuchia, Thái Lan) nhạt màu: loang từ Sài Gòn trên đất liền, tường chắn là nét biên giới OSM
        from scipy.ndimage import label as lab2
        QP = lambda g: [((lo - lo0) / (lo1 - lo0) * W, (la - la0) / (la1 - la0) * Hh) for lo, la in g]
        tuong = Image.new('L', (W, Hh), 0); dt_ = ImageDraw.Draw(tuong)
        for e in O:
            t = e['tags']
            if e['t'] == 'w' and t.get('boundary') == 'administrative' and t.get('admin_level') == '2' and t.get('maritime') != 'yes' and t.get('border_type') != 'territorial':
                dt_.line(QP(e['g']), fill=255, width=4)
        dat = (~sea) & (np.array(tuong) < 128); lb2, _ = lab2(dat)
        sx, sy = int((106.70 - lo0) / (lo1 - lo0) * W), int((10.78 - la0) / (la1 - la0) * Hh); hx, hy = int((107.59 - lo0) / (lo1 - lo0) * W), int((16.46 - la0) / (la1 - la0) * Hh)
        vn = np.isin(lb2, [lb2[sy, sx], lb2[hy, hx]]) | (np.array(tuong) >= 128)
        vm = gaussian_filter(vn.astype(float), 1.5)
        gray = card.mean(-1, keepdims=True)
        card = np.where(sea[..., None], card, card * (0.45 + 0.55 * vm[..., None]) + (gray * 0.55 + 70) * (1 - vm[..., None]) * 0.55)
        ci_ = Image.fromarray(np.clip(card, 0, 255).astype(np.uint8)); dc = ImageDraw.Draw(ci_)
        for e in O:
            t = e['tags']
            if e['t'] == 'w' and t.get('boundary') == 'administrative' and t.get('admin_level') == '2' and t.get('maritime') != 'yes' and t.get('border_type') != 'territorial':
                dc.line(QP(e['g']), fill=(226, 206, 156), width=2)
        ci_.save(os.path.join(GOI, 'props/ban-do-mien-nam.jpg'), quality=86, optimize=True)
        json.dump({'bac': la0, 'nam': la1, 'tay': lo0, 'dong': lo1, 'w': W, 'h': Hh, 'nguon': 'DEM AWS Terrarium, biên giới © OpenStreetMap contributors (ODbL); đường tô nhạt nước ngoài là ƯỚC LƯỢNG'},
                  open(os.path.join(GOI, 'props/ban-do-mien-nam.json'), 'w'), ensure_ascii=False)
        print('the ban do', W, Hh)
