  // ================================================================== ẤP BẮC 2/1/1963 · DÀN CẢNH 10 HỒI (giờ thế giới w = TW(t); mốc câu đọc M(hồi, câu)) — bản đầu 04/12/2026
  // Kịch bản: tools/sa_ban/ab63/KICH_BAN_AP_BAC_1963.md (ChatGPT, anh Thắng). Vị trí ấp, hào, bãi đổ quân, hướng tiến của xe M113, chỗ thả dù, số người, số máy bay:
  // TÁI DỰNG MINH HOẠ theo mô tả trong nguồn (sources.json › viTri), không phải sơ đồ đã đối chiếu. Không mô phỏng chính xác từng vụ máy bay rơi (lưu ý sử liệu của kịch bản).
  const CO_DICH = 'co-vnch';
  const VUNG_D = [], KHO_CU = {};
  const P = {}; for (const k of Object.keys(MOC)) P[k] = PM(k); KS.P = P;
  /* toạ độ m quanh tâm khu di tích (x Đông, y Bắc) → three (z = −Bắc) */
  const Pm = (x, y) => { const v = V3(x, 0, -y); v.y = hG(v.x, v.z); return v; };
  const xy = (x, y) => [x, -y];
  const DUOI = (L) => L.map(([x, y]) => xy(x, y));

  // ================================================================== CẢNH VẬT CHUNG
  /* nhà lá dọc dải vườn các ấp (MINH HOẠ mật độ): hai bên rạch, quay mặt ra rạch */
  const XOM = {
    apbac: [[-760, -70], [-420, -95], [-120, -80], [220, -40], [560, -20], [900, 10]], tanthoi: [[-1750, 1120], [-1350, 1190], [-950, 1250], [-560, 1290], [-250, 1330]],
    tanhoi: [[-1500, -1880], [-700, -1940], [200, -1960], [1100, -1900]], xomtram: [[1700, -700], [2100, -650], [2550, -560]], nhibinh: [[1900, 700], [2300, 760], [2700, 850]],
    hdv: [[1100, 1700], [1450, 1800], [1800, 1900]], mythanh: [[-2600, 2500], [-2200, 2600], [-1800, 2650]] };
  { const L = []; let k = 0;
    for (const [ten, pts] of Object.entries(XOM)) { const buoc = ten === 'apbac' || ten === 'tanthoi' ? 34 : 52;
      for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], d = Math.hypot(bx - ax, by - ay), n = Math.floor(d / buoc), nx = -(by - ay) / d, ny = (bx - ax) / d;
        for (let j = 0; j < n; j++) { const u = (j + 0.5) / n; for (const s of [-1, 1]) { k++; if (bam(k, 3, 1) < 0.25) continue; const o = s * (26 + bam(k, 3, 2) * 30), x = ax + (bx - ax) * u + nx * o, y = ay + (by - ay) * u + ny * o;
            L.push([x, -y, Math.atan2(-nx * s, ny * s) + (bam(k, 3, 3) - 0.5) * 0.4, 'la']); } } } }
    NHA.dat(L); }
  /* hào, công sự của quân ta dọc bờ mương, mép rặng cây (MINH HOẠ — nguồn: "dựa vào hệ thống bờ mương, công sự, rặng cây") */
  const HB = {
    S: haoTN(DUOI([[-650, -178], [-450, -196], [-250, -192], [-50, -180], [150, -160], [350, -140], [560, -122]]), 'Công sự quân ta dọc bờ mương phía nam Ấp Bắc (MINH HOẠ)'),
    T: haoTN(DUOI([[-835, 70], [-850, -20], [-845, -110], [-820, -170]]), 'Công sự đầu tây Ấp Bắc (MINH HOẠ)'),
    N: haoTN(DUOI([[-720, 52], [-560, 36], [-400, 28], [-240, 34]]), ''),
    TN: haoTN(DUOI([[-1650, 1218], [-1450, 1252], [-1250, 1290], [-1050, 1330], [-850, 1360], [-600, 1385]]), 'Công sự quân ta mép bắc Tân Thới (MINH HOẠ)'),
    TS: haoTN(DUOI([[-1600, 1030], [-1350, 1095], [-1100, 1140], [-850, 1170]]), '') };
  /* bàn chỉ huy trong Ấp Bắc (Hồi 3: đồng chí Nguyễn Văn Điều — Hai Hoàng — với chỉ huy các đơn vị; MINH HOẠ, chưa có mẫu nhân vật riêng) */
  const CH = {}; { const c = Pm(120, -55); KHONG_CAY.push([c.x, c.z, 16]); CH.c = c;
    CH.ban = VT.ban((() => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 340; const g = cv.getContext('2d'); g.fillStyle = '#d8cfa8'; g.fillRect(0, 0, 512, 340);
      const X = (x) => 256 + x / 12, Y = (y) => 190 - y / 12;
      g.strokeStyle = '#5a7a8a'; g.lineWidth = 3; for (const L of [[[-1900, 1110], [-150, 1320]], [[-900, -60], [1000, 20]], [[-1700, -2000], [-1600, 2400]]]) { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); }
      g.strokeStyle = '#3f5a2c'; g.lineWidth = 12; for (const L of [XOM.apbac, XOM.tanthoi]) { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); }
      g.strokeStyle = '#b01a10'; g.lineWidth = 3; for (const L of [[[-650, -178], [560, -122]], [[-835, 70], [-820, -170]], [[-1650, 1218], [-600, 1385]]]) { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); }
      g.fillStyle = '#1a1a1a'; g.font = 'bold 15px Arial'; g.fillText('ẤP BẮC', X(-200), Y(-260)); g.fillText('TÂN THỚI', X(-1500), Y(1480)); g.font = '12px Arial'; g.fillText('Kinh Bà Kỳ', X(-1680), Y(-900));
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })());
    CH.ban.position.copy(c); scene.add(CH.ban); CH.radio = VT.vatDung('radio'); CH.radio.position.set(c.x + 0.6, c.y + 0.93, c.z - 0.35); scene.add(CH.radio); }
  /* trận địa pháo 105 mm của đối phương (Hồi 6, 8) — vị trí MINH HOẠ, ngoài vùng giao tranh */
  const PB = { c: Pm(-3600, -3200) }; KHONG_CAY.push([PB.c.x, PB.c.z, 60]);
  /* đường xe M113 qua ruộng (Hồi 7): 13 làn song song từ phía tây, dừng trước rặng cây (không xuyên bờ mương, nhà) */
  const XT = { lan: Array.from({ length: 13 }, (_, i) => { const y = -260 + i * 52, x1 = -930 - Math.abs(i - 5) * 14; return { A: Pm(-1480 - (i % 3) * 40, y + 40), B: Pm(x1, y) }; }) };
  for (const L of XT.lan) chanDuong([[L.A.x, L.A.z], [L.B.x, L.B.z]], 7, 6);
  NHA.xong(); xongBao(); xongCoc();

  // ================================================================== KHÍ TÀI: trực thăng (H-21 chưa có mẫu → dùng tạm H-34), UH-1 vũ trang, M113, C-47, pháo 105 mm, L-19 (dựng bằng mã)
  /*@@CHEP:bay@@*/
  Object.assign(KICH, { c47: [14, 9], m2a1: [1.2, 3] });
  /* L-19 Bird Dog (dựng bằng mã, giản lược: thân, cánh trên, đuôi, cánh quạt) — MINH HOẠ, chưa có mẫu kho */
  const L19 = (() => { const g = new THREE.Group(), m = mat(0x7d8270), m2 = mat(0x3a3a36);
    const than_ = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.25, 7.6, 8).rotateX(Math.PI / 2), m); than_.position.set(0, 1.4, 0); g.add(than_);
    const canh = new THREE.Mesh(new THREE.BoxGeometry(11, 0.12, 1.6), m); canh.position.set(0, 2.15, 0.8); g.add(canh);
    const duoi = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 0.9), m); duoi.position.set(0, 1.5, -3.6); g.add(duoi);
    const lai = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.2, 1.0), m); lai.position.set(0, 2.0, -3.6); g.add(lai);
    const kinh = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.6, 1.6), mat(0x9fb4bf)); kinh.position.set(0, 1.85, 1.2); g.add(kinh);
    const quat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.06), m2); quat.position.set(0, 1.4, 3.9); g.add(quat); g.userData.quat = quat;
    g.visible = false; scene.add(g); return g; })();
  const L19_bay = (w) => { if (w > H('C08').t1 || w < 4) return null; const c = Pm(-300, 500), r = 1500, a = w * 38 / r, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r;
    return { x, y: 320 + Math.sin(w * 0.05) * 20, z, yaw: a + Math.PI / 2, roll: -0.25 }; };
  /* đợt trực thăng vận 1 (Hồi 4): từ hướng đông (sân bay Thân Cửu Nghĩa — ngoài sa bàn) xuống bãi Mỹ Thành (ƯỚC LƯỢNG) */
  const TR = {};
  TR.c4 = doiTruc('uh34d', 10, Pm(5600, 1800), P.lzMT, M('C04', 1) + 7, 46, Pm(5600, 3200), M('C04', 3) + 2, 34);
  /* Hồi 2: hoạt cảnh minh hoạ chiến thuật — một tốp đổ quân xuống ruộng xa phía đông nam */
  TR.c2 = doiTruc('uh34d', 4, Pm(5400, -500), Pm(2600, -2600), M('C02', 2) + 4, 44, Pm(5600, -3600), M('C02', 4) + 1, 34);
  /* đợt trực thăng vận vào bãi phía tây Ấp Bắc (Hồi 5): hạ thấp, bị đánh trả; một chiếc buộc hạ xuống ruộng, một chiếc hỏng tại bãi, một chiếc nghiêng cánh thoát ra.
     Số máy bay, chiếc nào trúng đạn, chỗ rơi: MINH HOẠ (nguồn chỉ nêu tổng số 5 trực thăng bị bắn rơi trong trận — QĐND) */
  { const A = Pm(5200, 2600), B_ = P.lz2, wDen = M('C05', 3) + 1.5, wDi = M('C05', 4) + 0.5;
    TR.c5 = doiTruc('uh34d', 8, A, B_, wDen, 46, Pm(-5200, 3400), wDi, 34);
    const giu = (X, wHong) => { const f = X.lich; X.lich = (w) => { const r = f(w); if (w > wHong && X.bai) return { bay: true, x: X.bai.x, y: X.bai.y + 0.02, z: X.bai.z, yaw: X.yawBai + 0.3, pitch: 0.05, roll: 0.12, dat: true, hong: true, hongW: wHong }; return r; }; };
    giu(TR.c5[2], M('C05', 5) + 0.6); giu(TR.c5[5], M('C05', 5) + 3.2);
    /* chiếc trúng đạn lúc cất cánh: chao nghiêng, hạ khẩn cấp xuống ruộng cách bãi ~180 m */
    const X = TR.c5[7], f0 = X.lich, W = M('C05', 5) - 0.3;
    X.lich = (w) => { if (w < W || !X.bai) return f0(w); const a = clamp((w - W) / 6, 0, 1), c = X.bai.clone().add(V3(150, 0, -110)), x = X.bai.x + (c.x - X.bai.x) * a, z = X.bai.z + (c.z - X.bai.z) * a;
      const y = Math.max(hG(x, z), 0) + 26 * Math.sin(Math.PI * a) * (1 - a * 0.4); return { bay: true, x, y: a >= 1 ? hG(c.x, c.z) + 0.1 : y, z, yaw: X.yawBai + a * 2.4, pitch: 0.12 * a, roll: 0.35 * Math.sin(a * 5) * (1 - a) + 0.15 * a, dat: a >= 1, hong: true, hongW: W + 6 }; };
    X.cap = chay; for (const k of [2, 5]) TR.c5[k].cap = chay; }
  TR.vt = [0, 1, 2, 3].map((j) => bayVong('uh1b', P.apbac, 650 + j * 110, 140 + j * 15, M('C05', 1) - 3, H('C06').t1 + 2, j));
  TR.vt8 = [0, 1].map((j) => bayVong('uh1b', P.tanthoi, 700 + j * 120, 160, M('C06', 5) - 2, H('C08').t1, j));
  TR.c2v = [0, 1].map((j) => khiTai('uh34d', tranhCay(bayTo(Pm(-5200, -1200 + j * 60), Pm(5200, -900 + j * 60), H('C02').t0 + 1, 44, 130, 130, 0, j)), { quay: true }));
  /* Hồi 2: ba xe M113 minh hoạ "thiết xa vận" lội ruộng (phía nam, xa Ấp Bắc) */
  const XC2 = [0, 1, 2].map((i) => { const A = Pm(-2600 + i * 30, -2500 + i * 40), B_ = Pm(-600 + i * 30, -2700 + i * 40), Q = PATH([[A.x, A.z], [B_.x, B_.z]]);
    return khiTai('m113', (w) => { if (!trong(w, 'C02')) return null; const s = (w - H('C02').t0) * 5.2 - i * 26; if (s < 0) return null; const q = diemS(Q, s); return { x: q.x, z: q.z, yaw: huongS(Q, s), s }; }, { cap: bun, ph: i * 0.3 }); });
  /* Hồi 7: 13 xe M113 tiến qua ruộng nước từ phía tây; ba chiếc bị phá huỷ ở ba chỗ khác nhau; số còn lại khựng lại, lùi (không đột phá được) */
  const W7 = { di: H('C07').t0 + 1, toi: M('C07', 10) + 1, hong: { 2: M('C07', 9) + 1.5, 7: M('C07', 10) + 3, 11: M('C07', 12) + 0.6 } };
  XT.X = XT.lan.map((L, i) => { const Q = PATH([[L.A.x, L.A.z], [L.B.x, L.B.z]]), wh = W7.hong[i] || 1e9, tre = (i % 4) * 2.2;
    return khiTai('m113', (w) => { if (w < W7.di - 2 || w > H('C10').t1) return null; if (w > H('C09').t0 && !(i in W7.hong)) return null;
      const k = sstep(0, 1, (w - W7.di - tre) / (W7.toi - W7.di - tre)), lui = w > M('C07', 11) && !(i in W7.hong) ? clamp((w - M('C07', 11)) * 2.2, 0, 40) : 0;
      let s = Q.L * Math.min(k, i in W7.hong ? (wh - W7.di - tre) / (W7.toi - W7.di - tre) * 0.98 : 1) - lui; s = Math.max(0, s); const q = diemS(Q, s);
      return { x: q.x, z: q.z, yaw: huongS(Q, Math.max(6, s)), hong: w >= wh, hongW: wh, s }; }, { cap: (X, w, r) => { bun(X, w, r); chay(X, w, r); }, ph: i * 0.13 }); });
  /* pháo 105 mm (4 khẩu) */
  PB.X = [0, 1, 2, 3].map((k) => { const x = PB.c.x + (k - 1.5) * 22, z = PB.c.z + (k % 2) * 8, yaw = Math.atan2(P.apbac.x - x, P.apbac.z - z); return khiTai('m2a1', dungYen(x, z, yaw, 8), { cap: banNong }); });
  { const W = []; for (let w = M('C06', 6) - 0.5; w < H('C06').t1; w += 2.6) W.push(w); for (let w = M('C08', 4) - 0.5; w < M('C08', 7); w += 2.4) W.push(w); for (let w = M('C04', 0) + 3; w < M('C04', 1); w += 3.1) W.push(w);
    const dich = (b) => { const L = bam(b * 7, 1, 1) < 0.6 ? XOM.apbac : XOM.tanthoi, j = Math.floor(bam(b * 7, 1, 2) * (L.length - 1)), u = bam(b * 7, 1, 3), [ax, ay] = L[j], [bx, by] = L[j + 1];
      return Pm(ax + (bx - ax) * u + (bam(b * 7, 1, 4) - 0.5) * 160, ay + (by - ay) * u + (bam(b * 7, 1, 5) - 0.5) * 200); };
    PB.X.forEach((X, k) => lichBan(X, W.filter((_, i) => i % 4 === k), (b) => dich(b + k))); }
  /* C-47 thả dù xuống khu vực Tân Thới (Hồi 8): hai chiếc bay từ tây nam lên đông bắc; 2 × 16 người nhảy (MINH HOẠ số lượng) */
  const DU = { W: M('C08', 2) + 1.5, A: Pm(-5600, -600), B_: Pm(1800, 4200), nguoi: [] };
  DU.X = [0, 1].map((j) => khiTai('c47', (w) => { const t = w - DU.W + 26 - j * 9; if (t < 0 || t > 80) return null; const L = DU.A.distanceTo(DU.B_), s = t * 75, k = s / L; if (k > 1) return null;
      const x = DU.A.x + (DU.B_.x - DU.A.x) * k + j * 60, z = DU.A.z + (DU.B_.z - DU.A.z) * k + j * 40; return { bay: true, x, y: 240 + j * 20, z, yaw: Math.atan2(DU.B_.x - DU.A.x, DU.B_.z - DU.A.z), pitch: 0, roll: 0 }; }, { quay: true }));
  { const dz = P.dz, f = V3(DU.B_.x - DU.A.x, 0, DU.B_.z - DU.A.z).normalize();
    for (let j = 0; j < 2; j++) for (let i = 0; i < 16; i++) { const te = DU.W + j * 9 - 4 + i * 0.5, ox = (i - 8) * 0.5 * 75 * 0.5, p0 = dz.clone().add(f.clone().multiplyScalar((i - 8) * 18 + j * 70)).add(V3(j * 60, 0, j * 40));
      const p1 = p0.clone().add(V3((bam(i, j, 1) - 0.5) * 90, 0, (bam(i, j, 2) - 0.5) * 90)); DU.nguoi.push({ te, p0: p0.setY(240 + j * 20), p1, j: i + j * 16 }); } }
  const DU_TOC = 7.5;
  DU.vom = (() => { const g = new THREE.SphereGeometry(3.4, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1).translate(0, 4.2, 0), im = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: 0xc9c4ae, side: THREE.DoubleSide }), 32);
    im.count = 0; im.frustumCulled = false; scene.add(im); return im; })();
  const duViTri = (n, w) => { const t = w - n.te; if (t < 0) return null; const h0 = n.p0.y, fall = t < 2 ? 4.9 * t * t : 19.6 + (t - 2) * DU_TOC, k = clamp(t / 14, 0, 1);
    const x = n.p0.x + (n.p1.x - n.p0.x) * k, z = n.p0.z + (n.p1.z - n.p0.z) * k, g = hG(x, z), y = Math.max(g, h0 - fall); return { x, y, z, dat: y <= g + 0.01, mo: t > 1.6, t }; };
  /* L-19 cập nhật mỗi khung (không qua khiTai) */
  const l19Cap = (w) => { const r = L19_bay(w); L19.visible = !!r; if (!r) return; L19.position.set(r.x, r.y, r.z); L19.rotation.set(0, r.yaw, r.roll, 'YXZ'); L19.userData.quat.rotation.z = w * 60; L19.userData.r = r; };
  /* bùn bắn lên sau xích M113 (ruộng nước) */
  function bun(X, w, r) { if (!r || r.hong || r.bay) return; const p = X.o.position; if (!X.pt) { X.pt = p.clone(); X.dang = false; return; } const v = p.distanceTo(X.pt); X.pt.copy(p); X.dang = v > 0.02; if (!X.dang || !ganMay(p.x, p.z, 900)) return;
    const f = V3(Math.sin(r.yaw), 0, Math.cos(r.yaw)); for (let j = 0; j < 3; j++) { const u = (w * 1.3 + j / 3 + (X.ph || 0)) % 1, s = j % 2 ? 1 : -1;
      dom(false, j === 2 ? 0x8a9488 : 0x5e5444, p.x - f.x * (X.kich[1] + u * 5) + f.z * s * 1.2, p.y + 0.4 + u * 1.6 - u * u * 1.4, p.z - f.z * (X.kich[1] + u * 5) - f.x * s * 1.2, 1.2 + u * 3, 0.5 * (1 - u)); } }

  // ================================================================== ĐÁM ĐÔNG theo hồi — mọi người đặt qua dd(); động tác chiến đấu ghi '!'
  /*@@CHEP:nguoi@@*/
  const CHIEN = () => [[M('C04', 4), H('C04').t1], [M('C05', 3) - 0.5, H('C05').t1], [M('C06', 3) - 0.3, M('C06', 5)], [M('C07', 8), H('C07').t1], [M('C08', 5), M('C08', 8)]];
  const dangDanh = (w) => CHIEN().some(([a, b]) => w > a && w < b);
  /* bộ binh đối phương: hàng ngang dò tiến qua ruộng (đi đúng tốc độ bước), tới lúc bị bắn thì nằm rạp / quỳ bắn */
  const hangNgang = (ten, A, B_, w0, wDung, w, n, rong, j0, nhin) => { const yaw = Math.atan2(B_.x - A.x, B_.z - A.z), cx = Math.cos(yaw), cz = -Math.sin(yaw), L = A.distanceTo(B_);
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * rong / Math.max(1, n - 1), lui = (i % 3) * 4; const k = clamp(((Math.min(w, wDung) - w0) * TOC_DI - lui) / L, 0, 1);
      const x = A.x + (B_.x - A.x) * k + cx * o, z = A.z + (B_.z - A.z) * k + cz * o; if (!ganMay(x, z, 700)) continue;
      const clip = w < w0 ? 'dung' : w < wDung ? 'di' : (i % 3 === 0 ? '!quy' : i % 3 === 1 ? '!nam' : '!ban');
      dd(ten, clip, w, ph(i + j0), x, hG(x, z), z, w >= wDung && nhin ? Math.atan2(nhin.x - x, nhin.z - z) : yaw, 1, j0 + i); } };
  DAM.push((t) => { const w = TW(t), id = sceneAt(t).id, sh = shotAt(t).id, danh = dangDanh(w), so = ['C01', 'C02', 'C03', 'C04', 'C05', 'C06', 'C07', 'C08', 'C09', 'C10'].indexOf(id);
    // ---- quân ta trong công sự (Hồi 1 → 8): chờ (đứng, không bắn) — bắn khi có lệnh (cửa sổ giao tranh)
    if (so <= 7) { const nS = (w) => (danh ? ['!ban', '!ban', '!quy', '!ban'] : ['dung']);
      trongHao(HB.S, 0, 1, 24, w, nS(w), Pm(-150, -700), 9000); trongHao(HB.T, 0, 1, 10, w, nS(w), P.lz2, 9030); trongHao(HB.N, 0, 1, 8, w, nS(w), P.lz2, 9045);
      trongHao(HB.TN, 0, 1, 14, w, nS(w), Pm(-1000, 1800), 9060); trongHao(HB.TS, 0, 1, 8, w, nS(w), Pm(-1150, 250), 9080); }
    // ---- Hồi 3: bàn chỉ huy — năm người đứng quanh bàn (không ai đi xuyên bàn); liên lạc đi lại sau rặng cây; các tổ đào công sự
    if (id === 'C03' || sh.startsWith('C10-03')) { const c = CH.c, VQ = [[-0.6, -1.3], [0.6, -1.3], [-0.6, 1.3], [0.6, 1.3], [-1.85, 0.1]];
      nhom('qgp', c, VQ.map(([x, z]) => [x, z, 'dung', Math.atan2(-x, -z)]), w, 0, 0, 9100);
      quaLai(c.clone().add(V3(-8, 0, 6)), Pm(-300, -60).add(V3(0, 0, 6)), w, 9106); quaLai(c.clone().add(V3(8, 0, 6)), Pm(500, -30), w, 9107); }
    // ---- Hồi 1, 9: người dân trong xóm (sáng sớm, sau trận)
    if (id === 'C01' || id === 'C09' || id === 'C10') { const L = [Pm(300, -30), Pm(-300, -70), Pm(650, -10)];
      L.forEach((c, g) => nhom('dan', c.clone().add(V3(0, 0, 20)), [[0, 0, 'dung', 2.6], [1.5, 0.6, 'dung', 2.8], [-1.6, 1.0, 'dung', 2.4]], w, 0, 0, 9150 + g * 3)); }
    // ---- Hồi 2: bộ binh rời trực thăng, tản ra (minh hoạ chiến thuật)
    if (id === 'C02') for (const [i, X] of TR.c2.entries()) roiMayBay('my', X, w, X.wDat, 6, 9200 + i * 6, 0.9, TOC_DI, 1e9, true);
    // ---- Hồi 4: đổ quân Mỹ Thành; cánh quân phía bắc tiến về Tân Thới; Bảo an từ phía nam (lộ Tân Hội) tiến về Ấp Bắc; nổ súng → khựng lại, nằm rạp
    if (so >= 3 && so <= 8) { const wB = M('C04', 4) + 0.5;
      for (const [i, X] of TR.c4.entries()) roiMayBay('my', X, w, X.wDat, 6, 9300 + i * 6, Math.PI, TOC_DI, 1e9, false);
      hangNgang('my', Pm(-1050, 1900), Pm(-1050, 1470), wB - 320 / TOC_DI, wB, w, 22, 220, 9400, P.tanthoi);
      hangNgang('my', Pm(330, -1000), Pm(300, -460), wB - 520 / TOC_DI, wB + 0.4, w, 26, 300, 9430, P.apbac);
      hangNgang('my', Pm(-420, -1050), Pm(-380, -520), wB - 500 / TOC_DI, wB + 1.0, w, 18, 200, 9460, P.apbac); }
    // ---- Hồi 5 →: lính rời trực thăng ở bãi phía tây Ấp Bắc, toả ra nằm rạp sau bờ ruộng
    if (so >= 4 && so <= 8) for (const [i, X] of TR.c5.entries()) roiMayBay('my', X, w, X.wDat, 7, 9500 + i * 7, Math.atan2(P.apbac.x - P.lz2.x, P.apbac.z - P.lz2.z), TOC_DI, 1e9, true);
    // ---- Hồi 6: mũi bộ binh phía bắc tiến vào Tân Thới, lọt vào cự li gần, bị đánh bật (chạy lùi)
    if (id === 'C06') { const A = Pm(-1000, 1760), B_ = Pm(-1000, 1470), wT = M('C06', 2) + 1, wLui = M('C06', 4) + 0.5;
      for (let i = 0; i < 20; i++) { const o = (i - 9.5) * 11, a = A.clone().add(V3(o, 0, 0)), b = B_.clone().add(V3(o * 0.8, 0, 0)), L = a.distanceTo(b);
        let x, z, clip, yaw; if (w < wLui) { const k = clamp(((w - (wT - L / TOC_DI)) * TOC_DI) / L, 0, 1); x = a.x + (b.x - a.x) * k; z = a.z + (b.z - a.z) * k; clip = k < 1 ? 'di' : (i % 2 ? '!quy' : '!ban'); yaw = Math.atan2(b.x - a.x, b.z - a.z); }
        else { const s = clamp((w - wLui - i * 0.15) * TOC_CHAY, 0, 120); x = b.x; z = b.z - s; clip = s > 0 && s < 120 ? '!chay' : '!nam'; yaw = Math.PI; }
        if (ganMay(x, z, 700)) dd('my', clip, w, ph(i), x, hG(x, z), z, yaw, 1, 9600 + i); } }
    // ---- Hồi 7: bộ binh theo sau xe M113; xe hỏng thì lính quanh xe nằm rạp
    if (id === 'C07' || id === 'C08') for (const [i, X] of XT.X.entries()) if (i % 2 === 0) kemXe('my', X, 4, w, 'di', ['!quy', '!nam', '!ban', '!nam'], 9700 + i * 4);
    // ---- Hồi 8: lính dù tiếp đất ở phía tây Tân Thới, gom lại, đi về phía ấp
    if (id === 'C08' || id === 'C09') for (const n of DU.nguoi) { const r = duViTri(n, w); if (!r || !ganMay(r.x, r.z, 1500)) continue;
      if (!r.dat) { dd('my', 'dung', w, ph(n.j), r.x, r.y - 0.2, r.z, 0.6, 1, 9800 + n.j); continue; }
      const tc = r.t - (n.p0.y - 19.6) / DU_TOC - 2, A = V3(r.x, 0, r.z), B_ = P.tanthoi.clone().add(V3(-300 + (n.j % 8) * 30, 0, 260)); diToi('my', A, B_, n.te + 30, w, 9800 + n.j, TOC_DI, 'di', '!quy', P.tanthoi); }
    // ---- Hồi 9: đêm — các tổ rời công sự, dìu thương binh, khiêng cáng, mang vũ khí, đi theo bờ rạch về phía đông nam (MINH HOẠ hướng)
    if (id === 'C09' || (id === 'C08' && w > M('C08', 9))) { const Q = RUT.Q, s0 = (w - M('C09', 1) + 4) * TOC_DI; if (s0 > -40) theoQ('qgp', Q, s0 + 60, 34, 2.4, 'di', w, 9900, 0.9);
      const Q2 = RUT.Q2, s2 = (w - M('C09', 1) + 2) * TOC_DI; if (s2 > -40) theoQ('qgp', Q2, s2 + 40, 22, 2.4, 'di', w, 9950, 0.9);
      if (w < M('C09', 1) + 3) { trongHao(HB.S, 0, 1, 10, w, ['dung'], Pm(-150, -700), 9990); } }
    // ---- Hồi 10: sau trận, bộ đội và dân quân đứng ở trận địa (MINH HOẠ)
    if (id === 'C10') { const c = Pm(-300, -150); nhom('qgp', c, Array.from({ length: 10 }, (_, i) => [(i % 5 - 2) * 2.2, Math.floor(i / 5) * 2.6, 'dung', Math.PI + (i - 4.5) * 0.08]), w, 0, 0, 10000); } });
  /* đường rút quân (Hồi 9): dọc bờ rạch Ấp Bắc về phía đông, rẽ đông nam; từ Tân Thới theo rạch sang đông (MINH HOẠ) */
  const RUT = {}; { const L = DUOI([[-600, -60], [-200, -68], [220, -20], [560, 0], [960, 36], [1500, -150], [2200, -600], [2900, -900]]); chanDuong(L, 4, 5); RUT.Q = PATH(L);
    const L2 = DUOI([[-1500, 1185], [-950, 1255], [-500, 1300], [-150, 1330], [400, 1000], [1000, 300], [1500, -150]]); chanDuong(L2, 4, 5); RUT.Q2 = PATH(L2); }
  /* cáng thương binh (Hồi 9): khung cáng giữa hai người khiêng, đi theo hàng (MINH HOẠ, không đồ hoạ thương vong) */
  const CANG = Array.from({ length: 4 }, () => { const g = new THREE.Mesh(VT.gop([[VT.hop(0.62, 0.06, 2.1).translate(0, 0, 0), 0x6b6a4e], [VT.hop(0.05, 0.05, 2.7).translate(-0.33, 0.03, 0), 0x5a4630], [VT.hop(0.05, 0.05, 2.7).translate(0.33, 0.03, 0), 0x5a4630], [VT.hop(0.5, 0.22, 1.6).translate(0, 0.14, 0.05), 0x4f5a3a]]), VT.vc); g.visible = false; scene.add(g); return g; });
  const cangCap = (w) => { const on = trong(w, 'C09'); CANG.forEach((g, k) => { g.visible = false; if (!on) return; const s = (w - M('C09', 1) + 4) * TOC_DI + 60 - (6 + k * 7) * 2.4 - 1.2; if (s < 0) return;
      const q = diemS(RUT.Q, s); if (!ganMay(q.x, q.z, 600)) return; g.visible = true; g.position.set(q.x, hG(q.x, q.z) + 0.95, q.z); g.rotation.y = huongS(RUT.Q, s); }); };
  /* cháy nhà trong xóm (Hồi 6 cuối → 9): lửa, khói (không đồ hoạ thương vong) */
  const CHAY = [[-300, -40], [180, -70], [520, -30], [-1250, 1200], [-700, 1300]].map(([x, y]) => Pm(x, y));

  // ================================================================== CẬP NHẬT MỖI KHUNG
  KS.cap = (t, dt) => { try {
    const w = TW(t), scn = sceneAt(t), shot = shotAt(t), cp = camera.position; nDen = 0; for (const l of DEN) l.intensity = 0;
    for (const V of VUNG) { const d = Math.hypot(cp.x - V.cx, cp.z - V.cz), gan = d < 9000 + V.R; V.mesh.visible = gan; V.meshXa.visible = !gan; }
    xeCap(w); l19Cap(w); RUNG.cap(t); NHA.cap(); cangCap(w);
    /* vòm dù */
    { let n = 0; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); if (trong(w, 'C08') || trong(w, 'C09', 0, 0)) for (const nn of DU.nguoi) { const r = duViTri(nn, w); if (!r || !r.mo || r.dat) continue;
        DU.vom.setMatrixAt(n++, m4.compose(V3(r.x, r.y - 0.2, r.z), q.setFromAxisAngle(V3(0, 1, 0), nn.j), V3(1, 1, 1))); } DU.vom.count = n; DU.vom.instanceMatrix.needsUpdate = true; }
    tiaCap(w); noVe(w, cp);
    { const cao_ = cp.y - hG(cp.x, cp.z); for (const x of MT) { const on = appMode !== 'explore' && t >= x.t0 && t < x.t1 && cao_ > x.cao; muiTenLienDat(x.m, on, on ? sstep(x.t0, x.t0 + 2.2, t) : 0); } }
    /* rốc két trực thăng vũ trang, pháo: khói đọng trên rặng cây; nhà cháy */
    if (w > M('C06', 6) && w < H('C10').t0) for (const [k, p] of CHAY.entries()) { if (cp.distanceTo(p) > 5000) continue; const y = hG(p.x, p.z);
      for (let j = 0; j < 4; j++) { const u = (w * 0.12 + j / 4 + k * 0.17) % 1; dom(false, 0x3a3631, p.x + u * 20, y + 5 + u * 70, p.z - u * 8, 8 + u * 30, 0.42 * (1 - u)); }
      if (w > M('C08', 6)) dom(true, 0xff8a3a, p.x, y + 2.5, p.z, 6 + Math.sin(w * 7 + k) * 1.2, 0.55); }
    coBay(t); ovCap(t, shot); domXong();
  } catch (e) { if (!KS.loi) { KS.loi = 1; console.error('dàn cảnh Ấp Bắc', e); } } };
  /* rốc két UH-1 vũ trang bắn xuống rặng cây (Hồi 5 câu 1–3, Hồi 6 câu 5), loạt súng máy */
  for (let w = M('C05', 1) + 0.5; w < M('C05', 3); w += 1.3) { const L = bam(w * 3, 2, 1) < 0.7 ? XOM.apbac : XOM.tanthoi, j = Math.floor(bam(w * 3, 2, 2) * (L.length - 1)), u = bam(w * 3, 2, 3), [ax, ay] = L[j], [bx, by] = L[j + 1]; no(w, Pm(ax + (bx - ax) * u, ay + (by - ay) * u + (bam(w, 2, 4) - 0.5) * 120), 7); }
  for (let w = M('C06', 5) + 0.5; w < M('C06', 6); w += 1.6) no(w, Pm(-1300 + bam(w, 4, 1) * 800, 1200 + bam(w, 4, 2) * 160), 7);

  // ---------------------------------------------------------------- vệt đạn (ta xanh lục, đối phương đỏ cam)
  const diemHao = (Pp, n, dy = 1.0) => Array.from({ length: n }, (_, i) => { const q = haoDiem(Pp, (i + 0.5) / n); return V3(q.x, hG(q.x, q.z) + dy, q.z); });
  const dongRuong = (x0, y0, x1, y1, n) => Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n; return Pm(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u).add(V3(0, 0.6, 0)); });
  { const A_ = diemHao(HB.TN, 10), B_ = dongRuong(-1160, 1470, -940, 1470, 8); TIA.nguon.push((w) => (w > M('C04', 4) && w < H('C04').t1) || (w > M('C06', 3) - 0.3 && w < M('C06', 5)) ? [A_, B_, 0.55] : null); }
  { const A_ = diemHao(HB.S, 14), B_ = dongRuong(150, -460, 450, -460, 10).concat(dongRuong(-520, -520, -280, -520, 6)); TIA.nguon.push((w) => (w > M('C04', 4) && w < H('C04').t1) || (w > M('C05', 3) && w < H('C05').t1) ? [A_, B_, 0.6] : null); }
  { const A_ = diemHao(HB.T, 8).concat(diemHao(HB.N, 6)); TIA.nguon.push((w) => { if (!(w > M('C05', 3) - 0.5 && w < H('C05').t1 + 2)) return null; const B_ = TR.c5.filter((X) => X.o && X.o.visible).map((X) => X.o.position.clone().add(V3(0, 2, 0))); return B_.length ? [A_, B_, 0.62] : null; }); }
  { const A_ = diemHao(HB.T, 8).concat(diemHao(HB.N, 6), diemHao(HB.S, 4)); TIA.nguon.push((w) => { if (!(w > M('C07', 4) && w < H('C07').t1)) return null; const B_ = XT.X.filter((X) => X.o && X.o.visible).map((X) => X.o.position.clone().add(V3(0, 2.4, 0)));
    return B_.length ? (w > M('C07', 8) ? [A_, B_, 0.5] : [A_, B_, 0.08]) : null; }); }
  { const A_ = diemHao(HB.TN, 8).concat(diemHao(HB.TS, 6), diemHao(HB.S, 6)); TIA.nguon.push((w) => (w > M('C08', 5) && w < M('C08', 8) ? [A_, dongRuong(-1700, 1500, -1300, 1500, 6).concat(dongRuong(-200, -480, 300, -470, 6)), 0.55] : null)); }

  // ================================================================== MŨI TÊN TRÊN ĐỊA HÌNH (trắng 0,9 — hướng MINH HOẠ, một khối liền)
  { const CAO = 260, RR = 70, BC = 120, mtTB = (id, L, cao = CAO, r = RR, d = 0.3) => { const a = ST(id); L.forEach((pts, i) => mtDat(pts.map(([x, y]) => xy(x, y)), a.t0 + d + i * 0.35, a.t1, cao, r, BC)); };
    mtTB('C04-01', [[[5800, 1900], [2500, 2400], [-700, 2500]], [[-900, 2400], [-1000, 1520]], [[300, -2600], [310, -500]]], 300, 80);
    mtTB('C04-06', [[[-1000, 2100], [-1000, 1520]], [[330, -1400], [310, -520]], [[-420, -1400], [-380, -560]], [[-2400, 400], [-1250, 250]]], 200, 60);
    mtTB('C05-06', [[[5200, 2600], [1500, 900], [-1050, 300]]], 220, 60);
    mtTB('C06-01', [[[-1000, 2200], [-1000, 1480]]], 160, 46);
    mtTB('C07-06', [[[-2600, 120], [-1700, 100], [-1000, 60]], [[-2600, -300], [-1800, -220], [-1000, -180]], [[-2600, 500], [-1800, 450], [-1000, 320]]], 160, 46);
    mtTB('C08-01', [[[-5600, -600], [-2600, 1100], [-2050, 1480]]], 220, 60);
    mtTB('C09-05', [[[-300, -60], [960, 36], [2200, -600], [3000, -950]], [[-1300, 1220], [-150, 1330], [1000, 300]]], 220, 60);
    mtTB('C02-05', [[[5600, -200], [3000, -2300]], [[-3000, -2500], [-800, -2700]]], 300, 80); }

  // ================================================================== LỚP PHỦ CHỮ (tựa đề, đồng hồ giờ trận, thẻ số liệu — theo nguồn ghi rõ)
  const OV = document.createElement('div'); OV.id = 'abOv'; document.body.append(OV);
  const st = document.createElement('style'); st.textContent = `#abOv{position:fixed;inset:0;pointer-events:none;z-index:28}
#abOv .k{position:absolute;opacity:0;transition:opacity .6s;color:#f3ead6;font-family:'Be Vietnam Pro',system-ui,sans-serif;text-shadow:0 1px 4px rgba(0,0,0,.8)}
#abOv .k.on{opacity:1}
#abOv .dh{right:max(16px,2.5vw);top:16%;background:rgba(24,20,15,.88);border:1px solid #c9a24a;border-radius:12px;padding:10px 16px;text-align:right}
#abOv .dh b{display:block;font-size:clamp(30px,5vw,58px);font-weight:800;color:#ffe9a8;letter-spacing:.04em;font-variant-numeric:tabular-nums}
#abOv .dh i{display:block;font-style:normal;font-size:13px;color:#e8dcbf}
#abOv .tk{left:50%;transform:translateX(-50%);top:12%;width:min(560px,92vw);background:rgba(24,20,15,.9);border:1px solid #c9a24a;border-left:5px solid #c9a24a;border-radius:10px;padding:12px 16px}
#abOv .tk h4{margin:0 0 6px;font-size:clamp(15px,1.8vw,20px);color:#ffe9a8}#abOv .tk p{margin:3px 0;font-size:14px;color:#efe4c8}#abOv .tk small{display:block;margin-top:6px;color:#c9b88f;font-size:11.5px}
#abOv .tk b{color:#ffd877;font-size:1.15em}
#abOv .td{left:50%;top:40%;transform:translate(-50%,-50%);text-align:center;width:92vw}
#abOv .td b{display:block;font-size:clamp(26px,5.4vw,72px);font-weight:800;color:#ffe9a8;letter-spacing:.03em;line-height:1.1}
#abOv .td i{display:block;margin-top:10px;font-style:normal;font-size:clamp(15px,2vw,24px);color:#f3ead6}
@media (max-width:700px){#abOv .tk{top:14%}#abOv .dh{top:12%}}`;
  document.head.append(st);
  const the = (cls, html) => { const d = document.createElement('div'); d.className = 'k ' + cls; d.innerHTML = html; OV.append(d); return d; };
  const dh = the('dh', '<b>5:30</b><i>2/1/1963 · Ấp Bắc</i>');
  const tdMo = the('td', '<b>ẤP BẮC 1963</b><i>Mười bốn giờ đối đầu trực thăng và thiết giáp · Không gian lịch sử · Học Lịch Sử</i>');
  const tdKet = the('td', '<b>ẤP BẮC · 2/1/1963</b><i>Một ngày chiến đấu · Không gian lịch sử · Học Lịch Sử</i>');
  const tk9 = the('tk', '<h4>Theo Bảo tàng Lịch sử Quốc gia</h4><p>Phía ta: <b>12</b> chiến sĩ hy sinh, <b>13</b> người bị thương.</p><p><b>11</b> thường dân thiệt mạng, nhiều người bị thương.</p><small>Nguồn: SRC01 · Hình ảnh trên sa bàn là tái dựng mô phỏng, không đồ hoạ thương vong.</small>');
  const tk10 = the('tk', '<h4>Theo tổng kết của Báo Quân đội nhân dân</h4><p>Loại khỏi vòng chiến đấu khoảng <b>450</b> quân đối phương.</p><p>Bắn rơi <b>5</b> trực thăng, phá huỷ <b>3</b> xe M113.</p><p>Lực lượng ta khoảng <b>350</b> người — chỉ huy: đồng chí Nguyễn Văn Điều (Hai Hoàng).</p><small>Nguồn: SRC02 · Bảo tàng Lịch sử Quốc gia nêu số trực thăng theo phạm vi thống kê rộng hơn (SRC01).</small>');
  const GIO = [['C04', 0, '5:30', 'Sáng 2/1/1963 · máy bay L-19 xuất hiện'], ['C07', 0, '13:00', 'Đầu giờ chiều 2/1/1963'], ['C08', 7, '20:00', 'Tối 2/1/1963 · kết thúc 14 giờ chiến đấu']];
  const ovCap = (t, shot) => { const f = appMode === 'film'; let g = null; for (const x of GIO) if (f && t >= M(x[0], x[1]) - 0.3 && t < M(x[0], x[1]) + 4.5) g = x;
    dh.classList.toggle('on', !!g); if (g) { dh.querySelector('b').textContent = g[2]; dh.querySelector('i').textContent = g[3]; }
    tdMo.classList.toggle('on', f && t > 6.2 && t < 11.5); tdKet.classList.toggle('on', f && t > M('C10', 5) - 0.3);
    tk9.classList.toggle('on', f && t > M('C09', 5) - 0.2 && t < M('C09', 6) + 1); tk10.classList.toggle('on', f && t > M('C10', 1) - 0.3 && t < M('C10', 3)); };

  // ================================================================== GHIM tên khí tài, địa danh
  GHIM_SAU.push(() => { const gx = (ten, get, dy, xa, cls = 'hero ly') => { const L = addLabel(ten, 0, 0, cls, { grp: 'hero', maxDist: xa }); L.dyn = () => { try { return get(); } catch (e) { return null; } }; L.dy = dy; return L; };
    const kt = (L, ten, dich = false, xa = 1500) => gx(ten, () => { const X = L.find((X) => X.o && X.o.visible); return X ? X.o.position : null; }, 5, xa, dich ? 'hero ly dich' : 'hero ly');
    kt([...TR.c4, ...TR.c5, ...TR.c2], 'Trực thăng chở quân (mẫu H-34 dùng tạm — trận Ấp Bắc là H-21 "trực thăng chuối", chưa có mẫu)', true, 3000);
    kt([...TR.vt, ...TR.vt8], 'Trực thăng vũ trang UH-1 (quân đội Mỹ)', true, 3000); kt(XT.X, 'Xe bọc thép M113 (quân đội Sài Gòn)', true, 1600); kt(XC2, 'Xe bọc thép M113 (minh hoạ thiết xa vận)', true, 1200);
    kt(DU.X, 'Máy bay vận tải C-47 thả dù', true, 4000); kt(PB.X, 'Pháo 105 mm của đối phương (vị trí MINH HOẠ)', true, 1500);
    gx('Máy bay trinh sát L-19 (mẫu dựng tạm)', () => (L19.visible ? L19.position : null), 4, 3000, 'hero ly dich');
    for (const h of HAO) if (h.ten) { const q = haoDiem(h.pts, 0.5); const L = gx(h.ten, () => V3(q.x, hG(q.x, q.z), q.z), 3, 900); L.show = () => appMode !== 'film'; }
    const NHO = new Set(['lz2', 'dz', 'lzMT', 'phao']);
    for (const [k, A] of anchors) if (A.label) { A.label.maxDist = NHO.has(k) ? 7000 : 9e5; A.label.show = () => appMode !== 'film' || /Đại toàn|Toàn/.test(shotAt(T).size || ''); } });
