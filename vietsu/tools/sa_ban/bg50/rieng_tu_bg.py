"""Dựng rieng.js cho sa bàn Chiến dịch Biên Giới Thu – Đông 1950 từ rieng.js của gói Bình Giã 1964 (bộ máy 2.2.0, V0.1 04/12/2026):
giữ phần máy móc chung (bầu trời, nhãn, giao tranh, vệt đạn, voice, nhạc, đi bộ, kho khí tài, ghép mảnh chi tiết, tách xe, đẩy người khỏi thân xe, công cụ hào, lô cốt, cờ)
và thay khối dàn cảnh Bình Giã bằng bien_dao_bg50_than.js + bien_dao_bg50_canh.js + bien_dao_bg50_may.js; thay mốc, mảnh chi tiết, góc nhìn, chữ ngày, nhạc, bảng khí tài kho,
nhân vật (bộ đội 1950, lính Pháp, dân công, Đại tướng — nướng từ mẫu kho Điện Biên Phủ), cờ (đỏ sao vàng / tam tài Pháp).
python3 rieng_tu_bg.py <packs/chien-dich-binh-gia-1964/rieng.js> <packs/chien-dich-bien-gioi-1950/rieng.js>"""
import sys, json
from pathlib import Path
D = Path(__file__).resolve().parent
src, dst = Path(sys.argv[1]), Path(sys.argv[2]); s = src.read_text()
def rep(a, b, n=1):
    global s
    assert a in s, ('không thấy', a[:120]); s = s.replace(a, b, n)
def khoi(dau, cuoi, moi):
    global s
    a = s.index(dau); b = s.index(cuoi, a) + len(cuoi); s = s[:a] + moi + s[b:]
