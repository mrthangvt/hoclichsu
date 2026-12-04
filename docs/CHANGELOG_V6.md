# Học Lịch Sử V6 — CMS quản trị mới

## Đợt 1 (27/11/2026, nhánh `claude/cms-dot1`) — Tài khoản + sửa nội dung các mục Menu
Theo yêu cầu chủ dự án: CMS khoa học hơn, đăng nhập bằng tài khoản, có mục sửa/cập nhật nội dung các mục Menu.

**Tài khoản (`vietsu/vs_taikhoan.py`)**
- Đăng nhập email + mật khẩu (băm scrypt), phiên 30 ngày trong cookie `hls_phien` (HttpOnly, Secure khi https, SameSite=Lax);
  thao tác ghi bắt buộc header `X-HLS: 1` và cùng nguồn (chống CSRF); sai 10 lần / 15 phút bị khóa tạm theo IP.
- Vai trò: **Quản trị** (toàn quyền + quản lý tài khoản), **Biên tập** (sửa, xuất bản), **Thành viên** (đợt 2: gửi bài).
- Tài khoản quản trị đầu tiên: mở `/admin`, nhập **mã quản trị** (VIETSU_ADMIN_TOKEN) một lần để chứng minh là chủ máy chủ.
- Quản trị viên thêm tài khoản, đổi vai trò, khóa/mở, đặt lại mật khẩu; ai cũng tự đổi mật khẩu được (đăng xuất thiết bị khác).
- Nhật ký thao tác (đăng nhập, sửa nội dung, tài khoản).
- Các API cũ dùng mã quản trị vẫn chạy, và nhận luôn người đã đăng nhập vai trò Quản trị/Biên tập.

**Sửa nội dung (`vietsu/vs_noidung.py`, `static/v60-cms.js`)**
- Nội dung gốc vẫn nằm trong trang tĩnh; CMS chỉ lưu **bản vá** theo (loại, mã) → trang chính tải `/api/v6/noi-dung` và áp lên.
  Xóa bản vá = về bản gốc. Mỗi lần sửa lưu lịch sử, có nút “Dùng lại bản này”.
- Sửa được: **Triều đại** (tên, thời gian, giới thiệu, nguồn), **Sự kiện** (trận đánh + 44 sự kiện V5.9), **mốc Hồ Chí Minh**,
  **Nhân vật** (tên, niên đại, vai trò, tóm tắt, tiểu sử, nguồn) và **thêm nhân vật mới**, **bài SGK lớp 6–12** (tên, chương, tóm tắt, ghi nhớ, câu hỏi).
- **Thanh menu**: đổi tên, sắp thứ tự, ẩn/hiện 6 mục; **tên website, slogan, logo, tiêu đề và mô tả đầu từng mục** (dùng API site-config sẵn có).
- Đường dẫn rõ ràng tính theo tên **gốc** nên liên kết đã chia sẻ không đổi khi sửa tên. Nhân vật mới có đường dẫn `/nhan-vat-lich-su/<tên>/`
  (chưa có ảnh chia sẻ riêng cho tới khi chạy lại `tools/xuat_duong_dan.py`).
- Người biên tập đã đăng nhập thấy nút **“✎ Sửa”** trong cửa sổ hồ sơ/bài trên trang chính và chip “✎ Quản trị” góc dưới.
- Không có máy chủ (GitHub Pages, bản offline): bỏ qua, trang như cũ.

**Giao diện (`static/quan-tri/`)** — `/admin` là CMS mới: Tổng quan · Menu & trang chủ · Triều đại · Sự kiện · Hồ Chí Minh · Nhân vật · SGK ·
Tài khoản · Nhật ký · Công cụ khác. Danh sách có tìm kiếm, lọc “chỉ mục đã sửa”, lọc lớp; biểu mẫu hiện bản gốc bên dưới trường đã sửa;
dùng được trên điện thoại. CMS đọc dữ liệu gốc từ chính trang (khung ẩn `/?goc=1`, hàm `HLS_LAY_GOC`). Giao diện cũ chuyển sang `/admin/cu`.

**Kiểm tra** (máy chủ + Nginx cấu hình như aaPanel, Chromium 1366 px và 390 px): tạo tài khoản đầu tiên bằng mã quản trị; sửa nhân vật, mốc HCM,
triều đại, sự kiện, bài SGK, thanh menu, thêm nhân vật → trang chính hiện đúng (hồ sơ, thẻ v34, dòng thời gian, bảng HCM, menu, danh sách nhân vật,
đường dẫn cũ vẫn mở đúng); khôi phục gốc; thêm biên tập viên → không thấy mục Tài khoản, gọi API tài khoản bị 403; sai mật khẩu báo lỗi;
thiếu X-HLS bị 403; trang GitHub Pages không đổi, không lỗi JavaScript.

## Đợt 1b (27/11/2026, nhánh `claude/cms-bai-viet`) — Trình biên tập bài viết, thư viện ảnh, bật/tắt Trợ lý AI
Theo yêu cầu chủ dự án: trình biên tập giống WordPress (menu bên trái, khung soạn ở giữa, cột tùy chọn bên phải: xuất bản,
chuyên mục, thẻ, ảnh đại diện; có SEO) và mục bật/tắt, đổi biểu tượng Trợ lý AI.

- **Bài viết** (`vs_baiviet.py`, `static/quan-tri/quan-tri-bai-viet.js`):
  - Danh sách: Tất cả / Đã xuất bản / Bản nháp / Thùng rác, tìm kiếm, lọc chuyên mục, ảnh nhỏ; Sửa · Xem · Bỏ vào thùng rác · Khôi phục · Xóa vĩnh viễn.
  - Trình biên tập: tiêu đề, đường dẫn tự tạo (sửa tay được), chế độ **Trực quan / Mã HTML**; thanh công cụ: kiểu đoạn (H2–H4, trích dẫn),
    đậm, nghiêng, gạch chân, gạch ngang, danh sách, căn lề, liên kết (Ctrl+K), **chèn ảnh từ thư viện** (kèm chú thích), bảng, đường kẻ,
    xóa định dạng, hoàn tác; dán từ Word/web được làm sạch; đếm từ; Ctrl+S lưu; cảnh báo khi rời trang chưa lưu.
  - Cột phải: **Xuất bản** (Lưu nháp, Xem trước, Xuất bản/Cập nhật, ngày đăng — đặt ngày tương lai để hẹn giờ, phiên bản cũ, thùng rác),
    **Chuyên mục** (thêm nhanh), **Thẻ** (gợi ý thẻ hay dùng), **Ảnh đại diện**.
  - **SEO**: xem trước kết quả Google, tiêu đề SEO và mô tả meta có đếm ký tự, từ khóa chính, chấm điểm 0–100 với 13 tiêu chí
    (từ khóa trong tiêu đề/mô tả/đường dẫn/đoạn đầu/tiêu đề phụ/alt ảnh, mật độ, độ dài tiêu đề/mô tả/nội dung, liên kết nội bộ/ngoài,
    ảnh đại diện); ảnh chia sẻ mạng xã hội riêng; bật/tắt cho Google lập chỉ mục.
  - Nội dung HTML được **làm sạch phía máy chủ** (`vs_lamsach.py`: chỉ giữ thẻ/thuộc tính an toàn, bỏ script, sự kiện, javascript:).
  - Lưu 30 phiên bản gần nhất mỗi bài.
  - **Trang công khai**: `/bai-viet/` (mới nhất), `/bai-viet/chuyen-muc/<đường dẫn>`, `/bai-viet/<đường dẫn>` (Open Graph + ảnh, schema Article,
    thẻ, bài liên quan), `/bai-viet/xem-truoc/<id>` cho người biên tập. Bài cũ (V3–V5) vẫn mở được nếu không trùng đường dẫn.
- **Chuyên mục**: thêm/sửa/xóa, chuyên mục cha, mô tả, số bài; tạo sẵn 5 chuyên mục.
- **Thư viện ảnh** (`vs_tep.py`): tải nhiều ảnh, kéo thả; trình duyệt thu nhỏ trước khi gửi (≤ 2400 px), máy chủ kiểm tra định dạng thật,
  lưu WebP ≤ 1920 px + ảnh nhỏ 480 px; sửa mô tả (alt), xóa, chép đường dẫn. Dùng chung hộp chọn ảnh cho bài viết, ảnh đại diện, biểu tượng trợ lý.
- **Trợ lý AI** (CMS → Trợ lý AI): bật/tắt nút trợ lý trên trang, đổi tên nút, lời chào, **biểu tượng** (ảnh từ thư viện) — có xem trước;
  trang chính áp dụng ngay qua `static/v60-cms.js` (bản vá `cai-dat/tro-ly`).

Kiểm tra (Nginx cấu hình như aaPanel, Chromium 1440 px và 390 px): tải ảnh; đổi tên/biểu tượng/lời chào trợ lý → trang chính đổi, tắt → nút ẩn;
viết bài có định dạng, ảnh, chuyên mục, thẻ, ảnh đại diện, SEO → xuất bản → trang công khai đúng, og:image đúng; chèn `<script>`, `onerror`,
`javascript:` ở chế độ Mã HTML → bị loại; bản nháp không công khai (404); chưa đăng nhập gọi API → 401; không lỗi JavaScript.

## V6.1 (27/11/2026, nhánh `claude/khong-gian-mobile`) — Không gian lịch sử, menu điện thoại, Đăng ký | Đăng nhập
Theo yêu cầu chủ dự án (`static/v61.css`, `static/v61.js`, nạp sau v60 trong build_v59.py):
- **Bản đồ Không gian lịch sử**: điện thoại — một ngón tay cuộn trang (trước đây bản đồ chặn cuộn), hai ngón tay phóng to/thu nhỏ và kéo;
  máy tính — **Ctrl (⌘) + cuộn** hoặc chụm bàn rê để phóng, cuộn thường thì cuộn trang (có gợi ý), kéo chuột để di chuyển;
  phóng/di chuyển mượt (gom theo khung hình, chuyển động dần), nút + − ⌖ và “bay tới” khi chọn thẻ cũng mượt; điểm dưới con trỏ đứng yên khi phóng.
- **Bộ lọc Di tích & văn hóa / Chiến dịch & chiến trận** thành nút nhỏ ngay dưới tiêu đề danh sách.
- **Danh sách sa bàn trên điện thoại** cuộn được hết (nguyên nhân: khung danh sách dính cao 100vh và ẩn phần thừa).
- **Menu điện thoại kiểu Map Tour** (tham khảo vietnamchuyenminh.com): biểu tượng 22 px + chữ, cùng kích thước; mục đang chọn đổi màu và có vạch trên,
  không còn ô nền; biểu tượng Bộ đề vẽ lại cùng kiểu; có bản giao diện sáng.
- **Biểu tượng Bác Hồ**: bỏ lớp phủ; dùng hình làm mặt nạ nên luôn cùng màu với các biểu tượng khác (xám khi ở trang khác, vàng khi đang chọn).
- **Breadcrumb viết HOA** (HỌC LỊCH SỬ / KHÔNG GIAN LỊCH SỬ).
- **Giao diện sáng**: 3 nút Việt Nam · Trung Quốc / Việt Nam · Phương Tây / Cả 3 dòng theo màu sáng.
- **CMS → Menu & trang chủ → Cột trái**: bật/tắt và sửa câu trích dẫn; bật/tắt khung “Học Lịch Sử trên điện thoại”, sửa tiêu đề, mô tả,
  nội dung hướng dẫn cài đặt (mỗi dòng một bước). Hướng dẫn mặc định mới cho iPhone/Android; **mã QR thật** tới https://hoclichsu.com (`static/v61/qr-hoclichsu.png`).
- **Đăng ký | Đăng nhập**: hai liên kết riêng (máy tính và điện thoại); hộp đăng ký (họ tên, email, mật khẩu) / đăng nhập; sau khi vào hiện tên,
  menu có Trang quản trị (nếu là biên tập), Bài viết, Đăng xuất. API mới `POST /api/v6/dang-ky` (vai trò Thành viên, 5 lần/giờ/IP, ô bẫy chống máy).
  Chưa gửi email xác nhận (cần máy chủ thư) — làm ở đợt 2 cùng chức năng gửi bài.

