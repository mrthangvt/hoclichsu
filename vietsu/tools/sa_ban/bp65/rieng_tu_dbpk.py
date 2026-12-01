"""Dựng rieng.js cho sa bàn Miền Bắc 1965–1968 – Bầu trời rực lửa từ rieng.js của gói Hà Nội – Điện Biên Phủ trên không 1972 (V0.2.2, bộ máy 2.2.0):
giữ phần máy móc chung (bầu trời, nhãn, đạn vạch, voice, nhạc, đi bộ, kiểm tra __kiem…), thay khối biên đạo ĐBPK (bien_dao_dbpk.js + bao_tang_dbpk.js)
bằng bien_dao_bp65.js (ghép từ bien_dao_bp65_1..9.js), thay mốc, ba tầng (quang-binh, ha-noi, ham-rong), góc nhìn, chữ ngày giờ, nhạc theo cảnh, thêm mẫu dân, tiếng sóng.

python3 rieng_tu_dbpk.py <packs/dien-bien-phu-tren-khong-1972/rieng.js> <packs/ban-pha-mien-bac-1965/rieng.js>"""
import sys
from pathlib import Path
D = Path(__file__).resolve().parent; DB = D.parent / 'dbpk'
src, dst = Path(sys.argv[1]), Path(sys.argv[2]); s = src.read_text()
bd = ''.join((D / f'bien_dao_bp65_{i}.js').read_text() for i in range(1, 10)); (D / 'bien_dao_bp65.js').write_text(bd)
def rep(a, b, n=1):
    global s
    assert a in s, ('không thấy', a[:100]); s = s.replace(a, b, n)
# 1. khối biên đạo
rep((DB / 'bien_dao_dbpk.js').read_text().rstrip(), bd.rstrip())   # bien_dao_dbpk.js V0.2 đã chứa cả khối bảo tàng
# 2. đầu tệp, màn tải
rep('// Hà Nội – Điện Biên Phủ trên không 1972 · phần riêng của trận', '// Miền Bắc 1965–1968 – Bầu trời rực lửa · phần riêng của trận')
rep('// Sa bàn Hà Nội – Điện Biên Phủ trên không 1972 — three.js (dựng từ rieng.js Khe Sanh V2.1 bằng tools/sa_ban/dbpk/rieng_tu_ks.py)',
    '// Sa bàn Miền Bắc 1965–1968 – Bầu trời rực lửa — three.js (dựng từ rieng.js Điện Biên Phủ trên không 1972 V0.2.2 bằng tools/sa_ban/bp65/rieng_tu_dbpk.py)')
