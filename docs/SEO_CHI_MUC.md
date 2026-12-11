# SEO: mở lập chỉ mục hồ sơ lịch sử hữu ích
## Nguyên nhân
Bản build cũ đặt điều kiện tối thiểu 600 ký tự, loại khỏi sitemap nhiều hồ sơ ngắn. Nhật ký ngày 08/12/2026: 644 hồ sơ, 241 đủ điều kiện, 403 noindex (gồm 6 bản trùng), sitemap 263 URL. Số liệu Search Console là kết quả thu thập lịch sử, có thể khác.
## Thay đổi
- Không áp ngưỡng ký tự/từ. Chấp nhận đoạn văn/danh sách/bảng có dữ kiện, tóm tắt hiển thị hoặc vai trò lịch sử. Hồ sơ sa bàn có URL trải nghiệm cũng được phép.
- Loại hồ sơ không có tên, rỗng, chỉ nhãn/ảnh/nguồn, placeholder, link trần, bản trùng canonical, cờ không index, trạng thái nháp/hẹn lịch nếu có trong dữ liệu. Không xem đây là đánh giá tự động đầy đủ chất lượng sử liệu.
- Giữ canonical theo cơ chế hiện có (6 cặp cùng tên/niên đại/mô tả trong danh mục). Không mở bản thử GitHub Pages, admin, API. Bài CMS và quyền riêng tư không đổi.
- Dùng cùng hàm chi_muc_ok cho HTML, seo.json, sitemap và llms. Không đổi bố cục hoặc nội dung ngoài việc hiển thị mô tả gốc nếu hồ sơ chưa có thân bài.
## Xác minh sau merge
1. Chạy test: python3 -m unittest discover -s vietsu/tests -p test_seo_chi_muc.py.
2. Đọc log build SITE_URL=https://hoclichsu.com; xác nhận số đủ điều kiện, số noindex, số URL sitemap. Kiểm tra cả nhánh ban-may-chu đã được VPS cập nhật.
3. Mở vài URL hồ sơ ngắn từng bị noindex, kiểm tra HTML gốc và HTTP X-Robots-Tag, canonical tự trỏ, sitemap có URL; kiểm tra admin/bản thử/nháp vẫn không index. 
4. Search Console: kiểm tra URL trực tiếp, gửi lại https://hoclichsu.com/sitemap.xml, xác thực bản sửa cho nhóm noindex. Không yêu cầu Google index các URL chủ đích bị loại. Google tự quyết định lập chỉ mục.
5. 12 URL 404 trong ảnh GSC cần danh sách cụ thể để xử lý redirect/khôi phục đúng; không redirect hàng loạt về trang chủ.
## Giới hạn
Chưa build đầy đủ hoặc xác minh production từ phiên chat. Không tuyên bố Google đã index.
