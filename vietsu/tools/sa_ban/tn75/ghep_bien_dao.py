"""Ghép bien_dao_tn.js = phần công cụ chung của bien_dao_vt.js (giờ thế giới, bầu trời, đốm sáng, vụ nổ, vệt đạn, dải phủ, hào, cờ, cây, làng) + bien_dao_tn_than.js.
python3 ghep_bien_dao.py   (chạy trong tools/sa_ban/tn75)"""
from pathlib import Path
D = Path(__file__).resolve().parent
v = (D.parent / 'vt65' / 'bien_dao_vt.js').read_text()
a = v.index('{\n'); b = v.index('  // ================================================================== TẦNG BÁN ĐẢO VẠN TƯỜNG')
h = v[a:b]
def rep(x, y):
    global h
    assert x in h, x[:80]; h = h.replace(x, y)
rep('const rr = rndS(1965);', 'const rr = rndS(1975);')
rep('l.distance = s * 14; l.intensity = 40 * k;', 'l.distance = s * 4; l.intensity = 5 * k;')   # đèn chớp nổ nhẹ hơn: địa hình cao nguyên sáng cả đĩa vàng
rep("  // ---------------------------------------------------------------- bầu trời: hè miền Trung (MINH HOẠ)", "  // ---------------------------------------------------------------- bầu trời: mùa khô Tây Nguyên tháng Ba (MINH HOẠ)")
i = h.index('  SKYKEYS.length = 0;'); j = h.index("  SKYKEYS.sort((a, b) => a[0] - b[0]);")
h = h[:i] + """  Object.assign(SKY, {
    'Khô sáng': { top: '#4f86c4', hor: '#bccbd8', low: '#a89a84', ground: '#7a5a40', fog: 0.00005, el: 40, az: 110, sun: '#fff0d8', si: 1.8, hs: '#c0ccd8', hg: '#6a4c36', hi: 0.95, cover: 0.2, cc: '#ffffff', cs: '#a8a8a8', exp: 0.84, size: 160, glow: 0.18 },
    'Khô trưa': { top: '#4c82c2', hor: '#c4d0da', low: '#b0a28a', ground: '#7a5a40', fog: 0.00005, el: 68, az: 160, sun: '#fffaf0', si: 2.0, hs: '#c4d0dc', hg: '#6a4c36', hi: 1.0, cover: 0.18, cc: '#ffffff', cs: '#a8a8a8', exp: 0.86, size: 160, glow: 0.18 },
    'Bụi khói': { top: '#8c8a80', hor: '#c8b89c', low: '#a08a70', ground: '#6a5040', fog: 0.00011, el: 30, az: 140, sun: '#ffe2b8', si: 1.5, hs: '#b8b0a4', hg: '#5a4636', hi: 0.95, cover: 0.6, cc: '#d8ccb8', cs: '#8a8070', exp: 0.95, size: 520, glow: 0.6 },
  });
  SKYKEYS.length = 0;
  SKYKEYS.push([0, 'Khô sáng', 0.01], [H('C02').t0, 'Khô sáng', 0.01], [H('C04').t0, 'Khô trưa', 0.01], [M('C04', 3), 'Hoàng hôn', 3], [M('C04', 4), 'Khô trưa', 3], [M('C05', 12), 'Hoàng hôn', 6],
    [H('C06').t0, 'Đêm', 0.01], [H('C07').t0, 'Rạng đông', 0.01], [M('C07', 3), 'Khô sáng', 10], [H('C08').t0, 'Khô sáng', 0.01], [H('C09').t0, 'Khô trưa', 0.01],
    [H('C10').t0, 'Bụi khói', 0.01], [M('C10', 7), 'Hoàng hôn', 8], [H('C11').t0, 'Bụi khói', 0.01], [H('C12').t0, 'Khô sáng', 0.01], [H('C13').t0, 'Khô sáng', 0.01], [M('C13', 9), 'Hoàng hôn', 8]);
""" + h[j:]
rep("  const CO_TA = 'co-mtdtgp';   /* cờ Mặt trận Dân tộc Giải phóng miền Nam (Quân Giải phóng 1965) — đổi 'co-qgp' nếu anh muốn thống nhất cờ đỏ sao vàng */",
    "  const CO_TA = 'co-mtdtgp';   /* cờ Mặt trận Dân tộc Giải phóng miền Nam (ảnh tư liệu Buôn Ma Thuột 1975) — đổi 'co-qgp' nếu anh muốn dùng cờ đỏ sao vàng */")
dau = """// ================================================================== CHIẾN DỊCH TÂY NGUYÊN 1975 · dàn cảnh V1.1 (02/12/2026; V0.1 01/12)
// Kịch bản: KICH_BAN_CLAUDE_CAMERA_13_CANH_78_SHOT.md (anh Thắng); voice là đồng hồ (story.moc['Cxx.n'] = giây bắt đầu câu n).
// Vị trí đồn, kho, sở chỉ huy, đường hành quân, số xe, số người, máy bay là TÁI DỰNG MINH HOẠ theo mô tả trong nguồn (sources.json); không phải toạ độ, đội hình đã xác minh.
// Mọi hoạt cảnh là hàm thuần của "giờ thế giới" w = TW(t). Hồi 1 (đoạn mở màn) mượn giờ thế giới của các hồi sau.
// Phần công cụ đầu khối (đến hết "lang") chép từ tools/sa_ban/vt65/bien_dao_vt.js bằng ghep_bien_dao.py.
"""
(D / 'bien_dao_tn.js').write_text(dau + h + (D / 'bien_dao_tn_than.js').read_text())
print('ok')
