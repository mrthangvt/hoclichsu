"""Dựng rieng.js cho sa bàn Chiến dịch Bình Giã 1964–1965 từ rieng.js của gói Tây Nguyên 1975 (bộ máy 2.2.0, bản V1.2 03/12/2026):
giữ phần máy móc chung (bầu trời, nhãn, giao tranh, vệt đạn, voice, nhạc, đi bộ, kho khí tài, ghép mảnh chi tiết vung_tn.js, tách xe, đẩy người khỏi thân xe…)
và phần công cụ đầu bien_dao_tn_than.js (khí tài, bắn, hào, lô cốt, cờ); thay khối dàn cảnh Tây Nguyên bằng bien_dao_bg_than.js + bien_dao_bg_canh.js + bien_dao_bg_may.js;
thay mốc, mảnh chi tiết, góc nhìn, chữ ngày, nhạc, bảng khí tài kho, tiếng trực thăng.
python3 rieng_tu_tn.py <packs/chien-dich-tay-nguyen-1975/rieng.js> <packs/chien-dich-binh-gia-1964/rieng.js>"""
import sys, json, re
from pathlib import Path
D = Path(__file__).resolve().parent; TN = D.parent / 'tn75'
src, dst = Path(sys.argv[1]), Path(sys.argv[2]); s = src.read_text()
def rep(a, b, n=1):
    global s
    assert a in s, ('không thấy', a[:120]); s = s.replace(a, b, n)
def khoi(dau, cuoi, moi):
    global s
    a = s.index(dau); b = s.index(cuoi, a) + len(cuoi); s = s[:a] + moi + s[b:]
# 1. khối dàn cảnh: giữ phần công cụ đầu của bien_dao_tn_than.js (dòng 4 → hết coXe), thay phần còn lại
than = (TN / 'bien_dao_tn_than.js').read_text().split('\n')
i0 = next(i for i, l in enumerate(than) if l.startswith('  const CO_DICH'))
i1 = next(i for i, l in enumerate(than) if l.startswith('  const coXe'))
dau_cong_cu = '\n'.join(than[i0:i1 + 1]).replace("  const CO_DICH = 'co-vnch';\n", '')
a = s.index('  // ================================================================== TÂY NGUYÊN 1975 · V1.1'); cuoi = 'KS.diBo = [B.NS.x + 20, B.NS.z + 20];\n}\n'; b = s.index(cuoi, a) + len(cuoi)
moi = ('  // ---------------------------------------------------------------- công cụ chung (chép từ tools/sa_ban/tn75/bien_dao_tn_than.js: khí tài kho, tách xe, bắn, hào, lô cốt, cờ)\n' + dau_cong_cu + '\n'
       + (D / 'bien_dao_bg_than.js').read_text().rstrip() + '\n' + (D / 'bien_dao_bg_canh.js').read_text().rstrip() + '\n' + (D / 'bien_dao_bg_may.js').read_text())
