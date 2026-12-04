"""Lắp gói tran-ap-bac-1963 (bộ máy 2.2.0) từ gói Bình Giã 1964 (cùng thời kỳ): chép nhân vật đã duyệt (units/ của Bình Giã — nhan_vat_chuan.json),
cờ, khí tài kho chung (M113, UH-1B, UH-34D, C-47, pháo 105 mm), nhà lá, vân đất, âm thanh đã xử lý; viết pack.json, sources.json, placement.json.
python3 dung_goi.py <thư mục packs> <thư mục gói ra> <thư mục mẫu kho (bao-tang-quan-su/models)>
Địa hình: dung_dia_hinh_ab.py; story.json + audio/voice.mp3: dung_story.py; rieng.js: rieng_tu_bg.py."""
import json, shutil, sys
from pathlib import Path
P, G, K = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
BG = P / 'chien-dich-binh-gia-1964'
def cp(a, b):
    b = G / b; b.parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(a, b)
for f in (BG / 'units').iterdir():
    if not f.name.startswith('linh-kt'): cp(f, 'units/' + f.name)   # mẫu 'kt' không dùng
for f in ['co-mtdtgp.png', 'co-qgp.png', 'co-vnch.png', 'dat.webp', 'dat_n.webp']: cp(BG / 'props' / f, 'props/' + f)
for m in ['m113', 'uh1b', 'uh34d', 'c47']: cp(K / f'{m}.glb', f'props/khi-tai/{m}.glb')
cp(BG / 'props/phao/m2a1-105mm.glb', 'props/khi-tai/m2a1.glb')
for f in (BG / 'props/nha').iterdir(): cp(f, 'props/nha/' + f.name)
for f in (BG / 'audio').iterdir():
    if f.is_file() and f.name != 'voice.mp3': cp(f, 'audio/' + f.name)
