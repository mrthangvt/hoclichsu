# Bàn giao — Bảo tàng Quân sự 3D (hoclichsu.com) · V2.0 · 01/12/2026

Tài liệu cho phiên Claude / tài khoản tiếp theo. Đọc hết file này trước khi sửa mã. Lịch sử thay đổi chi tiết: `README.md` (cùng thư mục) và `docs/CHANGELOG_V6.md` (V6.5 → V6.5.7).

## 1. Hiện trạng
- **V2.0 (01/12/2026)**: PR #86 đã merge; giọng mp3 ở PR sau (nhánh `claude/bao-tang-v2-0-giong`): có 12 giọng, còn thiếu `lvtp5`, `lcvp` (chủ dự án tải từ Vbee vào `_KHO-CHUNG/khi-tai/voice-khitai/`). 42 hiện vật: thêm 10 khí tài Vạn Tường 1965 (vị trí, thông số: `data/hien-vat.json`; phiên bản dữ liệu 1.3.0), giọng Vbee cho 10 mẫu mới + 4 tàu thuyền, ảnh đại diện xoay 360° ở danh mục trang chính (`img/xoay/`, công cụ `vietsu/tools/sa_ban/bao_tang_quan_su/anh_xoay/`). Thêm khí tài mới: chép GLB vào `models/`, thêm mục vào `hien-vat.json`, chạy `chup_anh_xoay.py <mã>`, tạo giọng Vbee `btqs <mã>` rồi nén `ffmpeg -ac 1 -ar 24000 -b:a 56k` vào `audio/gioi-thieu/<mã>.mp3`, tăng `?v=` ở `index.html`, `js/app.js`, `v65.js` (`PB`).
  - Tải tệp từ Vbee: máy chủ Claude không vào được vbee.vn lẫn kho S3 của Vbee (proxy chặn), và không đọc thư mục Tải xuống trên máy anh → anh tải về rồi thả vào `_KHO-CHUNG/khi-tai/_voice-btqs/` (thư mục đã nối), Claude lấy từ đó (thực tế anh dùng `_KHO-CHUNG/khi-tai/voice-khitai/`; tên tệp Vbee `btqs_<mã bỏ gạch dưới>_<uuid>.mp3`).
- **V1.9 (30/11/2026 khuya)**: V1.7–V1.9 đã lên `main` qua PR #85 (01/12, cùng nút ⏻ Thoát dùng chung). Thêm Khu 5 · Phòng không – Tên lửa (S-75 trong ụ đất, ra-đa P-15, xe nạp ZIL-131) và ZiS-150 ở khu 2, kèm giọng Vbee chủ dự án đã tạo. Giọng 4 tàu thuyền đã tạo trên Vbee (tiêu đề `btqs tau_lien_quan`, `btqs dai_thuyen_ts`, `btqs thuyen_ts`, `btqs thuyen_xiem`; lời đọc ở `vietsu/tools/sa_ban/bao_tang_quan_su/loi_doc_tau_thuyen.txt`) và đã bấm tải về thư mục Tải xuống trên máy chủ dự án — CHƯA đưa vào `audio/gioi-thieu/` (phiên Claude không đọc được thư mục Tải xuống). Artifact đã lên V1.9.
- **V1.8 (30/11/2026 tối)**: thêm vào nhánh `claude/bao-tang-v17` (2 commit V1.7 + V1.8, CHƯA đẩy lên GitHub). Một lớp nền (mọi lớp phủ sát mặt đất, phân lớp bằng polygonOffset; Jeep bám đồi thao trường), đường đồng cấp 7 m kẻ sơn + vạch qua đường, trục z = −140 nối cổng thao trường ↔ cầu tàu, nền lát gạch liền khối (`LAT`), cầu tàu ván ngang, bầu trời mây + mặt trời, nút 🔊 âm lượng + ⏻ Thoát (`v65.js` đóng khung khi nhúng), lên/xuống xe tại chỗ, ẩn ô tiêu đề trên điện thoại/máy tính bảng. Artifact đã cập nhật bản V1.8.
- **V1.7 (30/11/2026)**: làm trong nhánh `claude/bao-tang-v17` (commit cục bộ, CHƯA đẩy lên GitHub vì phiên Claude này không có quyền ghi repo). Gói zip `bao-tang-quan-su_v1.7.zip` chứa đúng các tệp đổi, theo đường dẫn repo — chép đè vào repo trên máy rồi tạo PR. Nội dung V1.7: xem mục "V1.7" đầu `README.md` (bỏ mái che; đường giữa hai hàng nhựa kẻ sơn; cổng gọn; khách đi bên phải; 11 máy bay dựng lại; âm thanh máy bay/trực thăng/bom; Khu 4 hồ tàu thuyền + thủy chiến).
- **Đã lên web**: PR #81 (`claude/bao-tang-quan-su`) đã merge vào `main` của `mrthangvt/hoclichsu` lúc 22:09 29/11/2026. GitHub Actions `pages.yml` dựng nhánh `ban-may-chu`, VPS aaPanel tự kéo 5 phút/lần → https://hoclichsu.com/khong-gian/bao-tang-quan-su/ (menu "Bảo tàng quân sự" ngay dưới "Không gian lịch sử", `vietsu/static/v65.js|css`).
- **Bản xem trước Artifact V1.7** (30/11): https://claude.ai/artifact/12uVwGgAnRvM2rAYjQ3vDx (slug `004418ec-ab7b-4527-bc0f-5bdbd4bc6ba3`) — dựng bằng `vietsu/tools/sa_ban/bao_tang_quan_su/dong_goi_artifact.py` (GLB → base64). Bản cũ V1.6 (tài khoản cũ): https://claude.ai/artifact/EFFTdKcNJ2pDpNSKPWM1K3.
- **Mã nguồn đầy đủ nằm trên `main`**: tài khoản mới chỉ cần clone repo; gói zip này là bản sao để làm việc ngay.

