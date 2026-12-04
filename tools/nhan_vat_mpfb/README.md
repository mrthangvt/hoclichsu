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