Kiểm tra (Chromium 1440 px, điện thoại 390 px có cảm ứng): cuộn thường không phóng bản đồ mà cuộn trang; Ctrl+cuộn phóng; kéo chuột; nút về giữa;
chụm hai ngón phóng bản đồ, trang không bị phóng; danh sách hiện đủ 9 sa bàn; menu, biểu tượng Bác ở chế độ tối/sáng; đăng ký → đăng xuất → sai mật khẩu
→ đăng nhập; thành viên gọi API quản trị bị 403; CMS sửa/ẩn câu trích dẫn và khung ứng dụng; không lỗi JavaScript.


## V6.2 (28/11/2026, nhánh `claude/ban-do-maplibre`) — Bản đồ Không gian lịch sử dạng bản đồ thật
Theo yêu cầu chủ dự án (học cách làm của 360batdongsan.net): thay bản đồ SVG bằng **MapLibre GL + nền OpenFreeMap** (dữ liệu OpenStreetMap, miễn phí, không cần khóa API).
- Thư viện tự host `static/v62/` (maplibre-gl 6.20.0, giấy phép BSD-3 kèm theo); mã `static/v62.js`, `static/v62.css`.
- Nền tối/sáng theo giao diện trang; tên địa danh tiếng Việt (`name:vi`); bóng địa hình (Mapzen/AWS Terrain Tiles).
- **Quần đảo Hoàng Sa (Việt Nam)**, **Quần đảo Trường Sa (Việt Nam)**: nhãn riêng; ẩn mọi nhãn nền trong vùng hai quần đảo và đường ranh "tranh chấp".
- Pin = ảnh tròn của sa bàn + tên (nhìn xa/màn hình hẹp chỉ hiện ảnh); pin gần nhau **gom cụm** có số, bấm cụm thì phóng tới.
- Bấm pin: bay tới và mở thẻ (ảnh, loại · năm, tên, mô tả, nút **Xem không gian 3D** → mở hồ sơ như cũ). Bộ lọc Di tích/Chiến dịch, nút + − ⌖ giữ nguyên.
- Cử chỉ: máy tính **Ctrl/⌘ + cuộn** để phóng (cuộn thường vẫn cuộn trang), điện thoại **2 ngón** để di chuyển/phóng (1 ngón cuộn trang), có lời nhắc tiếng Việt.
- Không có mạng, không WebGL, mở file offline hoặc nền lỗi → tự dùng lại bản đồ SVG cũ.
- CSP máy chủ: thêm `tiles.openfreemap.org`, `s3.amazonaws.com` vào connect-src và `worker-src 'self' blob:`.

## V6.3 (28/11/2026, nhánh `claude/ban-do-mobile-toan-man`) — Không gian lịch sử trên điện thoại kiểu Map Tour
Theo yêu cầu chủ dự án (tham khảo vietnamchuyenminh.com): `static/v63.js`, `static/v63.css`.
- Bản đồ phủ kín từ dưới thanh đầu trang tới thanh menu dưới; trang không cuộn nữa nên **1 ngón kéo bản đồ**, 2 ngón phóng to/thu nhỏ.
- Nút + − ⌖ và nhãn tiêu đề nổi trên bản đồ.
- Thanh **"Không gian lịch sử 3D · N địa điểm · Danh sách ↑"** ở đáy. Bấm hoặc vuốt lên để mở **ngăn danh sách** cố định trong khung điện thoại; trong ngăn, tiêu đề + bộ lọc đứng yên, các thẻ cuộn riêng. Nút "Bản đồ ↓", vuốt xuống hoặc Esc để đóng.
- Chọn một thẻ trong danh sách: ngăn đóng lại, bản đồ bay tới điểm và mở thẻ "Xem không gian 3D".
- Giao diện sáng/tối; trợ lý AI dời lên trên thanh đáy. Máy tính và bản đồ SVG dự phòng giữ như cũ (bản SVG: chọn thẻ mở hồ sơ như trước).
- **Sửa (28/11, nhánh `claude/sua-zoom-doi-giao-dien`):** trên máy tính, sau khi đổi giao diện sáng/tối thì Ctrl/⌘ + cuộn không phóng bản đồ nữa. Nguyên nhân: v63.js gọi `map.resize()` mỗi lần thẻ body đổi lớp. Giờ v63 chỉ đụng tới bản đồ khi thật sự đổi chế độ điện thoại ↔ máy tính; đổi kích thước do ResizeObserver của v62 lo.
- **Sửa (28/11, nhánh `claude/sua-cuon-mobile-khong-gian`):** trên iPhone, kéo vào thanh đầu trang/thanh đáy/menu ở Không gian lịch sử làm cả trang “nảy”, thanh menu dưới bị kéo nổi lên. Giờ ở chế độ toàn màn hình trang bị khóa (`body` cố định), chỉ cuộn được trong danh sách và kéo trên bản đồ; cuộn tới đầu/cuối danh sách không kéo cả trang theo.

## V6.4 (28/11/2026, nhánh `claude/cms-bien-tap-giau`): trình biên tập định dạng cho hồ sơ, ghi chú, tự liên kết, cỡ chữ
Theo yêu cầu chủ dự án.

**Trình biên tập** (`static/quan-tri/quan-tri-soan-thao.js`, giống trình biên tập bài viết)
- Áp dụng cho:
  - **Triều đại → Bài chuyên đề**: nội dung gốc là các đoạn chuyên đề v34 đang hiện trong hồ sơ triều đại;
  - **Nhân vật → Tiểu sử (bài viết)**: nội dung gốc là đoạn hồ sơ v34 hoặc tiểu sử;
  - **Chủ tịch Hồ Chí Minh → Nội dung**.
- Công cụ:
  - kiểu đoạn (tiêu đề 2–4, trích dẫn), đậm/nghiêng/gạch, danh sách;
  - **căn lề trái/giữa/phải/đều**, liên kết, bảng, đường kẻ, chế độ Mã HTML;
  - **ảnh từ thư viện**: bấm vào ảnh để **căn trái / giữa / phải / toàn khổ** (chữ chảy quanh ảnh), sửa chú thích, xóa ảnh.
- **Ghi chú**: bôi đen chữ → "✎ Ghi chú" → nhập nội dung. Khi hiển thị, chữ có số chú thích [1] và mục "Ghi chú" cuối bài. Bấm số để xuống ghi chú, bấm ↩ để quay lại.
- Trình biên tập bài viết cũng có nút Ghi chú và công cụ căn ảnh. Ảnh chèn vào được đặt sau đoạn đang đứng, không lồng trong đoạn (trước đây ảnh và chú thích có thể bị tách đôi).

**Lưu và hiển thị**
- Máy chủ (`vs_noidung.py`) có kiểu trường mới "h" (HTML làm sạch bằng `vs_lamsach.py`):
  - trường mới: `trieu-dai.bai`, `nhan-vat.bai`;
  - `hcm.detail` chuyển sang kiểu "h" (bản cũ dạng chữ vẫn đọc được).
- Bộ làm sạch chỉ cho thêm `span.ghi-chu[title]` và `figure.anh-trai|anh-phai|anh-giua|anh-rong`.
- Trang chính (`v60-cms.js`):
  - hồ sơ triều đại: bài thay các đoạn chuyên đề;
  - hồ sơ nhân vật: bài vào mục "Tiểu sử và thời đại", bỏ đoạn trùng ở thẻ v34;
  - Hồ Chí Minh: bài hiện trong mốc.
- Nhân vật: lưu bài thì tự cập nhật `bioParagraphs` (chữ thường) để mô tả chia sẻ và tìm kiếm khớp.
- CMS đọc dữ liệu chuyên đề v34 qua `HLS_LAY_GOC().chuyen_de`.

**Tự liên kết từ khóa**
- Lần xuất hiện đầu tiên của tên nhân vật / triều đại / sự kiện có trên Học Lịch Sử thành liên kết.
- Bỏ qua: chính mục đang xem, chữ đã có liên kết, tiêu đề, dòng "Nguồn:".
- Phía trình duyệt: `HLS_NOI_DUNG.trangTri`; bấm liên kết là mở hồ sơ.
- Trang `/bai-viet/…`: `vs_trang_tri.py`, theo `data/duong_dan.json`.

**Chữ** (`static/v64.css`)
- Toàn bộ dùng Be Vietnam Pro, kể cả câu trích dẫn cột trái (trước là Dancing Script) và khung soạn bài (trước là Georgia).
- Thang cỡ chữ:
  - nhãn chữ HOA ≥ 11px (điện thoại 10,5px);
  - chú thích ≥ 12px;
  - nút 12,5–13px;
  - menu dưới điện thoại 11px;
  - nội dung đọc trong hồ sơ 16px trên máy tính / 15px trên điện thoại, dòng 1,75–1,8.
- **Sửa (28/11, nhánh `claude/sua-nen-che-ban-do`):** sau bản sửa trên, iPhone mở Không gian lịch sử thì nền trống đồng che hết bản đồ, mất danh sách và menu dưới. Nguyên nhân: `body` đặt `position:fixed` + `overflow:hidden` làm Safari cắt các phần tử cố định bên trong (bản đồ, ngăn danh sách, menu) theo chiều cao thật của trang (~130px). Bỏ hai thuộc tính đó trên `body`; giữ khóa cuộn ở `html` và chặn “nảy” trang bằng `touchmove` trong v63.js.


## V6.5 — menu Bảo tàng quân sự (29/11/2026, nhánh `claude/bao-tang-quan-su`)
Theo yêu cầu chủ dự án (mở khóa giao diện cho đúng mục này).

**Menu**
- Nút **Bảo tàng quân sự** đặt ngay sau "Không gian lịch sử" ở thanh bên (biểu tượng nhà cột) và menu dưới điện thoại (nhãn "Bảo tàng", menu thành 7 mục). Các mục khác giữ nguyên.
- `static/v65.js`, `static/v65.css`; `build_v59.py` chèn vào trang chủ, `pages.yml` chép lên Pages/VPS.
- Đường dẫn `/bao-tang-quan-su/` (`v59-duong-dan.js`, trang trung gian 404, `data/duong_dan.json`).
- CMS: mục `museum` trong Thanh menu (đổi tên, ẩn, sắp thứ tự) — `vs_noidung.py`, `quan-tri.js`, `v60-cms.js`.
- `main.py`: CSP trang chính `frame-src 'self'` (trước là `'none'`, chặn cả khung Bộ đề khi chạy bằng máy chủ Python).

**Trang mục**
- Khung 3D bảo tàng (nạp khi mở mục), nút Toàn màn hình, Mở trang riêng.
- Danh mục hiện vật theo khu, đọc từ `khong-gian/bao-tang-quan-su/data/hien-vat.json`; bấm thẻ → nhân vật trong khung 3D đi tới hiện vật đó.

**Bảo tàng 3D** (`khong-gian/bao-tang-quan-su/`, xem README trong thư mục)
- Cổng, quảng trường, hai nhà trưng bày mái tôn (khu 1, 2), sân máy bay ngoài trời (khu 3), nhà khu 4 "Tàu thuyền chiến các thời kỳ — sắp mở cửa", lối gạch đỏ, cây, đèn.
- 24 khí tài từ kho chung, mỗi hiện vật có bệ/sân, biển tên, nhãn nổi, thẻ giới thiệu + chiến dịch đã sử dụng (nối sa bàn Thành cổ 1972, Khe Sanh 1968, ĐBP trên không 1972, HCM 1975, ĐBP 1954).
- Người tham quan chọn trong 3 người dân; khách tham quan khác tự đi; tự tham quan; sơ đồ thu nhỏ; nhạc nền đồng quê.
- Kiểm tra: Chromium (SwiftShader) 1360×860 và điện thoại 390×844 — vào bảo tàng, bày đủ 24 hiện vật, đi bộ, tự tham quan, mở thẻ từ trang mục. Chưa đo fps máy thật.

**V6.5.1 — Bảo tàng 3D V1.1 (29/11/2026, theo góp ý chủ dự án):** đi xe Jeep tham quan (tự lái hoặc tự chạy theo lối đi), đổi nhân vật trong bảo tàng, Ngắm quanh trên điện thoại tự ẩn thẻ, nút ⓘ ghi chú về mức độ hoàn thiện của mô hình và lời mời góp ý; công cụ đóng gói Artifact `vietsu/tools/sa_ban/bao_tang_quan_su/dong_goi_artifact.py`.

