"""Dựng rieng.js cho sa bàn Vạn Tường 1965 từ rieng.js của gói Khe Sanh 1968 (bộ máy 2.2.0) — cùng cách làm của gói Điện Biên Phủ trên không
(tools/sa_ban/dbpk/rieng_tu_ks.py): giữ phần máy móc chung (bầu trời, nhãn, giao tranh, đạn vạch, voice, nhạc, đi bộ, kiểm tra __kiem…),
thay ba khối biên đạo Khe Sanh bằng mau_vt.js (mẫu tàu, xe lội nước, trực thăng… dựng bằng mã) + bien_dao_vt.js, thay mốc, tầng, góc nhìn, chữ ngày giờ, nhạc.

python3 rieng_tu_ks.py <packs/khe-sanh-1968/rieng.js> <packs/van-tuong-1965/rieng.js>

CHỈ DÙNG CHO V0.1: rieng.js Khe Sanh đã đổi sau 01/12/2026 nên tệp này không còn chạy được. Từ V0.2 sửa mau_vt.js / bien_dao_vt.js rồi chạy len_v02.py."""
import sys
from pathlib import Path
D = Path(__file__).resolve().parent; KS = D.parent / 'khe_sanh'
src, dst = Path(sys.argv[1]), Path(sys.argv[2]); s = src.read_text()
def rep(a, b, n=1):
    global s
    assert a in s, ('không thấy', a[:90]); s = s.replace(a, b, n)
def khoi(dau, cuoi, moi):
    global s
    a = s.index(dau); b = s.index(cuoi, a) + len(cuoi); s = s[:a] + moi + s[b:]
# 1. ba khối biên đạo Khe Sanh → khối Vạn Tường
bd = (KS / 'bien_dao_gd4.js').read_text().rstrip(); dc = (KS / 'dan_canh_gd4.js').read_text().rstrip(); bt = (KS / 'bao_tang_gd4.js').read_text().rstrip()
rep(bd + '\n', (D / 'mau_vt.js').read_text().rstrip() + '\n' + (D / 'bien_dao_vt.js').read_text().rstrip() + '\n'); rep(dc + '\n', ''); rep('{\n' + bt + '\n}\n', '')
# 2. đầu tệp
rep('// Chiến dịch Đường 9 – Khe Sanh 1968 · phần riêng của trận', '// Vạn Tường 1965 · phần riêng của trận')
rep('// Sa bàn Chiến dịch Đường 9 – Khe Sanh 1968 — three.js', '// Sa bàn Vạn Tường 1965 — three.js (dựng từ rieng.js Khe Sanh bằng tools/sa_ban/vt65/rieng_tu_ks.py)')
rep("progress(0.35, 'Đang dựng địa hình ' + (TANG === 'ta-con' ? 'căn cứ Tà Cơn' : 'toàn chiến dịch Đường 9') + '…');",
    "progress(0.35, 'Đang dựng địa hình ' + (TANG === 'vung' ? 'Chu Lai – Vạn Tường' : 'bán đảo Vạn Tường') + '…');")
