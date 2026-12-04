"""Dựng terrain/ cho sa bàn Trận Ấp Bắc 1963 (bộ máy 2.2: meta.json, height.png [R·256+G = độ cao 16 bit, B = nước], color.jpg)
+ một MẢNH CHI TIẾT terrain/vung/ap-bac/ (Ấp Bắc – Tân Thới, R 3,2 km) ghép như Bình Giã (vung_*.js trong rieng.js).

python3 dung_dia_hinh_ab.py <dem_tiles.json> <thư mục osm_*.json> <thư mục gói>

Đồng bằng sông Cửu Long, đầu mùa khô (tháng 1): ruộng lúa chín / đã gặt xen ruộng còn nước, kênh rạch dày, xóm ấp là dải vườn
(dừa, tre, chuối, cây ăn trái) men theo bờ kênh rạch. Đất cao 0,6 – 2 m, nên độ cao lấy DEM rồi nén cho mịn (không có đồi).
Kênh rạch: © OpenStreetMap contributors (ODbL), tải 04/12/2026 qua máy anh Thắng — mạng kênh HÔM NAY (có kênh đào sau 1963; chưa lọc theo bản đồ 1963).
Vị trí ấp Bắc, Tân Thới, Tân Hội, bãi đổ quân: ƯỚC LƯỢNG theo bản đồ sơ đồ anh Thắng gửi + toạ độ khu di tích (Wikipedia 10,4363 B · 106,1905 Đ).
DEM: AWS Terrain Tiles (Terrarium) z12 / z14."""
import json, math, sys, os, io, base64, re, gc
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, distance_transform_edt, map_coordinates

T = json.load(open(sys.argv[1])); OD = sys.argv[2]; GOI = sys.argv[3]
LAT0, LON0 = 10.4363, 106.1905                        # tâm: khu di tích Ấp Bắc
KX = 111320.0 * math.cos(math.radians(LAT0)); KY = 110574.0
TANG = {
    'nen': dict(lat0=LAT0, lon0=LON0, R=6000.0, half=6300.0, N=1024, C=4096, ra='terrain', z=(14, 12)),
    'ap-bac': dict(lat0=LAT0 + 400 / KY, lon0=LON0 - 300 / KX, R=3000.0, half=3100.0, N=1024, C=4096, ra='terrain/vung/ap-bac', z=(14, 12)),
}
XY = lambda la, lo: ((lo - LON0) * KX, (la - LAT0) * KY)
LLm = lambda x, y: (LAT0 + y / KY, LON0 + x / KX)

_GN = 1700; _GP = 8.0; _G0 = -_GN * _GP / 2
_r = np.random.default_rng(1963)
_NG = []
for sg in (40, 12, 3.0):
    a_ = gaussian_filter(_r.standard_normal((_GN, _GN)).astype(np.float32), sg, mode='wrap'); _NG.append(a_ / (a_.std() + 1e-9))
def NHIEU(X, Y, k):
    gx = (X - _G0) / _GP; gy = (Y - _G0) / _GP
    return map_coordinates(_NG[k], [gy.ravel(), gx.ravel()], order=1, mode='wrap').reshape(X.shape).astype(np.float32)

