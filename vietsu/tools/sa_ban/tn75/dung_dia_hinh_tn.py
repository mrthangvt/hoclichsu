"""Dựng terrain/ cho sa bàn Chiến dịch Tây Nguyên 1975 (bộ máy 2.2: meta.json, height.png [R·256+G = độ cao 16 bit, B = nước], color.jpg).
V1.1 (02/12/2026): MỘT sa bàn liền — tầng nền 'chien-dich' (terrain/) + ba MẢNH CHI TIẾT terrain/vung/<tên>/ (Buôn Ma Thuột, Phước An, đường 7):
cùng hệ toạ độ với tầng nền (kx theo vĩ độ tâm nền), mép mảnh hoà dần vào màu nền (dải 1,5 km), kèm matna.json (mặt nạ đường: cây không mọc trên đường).
rieng.js (vung_tn.js) hạ địa hình nền dưới mảnh, dựng lưới mảnh 768², nối mép với lưới nền.

python3 dung_dia_hinh_tn.py <dem_tiles.json> <thư mục osm_*.json> <thư mục gói> [tầng,tầng]

- dem_tiles.json: ô DEM AWS Terrain Tiles (Terrarium) z10 (cả chiến dịch), z12 + z14 (ba khu cận), Blender trên máy anh Thắng tải 01/12/2026.
- osm_chien_dich.json (đường trục, sông, hồ, đô thị), osm_bmt.json, osm_phuoc-an.json, osm_duong-7.json (chi tiết): Overpass (maps.mail.ru) cùng ngày,
  © OpenStreetMap contributors (ODbL).
- Bốn tầng: 'chien-dich' (Kon Tum – Buôn Ma Thuột – duyên hải, R 160 km), 'buon-ma-thuot' (thị xã, R 8 km), 'phuoc-an' (Phước An – Chư Cúc, R 9 km),
  'duong-7' (Cheo Reo – sông Ba, R 8 km).
- Lọc theo năm 1975 (sơ bộ, PHỎNG DỰNG): không vẽ cao tốc, đường mới đặt số sau 1975 (QL14C, 19B/C/D, 24, 27B/C, 28, 29, 55…), hồ thủy điện, hồ chứa
  (Ia Ly, Ayun Hạ, Sông Hinh, Buôn Kuốp…); thị xã Buôn Ma Thuột thu về lõi ~2,6 km quanh Ngã Sáu, Pleiku, Kon Tum, Cheo Reo thu nhỏ tương tự.
  Rừng, rẫy, đồn điền cà phê, đất đỏ bazan là MINH HOẠ (không theo bản đồ thực phủ năm 1975)."""
import json, math, sys, os, io, base64, re, gc
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, median_filter, distance_transform_edt, binary_fill_holes, label, map_coordinates

T = json.load(open(sys.argv[1])); OD = sys.argv[2]; GOI = sys.argv[3]
TANG = {
    'chien-dich': dict(lat0=13.10, lon0=108.55, R=160000.0, half=168000.0, N=1024, C=4096, ra='terrain', z=(10, 10), osm='osm_chien_dich.json'),
    'buon-ma-thuot': dict(lat0=12.672, lon0=108.07, R=8500.0, half=8600.0, N=1024, C=4096, ra='terrain/vung/buon-ma-thuot', z=(14, 12), osm='osm_bmt.json'),
    'phuoc-an': dict(lat0=12.70, lon0=108.25, R=9300.0, half=9400.0, N=1024, C=4096, ra='terrain/vung/phuoc-an', z=(14, 12), osm='osm_phuoc-an.json'),
    'duong-7': dict(lat0=13.395, lon0=108.44, R=8500.0, half=8600.0, N=1024, C=4096, ra='terrain/vung/duong-7', z=(14, 12), osm='osm_duong-7.json'),
}
# lõi đô thị năm 1975 (ước lượng — MINH HOẠ): tâm, bán kính m
DO_THI = [(12.6802, 108.0447, 2600, 'Buôn Ma Thuột'), (13.975, 108.003, 2600, 'Pleiku'), (14.352, 108.003, 1800, 'Kon Tum'), (13.400, 108.445, 1100, 'Cheo Reo'),
          (13.087, 109.307, 1600, 'Tuy Hòa'), (12.247, 109.189, 2600, 'Nha Trang'), (13.777, 109.226, 2400, 'Quy Nhơn'), (12.493, 109.127, 900, 'Ninh Hòa'),
          (13.952, 108.657, 900, 'An Khê'), (12.710, 108.307, 700, 'Phước An'), (13.050, 108.976, 600, 'Củng Sơn'), (12.449, 107.621, 700, 'Đức Lập')]