**V6.5.7 — Bảo tàng 3D V1.6.1 (29/11/2026):** giọng đọc giới thiệu 24 khí tài bằng giọng của chủ dự án (Vbee); thay mẫu A-37B và C-47 mới; sửa xe tăng lơ lửng (hộp bao chính xác, bỏ biên độ khoá hình xích).

**V6.5.6 — Bảo tàng 3D V1.6 (29/11/2026, theo yêu cầu chủ dự án):** toàn bộ đường đổ nhựa, cua bo cong, vạch sơn chuẩn và vạch qua đường; bỏ một nửa cây, thay bằng cây 3D của sa bàn Điện Biên Phủ; bỏ nhạc nền, thêm tiếng bước chân; mặc định đi nhanh, có đi chậm/chạy; giọng đọc giới thiệu khí tài (tệp mp3 tạo bằng Vbee, công cụ `tao_voice_vbee.py`).

**V6.5.5 — Bảo tàng 3D V1.5 (29/11/2026, theo yêu cầu chủ dự án):** sửa điện thoại tự tải lại / mô hình đen (thu nhỏ ảnh vân khi nạp); trận đánh có độ khó Dễ – Trung bình – Khó, 5 xe tăng (2 cùng lúc) + 1 Jeep, xe bọc thép chỉ đấu Jeep, nhãn tên trên đầu xe địch; vào thao trường ẩn khuôn viên bảo tàng, tạm dừng nhạc nền; thẻ hiện vật giữa màn hình chữ to; thanh nút điện thoại vuốt được; HUD trận đánh trên điện thoại hiện đủ.

**V6.5.4 — Bảo tàng 3D V1.4 (29/11/2026, theo yêu cầu chủ dự án):** đôi tay ảnh thật ở góc nhìn thứ nhất (đi bộ, nắm vô lăng Jeep); dáng lái Jeep từ động tác Driving, cắt chân dưới sàn xe, còi xe; thao trường rộng gấp đôi có đồi gò, xe bám địa hình, va chạm giữa các xe; trận đánh 10 xe tăng địch bắn trả, Jeep địch có lính bắn, bản đồ nhỏ thao trường, giáp xe, hoàn thành/chơi lại.

**V6.5.3 — Bảo tàng 3D V1.3 (29/11/2026, theo yêu cầu chủ dự án):** 8 nhân vật (thêm bộ đội, sơ vin SG, dân Nam Bộ, áo dài SG), sửa tay quặt sau lưng khi chuyển động tác, chỉ tay khi đọc thẻ, sửa dáng ngồi Jeep; xe tăng địch di động nổ cháy ở thao trường; bay thử 11 máy bay (bắn, thả bom, tiếng bay/nổ); góc nhìn thứ nhất cho đi bộ và mọi khí tài; cây đong đưa.

**V6.5.2 — Bảo tàng 3D V1.2 (29/11/2026, theo yêu cầu chủ dự án):** đường xe nhựa riêng, khách đi bộ đi lối gạch riêng (vạch qua đường: khách chờ, xe tự phanh); thao trường lái thử – bắn thử cho 13 khí tài khu 1, 2 (lái, tháp pháo ngắm theo máy quay, pháo + súng máy, mục tiêu đổ khi trúng); tiếng động cơ, pháo, súng máy, nổ từ kho âm thanh chung.

## V6.6 — Bài chuyên đề đầy đủ cho thời kỳ, bắt đầu từ Nhà Lý (01/12/2026, nhánh `claude/chuyen-de-nha-ly`)
Theo yêu cầu chủ dự án: nội dung các thời kỳ trên Dòng thời gian quá vắn tắt, chưa đủ để học tập, khảo cứu. Chủ dự án duyệt bố cục và làm mẫu Nhà Lý trước.

**Nội dung** — `vietsu/static/v66/chuyen-de/ly.html` (~5.700 chữ, 19 mục, 69 ghi chú nguồn):
thông tin nhanh · bối cảnh ra đời · bảng 9 đời vua · diễn biến 4 giai đoạn · lãnh thổ và kinh đô (Chiếu dời đô, 24 lộ, ba châu phía nam, đòi đất Quảng Nguyên) ·
tổ chức nhà nước · pháp luật (Hình thư 1042) · kinh tế (tịch điền, đê Cơ Xá, thuế, gấm vóc, Vân Đồn) · quân sự (ngụ binh ư nông, Nùng Trí Cao, kháng chiến chống Tống 1075–1077) ·
ngoại giao · văn hóa · tín ngưỡng, tôn giáo · giáo dục, khoa cử · nhân vật · suy vong · di sản · dòng thời gian 30 mốc · điểm cần nhớ · 10 câu hỏi ôn tập · nguồn tham khảo.
- Nguồn (PDF chủ dự án trong `Hoc-lich-su/Tai-Lieu-Su`): Đại Việt sử ký toàn thư (bản dịch 1993, tr. PDF 78–158), Việt Nam sử lược (tr. PDF 38–47),
  Việt sử toàn thư của Phạm Văn Sơn (tr. 131–160), SGK Lịch sử và Địa lí 7 bài 11–12 (theo dữ liệu `sgk_kntt_lop7.json`), tài liệu bồi dưỡng HSG Sử 10.
- Viết lại bằng lời mới, không chép nguyên văn. Mỗi đoạn có ghi chú nguồn kèm số trang (hiện thành số [n] và danh sách Ghi chú cuối bài).
  Chỗ các sách chép khác nhau đều ghi rõ: niên đại trận Như Nguyệt (Toàn thư 1076, SGK 1077), cuộc tiến công sang đất Tống chép hai lần trong Toàn thư,
  tên húy Cao Tông (Long Trát / Long Cán), số thị nữ bị giết cùng thái hậu Thượng Dương (76 / 72), năm thành lập nhà Trần (tháng chạp Ất Dậu ≈ đầu 1226).
  Truyện sấm, điềm lạ, “hóa hổ” được ghi là huyền thoại; giả thuyết về gốc Chiêm của điệu Nam Ai, Nam Bình được ghi là giả thuyết.

**Hiển thị** — `vietsu/static/v66.js` (thêm vào `build_v59.py`, `pages.yml`):
- Mở hồ sơ triều đại có bài (tab Tổng quan) → tải `static/v66/chuyen-de/<mã>.html?v=<mã phiên bản>` và đặt vào khối “Chuyên đề sử liệu” sẵn có, thay các đoạn tóm tắt cũ (giữ dòng nguồn cũ).
  Không thêm khối, tab, nút; dùng kiểu chữ `.hls-bai` (V6.4) và `HLS_NOI_DUNG.trangTri` để đánh số ghi chú, tự liên kết tên nhân vật.
- Ưu tiên: bài chuyên đề sửa trong CMS > bài V6.6 > đoạn tóm tắt cũ. Chạy cả khi không có máy chủ (GitHub Pages).
- CMS (`quan-tri.js`): mục Triều đại → Nhà Lý → “Bài chuyên đề” mở sẵn bài V6.6 làm nội dung gốc để biên tập tiếp.
- `vietsu/tools/build_chuyen_de.py` (build_v59.py tự gọi): kiểm tra bài chỉ dùng thẻ CMS giữ được (`vs_lamsach.lam_sach` không đổi gì), có đủ Điểm cần nhớ / Câu hỏi ôn tập / Nguồn tham khảo
  và ghi chú nguồn; sinh `static/v66/chuyen-de/muc-luc.json`. Thêm thời kỳ mới = thêm `<mã triều đại>.html` rồi chạy công cụ này.

**Kiểm tra** (Chrome, 1440 px và 390 px, bản dựng như GitHub Pages; máy chủ FastAPI cục bộ cho CMS): bài hiện đủ 19 mục, 69 ghi chú, 23 liên kết nhân vật (đã sửa tên vua Lý dễ nhầm với vua Lê);
chuyển tab rồi quay lại không nhân đôi; Nhà Trần không bị ảnh hưởng; không lỗi JS; bản vá CMS thay bài V6.6, xóa bản vá thì bài V6.6 hiện lại; trình biên tập CMS mở đúng bài.

**Tiếp theo**: Trần → Lê sơ → Lê Trung hưng → Nguyễn → các thời kỳ còn lại (mỗi đợt một PR). Câu hỏi chờ chủ dự án: có tách thêm thời kỳ Minh thuộc (1407–1427), Pháp thuộc (1858–1945) không.

## V6.6 đợt 2 — Chuyên đề cho mọi thời kỳ + bổ sung từ bộ Lịch sử Việt Nam 15 tập (01/12/2026, nhánh `claude/chuyen-de-thoi-ky`)
Theo yêu cầu chủ dự án “làm lần lượt từ đầu đến hết” rồi “tổng hợp thêm từ bộ Lich-Su-Viet-Nam-15Tap”.

**Bài mới** (`vietsu/static/v66/chuyen-de/`, cùng khung với bài Nhà Lý): xichquy, vanlang, aulac, namviet, bacthuoc, tayhan-thuoc, trung-vuong, donghan-thuoc,
si-nhiep, ngo-tan-nam-trieu, vanxuan, trieu-viet-vuong, hau-ly, tuy-duong, khuc, ngo, su-quan, dinh, tienle, tran, ho, hautran, minhthuoc, leso, mac, letrung,
tayson, nguyenvn, south (Việt Nam Cộng hòa — viết trung lập, có mục “Về tên gọi” và “Những cách nhìn khác nhau”). Bí danh mã thời kỳ trong `build_chuyen_de.py`
(hongbang, thuc, tien-ly, khuc-duong, hau-tran, minh-thuoc, le-so, le-trung-hung).

**Bổ sung từ bộ Lịch sử Việt Nam 15 tập** (Viện Sử học, NXB Khoa học Xã hội 2013–2017): mỗi bài có thêm mục “Bổ sung từ bộ Lịch sử Việt Nam…” ngay trước Dòng thời gian,
ghi chú theo **trang in** của sách, nguồn thêm vào “Nguồn tham khảo”: tập 1 (Xích Quỷ → họ Khúc), tập 2 (Ngô → Trần), tập 3 (Hồ → Mạc), tập 4 (Lê trung hưng, Tây Sơn),
tập 5, 6, 8, 9 (nhà Nguyễn); bài VNCH dẫn tập 12–13. Chỗ sách có hai con số khác nhau thì bỏ con số (ví dụ số khoa thi Hội thời Lê sơ).
- Tập 3 và tập 7 là bản quét không có chữ: OCR trên máy anh Thắng (`pdftoppm` + `tesseract -l vie`), văn bản để trong thư mục `_van-ban/` cạnh bộ sách
  (`Tai-Lieu-Su/Lich-Su-Viet-Nam-15Tap/_van-ban/`). Văn bản các tập khác cũng ở đó.
- Không chép nguyên văn; trích dẫn ngắn đặt trong ngoặc kép.

**Kiểm tra**: `build_chuyen_de.py` đạt cho cả 30 bài; mở từng bài trên bản dựng tĩnh (Chromium) — đủ mục, ghi chú đánh số, tự liên kết đúng
(đã sửa các chỗ “nhà Lê” viết thường tự liên kết sang Lê trung hưng, “Nam Việt Nam” liên kết sang Nam Việt, “chiến dịch Hồ Chí Minh” liên kết sang nhân vật), không lỗi JS.

**Còn mở**: thời kỳ 1945 – nay chưa có hộp triều đại để gắn bài; có tách thêm thời kỳ Pháp thuộc (1858–1945) hay không — chờ chủ dự án quyết.

