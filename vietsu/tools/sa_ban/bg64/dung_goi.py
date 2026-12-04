"""Lắp gói chien-dich-binh-gia-1964 (bộ máy 2.2.0): chép nhân vật, khí tài kho chung, nhà lá, âm thanh dùng lại; viết pack.json, sources.json, placement.json.
python3 dung_goi.py <thư mục packs> <thư mục gói ra> <thư mục mẫu kho (bao-tang-quan-su/models)>
Địa hình (terrain/…) do dung_dia_hinh_bg.py dựng; story.json, audio/voice.mp3 do dung_story.py; rieng.js do rieng_tu_tn.py; nhà ấp, đường xe do tim_duong_bg.py."""
import json, shutil, sys
from pathlib import Path
P, G, K = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
TN, KS, HCM, RG, BK = P / 'chien-dich-tay-nguyen-1975', P / 'khe-sanh-1968', P / 'ho-chi-minh-1975', P / 'rach-gam-xoai-mut', P / 'dien-bien-phu-tren-khong-1972'
def cp(a, b):
    b = G / b; b.parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(a, b)
for f in (TN / 'units').iterdir():
    if not f.name.startswith(('linh-qgp', 'dan-nam-bo', 'dan-cong', 'linh-vnch', 'to-coi')): cp(f, 'units/' + f.name)   # các mẫu nướng riêng cho Bình Giã (04/12) — không chép đè
# bộ đội, dân, dân công: mẫu đã sửa 04/12/2026 (tay cầm súng, dáng đứng, vác gạo) — nướng bằng nhan_vat_lai/ (xem docs/KHUNG_SA_BAN.md mục 58–63),
# giữ nguyên trong units/ của gói này, không chép đè từ gói khác
for f in ['co-mtdtgp.png', 'co-qgp.png', 'co-vnch.png']: cp(TN / 'props' / f, 'props/' + f)
KHO = ['m113', 'uh1b', 'uh34d', 'coi60', 'coi82', 'gmc_cckw', 'jeep_mb', 'm35a2']
for m in KHO: cp(K / f'{m}.glb', f'props/khi-tai/{m}.glb')
cp(TN / 'props/phao/m2a1-105mm.glb', 'props/phao/m2a1-105mm.glb')
cp(BK / 'props/phao/dshk-12-7mm.glb', 'props/khi-tai/dshk.glb')
DBP = P.parent / 'dien-bien-phu'
cp(DBP / 'tex/dat.webp', 'props/dat.webp'); cp(DBP / 'tex/dat_n.webp', 'props/dat_n.webp')   # vân đất cận cảnh (Điện Biên Phủ)
cp(RG / 'props/nha-la.glb', 'props/nha/nha-la.glb'); cp(RG / 'props/cay-dua.glb', 'props/nha/cay-dua.glb')
for f in (TN / 'audio').iterdir():
    if f.is_file() and f.name != 'voice.mp3': cp(f, 'audio/' + f.name)
