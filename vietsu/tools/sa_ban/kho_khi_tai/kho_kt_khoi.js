// ------------------------------------------------------------------ KHO KHÍ TÀI DÙNG CHUNG (01/12/2026, anh Thắng: thay mọi khí tài Tripo khối liền bằng mẫu kho)
// Mẫu dựng bằng Blender theo bản vẽ + số đo ở _KHO-CHUNG/khi-tai (Project › claude/kho-khi-tai-v0.md), chép vào props/khi-tai/<mã>.glb.
// Bộ phận chuyển động: bánh lăn (rotation.x = quãng đường / bán kính), xích chạy bằng khoá hình chay1/chay2 (s = quãng đường / bước mắt xích, mod 2),
// cánh quạt quay khi khí tài đang chạy hoặc o.userData.quayCanh = true. Mũi xe +Z, gốc ở mặt đất giữa thân — cùng quy ước mẫu Tripo cũ nên mã cảnh không đổi.
// Xa máy quay: một lưới gộp (1 lần vẽ thay vì ~35). Khối này dùng chung, ghép vào rieng.js bằng tools/sa_ban/kho_khi_tai/ghep_kho.py (KHO_KT = bảng tệp cũ → mã kho).
const KHO = { ds: [], gop: {}, _p: new THREE.Vector3(), _f: new THREE.Vector3(), _q: new THREE.Quaternion(), _a: new THREE.Vector3() };
KHO.BGU = await import('@@ENGINE@@vendor/three/addons/utils/BufferGeometryUtils.js').catch(() => null);
{ const g0 = glbLoad; glbLoad = (u) => { const ma = KHO_KT[u]; if (!ma) return g0(u);
    return g0(u.replace(/[^/]+\/[^/]+$/, 'khi-tai/' + ma + '.glb'))   /* data/xe/a.glb → data/khi-tai/<mã>.glb (gói dùng props/… cũng vậy) */.then((g) => { if (!g.__kho) { g.__kho = ma; KHO.chuan(g, ma); } return g; }); }; }
KHO.la = (o) => !!(o && o.__kho);
// chuẩn bị mẫu một lần: tắt bóng, ẩn mui bạt xe tải (thùng hở), gộp lưới làm mức xa, bọc clone() để mọi bản sao tự đăng ký
KHO.chuan = (g, ma) => { const sc = g.scene; sc.updateMatrixWorld(true);
  sc.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = false; } if (/^mui_bat|^khung_mui/.test(o.name) && ma !== 'ats59') o.visible = false; });
  const G = [], inv = new THREE.Matrix4().copy(sc.matrixWorld).invert(); let mat = null;
  sc.traverse((o) => { if (!o.isMesh || !o.visible || !o.geometry) return; let p = o.parent, an = false; while (p) { if (!p.visible) an = true; p = p.parent; } if (an) return;
    if (o.material && o.material.transparent) return; mat = mat || o.material;
    const gg = new THREE.BufferGeometry(), src = o.geometry; for (const k of ['position', 'normal', 'uv']) { const A = src.attributes[k]; if (!A) continue;
      const out = new Float32Array(A.count * A.itemSize); const F = [A.getX, A.getY, A.getZ, A.getW]; for (let i = 0; i < A.count; i++) for (let c = 0; c < A.itemSize; c++) out[i * A.itemSize + c] = F[c].call(A, i);
      gg.setAttribute(k, new THREE.BufferAttribute(out, A.itemSize)); }
    if (src.index) gg.setIndex(Array.from(src.index.array)); gg.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); if (gg.attributes.uv && gg.attributes.normal) G.push(gg); });
  if (G.length && mat && KHO.BGU) { try { const m = new THREE.Mesh(KHO.BGU.mergeGeometries(G.map((x) => (x.index ? x.toNonIndexed() : x))), mat); m.name = '__gop'; m.visible = false; KHO.gop[ma] = m; } catch (e) { console.warn('gộp lưới', ma, e); } }
  const c0 = sc.clone.bind(sc); sc.clone = (r) => { const o = c0(r); KHO.dangKy(o, ma); return o; }; };
// trạng thái giữ ngoài userData (Object3D.clone chép userData bằng JSON → không để tham chiếu vật thể trong đó); bản sao của bản sao cũng tự đăng ký
/* trục quay của cánh quạt không khai báo: chiều mỏng nhất của hộp bao (hệ toạ độ của nút cánh) */
KHO.trucMong = (n) => { const bb = new THREE.Box3(), m4 = new THREE.Matrix4(); let co = false;
  n.traverse((m) => { if (!m.isMesh || !m.geometry) return; m.geometry.computeBoundingBox(); m4.identity(); for (let p = m; p && p !== n; p = p.parent) m4.premultiply(p.matrix); bb.union(m.geometry.boundingBox.clone().applyMatrix4(m4)); co = true; });
  if (!co) return null; const s = bb.getSize(new THREE.Vector3()), k = s.x <= s.y && s.x <= s.z ? 0 : s.y <= s.z ? 1 : 2; return new THREE.Vector3(k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0); };
