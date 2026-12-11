#!/usr/bin/env python3
"""Đóng gói sa bàn Điện Biên Phủ (vietsu/static/khong-gian/dien-bien-phu) thành bản cho artifact Claude.

claude.ai không phục vụ .glb/.bin/.wasm → các file nhị phân được mã hoá base64 thành *.txt và khai báo qua window.ASSETS;
bộ giải nén Draco dùng bản JavaScript (không cần WebAssembly).
Chạy: python3 tools/build_artifact_dbp.py  → dist_artifact_dbp/
"""
import base64, json, pathlib, shutil
ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC, OUT = ROOT / 'vietsu' / 'static' / 'khong-gian' / 'dien-bien-phu', ROOT / 'dist_artifact_dbp'
shutil.rmtree(OUT, ignore_errors=True)
shutil.copytree(SRC, OUT, ignore=shutil.ignore_patterns('*.glb', '*.bin', '*.jpg', '*.wasm', '*.mp3', '*.webp'))
assets = {'dracoType': 'js'}
def b64(rel, key):
    (OUT / (rel + '.txt')).write_text(base64.b64encode((SRC / rel).read_bytes()).decode())
    assets[key] = rel + '.txt'
b64('models/static.glb', 'static'); b64('models/mau.glb', 'mau'); b64('models/nhanvat.glb', 'nhanvat'); b64('models/hq.glb', 'hq'); b64('models/linh_balo.glb', 'linh'); b64('models/linh_moi.glb', 'linhmoi'); b64('models/phap.glb', 'phap'); b64('models/giap.glb', 'giap'); b64('models/xucdat.glb', 'xucdat'); b64('models/cay_tan_rong_lod1.glb', 'caymau'); b64('models/cay_tan_rong_lod2.glb', 'caylod2'); b64('tex/cay_tan_rong_impostor.webp', 'cayimp'); b64('tex/hao_atlas.webp', 'haotex'); b64('tex/hao_atlas_n.webp', 'haon'); b64('tex/duong_atlas.webp', 'duongtex'); b64('tex/duong_atlas_n.webp', 'duongn'); b64('models/lua.glb', 'lua'); b64('tex/lua_xanh_nen.webp', 'luaxanh'); b64('tex/lua_chin_nen.webp', 'luachin'); b64('models/nv_bodoi_1954.glb', 'nvbodoi'); b64('models/nv_bodoi_1954_khungmoi.glb', 'nvbodoimoi'); b64('models/dongtac_moi.glb', 'dongtacmoi'); b64('models/khitai.glb', 'khitai'); b64('data/cay.bin', 'cay'); b64('tex/matdat_2k.jpg', 'matdat'); b64('audio/chim-buoi-sang.mp3', 'chim'); b64('audio/nhac-xuan-ve-tren-ban-mong.mp3', 'xuan'); b64('audio/nhac-giai-phong-dien-bien.mp3', 'gp');
for _sid in ['C01','C02','C03','C04','C05','C06','C06b','C07','C08','C09','C10']: b64(f'audio/voice/{_sid}.mp3', 'vo_'+_sid)
b64('tex/dat.webp', 'dat'); b64('tex/dat_n.webp', 'datn')
# 26/11/2026: lưới cây và ảnh nền địa hình nằm trong danh sách tải bắt buộc → phải đóng gói (nhạc nền không đưa vào bản xem nhanh)
b64('data/cay.bin', 'cay')
# 03/12/2026: bản xem nhanh dùng ảnh nền 2k (giới hạn 64 MB của artifact: thêm mẫu bộ đội đeo ba lô)
# 01/12/2026: mẫu kho khí tài Blender (M24, GMC, Jeep, C-47)
for _k, _m in [('k_m24', 'm24'), ('k_gmc', 'gmc_cckw'), ('k_jeep', 'jeep_mb'), ('k_c47', 'c47')]: b64(f'models/kho/{_m}.glb', _k)
# 02/12/2026: nhạc nền các đoạn giữa + tiếng reo hò (audio/nhac)
for _f in ['c02_phao_dai','c03_quyet_dinh','c04_keo_phao','c05_mo_man','c06_cao_diem','c06b_dem_hao','c07_vong_vay','c08_duong_ham']: b64(f'audio/nhac/{_f}.mp3', 'm_'+_f.split('_')[0])
b64('audio/nhac/reo_ho.mp3', 'reo')
html = (OUT / 'index.html').read_text()
html = html.replace('<!--ASSETS-->', f'<script>window.ASSETS={json.dumps(assets)};</script>')
# 03/12/2026: nút ⏻ Thoát dùng chung — bản artifact không có thư mục ../chung → chép thoat.js vào cạnh trang (thoat.js tự trỏ về hoclichsu.com);
# không nạp tiến độ/đo lường trong bản xem nhanh
(OUT / 'chung').mkdir(exist_ok=True); shutil.copy(SRC.parent / 'chung' / 'thoat.js', OUT / 'chung' / 'thoat.js'); shutil.copy(SRC.parent / 'chung' / 'dau-chim.js', OUT / 'chung' / 'dau-chim.js')
html = html.replace('<script src="../chung/thoat.js" defer></script>', '<script>window.HLS_TIEN_DO=window.HLS_DO_LUONG=1;</script><script src="chung/thoat.js" defer></script>')
# V8.4: giao diện chung (chung/giao-dien.css|js + font/)
(OUT / 'chung' / 'font').mkdir(parents=True, exist_ok=True)
for _f in ('giao-dien.css', 'giao-dien.js'): shutil.copy(SRC.parent / 'chung' / _f, OUT / 'chung' / _f)
for _f in (SRC.parent / 'chung' / 'font').iterdir(): shutil.copy(_f, OUT / 'chung' / 'font' / _f.name)
html = html.replace('href="../chung/giao-dien.css"', 'href="chung/giao-dien.css"').replace('src="../chung/giao-dien.js"', 'src="chung/giao-dien.js"')
(OUT / 'index.html').write_text(html)
print('Đã tạo', OUT, '·', ', '.join(f'{k}={v}' for k, v in assets.items()))