# 1. khối dàn cảnh Bình Giã → Biên Giới 1950
a = s.index('  // ================================================================== BÌNH GIÃ 1964–1965 · V0.1 (03/12/2026) — PHẦN DỰNG CẢNH')
cuoi = '  apDungCL();\n}\n'; b = s.index(cuoi, a) + len(cuoi)
s = s[:a] + (D / 'bien_dao_bg50_than.js').read_text().rstrip() + '\n' + (D / 'bien_dao_bg50_canh.js').read_text().rstrip() + '\n' + (D / 'bien_dao_bg50_may.js').read_text() + s[b:]
rep("const rr = rndS(1964);", "const rr = rndS(1950);")
rep("const CO_TA = 'co-mtdtgp';", "const CO_TA = 'co-qgp';")
s = s.replace('Chiến dịch Bình Giã 1964–1965 · phần riêng của trận', 'Chiến dịch Biên Giới Thu – Đông 1950 · phần riêng của trận')
s = s.replace('// Sa bàn Chiến dịch Bình Giã 1964–1965 — three.js (dựng từ rieng.js Tây Nguyên 1975 bằng tools/sa_ban/bg64/rieng_tu_tn.py)', '// Sa bàn Chiến dịch Biên Giới Thu – Đông 1950 — three.js (dựng từ rieng.js Bình Giã 1964 bằng tools/sa_ban/bg50/rieng_tu_bg.py)')
# 2. tầng, mảnh chi tiết
khoi("const TEN_TANG = {", "};", "const TEN_TANG = { 'chien-dich': 'Cao Bằng – Đông Khê – Thất Khê', 'dong-khe': 'Đông Khê – Nà Lạn', 'coc-xa': 'Cốc Xá – điểm cao 477' };")
rep("['binh-gia', 'duong-2'].map(async (ten) => {", "['dong-khe', 'coc-xa'].map(async (ten) => {")
rep("progress(0.35, 'Đang dựng địa hình Bình Giã – Đường số 2…');", "progress(0.35, 'Đang dựng địa hình Đường số 4 – Đông Khê – Cốc Xá…');")
rep("const r0 = V.R - 700;", "const r0 = V.R - 600;")
rep("if ((x - V.cx) ** 2 + (z - V.cz) ** 2 < r0 * r0) HG[i * NG + j] -= 90; }", "if ((x - V.cx) ** 2 + (z - V.cz) ** 2 < r0 * r0) HG[i * NG + j] -= 160; }   /* vùng núi: lưới nền thô cao hơn lòng thung của mảnh tới ~120 m */")
# 3. mốc — vị trí ƯỚC LƯỢNG / MINH HOẠ ghi rõ (sources.json › viTri)
khoi('const MOC = {', "const MOC_MB = new Set(Object.keys(MOC));", """const MOC = {
  caobang: [22.6658, 106.2588, 'Thị xã Cao Bằng'], dkTown: [22.4295, 106.4317, 'Đông Khê'], dongkhe: [22.43277, 106.43306, 'Cứ điểm Đông Khê (đồn chính — vị trí MINH HOẠ)'], thatkhe: [22.2562, 106.4760, 'Thất Khê'],
  yenngua: [22.42341, 106.43100, 'Yên Ngựa (MINH HOẠ)'], phiakhoa: [22.43071, 106.43889, 'Phìa Khóa (MINH HOẠ)'], camphay: [22.43586, 106.42971, 'Cạm Phầy (MINH HOẠ)'],
  nalan: [22.4080, 106.4640, 'Đài quan sát Nà Lạn (ước lượng)'], nalanBan: [22.4060, 106.4675, 'Bản Nà Lạn (MINH HOẠ)'], cocxa: [22.4000, 106.3710, 'Thung lũng Cốc Xá (ước lượng)'],
  d477: [22.3929, 106.3443, 'Điểm cao 477 (ước lượng)'], napa: [22.3850, 106.4300, 'Na Pá (ước lượng)'], namnang: [22.49966, 106.38549, 'Nậm Nàng (ước lượng)'],
  quangliet: [22.4400, 106.3420, 'Đường mòn Quang Liệt (hướng MINH HOẠ)'], sch: [22.4400, 106.4620, 'Sở chỉ huy chiến dịch (MINH HOẠ)'], phao1: [22.4400, 106.4470, 'Trận địa sơn pháo (MINH HOẠ)'],
  phao2: [22.4230, 106.4180, 'Trận địa sơn pháo (MINH HOẠ)'], kho: [22.4450, 106.4680, 'Kho, trạm tiếp tế (MINH HOẠ)'], quany: [22.4435, 106.4550, 'Trạm quân y (MINH HOẠ)'],
  baitap: [22.4470, 106.4450, 'Bãi tập công đồn (MINH HOẠ)'], banDK1: [22.4365, 106.4255, 'Bản'], banDK2: [22.4180, 106.4410, 'Bản'], banDK3: [22.3990, 106.3880, 'Bản'],
};
const MOC_TANG = { 'chien-dich': ['caobang', 'dkTown', 'thatkhe', 'cocxa', 'd477', 'nalan'] };
const MOC_LON = new Set(['caobang', 'dkTown', 'thatkhe']);
const MOC_MB = new Set(Object.keys(MOC).filter((k) => !/^banDK|nalanBan/.test(k)));""")
khoi("const MOC_HOI = {", "};", "const MOC_HOI = { C01: 'dkTown', C02: 'dkTown', C03: 'kho', C04: 'sch', C05: 'dongkhe', C06: 'dongkhe', C07: 'napa', C08: 'cocxa', C09: 'd477', C10: 'thatkhe', C11: 'dkTown', C12: 'dkTown' };")
s = s.replace("flyTo(A.x, A.z, MOC_LON.has(name) ? 6000 : 1500)", "flyTo(A.x, A.z, MOC_LON.has(name) ? 7000 : 1600)")
# 4. góc nhìn, chỗ đứng xem
khoi('const VIEWS = (() => {', '})();', """const VIEWS = (() => {
  const v = (k, d, az, el) => { const [la, lo] = MOC[k]; return [LLx(la, lo), LLz(la, lo), d, az, el]; };
  return { all: [0, 0, R * 1.9, 180, 45], dongkhe: v('dongkhe', 2400, 200, 35), cocxa: v('cocxa', 2200, 230, 35), d477: v('d477', 2000, 200, 35), nalan: v('nalan', 1500, 230, 30), caobang: v('caobang', 5000, 200, 40), thatkhe: v('thatkhe', 5000, 200, 40) };
})();""")
khoi("  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem (Bình Giã 1964)", '})();', """  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem (Biên Giới 1950)
      const L = [['Thị trấn Đông Khê, trên Đường số 4', P('dkTown').x + 20, P('dkTown').z + 30, 2, [P('dongkhe').x, P('dongkhe').z]], ['Đài quan sát Nà Lạn (ước lượng)', P('nalan').x, P('nalan').z, 2, [P('dongkhe').x, P('dongkhe').z]],
        ['Thung lũng Cốc Xá', P('cocxa').x + 60, P('cocxa').z + 60, 2, [P('cocxa').x, P('cocxa').z]], ['Điểm cao 477 (ước lượng)', P('d477').x, P('d477').z, 2, [P('cocxa').x, P('cocxa').z]],
        ['Trên cao, nhìn toàn tuyến Đường số 4', P('dkTown').x, P('dkTown').z + 9000, 2500, [P('dkTown').x, P('dkTown').z]]];
      return L.filter((q) => Math.hypot(q[1], q[2]) < R * 0.95); })();""")
