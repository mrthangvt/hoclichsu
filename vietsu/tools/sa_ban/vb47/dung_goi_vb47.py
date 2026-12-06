"""Lắp gói chien-dich-viet-bac-1947 (bộ máy 2.2.0): viết pack.json, sources.json, placement.json.
Nhân vật, khí tài, âm thanh, rieng.js chép từ gói chien-dich-bien-gioi-1950 (V0.6 — mẫu đã duyệt: bộ đội, lính Pháp cùng cầm MAT-49);
thêm C-47 (Ấp Bắc), LCVP (bảo tàng), tàu PCE (HCM 1975, thu nhỏ làm tàu chiến trên sông), súng máy 12,7 mm (Bắn phá miền Bắc).
python3 dung_goi_vb47.py <thư mục gói> <placement_duong.json>"""
import json, sys
from pathlib import Path
G, PD = Path(sys.argv[1]), Path(sys.argv[2])
BG = G.parent / 'chien-dich-bien-gioi-1950'
TP = json.load(open(BG / 'pack.json'))
ui = dict(TP['ui'])
ui['legend'] = [['w', 'Mũi tên trắng: hướng tiến công của quân Pháp, hướng phản công, rút quân — quy ước đồ hoạ, MINH HOẠ, không phải tuyến GPS', 'width:22px;height:8px;border-radius:3px;background:#fff'],
                ['g', 'Mốc vàng: thị xã, ngã ba sông, đèo ("ước lượng" là vị trí chưa chốt theo bản đồ lịch sử)'], ['p', 'Mốc đỏ: ghi chú review của nhóm']]
ui['legendNote'] = ('Sa bàn tương tác tái dựng mô phỏng, chưa phải tư liệu hiện trường chính thống. Vị trí sở chỉ huy, trận địa pháo, chỗ phục kích, số tàu, số xe, số máy bay, số người trên sa bàn '
                    'là MINH HOẠ theo mô tả trong nguồn (sources.json); mốc ngày và số liệu kết quả theo tổng kết phía Việt Nam. Nhân vật, khí tài dùng mẫu kho chung (bộ đội, lính Pháp — mẫu Biên Giới 1950; '
                    'máy bay C-47 thay cho Ju 52 / AAC.1 dùng trong cuộc nhảy dù năm 1947; tàu LCVP, tàu chiến thu nhỏ; sơn pháo 75 mm; súng máy 12,7 mm; GMC, Jeep Willys).')
