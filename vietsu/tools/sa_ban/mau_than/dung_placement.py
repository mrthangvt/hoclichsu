"""placement.json cho sa bàn Tết Mậu Thân 1968: nhà phố (MINH HOẠ), các tuyến phố, khuôn viên, đường băng, tường Kinh thành Huế… lấy từ OSM hôm nay,
toạ độ three (x Đông, z Nam, m) của từng tầng, ghi theo tầng: out['tang'][<tầng>] = {duong, vung, nha, moc}.

python3 dung_placement.py <hcm1975_osm.json> <mauthan1968_du-lieu.json> <thư mục gói>
- sai-gon: OSM nội đô của gói HCM 1975 (tải 24/11/2026). Nhà ống xếp dãy mặt tiền dọc đường trong vùng nội thành Sài Gòn – Chợ Lớn năm 1968 (ƯỚC LƯỢNG),
  chừa sân bay Tân Sơn Nhất, khuôn viên Bộ Tổng tham mưu (nay Bộ Tư lệnh Quân khu 7), Dinh Độc Lập, Toà Đại sứ Mỹ, Đài phát thanh, công viên, nước.
- hue: OSM Huế (tải 26/11/2026). Nhà trong khu dân cư OSM và trong Kinh thành (chừa Hoàng thành), mái ngói thấp.
Cách xếp nhà theo tools/sa_ban/dbpk/dung_placement.py (Điện Biên Phủ trên không V0.2)."""
import json, math, sys, re
import numpy as np
from PIL import Image, ImageDraw
from pathlib import Path
HCM = json.load(open(sys.argv[1])); F = json.load(open(sys.argv[2])); GOI = Path(sys.argv[3])
out = {'note': 'Toạ độ three (x Đông, z Nam, m) theo tầng (out.tang.<tầng>). Nhà, vị trí, kích thước là MINH HOẠ (OSM hôm nay + vùng nội thành 1968 ước lượng). Dựng bằng tools/sa_ban/mau_than/dung_placement.py.',
       'inst': {}, 'groups': [], 'duong': {}, 'vung': {}, 'tang': {}}
def khung(tang):
    m = json.load(open(GOI / ('terrain/meta.json' if tang == 'sai-gon' else f'terrain/{tang}/meta.json')))
    kx = 111320.0 * math.cos(math.radians(m['lat0'])); ky = 110574.0
    return (lambda lo, la: (round((lo - m['lon0']) * kx, 1), round(-(la - m['lat0']) * ky, 1))), m
def noi(ways):
    segs = [list(map(tuple, g)) for g in ways]; best = []
    while segs:
        r = segs.pop(0); ch = True
        while ch:
            ch = False
            for i, s in enumerate(segs):
                if s[0] == r[-1]: r += s[1:]
                elif s[-1] == r[-1]: r += s[::-1][1:]
                elif s[-1] == r[0]: r = s[:-1] + r
                elif s[0] == r[0]: r = s[::-1][:-1] + r
                else: continue
                segs.pop(i); ch = True; break
        if len(r) > len(best): best = r
    return best