for f in (BG / 'audio/nhac').iterdir(): cp(f, 'audio/nhac/' + f.name)
TP = json.load(open(BG / 'pack.json'))
units = {k: v for k, v in TP['units'].items() if not k.startswith('linh-kt')}
units['linh-qgp-a']['note'] = 'bộ đội cầm súng (mẫu đã duyệt, nhan_vat_chuan.json) — CẦN THAY: súng trong tay là AK, năm 1963 Quân khu 8 dùng súng trường, trung liên, carbine; quân phục MINH HOẠ'
units['linh-vnch']['note'] = 'lính quân đội Sài Gòn mũ sắt (mẫu đã duyệt) — CẦN THAY: súng M16 chưa có năm 1963 (đúng: M1 Garand, carbine M1/M2, BAR); dùng chung cho lính dù'
pack = {
 'id': 'tran-ap-bac-1963', 'version': '0.1.2', 'engine': '^2.2', 'kind': 'battle',
 'title': 'Trận Ấp Bắc 1963', 'subtitle': '2/1/1963 · Ấp Bắc, Tân Thới (Cai Lậy, Mỹ Tho) · trận đầu đánh bại trực thăng vận, thiết xa vận',
 'label': 'Tái dựng mô phỏng lịch sử – đối chiếu tư liệu', 'period': 'vndcch', 'year': 1963, 'storyLabel': 'Kịch bản 10 hồi', 'script': 'rieng.js',
 'coords': {'system': 'blender', 'note': 'MỘT sa bàn liền: nền tâm 10,4363 B · 106,1905 Đ (khu di tích Ấp Bắc), R 6 km + một mảnh chi tiết terrain/vung/ap-bac (R 3 km: Ấp Bắc, Tân Thới, Tân Hội, bãi đổ quân). '
            'Dựng bằng tools/sa_ban/ab63/dung_dia_hinh_ab.py. Kênh rạch theo OSM hôm nay; vị trí ấp, hào, bãi đổ quân, hướng xe M113, khu thả dù là ƯỚC LƯỢNG / MINH HOẠ — xem sources.json › viTri.'},
 'ui': {
  'layers': [['nv', 'Người, xe, máy bay', True], ['muiten', 'Mũi tên (hướng minh hoạ)', True], ['nhac', 'Nhạc nền', True]],
  'legend': [['w', 'Mũi tên trắng: hướng đổ quân, tiến công, rút quân — quy ước đồ hoạ, MINH HOẠ, không phải tuyến GPS', 'width:22px;height:8px;border-radius:3px;background:#fff'],
             ['g', 'Mốc vàng: ấp, bãi đổ quân ("ước lượng" là vị trí chưa chốt theo bản đồ lịch sử)'], ['p', 'Mốc đỏ: ghi chú review của nhóm']],
  'legendNote': 'Sa bàn tương tác tái dựng mô phỏng, chưa phải tư liệu hiện trường chính thống. Vị trí ấp, công sự, bãi đổ quân, số xe, số người, máy bay là MINH HOẠ theo mô tả trong nguồn; '
                'số liệu kết quả theo Báo Quân đội nhân dân và Bảo tàng Lịch sử Quốc gia (sources.json). Trực thăng chở quân dùng tạm mẫu H-34 (chưa có mẫu H-21); máy bay L-19 dựng tạm.',
  'gauge': False, 'notePlaceholder': 'VD: Dời bãi đổ quân sang phía tây nam Ấp Bắc',
  'loaderHtml': '\n  <div id="ldgo" hidden><button id="bstart" class="go" aria-label="Phát phim">▶ Xem phim</button><button id="bexplore" class="go2">🧭 Khám phá sa bàn</button><small>10 hồi · khoảng 11 phút · có lời dẫn và phụ đề · Tái dựng mô phỏng lịch sử – đối chiếu tư liệu</small></div>',
  'css': TP['ui']['css'], 'theChuong': False, 'trangChu': '/'},
 'views': [], 'roles': [],
 'sides': [
  {'id': 'qgp', 'name': 'Quân Giải phóng miền Nam (Đại đội 1 Tiểu đoàn 261 Quân khu 8, Đại đội 1 Tiểu đoàn 514 tỉnh Mỹ Tho, bộ đội địa phương, du kích — chỉ huy: Nguyễn Văn Điều, Hai Hoàng)', 'flag': 'props/co-mtdtgp.png',
   'note': 'Cờ Mặt trận Dân tộc Giải phóng miền Nam.'},
  {'id': 'vnch', 'name': 'Quân đội Sài Gòn (Sư đoàn 7, bảo an, thiết giáp M113, dù) có cố vấn, trực thăng, máy bay Mỹ yểm trợ', 'flag': 'props/co-vnch.png', 'note': 'cờ ba sọc'}],
 'units': units, 'placement': 'placement.json', 'story': 'story.json',
 'audio': {'dir': 'audio/', 'voice': 'audio/voice.mp3', 'music': 'audio/nhac/',
   'credits': 'Lời dẫn: bản voice Vbee (04/12/2026) theo kịch bản ChatGPT của anh Thắng (KICH_BAN_AP_BAC_1963.md). Nhạc nền: _KHO-CHUNG/nhac-nen (Epidemic Sound). Tiếng súng, nổ, pháo, xe xích, trực thăng, máy bay cánh quạt: '
              'tệp tiengdong.com trong _KHO-CHUNG/nhac-nen đã xử lý cho sa bàn Bình Giã (tools/sa_ban/bg64/lam_am_thanh.py), dùng lại.'},
 'budget': {'firstLoadMB': 15}, 'sources': 'sources.json',
 'taiSau': ['terrain/color.ktx2', 'terrain/vung/*/color.ktx2', 'props/dat*.webp', 'props/khi-tai/*.glb', 'props/nha/*.glb', 'units/*.nvz', 'units/*.jpg', 'terrain/vung/*/color.jpg'],
 'terrain': {'data': 'terrain/meta.json', 'height': 'terrain/height.png', 'image': 'terrain/color.jpg', 'phongDai': 3.0, 'vung': ['terrain/vung/ap-bac/'],
   'note': 'Đồng bằng: độ cao DEM nén, phóng đại ×3 cho bờ kênh rõ. Kênh rạch OSM hôm nay (chưa lọc theo 1963); xóm, ruộng, bãi đổ quân MINH HOẠ. PHỎNG DỰNG.'}}
