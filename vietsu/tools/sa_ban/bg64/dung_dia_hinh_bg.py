"""Dựng terrain/ cho sa bàn Chiến dịch Bình Giã 1964–1965 (bộ máy 2.2: meta.json, height.png [R·256+G = độ cao 16 bit, B = nước], color.jpg)
+ hai MẢNH CHI TIẾT terrain/vung/<tên>/ (Bình Giã – Đức Thạnh – Quảng Giới; Đường số 2 – Bình Ba), ghép như Tây Nguyên 1975 (vung_tn.js).

python3 dung_dia_hinh_bg.py <dem_tiles.json> <thư mục osm_*.json> <thư mục gói> [tầng,tầng]

Kiểu vẽ mặt đất theo sa bàn Điện Biên Phủ 1954 (anh Thắng 03/12/2026: "đẹp và hài hoà giữa phần đất và phần núi đồi, nhà cửa"):
từng vùng phủ lớn, liền khối (rừng, rừng cao su, ruộng, trảng cỏ, xóm), chuyển tiếp mềm có dải cỏ ô liu ở mép rừng, đổ bóng địa hình nhẹ;
không lát ô nhiễu (lỗi bản Tây Nguyên V1.1). Ảnh màu và bản đồ lớp phủ (phu.png) dựng từ CÙNG một hàm lớp phủ theo toạ độ thế giới,
nên cây 3D (cao su theo hàng, cây rừng, vườn, tre) mọc đúng chỗ vẽ trên ảnh.

Lớp phủ năm 1964 là MINH HOẠ (không có bản đồ thực phủ 1964): đồn điền cao su Bình Ba, Quảng Giao (nguồn có nhắc), rừng phía đông, đông bắc,
ruộng quanh xóm, trảng cỏ; ấp chiến lược Bình Giã vẽ theo trục đường tỉnh 991 hôm nay (S: "ấp nằm hai bên đường liên tỉnh"),
khung ấp 1 300 × 700 m (tâm trên đường tỉnh 991) là ƯỚC LƯỢNG. DEM: AWS Terrain Tiles (Terrarium) z12 / z14; sông, đường: © OpenStreetMap contributors (ODbL), tải 03/12/2026."""
import json, math, sys, os, io, base64, re, gc
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, median_filter, distance_transform_edt, binary_fill_holes, label, map_coordinates

T = json.load(open(sys.argv[1])); OD = sys.argv[2]; GOI = sys.argv[3]
LAT0, LON0 = 10.585, 107.245                          # tâm tầng nền
KX = 111320.0 * math.cos(math.radians(LAT0)); KY = 110574.0
TANG = {
    'nen': dict(lat0=LAT0, lon0=LON0, R=15000.0, half=15800.0, N=1024, C=4096, ra='terrain', z=(12, 12)),
    'binh-gia': dict(lat0=10.655, lon0=107.290, R=5400.0, half=5500.0, N=1024, C=4096, ra='terrain/vung/binh-gia', z=(14, 12)),
    'duong-2': dict(lat0=10.612, lon0=107.234, R=2200.0, half=2260.0, N=512, C=4096, ra='terrain/vung/duong-2', z=(14, 12)),
}
# toạ độ thế giới (m, x Đông, y Bắc) theo tâm nền
XY = lambda la, lo: ((lo - LON0) * KX, (la - LAT0) * KY)

# lưới nhiễu thế giới 10 m (σ 450 m, 130 m, 35 m) phủ cả sa bàn — mọi tầng lấy mẫu chung
_GN = 3300; _GP = 10.0; _G0 = -_GN * _GP / 2
_r = np.random.default_rng(1964)
_NG = []
for sg in (45, 13, 3.5):
    a_ = gaussian_filter(_r.standard_normal((_GN, _GN)).astype(np.float32), sg, mode='wrap'); _NG.append(a_ / (a_.std() + 1e-9))
def NHIEU(X, Y, k):
    gx = (X - _G0) / _GP; gy = (Y - _G0) / _GP
    return map_coordinates(_NG[k], [gy.ravel(), gx.ravel()], order=1, mode='wrap').reshape(X.shape).astype(np.float32)

