"""Dựng terrain/ cho sa bàn Chiến dịch Việt Bắc Thu – Đông 1947 (chép từ dung_dia_hinh_bg50.py) (bộ máy 2.2: meta.json, height.png [R·256+G = độ cao 16 bit, B = nước], color.jpg)
+ hai MẢNH CHI TIẾT terrain/vung/<tên>/ (Đông Khê – Nà Lạn; Cốc Xá – điểm cao 477), ghép như Bình Giã 1964 (vung_tn.js).

python3 dung_dia_hinh_bg50.py <dem_tiles.json> <thư mục osm_*.json> <thư mục gói> [tầng,tầng]

Kiểu vẽ theo Bình Giã / Điện Biên Phủ (mảng lớn liền khối, chuyển mềm, đổ bóng nhẹ, BÓNG NƯỚNG SẴN). Vùng núi Đông Bắc tháng 9–10:
rừng phủ sườn núi, núi đá vôi trơ đá ở sườn dốc, đồi cỏ tranh, ruộng lúa đang chín ở lòng thung, bản làng ven suối.
Lớp phủ năm 1947 là MINH HOẠ (không có bản đồ thực phủ 1950). Đường số 4 (RC4) theo trục QL4A hôm nay, đường cấp phối; đường mới, đường bên kia biên giới bỏ.
DEM: AWS Terrain Tiles (Terrarium) z12 (nền) / z14 (mảnh); sông, đường, bản: © OpenStreetMap contributors (ODbL), tải 06/12/2026 qua Blender máy anh Thắng."""
import json, math, sys, os, io, base64, re, gc
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, median_filter, distance_transform_edt, map_coordinates

T = json.load(open(sys.argv[1])); OD = sys.argv[2]; GOI = sys.argv[3]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dung_dia_hinh_cfg import LAT0, LON0, KX, KY, TANG, XY

_GN = 3300; _GP = 20.0; _G0 = -_GN * _GP / 2
_r = np.random.default_rng(1950)
_NG = []
for sg in (45, 13, 3.5):
    a_ = gaussian_filter(_r.standard_normal((_GN, _GN)).astype(np.float32), sg, mode='wrap'); _NG.append(a_ / (a_.std() + 1e-9))
NS = [1.0]                                             # hệ số co nhiễu theo tầng (nền 186 km: mảng lớn hơn 5 lần)
def NHIEU(X, Y, k):
    gx = (X * NS[0] - _G0) / _GP; gy = (Y * NS[0] - _G0) / _GP
    return map_coordinates(_NG[k], [gy.ravel(), gx.ravel()], order=1, mode='wrap').reshape(X.shape).astype(np.float32)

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
OT = json.load(open(os.path.join(OD, 'osm_ten.json')))['elements']
CJK = re.compile(r'[一-鿿]')
HO_MOI = re.compile(r'Hồ|hồ|reservoir|thủy điện', re.I)
# đường giữ cho 1950 (MINH HOẠ): RC4 = QL4A hôm nay (đường cấp phối), RC3 = QL3 (Cao Bằng – Bắc Kạn); đường bản (track, unclassified) thưa
LAM = lambda t: CJK.search((t.get('name') or '') + (t.get('ref') or '')) or (t.get('ref') or '').startswith('G')
RC4 = lambda t: 'QL.4A' in (t.get('ref') or '') or '4A' in (t.get('name') or '')
RC3 = lambda t: bool({'QL.3', 'QL.2', 'QL.2C'} & set((t.get('ref') or '').split(';')))   # 1947: RC3 Thái Nguyên – Bắc Kạn – Cao Bằng; RC2 Việt Trì – Đoan Hùng – Tuyên Quang
# bản làng (OSM place): xóm có nhà sàn, vườn, ruộng quanh
BAN = []
for e in OT:
    t = e.get('tags', {}); p = t.get('place')
    if p in ('village', 'hamlet', 'town', 'city') and not CJK.search(t.get('name') or ''):
        BAN.append((e['lat'], e['lon'], {'city': 900, 'town': 420, 'village': 220, 'hamlet': 140}[p], 'thi' if p in ('city', 'town') else 'xom', t.get('name') or ''))