# 3. mốc — vị trí các thôn, bãi đổ bộ, bãi đáp là ƯỚC LƯỢNG theo mô tả trong nguồn
khoi('const MOC = {', '};', """// mốc Vạn Tường 1965 — vị trí các thôn, bãi đổ bộ, bãi đáp là ƯỚC LƯỢNG theo mô tả trong nguồn (S6: Green Beach phía bắc An Cường, bãi đáp Blue cách bãi biển ~2 km
// về phía tây, White ~2 km tây tây bắc Blue, Red ~2 km bắc White; S8: Blue giữa Nam Yên 3 và đồi 43) — chưa có bản đồ lịch sử có lưới toạ độ. Sân bay Chu Lai, Bình Hải: OSM.
const MOC = {
  bai: [15.2880, 108.8712, 'Bãi đổ bộ An Cường (Green Beach, ước lượng)'], ancuong1: [15.2850, 108.8665, 'An Cường (ước lượng)'], ancuong2: [15.2880, 108.8610, 'An Cường 2 (ước lượng)'],
  ngochuong: [15.2869, 108.8538, 'Đồi Ngọc Hương (ước lượng)'], namyen: [15.2805, 108.8530, 'Nam Yên (ước lượng)'], locan: [15.2843, 108.8488, 'Cánh đồng Lộc An – bãi đáp (ước lượng)'],
  anthoi: [15.2960, 108.8530, 'An Thới (ước lượng)'], loctu: [15.3010, 108.8600, 'Lộc Tự – chiến hào thép (ước lượng)'], vantuong: [15.3185, 108.8592, 'Thôn Vạn Tường (ước lượng)'],
  lzwhite: [15.2905, 108.8320, 'Bãi đáp White (ước lượng)'], lzred: [15.3085, 108.8330, 'Bãi đáp Red (ước lượng)'], phuocthuan: [15.3270, 108.8800, 'Bán đảo Phước Thuận (ước lượng)'],
  binhhai: [15.3197, 108.8629, 'Bình Hải'], bienvt: [15.2900, 108.8930, 'Biển Vạn Tường'],
  chulai: [15.4048, 108.7071, 'Căn cứ Chu Lai (sân bay)'], baichulai: [15.4150, 108.7255, 'Bờ biển Chu Lai'], dungquat: [15.3900, 108.7900, 'Vịnh Dung Quất'],
};
const MOC_LON = new Set(['bai', 'ngochuong', 'loctu', 'vantuong', 'chulai']);
const MOC_MB = new Set(['chulai', 'baichulai', 'dungquat', 'vantuong', 'bai', 'phuocthuan']);   // mốc hiện ở tầng vùng""")
a = s.index("const MOC_LON = new Set(['tacon', 'langvay']);\n"); s = s[:a] + s[a:].replace("const MOC_LON = new Set(['tacon', 'langvay']);\n", '', 1)
rep("const SG = LL(MOC.tacon[0], MOC.tacon[1], 0);", "const SG = LL(MOC.ancuong2[0], MOC.ancuong2[1], 0);")
rep("const MOC_HOI = { H01: 'tacon', H02: 'tacon', H03: 'tacon', H04: 'tacon', H05: null, H06: 'langvay', H07: 'tacon', H08: 'tacon', H09: 'rockpile', H10: 'tacon', H11: null };",
    "const MOC_HOI = { C01: 'bai', C02: 'chulai', C03: 'ancuong2', C04: 'chulai', C05: 'bienvt', C06: 'bai', C07: 'locan', C08: 'ngochuong', C09: 'ancuong1', C10: 'loctu', C11: 'ancuong2', C12: 'namyen', C13: 'loctu', C14: 'bai' };")
rep("if ((sc.tang || 'chien-dich') !== TANG) continue;\n  const k = MOC_HOI", "if ((sc.tang || 'van-tuong') !== TANG) continue;\n  const k = MOC_HOI")
rep("...(TANG === 'chien-dich' ? META.places.filter((p) => p[0] === 'city')", "...(false ? META.places.filter((p) => p[0] === 'city')")
rep("flyTo(A.x, A.z, TANG === 'ta-con' ? 1500 : 9000)", "flyTo(A.x, A.z, TANG === 'van-tuong' ? 1200 : 9000)")
rep("  ...Object.entries(MOC).filter(([k, [la, lo]]) => Math.hypot(LLx(la, lo), LLz(la, lo)) < R * 0.96)",
    "  ...Object.entries(MOC).filter(([k, [la, lo]]) => Math.hypot(LLx(la, lo), LLz(la, lo)) < R * 0.96 && (TANG === 'vung' ? MOC_MB.has(k) : !['chulai', 'baichulai', 'dungquat', 'bienvt'].includes(k)))")