s = s[:a] + moi + s[b:]
rep("const rr = rndS(1975);", "const rr = rndS(1964);") if "const rr = rndS(1975);" in s else None
# 2. đầu tệp, tên tầng, mảnh chi tiết
s = s.replace('Chiến dịch Tây Nguyên 1975 · phần riêng của trận', 'Chiến dịch Bình Giã 1964–1965 · phần riêng của trận')
s = s.replace('// Sa bàn Chiến dịch Tây Nguyên 1975 — three.js (dựng từ rieng.js Vạn Tường bằng tools/sa_ban/tn75/rieng_tu_vt.py)', '// Sa bàn Chiến dịch Bình Giã 1964–1965 — three.js (dựng từ rieng.js Tây Nguyên 1975 bằng tools/sa_ban/bg64/rieng_tu_tn.py)')
khoi("const TEN_TANG = {", "};", "const TEN_TANG = { 'chien-dich': 'Bà Rịa – Đức Thạnh – Bình Giã', 'binh-gia': 'Bình Giã – Đức Thạnh – Quảng Giới', 'duong-2': 'Đường số 2 – Bình Ba' };")
rep("['buon-ma-thuot', 'phuoc-an', 'duong-7'].map(async (ten) => {", "['binh-gia', 'duong-2'].map(async (ten) => {")
rep("progress(0.35, 'Đang dựng địa hình Tây Nguyên…');", "progress(0.35, 'Đang dựng địa hình Bình Giã – Đường số 2…');")
rep("const r0 = V.R - 1300;", "const r0 = V.R - 700;")
# 3. mốc — vị trí ƯỚC LƯỢNG ghi rõ (sources.json › viTri)
khoi('const MOC = {', "const MOC_MB = new Set(Object.keys(MOC));", """const MOC = {
  ap: [10.64595, 107.28555, 'Ấp chiến lược Bình Giã'], chikhu: [10.6510, 107.2492, 'Chi khu Đức Thạnh (Ngãi Giao)'], baria: [10.4975, 107.172, 'Bà Rịa (tỉnh lỵ Phước Tuy)'],
  sbBaria: [10.5050, 107.1880, 'Bãi trực thăng Bà Rịa (MINH HOẠ)'], phuckich: [10.6110, 107.2350, 'Đường số 2 — đoạn phục kích 9/12 (ước lượng)'], binhba: [10.6166, 107.2374, 'Bình Ba (đồn điền cao su)'],
  trangtrong: [10.6650, 107.2620, 'Trảng Trống (ước lượng)'], lzDT: [10.6555, 107.2565, 'Bãi đổ quân gần Đức Thạnh (ước lượng)'], lzDB: [10.6640, 107.3000, 'Bãi đáp dự định đông bắc ấp (ước lượng)'],
  dongtrung: [10.6400, 107.2930, 'Đồng trũng đông nam ấp (ước lượng)'], lavan: [10.6400, 107.3050, 'La Vân (ước lượng)'], lzTQLC: [10.6320, 107.3130, 'Bãi đáp TQLC 30/12 (ước lượng)'],
  quanggiao: [10.6503, 107.3083, 'Quảng Giao'], quanggioi: [10.6520, 107.3180, 'Quảng Giới (ước lượng)'], cancu: [10.6840, 107.3150, 'Căn cứ rừng, kho dã chiến (MINH HOẠ)'],
  aa: [10.6570, 107.2960, 'Trận địa súng máy phòng không (MINH HOẠ)'], datdo: [10.4920, 107.2680, 'Đất Đỏ'], songray: [10.6300, 107.3580, 'Sông Ray'],
};
const MOC_TANG = { 'chien-dich': ['ap', 'chikhu', 'baria', 'datdo', 'songray', 'phuckich'] };
const MOC_LON = new Set(['ap', 'chikhu', 'baria', 'datdo']);
const MOC_MB = new Set(Object.keys(MOC));""")
khoi("const MOC_HOI = {", "};", "const MOC_HOI = { C01: 'ap', C02: 'ap', C03: 'cancu', C04: 'ap', C05: 'phuckich', C06: 'cancu', C07: 'ap', C08: 'dongtrung', C09: 'lzTQLC', C10: 'quanggioi', C11: 'chikhu', C12: 'ap', C13: 'ap', C14: 'ap' };")
s = s.replace("flyTo(A.x, A.z, MOC_TANG['chien-dich'].includes(name) ? 40000 : 1500)", "flyTo(A.x, A.z, MOC_LON.has(name) ? 6000 : 1500)")
# 4. góc nhìn, chỗ đứng xem
khoi('const VIEWS = (() => {', '})();', """const VIEWS = (() => {
  const v = (k, d, az, el) => { const [la, lo] = MOC[k]; return [LLx(la, lo), LLz(la, lo), d, az, el]; };
  return { all: [0, 0, R * 1.9, 180, 45], ap: v('ap', 2600, 200, 35), phuckich: v('phuckich', 1800, 230, 35), dongtrung: v('dongtrung', 1500, 200, 35), quanggioi: v('quanggioi', 1500, 230, 35), chikhu: v('chikhu', 1500, 200, 35) };
})();""")
khoi("  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem (Tây Nguyên 1975)", '})();', """  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem (Bình Giã 1964)
      const L = [['Cổng ấp Bình Giã', P('ap').x - 640, P('ap').z + 120, 2, [P('ap').x, P('ap').z]], ['Ven Đường số 2 (đoạn phục kích)', P('phuckich').x + 40, P('phuckich').z, 2, [P('phuckich').x, P('phuckich').z]],
        ['Đồng trũng đông nam ấp', P('dongtrung').x, P('dongtrung').z + 200, 2, [P('dongtrung').x, P('dongtrung').z]], ['Quảng Giới', P('quanggioi').x - 200, P('quanggioi').z + 150, 2, [P('quanggioi').x, P('quanggioi').z]],
        ['Trên cao, nhìn toàn vùng Bình Giã', P('ap').x, P('ap').z + 3000, 400, [P('ap').x, P('ap').z]]];
      return L.filter((q) => Math.hypot(q[1], q[2]) < R * 0.95); })();""")
