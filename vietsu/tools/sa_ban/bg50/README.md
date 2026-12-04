# Sa bàn Chiến dịch Biên Giới Thu – Đông 1950 — công cụ dựng (gói `chien-dich-bien-gioi-1950`, bộ máy 2.2.0)

Kịch bản: ChatGPT (dự án "Dự án học lịch sử", hội thoại "Web học lịch sử") bản **V2.0 "Con đường quyết định cục diện"** — 12 hồi, 72 góc máy, nguồn S01–S09 Báo QĐND (`KICH_BAN_BIEN_GIOI_1950_V2.md`).
Voice: Vbee, giọng "Trường Thắng Documentary", 04/12/2026 (bản ghi `bien-gioi-1950-voice`, 1014 s, 13.017 ký tự); tên Pháp đọc phiên âm (Lơ Pa-giơ, Sác-tông).
Bản trên máy anh Thắng: `Hoc-lich-su/BienGioi1950/voice/biengioi1950-voice.mp3`. Dữ liệu địa hình: `_KHO-CHUNG/ban-do/bien-gioi-1950/` (DEM Terrarium z11/12/14, OSM nước, đường, tên bản — tải qua Blender).

## Thứ tự dựng
1. `python3 ../voice/asr_onnx.py <mô hình zipformer-vi> <voice.mp3> asr_bg50.json` → `python3 can_voice.py KICH_BAN_BIEN_GIOI_1950_V2.md asr_bg50.json can_bg50.json` (khớp 97,5 % số từ).
2. `python3 dung_story_bg50.py <voice.mp3> can_bg50.json <gói>` → story.json (12 hồi, 282 cú máy, 17:14), audio/voice.mp3 (chèn 0,8 s đầu, 1,2 s trước mỗi hồi).
3. `python3 tim_duong_bg50.py <osm> placement_duong.json` → Đường số 4 (QL4A hôm nay) Cao Bằng → Đông Khê → Thất Khê (62 km).
4. `python3 dung_dia_hinh_bg50.py <dem_tiles.json> <osm> <gói>` → nền R 27 km + mảnh `dong-khe` (R 5 km) + `coc-xa` (R 3,2 km); `node nen_ktx2.mjs` (ktx2-encoder 0.4.2) → color.ktx2.
5. Nhân vật (mẫu kho Điện Biên Phủ, `dien-bien-phu/models/`): giải nén draco (`giai_nen2.mjs`), tách lưới, nướng `nhan_vat_lai/nuong_nvz.py`:
   - `linh-bd50` (QDND_V2_Nguoi + súng 1954 của `linh_balo.glb`; 4.000 / 1.500 tam giác; 20 động tác Thành cổ + kéo, đẩy): đi 1,0 m/s, chạy 3,3 m/s (đo khi nướng).
   - `linh-phap` (TC_LinhPhap_1954 cùng bộ xương; bỏ khúc súng Tripo bị kéo giãn theo hai tay — xoá đỉnh xa thân ở khung DiCamSung).
   - `dan-cong` (DanCong_Mesh của `nhanvat.glb`: đi, chạy, kéo, đẩy), `dai-tuong` (`giap.glb`: đứng nghe, chỉ sa bàn).
   - Sơn pháo 75 mm: `SonPhao_75` của `mau.glb`, xoay nòng về −Y Blender (+Z three) → `props/khi-tai/sonphao75.glb`.
   - **V0.2 (anh Thắng 04/12)** — súng cầm theo hai bàn tay từng khung (như sa bàn ĐBP, `nuong_nvz.py` biến `SUNG_CAM`, `SUNG_DANG`): bộ đội cầm **tiểu liên MAT-49** đúng mẫu ĐBP (`nhan_vat/xuat_mat49.mjs` lấy lưới từ `dien-bien-phu/js/app.js` → `sung_mat49.json`); lính Pháp cầm súng trường 1,0 m (`xuat_sung_truong.py` → `sung_truong_phap.json`). Dáng súng theo động tác: ngắm/bắn theo hai tay, đi/đứng mang chéo trước ngực, chạy chếch trước, ngồi dựng súng, kéo/đẩy khoác sau lưng.
   - Dáng mới: `nhan_vat/tao_ngoi.py` (ngồi ghế 'ngoighe', lái xe 'lai'), `tao_dan_cong.py` (dân công 'khieng', 'vac'; tù binh 'tubinh' đi tay trên đầu, 'ngoitb' quỳ tay trên đầu). Đồ dân công nướng vào lưới: `do_dan_cong.py` (hòm đạn vác vai, đòn gánh hai hòm). Lệnh nướng: `nhan_vat/nuong_v02.sh bd|bdx|ph|phx|dc <ra>`.
   - Sơn pháo: mẫu kho có nòng theo +X → xoay −90° quanh trục đứng (nòng +Z như quy ước mũi khí tài) — trước đây pháo đi ngang đường.
