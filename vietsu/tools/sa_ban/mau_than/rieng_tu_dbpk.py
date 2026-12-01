"""Dựng rieng.js cho sa bàn Tết Mậu Thân 1968 từ rieng.js của gói Hà Nội – Điện Biên Phủ trên không 1972 (V0.2, bộ máy 2.2.0):
giữ phần máy móc chung (bầu trời, nhãn, giao tranh, đạn vạch, voice, nhạc, đi bộ, kiểm tra __kiem…), thay khối biên đạo ĐBP trên không
(bien_dao_dbpk.js + bao_tang_dbpk.js) bằng bien_dao_mt.js; thay mốc, năm tầng (sai-gon, vung-sai-gon, hue, mien-nam, khe-sanh — V1.0), góc nhìn, chữ ngày giờ, nhạc theo hồi,
đám đông (thêm lính Mỹ, lính VNCH, dân Nam bộ).

python3 rieng_tu_dbpk.py <packs/dien-bien-phu-tren-khong-1972/rieng.js> <packs/mau-than-1968/rieng.js>"""
import sys
from pathlib import Path
D = Path(__file__).resolve().parent; DB = D.parent / 'dbpk'
src, dst = Path(sys.argv[1]), Path(sys.argv[2]); s = src.read_text()
def rep(a, b, n=1):
    global s
    assert a in s, ('không thấy', a[:100]); s = s.replace(a, b, n)