json.dump(pack, open(G / 'pack.json', 'w'), ensure_ascii=False, indent=1)
S = [
 ('SRC01', 'Bảo tàng Lịch sử Quốc gia — Chiến thắng Ấp Bắc ngày 2-1-1963', 'https://baotanglichsu.vn/vi/Articles/2002/61989/chien-thang-ap-bac-ngay-2-1-1963.html', 'bố trí lực lượng, khí tài, hướng tác chiến, 5 đợt tiến công, thương vong của ta và dân thường'),
 ('SRC02', 'Báo Quân đội nhân dân — Chiến thắng Ấp Bắc, trận đầu đánh bại trực thăng vận, thiết xa vận', 'https://www.qdnd.vn/ho-so-su-kien/70-nam-quan-doi-nhan-dan-viet-nam-anh-hung/chien-thang-ap-bac-tran-dau-danh-bai-truc-thang-van-thiet-xa-van-cua-my-nguy-261515', '350 quân ta, 13 M113, bắn rơi 5 trực thăng, phá huỷ 3 M113, 450 quân đối phương loại khỏi vòng chiến đấu'),
 ('SRC03', 'Báo Quân đội nhân dân — Chuyển hoá linh hoạt các hình thức tác chiến tại trận Ấp Bắc', 'https://www.qdnd.vn/quoc-phong-an-ninh/nghe-thuat-quan-su-vn/chuyen-hoa-linh-hoat-cac-hinh-thuc-tac-chien-682252', 'cách tổ chức trận địa, các hướng tiến công'),
 ('SRC04', 'Báo Quân đội nhân dân — Ngày 2-1-1963: LLVT Quân khu 8 giành thắng lợi trong trận Ấp Bắc', 'https://www.qdnd.vn/tu-lieu-ho-so/ngay-nay-nam-xua/ngay-2-1-1963-llvt-quan-khu-8-gianh-thang-loi-trong-tran-ap-bac-681906', 'Nguyễn Văn Điều (Hai Hoàng), thành phần đơn vị'),
 ('W1', 'Wikipedia — Battle of Ap Bac (toạ độ khu di tích)', 'https://en.wikipedia.org/wiki/Battle_of_Ap_Bac', 'toạ độ 10,4363 B · 106,1905 Đ (dùng làm tâm sa bàn)'),
 ('M1', 'OpenStreetMap', 'https://www.openstreetmap.org', 'kênh rạch, đường hôm nay — © OpenStreetMap contributors (ODbL), tải 04/12/2026'),
 ('M2', 'AWS Terrain Tiles (Terrarium)', 'https://registry.opendata.aws/terrain-tiles/', 'độ cao'),
]
viTri = {
 'Ấp Bắc': 'ƯỚC LƯỢNG: dải vườn dài ~1,6 km dọc rạch Đông – Tây, tâm ~60 m nam toạ độ khu di tích (W1). Cần sơ đồ trận đánh có toạ độ để chốt.',
 'Tân Thới': 'ƯỚC LƯỢNG ~1,6 km tây bắc Ấp Bắc (dải vườn dọc rạch), theo sơ đồ anh Thắng gửi và mô tả "Ấp Bắc và khu vực Tân Thới".',
 'Bãi đổ quân Mỹ Thành': 'ƯỚC LƯỢNG ~2,5 km bắc Ấp Bắc; chưa có toạ độ.',
 'Bãi đổ quân phía tây Ấp Bắc, chỗ trực thăng trúng đạn': 'MINH HOẠ (nguồn không cho vị trí từng vụ máy bay rơi — lưu ý sử liệu của kịch bản).',
 'Hướng 13 xe M113': 'MINH HOẠ từ phía tây (qua ruộng, dừng trước mép tây Ấp Bắc); ba xe hỏng đặt ở ba chỗ khác nhau.',
 'Khu thả dù': 'MINH HOẠ phía tây Tân Thới (lời dẫn: "quân dù được thả xuống khu vực Tân Thới").',
 'Công sự quân ta': 'MINH HOẠ dọc bờ mương, mép rặng cây Ấp Bắc, Tân Thới.',
 'Trận địa pháo 105 mm': 'MINH HOẠ, ngoài vùng giao tranh.',
}
json.dump({'reconstruction': 'Tái dựng mô phỏng; mốc ngày giờ theo nguồn, vị trí, đội hình, số lượng là MINH HOẠ trừ khi ghi nguồn. Số liệu kết quả: 450 quân đối phương loại khỏi vòng chiến đấu, 5 trực thăng, 3 M113 (SRC02); '
           'ta 12 hy sinh, 13 bị thương; 11 thường dân thiệt mạng (SRC01). Bảo tàng nêu 8 trực thăng bị bắn rơi trên phạm vi thống kê rộng (3 tại mặt trận, 5 nơi khác) — lời dẫn theo số QĐND.',
           'sources': [dict(id=a, title=b, url=c, used_for=d) for a, b, c, d in S], 'viTri': viTri}, open(G / 'sources.json', 'w'), ensure_ascii=False, indent=1)
json.dump({'note': 'Ấp Bắc 1963: quân, xe, máy bay đặt bằng mã trong rieng.js (bien_dao_ab_canh.js) theo mốc câu đọc (story.moc).', 'inst': {}, 'groups': [], 'duong': {}, 'nha': {}, 'ghiChu': {}},
          open(G / 'placement.json', 'w'), ensure_ascii=False, indent=1)
print('ok', round(sum(f.stat().st_size for f in G.rglob('*') if f.is_file()) / 1e6, 1), 'MB')