## 2. Cấu trúc
```
vietsu/static/khong-gian/bao-tang-quan-su/
  index.html, css/style.css, js/app.js (~1.900 dòng, three.js 0.160 qua importmap ../thanh-co-quang-tri/vendor/three/)
  data/hien-vat.json        24 khí tài (ma, khu, ten, phe, loai, nguon_goc, mo_ta, kich_thuoc, chien_dich, x, z, yaw, be)
  models/*.glb              24 khí tài kho chung + jeep + cay.glb (cây 3D sa bàn Điện Biên Phủ)
  nv/*.glb                  8 nhân vật chơi (+ linh-vnch*.glb, linh-qdnd-ban.glb cho Jeep địch) — nướng bằng bake_khach.py
  audio/sfx/*.mp3           động cơ, pháo, súng máy, nổ, máy bay, bom
  audio/gioi-thieu/<ma>.mp3 24 giọng đọc (Vbee, giọng "Trường Thắng Documentary", mono 56 kbps)
  img/tay-trai|tay-phai.webp đôi tay góc nhìn thứ nhất (ảnh thật tách nền)
vietsu/tools/sa_ban/bao_tang_quan_su/
  bake_khach.py             nướng nhân vật: lưới Mixamo + động tác dung/di/chi/ngoi/lai/coi → GLB (bpy làm thư viện)
  dong_tac/Driving_1.fbx, Honking_Horn.fbx
  dong_goi_artifact.py      đóng gói bản Artifact
  tao_voice_vbee.py         tạo giọng đọc qua Vbee API (--giong, --tao, --kich-ban); kich_ban_voice.txt
vietsu/static/v65.js, v65.css  menu + khung nhúng trên trang chủ
```