rep("progress(0.35, 'Đang dựng địa hình ' + (TANG === 'ha-noi' ? 'Hà Nội 1972' : 'miền Bắc') + '…');", "progress(0.35, 'Đang dựng địa hình ' + TEN_TANG[TANG] + '…');")
# 3. mốc (TEN_TANG khai báo sớm ở đầu tệp: màn tải dùng trước khối mốc)
a = s.index('const KS = {};'); s = s[:a] + "const TEN_TANG = { 'quang-binh': 'Quảng Bình – Vĩnh Linh', 'ha-noi': 'Hà Nội', 'ham-rong': 'Hàm Rồng – Thanh Hóa' };\n" + s[a:]
a = s.index('const MOC = {'); b = s.index('};', a) + 2
s = s[:a] + """const MOC = {
  // tầng ha-noi (toạ độ OSM hôm nay, làm tròn; trận địa, ra-đa là MINH HOẠ vị trí)
  hanoi: [21.0285, 105.8542, 'Hà Nội'], hoankiem: [21.0288, 105.8524, 'Hồ Hoàn Kiếm'], longbien: [21.0425, 105.8605, 'Cầu Long Biên'], hotay: [21.0560, 105.8200, 'Hồ Tây'],
  dinhtienhoang: [21.0300, 105.8535, 'Phố Đinh Tiên Hoàng'], noibai: [21.2190, 105.8070, 'Sân bay Nội Bài'], gialam: [21.0400, 105.8860, 'Sân bay Gia Lâm'],
  tdmh: [21.1350, 105.7600, 'Trận địa tên lửa S-75 (MINH HOẠ vị trí)'], td2: [21.0000, 105.7900, 'Trận địa tên lửa (MINH HOẠ)'], td3: [21.1150, 105.9050, 'Trận địa tên lửa (MINH HOẠ)'],
  rada1: [21.1650, 105.7750, 'Đài ra-đa (MINH HOẠ)'], rada2: [20.9700, 105.9100, 'Đài ra-đa (MINH HOẠ)'],
  // tầng quang-binh (OSM hôm nay; doanh trại, kho xăng, nhà máy, vị trí hạm đội là MINH HOẠ)
  donghoi: [17.4668, 106.6045, 'Đồng Hới'], doanhtrai: [17.4900, 106.5800, 'Doanh trại (MINH HOẠ vị trí)'], quangkhe: [17.7000, 106.4720, 'Cửa Gianh · căn cứ hải quân Quảng Khê (ước lượng)'],
  phagianh: [17.7126, 106.4426, 'Bến phà Gianh'], bado: [17.7565, 106.4299, 'Ba Đồn'], vinhlinh: [17.0636, 107.0089, 'Vĩnh Linh'], hienluong: [17.0039, 107.0515, 'Cầu Hiền Lương · vĩ tuyến 17'],
  muGia: [17.6720, 105.7654, 'Đèo Mụ Giạ'], caulyhoa: [17.6382, 106.5196, 'Cầu Lý Hòa (Quốc lộ 1)'], khoxang: [17.7400, 106.0600, 'Kho xăng dầu (MINH HOẠ)'], nhamay: [17.4950, 106.5700, 'Nhà máy (MINH HOẠ)'],
  // tầng ham-rong (OSM hôm nay; tên núi hai đầu cầu là ước lượng theo bờ)
  hamrong: [19.83835, 105.79416, 'Cầu Hàm Rồng'], nuirong: [19.84088, 105.79091, 'Núi Rồng (ước lượng)'], nuingoc: [19.83751, 105.79626, 'Núi Ngọc (ước lượng)'],
  dolen: [19.97916, 105.84411, 'Cầu Đò Lèn (sông Lèn)'], thanhhoa: [19.8070, 105.7760, 'Thị xã Thanh Hóa'],
};
const MOC_T = {}; for (const k of Object.keys(MOC)) MOC_T[k] = MOC[k][0] > 19.5 && MOC[k][0] < 20.2 ? 'ham-rong' : MOC[k][0] > 20.5 ? 'ha-noi' : 'quang-binh';
""" + s[b:]
rep("const MOC_LON = new Set(['hanoi', 'haiphong', 'hoankiem']);", "const MOC_LON = new Set(['hanoi', 'donghoi', 'hamrong']);")
rep("const MOC_MB = new Set(['hanoi', 'haiphong', 'yenbai', 'camthuy', 'mocchau', 'taybac', 'tamdao']);   // mốc hiện ở tầng miền Bắc\n", '')
rep("const MOC_HOI = { C01: 'hoankiem', C02: 'hanoi', C03: 'hoankiem', C04: 'phulo', C05: 'hoankiem', C06: 'td79', C07: 'khamthien', C08: 'hanoi', C09: 'yenbai', C10: 'hoankiem', C11: 'huutiep', C12: 'cotco' };",
    "const MOC_HOI = { C01: 'donghoi', C02: 'hoankiem', C03: 'donghoi', C04: 'quangkhe', C05: 'hamrong', C06: 'tdmh', C07: 'muGia', C08: 'phagianh', C09: 'hoankiem', C10: 'donghoi', C11: 'phagianh', C12: 'hamrong' };")
rep("  ...Object.entries(MOC).filter(([k, [la, lo]]) => Math.hypot(LLx(la, lo), LLz(la, lo)) < R * 0.96 && (TANG === 'mien-bac' ? MOC_MB.has(k) : !MOC_MB.has(k)))",
    "  ...Object.entries(MOC).filter(([k, [la, lo]]) => Math.hypot(LLx(la, lo), LLz(la, lo)) < R * 0.985 && MOC_T[k] === TANG)")