def dai(P): return sum(math.dist(a, b) for a, b in zip(P, P[1:]))
HW = {'trunk': 10, 'primary': 9, 'secondary': 7.5, 'tertiary': 6, 'residential': 3.2, 'unclassified': 3.5, 'living_street': 3}
UT = ['trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'living_street', 'residential']
DUONG_MOI = re.compile(r'cao tốc|Võ Văn Kiệt|Nguyễn Hữu Cảnh|Tố Hữu|Võ Nguyên Giáp|Võ Chí Công|Phú Xuân|Dã Viên|Nguyễn Hoàng|Cầu vượt|cầu vượt|Metro|Trường Sơn', re.I)

def xep_nha(T, O, cho_phep, chan_them, R_O=1.5, cap=999999, seed=1968, ngo=0.62):
    """nhà ống dãy mặt tiền dọc đường OSM; cho_phep: list đa giác (lon, lat) vùng được đặt; chan_them: list (đa giác three) chặn thêm"""
    xy = [T(lo, la) for P in cho_phep for lo, la in P]
    X0, X1 = min(p[0] for p in xy) - 50, max(p[0] for p in xy) + 50; Z0, Z1 = min(p[1] for p in xy) - 50, max(p[1] for p in xy) + 50
    NX, NZ = int((X1 - X0) / R_O) + 1, int((Z1 - Z0) / R_O) + 1; gp = lambda x, z: ((x - X0) / R_O, (z - Z0) / R_O)
    roadI = Image.new('L', (NX, NZ), 0); dr = ImageDraw.Draw(roadI); DS = []
    for e in O:
        if e['t'] != 'w': continue
        hw = e['tags'].get('highway'); rl = e['tags'].get('railway') == 'rail'
        if hw in HW or rl:
            P = [T(lo, la) for lo, la in e['g']]; w = 4 if rl else HW[hw]
            dr.line([gp(*q) for q in P], fill=255, width=max(1, round(2 * w / R_O)))
            if hw in HW and e['tags'].get('bridge') != 'yes' and e['tags'].get('tunnel') != 'yes' and not DUONG_MOI.search(e['tags'].get('name') or ''): DS.append((hw, w, P))
    watI = Image.new('L', (NX, NZ), 0); dw = ImageDraw.Draw(watI)
    for e in O:
        t = e['tags']
        if t.get('natural') == 'water' or t.get('leisure') in ('park', 'pitch', 'golf_course') or t.get('landuse') in ('cemetery', 'military', 'grass') or t.get('aeroway') == 'aerodrome' or t.get('amenity') in ('grave_yard',):
            gs = [e['g']] if e['t'] == 'w' else [m['g'] for m in e.get('m', []) if m['role'] == 'outer']
            for g in gs:
                if len(g) > 2: dw.polygon([gp(*T(lo, la)) for lo, la in g], fill=255)
        if e['t'] == 'w' and t.get('waterway') in ('river', 'canal'): dw.line([gp(*T(lo, la)) for lo, la in e['g']], fill=255, width=max(1, round(30 / R_O)))
    for g in chan_them: dw.polygon([gp(x, z) for x, z in g], fill=255)
    okI = Image.new('L', (NX, NZ), 0); do_ = ImageDraw.Draw(okI)
    for P in cho_phep: do_.polygon([gp(*T(lo, la)) for lo, la in P], fill=255)
    CHAN = (np.array(roadI) > 0) | (np.array(watI) > 0) | (np.array(okI) == 0); OCC = np.zeros_like(CHAN)
    rng = np.random.default_rng(seed)
    def dat(cx, cz, yaw, w, d):
        c, s_ = math.cos(yaw), math.sin(yaw); us = np.arange(-w / 2 + 0.4, w / 2 - 0.39, R_O * 0.8); vs = np.arange(-d / 2 + 0.4, d / 2 - 0.39, R_O * 0.8)
        U, V = np.meshgrid(us, vs); X = cx + U * c + V * s_; Z = cz - U * s_ + V * c
        i = ((Z - Z0) / R_O).astype(int); j = ((X - X0) / R_O).astype(int)
        if i.min() < 0 or j.min() < 0 or i.max() >= NZ or j.max() >= NX: return False
        if CHAN[i, j].any() or OCC[i, j].any(): return False
        OCC[i, j] = True; return True
    nha = []
    def them(cx, cz, yaw, w, d):
        if len(nha) >= cap or not dat(cx, cz, yaw, w, d): return False
        tang = 1 + (rng.random() < 0.35) + (rng.random() < 0.1); h = 3.2 * tang + rng.uniform(-0.3, 0.6)
        nha.append([round(cx, 1), round(cz, 1), round(yaw, 2), round(w, 1), round(d, 1), round(h, 1), int(rng.random() * 4)]); return True
    def mat_tien(P, hw, rong, sau, tre, ra, cb):
        for sg in (-1, 1):
            for a, b in zip(P, P[1:]):
                L = math.dist(a, b)
                if L < 3: continue
                fx, fz = (b[0] - a[0]) / L, (b[1] - a[1]) / L; nx, nz = fz * sg, -fx * sg
                s = rng.uniform(0, 2)
                while s < L - 2:
                    w = rng.uniform(*rong); d = rng.uniform(*sau); off = hw + ra + d / 2
                    cx, cz = a[0] + fx * (s + w / 2) + nx * off, a[1] + fz * (s + w / 2) + nz * off
                    yaw = math.atan2(-nx, -nz)
                    if cb(cx, cz, yaw, w, d): s += w + rng.uniform(0, tre)
                    else: s += 2.0
    DS.sort(key=lambda r: UT.index(r[0]))
    for hw, w, P in DS:
        if hw in ('residential', 'living_street', 'unclassified'): mat_tien(P, w, (4.0, 7.0), (8, 13), 1.5, 0.6, lambda *q: rng.random() < ngo or them(*q))
        else: mat_tien(P, w, (4.2, 7.5), (10, 15), 0.4, 2.5, them)
    return nha

# ================= Sài Gòn (tầng sai-gon = nội đô gói HCM 1975)
T, M = khung('sai-gon'); O = H = HCM['layers'][1]['el']
D = {}
def ten_w(rx, hw=None):
    return [e['g'] for e in O if e['t'] == 'w' and re.search(rx, e['tags'].get('name') or '') and (hw is None or e['tags'].get('highway') in hw)]
for k, rx, hw in [('leduan', r'^Lê Duẩn$', ('primary', 'secondary')), ('macdinhchi', r'^Mạc Đĩnh Chi$', ('tertiary',)), ('nguyendinhchieu', r'^Nguyễn Đình Chiểu$', ('secondary', 'tertiary')),
                  ('dinhtienhoang', r'^Đinh Tiên Hoàng$', ('primary',)), ('hoangvanthu', r'^Hoàng Văn Thụ$', ('primary',)), ('cmt8', r'^Cách Mạng Tháng Tám$', ('primary',)),
                  ('lythuongkiet', r'^Lý Thường Kiệt$', ('primary',)), ('haibatrung', r'^Hai Bà Trưng$', ('primary',)), ('nguyenbinhkhiem', r'^Nguyễn Bỉnh Khiêm$', ('primary', 'secondary')),
                  ('vovantan', r'^Võ Văn Tần$', ('secondary',)), ('nguyenthiminhkhai', r'^Nguyễn Thị Minh Khai$', ('primary', 'secondary')), ('nguyendu', r'^Nguyễn Du$', ('secondary', 'tertiary')),
                  ('tranhungdao', r'^Trần Hưng Đạo$', ('primary', 'secondary')), ('nguyentrai', r'^Nguyễn Trãi$', ('primary', 'secondary')), ('3thang2', r'^Ba Tháng Hai$|^3 Tháng 2$', ('primary',))]:
    P = noi(ten_w(rx, hw)); D[k] = [T(lo, la) for lo, la in P]; print('sg', k, len(P), round(dai(D[k])), 'm')
for e in O:
    if e['t'] == 'w' and e['tags'].get('aeroway') == 'runway':
        D['rw_' + e['tags'].get('ref', '?').replace('/', '_')] = [T(lo, la) for lo, la in e['g']]
V = {}
def vung(rx, key, typ=None):
    for e in O:
        if e['t'] == 'w' and re.search(rx, e['tags'].get('name') or '') and (typ is None or typ(e['tags'])) and len(e['g']) > 3:
            V[key] = [T(lo, la) for lo, la in e['g']]; return e['g']
g_tsn = vung(r'^Sân bay quốc tế Tân Sơn Nhất$', 'tsn'); g_qk7 = vung(r'^Bộ Tư lệnh Quân khu 7$', 'qk7', lambda t: t.get('landuse') == 'military'); g_dinh = vung(r'^Dinh Độc Lập$', 'dinh')
print('vung', {k: len(v) for k, v in V.items()})
# vùng nội thành Sài Gòn – Chợ Lớn – Gia Định năm 1968 (ƯỚC LƯỢNG theo bản đồ Sài Gòn 1960 ở mức khu phố)
NOI_SG = [(10.806, 106.664), (10.803, 106.690), (10.797, 106.703), (10.792, 106.712), (10.776, 106.712), (10.766, 106.707), (10.752, 106.692), (10.746, 106.672),
          (10.746, 106.650), (10.752, 106.638), (10.765, 106.632), (10.785, 106.640), (10.796, 106.652)]
tron = lambda lat, lon, r: [(T(lon, lat)[0] + r * math.cos(a), T(lon, lat)[1] + r * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 24)]
MOC_SG = {'dsq': (10.7832, 106.7008), 'dai': (10.7893, 106.7007), 'dinh': (10.77694, 106.69534), 'jgs': (10.80326, 106.67153), 'phutho': (10.7659, 106.6546)}
chan = [tron(*MOC_SG['dsq'], 75), tron(*MOC_SG['dai'], 60), tron(10.7655, 106.6555, 260)]
for k in ('dinh',):
    if k in V: chan.append(V[k])
nha_sg = xep_nha(T, O, [[(lo, la) for la, lo in NOI_SG]], chan, cap=24000, seed=1968)
print('nhà Sài Gòn', len(nha_sg))
out['tang']['sai-gon'] = {'duong': D, 'vung': V, 'nha': nha_sg, 'moc': {k: T(lo, la) for k, (la, lo) in MOC_SG.items()}}

# ================= Huế
T, M = khung('hue'); O = F['osm']['hue']
D = {}; V = {}
def ten_w(rx, hw=None):
    return [e['g'] for e in O if e['t'] == 'w' and re.search(rx, e['tags'].get('name') or '') and (hw is None or e['tags'].get('highway') in hw)]
for k, rx, hw in [('truongtien', r'^Cầu Trường Tiền$', None), ('leloi', r'^Lê Lợi$', ('primary', 'secondary', 'tertiary')), ('tranhungdao', r'^Trần Hưng Đạo$', ('primary', 'secondary', 'tertiary')),
                  ('dinhtienhoang', r'^Đinh Tiên Hoàng$', ('secondary', 'tertiary', 'primary')), ('mai', r'^Mai Thúc Loan$', ('secondary', 'tertiary')), ('lethanhton', r'^Lê Thánh Tôn$', ('secondary', 'tertiary', 'residential')),
                  ('hungvuong', r'^Hùng Vương$', ('trunk', 'primary')), ('chiLang', r'^Chi Lăng$', ('secondary', 'tertiary')), ('ledua', r'^Lê Duẩn$', ('primary',)), ('dangdung', r'^Đặng Dung$', None)]:
    P = noi(ten_w(rx, hw)); D[k] = [T(lo, la) for lo, la in P]; print('hue', k, len(P), round(dai(D[k])), 'm')
TUONG = []
for e in O:
    t = e['tags']
    if e['t'] == 'r' and t.get('name') == 'Vòng Thành':
        for m in e['m']:
            if len(m['g']) > 1: TUONG.append([T(lo, la) for lo, la in m['g']])
    if e['t'] == 'w' and t.get('barrier') == 'city_wall':
        TUONG.append([T(lo, la) for lo, la in e['g']])
V['tuong'] = TUONG; print('tường thành', len(TUONG), 'đoạn', round(sum(dai(P) for P in TUONG)), 'm')
CONG = {}
for e in O:
    t = e['tags']
    if t.get('historic') == 'city_gate' and t.get('name') and e['t'] == 'w':
        g = e['g']; CONG[t['name']] = T(sum(p[0] for p in g) / len(g), sum(p[1] for p in g) / len(g))
    if e['t'] == 'w' and t.get('name') == 'Ngọ Môn' and t.get('building'): V['ngomon'] = [T(lo, la) for lo, la in e['g']]
    if e['t'] == 'w' and t.get('name') in ('Điện Thái Hòa', 'Điện Kiến Trung') and t.get('building'): V['thaihoa' if 'Thái' in t['name'] else 'kientrung'] = [T(lo, la) for lo, la in e['g']]
    if e['t'] == 'w' and t.get('name') in ('Kỳ Đài', 'Phu Văn Lâu') :
        V['kydai' if t['name'] == 'Kỳ Đài' else 'phuvanlau'] = [T(lo, la) for lo, la in e['g']]
V['cong'] = CONG; print('cổng', list(CONG))
kt = None
for e in O:
    if e['t'] == 'r' and e['tags'].get('name') == 'Kinh thành Huế':
        segs = [m['g'] for m in e['m'] if m['role'] == 'outer']; kt = noi(segs)
if kt: V['kinhthanh'] = [T(lo, la) for lo, la in kt]
cho = []
for e in O:
    t = e['tags']
    if t.get('landuse') == 'residential':
        if e['t'] == 'w' and len(e['g']) > 3: cho.append(e['g'])
        elif e['t'] == 'r': cho += [m['g'] for m in e['m'] if m['role'] == 'outer' and len(m['g']) > 3]
if kt: cho.append(kt)
HT = (16.4697, 107.5778)
chan = [[(T(HT[1], HT[0])[0] + 340 * math.cos(a), T(HT[1], HT[0])[1] + 340 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 32)]]
nha_hue = xep_nha(T, O, cho, chan, cap=11000, seed=1868, ngo=0.5)
print('nhà Huế', len(nha_hue))
MOC_HUE = {'kydai': (16.4663, 107.5802), 'ngomon': (16.4676, 107.5789), 'hoangthanh': HT, 'mangca': (16.4884, 107.5752), 'truongtien': (16.4689, 107.5889), 'dongba': (16.4734, 107.5887),
           'quochoc': (16.4609, 107.5825), 'phucam': (16.4529, 107.5875), 'thuongtu': (16.4698, 107.5841)}
out['tang']['hue'] = {'duong': D, 'vung': V, 'nha': nha_hue, 'moc': {k: T(lo, la) for k, (la, lo) in MOC_HUE.items()}}
s = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
open(GOI / 'placement.json', 'w').write(s); print('placement.json', round(len(s) / 1024), 'KB')