# khoảng trống năm 1947 (MINH HOẠ): bãi nhảy dù Bắc Kạn (cánh đồng lòng thung), đồi cao xạ Cao Bằng, bãi bồi trận địa pháo ven sông Lô
TRONG = [(22.1400, 105.8270, 420, 'co'), (22.1555, 105.8420, 300, 'co'), (22.6700, 106.2440, 160, 'co'), (21.6500, 105.1960, 120, 'co'), (21.9080, 105.1990, 110, 'co'),
         (22.1514, 105.8377, 260, 'dat'), (22.6658, 106.2588, 300, 'dat'), (22.2562, 106.4760, 220, 'dat'), (21.8200, 105.2175, 300, 'dat'), (21.9300, 105.6280, 70, 'co')]
def phu(X, Y, H, doc, dsong, cao_rel, px):
    """Trọng số lớp phủ tại toạ độ thế giới X, Y (m)."""
    n_lon = NHIEU(X, Y, 0); n_vua = NHIEU(X, Y, 1); n_nho = NHIEU(X, Y, 2)
    L = {}
    # đá vôi: sườn rất dốc (> 30°) — trơ đá xám, cây bụi bám khe
    L['da'] = np.clip((doc - 30 + 5 * n_vua) / 8, 0, 1)
    # lòng thung phẳng, thấp hơn xung quanh
    thung = np.clip((-cao_rel - 4) / 22, 0, 1) * np.clip((13 - doc) / 6, 0, 1)
    # rừng: phủ phần lớn núi đồi (rừng nhiệt đới núi thấp), có trảng cỏ tranh / nương cũ theo mảng lớn; không phủ lòng thung
    if NS[0] < 1:   # nền 186 km: rừng phủ gần kín, trảng cỏ thưa — địa hình do bóng đổ thể hiện, không loang lổ
        L['rung'] = np.clip(0.78 + 0.16 * n_lon + 0.08 * n_vua + (doc - 6) / 30, 0, 1) * (1 - thung)
        L['co'] = np.clip(0.1 + 0.2 * n_vua - 0.3 * n_lon, 0, 1)
    else:
        L['rung'] = np.clip(0.42 + 0.62 * n_lon + 0.22 * n_vua + (doc - 12) / 45, 0, 1) * (1 - thung)
        L['co'] = np.clip(0.35 + 0.5 * n_vua - 0.3 * n_lon, 0, 1)
    # ruộng lúa: lòng thung phẳng, gần suối; lúa chín vàng tháng 9–10 (thửa vàng, thửa xanh)
    phang = np.clip((9 - doc) / 5, 0, 1)
    L['lua'] = thung * np.clip(1 - (dsong - 350) / 1300, 0, 1) * np.clip(0.75 + 0.45 * n_vua, 0, 1)
    # ruộng bậc thang trên sườn thoải gần bản
    xom = np.zeros_like(X); thi = np.zeros_like(X); dban = np.full_like(X, 1e5)
    for la, lo, r, kieu, _ in BAN:
        cx, cy = XY(la, lo)
        if abs(cx - X.mean()) > 120000 or abs(cy - Y.mean()) > 120000: continue
        d = np.hypot(X - cx, Y - cy); dban = np.minimum(dban, d - r)
        w = np.clip((1.1 - d / r + 0.35 * n_vua + 0.2 * n_nho) * 3, 0, 1)
        if kieu == 'thi': thi = np.maximum(thi, w)
        else: xom = np.maximum(xom, w)
    gan = np.clip(1 - (dban - 150) / 700, 0, 1)
    L['bac'] = gan * np.clip((doc - 5) / 4, 0, 1) * np.clip((22 - doc) / 6, 0, 1) * np.clip(0.55 + 0.6 * n_vua, 0, 1)
    L['lua'] = np.clip(L['lua'] + gan * phang * 0.8, 0, 1)
    L['xom'] = xom; L['thi'] = thi
    dat = np.zeros_like(X); tr = np.zeros_like(X)
    for la, lo, r, kieu in TRONG:
        cx, cy = XY(la, lo)
        if abs(cx - X.mean()) > 120000 or abs(cy - Y.mean()) > 120000: continue
        w = np.clip((r - np.hypot(X - cx, Y - cy)) / (r * 0.35) + 0.25 * n_nho, 0, 1)
        if kieu == 'dat': dat = np.maximum(dat, w)
        tr = np.maximum(tr, w)
    L['dat'] = dat; L['co'] = np.maximum(L['co'], tr); L['rung'] *= (1 - tr); L['da'] *= (1 - tr * 0.7); L['lua'] *= (1 - dat)
    kho = np.clip(xom + thi, 0, 1)
    L['lua'] *= (1 - kho); L['bac'] *= (1 - kho) * (1 - L['lua'])
    L['rung'] *= (1 - kho) * (1 - np.clip(L['lua'] + L['bac'], 0, 1) * 0.95)
    L['co'] *= (1 - L['rung']) * (1 - kho)
    return L

