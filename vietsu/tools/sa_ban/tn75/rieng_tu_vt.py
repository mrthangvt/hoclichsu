"""Dựng rieng.js cho sa bàn Chiến dịch Tây Nguyên 1975 từ rieng.js của gói Vạn Tường 1965 (bộ máy 2.2.0; bản đã ghép KHO KHÍ TÀI 01/12/2026):
giữ phần máy móc chung (bầu trời, nhãn, giao tranh, đạn vạch, voice, nhạc, đi bộ, kho khí tài, kiểm tra __kiem…) và mẫu dựng bằng mã mau_vt.js,
thay khối biên đạo Vạn Tường bằng bien_dao_tn.js; thay mốc, bốn tầng địa hình, góc nhìn, chữ ngày giờ, nhạc, lính đối phương (VNCH).

python3 rieng_tu_vt.py <packs/van-tuong-1965/rieng.js> <packs/chien-dich-tay-nguyen-1975/rieng.js>"""
import sys, json
from pathlib import Path
D = Path(__file__).resolve().parent; VT65 = D.parent / 'vt65'
src, dst = Path(sys.argv[1]), Path(sys.argv[2]); s = src.read_text()
def rep(a, b, n=1):
    global s
    assert a in s, ('không thấy', a[:120]); s = s.replace(a, b, n)
def khoi(dau, cuoi, moi):
    global s
    a = s.index(dau); b = s.index(cuoi, a) + len(cuoi); s = s[:a] + moi + s[b:]
# 1. khối biên đạo Vạn Tường (mau_vt + bien_dao) → mau_vt + bien_dao_tn
mau = (VT65 / 'mau_vt.js').read_text().rstrip()
a = s.index(mau); cuoi = "KS.diBo = [CL.x + RW_R.x * 120, CL.z + RW_R.z * 120]; }\n}\n"; b = s.index(cuoi, a) + len(cuoi)
s = s[:a] + mau + '\n' + (D / 'bien_dao_tn.js').read_text().rstrip() + '\n' + s[b:]
# 2. đầu tệp, tên tầng
rep('// Vạn Tường 1965 · phần riêng của trận', '// Chiến dịch Tây Nguyên 1975 · phần riêng của trận')
rep('// Sa bàn Vạn Tường 1965 — three.js (dựng từ rieng.js Khe Sanh bằng tools/sa_ban/vt65/rieng_tu_ks.py)',
    '// Sa bàn Chiến dịch Tây Nguyên 1975 — three.js (dựng từ rieng.js Vạn Tường bằng tools/sa_ban/tn75/rieng_tu_vt.py)')
rep("const KS = {};", "const KS = {};\nconst TEN_TANG = { 'chien-dich': 'toàn chiến dịch Tây Nguyên', 'buon-ma-thuot': 'thị xã Buôn Ma Thuột', 'phuoc-an': 'Phước An – Chư Cúc', 'duong-7': 'đường số 7 – Cheo Reo' };")
rep("progress(0.35, 'Đang dựng địa hình ' + (TANG === 'vung' ? 'Chu Lai – Vạn Tường' : 'bán đảo Vạn Tường') + '…');",
    "progress(0.35, 'Đang dựng địa hình Tây Nguyên…');")
