# Kết nối mạng xã hội – 06/12/2026
Theo yêu cầu chủ dự án: thêm nút Fanpage, Group, TikTok, YouTube vào menu bên phải và trường quản trị thay đổi link.

## Sử dụng
Quản trị → Menu & trang chủ → Menu bên phải · Mạng xã hội → nhập URL HTTPS đầy đủ → Lưu mạng xã hội → tải lại website.
Không đặt link mặc định vì chưa được cung cấp. Xóa URL và lưu để ẩn nút đó; tất cả trống thì ẩn cả cụm.
Desktop: cụm ở .v24-toptools (thanh công cụ phía trên bên phải), biểu tượng và nhãn, màn hình hẹp dùng biểu tượng. Mobile: hàng nút dưới .mobile-sections.
Không nhúng script mạng xã hội. Link mở tab mới với noopener noreferrer. Server và client kiểm tra HTTPS, domain nền tảng, không credential hoặc cổng khác 443. Chỉ Quản trị được PUT/DELETE. Dùng API CMS công khai đã có.
Sau merge/deploy ban đầu, thay link chỉ cần tải lại trang, không cần build.

## Kiểm thử
- Đã phân tích cú pháp hai JS và kiểm tra logic URL client với 11 trường hợp hợp lệ/không hợp lệ.
- Cần chạy Python compile, test API thật bằng tài khoản Quản trị/Biên tập viên, thử lưu, xóa, domain giả, URL chứa credential/cổng sai; xác minh audit log.
- Build theo pages.yml, desktop 1440/1024, mobile 390/320, theme sáng/tối, mở tab mới, reload và chuyển route. Kiểm tra không tràn vùng top, không trùng nút, nút login/theme vẫn hoạt động; không đổi UI ngoài cụm được yêu cầu.
- Chưa chạy trình duyệt hoặc production trong phiên này; PR riêng, không merge tự động.
- PR #130 cũng chỉnh backend cấu hình và admin index; kiểm tra lại khi tích hợp, không ghi đè chức năng SEO/GA4.