KHO.dangKy = (o, ma) => { for (const c of [...o.children]) if (c.name === '__gop') o.remove(c);
  const B = [], X = [], Q = [], chi = o.children.filter((c) => c.visible);
  o.traverse((n) => { const u = n.userData || {}; if (u.ban_kinh && /^banh/.test(n.name)) B.push([n, n.rotation.x, u.ban_kinh]);
    if (u.buoc && n.isMesh && n.morphTargetInfluences) X.push([n, u.buoc]); if (u.quay_lien_tuc) Q.push([n, n.quaternion.clone(), u.truc_xoay || 'Y', (u.vong_phut || 360) / 60]); else if (/^canh_quat/.test(n.name)) { const tr = KHO.trucMong(n); if (tr) Q.push([n, n.quaternion.clone(), tr, /duoi/.test(n.name) ? 20 : 5]); } });
  let gop = null; if (KHO.gop[ma]) { gop = KHO.gop[ma].clone(); gop.material = KHO.gop[ma].material; o.add(gop); }
  Object.defineProperty(o, '__kho', { value: { ma, B, X, Q, chi, gop, d: 0, p: null, gan: true }, configurable: true, writable: true });
  o.clone = (r) => { const c = THREE.Object3D.prototype.clone.call(o, r); KHO.dangKy(c, ma); return c; };
  KHO.ds.push(o); return o; };
KHO.capNhat = (tg) => { const cam = camera.position;
  for (const o of KHO.ds) { const K = o.__kho; let v = o.visible, p = o.parent; if (!p) { K.p = null; continue; } while (v && p && p !== scene) { v = p.visible; p = p.parent; } if (!v) { K.p = null; continue; }
    o.getWorldPosition(KHO._p); const s = o.getWorldScale(KHO._a).x || 1;
    if (K.p) { const dx = KHO._p.x - K.p.x, dz = KHO._p.z - K.p.z, l = Math.hypot(dx, dz); if (l > 0.05 * s) K.tm = tg; if (l < 60 * s && l > 1e-5) { KHO._f.set(0, 0, 1).applyQuaternion(o.getWorldQuaternion(KHO._q)); K.d += (dx * KHO._f.x + dz * KHO._f.z) / s; } }
    K.p = (K.p || new THREE.Vector3()).copy(KHO._p);
    const gan = !K.gop || cam.distanceTo(KHO._p) < 150 * s + 40;   // gần máy: mẫu đủ bộ phận chuyển động; xa: một lưới gộp
    if (gan !== K.gan) { K.gan = gan; for (const c of K.chi) c.visible = gan; if (K.gop) K.gop.visible = !gan; }
    if (!gan) continue;
    for (const [n, x0, r] of K.B) n.rotation.x = x0 + K.d / r;
    for (const [n, b] of K.X) { const u = ((K.d / b) % 2 + 2) % 2; n.morphTargetInfluences[0] = u < 1 ? u : 2 - u; n.morphTargetInfluences[1] = u < 1 ? 0 : u - 1; }
    const quay = o.userData.quayCanh || tg - (K.tm || -99) < 2;   // máy bay đỗ: cánh quạt đứng yên
    if (quay) K.g = (K.g || 0) + Math.min(0.1, tg - (K.tq || tg)); K.tq = tg;
    for (const [n, q0, tr, vs] of K.Q) { const g = (K.g || 0) * vs * Math.PI * 2; if (tr.isVector3) KHO._a.copy(tr); else KHO._a.set(tr === 'X' ? 1 : 0, tr === 'Z' ? 1 : 0, tr === 'Y' ? -1 : 0);   // trục Blender → three: X→X, Z(lên)→Y, Y(dọc thân)→−Z
      n.quaternion.copy(q0).multiply(KHO._q.setFromAxisAngle(KHO._a, g)); } } };
// pháo kéo đặt ở trận địa: mở càng, nâng nòng (HCM V2.1: ~29°)
KHO.trenTranDia = (o, nang = 0.5, cang = 0.49) => { if (!KHO.la(o)) return o; const n = o.getObjectByName('nong'); if (n) n.rotation.x = -nang;
  const ct = o.getObjectByName('cang_trai'), cp = o.getObjectByName('cang_phai'); if (ct) ct.rotation.y = -cang; if (cp) cp.rotation.y = cang; return o; };   // trục đứng Blender Z = three Y, càng trái (+X) mở ra ngoài = góc âm
// số hiệu hai bên tháp pháo (kho không gắn số hiệu, cờ — dán theo chiến dịch)
KHO.soHieu = (obj, so) => { const thap = obj.getObjectByName('thap'); if (!thap) return; const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
  const c = cv.getContext('2d'); c.font = 'bold 96px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = 'rgba(30,32,22,.9)'; c.strokeText(so, 128, 68); c.fillStyle = '#f2efe4'; c.fillText(so, 128, 68);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.MeshLambertMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  obj.updateMatrixWorld(true); const rc = new THREE.Raycaster(), M = [], inv = new THREE.Matrix4().copy(thap.matrixWorld).invert(); thap.traverse((x) => { if (x.isMesh) M.push(x); });
  for (const sg of [1, -1]) { const o = thap.localToWorld(new THREE.Vector3(sg * 3, 0.42, -0.2)), d = thap.localToWorld(new THREE.Vector3(0, 0.42, -0.2)).sub(o).normalize();
    rc.set(o, d); const h = rc.intersectObjects(M, false)[0]; if (!h) continue; const n = h.face.normal.clone().transformDirection(h.object.matrixWorld);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), m); p.position.copy(h.point).addScaledVector(n, 0.012); p.lookAt(p.position.clone().add(n));
    p.updateMatrix(); p.applyMatrix4(inv); thap.add(p); } };
