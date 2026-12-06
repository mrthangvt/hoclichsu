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

## V0.6 (anh Thắng 06/12, 2 góp ý)

- **Quân Pháp dùng chung súng với bộ đội**: `nhan_vat/doi_sung_phap.py <vào.nvz> <ra.nvz> [DOI]` — mẫu lính Pháp cũ (V0.3) không còn .glb gốc nên thay súng thẳng trong .nvz:
  480 đỉnh cuối (súng trường `sung_truong_phap.json`, uv.y = 32/576) → mỗi khung tìm phép quay + tỉ lệ + dời (Umeyama, sai khớp 0,7 mm) rồi đặt MAT-49 báng kéo (`sung_mat49_bang.json`) bằng đúng phép đó,
  dời lên `DOI` 0,04 m theo nòng (báng MAT-49 dài hơn 8 cm, không đâm vào vai lúc tì vai). Súng cất (tù binh tay trên đầu) giữ thu về một điểm.
- **Bác Hồ lên thăm bộ đội** (C04-04 Trung bao quát, C04-04.2 Trung cận Bác — 304,8–310,1 s, câu "Chủ tịch Hồ Chí Minh cũng ra mặt trận… động viên bộ đội"):
  - Mẫu `units/bac-ho.nvz` từ `_KHO-CHUNG/nhan-vat-mpfb/bac-ho-1950/BacHo_1950.fbx` (bản v3 anh dựng, cùng khung Mixamo với bộ đội):
    `tay_mixamo.py BacHo_1950.fbx cam mx_cam.glb` → `TAY_CUNG=1 khop_rig.py linh_balo.raw.glb Rig_QDND_V2 QDND_V2_Nguoi mx_cam.glb bac_cam.glb`
    → `chuyen_dong_tac.py bac_cam.glb bac_dt.glb <fbx> "dung=Standing Idle.fbx:tc:pp" "vay=Waving.fbx:tc"`
    → `nhan_vat/them_noi_chuyen.py bac_dt.glb bac_dt2.glb` (dựng đứng động tác Mixamo bản "with skin" bị nằm ngửa; thêm 'noi': kho chưa có Mixamo Talking nên dựng tay trên nền Standing Idle — tay phải co trước bụng-ngực nhịp theo lời, đầu gật nhẹ)
    → `KHONG_SUNG=1 nuong_nvz.py bac_dt2.glb bac-ho.nvz bac-ho.jpg 6000 1.68 dung=dung:8 noi=noi:12 vay=vay:8`.
  - Bãi tập hợp `BT` (rieng.js): chỗ ít dốc nhất cách đài quan sát Nà Lạn ~80 m (MINH HOẠ); bộ đội 4 hàng × 9 nhìn lên Bác, Bác đứng trên dốc 6,5 m trước hàng đầu, hai cán bộ hai bên;
    quanh bãi: 13 tháp đá tai mèo 22–48 m, 10 khối vừa, 16 tảng nhỏ (lưới dựng theo nhiễu, vách gần đứng, rêu ở chân và hốc), cỏ tranh thành khóm, rừng chung mọc ngoài vùng trống.
  - Sang C04-05 (ống nhòm) Bác đứng ở đài quan sát nhìn về Đông Khê; ghim tên "Chủ tịch Hồ Chí Minh" trong cảnh thăm.

## V0.5 (anh Thắng 06/12, 9 góp ý)

