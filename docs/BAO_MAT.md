# Bảo mật hoclichsu.com — rà soát 02/12/2026 (V7.6)

Rà soát mã máy chủ (124 đường API), cấu hình nginx/Docker trong repo và kiểm tra thụ động trang thật (chỉ đọc, không tấn công).

## Đã tốt (giữ nguyên)
- Mọi API **ghi / sửa / xóa** đều kiểm quyền (phiên quản trị/biên tập hoặc mã quản trị); thao tác bằng cookie bắt header `X-HLS` + cùng nguồn (chống CSRF).
- Mật khẩu băm **scrypt**, phiên lưu dạng băm SHA-256, cookie `HttpOnly; Secure; SameSite=Lax`; đổi mật khẩu → đăng xuất thiết bị khác.
- SQL dùng tham số (không ghép chuỗi), HTML bài viết/nội dung CMS qua bộ lọc danh sách trắng `vs_lamsach.py`; ảnh tải lên được mã hóa lại thành WebP (không lọt SVG/mã độc).
- `/docs`, `/openapi.json`, `.env`, `.git`, CSDL, mã nguồn **không** truy cập được từ Internet (404); kho git đặt ngoài thư mục web.
- `/admin` có CSP chặt, chống nhúng khung; HTTPS + HSTS qua Cloudflare; không có khóa bí mật trong repo.
- Quên mật khẩu: mã một lần 60 phút, chỉ lưu băm, không lộ email nào đã đăng ký; Google OAuth có state + nonce, chống chuyển hướng ra ngoài.

## Đã vá trong V7.6
| # | Mức | Vấn đề | Sửa |
|---|---|---|---|
| 1 | **Cao** | Sau Cloudflare, máy chủ CMS thấy IP **máy biên Cloudflare** thay vì IP người dùng → mọi giới hạn tần suất (240 yêu cầu API/phút, 5 đăng ký/giờ, 10 lần đăng nhập sai) áp chung cho cả nhóm người dùng cùng máy biên: lúc ra mắt đông người sẽ bị **429 hàng loạt**; kẻ dò mật khẩu khóa lây người khác. | `vs_core.client_ip`: chỉ khi kết nối đến từ dải IP Cloudflare mới dùng `CF-Connecting-IP` (không giả được). |
| 2 | Trung bình | Chặn dò mật khẩu chỉ theo IP → botnet nhiều IP dò được một tài khoản. | Thêm 10 lần sai / 15 phút / **email**. |
| 3 | Trung bình | Trang tĩnh (trang chủ, bài) thiếu tiêu đề bảo mật: có thể bị nhúng vào khung trang lạ (clickjacking), đoán sai kiểu tệp. | `tools/vps/nginx-hoclichsu.conf`: X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, CSP `frame-ancestors`. **Cần dán lại vào aaPanel.** |
| 4 | Thấp | `/api/health` công khai phiên bản phần mềm và việc có khóa AI. | Chỉ trả `{"ok": true}`. |
| 5 | Thấp | Quản trị đặt mật khẩu mới cho người khác nhưng phiên cũ của người đó vẫn sống. | Xóa mọi phiên của tài khoản đó. |

## Chủ dự án cần làm (máy chủ, Cloudflare, tài khoản) — theo thứ tự ưu tiên
1. **Tường lửa máy chủ gốc**: nếu chưa chặn, ai biết IP gốc của VPS có thể vào thẳng, bỏ qua Cloudflare (lá chắn DDoS, WAF). aaPanel → Security → chỉ mở 80/443 cho **dải IP Cloudflare**; cổng SSH và cổng aaPanel chỉ mở cho IP nhà/văn phòng.
2. **aaPanel**: bật 2FA (Google Authenticator), đặt "Security entrance" (đường vào bí mật), đổi cổng mặc định, cập nhật bản mới.
3. **SSH**: đăng nhập bằng khóa, tắt đăng nhập mật khẩu cho root, cài Fail2ban (có sẵn trong App Store aaPanel).
4. **Gỡ phần mềm không dùng** (nếu VPS không chạy site khác cần chúng): phpMyAdmin, MySQL, Apache, OpenLiteSpeed, PHP — hoclichsu.com chỉ cần nginx + Docker (CSDL SQLite); bớt chỗ để tấn công.
5. **Cloudflare**: SSL/TLS = *Full (strict)*; bật *Always Use HTTPS*, *Bot Fight Mode*; WAF quy tắc giới hạn tần suất cho `/api/v6/dang-nhap`, `/api/v6/dang-ky`, `/api/v6/quen-mat-khau` (gói miễn phí có 1 quy tắc).
6. **Sao lưu ngoài máy**: `/www/hoclichsu-du-lieu` (CSDL, `.env`, ảnh tải lên) — sao lưu hằng ngày ra nơi khác (Google Drive / S3 qua aaPanel Backup), thử khôi phục 1 lần.
7. **Tài khoản**: bật 2FA cho GitHub, Google (mr.thangvt, truongthangadw), Cloudflare, nhà cung cấp VPS; bảo vệ nhánh `main` trên GitHub (chỉ merge qua PR); bật Dependabot.
8. **Bí mật**: `VIETSU_ADMIN_TOKEN` ≥ 32 ký tự ngẫu nhiên, chỉ trong `.env`; đổi ngay nếu từng gửi qua chat/email. Mật khẩu ứng dụng Gmail và Client secret Google cũng vậy.
9. **Cập nhật định kỳ**: bật `unattended-upgrades` cho Ubuntu; container tự dựng lại khi có bản mới (thư viện Python được cập nhật theo).

## Ghi chú
- Tài khoản quản trị dùng email Gmail thì đăng nhập Google cũng vào được quyền quản trị → bảo vệ tài khoản Google đó bằng 2FA.
- Lần rà soát sau: khi thêm chức năng có dữ liệu người dùng mới (bình luận, bảng xếp hạng, thanh toán…).