bd = (DB / 'bien_dao_dbpk.js').read_text().rstrip(); bt = (DB / 'bao_tang_dbpk.js').read_text().rstrip()
assert bd in s and bt in s
i = s.index(bd); j = s.index(bt) + len(bt)
assert s[j:j + 2] == '\n}', repr(s[j:j + 20]); j += 2   # khối bảo tàng nằm trong cặp { } riêng: bỏ luôn dấu đóng
s = s[:i] + (D / 'bien_dao_mt.js').read_text().rstrip() + s[j:]
rep('// Hà Nội – Điện Biên Phủ trên không 1972 · phần riêng của trận', '// Tết Mậu Thân 1968 · phần riêng của trận (dựng từ rieng.js ĐBP trên không V0.2 bằng tools/sa_ban/mau_than/rieng_tu_dbpk.py)')
TEN = "({ 'sai-gon': 'nội đô Sài Gòn', 'vung-sai-gon': 'vùng ven Sài Gòn', 'hue': 'Huế', 'mien-nam': 'toàn miền Nam', 'khe-sanh': 'Khe Sanh – Tà Cơn' })"
rep("progress(0.35, 'Đang dựng địa hình ' + (TANG === 'ha-noi' ? 'Hà Nội 1972' : 'miền Bắc') + '…');", f"progress(0.35, 'Đang dựng địa hình ' + ({TEN}[TANG] || TANG) + ' 1968…');")
a = s.index('const MOC = {'); b = s.index('};', a) + 2
s = s[:a] + """// mốc Tết Mậu Thân 1968 (toạ độ OSM hôm nay, làm tròn; Toà Đại sứ Mỹ theo M4; Đài phát thanh Sài Gòn ƯỚC LƯỢNG). Tên theo năm 1968.
// MOC_T: mốc hiện ở tầng nào.
const MOC = {
  dinh: [10.7769, 106.6953, 'Dinh Độc Lập'], dsq: [10.7833, 106.7004, 'Toà Đại sứ Mỹ (1968)'], dai: [10.7893, 106.7007, 'Đài phát thanh Sài Gòn (ước lượng)'],
  jgs: [10.8033, 106.6715, 'Bộ Tổng tham mưu quân đội Sài Gòn'], tsn: [10.8172, 106.6565, 'Sân bay Tân Sơn Nhất'], cholon: [10.7530, 106.6600, 'Chợ Lớn'], phutho: [10.7659, 106.6546, 'Trường đua Phú Thọ'],
  giadinh: [10.8035, 106.6905, 'Gia Định'], cuchi: [10.9730, 106.4930, 'Củ Chi'], songsg: [10.9850, 106.5750, 'Sông Sài Gòn (đoạn Củ Chi – Bình Dương)'], bienhoa: [10.9500, 106.8200, 'Biên Hoà'],
  kydai: [16.4663, 107.5802, 'Kỳ đài Huế'], ngomon: [16.4676, 107.5789, 'Ngọ Môn'], mangca: [16.4884, 107.5752, 'Mang Cá'], truongtien: [16.4689, 107.5889, 'Cầu Trường Tiền'], dongba: [16.4734, 107.5887, 'Chợ Đông Ba'],
  quochoc: [16.4609, 107.5825, 'Trường Quốc Học (bờ Nam sông Hương)'], phucam: [16.4529, 107.5875, 'Phủ Cam'],
  saigon: [10.776, 106.70, 'Sài Gòn'], hue: [16.464, 107.586, 'Huế'], danang: [16.069, 108.224, 'Đà Nẵng'], nhatrang: [12.247, 109.189, 'Nha Trang'], quinhon: [13.777, 109.226, 'Quy Nhơn'],
  banmethuot: [12.680, 108.045, 'Buôn Ma Thuột'], kontum: [14.348, 108.000, 'Kon Tum'], pleiku: [13.977, 108.002, 'Pleiku'], hoian: [15.880, 108.332, 'Hội An'], cantho: [10.036, 105.787, 'Cần Thơ'],
  khesanh: [16.630, 106.730, 'Khe Sanh'], quangtri: [16.750, 107.190, 'Quảng Trị'], dalat: [11.940, 108.438, 'Đà Lạt'], benhai: [17.000, 107.000, 'Vĩ tuyến 17 – sông Bến Hải'],
  tacon: [16.65433, 106.7243, 'Căn cứ Tà Cơn (Khe Sanh)'], h881n: [16.69069, 106.65958, 'Điểm cao 881 Bắc'], h881s: [16.67167, 106.66256, 'Điểm cao 881 Nam'], h861: [16.6760, 106.6887, 'Điểm cao 861'],
  h558: [16.6833, 106.7046, 'Điểm cao 558'], h950: [16.6885, 106.725, 'Điểm cao 950'], huonghoa: [16.62732, 106.7377, 'Quận lỵ Hướng Hoá (làng Khe Sanh)'], langvay: [16.60048, 106.66822, 'Cứ điểm Làng Vây'],
};   // mốc Khe Sanh: theo gói Khe Sanh 1968 (OSM; 861, 558 theo lưới bản đồ quân sự M30 của gói đó)
const MOC_T = { 'sai-gon': ['cholon', 'phutho', 'giadinh'], 'vung-sai-gon': ['saigon', 'cuchi', 'songsg', 'bienhoa', 'giadinh'], hue: ['kydai', 'ngomon', 'mangca', 'truongtien', 'dongba', 'quochoc', 'phucam'],
  'mien-nam': ['saigon', 'hue', 'danang', 'nhatrang', 'quinhon', 'banmethuot', 'kontum', 'pleiku', 'hoian', 'cantho', 'khesanh', 'quangtri', 'dalat', 'benhai'],
  'khe-sanh': ['tacon', 'h881n', 'h881s', 'h861', 'h558', 'h950', 'huonghoa', 'langvay'] };""" + s[b:]