# 3. mốc — vị trí ƯỚC LƯỢNG ghi rõ (sources.json › viTri)
khoi('const MOC = {', "const MOC_MB = new Set(['chulai', 'baichulai', 'dungquat', 'vantuong', 'bai', 'phuocthuan']);   // mốc hiện ở tầng vùng",
"""const MOC = {
  kontum: [14.352, 108.003, 'Kon Tum'], pleiku: [13.975, 108.003, 'Pleiku'], cuhanh: [14.0044, 108.0172, 'Sân bay Cù Hanh (Pleiku)'], ankhe: [13.958, 108.700, 'Đèo An Khê – đường 19'],
  bmt: [12.6802, 108.0447, 'Buôn Ma Thuột'], duclap: [12.449, 107.621, 'Đức Lập'], thuanman: [13.53, 108.08, 'Thuần Mẫn (ước lượng)'], cheoreo: [13.400, 108.445, 'Cheo Reo'],
  cungson: [13.050, 108.976, 'Củng Sơn'], tuyhoa: [13.087, 109.307, 'Tuy Hòa'], nhatrang: [12.247, 109.189, 'Nha Trang'], quynhon: [13.777, 109.226, 'Quy Nhơn'], camranh: [11.917, 109.149, 'Cam Ranh'],
  ninhhoa: [12.493, 109.127, 'Ninh Hòa'], phuocan: [12.710, 108.307, 'Phước An'], d21: [12.760, 108.640, 'Đường 21 bị cắt (5/3, ước lượng)'], bchcd: [12.950, 107.880, 'Sở chỉ huy chiến dịch (MINH HOẠ)'],
  giavam: [13.040, 108.030, 'Buôn Gia Vầm – tập kết xe tăng (ước lượng)'],
  ngasau: [12.6802, 108.0447, 'Ngã Sáu – trung tâm thị xã'], sd23: [12.6683, 108.0352, 'Sở chỉ huy Sư đoàn 23 (ước lượng)'], khomhd: [12.6705, 108.0250, 'Khu kho Mai Hắc Đế (ước lượng)'],
  sbtx: [12.6900, 108.0320, 'Sân bay thị xã (ước lượng)'], hoabinh: [12.6658, 108.1178, 'Sân bay Hòa Bình (Phụng Dực)'], cuamo: [12.6950, 108.0020, 'Cửa mở phía tây (ước lượng)'],
  lzpa: [12.7040, 108.2850, 'Bãi đổ quân Phước An (ước lượng)'], chucuc: [12.6930, 108.2350, 'Chư Cúc (ước lượng)'], nongtrai: [12.7200, 108.2560, 'Nông Trại (ước lượng)'],
  caubo: [13.3819, 108.4457, 'Cầu Sông Bờ'], hoaPhong: [13.425, 108.428, 'Bắc Cheo Reo'],
};
const MOC_TANG = { 'chien-dich': ['kontum', 'pleiku', 'cuhanh', 'ankhe', 'bmt', 'duclap', 'thuanman', 'cheoreo', 'cungson', 'tuyhoa', 'nhatrang', 'quynhon', 'camranh', 'ninhhoa', 'phuocan', 'd21', 'bchcd', 'giavam'],
  'buon-ma-thuot': ['ngasau', 'sd23', 'khomhd', 'sbtx', 'hoabinh', 'cuamo'], 'phuoc-an': ['phuocan', 'lzpa', 'chucuc', 'nongtrai'], 'duong-7': ['cheoreo', 'caubo', 'hoaPhong'] };
const MOC_LON = new Set(['kontum', 'pleiku', 'bmt', 'cheoreo', 'tuyhoa', 'nhatrang', 'quynhon', 'ngasau', 'sd23', 'phuocan', 'caubo']);
const MOC_MB = new Set(Object.keys(MOC));   /* V1.1: một sa bàn liền — mọi mốc đều hiện (mốc chi tiết chỉ khi máy quay ở gần) */""")
rep("const SG = LL(MOC.ancuong2[0], MOC.ancuong2[1], 0);", "const SG = LL(MOC.bmt[0], MOC.bmt[1], 0);") if "const SG = LL(MOC.ancuong2[0], MOC.ancuong2[1], 0);" in s else None
khoi("const MOC_HOI = {", "};", "const MOC_HOI = { C01: 'ngasau', C02: 'bmt', C03: 'bchcd', C04: 'pleiku', C05: 'bmt', C06: 'ngasau', C07: 'ngasau', C08: 'sd23', C09: 'phuocan', C10: 'cheoreo', C11: 'caubo', C12: 'bmt', C13: 'tuyhoa' };")
rep("if ((sc.tang || 'van-tuong') !== TANG) continue;\n  const k = MOC_HOI", "const k = MOC_HOI")
rep("&& (TANG === 'vung' ? MOC_MB.has(k) : !['chulai', 'baichulai', 'dungquat', 'bienvt'].includes(k)))", "&& MOC_MB.has(k))")
rep("flyTo(A.x, A.z, TANG === 'van-tuong' ? 1200 : 9000)", "flyTo(A.x, A.z, MOC_TANG['chien-dich'].includes(name) ? 40000 : 1500)")
# 4. góc nhìn, nút tầng, chỗ đứng xem
khoi('const VIEWS = (() => {', '})();', """const VIEWS = (() => {
  const v = (k, d, az, el) => { const [la, lo] = MOC[k]; return [LLx(la, lo), LLz(la, lo), d, az, el]; };
  return { all: [0, 0, R * 1.9, 180, 45], pleiku: v('pleiku', 60000, 200, 40), bmt: v('bmt', 60000, 200, 40), ngasau: v('ngasau', 2200, 200, 35), sd23: v('sd23', 1500, 200, 35),
    phuocan: v('phuocan', 2500, 230, 35), caubo: v('caubo', 1200, 200, 30) };
})();""")
khoi("{ // 2.2: nút đổi tầng địa hình", "if (vw) vw.prepend(b);\n}\n", "// V1.1: một sa bàn liền — bỏ nút đổi tầng (đổi tầng phải tải lại trang)\n")
khoi("  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem (Vạn Tường 1965)", '})();', """  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem (Tây Nguyên 1975)
      const L = [['Ngã Sáu', P('ngasau').x + 15, P('ngasau').z + 15, 2, [P('sd23').x, P('sd23').z]], ['Trước cổng sở chỉ huy Sư đoàn 23', P('sd23').x + 140, P('sd23').z + 40, 2, [P('sd23').x, P('sd23').z]], ['Sân bay Hòa Bình', P('hoabinh').x, P('hoabinh').z + 80, 3, [P('ngasau').x, P('ngasau').z]],
        ['Đồi Chư Cúc (ước lượng)', P('chucuc').x, P('chucuc').z, 4, [P('phuocan').x, P('phuocan').z]],
        ['Đầu cầu Sông Bờ', P('caubo').x + 30, P('caubo').z + 30, 2, [P('cheoreo').x, P('cheoreo').z]],
        ['Trên cao nguyên Buôn Ma Thuột', P('bmt').x, P('bmt').z + 3000, 30, [P('bmt').x, P('bmt').z]]];
      return L.filter((q) => Math.hypot(q[1], q[2]) < R * 0.95); })();""")