rep("flyTo(A.x, A.z, TANG === 'ha-noi' ? 1500 : 30000)", "flyTo(A.x, A.z, TANG === 'quang-binh' ? 20000 : 1500)")
# 4. góc nhìn, nút tầng, chỗ đứng xem
a = s.index('const VIEWS = (() => {'); b = s.index('})();', a) + 5
s = s[:a] + """const VIEWS = (() => {
  const v = (k, d, az, el) => { const [la, lo] = MOC[k]; return [LLx(la, lo), LLz(la, lo), d, az, el]; };
  if (TANG === 'quang-binh') return { all: [0, 0, R * 1.9, 180, 40], donghoi: v('donghoi', 20000, 200, 35), gianh: v('phagianh', 15000, 200, 35), vinhlinh: v('vinhlinh', 20000, 200, 35), mugia: v('muGia', 25000, 120, 35) };
  if (TANG === 'ham-rong') return { all: [0, 0, R * 1.9, 180, 40], hamrong: v('hamrong', 1800, 200, 28), dolen: v('dolen', 3000, 200, 30) };
  return { all: [0, 0, R * 1.9, 180, 40], hoankiem: v('hoankiem', 2500, 200, 30), longbien: v('longbien', 2500, 200, 30), noibai: v('noibai', 3000, 200, 30) };
})();""" + s[b:]
rep("""  const b = document.createElement('button'); b.className = 'tang'; b.textContent = TANG === 'ha-noi' ? '⇄ Toàn miền Bắc' : '⇄ Hà Nội';
  b.title = 'Đổi tầng địa hình (tải lại sa bàn tại cùng thời điểm)'; b.onclick = () => doiTang(TANG === 'ha-noi' ? 'mien-bac' : 'ha-noi', T, playing);""",
"""  const kt = { 'quang-binh': 'ha-noi', 'ha-noi': 'ham-rong', 'ham-rong': 'quang-binh' }[TANG] || 'quang-binh';
  const b = document.createElement('button'); b.className = 'tang'; b.textContent = '⇄ ' + TEN_TANG[kt];
  b.title = 'Đổi tầng địa hình (tải lại sa bàn tại cùng thời điểm)'; b.onclick = () => doiTang(kt, T, playing);""")
a = s.index("  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem (Hà Nội 1972)"); b = s.index('})();', a) + 5
s = s[:a] + """  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem
      const L = TANG === 'ha-noi' ? [['Bên Hồ Hoàn Kiếm', P('hoankiem').x + 120, P('hoankiem').z + 60, 3, [P('hoankiem').x, P('hoankiem').z]], ['Đầu cầu Long Biên', P('longbien').x - 400, P('longbien').z + 120, 12, [P('longbien').x, P('longbien').z]],
        ['Trận địa tên lửa (MINH HOẠ)', P('tdmh').x + 60, P('tdmh').z + 60, 3, [P('tdmh').x, P('tdmh').z]]]
        : TANG === 'ham-rong' ? [['Đầu cầu Hàm Rồng', P('hamrong').x - 220, P('hamrong').z + 60, 3, [P('hamrong').x, P('hamrong').z]], ['Trên núi Rồng', P('nuirong').x, P('nuirong').z, 4, [P('hamrong').x, P('hamrong').z]]]
        : [['Bến phà Gianh', P('phagianh').x + 150, P('phagianh').z + 120, 3, [P('phagianh').x, P('phagianh').z]], ['Bờ biển Đồng Hới', P('donghoi').x + 1800, P('donghoi').z, 3, [P('donghoi').x + 12000, P('donghoi').z]], ['Đèo Mụ Giạ', P('muGia').x + 900, P('muGia').z, 3, [P('muGia').x, P('muGia').z]]];
      return L.filter((q) => Math.hypot(q[1], q[2]) < R * 0.95); })();""" + s[b:]
