"""Lắp gói chien-dich-bien-gioi-1950 (bộ máy 2.2.0): chép nhân vật (nướng sẵn), khí tài kho chung, nhà lá, âm thanh dùng lại; viết pack.json, sources.json, placement.json.
python3 dung_goi.py <thư mục packs> <thư mục gói ra> <thư mục nhân vật nướng (linh-bd50*.nvz, linh-phap*.nvz, dan-cong.nvz, dai-tuong.nvz, sonphao75.glb, co-phap.png)> <placement_duong.json>
Địa hình (terrain/…) do dung_dia_hinh_bg50.py; story.json, audio/voice.mp3 do dung_story_bg50.py; rieng.js do rieng_tu_bg.py; Đường số 4 do tim_duong_bg50.py."""
import json, shutil, sys
from pathlib import Path
P, G, NV, PD = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]), Path(sys.argv[4])
BG = P / 'chien-dich-binh-gia-1964'
def cp(a, b):
    b = G / b; b.parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(a, b)
for n in ['linh-bd50', 'linh-bd50-x', 'linh-phap', 'linh-phap-x', 'dan-cong', 'dai-tuong']:
    cp(NV / f'{n}.nvz', f'units/{n}.nvz')
    if not n.endswith('-x'): cp(NV / f'{n}.jpg', f'units/{n}.jpg')
cp(BG / 'props/co-qgp.png', 'props/co-qgp.png'); cp(NV / 'co-phap.png', 'props/co-phap.png')
for m in ['gmc_cckw', 'jeep_mb', 'coi60', 'coi82']: cp(BG / f'props/khi-tai/{m}.glb', f'props/khi-tai/{m}.glb')
cp(NV / 'sonphao75.glb', 'props/khi-tai/sonphao75.glb')
cp(BG / 'props/dat.webp', 'props/dat.webp'); cp(BG / 'props/dat_n.webp', 'props/dat_n.webp'); cp(BG / 'props/nha/nha-la.glb', 'props/nha/nha-la.glb')
for f in (BG / 'audio').iterdir():
    if f.is_file() and f.name != 'voice.mp3': cp(f, 'audio/' + f.name)