for f in (TN / 'audio/nhac').iterdir(): cp(f, 'audio/nhac/' + f.name)
TP = json.load(open(TN / 'pack.json'))
pack = {
 'id': 'chien-dich-binh-gia-1964', 'version': '0.3.0', 'engine': '^2.2', 'kind': 'battle',
 'title': 'Chiến dịch Bình Giã 1964–1965', 'subtitle': '2/12/1964 – 3/1/1965 · Bình Giã, Đức Thạnh, Đường số 2, Quảng Giới · đòn đánh vào chiến lược Chiến tranh đặc biệt',
 'label': 'Tái dựng mô phỏng lịch sử – đối chiếu tư liệu', 'period': 'vndcch', 'year': 1964, 'storyLabel': 'Kịch bản 14 hồi', 'script': 'rieng.js',
 'coords': {'system': 'blender', 'note': 'MỘT sa bàn liền: nền tâm 10,585 B · 107,245 Đ, R 15 km (Bà Rịa – Đức Thạnh – Bình Giã – sông Ray) + hai mảnh chi tiết terrain/vung/: binh-gia (tâm 10,655 B · 107,290 Đ, R 5,4 km: ấp Bình Giã, Ngãi Giao/chi khu Đức Thạnh, Trảng Trống, đồng trũng, La Vân, Quảng Giới) và duong-2 (10,612 B · 107,234 Đ, R 2,2 km: Đường số 2 qua đồn điền cao su Bình Ba). Dựng bằng tools/sa_ban/bg64/dung_dia_hinh_bg.py. Vị trí Trảng Trống, La Vân, Quảng Giới, đoạn đường phục kích M113, khung ấp chiến lược là ƯỚC LƯỢNG — xem sources.json › viTri.'},
 'ui': {
  'layers': [['nv', 'Người, xe, máy bay', True], ['muiten', 'Mũi tên (hướng minh hoạ)', True], ['nhac', 'Nhạc nền', True]],
  'legend': [['w', 'Mũi tên trắng: hướng tiến công, hướng đổ quân, rút quân — quy ước đồ hoạ, MINH HOẠ, không phải tuyến GPS', 'width:22px;height:8px;border-radius:3px;background:#fff'],
             ['g', 'Mốc vàng: ấp, chi khu, bãi đáp, trận đánh ("ước lượng" là vị trí chưa chốt theo bản đồ lịch sử)'], ['p', 'Mốc đỏ: ghi chú review của nhóm']],
  'legendNote': 'Sa bàn tương tác tái dựng mô phỏng, chưa phải tư liệu hiện trường chính thống. Vị trí bãi đáp, trận địa phục kích, đường hành quân, số xe, số người, máy bay trên sa bàn là MINH HOẠ theo mô tả trong nguồn; số liệu kết quả theo tổng kết phía Việt Nam (sources.json). Khí tài dùng mẫu kho chung (M113, UH-1B, UH-34D, GMC, Jeep, cối 60/82 mm, súng máy 12,7 mm).',
  'gauge': False, 'notePlaceholder': 'VD: Dời bãi đáp Tiểu đoàn 33 sang bờ suối phía đông',
  'loaderHtml': '\n  <div id="ldgo" hidden><button id="bstart" class="go" aria-label="Phát phim">▶ Xem phim</button><button id="bexplore" class="go2">🧭 Khám phá sa bàn</button><small>14 hồi · khoảng 17 phút · có lời dẫn và phụ đề · Tái dựng mô phỏng lịch sử – đối chiếu tư liệu</small></div>',
  'css': TP['ui']['css'], 'theChuong': False, 'trangChu': '/'},
 'views': [], 'roles': [],
 'sides': [
  {'id': 'qgp', 'name': 'Quân Giải phóng miền Nam (Bộ Chỉ huy Miền: Trung đoàn 761, 762; Đại đội 445 Bà Rịa; bộ đội địa phương, dân quân du kích)', 'flag': 'props/co-mtdtgp.png',
   'note': 'Cờ Mặt trận Dân tộc Giải phóng miền Nam; đổi CO_TA trong rieng.js nếu anh muốn dùng cờ khác.'},
  {'id': 'vnch', 'name': 'Quân đội Sài Gòn (Chi đoàn 3 thiết giáp, Tiểu đoàn Biệt động quân 30, 33, Tiểu đoàn Thủy quân lục chiến số 4, không quân; cố vấn, trực thăng Mỹ)', 'flag': 'props/co-vnch.png', 'note': 'cờ ba sọc'}],
 'units': {
  'linh-qgp-a': {'file': 'units/linh-qgp-a.nvz', 'image': 'units/linh-qgp-a.jpg', 'side': 0, 'note': 'bộ đội mũ tai bèo cầm AK — mẫu Mậu Thân (mtb) nướng lại 04/12/2026: tay phải nắm tay cầm có cò, tay trái đỡ ốp lót; chạy / xung phong dùng động tác “rifle run” (kho _KHO-CHUNG/dong-tac, Shooter Pack) 3,0 m/s; lưới thưa units/linh-qgp-a-x.nvz; quân phục 1964 MINH HOẠ'},
  'linh-qgp-b': {'file': 'units/linh-qgp-a.nvz', 'image': 'units/linh-qgp-b.jpg', 'side': 0, 'note': 'như trên, quân phục xanh rêu nhạt'},
  'linh-kt-a': {'file': 'units/linh-kt-a.nvz', 'image': 'units/linh-kt-a.jpg', 'side': 0, 'note': 'không dùng trong phim (bộ lọc dáng đổi sang bộ đội cầm súng)'},
  'linh-kt-b': {'file': 'units/linh-kt-b.nvz', 'image': 'units/linh-kt-b.jpg', 'side': 0, 'note': 'như trên'},
  'dan-nam-bo': {'file': 'units/dan-nam-bo.nvz', 'image': 'units/dan-nam-bo-nau.jpg', 'side': 0, 'note': 'người dân Nam Bộ (áo bà ba nâu / đen / trắng, nón lá) — mẫu có xương của bảo tàng nướng lại 04/12/2026: đứng thẳng, đưa tay nhẹ; đi'},
  'dan-cong': {'file': 'units/dan-cong.nvz', 'image': 'units/dan-cong-nau.jpg', 'side': 0, 'note': 'dân công vác bao gạo trên vai phải, tay phải giữ đầu bao (cùng mẫu dân, nhan_vat_lai/lam_dan_nam_bo.py)'},
  'linh-vnch': {'file': 'units/linh-vnch.nvz', 'image': 'units/linh-vnch.jpg', 'side': 1, 'note': 'lính quân đội Sài Gòn mũ sắt cầm M16 — rig bảo tàng + động tác mtb, nướng lại 04/12/2026 (V0.3): tay phải tay cầm, tay trái ốp lót (tay_trai_op_lot.py); dùng chung cho biệt động quân, thủy quân lục chiến, thiết giáp; quân phục MINH HOẠ'}},
  'to-coi': {'file': 'units/to-coi.nvz', 'image': 'units/linh-qgp-a.jpg', 'side': 0, 'note': 'tổ cối 82 ly 3 người không cầm súng (nhan_vat_lai/lam_to_coi.py): pháo thủ số 1 quỳ ngắm, số 2 nạp đạn, tổ trưởng phía sau giơ tay chỉ mục tiêu / phất lệnh; ảnh màu dùng units/linh-qgp-a.jpg'},
 'placement': 'placement.json', 'story': 'story.json',
 'audio': {'dir': 'audio/', 'voice': 'audio/voice.mp3', 'music': 'audio/nhac/',
   'credits': 'Lời dẫn: bản voice anh Thắng làm (Vbee, 03/12/2026) theo KICH_BAN_CLAUDE_CAMERA_14_CANH.md; phim bắt đầu từ Hồi 2 của kịch bản (bỏ Hồi 1, 04/12). Nhạc nền: _KHO-CHUNG/nhac-nen (Epidemic Sound). Tiếng súng AK, đạn trúng, đại bác, nổ, bom, xe xích: tệp tiengdong.com trong _KHO-CHUNG/nhac-nen, cắt / trộn bằng tools/sa_ban/bg64/lam_am_thanh.py (04/12/2026). Kho chưa có bản ghi trực thăng: tiếng trực thăng (trucan, baygan) tổng hợp — nhịp cánh quạt đập tạo bằng mã, chất tiếng động cơ lấy từ đoạn đầu tệp “tiếng máy bay ném bom” (tiengdong.com).'},
 'budget': {'firstLoadMB': 15}, 'sources': 'sources.json',
 'taiSau': ['terrain/color.ktx2', 'terrain/vung/*/color.ktx2', 'props/dat*.webp', 'props/khi-tai/*.glb', 'props/phao/*.glb', 'props/nha/*.glb', 'units/*.nvz', 'units/*.jpg', 'terrain/vung/*/color.jpg'],
 'terrain': {'data': 'terrain/meta.json', 'height': 'terrain/height.png', 'image': 'terrain/color.jpg',
   'phongDai': 1.7, 'vung': ['terrain/vung/binh-gia/', 'terrain/vung/duong-2/'],
   'note': 'Lọc 1964 sơ bộ: bỏ hồ thủy điện, hồ chứa (Đá Đen, Sông Ray), đường mới; rừng, đồn điền cao su, ruộng, xóm, khung ấp chiến lược là MINH HOẠ. PHỎNG DỰNG.'}}