- Giữ mẫu lính Pháp cũ (units/linh-phap*.nvz của V0.3); công cụ lính Pháp MPFB (`nuong_v03.sh ph|phx`) để dành.
- Ghim tên tướng lĩnh Pháp theo người đi đầu binh đoàn (`TPH` trong rieng.js): Le Page (C07 trên Đường số 4, C08 Cốc Xá), Charton (C07 đường mòn Quang Liệt, C09 điểm cao 477).
- C01-01 (và các cú con .2 .3 .4): một đường bay theo thời gian phim, độ cao cố định trên đỉnh cao nhất dọc tuyến + 230 m, hướng theo dây cung 900 m.
- Âm thanh: `audio/oto.mp3` (động cơ xe tải, tiengdong.com) thay tiếng 'oto' tổng hợp; GMC, Jeep đang chạy gần máy thì có tiếng.
- Ghế xe: đo bằng tia chiếu đứng — GMC mặt đệm cabin 1,28 m (`GHE_GMC`), Jeep 0,71 m.
- Bỏ cầu tạm giữa đường dân công; tổ công binh đứng lề (`P.cauBen`).
- Xe đạp thồ: tách hai bánh khỏi lưới khi tải (`xdbT`, `xdbS`), quay theo quãng đường (`DV.banh`).
- Dân công: `sua_dan_cong_nvz.py` dời hòm đạn động tác 'vac' sang vai phải (lưới gốc không còn — sửa thẳng khối vị trí .nvz); đòn cáng `CANG_Y` 0,9 m ngang tầm tay.
- Pháo: `DAU_NONG.sonphao75` (0; 1,5; 1,95) — mẫu kho không có nút đầu nòng, trước lửa khói hiện cách xa nòng 5 m, cao 2 m.
- Bộ đội chạy, xung phong: `SUNG_DANG chay:hong,xung:hong` (báng kẹp nách phải `HONG_HA` 0,22 m dưới vai, mũi hướng trước hơi ngẩng, tay trái đỡ ống nòng).

## V0.4 (anh Thắng 05/12, 13 góp ý + 3 ảnh mẫu thế ngắm bắn)

- **Thế tì vai** (`nuong_nvz.py`, `SUNG_DANG=ngam:tivai,ban:tivai,quy:tivai`): báng đặt vào hõm vai phải (`SUNG_BANG` hệ súng), tay phải nắm tay cầm (IK + xoay cổ tay `_nam_vao`), tay trái duỗi ôm ống bọc nòng (`SUNG_OP`, `SUNG_CAN_OP`), cổ nghiêng ≤ 12° áp má vào báng; hướng súng lấy theo động tác gốc, thân xoay nghiêng ≤ 37°. Súng `sung_mat49_bang.json` (MAT-49 báng thép kéo dài). Soát 4 góc: `SOI_VONG=1 soi_nuong.py`.
- **Lính Pháp mẫu ĐBP 1954** (LinhPhap_DBP1954.glb anh vẽ): `chuan_bi_phap.py` (atlas 2048, một lưới) → `tay_mixamo.py cam|nam` (trục gập ngón chung, chạy được cả khung MPFB) → `TAY_CUNG=1 khop_rig.py` → `nuong_v03.sh ph|phx`. Lưới MPFB có thân trần dưới áo và bàn tay ~6.300 mặt: `AN_DA` bỏ da bị áo che, `TAY_TRI=1200` giảm riêng bàn tay (không thì giảm lưới làm thân thành gai). Tù binh: `TAY_DAU=tubinh,ngoitb` (IK hai bàn tay đặt trên mũ).
- **Kéo pháo**: `keo=DiKhom_TaiCho` (đi khom, `NHIP keo:0.45` = TOC_KEO), dây kéo `DAY_KEO` trong rieng.js.
- **Cảnh**: cây 3 tầng (`props/cay`), đường đất `duongDat` (`props/duong` atlas), giao thông hào khoét stencil `haoKhoet` + bao cát `props/bao-cat` (pool gần máy), lô cốt 6 lớp bao cát, đồn `nhaDai` mái đúng chiều, `timPhang` + lều bạt sở chỉ huy, ghim tướng lĩnh (C02–C04), `raKhoiDuong` cho kho / trạm quân y / bãi tập, xe đạp thồ `props/xe-dap`.