# ---------------------------------------------------------------- dữ liệu 1963 (ƯỚC LƯỢNG / MINH HOẠ), toạ độ m (x Đông, y Bắc) quanh tâm
# xóm: dải vườn dọc đường gấp khúc (điểm, nửa bề rộng m)
XOM = {
    'ap-bac':  ([(-760, -70), (-420, -95), (-120, -80), (220, -40), (560, -20), (900, 10)], 95),
    'tan-thoi': ([(-1750, 1120), (-1350, 1190), (-950, 1250), (-560, 1290), (-250, 1330)], 85),
    'tan-hoi': ([(-1500, -1880), (-700, -1940), (200, -1960), (1100, -1900)], 70),
    'xom-tram': ([(1700, -700), (2100, -650), (2550, -560)], 70),
    'nhi-binh': ([(1900, 700), (2300, 760), (2700, 850)], 65),
    'hoi-dong-vang': ([(1100, 1700), (1450, 1800), (1800, 1900)], 60),
    'my-thanh': ([(-2600, 2500), (-2200, 2600), (-1800, 2650)], 70),
    'my-phuoc': ([(-300, 4050), (300, 4080), (900, 4150), (1400, 4250)], 150),
}
# rạch tự nhiên chạy giữa ấp (nếu OSM không có): MINH HOẠ
RACH = [[(-900, -60), (-420, -82), (-120, -66), (220, -28), (560, -8), (1000, 20)],
        [(-1900, 1110), (-1350, 1180), (-950, 1238), (-560, 1278), (-150, 1320)]]
# vùng trống: bãi đổ quân, đồng trống trước ấp (không cây)
TRONG = [(-800, 2550, 260), (-1150, 250, 260), (-2000, 1500, 380), (-650, -650, 300)]

