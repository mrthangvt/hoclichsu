"""Dựng terrain/ cho sa bàn Vạn Tường 1965 (bộ máy 2.2: meta.json, height.png [R·256+G = độ cao 16 bit, B = nước], color.jpg).

python3 dung_dia_hinh_vt.py <dem_tiles.json> <osm.json> <thư mục gói>

- dem_tiles.json: ô DEM AWS Terrain Tiles (Terrarium) z12 (cả vùng) và z14 (bán đảo Vạn Tường), Blender trên máy anh Thắng tải 30/11/2026.
- osm.json: Overpass (maps.mail.ru) cùng ngày — bờ biển, sông, hồ, đường, điểm dân cư, khu dân cư, rừng, cát (© OpenStreetMap contributors, ODbL).
- Hai tầng: 'van-tuong' (bán đảo, R 5,5 km, mặc định, ghi vào <gói>/terrain/) và 'vung' (Chu Lai – Vạn Tường – biển, R 16 km, <gói>/terrain/vung/).
- Lọc theo năm 1965 (sơ bộ, PHỎNG DỰNG): không vẽ khu công nghiệp, cảng Dung Quất, đường cao tốc, đường làm mới (theo tên); hồ chứa > 0,2 km² bỏ;
  ruộng lúa tháng Tám (vụ hè thu, xanh – vàng), làng có lũy tre theo điểm dân cư OSM hôm nay (MINH HOẠ), đồi cát ven biển, đồi thấp cây bụi.
- Mặt nước của bộ máy cố định 0,3 m: biển hạ xuống −2…−20 m theo khoảng cách tới bờ."""
import json, math, sys, os, io, base64, re
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, median_filter, distance_transform_edt, binary_dilation, binary_fill_holes, label, map_coordinates

T = json.load(open(sys.argv[1])); O = json.load(open(sys.argv[2]))['elements']; GOI = sys.argv[3]
LANG = [(15.2850, 108.8665, 170), (15.2880, 108.8610, 190), (15.2805, 108.8530, 200), (15.2960, 108.8530, 180), (15.3010, 108.8600, 170),
        (15.3185, 108.8592, 260), (15.3090, 108.8460, 160), (15.2750, 108.8420, 180), (15.2990, 108.8390, 150), (15.3260, 108.8720, 170),
        (15.2700, 108.8620, 160), (15.3120, 108.8700, 150)]
TANG = {
    'van-tuong': dict(lat0=15.300, lon0=108.852, R=5500.0, half=5800.0, N=1024, C=4096, ra='terrain'),
    'vung': dict(lat0=15.352, lon0=108.800, R=16000.0, half=16800.0, N=1024, C=4096, ra='terrain/vung'),
}
DUONG_MOI = re.compile(r'cao tốc|Cao tốc|Dung Quất|Võ Văn Kiệt|Trì Bình|Võ Nguyên Giáp|Phạm Văn Đồng|Lê Duẩn|Nguyễn Tất Thành|Hùng Vương|Vạn Tường - |Doosan|Hòa Phát|Hoà Phát|lọc dầu|Lọc dầu|VSIP|cảng|Cảng|KCN|khu công nghiệp', re.I)

# ---- ghép DEM theo zoom
def ghep(z):
    ks = [k for k in T if k.startswith(f'{z}/')]
    xs = sorted({int(k.split('/')[1]) for k in ks}); ys = sorted({int(k.split('/')[2]) for k in ks})
    A = np.full((len(ys) * 256, len(xs) * 256), np.nan)
    for k in ks:
        _, x, y = map(int, k.split('/'))
        im = np.array(Image.open(io.BytesIO(base64.b64decode(T[k]))).convert('RGB')).astype(np.float64)
        A[(y - ys[0]) * 256:(y - ys[0] + 1) * 256, (x - xs[0]) * 256:(x - xs[0] + 1) * 256] = im[..., 0] * 256 + im[..., 1] + im[..., 2] / 256 - 32768
    return A, xs[0], ys[0], z