## V6.7 (01/12/2026, nhánh `claude/v67-thu-phap`) — Chữ thư pháp, chống nháy, nền trống đồng sáng, ghi chú nguồn
Theo yêu cầu chủ dự án (mở khoá giao diện cho đúng các mục dưới đây). Tệp: `static/v67.css`, `static/v67.js`, `static/v67/`, sửa `v60-cms.js`, `tools/build_v59.py`, `pages.yml`.
- **Chữ thư pháp cho tiêu đề lớn:** `.hero h1`, `.hcm-intro>h2`, `.v25-characters-header h1`, `.v23-spaces-header h1`, `.v21-school-header h1`, `.vs52-exam-head h1`, `.vs65-head h1`. Font thư pháp **NT LYF LoveFilm (bản Việt hoá của Nguyễn Thanh)** do chủ dự án chọn, giấy phép SIL OFL ghi trong tệp; cắt gọn còn Latin + tiếng Việt (`v67/lovefilm.woff2`, 13 KB, nạp sớm). Màu theo logo: vàng kim chuyển sắc (tối), nâu mực (sáng).
- **Chống nháy câu trích dẫn + khung ứng dụng:** trước đây hai khối hiện theo HTML rồi mới bị CMS tắt khi trang tải xong. Nay đầu trang đặt lớp `hls-cho-cms` (chỉ trên web), `v60-cms.js` gỡ lớp khi đã áp cài đặt (hoặc lỗi API); cài đặt lần trước lưu `localStorage.hls_trang_chu` → lớp `hls-an-quote` / `hls-an-app` đặt ngay từ đầu. An toàn: 9 giây sau tự gỡ `hls-cho-cms`.
- **Nền trống đồng giao diện sáng:** `body.theme-light::before` dùng cùng ảnh trống đồng của giao diện tối (tách ra `v67/trong-dong.webp`), nhuộm nâu, `multiply`, độ đậm 0,17.
- **Ghi chú trích dẫn:** chỉ ghi sách + trang. Đã sửa nguồn trong `static/v66/chuyen-de/*.html`, `data/v59_nhan_vat.json`, `data/v59_su_kien.json` (→ `v59-data.js`), `data/duong_dan.json`; `v67.js` (`window.HLS_SACH_NGUON`) lọc thêm khi hiển thị cho phần nằm trong HTML gốc V4.1 (khoá, không sửa) và bài mới đăng từ CMS. Lưu ý: số trang vốn là số trang của tệp PDF.
- **Căn đều hai bên** cho đoạn văn, danh sách, trích dẫn, ghi chú trong cửa sổ bài viết (bảng, chú thích ảnh giữ căn trái/giữa).

## V6.9 (01/12/2026, nhánh `claude/seo-ra-mat`) — Chuẩn bị ra mắt: SEO + trợ lý AI, trang nhẹ, cookie, dọn chữ nội bộ
Theo yêu cầu chủ dự án (ra mắt 22/12/2026). Chi tiết SEO và việc cần làm: `docs/SEO.md`.
- **Trang tĩnh cho tìm kiếm/AI:** `tools/xuat_noi_dung.py` (Playwright, đi mọi đường dẫn bằng `HLS_DUONG_DAN.dinhTuyen`, đọc `#modalbody`, nhận nội dung CMS qua `--cms`) → `tools/build_seo.py` (thay `build_duong_dan.py` trong pages.yml; vẫn dùng ảnh chia sẻ của nó). **Giữ nguyên giao diện** (chủ dự án chốt): mỗi đường dẫn là bản sao của vỏ ứng dụng (index.html V5.9) với `<base>` tĩnh, thẻ SEO riêng, cửa sổ hồ sơ `#overlay.show` điền sẵn nội dung bài; trang mục có `<details class="hls-chan-ds">` danh sách đầy đủ trong chân trang.
- **Vỏ ứng dụng nhẹ:** `build_v59.py › tach_ma()` tách 14 khối mã (804 KB) và 9 khối CSS (404 KB, gồm font nhúng) ra `static/v69/app/<băm>` — giữ nguyên vị trí, thứ tự, thuộc tính id; script nhỏ/có document.write/không phải JS để nguyên; `url()` trong CSS đổi theo vị trí mới. `v60-cms.js` đọc `v34-studies` qua XHR khi khối mã đã tách. HTML 4,1 MB → 45 KB; ảnh chụp so sánh 9 màn hình không khác pixel nào.
- **Tiêu đề tab:** `v69.js` giữ og:title của trang khi mở thẳng đường dẫn, đổi theo hồ sơ khi bấm.
- **Trang chủ nhẹ:** `build_v59.py › tach_anh()` tách ảnh base64 (webp/png/gif ≥ 2 KB) ra `static/v69/anh/<băm>`; giữ SVG nhúng (mã cũ nhận ảnh giữ chỗ bằng `/^data:image\/svg/`). Ảnh chụp so sánh trước/sau giống hệt ngoài các thay đổi có chủ đích.
- **Đồng ý cookie:** `do-luong.js` — `localStorage.hls_dong_y`, hộp hỏi góc dưới trái, `window.HLS_DONG_Y.mo()`.
- **Tài khoản:** ẩn `.v61-tk` khi chưa đăng nhập (`:has(#v61TkTen)`).
- **Chân trang** `footer.hls-chan` chèn ở build, `v69.js` chuyển vào `.main`; liên kết mục ứng dụng mở trong trang (`data-app`). Thuộc tính `data-vs-exam-linked` chặn v411.js nhân bản mục “Sách giáo khoa”.
- **Chữ nội bộ:** thêm vào `XUAT_BAN`; `XOA_CAU` bỏ 16 câu ghi chú biên tập; v59.js bỏ “Viết lại bằng lời mới”.
- **Máy chủ CMS:** `/nhan-vat/{slug}` → 301 `/nhan-vat-lich-su/{slug}/`. **Nginx** (`tools/vps/nginx-hoclichsu.conf`): gzip, lưu đệm `static/v69/`, kiểu tệp llms.txt — cần dán lại vào aaPanel.

### V6.9b (01/12/2026, nhánh `claude/email-lien-he`) — Tốc độ tải trang (theo PageSpeed của chủ dự án: mobile 53, desktop 73)
Không đổi giao diện: ảnh chụp so sánh 9 màn hình không khác pixel nào, không lỗi JS.
- **Mã chạy `defer`:** `tach_ma()` đổi mọi khối JS (nhúng hoặc `src`) trong `<body>` thành `<script defer>` theo đúng thứ tự; script chỉnh giao diện sáng/tối chạy ngay sau `<body>` để không nháy màu.
- **Một tệp CSS gộp** (208 KB, đúng thứ tự `<style>`/`<link>` của tài liệu, `url()` viết lại theo vị trí mới); **12 font** base64 tách ra `static/v69/font/*.woff2`; nạp sớm (`preload`) Be Vietnam Pro 400 (tiếng Việt + Latin).
- **Ảnh lớn → WebP:** `nen_anh()` — GIF linh vật trợ lý 323 KB → WebP động 67 KB (cao 288 px, hiển thị tối đa 110 px); 4 ảnh nền PNG/WebP lớn nén lại 83–126 KB. Cần Pillow (pages.yml cài trước bước dựng).
- **Chống nhảy bố cục (CLS):** chỗ giữ sẵn cho `#yearNav:empty`, `#timeline:empty`; tiêu đề thư pháp cố định cao 1,15em; trang bài dựng sẵn có lớp `view-full` (cỡ mặc định của app) — desktop CLS trang bài 0,374 → 0,034.
- **Đo tại máy (Lighthouse 12, gzip):** trang chủ mobile 0,37 → 0,66 (FCP 4,2 → 1,8 s; LCP 6,6 → 4,3 s; TBT 2.270 → 790 ms; 30 → 1 tệp chặn hiển thị), desktop 0,94 → 0,96. Trang bài (Hồ Chí Minh): desktop 0,98, mobile ~0,5, SEO/A11y 100.
- **Còn lại (giới hạn của app khoá giao diện):** ~800 KB JS + ~7.700 nút DOM của V4.1 (TBT mobile); trên trang bài, app vẽ lại cửa sổ hồ sơ sau khi chạy xong JS nên LCP mobile tính theo lần vẽ lại (~5 s trên máy chậm). Muốn hạ tiếp phải để app dùng lại nội dung dựng sẵn thay vì vẽ lại — đụng mã giao diện, chờ chủ dự án đồng ý.

## V7.0 (02/12/2026, nhánh `claude/exp-khoa-cu`) — Tiến độ học tập: EXP và cấp bậc khoa cử
Theo yêu cầu chủ dự án (“điểm” đổi thành EXP, lên cấp như khoa cử xưa). Mở khoá giao diện cho đúng các phần dưới đây.

**Nhận EXP** (mỗi việc chỉ tính một lần; bảng `static/v70/bang-exp.json`, tạo bằng `tools/xuat_bang_exp.py`):
| Việc | EXP | Điều kiện |
|---|---|---|
| Hồ sơ nhân vật, sự kiện, mốc Hồ Chí Minh, bài SGK | 5 (< 300 chữ) / 10 | cuộn ≥ 90 % bài và ở lại ≥ số chữ ÷ 12 giây (8–240 giây) |
| Hồ sơ triều đại | 10 / 30 (có chuyên đề ≥ 1.500 chữ) / 50 (≥ 10.000 chữ) | như trên |
| Thông thạo triều đại | +50 | đã đọc hồ sơ triều đại + mọi nhân vật, sự kiện của nó (`details[*].people/events`), 27 triều đại |
| Sa bàn 3D | 50 | thời gian xem thật (tab đang hiện) ≥ 70 % độ dài phim ghi trong `v46.js` SCENES (Quảng Trị chưa có phim: 5 phút); cộng dồn qua các lần mở |
| Khí tài Bảo tàng quân sự | 5 | thẻ hiện vật mở ≥ 10 giây (`bao-tang-quan-su/js/app.js` phát `hls:hien-vat`) |
| Câu hỏi Bộ đề ôn Sử | 2 | trả lời đúng lần đầu (`on-thi/app.js` phát `hls:bai-thi` khi nộp bài) |

Tổng hiện có 8.586 EXP (617 bài sau khi gộp 6 bài trùng tên, 12 sa bàn, 42 khí tài, 93 câu). **10 cấp**: Học trò 0 · Đồng sinh 30 · Tú tài 170 · Cử nhân 500 · Phó bảng 1.100 · Đồng tiến sĩ 1.900 · Hoàng giáp 2.900 · Thám hoa 4.100 · Bảng nhãn 5.500 · Trạng nguyên 7.300. Ngưỡng giữ cố định khi chạy lại công cụ (thêm bài không làm người học tụt cấp); `--tinh-lai-cap` để tính lại.

**Mã:**
- `static/khong-gian/chung/tien-do.js` — kho tiến độ (localStorage `hls_tien_do`), tính EXP + thưởng triều đại, gửi máy chủ, thông báo “+10 EXP” / “🎓 Đỗ Tú tài!”, đo thời gian xem sa bàn (`hls_tien_do_xem`), nghe sự kiện Bảo tàng + Bộ đề. Nạp ở trang chủ (`build_v59.py`), mọi sa bàn + Bảo tàng (qua `thoat.js`), Bộ đề (`on-thi/index.html`). Trong khung cùng nguồn dùng chung kho của trang cha.
- `static/v70.js` + `v70.css` — huy hiệu cấp (`#v70Cap`, trước nút giao diện sáng/tối), thẻ tiến độ đọc dưới tiêu đề cửa sổ (`#v70Chip`), dấu ✓ trên thẻ/nút đã học (`.v70-da`, quét `onclick` openItem / v22OpenLesson), **Hồ sơ học tập** (`v21OpenCustomModal`): cấp hiện tại, thang 10 cấp, tiến độ theo loại, theo triều đại (bấm để mở), cách nhận EXP, nút Đăng ký/Đăng nhập cho khách.
- `v61.js` — `window.HLS_TK` (ai đang đăng nhập, mở hộp đăng nhập), sự kiện `hls:tai-khoan` sau khi đăng nhập/đăng ký, mục “🎓 Hồ sơ học tập” trong menu tài khoản.
- `vs_tien_do.py` — bảng `tien_do (tai_khoan_id, khoa, exp, luc)`; `GET /api/v6/tien-do` (khách: `{tai_khoan:null}`), `POST /api/v6/tien-do {khoa:[…]}` (đăng nhập + X-HLS; EXP do máy chủ tính theo bảng, tự cộng thưởng triều đại; tối đa 1.000 khóa/lần, 2.000 khóa mới/ngày), `GET /api/v6/tien-do/thong-ke` (quản trị/biên tập: phân bố cấp, bài đọc nhiều). Bài mới thêm sau khi chạy công cụ vẫn nhận theo tiền tố đường dẫn (10 EXP).
- Khách → đăng nhập: tiến độ trên máy gửi gộp vào tài khoản; đăng xuất: xoá tiến độ của tài khoản khỏi máy.

