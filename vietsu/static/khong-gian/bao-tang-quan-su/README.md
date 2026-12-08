# Bảo tàng Quân sự 3D (V2.1, 08/12/2026)

## V2.1 (08/12/2026)
- **Thu/thả càng khi bay thử** máy bay tiêm kích, cường kích (MiG-17, MiG-21, F-4E, A-37B, A-4C; cờ `cang: true` trong `BAY_TS`). Vừa cất cánh càng đang thả rồi cụp dần (~2,4 s); bay thấp dưới 40 m tự thả, lên trên 55 m tự thu; phím **G** hoặc nút **⚙ Càng** đổi tay. HUD hiện "Càng: thu/thả".
- Mẫu kho gộp thanh càng, nắp càng vào lưới thân, nên `tachCang()` tách lúc chạy: mảnh lưới liền nhỏ (rộng ≤ 0,6 m, dài ≤ 1,6 m, cao ≤ 2,6 m) đứng sát bánh `banh_*` và chạm gần trục bánh được gom cùng bánh vào khớp `khop_cang_<mui|trai|phai>` ở đỉnh thanh càng. Càng chính gập vào phía thân, càng mũi gập về sau; gập hết thì ẩn (mẫu kho chưa có hốc càng). Chỉ áp dụng cho bản sao lúc bay, hiện vật đứng trong bảo tàng giữ nguyên.


## V2.0 (01/12/2026)
- **10 khí tài trận Vạn Tường 1965** (mẫu Blender mới trong `_KHO-CHUNG/khi-tai`, chiến dịch `van-tuong-1965` → sa bàn Vạn Tường): cường kích **A-4C Skyhawk** (sân máy bay, bay thử, 4 bom), trực thăng vũ trang **UH-1B** (XM16) và trực thăng vận tải **UH-34D Seahorse** (bay thử), xe lội nước **LVTP-5** (bệ bên bờ hồ, mũi ra nước), pháo tự hành **M50A1 Ontos** (cuối hàng khu 1), **cối 82 mm Kiểu 53** và **cối 60 mm Kiểu 31** của Quân giải phóng (cuối hàng khu 2, không lái thử), xuồng đổ bộ **LCVP** (đậu cạnh cầu tàu), tàu khu trục **USS Orleck DD-886** và tàu vận tải tấn công **USS Bayfield APA-33** (neo phía Bắc hồ, ngoài vùng thủy chiến, có chỗ đứng xem trên bờ `dung_xem`). LVTP-5, Ontos lái thử kiểu xích.
- Phe "Quân giải phóng miền Nam Việt Nam" tô màu phe ta (thẻ trong bảo tàng và danh mục trang chính).
- **Giọng giới thiệu Vbee** (Trường Thắng Documentary) cho 10 khí tài mới, lời đọc phiên âm sẵn ở `vietsu/tools/sa_ban/bao_tang_quan_su/loi_doc_van_tuong_1965.txt` (tiêu đề trên Vbee `btqs <mã>`); cùng 4 giọng tàu thuyền tạo 30/11.
- 01/12 (trưa): đưa vào `audio/gioi-thieu/` 12 giọng (a4c, uh1b, uh34d, ontos, coi82, coi60, dd886, apa33 và 4 tàu thuyền `tau_lien_quan`, `dai_thuyen_ts`, `thuyen_ts`, `thuyen_xiem`). Bổ sung `lvtp5`, `lcvp` cùng ngày → đủ giọng cho cả 42 hiện vật.
- **Ảnh đại diện xoay 360°** cho thẻ khí tài ở danh mục trang chính (`v65.js`/`v65.css`): `img/xoay/<mã>.webp` (ảnh tĩnh 1–7 KB, tải ngay) + `img/xoay/<mã>-360.webp` (dải 24 khung, 35–115 KB, chỉ tải khi rê chuột vào thẻ trên máy tính, hoặc khi thẻ hiện trên màn hình ở điện thoại/iPad; "giảm chuyển động" thì đứng yên). Dựng lại bằng `python3 vietsu/tools/sa_ban/bao_tang_quan_su/anh_xoay/chup_anh_xoay.py [mã…]` mỗi khi thêm/sửa mẫu.