# 4. góc nhìn, nút tầng, chỗ đứng xem
khoi('const VIEWS = (() => {', '})();', """const VIEWS = (() => {
  const v = (k, d, az, el) => { const [la, lo] = MOC[k]; return [LLx(la, lo), LLz(la, lo), d, az, el]; };
  if (TANG === 'vung') return { all: [0, 0, R * 1.9, 180, 40], chulai: v('chulai', 6000, 200, 35), vantuong: v('vantuong', 9000, 200, 35) };
  return { all: [0, 0, R * 1.9, 180, 40], bai: v('bai', 1500, 250, 30), ngochuong: v('ngochuong', 1500, 200, 30), loctu: v('loctu', 1500, 200, 30), vantuong: v('vantuong', 1800, 200, 30) };
})();""")
rep("b.textContent = TANG === 'ta-con' ? '⇄ Toàn chiến dịch' : '⇄ Căn cứ Tà Cơn';", "b.textContent = TANG === 'van-tuong' ? '⇄ Chu Lai – Vạn Tường' : '⇄ Bán đảo Vạn Tường';")
rep("doiTang(TANG === 'ta-con' ? 'chien-dich' : 'ta-con', T, playing)", "doiTang(TANG === 'van-tuong' ? 'vung' : 'van-tuong', T, playing)")
khoi("  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0), tc = P('tacon')", '})();', """  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem (Vạn Tường 1965)
      const L = TANG === 'van-tuong' ? [['Trên bãi An Cường', P('bai').x - 40, P('bai').z, 3, [P('bai').x + 600, P('bai').z]], ['Đỉnh đồi Ngọc Hương', P('ngochuong').x, P('ngochuong').z, 4, [P('locan').x, P('locan').z]],
        ['Hào Lộc Tự', P('loctu').x, P('loctu').z, 2, [P('ancuong2').x, P('ancuong2').z]], ['Thôn Vạn Tường', P('vantuong').x, P('vantuong').z, 3, [P('bai').x, P('bai').z]]]
        : [['Sân bay Chu Lai', P('chulai').x, P('chulai').z, 6, [P('vantuong').x, P('vantuong').z]]];
      return L.filter((q) => Math.hypot(q[1], q[2]) < R * 0.95); })();""")
rep("$('sub').textContent = 'Thả thanh thời gian để chuyển sang ' + (scn.tang === 'ta-con' ? 'căn cứ Tà Cơn' : 'toàn chiến dịch')",
    "$('sub').textContent = 'Thả thanh thời gian để chuyển sang ' + (scn.tang === 'van-tuong' ? 'bán đảo Vạn Tường' : 'Chu Lai – Vạn Tường')")
rep("(scn.tang === 'ta-con' ? 'căn cứ Tà Cơn' : 'toàn chiến dịch'))", "(scn.tang === 'van-tuong' ? 'bán đảo Vạn Tường' : 'Chu Lai – Vạn Tường'))")
# 5. bầu trời: mốc đổi trời có thời gian chuyển riêng (phần tử thứ ba, giây)
rep("if (i > 0 && t - SKYKEYS[i][0] < 7) { B = A; A = SKY[SKYKEYS[i - 1][1]]; u = sstep(0, 7, t - SKYKEYS[i][0]); }",
    "const dd = SKYKEYS[i][2] !== undefined ? SKYKEYS[i][2] : 7; if (i > 0 && t - SKYKEYS[i][0] < dd) { B = A; A = SKY[SKYKEYS[i - 1][1]]; u = sstep(0, dd, t - SKYKEYS[i][0]); }")
# 6. chữ ngày giờ, nhạc theo cảnh
khoi('const NGAY_HOI = {', '};', """const NGAY_HOI = { C01: ['', '18.8.1965', 'Vạn Tường, Quảng Ngãi'], C02: ['', '1965', 'Đà Nẵng – Chu Lai – Quảng Ngãi'], C03: ['', 'Mùa hè 1965', 'Trung đoàn 1 – Quân khu 5'],
  C04: ['', 'Tháng 8.1965', 'Kế hoạch Starlite'], C05: ['Đêm', '17.8.1965', 'Trước giờ nổ súng'], C06: ['Rạng sáng', '18.8.1965', 'Từ biển, từ trời, từ đất liền'],
  C07: ['Sáng', '18.8.1965', 'Bãi đáp, cánh đồng Lộc An'], C08: ['Khoảng 9 giờ 30', '18.8.1965', 'Ngọc Hương – Nam Yên'], C09: ['', '18.8.1965', 'An Cường'],
  C10: ['', '18.8.1965', 'Lộc Tự'], C11: ['Trưa, chiều', '18.8.1965', 'Chiến sự tiếp diễn'], C12: ['Đêm 18, rạng sáng', '19.8.1965', 'Mở đường ra khỏi vòng vây'],
  C13: ['', 'Sau trận đánh', 'Những con số và mất mát'], C14: ['', '1965 – hôm nay', 'Vạn Tường'] };""")
