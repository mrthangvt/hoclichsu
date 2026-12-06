"""Dựng rieng.js của gói chien-dich-viet-bac-1947 từ rieng.js Biên Giới 1950 (V0.6): giữ bộ máy chung (công cụ dàn cảnh, rừng, đường,
nhân vật đã duyệt, khí tài, âm thanh), thay địa danh, mảnh địa hình và toàn bộ khối dàn cảnh 12 hồi bằng vb47_canh.js.
Trong vb47_canh.js, dòng '@@CHEP:a-b@@' chép nguyên các dòng a..b (đánh số theo rieng.js Biên Giới 1950) — các hàm dùng chung đã sửa lỗi ở BG50.
python3 rieng_vb47.py <rieng.js BG50> <vb47_canh.js> <rieng.js ra>"""
import re, sys
SRC, CANH, OUT = sys.argv[1:4]
B = open(SRC, encoding='utf-8').read().split('\n')
L = lambda a, b: B[a - 1:b]
def tim(pre, a=0):
    for i in range(a, len(B)):
        if B[i].startswith(pre): return i + 1
    raise SystemExit('không thấy: ' + pre)
# ---- khối dàn cảnh
canh = []
for d in open(CANH, encoding='utf-8').read().split('\n'):
    m = re.fullmatch(r'@@CHEP:(\d+)-(\d+)@@', d.strip())
    canh += L(int(m[1]), int(m[2])) if m else [d]
a = tim('  // ================================================================== BIÊN GIỚI 1950 · DÀN CẢNH')
b = tim('  apDungCL();', a)
assert b - a > 600, (a, b)
out = B[:a - 1] + canh + B[b - 1:]
s = '\n'.join(out)
def R(x, y, n=1):
    global s
    c = s.count(x)
    if c != n: raise SystemExit(f'thay {c} lần (cần {n}): {x[:90]}')
    s = s.replace(x, y)
R('// Chiến dịch Biên Giới Thu – Đông 1950 · phần riêng của trận', '// Chiến dịch Việt Bắc Thu – Đông 1947 · phần riêng của trận')
R('// Sa bàn Chiến dịch Biên Giới Thu – Đông 1950 — three.js (dựng từ rieng.js Bình Giã 1964 bằng tools/sa_ban/bg50/rieng_tu_bg.py)',
  '// Sa bàn Chiến dịch Việt Bắc Thu – Đông 1947 — three.js (dựng từ rieng.js Biên Giới 1950 V0.6 bằng tools/sa_ban/vb47/rieng_vb47.py)')
