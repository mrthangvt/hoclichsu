# Sa bàn Mậu Thân 1968 — danh sách thiếu, cần anh bổ sung (V1.1, 29/11/2026)

## V1.1 (29/11/2026) — khí tài chuyển động của kho chung, thêm cảnh cận xe, lính QĐVN mới
Thay bằng mẫu `_KHO-CHUNG/khi-tai`: M48A3, M113 (bộ ACAV), Jeep M151/MB, xe tải M35A2, UH-1H, C-130A, B-52D — bánh xe lăn và xích chạy theo quãng đường, tháp pháo / súng .50 quay theo mục tiêu, nòng giật khi bắn, cánh quạt và rô-to quay, khoang bom B-52 thả bom.
Bộ đội ta: mẫu mũ tai bèo có xương ngón tay (`linh-qdvn-mtb`), cầm AK-47 của kho; gần 4.745, xa 1.798 tam giác; 18 động tác.

| Mã | Cần | Tình trạng | Việc anh làm |
|---|---|---|---|
| V11-01 | Tư thế ngắm bắn của lính QĐVN | 🟡 động tác Mixamo (Idle Aiming, Crouch Rapid Fire) ngắm ngang hông / ngực, chưa áp báng vào vai; khi chạy chỉ tay phải cầm súng | Động tác "Rifle Aiming / Shooting" kiểu áp vai bản *without skin* nếu anh muốn sửa |
| V11-02 | Pháo 105 mm M2A1 (Huế, Khe Sanh), xe tải ở Toà Đại sứ, taxi Renault | 🟡 vẫn là mẫu cũ, không có bộ phận chuyển động | Bản kho có xương / bộ phận tách (nòng, càng) nếu có |
| V11-03 | Xe tăng M41 (kho chung) | — chưa dùng: lời dẫn không nhắc xe tăng quân đội Sài Gòn | Báo em nếu muốn đưa vào C09 |
| V11-04 | Đoàn xe ACAV ứng cứu Tân Sơn Nhất (C05-04) | 🟡 MINH HOẠ: hướng thật từ phía tây bắc nằm ngoài vùng địa hình nội đô → đặt ở mép tây nam sân bay; số xe, lộ trình minh hoạ | Mở rộng địa hình nội đô về phía tây bắc nếu cần đúng hướng |
| V11-05 | Vị trí xe tăng M48 ở Khe Sanh (C01, C03) và ở Huế (C07) | 🟡 MINH HOẠ: đặt cạnh sân đỗ Tà Cơn, quay pháo về điểm cao 881 Nam / 861; ở Huế tiến – dừng – bắn trong Thành nội | Sơ đồ bố trí nếu có |
| V11-06 | Mẫu lính Thành cổ đủ lưới (`linh-qgp-*-gan.glb`) | — còn trong gói cho đường cận cảnh cũ của mã nền, trận này không gọi | Không cần làm gì |

## V1.0 (28/11/2026) — làm lại theo kịch bản V2 "Mậu Thân 1968 – Mùa xuân làm rung chuyển nước Mỹ" và voice V2
Voice V2 dài 712 s (11:52), khớp lời dẫn 98,4 % số từ; phim 12:11 (chèn 0,8 s đầu, 1,2 s trước mỗi cảnh). 60 cú máy, mỗi cú bắt đầu ở một câu đọc.
Tầng theo cảnh: C01, C03 Khe Sanh – Tà Cơn (tầng mới, chép từ gói Khe Sanh 1968) · C02, C10 vùng ven Sài Gòn · C04, C05, C06, C09, C11, C12 nội đô Sài Gòn · C07 Huế · C08 toàn miền Nam.

