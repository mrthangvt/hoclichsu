# SEO và hiển thị trên trợ lý AI — Học Lịch Sử (V6.9, 01/12/2026)

Mục tiêu (chủ dự án, 01/12/2026): hoclichsu.com lên top tìm kiếm Google và được các trợ lý AI (Gemini, ChatGPT, Claude,
Perplexity, Copilot…) đọc, trích dẫn khi người dùng hỏi về lịch sử Việt Nam.

## 1. Vì sao phải làm lại

- Trang chủ là ứng dụng một trang (dòng thời gian, popup, sa bàn) — nội dung chỉ hiện sau khi chạy JavaScript.
  Bot của ChatGPT, Claude, Perplexity **không chạy JavaScript**; Googlebot chạy nhưng chậm và hay bỏ sót.
- 650 đường dẫn chia sẻ cũ (`/nhan-vat-lich-su/tran-hung-dao/`…) chỉ có tiêu đề + mô tả rồi chuyển về `/?p=…` bằng script:
  máy tìm kiếm thấy trang gần như rỗng.
- Trang chủ nặng 4,1 MB (3 MB ảnh nhúng base64).

## 2. Đã làm (tự chạy mỗi lần deploy và mỗi đêm 03:17)

| Phần | Tệp |
|---|---|
| Xuất nội dung từng bài từ chính ứng dụng (Chrome ẩn, kèm nội dung sửa trong CMS) | `vietsu/tools/xuat_noi_dung.py` |
| Dựng trang tĩnh đủ nội dung cho mọi đường dẫn + trang chuyên mục + Giới thiệu/Liên hệ/Chính sách/Điều khoản | `vietsu/tools/build_seo.py`, giao diện `static/v69/trang.css` |
| Báo IndexNow (Bing → ChatGPT tìm kiếm, Copilot; Yandex…) các trang đổi | `vietsu/tools/bao_indexnow.py`, bước cuối `pages.yml` |
| Bản chụp nội dung dự phòng (khi bước Chrome lỗi) | `vietsu/data/noi_dung_seo.json.gz` |

Mỗi trang bài có: `<h1>`, câu mở đầu trả lời thẳng “X là ai/là gì”, thẻ thông tin nhanh (niên đại, vai trò…), toàn văn bài,
ghi chú nguồn, liên kết nội bộ (liên quan, cùng chuyên mục, đường dẫn phân cấp), ngày cập nhật thật (đổi khi nội dung đổi),
nút “Xem trên dòng thời gian tương tác” (`/?p=<đường dẫn>`), dữ liệu cấu trúc schema.org: `Article` + `Person`/`Event`/
`LearningResource`, `BreadcrumbList`, `Organization`, `WebSite`; trang chuyên mục `CollectionPage` + `ItemList`.

Các tệp ở gốc trang: `robots.txt` (chào đón Googlebot, Bingbot, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot,
Google-Extended…), `sitemap.xml` (có `lastmod`), `llms.txt` + `llms-full.txt` (mục lục và toàn văn cho mô hình ngôn ngữ),
khoá IndexNow `78a356685a73db59c301eabb3f7777f0.txt`, `static/seo/ban-ghi.json` (băm nội dung + ngày cập nhật).

Quy tắc chất lượng:
- Bài có dưới **600 ký tự** nội dung riêng vẫn có trang cho người đọc nhưng gắn `noindex` và không vào sitemap — trang mỏng
  kéo điểm chất lượng cả website xuống. Viết dài thêm (trong CMS hoặc dữ liệu) → lần dựng sau tự vào sitemap.
- Hai bài trùng tên (ví dụ hai hồ sơ “Âu Lạc”): bản ít nội dung trỏ `canonical` về bản nhiều nội dung.
- Bản GitHub Pages (mrthangvt.github.io/hoclichsu) gắn `noindex`, `canonical` về hoclichsu.com — không tranh chỗ với trang chính.
- `/nhan-vat/<slug>` (trang hồ sơ cũ của máy chủ CMS) chuyển 301 sang `/nhan-vat-lich-su/<slug>/`.

## 3. Việc chủ dự án cần làm (một lần, khoảng 30 phút)

1. **Google Search Console** (search.google.com/search-console) → Thêm thuộc tính *Miền* `hoclichsu.com` → thêm bản ghi TXT
   vào DNS tên miền → Xác minh → *Sơ đồ trang web* → gửi `https://hoclichsu.com/sitemap.xml`.
2. **Bing Webmaster Tools** (bing.com/webmasters) → *Nhập từ Google Search Console* (một nút). ChatGPT tìm kiếm và Copilot
   dùng chỉ mục của Bing nên bước này quan trọng ngang Google.
3. **aaPanel → Website → hoclichsu.com → Config**: dán lại khối trong `tools/vps/nginx-hoclichsu.conf` (thêm nén gzip,
   lưu đệm ảnh/font, kiểu tệp cho llms.txt) → Save.
4. **Hộp thư `lienhe@hoclichsu.com`** (aaPanel Mail hoặc chuyển tiếp email của nhà cung cấp tên miền) — địa chỉ này in trên
   trang Liên hệ, Chính sách bảo mật. Đổi địa chỉ khác: biến `HLS_EMAIL` trong `pages.yml` hoặc hằng `EMAIL` trong `build_seo.py`.
5. Sau 1–2 tuần: Search Console → *Trang* (bao nhiêu trang đã lập chỉ mục), *Hiệu suất* (từ khóa, lượt nhấp).

## 4. Nội dung — phần quyết định thứ hạng

Kỹ thuật chỉ mở cửa; thứ hạng do **độ sâu và độ tin cậy của bài**. Hiện (01/12/2026) chỉ 232/635 bài đủ dài để lập chỉ mục:
- Triều đại/thời kỳ: 44/49 (bài chuyên đề v66 — tốt).
- Bài SGK: 128/128; mốc Hồ Chí Minh: 39/39.
- **Nhân vật: chỉ ~10/332** đủ 600 ký tự riêng; nhiều nhân vật lớn (Trần Hưng Đạo, Nguyễn Trãi, Quang Trung…) chỉ 2–3 câu.
- **Sự kiện: ~7/75**; 31 popup chiến trận chỉ 1–2 câu.

Ưu tiên viết (như bài chuyên đề v66: 1.500–3.000 chữ, ghi chú nguồn đến trang sách, câu mở đầu trả lời thẳng câu hỏi):
1. 40 nhân vật được tìm nhiều nhất (Hai Bà Trưng, Ngô Quyền, Lý Thường Kiệt, Trần Hưng Đạo, Lê Lợi, Nguyễn Trãi, Quang Trung,
   Hồ Chí Minh, Võ Nguyên Giáp…).
2. 31 trận đánh/chiến dịch có sa bàn hoặc trong SGK (Bạch Đằng 938/1288, Như Nguyệt, Chi Lăng, Ngọc Hồi – Đống Đa,
   Điện Biên Phủ, Hồ Chí Minh 1975…).
3. Phần còn lại theo lượt tìm trong Search Console.