s = re.sub(r"const TEN_TANG = \{[^}]*\};", "const TEN_TANG = { 'chien-dich': 'Việt Bắc: Cao Bằng – Bắc Kạn – Tuyên Quang – Đoan Hùng' };", s, count=1)
R("const VUNG = await Promise.all(['dong-khe', 'coc-xa'].map(", "const VUNG = await Promise.all(['bac-kan', 'doan-hung', 'khe-lau', 'bong-lau', 'cao-bang', 'deo-giang', 'atk'].map(")
# lưới mảnh: số ô theo bán kính (7 mảnh — giữ bộ nhớ vừa phải)
R("    const gan = luoi(768, true), xa = luoi(128, false);", "    const GV = ['bong-lau', 'deo-giang', 'bac-kan'].includes(V.ten) ? 768 : Math.min(768, Math.round(V.R / 6.5)), gan = luoi(GV, true), xa = luoi(96, false);   /* VB47: mảnh có đường xe chạy lưới dày 7,8 m để san mặt đường */")
R("    V.TH = gan.TH_; V.G = 768;", "    V.TH = gan.TH_; V.G = GV;")
R("progress(0.35, 'Đang dựng địa hình Đường số 4 – Đông Khê – Cốc Xá…');", "progress(0.35, 'Đang dựng địa hình núi rừng Việt Bắc…');")
i0 = s.index('const MOC = {'); i1 = s.index('\n', s.index('const MOC_MB'))
s = s[:i0] + """const MOC = {
  backan: [22.1514, 105.8377, 'Thị xã Bắc Kạn'], baiDu: [22.1400, 105.8270, 'Bãi nhảy dù (MINH HOẠ)'], bkRung: [22.1445, 105.8170, 'Bìa rừng — du kích, tự vệ (MINH HOẠ)'],
  caobang: [22.6658, 106.2588, 'Thị xã Cao Bằng'], caoXa: [22.6700, 106.2440, 'Đồi súng phòng không (ước lượng)'], thatKhe: [22.2562, 106.4760, 'Thất Khê'], dongKhe: [22.4295, 106.4317, 'Đông Khê'],
  bongLau: [22.3200, 106.4580, 'Đèo Bông Lau (ước lượng)'], doanHung: [21.6432, 105.1905, 'Ngã ba Đoan Hùng (sông Lô – sông Chảy)'], kheLau: [21.9046, 105.1923, 'Khe Lau (ngã ba sông Lô – sông Gâm)'],
  tuyenQuang: [21.8200, 105.2175, 'Tuyên Quang'], chiemHoa: [22.1439, 105.2715, 'Chiêm Hóa'], choDon: [22.1576, 105.5946, 'Chợ Đồn'], choMoi: [21.9015, 105.7938, 'Chợ Mới'],
  phuThong: [22.2731, 105.8794, 'Phủ Thông'], deoGiang: [22.2320, 105.8800, 'Đèo Giàng (ước lượng)'], atk: [21.9300, 105.6280, 'ATK Định Hóa — sở chỉ huy (MINH HOẠ vị trí)'], choChu: [21.9114, 105.6433, 'Chợ Chu (Định Hóa)'],
};
const MOC_TANG = { 'chien-dich': ['backan', 'caobang', 'doanHung', 'kheLau', 'tuyenQuang'] };
const MOC_LON = new Set(['backan', 'caobang', 'tuyenQuang', 'thatKhe', 'doanHung', 'kheLau', 'choDon', 'choMoi']);
const MOC_MB = new Set(Object.keys(MOC));""" + s[i1:]
s = re.sub(r"const MOC_HOI = \{[^}]*\};", "const MOC_HOI = { C01: 'atk', C02: 'caobang', C03: 'baiDu', C04: 'baiDu', C05: 'caoXa', C06: 'atk', C07: 'deoGiang', C08: 'doanHung', C09: 'bongLau', C10: 'kheLau', C11: 'deoGiang', C12: 'atk' };", s, count=1)
R(" dongNap('bac', 'bac-ho', 'bac-ho', 3, [[1, 1, 1]]);", "")
R("const y = mep ? hG(x, z) + 0.03 : Math.max(hG(x, z), r.hm - 0.3) + 0.07 + kh * 0.03 * h2;", "const y = mep ? hG(x, z) + 0.03 : hG(x, z) + 0.07 + kh * 0.03 * h2;   /* VB47: mặt đường bám đất (đường dốc ngang trên sườn núi — trước nâng tới 1 m, người đi lề thấp bị lún) */")
R("const tre = 0x9c8656, hom = 0x4b4a2e, CANG_Y = 0.9;", "const tre = 0x9c8656, hom = 0x4b4a2e, CANG_Y = 0.74;   /* VB47 (anh Thắng 06/12: cáng hạ thấp cho khớp hai tay): lòng bàn tay động tác 'khieng' đo trên dan-cong.nvz 0,70–0,76 m, cách tim 0,23 m */")
R("const cang = [...[-0.26, 0.26].map((x) =>", "const cang = [...[-0.235, 0.235].map((x) =>")
R("const HCM_BED = ['xetang', 'gio', 'ak47', 'maybay', 'oto', 'trucan', 'lua', 'maybaynb'],", "const HCM_BED = ['xetang', 'gio', 'ak47', 'maybay', 'oto', 'trucan', 'lua', 'maybaynb', 'c47'],   /* VB47: tiếng động cơ cánh quạt C-47 (lấy từ gói Ấp Bắc) */")
R("o.traverse((c) => { if (c.name) X.N[c.name] = c; if (c.isMesh) c.frustumCulled = false; }); X.o = o;", "o.traverse((c) => { if (c.name) X.N[c.name] = c; if (c.isMesh) c.frustumCulled = false; }); X.o = o; if (!o.__kho) try { KHO.dangKy(o, ma); } catch (e) {}   /* VB47: khí tài gói (props/khi-tai) cũng vào KHO — cánh quạt quay, bánh xe lăn theo quãng đường */")
R("clip = NGOI_OK.has(clip) ? clip : clip === 'ngoiXe' || clip === 'ngoi' ? 'ngoi' : DI_BO.has(clip) ? 'di' : 'dung'; }", "clip = NGOI_OK.has(clip) ? clip : clip === 'ngoiXe' || clip === 'ngoi' ? 'ngoi' : (clip === 'chay' || clip === 'xung') ? clip : DI_BO.has(clip) ? 'di' : 'dung'; }   /* VB47: 'chay' không đổi thành 'di' (người dời 3,3 m/s mà chân bước 1 m/s → trượt) */")
R("const SG = LL(MOC.dkTown[0], MOC.dkTown[1], 0);", "const SG = LL(MOC.backan[0], MOC.backan[1], 0);")
s = re.sub(r"  return \{ all: \[0, 0, R \* 1\.9, 180, 45\], dongkhe:[^\n]*",
  "  return { all: [0, 0, R * 1.9, 180, 45], backan: v('backan', 4000, 200, 35), caobang: v('caobang', 3000, 200, 35), doanhung: v('doanHung', 3000, 230, 35), khelau: v('kheLau', 2600, 200, 35), bonglau: v('bongLau', 3000, 200, 35), deogiang: v('deoGiang', 2600, 200, 35), atk: v('atk', 1500, 230, 30) };", s, count=1)