| Mã | Cần | Tình trạng | Việc anh làm |
|---|---|---|---|
| V2-01 | **Bản đồ Đông Dương / toàn Việt Nam** (C01-01, C12-05) | 🟡 đang dùng thẻ bản đồ miền Nam (bắc tới vĩ tuyến 17) | Ảnh nền bản đồ Đông Dương 1968 hoặc em dựng thêm từ DEM + biên giới OSM (cần anh cho phép tải) |
| V2-02 | **Tổng nha Cảnh sát** (C05-01) | ❌ chưa đặt trên sa bàn — chỉ có tên trong danh sách mục tiêu | Địa chỉ / toạ độ trụ sở năm 1968 |
| V2-03 | **Số liệu 4/6 thành phố, 37/44 thị xã** (C08-05) | ⚠️ nguồn em tìm (S7 Nhân Dân: "trong gần hai tháng"; S8 VOH: 31/1 – 25/2/1968) gắn số liệu này với **đợt đầu**, còn lời dẫn đọc "trong ba đợt tiến công năm 1968". Thẻ số liệu đang ghi rõ chỗ lệch này | Anh xem lại câu C08.5 của voice, hoặc gửi nguồn ghi "ba đợt" |
| V2-04 | Ảnh tư liệu được cấp phép: Johnson phát biểu 31/3/1968 (C11-04), mẩu tin có niên đại (C11-02), phiên họp Paris 13/5/1968 (C12-03) | 🟡 đang dùng hình biểu tượng, ghi "minh hoạ, không phải ảnh tư liệu" | Ảnh có giấy phép (NARA, LBJ Library…) nếu muốn thay |
| V2-05 | Khe Sanh (C01, C03): đường mòn hành quân, lều chỉ huy, chiến hào vây lấn, tuyến rải bom B-52 | 🟡 MINH HOẠ; **không dựng vị trí trận địa pháo** của quân Giải phóng (kịch bản: không bịa vị trí) — chỉ có điểm rơi đạn trong căn cứ | Sơ đồ trận địa nếu anh muốn thể hiện |
| V2-06 | Cảnh C08-02 "đô thị miền Trung" | 🟡 cú máy rơi vào câu "Từ Tây Ninh, Biên Hoà, Mỹ Tho đến Cần Thơ" → máy quay lướt các đô thị phía Nam; đô thị miền Trung (Quảng Trị, Đà Nẵng) nằm ở cú C08-01 | Nếu cần cảnh phố miền Trung cận: thêm tầng Đà Nẵng (CT11) |
| V2-07 | Đợt 2, đợt 3 (C10) | 🟡 đồn ở vùng ven, trận địa cối: MINH HOẠ; bản đồ chỉ nhấn Sài Gòn – Gia Định (lời dẫn không kể địa danh khác) | Danh sách địa bàn đợt 2, đợt 3 nếu muốn đánh dấu |
| V2-08 | Nhân vật nữ váy liền: dáng đứng thường | 🟡 đang dùng Sad Idle (đứng buồn) — hợp C12, hơi lạ ở cảnh phố Tết | "Standing Idle" bản *without skin* |

## Các mục của bản V0.2 (vẫn còn hiệu lực)

Đối chiếu bảng `assets_mau_than_1968.csv` của anh với những gì đang có trong các gói Thành cổ, Khe Sanh 1968, HCM 1975, ĐBP trên không 1972.
✅ đã có (dùng lại) · 🟡 dùng tạm mẫu khác, ghi MINH HOẠ · ❌ chưa có.

