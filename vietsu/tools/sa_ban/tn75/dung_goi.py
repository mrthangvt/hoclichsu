"""Lắp gói chien-dich-tay-nguyen-1975 (bộ máy 2.2.0): chép nhân vật, khí tài kho chung, âm thanh dùng lại; viết pack.json, sources.json, placement.json.
python3 dung_goi.py <thư mục packs> <thư mục gói ra> <thư mục mẫu kho (bao-tang-quan-su/models)>
Địa hình (terrain/…) do dung_dia_hinh_tn.py dựng; story.json, audio/voice.mp3 do dung_story.py dựng; rieng.js do rieng_tu_vt.py dựng."""
import json, shutil, sys
from pathlib import Path
P, G, K = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
VT, KS, HCM, MT = P / 'van-tuong-1965', P / 'khe-sanh-1968', P / 'ho-chi-minh-1975', P / 'mau-than-1968'
def cp(a, b):
    b = G / b; b.parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(a, b)
for f in ['linh-qgp-a.nvz', 'linh-qgp-a-x.nvz', 'linh-qgp-a.jpg', 'linh-qgp-b.nvz', 'linh-qgp-b-x.nvz', 'linh-qgp-b.jpg', 'linh-kt-a.nvz', 'linh-kt-a.jpg', 'linh-kt-b.nvz', 'linh-kt-b.jpg',
          'dan-nam-bo-1.nvz', 'dan-nam-bo-1.jpg', 'dan-nam-bo-2.nvz', 'dan-nam-bo-2.jpg', 'dan-nam-bo-3.nvz', 'dan-nam-bo-3.jpg']:
    cp(VT / 'units' / f, 'units/' + f)
for f in ['linh-vnch.nvz', 'linh-vnch-x.nvz', 'linh-vnch.jpg']: cp(KS / 'units' / f, 'units/' + f)
cp(HCM / 'props/co-mtdtgp.png', 'props/co-mtdtgp.png'); cp(KS / 'props/co-qgp.png', 'props/co-qgp.png')
for f in ['co-vnch.png']:
    for src in (HCM / 'props' / f, KS / 'props' / f, MT / 'props' / f):
        if src.exists(): cp(src, 'props/' + f); break