rep("$('sub').textContent = 'Thả thanh thời gian để chuyển sang ' + (scn.tang === 'ha-noi' ? 'Hà Nội' : 'toàn miền Bắc')", "$('sub').textContent = 'Thả thanh thời gian để chuyển sang ' + TEN_TANG[scn.tang]")
rep("(scn.tang === 'ha-noi' ? 'Hà Nội' : 'toàn miền Bắc'))", "TEN_TANG[scn.tang])")
rep("$('sdate').textContent = `Hồi ${i + 1}/${NSC} · ${scn.ten || scn.title}`", "$('sdate').textContent = `Cảnh ${i + 1}/${NSC} · ${scn.ten || scn.title}`")
# 5. chữ ngày giờ, nhạc theo cảnh
a = s.index('const NGAY_HOI = {'); b = s.index('};', a) + 2
s = s[:a] + """const NGAY_HOI = { C01: ['', 'Năm 1965', 'Miền Bắc xây dựng, chi viện tiền tuyến'], C02: ['', 'Từ tháng 9.1964', 'Chuẩn bị thế trận phòng không'], C03: ['', '7.2.1965', 'Mũi Lao Lửa — Quảng Bình, Vĩnh Linh'],
  C04: ['', '2.3.1965', 'Chiến dịch Sấm Rền bắt đầu'], C05: ['Sáng', '3.4.1965', 'Hàm Rồng — trận đầu của không quân'], C06: ['', '24.7.1965', 'Bộ đội tên lửa ra quân'],
  C07: ['', 'Năm 1966', 'Đèo Mụ Giạ, tuyến đường sống còn'], C08: ['', '1965 – 1968', 'Hậu phương lớn chi viện tiền tuyến'], C09: ['', '19.5.1967', 'Bảo vệ Hà Nội'],
  C10: ['Từ', '10.1966', 'Rồng Biển — đánh trả tàu chiến'], C11: ['', '31.3.1968', 'Hạn chế ném bom từ vĩ tuyến 20'], C12: ['', '1.11.1968', 'Mỹ chấm dứt ném bom miền Bắc'] };""" + s[b:]
a = s.index('const NHAC_KS = {'); b = s.index('};', a) + 2
s = s[:a] + """const NHAC_KS = { C01: ['thuc-day', 0, 0.3], C02: ['hiep-si', 50, 0.34], C03: ['ke-thu', 0, 0.34], C04: ['quyet-chien', 0, 0.34], C05: ['giua-tran', 0, 0.36], C06: ['ke-thu', 50, 0.32],
  C07: ['quyet-chien', 20, 0.32], C08: ['tro-ve', 0, 0.3], C09: ['giua-tran', 40, 0.36], C10: ['quyet-chien', 0, 0.34], C11: ['tro-ve', 30, 0.3], C12: ['vi-thanh', 0, 0.44] };   // nhạc theo cảnh (dùng lại nhạc gói HCM / Khe Sanh, MINH HOẠ, anh duyệt lại)""" + s[b:]
# 6. âm thanh: thêm tiếng sóng biển; mẫu dân áo bà ba
rep("const HCM_BED = ['xetang', 'gio', 'ak47', 'maybay', 'oto', 'trucan', 'lua', 'maybaynb']", "const HCM_BED = ['xetang', 'gio', 'ak47', 'maybay', 'oto', 'trucan', 'lua', 'maybaynb', 'song']")
rep("  dongNap('ktA', 'linh-kt-a', 'linh-kt-a', 300); dongNap('ktB', 'linh-kt-b', 'linh-kt-b', 300);",
    "  dongNap('ktA', 'linh-kt-a', 'linh-kt-a', 300); dongNap('ktB', 'linh-kt-b', 'linh-kt-b', 300);\n  dongNap('nb1', 'dan-nam-bo-1', 'dan-nam-bo-1', 200); dongNap('nb2', 'dan-nam-bo-2', 'dan-nam-bo-2', 200); dongNap('nb3', 'dan-nam-bo-3', 'dan-nam-bo-3', 200);   // nông dân, người sơ tán: tạm dùng mẫu dân áo bà ba gói HCM 1975 (MINH HOẠ)")
dst.write_text(s); print('rieng.js', len(s), 'ký tự')