## 1. Nhân vật
| Mã | Cần | Tình trạng | Việc anh làm |
|---|---|---|---|
| NV01 | Bộ binh Quân Giải phóng 1968 | ✅ V1.1: mẫu mũ tai bèo mới có xương ngón tay, cầm AK-47 (trước đó: mẫu Thành cổ) | Duyệt quân phục 1968 (ảnh tư liệu) |
| NV02 | **Biệt động Sài Gòn** | 🟡 đang dùng mẫu bộ đội quân phục xanh | **Mẫu Tripo biệt động mặc thường phục** (sơ mi, quần tây, khăn rằn / băng tay), cầm AK, B-40; gắn xương Mixamo như lính Mỹ |
| NV03 | Cơ sở bí mật nội đô | 🟡 dùng mẫu dân Sài Gòn (sơ mi, áo dài) + bộ đội không súng | Không cần mẫu riêng nếu anh thấy ổn |
| NV03b | **Phụ nữ Sài Gòn mặc váy liền** | ✅ mẫu anh gửi 27/11 (`dong-tac/_nguon_fbx/Walking.fbx`) → `dan-sg-nu-vay.nvz` 3.000 tam giác, bốn màu váy (trắng, xanh, vàng, đỏ — nhuộm bằng ảnh); động tác: đứng buồn (Sad Idle), đi (Walk.fbx), chạy nhanh (Sprint Forward), chạy chậm (Slow Run). Dùng ở C01-03 (dạo phố ngày Tết), C04 (dân chạy khỏi cổng Bộ TTM), C10 (sơ tán), C12 (hàng người trước Dinh) | Động tác đi riêng trong `Walking.fbx` và `Standing Idle.fbx` (tệp có kèm lưới) chuyển sang bị nằm ngang → em không dùng; nếu anh cần dáng đứng thường thì gửi "Standing Idle" bản *without skin* |
| NV04 | Thủy quân lục chiến Mỹ | ✅ mẫu lính Mỹ Khe Sanh (áo giáp M1955) | — |
| NV05 | Bộ binh Mỹ, **quân cảnh (MP)** ở Đại sứ quán | 🟡 dùng chung mẫu TQLC | Mẫu quân cảnh (mũ có chữ MP, băng tay) nếu muốn cảnh Đại sứ quán sát tư liệu |
| NV06 | Bộ binh VNCH | ✅ mẫu Khe Sanh | — |
| NV07 | Dân thường Sài Gòn 1968 | ✅ mẫu HCM 1975 (sơ mi, áo dài 4 màu) | Thiếu động tác **chạy** (dân hoảng loạn đang dùng mẫu Nam bộ có động tác chạy) |
| NV08 | **Dân thường Huế 1968** | 🟡 dùng mẫu dân Nam bộ (bà ba, nón lá) + áo dài Sài Gòn | Mẫu người Huế: áo dài, nón lá, gánh, người già, trẻ em; động tác **đi mang đồ, gánh, dìu nhau** |
| NV09 | **Quân y, cứu hộ** | 🟡 dùng mẫu bộ đội không súng + lính VNCH nằm | Mẫu quân y (băng chữ thập), **cáng thương** (2 người khiêng) — động tác khiêng có ở dân binh Bạch Đằng, cần chuyển sang mẫu hiện đại |
| NV10 | Lyndon B. Johnson | ❌ không dựng chân dung (đúng kịch bản) | Giữ hình bục phát biểu, hoặc anh cho dùng ảnh tư liệu công khai (NARA, public domain) |
| NV11 | Phóng viên truyền hình 1968 | ❌ | Mẫu phóng viên vác máy quay 16 mm (cảnh Đại sứ quán sáng 31/1) |

## 2. Khí tài, xe
| Mã | Cần | Tình trạng | Việc anh làm |
|---|---|---|---|
| KT01 | Xe M113 | ✅ gói HCM | — |
| KT02 | Trực thăng UH-1 | ✅ gói HCM (em gắn cánh quạt quay dựng bằng mã) | — |
| KT03 | **Xe tải quân sự Mỹ 1968 (M35)** | 🟡 đang dùng xe tải QĐVN của gói HCM, nhuộm ô liu | Mẫu xe M35 2,5 tấn |
| KT04 | Jeep | 🟡 em nướng từ `vat-dung/_moi/xe-jeep.zip` (dài 3,37 m) — mẫu Willys màu cát, bánh đỏ, em nhuộm ô liu bằng mã | Mẫu **M151 MUTT** ô liu (Mỹ, VNCH dùng năm 1968) |
| KT05 | Súng M16 | ✅ trong mẫu lính Mỹ, VNCH | — |
| KT06 | Súng AK / SKS | ✅ trong mẫu bộ đội | B-40 (biệt động dùng phá cửa toà chính — M4) chưa có |
| KT07 | Súng máy, súng cối | ❌ | Súng máy M60 (Mỹ), cối 60/81 mm; đại liên cho ụ bao cát |
| KT08 | Pháo binh dã chiến | ✅ lựu pháo 105 mm (Khe Sanh), đặt ở bờ Nam Huế — vị trí MINH HOẠ | Xác nhận vị trí trận địa pháo |
| KT09 | Thuyền, xuồng sông rạch | 🟡 xuồng ba lá dựng bằng mã | Mẫu xuồng / ghe Nam bộ (có thể chép thuyền Rạch Gầm cỡ nhỏ) |
| KT10 | **Ô tô dân sự Sài Gòn 1968** | ✅ taxi Renault 4CV (`xe-renault-4cv.glb`, mẫu anh gửi): một chiếc đỗ cạnh xe tải ở tường Đại sứ quán (C05, C11), hai chiếc đỗ đường Hoàng Văn Thụ ngày Tết (C01), ba chiếc trên Lê Duẩn đêm C04 · ❌ còn thiếu xe Lambretta, xích lô máy, xe đạp | Mẫu Lambretta, xích lô, xe đạp (nếu muốn phố đông hơn) |
| — | Xe tăng M48 (TQLC Mỹ ở Huế) | ✅ gói HCM | Xe Ontos M50 (TQLC dùng nhiều ở Huế) nếu muốn |