KHO = ['t54b', 'k63', 'm113', 'm35a2', 'm41a3', 'm46', 'uh1h', 'a37b', 'ch47a', 'zil157']
for m in KHO: cp(K / f'{m}.glb', f'props/khi-tai/{m}.glb')
cp(KS / 'props/phao/m2a1-105mm.glb', 'props/phao/m2a1-105mm.glb')
for f in ['ak47.mp3', 'coi.mp3', 'daibac.mp3', 'dang.mp3', 'gio.mp3', 'lua.mp3', 'no.mp3', 'vut.mp3', 'xetang.mp3', 'bomroi.mp3', 'nongan.mp3', 'maybaynb.mp3']: cp(VT / 'audio' / f, 'audio/' + f)
for f in (VT / 'audio/nhac').iterdir(): cp(f, 'audio/nhac/' + f.name)
VP = json.load(open(VT / 'pack.json'))
UI_CSS = VP['ui']['css']
T = {'chien-dich': ('terrain/', 1.8), 'buon-ma-thuot': ('terrain/buon-ma-thuot/', 1.6), 'phuoc-an': ('terrain/phuoc-an/', 1.6), 'duong-7': ('terrain/duong-7/', 1.5)}
pack = {
 'id': 'chien-dich-tay-nguyen-1975', 'version': '1.1.0', 'engine': '^2.2', 'kind': 'battle',
 'title': 'Chiến dịch Tây Nguyên 1975', 'subtitle': '4 – 24/3/1975 · Buôn Ma Thuột, Phước An, đường số 7 · mở đầu Tổng tiến công và nổi dậy mùa Xuân 1975',
 'label': 'Tái dựng mô phỏng lịch sử – đối chiếu tư liệu', 'period': 'vndcch', 'year': 1975, 'storyLabel': 'Kịch bản 13 hồi', 'script': 'rieng.js',
 'coords': {'system': 'blender', 'note': 'V1.1: MỘT sa bàn liền (phim không tải lại trang giữa các hồi). Nền chiến dịch tâm 13,10 B · 108,55 Đ, R 160 km (Kon Tum, Pleiku, Buôn Ma Thuột, Đức Lập, Cheo Reo, duyên hải Quy Nhơn – Cam Ranh) + ba mảnh chi tiết terrain/vung/: buon-ma-thuot (tâm 12,672 B · 108,07 Đ, R 8,5 km), phuoc-an (12,70 B · 108,25 Đ, R 9,3 km), duong-7 (13,395 B · 108,44 Đ, R 8,5 km). Dựng bằng tools/sa_ban/tn75/dung_dia_hinh_tn.py, ghép bằng vung_tn.js. Vị trí sở chỉ huy Sư đoàn 23, kho Mai Hắc Đế, sân bay thị xã, Thuần Mẫn, Chư Cúc, Nông Trại, sở chỉ huy chiến dịch là ƯỚC LƯỢNG — xem sources.json › viTri.'},
 'ui': {
  'layers': [['nv', 'Người, xe, máy bay', True], ['muiten', 'Mũi tên (hướng minh hoạ)', True], ['nhac', 'Nhạc nền', True]],
  'legend': [['w', 'Mũi tên trắng: hướng tiến công, hướng rút quân — quy ước đồ hoạ, MINH HOẠ, không phải tuyến GPS', 'width:22px;height:8px;border-radius:3px;background:#fff'],
             ['g', 'Mốc vàng: thị xã, căn cứ, trận đánh ("ước lượng" là vị trí chưa chốt theo bản đồ lịch sử)'], ['p', 'Mốc đỏ: ghi chú review của nhóm']],
  'legendNote': 'Sa bàn tương tác tái dựng mô phỏng, chưa phải tư liệu hiện trường chính thống. Vị trí đồn, kho, sở chỉ huy, đường hành quân, số xe, số người trên sa bàn là MINH HOẠ theo mô tả trong nguồn; mốc ngày giờ ghi theo nguồn (sources.json). Khí tài dùng mẫu kho chung (T-54B, K-63, M113, M41A3, M35A2, M-46, UH-1H, CH-47A, A-37B, ZiL-157).',
  'gauge': False, 'notePlaceholder': 'VD: Dời sở chỉ huy Sư đoàn 23 sang phía tây đường Thống Nhất',
  'loaderHtml': '\n  <div id="ldgo" hidden><button id="bstart" class="go" aria-label="Phát phim">▶ Xem phim</button><button id="bexplore" class="go2">🧭 Khám phá sa bàn</button><small>13 hồi · khoảng 14 phút · có lời dẫn và phụ đề · Tái dựng mô phỏng lịch sử – đối chiếu tư liệu</small></div>',
  'css': UI_CSS, 'theChuong': False, 'trangChu': '/'},
 'views': [], 'roles': [],
 'sides': [
  {'id': 'qgp', 'name': 'Quân Giải phóng (Bộ Tư lệnh chiến dịch Tây Nguyên: Sư đoàn 316, 320A, 10, 968, 3; Trung đoàn 95B, 25, 24; Trung đoàn xe tăng 273; đặc công 198; pháo binh, công binh)', 'flag': 'props/co-mtdtgp.png',
   'note': 'Cờ Mặt trận Dân tộc Giải phóng miền Nam (ảnh tư liệu TTXVN 1975 ở Buôn Ma Thuột); đổi CO_TA trong rieng.js nếu anh muốn dùng cờ đỏ sao vàng.'},
  {'id': 'vnch', 'name': 'Quân đội Sài Gòn (Quân đoàn II: Sư đoàn 23, liên đoàn Biệt động quân, thiết giáp, pháo binh, không quân)', 'flag': 'props/co-vnch.png', 'note': 'cờ ba sọc'}],
 'units': {
  'linh-qgp-a': {'file': 'units/linh-qgp-a.nvz', 'image': 'units/linh-qgp-a.jpg', 'side': 0, 'note': 'bộ đội (mũ tai bèo) — tái dùng; quân phục 1975 MINH HOẠ; lưới thưa units/linh-qgp-a-x.nvz'},
  'linh-qgp-b': {'file': 'units/linh-qgp-b.nvz', 'image': 'units/linh-qgp-b.jpg', 'side': 0, 'note': 'bộ đội (đầu trần) — dùng cả cho đặc công (động tác truon = bò)'},
  'linh-kt-a': {'file': 'units/linh-kt-a.nvz', 'image': 'units/linh-kt-a.jpg', 'side': 0, 'note': 'bộ đội không cầm súng — công binh, kíp pháo, hậu cần (MINH HOẠ)'},
  'linh-kt-b': {'file': 'units/linh-kt-b.nvz', 'image': 'units/linh-kt-b.jpg', 'side': 0, 'note': 'như trên'},
  'dan-nam-bo': {'file': 'units/dan-nam-bo-1.nvz', 'image': 'units/dan-nam-bo-1.jpg', 'side': 0, 'note': 'người dân — tạm dùng mẫu dân Nam Bộ (chưa có mẫu người Kinh, người Ê Đê, Gia Rai Tây Nguyên 1975); trung lập, side chỉ để hợp lệ'},
  'linh-vnch': {'file': 'units/linh-vnch.nvz', 'image': 'units/linh-vnch.jpg', 'side': 1, 'note': 'lính VNCH (gói Khe Sanh 1968) — quân phục MINH HOẠ; lưới thưa units/linh-vnch-x.nvz'}},
 'placement': 'placement.json', 'story': 'story.json',
 'audio': {'dir': 'audio/', 'voice': 'audio/voice.mp3', 'music': 'audio/nhac/',
   'credits': 'Lời dẫn: bản voice anh Thắng làm (Vbee, 01/12/2026), lời theo KICH_BAN_CLAUDE_CAMERA_13_CANH_78_SHOT.md. Nhạc nền, tiếng động dùng lại của gói Khe Sanh 1968, Điện Biên Phủ trên không 1972, Vạn Tường 1965 (Epidemic Sound, tiengdong.com).'},
 'budget': {'firstLoadMB': 15}, 'sources': 'sources.json',
 'taiSau': ['props/khi-tai/*.glb', 'props/phao/*.glb', 'units/*.nvz', 'units/*.jpg', 'terrain/vung/*/color.jpg'],
 'terrain': {'data': 'terrain/meta.json', 'height': 'terrain/height.png', 'image': 'terrain/color.jpg',
   'phongDai': 1.6, 'vung': ['terrain/vung/buon-ma-thuot/', 'terrain/vung/phuoc-an/', 'terrain/vung/duong-7/'],
   'note': 'Lọc 1975 sơ bộ: bỏ cao tốc, đường mới đặt số sau 1975, hồ thủy điện, hồ chứa; thị xã thu về lõi ước lượng; rừng, rẫy, đồn điền, đất đỏ là MINH HOẠ. PHỎNG DỰNG.'}}
