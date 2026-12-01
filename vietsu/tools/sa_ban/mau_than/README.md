# Sa bàn Tết Mậu Thân 1968 — công cụ dựng gói `packs/mau-than-1968`

Thứ tự chạy (27/11/2026, V0.1):
1. **Dữ liệu** — Chrome trên máy anh Thắng tải `mauthan1968_du-lieu.json` (DEM Terrarium Huế z15 + miền Nam z8, OSM Overpass Huế + biên giới, đô thị, sông lớn miền Nam).
2. `tools/sa_ban/dia_hinh/dung_dia_hinh_mt.py <mauthan1968_du-lieu.json> <gói>` → `terrain/hue/`, `terrain/mien-nam/`, `props/ban-do-mien-nam.jpg|json`.
   Tầng `sai-gon` (terrain/), `vung-sai-gon` chép từ gói HCM 1975 (`terrain/noi-do/`, `terrain/`).
3. `dung_placement.py <hcm1975_osm.json> <mauthan1968_du-lieu.json> <gói>` → `placement.json` (theo tầng: đường, khuôn viên, tường thành, cổng, nhà phố).
4. Voice: `tools/sa_ban/voice/asr_onnx.py <mô hình> chien-dich-mau-than-1968.mp3 asr_mt1968.json` → `can_voice.py KICH_BAN…md asr_mt1968.json can.json` (khớp 98,5 %) → `dung_story.py <voice gốc> can.json <gói>` (story.json 12 hồi, 60 cú máy, audio/voice.mp3).
5. `rieng_tu_dbpk.py packs/dien-bien-phu-tren-khong-1972/rieng.js packs/mau-than-1968/rieng.js` — lấy rieng.js ĐBP trên không V0.2 làm nền, thay khối biên đạo bằng `bien_dao_mt.js`.
6. Kiểm tra: `node --check` (bản ghép app.js của `dong_goi_artifact_2.py`), `soat_chu_thich.py`, `kiem_tra_goi.py mau-than-1968`, `quet_phim.py mau-than-1968 <tầng>` cho cả bốn tầng (sạch: out = [], slow = []).

Xe Jeep: `tools/sa_ban/xe/bake_xe.py <fbx xe-jeep.zip> jeep.raw.glb truck 3.37 9000` (GIU_CHU=1) → `gltf-transform meshopt` → `props/xe/xe-jeep.glb` (mũi −Y, đã soi ảnh).
Taxi Renault 4CV (V0.2): chép `<fbm>/oto-renault_basecolor.jpg` thành `Color.jpg`, `LAT=1 GIU_CHU=1 bake_xe.py <fbx> renault.raw.glb truck 3.66 9000` (bản gốc mũi +Y → LAT=1) → meshopt → `props/xe/xe-renault-4cv.glb`.

V0.2 — cắt voice: `cat_cau.py <voice gốc> can.json` cắt 478,85–485,20 s (câu "Tuy nhiên, chiến dịch này có tiến trình riêng…", Hồi 9) và 620,40–621,55 s (cụm "của chiến tranh Việt Nam", Hồi 12), nối mờ 12 ms → `voice_cat.mp3` + `can_cat.json`; rồi `dung_story.py voice_cat.mp3 can_cat.json <gói>`.
`dung_placement.py` V0.2 lưu thêm đường bao OSM `vung.ngomon`, `vung.thaihoa`, `vung.kientrung` (tầng hue) để dựng Ngọ Môn, Đại Nội theo ảnh tham khảo (D5).

Phụ nữ váy liền (V0.2): `nhan_vat_lai/chuyen_dong_tac.py Walking.fbx nu.glb <dong-tac/_nguon_fbx> "buon=Sad Idle.fbx" "di2=Walk.fbx:tc" "chay=Sprint Forward.fbx:tc" "chay2=Slow Run (1).fbx:tc"` → `nuong_nvz.py nu.glb dan-sg-nu-vay.nvz dan-sg-nu-vay.jpg 3000 1.56 dung=buon:6 di=di2:10 chay=chay:8 chay2=chay2:8`; màu váy: thay điểm ảnh trắng ít bão hoà ở nửa trên ảnh màu. Lưu ý: tệp động tác *có kèm lưới* (Walking.fbx, Standing Idle.fbx) chuyển sang bị nằm ngang — chỉ dùng tệp *without skin*.

