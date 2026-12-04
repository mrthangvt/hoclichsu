  // ================================================================== BÌNH GIÃ 1964–1965 · DÀN CẢNH 14 HỒI (giờ thế giới w = TW(t); mốc câu đọc M(hồi, câu))
  const CO_C01 = STORY.scenes.some((c) => c.id === 'C01');   /* 04/12: phim bỏ đoạn mở đầu (Hồi 1), bắt đầu từ Hồi 2 cũ */
  // Vị trí bãi đáp, trận địa, đoạn đường phục kích, số xe, số người, máy bay: TÁI DỰNG MINH HOẠ theo mô tả trong nguồn (sources.json › viTri).
  const CO_DICH = 'co-vnch';
  const VUNG_D = [], CAM = {}, KHO_CU = {}, GHIM = [];
  const vung = (c, r, fn) => { const n0 = scene.children.length; fn(); const objs = scene.children.slice(n0).filter((o) => !XE.some((X) => X.o === o)); VUNG_D.push({ c, r, objs }); };
  const DGl = (k) => ((INST.duong && INST.duong[k]) || []).map(([la, lo]) => [LLx(la, lo), LLz(la, lo)]);
  const cat = (P, x0, z0, r) => P.filter(([x, z]) => (x - x0) ** 2 + (z - z0) ** 2 < r * r);
  const P = {}; for (const k of Object.keys(MOC)) P[k] = PM(k); KS.P = P;
  /* khung ấp chiến lược (u dọc đường tỉnh, v ngang; Bắc = −z) */
  const AP = INST.ap || { lat: 10.64595, lon: 107.28555, dai: 1300, rong: 700, goc: -0.1466, doc: [-280, -140, 0, 140, 280], ngang: [] };
  const AC = LL(AP.lat, AP.lon, 0), ca = Math.cos(AP.goc), sa = Math.sin(AP.goc);
  const apP = (u, v) => { const x = AC.x + u * ca - v * sa, n = u * sa + v * ca, p = V3(x, 0, AC.z - n); p.y = hG(p.x, p.z); return p; };
  const apYaw = Math.atan2(ca, -sa);   /* hướng +u (dọc ấp) trong three */
  const xyz = (p) => [p.x, p.z];

  // ================================================================== CẢNH VẬT CHUNG (dựng một lần)
  // ---- ấp chiến lược Bình Giã
  { const A = AP; const goc4 = [apP(-A.dai / 2 - 2, -A.rong / 2 - 2), apP(A.dai / 2 + 2, -A.rong / 2 - 2), apP(A.dai / 2 + 2, A.rong / 2 + 2), apP(-A.dai / 2 - 2, A.rong / 2 + 2)];
    const congP = [apP(-A.dai / 2, 0), apP(A.dai / 2, 0)]; P.congT = congP[0]; P.congD = congP[1];
    raoAp(goc4.map(xyz), congP.map(xyz));
    /* anh Thắng 04/12: cổng phải NẰM THẲNG HÀNG với hàng rào (trước đây xoay vuông góc). Mặt cổng ⟂ hướng ra ngoài ấp; đường chính chui qua giữa hai cột */
    P.congYaw = congP.map((p) => { const o = p.clone().sub(apP(0, 0)); return Math.atan2(o.x, o.z); }); congP.forEach((p, i) => congAp(p, P.congYaw[i]));
    for (const [la, lo] of A.choi || []) choiCanh(LL(la, lo, 0));
    P.nhaTho = A.nhaTho ? LL(A.nhaTho[0], A.nhaTho[1], 0) : apP(0, 80); P.nhaTho.y = hG(P.nhaTho.x, P.nhaTho.z); nhaTho(P.nhaTho, apYaw + Math.PI / 2);
    P.don = A.don ? LL(A.don[0], A.don[1], 0) : apP(-560, -250); P.don.y = hG(P.don.x, P.don.z); P.donCong = donVuong(P.don, apYaw, 28).cong; P.coDon = cotCo(P.don.clone(), CO_DICH, 9, 2.2); P.coDonTa = cotCo(P.don.clone().add(V3(1.2, 0, 0)), CO_TA, 9, 2.2); P.coDonTa.keo(0); P.coDonTa.visible = false;
    for (const v of A.doc || []) chanDuong([xyz(apP(-A.dai / 2 + 5, v)), xyz(apP(A.dai / 2 - 5, v))], 5, 8);
    for (const u of A.ngang || []) chanDuong([xyz(apP(u, -A.rong / 2 + 5)), xyz(apP(u, A.rong / 2 - 5))], 4, 8);
    NHA.dat(((INST.nha && INST.nha.ap) || []).map(([la, lo, sd, l]) => [LLx(la, lo), LLz(la, lo), apYaw + (sd > 0 ? Math.PI / 2 : -Math.PI / 2), l]));
    NHA.dat(((INST.nha && INST.nha.ngaigiao) || []).slice(0, 260).map(([la, lo, yaw, l]) => [LLx(la, lo), LLz(la, lo), yaw, l]));
    /* chi khu Đức Thạnh (MINH HOẠ vị trí, bố trí) */
    P.ckCong = donVuong(P.chikhu, 0.2, 45).cong; P.coCK = cotCo(P.chikhu.clone().add(V3(6, 0, 6)), CO_DICH, 11, 2.6); }
  // ---- đường xe chính: chặn cây trên đường
  const Q56 = PATH(DGl('ql56')), Q991 = PATH(DGl('dt991')); for (const Q of [Q56, Q991, PATH(DGl('dt996')), PATH(DGl('ql56_bac'))]) chanDuong(Q.P, 9, 6);
  /* xóm nhỏ quanh vùng (nhà lá) */
    for (const k of ['lavan', 'quanggiao', 'binhba']) if (P[k]) { const c = P[k]; for (let i = 0; i < 16; i++) { const a = i * 2.39996, d = 25 + Math.sqrt(i) * 28, x = c.x + Math.sin(a) * d, z = c.z + Math.cos(a) * d; if (!RUNG.trong(x, z) && !trenDuongMN(x, z)) NHA.dat([[x, z, a * 3.1, i % 4 ? 'la' : 'ton']]); } }
  /* đoạn Đường số 2 trong mảnh chi tiết duong-2 (Nam → Bắc) */
  const Q2 = PATH(cat(DGl('ql56'), VG['duong-2'].cx, VG['duong-2'].cz, VG['duong-2'].R * 0.86)); KS.Q2 = Q2;
  // ---- căn cứ rừng (MINH HOẠ): lều chỉ huy, bàn bản đồ, kho dã chiến, bãi tập, đường mòn xuống phía nam qua rừng cao su Quảng Giao
  const CC = {}; { const c = P.cancu; KHONG_CAY.push([c.x, c.z, 34]);
    CC.ban = VT.ban((() => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 340; const g = cv.getContext('2d'); g.fillStyle = '#d6caa2'; g.fillRect(0, 0, 512, 340);
      g.strokeStyle = '#8a7a5a'; for (let i = 0; i < 512; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 340); g.stroke(); } for (let j = 0; j < 340; j += 32) { g.beginPath(); g.moveTo(0, j); g.lineTo(512, j); g.stroke(); }
      const X = (lo) => (lo - 107.15) / 0.24 * 512, Y = (la) => (10.74 - la) / 0.26 * 340, ve = (L, m, w) => { g.strokeStyle = m; g.lineWidth = w; g.beginPath(); L.forEach(([la, lo], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.stroke(); };
      ve([[10.50, 107.17], [10.59, 107.23], [10.647, 107.246], [10.70, 107.245]], '#7a2a18', 4); ve([[10.647, 107.246], [10.646, 107.286], [10.64, 107.33]], '#7a2a18', 3);
      g.fillStyle = '#1a1a1a'; g.font = 'bold 14px Arial'; for (const [la, lo, t] of [[10.50, 107.17, 'BÀ RỊA'], [10.647, 107.246, 'ĐỨC THẠNH'], [10.6460, 107.2856, 'BÌNH GIÃ'], [10.61, 107.235, 'ĐƯỜNG SỐ 2']]) { g.beginPath(); g.arc(X(lo), Y(la), 5, 0, 7); g.fill(); g.fillText(t, X(lo) + 7, Y(la) - 6); }
      g.strokeStyle = '#c01818'; g.lineWidth = 3; g.beginPath(); g.arc(X(107.2856), Y(10.6460), 16, 0, 7); g.stroke(); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })());
    CC.ban.position.copy(c); scene.add(CC.ban); CC.leu = VT.leu(10, 7); CC.leu.position.set(c.x - 11, hG(c.x - 11, c.z + 9), c.z + 9); scene.add(CC.leu);
    CC.radio = VT.vatDung('radio'); CC.radio.position.set(c.x + 0.6, c.y + 0.93, c.z - 0.35); scene.add(CC.radio);
    CC.kho = c.clone().add(V3(60, 0, 40)); CC.kho.y = hG(CC.kho.x, CC.kho.z); KHONG_CAY.push([CC.kho.x, CC.kho.z, 26]);
    { const g = new THREE.Group(); for (let k = 0; k < 18; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 0.55), mat(k % 3 ? 0xc8b88a : 0x6a6a3a)); m.position.set((k % 6 - 2.5) * 1.0, 0.2 + Math.floor(k / 6) * 0.42, (Math.floor(k / 6) % 2) * 0.2); g.add(m); }
      g.position.copy(CC.kho); scene.add(g); const l2 = VT.leu(9, 6); l2.position.copy(CC.kho).add(V3(0, 0, -7)); l2.position.y = hG(l2.position.x, l2.position.z); scene.add(l2); }
    CC.tap = c.clone().add(V3(-120, 0, 90)); CC.tap.y = hG(CC.tap.x, CC.tap.z); KHONG_CAY.push([CC.tap.x, CC.tap.z, 55]);
    CC.mon = [xyz(c.clone().add(V3(9, 0, 14))), xyz(c.clone().add(V3(40, 0, 260)))   /* 04/12: đường hành quân bắt đầu cách bàn họp 16 m (trước đây xuất phát ngay tại bàn → lính đi xuyên bàn) */, xyz(LL(10.672, 107.318, 0)), xyz(LL(10.660, 107.321, 0)), xyz(LL(10.6535, 107.317, 0))]; chanDuong(CC.mon, 4, 4); dai(CC.mon, 2.6, 0x8a6a4a, 0.06); CC.QM = PATH(CC.mon);
    /* đường dân công vào kho */
    CC.dc = [xyz(LL(10.676, 107.338, 0)), xyz(LL(10.680, 107.326, 0)), xyz(CC.kho)]; chanDuong(CC.dc, 3, 4); dai(CC.dc, 2.0, 0x8a6a4a, 0.06); CC.QD = PATH(CC.dc);
    CC.aa = P.aa; KHONG_CAY.push([CC.aa.x, CC.aa.z, 16]);
    /* Hồi 12: súng thu được bày trên tấm bạt (MINH HOẠ, không đúng số lượng): súng trường, súng máy, máy thông tin */
    CC.sung = c.clone().add(V3(34, 0, -34)); CC.sung.y = hG(CC.sung.x, CC.sung.z); KHONG_CAY.push([CC.sung.x, CC.sung.z, 10]);
    { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(6, 0.03, 4), mat(0x5a5a3a))); const sung = VT.gop([[VT.hop(0.07, 0.07, 0.62).translate(0, 0, 0.31), 0x2a2a28], [VT.hop(0.06, 0.12, 0.42).translate(0, -0.02, -0.18), 0x6a4a2e], [VT.hop(0.045, 0.045, 0.35).translate(0, 0.01, 0.78), 0x222220]]);
      for (let k = 0; k < 36; k++) { const m = new THREE.Mesh(sung, VT.vc); m.position.set(-2.6 + (k % 12) * 0.44, 0.05, -1.4 + Math.floor(k / 12) * 1.25); m.rotation.set(Math.PI / 2, 0, 0.1 * ((k % 3) - 1)); g.add(m); }
      for (let k = 0; k < 4; k++) { const r = VT.vatDung('radio'); r.position.set(-2.4 + k * 1.4, 0.03, 1.7); g.add(r); } g.position.copy(CC.sung); scene.add(g); } }
  // ---- trận địa phục kích Đường số 2 (Hồi 5): hào chữ chi bên đông đường, tổ chặn đầu, tổ khoá đuôi (MINH HOẠ)
  const D2 = {}; { const Q = Q2, sA = Q.L * 0.6; D2.sA = sA; const ben = (s, d) => { const q = diemS(Q, s), y = huongS(Q, s); return [q.x + Math.cos(y) * d, q.z - Math.sin(y) * d]; };
    D2.hao = haoTN([ben(sA - 120, 34), ben(sA - 40, 38), ben(sA + 60, 36), ben(sA + 160, 40), ben(sA + 240, 37)], 'Trận địa phục kích ven Đường số 2 (MINH HOẠ)');
    D2.hao2 = haoTN([ben(sA - 60, -42), ben(sA + 40, -45), ben(sA + 120, -43)], ''); D2.ben = ben;
    /* lối thoát của xe (xe rẽ khỏi đường): dọn cây thành vệt bánh xích */
    D2.thoat = [3, 5, 7].map((i, k) => { const s = sA - 25 - i * 32, q = diemS(Q, s), y = huongS(Q, s), sd = 1,   /* xe thoát sang phía tây đường (phía đông là hào phục kích — xe không chạy xuyên hào) */ P_ = [[q.x, q.z], [q.x + Math.sin(y) * 16, q.z + Math.cos(y) * 16], [q.x + Math.sin(y) * 40 - Math.cos(y) * 38 * sd, q.z + Math.cos(y) * 40 + Math.sin(y) * 38 * sd], [q.x + Math.sin(y) * 70 - Math.cos(y) * 70 * sd, q.z + Math.cos(y) * 70 + Math.sin(y) * 70 * sd]];
      chanDuong(P_, 6, 4); dai(P_.slice(1), 3.4, 0x7a5a3e, 0.05); return PATH(P_); }); }
  // ---- Bà Rịa: bãi trực thăng (MINH HOẠ)
  { const c = P.sbBaria; KHONG_CAY.push([c.x, c.z, 140]); dai([[c.x - 120, c.z], [c.x + 120, c.z]], 40, 0x8a8478, 0.1); }
  // ---- trận địa phòng không quân ta (súng máy 12,7 mm; Hồi 6, 8): ụ đất tròn
  const AA = { X: [] }; { const c = P.aa; for (let k = 0; k < 3; k++) { const p = c.clone().add(V3((k - 1) * 14, 0, (k % 2) * 8)); p.y = hG(p.x, p.z); tuongBao(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 6.2832; return [p.x + Math.sin(a) * 2.6, p.z + Math.cos(a) * 2.6]; }), 3); AA.X.push(p); } }
  // ---- Quảng Giới: dải hào, ụ của quân ta ven rừng cao su (Hồi 10, MINH HOẠ)
  const QG = {}; { const c = P.quanggioi, v = (dx, dz) => [c.x + dx, c.z + dz];
    QG.hao1 = haoTN([v(-260, -120), v(-180, -150), v(-80, -165), v(40, -150), v(150, -170)], 'Vị trí đón đánh của quân ta (MINH HOẠ)'); QG.hao2 = haoTN([v(-240, 140), v(-120, 160), v(0, 150), v(140, 170)], '');
    QG.hao3 = haoTN([v(240, -80), v(255, 20), v(245, 120)], '');
    /* đường TQLC hành quân trong rừng cao su (dọc lô) tới chỗ trực thăng rơi */
    QG.dt = [xyz(P.lzTQLC), xyz(LL(10.6385, 107.3150, 0)), xyz(LL(10.6450, 107.3170, 0)), v(-60, 20), v(30, 0)].map((p) => Array.isArray(p) ? p : xyz(p)); chanDuong(QG.dt, 5, 4); dai(QG.dt, 3.2, 0x8a6a4a, 0.05); QG.Q = PATH(QG.dt);
    QG.roi = V3(c.x + 30, 0, c.z); QG.roi.y = hG(QG.roi.x, QG.roi.z); KHONG_CAY.push([QG.roi.x, QG.roi.z, 22]); }
  NHA.xong(); xongRao(); xongBao(); xongCoc();

  // ================================================================== KHÍ TÀI (kho chung): M113, UH-34D, UH-1B, GMC, Jeep, cối, súng máy 12,7 mm
  Object.assign(KICH, { m113: [1.45, 2.7], uh34d: [2.2, 8.5], uh1b: [1.5, 6.5], gmc_cckw: [1.15, 3.4], jeep_mb: [0.85, 1.7], m35a2: [1.25, 3.5] });
  /* anh Thắng 04/12: trực thăng bay trên ngọn cây, không xuyên rừng. Ngọn cây theo lớp phủ phu.png (rừng ~21 m, cao su ~12 m, vườn, tre ~15 m),
     lấy cao nhất trong vòng cánh quạt (5 điểm ±12 m); bãi đáp (KHONG_CAY) không có cây. Thân trực thăng luôn cao hơn ngọn cây ≥ 6 m, trừ lúc rơi. */
  const NGON = [0, 21, 12, 15, 10, 9, 0, 0, 15];
  /* V0.3 (anh Thắng 04/12: trực thăng bay bị giật): ngọn cây lấy theo LƯỚI MỊN 20 m (cao nhất trong vòng cánh quạt rồi làm mờ 100 m), đọc nội suy —
     độ cao bay đổi liền mạch, không nhảy bậc khi trực thăng đi từ ô rừng sang ô ruộng. Bãi đáp (KHONG_CAY) không có cây. */
  const NG = { b: 20, n: 0 };
  const ngonLuoi = () => { if (NG.g || !RUNG.lop || !RUNG.phu || !RUNG.phu.length) return NG.g; let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
    for (const P_ of RUNG.phu) { const V = P_.V; x0 = Math.min(x0, V.cx - V.R); x1 = Math.max(x1, V.cx + V.R); z0 = Math.min(z0, V.cz - V.R); z1 = Math.max(z1, V.cz + V.R); }
    const b = NG.b, nx = Math.ceil((x1 - x0) / b) + 1, nz = Math.ceil((z1 - z0) / b) + 1; let g = new Float32Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * b, z = z0 + j * b; let m = 0;
      for (const [a_, c_] of [[0, 0], [-7, -7], [7, -7], [-7, 7], [7, 7]]) { if (RUNG.trong(x + a_, z + c_)) continue; m = Math.max(m, NGON[RUNG.lop(x + a_, z + c_)] || 0); } g[j * nx + i] = m; }
    const loc = (src, r, f) => { const o = new Float32Array(src.length); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let m = f === 'max' ? 0 : 0, c = 0;
      for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= nx || jj >= nz) continue; const v = src[jj * nx + ii]; if (f === 'max') m = Math.max(m, v); else { m += v; c++; } }
      o[j * nx + i] = f === 'max' ? m : m / c; } return o; };
    g = loc(g, 1, 'max'); g = loc(g, 2, 'tb'); g = loc(g, 2, 'tb');
    NG.g = g; NG.x0 = x0; NG.z0 = z0; NG.nx = nx; NG.nz = nz; return g; };
  const ngonCay = (x, z) => { const g = ngonLuoi(); if (!g) return 24; const fx = (x - NG.x0) / NG.b, fz = (z - NG.z0) / NG.b; if (fx < 0 || fz < 0 || fx >= NG.nx - 1 || fz >= NG.nz - 1) return 0;
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, n = NG.nx;
    return (g[j * n + i] * (1 - u) + g[j * n + i + 1] * u) * (1 - v) + (g[(j + 1) * n + i] * (1 - u) + g[(j + 1) * n + i + 1] * u) * v; };
  /* giữ trực thăng trên ngọn cây + LÀM MƯỢT độ cao theo thời gian (lọc tam giác ±2 s trên đường bao "max(độ cao bay, ngọn cây + 9 m)")
     — trước đây độ cao bám địa hình/ngọn cây từng điểm nên máy bay nhấp nhô, giật khi lướt qua ở cảnh cận/trung (anh Thắng 04/12, C11) */
  /* mặt đất MƯỢT cho máy bay (lưới 25 m, mỗi nút = trung bình 5×5 điểm trong ô 60 m, nội suy song tuyến): hG có chỗ nhảy bậc 2–3 m
     (ghép ô địa hình) — máy bay bám hG từng điểm thì giật lên xuống. Chạm đất thì vẫn dùng hG thật. */
  const HS = new Map(), hS = (x, z) => { const b = 25, fx = x / b, fz = z / b, i = Math.floor(fx), k = Math.floor(fz), u = fx - i, v = fz - k;
    const nut = (a_, c_) => { const key = a_ * 100003 + c_; let h = HS.get(key); if (h === undefined) { h = 0; for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) h += Math.max(hG(a_ * b + p * 15, c_ * b + q * 15), 0); h /= 25; HS.set(key, h); } return h; };
    return nut(i, k) * (1 - u) * (1 - v) + nut(i + 1, k) * u * (1 - v) + nut(i, k + 1) * (1 - u) * v + nut(i + 1, k + 1) * u * v; };
  const tranhCay = (lich) => { const san = (r, d) => hS(r.x, r.z) + ngonCay(r.x, r.z) + d, hop = (r) => r && r.bay && !r.dat && !r.hong && !r.xuong;
    /* nâng = phần phải nâng lên cho qua ngọn cây (0 khi đang xuống thẳng / đậu) — lọc tam giác ±2,5 s nên vào/ra lúc hạ cánh, cất cánh không bị nhảy bậc */
    const nang = (q) => (hop(q) ? Math.max(0, san(q, 10) - q.y) : 0);
    return (w) => { const r = lich(w); if (!r || !r.bay || r.dat || r.hong) return r; let s = 0, n = 0;
      for (let d = -2.5; d <= 2.501; d += 0.25) { const k = 1 - Math.abs(d) / 2.75; s += (d ? nang(lich(w + d)) : nang(r)) * k; n += k; }
      r.y += s / n; if (hop(r)) r.y = Math.max(r.y, san(r, 4)); return r; }; };
  /* bay từ A tới B. Hạ cánh (cao1 < cao0): giảm tốc đều trên đoạn cuối D m, hạ dần tới điểm treo trên bãi (cao Hh, trên ngọn cây quanh bãi),
     rồi XUỐNG THẲNG TỪ TỪ trong T_XUONG giây (anh Thắng 04/12: "cảnh hạ cánh máy bay phải hạ từ từ xuống đất") */
  const giamD = (L) => Math.min(380, L * 0.4), T_XUONG = 8;
  const bayTo = (A, B_, w0, toc, cao0, cao1, ha = 0, j = 0, qua = null, Dmax = 380) => {
    /* qua: các điểm đi qua (đường cong CatmullRom, tham số theo độ dài cung) — dùng cho đoạn "chuyển hướng" C08; không có thì bay thẳng */
    const cv = qua && qua.length ? new THREE.CatmullRomCurve3([A, ...qua, B_].map((p) => V3(p.x, 0, p.z)), false, 'centripetal') : null;
    const L = cv ? cv.getLength() : A.distanceTo(B_) || 1, ha_ = cao1 < cao0, D = ha_ ? Math.min(Dmax, L * 0.4) : 0, Ta = (L + D) / toc, T = Ta + (ha_ ? T_XUONG : 0);
    const yaw0 = Math.atan2(B_.x - A.x, B_.z - A.z), yawT = (k) => { if (!cv) return yaw0; const g = cv.getTangentAt(Math.min(1, Math.max(0, k))); return Math.atan2(g.x, g.z); }, yawB = yawT(1);
    let Hh = null; const treo = () => Hh !== null && NG.g ? Hh : (Hh = NG.g ? Math.max(16, [[0, 0], [25, 0], [-25, 0], [0, 25], [0, -25]].reduce((m, [a_, b_]) => Math.max(m, ngonCay(B_.x + a_, B_.z + b_)), 0) + 9) : null) ?? 24;
    const f = (w) => { const t = w - w0; if (t < 0 || t > T * 1.6) return null; let s, v = toc;
      if (!ha_) s = Math.min(L, t * toc); else { const t1 = (L - D) / toc; if (t <= t1) s = t * toc; else { const tg = Math.min(t - t1, 2 * D / toc); s = L - D + toc * tg - toc * toc * tg * tg / (4 * D); v = toc - toc * toc * tg / (2 * D); } }
      const k = s / L, pt = cv ? cv.getPointAt(Math.min(1, k)) : null, x = pt ? pt.x : A.x + (B_.x - A.x) * k, z = pt ? pt.z : A.z + (B_.z - A.z) * k, con = L - s, xong = t >= T;
      const chuan = hS(x, z) + (ha_ ? (Math.max(hG(B_.x, B_.z), 0) - hS(B_.x, B_.z)) * (1 - sstep(0, Math.max(D, 60), con)) : 0);
      const yaw = yawT(k), roll = cv ? Math.max(-0.42, Math.min(0.42, -Math.atan(v * v * (((yawT(k + 30 / L) - yaw + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) / 30 / 9.8))) : 0;
      if (ha_) { const hh = treo(); if (t >= Ta) { const q = sstep(0, 1, (t - Ta) / T_XUONG); return { bay: true, x: B_.x, y: Math.max(hG(B_.x, B_.z), 0) + cao1 + hh * (1 - q), z: B_.z, yaw: yawB, pitch: -0.03 * (1 - q), roll: 0, xong, xuong: true }; }
        const cao = hh + (cao0 - hh) * sstep(0, D * 1.15, con); return { bay: true, x, y: chuan + cao, z, yaw, pitch: con > D ? 0.12 : -0.1 * Math.sin(Math.PI * (1 - con / D)), roll: roll * Math.min(1, con / D), xong }; }
      const cao = xong ? cao1 : cao0 + (cao1 - cao0) * sstep(1 - ha, 1, k);
      return { bay: true, x, y: chuan + cao, z, yaw, pitch: xong ? 0 : 0.12, roll, xong }; };
    f.yawB = yawB; f.Ta = Ta; return f; };
  /* cất cánh: lên thẳng vài giây rồi mới tăng tốc, bay thấp dần lên 160 m (6 giây đầu không ép theo ngọn cây — đang lên thẳng giữa bãi trống) */
  const catCanh = (B2, C2, w0, toc) => { const L = B2.distanceTo(C2) || 1, yaw = Math.atan2(C2.x - B2.x, C2.z - B2.z), a = 2.6, tA = toc / a, t0 = 3.5;
    return (w) => { const t = w - w0; if (t < 0) return null; const tt = Math.max(0, t - t0), s = tt < tA ? a * tt * tt / 2 : a * tA * tA / 2 + toc * (tt - tA); if (s > L) return null;
      const k = s / L, x = B2.x + (C2.x - B2.x) * k, z = B2.z + (C2.z - B2.z) * k, h = 160 * sstep(0, 26, t) ** 0.8, g0 = Math.max(hG(B2.x, B2.z), 0);
      return { bay: true, x, y: hS(x, z) + (g0 - hS(B2.x, B2.z)) * (1 - sstep(0, 250, s)) + h, z, yaw, pitch: t < t0 ? 0 : -0.1 * sstep(t0, t0 + 3, t), roll: 0, xuong: t < 6 }; }; };
  /* đội hình trực thăng: bay từ A tới bãi B (đội hình hai hàng so le), hạ cánh (treo rồi xuống thẳng), đậu (cánh quạt quay), cất cánh đi theo hướng ra */
  const doiTruc = (ma, n, A, B_, wDen, toc, ra, wDi, gian = 30, qua = null, Dmax = 380, tre = 0.8) => Array.from({ length: n }, (_, i) => { const yaw = Math.atan2(B_.x - A.x, B_.z - A.z), sd = i % 2 ? 1 : -1, lui = Math.floor(i / 2) * gian * 1.3, ngang = sd * (gian * 0.7 + (i % 3) * 4);
    const thuTu = ra && (B_.x - A.x) * (ra.x - B_.x) + (B_.z - A.z) * (ra.z - B_.z) < 0 ? n - 1 - i : i;   /* cất cánh: chiếc nào ở phía hướng ra thì đi trước */
    const oY = (p, y) => p.clone().add(V3(Math.cos(y) * ngang - Math.sin(y) * lui, 0, -Math.sin(y) * ngang - Math.cos(y) * lui)), o = (p) => oY(p, yaw);
    /* có đường vòng (qua): đội hình xoay theo hướng bay tại từng điểm (mỗi chiếc một đường song song) — không dịch cứng cả đường, để khỏi cắt nhau khi vòng */
    const goc = qua && qua.length ? (() => { const P_ = [A, ...qua, B_].map((p) => V3(p.x, 0, p.z)), cv = new THREE.CatmullRomCurve3(P_, false, 'centripetal'); return P_.map((_, k) => { const g = cv.getTangent(k / (P_.length - 1)); return Math.atan2(g.x, g.z); }); })() : null;
    const A2 = goc ? oY(A, goc[0]) : o(A), B2 = goc ? oY(B_, goc[goc.length - 1]) : o(B_), Q2 = goc ? qua.map((q, k) => oY(q, goc[k + 1])) : null;
    B2.y = hG(B2.x, B2.z); KHONG_CAY.push([B2.x, B2.z, 22]); const w0 = wDen - bayTo(A2, B2, 0, toc, 140, 0, 0.3, 0, Q2, Dmax).Ta - T_XUONG - (n - 1 - i) * tre;
    const den = bayTo(A2, B2, w0, toc, 140, 0, 0.3, 0, Q2, Dmax), di = ra ? catCanh(B2, o(ra), wDi + thuTu * 1.2, toc * 0.8) : null, dat = { bay: true, x: B2.x, y: B2.y + 0.02, z: B2.z, yaw: den.yawB, pitch: 0, roll: 0, dat: true };
    const X = khiTai(ma, tranhCay((w) => { if (w < w0) return null; if (w < wDen - (n - 1 - i) * tre) return den(w);
      if (w < wDi + thuTu * 1.2 || !di) return dat; return di(w); }), { quay: true, i });
    X.bai = B2; X.yawBai = den.yawB; X.wDat = wDen - (n - 1 - i) * tre; return X; });
  /* trực thăng vũ trang bay vòng (UH-1B), từ w0 tới w1, tâm c, bán kính r, cao h */
  const bayVong = (ma, c, r, h, w0, w1, j = 0, toc = 42) => khiTai(ma, tranhCay((w) => { if (w < w0 || w > w1) return null; const a = (w - w0) * toc / r + j * 2.1, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r;
    return { bay: true, x, y: hS(x, z) + h + Math.sin(w * 0.4 + j) * 6, z, yaw: a + Math.PI / 2, pitch: 0.08, roll: -0.28 }; }), { quay: true });
  const BAI = { A: [] };

  // ---------------------------------------------------------------- HỒI 2, 5: đoàn M113 trên Đường số 2 (Chi đoàn 3 thiết giáp — hành quân Bình Tuy 33, 9/12)
  const W_PK = M('C05', 6) + 0.6, TOC_M = 2.7;   /* M113 đi ~2,7 m/s cùng nhịp bộ binh đi kèm; phục kích khai hoả theo câu đọc */
  const sLead = (w) => { if (w < H('C05').t0 - 5) return null; return Math.min(D2.sA, D2.sA - (W_PK - w) * TOC_M); };
  D2.m113 = Array.from({ length: 10 }, (_, i) => { const lui = i * 30, hong = i === 0 ? W_PK + 1.2 : i === 9 ? W_PK + 4.5 : i === 4 ? M('C05', 9) + 1.5 : i === 6 ? M('C05', 9) + 4 : 1e9;
    const th = [3, 5, 7].indexOf(i), wTh = M('C05', 8) - 0.5 + th * 1.6;
    return khiTai('m113', (w) => { if (!trong(w, 'C05', 0, 4) && !(CO_C01 && w > H('C01').t0 && w < H('C02').t0)) return null; const sl = sLead(w); if (sl === null) return null;
      const dung = w > W_PK ? Math.min(1, (w - W_PK) / 2.5) : 0, s = Math.min(D2.sA - lui, sl - lui) - 0;
      if (th >= 0 && w > wTh) { const Qt = D2.thoat[th], st = Math.min(Qt.L - 2, (w - wTh) * 3.2), q = diemS(Qt, st), y = huongS(Qt, st); const h = i === 6 ? hong : 1e9; return { x: q.x, z: q.z, yaw: y, hong: w >= h, hongW: h, s: st }; }
      const q = diemS(Q2, Math.max(0, s)), y = huongS(Q2, Math.max(0, s)); return { x: q.x, z: q.z, yaw: y, hong: w >= hong, hongW: hong, s }; }, { cap: (X, w, r) => { bui(X, w, r); chay(X, w, r); }, ph: i * 0.17 }); });
  /* Hồi 2: tuần tra thiết xa vận (3 xe) đi lên phía bắc — cảnh "thiết xa vận liên tục được tổ chức" */
  D2.tuan = [0, 1, 2].map((i) => khiTai('m113', (w) => { if (!trong(w, 'C02')) return null; const s = Q2.L * 0.15 + (w - H('C02').t0) * 3.0 - i * 32; if (s < 0) return null; const q = diemS(Q2, s); return { x: q.x, z: q.z, yaw: huongS(Q2, s), s }; }, { cap: bui, ph: i * 0.3 }));
  /* UH-1B yểm trợ đội hình (Hồi 5 câu 4 →) */
  D2.uh = [0, 1].map((j) => bayVong('uh1b', diemS(Q2, D2.sA - 120), 380 + j * 90, 150 + j * 30, M('C05', 4) - 4, H('C05').t1 + 2, j));
  /* Hồi 2: hai trực thăng bay trên đồn điền */
  const uhC2 = [0, 1].map((j) => khiTai('uh34d', tranhCay(bayTo(P.phuckich.clone().add(V3(-1600 + j * 40, 0, 1500 + j * 30)), P.ap.clone().add(V3(1600 + j * 40, 0, -1400)), H('C02').t0 + 4, 44, 150, 150, 0, j)), { quay: true }));

  // ---------------------------------------------------------------- HỒI 4: cối 82 mm Trung đoàn 761 kiềm chế chi khu Đức Thạnh (đêm 1 rạng 2/12)
  const COI = { X: [] }; { const c = P.chikhu, v = V3(c.x + 900, 0, c.z - 1300); lenDat(v); KHONG_CAY.push([v.x, v.z, 25]); COI.c = v;
    const W = []; for (let w = M('C04', 2) - 1; w < M('C04', 6); w += 2.3) W.push(w);
    COI.X = [0, 1, 2].map((k) => { const x = v.x + (k - 1) * 9, z = v.z + (k % 2) * 5, yaw = Math.atan2(c.x - x, c.z - z); const X = khiTai('coi82', dungYen(x, z, yaw, 6), { cap: banNong });
      lichBan(X, W.map((b) => b + k * 0.7), (b) => { const p = c.clone().add(V3((bam(b * 10, k, 1) - 0.5) * 120, 0, (bam(b * 10, k, 2) - 0.5) * 120)); p.y = hG(p.x, p.z); return p; }); return X; }); }
  // ---------------------------------------------------------------- HỒI 4 (3/12), 8, 9, 11: TRỰC THĂNG VẬN (UH-34D — trực thăng chở quân 1964; UH-1B vũ trang)
  const TR = {};
  TR.c4 = doiTruc('uh34d', 6, P.sbBaria.clone().add(V3(0, 0, 0)), P.lzDT, M('C04', 8) + 1.5, 48, P.sbBaria, M('C04', 9) + 4);
  TR.c8a = doiTruc('uh34d', 8, P.sbBaria, P.trangtrong, M('C08', 2) - 1, 50, P.sbBaria, M('C08', 3) + 2);
  /* C08 (BĐQ 33): bay về phía bãi đông bắc ấp (lzDB), gặp hoả lực thì vòng phải về đồng trũng đông nam, hạ cánh khi câu "Vừa đặt chân xuống đất".
     04/12: thay cách cộng lệch cũ (bị nhảy 30 m khi hết lệch) bằng đường cong liền */
  { const A = P.sbBaria.clone().add(V3(2000, 0, -6000)), NE = P.lzDB, d = V3(NE.x - A.x, 0, NE.z - A.z).normalize(), r = V3(d.z * -1, 0, d.x), f = (a, b) => NE.clone().add(d.clone().multiplyScalar(a)).add(r.clone().multiplyScalar(b));
    if (r.dot(V3(P.dongtrung.x - NE.x, 0, P.dongtrung.z - NE.z)) < 0) r.multiplyScalar(-1);
    TR.c8b = doiTruc('uh34d', 8, A, P.dongtrung, M('C08', 9) + 0.5, 48, A, M('C08', 10) + 3, 32, [f(-3600, -40), f(-2250, 260), f(-2050, 900)], 200, 0.8); }
  TR.vt = [0, 1, 2].map((j) => bayVong('uh1b', P.dongtrung, 520 + j * 80, 170, M('C08', 6) - 3, H('C08').t1 + 2, j));
  TR.c9 = doiTruc('uh34d', 10, P.sbBaria.clone().add(V3(1500, 0, -3000)), P.lzTQLC, M('C09', 2) + 3, 48, P.sbBaria, M('C09', 4) + 2, 32);
  TR.c11 = doiTruc('uh34d', 8, P.sbBaria, P.lzDT, M('C11', 3) - 1, 50, P.sbBaria, M('C11', 4) + 4);
  TR.vt10 = [0, 1].map((j) => bayVong('uh1b', P.quanggioi, 560 + j * 120, 190, M('C10', 9) - 4, H('C10').t1, j));
  TR.vt11 = [0, 1].map((j) => bayVong('uh1b', P.lzDT, 600 + j * 100, 200, M('C11', 2) - 3, H('C11').t1, j));
  /* Hồi 7: trực thăng nổ máy ở bãi Bà Rịa, lính lên máy bay (MINH HOẠ) */
  TR.c7 = Array.from({ length: 6 }, (_, i) => { const p = P.sbBaria.clone().add(V3(-75 + i * 30, 0, (i % 2) * 22)); const X = khiTai('uh34d', (w) => (trong(w, 'C07') || trong(w, 'C08', 0, 0) && w < M('C08', 1) ? { bay: true, x: p.x, y: hG(p.x, p.z) + 0.02, z: p.z, yaw: 2.4, pitch: 0, roll: 0, dat: true } : null), { quay: true }); return X; });
  /* trực thăng Mỹ bị bắn rơi ở Quảng Giới (30/12): bay, trúng đạn, khói, xoáy rơi, cháy (không đồ hoạ thương vong) */
  TR.W_ROI = M('C09', 7) + 1.2;
  TR.roi = khiTai('uh1b', (w) => { const W = TR.W_ROI; if (w < W - 12 || !(trong(w, 'C09', 0, 0) || trong(w, 'C10', 0, 0) || trong(w, 'C12', 0, 0) || w < H('C02').t0)) return null; const c = QG.roi;
    if (w < W) { const u = (w - (W - 12)) / 12, A = c.clone().add(V3(-1600, 0, 900)), x = A.x + (c.x + 160 - A.x) * u, z = A.z + (c.z - 60 - A.z) * u; return { bay: true, x, y: hS(x, z) + 150, z, yaw: Math.atan2(c.x - A.x, c.z - A.z), pitch: 0.1, roll: 0 }; }
    const a = Math.min(1, (w - W) / 7), x = c.x + 160 * (1 - a) + Math.sin(a * 9) * 30 * (1 - a), z = c.z - 60 * (1 - a) + Math.cos(a * 9) * 30 * (1 - a);
    if (a < 1) return { bay: true, x, y: hS(x, z) + (hG(x, z) - hS(x, z)) * a * a + 150 * (1 - a * a), z, yaw: a * 14, pitch: 0.25 * a, roll: 0.5 * a, hong: true, hongW: W };
    return { bay: true, x: c.x, y: hG(c.x, c.z) + 0.4, z: c.z, yaw: 1.3, pitch: 0.12, roll: 0.45, hong: true, hongW: W }; }, { quay: false, cap: chay });
  // ---------------------------------------------------------------- HỒI 7, 11: xe cơ giới của đối phương trên QL56 / ĐT.991 (GMC, M113, Jeep)
  const XCG = {};
  XCG.c7 = Array.from({ length: 6 }, (_, i) => khiTai(i % 3 === 2 ? 'jeep_mb' : 'gmc_cckw', trenDuong(Q56, lichS([[M('C07', 10) - 2, Q56.L * 0.18], [H('C07').t1 + 4, Q56.L * 0.18 + 6 * 64]]), i * 26, 0), { cap: bui, ph: i * 0.2, an: (w) => !trong(w, 'C07') }));
  { const Q = Q991; XCG.c11 = Array.from({ length: 8 }, (_, i) => khiTai(i < 5 ? 'm113' : 'gmc_cckw', trenDuong(Q, lichS([[M('C11', 2) - 3, 120], [H('C11').t1, 120 + 2.7 * (H('C11').t1 - M('C11', 2) + 3)]]), i * 30, 0), { cap: bui, ph: i * 0.15, an: (w) => !trong(w, 'C11') })); }
  /* Hồi 12: xác M113 cháy, xác trực thăng (sau trận) */
  // ---------------------------------------------------------------- SÚNG MÁY 12,7 mm phòng không của ta (Hồi 6, 7, 8)
  AA.X = AA.X.map((p, k) => { const X = khiTai('dshk', dungYen(p.x, p.z, 0.8 + k * 0.3, 5)); return X; });
  KICH.dshk = [0.6, 1]; KICH.coi82 = [0.4, 0.6];

  // ================================================================== ĐỒNG HỒ GIỜ THẾ GIỚI — Hồi 1 mượn các khoảnh khắc sau (trailer)
  if (CO_C01) { twSet('C01-01', M('C08', 2) - 9); twSet('C01-02', M('C08', 2) - 3); twSet('C01-03', W_PK - 8); twSet('C01-04', M('C10', 6) + 1); twSet('C01-05', H('C02').t0 + 2); }

  // ================================================================== ĐÁM ĐÔNG theo hồi — mọi chỗ đặt người qua dd() (không đứng trong xe); động tác chiến đấu ghi '!'
  const quanh8 = (c, r, n, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 6.2832; return V3(c.x + Math.sin(a) * r, 0, c.z + Math.cos(a) * r); });
  /* nhóm từ điểm tập kết chạy (tiến công) tới vị trí bắn rồi bắn */
  const xungPhong = (ten, A, B_, w0, w, n, j0, nhin, rong = 22) => { const yaw = Math.atan2(B_.x - A.x, B_.z - A.z), cx = Math.cos(yaw), cz = -Math.sin(yaw);
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * (rong / Math.max(1, n - 1)), a = V3(A.x + cx * o, 0, A.z + cz * o), b = V3(B_.x + cx * o * 0.8 + (bam(i, j0, 1) - 0.5) * 6, 0, B_.z + cz * o * 0.8 + (bam(i, j0, 2) - 0.5) * 6);
      const L = a.distanceTo(b), k = clamp((w - w0 - i * 0.15) * TOC_CHAY / L, 0, 1); if (w < w0) { diToi(ten, a, a, 0, w, j0 + i, TOC_DI, 'di', 'dung', B_); continue; }
      const x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k; if (!ganMay(x, z, 650)) continue; const den = k >= 1, yw = den && nhin ? Math.atan2(nhin.x - x, nhin.z - z) : yaw;
      dd(ten, den ? (i % 3 === 1 ? '!quy' : '!ban') : '!chay', w, ph(i + j0), x, hG(x, z), z, yw, 1, j0 + i); } };
  /* người lên trực thăng: đi từ chỗ đứng tới cửa rồi khuất (Hồi 7) */
  const lenMayBay = (X, w, w0, n, j0) => { if (!X || !X.o || !X.o.visible) return; const p = X.o.position, f = X.o.rotation.y; for (let i = 0; i < n; i++) { const t0 = w0 + i * 2.2; if (w > t0 + 14) continue;
      const A = diaPhuong(p, f, 14 + (i % 3) * 2, -8 + i * 1.5), B_ = diaPhuong(p, f, 1.6, 0.5); if (w < t0) { dd('my', 'dung', w, ph(i), A.x, hG(A.x, A.z), A.z, Math.atan2(B_.x - A.x, B_.z - A.z), 1, j0 + i); continue; } const den = diToi('my', A, B_, t0, w, j0 + i, TOC_DI, 'di', 'dung'); } };
  /* lính rời trực thăng vừa đáp: chạy ra 18–26 m, toả thành hàng ngang, quỳ / đứng cảnh giới, rồi đi theo hướng 'huong' */
  const roiMayBay = (ten, X, w, wDap, n, j0, huong, toc = TOC_DI, wDi = 1e9, giu = false) => { if (!X || !X.bai) return; const p = X.bai, f = X.yawBai; if (w < wDap + 1.5 || !ganMay(p.x, p.z, 700)) return;
    for (let i = 0; i < n; i++) { const a = f + Math.PI / 2 * (i % 2 ? 1 : -1) + (i / n - 0.5) * 0.9, r = 3 + clamp((w - wDap - 1.5 - i * 0.4) * TOC_CHAY, 0, 20 + (i % 3) * 3), ra = r >= 20;
      let x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (w < wDap + 1.5 + i * 0.4) continue;
      if (w > wDi) { const d = (w - wDi) * toc; x += Math.sin(huong) * d; z += Math.cos(huong) * d; dd(ten, 'di', w, ph(i + j0), x, hG(x, z), z, huong, 1, j0 + i); continue; }
      dd(ten, ra ? (giu ? '!quy' : 'dung') : '!chay', w, ph(i + j0), x, hG(x, z), z, ra ? huong : a, 1, j0 + i); } };
  DAM.push((t) => { const w = TW(t), id = sceneAt(t).id, sh = shotAt(t).id;
    // ---- chi khu Đức Thạnh: hai lính gác đứng hai bên cổng (trừ đêm tập kích Hồi 4)
    if (id !== 'C04') nhom('my', P.ckCong.p, [[-4.6, 1.6, 'dung', 0], [4.6, 1.6, 'dung', 0]], w, 0, P.ckCong.yaw, 6080);
    // ---- ấp Bình Giã ban ngày: dân đi lại trên ngõ, lính bảo an gác chòi, cổng (Hồi 2, 4 sau, 13, 14)
    if (id === 'C02' || id === 'C14' || id === 'C13' || (id === 'C04' && w > M('C04', 7))) { for (let k = 0; k < 18; k++) { const v = AP.doc[k % AP.doc.length] + (k % 2 ? 4 : -4), L = AP.dai - 60, s = ((w * TOC_DI + k * 97) % (2 * L)), u = -L / 2 + (s < L ? s : 2 * L - s);
        const p = apP(u, v); if (!ganMay(p.x, p.z, 450)) continue; dd('dan', k % 3 ? 'di' : 'di2', w, ph(k), p.x, p.y, p.z, apYaw + (s < L ? 0 : Math.PI), 1, 6000 + k); }
      if (id !== 'C14') { nhom('my', P.congT, [[-4.4, 1.4, 'dung', 0], [4.4, 1.4, 'dung', 0]], w, 0, P.congYaw[0], 6050); nhom('my', P.congD, [[-4.4, 1.4, 'dung', 0], [4.4, 1.4, 'dung', 0]], w, 0, P.congYaw[1], 6060);   /* lính gác đứng hai bên cổng, ngoài rào, nhìn ra đường */
        if (w < M('C07', 1)) nhom('my', P.donCong.p, [[-4.6, 1.6, 'dung', 0], [4.6, 1.6, 'dung', 0]], w, 0, P.donCong.yaw, 6070); } }
    // ---- căn cứ rừng (Hồi 3, 6, 13): họp bàn — anh Thắng 04/12: không ai đi xuyên bàn. Năm người đứng quanh bàn (2,4 × 1,4 m) quay vào bản đồ;
    //      liên lạc đi lều chỉ huy ↔ kho, kho ↔ bãi tập theo đường cách bàn ≥ 6 m; lính gác đứng
    if (id === 'C03' || id === 'C06' || id === 'C13' || sh.startsWith('C12-01')) { const c = P.cancu, VQ = [[-0.6, -1.3], [0.6, -1.3], [-0.6, 1.3], [0.6, 1.3], [-1.85, 0.1]];
      nhom('qgp', c, VQ.map(([x, z]) => [x, z, 'dung', Math.atan2(-x, -z)]), w, 0, 0, 6100);
      quaLai(c.clone().add(V3(-5, 0, 6)), CC.kho.clone().add(V3(-8, 0, 6)), w, 6105); quaLai(CC.kho.clone().add(V3(-6, 0, 9)), CC.tap.clone().add(V3(8, 0, 0)), w, 6107);
      for (let i = 0; i < 6; i++) { const p = c.clone().add(V3(-30 + i * 11, 0, -24 - (i % 2) * 5)); dd('qgp', 'dung', w, ph(i), p.x, hG(p.x, p.z), p.z, Math.PI + (i - 2.5) * 0.15, 1, 6110 + i); } }
    // ---- trung đoàn hành quân qua rừng cao su (Hồi 3, 13): hàng dọc trên đường mòn, đi đúng tốc độ bước
    if (id === 'C03' || id === 'C13') { const s0 = (w - H(id).t0) * TOC_DI + 40; theoQ('qgp', CC.QM, s0, 40, 2.6, 'di', w, 6200, 0.9); }
    // ---- dân công (Hồi 3 câu 7–8, Hồi 6 câu 5–6, Hồi 13 câu 6): hàng dân đi đêm vào kho dã chiến
    if (id === 'C03' || id === 'C06' || id === 'C13') { const s0 = (w - H(id).t0) * TOC_DI + 30; if (s0 < CC.QD.L - 4) theoQ('dc', CC.QD, s0, 22, 3.2, 'di', w, 6300, 1.0);   /* dân công vác bao gạo trên vai (anh Thắng 04/12) */ else theoQ('dan', CC.QD, CC.QD.L - 9, 22, 3.2, 'dung', w, 6300, 1.0);
      for (let i = 0; i < 4; i++) quaLai(CC.kho.clone().add(V3(-5 + i * 3, 0, 4)), CC.kho.clone().add(V3(-14 + i * 4, 0, 18)), w, 6330 + i, 0, i % 2 ? 'dc' : 'dan'); }
    // ---- trinh sát quan sát đường, bãi trống (Hồi 3 câu 6, Hồi 6 câu 2, Hồi 9 câu 5, Hồi 13 câu 5): đứng ở bìa rừng
    if (id === 'C03' || id === 'C06' || id === 'C09' || id === 'C13') { const c = P.trangtrong, b = c.clone().add(V3(-420, 0, -260)); nhom('qgp', b, [[0, 0, 'dung', 2.2], [1.6, 0.9, 'dung', 2.3], [-1.4, 1.1, 'dung', 2.0]], w, 0, 0, 6400);
      const c9 = P.quanggioi.clone().add(V3(-300, 0, 240)); nhom('qgp', c9, [[0, 0, 'dung', 2.6], [1.5, 0.8, 'dung', 2.7], [-1.2, 1.2, 'dung', 2.5]], w, 0, 0, 6410); }
    // ---- bãi tập (Hồi 6 câu 3): một tổ chạy tiến công (luyện tập), tổ khác đứng xem
    if (id === 'C06') { const c = CC.tap, u = ((w - H('C06').t0) % 16); xungPhong('qgp', c.clone().add(V3(-32, 0, 22)), c.clone().add(V3(18, 0, -14)), w - u + 2, w, 8, 6500, c.clone().add(V3(40, 0, -30)), 18);
      for (let i = 0; i < 6; i++) { const p = c.clone().add(V3(-40 + i * 3, 0, -30)); dd('qgp', 'dung', w, ph(i), p.x, hG(p.x, p.z), p.z, 0.9, 1, 6520 + i); } }
    // ---- súng máy phòng không: kíp đứng cạnh súng (Hồi 6, 7, 8)
    if (id === 'C06' || id === 'C07' || id === 'C08') for (const [k, X] of AA.X.entries()) { const r = X.lich ? X.lich(w) : null; if (!r) continue; const p = V3(r.x, 0, r.z), f = r.yaw;
      nhom('qgp', p, [[0.9, -1.2, w > M('C08', 7) && id === 'C08' ? '!ban' : 'dung', 0], [-1.0, -1.0, 'dung', 0.2]], w, 0, f, 6600 + k * 3); quaLai(diaPhuong(p, f, 0, -2.6), diaPhuong(p, f, 3, -9), w, 6602 + k * 3); }
    // ---- HỒI 4: Đại đội 445 tiến công ấp đêm 1 rạng 2/12 (phía nam ấp); bảo an trong đồn chống trả; gần sáng rút ra (đi)
    if (id === 'C04' || sh.startsWith('C01-04')) { const A = apP(-260, -A_R - 160), B_ = apP(-260, -A_R + 6), nhin = P.don;
      if (w < M('C04', 6)) { xungPhong('qgp', A, B_, M('C04', 1) - 0.5, w, 14, 7000, apP(-300, -100), 60); }
      else { for (let i = 0; i < 14; i++) { const a = apP(-260 + (i - 7) * 4, -A_R + 6), b = apP(-260 + (i - 7) * 5, -A_R - 400); diToi('qgp', a, b, M('C04', 6) + i * 0.2, w, 7000 + i, TOC_DI, 'di', 'dung'); } }
      if (w < M('C04', 6) + 4) { const c = P.don; for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28, x = c.x + Math.sin(a) * 26, z = c.z + Math.cos(a) * 26; if (ganMay(x, z, 500)) dd('my', w > M('C04', 1) ? (i % 2 ? '!ban' : '!quy') : 'dung', w, ph(i), x, hG(x, z) + 0.2, z, a, 1, 7050 + i); } }
      for (const [k, X] of COI.X.entries()) { const r = X.lich(w); if (!r) continue; nhom('coi', V3(r.x, 0, r.z), [[0.55, 0.05, 'ngamcoi', -0.15], [-0.55, 0.75, 'napcoi', Math.atan2(0.55, -0.15)], [0.35, -1.7, 'chihuy', 0]], w, 0, r.yaw, 7100 + k * 3); } }   /* tổ cối 3 người (anh Thắng 04/12): số 1 quỳ ngắm, số 2 nạp đạn, tổ trưởng đứng sau — không cầm AK */
    /* biệt động quân đổ xuống gần Đức Thạnh, dò tìm theo hàng ngang (Hồi 4 câu 7 →) */
    if (id === 'C04') for (const [i, X] of TR.c4.entries()) roiMayBay('my', X, w, M('C04', 8) + 1.5 - i * 0.8, 6, 7200 + i * 6, 1.9, TOC_DI, M('C04', 9) + 1);
    // ---- HỒI 5: phục kích Đường số 2
    if (id === 'C05' || sh.startsWith('C01-03') || sh.startsWith('C12-02')) { const Q = Q2, sA = D2.sA, nhin = diemS(Q, sA - 60);
      const danh = w > W_PK; trongHao(D2.hao, 0, 1, 26, w, danh ? ['!ban', '!ban', '!quy', '!nem'] : ['dung'], V3(nhin.x, 0, nhin.z), 7300); trongHao(D2.hao2, 0, 1, 12, w, danh ? ['!ban', '!quy'] : ['dung'], V3(nhin.x, 0, nhin.z), 7330);
      if (w > M('C05', 9) - 1) { for (let g = 0; g < 3; g++) { const s = sA - 30 - g * 90, [ax, az] = D2.ben(s, 34), [bx, bz] = D2.ben(s, 13); xungPhong('qgp', V3(ax, 0, az), V3(bx, 0, bz), M('C05', 9) + g * 1.2, w, 6, 7350 + g * 6, diemS(Q, s)); } }
      for (const [i, X] of D2.m113.entries()) if (X.r && X.r.hong && i % 2 === 0) kemXe('my', X, 3, w, '!chay', ['!quy', '!ban', '!ban'], 7400 + i * 3);
      /* bộ binh cơ giới ngồi trong xe khi hành quân (không cho người đi bộ cạnh xe chạy 2,7 m/s — tránh trượt chân) */ }
    // ---- HỒI 7: đêm 27/12 — ba mũi vào ấp (nam, tây, đông), đánh đồn bảo an, cắm cờ, chốt giữ; ngoài ấp chủ lực chờ viện
    if (id === 'C07' || sh.startsWith('C01-04')) { const W0 = M('C07', 1) + 1;
      const mui = [[apP(-300, -A_R - 140), apP(-300, -A_R + 20)], [apP(-A_D - 140, 120), apP(-A_D + 30, 120)], [apP(A_D + 140, -80), apP(A_D - 30, -80)]];
      if (w < M('C07', 4)) mui.forEach(([a, b], g) => xungPhong('qgp', a, b, W0 + g * 1.5, w, 10, 7500 + g * 10, P.don, 40));
      if (w > M('C07', 2) && w < M('C07', 5)) { /* các mũi vào sâu trong ấp, chạy dọc ngõ về phía đồn */
        for (let g = 0; g < 3; g++) for (let i = 0; i < 8; i++) { const v = AP.doc[(g + 1) % 5] + (i % 2 ? 3 : -3), u0 = [-300, -560, 400][g], u1 = -520, s = clamp((w - M('C07', 2) - i * 0.3) * TOC_CHAY, 0, Math.abs(u1 - u0)), u = u0 + Math.sign(u1 - u0) * s;
          const p = apP(u - i * 2, v); if (!ganMay(p.x, p.z, 500)) continue; dd('qgp', s < Math.abs(u1 - u0) ? '!chay' : '!ban', w, ph(i + g * 8), p.x, p.y, p.z, apYaw + (u1 > u0 ? 0 : Math.PI), 1, 7540 + g * 8 + i); } }
      if (w < M('C07', 3) + 2) { const c = P.don; for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28, x = c.x + Math.sin(a) * 24, z = c.z + Math.cos(a) * 24; if (ganMay(x, z, 500)) dd('my', i % 2 ? '!ban' : '!quy', w, ph(i), x, hG(x, z) + 0.2, z, a, 1, 7600 + i); } }
      if (w > M('C07', 4) - 1) { const c = P.don; nhom('qgp', c, [[2, 1, 'dung', 1], [-2, 1.4, 'dung', -1], [0.5, 3, 'dung', 3], [3, -2, 'dung', 0.5]], w, 0, apYaw, 7620); vongDi(c, 12, 4, w, 7630);
        /* chốt giữ các lối vào: đứng gác cổng, ngõ; tổ hoả lực đi tới vị trí */
        for (const [g, p] of [P.congT, P.congD].entries()) nhom('qgp', p, [[2.5, 0, 'dung', 0], [-2.5, 0.5, 'dung', 0], [0, 4, 'dung', 0]], w, 0, apYaw + (g ? -Math.PI / 2 : Math.PI / 2), 7640 + g * 3);
        for (let i = 0; i < 6; i++) { const a = apP(-100 + i * 40, 10), b = apP(-100 + i * 40, -A_R + 12); diToi('qgp', a, b, M('C07', 7), w, 7660 + i, TOC_DI, 'di', 'dung', apP(-100 + i * 40, -A_R - 200)); } }
      if (w > M('C07', 8) - 2) { const c = P.lavan.clone().add(V3(-160, 0, -260)); for (let i = 0; i < 20; i++) { const p = c.clone().add(V3((i % 10) * 6, 0, Math.floor(i / 10) * 7)); dd('qgp', 'dung', w, ph(i), p.x, hG(p.x, p.z), p.z, -2.2, 1, 7700 + i); } }
      for (const [i, X] of TR.c7.entries()) lenMayBay(X, w, M('C07', 10), 8, 7720 + i * 8); }
    // ---- HỒI 8: Biệt động quân 30 đổ xuống Trảng Trống, bị chặn đánh, rút về La Vân; BĐQ 33 xuống đồng trũng, bị phục kích nhiều hướng
    if (id === 'C08' || sh.startsWith('C01-01') || sh.startsWith('C01-02')) { const wD = M('C08', 2) - 1, huongLV = Math.atan2(P.lavan.x - P.trangtrong.x, P.lavan.z - P.trangtrong.z);
      for (const [i, X] of TR.c8a.entries()) roiMayBay('my', X, w, wD - i * 0.8, 6, 8000 + i * 6, w > M('C08', 4) ? huongLV : 1.2, w > M('C08', 4) ? TOC_CHAY * 0.6 : TOC_DI, w > M('C08', 4) ? M('C08', 4) : M('C08', 2) + 5, w > M('C08', 3));
      if (w > M('C08', 3) - 2 && w < M('C08', 9)) { const c = P.trangtrong; trongHao(TT.hao, 0, 1, 18, w, w > M('C08', 3) ? ['!ban', '!quy', '!ban'] : ['dung'], c, 8100); }
      for (const [i, X] of TR.c8b.entries()) roiMayBay('my', X, w, X.wDat, 6, 8200 + i * 6, 0.6, TOC_DI, 1e9, true);
      if (w > M('C08', 9)) { const c = P.dongtrung; [[V3(-520, 0, 180), 8300], [V3(480, 0, 240), 8320], [V3(80, 0, -560), 8340], [V3(-380, 0, -420), 8360]].forEach(([v, j], g) => {
          const a = c.clone().add(v), b = c.clone().add(v.clone().multiplyScalar(0.18)); xungPhong('qgp', a, b, M('C08', 10) - 2 + g * 1.4, w, 12, j, c, 50); });
        trongHao(DT.hao, 0, 1, 16, w, ['!ban', '!quy', '!ban'], c, 8380); } }
    // ---- HỒI 9: Thuỷ quân lục chiến đổ bộ đông nam La Vân, hành quân qua rừng cao su; trinh sát 761 theo dõi
    if (id === 'C09' || id === 'C10') { const wD = M('C09', 2) + 3, h0 = Math.atan2(QG.Q.P[1][0] - QG.Q.P[0][0], QG.Q.P[1][1] - QG.Q.P[0][1]);
      if (id === 'C09') for (const [i, X] of TR.c9.entries()) roiMayBay('my', X, w, wD - i * 0.8, 7, 9000 + i * 7, h0, TOC_DI, M('C09', 4) + 4);
      /* đội hình hành quân hàng dọc theo đường lô cao su (TQLC đi đúng tốc độ bước) */
      if (id === 'C09' && w > M('C09', 4) + 2) theoQ('my', QG.Q, Math.min(QG.Q.L - 10, (w - M('C09', 4) - 2) * TOC_DI), 46, 3, 'di', w, 9100, 1.3);
      if (id === 'C10') { const c = P.quanggioi, xong = w > M('C10', 12) - 1, danh = w > M('C10', 3) && !xong; /* TQLC: nhóm chống giữ quanh khoảng trống */
        if (danh || xong) { for (let g = 0; g < 4; g++) { const q = diemS(QG.Q, QG.Q.L - 40 - g * 70); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28 + g, r = 6 + (i % 3) * 3, x = q.x + Math.sin(a) * r, z = q.z + Math.cos(a) * r; if (!ganMay(x, z, 600)) continue;
              if (!xong) dd('my', i % 2 ? '!ban' : '!quy', w, ph(i), x, hG(x, z), z, a, 1, 9200 + g * 9 + i);
              else if (i % 3) dd('my', '!nam', w, ph(i), x, hG(x, z) + 0.05, z, a + i, 1, 9200 + g * 9 + i); } } }   /* 18 giờ: quân ta làm chủ trận địa — lính TQLC không còn đứng bắn (anh Thắng 04/12: không để hai bên đứng lẫn nhau) */
        else if (w <= M('C10', 3)) theoQ('my', QG.Q, QG.Q.L - 20 - Math.max(0, M('C10', 3) - w) * TOC_DI, 46, 3, 'di', w, 9100, 1.3);   /* đội hình đi tới khoảng trống đúng lúc nổ súng (đi đúng tốc độ bước) */
        /* quân ta: trong hào ven rừng (đứng chờ → bắn), các tổ vượt khoảng trống áp sát */
        trongHao(QG.hao1, 0, 1, 22, w, danh ? ['!ban', '!quy', '!ban', '!nem'] : ['dung'], c, 9300); trongHao(QG.hao2, 0, 1, 18, w, danh ? ['!ban', '!quy'] : ['dung'], c, 9330); trongHao(QG.hao3, 0, 1, 10, w, danh ? ['!ban'] : ['dung'], c, 9350);
        if (w > M('C10', 7) - 1 && w < M('C10', 12)) { [[V3(-170, 0, -150), 9400], [V3(-40, 0, 160), 9420], [V3(240, 0, 40), 9440]].forEach(([v, j], g) => { const q = diemS(QG.Q, QG.Q.L - 40 - g * 70); xungPhong('qgp', c.clone().add(v), V3(q.x, 0, q.z).lerp(c.clone().add(v), 0.55), M('C10', 7) + g * 2.2, w, 10, j, V3(q.x, 0, q.z), 30); }); }
        if (w > M('C10', 12)) { const p = QG.roi.clone().add(V3(-20, 0, 12)); nhom('qgp', p, Array.from({ length: 12 }, (_, i) => [(i % 6 - 2.5) * 3, Math.floor(i / 6) * 4, 'dung', 0.5]), w, 0, 0, 9480); vongDi(p, 10, 4, w, 9495); } } }
    // ---- HỒI 11: lực lượng giải toả (dù, TQLC, BĐQ) đổ xuống gần Đức Thạnh; quân ta quan sát rồi rút vào rừng (bảo toàn lực lượng)
    if (id === 'C11') { for (const [i, X] of TR.c11.entries()) roiMayBay('my', X, w, M('C11', 3) - 1 - i * 0.8, 6, 9600 + i * 6, 1.2, TOC_DI, M('C11', 3) + 6);
      const b = P.quanggioi.clone().add(V3(-120, 0, 420)); for (let i = 0; i < 12; i++) { const a = b.clone().add(V3((i % 6) * 5, 0, Math.floor(i / 6) * 6)), c2 = a.clone().add(V3(260, 0, 520)); diToi('qgp', a, c2, M('C11', 6), w, 9800 + i, TOC_DI, 'di', 'dung', P.ap); } }
    // ---- HỒI 12: sau trận — thu súng, chăm sóc thương binh (băng bó, cáng), MINH HOẠ không đồ hoạ thương vong
    if (id === 'C12') { const c = P.cancu.clone().add(V3(30, 0, -30)); nhom('qgp', c, [[0, 2.2, 'dung', 3.1], [1.6, 2.0, 'dung', 3.3], [-1.6, 2.1, 'dung', 2.9]], w, 0, 0, 9900); vongDi(c.clone().add(V3(0, 0, 0.5)), 4.5, 2, w, 9905);
      const t2 = CC.leu.position.clone().add(V3(5, 0, 0)); nhom('qgp', t2, [[0, 0, '!nam', 1.57], [0, 1.6, 'dung', 3.1], [1.2, -0.6, 'dung', -1]], w, 0, 0, 9920); nhom('qgp', t2.clone().add(V3(4, 0, 0)), [[0, 0, '!nam', 1.57], [-1.2, 1.2, 'dung', 2.4]], w, 0, 0, 9930); }
    // ---- HỒI 13: dân che chở, giúp đỡ bộ đội trong xóm; Hồi 14: đồng ruộng yên bình
    if (id === 'C13') { const c = P.lavan; nhom('dan', c, [[0, 0, 'dung', 2.6], [1.4, 0.6, 'dung', 2.8], [-1.6, 1.0, 'dung', 2.4]], w, 0, 0, 9950); nhom('qgp', c.clone().add(V3(-3, 0, -3)), [[0, 0, 'dung', -0.5], [1.3, -0.8, 'dung', -0.4]], w, 0, 0, 9960);
      for (let i = 0; i < 4; i++) quaLai(c.clone().add(V3(-10 + i * 4, 0, 6)), c.clone().add(V3(-24 + i * 5, 0, 26)), w, 9970 + i, 0, i % 2 ? 'dan' : 'qgp'); }
    if (id === 'C14') { const c = P.dongtrung; for (let i = 0; i < 8; i++) quaLai(c.clone().add(V3(-60 + i * 14, 0, -20)), c.clone().add(V3(-70 + i * 16, 0, 60)), w, 9990 + i, 0, 'dan'); } });
  const A_R = AP.rong / 2, A_D = AP.dai / 2;
  /* hào ở Trảng Trống (tổ chặn đánh BĐQ 30) và quanh đồng trũng (Hồi 8) */
  const TT = {}, DT = {}; { const c = P.trangtrong, v = (dx, dz) => [c.x + dx, c.z + dz]; TT.hao = haoTN([v(-360, 280), v(-250, 360), v(-120, 400), v(20, 420)], 'Tổ chặn đánh ven Trảng Trống (MINH HOẠ)');
    const d = P.dongtrung, u = (dx, dz) => [d.x + dx, d.z + dz]; DT.hao = haoTN([u(-460, -260), u(-380, -380), u(-240, -450), u(-100, -480)], 'Trận địa phục kích quanh đồng trũng (MINH HOẠ)'); }

  // ================================================================== CẬP NHẬT MỖI KHUNG
  KS.cap = (t, dt) => { try {
    const w = TW(t), scn = sceneAt(t), shot = shotAt(t), cp = camera.position; nDen = 0; for (const l of DEN) l.intensity = 0;
    for (const V of VUNG) { const d = Math.hypot(cp.x - V.cx, cp.z - V.cz), gan = d < 14000 + V.R; V.mesh.visible = gan; V.meshXa.visible = !gan; }
    for (const D of VUNG_D) { const on = Math.hypot(cp.x - D.c.x, cp.z - D.c.z) < D.r + 9000 && cp.y - hG(cp.x, cp.z) < 9000; for (const o of D.objs) if (o.userData.an !== true) o.visible = on && o.userData.anTam !== true; }
    xeCap(w); RUNG.cap(t); NHA.cap();
    /* cờ đồn bảo an: hạ cờ đối phương, kéo cờ quân Giải phóng (Hồi 7 câu 4); Hồi 4 vẫn cờ đối phương */
    { const W1 = M('C07', 4) - 1, h = clamp((w - W1) / 3, 0, 1), k = clamp((w - W1 - 3.3) / 3.2, 0, 1), sau7 = w > W1 && w < H('C11').t0; P.coDon.keo(sau7 ? 1 - h : 1); P.coDon.userData.anTam = sau7 && h >= 1; P.coDonTa.userData.anTam = !(sau7 && w > W1 + 3.3); P.coDonTa.visible = !P.coDonTa.userData.anTam && cp.distanceTo(P.don) < 9000; P.coDon.visible = !P.coDon.userData.anTam && cp.distanceTo(P.don) < 9000; P.coDonTa.keo(k * k * (3 - 2 * k)); }
    CC.ban.visible = CC.leu.visible = CC.radio.visible = true;
    tiaCap(w); noVe(w, cp);
    { const cao_ = cp.y - hG(cp.x, cp.z); for (const x of MT) { const on = appMode !== 'explore' && t >= x.t0 && t < x.t1 && cao_ > x.cao; muiTenLienDat(x.m, on, on ? sstep(x.t0, x.t0 + 2.2, t) : 0); } }
    /* khói đám cháy sau trận (Hồi 5 cuối, 8, 10, 12) */
    for (const [p, a0, a1] of [[diemS(Q2, D2.sA - 30), W_PK, H('C06').t0], [P.dongtrung, M('C08', 10), H('C09').t0], [QG.roi, TR.W_ROI, H('C11').t0]]) if (w > a0 && w < a1 && cp.distanceTo(V3(p.x, cp.y, p.z)) < 5000) { const y = hG(p.x, p.z);
      for (let j = 0; j < 4; j++) { const u = (w * 0.15 + j / 4) % 1; dom(false, 0x3a3631, p.x + u * 30, y + 6 + u * 90, p.z - u * 10, 10 + u * 40, 0.45 * (1 - u)); } }
    coBay(t); ovCap(t, shot); domXong();
  } catch (e) { if (!KS.loi) { KS.loi = 1; console.error('dàn cảnh Bình Giã', e); } } };

  // ---------------------------------------------------------------- vệt đạn (ta xanh lục, đối phương đỏ cam)
  const diemHao = (Pp, n, dy = 1.0) => Array.from({ length: n }, (_, i) => { const q = haoDiem(Pp, (i + 0.5) / n); return V3(q.x, hG(q.x, q.z) + dy, q.z); });
  const vongQuanh = (c, r, n, dy = 0.9) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.28; const x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r; return V3(x, hG(x, z) + dy, z); });
  { const A_ = diemHao(D2.hao, 12).concat(diemHao(D2.hao2, 6)); TIA.nguon.push((w) => { if (!(w > W_PK && w < H('C05').t1)) return null; const B_ = D2.m113.filter((X) => X.o && X.o.visible).map((X) => X.o.position.clone().add(V3(0, 2.2, 0))); return B_.length ? [A_, B_, 0.62] : null; }); }
  { const ta = [apP(-260, -A_R - 30), apP(-200, -A_R - 25), apP(-320, -A_R - 28)].map((p) => p.setY(p.y + 1)), don = vongQuanh(P.don, 24, 8); TIA.nguon.push((w) => (w > M('C04', 1) && w < M('C04', 6) ? [ta, don, 0.5] : null)); }
  { const don = vongQuanh(P.don, 24, 8), ta = [apP(-300, -A_R + 10), apP(-A_D + 30, 120), apP(A_D - 30, -80), apP(-420, -200), apP(-500, 0)].map((p) => p.setY(p.y + 1)); TIA.nguon.push((w) => (w > M('C07', 1) + 1 && w < M('C07', 4) ? [ta, don, 0.55] : null)); }
  { const A_ = diemHao(TT.hao, 8); TIA.nguon.push((w) => { if (!(w > M('C08', 3) && w < M('C08', 9))) return null; const c = P.trangtrong; return [A_, vongQuanh(c, 60, 8), 0.6]; }); }
  { const A_ = diemHao(DT.hao, 8).concat(vongQuanh(P.dongtrung, 110, 10)), B_ = vongQuanh(P.dongtrung, 40, 8); TIA.nguon.push((w) => (w > M('C08', 9) + 1 && w < H('C08').t1 ? [A_, B_, 0.6] : null)); }
  { const A_ = AA.X.map((X) => { const r = X.lich ? X.lich(0) : null; return r ? V3(r.x, hG(r.x, r.z) + 1.6, r.z) : P.aa.clone(); }); TIA.nguon.push((w) => { if (!(w > M('C08', 7) && w < M('C08', 9))) return null; const B_ = TR.c8b.filter((X) => X.o && X.o.visible).map((X) => X.o.position.clone()); return B_.length ? [A_, B_, 0.85] : null; }); }
  { const A_ = diemHao(QG.hao1, 10).concat(diemHao(QG.hao2, 8), diemHao(QG.hao3, 5)), B_ = [0, 1, 2, 3].map((g) => { const q = diemS(QG.Q, QG.Q.L - 40 - g * 70); return V3(q.x, hG(q.x, q.z) + 1, q.z); });
    TIA.nguon.push((w) => (w > M('C10', 3) && w < M('C10', 11) ? [A_, B_, 0.58] : null)); TIA.nguon.push((w) => (w > TR.W_ROI - 4 && w < TR.W_ROI ? [diemHao(QG.hao1, 4), [TR.roi.o ? TR.roi.o.position.clone() : QG.roi.clone().setY(150)], 0.95] : null)); }

  // ================================================================== MŨI TÊN TRÊN ĐỊA HÌNH (trắng 0,9 — hướng MINH HOẠ, một khối liền)
  { const CAO = 420, RR = 120, BC = 160, mtTB = (id, L, cao = CAO, r = RR, d = 0.3) => { const a = ST(id); L.forEach((pts, i) => mtDat(pts, a.t0 + d + i * 0.35, a.t1, cao, r, BC)); };
    const pp = (k, dx = 0, dz = 0) => [P[k].x + dx, P[k].z + dz];
    mtTB('C03-06', [[pp('cancu'), pp('cancu', -400, 900), pp('ap', 300, -500)], [pp('cancu', -1800, 200), pp('chikhu', 900, -300), pp('ap', -900, -200)], [pp('cancu', 600, 800), pp('quanggioi', 300, -400), pp('quanggioi', 0, 0)], [pp('cancu', -3200, 2600), pp('phuckich', 1200, 400), pp('phuckich', 300, 0)]]);
    mtTB('C04-06', [[pp('ap', 0, 900), pp('ap', 0, 120)], [pp('ap', 0, 140), pp('cancu', -300, 400)], [pp('sbBaria'), pp('lzDT')]], 300, 90);
    mtTB('C05-06', [[pp('sbBaria', 1500, -1500), pp('phuckich', -200, 1400), pp('phuckich')], [pp('phuckich', 1400, -300), pp('phuckich', 250, 0)]], 300, 90);
    mtTB('C06-06', [[pp('datdo', 1500, 2600), pp('datdo', 1800, -800), pp('cancu', 300, 900)], [pp('cancu'), pp('cancu', -300, 1200), pp('ap', 200, -400)]], 380, 110);
    mtTB('C06-08', [[pp('datdo', 3500, 3600), pp('datdo', 2200, 600), pp('cancu', 900, 1600)]], 380, 110);
    mtTB('C07-06', [[pp('sbBaria'), pp('chikhu', -300, 900)], [pp('chikhu', 0, 300), pp('ap', -700, 0)]], 300, 90);
    mtTB('C08-04', [[pp('sbBaria', 2000, -6000), pp('lzDB')], [pp('lzDB'), pp('dongtrung')]], 160, 50);
    mtTB('C08-06', [[pp('dongtrung', -520, 180), pp('dongtrung', -110, 40)], [pp('dongtrung', 480, 240), pp('dongtrung', 100, 40)], [pp('dongtrung', 80, -560), pp('dongtrung', 15, -100)], [pp('dongtrung', -380, -420), pp('dongtrung', -70, -80)]], 60, 22);
    mtTB('C09-06', [[pp('lzTQLC'), pp('quanggioi', 0, 60)]], 70, 22);
    mtTB('C10-01', [[pp('lzTQLC'), pp('quanggioi', 0, 60)]], 70, 22);
    mtTB('C10-06', [[pp('quanggioi', -170, -350), pp('quanggioi', -60, -60)], [pp('quanggioi', -40, 360), pp('quanggioi', -10, 60)], [pp('quanggioi', 450, 40), pp('quanggioi', 90, 10)], [pp('quanggioi', 60, -400), pp('quanggioi', 300, -80), pp('quanggioi', 120, 40)]], 70, 22);
    mtTB('C11-01', [[pp('sbBaria'), pp('lzDT')], [pp('chikhu'), pp('ap', -300, 0)]], 380, 110);
    mtTB('C11-06', [[pp('quanggioi', -120, 420), pp('cancu')]], 380, 110);
    mtTB('C13-01', [[pp('cancu'), pp('ap', 200, -400)], [pp('cancu', -1800, 200), pp('phuckich', 600, 300)], [pp('cancu', 600, 800), pp('quanggioi')]], 420, 120); }

  // ================================================================== LỚP PHỦ CHỮ (tựa đề, ◀◀ 1964, đồng hồ, thẻ số liệu — theo tổng kết phía Việt Nam)
  const OV = document.createElement('div'); OV.id = 'bgOv'; document.body.append(OV);
  const st = document.createElement('style'); st.textContent = `#bgOv{position:fixed;inset:0;pointer-events:none;z-index:28}
#bgOv .k{position:absolute;opacity:0;transition:opacity .6s;color:#f3ead6;font-family:'Be Vietnam Pro',system-ui,sans-serif;text-shadow:0 1px 4px rgba(0,0,0,.8)}
#bgOv .k.on{opacity:1}
#bgOv .dh{right:max(16px,2.5vw);top:16%;background:rgba(24,20,15,.88);border:1px solid #c9a24a;border-radius:12px;padding:10px 16px;text-align:right}
#bgOv .dh b{display:block;font-size:clamp(30px,5vw,58px);font-weight:800;color:#ffe9a8;letter-spacing:.04em;font-variant-numeric:tabular-nums}
#bgOv .dh i{display:block;font-style:normal;font-size:13px;color:#e8dcbf}
#bgOv .tk{left:50%;transform:translateX(-50%);top:12%;width:min(560px,92vw);background:rgba(24,20,15,.9);border:1px solid #c9a24a;border-left:5px solid #c9a24a;border-radius:10px;padding:12px 16px}
#bgOv .tk h4{margin:0 0 6px;font-size:clamp(15px,1.8vw,20px);color:#ffe9a8}#bgOv .tk p{margin:3px 0;font-size:14px;color:#efe4c8}#bgOv .tk small{display:block;margin-top:6px;color:#c9b88f;font-size:11.5px}
#bgOv .tk b{color:#ffd877;font-size:1.15em}
#bgOv .td{left:50%;top:40%;transform:translate(-50%,-50%);text-align:center;width:92vw}
#bgOv .td b{display:block;font-size:clamp(26px,5.4vw,72px);font-weight:800;color:#ffe9a8;letter-spacing:.03em;line-height:1.1}
#bgOv .td i{display:block;margin-top:10px;font-style:normal;font-size:clamp(15px,2vw,24px);color:#f3ead6}
#bgOv .tua{inset:0;background:radial-gradient(ellipse at center,rgba(60,40,20,.12),rgba(30,20,10,.6));display:grid;place-items:center}
#bgOv .tua b{font-size:clamp(30px,6vw,84px);font-weight:800;color:#ffe9a8;letter-spacing:.12em}#bgOv .tua i{display:block;font-style:normal;text-align:center;font-size:clamp(14px,2vw,22px);color:#f3ead6;margin-top:8px}
@media (max-width:700px){#bgOv .tk{top:14%}#bgOv .dh{top:12%}}`;
  document.head.append(st);
  const the = (cls, html) => { const d = document.createElement('div'); d.className = 'k ' + cls; d.innerHTML = html; OV.append(d); return d; };
  const dh = the('dh', '<b>14:30</b><i>31/12/1964</i>'), tua = the('tua', '<div><b>◀◀ 1964</b><i>Quay ngược về năm 1964</i></div>');
  const tdMo = the('td', '<b>BÌNH GIÃ 1964 – 1965</b><i>Đòn đánh vào Chiến tranh đặc biệt · Không gian lịch sử · Học Lịch Sử</i>'), tdKet = the('td', '<b>BÌNH GIÃ 1964 – 1965</b><i>Một chiến dịch của ý chí, trí tuệ và lòng quả cảm</i>');
  const tk8 = the('tk', '<h4>28/12/1964 · theo tổng kết của phía Việt Nam</h4><p>Đánh thiệt hại nặng <b>Tiểu đoàn Biệt động quân 30</b>; tiêu diệt phần lớn <b>Tiểu đoàn Biệt động quân 33</b>.</p><small>Phía Mỹ, quân đội Sài Gòn có cách thống kê khác.</small>');
  const tk12 = the('tk', '<h4>Chiến dịch Bình Giã 2/12/1964 – 3/1/1965 · theo tổng kết của phía Việt Nam</h4><p>Loại khỏi vòng chiến đấu hơn <b>1.700</b> quân đối phương, trong đó <b>293</b> bị bắt</p><p><b>45</b> xe quân sự bị phá huỷ hoặc hư hỏng, phần lớn là xe bọc thép</p><p><b>56</b> máy bay bị bắn rơi, bắn cháy hoặc bắn hỏng (không phải tất cả bị bắn rơi)</p><p>Thu hơn <b>1.000</b> súng, gần <b>100</b> máy thông tin</p><small>Số liệu toàn chiến dịch theo tài liệu phía Việt Nam (sources.json); phía Mỹ có cách thống kê khác. Sa bàn không dựng đủ số vật thể theo số liệu.</small>');
  const ovCap = (t, shot) => { const f = appMode === 'film', g = shot.goc || shot.id;
    const c4 = f && t >= M('C04', 0) - 0.3 && t < M('C04', 1) + 1, c10 = f && ((t >= M('C10', 3) - 0.3 && t < M('C10', 4) + 1) || (t >= M('C10', 12) && t < M('C10', 13)));
    dh.classList.toggle('on', c4 || c10); if (c4) { dh.querySelector('b').textContent = 'Rạng sáng'; dh.querySelector('i').textContent = '2/12/1964 · Bình Giã'; } else if (c10) { const o = t >= M('C10', 12) - 1; dh.querySelector('b').textContent = o ? '18:00' : '14:30'; dh.querySelector('i').textContent = '31/12/1964 · Quảng Giới — theo tư liệu phía Việt Nam'; }
    tua.classList.toggle('on', f && g === 'C01-05' && t > ST('C01-05').t0 + 1.5); tdMo.classList.toggle('on', f && (CO_C01 ? g === 'C01-04' && t > ST('C01-04').t0 + 2.5 : t > 0.6 && t < 6.5));
    tdKet.classList.toggle('on', f && sceneAt(t).id === 'C14' && t > M('C14', 3) - 0.3); tk8.classList.toggle('on', f && t > M('C08', 13) - 0.2 && t < M('C08', 14));
    tk12.classList.toggle('on', f && t > M('C12', 1) - 0.3 && t < M('C12', 6)); };

  // ================================================================== GHIM tên khí tài, địa danh
  GHIM_SAU.push(() => { const gx = (ten, get, dy, xa, cls = 'hero ly') => { const L = addLabel(ten, 0, 0, cls, { grp: 'hero', maxDist: xa }); L.dyn = () => { try { return get(); } catch (e) { return null; } }; L.dy = dy; return L; };
    const kt = (L, ten, dich = false, xa = 1500) => gx(ten, () => { const X = L.find((X) => X.o && X.o.visible); return X ? X.o.position : null; }, 5, xa, dich ? 'hero ly dich' : 'hero ly');
    kt(D2.m113, 'Xe bọc thép M113 — Chi đoàn 3 thiết giáp (quân đội Sài Gòn)', true, 1500); kt(D2.tuan, 'Xe bọc thép M113 (quân đội Sài Gòn)', true, 1200); kt(D2.uh, 'Trực thăng vũ trang UH-1B', true, 3000);
    kt([...TR.c4, ...TR.c8a, ...TR.c8b, ...TR.c9, ...TR.c11, ...uhC2], 'Trực thăng chở quân H-34 (UH-34D)', true, 3500); kt([...TR.vt, ...TR.vt10, ...TR.vt11], 'Trực thăng vũ trang UH-1B', true, 3500); kt([TR.roi], 'Trực thăng Mỹ bị bắn rơi ở Quảng Giới (30/12)', true, 3000);
    kt(TR.c7, 'Trực thăng H-34 — bãi Bà Rịa (MINH HOẠ)', true, 2500); kt(XCG.c7, 'Xe GMC, Jeep quân đội Sài Gòn', true, 1200); kt(XCG.c11, 'Đoàn xe giải toả (M113, GMC)', true, 1500);
    kt(COI.X, 'Cối 82 mm — Trung đoàn 761 kiềm chế chi khu Đức Thạnh', false, 1200); kt(AA.X, 'Súng máy phòng không 12,7 mm — quân ta', false, 1200);
    for (const L of [gx('Đồn bảo an trong ấp Bình Giã (MINH HOẠ)', () => P.don, 8, 1500), gx('Chi khu Đức Thạnh (MINH HOẠ bố trí)', () => P.chikhu, 10, 2500), gx('Nhà thờ Bình Giã (hình khối MINH HOẠ)', () => P.nhaTho, 22, 1200)]) L.show = () => appMode !== 'film' || /Đại toàn|Toàn/.test(shotAt(T).size || '');
    for (const h of HAO) if (h.ten) { const q = haoDiem(h.pts, 0.5); const L = gx(h.ten, () => V3(q.x, hG(q.x, q.z), q.z), 3, 900); L.show = () => appMode !== 'film'; }   /* phim: không ghim tên hào (đỡ rối hình) */
    const NHO = new Set(['phuckich', 'trangtrong', 'dongtrung', 'lavan', 'lzTQLC', 'quanggioi', 'cancu', 'aa', 'lzDT', 'lzDB', 'sbBaria', 'binhba', 'quanggiao']);
    for (const [k, A] of anchors) if (A.label) { A.label.maxDist = NHO.has(k) ? 9000 : 9e5; A.label.show = () => appMode !== 'film' || /Đại toàn|Toàn/.test(shotAt(T).size || ''); } });
