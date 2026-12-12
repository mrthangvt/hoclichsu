"""Lắp gói van-tuong-1965 (bộ máy 2.2.0): chép nhân vật, khí tài, âm thanh dùng lại từ các gói Khe Sanh 1968, Điện Biên Phủ trên không 1972, HCM 1975
và kho chung (_KHO-CHUNG/khi-tai: M48A3, UH-1H — anh Thắng dựng), viết pack.json, sources.json, placement.json.
python3 dung_goi.py <thư mục packs> <thư mục gói ra> <thư mục kho đã chép về: m48a3.glb, uh1h.glb, song-bien.mp3>

V0.1. Từ V0.2 (12/12/2026) khí tài kho, nhân vật đã duyệt, pack.json do len_v02.py cập nhật — chạy len_v02.py sau tệp này."""
import json, shutil, sys, subprocess
from pathlib import Path
P, G, K = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
KS, DB, HCM = P / 'khe-sanh-1968', P / 'dien-bien-phu-tren-khong-1972', P / 'ho-chi-minh-1975'
def cp(a, b):
    b = G / b; b.parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(a, b)
for f in ['linh-my.nvz', 'linh-my-x.nvz', 'linh-my.jpg', 'linh-qgp-a.nvz', 'linh-qgp-a-x.nvz', 'linh-qgp-a.jpg', 'linh-qgp-b.nvz', 'linh-qgp-b-x.nvz', 'linh-qgp-b.jpg']:
    cp(KS / 'units' / f, 'units/' + f)