DUONG_GIU = re.compile(r'^(QL\.1|QL\.14(;HCM)?|QL\.19|QL\.25|QL\.26|QL\.27|QL\.20|QL\.21)$')
DUONG_MOI = re.compile(r'cao tốc|Cao tốc|CT\.|Trường Sơn Đông|TSĐ|Võ Nguyên Giáp|Đông Trường Sơn|tránh|Tránh|vành đai|Vành đai', re.I)
HO_MOI = re.compile(r'thủy điện|Thủy điện|thuỷ điện|Hồ chứa|hồ chứa|Ia Ly|Yaly|Ya Ly|Sê San|Se San|Ayun Hạ|Sông Hinh|Buôn Kuốp|Buôn Tua|Srêpốk|Sêrêpốk|Ea Súp|Krông|Ka Nak|An Khê|Vĩnh Sơn|Đồng Tròn|Plei Krông|Thượng Kon Tum|Đức Xuyên|Ea Kao|Ea Soup|Phú Ninh|Hàm Thuận|Đa Nhim|Đơn Dương|Đại Ninh|Đồng Nai|Hòn Kén|Sông Ba Hạ|Krông Pa')

def ghep(z, lat0, lon0, half):
    n = 2 ** z; dl = half * 1.05 / 110574; dn = half * 1.05 / (111320 * math.cos(math.radians(lat0)))
    tx = lambda lo: int((lo + 180) / 360 * n); ty = lambda la: int((1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n)
    x0, x1, y0, y1 = tx(lon0 - dn), tx(lon0 + dn), ty(lat0 + dl), ty(lat0 - dl)
    A = np.full(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.nan, np.float32)
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            k = f'{z}/{x}/{y}'
            if k not in T: continue
            im = np.array(Image.open(io.BytesIO(base64.b64decode(T[k]))).convert('RGB')).astype(np.float32)
            A[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = im[..., 0] * 256 + im[..., 1] + im[..., 2] / 256 - 32768
    return A, x0, y0, z

def mau_dem(D, LA, LO):
    A, x0, y0, z = D; n = 2 ** z
    X = ((LO + 180) / 360 * n - x0) * 256 - 0.5; Y = ((1 - np.arcsinh(np.tan(np.radians(LA))) / np.pi) / 2 * n - y0) * 256 - 0.5
    ok = (X >= 0) & (Y >= 0) & (X < A.shape[1] - 1) & (Y < A.shape[0] - 1)
    v = map_coordinates(np.nan_to_num(A), [Y.clip(0, A.shape[0] - 1), X.clip(0, A.shape[1] - 1)], order=1)
    return np.where(ok, v, np.nan)

def rings_of(e):
    if e['type'] == 'way':
        g = [(p['lon'], p['lat']) for p in e.get('geometry', [])]
        return [(g, True)] if len(g) > 3 and g[0] == g[-1] else []
    out = []
    for role in ('outer', 'inner'):
        segs = [[(p['lon'], p['lat']) for p in m.get('geometry', [])] for m in e.get('members', []) if m.get('role') == role and m.get('geometry')]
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

CHON = sys.argv[4].split(',') if len(sys.argv) > 4 else list(TANG)
CACHE = {}; NEN = None
for ten, L in TANG.items():
    if ten not in CHON: continue
    gc.collect()
    O = json.load(open(os.path.join(OD, L['osm'])))['elements']
    N, C, half, R = L['N'], L['C'], L['half'], L['R']
    lon0, lat0 = L['lon0'], L['lat0']
    kx = 111320.0 * math.cos(math.radians(TANG['chien-dich']['lat0'])); ky = 110574.0   # V1.1: mọi mảnh dùng kx của tầng nền (khớp LLx của bộ máy)
    k = (np.arange(N) + 0.5) / N * 2 * half - half
    X, Y = np.meshgrid(k, -k)
    LO = lon0 + X / kx; LA = lat0 + Y / ky
    zc, zt = L['z']
    H = mau_dem(ghep(zc, lat0, lon0, half), LA, LO)
    if zt != zc:
        H = np.where(np.isnan(H), mau_dem(ghep(zt, lat0, lon0, half), LA, LO), H)
    H = np.nan_to_num(H, nan=0.0)
    H = gaussian_filter(median_filter(H, 3), 0.9) if ten != 'chien-dich' else gaussian_filter(H, 0.7)   # V1.1: ít làm mượt hơn — địa hình rõ nét hơn
    P = lambda g, S: [((lo - lon0) * kx / (2 * half) * S + S / 2, -(la - lat0) * ky / (2 * half) * S + S / 2) for lo, la in g]
    px = 2 * half / N
    # ---- biển (chỉ tầng chiến dịch): thấp ≤ 0,6 m nối mép đông
    bien = np.zeros((N, N), bool)
    if ten == 'chien-dich':
        thap = H <= 0.6; lab, nl = label(thap)
        if nl:
            canh = set(np.unique(np.concatenate([lab[:, -1], lab[0, :], lab[-1, :]]))) - {0}; sz = np.bincount(lab.ravel())
            for c in canh:
                if sz[c] > N * 4: bien |= lab == c
        bien = binary_fill_holes(bien) & thap | bien
    # ---- sông, hồ tự nhiên
    nuoc = Image.new('L', (N, N), 0); dn = ImageDraw.Draw(nuoc)
    for e in O:
        t = e.get('tags', {}); nm = t.get('name') or ''
        if t.get('natural') == 'water' and e['type'] in ('way', 'relation'):
            if t.get('water') in ('reservoir', 'pond', 'basin', 'wastewater', 'fishpond') or HO_MOI.search(nm) and t.get('water') != 'river': continue
            if t.get('water') == 'lake' and nm and not re.search(r'Biển Hồ|Lắk|Lak|Ea Nhái', nm) and ten == 'chien-dich': continue
            for g, o in rings_of(e): dn.polygon(P(g, N), fill=255 if o else 0)
        w = t.get('waterway')
        if e['type'] == 'way' and w in ('river', 'canal', 'stream') and e.get('geometry'):
            rong = {'river': 60, 'canal': 8, 'stream': 5}[w]
            if ten == 'chien-dich': rong = {'river': 260, 'canal': 0, 'stream': 0}[w]
            if rong <= 0: continue
            dn.line(P([(p['lon'], p['lat']) for p in e['geometry']], N), fill=255, width=max(1, round(rong / px)))
    song = (np.array(nuoc) > 127) & ~bien
    dbien = distance_transform_edt(~bien) * px if bien.any() else np.full((N, N), 1e7)
    dtrong = distance_transform_edt(bien) * px
    # mặt nước của bộ máy cố định 0,3 m → hạ đáy sông theo bờ (nhưng độ cao cao nguyên vài trăm m: dùng lớp B làm mặt nạ nước, đáy sông = bờ − 2 m)
    H = np.where(bien, np.minimum(-1.5 - dtrong * 0.004, -1.2).clip(-60, None), H)
    bo = gaussian_filter(np.where(song, np.nan_to_num(H), 0), 2) / np.maximum(gaussian_filter(song.astype(float), 2), 1e-3)
    H = np.where(song, np.minimum(H, bo) - 2.0, H)
    dat = ~bien
    H = np.where(dat & ~song, np.maximum(H, 0.7 + np.clip(dbien / 400, 0, 1) * 0.6), H)
    nuocM = bien | song
    hmin, hmax = float(H.min()), float(H.max())
    q = np.round((H - hmin) / (hmax - hmin) * 65535).astype(np.uint32)
    hp = np.stack([(q >> 8).astype(np.uint8), (q & 255).astype(np.uint8), (nuocM * 255).astype(np.uint8)], -1)
    ra = os.path.join(GOI, L['ra']); os.makedirs(ra, exist_ok=True)
    Image.fromarray(hp).save(f'{ra}/height.png', optimize=True)
    # ================= ảnh màu (MINH HOẠ): cao nguyên đất đỏ bazan mùa khô tháng Ba, rừng khộp, rừng thường xanh trên sườn, rẫy, đồn điền cà phê, đồng bằng ven biển
    Hc = np.array(Image.fromarray(H.astype(np.float32)).resize((C, C), Image.BILINEAR))
    pc = 2 * half / C
    gy, gx = np.gradient(Hc, pc); sl = np.arctan(np.hypot(gx, gy)); asp = np.arctan2(-gx, gy)
    s = np.clip(np.sin(np.radians(45)) * np.cos(sl) + np.cos(np.radians(45)) * np.sin(sl) * np.cos(np.radians(315) - asp), 0, 1)
    rng = np.random.default_rng(1975)
    nz = gaussian_filter(rng.standard_normal((C, C)).astype(np.float32), 1.5); nz /= nz.std() + 1e-9
    sc = 1 if ten == 'chien-dich' else 1
    nz2 = gaussian_filter(rng.standard_normal((C, C)).astype(np.float32), 30 if ten != 'chien-dich' else 10); nz2 /= nz2.std() + 1e-9
    nz3 = gaussian_filter(rng.standard_normal((C, C)).astype(np.float32), 8 if ten != 'chien-dich' else 3); nz3 /= nz3.std() + 1e-9
    bienC = np.array(Image.fromarray((bien * 255).astype(np.uint8)).resize((C, C), Image.BILINEAR)) > 127
    songC = np.array(Image.fromarray((song * 255).astype(np.uint8)).resize((C, C), Image.BILINEAR)) > 127
    doc = np.degrees(sl)
    # nền: đất đỏ bazan (cao nguyên), đất xám (vùng thấp, phía tây BMT), cỏ tranh khô
    datdo = np.array([150, 82, 50], np.float32); datxam = np.array([150, 128, 96], np.float32); co = np.array([146, 134, 84], np.float32)
    rungX = np.array([46, 70, 38], np.float32); rungK = np.array([104, 102, 58], np.float32); lua = np.array([118, 128, 70], np.float32)
    caphe = np.array([60, 84, 44], np.float32)
    w_do = np.clip((Hc - 380) / 120, 0, 1) * np.clip(1 - (doc - 8) / 10, 0, 1) * np.clip(0.25 + 0.35 * nz2 + 0.15 * nz3, 0, 0.8)
    img = co[None, None] * (1 + 0.06 * nz[..., None])
    img = img * (1 - w_do[..., None]) + datdo * (1 + 0.07 * nz[..., None]) * w_do[..., None]
    w_xam = np.clip((380 - Hc) / 120, 0, 1) * np.clip(0.5 + 0.4 * nz2, 0, 1) * np.clip(Hc / 60, 0, 1)
    img = img * (1 - w_xam[..., None]) + datxam * w_xam[..., None]
    # rừng: sườn dốc, núi cao — thường xanh; vùng thấp phía tây — rừng khộp (mùa khô vàng úa)
    w_rx = np.clip((doc - 6) / 10, 0, 1) * np.clip(0.75 + 0.35 * nz3, 0, 1) + np.clip((Hc - 1000) / 300, 0, 1)
    w_rk = np.clip((420 - Hc) / 150, 0, 1) * np.clip(Hc / 80, 0, 1) * np.clip(0.4 + 0.6 * nz3, 0, 1)
    if ten != 'chien-dich':
        dsong = np.array(Image.fromarray((distance_transform_edt(~song) * px).astype(np.float32)).resize((C, C), Image.BILINEAR))
        w_rx = w_rx + np.clip(1 - (dsong - 30) / 120, 0, 1) * np.clip(0.7 + 0.4 * nz3, 0, 1)          # rừng ven suối
        w_rk = w_rk + np.clip((nz2 * 0.6 + nz3 * 0.5 - 0.55) * 2.2, 0, 1)                                 # rừng khộp, lùm cây còn sót giữa rẫy
    else:
        w_rx = w_rx + np.clip((nz2 * 0.7 + nz3 * 0.45 + 0.1) * 1.6, 0, 1) * np.clip((Hc - 150) / 200, 0, 1) * np.clip(1 + (doc - 3) / 3, 0.3, 1)   # rừng Trường Sơn, cao nguyên năm 1975 còn rộng (MINH HOẠ)
        w_rk = w_rk + np.clip((nz2 * 0.5 - nz3 * 0.4 - 0.1) * 1.8, 0, 1) * np.clip((600 - Hc) / 300, 0, 1)
    w_rx = np.clip(w_rx, 0, 1); w_rk = np.clip(w_rk * (1 - w_rx), 0, 1)
    img = img * (1 - w_rk[..., None]) + rungK * (1 + 0.12 * nz[..., None]) * w_rk[..., None]
    img = img * (1 - w_rx[..., None]) + rungX * (1 + 0.15 * nz[..., None]) * w_rx[..., None]
    # đồng bằng ven biển (lúa vụ đông xuân tháng Ba: xanh)
    if ten == 'chien-dich':
        w_l = np.clip((60 - Hc) / 40, 0, 1) * np.clip(1 - doc / 4, 0, 1) * ~bienC
        img = img * (1 - w_l[..., None]) + lua * (1 + 0.05 * nz[..., None]) * w_l[..., None]
    # rẫy, đồn điền cà phê (ô hàng lối) quanh đô thị cao nguyên — chỉ ở tầng cận
    kc = (np.arange(C) + 0.5) * pc - half
    XX, YY = np.meshgrid(kc.astype(np.float32), -kc.astype(np.float32))
    if ten != 'chien-dich':
        # V1.1: thửa ruộng rõ ranh (ô 150 × 110 m xoay theo hướng đất, một nửa chia đôi) thay cho đốm nhiễu: cỏ khô, đất đỏ mới cày, cà phê hàng lối, rẫy xanh;
        # rừng, lùm cây thành khối liền tán. MINH HOẠ — không theo bản đồ sử dụng đất năm 1975.
        g0 = 0; goc = 0.32
        u = XX * np.cos(goc) + YY * np.sin(goc); v = -XX * np.sin(goc) + YY * np.cos(goc)
        hs = lambda a_, b_, k: (np.sin(a_ * 12.9898 + b_ * 78.233 + k * 37.719) * 43758.5453) % 1
        o1, o2 = np.floor(u / 150), np.floor(v / 110); h1 = hs(o1, o2, 1)
        o1b = np.where(h1 > 0.5, np.floor(u / 75), o1 * 2); h2 = hs(o1b, o2, 2); h3 = hs(o1b, o2, 3)
        PAL = [(0.30, (150, 138, 88)), (0.52, (152, 88, 54)), (0.80, (64, 86, 46)), (1.01, (118, 128, 72))]
        mo = np.zeros((C, C, 3), np.float32); cat = np.zeros((C, C), np.int8); lo_ = 0
        for k, (hi, col) in enumerate(PAL):
            m_ = (h2 >= lo_) & (h2 < hi); mo[m_] = col; cat[m_] = k; lo_ = hi
        mo *= (0.9 + 0.2 * h3)[..., None] * (1 + 0.035 * nz[..., None])
        hang = (np.sin(u * 2 * np.pi / 3.2) > 0.15)
        cf = cat == 2; mo[cf & ~hang] = mo[cf & ~hang] * 0.55 + np.array([150, 90, 56], np.float32) * 0.45   # đất giữa hàng cà phê
        cay_ = cat == 1; mo[cay_] *= (0.92 + 0.08 * (np.sin(v[cay_] * 2 * np.pi / 2.0) > 0))[..., None]     # luống cày
        bo_ = (((u % 150) < 2.6) | ((v % 110) < 2.6) | ((h1 > 0.5) & ((u % 75) < 2.0))) & (hs(o1, o2, 4) > 0.35)
        mo[bo_] = mo[bo_] * 0.45 + np.array([58, 72, 40], np.float32) * 0.55                                  # bờ rào cây, bờ ruộng
        wf = np.clip((w_rx + w_rk * 0.9 - 0.42) * 5, 0, 1) + np.clip((doc - 9) / 6, 0, 1)
        wf = np.clip(wf, 0, 1)
        tan = gaussian_filter(rng.standard_normal((C, C)).astype(np.float32), 1.2); tan /= tan.std() + 1e-9
        canopy = np.where((w_rk > w_rx)[..., None], rungK, rungX)[...] * (0.78 + 0.22 * np.clip(tan, -2, 2)[..., None] * 0.5 + 0.12)
        img = mo * (1 - wf[..., None]) + canopy * wf[..., None]
        del u, v, o1, o2, o1b, h1, h2, h3, mo, cat, hang, cf, cay_, bo_, tan, canopy, g0
    # đô thị 1975 (lõi, MINH HOẠ), buôn làng
    lang = Image.new('L', (C, C), 0); dl = ImageDraw.Draw(lang)
    for la_, lo_, r_, _ in DO_THI:
        (x, y), = P([(lo_, la_)], C); r = r_ / pc
        if -r < x < C + r and -r < y < C + r: dl.ellipse([x - r, y - r * 0.85, x + r, y + r * 0.85], fill=255)
    if ten != 'chien-dich':
        for e in O:
            t = e.get('tags', {})
            if e['type'] == 'node' and t.get('place') in ('village', 'hamlet') and not re.match(r'Thôn \d|Tổ', t.get('name') or ''):
                (x, y), = P([(e['lon'], e['lat'])], C); r = 110 / pc; dl.ellipse([x - r, y - r * 0.8, x + r, y + r * 0.8], fill=170)
    lm = gaussian_filter(np.array(lang) / 255.0, 4 if ten != 'chien-dich' else 1.2)
    nha = np.array([128, 112, 96], np.float32); mai = np.array([92, 86, 80], np.float32)
    lo_ = np.clip(lm * (0.75 + 0.35 * nz3), 0, 1)
    o_ = ((np.sin(XX * 0.21) * np.sin(YY * 0.19)) > 0.1)[..., None]
    img = img * (1 - lo_[..., None] * 0.8) + np.where(o_, nha, mai) * (1 + 0.1 * nz[..., None]) * lo_[..., None] * 0.8
    del XX, YY, o_
    img = img * (0.74 + 0.3 * s[..., None])
    img[songC] = [70, 88, 82]
    img[bienC] = [50, 84, 104]
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    # đường (1975): đường đất đỏ, mặt nhựa trên trục chính; tầng chiến dịch chỉ vẽ trục QL cũ
    bo_duong = 0
    if ten == 'chien-dich':
        KIEU = {'trunk': (520, (150, 104, 74)), 'primary': (520, (150, 104, 74))}
    else:
        KIEU = {'unclassified': (7, (176, 112, 72)), 'residential': (8, (168, 116, 84)), 'tertiary': (10, (182, 112, 70)), 'secondary': (13, (70, 68, 64)), 'primary': (16, (172, 112, 74) if ten == 'duong-7' else (62, 60, 58)), 'trunk': (18, (172, 112, 74) if ten == 'duong-7' else (62, 60, 58))}
    for hw in ['track', 'unclassified', 'residential', 'tertiary', 'secondary', 'primary', 'trunk']:
        if hw not in KIEU: continue
        rong, mau = KIEU[hw]
        for e in O:
            t = e.get('tags', {})
            if e['type'] != 'way' or t.get('highway') != hw or not e.get('geometry'): continue
            nm = (t.get('name') or '') + ' ' + (t.get('ref') or '')
            if DUONG_MOI.search(nm): bo_duong += 1; continue
            if ten == 'chien-dich' and not DUONG_GIU.match(t.get('ref') or ''): bo_duong += 1; continue
            g = [(p['lon'], p['lat']) for p in e['geometry']]
            if ten != 'chien-dich' and hw in ('residential', 'unclassified', 'tertiary'):
                # phố, đường nhỏ hôm nay: chỉ giữ trong lõi đô thị 1975 hoặc gần buôn làng (thưa)
                la_m = sum(a for _, a in g) / len(g); lo_m = sum(a for a, _ in g) / len(g)
                trong = any(((la_m - a) * ky) ** 2 + ((lo_m - b) * kx) ** 2 < (r * (0.6 if hw == 'residential' else 0.95)) ** 2 for a, b, r, _ in DO_THI)
                if not trong and (hw == 'residential' or (e['id'] % 5)): bo_duong += 1; continue
            d.line(P(g, C), fill=mau, width=max(1, round(rong / pc)))
    a = np.array(im)
    kk = (np.arange(C) + .5) / C * 2 * half - half; XC, YC = np.meshgrid(kk, -kk)
    if ten == 'chien-dich': NEN = dict(a=a.copy(), lon0=lon0, lat0=lat0, half=half, C=C, kx=kx)
    else:   # mép mảnh hoà vào màu tầng nền (dải 1,5 km), ngoài vòng = màu nền
        LOc = lon0 + XC / kx; LAc = lat0 + YC / ky
        bx = ((LOc - NEN['lon0']) * NEN['kx'] + NEN['half']) / (2 * NEN['half']) * NEN['C'] - 0.5; by = (-(LAc - NEN['lat0']) * ky + NEN['half']) / (2 * NEN['half']) * NEN['C'] - 0.5
        nenc = np.stack([map_coordinates(NEN['a'][..., k].astype(np.float32), [by, bx], order=1) for k in range(3)], -1)
        wb = np.clip((np.hypot(XC, YC) - (R - 1500)) / 1500, 0, 1); wb = wb * wb * (3 - 2 * wb)
        a = (a * (1 - wb[..., None]) + nenc * wb[..., None]).clip(0, 255).astype(np.uint8); del LOc, LAc, bx, by, nenc
    Image.fromarray(a).save(f'{ra}/color.jpg', quality=86 if ten == 'chien-dich' else 80, optimize=True, progressive=True)
    if ten != 'chien-dich':   # mặt nạ đường (N×N): ô có đường (rộng + 8 m) → 1; RLE theo hàng [cột đầu, dài, …]
        mk = Image.new('L', (N, N), 0); dm = ImageDraw.Draw(mk)
        for e in O:
            t = e.get('tags', {}); hw = t.get('highway')
            if e['type'] != 'way' or hw not in KIEU or not e.get('geometry'): continue
            dm.line(P([(p['lon'], p['lat']) for p in e['geometry']], N), fill=255, width=max(1, round((KIEU[hw][0] + 8) / px)))
        M_ = np.array(mk) > 127; rle = []
        for row in M_:
            d = np.diff(np.concatenate([[0], row.astype(np.int8), [0]])); st = np.where(d == 1)[0]; en = np.where(d == -1)[0]
            rle.append([int(v) for p_ in zip(st, en - st) for v in p_])
        json.dump({'n': N, 'half': half, 'rle': rle}, open(f'{ra}/matna.json', 'w'), separators=(',', ':'))
    places = []
    for e in O:
        t = e.get('tags', {})
        if e['type'] == 'node' and t.get('place') in (('city', 'town') if ten == 'chien-dich' else ('town', 'village')) and re.search(r'[A-Za-zÀ-ỹ]', t.get('name') or '') and not re.match(r'Thôn \d|Tổ', t.get('name') or ''):
            x = (e['lon'] - lon0) * kx; y = (e['lat'] - lat0) * ky
            if x * x + y * y < R * R: places.append([t['place'], t.get('name:vi') or t.get('name'), round(x), round(y)])
    meta = dict(lat0=lat0, lon0=lon0, R=R, half=half, N=N, hmin=round(hmin, 2), hmax=round(hmax, 2), places=places,
                ghiChu='Toạ độ m: x Đông, y Bắc (Blender). Độ cao thật (chưa phóng đại). Lọc 1975 (sơ bộ, PHỎNG DỰNG): '
                       f'không vẽ {bo_duong} đoạn đường hôm nay (cao tốc, đường mới, phố ngoài lõi đô thị 1975), không vẽ hồ thủy điện, hồ chứa; '
                       'rừng, rẫy, đồn điền, lõi đô thị là MINH HOẠ. Nhãn places là tên hiện nay.',
                nguon='DEM: AWS Terrain Tiles (Terrarium); sông, đường, điểm dân cư: © OpenStreetMap contributors (ODbL), tải 01/12/2026')
    json.dump(meta, open(f'{ra}/meta.json', 'w'), ensure_ascii=False)
    print(ten, 'hmin %.1f hmax %.1f' % (hmin, hmax), 'bien %.1f%%' % (bien.mean() * 100), 'song %.2f%%' % (song.mean() * 100), 'bo duong', bo_duong, 'nhan', len(places))
    del img, a, Hc, im; gc.collect()