i0 = s.index("      const L = [['Thị trấn Đông Khê, trên Đường số 4'"); i1 = s.index("      return L.filter((q) => Math.hypot(q[1], q[2]) < R * 0.95); })();", i0)
s = s[:i0] + """      const L = [['Thị xã Bắc Kạn, trên Đường số 3', P('backan').x + 20, P('backan').z + 30, 2, [P('baiDu').x, P('baiDu').z]], ['Bãi nhảy dù Bắc Kạn', P('baiDu').x, P('baiDu').z, 2, [P('backan').x, P('backan').z]],
        ['Ngã ba Đoan Hùng, bờ sông Lô', P('doanHung').x + 120, P('doanHung').z, 2, [P('doanHung').x, P('doanHung').z]], ['Khe Lau, ngã ba sông Lô – sông Gâm', P('kheLau').x + 120, P('kheLau').z, 2, [P('kheLau').x, P('kheLau').z]],
        ['Đèo Bông Lau, Đường số 4', P('bongLau').x, P('bongLau').z, 2, [P('dongKhe').x, P('dongKhe').z]], ['Trên cao, nhìn toàn Việt Bắc', P('backan').x, P('backan').z + 30000, 9000, [P('backan').x, P('backan').z]]];
""" + s[i1:]
s = s.replace('// đứng xem (Biên Giới 1950)', '// đứng xem (Việt Bắc 1947)')
i0 = s.index('const NGAY_HOI = {'); i1 = s.index('\nconst MOC_NGAY', i0)
s = s[:i0] + """const NGAY_HOI = { C01: ['', 'Mùa thu 1947', 'Núi rừng Việt Bắc'], C02: ['', 'Năm 1947', 'Kế hoạch tiến công của Pháp'], C03: ['Rạng sáng', '7.10.1947', 'Thung lũng Bắc Kạn'],
  C04: ['', '7.10.1947', 'Bắc Kạn, Chợ Mới, Chợ Đồn'], C05: ['', '9.10.1947', 'Cao Bằng'], C06: ['', '15.10.1947', 'Chỉ thị phá cuộc tiến công mùa đông'], C07: ['', 'Tháng 10 – 11.1947', 'Đường số 3'],
  C08: ['', '23 – 24.10.1947', 'Đoan Hùng, sông Lô'], C09: ['', '30.10.1947', 'Đèo Bông Lau, Đường số 4'], C10: ['', '10.11.1947', 'Khe Lau, sông Lô'], C11: ['', '21.11 – 15.12.1947', 'Pháp rút khỏi Việt Bắc · Đèo Giàng'],
  C12: ['', '20.12.1947', 'Việt Bắc đứng vững'] };""" + s[i1:]
open(OUT, 'w', encoding='utf-8').write(s)
print('ok', len(s.split('\n')), 'dòng')