6. `python3 dung_goi.py <packs> <gói> <thư mục nướng> placement_duong.json` → pack.json, sources.json, placement.json, chép khí tài, âm thanh.
7. `python3 rieng_tu_bg.py <bình giã>/rieng.js <gói>/rieng.js` (rieng.js Bình Giã + `bien_dao_bg50_than.js`, `_canh.js`, `_may.js`).
8. Kiểm tra: `python3 ../kiem_tra_goi.py chien-dich-bien-gioi-1950`; `python3 quet.py chien-dich-bien-gioi-1950 chien-dich 2`; ảnh: `python3 chup.py <ra> t1 t2 …`.

## Tiêu chí như Bình Giã (anh Thắng 03/12)
Không chiến đấu → đứng / đi (động tác chiến đấu ghi `!`); nhân vật nướng sẵn dáng cầm súng; xe không xuyên người, cây, nhà; xe có tiếng; đi đúng nhịp bước; cảnh toàn ≤ 3,5 s, khác ≤ 4,5 s, giao tranh trung – cận (qua vai, vào nhóm); mũi tên liền một khối trắng 0,9.
Nhẹ mà đẹp: ảnh màu KTX2 (ETC1S), bóng nướng sẵn trên ảnh màu và nhà sàn, cây 3D hai mức chi tiết (LOD) theo bản đồ lớp phủ phu.png, người hai mức lưới, nút "✧ Chất lượng cao" (`?chatluong=cao`, localStorage `hls_bg50_cl`).

## V0.2 (anh Thắng 04/12)
- Xe GMC, Jeep quân Pháp: người lái trong cabin, người ngồi cạnh; thùng Jeep hai lính ngồi cầm súng; thùng GMC (bỏ mui bạt) hòm gỗ, hòm đạn, bạt bó và 5 lính đứng (chỗ ngồi đo bằng tia chiếu xuống mẫu kho — `CHO_XE` trong `_canh.js`).
- Máy quay xe: 8 góc `canXe` (sườn trái thấy người lái, trước chéo, bám đuôi nhìn vào thùng, trên cao, sườn phải thấp, nhìn xuống thùng, đón đầu, ống dài ngang đoàn); cú trung – cận dùng lại trong cùng hồi được xoay máy quanh chủ thể (không lặp khuôn hình).
- Đoàn dân công (`doanDC`): xen kẽ vác hòm đạn, gánh hai hòm, khiêng cáng hai người trước – sau (cáng tre chở hòm đạn; Hồi 11 cáng thương binh), đẩy xe đạp thồ (bao gạo, hòm đạn, đòn tre ga đông).
- Hồi 9 điểm cao 477: tù binh tách riêng (bỏ súng thành đống, quỳ tay trên đầu), bộ đội gác vòng ngoài; dẫn đi: tù binh hai hàng giữa, bộ đội đi kèm hai bên cách 4 m, đi đầu, đi cuối.
- Cú giao tranh trống khung (C05-09, C08-08, C08-09, C09-08, C09-10): máy bám mũi xung phong (`bamXung`) hoặc nhìn vào nhóm lính Pháp.

## Vị trí ước lượng / minh hoạ (sources.json › viTri)
Đồn chính Đông Khê trên đồi ~480 m bắc thị trấn; vị trí phụ Yên Ngựa, Phìa Khóa, Cạm Phầy (vị trí minh hoạ); Nà Lạn 22,408 · 106,464; Cốc Xá 22,400 · 106,371; điểm cao 477 = đỉnh 475 m DEM 22,3929 · 106,3443; Nậm Nàng 22,4997 · 106,3855; Na Pá 22,385 · 106,430; đường mòn Quang Liệt, đường Le Page sang Cốc Xá, sở chỉ huy, kho, quân y, bãi tập, trận địa pháo, cầu tạm: minh hoạ.