## 3. Kiến trúc `js/app.js` (theo các khối `/* ---- ... ---- */`)
| Khối | Nội dung chính |
|---|---|
| khung vẽ | renderer (MOBILE: pixelRatio 1,25, không bóng), bầu trời, PMREM, sương, đèn |
| dữ liệu | `VAT` hộp vật cản, `biChan`, `biChanBo` (người không vào thao trường) |
| lối đi + đường xe | `DUONG` (đi bộ), `DUONG_XE` (xe), `QUA_DUONG` (vạch qua đường), `SAN` thao trường + `hDat(x,z)` đồi gò, đồ thị `DT_BO`/`DT_XE`, `timDuong` |
| khuôn viên | `dungMangDuong` (đường nhựa: cua bo cong, cung lượn, vạch sơn, ngựa vằn), nhà trưng bày, `dungThaoTruong`, `trongCay` + `dungCay` (cây DBP, pháp tuyến cầu, gió) |
| nạp mô hình | `napGLB0` → `napGLB` (thu nhỏ ảnh vân: điện thoại 512/256, máy tính 1024), `MAU_NV`, `taoNguoi`, `tronDongTac` |
| hồ tàu thuyền (V1.7) | `MN` mặt nước, `HO`, `HO_BIEN`, `trongHo`, `trenBen`, `dungHo` (mặt nước, kè, cầu tàu, phao tiêu), `HO_NOI` dập dềnh, `capNhatHo` (vân sóng, tiếng sóng ven hồ) |
| hiện vật | `bayHienVat` (tàu thuyền: `nuoc`, `moc`, `buom`) (hộp bao CHÍNH XÁC `setFromObject(md,true)` — bản nhanh cộng biên độ morph xích làm xe bay 0,35 m) |
| giọng đọc | `docGioiThieu` (mp3 → dự phòng speechSynthesis vi-VN), `vanBanDoc` (khớp `tao_voice_vbee.py`) |
| giao diện | `chonHV` (thẻ giữa màn hình), ngắm quanh, danh mục, bản đồ nhỏ (`veBanDo`, `veRadar` khi ở thao trường) |
| Jeep | `GHE`, `MAT_LAI`, `VO_LANG`, `SAN_XE` (mặt cắt chân dưới sàn), còi `biCoi` |
| âm thanh | WebAudio `AM`, `amPhat`, `dongCo`, `buocChan` (bước chân tổng hợp); KHÔNG nhạc nền (NHAC là stub) |
| lái thử | `LT`, `chuanBiLT`, `laiThu`, `datTrenDat` (bám đồi, nghiêng), `vaChamXe`, đạn `DAN`, hiệu ứng `no/khoi/chop` |
| trận đánh | `TRAN` (5 xe tăng, 2 cùng lúc + 1 Jeep; xe bọc thép chỉ đấu 5 Jeep), `DO_KHO` dễ/tb/khó, `nhanTen` nhãn trên đầu, `capNhatXeDich` AI, `banDich`, `biTrung`, `ketQuaTran`, `anBaoTang` (ẩn khuôn viên khi ở thao trường) |
| bay thử | `BAY_TS` (kèm `am`: lớp tiếng máy), `amMayBay`, `batBay`, `bayCapNhat`, bom `capNhatBom` (còi rít `amRit`, nổ `amNo` trễ theo khoảng cách, `cotNuoc`, `songXung`) |
| thủy chiến (V1.7) | `THUY_TS`, `doiThuThuy`, `batThuy`, `thuyCapNhat`, `chayTau`, `veTau`, `banMan`/`banMui`, `capNhatBi`, `aiTau`, `ngamThuy`, `ketQuaThuy`; dùng chung HUD `#lt*` |
| góc nhìn thứ nhất | `CAM.mot`, `mayQuayMot`, `veTayAnh` (tay ảnh; Jeep: chiếu vành vô lăng 3D lên màn hình), `veBuongLai` |
| khách | `moiKhach` (13 máy tính / 6 điện thoại), `lechPhai` (đi bên phải lối) |
| gỡ lỗi | `window.__BTQS = { NV, HV, LT, TRAN, XE_DICH, chonHV, batLaiThu, hDat, THREE, … }` |

**Quy ước kho GLB khí tài**: +Y lên, mũi +Z, gốc ở mặt đất giữa xe, trái = +X; nút động: `thap`, `nong`, `dau_nong`, `sung_may…`, `xich_trai/phai` (morph chay1/chay2, bước 0,14 m), `banh_*` (extras ban_kinh), `canh_quat*` (truc_xoay, quay_lien_tuc), máy bay càng đuôi có `than.extras.goc_do_dat` (khi bay đặt `than.rotation.x = 0`).