for f in (BG / 'audio/nhac').iterdir(): cp(f, 'audio/nhac/' + f.name)
TP = json.load(open(BG / 'pack.json'))
pack = {
 'id': 'chien-dich-bien-gioi-1950', 'version': '0.2.0', 'engine': '^2.2', 'kind': 'battle',
 'title': 'Chiến dịch Biên Giới Thu – Đông 1950', 'subtitle': '16/9 – 14/10/1950 · Đường số 4: Cao Bằng – Đông Khê – Thất Khê, Cốc Xá, điểm cao 477 · đánh điểm, diệt viện',
 'label': 'Tái dựng mô phỏng lịch sử – đối chiếu tư liệu', 'period': 'vndcch', 'year': 1950, 'storyLabel': 'Kịch bản 12 hồi', 'script': 'rieng.js',
 'coords': {'system': 'blender', 'note': 'MỘT sa bàn liền: nền tâm 22,461 B · 106,367 Đ, R 27 km (Cao Bằng – Đông Khê – Thất Khê) + hai mảnh chi tiết terrain/vung/: dong-khe (tâm 22,418 B · 106,440 Đ, R 5 km: cứ điểm Đông Khê, Nà Lạn, sở chỉ huy, kho, trận địa pháo MINH HOẠ) và coc-xa (22,392 B · 106,358 Đ, R 3,2 km: thung lũng Cốc Xá, điểm cao 477). Dựng bằng tools/sa_ban/bg50/dung_dia_hinh_bg50.py. Vị trí Cốc Xá, điểm cao 477, Nà Lạn, Na Pá, Nậm Nàng, đường mòn Quang Liệt, các vị trí phụ của cứ điểm Đông Khê là ƯỚC LƯỢNG — xem sources.json › viTri.'},
 'ui': {
  'layers': [['nv', 'Người, xe, pháo', True], ['muiten', 'Mũi tên (hướng minh hoạ)', True], ['nhac', 'Nhạc nền', True]],
  'legend': [['w', 'Mũi tên trắng: hướng tiến công, hướng hành quân giải toả, rút quân — quy ước đồ hoạ, MINH HOẠ, không phải tuyến GPS', 'width:22px;height:8px;border-radius:3px;background:#fff'],
             ['g', 'Mốc vàng: thị xã, cứ điểm, thung lũng, điểm cao ("ước lượng" là vị trí chưa chốt theo bản đồ lịch sử)'], ['p', 'Mốc đỏ: ghi chú review của nhóm']],
  'legendNote': 'Sa bàn tương tác tái dựng mô phỏng, chưa phải tư liệu hiện trường chính thống. Vị trí đồn phụ, trận địa pháo, sở chỉ huy, kho, đường mòn, số xe, số người trên sa bàn là MINH HOẠ theo mô tả trong nguồn (Báo Quân đội nhân dân — sources.json); số liệu kết quả theo tổng kết phía Việt Nam. Nhân vật, khí tài dùng mẫu kho chung (bộ đội, lính Pháp, dân công, Đại tướng — mẫu Điện Biên Phủ 1954; sơn pháo 75 mm; GMC, Jeep Willys; cối 82 mm).',
  'gauge': False, 'notePlaceholder': 'VD: Dời trận địa pháo sang đồi phía đông Đông Khê',
  'loaderHtml': '\n  <div id="ldgo" hidden><button id="bstart" class="go" aria-label="Phát phim">▶ Xem phim</button><button id="bexplore" class="go2">🧭 Khám phá sa bàn</button><small>12 hồi · khoảng 17 phút · có lời dẫn và phụ đề · Tái dựng mô phỏng lịch sử – đối chiếu tư liệu</small></div>',
  'css': TP['ui']['css'], 'theChuong': False, 'trangChu': '/'},
 'views': [], 'roles': [],
 'sides': [
  {'id': 'qdnd', 'name': 'Quân đội nhân dân Việt Nam (Đại đoàn 308, các trung đoàn chủ lực, pháo binh, công binh; dân công, quân y)', 'flag': 'props/co-qgp.png', 'note': 'cờ đỏ sao vàng'},
  {'id': 'phap', 'name': 'Quân viễn chinh Pháp (đồn Đông Khê, binh đoàn Le Page, binh đoàn Charton)', 'flag': 'props/co-phap.png', 'note': 'cờ tam tài'}],
 'units': {
  'linh-bd50': {'file': 'units/linh-bd50.nvz', 'image': 'units/linh-bd50.jpg', 'side': 0, 'note': 'bộ đội (mũ lá, súng trường) — mẫu bộ đội Điện Biên Phủ 1954 trong kho, quân phục 1950 MINH HOẠ; lưới thưa units/linh-bd50-x.nvz'},
  'dan-cong': {'file': 'units/dan-cong.nvz', 'image': 'units/dan-cong.jpg', 'side': 0, 'note': 'dân công (áo nâu, mũ lá ngụy trang) — mẫu Điện Biên Phủ; dùng cả cho người dân trong bản'},
  'dai-tuong': {'file': 'units/dai-tuong.nvz', 'image': 'units/dai-tuong.jpg', 'side': 0, 'note': 'Đại tướng Võ Nguyên Giáp — mẫu Điện Biên Phủ (giap.glb), hình dáng MINH HOẠ, chỉ dùng ở bàn bản đồ sở chỉ huy'},
  'linh-phap': {'file': 'units/linh-phap.nvz', 'image': 'units/linh-phap.jpg', 'side': 1, 'note': 'lính Pháp (mũ sắt, súng trường) — mẫu lính Pháp 1954 trong kho, quân phục MINH HOẠ; lưới thưa units/linh-phap-x.nvz'}},
 'placement': 'placement.json', 'story': 'story.json',
 'audio': {'dir': 'audio/', 'voice': 'audio/voice.mp3', 'music': 'audio/nhac/',
   'credits': 'Lời dẫn: voice Vbee giọng "Trường Thắng Documentary" (04/12/2026) theo kịch bản ChatGPT "Biên Giới 1950 — Con đường quyết định cục diện" V2.0. Nhạc nền, tiếng súng, nổ, xe, pháo: _KHO-CHUNG/nhac-nen (Epidemic Sound, tiengdong.com), dùng lại qua các gói Khe Sanh 1968, Tây Nguyên 1975, Bình Giã 1964.'},
 'budget': {'firstLoadMB': 15}, 'sources': 'sources.json',
 'taiSau': ['terrain/color.ktx2', 'terrain/vung/*/color.ktx2', 'props/dat*.webp', 'props/khi-tai/*.glb', 'props/nha/*.glb', 'units/*.nvz', 'units/*.jpg', 'terrain/vung/*/color.jpg'],
 'terrain': {'data': 'terrain/meta.json', 'height': 'terrain/height.png', 'image': 'terrain/color.jpg',
   'phongDai': 1.0, 'vung': ['terrain/vung/dong-khe/', 'terrain/vung/coc-xa/'],
   'note': 'Lọc 1950 sơ bộ: bỏ hồ thủy điện, đường mới, đường phía Trung Quốc; Đường số 4 theo QL4A hôm nay (đường cấp phối); rừng, đá vôi, cỏ tranh, ruộng, bản là MINH HOẠ. PHỎNG DỰNG.'}}