# ----------------------------------------------------------------------------------------------- dữ liệu 1964 (ƯỚC LƯỢNG / MINH HOẠ)
# ấp chiến lược Bình Giã: khung chữ nhật dọc đường tỉnh 991 (hướng −8,4° so với chính Đông), tâm 10,6468 B · 107,2856 Đ
AP = dict(c=XY(10.64595, 107.28555), dai=1300.0, rong=700.0, goc=math.radians(-8.4))
# xóm, thị trấn năm 1964 (ước lượng theo tên hôm nay): (lat, lon, bán kính x, bán kính y, loại)
XOM = [(10.4975, 107.172, 1400, 1100, 'thi'), (10.486, 107.212, 650, 450, 'xom'), (10.6471, 107.2458, 520, 620, 'thi'), (10.6166, 107.2374, 260, 200, 'lang_cs'),
       (10.6503, 107.3083, 230, 180, 'xom'), (10.699, 107.2455, 380, 300, 'xom'), (10.492, 107.268, 520, 380, 'xom'), (10.529, 107.205, 380, 300, 'xom'),
       (10.532, 107.235, 360, 280, 'xom'), (10.6075, 107.2304, 160, 140, 'xom'), (10.594, 107.1762, 220, 180, 'xom'), (10.5946, 107.225, 160, 120, 'xom'),
       (10.6441, 107.1943, 200, 160, 'xom'), (10.6217, 107.3092, 180, 150, 'xom'), (10.5408, 107.2789, 220, 180, 'xom'), (10.6919, 107.2594, 200, 160, 'xom'),
       (10.577, 107.24, 200, 160, 'xom'), (10.5975, 107.2608, 170, 140, 'xom'), (10.6255, 107.3725, 200, 150, 'xom'), (10.4919, 107.323, 220, 170, 'xom'),
       (10.640, 107.305, 170, 130, 'xom')]   # cuối: xóm La Vân (ƯỚC LƯỢNG)
# đồn điền cao su (đa giác lat/lon) — MINH HOẠ theo nguồn: Bình Ba (đường số 2), Quảng Giao (đông Bình Giã), Xà Bang (bắc)
CAO_SU = [[(10.594, 107.212), (10.594, 107.258), (10.640, 107.262), (10.640, 107.220)],
          [(10.628, 107.296), (10.628, 107.346), (10.676, 107.346), (10.676, 107.300)],
          [(10.676, 107.200), (10.676, 107.272), (10.745, 107.272), (10.745, 107.200)],
          [(10.560, 107.250), (10.560, 107.285), (10.590, 107.285), (10.590, 107.252)]]
CS_GOC = math.radians(4.0)          # hướng hàng cây cao su (so với chính Đông)
CS_HANG, CS_CAY = 7.0, 3.2          # cách hàng, cách cây (m) — xuất cho rieng.js mọc cây đúng hàng
CS_LO = (420.0, 300.0)              # lô cao su (m)
# vùng trống phải giữ (trảng, bãi đáp, đồng trũng): (lat, lon, r, loại)
TRONG = [(10.665, 107.262, 420, 'trang'), (10.640, 107.293, 480, 'trung'), (10.632, 107.313, 260, 'trang'), (10.652, 107.318, 160, 'trang'), (10.6555, 107.2565, 220, 'trang'), (10.664, 107.300, 200, 'trang'), (10.657, 107.296, 70, 'trang'), (10.505, 107.188, 160, 'trang')]
# rừng (đông, đông bắc; MINH HOẠ): hàm theo x, y
def rung_vung(X, Y):
    la = LAT0 + Y / KY; lo = LON0 + X / KX
    a = np.clip((lo - 107.335) / 0.01, 0, 1)
    b = np.clip((la - 10.672) / 0.008, 0, 1) * np.clip((lo - 107.285) / 0.012, 0, 1)
    c = np.clip((la - 10.735) / 0.01, 0, 1) * np.clip((107.21 - lo) / 0.02, 0, 1)
    return np.clip(a + b + c, 0, 1)

def ghep(z, lat0, lon0, half):
    n = 2 ** z; dl = half * 1.05 / KY; dn = half * 1.05 / (111320 * math.cos(math.radians(lat0)))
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

ON = json.load(open(os.path.join(OD, 'osm_nuoc.json')))['elements']
OR = json.load(open(os.path.join(OD, 'osm_duong.json')))['elements']
OP = json.load(open(os.path.join(OD, 'osm_phu.json')))['elements']
HO_MOI = re.compile(r'Hồ|hồ|Đá Đen|Sông Ray|reservoir', re.I)
DUONG_MOI = re.compile(r'cao tốc|Cao tốc|CT\.|ven biển|Võ Nguyên Giáp|tránh|Tránh|Võ Văn Kiệt|Trường Sa|Nguyễn Hữu Cảnh|994', re.I)
# đường giữ cho 1964 (MINH HOẠ): trục QL56 (= Đường số 2), QL55, QL51 (= đường 15), ĐT.991 (Ngãi Giao – Bình Giã), ĐT.996 (Bình Giã – Đá Bạc), các đường tên có "Bình Giã"
DUONG_GIU = lambda t: (t.get('ref') or '') in ('QL.56', 'QL.55', 'QL.51', 'ĐT.991', 'ĐT.996', 'ĐT.765') or 'Bình Giã' in (t.get('name') or '') or 'Ngãi Giao' in (t.get('name') or '')