ui['notePlaceholder'] = 'VD: Dời trận địa sơn pháo sang bờ tây sông Lô'
ui['loaderHtml'] = ui['loaderHtml'].replace('khoảng 17 phút', 'khoảng 13 phút')
pack = {
 'id': 'chien-dich-viet-bac-1947', 'version': '0.1.0', 'engine': '^2.2', 'kind': 'battle',
 'title': 'Chiến dịch Việt Bắc Thu – Đông 1947', 'subtitle': '7/10 – 20/12/1947 · Bắc Kạn, sông Lô – Đoan Hùng – Khe Lau, Đường số 4 – Bông Lau, Đường số 3 – Đèo Giàng · đánh bại "đánh nhanh, thắng nhanh"',
 'label': 'Tái dựng mô phỏng lịch sử – đối chiếu tư liệu', 'period': 'vndcch', 'year': 1947, 'storyLabel': 'Kịch bản 12 hồi', 'script': 'rieng.js',
 'coords': {'system': 'blender', 'note': 'MỘT sa bàn liền: nền tâm 22,150 B · 105,830 Đ, R 92 km (Cao Bằng – Bắc Kạn – Tuyên Quang – Đoan Hùng – Thất Khê) + bảy mảnh chi tiết terrain/vung/: '
   'bac-kan (R 5 km: thị xã, bãi nhảy dù), doan-hung (R 3,6 km: ngã ba Lô – Chảy), khe-lau (R 3,2 km: ngã ba Lô – Gâm), bong-lau (R 3,6 km: Đường số 4), cao-bang (R 2,6 km: đồi cao xạ), '
   'deo-giang (R 3 km: Đường số 3), atk (R 2,6 km: căn cứ Định Hóa). Dựng bằng tools/sa_ban/vb47/dung_dia_hinh_vb47.py. Vị trí trận địa, chỗ phục kích, sở chỉ huy là ƯỚC LƯỢNG — xem sources.json › viTri.'},
 'ui': ui, 'views': [], 'roles': [],
 'sides': [
  {'id': 'qdnd', 'name': 'Vệ quốc quân (Quân đội quốc gia Việt Nam), dân quân du kích, dân công', 'flag': 'props/co-qgp.png', 'note': 'cờ đỏ sao vàng'},
  {'id': 'phap', 'name': 'Quân viễn chinh Pháp (cánh dù, binh đoàn Beaufre trên Đường số 4, binh đoàn Communal trên sông Lô)', 'flag': 'props/co-phap.png', 'note': 'cờ tam tài'}],
 'units': {
  'linh-bd50': {'file': 'units/linh-bd50.nvz', 'image': 'units/linh-bd50.jpg', 'side': 0, 'note': 'Vệ quốc quân (mũ lá, súng MAT-49) — mẫu Biên Giới 1950 đã duyệt (tay phải tay cầm có cò, tay trái ốp lót); quân phục 1947 MINH HOẠ'},
  'dan-cong': {'file': 'units/dan-cong.nvz', 'image': 'units/dan-cong.jpg', 'side': 0, 'note': 'dân công, du kích (áo nâu) — mẫu Biên Giới 1950'},
  'dai-tuong': {'file': 'units/dai-tuong.nvz', 'image': 'units/dai-tuong.jpg', 'side': 0, 'note': 'Võ Nguyên Giáp (năm 1947 chưa phong Đại tướng) — mẫu Điện Biên Phủ, hình dáng MINH HOẠ, chỉ dùng ở bàn bản đồ'},
  'linh-phap': {'file': 'units/linh-phap.nvz', 'image': 'units/linh-phap.jpg', 'side': 1, 'note': 'lính Pháp (mũ sắt, MAT-49) — mẫu Biên Giới 1950 V0.6; quân phục lính dù 1947 MINH HOẠ'}},
 'placement': 'placement.json', 'story': 'story.json',
 'audio': {'dir': 'audio/', 'voice': 'audio/voice.mp3', 'music': 'audio/nhac/',
   'credits': 'Lời dẫn: voice Vbee giọng "Trường Thắng Documentary" (06/12/2026) theo kịch bản ChatGPT "Việt Bắc Thu – Đông 1947" (12 cảnh, 72 shot). Nhạc nền, tiếng súng, nổ, xe, pháo, máy bay: _KHO-CHUNG/nhac-nen, dùng lại qua gói Biên Giới 1950.'},
 'budget': {'firstLoadMB': 15}, 'sources': 'sources.json',
 'taiSau': ['terrain/color.ktx2', 'terrain/vung/*/color.ktx2', 'props/dat*.webp', 'props/khi-tai/*.glb', 'props/nha/*.glb', 'units/*.nvz', 'units/*.jpg', 'terrain/vung/*/color.jpg'],
 'terrain': {'data': 'terrain/meta.json', 'height': 'terrain/height.png', 'image': 'terrain/color.jpg', 'phongDai': 1.0,
   'vung': ['terrain/vung/' + k + '/' for k in ['bac-kan', 'doan-hung', 'khe-lau', 'bong-lau', 'cao-bang', 'deo-giang', 'atk']],
   'note': 'Lọc 1947 sơ bộ: bỏ hồ thủy điện (Tuyên Quang, Thác Bà nằm ngoài), đường mới; Đường số 4 theo QL4A, Đường số 3 theo QL3 hôm nay; rừng, đá vôi, ruộng, bản là MINH HOẠ. PHỎNG DỰNG.'}}