## V0.3 (anh Thắng 05/12): bộ đội mới, sửa triệt để bàn tay, không chui vào công sự
- **Nhân vật**: bộ đội ĐBP 1954 anh Thắng gắn xương Mixamo (`_KHO-CHUNG/nhan-vat-mpfb/bodoidienbien.fbx`; áo trấn thủ, mũ nan, dép cao su — cùng mẫu sa bàn ĐBP PR 129). Thứ tự (`nhan_vat/nuong_v03.sh` ghi đủ lệnh):
  1. `tay_mixamo.py bodoidienbien.fbx cam|nam mx_*.glb` — đặt dáng bàn tay trên khung Mixamo ĐỦ 5 NGÓN trước khi gộp vào khung `Rig_QDND_V2` (khung này chỉ có ngón trỏ): bốn ngón khép (hết xoè), ngón cái CCD tới đích (hết chĩa ra). `cam` = nắm quanh ống (báng súng, băng đạn), `nam` = nắm kín. Bản `cam` có thêm **mốc cầm** (tâm lỗ nắm + trục lỗ nắm, mỗi tay).
  2. `TAY_CUNG=1 tools/nhan_vat_mpfb/khop_rig.py linh_balo_raw.glb Rig_QDND_V2 QDND_V2_Nguoi mx_*.glb bd_*.glb`.
  3. Động tác: `ghep_anim.mjs` chép 15 động tác Shooter Pack của `dien-bien-phu/models/dongtac_moi.glb` vào khung `linh_balo` (theo tên nút), `tao_ngoi.py` thêm NgoiGhe, LaiXe.
  4. `nuong_v03.sh bd|bdx` → `units/linh-bd50*.nvz` (biến mới của `nhan_vat_lai/nuong_nvz.py`, không đổi hành vi gói khác):
     - `TAY_B` = bản `nam`: mỗi khung, tay nào **không nắm súng** đổi sang dáng nắm kín (ghép đỉnh hai bản theo UV + gần nhất, độ lệch quay theo xương bàn tay); `TAY_DANG=ten:cn` để ép tay.
     - Mốc cầm: **súng nằm trong lỗ nắm tay phải** (nòng theo hướng ngắm, xoay quanh nòng cho báng trùng trục lỗ nắm; bàn tay động tác gốc lật quá thì xoay cổ tay cho khớp súng, giới hạn 55° — `CO_TAY_MAX`).
     - `TAY_TRAI_IK=1`: tay trái IK hai đoạn (như `ik2` của ĐBP) cho tâm lỗ nắm vào băng đạn MAT-49 (`SUNG_MAG_L`), trục lỗ nắm dọc băng đạn.
     - `GIU_TAY`: bàn tay ít bị giảm lưới; `NHIP=di:1.0,chay:3.3,xung:3.3`: phát nhanh/chậm cho nhịp bước khớp `TOC_DI`, `TOC_CHAY` (chân không trượt); `SUNG_LUNG=0.12` súng khoác áp lưng (mẫu mới không ba lô).
  - Động tác: chạy, xung phong = ChayToi (súng ngang hông, hai tay nắm); đi khom = KhomDiMoi, nhảy = NhayQuaHao (Shooter Pack); ngồi, ngồi xe, lái, kéo, đẩy, ném lựu đạn: súng khoác lưng, hai tay nắm kín.
  - Soát: `nhan_vat/soi_nuong.py` (toàn thân + cận hai tay, Cycles, từ tệp `XEM=…` của nuong_nvz), `soi_tay_nuong.py` (4 góc quanh một bàn tay), `nhan_vat_lai/soi_nvz.py` (three.js). Hai mẫu đã ghi sổ `nhan_vat_chuan.json`.
- **Không chui vào công sự** (`rieng.js`, trước `tuongBao`): lô cốt, nhà dài đăng ký hộp xoay (`vcHop`) → người bị đẩy ra mép + 0,35 m; tường bao cát (`vcBao`) → dò mặt bao dưới chân, người bước qua đứng trên mặt bao. Áp trong bọc `dongDat` cho mọi người đứng gần đất (người trên xe giữ nguyên).
- Lưu ý: `rieng_tu_bg.py` không còn dựng lại được (rieng.js Bình Giã đã đổi) → sửa `rieng.js` trực tiếp.