## V1.9 (30/11/2026 khuya)
- **Khu 5 · Phòng không – Tên lửa** (khối phía Tây khu 1, lát gạch): tổ hợp tên lửa S-75 (bệ SM-63 + V-750) trong ụ đất vành khuyên (cửa mở về đường x = −40, chỗ đứng xem đặt sẵn `dung_xem`), xe ra-đa P-15 trên ZIL-157 (ăng-ten quay ~6 vòng/phút), xe chở – nạp tên lửa ZIL-131. Lái thử được P-15, ZIL-131.
- **ZiS-150** thêm vào cuối hàng khu 2.
- Mẫu lấy từ `_KHO-CHUNG/khi-tai` (`tenlua-S-75`, `Xe RaDa`, `xecho-tenlua-Xe ZIL-131 `, `Xetai-ZiS-150`); giọng giới thiệu Vbee "Trường Thắng Documentary" chủ dự án đã tạo (`gioi-thieu_<mã>.mp3`), nén mono 56 kb/s vào `audio/gioi-thieu/`.
- Giọng 4 tàu thuyền (cùng giọng, tạo trên Vbee 30/11 với tiêu đề `btqs <mã>`): đặt vào `audio/gioi-thieu/<mã>.mp3` khi có tệp (`tau_lien_quan`, `dai_thuyen_ts`, `thuyen_ts`, `thuyen_xiem`); chưa có tệp thì trang đọc tạm bằng giọng trình duyệt.

## V1.8 (30/11/2026 tối)
- **Một lớp nền**: cỏ, nền lát gạch, đường nhựa, vạch sơn, sàn cầu tàu, mặt thao trường đều nằm đúng cao độ mặt đất (cách nhau 4–12 mm, phân lớp bằng `polygonOffset`) — bánh xe, chân người không còn bị lấp. Thao trường: mặt đất đúng bằng `hDat`, xe Jeep bám đồi gò, nghiêng theo dốc (`datTrenDat`). Không xuống xe trong thao trường.
- **Đường đồng cấp**: mọi tuyến rộng 7 m (`W_DUONG`), kẻ vạch mép + vạch tim; ngã ba, ngã tư có vạch qua đường + vạch dừng. Trục z = −140 chạy thẳng từ cổng thao trường (có cổng "THAO TRƯỜNG", `SAN.zp` = −140) qua khuôn viên ra cầu tàu. Khách và xe chung mạng đường (khách đi bên phải).
- **Nền lát gạch liền khối** (`LAT`, `latNen`): sân cổng + khu 1, 2 từ đường x = −40 tới x = 40; sân máy bay lát kín từ vành đai Tây tới vành đai Đông, chia băng theo đường ngang. Bỏ các ô sân riêng nổi trên cỏ.
- **Cầu tàu**: ván lát ngang cầu (rộng 25 cm, có khe, đinh).
- **Bầu trời**: shader mây trôi (fbm) + đĩa mặt trời và quầng nắng, đúng hướng đèn nắng; ánh phản chiếu môi trường lấy từ bầu trời mới.
- **Âm lượng** (nút 🔊): âm thanh hiệu ứng, lời giới thiệu, tắt hết — nhớ trên máy (`btqs-am`). **⏻ Thoát**: dừng âm thanh, dừng vẽ; khi nhúng trong Học Lịch Sử, trang ngoài (`v65.js`) đóng khung bảo tàng và về trang chính.
- **Lên xe tại chỗ**: xe Jeep đỗ ngay chỗ người đang đứng (ghế lái trùng chỗ đứng), xuống xe ngay cạnh xe — không còn dịch chuyển ra đường gần nhất.
- **Điện thoại, máy tính bảng**: bỏ ô tiêu đề / báo vị trí (dải đen trống khi nhúng), sơ đồ và danh mục dời lên.
- Sửa lỗi V1.7: cột đèn trục chính bị mất (chú thích `//` nuốt mã).