## 3. Công trình (đang dựng bằng hình khối, MINH HOẠ)
| Mã | Cần | Tình trạng | Việc anh làm |
|---|---|---|---|
| CT01 | **Toà Đại sứ Mỹ 1968** | 🟡 tường bao 2,6 m, toà sáu tầng có tấm chắn lỗ thông gió, bãi đáp trên nóc, nhà phụ, chậu cây — toạ độ theo M4 | Ảnh mặt bằng khuôn viên 1968 (sơ đồ NARA M9) để chỉnh đúng vị trí lỗ tường, cổng; hoặc mẫu Tripo toà chính |
| CT02 | **Đài phát thanh Sài Gòn** | 🟡 toà 3 tầng + cột ăng-ten — **vị trí ƯỚC LƯỢNG** (3 Phan Đình Phùng, nay Nguyễn Đình Chiểu) | Toạ độ, ảnh mặt tiền năm 1968 |
| CT03 | Dinh Độc Lập | ✅ gói HCM (khánh thành 1966 — đúng niên đại) | — |
| CT04 | Sân bay Tân Sơn Nhất 1968 | 🟡 rào chu vi, ụ bao cát, nhà chứa máy bay, C-130, UH-1 theo OSM hôm nay | Sơ đồ sân bay 1968 (gói HCM có ghi sơ đồ 1968 M3) |
| CT05 | Bộ Tổng tham mưu | 🟡 tường theo OSM (nay Bộ Tư lệnh Quân khu 7), cổng ước lượng | Vị trí cổng số 4, số 5 |
| CT06 | Kinh thành Huế | 🟡 tường thành theo OSM (cao 6,6 m, đá xám đen, chân gạch, mặt thành cỏ); 12 cổng khối đá có cửa vòm + vọng lâu mái hai lớp; Ngọ Môn dựng theo đường bao OSM: nền chữ U đá xám, 5 lối vào, lầu Ngũ Phụng mái vàng giữa – xanh hai bên (theo ảnh anh gửi); Điện Thái Hoà, Kiến Trung theo đường bao OSM; Đại Nội giản lược | Mẫu pháo đài (bastion) chi tiết; ảnh Đại Nội năm 1968 (nhiều công trình đã đổ nát) |
| CT07 | Kỳ đài Huế | 🟡 dựng lại theo ảnh anh gửi: tầng 1 pháo đài năm cạnh theo đường bao OSM nhô ra hào, hai tầng trên chữ nhật, tường đá vát, lan can có trụ, sân gạch đỏ, hai vọng canh mái ngói, cột cờ có hai sàn đứng và dây néo — tổng cao 17,4 m; **kích thước từng tầng, cột cờ năm 1968: ƯỚC LƯỢNG** | Số đo Kỳ đài, ảnh cột cờ năm 1968 |
| CT08 | Cầu Trường Tiền | 🟡 sáu nhịp giàn vòm "răng lược" sơn bạc (biên trên cong, thanh đứng, thanh chéo, giằng ngang) trên trụ đá — theo ảnh anh gửi; một nhịp bị sập trong trận — **nhịp nào, ngày nào cần đối chiếu** (đang để nhịp thứ tư) | Ảnh cầu 1968 |
| CT09 | Phố Huế 1968 | 🟡 11.000 nhà ống theo đường OSM, mái ngói thấp | Mẫu nhà vườn Huế, nhà phố Gia Hội, chợ Đông Ba |
| CT10 | Phố Sài Gòn 1968 | 🟡 24.000 nhà ống theo đường OSM (một phần mái bằng) | Mẫu nhà phố có biển hiệu đúng thời kỳ (không biển sau 1968) |
| CT11 | Đô thị Đà Nẵng 1968 | ❌ chỉ có ở tầng miền Nam (1 km/ô) | Nếu muốn cú cận Đà Nẵng: thêm tầng địa hình Đà Nẵng (em lấy được DEM, OSM như Huế) |
| CT12 | Tuyến phòng ngự, bao cát | ✅ ụ bao cát, rào thép gai, chốt gác dựng bằng mã | — |
| — | MACV (bờ Nam Huế), Mang Cá | ❌ chỉ có vùng màu xanh MINH HOẠ | Toạ độ khu MACV, Mang Cá năm 1968 |