## 4. Quy trình
- **Chạy thử**: `cd vietsu/static && python3 -m http.server 8765` → http://127.0.0.1:8765/khong-gian/bao-tang-quan-su/ (cần thư mục `khong-gian/thanh-co-quang-tri/vendor/three` của repo).
- **Nhân vật mới** (lưới Mixamo đã gắn xương): `python3 bake_khach.py <nguồn .glb|.blend|.fbx> <ra.glb> <cao m> [tam_giac] [kho _KHO-CHUNG]` → `gltf-transform meshopt` → `nv/`. Tự canh tay A-pose về T-pose (tránh tay quặt ra sau lưng).
- **Khí tài mới**: copy GLB từ `_KHO-CHUNG/khi-tai/<loại>/<ma>.glb` vào `models/`, thêm bản ghi vào `data/hien-vat.json` (x, z, yaw trong khu tương ứng), thêm giọng đọc.
- **Giọng đọc**: tài khoản Vbee của chủ dự án (giọng `n_hanoi_male_truongthangdocumentary_zero_shot_book_vc`, 2 điểm/ký tự). Cách đã làm 29/11: studio.vbee.vn trong trình duyệt → dán văn bản `vanBanDoc()` → tải mp3 → `ffmpeg -ac 1 -ar 24000 -b:a 56k`.
- **Đưa lên web**: tạo nhánh → PR → merge `main` → 3–8 phút sau có trên hoclichsu.com. Người dùng có thể phải Cmd+Shift+R (bộ nhớ đệm).

## 5. Kế hoạch APP (chủ dự án chốt 29/11: tài khoản CÁ NHÂN, làm app Bảo tàng trước)
1. **Capacitor** trong thư mục `app/` của repo: `webDir` = bản sao `bao-tang-quan-su` + `vendor/three` (sửa importmap sang đường dẫn cục bộ). Toàn bộ GLB, mp3 nằm trong app → chạy không mạng. `data/hien-vat.json` có thể lấy thêm từ máy chủ (cập nhật nội dung không cần duyệt lại).
2. **Tính năng riêng của app** (để qua Apple 4.2 "không chỉ là trang web đóng gói"): rung (Haptics) khi bắn trúng/bị bắn, khoá màn hình ngang khi lái/bay, lưu huy hiệu + tiến độ (Preferences), chia sẻ ảnh chụp (Share), thông báo khí tài mới (Local Notifications), chế độ ngoại tuyến.
3. **Google Play (cá nhân)**: phí 25 USD một lần; tài khoản cá nhân mới phải chạy **thử kín ≥ 12 người, liên tục 14 ngày** rồi mới xin phát hành chính thức → chuẩn bị 15–20 người thử ngay. Đóng gói `.aab`, chữ ký upload key (lưu kỹ).
4. **Apple**: 99 USD/năm; Xcode trên Mac của chủ dự án → Archive → App Store Connect → TestFlight → nộp duyệt. Khai mức tuổi (bạo lực hoạt hình/giả tưởng nhẹ), trang chính sách quyền riêng tư trên hoclichsu.com.
5. Bản mới có tính năng mới phải nộp duyệt lại; nội dung (văn bản, ảnh, giọng đọc, dữ liệu khí tài) lấy từ máy chủ thì không.

## 6. Ý tưởng chơi thêm (xếp theo ưu tiên)
**Nhóm A — làm cho bản app 1.0 (học là chính, tăng giá trị "app")**
1. **Hộ chiếu bảo tàng**: đọc/nghe giới thiệu khí tài → trả lời 1 câu hỏi → đóng dấu; đủ khu → huy hiệu (Khu Thiết giáp, Pháo binh, Không quân); lưu trên máy. Dữ liệu câu hỏi thêm vào `hien-vat.json` (`cau_hoi: [{hoi, dap_an[], dung}]`).
2. **Đố nhận dạng khí tài**: hiện bóng đen (silhouette) hoặc ống nhòm chỉ thấy một phần → chọn tên trong 10 giây; 10 câu/lượt, có bảng điểm trên máy.
3. **Chế độ chụp ảnh**: đặt nhân vật cạnh khí tài, chọn tư thế (đứng, chỉ tay, chào), giờ trong ngày → lưu/chia sẻ ảnh có khung "Bảo tàng Quân sự – Học Lịch Sử".
4. **Hướng dẫn viên tự động** (đã có "Tự tham quan"): thêm lộ trình theo chủ đề — "Điện Biên Phủ 1954", "Mùa xuân 1975", "Bầu trời Hà Nội 1972" — đi qua đúng các khí tài liên quan, đọc giọng thật.