for k in ('linh-bd50-x', 'linh-phap-x'): pass
json.dump(pack, open(G / 'pack.json', 'w'), ensure_ascii=False, indent=1)
SRC = [
 ('S01', 'Báo QĐND — Chiến thắng Việt Bắc Thu – Đông 1947: bước trưởng thành của lực lượng vũ trang nhân dân Việt Nam', 'https://www.qdnd.vn', 'hướng tiến công của Pháp, diễn biến, mốc 20/12, kết quả'),
 ('S02', 'Báo QĐND — Chiến thắng Việt Bắc Thu – Đông 1947, bước trưởng thành của Bộ Tổng Tham mưu', 'https://www.qdnd.vn', 'trận bắn rơi máy bay ở Cao Bằng 9/10, kế hoạch thu được; Đường số 4, sông Lô, Khe Lau'),
 ('S03', 'Cục Hậu cần, Báo QĐND — Công tác hậu cần chiến dịch phản công Việt Bắc 1947', 'https://hc.qdnd.vn', 'dân công, chỉ thị 15/10, mốc 21/11'),
 ('S04', 'Báo QĐND — Chiến dịch phản công Việt Bắc Thu – Đông 1947: vận dụng cách đánh sáng tạo, linh hoạt', 'https://www.qdnd.vn', 'cách đánh phục kích, tập kích; Bông Lau 30/10; Đèo Giàng, Phủ Thông'),
 ('S05', 'Báo QĐND — Chủ động trong tạo lập thế trận (Khe Lau 10/11)', 'https://www.qdnd.vn', 'trận Khe Lau, sơn pháo 75 mm bắn tàu'),
 ('S06', 'Báo QĐND — dân quân sông Lô (trận Đoan Hùng 23 – 24/10; giai thoại thuỷ lôi chưa thẩm định — không dựng)', 'https://www.qdnd.vn', 'trận pháo sông Lô ở Đoan Hùng'),
 ('S07', 'Bảo tàng Lịch sử Quốc gia — Chiến thắng Việt Bắc Thu – Đông 1947: chiến lược "đánh nhanh, thắng nhanh" bị thất bại', 'https://baotanglichsu.vn', 'mốc kết thúc, số liệu tổng kết'),
 ('S08', 'Wikipedia — Operation Léa (đối chiếu phía Pháp: 7/10 nhảy dù Bắc Kạn, Chợ Mới, Chợ Đồn; binh đoàn Beaufre, Communal)', 'https://en.wikipedia.org/wiki/Operation_L%C3%A9a', 'đối chiếu tên chiến dịch, cánh quân, loại máy bay'),
 ('M1', 'OpenStreetMap', 'https://www.openstreetmap.org', 'sông, đường (QL4A ≈ Đường số 4, QL3 ≈ Đường số 3), bản hôm nay — © OpenStreetMap contributors (ODbL)'),
 ('M2', 'AWS Terrain Tiles (Terrarium)', 'https://registry.opendata.aws/terrain-tiles/', 'độ cao'),
]
viTri = {
 'Thị xã Bắc Kạn, bãi nhảy dù': 'Thị xã 22,1514 B · 105,8377 Đ (OSM); bãi nhảy dù đặt trên cánh đồng lòng thung phía tây nam thị xã — MINH HOẠ.',
 'Đồi cao xạ Cao Bằng (9/10/1947)': 'ƯỚC LƯỢNG 22,670 B · 106,244 Đ, đồi tây bắc thị xã; loại súng (12,7 mm) và chỗ máy bay rơi MINH HOẠ.',
 'Ngã ba Đoan Hùng (sông Lô – sông Chảy)': '21,6432 B · 105,1905 Đ (hợp lưu theo OSM); trận địa pháo ven bờ MINH HOẠ.',
 'Khe Lau (ngã ba sông Lô – sông Gâm)': '21,9046 B · 105,1923 Đ (hợp lưu theo OSM, xã Thắng Quân); trận địa sơn pháo MINH HOẠ.',
 'Đèo Bông Lau – Lũng Phầy (Đường số 4)': 'ƯỚC LƯỢNG ~22,32 B · 106,457 Đ trên QL4A giữa Đông Khê và Thất Khê; đoạn phục kích MINH HOẠ.',
 'Đèo Giàng (Đường số 3)': 'ƯỚC LƯỢNG ~22,318 B · 105,886 Đ trên QL3 phía bắc Phủ Thông; chỗ phục kích MINH HOẠ.',
 'Sở chỉ huy, cơ quan đầu não (ATK Định Hóa)': 'MINH HOẠ trong rừng phía bắc Chợ Chu (21,930 B · 105,628 Đ), không theo toạ độ thật của các cơ quan.',
}
json.dump({'reconstruction': 'Tái dựng mô phỏng; mốc ngày theo nguồn (7/10 nhảy dù Bắc Kạn; 9/10 bắn rơi máy bay ở Cao Bằng; 23 – 24/10 Đoan Hùng; 30/10 Bông Lau; 10/11 Khe Lau; 21/11 Pháp rút; 15/12 Đèo Giàng; 20/12 kết thúc), vị trí, đội hình, số lượng là MINH HOẠ trừ khi ghi nguồn.',
           'sources': [dict(id=a, title=b, url=c, used_for=d) for a, b, c, d in SRC], 'viTri': viTri}, open(G / 'sources.json', 'w'), ensure_ascii=False, indent=1)
PLd = json.load(open(PD))
json.dump({'note': 'Việt Bắc 1947: quân, xe, tàu, máy bay, pháo đặt bằng mã trong rieng.js theo mốc câu đọc (story.moc); duong (đường, tim sông Lô): tim_duong_vb47.py.', 'inst': {}, 'groups': [],
           'duong': PLd['duong'], 'nha': {}, 'ap': {}, 'ghiChu': {}}, open(G / 'placement.json', 'w'), ensure_ascii=False)
print('ok')
