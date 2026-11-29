# Bảo tàng Quân sự 3D (V1.6, 29/11/2026)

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
- Bản Artifact: `python3 vietsu/tools/sa_ban/bao_tang_quan_su/dong_goi_artifact.py` → `dist_artifact_btqs/` → publish_files vào artifact `6b442046-c882-4a6d-a380-0ae30bbe2fc6`.
- "Tự tham quan": nhân vật tự đi lần lượt qua từng hiện vật, dừng đọc thẻ. Đường đi theo lối gạch (đồ thị nút, Dijkstra); đường xa hơn 90 m thì chuyển cảnh tới gần rồi đi bộ nốt.
- 5–10 khách tham quan khác tự đi xem các hiện vật.
- Nhạc nền: 6 bài trong thư mục "Nhạc vui vẻ đồng quê" (Epidemic Sound) nén mono 64 kbps ở `audio/nhac-1…6.mp3`, phát ngẫu nhiên nối tiếp; nút 🎵 bật/tắt (nhớ lựa chọn), ⏭ đổi bài.
- Tham số: `?hv=<mã>` mở thẳng một hiện vật; `?nhung=1` khi nhúng (ẩn tiêu đề trùng). Trang ngoài gửi `postMessage({btqs:'chon', ma})` để đưa nhân vật tới hiện vật.

## Khu trưng bày (data/hien-vat.json)
| Khu | Nội dung |
|---|---|
| 1 · Xe tăng – thiết giáp | T-54B, PT-76B, K-63, M48A3, M41A3, M113A1, M24 — nhà trưng bày mái tôn bên Tây |
| 2 · Pháo binh – xe vận tải | M-46 130 mm, ATS-59, ZIL-157, M35A2, GMC CCKW-353, Jeep Willys MB — nhà bên Đông |
| 3 · Máy bay – trực thăng | MiG-17F, MiG-21MF, F-4E, A-37B, UH-1H, CH-46, CH-47A, C-47, AC-119K, C-130A, B-52D — sân ngoài trời |
| 4 · Tàu thuyền chiến các thời kỳ | nhà đã dựng, biển "Sắp mở cửa" (`sap_mo: true`) |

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

