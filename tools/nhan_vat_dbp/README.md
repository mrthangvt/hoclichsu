# Nhân vật ĐBP 1954 hình tượng mới (02/12/2026)

Chạy bằng bpy 5.3 (pip `bpy==5.3.0`), thư mục làm việc chứa:
- `linh_raw.glb` = `models/linh.glb` cũ đã bỏ nén Draco (gltf-transform), `giap_raw.glb` = `models/giap.glb` cũ bỏ nén
- `bd/` = giải nén `_KHO-CHUNG/nhan-vat/_moi/bodoi-vietnam-1954.zip` (FBX Tripo đã gắn xương Mixamo)
- `vng.glb` = `_KHO-CHUNG/nhan-vat/_moi/vongnguyengiap-1954.glb`

1. `python3 mk_bodoi.py` → `bodoi_v3.blend`, `linh_v3_raw.glb`: khớp vị trí khớp của `Rig_QDND_V2` theo xương Tripo, GIỮ hướng xương (60 động tác giữ nguyên), hông ×0,923; lưới mới mang trọng số Tripo.
2. Đại tướng: chạy `gan_xuong.py` (kho `Claude outputs/script-gan-xuong`, bỏ phần động tác) với `{"ten":"VNG1954","cao":1.66,"vao":"vng.glb"}` → `vng_gx.blend`; `python3 vng_T.py` (nâng tay về dáng T, lưu khớp); `python3 mk_vng2.py` → `giap_v3_raw.glb` (6 động tác: ChiTaySaBan, DungNghe, DungNgam, NgoiNghi, QuyNghi, DiCamSung_TaiCho).
3. Nén Draco (gltf-transform `draco()`) → `models/linh.glb`, `models/giap.glb`.
4. `python3 xem.py -- <tệp.blend> Clip1,Clip2,…` → ảnh thử các dáng.
