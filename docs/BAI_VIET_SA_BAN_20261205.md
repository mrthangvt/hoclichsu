# Gói 10 bài SEO về sa bàn — 05/12/2026

Theo yêu cầu chủ dự án: viết bài cho sa bàn đã dựng, dùng ảnh từ tài nguyên sa bàn, liên kết trực tiếp, merge lên main.

- Nội dung: vietsu/data/bai_viet_sa_ban_20261205.json, đầy đủ tiêu đề, SEO Title, Meta Description, tóm tắt, slug, tag, HTML, nguồn và ảnh.
- Nhập một lần khi CMS khởi tạo sau cập nhật container: chuyên mục Sự kiện, trạng thái xuất bản. Không ghi đè bài có cùng slug/tiêu đề; bỏ qua trùng slug bảng articles cũ; không phục hồi bài đã xóa sau lần nhập. Đánh dấu gói trong bai_viet_goi.
- 9 ảnh từ static/v49/scene-*.webp và 1 ảnh thumb.webp trong gói Như Nguyệt. Đây là tài nguyên đã tồn tại trong repo, không phải ảnh mới chụp trong phiên này. Không có trình duyệt WebGL để lấy nhiều khung hình từ mỗi cảnh.
- 9 liên kết hồ sơ lấy từ duong_dan.json, Như Nguyệt dùng URL engine 2.1.0 của catalog.json. Các gói có thể ở trạng thái thử nghiệm. Chưa xác nhận HTTP trên production.
- Nội dung khái quát, nguồn tham khảo từng bài; không biến giả định của bản dựng thành chứng cứ.
- Không thay code sa bàn, UI khóa, GA4 hay SEO Admin.

## Kiểm tra
Xác minh đúng 10 slug, trường dữ liệu không quá giới hạn, ảnh và đường dẫn có căn cứ repo. Chưa chạy full build hoặc DB production trong phiên này. Sau merge kiểm workflow, container, API /api/v6/bai-viet-su, mở từng bài, ảnh, liên kết và kiểm Indexing. Nếu cần chỉnh nội dung, dùng CMS, không nhập lại gói.

## Danh sách
- Bạch Đằng năm 938: Từ cửa sông đến bước ngoặt độc lập: /bai-viet/bach-dang-938-khong-gian-lich-su → /khong-gian-lich-su/bach-dang-938/
- Phòng tuyến Như Nguyệt năm 1077: Lịch sử nhìn từ dòng sông Cầu: /bai-viet/phong-tuyen-nhu-nguyet-1077-sa-ban → /khong-gian/engine/2.1.0/sa-ban.html?goi=nhu-nguyet-1077
- Rạch Gầm – Xoài Mút 1785: Đọc lịch sử từ dòng sông Tiền: /bai-viet/rach-gam-xoai-mut-1785-sa-ban-3d → /khong-gian-lich-su/rach-gam/
- Ngọc Hồi – Đống Đa 1789: Một mùa xuân trong lịch sử Thăng Long: /bai-viet/ngoc-hoi-dong-da-1789-sa-ban-lich-su → /khong-gian-lich-su/ngoc-hoi-dong-da/
- Điện Biên Phủ 1954: Hiểu chiến dịch từ lòng chảo Mường Thanh: /bai-viet/dien-bien-phu-1954-long-chao-sa-ban → /khong-gian-lich-su/dien-bien-phu/
- Trận Ấp Bắc năm 1963: Một dấu mốc của lịch sử miền Nam: /bai-viet/tran-ap-bac-1963-khong-gian-lich-su → /khong-gian-lich-su/tran-ap-bac-1963/
- Chiến dịch Bình Giã 1964–1965: Từ một địa danh đến bước chuyển lịch sử: /bai-viet/chien-dich-binh-gia-1964-1965-sa-ban → /khong-gian-lich-su/chien-dich-binh-gia-1964/
- Thành cổ Quảng Trị 1972: Không gian của ký ức 81 ngày đêm: /bai-viet/thanh-co-quang-tri-1972-81-ngay-dem → /khong-gian-lich-su/quang-tri/
- Chiến dịch Tây Nguyên 1975: Bước ngoặt của mùa xuân lịch sử: /bai-viet/chien-dich-tay-nguyen-1975-buoc-ngoat → /khong-gian-lich-su/chien-dich-tay-nguyen-1975/
- Hà Nội – Điện Biên Phủ trên không 1972: Lịch sử từ bầu trời và mặt đất: /bai-viet/ha-noi-dien-bien-phu-tren-khong-1972 → /khong-gian-lich-su/dien-bien-phu-tren-khong-1972/