## V1.7 (30/11/2026)
- **Khí tài dựng lại**: 11 mẫu máy bay/trực thăng (A-37B, AC-119K, B-52D, C-130A, C-47, CH-46, CH-47A, F-4E, MiG-17, MiG-21, UH-1H) chép lại từ `_KHO-CHUNG/khi-tai` bản 30/11 (chi tiết hơn, cùng tên nút). Xe, pháo không đổi so với kho.
- **Bỏ mái che** khu 1, 2: khí tài bày ngoài trời trên sân bê tông, cột đèn chạy suốt trục chính.
- **Đường giữa hai hàng khí tài** (z 28 … −92): nhựa rộng 8 m kín tới mép sân (không còn dải cỏ), kẻ vạch mép + vạch tim đứt như đường xe (`DUONG[].son`).
- **Cổng**: lối nhựa dừng đúng mép ngoài chân cổng (z = 59,1), sân cổng kéo tới mép; người chơi xuất phát ngay trong cổng.
- **Khách đi bên phải** lối đi (lệch 1,45 m theo chiều đi, `lechPhai`), chừa nửa trái cho xe.
- **Âm thanh**: trước đây chỉ nạp 5 tệp nên tiếng máy bay, bom rơi, bom nổ không phát. Nay nạp đủ; tiếng máy riêng từng loại (tổng hợp, lặp liền mạch): `phanluc` (phản lực), `canhquat` (cánh quạt pít-tông/tua-bin cánh quạt), `tructhang` (UH-1, 2 lá ~10,8 lần đập/giây), `tructhang2` (CH-46/47 hai quạt). Lên giọng theo ga, ở buồng lái nghe đục (lọc thấp). Bom rơi: còi rít trầm dần đúng thời gian rơi; bom nổ `bomlon` (ghép tiếng nổ thật + tiếng ục trầm + vọng), âm tới trễ theo khoảng cách (340 m/s), xa thì nhỏ và đục, gần thì rung máy quay; có sóng xung kích, bom rơi xuống hồ thành cột nước.
- **Khu 4 · Tàu thuyền chiến** (hồ phía Tây, x −505 … −128): mặt nước phản chiếu trời, bờ kè đá, cầu tàu gỗ z = −140, phao tiêu đỏ – trắng ở x = −214 (ranh vùng tập trận), cây ven hồ, tiếng sóng khi đứng gần. Hiện vật nổi (`nuoc: true`, `moc` = mớn nước, `buom` = tệp buồm rời):
  - Tàu guồng liên quân Pháp – Tây Ban Nha 1858 (`tau_lien_quan.glb`, xuất từ `_KHO-CHUNG/khi-tai/Tauhoinuoc-lienquan/tau_lien_quan_buom_mo.blend`, 27 438 tam giác, 213 KB).
  - Đại thuyền chiến Tây Sơn, thuyền nhẹ Tây Sơn, thuyền chiến Xiêm (mẫu sa bàn Rạch Gầm – Xoài Mút).
- **Thủy chiến** (nút "⚓ Lái thử · thủy chiến"): W/S ga (tăng giảm dần), A/D bánh lái; quay máy quay sang mạn trái/phải để ngắm (vòng đỏ = điểm rơi, xanh khi trúng), ngẩng lên bắn xa; Space / bấm chuột / 🔥 bắn loạt pháo mạn (mỗi mạn nạp riêng), thuyền nhẹ bắn pháo mũi; H: còi tàu (tàu liên quân). Tàu địch vòng quanh, quay mạn bắn trả; đánh chìm 4 chiếc (mỗi lúc 2) theo 3 độ khó. Đối thủ: Tây Sơn ↔ Xiêm; tàu liên quân tập trận với thuyền chiến (giả định). Thông số trò chơi ở `THUY_TS`.
- Sơ đồ nhỏ rộng hơn (300 × 172) để có cả hồ; khi thủy chiến hiện vị trí các tàu.