khoi('const NHAC_KS = {', '};', """const NHAC_KS = { C01: ['quyet-chien', 0, 0.42], C02: ['thuc-day', 0, 0.3], C03: ['vi-thanh', 0, 0.3], C04: ['ke-thu', 0, 0.34], C05: ['thuc-day', 40, 0.3], C06: ['hiep-si', 0, 0.38],
  C07: ['quyet-chien', 0, 0.34], C08: ['giua-tran', 0, 0.34], C09: ['quyet-chien', 30, 0.34], C10: ['giua-tran', 40, 0.34], C11: ['ke-thu', 30, 0.32], C12: ['tro-ve', 0, 0.3],
  C13: ['vi-thanh', 0, 0.3], C14: ['hiep-si', 40, 0.42] };   // nhạc theo hồi (dùng lại nhạc gói Khe Sanh, MINH HOẠ, anh duyệt lại)""")
# 7. đám đông: bỏ lính VNCH; thêm người dân (áo bà ba, mẫu gói HCM — MINH HOẠ), bộ đội không cầm súng (gói ĐBPK)
rep("dongNap('vnch', 'linh-vnch', 'linh-vnch', 200);", "dongNap('dan0', 'dan-nam-bo-1', 'dan-nam-bo-1', 200); dongNap('dan1', 'dan-nam-bo-2', 'dan-nam-bo-2', 200); dongNap('dan2', 'dan-nam-bo-3', 'dan-nam-bo-3', 200); dongNap('ktA', 'linh-kt-a', 'linh-kt-a', 300); dongNap('ktB', 'linh-kt-b', 'linh-kt-b', 300);")
rep(" dongNap('vnchx', 'linh-vnch-x', 'linh-vnch', 400);", "")
rep("let n = ten === 'qgp' ? (vi % 2 ? 'qgpA' : 'qgpB') : ten;", "let n = ten === 'qgp' ? (vi % 2 ? 'qgpA' : 'qgpB') : ten === 'kt' ? (vi % 2 ? 'ktA' : 'ktB') : ten === 'dan' ? 'dan' + (vi % 3) : ten;")
# giao tranh: bên B là lính Mỹ (o.benB), không phải VNCH
rep("dongDat('vnch', on || !o.dong ? (o.dong ? clip : P[3]) : 'nam'", "dongDat(o.benB || 'my', on || !o.dong ? (o.dong ? clip : P[3]) : 'nam'")
# 8. âm thanh: sóng biển (nền), máy bay ném bom, bom rơi, nổ ngắn
rep("const HCM_BED = ['xetang', 'gio', 'ak47', 'maybay', 'oto', 'trucan', 'lua'], HCM_ONE = ['no', 'daibac', 'lua', 'vut', 'coi', 'dang'];",
    "const HCM_BED = ['xetang', 'gio', 'ak47', 'maybay', 'oto', 'trucan', 'lua', 'maybaynb', 'song'], HCM_ONE = ['no', 'daibac', 'lua', 'vut', 'coi', 'dang', 'bomroi', 'nongan'];")
# 9. "Cảnh" → "Hồi"
rep("$('sdate').textContent = `Cảnh ${i + 1}/${NSC} · ${scn.title}`", "$('sdate').textContent = `Hồi ${i + 1}/${NSC} · ${scn.ten || scn.title}`")
# 10. Khám phá: nhân vật bắt đầu trên đất (KS.diBo), không đứng dưới biển
rep("if (camera.position.distanceTo(controls.target) > 3000 || Math.hypot(x, z) > R - 30) { if (XEX.DL)",
    "if (KS.diBo && (camera.position.distanceTo(controls.target) > 3000 || Math.hypot(x, z) > R - 30 || hG(x, z) < tideNow + 0.5)) { [x, z] = KS.diBo; } else if (camera.position.distanceTo(controls.target) > 3000 || Math.hypot(x, z) > R - 30) { if (XEX.DL)")
dst.write_text(s); print('ok', len(s))