json.dump(pack, open(G / 'pack.json', 'w'), ensure_ascii=False, indent=1)
U = {'S01': 'chiến dịch 16/9 – 14/10/1950, mục tiêu, kết quả', 'S02': 'Bộ Tổng Tham mưu chỉ đạo tác chiến; số liệu tổng kết', 'S03': 'Tổng cục Cung cấp, dân công, hậu cần (Trần Đăng Ninh)',
     'S04': 'chọn Đông Khê làm điểm đột phá; chỉ đạo chiến lược', 'S05': 'nghệ thuật đánh điểm, diệt viện; trận Đông Khê 16 – 18/9', 'S06': 'trận then chốt Cốc Xá – 477',
     'S07': 'sự trưởng thành của quân đội; binh đoàn Le Page, Charton', 'S08': 'chiến thuật vận động tiến công Cốc Xá – điểm cao 477 (3 – 8/10)', 'S09': 'cung cấp, vận tải chiến dịch'}
SRC = [
 ('S01', 'Báo QĐND — Chiến dịch Biên giới (16/9 – 14/10/1950): Bước ngoặt cuộc kháng chiến', 'https://www.qdnd.vn/vung-buoc-duoi-quan-ky-quyet-thang/lich-su-quan-doi-nhan-dan-viet-nam/chien-dich-bien-gioi-16-9-14-10-1950-buoc-ngoat-cuoc-khang-chien-796808'),
 ('S02', 'Báo QĐND — Bộ Tổng Tham mưu chỉ đạo tác chiến trong Chiến dịch Biên giới 1950', 'https://www.qdnd.vn/quoc-phong-an-ninh/nghe-thuat-quan-su-vn/bo-tong-tham-muu-chi-dao-tac-chien-trong-chien-dich-bien-gioi-1950-mot-so-bai-hoc-kinh-nghiem-lon-640249'),
 ('S03', 'Báo QĐND, Lịch sử Hậu cần — Tổng cục Cung cấp trong Chiến dịch Biên giới', 'https://hc.qdnd.vn/lich-su-hau-can/tong-cuc-cung-cap-trong-chien-dich-bien-gioi-481907'),
 ('S04', 'Báo QĐND — Nghệ thuật chỉ đạo chiến lược của Đảng trong Chiến dịch Biên giới', 'https://www.qdnd.vn/quoc-phong-an-ninh/nghe-thuat-quan-su-vn/nghe-thuat-chi-dao-chien-luoc-cua-dang-trong-chien-dich-bien-gioi-744062'),
 ('S05', 'Báo QĐND — Nghệ thuật đánh điểm, diệt viện trong Chiến dịch Biên giới', 'https://www.qdnd.vn/quoc-phong-an-ninh/nghe-thuat-quan-su-vn/nghe-thuat-danh-diem-diet-vien-trong-chien-dich-bien-gioi-793023'),
 ('S06', 'Báo QĐND — Trận then chốt tạo đà đánh điểm, diệt viện', 'https://www.qdnd.vn/quoc-phong-an-ninh/nghe-thuat-quan-su-vn/tran-then-chot-tao-da-danh-diem-diet-vien-qua-chien-dich-bien-gioi-592243'),
 ('S07', 'Báo QĐND — Sự trưởng thành vượt bậc của quân đội ta', 'https://www.qdnd.vn/vung-buoc-duoi-quan-ky-quyet-thang/lich-su-quan-doi-nhan-dan-viet-nam/su-truong-thanh-vuot-bac-cua-quan-doi-ta-807945'),
 ('S08', 'Báo QĐND — Chiến thuật vận động tiến công trong trận Cốc Xá – điểm cao 477', 'https://www.qdnd.vn/quoc-phong-an-ninh/nghe-thuat-quan-su-vn/chien-thuat-van-dong-tien-cong-trong-tran-coc-xa-diem-cao-477-1017920'),
 ('S09', 'Báo QĐND — Tổng cục Cung cấp trong Chiến dịch Biên giới', 'https://hc.qdnd.vn/lich-su-hau-can/tong-cuc-cung-cap-trong-chien-dich-bien-gioi-481907'),
 ('M1', 'OpenStreetMap', 'https://www.openstreetmap.org'), ('M2', 'AWS Terrain Tiles (Terrarium)', 'https://registry.opendata.aws/terrain-tiles/'),
 ('D1', 'Địa điểm Chiến thắng Biên giới 1950 (Nà Lạn, xã Đức Long, Thạch An, Cao Bằng) — di tích quốc gia đặc biệt', 'https://en.qdnd.vn/politics/news/pm-pays-tribute-to-president-ho-chi-minh-in-cao-bang-574462'),
]
U.update({'M1': 'sông, đường (QL4A ≈ Đường số 4), bản hôm nay — © OpenStreetMap contributors (ODbL)', 'M2': 'độ cao', 'D1': 'đài quan sát Nà Lạn ở xã Đức Long, huyện Thạch An'})
viTri = {
 'Cứ điểm Đông Khê': 'Thị trấn Đông Khê 22,4295 B · 106,4317 Đ (OSM). Đồn chính đặt trên đồi ~480 m sát bắc thị trấn; ba vị trí phụ "Yên Ngựa", "Phìa Khóa", "Cạm Phầy" đặt trên các đồi quanh (chọn theo độ cao địa hình) — tên theo tư liệu phía Việt Nam, VỊ TRÍ MINH HOẠ, cần sơ đồ cứ điểm để chốt.',
 'Đài quan sát Nà Lạn': 'ƯỚC LƯỢNG 22,408 B · 106,464 Đ (xã Đức Long, đông nam Đông Khê; D1).',
 'Thung lũng Cốc Xá, điểm cao 477': 'ƯỚC LƯỢNG: Cốc Xá 22,400 B · 106,371 Đ (thung lũng ~250 m, tây nam Đông Khê); điểm cao 477 = đỉnh 475 m (DEM) tại 22,3929 B · 106,3443 Đ — chưa đối chiếu bản đồ lịch sử.',
 'Nậm Nàng, đường mòn Quang Liệt': 'ƯỚC LƯỢNG: điểm rời Đường số 4 cách Đông Khê ~10 km về phía Cao Bằng (22,4997 B · 106,3855 Đ); đường mòn xuống phía nam tới điểm cao 477 vẽ MINH HOẠ.',
 'Na Pá': 'ƯỚC LƯỢNG 22,385 B · 106,430 Đ trên Đường số 4 nam Đông Khê.',
 'Sở chỉ huy chiến dịch, kho, trạm quân y, bãi tập, trận địa sơn pháo, cầu tạm': 'MINH HOẠ quanh Đông Khê, không theo toạ độ thật.',
}
json.dump({'reconstruction': 'Tái dựng mô phỏng; mốc ngày theo nguồn (16/9 nổ súng Đông Khê, 18/9 làm chủ Đông Khê, 3 – 8/10 Cốc Xá – 477, 14/10 kết thúc), vị trí, đội hình, số lượng là MINH HOẠ trừ khi ghi nguồn. Số liệu kết quả (hơn 8.000 quân bị loại khỏi vòng chiến đấu, hàng nghìn bị bắt) là tổng kết phía Việt Nam (S01, S02).',
           'sources': [dict(id=a, title=b, url=c, used_for=U[a]) for a, b, c in SRC], 'viTri': viTri}, open(G / 'sources.json', 'w'), ensure_ascii=False, indent=1)
PLd = json.load(open(PD))
json.dump({'note': 'Biên Giới 1950: quân, xe, pháo đặt bằng mã trong rieng.js (bien_dao_bg50_*.js) theo mốc câu đọc (story.moc); duong: tim_duong_bg50.py.', 'inst': {}, 'groups': [],
           'duong': PLd.get('duong', {}), 'nha': {}, 'ap': {}, 'ghiChu': {}}, open(G / 'placement.json', 'w'), ensure_ascii=False, indent=1)
print('ok', round(sum(f.stat().st_size for f in G.rglob('*') if f.is_file()) / 1e6, 1), 'MB')