Trang độc lập three.js 0.160, mở tại `/khong-gian/bao-tang-quan-su/`; nhúng trong website qua menu **Bảo tàng quân sự** (`static/v65.js`).

## Tham quan
- Chọn một người dân trong kho nhân vật (anh Nam áo sơ mi, chị Lan áo váy, cô Mai áo dài — mẫu `dan_*.glb` và động tác `clips_dan.json` dùng chung với sa bàn Thành cổ Quảng Trị, đường dẫn `../thanh-co-quang-tri/`).
- Đi: W A S D / mũi tên (Shift hoặc nút "Đi nhanh" để đi nhanh), kéo chuột để nhìn quanh; bấm mặt đất hoặc hiện vật để đi tới; điện thoại dùng cần gạt.
- Đến gần hiện vật: hiện "Đang xem…" → thẻ giới thiệu (loại, nguồn gốc, kích thước theo mô hình, mô tả, các chiến dịch đã sử dụng + đường vào sa bàn 3D nếu có). "Ngắm quanh" xoay máy quay quanh hiện vật.
- **Đi xe Jeep** (V1.1): nút "🚙 Đi xe Jeep" — người tham quan ngồi ghế lái chiếc Jeep Willys MB của kho (động tác DanNgoi); W/S ga – lùi, A/D đánh lái (điện thoại: cần gạt), "Chạy nhanh" tới 10 m/s; bấm mặt đất/hiện vật hoặc Tự tham quan thì xe tự lái theo lối đi. "🚶 Xuống xe" đặt người cạnh xe.
- **Đường xe riêng** (V1.2): xe chạy trên đường nhựa (vành đai x = ±100, hai đường ngoài nhà trưng bày x = ±40, ba đường ngang z = −100, −195, −314, nhánh vào thao trường); khách đi bộ chỉ đi lối gạch. Hai vạch qua đường (trục chính × z = −100, lối vào khu 4 × x = −40): khách đứng chờ khi Jeep tới gần, Jeep tự phanh khi có người phía trước. Lên xe ở điểm đường nhựa gần nhất (bãi xe cạnh cổng).
- **Lái thử – bắn thử** (V1.2): nút trên thẻ hiện vật khu 1, 2 → thao trường phía Đông (x 128–266). Xe xích quay tại chỗ, xích chạy (khoá hình chay1/chay2), bánh quay; xe bánh lốp đánh lái; pháo M-46 chỉ xoay hướng. Tháp pháo/nòng ngắm theo máy quay, vòng đỏ = điểm rơi dự kiến (xanh khi trúng bia). Bắn pháo: Space / bấm chuột / nút 🔥; súng máy: giữ E / nút. 8 mục tiêu (bia, xác xe) đổ khi trúng rồi dựng lại, đếm số phát trúng.
- **Âm thanh** (V1.2): `audio/sfx/` cắt từ `_KHO-CHUNG/nhac-nen` (tiengdong.com): tiếng xe tăng chạy (vòng lặp, cao độ theo tốc độ; xe bánh lốp phát cao hơn), pháo, súng máy, nổ, trúng mục tiêu. Nhạc nền nhỏ lại khi máy nổ.
- **Đổi nhân vật** ngay trong bảo tàng (nút "👤 Nhân vật"), kể cả khi đang ngồi xe.
- **Ngắm quanh trên điện thoại** tự ẩn thẻ thông tin, thay bằng dải nút nhỏ (ⓘ Thông tin / ✕).
- **Nút ⓘ Ghi chú**: mô hình phục dựng theo bản vẽ, tư liệu chia sẻ công khai, có thể thiếu sót chi tiết — mong người học sử góp ý.
- Bản Artifact: `python3 vietsu/tools/sa_ban/bao_tang_quan_su/dong_goi_artifact.py` → `dist_artifact_btqs/` → publish_files vào artifact `004418ec-ab7b-4527-bc0f-5bdbd4bc6ba3` (V1.7, https://claude.ai/artifact/12uVwGgAnRvM2rAYjQ3vDx).
- "Tự tham quan": nhân vật tự đi lần lượt qua từng hiện vật, dừng đọc thẻ. Đường đi theo lối gạch (đồ thị nút, Dijkstra); đường xa hơn 90 m thì chuyển cảnh tới gần rồi đi bộ nốt.
- 5–10 khách tham quan khác tự đi xem các hiện vật.
- Nhạc nền: 6 bài trong thư mục "Nhạc vui vẻ đồng quê" (Epidemic Sound) nén mono 64 kbps ở `audio/nhac-1…6.mp3`, phát ngẫu nhiên nối tiếp; nút 🎵 bật/tắt (nhớ lựa chọn), ⏭ đổi bài.
- Tham số: `?hv=<mã>` mở thẳng một hiện vật; `?nhung=1` khi nhúng (ẩn tiêu đề trùng). Trang ngoài gửi `postMessage({btqs:'chon', ma})` để đưa nhân vật tới hiện vật.

## Khu trưng bày (data/hien-vat.json)
| Khu | Nội dung |
|---|---|
| 1 · Xe tăng – thiết giáp | T-54B, PT-76B, K-63, M48A3, M41A3, M113A1, M24 — sân bê tông bên Tây (V1.7 bỏ mái che) |
| 2 · Pháo binh – xe vận tải | M-46 130 mm, ATS-59, ZIL-157, M35A2, GMC CCKW-353, Jeep Willys MB — sân bên Đông |
| 3 · Máy bay – trực thăng | MiG-17F, MiG-21MF, F-4E, A-37B, UH-1H, CH-46, CH-47A, C-47, AC-119K, C-130A, B-52D — sân ngoài trời |
| 4 · Tàu thuyền chiến | hồ phía Tây + cầu tàu: tàu guồng liên quân 1858, đại thuyền + thuyền nhẹ Tây Sơn, thuyền chiến Xiêm (1785); lái thử, thủy chiến |

Thêm hiện vật / khu mới: chép GLB (đã nén meshopt + webp, +Y lên, mũi +Z, gốc chạm đất) vào `models/<ma>.glb`, thêm một mục trong `hien_vat` (x, z, yaw độ, `be:false` nếu đặt thẳng trên sân). Thẻ, nhãn, sơ đồ, danh mục, trang mục trên website tự cập nhật.

## Nguồn mô hình
`_KHO-CHUNG/khi-tai/*/<ma>.glb` (bản đã nén) — 24 mẫu, tổng 10,9 MB, nạp dần (4 mẫu gần cổng trước khi vào, phần còn lại hai luồng song song). Số hiệu, cờ, phù hiệu chưa dán (mẫu kho để trống).

## Việc còn lại
- Thông tin hiện vật viết theo tư liệu phổ thông, cần chủ dự án duyệt lại; mô hình đang ở mức v0–v1 của kho.
- Khu 4 tàu thuyền chiến: cần mẫu thuyền (Bạch Đằng, Rạch Gầm, Như Nguyệt có sẵn thuyền trong gói sa bàn).
- Chưa đo fps trên điện thoại thật.

## V1.3 (29/11/2026)
- **8 nhân vật** nướng sẵn trong `nv/*.glb` (lưới + 4 động tác dung/di/chi/ngoi) bằng `vietsu/tools/sa_ban/bao_tang_quan_su/bake_khach.py`: Anh Nam (sơ mi hoa), Anh Tư (sơ mi sơ vin SG), Anh bộ đội, Chú Sáu (bà ba Nam Bộ), Chị Lan, Cô Mai (áo dài trắng), Chị Hoa (áo dài SG), Anh lính trẻ. Trước khi chuyển động tác, chuỗi tay của lưới được xoay về tư thế nghỉ T-pose của bộ động tác Mixamo (lưới A-pose chuyển thẳng sẽ bị tay quặt ra sau lưng).
- Đứng đọc thẻ hiện vật → động tác chỉ tay vào khí tài. Dáng ngồi Jeep sửa lại (ghế cao đúng, tay cầm vô lăng).
- Thao trường: xe tăng địch (M48A3, M41A3, PT-76) chạy tuần tra, trúng đạn thì nổ, cháy đen, tháp pháo bật.
- **Bay thử** cả 11 máy bay/trực thăng: tiêm kích bắn súng mũi, A-37/F-4/B-52 thả bom (B-52 thả loạt), AC-119K/UH-1 súng mạn; tiếng động cơ, bom rơi, bom nổ, hố bom.
- **Góc nhìn thứ nhất** (nút 👁 / phím V): đi bộ (hai bàn tay đánh theo bước), Jeep (ghế lái), xe tăng (kính tiềm vọng + thước ngắm), xe tải (cabin), máy bay (buồng lái: thang độ nghiêng, đồng hồ tốc độ / độ cao / ga).
- Cây lá đong đưa theo gió (shader).

## V1.4 (29/11/2026)
- **Đôi tay góc nhìn thứ nhất** là ảnh thật tách nền (`img/tay-trai.webp`, `img/tay-phai.webp`): đi bộ thì đánh theo bước; lái Jeep thì hai tay nắm hai bên vành vô lăng (tư thế 10 giờ – 2 giờ), vị trí lấy từ vô lăng 3D chiếu lên màn hình, xoay theo góc lái.
- **Dáng lái Jeep**: động tác `lai` (Driving, Mixamo) và `coi` (Honking Horn) nướng cho cả 8 nhân vật; chân lấy theo dáng ngồi ghế; phần chân thò dưới sàn xe (y < 0,52) được cắt bằng mặt phẳng cắt riêng cho người lái. Nút 📯 / phím H bấm còi. Tệp động tác nằm ở `vietsu/tools/sa_ban/bao_tang_quan_su/dong_tac/`.
- **Thao trường mở rộng** x 128–430, z −322–30, có 34 gò đất (`hDat`), xe bám mặt đất và nghiêng theo dốc, lên dốc chậm lại. Người đi bộ không vào thao trường. Xe không đi xuyên qua nhau (mỗi xe 3 vòng tròn va chạm).
- **Trận đánh xe tăng** khi lái thử khí tài có vũ khí: 10 xe tăng địch (phe đối lập), mỗi lúc 3–4 chiếc, tìm chỗ quanh xe ta, quay tháp pháo và bắn trả; giáp xe ta 100 %, trúng pháo −17…25 %. Phe ta còn gặp 1–2 xe Jeep địch (lính lái + 2 lính đứng bắn M16, `nv/linh-vnch*.glb`). Bản đồ nhỏ đổi sang bản đồ thao trường (đồi gò, xe địch đỏ, Jeep cam). Diệt đủ 10 xe = hoàn thành (lưu `localStorage btqs-xong`), có nút chơi lại.

## V1.5 (29/11/2026)
- **Điện thoại**: ảnh vân của khí tài, nhân vật được thu nhỏ khi nạp (điện thoại 512 px, ảnh phụ 256 px; máy tính tối đa 1024 px) — trước đó ~600 MB bộ nhớ đồ hoạ làm điện thoại tràn bộ nhớ, trang tự tải lại và mô hình đen. Tỉ lệ điểm ảnh điện thoại 1,25; báo lỗi khi mất ngữ cảnh WebGL.
- **Trận đánh**: chọn độ khó Dễ / Trung bình / Khó (`DO_KHO`: độ toả đạn, nạp đạn, sát thương, tốc độ xe địch); 5 xe tăng, mỗi lúc 2 chiếc + 1 Jeep. Xe bọc thép chở quân (M113, K-63) chỉ đấu 5 xe Jeep (mỗi lúc 2). Nhãn tên nổi trên đầu mỗi xe địch. Kíp Jeep theo phe đối lập (lính VNCH M16 hoặc bộ đội AK — `nv/linh-qdnd-ban.glb`).
- **Thao trường nhẹ hơn**: vào thao trường thì ẩn toàn bộ khuôn viên bảo tàng, dừng cập nhật khách tham quan; nhạc nền tạm dừng khi lái thử / bay thử (chỉ còn tiếng hiệu ứng).
- **Giao diện**: thẻ hiện vật hiện giữa màn hình, chữ to hơn (ngắm quanh thì ẩn thẻ); thanh nút đầu trang vuốt ngang được trên điện thoại; HUD trận đánh trên điện thoại nằm góc trên trái, hiện đủ.

## V1.6 (29/11/2026)
- **Đường nhựa toàn bộ** (`dungMangDuong`): lối đi bộ và đường xe đều đổ nhựa, dựng thành một khối từ đồ thị đường; góc cua bo cong (vành khuyên đồng tâm, bán kính trong 6 m), ngã ba/ngã tư có cung lượn góc; vạch mép liền + vạch tim đứt 3 m/3 m trên đường xe (cong theo góc cua); vạch qua đường ngựa vằn + vạch dừng ở 3 điểm lối bộ cắt đường xe (0,−100), (0,−195), (−40,40); bãi xe có vạch ô đỗ.
- **Cây**: bớt một nửa (130 cây máy tính / 60 điện thoại), dùng 6 mẫu cây 3D của sa bàn Điện Biên Phủ (`models/cay.glb`, từ `DBP_3D/web_raw/cay_mau.glb`), tán lá có pháp tuyến hướng ra từ tâm tán + màu xanh biến thiên, lay theo gió.
- **Âm thanh**: bỏ nhạc nền (đã xoá `audio/nhac-*.mp3`); tiếng bước chân tổng hợp bằng WebAudio theo nhịp bước (chạy thì nặng hơn).
- **Tốc độ đi**: mặc định *Đi nhanh* (2,5 m/s); nút đổi vòng *Đi chậm* 1,4 → *Đi nhanh* 2,5 → *Chạy* 4,4 m/s; giữ Shift nhanh thêm một bậc.
- **Giọng đọc giới thiệu**: mở thẻ hiện vật là tự đọc `audio/gioi-thieu/<mã>.mp3` (nút 🔊 / ⏸); chưa có tệp thì đọc tạm bằng giọng tiếng Việt của trình duyệt (nếu có). Tạo mp3 bằng giọng riêng trên Vbee: `vietsu/tools/sa_ban/bao_tang_quan_su/tao_voice_vbee.py` (`--giong` xem mã giọng, `--tao` tạo hàng loạt qua API, `--kich-ban` xuất văn bản để dán tay vào studio.vbee.vn).

## V1.6.1 (29/11/2026)
- **Giọng đọc thật**: 24 tệp `audio/gioi-thieu/<mã>.mp3` đọc bằng giọng "Trường Thắng Documentary" (Vbee, giọng nhân bản của chủ dự án), nội dung đúng hàm `vanBanDoc()`; nén mono 56 kbps (~4,4 MB tổng).
- **Mẫu mới**: A-37B Dragonfly và C-47 Dakota làm lại từ kho (`_KHO-CHUNG/khi-tai/maybay-A37`, `maybay-C47-dakota`, có ảnh bề mặt WebP). C-47 càng đuôi: khi bay thử, `than.rotation.x = 0` (tư thế bay).
- **Xe tăng chạm đất**: hộp bao hiện vật tính chính xác theo đỉnh (`Box3.setFromObject(md, true)`); hộp bao nhanh cộng biên độ khoá hình của xích làm xe bị nâng ~0,35 m.