**Ảnh cấp bậc:** đặt `static/v70/cap/<mã>.webp|png|jpg` rồi chạy lại `tools/xuat_bang_exp.py`; chưa có ảnh thì hiện huy hiệu tròn vàng ghi số bậc.

### V7.0a (02/12/2026, nhánh `claude/sua-treo-bao-tang`) — Sửa treo trang khi vào Bảo tàng quân sự
Chủ dự án báo: trên điện thoại vào menu Bảo tàng là treo. Nguyên nhân (từ V6.9): `v69.js` ẩn chân trang khi Bảo tàng hiện bằng
`chan.hidden = …` trong bộ theo dõi thuộc tính `hidden` của cả trang; gán `hidden = true` lần nữa vẫn sinh bản ghi thay đổi → bộ theo dõi
tự gọi lại không dừng, trang đứng (cả máy tính). Sửa: chỉ gán khi giá trị đổi. Kèm: `v63.js` chỉ bỏ lớp `v63-mo` khi đang có (tránh vòng lặp mỗi khung hình).
Đã thử: Chrome giả lập điện thoại và máy tính — bấm Bảo tàng mở bình thường, trang vẫn phản hồi, bảo tàng 3D chạy.

### V7.0b (02/12/2026, nhánh `claude/xoa-cache-cu`) — Dấu phiên bản cho tệp mã (người đã vào trang vẫn bị treo Bảo tàng)
Sau khi V7.0a lên, máy đã vào hoclichsu.com trước đó vẫn treo ở Bảo tàng: Cloudflare + trình duyệt lưu đệm `.js` 24 giờ
(`cache-control: max-age=86400`), nên vẫn chạy `v69.js` cũ. Kiểm tra trên Chrome: tải lại `v69.js` mới vào bộ đệm → trang Bảo tàng
mở bình thường, bảo tàng 3D tải xong. Sửa: `build_v59.py` (`tach_ma` bước 5) gắn `?v=<băm 10 ký tự nội dung>` vào mọi
`static/*.js|css` và `khong-gian/chung/*.js` không có băm trong tên → đổi nội dung là đổi địa chỉ, trình duyệt và Cloudflare tải bản mới ngay.

## V7.1 (02/12/2026, nhánh `claude/sgk-bai-day-du`) — Sách giáo khoa: bài đầy đủ, bắt đầu từ lớp 6
Theo yêu cầu chủ dự án: nội dung menu Sách giáo khoa mới chủ yếu là đầu mục. Chủ dự án chốt (02/12): **giữ bộ Kết nối tri thức** (mục lục hiện có),
viết **bài dài 2.500–4.000 chữ có ghi nguồn**, làm theo từng lớp, mỗi lớp một PR. Đợt này: **lớp 6, đủ 20 bài**.

- **Bài viết**: `vietsu/static/v71/sgk/lop6/bai-01.html` … `bai-20.html` — 2.501–2.697 chữ/bài, 13–21 ghi chú nguồn (`span.ghi-chu`, số trang), theo
  đúng mục của SGK (bản tái bản trong `Hoc-lich-su/Tai-Lieu-Su`, OCR từng trang), viết lại bằng lời văn riêng; bổ sung từ *Lịch sử Việt Nam* tập 1
  (Viện Sử học, 2017) với số trang. Mỗi bài có mục tìm hiểu thêm, bảng hệ thống, liên hệ; địa danh ghi theo đơn vị hành chính sau sáp nhập 2025 như SGK.
  Không viết lại Ghi nhớ / Câu hỏi ôn tập (vẫn lấy từ `sgk_kntt_lop6.json`).
- **Hiển thị**: `static/v71.js` — mở bài SGK (v58.js) thì tải bài đầy đủ thay cho khối gạch đầu dòng (`.vs58-muc`); giữ tóm tắt, Ghi nhớ, Câu hỏi,
  nút chuyển bài/timeline/sa bàn; ghi chú đánh số và tự liên kết nhân vật bằng `HLS_NOI_DUNG.trangTri` (như chuyên đề V6.6), danh sách ghi chú
  đặt trước dòng “Mở SGK…”. Mục lục lớp ghi “Bài đầy đủ · N chữ”. `v58.js`: thêm `data-ma` cho `.vs58-doc`, bọc khối mục trong `.vs58-muc`.
- **Công cụ**: `tools/build_sgk_bai.py` kiểm tra thẻ (CMS giữ được), ≥ 3 mục h2, mục “Nguồn tham khảo”, ≥ 8 ghi chú, ≥ 2.500 chữ; ghi
  `static/v71/sgk/muc-luc.json`. `build_v59.py` tự gọi và nạp `v71.js`; `pages.yml` chép `v71.js`, `static/v71/`.
- **Dữ liệu lớp 6**: Bài 9 (Trung Quốc cổ đại) và Bài 13 sửa mục cho khớp SGK tái bản (Bài 9 bỏ “Từ Hán đến Tuỳ”, thêm “Tiến trình lịch sử”);
  Bài 18 thêm nút **Sa bàn 3D Bạch Đằng 938**.
- **Tư liệu**: các PDF SGK lớp 8, 9, 11, 12 mới cập nhật trên ổ là **bộ Chân trời sáng tạo, bản mẫu một phần** (lớp 8 hết tr. 51, lớp 9 hết tr. 74,
  lớp 11, 12 vài bài đầu) → chỉ dùng đối chiếu; lớp 7 (KNTT, đủ sách) làm đợt sau, rồi 8–12.
- Đã thử: Chrome 1280 px và 390 px — 20 bài mở đúng, ghi chú, liên kết, nút sa bàn; không lỗi JavaScript.

## V7.2 (02/12/2026, nhánh `claude/tai-khoan-quen-mk`) — Đăng ký mở lại, quên mật khẩu, đăng nhập bằng Google
Theo yêu cầu chủ dự án.
- **Nút Đăng ký | Đăng nhập** hiện lại cho khách (bỏ quy tắc ẩn của V6.9 trong `v69.css`); điện thoại chỉ hiện “Đăng nhập” (hộp có thẻ Đăng ký) để không chèn logo.
- **Quên mật khẩu** (`vs_dang_nhap_them.py`, `vs_thu.py`): `POST /api/v6/quen-mat-khau` gửi thư có liên kết `https://hoclichsu.com/#dat-lai=<mã>`
  (60 phút, dùng 1 lần, chỉ lưu băm SHA-256; trả cùng một câu dù email có hay không; 5 yêu cầu/giờ/IP, 3 thư/giờ/email);
  `POST /api/v6/dat-lai-mat-khau` đổi mật khẩu, đăng xuất mọi thiết bị, đăng nhập luôn. Gửi bằng SMTP (Gmail + mật khẩu ứng dụng).
- **Tiếp tục với Google** (OAuth 2.0 luồng mã): `GET /api/v6/google?ve=` → Google → `GET /api/v6/google/ve` (state + nonce trong cookie 10 phút,
  kiểm aud/iss/exp/email_verified; quay lại chỉ đường dẫn trong trang). Email mới → tạo Thành viên; email đã có → đăng nhập tài khoản đó; bảng `tai_khoan_google`.
  Lỗi quay về `#dang-nhap-loi=<mã>` (hộp đăng nhập báo lỗi tiếng Việt), thành công `#chao` / `#chao-moi` (lời chào).
- `GET /api/v6/tk-cau-hinh` → giao diện chỉ hiện nút Google / “Quên mật khẩu?” khi máy chủ đã cấu hình.
- `v61.js` hộp tài khoản 4 chế độ (đăng nhập, đăng ký, quên, đặt lại); `v59-duong-dan.js` giữ `#…` lúc mở trang (`HLS_HASH0`) trước khi định tuyến.
- Chính sách bảo mật: thêm tài khoản thành viên, tiến độ học, đăng nhập Google, thư đặt lại mật khẩu, yêu cầu xóa tài khoản.
- **Cấu hình trên VPS**: `docs/VPS_AAPANEL.md` › “Gửi thư … và đăng nhập bằng Google”.
- Đã thử: đăng ký → đăng xuất → quên mật khẩu → mở liên kết trong thư → đặt mật khẩu mới → đăng nhập; dùng lại liên kết → 410;
  Google (giả lập Google): tạo mới, đăng nhập lần 2, gộp email đã đăng ký, state sai, aud sai, email chưa xác minh, chống chuyển hướng ra ngoài.

## V7.3 (02/12/2026, nhánh `claude/toi-uu-mobile`) — Tăng tốc bản điện thoại
PageSpeed điện thoại (chủ dự án đo): 59–69, LCP 5,7 s — thành phần lớn nhất là **hộp hỏi cookie** do `do-luong.js` chèn sau khi gọi API,
và ~800 KB mã tải ngay từ đầu tranh băng thông với chữ màn hình đầu. Giao diện không đổi (so ảnh 9 màn hình: không khác).
- **Hộp hỏi cookie dựng sẵn trong HTML** (`build_v59.py` `HOP_COOKIE`, CSS `v69.css`), hiện ngay lần vẽ đầu khi `<html>` có lớp
  `hls-hoi-cookie` (đoạn mã đầu trang thêm nếu chưa chọn). `do-luong.js` gắn nút ngay, gỡ hộp nếu máy chủ tắt đo lường.
- **Tải mã sau lần vẽ chữ đầu tiên** (`tach_ma` bước 6): mọi `<script defer src>` trong `<body>` gom vào một đoạn nạp ở cuối trang,
  chèn lại đúng thứ tự (async=false, giữ id) khi trình duyệt báo FCP (PerformanceObserver 'paint'; thẻ ẩn nạp ngay; dự phòng 3 s).
  `addEventListener('DOMContentLoaded'|'load')` đăng ký muộn vẫn được gọi (bọc) — mã cũ chạy như defer.
- **Ảnh trang trí sau FCP**: linh vật trợ lý và vân trống đồng nền tối chỉ tải khi `<html>` có lớp `hls-da-ve` (CSS `v69.css`).
- **Nén ảnh mạnh hơn** (`nen_anh`, tệp `-n2.webp`): linh vật 65 → 41 KB (cao 220 px), nền trống đồng 122 → 63 KB.
- Lighthouse tại máy (điện thoại, gzip): 0,65–0,73 → **0,86–0,91** (LCP 4,9–6,0 → 2,6 s; TBT 240–400 ms); máy tính 1,0.
  Đã thử: không lỗi JS; EXP (Bộ đề trong khung, Bảo tàng, sa bàn), mở bài theo đường dẫn.

### V7.4 (02/12/2026, nhánh `claude/anh-cap-bac`) — Ảnh 10 cấp bậc khoa cử
Ảnh chủ dự án vẽ (thư mục `Hinh-Anh-Su` trên máy anh Thắng, 1024×1024) → `static/v70/cap/<mã>.webp` 256×256 q80 (14–24 KB/ảnh);
`hocsinh` → `hoc-tro`, `dongsinh`, `tutai`, `cunhan`, `phobang`, `dongtiensi`, `hoanggiap`, `thamhoa`, `bangnhan`, `trangnguyen` theo mã cấp.
`bang-exp.json` trường `anh` đã gán. Huy hiệu thanh trên cùng và thang cấp phóng to quanh khuôn mặt; thông báo “🎓 Đỗ …!” kèm ảnh cấp mới.
Sửa: mô tả trong Hồ sơ học tập không bị căn đều hai bên trên điện thoại.

## V7.5 (02/12/2026, nhánh `claude/sua-giao-dien-0212`) — 6 chỉnh sửa giao diện theo chủ dự án
1. **Không gian lịch sử**: trên web không còn hiện bản đồ SVG vẽ cũ trước bản đồ OpenStreetMap — đầu trang thêm `html.hls-web`,
   `v69.css` giấu SVG và hiện “Đang tải bản đồ…” tới khi `v62.js` gắn `v62-co-map`; OSM lỗi / không WebGL → `v62-loi` hiện lại SVG.
2. **Chủ tịch Hồ Chí Minh**: 7 nút theo 7 chặng (1890 Thơ ấu · 1911 Tìm đường · 1924 Quốc tế · 1941 Về nước · 1945 Chống Pháp ·
   1954 Chống Mỹ · 1969 Di sản; di chuột hiện tên chặng đầy đủ) thay 5 nút cũ (`XUAT_BAN`); giao diện sáng bỏ nền khối `.hcm-board`.
