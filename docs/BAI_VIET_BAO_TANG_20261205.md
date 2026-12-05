# Gói 10 bài SEO về Bảo tàng Quân sự 3D

Gói `vietsu/data/bai_viet_bao_tang_20261205.json` gồm 10 bài về nguồn gốc, lịch sử, bảo tồn và cách học qua mô hình. Ảnh WebP có sẵn trong kho của bảo tàng và được ghi là «Tái dựng mô phỏng». Mỗi bài có tiêu đề SEO, mô tả, từ khóa, ảnh chia sẻ, nguồn tham khảo và liên kết `?hv=` theo mã trong danh mục hiện vật.

CMS nhập gói một lần khi khởi động, ghi nhận trong bảng `bai_viet_goi` và xếp vào chuyên mục «Bảo tàng Quân sự 3D». Gói bỏ qua bài CMS trùng slug hoặc tiêu đề và bài đời trước trùng slug. Những lần khởi động sau giữ nội dung đã biên tập và không đưa lại bài đã xóa. Năm bài phân tích theo sự kiện (T-54B, MiG-17, MiG-21, C-47 và B-52D) hiện ngay khi CMS nhập gói. Các bài ghi ngày mở mô hình cho khách ngay cạnh liên kết. Năm bài còn lại công khai lúc 00:00 ngày 22/12/2026 (UTC+7), cùng mốc mở bảo tàng trong `khong-gian/chung/ra-mat.js`.

## Danh mục

| Bài | Đường dẫn CMS | Mã hiện vật |
| --- | --- | --- |
| T-54B số 843 trong Chiến dịch Hồ Chí Minh | `/bai-viet/bao-tang-3d-t54b` | `t54b` |
| MiG-17 trong những trận bảo vệ cầu Hàm Rồng năm 1965 | `/bai-viet/bao-tang-3d-mig17` | `mig17` |
| MiG-21 trong chiến dịch phòng không tháng 12/1972 | `/bai-viet/bao-tang-3d-mig21` | `mig21` |
| C-47 Dakota và cầu hàng không Điện Biên Phủ năm 1954 | `/bai-viet/bao-tang-3d-c47` | `c47` |
| C-130A Hercules và câu chuyện vận tải hàng không | `/bai-viet/bao-tang-3d-c130a` | `c130a` |
| B-52D và ký ức Hà Nội tháng 12/1972 | `/bai-viet/bao-tang-3d-b52d` | `b52d` |
| UH-1H Huey qua lịch sử họ trực thăng Iroquois | `/bai-viet/bao-tang-3d-uh1h` | `uh1h` |
| Xuồng LCVP Higgins và dấu ấn của công nghiệp đóng tàu | `/bai-viet/bao-tang-3d-lcvp` | `lcvp` |
| USS Orleck DD-886 từ tàu khu trục đến bảo tàng nổi | `/bai-viet/bao-tang-3d-dd886` | `dd886` |
| USS Bayfield APA-33 qua hồ sơ một tàu vận tải | `/bai-viet/bao-tang-3d-apa33` | `apa33` |

## Kiểm tra và giới hạn

- Đã chạy CMS FastAPI với SQLite tạm. Năm bài đầu hiển thị ngay khi nhập. Năm bài hẹn lịch trả 404 trước giờ mở. Đúng giờ mở, đủ 10 bài xuất hiện trong danh sách, API chi tiết và trang canonical. Đã kiểm tra ảnh, liên kết, SEO title và chuyên mục.
- Đã thử bài nháp và slug đời trước trùng gói, khởi tạo lại nhiều lần, giữ sửa đổi và giữ trạng thái đã xóa. Gói sa bàn từ PR #131 vẫn được nhập và hiển thị trên cơ sở dữ liệu thử.
- Cả 10 ảnh và 10 URL hiện vật phản hồi HTTP 200 trên Hoclichsu.com. Danh mục công khai có đủ mã tương ứng. Màn hình đếm ngược hiện áp dụng cho khách; chưa kiểm thử tải mô hình WebGL theo từng liên kết trên desktop và điện thoại. Nguồn tham khảo đã được đối chiếu qua tìm kiếm web; một số trang chặn yêu cầu tự động trực tiếp.
- Chưa nhập gói trên máy chủ. Chưa xác minh lập chỉ mục. Sitemap CMS hiện có phạm vi riêng và không nằm trong thay đổi này.