## 4. Đạo cụ, đồ họa
| Mã | Cần | Tình trạng |
|---|---|---|
| DD01 | Cờ Mặt trận DTGP | ✅ `co-mtdtgp.png` — kéo lên Kỳ đài sáng 31/1 (S4, S5), thay lại cờ VNCH 24/2 (S4, M6) |
| DD02 | Cờ VNCH | ✅ |
| DD03 | Bản đồ chiến trường 1968 | ✅ thẻ bản đồ miền Nam (DEM + biên giới OSM, vĩ tuyến 17) — **cần anh duyệt danh sách điểm**: đợt 30/1 (Đà Nẵng, Nha Trang, Pleiku, Buôn Ma Thuột, Hội An, Quy Nhơn, Kon Tum — M5, M8), đêm 30 rạng 31/1 (Sài Gòn, Huế, Cần Thơ — theo lời dẫn) |
| DD04 | Máy vô tuyến, điện thoại dã chiến | 🟡 máy thu thanh hình hộp trên bàn cơ sở |
| DD05 | Máy quay truyền hình 1968 | ❌ |
| DD06 | Báo in, TV 1968 | 🟡 lớp phủ: khung TV, trang báo không tít (đúng yêu cầu "không tạo tít báo giả") |
| DD07 | Hòm gỗ đạn | ✅ hình hộp |
| DD08 | **Đồ dùng Tết, xe đạp** | 🟡 cành mai, bánh tét, ấm chén, lá thư, xe đạp đổ (cận cảnh Hồi 12, Hồi 8) — chưa có **mâm ngũ quả, câu đối, pháo, chợ hoa** |
| DD09 | Công cụ quân y | ❌ (cáng, hòm thuốc) |
| DD10 | Bảng chỉ dẫn, biển đường 1968 | ❌ (tên đường 1968: Thống Nhất, Phan Đình Phùng, Hồng Thập Tự… — em có thể vẽ biển chữ nếu anh duyệt danh sách) |
| FX01–FX04 | Khói, bụi, đèn đêm, lớp bản đồ, chuyển cảnh | ✅ có bản đầu; FX04 (chuyển cảnh **1968 → hôm nay**, Hồi 12) **chưa có cảnh hiện đại** — cần ảnh / mẫu Sài Gòn, Huế hôm nay |

## 5. Âm thanh
- Đang dùng lại tiếng súng, nổ, gió, xe tăng, còi, nhạc nền của các gói trước.
- Thiếu: tiếng **pháo Tết / giao thừa** (nếu anh muốn mở Hồi 3 bằng không khí Tết — kịch bản không ghi), tiếng **trực thăng UH-1** riêng (đang dùng tiếng máy bay), **còi xe cứu thương**, tiếng mưa (Huế).

## 6. Tư liệu cần anh chốt
1. Vị trí Đài phát thanh Sài Gòn năm 1968 (đang ước lượng).
2. Hướng, chỗ lỗ thủng tường Đại sứ quán (sơ đồ NARA — M9).
3. Danh sách điểm tiến công trên thẻ bản đồ (mục 4, DD03) — **đã thêm 25 chấm nhỏ theo bản đồ anh gửi (D4)**; anh cho em biết xuất xứ bản đồ đó để ghi nguồn.
4. Nhịp cầu Trường Tiền bị sập (ngày, nhịp).
5. V0.2: đã cắt hai đoạn theo yêu cầu (câu "Tuy nhiên, chiến dịch này có tiến trình riêng…" ở Hồi 9; cụm "của chiến tranh Việt Nam" ở Hồi 12) — voice còn 11 phút 17 giây, phim 11 phút 36 giây. Câu cuối Hồi 12 nay kết thúc "…một dấu mốc lớn." — chữ "lớn" vốn đọc giữa câu nên ngữ điệu hơi lửng; nếu anh thấy chưa xuôi thì thu lại riêng câu đó.