def phu(X, Y, H, doc, dsong, px, rng_seed):
    """Trọng số các lớp phủ tại toạ độ thế giới X, Y (m). Trả dict lớp → mảng [0..1] (chưa chuẩn hoá) và mảng phụ (u, v cao su, mã lô)."""
    # nhiễu theo toạ độ thế giới — lấy mẫu từ lưới nhiễu chung (giống nhau giữa nền và mảnh, không sọc như tổng sóng sin)
    n_lon = NHIEU(X, Y, 0); n_vua = NHIEU(X, Y, 1); n_nho = NHIEU(X, Y, 2)
    L = {}
    # rừng: vùng rừng + sườn dốc (núi lửa nhỏ, núi Dinh) + mảng rừng thứ sinh rải rác + dải ven suối
    rv = rung_vung(X + 260 * n_vua, Y + 260 * n_lon)                     # ranh vùng rừng lượn theo nhiễu
    rd = np.clip((doc - 5.5) / 4, 0, 1) + np.clip((H - 90) / 60, 0, 1)
    rr = np.clip((n_lon - 0.7) * 2.0, 0, 1)                               # rừng thứ sinh: ít mảng, mảng lớn
    rs = np.clip(1 - (dsong - 50) / 110, 0, 1) * np.clip(0.75 + 0.45 * n_lon, 0, 1)   # rừng ven suối
    tho = rv + rd + rr + rs
    L['rung'] = np.clip((tho - 0.5 + 0.22 * n_nho + 0.12 * n_vua) * 3.5, 0, 1)        # mép rừng răng cưa tự nhiên (nhiễu nhỏ ở mép)
    # cao su: trong đa giác đồn điền, theo lô (vài lô trống / cây non)
    cs = np.zeros_like(X);
    u = X * math.cos(CS_GOC) + Y * math.sin(CS_GOC); v = -X * math.sin(CS_GOC) + Y * math.cos(CS_GOC)
    for poly in CAO_SU:
        P = [XY(la, lo) for la, lo in poly]
        from matplotlib.path import Path as MP
        inside = MP(P).contains_points(np.stack([X.ravel(), Y.ravel()], 1)).reshape(X.shape)
        cs = np.maximum(cs, inside.astype(np.float32))
    # mép đồn điền không thẳng tuyệt đối: lô ngoài cùng ăn lõm theo nhiễu
    lo1, lo2 = np.floor(u / CS_LO[0]), np.floor(v / CS_LO[1])
    hs = lambda a_, b_, k: (np.sin(a_ * 12.9898 + b_ * 78.233 + k * 37.719) * 43758.5453) % 1
    lo_ok = hs(lo1, lo2, 1) > 0.05
    cs = np.where(cs > 0.5, 1.0, 0.0).astype(np.float32)
    duong_lo = ((u % CS_LO[0]) < 7) | ((v % CS_LO[1]) < 6)        # đường lô 6–7 m
    L['caosu'] = cs * lo_ok * ~duong_lo
    L['duonglo'] = cs * duong_lo
    L['caosu_trong'] = cs * ~lo_ok * ~duong_lo                     # lô mới trồng / bỏ trống: cỏ
    # xóm, thị trấn (vườn cây + sân đất), ấp Bình Giã (khung riêng)
    xom = np.zeros_like(X); thi = np.zeros_like(X)
    for la, lo, rx, ry, kieu in XOM:
        cx, cy = XY(la, lo); d = ((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2
        w = np.clip((1.15 - d + 0.35 * n_vua + 0.2 * n_nho) * 3, 0, 1)
        if kieu == 'thi': thi = np.maximum(thi, w)
        else: xom = np.maximum(xom, w)
    cx, cy = AP['c']; ca, sa = math.cos(AP['goc']), math.sin(AP['goc'])
    au = (X - cx) * ca + (Y - cy) * sa; av = -(X - cx) * sa + (Y - cy) * ca
    ap = np.clip((AP['dai'] / 2 - np.abs(au)) / 25, 0, 1) * np.clip((AP['rong'] / 2 - np.abs(av)) / 25, 0, 1)
    L['ap'] = ap
    L['xom'] = np.clip(xom - ap, 0, 1); L['thi'] = np.clip(thi - ap, 0, 1)
    # ruộng: quanh xóm (≤ 2 km), lúa ở chỗ trũng gần suối; rẫy khô chỗ cao
    dxom = np.full_like(X, 1e5)
    for la, lo, rx, ry, kieu in XOM + [(10.64595, 107.28555, 700, 400, 'ap')]:
        cx, cy = XY(la, lo); dxom = np.minimum(dxom, np.hypot((X - cx) * 0.7, (Y - cy) * 0.7) - max(rx, ry) * 0.7)
    gan_xom = np.clip(1 - (dxom - 300) / 1500, 0, 1)
    L['lua'] = gan_xom * np.clip(1 - (dsong - 60) / 400, 0, 1) * np.clip(0.75 + 0.5 * n_vua, 0, 1)
    L['ray'] = gan_xom * np.clip(0.6 + 0.6 * n_vua - 0.3 * n_lon, 0, 1)
    # vùng trống (trảng, đồng trũng, bãi đáp)
    trong = np.zeros_like(X); trung = np.zeros_like(X)
    for la, lo, r, kieu in TRONG:
        cx, cy = XY(la, lo); d = np.hypot(X - cx, Y - cy); w = np.clip((r - d) / (r * 0.35) + 0.2 * n_nho, 0, 1)
        if kieu == 'trung': trung = np.maximum(trung, w)
        else: trong = np.maximum(trong, w)
    L['trong'] = trong; L['trung'] = trung
    L['co'] = np.full_like(X, 0.35) + 0.15 * n_vua                   # trảng cỏ, cây bụi — lớp nền
    # ưu tiên: rừng, cao su bị xóm, ruộng, vùng trống ăn mất
    kho = np.clip(L['ap'] + L['xom'] + L['thi'] + L['trong'] + L['trung'], 0, 1)
    L['caosu'] *= (1 - kho); L['caosu_trong'] *= (1 - kho); L['duonglo'] *= (1 - kho)
    L['rung'] *= (1 - kho) * (1 - cs)
    rlu = np.clip(L['lua'] + L['ray'], 0, 1)
    L['rung'] *= np.clip(1 - rlu * 0.9, 0, 1)
    L['lua'] *= (1 - cs) * (1 - kho * 0.7); L['ray'] *= (1 - cs) * (1 - kho * 0.7)
    return L, dict(u=u, v=v, cs=cs)

CHON = sys.argv[4].split(',') if len(sys.argv) > 4 else list(TANG)
NEN = None; XUAT = {}
for ten, Lc in TANG.items():
    gc.collect()
    N, C, half, R = Lc['N'], Lc['C'], Lc['half'], Lc['R']
    lon0, lat0 = Lc['lon0'], Lc['lat0']
    ox, oy = XY(lat0, lon0)                                       # tâm tầng trong toạ độ thế giới
    k = (np.arange(N) + 0.5) / N * 2 * half - half
    Xl, Yl = np.meshgrid(k, -k)
    LO = lon0 + Xl / KX; LA = lat0 + Yl / KY
    zc, zt = Lc['z']
    H = mau_dem(ghep(zc, lat0, lon0, half), LA, LO)
    if zt != zc: H = np.where(np.isnan(H), mau_dem(ghep(zt, lat0, lon0, half), LA, LO), H)
    H = np.nan_to_num(H, nan=0.0)
    H = np.where(H < -20, np.nan, H); H = np.where(np.isnan(H), np.nanmedian(H), H)      # ô DEM lỗi (−1 272 m)
    H = gaussian_filter(median_filter(H, 3), 1.0) if ten != 'nen' else gaussian_filter(H, 0.8)
    Pt = lambda g, S: [((lo - lon0) * KX / (2 * half) * S + S / 2, -(la - lat0) * KY / (2 * half) * S + S / 2) for lo, la in g]
    px = 2 * half / N
    # ---- biển (chỉ tầng nền): thấp ≤ 0,6 m nối mép nam
    bien = np.zeros((N, N), bool)
    if ten == 'nen':
        thap = H <= 0.8; lab, nl = label(thap)
        if nl:
            canh = set(np.unique(np.concatenate([lab[-1, :], lab[:, 0], lab[:, -1]]))) - {0}; sz = np.bincount(lab.ravel())
            for c in canh:
                if sz[c] > N * 4: bien |= lab == c
        bien = binary_fill_holes(bien) & thap | bien
    # ---- sông, suối (hồ thủy điện, hồ chứa làm sau 1964 bỏ)
    nuoc = Image.new('L', (N, N), 0); dn = ImageDraw.Draw(nuoc)
    SONG = []
    for e in ON:
        t = e.get('tags', {}); nm = t.get('name') or ''
        if t.get('natural') == 'water' and e['type'] in ('way', 'relation'):
            if t.get('water') in ('reservoir', 'pond', 'basin', 'wastewater', 'fishpond', 'lake') or HO_MOI.search(nm) and t.get('water') != 'river': continue
            for g, o in rings_of(e): dn.polygon(Pt(g, N), fill=255 if o else 0)
        w = t.get('waterway')
        if e['type'] == 'way' and w in ('river', 'canal', 'stream') and e.get('geometry'):
            if w == 'canal': continue
            rong = {'river': 30, 'stream': 5}[w]
            g = [(p['lon'], p['lat']) for p in e['geometry']]; SONG.append((g, rong))
            dn.line(Pt(g, N), fill=255, width=max(1, round(rong / px)))
    song = (np.array(nuoc) > 127) & ~bien
    dbien = distance_transform_edt(~bien) * px if bien.any() else np.full((N, N), 1e7)
    dtrong = distance_transform_edt(bien) * px
    H = np.where(bien, np.minimum(-1.5 - dtrong * 0.004, -1.2).clip(-40, None), H)
    bo = gaussian_filter(np.where(song, np.nan_to_num(H), 0), 2) / np.maximum(gaussian_filter(song.astype(float), 2), 1e-3)
    H = np.where(song, np.minimum(H, bo) - 1.6, H)
    dat = ~bien
    H = np.where(dat & ~song, np.maximum(H, 0.7 + np.clip(dbien / 400, 0, 1) * 0.6), H)
    nuocM = bien | song
    hmin, hmax = float(H.min()), float(H.max())
    q = np.round((H - hmin) / (hmax - hmin) * 65535).astype(np.uint32)
    hp = np.stack([(q >> 8).astype(np.uint8), (q & 255).astype(np.uint8), (nuocM * 255).astype(np.uint8)], -1)
    ra = os.path.join(GOI, Lc['ra']); os.makedirs(ra, exist_ok=True)
    if ten in CHON: Image.fromarray(hp).save(f'{ra}/height.png', optimize=True)
    # ================= ẢNH MÀU — kiểu Điện Biên Phủ: mảng lớn, mép mềm, đổ bóng nhẹ
    pc = 2 * half / C
    kc = (np.arange(C) + 0.5) * pc - half
    Xc, Yc = np.meshgrid(kc.astype(np.float32), -kc.astype(np.float32)); Xw = Xc + ox; Yw = Yc + oy    # toạ độ thế giới
    Hc = np.array(Image.fromarray(H.astype(np.float32)).resize((C, C), Image.BICUBIC))
    gy, gx = np.gradient(Hc * (1.8 if ten == 'nen' else 1.6), pc); sl = np.arctan(np.hypot(gx, gy)); asp = np.arctan2(-gx, gy)
    sh = np.clip(np.sin(np.radians(42)) * np.cos(sl) + np.cos(np.radians(42)) * np.sin(sl) * np.cos(np.radians(315) - asp), 0, 1)
    doc = np.degrees(np.arctan(np.hypot(*np.gradient(gaussian_filter(Hc, 2), pc))))
    songC = np.array(Image.fromarray((song * 255).astype(np.uint8)).resize((C, C), Image.BILINEAR)) > 127
    bienC = np.array(Image.fromarray((bien * 255).astype(np.uint8)).resize((C, C), Image.BILINEAR)) > 127
    # khoảng cách tới suối (vẽ suối theo vectơ ở độ phân giải ảnh màu)
    sm = Image.new('L', (C, C), 0); ds_ = ImageDraw.Draw(sm)
    for g, rong in SONG: ds_.line(Pt(g, C), fill=255, width=max(1, round(rong / pc)))
    songV = (np.array(sm) > 127) & ~bienC
    dsong = distance_transform_edt(~songV) * pc
    if ten in CHON or ten == 'nen':
        Lw, AUX = phu(Xw, Yw, Hc, doc, dsong, pc, 7)
        if ten == 'nen': Lw['caosu'] = Lw['caosu'] + Lw['duonglo']; Lw['duonglo'] = Lw['duonglo'] * 0
        # làm mềm mép các lớp (σ ~ 8 m ở mảnh, ~ 12 m ở nền) — mép rừng, mép ruộng không gãy pixel
        sg = max(1.0, (12 if ten == 'nen' else 7) / pc)
        for k_ in ('rung', 'lua', 'ray', 'xom', 'thi', 'trong', 'trung'): Lw[k_] = gaussian_filter(Lw[k_], sg)
        Lw['caosu'] = gaussian_filter(Lw['caosu'], max(0.6, 2.5 / pc)); Lw['caosu_trong'] = gaussian_filter(Lw['caosu_trong'], max(0.6, 3 / pc))
        # tăng tương phản trọng số (mảng lớn rõ ràng, mép 15–40 m)
        for k_ in ('rung', 'lua', 'ray'): Lw[k_] = np.clip((Lw[k_] - 0.35) * 2.4, 0, 1)
        # bảng màu (sRGB) — mùa khô tháng 12 miền Đông Nam Bộ
        PAL = dict(co=(136, 134, 84), rung=(46, 70, 32), caosu=(50, 74, 40), caosu_trong=(96, 112, 62), duonglo=(150, 98, 66),
                   lua=(178, 160, 100), ray=(148, 132, 90), trong=(146, 142, 88), trung=(104, 122, 78), xom=(76, 96, 54), thi=(140, 118, 96), ap=(138, 112, 84))
        rng = np.random.default_rng(11)
        nz = gaussian_filter(rng.standard_normal((C, C)).astype(np.float32), max(0.8, 1.8 / pc)); nz /= nz.std() + 1e-9      # hạt nhỏ
        nzm = gaussian_filter(rng.standard_normal((C, C)).astype(np.float32), max(1.0, 22 / pc)); nzm /= nzm.std() + 1e-9   # mảng vừa
        img = np.zeros((C, C, 3), np.float32)   # chồng lớp theo thứ tự (alpha): lớp sau phủ lên lớp trước
        thu_tu = ['co', 'trong', 'trung', 'ray', 'lua', 'caosu_trong', 'duonglo', 'caosu', 'rung', 'xom', 'thi', 'ap']
        for k_ in thu_tu:
            w = Lw[k_].astype(np.float32); w = np.clip(w, 0, 1)
            col = np.array(PAL[k_], np.float32)[None, None] * (1 + 0.05 * nzm[..., None])
            if k_ == 'rung':   # tán rừng: khối tán lồi lõm + bóng giữa các tán
                tan = gaussian_filter(rng.standard_normal((C, C)).astype(np.float32), max(0.7, 3.2 / pc)); tan /= tan.std() + 1e-9
                col = col * (0.82 + 0.16 * np.clip(tan, -2, 2)[..., None])
            if k_ == 'caosu' and ten != 'nen':  # hàng cao su: tán liền theo hàng, khe tối giữa hai hàng (nhìn rõ khi máy quay xuống thấp)
                vv = AUX['v'] if False else (-Xw * math.sin(CS_GOC) + Yw * math.cos(CS_GOC))
                hang = 0.5 + 0.5 * np.cos(vv / CS_HANG * 6.2832)
                col = col * (0.66 + 0.40 * hang[..., None]) * (0.94 + 0.06 * nz[..., None])
            if k_ in ('lua', 'ray'):  # thửa ruộng: ô lớn, bờ mờ, sắc độ khác nhau từng thửa (không lát ô nhiễu)
                g0 = 0.15; uu = Xw * math.cos(g0) + Yw * math.sin(g0); vv = -Xw * math.sin(g0) + Yw * math.cos(g0)
                o1, o2 = np.floor(uu / (130 if k_ == 'lua' else 170)), np.floor(vv / (95 if k_ == 'lua' else 120))
                hh = (np.sin(o1 * 12.9898 + o2 * 78.233 + (3 if k_ == 'lua' else 5) * 37.719) * 43758.5453) % 1
                col = col * (0.9 + 0.16 * hh[..., None])
                if k_ == 'ray': col = col * (1 - 0.55 * (hh > 0.85)[..., None]) + np.array([146, 104, 74], np.float32) * 0.55 * (hh > 0.85)[..., None]   # rẫy mới cày đất đỏ
                bo_r = ((uu % (130 if k_ == 'lua' else 170)) < max(1.2, pc * 0.8)) | ((vv % (95 if k_ == 'lua' else 120)) < max(1.2, pc * 0.8))
                if ten != 'nen': col = np.where(bo_r[..., None], col * 0.86, col)
            if k_ == 'ap':     # ấp: sân đất xen vườn cây ăn trái, rau màu (không để cả ấp một màu đất)
                vu = np.clip(nzm * 0.6 + nz * 0.5 + 0.2, 0, 1)[..., None]; col = col * (1 - 0.6 * vu) + np.array([88, 104, 58], np.float32) * 0.6 * vu
            if k_ == 'xom':    # xóm Nam Bộ: vườn cây xanh đậm lẫn sân đất
                col = col * (1 - 0.45 * np.clip(nz[..., None] - 0.6, 0, 1)) + np.array([150, 114, 84], np.float32) * 0.45 * np.clip(nz[..., None] - 0.6, 0, 1)
            if k_ == 'co': w = np.ones_like(w)
            img = img * (1 - w[..., None]) + col * w[..., None]
        # ấp chiến lược Bình Giã (ƯỚC LƯỢNG): đường ngõ ô bàn cờ, hào + bờ đất + rào quanh ấp
        cx, cy = AP['c']; ca, sa = math.cos(AP['goc']), math.sin(AP['goc'])
        au = (Xw - cx) * ca + (Yw - cy) * sa; av = -(Xw - cx) * sa + (Yw - cy) * ca
        trong_ap = (np.abs(au) < AP['dai'] / 2 - 12) & (np.abs(av) < AP['rong'] / 2 - 12)
        ngo = trong_ap & ((np.abs(((av + 70) % 140) - 70) < 3.0) | (np.abs(((au + 1e4) % 90) - 45) < 2.2))
        img[ngo] = img[ngo] * 0.3 + np.array([164, 116, 82], np.float32) * 0.7
        bien_ap = np.maximum(np.abs(au) - AP['dai'] / 2, np.abs(av) - AP['rong'] / 2)
        hao_ = np.abs(bien_ap - 4) < 2.2; bo_ = np.abs(bien_ap - 9) < 2.5
        img[bo_] = img[bo_] * 0.35 + np.array([150, 100, 70], np.float32) * 0.65; img[hao_] = img[hao_] * 0.4 + np.array([70, 70, 52], np.float32) * 0.6
        del au, av, trong_ap, ngo, bien_ap, hao_, bo_
        # dải chuyển tiếp ô liu quanh mép rừng (như Điện Biên Phủ)
        mepR = np.clip(gaussian_filter(Lw['rung'], max(1.0, 30 / pc)) - Lw['rung'], 0, 1) * 1.2
        img = img * (1 - mepR[..., None] * 0.5) + np.array([108, 112, 66], np.float32) * mepR[..., None] * 0.5
        # ===== BÓNG NƯỚNG SẴN (AO): (1) chỗ trũng cục bộ tối hơn; (2) bóng tán cây đổ xuống đất ngoài mép rừng, cao su, vườn (nắng chếch tây bắc);
        # (3) lòng tán rừng tối hơn mép tán. Card đồ hoạ không phải tính bóng lúc chạy.
        tru = Hc - gaussian_filter(Hc, max(1.0, 40 / pc)); img = img * (1 + np.clip(tru * 0.012, -0.12, 0.05))[..., None]
        tanM = np.clip(Lw['rung'] + Lw['caosu'] * 0.9 + Lw['xom'] * 0.55 + Lw['thi'] * 0.3, 0, 1)
        off = max(1, round(11 / pc)); bong = np.roll(np.roll(gaussian_filter(tanM, max(0.8, 4 / pc)), off, 0), off, 1)
        img = img * (1 - 0.32 * np.clip(bong - tanM, 0, 1))[..., None]
        long_ = gaussian_filter(tanM, max(1.0, 14 / pc)); img = img * (1 - 0.14 * np.clip(long_ - 0.55, 0, 1) * tanM)[..., None]
        del tru, tanM, bong, long_
        # đổ bóng địa hình nhẹ + tối dần ở thung suối
        img = img * (0.80 + 0.26 * sh[..., None])
        img = img * (1 - 0.10 * np.clip(1 - dsong / 40, 0, 1)[..., None])
        img[songC | songV] = [74, 92, 80]
        # rừng ngập mặn ven biển (OSM wetland, chỉ tầng nền)
        if ten == 'nen':
            wm = Image.new('L', (C, C), 0); dw = ImageDraw.Draw(wm)
            for e in OP:
                t = e.get('tags', {})
                if t.get('natural') == 'wetland':
                    for g, o in rings_of(e): dw.polygon(Pt(g, C), fill=255 if o else 0)
            wmk = gaussian_filter((np.array(wm) > 127).astype(np.float32), 2)
            img = img * (1 - wmk[..., None]) + np.array([62, 82, 62], np.float32) * wmk[..., None]
        img[bienC] = [52, 84, 100]
        im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
        # đường năm 1964: đất đỏ (laterit) — QL56 (Đường số 2) cũng là đường đất (lời dẫn Hồi 5)
        KIEU = {'trunk': (9, (170, 108, 72)), 'primary': (9, (170, 108, 72)), 'secondary': (8, (168, 108, 72)), 'tertiary': (7, (166, 108, 74)), 'unclassified': (4.5, (160, 108, 76)), 'track': (3.5, (156, 110, 80))}
        DUONG = []
        for hw in ['track', 'unclassified', 'tertiary', 'secondary', 'primary', 'trunk']:
            rong, mau = KIEU[hw]
            for e in OR:
                t = e.get('tags', {})
                if t.get('highway') != hw or not e.get('geometry'): continue
                nm = (t.get('name') or '') + ' ' + (t.get('ref') or '')
                if DUONG_MOI.search(nm): continue
                g = [(p['lon'], p['lat']) for p in e['geometry']]
                if hw in ('trunk', 'primary', 'secondary', 'tertiary') and not DUONG_GIU(t):
                    if e['id'] % 3: continue                       # đường liên xã hôm nay: giữ một phần ba (MINH HOẠ)
                    rong, mau = KIEU['unclassified']
                if hw in ('unclassified', 'track'):
                    if ten == 'nen' or e['id'] % 4: continue      # đường đất nhỏ: thưa
                DUONG.append((g, rong)); w_ = max(1, round(rong / pc))
                d.line(Pt(g, C), fill=tuple(int(c * 0.82) for c in mau), width=w_ + max(1, round(2.5 / pc)))   # lề đường sậm
                d.line(Pt(g, C), fill=mau, width=w_)
                rong, mau = KIEU[hw]
        a = np.array(im).astype(np.float32)
        # vệt bánh xe, ổ gà trên đường đất (hạt nhỏ)
        a = a * (1 + 0.035 * nz[..., None])
        if ten != 'nen':
            # mép mảnh hoà vào màu tầng nền (dải 1,2 km)
            bx = ((Xw - 0) + NEN['half']) / (2 * NEN['half']) * NEN['C'] - 0.5; by = (-(Yw - 0) + NEN['half']) / (2 * NEN['half']) * NEN['C'] - 0.5
            nenc = np.stack([map_coordinates(NEN['a'][..., j].astype(np.float32), [by, bx], order=1) for j in range(3)], -1)
            wb = np.clip((np.hypot(Xc, Yc) - (R - 1200)) / 1200, 0, 1); wb = wb * wb * (3 - 2 * wb)
            a = a * (1 - wb[..., None]) + nenc * wb[..., None]; del nenc, bx, by
        a = a.clip(0, 255).astype(np.uint8)
        if ten == 'nen': NEN = dict(a=a.copy(), half=half, C=C)
        if ten in CHON:
            # LOD ảnh: color.jpg 2048 (tải trước, nhẹ) + color_full.png 4096 (nén thành color.ktx2 bằng nen_ktx2.mjs, tải sau)
            Image.fromarray(a).resize((2048, 2048), Image.LANCZOS).save(f'{ra}/color.jpg', quality=88, optimize=True, progressive=True)
            os.makedirs(os.path.join(GOI, '..', 'ktx2_nguon'), exist_ok=True); Image.fromarray(a).save(os.path.join(GOI, '..', 'ktx2_nguon', ten + '.png'))
            # bản đồ lớp phủ cho cây 3D (N2 × N2): 1 rừng, 2 cao su, 3 vườn xóm, 4 cây bụi thưa, 5 ruộng/trống (không cây), 6 nước, 7 đường, 8 trong ấp
            if ten != 'nen':
                N2 = 1024; f_ = C // N2
                lay = lambda A_: A_.reshape(N2, f_, N2, f_).mean((1, 3))
                M = np.full((N2, N2), 4, np.uint8)
                M[lay(Lw['lua'] + Lw['ray'] + Lw['trong'] + Lw['trung'] + Lw['caosu_trong']) > 0.5] = 5
                M[lay(Lw['rung']) > 0.5] = 1; M[lay(Lw['caosu']) > 0.55] = 2; M[lay(Lw['xom'] + Lw['thi']) > 0.5] = 3; M[lay(Lw['ap']) > 0.5] = 8
                M[lay((songC | songV).astype(np.float32)) > 0.3] = 6
                mk = Image.new('L', (N2, N2), 0); dm = ImageDraw.Draw(mk)
                for g, rong in DUONG: dm.line(Pt(g, N2), fill=255, width=max(1, round((rong + 6) / (2 * half / N2))))
                M[np.array(mk) > 127] = 7
                Image.fromarray(M).save(f'{ra}/phu.png', optimize=True)
                # mặt nạ đường (N×N) như Tây Nguyên: cây không mọc trên đường
                mk = Image.new('L', (N, N), 0); dm = ImageDraw.Draw(mk)
                for g, rong in DUONG: dm.line(Pt(g, N), fill=255, width=max(1, round((rong + 8) / px)))
                M_ = np.array(mk) > 127; rle = []
                for row in M_:
                    dd = np.diff(np.concatenate([[0], row.astype(np.int8), [0]])); st = np.where(dd == 1)[0]; en = np.where(dd == -1)[0]
                    rle.append([int(v) for p_ in zip(st, en - st) for v in p_])
                json.dump({'n': N, 'half': half, 'rle': rle}, open(f'{ra}/matna.json', 'w'), separators=(',', ':'))
        del img, a, Lw, AUX; gc.collect()
    places = []
    for e in ON:
        t = e.get('tags', {})
        if e['type'] == 'node' and t.get('place') in ('town', 'village') and re.search(r'[A-Za-zÀ-ỹ]', t.get('name') or ''):
            x = (e['lon'] - lon0) * KX; y = (e['lat'] - lat0) * KY
            if x * x + y * y < R * R: places.append([t['place'], t.get('name:vi') or t.get('name'), round(x), round(y)])
    meta = dict(lat0=lat0, lon0=lon0, R=R, half=half, N=N, hmin=round(hmin, 2), hmax=round(hmax, 2), places=places if ten == 'nen' else [],
                caoSu=dict(goc=round(CS_GOC, 5), hang=CS_HANG, cay=CS_CAY, lo=CS_LO),
                ap=dict(lat=10.64595, lon=107.28555, dai=AP['dai'], rong=AP['rong'], goc=round(AP['goc'], 5)),
                ghiChu='Toạ độ m: x Đông, y Bắc (Blender). Độ cao thật (chưa phóng đại). Lớp phủ năm 1964 (rừng, đồn điền cao su, ruộng, xóm, khung ấp chiến lược) là MINH HOẠ, '
                       'không theo bản đồ thực phủ 1964; đường: chỉ giữ trục chính hôm nay trùng hướng đường năm 1964 (QL56 = Đường số 2, ĐT.991, ĐT.996) và một phần đường nhỏ. '
                       'Bỏ hồ thủy điện, hồ chứa (Đá Đen, Sông Ray). Nhãn places là tên hiện nay.',
                nguon='DEM: AWS Terrain Tiles (Terrarium); sông, đường, điểm dân cư: © OpenStreetMap contributors (ODbL), tải 03/12/2026')
    if ten in CHON: json.dump(meta, open(f'{ra}/meta.json', 'w'), ensure_ascii=False)
    print(ten, 'hmin %.1f hmax %.1f' % (hmin, hmax), 'bien %.1f%%' % (bien.mean() * 100), 'song %.2f%%' % (song.mean() * 100))