def mau_dem(z, lat0, lon0, half, LA, LO):
    n = 2 ** z; dl = half * 1.05 / KY; dn = half * 1.05 / KX
    tx = lambda lo: int((lo + 180) / 360 * n); ty = lambda la: int((1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n)
    x0, x1, y0, y1 = tx(lon0 - dn), tx(lon0 + dn), ty(lat0 + dl), ty(lat0 - dl)
    A = np.full(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.nan, np.float32)
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            k = f'{z}/{x}/{y}'
            if k not in T: continue
            im = np.array(Image.open(io.BytesIO(base64.b64decode(T[k]))).convert('RGB')).astype(np.float32)
            A[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = im[..., 0] * 256 + im[..., 1] + im[..., 2] / 256 - 32768
    X = ((LO + 180) / 360 * n - x0) * 256 - 0.5; Y = ((1 - np.arcsinh(np.tan(np.radians(LA))) / np.pi) / 2 * n - y0) * 256 - 0.5
    return map_coordinates(np.nan_to_num(A, nan=1.0), [Y.clip(0, A.shape[0] - 1), X.clip(0, A.shape[1] - 1)], order=1)

def doc_osm(ten):
    f = os.path.join(OD, ten + '.json')
    return json.load(open(f))['elements'] if os.path.exists(f) else []
ON, OR, OP = doc_osm('osm_nuoc'), doc_osm('osm_duong'), doc_osm('osm_phu')
SONG = []   # (điểm [(x, y)], rộng m)
for e in ON:
    t = e.get('tags', {}); w = t.get('waterway')
    if e['type'] == 'way' and w in ('river', 'canal', 'stream', 'ditch', 'drain') and e.get('geometry'):
        rong = {'river': 32, 'canal': 16, 'stream': 7, 'ditch': 4, 'drain': 3}[w]
        nm = t.get('name') or ''
        if re.search(r'Nguyễn Văn Tiếp|Xáng', nm): rong = 34
        SONG.append(([XY(p['lat'], p['lon']) for p in e['geometry']], rong, nm))
for pts in RACH: SONG.append((pts, 9, 'rạch (MINH HOẠ)'))
DUONG = []  # đường đất 1963: chỉ đường nhỏ (lộ đất, bờ kênh) — bỏ quốc lộ, tỉnh lộ nhựa hôm nay
for e in OR:
    t = e.get('tags', {}); hw = t.get('highway')
    if e['type'] != 'way' or not e.get('geometry'): continue
    if hw in ('track', 'unclassified', 'path') and e['id'] % 2 == 0:
        DUONG.append(([XY(p['lat'], p['lon']) for p in e['geometry']], 3.5 if hw in ('track', 'path') else 5))
DUONG.append(([(-2600, -1900), (-1500, -1880), (-700, -1940), (200, -1960), (1100, -1900), (2600, -1820)], 6))   # Lộ đất Tân Hội (MINH HOẠ)
DUONG.append(([(300, -1950), (320, -1200), (300, -500), (240, -60)], 3.5))                                            # bờ đi từ lộ vào Ấp Bắc (MINH HOẠ)

def ve_lop(S, half, ox, oy, items, mode):
    """vẽ đường gấp khúc (toạ độ thế giới) lên ảnh S×S của tầng (tâm ox, oy)"""
    im = Image.new('L', (S, S), 0); d = ImageDraw.Draw(im); px = 2 * half / S
    for pts, rong in items:
        P = [((x - ox + half) / px, (half - (y - oy)) / px) for x, y in pts]
        d.line(P, fill=255, width=max(1, round(rong / px)))
    return np.array(im) > 127

NEN = None
for ten, Lc in TANG.items():
    gc.collect()
    N, C, half, R = Lc['N'], Lc['C'], Lc['half'], Lc['R']
    ox, oy = XY(Lc['lat0'], Lc['lon0'])
    k = (np.arange(N) + 0.5) / N * 2 * half - half
    Xl, Yl = np.meshgrid(k + ox, -k + oy)
    LA, LO = LAT0 + Yl / KY, LON0 + Xl / KX
    H = mau_dem(Lc['z'][1], Lc['lat0'], Lc['lon0'], half, LA, LO)
    H = np.where((H < -5) | (H > 30), np.nan, H); H = np.where(np.isnan(H), np.nanmedian(H), H)
    H = gaussian_filter(H, 6)                              # đồng bằng phẳng: DEM (nhiễu nhà cửa, cây) làm mịn mạnh
    H = 1.3 + (H - np.median(H)) * 0.35 + 0.25 * NHIEU(Xl, Yl, 0)
    px = 2 * half / N
    song = ve_lop(N, half, ox, oy, [(p, r) for p, r, _ in SONG], 'song')
    dsong = distance_transform_edt(~song) * px
    H = np.where(song, -1.2, H - 0.5 * np.clip(1 - dsong / 12, 0, 1))      # lòng kênh dưới mực nước (0,3 m), bờ thoải
    H = np.where(~song, np.maximum(H, 0.75), H)
    hmin, hmax = float(H.min()), float(H.max())
    q = np.round((H - hmin) / (hmax - hmin) * 65535).astype(np.uint32)
    hp = np.stack([(q >> 8).astype(np.uint8), (q & 255).astype(np.uint8), (song * 255).astype(np.uint8)], -1)
    ra = os.path.join(GOI, Lc['ra']); os.makedirs(ra, exist_ok=True)
    Image.fromarray(hp).save(f'{ra}/height.png', optimize=True)
    # ================= ẢNH MÀU
    pc = 2 * half / C
    kc = (np.arange(C) + 0.5) * pc - half
    Xc, Yc = np.meshgrid(kc.astype(np.float32), -kc.astype(np.float32)); Xw = Xc + ox; Yw = Yc + oy
    songC = ve_lop(C, half, ox, oy, [(p, r) for p, r, _ in SONG], 'song')
    dsC = distance_transform_edt(~songC) * pc
    duongC = ve_lop(C, half, ox, oy, DUONG, 'duong')
    n_lon, n_vua, n_nho = NHIEU(Xw, Yw, 0), NHIEU(Xw, Yw, 1), NHIEU(Xw, Yw, 2)
    # xóm: dải vườn dọc đường gấp khúc + vườn rải rác ven kênh rạch (đoạn có nhà, theo nhiễu)
    xom = np.zeros((C, C), np.float32)
    for nm, (pts, r) in XOM.items():
        m = ve_lop(C, half, ox, oy, [(pts, 2 * r)], 'x')
        dm = distance_transform_edt(~m) * pc
        xom = np.maximum(xom, np.clip(1 - (dm - 10 * n_vua - 8 * n_nho) / 14, 0, 1))
    ven = np.clip(1 - (dsC - 16 - 12 * n_vua - 6 * n_nho) / 10, 0, 1) * np.clip((n_lon + 0.5 * n_vua - 0.05) * 3, 0, 1)
    xom = np.maximum(xom, ven.astype(np.float32))
    for x0_, y0_, r_ in TRONG:
        d_ = np.hypot(Xw - x0_, Yw - y0_); xom *= np.clip((d_ - r_ * 0.8) / (r_ * 0.3), 0, 1)
    xom[songC] = 0
    # ruộng: thửa 40–90 m theo hướng kênh gần nhất (đơn giản: hai họ hướng), màu theo mùa: lúa chín vàng, rạ đã gặt, ruộng nước
    g0 = 0.12; uu = Xw * math.cos(g0) + Yw * math.sin(g0); vv = -Xw * math.sin(g0) + Yw * math.cos(g0)
    o1, o2 = np.floor(uu / 70), np.floor(vv / 48)
    hh = (np.sin(o1 * 12.9898 + o2 * 78.233) * 43758.5453) % 1
    hh2 = (np.sin(o1 * 39.3468 + o2 * 11.135) * 24634.6345) % 1
    chin = np.array([174, 158, 86], np.float32); xanh = np.array([120, 138, 66], np.float32); ra_ = np.array([156, 134, 92], np.float32); nuoc_r = np.array([108, 124, 100], np.float32)
    # mùa: MẢNG LỚN liền (nhiễu tần thấp), không lát ô nhiễu — mỗi thửa chỉ lệch sắc độ ±5 %
    z_ = n_lon * 0.75 + n_vua * 0.35
    wc = np.clip((z_ - 0.05) * 2.2, 0, 1); wn = np.clip((-z_ - 0.9) * 2.2, 0, 1); wx = np.clip((-z_ - 0.1) * 2.2, 0, 1) * (1 - wn)
    col = ra_[None, None] * (1 - wc - wx - wn)[..., None].clip(0, 1) + chin * wc[..., None] + xanh * wx[..., None] + nuoc_r * wn[..., None]
    col = col * (0.95 + 0.1 * hh2[..., None]) * (1 + 0.035 * n_nho[..., None])
    img = col.astype(np.float32)
    bo = ((uu % 70) < 1.6) | ((vv % 48) < 1.6)
    img = np.where(bo[..., None], img * 0.78 + np.array([92, 100, 54], np.float32) * 0.22, img)          # bờ ruộng cỏ
    # vườn xóm: tán dừa, tre xanh đậm lồi lõm + bóng
    tan = gaussian_filter(np.random.default_rng(5).standard_normal((C, C)).astype(np.float32), max(0.7, 3.0 / pc)); tan /= tan.std() + 1e-9
    vuon = np.array([52, 80, 36], np.float32)[None, None] * (0.8 + 0.18 * np.clip(tan, -2, 2)[..., None])
    xs = gaussian_filter(xom, max(1.0, 4 / pc))
    img = img * (1 - xs[..., None]) + vuon * xs[..., None]
    off = max(1, round(9 / pc)); bong = np.roll(np.roll(xs, off, 0), off, 1)
    img = img * (1 - 0.3 * np.clip(bong - xs, 0, 1))[..., None]
    # bãi trống trước ấp: ruộng khô cỏ
    for x0_, y0_, r_ in TRONG:
        d_ = np.hypot(Xw - x0_, Yw - y0_); w_ = np.clip((r_ - d_) / (r_ * 0.4), 0, 1)[..., None] * 0.35
        img = img * (1 - w_) + np.array([150, 138, 90], np.float32) * w_
    # bờ kênh cỏ, nước kênh đục phù sa
    bk = np.clip(1 - dsC / 6, 0, 1)[..., None] * 0.5
    img = img * (1 - bk) + np.array([88, 108, 56], np.float32) * bk
    img[songC] = [82, 94, 74]
    img[duongC] = img[duongC] * 0.3 + np.array([168, 140, 104], np.float32) * 0.7
    a = img
    if ten != 'nen':
        bx = (Xw + NEN['half']) / (2 * NEN['half']) * NEN['C'] - 0.5; by = (-Yw + NEN['half']) / (2 * NEN['half']) * NEN['C'] - 0.5
        nenc = np.stack([map_coordinates(NEN['a'][..., j].astype(np.float32), [by, bx], order=1) for j in range(3)], -1)
        wb = np.clip((np.hypot(Xc, Yc) - (R - 600)) / 600, 0, 1); wb = wb * wb * (3 - 2 * wb)
        a = a * (1 - wb[..., None]) + nenc * wb[..., None]; del nenc
    a = a.clip(0, 255).astype(np.uint8)
    if ten == 'nen': NEN = dict(a=a.copy(), half=half, C=C)
    Image.fromarray(a).resize((2048, 2048), Image.LANCZOS).save(f'{ra}/color.jpg', quality=88, optimize=True, progressive=True)
    os.makedirs('/tmp/ktx2_nguon_ab', exist_ok=True); Image.fromarray(a).save(f'/tmp/ktx2_nguon_ab/{ten}.png')   # ảnh gốc 4096 cho nen_ktx2.mjs (không đưa vào gói)
    if ten != 'nen':
        # bản đồ lớp phủ cho cây 3D: 1 rặng cây dày (lõi xóm), 3 vườn xóm, 5 ruộng (không cây), 6 nước, 7 đường
        N2 = 1024; f_ = C // N2; lay = lambda A_: A_.reshape(N2, f_, N2, f_).mean((1, 3))
        M = np.full((N2, N2), 5, np.uint8)
        xm = lay(xom); M[xm > 0.45] = 3; M[(xm > 0.85) & (lay(n_nho) > 0.6)] = 1
        M[lay(songC.astype(np.float32)) > 0.3] = 6; M[lay(duongC.astype(np.float32)) > 0.3] = 7
        Image.fromarray(M).save(f'{ra}/phu.png', optimize=True)
        mk = ve_lop(N, half, ox, oy, [(p, r + 6) for p, r in DUONG], 'd'); rle = []
        for row in mk:
            dd = np.diff(np.concatenate([[0], row.astype(np.int8), [0]])); st = np.where(dd == 1)[0]; en = np.where(dd == -1)[0]
            rle.append([int(v) for p_ in zip(st, en - st) for v in p_])
        json.dump({'n': N, 'half': half, 'rle': rle}, open(f'{ra}/matna.json', 'w'), separators=(',', ':'))
    places = []
    for e in ON:
        t = e.get('tags', {})
        if e['type'] == 'node' and t.get('place') in ('town', 'village'):
            x, y = XY(e['lat'], e['lon']); x -= ox; y -= oy
            if x * x + y * y < R * R: places.append([t['place'], t.get('name'), round(x), round(y)])
    meta = dict(lat0=Lc['lat0'], lon0=Lc['lon0'], R=R, half=half, N=N, hmin=round(hmin, 2), hmax=round(hmax, 2), places=places if ten == 'nen' else [],
                ghiChu='Toạ độ m: x Đông, y Bắc. Đồng bằng: độ cao DEM nén (×0,35) và làm mịn. Kênh rạch theo OSM hôm nay (chưa lọc theo 1963) + rạch giữa ấp MINH HOẠ; '
                       'xóm (dải vườn dọc kênh), ruộng, bãi đổ quân là MINH HOẠ, vị trí ấp ƯỚC LƯỢNG.',
                nguon='DEM: AWS Terrain Tiles (Terrarium); kênh rạch, đường: © OpenStreetMap contributors (ODbL), tải 04/12/2026')
    json.dump(meta, open(f'{ra}/meta.json', 'w'), ensure_ascii=False)
    print(ten, 'hmin %.1f hmax %.1f' % (hmin, hmax), 'song %.2f%%' % (song.mean() * 100), 'xom %.1f%%' % (xom.mean() * 100))