rep("const MOC_LON = new Set(['hanoi', 'haiphong', 'hoankiem']);", "const MOC_LON = new Set(['dinh', 'saigon', 'hue', 'kydai', 'danang', 'tacon']);")
rep("const MOC_MB = new Set(['hanoi', 'haiphong', 'yenbai', 'camthuy', 'mocchau', 'taybac', 'tamdao']);   // mốc hiện ở tầng miền Bắc", "const MOC_MB = new Set(MOC_T[TANG] || []);   // mốc hiện ở tầng đang mở")
rep("const SG = LL(MOC.hoankiem[0], MOC.hoankiem[1], 0);", "const SG = LL(META.lat0, META.lon0, 0);")
rep("const MOC_HOI = { C01: 'hoankiem', C02: 'hanoi', C03: 'hoankiem', C04: 'phulo', C05: 'hoankiem', C06: 'td79', C07: 'khamthien', C08: 'hanoi', C09: 'yenbai', C10: 'hoankiem', C11: 'huutiep', C12: 'cotco' };",
    "const MOC_HOI = { C01: 'tacon', C02: 'songsg', C03: 'tacon', C04: 'jgs', C05: 'dinh', C06: 'dsq', C07: 'kydai', C08: 'danang', C09: 'phutho', C10: 'songsg', C11: 'dsq', C12: 'dinh' };")
rep("for (const sc of STORY.scenes) { if ((sc.tang || 'ha-noi') !== TANG) continue;", "for (const sc of STORY.scenes) { if ((sc.tang || 'sai-gon') !== TANG) continue;")
rep("Math.hypot(LLx(la, lo), LLz(la, lo)) < R * 0.96 && (TANG === 'mien-bac' ? MOC_MB.has(k) : !MOC_MB.has(k)))", "Math.hypot(LLx(la, lo), LLz(la, lo)) < R * 0.96 && MOC_MB.has(k))")
rep("flyTo(A.x, A.z, TANG === 'ha-noi' ? 1500 : 30000)", "flyTo(A.x, A.z, TANG === 'mien-nam' ? 120000 : TANG === 'vung-sai-gon' ? 15000 : TANG === 'khe-sanh' ? 4000 : 1500)")
a = s.index('const VIEWS = (() => {'); b = s.index('})();', a) + 5
s = s[:a] + """const VIEWS = (() => {
  const v = (k, d, az, el) => { const [la, lo] = MOC[k]; return [LLx(la, lo), LLz(la, lo), d, az, el]; };
  if (TANG === 'khe-sanh') return { all: [0, 0, R * 1.9, 180, 40], tacon: v('tacon', 2600, 200, 32), h881s: v('h881s', 3000, 200, 30), h861: v('h861', 2600, 200, 30) };
  if (TANG === 'mien-nam') return { all: [0, 0, R * 1.9, 180, 40], saigon: v('saigon', 120000, 200, 35), hue: v('hue', 120000, 200, 35), danang: v('danang', 120000, 200, 35), khesanh: v('khesanh', 90000, 200, 35) };
  if (TANG === 'hue') return { all: [0, 0, R * 1.9, 180, 40], kydai: v('kydai', 700, 200, 30), mangca: v('mangca', 900, 200, 30), truongtien: v('truongtien', 900, 200, 30) };
  if (TANG === 'vung-sai-gon') return { all: [0, 0, R * 1.9, 180, 40], songsg: v('songsg', 6000, 200, 30), saigon: v('saigon', 15000, 200, 35) };
  return { all: [0, 0, R * 1.9, 180, 40], dsq: v('dsq', 600, 200, 30), dai: v('dai', 600, 200, 30), dinh: v('dinh', 900, 200, 30), jgs: v('jgs', 1200, 200, 30), tsn: v('tsn', 3000, 200, 35) };
})();""" + s[b:]
NEXT = "({ 'sai-gon': 'vung-sai-gon', 'vung-sai-gon': 'hue', 'hue': 'mien-nam', 'mien-nam': 'khe-sanh', 'khe-sanh': 'sai-gon' })"
rep("b.textContent = TANG === 'ha-noi' ? '⇄ Toàn miền Bắc' : '⇄ Hà Nội';", f"b.textContent = '⇄ ' + ({TEN}[{NEXT}[TANG]] || '');")
rep("doiTang(TANG === 'ha-noi' ? 'mien-bac' : 'ha-noi', T, playing)", f"doiTang({NEXT}[TANG] || 'sai-gon', T, playing)")
a = s.index("  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem (Hà Nội 1972)"); b = s.index('})();', a) + 5
s = s[:a] + """  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem (Mậu Thân 1968)
      const L = TANG === 'sai-gon' ? [['Trước Toà Đại sứ Mỹ', P('dsq').x - 60, P('dsq').z + 60, 1.6, [P('dsq').x, P('dsq').z]], ['Trước cổng Dinh Độc Lập', P('dinh').x + 110, P('dinh').z - 110, 1.6, [P('dinh').x, P('dinh').z]], ['Gần Đài phát thanh', P('dai').x - 50, P('dai').z + 50, 1.6, [P('dai').x, P('dai').z]]]
        : TANG === 'hue' ? [['Trước Kỳ đài Huế', P('kydai').x + 80, P('kydai').z + 80, 1.6, [P('kydai').x, P('kydai').z]], ['Đầu cầu Trường Tiền', P('truongtien').x + 60, P('truongtien').z + 60, 3, [P('kydai').x, P('kydai').z]]]
        : TANG === 'khe-sanh' ? [['Trong căn cứ Tà Cơn', P('tacon').x + 40, P('tacon').z + 120, 1.6, [P('h861').x, P('h861').z]], ['Trên điểm cao 881 Nam', P('h881s').x, P('h881s').z, 2, [P('tacon').x, P('tacon').z]]]
        : TANG === 'mien-nam' ? [['Trên trời miền Nam', 0, 0, 200000, [P('saigon').x, P('saigon').z]]] : [['Bờ sông Sài Gòn', P('songsg').x + 300, P('songsg').z, 3, [P('songsg').x, P('songsg').z]]];
      return L.filter((q) => Math.hypot(q[1], q[2]) < R * 0.95); })();""" + s[b:]
