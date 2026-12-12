// ================================================================== VẠN TƯỜNG 1965 · mẫu khí tài (V0.2, 12/12/2026)
// V0.2: UH-34D, LVTP-5, LCVP, A-4C, tàu khu trục Orleck, tàu vận tải Bayfield, M50A1 Ontos, cối 60/82 mm dùng MẪU KHO CHUNG (anh Thắng dựng bằng Blender 01/12).
// Còn dựng bằng mã (kho chưa có): tàu đổ bộ LST lớp Terrebonne Parish, súng máy của ta, vật dụng, lều, bàn bản đồ, nhà tranh, cây. Quy ước: mũi +Z, trên +Y, mét.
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

  // ================================================================ KHÍ TÀI KHO CHUNG (V0.2, 12/12/2026 — anh Thắng: "update khí tài mới")
  // Mẫu Blender của kho (_KHO-CHUNG/khi-tai, Project › khi-tai-can-dung-van-tuong-1965.md; bản trong repo: bao-tang-quan-su/models/), chép vào props/khi-tai/
  // bằng ghep_kho.py. Nạp qua glbLoad('data/khi-tai/<mã>.glb') → khối KHO đăng ký mọi bản sao: bánh lăn, xích chạy theo quãng đường, cánh quạt quay,
  // lưới gộp khi xa máy. Kho không gắn số hiệu, cờ: dán ở đây theo trận (số tàu theo nguồn: Bayfield APA-33, Vernon County LST-1161, Orleck DD-886).
  const KM = {};
  await Promise.all((TANG === 'vung' ? ['uh34d', 'lvtp5', 'lcvp', 'dd886', 'apa33', 'ontos'] : ['uh34d', 'lvtp5', 'lcvp', 'a4c', 'dd886', 'apa33', 'coi60', 'coi82', 'ontos'])
    .map(async (ma) => { try { KM[ma] = (await glbLoad('data/khi-tai/' + ma + '.glb')).scene; } catch (e) { console.warn('mẫu kho', ma, e); } }));
  /* mẫu xích mới (LVTP-5, Ontos) chưa ghi bán kính bánh, bước mắt xích trong extras như M48A3: bán kính lấy theo hộp bao của bánh,
     bước xích ước theo độ dời của khoá hình chay1/chay2 (M48A3: dời 0,085 m ⇔ bước 0,1749 m) */
  const BUOC = { lvtp5: 0.115, ontos: 0.18 };
  for (const [ma, sc] of Object.entries(KM)) if (BUOC[ma]) sc.traverse((n) => {
    if (/^banh/.test(n.name) && !n.userData.ban_kinh) { const b = new THREE.Box3().setFromObject(n); n.userData.ban_kinh = Math.max(0.05, (b.max.y - b.min.y) / 2); }
    if (/^xich/.test(n.name) && n.isMesh && !n.userData.buoc) n.userData.buoc = BUOC[ma]; });
  const VTM = new WeakMap();                                                    /* tham chiếu bộ phận của từng bản sao (không để vật thể trong userData) */
  const kho = (ma) => { const sc = KM[ma]; const o = sc ? sc.clone(true) : new THREE.Group(); const N = {}; o.traverse((c) => { if (c.name && !N[c.name]) N[c.name] = c; }); return [o, N]; };
  const khongGop = (o) => { const K = o.__kho; if (K && K.gop) { o.remove(K.gop); K.gop = null; for (const c of K.chi) c.visible = true; } };   /* bộ phận chuyển động nhìn được từ xa */
  /* dán chữ lên vỏ: điểm (local) + pháp tuyến đo bằng tia trên mẫu kho */
  const dan = (o, m, p, n) => { m.position.set(p[0] + n[0] * 0.02, p[1] + n[1] * 0.02, p[2] + n[2] * 0.02); m.lookAt(m.position.clone().add(V3(n[0], n[1], n[2]))); m.renderOrder = 3; o.add(m); };

  // ---------------------------------------------------------------- UH-34D Seahorse (kho `maybay-UH34D`): gốc ở trục quạt chính, mũi +Z; quạt Ø 17,07 m
  const daQuat = new THREE.Mesh(new THREE.CircleGeometry(8.5, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1a1a18, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
  VT.uh34 = (so = '') => { const [o, N] = kho('uh34d');
    for (const s of [1, -1]) { dan(o, chu('MARINES', 1.7, 0.3), [s * 0.66, 2.42, -3.4], [s * 0.9, 0.42, -0.16]); dan(o, chu(so || 'YL', 0.85, 0.4), [s * 0.8, 1.62, 2.5], [s * 0.98, 0, 0.2]); }
    const mo = daQuat.clone(); mo.position.set(0, 4.06, 0); mo.visible = false; o.add(mo);
    VTM.set(o, { cua: N.cua_hang_phai, z0: N.cua_hang_phai ? N.cua_hang_phai.position.z : 0, mo }); o.userData.loai = 'uh34'; return o; };
  /* v = 0..1 (máy nổ / tắt), mo = 0..1 cửa hàng phải trượt về sau 1,25 m; cánh quạt do khối KHO quay khi quayCanh */
  VT.uh34Cap = (o, t, v = 1, mo = 0) => { const U = VTM.get(o); if (!U) return; o.userData.quayCanh = v > 0.05; U.mo.visible = v > 0.6; if (U.cua) U.cua.position.z = U.z0 - 1.25 * mo; };

  // ---------------------------------------------------------------- LVTP-5 (kho `xelonuoc-LVTP5`): cửa mũi `khop_cua_mui` X 0…86°, xích morph, 9 bánh tì
  VT.lvt = (so = '') => { const [o, N] = kho('lvtp5');
    for (const s of [1, -1]) dan(o, chu(so || '', 1.2, 0.5, '#e6e2cc'), [s * 1.81, 1.95, 1.4], [s, 0, 0]);
    VTM.set(o, { cua: N.khop_cua_mui }); o.userData.loai = 'lvt'; return o; };
  /* mo: cửa mũi 0 (đóng) … 1 (hạ, ~83°); xích, bánh do khối KHO chạy theo quãng đường */
  VT.lvtCap = (o, d, mo = 0) => { const U = VTM.get(o); if (U && U.cua) U.cua.rotation.x = mo * 1.45; };

  // ---------------------------------------------------------------- USS Orleck DD-886 (kho `tau-khutruc-Orleck-DD886`, Gearing FRAM I): 2 tháp 127 mm nòng đôi
  VT.khuTruc = (so = '886') => { const [o, N] = kho('dd886'); khongGop(o);
    for (const s of [1, -1]) dan(o, chu(so, 4.2, 2.4, '#f0f0ea'), [s * 3.36, 4.2, 47.5], [s * 0.98, -0.02, 0.19]);
    const P = [1, 2].map((k) => ({ t: N['thap_' + k], k: ['phai', 'trai'].map((b) => N['khop_nong_' + k + '_' + b]), n: ['phai', 'trai'].map((b) => N['nong_' + k + '_' + b]),
      d: ['phai', 'trai'].map((b) => N['dau_nong_' + k + '_' + b]) })).filter((p) => p.t);
    for (const p of P) p.z0 = p.n.map((n) => (n ? n.position.z : 0));
    VTM.set(o, { phao: P }); o.userData.loai = 'kt'; return o; };
  /* ngắm: hướng thế giới (rad, kiểu atan2(dx, dz)); nang: góc nâng (rad); giat 0..1 giật lùi 0,45 m */
  VT.khuTrucNgam = (o, huongTG, nang = 0.25, giat = 0) => { const U = VTM.get(o); if (!U) return; const a = huongTG - o.rotation.y;
    for (const p of U.phao) { p.t.rotation.set(0, a, 0); p.k.forEach((k) => k && (k.rotation.x = -nang)); p.n.forEach((n, j) => n && (n.position.z = p.z0[j] - 0.45 * giat)); } };
  VT.dauNong = (o, i) => { const U = VTM.get(o), p = U && U.phao[(i >> 1) % U.phao.length], d = p && (p.d[i % 2] || p.n[i % 2]); return d ? d.getWorldPosition(V3(0, 0, 0)) : o.position.clone().setY(8); };

  // ---------------------------------------------------------------- USS Bayfield APA-33 (kho `tau-vantai-Bayfield-APA33` v2): tàu vận tải tấn công, giàn Welin treo LCVP
  VT.bayfield = (so = '33') => { const [o, N] = kho('apa33');
    for (const s of [1, -1]) dan(o, chu(so, 5, 3, '#f0f0ea'), [s * 8.56, 5.2, 60], [s * 0.96, -0.03, 0.29]);
    VTM.set(o, { ha: [1, 2, 3, 4].map((k) => N['diem_ha_xuong_' + k]).filter(Boolean) }); o.userData.loai = 'apa'; return o; };
  /* điểm hạ xuồng thứ k (thế giới) */
  VT.diemHaXuong = (o, k) => { const U = VTM.get(o), n = U && U.ha[k % Math.max(1, U.ha.length)]; return n ? n.getWorldPosition(V3(0, 0, 0)) : o.position.clone(); };

  // ---------------------------------------------------------------- xuồng LCVP (kho `xuong-LCVP`): cửa mũi `khop_cua_mui` 0…95°
  VT.lcvp = () => { const [o, N] = kho('lcvp'); VTM.set(o, { cua: N.khop_cua_mui }); o.userData.loai = 'lcvp'; return o; };
  VT.lcvpCap = (o, mo) => { const U = VTM.get(o); if (U && U.cua) U.cua.rotation.x = mo * 1.6; };

  // ---------------------------------------------------------------- A-4C Skyhawk (kho `maybay-A4-Skyhawk`): bay — ẩn càng (mẫu không có cửa càng, càng thu vào thân)
  VT.a4 = () => { const [o] = kho('a4c'); o.traverse((c) => { if (/^banh/.test(c.name)) c.visible = false; }); khongGop(o); o.userData.loai = 'a4'; return o; };

  // ---------------------------------------------------------------- M50A1 Ontos (kho `xe-M50-Ontos`): 6 pháo không giật 106 mm; tháp `thap_sung` (Z ±40°)
  VT.ontos = () => { const [o, N] = kho('ontos'); VTM.set(o, { thap: N.thap_sung }); o.userData.loai = 'ontos'; return o; };
  VT.ontosCap = (o, goc) => { const U = VTM.get(o); if (U && U.thap) U.thap.rotation.y = clamp(goc, -0.7, 0.7); };

  // ---------------------------------------------------------------- cối 60 mm Kiểu 31, 82 mm Kiểu 53 (kho `coi-60mm-Type31`, `coi-82mm-BM37`): nòng bắn về +Z, góc bắn 60°
  VT.coi = (co = 82) => { const [o, N] = kho(co === 60 ? 'coi60' : 'coi82'); o.updateMatrixWorld(true);
    o.userData = { co, mieng: N.dau_nong ? N.dau_nong.getWorldPosition(V3(0, 0, 0)) : V3(0, 1, 0.5) }; return o; };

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