rep("$('sub').textContent = 'Thả thanh thời gian để chuyển sang ' + (scn.tang === 'van-tuong' ? 'bán đảo Vạn Tường' : 'Chu Lai – Vạn Tường')",
    "$('sub').textContent = 'Thả thanh thời gian để chuyển sang ' + (TEN_TANG[scn.tang] || '')")
rep("(scn.tang === 'van-tuong' ? 'bán đảo Vạn Tường' : 'Chu Lai – Vạn Tường'))", "(TEN_TANG[scn.tang] || ''))")
# 5. chữ ngày giờ, nhạc theo hồi
khoi('const NGAY_HOI = {', '};', """const NGAY_HOI = { C01: ['', 'Tháng 3.1975', 'Tây Nguyên'], C02: ['', 'Cuối năm 1974', 'Tây Nguyên'], C03: ['', 'Đầu năm 1975', 'Bộ Tư lệnh chiến dịch'],
  C04: ['', 'Cuối tháng 2.1975', 'Nghi binh ở bắc Tây Nguyên'], C05: ['', '4.3.1975', 'Chiến dịch mở màn'], C06: ['2 giờ 03', '10.3.1975', 'Buôn Ma Thuột — theo báo Nhân Dân'],
  C07: ['Rạng sáng', '10.3.1975', 'Buôn Ma Thuột'], C08: ['Sáng', '11.3.1975', 'Sở chỉ huy Sư đoàn 23'], C09: ['', '12 – 18.3.1975', 'Phước An – Chư Cúc'],
  C10: ['', '14.3.1975', 'Cuộc họp ở Cam Ranh'], C11: ['', '17 – 24.3.1975', 'Đường số 7'], C12: ['', '24.3.1975', 'Tây Nguyên'], C13: ['', '31.3 – đầu 4.1975', 'Duyên hải miền Trung'] };""")
khoi('const NHAC_KS = {', '};', """const NHAC_KS = { C01: ['quyet-chien', 0, 0.42], C02: ['thuc-day', 0, 0.3], C03: ['vi-thanh', 0, 0.3], C04: ['ke-thu', 0, 0.32], C05: ['thuc-day', 40, 0.3], C06: ['hiep-si', 0, 0.36],
  C07: ['quyet-chien', 0, 0.34], C08: ['giua-tran', 0, 0.34], C09: ['quyet-chien', 30, 0.34], C10: ['ke-thu', 30, 0.3], C11: ['tro-ve', 0, 0.3], C12: ['vi-thanh', 0, 0.3],
  C13: ['hiep-si', 40, 0.42] };""")
# 6. đối phương: lính VNCH (mẫu gói Khe Sanh) thay lính Mỹ — tên đám đông 'my' giữ nguyên cho mã giao tranh dùng chung
rep("dongNap('my', 'linh-my', 'linh-my', 300); dongNap('myx', 'linh-my-x', 'linh-my', 600);", "dongNap('my', 'linh-vnch', 'linh-vnch', 300); dongNap('myx', 'linh-vnch-x', 'linh-vnch', 600);   /* 'my' = lính VNCH (Tây Nguyên 1975) */")
# 7. âm thanh: bỏ sóng biển
rep("'maybaynb', 'song'], HCM_ONE", "'maybaynb'], HCM_ONE")
# 8. kho khí tài: bảng tệp → mã kho (đường dẫn gọi thẳng props/khi-tai/<mã>.glb)
a = s.index('const KHO_KT = '); b = s.index(';\n', a)
s = s[:a] + 'const KHO_KT = ' + json.dumps({f'data/khi-tai/{m}.glb': m for m in ['t54b', 'k63', 'm113', 'm35a2', 'm41a3', 'm46', 'uh1h', 'a37b', 'ch47a', 'zil157']}) + s[b:]
V = (D / 'vung_tn.js').read_text(); v6 = V[V.index('//#S6') + 6:V.index('//#S7')]; v7 = V[V.index('//#S7') + 6:]
rep('//@@ s6\n', '//@@ s6\n' + v6); rep('//@@ s7\n', '//@@ s7\n' + v7)
rep('  camera.far = Math.max(R * 4, 110000); camera.updateProjectionMatrix();', '  camera.far = clamp(above * 40 + 60000, 60000, Math.max(R * 4.4, 110000)); camera.updateProjectionMatrix();   /* V1.1: mặt phẳng xa theo độ cao — cận cảnh mặt đất rõ, không nhấp nháy */')
dst.write_text(s); print('ok', len(s))