rep("(scn.tang === 'ha-noi' ? 'Hà Nội' : 'toàn miền Bắc') + '…'; }", f"({TEN}[scn.tang] || scn.tang) + '…'; }}")
rep(": (scn.tang === 'ha-noi' ? 'Hà Nội' : 'toàn miền Bắc'))", f": ({TEN}[scn.tang] || scn.tang))")
a = s.index('const NGAY_HOI = {'); b = s.index('};', a) + 2
s = s[:a] + """const NGAY_HOI = { C01: ['', 'Xuân 1968', 'Mùa xuân trước cơn bão lớn'], C02: ['', 'Cuối năm 1967', 'Quyết tâm chuyển hướng chiến lược'], C03: ['', 'Tháng 1.1968', 'Đường 9 – Khe Sanh'],
  C04: ['Đêm 30, rạng', '31.1.1968', 'Thời khắc giao thừa'], C05: ['Rạng sáng', '31.1.1968', 'Sài Gòn – Gia Định'], C06: ['Rạng sáng', '31.1.1968', 'Toà Đại sứ Mỹ · Đài phát thanh'],
  C07: ['', '31.1 – 24.2.1968', 'Huế'], C08: ['', 'Năm 1968', 'Toàn miền Nam'], C09: ['', 'Đầu tháng 2.1968', 'Các đô thị miền Nam'],
  C10: ['', 'Tháng 5 – tháng 9.1968', 'Đợt 2 và đợt 3'], C11: ['', 'Tháng 2 – 31.3.1968', 'Nước Mỹ'], C12: ['', '1968 → 1975', 'Bước ngoặt lịch sử'] };""" + s[b:]