**V1.0 (28/11/2026) — kịch bản V2, voice V2** (`KICH_BAN_V2.md`, `scene_timeline_v2.json`):
1. `voice/asr_onnx.py <mô hình> mauthan-1968-voice2.mp3 asr2.json` → `can_voice_v2.py KICH_BAN_V2.md asr2.json can_v2.json scene_timeline_v2.json` (khớp 98,4 %; tách câu không cắt sau "Lyndon B.").
2. `dung_story_v2.py mauthan-1968-voice2.mp3 can_v2.json <gói>` — bảng TANG (thêm tầng `khe-sanh`), NGUON, NEO (câu bắt đầu từng cú máy) ở đầu tệp.
3. Tầng `khe-sanh`: `terrain/khe-sanh/` chép từ `packs/khe-sanh-1968/terrain/ta-con/`; căn cứ Tà Cơn dựng lại trong `bien_dao_mt.js` (KX) theo sơ đồ M32 của gói Khe Sanh; B-52 `props/may-bay/b-52d.glb` chép từ gói đó.
4. `bien_dao_mt.js` V1.0: phần hoạt cảnh, máy quay, lớp phủ viết lại theo 12 cảnh V2; `cat(s, [[giây, máy]…])` cắt nhiều góc trong một cú theo câu đọc.

Danh sách tài sản thiếu: `DANH_SACH_THIEU_V1.0.md`.

**V1.1 (29/11/2026) — khí tài chuyển động, cảnh cận xe, lính QĐVN mới**
- Khí tài: chép GLB của `_KHO-CHUNG/khi-tai` vào `props/xe/` (m48a3, m113, jeep_mb, m35a2) và `props/may-bay/` (uh1h, c130a, b52d); bỏ mẫu cũ cùng loại. `bien_dao_mt.js`: `ktB` (đọc bộ phận theo quy ước kho: `banh`, xích morph `chay1/chay2`, `thap`, `nong`, `vom_chi_huy`, `sung_may`, `dau_nong`, `canh_quat`, `khoang_bom`), `datXe` cộng quãng đường → `xeChay`, `ngamXe`, `banXe` (chớp nòng + giật nòng), `quatQuay`; `camXe(lay, kieu)` với kiểu `banh` / `thap` / `sung` / `truoc` + đèn theo máy quay (`denCam`) cho cảnh đêm.
- Cảnh cận xe mới: C01-03 (M48 trước, sau tháp), C03-04 (M48 sau tháp), C05-04 (đoàn M113 ACAV: trước, súng .50), C05-05 (bánh xích, súng .50), C07-04 (M48 Huế: sau tháp, bánh xích), C09-02 (trước, bánh xích), C09-03 (súng .50).
- Lính QĐVN: `/home/claude/linh/` — AK của kho (`ak47.blend` → `ak47_sung.glb`, giảm 0,5 / 0,2), `chuyen_dong_tac.py mtb_plain.glb …  --sung ak47_0.5.glb ak47 0.878 1.68 --ngam quy` (18 động tác, xem DANH_SACH_THIEU V11-01) → `nuong_nvz.py … 4000 1.68` = `units/linh-qdvn-mtb.nvz`, `… 1500` = `linh-qdvn-mtb-x.nvz`. `rieng_tu_dbpk.py` thay `qgpA/qgpB` bằng một mẫu, trần 600 / 1.400 người.
- Kiểm tra: `quet_phim.py` năm tầng sạch, `kiem_tra_goi.py` 7,4 MB tải đầu.

