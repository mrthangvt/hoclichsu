# Gắn nhân vật MPFB (trang phục 1954) vào khung xương mẫu sa bàn cũ

Dùng cho sa bàn Điện Biên Phủ (đợt 14, 05/12/2026). Nguồn nhân vật: `nhan-vat-mpfb/trang-phuc-1954-v2/` (BoDoi_DBP1954_Nam.glb, LinhPhap_DBP1954.glb).

1. `node bo_nen_draco.mjs <mau_cu.glb> <mau_cu_raw.glb>` — bỏ nén Draco/meshopt (bpy trong máy chủ không có thư viện Draco). Cần `@gltf-transform/core`, `@gltf-transform/extensions`, `draco3dgltf`, `meshoptimizer`.
2. `python3 -I khop_rig.py <mau_cu_raw.glb> <rig> <luoi> <mpfb.glb> <ra.glb>` — đặt khung MPFB trùng tư thế nghỉ khung cũ (trùng khớp, kéo dài xương tay chân), áp lưới, gộp ngón vào ngón trỏ / bàn tay, xuất khung + lưới (không động tác).
   - bộ đội: `linh_balo` và `linh_moi`, rig `Rig_QDND_V2`, lưới `QDND_V2_Nguoi`
   - lính Pháp: `phap`, rig `Rig_VNCH_V2`, lưới `VNCH_V2_Nguoi`
   Mọi vật liệu gộp thành một ảnh ghép 4×4 (ô 512) → mỗi nhân vật một lệnh vẽ.
3. `gltf-transform webp --quality 82`, `draco` → `models/nv_*.glb`.
   Không dùng `meshopt`: lượng tử hoá đỉnh dồn vào ma trận gắn xương, web gắn lại theo xương cũ sẽ vỡ lưới.
4. Web (`js/app.js › thayLuoi`) thay lưới cũ bằng lưới mới, gắn vào xương cũ theo tên với ma trận gắn đơn vị; động tác và hiệu chỉnh súng giữ nguyên.

## Bộ đội bản 3 (đợt 16, 05/12/2026): áo trấn thủ, mũ nan mẫu 7, dép cao su
Nguồn: `tt5.blend` (Project files `quan-bo-doi-dbp-1954/dep-cao-su/BoDoi_DBP1954_DuBo.blend`), đồ mặc dựng bằng vật liệu thủ tục.
1. `python3 -I xuat_web.py tt5.blend BoDoi_DBP1954_v3.glb` — gộp đồ thành 3 nhóm, giảm đỉnh, UV mới, nướng màu (selected→active, ~5 phút CPU), chép trọng số từ thân, mũ cứng theo đầu.
2. `python3 -I hoan_thien_web.py BoDoi_DBP1954_v3.blend BoDoi_DBP1954_v3b.glb` — xoá da dưới áo, co ngón thành tư thế nắm (đưa vào tư thế nghỉ).
3. `khop_rig.py` như trên với `linh_balo` và `linh_moi` (ngón tay giữ hướng MPFB), rồi webp + Draco.
4. `xem_web.py` — ảnh soát nhanh toàn thân / đầu.

## Bộ đội gắn xương Mixamo (đợt 16b, 05/12/2026)
1. `xuat_mixamo.py` → FBX một ảnh ghép để anh Thắng tải lên Mixamo gắn xương (`than_day_du.py`: thân đầy đủ từ tt5).
2. `python3 -I tu_mixamo.py bodoidienbien.fbx BoDoi_Mixamo.glb` — nhập FBX Mixamo, đuôi xương = đầu xương con, bỏ mặt vải lật trùng, co ngón.
3. `khop_rig.py` như trên (đã tự sửa đuôi xương tay chân), rồi webp + Draco.
4. Động tác: `python3 -I dong_tac_dbp.py linh_balo_raw.glb dongtac_moi.glb <thư mục FBX> NhayLen="rifle jump.fbx:tc" ...` — chỉ xuất khung + động tác, giữ biến đổi nút Rig_QDND_V2 để web nạp thẳng vào CLIPS_L0/CLIPS_L.
   Nhân vật Mixamo: chạy `khop_rig.py` với `TAY_CUNG=1` (ngón gộp vào bàn tay, tránh bàn tay dị dạng khi động tác cũ gập ngón trỏ).