# 5. chữ ngày giờ, nhạc theo hồi
khoi('const NGAY_HOI = {', '};', """const NGAY_HOI = { C01: ['', '12.1964 – 1.1965', 'Bình Giã'], C02: ['', 'Cuối năm 1964', 'Miền Đông Nam Bộ'], C03: ['', 'Tháng 11.1964', 'Bộ Chỉ huy Miền'],
  C04: ['Rạng sáng', '2.12.1964', 'Bình Giã – Đức Thạnh'], C05: ['', '9.12.1964', 'Đường số 2'], C06: ['', 'Tháng 12.1964', 'Chuẩn bị đợt 2'], C07: ['Đêm', '27.12.1964', 'Ấp Bình Giã'],
  C08: ['Sáng', '28.12.1964', 'Trảng Trống – đông nam ấp'], C09: ['', '30.12.1964', 'La Vân – Quảng Giới'], C10: ['14 giờ 30', '31.12.1964', 'Quảng Giới'], C11: ['', '1 – 3.1.1965', 'Đức Thạnh – Bình Giã'],
  C12: ['', '2.12.1964 – 3.1.1965', 'Theo tổng kết phía Việt Nam'], C13: ['', 'Đầu năm 1965', 'Miền Nam'], C14: ['', 'Ngày nay', 'Bình Giã'] };""")
khoi('const NHAC_KS = {', '};', """const NHAC_KS = { C01: ['quyet-chien', 0, 0.42], C02: ['thuc-day', 0, 0.3], C03: ['vi-thanh', 0, 0.3], C04: ['ke-thu', 0, 0.32], C05: ['giua-tran', 0, 0.34], C06: ['vi-thanh', 20, 0.3],
  C07: ['quyet-chien', 0, 0.34], C08: ['ke-thu', 30, 0.34], C09: ['thuc-day', 40, 0.3], C10: ['giua-tran', 20, 0.36], C11: ['tro-ve', 0, 0.3], C12: ['vi-thanh', 0, 0.3], C13: ['hiep-si', 0, 0.38], C14: ['hiep-si', 40, 0.42] };""")
# 6. bảng khí tài kho (đường dẫn gọi thẳng props/khi-tai/<mã>.glb)
a = s.index('const KHO_KT = '); b = s.index(';\n', a)
s = s[:a] + 'const KHO_KT = ' + json.dumps({f'data/khi-tai/{m}.glb': m for m in ['m113', 'uh1b', 'uh34d', 'gmc_cckw', 'jeep_mb', 'm35a2', 'coi82', 'coi60']}) + s[b:]
# 7. tiếng (anh Thắng 04/12, V0.3): dùng tệp thật trong kho nhac-nen (làm bằng lam_am_thanh.py) — bỏ tiếng trực thăng tổng hợp trong trình duyệt
#    (trucan nay là tệp: cánh đập 14,7 nhịp/s + chất động cơ cánh quạt thật), thêm từng loạt AK, đạn trúng, từng phát đại bác, trực thăng lướt qua
a = s.index('  trucan: (ctx) => {'); b = s.index('return b; },', a) + len('return b; },')
s = s[:a].rstrip(' ') + s[b:].lstrip('\n')
a = s.index('  oto: (ctx) => {'); b = s.index('return b; } };', a) + len('return b; }')   # xe: bản ghi thật (tệp oto.mp3) thay tiếng tổng hợp
s = s[:a].rstrip(' ').rstrip(',').rstrip() + '\n' + s[b:].lstrip(' ')
R_ = ("HCM_ONE = ['no', 'daibac', 'lua', 'vut', 'coi', 'dang', 'bomroi', 'nongan'];",
      "HCM_ONE = ['no', 'daibac', 'lua', 'vut', 'coi', 'dang', 'bomroi', 'nongan', 'dan_1', 'dan_2', 'dan_3', 'dan_4', 'trung', 'pao_1', 'pao_2', 'pao_3', 'pao_4', 'baygan', 'cq', 'tl_1', 'tl_2', 'tl_3'];")
