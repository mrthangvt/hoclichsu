// ================================================================== VẠN TƯỜNG 1965 · mẫu dựng bằng mã (V0.1, 30/11/2026)
// Kho chung chưa có UH-34D, LVTP-5, tàu khu trục, tàu đổ bộ LST, xuồng LCVP, A-4, cối 60/82 mm: dựng hình khối theo số đo phổ biến (ghi ở từng mẫu) — MINH HOẠ,
// chờ anh Thắng dựng mẫu kho (quy ước kho: mũi +Z, trên +Y, mét, gốc giữa thân chạm đất / mặt nước). Mọi mẫu ở đây cùng quy ước đó.
const VT = {};
{
  const gop = (L) => merge(L.map(([g, c]) => colored(g.index ? g.toNonIndexed() : g, c)));
  const vc = new THREE.MeshLambertMaterial({ vertexColors: true });
  const vc2 = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const hop = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const tru = (r1, r2, h, n = 12) => new THREE.CylinderGeometry(r1, r2, h, n);
  const cau = (r, a = 12, b = 8) => new THREE.SphereGeometry(r, a, b);
  const doc = (g) => g.rotateX(Math.PI / 2);                                    /* trục trụ dọc theo Z */
  /* khối đùn từ mặt cắt dọc (y, z) theo bề ngang X */
  const dun = (pts, w) => { const sh = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? sh.lineTo(z, y) : sh.moveTo(z, y)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }); g.rotateY(-Math.PI / 2); g.translate(w / 2, 0, 0); return g; };   /* shape (x=z, y=y) → z dọc thân */
  /* khối đùn từ hình chiếu bằng (x, z) theo chiều cao */
  const dunBang = (pts, y0, y1) => { const sh = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); return g; };
  const chu = (txt, w, h, mau = '#e8e8e0', nen = null, co = 0.62) => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w); const c = cv.getContext('2d');
    if (nen) { c.fillStyle = nen; c.fillRect(0, 0, cv.width, cv.height); } c.fillStyle = mau; c.font = `bold ${Math.round(cv.height * co)}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cv.width / 2, cv.height / 2);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); };
  const XANH_TQLC = 0x48502f, XANH2 = 0x3c4428, DEN = 0x1d1f1c, KINH = 0x2b3a40, XAM_TAU = 0x7d858a, XAM2 = 0x666d71, BOONG = 0x5d6264;

  // ---------------------------------------------------------------- UH-34D Seahorse (Sikorsky H-34, TQLC Mỹ 1965): thân 14,25 m, quạt chính Ø 17,07 m 4 lá, quạt đuôi Ø 2,9 m,
  // động cơ hướng tâm ở mũi, buồng lái cao phía trên động cơ, khoang chở 12–16 lính, cửa trượt bên phải, càng hai bánh chính + bánh đuôi (số đo: Sikorsky, Jane's) — MINH HOẠ
  const uh34Than = (() => { const L = [];
    L.push([cau(1, 16, 12).scale(1.05, 1.15, 1.0).translate(0, 1.9, 5.95), XANH_TQLC]);                                    /* mũi động cơ tròn */
    L.push([doc(tru(0.98, 1.08, 1.4, 16)).translate(0, 1.95, 5.2), XANH_TQLC]);
    L.push([hop(1.55, 1.2, 1.9).translate(0, 3.05, 4.65), XANH_TQLC], [hop(1.5, 0.75, 1.7).translate(0, 3.32, 4.7).translate(0, 0.06, 0.05), KINH]);   /* buồng lái + kính */
    L.push([hop(1.56, 0.5, 1.4).translate(0, 3.62, 4.45), XANH_TQLC]);
    L.push([hop(1.75, 2.15, 4.6).translate(0, 2.08, 1.9), XANH_TQLC]);                                                       /* khoang chở quân */
    L.push([hop(1.8, 0.3, 4.6).translate(0, 1.05, 1.9), XANH2]);
    L.push([hop(1.2, 0.6, 2.2).translate(0, 3.42, 2.0), XANH2]);                                                             /* bệ hộp số dưới trục quạt */
    /* đuôi: côn thon cong lên */
    for (let k = 0; k < 10; k++) { const u = k / 10, z = -0.4 - u * 7.0, r = 0.95 - u * 0.62, y = 2.15 + u * 0.75;
      L.push([doc(tru(r * 0.92, r, 0.72, 10)).translate(0, y, z - 0.35), XANH_TQLC]); }
    L.push([hop(0.22, 2.2, 1.0).rotateX(-0.25).translate(0, 3.55, -7.45), XANH_TQLC]);                                      /* trụ đuôi */
    L.push([hop(2.3, 0.08, 0.7).translate(0, 3.2, -7.4), XANH_TQLC]);                                                         /* cánh lái độ cao */
    for (const s of [-1, 1]) { L.push([tru(0.06, 0.06, 1.9, 6).rotateZ(s * 0.75).translate(s * 1.35, 0.95, 4.2), DEN], [doc(tru(0.06, 0.06, 1.4, 6)).rotateY(s * 0.4).translate(s * 1.3, 0.8, 3.8), DEN]);
      L.push([tru(0.42, 0.42, 0.24, 14).rotateZ(Math.PI / 2).translate(s * 1.95, 0.42, 4.2), DEN]); }                        /* càng, bánh chính (vệt ~3,7 m) */
    L.push([tru(0.05, 0.05, 1.0, 6).translate(0, 1.2, -6.4), DEN], [tru(0.2, 0.2, 0.12, 12).rotateZ(Math.PI / 2).translate(0, 0.2, -6.4), DEN]);   /* bánh đuôi */
    L.push([hop(0.04, 1.05, 1.45).translate(-0.9, 2.05, 2.75), DEN]);                                                         /* khung cửa trượt phải (−X) */
    L.push([hop(0.06, 0.55, 0.6).translate(0.9, 2.5, 2.6), KINH], [hop(0.06, 0.55, 0.6).translate(0.9, 2.5, 1.4), KINH], [hop(0.06, 0.5, 0.5).translate(-0.9, 2.5, 0.8), KINH]);
    L.push([doc(tru(0.18, 0.12, 0.8, 8)).translate(-0.75, 1.6, 6.2), 0x2a2622]);                                             /* ống xả */
    return gop(L); })();
  const uh34Cua = gop([[hop(0.05, 1.05, 1.42), XANH_TQLC], [hop(0.06, 0.4, 0.5).translate(-0.01, 0.15, 0), KINH]]);
  const laGeo = gop([[hop(0.5, 0.06, 8.2).translate(0, 0, 4.35), 0x222420], [hop(0.52, 0.065, 0.4).translate(0, 0, 8.35), 0xc8c050]]);   /* lá quạt, đầu lá sơn vàng */
  const hubGeo = gop([[tru(0.3, 0.38, 0.6, 12), 0x2a2c28], [tru(0.12, 0.12, 0.9, 8).translate(0, -0.6, 0), 0x2a2c28]]);
  const laDuoi = gop([[hop(0.18, 0.04, 1.45).translate(0, 0, 0.72), 0x222420], [hop(0.18, 0.04, 1.45).translate(0, 0, -0.72), 0x222420], [hop(0.19, 0.045, 1.45).rotateY(Math.PI / 2).translate(0.72, 0, 0), 0x222420], [hop(0.19, 0.045, 1.45).rotateY(Math.PI / 2).translate(-0.72, 0, 0), 0x222420]]);
  const daQuat = new THREE.Mesh(new THREE.CircleGeometry(8.5, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1a1a18, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
  VT.uh34 = (so = '') => { const g = new THREE.Group(); g.add(new THREE.Mesh(uh34Than, vc));
    const cua = new THREE.Mesh(uh34Cua, vc); cua.position.set(-0.93, 2.05, 2.75); g.add(cua);
    const q = new THREE.Group(); q.position.set(0, 4.6, 2.3); q.add(new THREE.Mesh(hubGeo, vc)); for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(laGeo, vc); l.rotation.y = k * Math.PI / 2; l.position.y = 0.15; q.add(l); }
    const mo = daQuat.clone(); mo.position.y = 0.15; mo.visible = false; q.add(mo); g.add(q);
    const qd = new THREE.Group(); qd.position.set(0.18, 3.95, -7.5); const ld = new THREE.Mesh(laDuoi, vc); ld.rotation.z = Math.PI / 2; qd.add(ld); g.add(qd);
    for (const s of [-1, 1]) { const m = chu('MARINES', 2.6, 0.45); m.position.set(s * 0.82, 2.5, -2.4); m.rotation.y = s * Math.PI / 2; g.add(m);
      const n = chu(so || 'YL', 1.0, 0.5, '#e8e8e0'); n.position.set(s * 0.84, 2.4, 4.2); n.rotation.y = s * Math.PI / 2; g.add(n); }
    g.userData = { quat: q, quatDuoi: qd, cua, mo, loai: 'uh34' }; return g; };
  /* quay quạt: v = 0..1 tốc độ (đáp tắt máy 0); cửa mở 0..1 (trượt về sau 1,4 m) */
  VT.uh34Cap = (g, t, v = 1, mo = 0) => { const U = g.userData; U.quat.rotation.y = -t * 22 * v; U.quatDuoi.rotation.x = t * 110 * v; U.mo.visible = v > 0.6; U.cua.position.z = 2.75 - 1.45 * mo; };

  // ---------------------------------------------------------------- LVTP-5 (xe lội nước chở quân, TQLC Mỹ): dài 9,04 m, rộng 3,57 m, cao 2,92 m (cả tháp súng), cửa dốc mũi lớn,
  // xích chạy hết sườn, tháp súng máy .30 trên nóc phía trước — số đo phổ biến (FAS, Jane's). Hình khối giản lược, MINH HOẠ
  const lvtThan = (() => { const L = [];
    L.push([dun([[-4.5, 0.5], [3.1, 0.5], [3.1, 0.5], [3.1, 2.38], [-4.5, 2.38]], 2.5), XANH_TQLC]);                          /* thân giữa hai xích */
    L.push([hop(3.3, 0.2, 9.0).translate(0, 2.42, -0.6), XANH2]);                                                                /* nóc, mép tràn ra trên xích */
    L.push([hop(3.57, 0.45, 8.6).translate(0, 1.95, -0.55), XANH_TQLC]);                                                         /* gờ chắn bùn trên xích */
    for (const s of [-1, 1]) L.push([hop(0.12, 0.9, 8.2).translate(s * 1.72, 1.35, -0.55), XANH2]);                            /* tấm che xích trên */
    L.push([tru(0.55, 0.6, 0.45, 14).translate(-0.85, 2.75, 2.2), XANH_TQLC], [doc(tru(0.05, 0.05, 1.2, 6)).translate(-0.85, 2.85, 3.0), DEN]);   /* tháp súng .30 */
    L.push([hop(0.9, 0.35, 0.9).translate(1.0, 2.6, 2.4), XANH2], [hop(2.0, 0.1, 1.5).translate(0, 2.55, -2.0), XANH2]);       /* nắp lái, nắp hàng */
    L.push([hop(3.2, 0.3, 0.3).translate(0, 2.2, -4.55), XANH2]);
    return gop(L); })();
  const lvtCua = gop([[dun([[0, 0], [1.55, 0], [0.2, 1.88], [0, 1.88]], 2.45), XANH_TQLC], [hop(2.3, 0.06, 0.06).translate(0, 0.95, 0.85).rotateX(-0.95), XANH2]]);   /* cửa dốc mũi (bản lề dưới) */
  const lvtTrong = gop([[hop(2.3, 1.7, 6.8).translate(0, 1.4, -0.6), 0x232520], [hop(2.3, 0.05, 6.8).translate(0, 0.6, -0.6), 0x3c3a32]]);
  const xichTex = (() => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 8; const c = cv.getContext('2d'); c.fillStyle = '#26261f'; c.fillRect(0, 0, 64, 8);
    c.fillStyle = '#3a3a31'; for (let i = 0; i < 8; i++) c.fillRect(i * 8, 0, 3, 8); c.fillStyle = '#1b1b17'; c.fillRect(0, 3, 64, 2); const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.repeat.set(24, 1); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  VT.lvt = (so = '') => { const g = new THREE.Group(); g.add(new THREE.Mesh(lvtThan, vc)); const tr = new THREE.Mesh(lvtTrong, vc); g.add(tr);
    const cua = new THREE.Mesh(lvtCua, vc); cua.position.set(0, 0.5, 3.1); g.add(cua);
    const X = []; for (const s of [-1, 1]) { const tx = xichTex.clone(); tx.needsUpdate = true; const m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.5, 8.6), [new THREE.MeshLambertMaterial({ map: tx }), new THREE.MeshLambertMaterial({ map: tx }), new THREE.MeshLambertMaterial({ map: tx }), new THREE.MeshLambertMaterial({ map: tx }), new THREE.MeshLambertMaterial({ color: 0x2a2a24 }), new THREE.MeshLambertMaterial({ color: 0x2a2a24 })]);
      m.position.set(s * 1.47, 0.95, -0.55); g.add(m); X.push(tx); }
    for (const s of [-1, 1]) { const m = chu(so || 'TQLC', 1.4, 0.5, '#e6e2cc'); m.position.set(s * 1.79, 1.95, -2.5); m.rotation.y = s * Math.PI / 2; g.add(m); }
    g.userData = { cua, xich: X, loai: 'lvt' }; return g; };
  /* d: quãng đường đã đi (m) → xích chạy; mo: cửa mũi 0 (đóng) … 1 (hạ phẳng) */
  VT.lvtCap = (g, d, mo = 0) => { const U = g.userData; for (const t of U.xich) t.offset.x = -d / 1.0 * 0.11; U.cua.rotation.x = mo * 1.25; };

  // ---------------------------------------------------------------- tàu khu trục (lớp Fletcher/Gearing, pháo hạm 127 mm): dài ~115 m, rộng ~12 m, 5 tháp pháo 5"/38 (Fletcher) — MINH HOẠ
  const kt = (() => { const L = [], len = 114, B = 6;
    const vo = [[0, 57], [1.6, 52], [3.6, 44], [5.4, 32], [6.0, 18], [6.0, -40], [5.2, -52], [3.6, -57], [-3.6, -57], [-5.2, -52], [-6.0, -40], [-6.0, 18], [-5.4, 32], [-3.6, 44], [-1.6, 52], [0, 57]];
    L.push([dunBang(vo, -4, 0.2), 0x5b5f62], [dunBang(vo, 0.2, 4.2), XAM_TAU], [dunBang(vo.map(([x, z]) => [x * 0.985, z * 0.995]), 4.2, 4.4), BOONG]);
    L.push([dunBang([[0, 57], [2.5, 46], [4.5, 36], [-4.5, 36], [-2.5, 46], [0, 57]], 4.2, 6.6), XAM_TAU]);                     /* sàn mũi cao */
    L.push([hop(8, 5, 12).translate(0, 7, 22), XAM_TAU], [hop(6, 3.5, 6).translate(0, 11, 24), XAM_TAU], [hop(6.2, 1.1, 2.2).translate(0, 12.3, 27.2), KINH]);   /* đài chỉ huy */
    L.push([tru(0.35, 0.45, 18, 8).translate(0, 20, 20), XAM2], [hop(7, 0.3, 0.3).translate(0, 25, 20), XAM2], [hop(2.2, 1.4, 0.6).translate(0, 22.5, 20.5), XAM2]);   /* cột ăng-ten, ra-đa */
    L.push([tru(2.2, 2.4, 7, 14).translate(0, 8, 6).scale(1, 1, 1.4), XAM2], [tru(2.2, 2.4, 7, 14).translate(0, 8, -3).scale(1, 1, 1.35), XAM2]);   /* hai ống khói */
    L.push([tru(2.25, 2.25, 0.8, 14).translate(0, 11.6, 6).scale(1, 1, 1.4), 0x2a2a2a], [tru(2.25, 2.25, 0.8, 14).translate(0, 11.6, -3).scale(1, 1, 1.35), 0x2a2a2a]);
    L.push([hop(7, 3.5, 16).translate(0, 6, -18), XAM_TAU], [hop(5, 3, 7).translate(0, 9, -20), XAM_TAU]);
    return gop(L); })();
  const thapPhao = gop([[hop(3.2, 2.4, 4.4).translate(0, 1.2, 0), XAM_TAU], [hop(3.0, 0.5, 3.4).translate(0, 2.55, -0.3), XAM2]]);
  const nongPhao = gop([[doc(tru(0.11, 0.13, 5.5, 8)).translate(0, 0, 2.75), XAM2]]);
  VT.khuTruc = (so = '') => { const g = new THREE.Group(); g.add(new THREE.Mesh(kt, vc)); const P = [];
    for (const [z, y] of [[44, 6.6], [35, 8.8], [-28, 7.8], [-37, 4.4], [-46, 4.4]]) { const t = new THREE.Group(); t.position.set(0, y, z); t.add(new THREE.Mesh(thapPhao, vc));
      const n = new THREE.Mesh(nongPhao, vc); n.position.set(0, 1.25, 2.1); t.add(n); if (z < 0) t.rotation.y = Math.PI; g.add(t); P.push({ t, n }); }
    for (const s of [-1, 1]) { const m = chu(so, 6, 3.2, '#f0f0ea'); m.position.set(s * 6.05, 2.6, 46); m.rotation.y = s * Math.PI / 2; g.add(m); }
    g.userData = { phao: P, loai: 'kt' }; return g; };
  /* ngắm: hướng thế giới (rad), giật: 0..1 */
  VT.khuTrucNgam = (g, huongTG, nang = 0.25, giat = 0) => { for (const { t, n } of g.userData.phao) { t.rotation.y = huongTG - g.rotation.y; n.rotation.x = -nang; n.position.z = 2.1 - 0.9 * giat; } };
  VT.dauNong = (g, i) => { const { n } = g.userData.phao[i]; return n.localToWorld(V3(0, 0, 5.6)); };

  // ---------------------------------------------------------------- tàu đổ bộ LST (lớp Terrebonne Parish, 1952–54): dài ~117 m, rộng ~17 m, cửa mũi hai cánh + cầu dốc, đài chỉ huy phía đuôi — MINH HOẠ
  const lst = (() => { const L = [];
    const vo = [[0, 58.5], [4, 57.5], [7.5, 54], [8.5, 48], [8.5, -54], [7.8, -58], [-7.8, -58], [-8.5, -54], [-8.5, 48], [-7.5, 54], [-4, 57.5], [0, 58.5]];
    L.push([dunBang(vo, -3, 0.2), 0x55595b], [dunBang(vo, 0.2, 6.5), XAM_TAU], [dunBang(vo.map(([x, z]) => [x * 0.98, z * 0.99]), 6.5, 6.7), BOONG]);
    L.push([hop(15, 7, 18).translate(0, 10, -44), XAM_TAU], [hop(11, 4, 9).translate(0, 15.5, -42), XAM_TAU], [hop(11.2, 1.1, 1.5).translate(0, 16.4, -37.6), KINH]);
    L.push([tru(0.35, 0.45, 14, 8).translate(0, 22, -42), XAM2], [hop(2.2, 6, 3).translate(0, 15, -51), XAM2]);
    for (const s of [-1, 1]) for (const z of [-20, 0, 20]) L.push([hop(0.4, 4, 0.4).translate(s * 7.2, 8.7, z), XAM2], [hop(2.4, 0.3, 0.4).translate(s * 6.2, 10.6, z), XAM2]);   /* cần cẩu xuồng */
    L.push([hop(16.6, 0.1, 0.1).translate(0, 6.75, 52), 0x3a3a3a]);                                                                /* đường ghép cửa mũi */
    return gop(L); })();
  VT.lst = (so = '') => { const g = new THREE.Group(); g.add(new THREE.Mesh(lst, vc));
    for (const s of [-1, 1]) { const m = chu(so, 8, 4, '#f0f0ea'); m.position.set(s * 8.55, 4.0, 40); m.rotation.y = s * Math.PI / 2; g.add(m); } g.userData = { loai: 'lst' }; return g; };
  /* xuồng đổ bộ LCVP (11 m, cửa dốc mũi bằng thép, chở 36 lính) */
  const lcvpThan = gop([[dun([[-5.4, -0.6], [3.8, -0.6], [3.8, 1.4], [-5.4, 1.4]], 3.2), 0x5f6662], [hop(3.0, 0.1, 8.8).translate(0, 0.0, -0.8), 0x3d403c], [hop(1.0, 1.3, 1.2).translate(-0.9, 1.6, -4.4), 0x5f6662]]);
  const lcvpCua = gop([[hop(2.9, 2.0, 0.12).translate(0, 1.0, 0), 0x5a615d]]);
  VT.lcvp = () => { const g = new THREE.Group(); g.add(new THREE.Mesh(lcvpThan, vc)); const c = new THREE.Mesh(lcvpCua, vc); c.position.set(0, -0.6, 3.85); g.add(c); g.userData = { cua: c, loai: 'lcvp' }; return g; };
  VT.lcvpCap = (g, mo) => { g.userData.cua.rotation.x = mo * 1.35; };

  // ---------------------------------------------------------------- A-4 Skyhawk (cường kích hải quân, TQLC): dài 12,2 m, sải cánh 8,4 m, cánh tam giác — MINH HOẠ hình khối
  const a4 = (() => { const L = [], XAM_A4 = 0xb7bab6, TRANG = 0xe3e3de;
    L.push([doc(tru(0.55, 0.7, 7.5, 12)).translate(0, 1.0, 0.2), XAM_A4], [doc(tru(0.05, 0.55, 2.6, 12)).translate(0, 1.0, 5.25), XAM_A4], [doc(tru(0.5, 0.3, 2.4, 12)).translate(0, 1.05, -4.7), XAM_A4]);
    L.push([cau(0.5, 10, 6).scale(0.7, 0.7, 1.6).translate(0, 1.55, 2.8), KINH]);
    L.push([dunBang([[0, 1.2], [4.2, -2.6], [4.2, -3.6], [0, -3.2], [-4.2, -3.6], [-4.2, -2.6], [0, 1.2]], 0.75, 0.95), TRANG]);
    L.push([dun([[-3.4, 1.4], [-5.9, 3.6], [-6.4, 3.6], [-5.6, 1.4]], 0.18), XAM_A4], [dunBang([[0, -4.6], [1.7, -6.0], [-1.7, -6.0], [0, -4.6]], 1.5, 1.6), XAM_A4]);
    for (const s of [-1, 1]) L.push([doc(tru(0.32, 0.36, 1.2, 10)).translate(s * 0.75, 1.15, 1.6), XAM_A4], [doc(tru(0.2, 0.2, 2.2, 8)).translate(s * 2.2, 0.55, -0.6), 0x6b6f6a]);   /* cửa hút gió, bom */
    return gop(L); })();
  VT.a4 = () => { const g = new THREE.Group(); g.add(new THREE.Mesh(a4, vc)); g.userData = { loai: 'a4' }; return g; };

  // ---------------------------------------------------------------- cối 60 mm, 82 mm (bộ đội ta): nòng + bàn đế + giá hai chân — MINH HOẠ hình khối
  VT.coi = (co = 82) => { const k = co === 60 ? 0.72 : 1, L = [];
    L.push([tru(0.045 * k + 0.01, 0.05 * k + 0.012, 1.25 * k, 10).translate(0, 0.62 * k, 0).rotateX(-0.85).translate(0, 0.05, -0.08), 0x2e3328]);
    L.push([tru(0.28 * k, 0.32 * k, 0.06, 14).translate(0, 0.03, -0.42 * k), 0x2b2c26]);
    for (const s of [-1, 1]) L.push([tru(0.016, 0.016, 0.85 * k, 6).rotateZ(s * 0.32).translate(s * 0.15 * k, 0.4 * k, 0.32 * k), 0x2e3328]);
    L.push([hop(0.22 * k, 0.12 * k, 0.1 * k).translate(0.12 * k, 0.62 * k, 0.25 * k), 0x262822]);
    const g = new THREE.Group(); g.add(new THREE.Mesh(gop(L), vc)); g.userData = { co, mieng: V3(0, 0.05 + Math.cos(0.85) * 1.25 * k, -0.08 + Math.sin(0.85) * 1.25 * k) }; return g; };
  /* đạn cối xếp hòm (cận cảnh) */
  VT.homDan = () => new THREE.Mesh(gop([[hop(0.55, 0.22, 0.32).translate(0, 0.11, 0), 0x4b4a2e], [hop(0.5, 0.04, 0.28).translate(0, 0.24, 0), 0x3d3c26]]), vc);
  // ---------------------------------------------------------------- súng máy (bộ đội ta, trên giá ba chân) — MINH HOẠ, chưa định loại theo ảnh tư liệu
  VT.sungMay = () => { const L = [[doc(tru(0.03, 0.035, 1.1, 8)).translate(0, 0.52, 0.55), 0x1f211d], [hop(0.12, 0.16, 0.6).translate(0, 0.52, 0.0), 0x2a2b26], [hop(0.06, 0.1, 0.3).translate(0, 0.48, -0.42), 0x5a3e24],
      [hop(0.16, 0.12, 0.16).translate(0.12, 0.5, 0.05), 0x4b4a2e]];
    for (const a of [0, 2.2, -2.2]) L.push([tru(0.015, 0.015, 0.6, 6).rotateX(0.6).translate(0, 0.25, 0.18).rotateY(a), 0x1f211d]);
    return new THREE.Mesh(gop(L), vc); };
  // ---------------------------------------------------------------- vật dụng: máy vô tuyến (mang vai, MINH HOẠ), bản đồ trên bàn, lều chỉ huy, mũ sắt, bi đông, xẻng
  VT.vatDung = (loai) => { const L = [];
    if (loai === 'radio') L.push([hop(0.3, 0.38, 0.12).translate(0, 0.19, 0), 0x4a4d34], [hop(0.24, 0.06, 0.1).translate(0, 0.4, 0), 0x2b2c26], [tru(0.006, 0.006, 1.6, 4).translate(0.1, 1.2, 0), 0x1d1d1d]);
    if (loai === 'mu') L.push([cau(0.15, 12, 6).scale(1, 0.75, 1.15).translate(0, 0.04, 0), 0x45502f]);
    if (loai === 'bidong') L.push([tru(0.06, 0.06, 0.2, 10).scale(1.3, 1, 0.8).translate(0, 0.1, 0), 0x50553a], [tru(0.015, 0.015, 0.04, 6).translate(0, 0.22, 0), 0x2b2b26]);
    if (loai === 'xeng') L.push([hop(0.03, 0.6, 0.03).translate(0, 0.3, 0), 0x6e5536], [hop(0.16, 0.2, 0.01).translate(0, 0.02, 0), 0x3b3d38]);
    if (loai === 'tuithuoc') L.push([hop(0.22, 0.16, 0.1).translate(0, 0.08, 0), 0x7a7656], [hop(0.07, 0.07, 0.005).translate(0, 0.1, 0.051), 0xc02a20], [hop(0.025, 0.07, 0.006).translate(0, 0.1, 0.051), 0xf0f0f0]);
    if (loai === 'bandan') { const m = new THREE.Group(); for (let i = 0; i < 12; i++) m.add(new THREE.Mesh(tru(0.012, 0.012, 0.07, 6).rotateZ(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xb8913a }))), m.children[i].position.set(0, 0.012, i * 0.025); return m; }
    return new THREE.Mesh(gop(L), vc); };
  VT.ban = (anh) => { const g = new THREE.Group(); g.add(new THREE.Mesh(gop([[hop(2.4, 0.06, 1.4).translate(0, 0.9, 0), 0x6e5a3c], ...[[-1.1, -0.6], [1.1, -0.6], [-1.1, 0.6], [1.1, 0.6]].map(([x, z]) => [hop(0.06, 0.9, 0.06).translate(x, 0.45, z), 0x5a4630])]), vc));
    if (anh) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.2).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: anh })); m.position.y = 0.94; g.add(m); } return g; };
  VT.leu = (w = 8, d = 6) => new THREE.Mesh(gop([[hop(w, 2.2, d).translate(0, 1.1, 0), 0x5b6142], [dun([[-d / 2, 0], [d / 2, 0], [0, 1.6]], w + 0.4).translate(0, 2.2, 0), 0x4f5539]]), vc2);
  // ---------------------------------------------------------------- làng quê Quảng Ngãi (MINH HOẠ): nhà tranh vách đất, bụi tre, dừa, cây vườn
  VT.nhaTranh = gop([[hop(6, 2.3, 4).translate(0, 1.15, 0), 0x9c8462], [dun([[-2.6, 0], [2.6, 0], [0, 2.2]], 6.8).translate(0, 2.3, 0), 0x8a7446], [hop(1.0, 1.7, 0.08).translate(0, 0.85, 2.02), 0x3b2e22]]);
  VT.tre = gop([...Array.from({ length: 7 }, (_, i) => { const a = i * 0.9, r = 0.8 + (i % 3) * 0.5; return [new THREE.ConeGeometry(1.5 + (i % 2), 9 + (i % 4), 6).translate(Math.sin(a) * r, 4.5 + (i % 4) * 0.5, Math.cos(a) * r).rotateZ(Math.sin(a) * 0.12).rotateX(Math.cos(a) * 0.12), i % 2 ? 0x4f6e32 : 0x5f7d3a]; })]);
  VT.dua = gop([[tru(0.15, 0.22, 9, 6).translate(0, 4.5, 0).rotateZ(0.12), 0x6b5a44], ...Array.from({ length: 8 }, (_, i) => [hop(0.5, 0.06, 4.2).translate(0, 0, 2.0).rotateX(0.45).rotateY(i * Math.PI / 4).translate(1.1, 9.0, 0), 0x55732f])]);
  VT.cay = gop([[tru(0.2, 0.3, 3, 6).translate(0, 1.5, 0), 0x5a4632], [new THREE.IcosahedronGeometry(2.6, 0).scale(1, 0.85, 1).translate(0, 4.6, 0), 0x4b6a31]]);
  VT.bui = gop([[new THREE.IcosahedronGeometry(1.3, 0).scale(1.2, 0.7, 1).translate(0, 0.7, 0), 0x587236]]);
  VT.vc = vc; VT.gop = gop; VT.chu = chu; VT.hop = hop; VT.tru = tru; VT.dun = dun;
}