**Nhóm B — nhiệm vụ tái hiện lịch sử (mỗi nhiệm vụ = một bản cập nhật)**
5. **Trưa 30/4/1975**: lái T-54 theo lộ trình phố (dựng con đường ngắn + cổng), húc cổng; có lời kể. Không bắn người — tính giờ, đúng lộ trình.
6. **Tiếp tế Khe Sanh 1968**: lái C-130 thả hàng dù vào vòng tròn mục tiêu, gió ngang — nhiệm vụ không bạo lực, luyện kỹ năng bay.
7. **Bầu trời Hà Nội 12/1972**: điều khiển trận địa pháo cao xạ / tên lửa, đọc radar, bắn B-52 bay theo đội hình; đúng tinh thần "Điện Biên Phủ trên không".
8. **Phi đội Quyết Thắng 28/4/1975**: bay A-37 từ xa vào, thả bom đúng đường băng mục tiêu, tránh hỏa lực phòng không.
9. **Đường Trường Sơn**: lái ZIL-157 chở hàng ban đêm, đèn gầm, tránh hố bom, đến trạm giao nhận đúng giờ.
10. **Làng Vây 2/1968**: tăng PT-76 tiến công ban đêm (dùng lại hệ thống trận đánh, bản đồ riêng).

**Nhóm C — chiều sâu, cộng đồng**
11. **Xưởng kỹ thuật**: tách rời khí tài (tháp pháo, động cơ, xích) xem từng bộ phận + thông số; ghép lại có tính giờ.
12. **So sánh**: đặt hai khí tài cạnh nhau (T-54 vs M48) — kích thước thật, giáp, pháo, tốc độ; biểu đồ.
13. **Thử thách tuần + bảng xếp hạng** (dùng máy chủ CMS sẵn có): điểm trận tăng theo độ khó, thời gian nhiệm vụ.
14. **Ngày – đêm, thời tiết, mùa lễ** (30/4, 22/12, 7/5): sự kiện có giới hạn thời gian.
15. **Nhiều người cùng tham quan** (sau cùng, cần máy chủ thời gian thực).

**Lưu ý nội dung**: giữ tư liệu đúng nguồn, ghi "số liệu các bên công bố khác nhau" ở chỗ còn tranh cãi; nhiệm vụ chiến đấu tránh bắn người (mục tiêu là xe, máy bay, trận địa), có lời kể bối cảnh — phù hợp người học và xếp hạng tuổi của cửa hàng.

## 7. Việc còn dở / lưu ý
- V2.0: `lvtp5`, `lcvp` chưa có tệp giọng Vbee — đang đọc tạm bằng giọng trình duyệt.
- V1.7: tiếng máy phản lực / cánh quạt / trực thăng là âm tổng hợp (`audio/sfx/phanluc|canhquat|tructhang|tructhang2.mp3`). Có bản ghi thật trong `_KHO-CHUNG/nhac-nen` thì cắt đoạn lặp và thay cùng tên.
- V1.7: tàu liên quân xuất từ `tau_lien_quan_buom_mo.blend` chưa nướng ảnh bề mặt (chỉ màu vật liệu). Tàu thuyền Rạch Gầm dùng lại mẫu sa bàn.
- Nhân vật nữ hiện đại (`_KHO-CHUNG/nhan-vat/_moi/nguoi-nu-tre-hien-dai.zip`) chưa gắn xương → cần Mixamo rồi `bake_khach.py`.
- Trận đánh, bảng thắng/thua, giao diện điện thoại mới thử trên trình duyệt giả lập; cần chơi thử thật trên máy.
- Thân cây DBP nhìn gần còn thô (mảnh vỏ); có thể thay mẫu cây có ảnh lá trong suốt sau.
- Ổ ngoài exFAT sinh file `._*` làm hỏng chỉ mục git → script `nhan_nhanh_claude.command` có bước dọn.
