# -*- coding: utf-8 -*-
"""Vá khối KHO dùng chung: cánh quạt trực thăng tên canh_quat* quay được kể cả khi mẫu .glb không có extras quay_lien_tuc.

Anh Thắng 04/12/2026 (Bình Giã): "máy bay trực thăng cánh quạt không quay" — uh1b.glb, uh34d.glb của kho chỉ có tên nút
canh_quat / canh_quat_duoi, không có userData nên KHO.dangKy bỏ qua. Trục quay lấy theo chiều mỏng nhất của cánh (hộp bao
trong hệ toạ độ của nút): cánh chính quay quanh trục đứng, cánh đuôi quanh trục ngang. Chính 300 vòng/phút, đuôi 1200.

    from va_canh_quat import va; s = va(s)      # s: mã có khối KHO (kho_kt_khoi.js hoặc rieng.js đã ghép)
"""
A0 = "if (u.quay_lien_tuc) Q.push([n, n.quaternion.clone(), u.truc_xoay || 'Y', (u.vong_phut || 360) / 60]); });"
A1 = ("if (u.quay_lien_tuc) Q.push([n, n.quaternion.clone(), u.truc_xoay || 'Y', (u.vong_phut || 360) / 60]);"
      " else if (/^canh_quat/.test(n.name)) { const tr = KHO.trucMong(n); if (tr) Q.push([n, n.quaternion.clone(), tr, /duoi/.test(n.name) ? 20 : 5]); } });")
B0 = "KHO._a.set(tr === 'X' ? 1 : 0, tr === 'Z' ? 1 : 0, tr === 'Y' ? -1 : 0);"
B1 = "if (tr.isVector3) KHO._a.copy(tr); else KHO._a.set(tr === 'X' ? 1 : 0, tr === 'Z' ? 1 : 0, tr === 'Y' ? -1 : 0);"
C0 = "KHO.dangKy = (o, ma) => {"
C1 = """/* trục quay của cánh quạt không khai báo: chiều mỏng nhất của hộp bao (hệ toạ độ của nút cánh) */
KHO.trucMong = (n) => { const bb = new THREE.Box3(), m4 = new THREE.Matrix4(); let co = false;
  n.traverse((m) => { if (!m.isMesh || !m.geometry) return; m.geometry.computeBoundingBox(); m4.identity(); for (let p = m; p && p !== n; p = p.parent) m4.premultiply(p.matrix); bb.union(m.geometry.boundingBox.clone().applyMatrix4(m4)); co = true; });
  if (!co) return null; const s = bb.getSize(new THREE.Vector3()), k = s.x <= s.y && s.x <= s.z ? 0 : s.y <= s.z ? 1 : 2; return new THREE.Vector3(k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0); };
KHO.dangKy = (o, ma) => {"""
def va(s):
    if 'KHO.trucMong' in s: return s
    for a, b in ((A0, A1), (B0, B1), (C0, C1)):
        assert s.count(a) == 1, a[:40]; s = s.replace(a, b)
    return s
if __name__ == '__main__':
    import sys, pathlib
    for f in sys.argv[1:]:
        p = pathlib.Path(f); p.write_text(va(p.read_text(encoding='utf-8')), encoding='utf-8'); print('vá', f)