for f in ['linh-kt-a.nvz', 'linh-kt-a.jpg', 'linh-kt-b.nvz', 'linh-kt-b.jpg']: cp(DB / 'units' / f, 'units/' + f)
for f in ['dan-nam-bo-1.nvz', 'dan-nam-bo-1.jpg', 'dan-nam-bo-2.nvz', 'dan-nam-bo-2.jpg', 'dan-nam-bo-3.nvz', 'dan-nam-bo-3.jpg']: cp(HCM / 'units' / f, 'units/' + f)
for f in ['co-my.png', 'co-qgp.png']: cp(KS / 'props' / f, 'props/' + f)
cp(HCM / 'props/co-mtdtgp.png', 'props/co-mtdtgp.png')
cp(KS / 'props/phao/m2a1-105mm.glb', 'props/phao/m2a1-105mm.glb')
cp(KS / 'props/xe/xe-tai.glb', 'props/xe/xe-tai.glb')
cp(K / 'm48a3.glb', 'props/xe/m48a3.glb')
cp(K / 'uh1h.glb', 'props/may-bay/uh1h.glb')
for f in ['ak47.mp3', 'coi.mp3', 'daibac.mp3', 'dang.mp3', 'gio.mp3', 'lua.mp3', 'no.mp3', 'vut.mp3', 'xetang.mp3']: cp(KS / 'audio' / f, 'audio/' + f)
for f in ['bomroi.mp3', 'nongan.mp3', 'maybaynb.mp3']: cp(DB / 'audio' / f, 'audio/' + f)
for f in (KS / 'audio/nhac').iterdir(): cp(f, 'audio/nhac/' + f.name)
# tiếng sóng vỗ bờ (kho nhạc nền anh Thắng, tiengdong.com): cắt 40 s, mono 48 kb/s
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(K / 'song-bien.mp3'), '-t', '40', '-ac', '1', '-b:a', '48k', str(G / 'audio/song.mp3')], check=True)
UI_CSS = json.load(open(KS / 'pack.json'))['ui']['css']
pack = {
 'id': 'van-tuong-1965', 'version': '0.1.0', 'engine': '^2.2', 'kind': 'battle',
 'title': 'Vạn Tường 1965', 'subtitle': '17 – 19/8/1965 · Vạn Tường, Bình Sơn, Quảng Ngãi · cuộc hành quân "Ánh sáng sao" (Starlite)',
 'label': 'Tái dựng mô phỏng lịch sử – đối chiếu tư liệu', 'period': 'vndcch', 'year': 1965, 'storyLabel': 'Kịch bản 14 hồi', 'script': 'rieng.js',
 'coords': {'system': 'blender', 'note': 'Hai tầng: van-tuong (tâm 15,300 B · 108,852 Đ, R 5,5 km: bãi An Cường, Nam Yên, Lộc Tự, Vạn Tường) và vung (tâm 15,352 B · 108,800 Đ, R 16 km: sân bay Chu Lai, vịnh Dung Quất, Vạn Tường, biển). Dựng bằng tools/sa_ban/vt65/dung_dia_hinh_vt.py. Vị trí các thôn, bãi đổ bộ, bãi đáp là ƯỚC LƯỢNG theo mô tả trong nguồn (chưa có bản đồ lịch sử có lưới toạ độ) — xem sources.json › viTri.'},
 'ui': {
  'layers': [['nv', 'Người, xe, tàu, máy bay', True], ['muiten', 'Mũi tên (hướng minh hoạ)', True], ['nhac', 'Nhạc nền', True]],
  'legend': [['w', 'Mũi tên trắng: hướng các mũi tiến công của quân Mỹ, hướng quân ta rút ra — quy ước đồ hoạ, MINH HOẠ', 'width:22px;height:8px;border-radius:3px;background:#fff'],
             ['g', 'Mốc vàng: thôn, bãi đổ bộ, bãi đáp ("ước lượng" là vị trí chưa chốt theo bản đồ lịch sử)'], ['p', 'Mốc đỏ: ghi chú review của nhóm']],
  'legendNote': 'Sa bàn tương tác tái dựng mô phỏng, chưa phải tư liệu hiện trường chính thống. Vị trí thôn xóm, bãi đổ bộ, bãi đáp, hào, số tàu, xe, trực thăng trên sa bàn là MINH HOẠ theo mô tả trong nguồn; số liệu hai phía ghi rõ nguồn (sources.json). Tàu chiến, tàu đổ bộ, xe lội nước LVTP-5, trực thăng UH-34D, máy bay A-4 hiện là mẫu dựng bằng mã (chờ mẫu kho).',
  'gauge': False, 'notePlaceholder': 'VD: Dời bãi đáp Blue sát chân đồi Ngọc Hương',
  'loaderHtml': '\n  <div id="ldgo" hidden><button id="bstart" class="go" aria-label="Phát phim">▶ Xem phim</button><button id="bexplore" class="go2">🧭 Khám phá sa bàn</button><small>14 hồi · khoảng 15 phút · có lời dẫn và phụ đề · Tái dựng mô phỏng lịch sử – đối chiếu tư liệu</small></div>',
  'css': UI_CSS, 'theChuong': False, 'trangChu': '/'},
 'views': [], 'roles': [],
 'sides': [
  {'id': 'qgp', 'name': 'Quân Giải phóng miền Nam (Trung đoàn 1 – Quân khu 5), bộ đội địa phương, dân quân du kích', 'flag': 'props/co-mtdtgp.png',
   'note': 'Cờ Mặt trận Dân tộc Giải phóng miền Nam (nửa đỏ nửa xanh, sao vàng) — dùng lại của gói HCM 1975. Nếu anh muốn thống nhất cờ đỏ sao vàng như Khe Sanh thì đổi trong rieng.js (CO_TA).'},
  {'id': 'my', 'name': 'Thủy quân lục chiến Hoa Kỳ (lính thủy đánh bộ), Hải quân, Không quân hải quân', 'flag': 'props/co-my.png', 'note': 'Cờ Mỹ 50 sao'}],
 'units': {
  'linh-qgp-a': {'file': 'units/linh-qgp-a.nvz', 'image': 'units/linh-qgp-a.jpg', 'side': 0, 'note': 'tái dùng (mũ tai bèo) — quân phục 1965 MINH HOẠ; lưới thưa units/linh-qgp-a-x.nvz'},
  'linh-qgp-b': {'file': 'units/linh-qgp-b.nvz', 'image': 'units/linh-qgp-b.jpg', 'side': 0, 'note': 'tái dùng (đầu trần) — dùng cả cho du kích; lưới thưa units/linh-qgp-b-x.nvz'},
  'linh-kt-a': {'file': 'units/linh-kt-a.nvz', 'image': 'units/linh-kt-a.jpg', 'side': 0, 'note': 'bộ đội không cầm súng (gói ĐBPK 1972) — dùng cho kíp cối, dân công tải đạn, cáng thương (MINH HOẠ)'},
  'linh-kt-b': {'file': 'units/linh-kt-b.nvz', 'image': 'units/linh-kt-b.jpg', 'side': 0, 'note': 'như trên'},
  'dan-nam-bo': {'file': 'units/dan-nam-bo-1.nvz', 'image': 'units/dan-nam-bo-1.jpg', 'side': 0, 'note': 'người dân áo bà ba — tạm dùng mẫu dân Nam Bộ (gói HCM 1975), cần mẫu nông dân Quảng Ngãi 1965'},
  'linh-my': {'file': 'units/linh-my.nvz', 'image': 'units/linh-my.jpg', 'side': 1, 'note': 'TQLC Mỹ — mẫu Khe Sanh 1968 (cầm M16). Năm 1965 TQLC dùng súng trường M14 — cần mẫu M14 (DANH_SACH_THIEU). Lưới thưa units/linh-my-x.nvz'}},
 'placement': 'placement.json', 'story': 'story.json',
 'audio': {'dir': 'audio/', 'voice': 'audio/voice.mp3', 'music': 'audio/nhac/',
   'credits': 'Lời dẫn: bản voice anh Thắng làm (Vbee, 30/11/2026), lời theo KICH_BAN_CLAUDE_CAMERA_14_CANH.md. Nhạc nền, tiếng động dùng lại của gói Khe Sanh 1968, Điện Biên Phủ trên không 1972 (Epidemic Sound, tiengdong.com); tiếng sóng vỗ bờ: tiengdong.com (kho nhạc nền của anh Thắng).'},
 'budget': {'firstLoadMB': 15}, 'sources': 'sources.json',
 'taiSau': ['props/xe/*.glb', 'props/phao/*.glb', 'props/may-bay/*.glb', 'units/*.nvz', 'units/*.jpg', 'terrain/vung/*'],
 'terrain': {'data': 'terrain/meta.json', 'height': 'terrain/height.png', 'image': 'terrain/color.jpg',
   'tang': {'van-tuong': {'data': 'terrain/meta.json', 'height': 'terrain/height.png', 'image': 'terrain/color.jpg', 'phongDai': 1.4},
            'vung': {'data': 'terrain/vung/meta.json', 'height': 'terrain/vung/height.png', 'image': 'terrain/vung/color.jpg', 'phongDai': 1.6}},
   'note': 'Lọc 1965 sơ bộ: biển theo DEM, bỏ đường cao tốc, khu công nghiệp, cảng Dung Quất (theo tên); ruộng, làng lũy tre, đồi cát là MINH HOẠ. PHỎNG DỰNG.'}}
json.dump(pack, open(G / 'pack.json', 'w'), ensure_ascii=False, indent=1)
placement = {'note': 'Vạn Tường 1965: quân, xe, tàu, trực thăng đặt bằng mã trong rieng.js (bien_dao_vt.js) theo mốc câu đọc (story.moc). Không dùng nhóm quân của bộ máy 1.x.', 'inst': {}, 'groups': [], 'duong': {}, 'ghiChu': {}}
json.dump(placement, open(G / 'placement.json', 'w'), ensure_ascii=False, indent=1)
print('ok', sum(f.stat().st_size for f in G.rglob('*') if f.is_file()) / 1e6, 'MB')