# 5. chữ ngày giờ, nhạc theo hồi
khoi('const NGAY_HOI = {', '};', """const NGAY_HOI = { C01: ['', 'Tháng 9.1950', 'Đường số 4'], C02: ['', 'Năm 1950', 'Việt Bắc – biên giới'], C03: ['', 'Tháng 7 – 9.1950', 'Đường ra mặt trận'],
  C04: ['', 'Tháng 9.1950', 'Sở chỉ huy chiến dịch'], C05: ['Rạng sáng', '16.9.1950', 'Đông Khê'], C06: ['', '18.9.1950', 'Đông Khê'], C07: ['', '30.9 – 5.10.1950', 'Thất Khê – Cao Bằng'],
  C08: ['', '3 – 7.10.1950', 'Cốc Xá'], C09: ['', '7 – 8.10.1950', 'Điểm cao 477'], C10: ['', '10 – 14.10.1950', 'Đường số 4'], C11: ['', '16.9 – 14.10.1950', 'Theo tổng kết phía Việt Nam'], C12: ['', 'Ngày nay', 'Đường số 4'] };""")
khoi('const NHAC_KS = {', '};', """const NHAC_KS = { C01: ['vi-thanh', 0, 0.34], C02: ['thuc-day', 0, 0.3], C03: ['tro-ve', 0, 0.3], C04: ['ke-thu', 0, 0.3], C05: ['quyet-chien', 0, 0.36], C06: ['vi-thanh', 20, 0.3],
  C07: ['ke-thu', 30, 0.32], C08: ['giua-tran', 0, 0.36], C09: ['quyet-chien', 30, 0.36], C10: ['thuc-day', 30, 0.3], C11: ['tro-ve', 20, 0.3], C12: ['hiep-si', 0, 0.42] };""")
# 6. bảng khí tài kho
a = s.index('const KHO_KT = '); b = s.index(';\n', a)
s = s[:a] + 'const KHO_KT = ' + json.dumps({f'data/khi-tai/{m}.glb': m for m in ['gmc_cckw', 'jeep_mb', 'coi82', 'coi60']}) + s[b:]
# 7. nhân vật: bộ đội 1950, lính Pháp, dân công, Đại tướng (nướng từ mẫu Điện Biên Phủ trong kho — tools/sa_ban/bg50/README)
rep("if (true) { dongNap('qgpA', 'linh-qgp-a', 'linh-qgp-a', 300); dongNap('qgpB', 'linh-qgp-b', 'linh-qgp-b', 300); dongNap('dan0', 'dan-nam-bo-1', 'dan-nam-bo-1', 200); dongNap('dan1', 'dan-nam-bo-2', 'dan-nam-bo-2', 200); dongNap('dan2', 'dan-nam-bo-3', 'dan-nam-bo-3', 200); dongNap('ktA', 'linh-kt-a', 'linh-kt-a', 300); dongNap('ktB', 'linh-kt-b', 'linh-kt-b', 300);",
    "if (true) { dongNap('qgpA', 'linh-bd50', 'linh-bd50', 320); dongNap('qgpB', 'linh-bd50', 'linh-bd50', 320); dongNap('dan0', 'dan-cong', 'dan-cong', 220); dongNap('dan1', 'dan-cong', 'dan-cong', 220); dongNap('dan2', 'dan-cong', 'dan-cong', 220); dongNap('giap', 'dai-tuong', 'dai-tuong', 4);")
rep("dongNap('qgpAx', 'linh-qgp-a-x', 'linh-qgp-a', 700); dongNap('qgpBx', 'linh-qgp-b-x', 'linh-qgp-b', 700); dongNap('my', 'linh-vnch', 'linh-vnch', 300); dongNap('myx', 'linh-vnch-x', 'linh-vnch', 600);",
    "dongNap('qgpAx', 'linh-bd50-x', 'linh-bd50', 700); dongNap('qgpBx', 'linh-bd50-x', 'linh-bd50', 700); dongNap('my', 'linh-phap', 'linh-phap', 300); dongNap('myx', 'linh-phap-x', 'linh-phap', 600);")
rep("const SG = LL(MOC.ap[0], MOC.ap[1], 0);", "const SG = LL(MOC.dkTown[0], MOC.dkTown[1], 0);")
dst.write_text(s); print('ok', len(s), 'ký tự')