assert s.count(R_[0]) == 1; s = s.replace(*R_)
R_ = ("const HCM_BED = ['xetang', 'gio', 'ak47', 'maybay', 'oto', 'trucan', 'lua', 'maybaynb'],", "const HCM_BED = ['xetang', 'gio', 'ak47', 'maybay', 'oto', 'trucan', 'trucanxa', 'lua', 'maybaynb'],")
assert s.count(R_[0]) == 1; s = s.replace(*R_)
s = s.replace("const SG = LL(MOC.bmt[0], MOC.bmt[1], 0);", "const SG = LL(MOC.ap[0], MOC.ap[1], 0);")
s = s.replace("console.error('dàn cảnh Tây Nguyên'", "console.error('dàn cảnh Bình Giã'")
# máy sát đất trên vùng cao (Bình Giã ~200 m): hAt là lưới nền thô nên "above" bị tính cao gấp nhiều lần → mặt cắt gần 4–5 m nuốt mất người đứng cạnh máy
R_ = ("  const above = Math.max(1, camera.position.y - Math.max(gh, tideNow));", "  const above = Math.max(1, camera.position.y - Math.max(ghm, tideNow));")
assert R_[0] in s; s = s.replace(R_[0], R_[1])
# anh Thắng 04/12/2026: bộ đội cầm AK đúng tay (mẫu Mậu Thân nướng lại), dân Nam Bộ đứng thẳng (ba màu áo), dân công vác bao gạo ('dc')
R_ = [("dongNap('qgpA', 'linh-qgp-a', 'linh-qgp-a', 300); dongNap('qgpB', 'linh-qgp-b', 'linh-qgp-b', 300); dongNap('dan0', 'dan-nam-bo-1', 'dan-nam-bo-1', 200); dongNap('dan1', 'dan-nam-bo-2', 'dan-nam-bo-2', 200); dongNap('dan2', 'dan-nam-bo-3', 'dan-nam-bo-3', 200);",
       "dongNap('qgpA', 'linh-qgp-a', 'linh-qgp-a', 300); dongNap('qgpB', 'linh-qgp-a', 'linh-qgp-b', 300); dongNap('dan0', 'dan-nam-bo', 'dan-nam-bo-nau', 200); dongNap('dan1', 'dan-nam-bo', 'dan-nam-bo-den', 200); dongNap('dan2', 'dan-nam-bo', 'dan-nam-bo-trang', 200); dongNap('dc0', 'dan-cong', 'dan-cong-nau', 120); dongNap('dc1', 'dan-cong', 'dan-cong-den', 120); dongNap('dc2', 'dan-cong', 'dan-cong-trang', 120); dongNap('coi', 'to-coi', 'linh-qgp-a', 30);"),
      ("dongNap('qgpBx', 'linh-qgp-b-x', 'linh-qgp-b', 700);", "dongNap('qgpBx', 'linh-qgp-a-x', 'linh-qgp-b', 700);"),
      ("ten === 'dan' ? 'dan' + (vi % 3) : ten;", "ten === 'dan' ? 'dan' + (vi % 3) : ten === 'dc' ? 'dc' + (vi % 3) : ten;")]
for a, b in R_:
    assert s.count(a) == 1, a[:50]; s = s.replace(a, b)
import sys as _s; _s.path.insert(0, str(Path(__file__).resolve().parents[1] / 'kho_khi_tai')); from va_canh_quat import va; s = va(s)
dst.write_text(s); print('ok', len(s), 'ký tự')