a = s.index('const NHAC_KS = {'); b = s.index('};', a) + 2
s = s[:a] + """const NHAC_KS = { C01: ['thuc-day', 0, 0.3], C02: ['ke-thu', 0, 0.32], C03: ['giua-tran', 0, 0.32], C04: ['quyet-chien', 0, 0.32], C05: ['ke-thu', 50, 0.3], C06: ['giua-tran', 40, 0.3],
  C07: ['quyet-chien', 20, 0.3], C08: ['hiep-si', 0, 0.32], C09: ['tro-ve', 0, 0.3], C10: ['giua-tran', 60, 0.3], C11: ['tro-ve', 40, 0.28], C12: ['vi-thanh', 0, 0.42] };   // nhạc theo cảnh (dùng lại nhạc gói HCM / Khe Sanh, MINH HOẠ, anh duyệt lại)""" + s[b:]
rep("dongNap('danNam1', 'dan-sg-nam', 'dan-sg-nam-trang', 200);", "dongNap('vnch', 'linh-vnch', 'linh-vnch', 300); dongNap('vnchx', 'linh-vnch-x', 'linh-vnch', 500); dongNap('my', 'linh-my', 'linh-my', 300); dongNap('myx', 'linh-my-x', 'linh-my', 500);\n  dongNap('nb1', 'dan-nam-bo-1', 'dan-nam-bo-1', 200); dongNap('nb2', 'dan-nam-bo-2', 'dan-nam-bo-2', 200); dongNap('nb3', 'dan-nam-bo-3', 'dan-nam-bo-3', 200);\n  dongNap('danNam1', 'dan-sg-nam', 'dan-sg-nam-trang', 200);\n  dongNap('nuVay0', 'dan-sg-nu-vay', 'dan-sg-nu-vay-trang', 200); dongNap('nuVay1', 'dan-sg-nu-vay', 'dan-sg-nu-vay-xanh', 200); dongNap('nuVay2', 'dan-sg-nu-vay', 'dan-sg-nu-vay-vang', 200); dongNap('nuVay3', 'dan-sg-nu-vay', 'dan-sg-nu-vay-do', 200);")
rep("// Hà Nội – Điện Biên Phủ trên không 1972 — three.js" if "// Hà Nội – Điện Biên Phủ trên không 1972 — three.js" in s else "@@KHONG@@", "// Tết Mậu Thân 1968 — three.js") if "// Hà Nội – Điện Biên Phủ trên không 1972 — three.js" in s else None
rep("$('sdate').textContent = `Hồi ${i + 1}/${NSC} · ${scn.ten || scn.title}`;", "$('sdate').textContent = `Cảnh ${i + 1}/${NSC} · ${scn.ten || scn.title}`;")   # V1.0: kịch bản V2 gọi là "cảnh"
# V1.1 (anh Thắng 29/11): bộ đội ta dùng mẫu mới mũ tai bèo có xương ngón tay, cầm AK (linh-qdvn-mtb, tools/sa_ban/nhan_vat_lai/chuyen_dong_tac.py
# + nuong_nvz.py; gần 4.745 / xa 1.798 tam giác). Một mẫu cho mọi 'qgp' (bỏ hai mẫu Thành cổ a/b), trần số người gấp đôi để giữ quân số cũ.
rep("dongNap('qgpA', 'linh-qgp-a', 'linh-qgp-a', 300); dongNap('qgpB', 'linh-qgp-b', 'linh-qgp-b', 300);",
    "dongNap('qgpA', 'linh-qdvn-mtb', 'linh-qdvn-mtb', 600);")
rep("dongNap('qgpAx', 'linh-qgp-a-x', 'linh-qgp-a', 700); dongNap('qgpBx', 'linh-qgp-b-x', 'linh-qgp-b', 700);",
    "dongNap('qgpAx', 'linh-qdvn-mtb-x', 'linh-qdvn-mtb', 1400);")
rep("let n = ten === 'qgp' ? (vi % 2 ? 'qgpA' : 'qgpB') :", "let n = ten === 'qgp' ? 'qgpA' :")
dst.write_text(s); print('ok', len(s))
import re
for w in ['ha-noi', 'mien-bac', 'hoankiem']: print(w, len(re.findall(w, s)))