3. **Mặc định giao diện sáng**: chỉ lựa chọn bấm nút mới được nhớ (khóa mới `hls_giao_dien`; khóa cũ `vietsutheme` bị mã V4 tự ghi
   "dark" mỗi lần mở trang nên bỏ qua).
4. **Chân trang**: lề trái/phải 36 px (điện thoại 18 px), khoảng cách cột 48 px — chữ không sát vạch cột menu.
5. **Cột menu kéo được / thu gọn** (`static/v75.js|css`, máy tính): kéo mép cột (200–340 px), kéo hẹp hơn 170 px hoặc bấm nút ‹ ›
   → thu gọn 128 px chỉ còn logo + biểu tượng menu (di chuột hiện tên); nháy đúp mép cột → 250 px. Lưu `localStorage.hls_cot`,
   đầu trang áp sẵn (không nhảy bố cục). Nền trống đồng cố định dời theo cột.
6. **Thoát sa bàn → Không gian lịch sử không nháy trang chủ**: `thoat.js` về `/khong-gian-lich-su/` (trang dựng sẵn) thay `?p=`;
   mở thẳng một mục (đường dẫn mục hoặc `?p=`) → đầu trang thêm `hls-cho-muc` giấu nội dung tới khi `v59-duong-dan.js` chuyển xong.

## V7.7 (02/12/2026, nhánh `claude/sgk-lop-8`) — Sách giáo khoa lớp 8: bài đầy đủ cho 19 bài + 2 chủ đề chung
Theo yêu cầu chủ dự án (02/12, 21:00): “bổ sung lại các lớp 8-9-11-12, biên tập nội dung vào”. Thư mục mới `Tai-Lieu-Su/SGK-LICH-SU`
là **SGK chương trình 2006 (NXB Giáo dục Việt Nam tái bản 2014), đủ sách, trích được chữ**: Lịch sử 7, 8, 9, Lịch sử 11 Nâng cao,
Lịch sử 12 Nâng cao (Lịch sử 9 mã TCVN3 → chuyển Unicode). Giữ mục lục **Kết nối tri thức** như V7.1; dùng các sách này + bộ *Lịch sử Việt Nam*
15 tập (Viện Sử học, 2017) làm nguồn trích dẫn có số trang. Không ghi số trang SGK Kết nối tri thức lớp 8–12 (chưa có sách).

- **Bài viết**: `vietsu/static/v71/sgk/lop8/bai-01.html` … `bai-19.html`, `bai-cd1.html`, `bai-cd2.html` — 2.506–2.938 chữ/bài,
  8–15 ghi chú nguồn/bài, viết lại bằng lời văn riêng theo mục lục KNTT; có bảng hệ thống, mục tìm hiểu thêm, gợi ý tự học; địa danh theo đơn vị
  hành chính sau sáp nhập 2025. Nguồn chính: Lịch sử 8 (Bài 1–30), Lịch sử 7 (Bài 6, 22–28), Lịch sử 11 Nâng cao, Lịch sử 9 (Bài 16),
  Lịch sử Việt Nam tập 1, 3, 4, 5, 13, 14.
- Chủ đề 2 (Biển Đông) theo quan điểm chính thức: đội Hoàng Sa – Bắc Hải (LSVN t4 tr.160–163), triều Nguyễn đo đạc cắm mốc (t5 tr.612–616),
  sự kiện 1974 và giải phóng Trường Sa 1975 (t13 tr.536–537), tuyên bố 1978 (t14 tr.355).
- Bài 8 (Tây Sơn) và Bài 17 (1858–1884) nhắc tới sa bàn 3D Ngọc Hồi – Đống Đa, Đà Nẵng 1858 (nút sa bàn đã có trong `sgk_kntt_lop8.json`).
- Không đổi giao diện, không đổi dữ liệu JSON; `tools/build_sgk_bai.py` → `muc-luc.json` 41 bài (lớp 6 + lớp 8).
- Đã thử: Chrome 1280 px và 420 px — bài mở đúng, ghi chú đánh số, không lỗi JavaScript.


## V7.8 (02/12/2026, nhánh `claude/sgk-lop-9`) — Sách giáo khoa lớp 9: bài đầy đủ cho 21 bài + 3 chủ đề chung
Tiếp yêu cầu chủ dự án (02/12): “bổ sung lại các lớp 8-9-11-12, biên tập nội dung vào”. Cách làm như V7.7: giữ mục lục **Kết nối tri thức**,
nguồn trích dẫn có số trang là SGK chương trình 2006 (Lịch sử 9; Lịch sử 11, 12 Nâng cao; NXB GDVN tái bản 2014) và *Lịch sử Việt Nam* 15 tập (Viện Sử học, 2017).

- **Bài viết**: `vietsu/static/v71/sgk/lop9/bai-01.html` … `bai-21.html`, `bai-cd1.html` (Đô thị, phần 2), `bai-cd2.html` (Văn minh châu thổ, phần 2),
  `bai-cd3.html` (Biển Đông, phần 2) — 2.508–2.895 chữ/bài, 8–11 ghi chú nguồn/bài, viết lại bằng lời văn riêng; địa danh theo đơn vị hành chính sau sáp nhập 2025.
- Ba chủ đề chung không lặp lại lớp 8: CĐ1 đô thị thế kỉ XVII – XVIII → thời Pháp thuộc → Đổi mới (LSVN t4 tr.221–230, t7 tr.142–147, t13 tr.153–154);
  CĐ2 trị thủy, khẩn hoang thời Nguyễn, Nam Kỳ thời Pháp thuộc, thủy lợi sau 1975 (LSVN t5 tr.267–293, t7 tr.103, t8 tr.135, t14 tr.387, t15 tr.255);
  CĐ3 giải phóng Trường Sa 1975, đấu tranh ngoại giao – pháp lí, các vùng biển theo Công ước Luật Biển 1982 và Luật Biển Việt Nam 2012 (LSVN t13 tr.536–540, t14 tr.355–357, t15 tr.363).
- Bỏ các số liệu không kiểm chứng được trong nguồn (vd. lạm phát 1986 chỉ ghi “20%/tháng” theo Lịch sử 12 NC tr.280–281).
- Bài 15 nhắc sa bàn Điện Biên Phủ (nút đã có trong `sgk_kntt_lop9.json`). Không đổi giao diện, không đổi dữ liệu JSON;
  `tools/build_sgk_bai.py` → `muc-luc.json` 65 bài (lớp 6, 8, 9).
- Đã thử bản dựng: bài mở đúng từ menu và từ đường dẫn `/sach-giao-khoa-lich-su/lop-9/…`, ghi chú đánh số, không lỗi JavaScript.

## V7.9 (03/12/2026, nhánh `claude/sgk-lop-11`) — Sách giáo khoa lớp 11: bài đầy đủ cho 13 bài
Tiếp yêu cầu chủ dự án (02/12): “bổ sung lại các lớp 8-9-11-12, biên tập nội dung vào”. 23:55 02/12 anh Thắng chốt thêm:
**mỗi bài chắt lọc 1.500–2.000 chữ là được** → `tools/build_sgk_bai.py` hạ mức kiểm tra từ 2.500 xuống **1.500 chữ**, ghi chú nguồn từ 8 xuống **6**
(các bài lớp 6, 8, 9 đã viết dài hơn vẫn giữ nguyên).

- **Bài viết**: `vietsu/static/v71/sgk/lop11/bai-01.html` … `bai-13.html`. Bài 1–3 viết trước khi đổi yêu cầu (2.500–2.650 chữ);
  bài 4–13 là 1.500–1.650 chữ. Mỗi bài có 6–9 ghi chú nguồn kèm số trang, viết lại bằng lời văn riêng theo mục lục KNTT.
- **Nguồn**:
  - *Thế giới (bài 1–6)*: Lịch sử 11 Nâng cao (Bài 1–9, 15, 18, 23–24, 30–31, 37), Lịch sử 12 Nâng cao (Bài 2–4, 6–9, 11, 31), Lịch sử 8 (Bài 11).
  - *Việt Nam (bài 7–11)*: Lịch sử 7 (Bài 9, 11, 14–16, 18–20, 25, 27), *Lịch sử Việt Nam* tập 1, 3, 5.
  - *Biển Đông (bài 12–13)*: *Lịch sử Việt Nam* tập 4 tr.160–163, tập 5 tr.612–616 (đo đạc, cắm mốc Hoàng Sa thời Gia Long, Minh Mạng),
    tập 13–15, Công ước Luật Biển 1982, Luật Biển Việt Nam 2012.
- Bỏ các chi tiết không tìm thấy trong nguồn (vd. vụ Lệ Chi viên, lệ hồi tị, Hòa ước Véc-xai 1783 → ghi đúng “Hiệp ước Vécxai” theo LS11NC tr.19).
- Bài 7, 8 nhắc nút sa bàn Như Nguyệt 1077, Bạch Đằng 938 đã có trong `sgk_kntt_lop11.json`. Không đổi giao diện, không đổi JSON.
- `muc-luc.json` 78 bài (lớp 6, 8, 9, 11). Đã thử mở bài từ menu: bài đầy đủ hiện đúng, ghi chú đánh số, không lỗi JavaScript.

## V8.0 (03/12/2026, nhánh `claude/sgk-lop-12`) — Sách giáo khoa lớp 12: bài đầy đủ cho 17 bài
Tiếp yêu cầu chủ dự án (02/12): “bổ sung lại các lớp 8-9-11-12, biên tập nội dung vào”, mỗi bài chắt lọc 1.500–2.000 chữ.

- **Bài viết**: `vietsu/static/v71/sgk/lop12/bai-01.html` … `bai-17.html`, 1.504–1.618 chữ/bài, 6–9 ghi chú nguồn có số trang,
  viết lại bằng lời văn riêng theo mục lục KNTT 12.
- **Nguồn**:
  - *Thế giới, ASEAN (bài 1–5)*: Lịch sử 12 Nâng cao (chương trình 2006, NXB GDVN 2014), Hiến chương LHQ, Hiến chương ASEAN, Tuyên bố Cua-la Lăm-pơ 2015.
  - *Việt Nam 1945 – nay (bài 6–14)*: Lịch sử 12 Nâng cao, *Lịch sử Việt Nam* (Viện Sử học, 2017) tập 10–15.
  - *Hồ Chí Minh (bài 15–17)*: 3 cuốn anh Thắng thêm vào thư mục tài liệu — Kỷ yếu hội thảo *Chủ tịch Hồ Chí Minh – Hành trình tìm đường cứu nước*
    (NXB Tổng hợp TP.HCM, 2011, 2 tập, đã OCR ra `Tai-Lieu-Su/_van-ban/CTHCM-DuongCuuNuoc*.txt`), Vũ Kỳ *Truyện kể về Bác Hồ – Những chặng đường
    trường kỳ kháng chiến* (NXB CTQG Sự thật, 2015), *Tiểu sử Chủ tịch Hồ Chí Minh* (NXB CTQG, 1999 — không ghi số trang vì bản điện tử không có).
- Bài 7, 8 nhắc sa bàn Điện Biên Phủ, Thành cổ Quảng Trị (nút đã có trong JSON lớp 12). Không đổi giao diện.
- `tools/build_sgk_bai.py` → `muc-luc.json` 95 bài (lớp 6, 8, 9, 11, 12). Còn lớp 7, 10.
- Đã thử bản dựng: bài 1, 8, 15, 16, 17 mở đúng từ đường dẫn `/sach-giao-khoa-lich-su/lop-12/…`.

## V8.1 (03/12/2026, nhánh `claude/menu-chu-tich-hcm`) — Menu Chủ tịch Hồ Chí Minh: bổ sung từ 3 cuốn sách mới
Yêu cầu chủ dự án (02/12): “Trong thư mục anh cũng đã thêm 3 cuốn sách về Chủ tịch Hồ Chí Minh, e hãy biên nội dung cho Menu của Bác”.
Ba cuốn: Kỷ yếu hội thảo *Chủ tịch Hồ Chí Minh – Hành trình tìm đường cứu nước* (NXB Tổng hợp TP.HCM, 2011, 2 tập — `CTHCM-DuongCuuNuoc*.pdf`,
bản OCR ở `Tai-Lieu-Su/_van-ban/`), Vũ Kỳ *Truyện kể về Bác Hồ – Những chặng đường trường kỳ kháng chiến* (NXB CTQG Sự thật, 2015 — `CauChuyen-Ve-CTHCM.pdf`).