D12, D14 = ghep(12), ghep(14)
def mau_dem(D, LA, LO):
    A, x0, y0, z = D; n = 2 ** z
    X = ((LO + 180) / 360 * n - x0) * 256 - 0.5; Y = ((1 - np.arcsinh(np.tan(np.radians(LA))) / np.pi) / 2 * n - y0) * 256 - 0.5
    ok = (X >= 0) & (Y >= 0) & (X < A.shape[1] - 1) & (Y < A.shape[0] - 1)
    v = map_coordinates(np.nan_to_num(A), [Y.clip(0, A.shape[0] - 1), X.clip(0, A.shape[1] - 1)], order=1)
    return np.where(ok, v, np.nan)

def rings_of(e):
    g = [(p['lon'], p['lat']) for p in e.get('geometry', [])] if e['type'] == 'way' else []
    if e['type'] == 'way': return [(g, True)] if len(g) > 3 and g[0] == g[-1] else []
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

import gc
CHON = sys.argv[4].split(',') if len(sys.argv) > 4 else list(TANG)
for ten, L in TANG.items():
    if ten not in CHON: continue
    gc.collect()
    N, C, half, R = L['N'], L['C'], L['half'], L['R']
    kx = 111320.0 * math.cos(math.radians(L['lat0'])); ky = 110574.0
    k = (np.arange(N) + 0.5) / N * 2 * half - half
    X, Y = np.meshgrid(k, -k)                                   # x Đông, y Bắc; hàng 0 = Bắc
    LO = L['lon0'] + X / kx; LA = L['lat0'] + Y / ky
    H = mau_dem(D14, LA, LO); h12 = mau_dem(D12, LA, LO)
    H = np.where(np.isnan(H), h12, H); H = np.nan_to_num(H, nan=0.0)
    if ten == 'van-tuong':
        # ghép mép vùng z14 → z12 cho trơn
        H = gaussian_filter(median_filter(H, 7), 2.6)                  # DEM có tán cây, nhà: làm trơn ~30 m
    else:
        H = gaussian_filter(median_filter(H, 3), 0.8)
    P = lambda g, S: [((lo - L['lon0']) * kx / (2 * half) * S + S / 2, -(la - L['lat0']) * ky / (2 * half) * S + S / 2) for lo, la in g]
    # ---- biển: thấp ≤ 0,6 m, nối với mép đông (vùng nước lớn nhất chạm biên)
    thap = H <= 0.6
    lab, nl = label(thap); bien = np.zeros_like(thap)
    if nl:
        canh = set(np.unique(np.concatenate([lab[:, -1], lab[0, :], lab[-1, :]]))) - {0}
        sz = np.bincount(lab.ravel())
        for c in canh:
            if sz[c] > N * 4: bien |= lab == c
    bien = binary_fill_holes(bien) & thap | bien
    # ---- sông, hồ (OSM)
    nuoc = Image.new('L', (N, N), 0); dn = ImageDraw.Draw(nuoc)
    px = 2 * half / N
    for e in O:
        t = e.get('tags', {})
        if t.get('natural') == 'water' and t.get('water') not in ('reservoir', 'pond', 'basin', 'wastewater') and e['type'] in ('way', 'relation'):
            for g, o in rings_of(e): dn.polygon(P(g, N), fill=255 if o else 0)
        w = t.get('waterway')
        if e['type'] == 'way' and w in ('river', 'canal', 'stream') and e.get('geometry'):
            rong = {'river': 70, 'canal': 10, 'stream': 6}[w]
            if ten == 'van-tuong' and w == 'stream': rong = 8
            dn.line(P([(p['lon'], p['lat']) for p in e['geometry']], N), fill=255, width=max(1, round(rong / px)))
    song = np.array(nuoc) > 127
    dbien = distance_transform_edt(~bien) * px          # khoảng cách tới biển (m) trên đất
    dtrong = distance_transform_edt(bien) * px          # khoảng cách ra khơi
    H = np.where(bien, np.minimum(-1.5 - dtrong * 0.012, -1.2).clip(-24, None), H)
    H = np.where(song & ~bien, np.minimum(H, -1.2), H)
    dat = ~bien & ~song
    H = np.where(dat, np.maximum(H, 0.7 + np.clip(dbien / 60, 0, 1) * 0.6), H)       # bãi cát dốc nhẹ từ mép nước
    nuocM = bien | song
    hmin, hmax = float(H.min()), float(H.max())
    q = np.round((H - hmin) / (hmax - hmin) * 65535).astype(np.uint32)
    hp = np.stack([(q >> 8).astype(np.uint8), (q & 255).astype(np.uint8), (nuocM * 255).astype(np.uint8)], -1)
    ra = os.path.join(GOI, L['ra']); os.makedirs(ra, exist_ok=True)
    Image.fromarray(hp).save(f'{ra}/height.png', optimize=True)
    # ================= ảnh màu (MINH HOẠ): tháng Tám — ruộng lúa vụ hè thu (xanh, chỗ ngả vàng), đồi cát ven biển, làng lũy tre, đồi cây bụi
    Hc = np.array(Image.fromarray(H.astype(np.float32)).resize((C, C), Image.BILINEAR))
    pc = 2 * half / C
    gy, gx = np.gradient(Hc, pc); sl = np.arctan(np.hypot(gx, gy)); asp = np.arctan2(-gx, gy)
    s = np.clip(np.sin(np.radians(45)) * np.cos(sl) + np.cos(np.radians(45)) * np.sin(sl) * np.cos(np.radians(315) - asp), 0, 1)
    rng = np.random.default_rng(1965)
    nz = gaussian_filter(rng.standard_normal((C, C)).astype(np.float32), 1.5)
    nz2 = gaussian_filter(rng.standard_normal((C, C)), 12 if ten == 'van-tuong' else 4); nz2 /= nz2.std() + 1e-9
    bienC = np.array(Image.fromarray((bien * 255).astype(np.uint8)).resize((C, C), Image.BILINEAR)) > 127
    songC = np.array(Image.fromarray((song * 255).astype(np.uint8)).resize((C, C), Image.BILINEAR)) > 127
    dbC = np.array(Image.fromarray(dbien.astype(np.float32)).resize((C, C), Image.BILINEAR))
    # ruộng: ô thửa (~40 × 25 m) xoay theo vùng, màu từng thửa lệch nhau; bờ ruộng sẫm
    kc = (np.arange(C) + 0.5) * pc
    XX, YY = np.meshgrid(kc.astype(np.float32), kc.astype(np.float32))
    goc = 0.5 + 0.25 * gaussian_filter(rng.standard_normal((C, C)), 60 if ten == 'van-tuong' else 15)
    u = XX * np.cos(goc) + YY * np.sin(goc); v = -XX * np.sin(goc) + YY * np.cos(goc)
    o1, o2 = np.floor(u / 42), np.floor(v / 26)
    hsh = (np.sin(o1 * 12.9898 + o2 * 78.233) * 43758.5453) % 1
    bo = ((u % 42) < 1.2) | ((v % 26) < 1.0)
    lua = np.stack([np.interp(hsh, [0, .5, .8, 1], c) for c in ([88, 104, 132, 150], [128, 138, 142, 134], [58, 62, 66, 78])], -1)
    img = (lua * (1 + 0.05 * nz[..., None])).astype(np.float32); del lua, u, v, o1, o2, XX, YY, goc
    if ten == 'van-tuong': img[bo] = img[bo] * 0.75 + np.array([110, 98, 70]) * 0.25
    # độ cao tương đối (DEM có tán cây): xếp hạng trong vùng lân cận ~1 km → trũng = ruộng lúa, giữa = màu (khoai, sắn, đậu), cao = gò cây bụi
    Hs = gaussian_filter(Hc, 6 / pc * 2.8)
    nen = gaussian_filter(Hc, 900 / pc)
    rel = (Hs - nen) / (np.sqrt(gaussian_filter((Hs - nen) ** 2, 900 / pc)) + 1.5)
    mau_ = np.clip((rel + 0.1) / 0.9, 0, 1)                               # 0 ruộng → 1 đất màu
    dm = np.stack([np.full((C, C), 142.), np.full((C, C), 132.), np.full((C, C), 86.)], -1) * (1 + 0.08 * nz[..., None])
    dm = np.where((hsh > 0.55)[..., None], dm * 0.82 + np.array([92, 112, 60]) * 0.18, dm)     # thửa màu xanh, thửa đất trống
    img = img * (1 - mau_[..., None]) + dm * mau_[..., None]
    cao = np.clip((rel - 0.9) / 0.8, 0, 1) * np.clip((Hc - 6) / 8, 0, 1) + np.clip((Hc - 45) / 30, 0, 1)
    cao = np.clip(cao, 0, 1)
    nzf = gaussian_filter(rng.standard_normal((C, C)).astype(np.float32), 2.2); nzf /= nzf.std() + 1e-9
    doi = np.stack([np.full((C, C), 86.), np.full((C, C), 104.), np.full((C, C), 58.)], -1) * (1 + 0.12 * nzf[..., None])
    doi = np.where((nzf > 1.0)[..., None], doi * 0.55 + np.array([150, 122, 84]) * 0.45, doi)
    img = img * (1 - cao[..., None]) + doi * cao[..., None]
    # đồi cát ven biển (trắng ngà) và bãi biển
    cat = np.clip(1 - (dbC - 160) / 420, 0, 1) * np.clip((Hc - 1.2) / 3, 0, 1)
    catm = np.array([206, 194, 160]) * (1 + 0.06 * nz[..., None])
    bui = (gaussian_filter(rng.standard_normal((C, C)), 2.5) > 0.6)                       # bụi cây trên cát
    catm = np.where(bui[..., None], np.array([104, 116, 70]), catm)
    img = img * (1 - cat[..., None]) + catm * cat[..., None]
    bai = dbC < 70
    img[bai] = np.array([214, 200, 164]) * (1 + 0.04 * nz[bai][..., None])
    # rừng, cây bụi (OSM) — chỉ tô nhạt
    rung = Image.new('L', (C, C), 0); dr = ImageDraw.Draw(rung)
    lang = Image.new('L', (C, C), 0); dl = ImageDraw.Draw(lang)
    for e in O:
        t = e.get('tags', {})
        if t.get('landuse') == 'forest' or t.get('natural') in ('wood', 'scrub'):
            for g, o in rings_of(e): dr.polygon(P(g, C), fill=255 if o else 0)
        if t.get('landuse') == 'residential':
            for g, o in rings_of(e): dl.polygon(P(g, C), fill=200 if o else 0)
        if False:
            (x, y), = P([(e['lon'], e['lat'])], C); r = (160 if t['place'] == 'village' else 90) / pc; dl.ellipse([x - r, y - r * 0.8, x + r, y + r * 0.8], fill=255)
    for la_, lo_, r_ in LANG:                                         # thôn xóm 1965 (ước lượng, trùng mốc trong rieng.js) + điểm dân cư OSM hôm nay
        (x, y), = P([(lo_, la_)], C); r = r_ / pc; dl.ellipse([x - r, y - r * 0.75, x + r, y + r * 0.75], fill=255)
    for e in O:
        t = e.get('tags', {})
        if e['type'] == 'node' and t.get('place') in ('village', 'hamlet', 'isolated_dwelling', 'neighbourhood'):
            (x, y), = P([(e['lon'], e['lat'])], C); r = (160 if t['place'] == 'village' else 90) / pc; dl.ellipse([x - r, y - r * 0.8, x + r, y + r * 0.8], fill=255)
    rm = gaussian_filter(np.array(rung) / 255.0, 2)
    img = img * (1 - 0.6 * rm[..., None]) + np.array([62, 84, 48]) * 0.6 * rm[..., None]
    lm = gaussian_filter(np.array(lang) / 255.0, 3 if ten == 'van-tuong' else 1.5)
    lm = lm * np.clip(0.6 + 0.5 * nzf, 0, 1)              # làng loang lổ, có vườn
    tre = np.array([58, 82, 44]) * (1 + 0.15 * nz[..., None])
    img = img * (1 - 0.75 * np.clip(lm, 0, 1)[..., None]) + tre * 0.75 * np.clip(lm, 0, 1)[..., None]
    img = img * (0.8 + 0.22 * s[..., None])
    # nước
    img[songC] = [66, 92, 88]
    img[bienC] = [52, 86, 104]
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    # đường đất (đường làng hôm nay ≈ lối cũ, MINH HOẠ); QL1 (đã có từ trước 1965)
    bo_duong = 0
    KIEU = {'track': (2.5, (156, 136, 100)), 'unclassified': (3.5, (160, 140, 104)), 'tertiary': (5, (162, 142, 106)), 'secondary': (6, (162, 142, 106)), 'primary': (8, (150, 132, 100)), 'trunk': (9, (150, 132, 100))}
    for hw in ['track', 'unclassified', 'tertiary', 'secondary', 'primary', 'trunk']:
        rong, mau = KIEU[hw]
        if ten == 'vung' and hw in ('track', 'unclassified'): continue
        for e in O:
            t = e.get('tags', {})
            if e['type'] != 'way' or t.get('highway') != hw or not e.get('geometry'): continue
            nm = (t.get('name') or '') + ' ' + (t.get('ref') or '')
            if DUONG_MOI.search(nm) or (hw in ('trunk', 'primary', 'secondary') and 'QL1' not in nm.replace(' ', '').replace('.', '') and 'Quốc lộ 1' not in nm and ten == 'van-tuong'):
                bo_duong += 1; continue
            d.line(P([(p['lon'], p['lat']) for p in e['geometry']], C), fill=mau, width=max(1, round(rong / pc)))
    a = np.array(im)
    kk = (np.arange(C) + .5) / C * 2 * half - half; XC, YC = np.meshgrid(kk, -kk)
    ngoai = XC ** 2 + YC ** 2 > R ** 2; a[ngoai] = (a[ngoai] * 0.55 + 40).astype(np.uint8)
    Image.fromarray(a).save(f'{ra}/color.jpg', quality=86, optimize=True)
    places = []
    for e in O:
        t = e.get('tags', {})
        if e['type'] == 'node' and t.get('place') in ('town', 'village'):
            x = (e['lon'] - L['lon0']) * kx; y = (e['lat'] - L['lat0']) * ky
            if x * x + y * y < R * R: places.append([t['place'], t.get('name:vi') or t.get('name'), round(x), round(y)])
    meta = dict(lat0=L['lat0'], lon0=L['lon0'], R=R, half=half, N=N, hmin=round(hmin, 2), hmax=round(hmax, 2), places=places,
                ghiChu='Toạ độ m: x Đông, y Bắc (Blender). Độ cao thật (chưa phóng đại). Lọc 1965 (sơ bộ, PHỎNG DỰNG): biển theo DEM (≤ 0,6 m nối ra khơi), '
                       f'không vẽ {bo_duong} đoạn đường hôm nay (cao tốc, khu công nghiệp, cảng Dung Quất, đường mới theo tên); ruộng, làng, đồi cát là MINH HOẠ. Nhãn places là tên hiện nay.',
                nguon='DEM: AWS Terrain Tiles (Terrarium); bờ, sông, đường, điểm dân cư: © OpenStreetMap contributors (ODbL), tải 30/11/2026')
    json.dump(meta, open(f'{ra}/meta.json', 'w'), ensure_ascii=False)
    print(ten, 'hmin %.1f hmax %.1f' % (hmin, hmax), 'bien %.1f%%' % (bien.mean() * 100), 'song %.2f%%' % (song.mean() * 100), 'bo duong', bo_duong, 'nhan', len(places))
