# SEO website và kết nối GA4
## Phạm vi
- Admin › SEO website: trang chủ và 9 đường dẫn danh mục chính, không thay thế SEO riêng từng bài.
- Lưu vào CMS, không ghi đè tệp dữ liệu mặc định. Xóa cả hai trường = khôi phục mặc định.
- Build SEO đọc API /api/v6/seo, sinh HTML và seo.json giống PR #128; dùng cấu hình xuất lần trước nếu API lỗi. Trang tĩnh cập nhật sau build đêm 03:17 giờ Việt Nam hoặc GitHub Actions › Run workflow. Không khẳng định lưu CMS đồng nghĩa đã cập nhật HTML ngay.
- GA4: dùng trường Property ID hiện có. Nút kiểm tra chỉ đọc cấu hình đã lưu và gọi một runReport, không thay đổi số liệu.
- Property ID thật và khóa service account chưa lấy được. Không đưa khóa vào GitHub. Mã G-… không phải Property ID.

## Kiểm thử trước merge
1. Python compile các file sửa, node --check hai JS quản trị; chạy website với DB thử.
2. Tài khoản quản trị lưu, sửa, xóa SEO từng mục; biên tập viên không được ghi qua API; thử chuỗi HTML, trường dài, route sai.
3. GET /api/v6/seo chỉ trả title/description, không có khóa GA.
4. Build _site và _vps; chạy check_seo_sidecar.py cả hai, kiểm title, description, OG/Twitter; canonical, robots, H1 và giao diện giữ nguyên. Kiểm route chi tiết không nhận metadata của mục cha.
5. Kiểm tra form, bộ đếm và bản xem trước desktop/mobile; đổi mục không mất dữ liệu đã lưu; sau build kiểm HTML trực tiếp.
6. GA4: lưu đúng Property ID, khóa service account cấp Viewer; kiểm nút kết nối, thử trường hợp thiếu khóa, thiếu ID, quyền 403; kiểm báo cáo 7/28 ngày.
7. Không triển khai khi chưa kiểm thử. Không thay đổi sa bàn, cache, EXP hoặc cơ chế đăng nhập.