json.dump(pack, open(G / 'pack.json', 'w'), ensure_ascii=False, indent=1)
S = [
 ('S1', 'Báo Nhân Dân — chuyên đề Chiến dịch Tây Nguyên', 'https://nhandan.vn/special/chien-dich-tay-nguyen/index.html', 'diễn biến, mốc ngày'),
 ('S2', 'Bảo tàng Lịch sử quốc gia — Chiến dịch Tây Nguyên (từ 4/3 đến 24/3/1975)', 'https://baotanglichsu.vn/vi/Articles/2002/67978/chien-dich-tay-nguyen-tu-4-3-djen-24-3-1975.html', 'mốc 4/3 – 24/3, phân kỳ'),
 ('S3', 'Báo Nhân Dân — Nghệ thuật tác chiến bộ đội đặc công trong Chiến dịch Tây Nguyên năm 1975', 'https://special.nhandan.vn/nghe-thuat-tac-chien-bo-doi-dac-cong-trong-Chien-dich-Tay-Nguyen-nam-1975/index.html', 'đặc công đêm 9 rạng 10/3'),
 ('S4', 'Tạp chí Quốc phòng toàn dân — Sư đoàn 320A trong Chiến dịch Tây Nguyên 1975', 'https://tapchiqptd.vn/vi/ky-niem-45-nam-ngay-giai-phong-mien-nam-3041975-3042020/su-doan-320a-trong-chien-dich-tay-nguyen-1975/15248.html', 'Thuần Mẫn, truy kích đường 7'),
 ('S5', 'Báo Quân đội nhân dân — Chiến dịch Tây Nguyên mở đầu cuộc Tổng tiến công và nổi dậy Xuân 1975', 'https://www.qdnd.vn/vung-buoc-duoi-quan-ky-quyet-thang/nghe-thuat-quan-su/chien-dich-tay-nguyen-mo-dau-cuoc-tong-tien-cong-va-noi-day-xuan-1975-807195', 'quyết tâm, nghi binh, phản kích'),
 ('S6', 'SGGP — Gặp vị tướng phá cổng Sở Chỉ huy Sư đoàn 23 ngụy năm 1975', 'https://www.sggp.org.vn/gap-vi-tuong-pha-cong-so-chi-huy-su-doan-23-nguy-nam-1975-post796172.html', 'Đại đội 9: 10 T-54B, 10 K-63 vào qua cửa mở gần kho Mai Hắc Đế; xe 980 húc cổng sáng 11/3'),
 ('S7', 'Đại biểu Nhân dân — Dấu ấn lịch sử từ chiếc xe tăng số hiệu 980', 'https://daibieunhandan.vn/dau-an-lich-su-tu-chiec-xe-tang-so-hieu-980-10363777.html', 'khoảng 9 giờ 11/3 xe 980 cùng Tiểu đoàn 4, Trung đoàn 24 đột kích sở chỉ huy Sư đoàn 23; xe 980 sau đó đánh ở Cheo Reo'),
 ('S8', 'Báo Nhân Dân — Chiến thắng lịch sử Buôn Ma Thuột', 'https://special.nhandan.vn/chienthanglichsu_buonmathuot/index.html', '2 giờ 3 phút 10/3 nổ súng; đặc công đánh sân bay thị xã, kho Mai Hắc Đế; Trung đoàn 25 cắt đường 21 sáng 5/3'),
 ('S9', 'Báo Nhân Dân — Chiến thắng Buôn Ma Thuột, bước phát triển vượt bậc của tác chiến hiệp đồng binh chủng', 'https://special.nhandan.vn/chienthangbuonmathuot_buocphattrien_hiepdongbinhchung/index.html', 'bố trí địch: Sư đoàn 23, Trung đoàn 8 thiết giáp, khu Trần Hưng Đạo — sân bay Hòa Bình'),
 ('S10', 'Wikipedia — Ban Me Thuot East Airfield (Phụng Dực / Hòa Bình)', 'https://en.wikipedia.org/wiki/Ban_Me_Thuot_East_Airfield', 'toạ độ sân bay Hòa Bình 12,666 B · 108,118 Đ; 12–13/3 Trung đoàn 45 đổ quân bằng trực thăng'),
 ('S11', 'Wikipedia — Phạm Văn Phú', 'https://en.wikipedia.org/wiki/Ph%E1%BA%A1m_V%C4%83n_Ph%C3%BA', 'cuộc họp Cam Ranh 14/3/1975'),
 ('S12', 'Báo Nhân Dân — Truy kích địch trên đường 7', 'https://special.nhandan.vn/truy-kich-dich-tren-duong-7/index.html', 'Trung đoàn 64 (Sư đoàn 320) chặn phía nam Cheo Reo, cầu Sông Bờ'),
 ('S13', 'VOV — Chiến thắng Buôn Ma Thuột: hồi ức của những người trong cuộc', 'https://vov.vn/chinh-tri/chien-thang-buon-ma-thuot-hoi-uc-cua-nhung-nguoi-trong-cuoc-post1176544.vov', 'Tiểu đoàn 2, Trung đoàn 25 đánh kho Mai Hắc Đế; xe tăng ém trong rừng, cây cưa sẵn 3/4 gốc'),
 ('S14', 'Tiền Phong số đặc biệt 30/4/2026', 'https://tienphong.vn/epaper/2026/TP-30-4/38/', 'Sư đoàn 3 đánh đèo An Khê, làm chủ đường 19 sáng 4/3/1975'),
 ('S15', 'Báo Nhân Dân — Ký ức Buôn Ma Thuột: con đường bí mật', 'https://special.nhandan.vn/kyuc_buonmathuot_conduongbimat/index.html', 'Trung đoàn 575 công binh mở đường ngầm vượt sông Sêrêpốk cho xe tăng, pháo'),
 ('S16', 'Đại Đoàn Kết — Chuyện về chiếc xe tăng T-54 trên tượng đài chiến thắng Buôn Ma Thuột', 'https://daidoanket.vn/chuyen-ve-chiec-xe-tang-t-54-tren-tuong-dai-chien-thang-buon-ma-thuot-10303293.html', 'đường Thống Nhất (nay Lê Duẩn) → cổng chính sở chỉ huy Sư đoàn 23; Ngã Sáu'),
 ('S17', 'Báo Nhân Dân — Nghệ thuật nghi binh tạo thế trong chiến dịch Tây Nguyên', 'https://nhandan.vn/special/nghethuatnghibinhtrongchiendichTayNguyen/index.html', 'nghi binh kìm Sư đoàn 23 ở Pleiku'),
 ('S18', 'Báo Nhân Dân — Hướng dẫn trải nghiệm sa bàn ảo (Chiến dịch Tây Nguyên)', 'https://nhandan.vn/post-871730.html', 'Sư đoàn 10 tiêu diệt địch ở Nông Trại – Phước An'),
 ('S19', 'Báo Nhân Dân — Chiến thắng đường 5', 'https://nhandan.vn/chien-thang-duong-5-post522430.html', 'đoạn đèo Dinh Ông – dốc Đá Đề trên đường 7; cầu phao qua sông Ba, Hòn Kén 18 – 19/3'),
 ('M1', 'OpenStreetMap', 'https://www.openstreetmap.org', 'sông, đường, điểm dân cư hôm nay (lọc theo 1975) — © OpenStreetMap contributors (ODbL)'),
 ('M2', 'AWS Terrain Tiles (Terrarium)', 'https://registry.opendata.aws/terrain-tiles/', 'độ cao'),
]
viTri = {
 'Sở chỉ huy Sư đoàn 23': 'ƯỚC LƯỢNG 12,6685 B · 108,0350 Đ — S16: tiến từ đường Thống Nhất (nay Lê Duẩn) qua nhà thờ, cư xá sĩ quan (nay Hội trường Tỉnh ủy) tới cổng chính; đặt cạnh khu đất quân sự hôm nay (OSM) phía tây đường Lê Duẩn. Cần sơ đồ trận đánh để chốt.',
 'Khu kho Mai Hắc Đế': 'ƯỚC LƯỢNG 12,6705 B · 108,0250 Đ — theo tên đường Mai Hắc Đế hôm nay (OSM); một nguồn ghi "hướng Tây Bắc" (baohatinh.vn). Cần đối chiếu.',
 'Sân bay thị xã': 'ƯỚC LƯỢNG 12,690 B · 108,032 Đ — chưa tìm được toạ độ; S8 chỉ ghi "sân bay thị xã".',
 'Sân bay Hòa Bình (Phụng Dực)': '12,666 B · 108,118 Đ (S10); đường băng 1975 vẽ ngắn hơn đường băng hôm nay — MINH HOẠ.',
 'Thuần Mẫn': 'ƯỚC LƯỢNG 13,53 B · 108,08 Đ (đường 14, phía nam Chư Sê) — chưa chốt.',
 'Chư Cúc, Nông Trại': 'ƯỚC LƯỢNG quanh Phước An trên đường 21 — chưa tìm được toạ độ.',
 'Sở chỉ huy chiến dịch': 'MINH HOẠ (rừng phía tây bắc Buôn Ma Thuột) — không theo toạ độ thật.',
 'Buôn Gia Vầm': 'ƯỚC LƯỢNG ~40 km bắc Buôn Ma Thuột (lời Đoàn Sinh Hưởng, nhandan.vn).',
}
json.dump({'reconstruction': 'Tái dựng mô phỏng; mốc ngày giờ theo nguồn, vị trí, đội hình, số lượng là MINH HOẠ trừ khi ghi nguồn.', 'sources': [dict(id=a, title=b, url=c, used_for=d) for a, b, c, d in S], 'viTri': viTri},
          open(G / 'sources.json', 'w'), ensure_ascii=False, indent=1)
PLc = json.load(open(G / 'placement.json')) if (G / 'placement.json').exists() else {}   # giữ duong, nha do tim_duong_tn.py ghi
json.dump({'note': 'Tây Nguyên 1975: quân, xe, máy bay đặt bằng mã trong rieng.js (bien_dao_tn.js) theo mốc câu đọc (story.moc); duong, nha: tim_duong_tn.py.', 'inst': {}, 'groups': [],
           'duong': PLc.get('duong', {}), 'nha': PLc.get('nha', {}), 'ghiChu': {}}, open(G / 'placement.json', 'w'), ensure_ascii=False, indent=1)
print('ok', round(sum(f.stat().st_size for f in G.rglob('*') if f.is_file()) / 1e6, 1), 'MB')