- `vietsu/data/v59_hcm.json`:
  - **3 mốc mới** (37 → 40): 1947 *Từ chùa Một Mái lên Việt Bắc*, 1948 *Ở chiến khu Việt Bắc*, 2006 *Học tập và làm theo tấm gương Hồ Chí Minh*.
  - **8 mốc viết thêm**: 1890 (câu nói của cụ Phó bảng về quan trường), 1910 (Trường Dục Thanh), 1911 (lương 45 phrăng, câu nói trước khi đi),
    1942 (Ngục trung nhật kí), 1945 (48 Hàng Ngang, soạn Tuyên ngôn, “Đồng bào nghe rõ tiếng tôi không?”), 1946 (Tổng tuyển cử, Tết Bính Tuất,
    thư Nam Bộ 31/5), 1975 (Lăng Bác, Thành phố Hồ Chí Minh 2/7/1976), 1987 (Nghị quyết 24C/18.65 của UNESCO).
  - **7 bài viết theo chặng** mỗi bài thêm 1–3 đoạn.
  - Trường mới tùy chọn `nguon_them` (mốc, bài viết chặng): ghi sách + số trang của tư liệu bổ sung, tách khỏi nguồn chính (Tiểu sử của Bảo tàng Hồ Chí Minh)
    để không ghi nhầm nguồn. Mốc không có `trang` thì chỉ hiện `nguon_them`.
- `vietsu/static/v59.js`: dòng nguồn ở popup mốc và bài viết chặng hiện thêm “Tư liệu thêm: …” khi có `nguon_them` (cùng kiểu chữ dòng nguồn cũ, không đổi giao diện khác).
- Số trang Vũ Kỳ là trang in của sách; số trang kỷ yếu là trang in ghi ở chân trang (đã đối chiếu từng chỗ trích).
- Đã thử bản dựng: mở mốc 1946, 1947, 2006 từ `/?p=chu-tich-ho-chi-minh/`, nguồn hiện đúng, không lỗi JS.

## V8.2 (03/12/2026, nhánh `claude/exp-xep-hang`) — Thang EXP khó hơn, viền vàng cấp bậc, Bảng xếp hạng top 50
Theo yêu cầu chủ dự án: lên cấp quá dễ (xem 2–3 sa bàn, đọc 1–2 thời kỳ đã đỗ Tú tài); icon cấp bậc có viền vàng, huy hiệu trên thanh trên cùng nhỏ hơn;
trong Hồ sơ học tập thêm thẻ xem bảng xếp hạng top 50 (STT, Tên, Cấp bậc, EXP).

**Thang EXP mới (`tools/xuat_bang_exp.py` → `static/v70/bang-exp.json`, phiên bản 2)**
- EXP một bài theo công đọc: 5 EXP cho mỗi ~300 chữ, ít nhất 5, nhiều nhất 60 (hồ sơ triều đại: 100). Ví dụ: nhân vật ngắn 5–15,
  mốc Hồ Chí Minh 25, bài SGK đầy đủ (V7.1+, số chữ lấy từ `static/v71/sgk/muc-luc.json`) 40–50, hồ sơ triều đại dài 100.
  Bài mới chưa có trong bản chụp nội dung lấy mức EXP phổ biến của loại bài.
- Sa bàn 50 → **30** (xem phim là việc thụ động); thông thạo triều đại 50 → **100**; khí tài 5, câu hỏi 2 giữ nguyên.
- Tổng 8.586 → **15.836 EXP**. Ngưỡng cấp (tỉ lệ tổng): Học trò 0 · Đồng sinh 240 · **Tú tài 950** (trước 170) · Cử nhân 2.050 · Phó bảng 3.500 ·
  Đồng tiến sĩ 5.000 · Hoàng giáp 6.800 · Thám hoa 8.800 · Bảng nhãn 11.300 · **Trạng nguyên 14.200** (≈ 90 % nội dung).
  Ví dụ: xem 3 sa bàn + đọc hết 2 triều đại kèm nhân vật, sự kiện ≈ 550 EXP → Đồng sinh; Tú tài cần thêm khoảng 8 bài SGK đầy đủ.
- EXP đã lưu **tính lại theo bảng mới**: máy chủ (`vs_tien_do.dong_bo_exp`, chạy khi khởi động và khi `bang-exp.json` đổi) và trình duyệt
  (`tien-do.js` `tinhLai`, cho khách). Người đã học không mất việc đã làm, chỉ đổi số EXP và có thể tụt cấp theo thang mới.

**Chống gian lận (vì bảng xếp hạng công khai)**
- Máy chủ chỉ nhận khóa có trong bảng EXP (bỏ EXP mặc định cho đường dẫn lạ — trước đây tự chế đường dẫn cũng được 10 EXP).
  ⇒ Thêm bài mới phải chạy lại `python3 vietsu/tools/xuat_bang_exp.py` (không `--tinh-lai-cap` để giữ ngưỡng cấp).
- Tối đa **2.000 EXP / tài khoản / ngày** (cỡ 8 giờ đọc); phần vượt trả về `hoan`, trình duyệt giữ trong hàng chờ và gửi lại lần sau.
- Quản trị khóa tài khoản gian lận thì tên tự rời bảng xếp hạng.

**Bảng xếp hạng**
- `GET /api/v6/tien-do/xep-hang`: top 50 (hạng, tên hiển thị, cấp bậc + ảnh, EXP), số người đang học, vị trí của mình (nếu đăng nhập).
  Cùng EXP: ai đạt trước xếp trên. Chỉ tài khoản Thành viên đang hoạt động (quản trị, biên tập không tính — tài khoản thử nghiệm).
  Tên trông như email chỉ hiện phần trước @. Kết quả giữ 30 giây trong bộ nhớ.
- `POST /api/v6/tien-do/xep-hang {an?: bool, biet_danh?: str}`: thành viên tự ẩn/hiện tên, đặt biệt danh. Chính sách riêng tư cập nhật.
- Giao diện (`static/v70.js|css`): Hồ sơ học tập có hai thẻ **📜 Hồ sơ của tôi** / **🏆 Bảng xếp hạng**; ba hạng đầu huy hiệu Tam khôi (dưới);
  dòng của mình tô sáng; ngoài top 50 hiện “Bạn đang đứng thứ N”; khách thấy nút Đăng ký / Đăng nhập. Mở thẳng: `#bang-xep-hang`.
- “Cách nhận EXP” trong hồ sơ viết lại theo quy tắc mới.