CHON = sys.argv[4].split(',') if len(sys.argv) > 4 else list(TANG)
NEN = None
for ten, Lc in TANG.items():
    gc.collect()
    N, C, half, R = Lc['N'], Lc['C'], Lc['half'], Lc['R']
    if ten not in CHON and ten != 'nen': continue
    NS[0] = 0.2 if ten == 'nen' else 1.0
    lon0, lat0 = Lc['lon0'], Lc['lat0']
    ox, oy = XY(lat0, lon0)
    k = (np.arange(N) + 0.5) / N * 2 * half - half
    Xl, Yl = np.meshgrid(k, -k)
    LO = lon0 + Xl / KX; LA = lat0 + Yl / KY
    zc, zt = Lc['z']
    H = mau_dem(ghep(zc, lat0, lon0, half), LA, LO)
    if zt != zc: H = np.where(np.isnan(H), mau_dem(ghep(zt, lat0, lon0, half), LA, LO), H)
    H = np.where(np.isnan(H) | (H < -50), np.nan, H); H = np.where(np.isnan(H), np.nanmedian(H), H)
    H = gaussian_filter(median_filter(H, 3), 0.9) if ten != 'nen' else gaussian_filter(H, 0.7)
    Pt = lambda g, S: [((lo - lon0) * KX / (2 * half) * S + S / 2, -(la - lat0) * KY / (2 * half) * S + S / 2) for lo, la in g]
    px = 2 * half / N
    nuoc = Image.new('L', (N, N), 0); dn = ImageDraw.Draw(nuoc); SONG = []
    for e in ON:
        t = e.get('tags', {}); nm = t.get('name') or ''
        if CJK.search(nm): pass
        if t.get('natural') == 'water' and e['type'] in ('way', 'relation'):
            if t.get('water') in ('reservoir', 'pond', 'basin', 'wastewater', 'fishpond') or HO_MOI.search(nm) and t.get('water') != 'river': continue
            for g, o in rings_of(e): dn.polygon(Pt(g, N), fill=255 if o else 0)
        w = t.get('waterway')
        if e['type'] == 'way' and w in ('river', 'stream') and e.get('geometry'):
            if ten == 'nen' and w == 'stream': continue
            rong = {'river': 26, 'stream': 5}[w]
            if nm in ('Sông Lô', 'Sông Gâm', 'Sông Chảy', 'Sông Cầu', 'Sông Bằng', 'Sông Kỳ Cùng', 'Sông Năng', 'Sông Phó Đáy'): rong = 140 if ten == 'nen' else 110
            g = [(p['lon'], p['lat']) for p in e['geometry']]; SONG.append((g, rong))
            dn.line(Pt(g, N), fill=255, width=max(1, round(rong / px)))
    song = np.array(nuoc) > 127
    bo = gaussian_filter(np.where(song, H, 0), 2) / np.maximum(gaussian_filter(song.astype(float), 2), 1e-3)
    H = np.where(song, np.minimum(H, bo) - 1.4, H)
    hmin, hmax = float(H.min()), float(H.max())
    q = np.round((H - hmin) / (hmax - hmin) * 65535).astype(np.uint32)
    hp = np.stack([(q >> 8).astype(np.uint8), (q & 255).astype(np.uint8), (song * 255).astype(np.uint8)], -1)
    ra = os.path.join(GOI, Lc['ra']); os.makedirs(ra, exist_ok=True)
    if ten in CHON: Image.fromarray(hp).save(f'{ra}/height.png', optimize=True)
    # ================= ẢNH MÀU
    pc = 2 * half / C
    kc = (np.arange(C) + 0.5) * pc - half
    Xc, Yc = np.meshgrid(kc.astype(np.float32), -kc.astype(np.float32)); Xw = Xc + ox; Yw = Yc + oy
    Hc = np.array(Image.fromarray(H.astype(np.float32)).resize((C, C), Image.BICUBIC))
    gy, gx = np.gradient(Hc * (4.0 if ten == 'nen' else 1.5), pc); sl = np.arctan(np.hypot(gx, gy)); asp = np.arctan2(-gx, gy)
    sh = np.clip(np.sin(np.radians(40)) * np.cos(sl) + np.cos(np.radians(40)) * np.sin(sl) * np.cos(np.radians(315) - asp), 0, 1)
    doc = np.degrees(np.arctan(np.hypot(*np.gradient(gaussian_filter(Hc, max(1.0, 12 / pc)), pc))))
    cao_rel = Hc - gaussian_filter(Hc, max(2.0, 450 / pc))
    sm = Image.new('L', (C, C), 0); ds_ = ImageDraw.Draw(sm)
    for g, rong in SONG: ds_.line(Pt(g, C), fill=255, width=max(1, round(rong / pc)))
    songV = np.array(sm) > 127
    songC = np.array(Image.fromarray((song * 255).astype(np.uint8)).resize((C, C), Image.BILINEAR)) > 127
    dsong = distance_transform_edt(~(songV | songC)) * pc
    Lw = phu(Xw, Yw, Hc, doc, dsong, cao_rel, pc)
    sg = max(1.0, (14 if ten == 'nen' else 7) / pc)
    for k_ in ('rung', 'lua', 'bac', 'xom', 'thi', 'co', 'da', 'dat'): Lw[k_] = gaussian_filter(Lw[k_], sg)
    for k_ in ('rung', 'lua'): Lw[k_] = np.clip((Lw[k_] - 0.3) * 2.2, 0, 1)
    # bảng màu (sRGB) — đầu thu vùng núi Đông Bắc: rừng xanh thẫm, lúa chín vàng, đá vôi xám, cỏ tranh ngả vàng
    PAL = dict(dat=(150, 126, 94), nen=(96, 112, 62), co=(146, 140, 92), bac=(150, 146, 76), lua=(184, 166, 82), rung=(40, 64, 33), da=(138, 136, 124), xom=(80, 98, 54), thi=(140, 122, 102))
    rng = np.random.default_rng(50)
    nz = gaussian_filter(rng.standard_normal((C, C)).astype(np.float32), max(0.8, 1.8 / pc)); nz /= nz.std() + 1e-9
    nzm = gaussian_filter(rng.standard_normal((C, C)).astype(np.float32), max(1.0, 22 / pc)); nzm /= nzm.std() + 1e-9
    img = np.zeros((C, C, 3), np.float32) + np.array(PAL['nen'], np.float32) * (1 + 0.06 * nzm[..., None])
    for k_ in ['co', 'bac', 'lua', 'rung', 'da', 'dat', 'xom', 'thi']:
        w = np.clip(Lw[k_].astype(np.float32), 0, 1)
        col = np.array(PAL[k_], np.float32)[None, None] * (1 + 0.05 * nzm[..., None])
        if k_ == 'rung':
            tan = gaussian_filter(rng.standard_normal((C, C)).astype(np.float32), max(0.7, 3.4 / pc)); tan /= tan.std() + 1e-9
            col = col * (0.8 + 0.18 * np.clip(tan, -2, 2)[..., None])
        if k_ == 'da':     # đá vôi: vệt xám sáng theo sườn, rêu xanh ở khe
            col = col * (0.85 + 0.25 * np.clip(nz, -1.5, 1.5)[..., None] * 0.5) * (1 - 0.25 * np.clip(-nzm, 0, 1)[..., None]) + np.array([40, 60, 30], np.float32) * 0.25 * np.clip(-nzm, 0, 1)[..., None]
        if k_ in ('lua', 'bac'):   # thửa ruộng: vàng chín xen thửa xanh; bờ mờ
            g0 = 0.3; uu = Xw * math.cos(g0) + Yw * math.sin(g0); vv = -Xw * math.sin(g0) + Yw * math.cos(g0)
            o1, o2 = np.floor(uu / (60 if k_ == 'lua' else 40)), np.floor((vv + (Hc * 6 if k_ == 'bac' else 0)) / (45 if k_ == 'lua' else 14))
            hh = (np.sin(o1 * 12.9898 + o2 * 78.233 + 3 * 37.719) * 43758.5453) % 1
            xanh = (hh > 0.62)[..., None]
            col = col * (0.9 + 0.16 * hh[..., None]); col = np.where(xanh, col * 0.55 + np.array([96, 128, 58], np.float32) * 0.45, col)
            if ten != 'nen':
                bo_r = ((uu % (60 if k_ == 'lua' else 40)) < max(1.0, pc * 0.8)) | (((vv + (Hc * 6 if k_ == 'bac' else 0)) % (45 if k_ == 'lua' else 14)) < max(1.0, pc * 0.8))
                col = np.where(bo_r[..., None], col * 0.8, col)
        if k_ == 'xom':
            col = col * (1 - 0.45 * np.clip(nz[..., None] - 0.5, 0, 1)) + np.array([150, 120, 88], np.float32) * 0.45 * np.clip(nz[..., None] - 0.5, 0, 1)
        img = img * (1 - w[..., None]) + col * w[..., None]
    mepR = np.clip(gaussian_filter(Lw['rung'], max(1.0, 26 / pc)) - Lw['rung'], 0, 1) * 1.2
    img = img * (1 - mepR[..., None] * 0.45) + np.array([96, 104, 58], np.float32) * mepR[..., None] * 0.45
    # ===== BÓNG NƯỚNG SẴN (AO): chỗ trũng tối hơn; bóng tán rừng đổ ra ngoài mép; lòng tán tối hơn mép tán; khe núi đá vôi tối
    tru = Hc - gaussian_filter(Hc, max(1.0, 40 / pc)); img = img * (1 + np.clip(tru * 0.010, -0.14, 0.05))[..., None]
    tanM = np.clip(Lw['rung'] + Lw['xom'] * 0.5, 0, 1)
    off = max(1, round(10 / pc)); bong = np.roll(np.roll(gaussian_filter(tanM, max(0.8, 4 / pc)), off, 0), off, 1)
    img = img * (1 - 0.3 * np.clip(bong - tanM, 0, 1))[..., None]
    long_ = gaussian_filter(tanM, max(1.0, 14 / pc)); img = img * (1 - 0.14 * np.clip(long_ - 0.55, 0, 1) * tanM)[..., None]
    img = img * ((0.5 + 0.62 * sh[..., None]) if ten == 'nen' else (0.74 + 0.34 * sh[..., None]))
    img = img * (1 - 0.10 * np.clip(1 - dsong / 40, 0, 1)[..., None])
    img[songV | songC] = [72, 96, 86]
    del tru, tanM, bong, long_
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    DUONG = []
    for e in OR:
        t = e.get('tags', {}); hw = t.get('highway')
        if not e.get('geometry') or LAM(t): continue
        g = [(p['lon'], p['lat']) for p in e['geometry']]
        if RC4(t): rong, mau = 7.0, (186, 168, 136)
        elif RC3(t): rong, mau = 6.0, (180, 162, 130)
        elif hw in ('track', 'unclassified') and ten != 'nen' and e['id'] % 3 == 0: rong, mau = 2.6, (164, 140, 104)
        else: continue
        DUONG.append((g, rong, RC4(t))); w_ = max(1, round(rong / pc))
        d.line(Pt(g, C), fill=tuple(int(c * 0.62) for c in mau), width=w_ + max(1, round(2.5 / pc))); d.line(Pt(g, C), fill=mau, width=w_)
    a = np.array(im).astype(np.float32) * (1 + 0.035 * nz[..., None])
    if ten != 'nen':
        bx = (Xw + NEN['half']) / (2 * NEN['half']) * NEN['C'] - 0.5; by = (-Yw + NEN['half']) / (2 * NEN['half']) * NEN['C'] - 0.5
        nenc = np.stack([map_coordinates(NEN['a'][..., j].astype(np.float32), [by, bx], order=1) for j in range(3)], -1)
        wb = np.clip((np.hypot(Xc, Yc) - (R - 900)) / 900, 0, 1); wb = wb * wb * (3 - 2 * wb)
        a = a * (1 - wb[..., None]) + nenc * wb[..., None]; del nenc, bx, by
    a = a.clip(0, 255).astype(np.uint8)
    if ten == 'nen': NEN = dict(a=a.copy(), half=half, C=C)
    if ten in CHON:
        Image.fromarray(a).resize((2048, 2048), Image.LANCZOS).save(f'{ra}/color.jpg', quality=88, optimize=True, progressive=True)
        os.makedirs('/home/user/vb47/ktx2_nguon', exist_ok=True); Image.fromarray(a).save('/home/user/vb47/ktx2_nguon/' + ten + '.png')
        if ten != 'nen':
            # bản đồ lớp phủ cho cây 3D: 1 rừng, 3 vườn bản, 4 cây bụi thưa / cỏ tranh, 5 ruộng (không cây), 6 nước, 7 đường, 9 đá vôi
            N2 = 1024; f_ = C // N2
            lay = lambda A_: A_.reshape(N2, f_, N2, f_).mean((1, 3))
            M = np.full((N2, N2), 4, np.uint8)
            M[lay(Lw['lua'] + Lw['bac']) > 0.5] = 5
            M[lay(Lw['rung']) > 0.5] = 1; M[lay(Lw['da']) > 0.55] = 9; M[lay(Lw['xom'] + Lw['thi']) > 0.5] = 3; M[lay(Lw['dat']) > 0.5] = 5
            M[lay((songC | songV).astype(np.float32)) > 0.3] = 6
            mk = Image.new('L', (N2, N2), 0); dm = ImageDraw.Draw(mk)
            for g, rong, _ in DUONG: dm.line(Pt(g, N2), fill=255, width=max(1, round((rong + 6) / (2 * half / N2))))
            M[np.array(mk) > 127] = 7
            Image.fromarray(M).save(f'{ra}/phu.png', optimize=True)
            mk = Image.new('L', (N, N), 0); dm = ImageDraw.Draw(mk)
            for g, rong, _ in DUONG: dm.line(Pt(g, N), fill=255, width=max(1, round((rong + 8) / px)))
            M_ = np.array(mk) > 127; rle = []
            for row in M_:
                dd = np.diff(np.concatenate([[0], row.astype(np.int8), [0]])); st = np.where(dd == 1)[0]; en = np.where(dd == -1)[0]
                rle.append([int(v) for p_ in zip(st, en - st) for v in p_])
            json.dump({'n': N, 'half': half, 'rle': rle}, open(f'{ra}/matna.json', 'w'), separators=(',', ':'))
    del img, a, Lw; gc.collect()
    places = []
    if ten == 'nen':
        for la, lo, r, kieu, nm in BAN:
            if not nm or kieu != 'thi': continue
            x, y = XY(la, lo)
            if x * x + y * y < R * R: places.append(['town', nm, round(x), round(y)])
    meta = dict(lat0=lat0, lon0=lon0, R=R, half=half, N=N, hmin=round(hmin, 2), hmax=round(hmax, 2), places=places,
                caoSu=dict(goc=0.0, hang=7, cay=3.2, lo=[420, 300]),
                ghiChu='Toạ độ m: x Đông, y Bắc (Blender). Độ cao thật (chưa phóng đại). Lớp phủ năm 1947 (rừng, đá vôi, cỏ tranh, ruộng, bản) là MINH HOẠ, '
                       'không theo bản đồ thực phủ 1947; đường: Đường số 4 (RC4) theo QL4A, đường số 3 theo QL3, đường số 2 theo QL2 hôm nay; đường bản thưa. Bỏ hồ thủy điện, đường phía Trung Quốc.',
                nguon='DEM: AWS Terrain Tiles (Terrarium); sông, đường, bản: © OpenStreetMap contributors (ODbL), tải 06/12/2026')
    if ten in CHON: json.dump(meta, open(f'{ra}/meta.json', 'w'), ensure_ascii=False)
    print(ten, 'hmin %.1f hmax %.1f' % (hmin, hmax), 'song %.2f%%' % (song.mean() * 100), 'duong', len(DUONG))