json.dump(pack, open(G / 'pack.json', 'w'), ensure_ascii=False, indent=1)
S = [
 ('S1', 'Báo Quân đội nhân dân — Chiến dịch Bình Giã, chiến dịch đầu tiên của bộ đội chủ lực trên chiến trường miền Nam', 'https://www.qdnd.vn/vung-buoc-duoi-quan-ky-quyet-thang/lich-su-quan-doi-nhan-dan-viet-nam/chien-dich-binh-gia-chien-dich-dau-tien-cua-bo-doi-chu-luc-tren-chien-truong-mien-nam-802122', 'diễn biến, đơn vị, mốc ngày'),
 ('S2', 'Báo Nhân Dân — Chiến dịch Bình Giã, chiến dịch đầu tiên của bộ đội chủ lực trên chiến trường miền Nam', 'https://special.nhandan.vn/chiendichbinhgia_bodoichuluc_chientruongmiennam/index.html', 'chọn ấp Bình Giã làm điểm khơi ngòi; đường số 2'),
 ('S3', 'Tạp chí Quốc phòng toàn dân — Chiến thắng Bình Giã, bước phát triển của chiến tranh cách mạng miền Nam', 'https://tapchiqptd.vn/vi/lich-su-quan-su-viet-nam/chien-thang-binh-gia-buoc-phat-trien-cua-chien-tranh-cach-mang-mien-nam/8204.html', 'ý nghĩa, nghệ thuật đánh điểm diệt viện'),
 ('S4', 'Cục Văn thư và Lưu trữ Nhà nước — Đề cương tuyên truyền 60 năm chiến thắng Bình Giã', 'https://luutru.moha.gov.vn/tin-tong-hop/tuyen-truyen-ky-niem-60-nam-chien-thang-binh-gia-2-12-1964-2-12-2024.htm', 'số liệu tổng kết phía Việt Nam'),
 ('S5', 'QĐND (tiếng Anh) — Unique fighting method born in Binh Gia campaign', 'https://en.qdnd.vn/70-years-of-the-vietnam-people-s-army/unique-fighting-method-born-in-binh-gia-campaign-455017', 'hai đợt 2–17/12 và 27/12–3/1; cuộc hành quân Bình Tuy 33, Chi đoàn thiết giáp 3 trên đường số 2 sáng 9/12'),
 ('S6', 'Bộ Tổng tham mưu Liên quân Mỹ — JCS and the War in Vietnam 1960–1968', 'https://www.jcs.mil/Portals/36/Documents/History/Vietnam/Vietnam_1960-1968_P002.pdf', 'phía Mỹ (đối chiếu; số liệu khác phía Việt Nam)'),
 ('S7', 'Wikipedia — Battle of Bình Giã', 'https://en.wikipedia.org/wiki/Battle_of_Binh_Gia', 'toạ độ Bình Giã ≈ 10,650 B · 107,283 Đ; trận đoàn M113 ở đồn điền cao su ~12 km bắc tỉnh lỵ Phước Tuy'),
 ('S8', 'Trần Ngọc Toàn — The 4th Marine Battalion and the battle of Binh Gia (txdung39.blogspot.com, 2014)', 'https://txdung39.blogspot.com/2014/07/the-4th-marine-battalion-and-battle-of.html', 'ấp Bình Giã hai bên đường liên tỉnh; Ngãi Giao phía tây, rừng cao su Quảng Giao phía đông, sông Ray (hồi ức phía VNCH, chỉ dùng cho địa hình)'),
 ('M1', 'OpenStreetMap', 'https://www.openstreetmap.org', 'sông, đường, điểm dân cư hôm nay (lọc theo 1964) — © OpenStreetMap contributors (ODbL)'),
 ('M2', 'AWS Terrain Tiles (Terrarium)', 'https://registry.opendata.aws/terrain-tiles/', 'độ cao'),
]
viTri = {
 'Ấp chiến lược Bình Giã': 'ƯỚC LƯỢNG: khung 1 300 × 700 m dọc đường tỉnh 991 hôm nay, tâm 10,6460 B · 107,2856 Đ, trên đường tỉnh 991 (khu dân cư Bình Giã trên OSM; S7, S8). Bố trí nhà, đồn bảo an, chòi canh, cổng là MINH HOẠ.',
 'Chi khu Đức Thạnh': 'Ngãi Giao hôm nay (10,647 B · 107,246 Đ); đồn chi khu đặt ở rìa đông bắc thị trấn — MINH HOẠ.',
 'Đoạn Đường số 2 phục kích 9/12': 'ƯỚC LƯỢNG 10,603 – 10,622 B trên QL56 hôm nay (đồn điền cao su Bình Ba; S7: ~12 km bắc tỉnh lỵ). Cần sơ đồ trận đánh để chốt.',
 'Trảng Trống': 'ƯỚC LƯỢNG 10,665 B · 107,262 Đ (trảng trống giữa Đức Thạnh và Bình Giã) — chưa tìm được toạ độ.',
 'Đồng trũng đông nam ấp (bãi đổ Tiểu đoàn 33)': 'ƯỚC LƯỢNG 10,640 B · 107,293 Đ.',
 'La Vân, bãi đáp TQLC': 'ƯỚC LƯỢNG xóm La Vân 10,640 B · 107,305 Đ; bãi đáp 10,632 B · 107,313 Đ.',
 'Quảng Giới': 'ƯỚC LƯỢNG 10,652 B · 107,318 Đ, trong đồn điền cao su Quảng Giao (S8) — chưa chốt.',
 'Căn cứ rừng, kho dã chiến, bãi tập': 'MINH HOẠ (rừng phía đông bắc Bình Giã), không theo toạ độ thật.',
}
json.dump({'reconstruction': 'Tái dựng mô phỏng; mốc ngày giờ theo nguồn, vị trí, đội hình, số lượng là MINH HOẠ trừ khi ghi nguồn. Số liệu kết quả (1.700 quân, 293 bị bắt, 45 xe, 56 máy bay rơi/cháy/hỏng, hơn 1.000 súng) là tổng kết của phía Việt Nam cho cả chiến dịch.',
           'sources': [dict(id=a, title=b, url=c, used_for=d) for a, b, c, d in S], 'viTri': viTri}, open(G / 'sources.json', 'w'), ensure_ascii=False, indent=1)
PLc = json.load(open(G / 'placement.json')) if (G / 'placement.json').exists() else {}
json.dump({'note': 'Bình Giã 1964: quân, xe, máy bay đặt bằng mã trong rieng.js (bien_dao_bg.js) theo mốc câu đọc (story.moc); duong, nha, ap: tim_duong_bg.py.', 'inst': {}, 'groups': [],
           'duong': PLc.get('duong', {}), 'nha': PLc.get('nha', {}), 'ap': PLc.get('ap', {}), 'ghiChu': {}}, open(G / 'placement.json', 'w'), ensure_ascii=False, indent=1)
print('ok', round(sum(f.stat().st_size for f in G.rglob('*') if f.is_file()) / 1e6, 1), 'MB')