**Biệt danh + huy hiệu Tam khôi (bổ sung theo yêu cầu chủ dự án cùng ngày)**
- Thành viên tự đặt **biệt danh** hiện trên bảng (ô dưới bảng xếp hạng; để trống = tên tài khoản). 2–24 ký tự (chữ, số, khoảng trắng, . ' - _),
  phải có chữ cái; không trùng biệt danh người khác (không phân biệt hoa thường); chặn từ thô tục, email, địa chỉ web, tên mạo danh Ban biên tập;
  đổi tối đa 5 lần / ngày. Bảng `xep_hang_cai_dat` (an, biet_danh) thay cho `xep_hang_an`.
- Ba hạng đầu mang **huy hiệu Tam khôi** thay số thứ tự: đài hoa văn mây vàng / bạc / đồng, dải lụa đỏ, lòng sơn son chữ số Hán trang trọng
  壹 · 貳 · 參, hạng nhất thêm hỏa châu; dưới tên ghi “Đệ nhất / nhị / tam danh”, dòng tô màu kim loại tương ứng.
  Ảnh `static/v70/hang/hang-1..3.svg` vẽ bằng `tools/ve_huy_hieu_top.py` (chữ chuyển thành nét từ Noto Serif CJK Bold — SIL OFL, không cần phông Hán trên máy người xem).

**Giao diện khác**
- Ảnh cấp bậc (huy hiệu, hồ sơ, thang khoa cử, bảng xếp hạng) có viền vàng + quầng sáng; cấp chưa đạt chỉ xám ảnh, viền vẫn vàng.
- Huy hiệu trên thanh trên cùng nhỏ hơn: cao 36 → 30 px, ảnh 28 → 24 px (điện thoại: 40 → 32 px, ảnh 30 → 24 px).
- Tay kéo / nút thu gọn cột menu (V7.5) không còn nổi đè lên cửa sổ hồ sơ.

**Kiểm tra**: máy chủ thật (FastAPI + SQLite tạm) với 64 người học giả lập; API: thưởng triều đại, giới hạn ngày (2.000 EXP, phần dư `hoan`),
khóa lạ bị từ chối, ẩn tên cần X-HLS, tính lại EXP khi đổi bảng; Chromium 1440 px sáng/tối và 390 px: hai thẻ, bảng 50 dòng, vị trí của mình,
bật/tắt ẩn tên, liên kết `#bang-xep-hang`, khách; không lỗi JS.

## V8.3 (03/12/2026, nhánh `claude/sap-xep-nhan-vat`) — Trang Nhân vật lịch sử theo dòng thời gian
Theo yêu cầu chủ dự án: bỏ cách chia “Việt Nam 69 / Trung Quốc 9 / Nhân vật khác 254” (nhóm “khác” chứa nhiều nhân vật Việt Nam),
xếp 332 hồ sơ theo mạch lịch sử, thêm bộ lọc. Không xoá, không thêm, không sửa nội dung hồ sơ nào.

**Phân loại (`tools/phan_loai_nhan_vat.py` → `static/v83/nhan-vat.json` + báo cáo `docs/NHAN_VAT_PHAN_LOAI.md`)**
- Đọc dữ liệu từ ứng dụng đã dựng (mọi lớp `persons` + danh sách nhân vật của từng triều đại trên Dòng thời gian).
- Chỉ xếp khi dữ liệu nói rõ, theo thứ tự căn cứ: (1) hồ sơ nằm trong danh sách nhân vật của một triều đại trên Dòng thời gian;
  (2) vai trò ghi rõ triều đại (“Vua thứ 2 · Nhà Lý”, “thời Trần”, “Tướng nhà Đông Hán”); (3) vai trò nhắc sự kiện định nghĩa thời kỳ
  (“khởi nghĩa Lam Sơn”, “Hai Bà Trưng”); (4) nhóm nguồn `kind` (“Thời Nguyễn – kháng Pháp thế kỉ XIX”, “Phong trào yêu nước đầu thế kỉ XX”);
  (5) năm sinh – mất cho nhân vật từ thế kỷ XIX (gắn mọi thời kỳ mà quãng đời trưởng thành đi qua; thời kỳ chính theo mốc năm trong vai trò,
  sống quá 1955 → “từ 1945”, còn lại thời kỳ chiếm nhiều năm nhất). Không đủ căn cứ → “Chưa phân loại”.
- 12 thời kỳ theo đề xuất + “Nhân vật thế giới và đối chiếu lịch sử” + “Chưa phân loại”. Mỗi hồ sơ hiện **một lần** ở thời kỳ chính;
  70 hồ sơ gắn nhiều thời kỳ vẫn tìm thấy khi lọc thời kỳ khác (vd. Lê Lợi: Minh thuộc – Lam Sơn và Lê sơ).
- Kết quả: 8 · 24 · 15 · 21 · 39 · 13 · 16 · 42 · 12 · 54 · 38 · 40 (12 thời kỳ) + 9 thế giới + 1 chưa phân loại (Hồ Xuân Hương:
  “cuối thế kỉ XVIII – đầu XIX”, giao thời ba triều) = **332**.
- Nhân vật nước ngoài có trận đánh / mốc gắn trực tiếp với một thời kỳ Việt Nam xếp vào thời kỳ đó, nhóm “Nhân vật nước ngoài liên quan trực tiếp”
  (Hốt Tất Liệt, Toa Đô, Mã Viện, Tô Định, Cao Biền, Liễu Thăng, Sầm Nghi Đống, Chế Bồng Nga); còn lại vào mục thế giới.
- Loại hồ sơ: truyền thuyết (6), hồ sơ nhóm (5: Hùng Vương, Lưu Bang – Hạng Vũ, Tam Quốc, Thơ Đường, Khang Hy – Càn Long), văn học / văn hóa (2).
  Triệu Đà, Sĩ Nhiếp mang nhãn “Quan điểm sử cổ” theo dữ liệu.
- Vai trò (8 nhóm) nhận từ chữ trong trường vai trò. Trong mỗi thời kỳ: vua chúa → lãnh đạo khởi nghĩa, anh hùng → tướng, quan, chính trị →
  văn hóa, tôn giáo → nước ngoài liên quan; mỗi nhóm theo mốc năm; hồ sơ chỉ ghi “thế kỷ …” vào cuối mục “Chưa xác định rõ niên đại”.
- Lỗi dữ liệu phát hiện: mục “Nhà Nguyên” (Trung Quốc, mã `nguyen`) của Dòng thời gian chứa cả Gia Long, Minh Mạng, Nguyễn Tri Phương — bỏ qua khi xếp.
- **Thêm / sửa hồ sơ nhân vật → chạy lại `python3 vietsu/tools/phan_loai_nhan_vat.py`** (sau `build_v59.py`). Hồ sơ thêm qua CMS chưa có trong
  tệp phân loại vẫn hiện, ở mục “Chưa phân loại”.

**Giao diện (`static/v83.js|css`, móc vào `v45.js` render)**
- Dòng giới thiệu mới; ô tìm kiếm (không dấu cũng tìm được; theo tên, tên khác, niên đại, vai trò, triều đại, thời kỳ, sự kiện, nhân vật liên quan);
  5 bộ lọc bật cùng lúc: thời kỳ, triều đại / chính thể (danh sách theo thời kỳ đang chọn), vai trò, phạm vi (Việt Nam / Trung Quốc / khác),
  loại hồ sơ; nút “Xoá bộ lọc”; số hồ sơ phù hợp; khi rỗng có lời nhắn + nút xoá lọc.
- Mặc định theo dòng thời gian Việt Nam: hàng nút nhảy tới từng thời kỳ (kèm số hồ sơ), mỗi thời kỳ có số thứ tự, mốc, số hồ sơ đếm từ dữ liệu,
  ghi chú “cùng thời” / “niên đại ước lệ”.
- Thẻ giữ nguyên lớp, ảnh và cách mở hồ sơ cũ (đã so 332 ảnh trước/sau: trùng khớp); thêm nhãn triều đại (khi niên đại chưa ghi), phạm vi
  nước ngoài, loại hồ sơ. Điện thoại: bộ lọc 2 cột, thẻ 1 cột, hàng thời kỳ cuộn ngang, không tràn khung.
- Trang cho máy tìm kiếm (`build_seo.py`): danh sách đầy đủ ở chân trang nhóm theo thời kỳ thay vì theo chữ cái.
- Chưa tải được tệp phân loại (bản offline mở bằng file://) → tự quay về cách chia cũ sau tối đa 4 giây.

**Kiểm tra**: 332 thẻ / 332 hồ sơ khác nhau trước và sau; lọc Lê sơ (23, gồm người khởi nghĩa Lam Sơn), Lê sơ + tướng lĩnh (5), Trung Quốc (14),
truyền thuyết (6), hồ sơ nhóm (5), Trần – Hồ + Nhà Hồ (3), tìm “bach dang” (4), “Lam Sơn” (13), tìm rỗng → thông báo + xoá lọc; mở thẻ Trần Hưng Đạo
đúng hồ sơ và đường dẫn; nhảy tới thời kỳ; giao diện sáng / tối; 390 px không thẻ nào tràn; không lỗi JS.


## V8.5 (04/12/2026, nhánh `claude/menu-bai-viet-su`) — Menu Bài viết sử, menu điện thoại 5 mục + "Thêm"

Theo yêu cầu chủ dự án: thêm nơi chứa các bài viết nằm ngoài dòng thời gian và hồ sơ nhân vật; tối ưu menu điện thoại khi có thêm mục.

- `static/v85.js`, `static/v85.css` (nạp sau v84 trong `build_v59.py`, `pages.yml`).
- **Bài viết sử**: nút trên thanh bên (sau Bảo tàng quân sự) và menu dưới; trang mục `#vs85Articles` có tab "Tất cả" + mỗi chuyên mục CMS (kèm số bài), thẻ bài có ảnh đại diện (thiếu ảnh → nền trống đồng), chuyên mục, ngày, phút đọc, tóm tắt; bấm mở `/bai-viet/<đường dẫn>`.
- API công khai `GET /api/v6/bai-viet-su` (vs_baiviet.py): chuyên mục + tối đa 300 bài đã xuất bản, lưu đệm 120 s.
- Bố trí **Tạp chí** (anh Thắng chọn 04/12/2026 trong 3 phương án A Tạp chí / B Lưới thẻ / C Dòng tin; B, C đã bỏ): bài mới nhất nổi bật ảnh lớn + 2 bài bên + lưới "Bài viết khác"; điện thoại: bài nổi bật rồi các hàng gọn ảnh nhỏ bên trái.
- **Menu điện thoại (≤ 560 px)**: 5 mục chính + nút "Thêm" (chấm đỏ tới lần mở đầu tiên) mở ngăn kéo từ dưới lên (vuốt xuống / chạm nền / Esc để đóng) với các mục còn lại kèm mô tả ngắn. Nút gốc vẫn nằm trong thanh (ẩn bằng CSS) nên v52/v54/v59-duong-dan/v60-cms vẫn dùng được; mục ẩn trong CMS không hiện trong ngăn kéo; máy rộng hơn 560 px vẫn hiện đủ các mục.
- Đường dẫn `/bai-viet-su/`: v59-duong-dan.js (MUC + sự kiện `hls:bai-viet-su`), build_v59.py (base, chống nháy, chân trang), build_seo.py (trang chuyên mục + 404), build_duong_dan.py (404).
- CMS › Thanh menu: thêm mục `articles` (vs_noidung.py, quan-tri.js, v60-cms.js).

## V8.6 (04/12/2026, nhánh `claude/doc-bai-trong-khung`) — Đọc bài viết sử trong khung nội dung

Theo yêu cầu chủ dự án: bấm bài trong mục Bài viết sử thì bài vẫn nằm trong khung nội dung, cột menu bên trái như các trang khác.

- `static/v85.js`: thẻ bài trỏ tới `bai-viet-su/<đường dẫn>/`; bấm (không giữ Ctrl/⌘) thì đọc ngay trong `#vs85Articles` (ẩn đầu mục, tab, danh sách): nút "‹ Bài viết sử", chuyên mục (bấm → danh sách tab đó), tiêu đề, ngày, phút đọc, tác giả, ảnh đại diện, tóm tắt, nội dung (`.hls-bai`, ghi chú + tự liên kết qua `HLS_NOI_DUNG.trangTri`), thẻ, nút Chia sẻ, "Bài liên quan". Breadcrumb: HỌC LỊCH SỬ / Bài viết sử / <tên bài>.
- API công khai `GET /api/v6/bai-viet-su/{dd}` (vs_baiviet.py): bài đã xuất bản, nội dung đã làm sạch, chuyên mục, thẻ, 3 bài liên quan; 404 nếu không có.
- `static/v59-duong-dan.js`: `dinhTuyen` truyền đường dẫn cho `MUC[...].mo(duong)`; `bai-viet-su/<bài>/` mở đúng bài; sự kiện `hls:bai-viet-su` mang `detail.bai` để đặt địa chỉ; đóng hồ sơ mở từ bài thì địa chỉ trở về bài.
- `static/v69.js`: tiêu đề tab = tên bài khi đang đọc, "Bài viết sử – Học Lịch Sử" ở danh sách.
- `/bai-viet/<đường dẫn>` (máy chủ dựng, có schema Article) giữ nguyên cho công cụ tìm kiếm và liên kết đã chia sẻ.
- Đọc dạng cửa sổ (theo yêu cầu bổ sung): bấm thẻ bài ở danh sách → bài mở trong khung cửa sổ chung của trang (`v21OpenCustomModal`, cùng kiểu hồ sơ nhân vật; Vừa/Rộng/Full, Chia sẻ), địa chỉ đổi thành `bai-viet-su/<bài>/`, đóng cửa sổ hoặc Quay lại → về danh sách. Cuối cửa sổ: "Đọc toàn trang ›", "Bài cùng chuyên mục", Bài liên quan (mở tiếp trong cửa sổ). Bài đã tải được nhớ lại (không gọi API lần hai).
- Tên người viết (theo yêu cầu): `ten_tac_gia()` trong vs_baiviet.py — bài do tài khoản **Quản trị** viết hiện "Học Lịch Sử" (schema Article: Organization), bài của Biên tập/thành viên hiện tên của họ, bài không rõ người viết hiện "Học Lịch Sử". Áp cho trang đọc trong app, cửa sổ, `/api/v6/bai-viet-su*` và trang `/bai-viet/<đường dẫn>`; không sửa dữ liệu đã lưu (10 bài SEO đăng bằng tài khoản anh Thắng hiện "Học Lịch Sử").

## V8.7 (04/12/2026, nhánh `claude/exp-bai-viet-su`) — EXP khi đọc hết Bài viết sử

Theo yêu cầu chủ dự án (chọn "tự tính theo độ dài"): bài mới đăng lên trong mục Bài viết sử, người học đọc hết được cộng EXP.

- Khóa tiến độ mới `v:<đường dẫn bài>`. EXP = 5 cho mỗi ~300 chữ, ít nhất 5, tối đa 60 (cùng quy tắc `exp_bai` của tools/xuat_bang_exp.py), tính từ nội dung CMS.
- Máy chủ: `vs_baiviet.bang_exp_bai_viet()` (bài đang công khai → EXP, giữ 60 s), API công khai `GET /api/v6/bai-viet-su-exp`; `vs_tien_do.exp_cua` nhận `v:` → bài mới tự có EXP, bài gỡ/về nháp không nhận khóa mới (EXP đã cộng giữ nguyên); sửa độ dài bài thì EXP đã lưu tính lại khi đồng bộ bảng.
- Trình duyệt: `khong-gian/chung/tien-do.js` tải bảng EXP bài viết sau bang-exp.json; `v70.js` theo dõi đọc hết cả trong cửa sổ (đường dẫn `bai-viet-su/<bài>/`) lẫn trang đọc toàn trang (`#vs85Doc`, cuộn theo trang), thẻ "📖 Đọc hết bài để nhận +N EXP" / "✓ Đã học"; Hồ sơ học tập thêm dòng "Bài viết sử" và cách nhận EXP; `v85.js|css` dấu "✓ Đã học" trên thẻ bài.
- Ngưỡng cấp bậc không đổi (cố định khi thêm nội dung, như V8.2).

## V8.8 (04/12/2026, nhánh `claude/quan-ly-thanh-vien`) — Trang Quản lý thành viên trong /admin

Theo yêu cầu chủ dự án: làm lại mục Tài khoản trong quản trị (đổi tên menu thành "Thành viên", tiêu đề "Quản lý thành viên").

- Bộ đếm đầu trang: tổng tài khoản, thành viên, quản trị & biên tập, đã có EXP, đã khóa. Dòng đếm theo bộ lọc: "Tìm thấy X / Y tài khoản".
- Bộ lọc: tìm tên / email / biệt danh (không phân biệt dấu), vai trò, trạng thái, cấp bậc (10 bậc), đã có / chưa có EXP; sắp xếp mới / cũ, EXP cao / thấp, tên A–Z, đăng nhập gần nhất, học gần nhất; nút "Xóa bộ lọc". Bộ lọc giữ nguyên khi trang tải lại sau thao tác khóa / đổi vai trò.
- Bảng: cột STT (đánh liên tục qua các trang, 50 dòng / trang), cấp bậc (ảnh tròn viền vàng + "Bậc n/10"), EXP (số việc đã học, hạng trên bảng xếp hạng hoặc "Ẩn khỏi bảng xếp hạng"), ngày đăng ký, đăng nhập / học gần nhất, biệt danh. Thao tác khóa / đổi vai trò / đặt lại mật khẩu giữ như cũ. Ô "Thêm tài khoản" thu gọn xuống cuối trang.
- Máy chủ: `GET /api/v6/tai-khoan?kem=exp` (chỉ quản trị, chỉ đọc) trả `{tai_khoan, cap}` kèm EXP, cấp bậc, số việc, lần học gần nhất, biệt danh, hạng. Gọi không có `kem` trả danh sách như cũ.
