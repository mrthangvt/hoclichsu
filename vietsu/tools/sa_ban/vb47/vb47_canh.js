  { // khối riêng Việt Bắc 1947 (phạm vi riêng: tên trùng với phần chung trước đó được che)
  // ================================================================== VIỆT BẮC THU – ĐÔNG 1947 · DÀN CẢNH 12 HỒI (giờ thế giới w = TW(t); mốc câu đọc M(hồi, câu))
  // Vị trí sở chỉ huy, trận địa pháo, chỗ phục kích, đội hình tàu, đoàn xe, số máy bay, số người: TÁI DỰNG MINH HOẠ theo mô tả trong nguồn (sources.json › viTri).
  // Lỗi đã sửa ở Biên Giới 1950 giữ nguyên ở đây: thế tay cầm MAT-49 (mẫu đã duyệt), Pháp cùng MAT-49, chạy xung phong 3,3 m/s, đi 1,0 m/s (không trượt chân),
  // tài xế ngồi đúng đệm ghế (GMC 1,28 m, Jeep 0,71 m), không ai đi xuyên công sự (vcHop/vcBao), khí tài có tiếng máy, súng có tiếng và vệt đạn, đầu nòng có lửa khói.
  const CO_DICH = 'co-phap';
  const VUNG_D = [], KHO_CU = {};
@@CHEP:1999-1999@@
@@CHEP:2006-2013@@
@@CHEP:2018-2018@@
  const P = {}; for (const k of Object.keys(MOC)) P[k] = PM(k); KS.P = P;
  /* chỗ bằng nhất quanh c (bán kính tìm R, vòng đo r) — sở chỉ huy, trận địa pháo, bãi tập trung đặt trên đất bằng */
  const timPhang = (c, R_ = 160, r = 9, V = null) => { let best = c, bs = 1e9; for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const x = c.x + i * R_ / 8, z = c.z + j * R_ / 8; if (V && !trongVung(V, x, z, 0.85)) continue; let lo = 1e9, hi = -1e9;
      for (let k = 0; k < 12; k++) { const a = k / 12 * 6.2832; for (const rr of [0, r * 0.5, r]) { const h = hG(x + Math.sin(a) * rr, z + Math.cos(a) * rr); lo = Math.min(lo, h); hi = Math.max(hi, h); } }
      const sc = hi - lo + Math.hypot(i, j) * 0.03; if (sc < bs) { bs = sc; best = V3(x, 0, z); } } best.y = hG(best.x, best.z); return best; };
  P.atk = timPhang(P.atk, 220, 10, VG.atk); P.caoXa = timPhang(P.caoXa, 160, 8, VG['cao-bang']); P.baiDu = timPhang(P.baiDu, 260, 30, VG['bac-kan']);
  const huongTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

  // ================================================================== ĐƯỜNG, SÔNG (placement.json › duong — tim_duong_vb47.py)
  const DGv = (k, V) => DGl(k).filter(([x, z]) => !V || trongVung(V, x, z, 0.93));
  /* VB47 V0.2 (anh Thắng 06/12: "đường trên đèo Bông Lau phải đánh mặt đường phẳng song song với xe, không thì đường nghiêng theo mặt núi, xe một bên bánh chìm"):
     san nền đường trên lưới mảnh — mặt cắt ngang phẳng theo cao độ tim đường (làm trơn dọc tuyến), taluy chuyển dần ra 10 m. hG đọc lưới mảnh → người, xe, mặt đường cùng một mặt. */
  const sanDuong = (L, V, nua = 6, ta = 10) => { if (!V || !V.TH || !V.mesh || L.length < 2) return; const G = V.G, n = G + 1, cs = (2 * V.R) / G, pos = V.mesh.geometry.attributes.position;
    const D = []; for (let i = 1; i < L.length; i++) { const [ax, az] = L[i - 1], [bx, bz] = L[i], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 3)); for (let k = 0; k < m; k++) D.push([ax + (bx - ax) * k / m, az + (bz - az) * k / m]); }
    D.push(L[L.length - 1]); const h0 = D.map(([x, z]) => hG(x, z)), h = h0.map((_, i) => { let s = 0, c = 0; for (let k = -6; k <= 6; k++) { const j = i + k; if (j >= 0 && j < h0.length) { s += h0[j]; c++; } } return s / c; });
    const best = new Map(), rr = nua + ta;
    D.forEach(([x, z], di) => { const j0 = Math.floor((x - V.cx + V.R - rr) / cs), j1 = Math.ceil((x - V.cx + V.R + rr) / cs), i0 = Math.floor((z - V.cz + V.R - rr) / cs), i1 = Math.ceil((z - V.cz + V.R + rr) / cs);
      for (let i = Math.max(0, i0); i <= Math.min(G, i1); i++) for (let j = Math.max(0, j0); j <= Math.min(G, j1); j++) { const k = i * n + j, vx = pos.getX(k), vz = pos.getZ(k), d = Math.hypot(vx - x, vz - z);
        if (d > rr || Math.hypot(vx - V.cx, vz - V.cz) > V.R - 3 * cs) continue; const b = best.get(k); if (!b || d < b[0]) best.set(k, [d, h[di]]); } });
    for (const [k, [d, hh]] of best) { const t = d <= nua ? 1 : 1 - (d - nua) / ta, u = t * t * (3 - 2 * t), y = V.TH[k] + (hh - V.TH[k]) * u; V.TH[k] = y; pos.setY(k, y); }
    pos.needsUpdate = true; V.mesh.geometry.computeVertexNormals(); V.mesh.geometry.computeBoundingSphere(); };
  sanDuong(DGv('rc4', VG['bong-lau']), VG['bong-lau']); for (const v of ['bac-kan', 'deo-giang']) sanDuong(DGv('ql3', VG[v]), VG[v]);
  const Q4 = PATH(DGl('rc4')); KS.Q4 = Q4;                                    /* Đường số 4 Cao Bằng → Thất Khê (s tăng về phía nam) */
  { const L = DGv('rc4', VG['bong-lau']); if (L.length > 2) { chanDuong(L, 8, 6); duongDat(L, 5.2, 'soi'); } }
  const Q3 = PATH(DGl('ql3')); KS.Q3 = Q3;                                    /* Đường số 3 Chợ Mới → Bắc Kạn → Phủ Thông (s tăng về phía bắc) */
  for (const v of ['bac-kan', 'deo-giang']) { const L = DGv('ql3', VG[v]); if (L.length > 2) { chanDuong(L, 8, 6); duongDat(L, 5.0, 'soi'); } }
  const sBL = sTren(Q4, P.bongLau), sDG = sTren(Q3, P.deoGiang), sBK = sTren(Q3, P.backan);
  /* sông Lô: tim sông trong mảnh, mặt nước (dải phẳng theo cao độ lòng sông, không bao giờ chảy ngược), tàu chạy trên mặt nước */
  const song = (k, V) => { const Q = PATH(DGv(k, V)); const n = Q.P.length, wy = new Float32Array(n);
    for (let i = 0; i < n; i++) { const [x, z] = Q.P[i]; let m = 1e9; for (const [dx, dz] of [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12]]) m = Math.min(m, hG(x + dx, z + dz)); wy[i] = m + 1.1; }
    for (let i = 1; i < n; i++) wy[i] = Math.min(wy[i], wy[i - 1]);                                       /* s tăng = xuôi dòng (đường dò từ bắc xuống nam) */
    for (let lap = 0; lap < 3; lap++) for (let i = 1; i < n - 1; i++) wy[i] = Math.min(wy[i - 1], (wy[i - 1] + wy[i] * 2 + wy[i + 1]) / 4);
    Q.wy = wy; Q.wyS = (s) => { s = clamp(s, 0, Q.L); let i = 1; while (i < n - 1 && Q.d[i] < s) i++; const u = (s - Q.d[i - 1]) / Math.max(1e-6, Q.d[i] - Q.d[i - 1]); return wy[i - 1] + (wy[i] - wy[i - 1]) * clamp(u, 0, 1); };
    /* dải mặt nước rộng ~185 m (khớp lòng sông vẽ trên ảnh địa hình, sông Lô rộng 150–250 m) */
    const pos = [], idx = [], W = 92; for (let i = 0; i < n; i++) { const s = Q.d[i], y = huongS(Q, s), cx = Math.cos(y), cz = -Math.sin(y); for (const o of [-W, -W * 0.5, 0, W * 0.5, W]) { const [x, z] = Q.P[i]; pos.push(x + cx * o, wy[i], z + cz * o); } }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; idx.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x5f6e5c, transparent: true, opacity: 0.93, depthWrite: true })); m.renderOrder = 1; scene.add(m); Q.mat = m;
    for (let s = 0; s <= Q.L; s += 40) { const q = diemS(Q, s); KHONG_CAY.push([q.x, q.z, 100]); }
    return Q; };
  const LDH = song('lo_dh', VG['doan-hung']), LKL = song('lo_kl', VG['khe-lau']); KS.LDH = LDH; KS.LKL = LKL;
  const sDH = sTren(LDH, P.doanHung), sKL = sTren(LKL, P.kheLau);
  /* bờ sông: điểm cách tim sông d m, chọn bên đất cao hơn mặt nước 3–40 m */
  const bo = (Q, s, d, ben0 = 0) => { const L_ = ben0 ? [ben0] : [1, -1]; let best = null, bs = -1e9; for (const sd of L_) { const p = ben(Q, s, sd * d); p.y = hG(p.x, p.z); const h = p.y - Q.wyS(s), sc = h > 3 && h < 40 ? 100 - h : h > 0 ? 10 : -100; if (sc > bs) { bs = sc; best = p; best.sd = sd; } } return best; };

  // ================================================================== ATK ĐỊNH HÓA — SỞ CHỈ HUY (MINH HOẠ vị trí): lều bạt, bàn bản đồ, điện đài, kho, trạm quân y, đường mòn
  const banDo = (phap) => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 360; const g = cv.getContext('2d'); g.fillStyle = phap ? '#e6dcc0' : '#d6caa2'; g.fillRect(0, 0, 512, 360);
    g.strokeStyle = '#9a8a68'; g.lineWidth = 1; for (let i = 0; i < 512; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 360); g.stroke(); } for (let j = 0; j < 360; j += 32) { g.beginPath(); g.moveTo(0, j); g.lineTo(512, j); g.stroke(); }
    const X = (lo) => (lo - 105.05) / 1.6 * 512, Y = (la) => (22.75 - la) / 1.2 * 360, ve = (k, mau, w) => { const L = (INST.duong && INST.duong[k]) || []; g.strokeStyle = mau; g.lineWidth = w; g.beginPath(); L.forEach(([la, lo], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.stroke(); };
    ve('lo_dh', '#3a6a9a', 4); ve('lo_kl', '#3a6a9a', 4); g.strokeStyle = '#3a6a9a'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(105.19), Y(21.64)); g.lineTo(X(105.22), Y(21.82)); g.lineTo(X(105.19), Y(21.90)); g.lineTo(X(105.27), Y(22.14)); g.stroke();
    ve('rc4', '#7a2a18', 4); ve('ql3', '#7a2a18', 4);
    g.fillStyle = '#1a1a1a'; g.font = 'bold 14px Arial'; for (const [k, t] of [['caobang', 'CAO BẰNG'], ['backan', 'BẮC KẠN'], ['thatKhe', 'THẤT KHÊ'], ['tuyenQuang', 'TUYÊN QUANG'], ['doanHung', 'ĐOAN HÙNG'], ['choDon', 'CHỢ ĐỒN'], ['choMoi', 'CHỢ MỚI']]) { if (!MOC[k]) continue; const [la, lo] = MOC[k]; g.beginPath(); g.arc(X(lo), Y(la), 5, 0, 7); g.fill(); g.fillText(t, X(lo) + 8, Y(la) - 5); }
    g.strokeStyle = phap ? '#1c3a8a' : '#c01818'; g.lineWidth = 5; const mt = (L) => { g.beginPath(); L.forEach(([la, lo], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.stroke(); const [a, b] = L.slice(-2), an = Math.atan2(Y(b[0]) - Y(a[0]), X(b[1]) - X(a[1])); g.beginPath(); g.moveTo(X(b[1]), Y(b[0])); g.lineTo(X(b[1]) - 16 * Math.cos(an - 0.45), Y(b[0]) - 16 * Math.sin(an - 0.45)); g.lineTo(X(b[1]) - 16 * Math.cos(an + 0.45), Y(b[0]) - 16 * Math.sin(an + 0.45)); g.closePath(); g.fillStyle = g.strokeStyle; g.fill(); };
    mt([[22.26, 106.48], [22.43, 106.43], [22.66, 106.26], [22.40, 106.00], [22.20, 105.86]]); mt([[21.60, 105.20], [21.82, 105.22], [21.90, 105.19], [22.14, 105.27], [22.16, 105.58]]); mt([[21.62, 106.10], [22.15, 105.84]]);
    g.fillStyle = '#1a1a1a'; g.font = '12px Arial'; g.fillText(phap ? 'OPÉRATION LÉA (minh hoạ)' : 'VIỆT BẮC 1947 (minh hoạ)', 12, 348);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return VT.ban(t); };
  const SCH = {}; { const c = P.atk; KHONG_CAY.push([c.x, c.z, 34]); SCH.ban = banDo(false); SCH.ban.position.copy(c); scene.add(SCH.ban);
    SCH.radio = VT.vatDung('radio'); SCH.radio.position.set(c.x + 0.6, c.y + 0.93, c.z - 0.35); scene.add(SCH.radio);
    { const W = 10, D = 8, eave = 2.25, ridge = 3.3, L = [];                                         /* lều bạt che bàn họp, bốn phía để ngỏ (như Biên Giới 1950 V0.4) */
      for (const x of [-W / 2 + 0.3, 0, W / 2 - 0.3]) for (const z of [-D / 2 + 0.3, D / 2 - 0.3]) L.push([VT.tru(0.05, 0.06, eave, 6).translate(x, eave / 2, z), 0x6a5a3a]);
      for (const x of [-W / 2 + 0.3, W / 2 - 0.3]) L.push([VT.tru(0.05, 0.06, ridge, 6).translate(x, ridge / 2, 0), 0x6a5a3a]);
      const doc = Math.atan2(ridge - eave, D / 2), dai_ = Math.hypot(D / 2, ridge - eave) + 0.5;
      for (const sg of [1, -1]) L.push([VT.hop(W + 0.8, 0.04, dai_).translate(0, 0, sg * dai_ / 2).rotateX(sg * doc).translate(0, ridge, 0), 0x56603e]);
      const g = new THREE.Mesh(VT.gop(L), VT.vc); g.position.set(c.x, c.y, c.z); scene.add(g); dai([[c.x - W / 2 - 1, c.z], [c.x + W / 2 + 1, c.z]], D + 2, 0x7a6448, 0.03); }
    SCH.leu = VT.leu(9, 6); SCH.leu.position.set(c.x - 16, hG(c.x - 16, c.z + 12), c.z + 12); scene.add(SCH.leu);
    P.kho = timPhang(c.clone().add(V3(70, 0, 60)), 60, 7, VG.atk); P.quany = timPhang(c.clone().add(V3(-80, 0, 50)), 60, 7, VG.atk); P.baiQuan = timPhang(c.clone().add(V3(40, 0, -110)), 90, 18, VG.atk); }
  { const c = P.kho; KHONG_CAY.push([c.x, c.z, 26]); const g = new THREE.Group(); for (let k = 0; k < 24; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 0.55), mat(k % 3 ? 0xc8b88a : 0x5a5a36)); m.position.set((k % 6 - 2.5) * 1.0, 0.2 + Math.floor(k / 6) * 0.42, (Math.floor(k / 12)) * 1.4); g.add(m); }
    g.position.copy(c); scene.add(g); const l = VT.leu(9, 6); l.position.copy(c).add(V3(0, 0, -8)); l.position.y = hG(l.position.x, l.position.z); scene.add(l); }
  { const c = P.quany; KHONG_CAY.push([c.x, c.z, 22]); const l = VT.leu(11, 7); l.position.set(c.x, hG(c.x, c.z), c.z); scene.add(l);
    for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 1.9), mat(0x8a7a5a)); m.position.set(c.x - 4 + k * 2.2, hG(c.x - 4 + k * 2.2, c.z + 6) + 0.25, c.z + 6); scene.add(m); } }
  KHONG_CAY.push([P.baiQuan.x, P.baiQuan.z, 40]);
  /* đường mòn ATK: từ bìa rừng phía tây nam vào sở chỉ huy, rẽ qua kho (MINH HOẠ) — người đi trên mòn, không ai đi xuyên lều */
  const onAtk = (dx, dz) => { const p = P.atk.clone().add(V3(dx, 0, dz)); p.y = hG(p.x, p.z); return p; };
  const MON = monQ([onAtk(-1500, 1300), onAtk(-1000, 900), onAtk(-560, 520), onAtk(-200, 170), onAtk(-30, 26)], 2.4);
  const MON2 = monQ([onAtk(-200, 170), onAtk(10, 120), P.kho.clone().add(V3(-6, 0, 10))], 2.2);
  const raKhoiDuong = (p, d = 16) => { for (let lap = 0; lap < 4; lap++) { let best = null, bd = 1e9; for (const Q of [MON, MON2]) { const s = sTren(Q, p), q = diemS(Q, s), dd_ = Math.hypot(p.x - q.x, p.z - q.z); if (dd_ < bd) { bd = dd_; best = { Q, s, q }; } }
      if (!best || bd >= d) break; const y = huongS(best.Q, best.s); let sx = Math.cos(y), sz = -Math.sin(y); if ((p.x - best.q.x) * sx + (p.z - best.q.z) * sz < 0) { sx = -sx; sz = -sz; } p.x = best.q.x + sx * d; p.z = best.q.z + sz * d; } p.y = hG(p.x, p.z); return p; };
  for (const k of ['quany', 'baiQuan']) raKhoiDuong(P[k], k === 'baiQuan' ? 40 : 16);

  // ================================================================== BẮC KẠN: thị xã, bãi nhảy dù, bìa rừng (du kích, tự vệ), đường mòn rút vào rừng
  { const L = []; for (let k = -26; k <= 26; k++) { if (Math.abs(k) < 2) continue; const s = sBK + k * 16, sd = k % 2 ? 1 : -1, p = ben(Q3, s, sd * (11 + (k % 3) * 3)); L.push([p.x, p.z, huongS(Q3, s) + (sd > 0 ? -Math.PI / 2 : Math.PI / 2), k % 4 ? 'la' : 'ton']); } NHA.dat(L); }
  KHONG_CAY.push([P.baiDu.x, P.baiDu.z, 380]);
  const BK = {}; { const c = P.baiDu, d = huongTo(c, P.backan); BK.tap = c.clone().add(V3(Math.sin(d) * 120, 0, Math.cos(d) * 120)); BK.tap.y = hG(BK.tap.x, BK.tap.z);
    BK.vao = monQ([BK.tap, BK.tap.clone().lerp(P.backan, 0.5), P.backan.clone().add(V3(-30, 0, 20))], 2.6);          /* lính dù tập hợp rồi hành quân vào thị xã (MINH HOẠ) */
    BK.rung = P.bkRung; KHONG_CAY.push([BK.rung.x, BK.rung.z, 16]);
    BK.cum = Array.from({ length: 4 }, (_, k) => { let best = null; for (let t_ = 0; t_ < 8; t_++) { const a = huongTo(BK.rung, P.baiDu) + (k - 1.5) * 0.35, r = 30 + t_ * 10, p = V3(BK.rung.x + Math.sin(a) * r, 0, BK.rung.z + Math.cos(a) * r); p.y = hG(p.x, p.z); if (!best || p.y > best.y) best = p; } KHONG_CAY.push([best.x, best.z, 9]); return best; });
    BK.rut = monQ([P.backan.clone().add(V3(40, 0, -40)), P.backan.clone().lerp(BK.rung, 0.5).add(V3(0, 0, -200)), BK.rung.clone().add(V3(-260, 0, -120))], 2.2); }   /* đường cơ quan, dân công mang tài liệu rút vào rừng */

  // ================================================================== CAO BẰNG: đồn Pháp, bàn bản đồ (MINH HOẠ vị trí), đồi súng máy phòng không 12,7 mm
  const DON = {}; { const c = P.caobang.clone().add(V3(-160, 0, -120)); c.y = hG(c.x, c.z); DON.c = c; donVuong(c, 0.2, 40); DON.co = cotCo(c.clone().add(V3(6, 0, 6)), CO_DICH, 11, 2.6);
    BK.don = c; const s0 = sTren(Q4, P.caobang), L = []; for (let i = -20; i <= 20; i++) { const s = s0 + i * 15, sd = i % 2 ? 1 : -1, p = ben(Q4, s, sd * (12 + (i % 3) * 3)); if (p.distanceTo(c) > 90) L.push([p.x, p.z, huongS(Q4, s) + (sd > 0 ? -Math.PI / 2 : Math.PI / 2), i % 3 ? 'la' : 'ton']); } NHA.dat(L); }
  const BP = {}; { const c = DON.c.clone().add(V3(8, 0, -14)); lenDat(c); c.y = hG(c.x, c.z); KHONG_CAY.push([c.x, c.z, 16]); BP.c = c; BP.ban = banDo(true); BP.ban.position.copy(c); scene.add(BP.ban); const r = VT.vatDung('radio'); r.position.set(c.x + 0.6, c.y + 0.93, c.z - 0.35); scene.add(r); }
  { const c = P.caoXa; KHONG_CAY.push([c.x, c.z, 30]); tuongBao(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 6.2832; return [c.x + Math.sin(a) * 6.5, c.z + Math.cos(a) * 6.5]; }), 2); }

  // ================================================================== ĐƯỜNG SỐ 3 — ĐÈO GIÀNG: bốt Pháp nhỏ, sườn phục kích, cầu bị phá (MINH HOẠ)
  const D3 = {}; { const pb = ben(Q3, sDG - 700, 38); pb.y = hG(pb.x, pb.z); D3.bot = pb; donVuong(pb, huongS(Q3, sDG - 700), 16); D3.co = cotCo(pb.clone().add(V3(3, 0, 3)), CO_DICH, 8, 2);
    const sdP = (() => { const a = ben(Q3, sDG, 70), b = ben(Q3, sDG, -70); return hG(a.x, a.z) > hG(b.x, b.z) ? 1 : -1; })(); D3.sd = sdP;   /* sườn cao hơn: bộ đội phục */
    D3.cum = [-160, -80, 0, 80, 160].map((ds) => { const p = ben(Q3, sDG + ds, sdP * (55 + Math.abs(ds) * 0.1)); p.y = hG(p.x, p.z); KHONG_CAY.push([p.x, p.z, 10]); return p; });
    for (let k = -12; k <= 12; k++) { const q = diemS(Q3, sDG + k * 20); KHONG_CAY.push([q.x, q.z, 14]); }
    { const s = sDG + 900, q = diemS(Q3, s), y = huongS(Q3, s), g = new THREE.Mesh(VT.gop([[VT.hop(4.2, 0.2, 5).rotateX(0.32).translate(0, 0.3, -2.6), 0x5e4a30], [VT.hop(4.2, 0.2, 5).rotateX(-0.42).translate(0, 0.1, 2.8), 0x5e4a30],
        ...[-1.8, 1.8].flatMap((x) => [[VT.hop(0.22, 1.4, 0.22).translate(x, -0.3, -5), 0x3e3020], [VT.hop(0.22, 1.4, 0.22).translate(x, -0.3, 5), 0x3e3020]])]), VT.vc);
      g.position.set(q.x, hG(q.x, q.z), q.z); g.rotation.y = y; scene.add(g); D3.cau = V3(q.x, hG(q.x, q.z), q.z); } }   /* cầu gỗ bị phá sập hai nhịp trên Đường số 3 — người không đi qua chỗ này */
  // ================================================================== ĐƯỜNG SỐ 4 — BÔNG LAU: sườn phục kích
  const BL = {}; { const a = ben(Q4, sBL, 70), b = ben(Q4, sBL, -70); BL.sd = hG(a.x, a.z) > hG(b.x, b.z) ? 1 : -1;
    BL.cum = [-220, -130, -40, 50, 140].map((ds) => { const p = ben(Q4, sBL + ds, BL.sd * 60); p.y = hG(p.x, p.z); KHONG_CAY.push([p.x, p.z, 10]); return p; });
    for (let k = -16; k <= 12; k++) { const q = diemS(Q4, sBL + k * 20); KHONG_CAY.push([q.x, q.z, 16]); } }
  NHA.xong(); xongBao(); xongCoc();

  // ================================================================== KHÍ TÀI: máy bay C-47 (MINH HOẠ cho Ju 52 / AAC.1), tàu sông, sơn pháo 75 mm, 12,7 mm, GMC, Jeep
  Object.assign(KICH, { gmc_cckw: [1.15, 3.4], jeep_mb: [0.85, 1.7], sonphao75: [0.8, 1.6], coi82: [0.4, 0.6], coi60: [0.35, 0.5], dshk: [0.6, 0.8], lcvp: [1.6, 5.6], 'tau-pce': [2.8, 15.4], c47: [14, 10] });
  Object.assign(DAU_NONG, { 'tau-pce': [0, 5.2, 21], lcvp: [0, 1.9, 2.6], dshk: [0, 1.15, 0.8] });
  /* --- C-47 nhảy dù Bắc Kạn: 6 chiếc bay nối nhau qua bãi dù, mỗi chiếc thả 10 lính (sáng 7/10/1947 — số máy bay, số người MINH HOẠ) */
  const DU = { V: 62, CAO: 210 }; { const c = P.baiDu, a = huongTo(P.baiDu, P.backan) + 1.2; DU.d = V3(Math.sin(a), 0, Math.cos(a)); DU.c = c; }
  DU.T = (k) => H('C04').t0 - 30 + k * 8;                                                                  /* chiếc k bay qua bãi dù lúc này */
  DU.Y = P.baiDu.y + DU.CAO;
  DU.pos = (k, w) => { const u = (w - DU.T(k)) * DU.V, lech = (k % 2 ? 1 : -1) * 45; return V3(DU.c.x + DU.d.x * u + DU.d.z * lech, DU.Y + (k % 3) * 18, DU.c.z + DU.d.z * u - DU.d.x * lech); };
  DU.PL = Array.from({ length: 6 }, (_, k) => khiTai('c47', (w) => { if (Math.abs(w - DU.T(k)) > 75) return null; const p = DU.pos(k, w); return { x: p.x, y: p.y, z: p.z, yaw: Math.atan2(DU.d.x, DU.d.z), bay: true, roll: Math.sin(w * 0.7 + k) * 0.02 }; }, { quay: true }));
  /* lính dù: rời cửa máy bay → 2 s rơi tự do (dù chưa bung) → dù tròn hạ 6 m/s, trôi theo hướng bay → chạm đất, gấp dù, đi về điểm tập hợp */
  DU.L = []; for (let k = 0; k < 6; k++) for (let j = 0; j < 10; j++) { const te = DU.T(k) - 3 + j * 0.65, e = DU.pos(k, te); DU.L.push({ k, j, te, e, tl: te + 2 + (e.y - 8 - hG(e.x + DU.d.x * 40, e.z + DU.d.z * 40)) / 6 }); }
  DU.o = (L, w) => { const dt = w - L.te, troi = Math.min(dt, 3) * 14 + Math.max(0, dt - 3) * 1.2; const x = L.e.x + DU.d.x * troi + (bam(L.j, L.k, 1) - 0.5) * 30 * Math.min(1, dt / 8), z = L.e.z + DU.d.z * troi + (bam(L.j, L.k, 2) - 0.5) * 30 * Math.min(1, dt / 8);
    const g = hG(x, z), y = dt < 2 ? L.e.y - 4.9 * dt * dt : Math.max(g, L.e.y - 19.6 - (dt - 2) * 6); return V3(x, y, z); };
  /* --- Cao Bằng 9/10: máy bay vận tải trúng đạn 12,7 mm, bốc khói, rơi sau núi (MINH HOẠ hình dáng máy bay, chỗ rơi) */
  const RB = {}; { const c = P.caoXa, a = 2.3; RB.d = V3(Math.sin(a), 0, Math.cos(a)); RB.c = c; }
  RB.T = () => ST('C05-02').t0 + 1.2;                                                                       /* lúc trúng đạn */
  RB.p = (w) => { const dt = w - RB.T(), u = dt * 55; const p = V3(RB.c.x + RB.d.x * u - RB.d.z * 260, RB.c.y + 420, RB.c.z + RB.d.z * u + RB.d.x * 260); if (dt > 0) { p.y -= dt * dt * 3.2 + dt * 6; } return p; };
  RB.dat = () => { let lo = RB.T(), hi = RB.T() + 40; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2, p = RB.p(m); if (p.y > hG(p.x, p.z) + 4) lo = m; else hi = m; } return lo; };
  RB.tR = RB.dat(); RB.cho = RB.p(RB.tR); RB.cho.y = hG(RB.cho.x, RB.cho.z);
  RB.X = khiTai('c47', (w) => { if (w < RB.T() - 40 || w > RB.tR) return null; const p = RB.p(w), dt = Math.max(0, w - RB.T()); return { x: p.x, y: p.y, z: p.z, yaw: Math.atan2(RB.d.x, RB.d.z), bay: true, pitch: dt * 0.05, roll: dt * 0.09 }; }, { quay: true });
  RB.sung = [-5, 5].map((dx, k) => { const x = P.caoXa.x + dx, z = P.caoXa.z + (k ? 2 : -2); const X = khiTai('dshk', (w) => (trong(w, 'C05', 2, 0) ? { x, z, yaw: Math.atan2(RB.d.x, RB.d.z) + Math.PI * 0.75, bay: true, y: hG(x, z) } : null), { cap: banNong }); X.an = (w) => !trong(w, 'C05', 2, 0);
    const W = []; for (let w = RB.T() - 6; w < RB.T() + 3; w += 0.22) W.push(w + k * 0.09); X.banL = W; return X; });
  /* --- tàu Pháp trên sông Lô: tàu chiến (mẫu PCE thu nhỏ 0,55 → dài ~31 m, MINH HOẠ) dẫn đầu, LCVP theo sau, ngược dòng (s giảm), cách nhau 70 m */
  const TAU = { dh: [], kl: [], dhNeo: [] };
  const doanTau = (Q, sDau, w0, ma, hong) => ma.map((m, i) => { const sc = m === 'tau-pce' ? 0.55 : 1, X = khiTai(m, (w) => {
      const ws = hong[i] !== undefined ? Math.min(w, hong[i]) : w, s = clamp(sDau - (ws - w0) * 2.4 + i * 70, 20, Q.L - 20), yaw = huongS(Q, s) + Math.PI, h = hong[i] !== undefined && w >= hong[i], a = h ? Math.min(1, (w - hong[i]) / 30) : 0;
      return { x: diemS(Q, s).x, z: diemS(Q, s).z, y: Q.wyS(s) - a * 0.8, yaw, bay: true, roll: Math.sin(w * 0.9 + i) * 0.012 + a * 0.12, pitch: Math.sin(w * 0.6 + i * 2) * 0.008, hong: h, hongW: hong[i] }; },
    { cap: (X, w, r) => { if (!X.sc) { X.o.scale.setScalar(sc); X.sc = 1; } chay(X, w, r); banNong(X, w); }, ph: i * 0.2 }); X.sc0 = sc; return X; });
  /* Đoan Hùng 23 – 24/10 (Hồi 8): 2 tàu chiến + 3 LCVP; tàu chiến đầu và LCVP thứ hai trúng pháo, cháy (nguồn: hai tàu chìm, hai tàu cháy — số tàu dựng MINH HOẠ) */
  TAU.dh = doanTau(LDH, sDH + 520, H('C08').t0, ['tau-pce', 'lcvp', 'tau-pce', 'lcvp', 'lcvp'], { 0: ST('C08-11').t0 + 0.5, 3: ST('C08-12').t0 + 2.5 });
  /* Hồi 2, 3, 6: cùng đoàn tàu nhưng đi ở đoạn dưới (chưa tới trận địa) */
  { const l0 = TAU.dh.map((X) => X.lich); TAU.dh.forEach((X, i) => { X.lich = (w) => { const id = sceneAt(w).id; if (id === 'C08') return l0[i](w); if (!['C02', 'C03', 'C06'].includes(id)) return null; const s = clamp(LDH.L - 250 - (w - H(id).t0) * 2.4 + i * 70, 20, LDH.L - 20), yaw = huongS(LDH, s) + Math.PI;
      return { x: diemS(LDH, s).x, z: diemS(LDH, s).z, y: LDH.wyS(s), yaw, bay: true, roll: Math.sin(w * 0.9 + i) * 0.012 }; }; }); }
  const noTau = (L, hong) => { for (const [i, h] of Object.entries(hong)) { const r = L[i].lich(h); if (r) no(h, V3(r.x, r.y + 2, r.z), 16); } };
  /* Khe Lau 10/11 (Hồi 10): tàu chiến, ca nô ngược sông Lô qua ngã ba sông Gâm; hai tàu chiến và một ca nô bị diệt (nguồn) */
  TAU.kl = doanTau(LKL, sKL + 420, H('C10').t0, ['tau-pce', 'lcvp', 'tau-pce', 'lcvp'], { 0: ST('C10-10').t0 + 0.5, 1: ST('C10-10').t0 + 4.5, 2: ST('C10-06').t0 - 6 });
  TAU.kl.forEach((X) => { X.an = (w) => !trong(w, 'C10', 0, 0); });
  noTau(TAU.dh, { 0: ST('C08-11').t0 + 0.5, 3: ST('C08-12').t0 + 2.5 }); noTau(TAU.kl, { 0: ST('C10-10').t0 + 0.5, 1: ST('C10-10').t0 + 4.5, 2: ST('C10-06').t0 - 6 });
  /* Hồi 2: lính Pháp lên tàu ở bến (đoạn dưới Đoan Hùng): hai LCVP neo sát bờ */
  { const s = LDH.L - 160, wy0 = LDH.wyS(s); let b = null;   /* bến: điểm bờ gần lòng sông nhất mà đất cao hơn mặt nước ≥ 1,2 m (bên đất cao) */
    for (const sd of [1, -1]) for (let d = 30; d <= 260; d += 5) { const p = ben(LDH, s, sd * d); p.y = hG(p.x, p.z); if (p.y - wy0 >= 1.2) { if (!b || d < b.d) { b = p; b.d = d; b.sd = sd; } break; } }
    b = b || bo(LDH, s, 125); TAU.ben = b;
    const c = diemS(LDH, s), dx = c.x - b.x, dz = c.z - b.z, dl = Math.hypot(dx, dz) || 1, e = V3(b.x + dx / dl * 36, wy0, b.z + dz / dl * 36); TAU.benNgoai = e;
    { const cauTau = new THREE.Mesh(new THREE.BoxGeometry(4, 0.5, 42), new THREE.MeshLambertMaterial({ color: 0x6b5236 }));
      cauTau.position.set((b.x + e.x) / 2, Math.max(wy0 + 0.9, b.y - 0.2), (b.z + e.z) / 2); cauTau.rotation.y = Math.atan2(dx, dz); scene.add(cauTau); TAU.cau = cauTau; }   /* cầu tàu gỗ từ bờ ra lòng sông */
    const yS = huongS(LDH, s); TAU.dhNeo = [0, 1].map((i) => khiTai('lcvp', (w) => (trong(w, 'C02', 0, 0) ? { x: e.x + Math.sin(yS) * (i * 14 - 7) + dx / dl * 5, z: e.z + Math.cos(yS) * (i * 14 - 7) + dz / dl * 5, y: wy0, yaw: yS, bay: true, roll: Math.sin(w + i) * 0.01 } : null))); }
  /* trận địa sơn pháo 75 mm ven bờ (MINH HOẠ chỗ đặt): bờ cao, cách tim sông 150 m, bắn thẳng vào đội hình tàu */
  const tranDiaSong = (Q, s0, id, hoi, tBan0) => { const PH = []; for (const [k, ds] of [[0, -120], [1, 0], [2, 130]]) { const p = bo(Q, s0 + ds, 150); const c = timPhang(p, 30, 4); KHONG_CAY.push([c.x, c.z, 16]);
      tuongBao(Array.from({ length: 11 }, (_, i) => { const a = huongTo(c, diemS(Q, s0 + ds)) + Math.PI * 0.62 + (i / 10) * Math.PI * 0.76 + Math.PI; return [c.x + Math.sin(a) * 3.2, c.z + Math.cos(a) * 3.2]; }), 2);
      const X = khiTai('sonphao75', (w) => (trong(w, hoi, 0, 0) ? { x: c.x, z: c.z, yaw: huongTo(c, diemS(Q, s0 + ds - 40)) } : null), { cap: banNong }); X.an = (w) => !trong(w, hoi, 0, 0); X.c = c;
      const W = []; for (let w = tBan0() + k * 0.9; w < H(hoi).t1 - 4; w += 4.2 + k * 0.3) W.push(w); lichBan(X, W, (b) => { const T_ = id[Math.floor(b * 3 + k) % id.length]; let r = null; try { r = T_.lich(b); } catch (e) {} if (!r) return null; return V3(r.x + (bam(b, k, 1) - 0.5) * 50, r.y + 0.5, r.z + (bam(b, k, 2) - 0.5) * 50); }); PH.push(X); }
    return PH; };
  const PDH = tranDiaSong(LDH, sDH, TAU.dh, 'C08', () => ST('C08-03').t0 - 1), PKL = tranDiaSong(LKL, sKL, TAU.kl, 'C10', () => ST('C10-02').t0 - 2);
  /* --- đoàn xe Pháp trên Đường số 4 (Bông Lau 30/10, Hồi 9): GMC, Jeep đi lên phía bắc (s giảm), cách nhau 30 m; xe đầu, xe cuối trúng đạn cháy; các xe giữa dừng */
  const XP = {}; { const tDau = ST('C09-09').t0 + 0.4, tCuoi = ST('C09-05').t0 + 0.6, n = 7, sDung = sBL - 160;
    XP.bl = Array.from({ length: n }, (_, i) => khiTai(i === 1 ? 'jeep_mb' : 'gmc_cckw', (w) => { if (!trong(w, 'C09', 0, 0) && !trong(w, 'C02', 0, 0) && !trong(w, 'C03', 0, 0)) return null;
      const id = sceneAt(w).id, w0 = H(id).t0; if (id !== 'C09') { const s = sBL + 900 - (w - w0) * 6 + i * 30, r0 = trenDuong(Q4, () => s, 0, 0)(w); return r0 ? { ...r0, yaw: huongS(Q4, s) + Math.PI } : null; }
      const hong = i === 0 ? tDau : i === n - 1 ? tCuoi : 1e9, vDau = (wx) => sDung + Math.max(0, tDau - wx) * 6;
      const sw = Math.min(w, tDau), s = Math.max(vDau(sw) + i * 30, sDung + i * 30 - (i === n - 1 ? 0 : 0)), r = trenDuong(Q4, () => s, 0, 0)(w); if (!r) return null;
      return { ...r, yaw: huongS(Q4, s) + Math.PI, hong: w >= hong, hongW: hong }; }, { cap: (X, w, r) => { bui(X, w, r); chay(X, w, r); }, ph: i * 0.2 })); }
  /* --- Đèo Giàng 15/12 (Hồi 11): đoàn xe Pháp rút trên Đường số 3 (đi về nam, s giảm), xe đầu trúng đạn */
  XP.dg = Array.from({ length: 5 }, (_, i) => khiTai(i === 2 ? 'jeep_mb' : 'gmc_cckw', (w) => { if (!trong(w, 'C11', 0, 0)) return null; const tH = ST('C11-10').t0 + 1, sD = sDG - 120, sw = Math.min(w, tH), s = sD + Math.max(0, tH - sw) * 6 + i * 30;
    const r = trenDuong(Q3, () => s, 0, 0)(w); if (!r) return null; return { ...r, yaw: huongS(Q3, s) + Math.PI, hong: i === 0 && w >= tH, hongW: tH }; }, { cap: (X, w, r) => { bui(X, w, r); chay(X, w, r); }, ph: i * 0.3 }));
  /* --- Hồi 1, 2: xe Pháp ở Cao Bằng (đỗ trong đồn), tuần tra trên Đường số 4 */
  XP.cb = Array.from({ length: 3 }, (_, i) => khiTai(i ? 'gmc_cckw' : 'jeep_mb', (w) => { if (!(trong(w, 'C01', 0, 0) || trong(w, 'C02', 0, 0))) return null; const s = sTren(Q4, P.caobang) + 260 + (w - H(sceneAt(w).id).t0) * 5 - i * 28; return trenDuong(Q4, () => s, 0, 0)(w); }, { cap: bui, ph: i * 0.3 }));
  /* sơn pháo được bộ đội kéo dây trên đường mòn ATK (Hồi 10 câu cuối — trinh sát, kéo pháo, dân quân) */
  const TOC_KEO = 0.45; const KEO = khiTai('sonphao75', (w) => { if (!trong(w, 'C10', 0, 0)) return null; const s = clamp(LKL.L * 0 + (w - ST('C10-12').t0 + 30) * TOC_KEO, 0, 60); const Qk = KS.QKEO; const q = diemS(Qk, s); return { x: q.x, z: q.z, yaw: huongS(Qk, s) + Math.PI, s }; });
  { const a = bo(LKL, sKL - 600, 260), b = bo(LKL, sKL - 300, 190, a.sd); KS.QKEO = monQ([a, a.clone().lerp(b, 0.5), b], 2.4); }

@@CHEP:2150-2216@@
@@CHEP:2225-2233@@
  const DAY_KEO = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x8a7350 })); DAY_KEO.frustumCulled = false; DAY_KEO.visible = false; scene.add(DAY_KEO);
  /* dù: tán tròn (ô liu xen trắng), bốn chùm dây treo xuống vai người; dù đã gấp trên đất */
  { const tan = new THREE.SphereGeometry(3.4, 14, 5, 0, 6.2832, 0, 1.25).scale(1, 0.62, 1).translate(0, 5.6, 0), L = [[tan, 0x6e6c4c]];
    const seg = (A, B_) => { const d = A.distanceTo(B_); return new THREE.CylinderGeometry(0.014, 0.014, d, 3).translate(0, d / 2, 0).rotateX(Math.PI / 2).applyMatrix4(new THREE.Matrix4().lookAt(A, B_, V3(0, 1, 0))).translate(B_.x, B_.y, B_.z); };
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832; L.push([seg(V3(Math.sin(a) * 3.3, 5.75, Math.cos(a) * 3.3), V3(Math.sin(a) * 0.18, 1.5, Math.cos(a) * 0.12)), 0xb8b4a0]); }
    DV.tao('du', VT.gop(L), 70); DV.tao('du2', VT.gop([[tan.clone(), 0xd2ccb8], ...L.slice(1)]), 70);
    DV.tao('duxep', VT.gop([[new THREE.SphereGeometry(1.6, 10, 3, 0, 6.2832, 0, 1.3).scale(1.4, 0.18, 0.8).translate(0.8, 0, 0), 0x6e6c4c]]), 70); }
  /* tia lửa cháy, cột khói đen của máy bay rơi (Hồi 5) */

  // ================================================================== ĐÁM ĐÔNG theo hồi — mọi chỗ đặt người qua dd(); động tác chiến đấu ghi '!'
  /* 'my' = lính Pháp (MAT-49, mẫu Biên Giới 1950); 'qgp' = Vệ quốc quân; 'dan' = dân công, du kích áo nâu; 'giap' = Võ Nguyên Giáp (MINH HOẠ hình dáng) */
  const TPH = {}; KS.TPH = TPH;
  const hangDung = (ten, c, yaw, nh, nc, w, j0, clip = 'dung') => { const cx = Math.cos(yaw), cz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw); let j = 0;
    for (let r = 0; r < nh; r++) for (let k = 0; k < nc; k++) { const o = (k - (nc - 1) / 2) * 1.0, b = -r * 1.3, x = c.x + cx * o + fx * b, z = c.z + cz * o + fz * b; if (ganMay(x, z, 600)) dd(ten, clip, w, ph(j + j0), x, hG(x, z), z, yaw, 1, j0 + j); j++; } };
  const hop = (w, c) => { dd('giap', 'chi', w, 0, c.x - 1.7, hG(c.x - 1.7, c.z), c.z + 0.3, Math.PI / 2, 1, 5100);
    nhom('qgp', c, [[1.8, 0.4, 'dung', -Math.PI / 2], [0.4, 1.6, 'dung', Math.PI], [0.5, -1.7, 'dung', 0], [-0.2, 2.4, 'dung', Math.PI]], w, 0, 0, 5101); };
  DAM.push((t) => { const w = TW(t), id = sceneAt(t).id, sh = shotAt(t).id, T0 = H(id).t0; DV.dat(); DAY_KEO.visible = false; TPH.ct = null;
    // ---- ATK: sở chỉ huy (bàn bản đồ), liên lạc, dân công trên đường mòn, kho, quân y, bộ đội
    if (['C01', 'C02', 'C03', 'C05', 'C06', 'C11', 'C12'].includes(id)) { const c = P.atk; hop(w, c);
      quaLai(c.clone().add(V3(3, 0, 6)), SCH.leu.position.clone().add(V3(6, 0, -3)), w, 5110);
      doanDC(MON, Math.min(MON.L - 8, (w - T0) * TOC_DI + 260), 22, 3.4, w, 5300, 0.9, id === 'C11' || id === 'C12');
      theoQ('qgp', MON, Math.min(MON.L - 4, (w - T0) * TOC_DI + 120), 18, 2.6, (w - T0) * TOC_DI + 120 < MON.L - 4 ? 'di' : 'dung', w, 5200, -0.9);
      { const sK = sTren(MON2, P.kho), q = diemS(MON2, Math.max(0, sK - 6)); for (let i = 0; i < 4; i++) quaLai(V3(q.x + (i - 1.5) * 2, 0, q.z), P.kho.clone().add(V3((i - 1.5) * 2.2, 0, 4)), w, 5340 + i, 0, 'dan'); }
      { const c2 = P.quany; nhom('qgp', c2, [[0, 6, '!nam', 1.57], [2.2, 6, '!nam', 1.57], [1.1, 7.6, 'dung', 3.1], [-1.4, 4.6, 'dung', 0.4]], w, 0, 0, 5450); nhom('dan', c2, [[-3, 3, 'dung', 0.6], [3.6, 3.4, 'dung', -0.5]], w, 0, 0, 5456); }
      if (id === 'C12' || id === 'C06') hangDung('qgp', P.baiQuan, huongTo(P.baiQuan, P.atk), 4, 10, w, 5600);
      if (id === 'C12') nhom('dan', P.baiQuan.clone().add(V3(10, 0, 6)), [[0, 0, 'ganh', 0.4], [1.6, 0.8, 'dung', -2.4], [-1.4, 1.2, 'dung', 2.2], [2.6, -1.2, 'vac', 0.4]], w, 0, 0, 5650); }
    // ---- CAO BẰNG: lính Pháp gác đồn, sĩ quan bên bàn bản đồ (Hồi 1, 2, 5)
    if (['C01', 'C02', 'C05'].includes(id)) { const c = DON.c; nhom('my', c, [[0, 6, 'dung', 0], [4, -3, 'dung', 2], [-5, -2, 'dung', -2], [8, 8, 'dung', 0.7], [-34, 10, 'dung', -1.6], [34, -6, 'dung', 1.6]], w, 0, 0, 5010); vongDi(c, 22, 4, w, 5020, 0, 'my');
      nhom('my', BP.c, [[-1.6, 0.2, 'dung', Math.PI / 2], [1.6, 0.3, 'dung', -Math.PI / 2], [0.2, 1.6, 'dung', Math.PI], [0.4, -1.7, 'dung', 0]], w, 0, 0, 5080); nguoiXe(XP.cb, w, 4800); }
    // ---- Hồi 2: lính Pháp đi trên bờ, lên tàu (bến dưới Đoan Hùng)
    if (id === 'C02') { const b = TAU.ben, y = huongTo(b, diemS(LDH, LDH.L - 160)); for (let i = 0; i < 10; i++) { const p = V3(b.x + Math.sin(y + 1.57) * (i - 5) * 1.6 - Math.sin(y) * 6, 0, b.z + Math.cos(y + 1.57) * (i - 5) * 1.6 - Math.cos(y) * 6); dd('my', i % 3 ? 'di' : 'dung', w, ph(i), p.x, hG(p.x, p.z), p.z, y, 1, 5060 + i); }
      nguoiXe(XP.bl, w, 4850); }
    if (id === 'C03') nguoiXe(XP.bl, w, 4850);
    // ---- HỒI 3, 4: lính dù hạ xuống bãi, gấp dù, tập hợp, hành quân vào thị xã Bắc Kạn
    if (id === 'C03' || id === 'C04') { const tVao = ST('C04-07').t0 - 2;
      DU.L.forEach((L, i) => { if (w < L.te) return; const p = DU.o(L, w); if (!ganMay(p.x, p.z, 2600)) return; const dat_ = w >= L.tl;
        if (!dat_) { if (w - L.te > 2) DV.them(i % 4 ? 'du' : 'du2', p.x, p.y, p.z, Math.atan2(DU.d.x, DU.d.z)); dd('my', 'dung', w, ph(i), p.x, p.y, p.z, Math.atan2(DU.d.x, DU.d.z), 1, 4000 + i); return; }
        const g0 = DU.o(L, L.tl); g0.y = hG(g0.x, g0.z); if (w - L.tl < 60) DV.them('duxep', g0.x, g0.y + 0.05, g0.z, bam(i, 3, 3) * 6);
        if (w < tVao) { const B = BK.tap.clone().add(V3(((i % 10) - 4.5) * 1.6, 0, Math.floor(i / 10) * 1.6)), den = diToi('my', g0, B, L.tl + 4, w, 4000 + i, TOC_DI, 'di', 'dung', P.backan); if (w < L.tl + 4) dd('my', 'dung', w, ph(i), g0.x, g0.y, g0.z, huongTo(g0, BK.tap), 1, 4000 + i); } });
      if (w >= tVao) { const s0 = (w - tVao) * TOC_DI + 96;   /* cả đoàn 40 người đã ở trên đường (đầu đoàn đi trước 96 m) */ theoQ('my', BK.vao, Math.min(BK.vao.L - 2, s0), 40, 2.4, s0 < BK.vao.L - 2 ? 'di' : 'dung', w, 4100, 1.2); TPH.ct = diemS(BK.vao, Math.min(BK.vao.L - 2, s0)); } }
    if (id === 'C04') { const danh = w > ST('C04-08').t0 - 1;
      BK.cum.forEach((p, k) => nhom(k < 2 ? 'dan' : 'qgp', p, [[0, 0, danh ? (k < 2 ? 'dung' : '!ban') : 'dung', huongTo(p, BK.tap)], [1.3, 0.6, danh ? '!quy' : 'dung', huongTo(p, BK.tap)], [-1.2, 0.7, danh ? '!ban' : 'dung', huongTo(p, BK.tap)]], w, 0, 0, 4300 + k * 3));
      if (w > ST('C04-05').t0 - 2) doanDC(BK.rut, Math.min(BK.rut.L - 4, (w - ST('C04-05').t0 + 2) * TOC_DI + 40), 10, 3.2, w, 4350, 0.9);
      if (w > ST('C04-06').t0 - 2) { const s0 = (w - ST('C04-06').t0 + 2) * TOC_DI + 10; theoQ('qgp', BK.rut, Math.min(BK.rut.L - 2, s0 + 60), 16, 2.6, 'di', w, 4380, 0.9); }
      if (sh.startsWith('C04-11')) { const A = BK.rut.P[0], B_ = BK.rut.P[BK.rut.P.length - 1]; const k = clamp((w - ST('C04-11').t0) * TOC_CHAY / 300, 0, 1); const q = diemS(BK.rut, BK.rut.L * (0.3 + k * 0.6)); dd('qgp', '!chay', w, 0.3, q.x, hG(q.x, q.z), q.z, huongS(BK.rut, BK.rut.L * (0.3 + k * 0.6)), 1, 4399); } }
    // ---- HỒI 5: khẩu đội 12,7 mm trên đồi Cao Bằng (xạ thủ, nạp đạn, quan sát)
    if (id === 'C05' && w < RB.T() + 40) { for (const [k, X] of RB.sung.entries()) { const r = X.lich(w); if (!r) continue; const ban_ = Math.abs(w - RB.T() + 1.5) < 5; nhom('qgp', V3(r.x, 0, r.z), [[0, -1.3, ban_ ? '!quy' : 'dung', r.yaw], [1.0, -0.4, ban_ ? '!nap' : 'dung', r.yaw], [-1.6, -1.6, 'dung', r.yaw]], w, 0, 0, 4500 + k * 3); } }
    if (id === 'C05' && w > ST('C05-08').t0 - 1) D3.cum.forEach((p, k) => nhom('qgp', p, [[0, 0, '!quy', huongTo(p, diemS(Q3, sDG))], [1.4, 0.6, '!quy', huongTo(p, diemS(Q3, sDG))], [-1.3, 0.5, 'dung', huongTo(p, diemS(Q3, sDG))]], w, 0, 0, 4550 + k * 3));
    // ---- HỒI 6: du kích băng rừng, phá cầu đường (Đường số 3), dân công; bộ đội luồn lối nhỏ (ATK)
    if (id === 'C06') { const c = D3.cau; nhom('qgp', c, [[6, 3, 'dung', -1.6], [-6, 2, 'dung', 1.6], [6.5, -3, 'dung', -1.5], [-5.6, -2.6, 'dung', 1.4]], w, 0, huongS(Q3, sDG + 900), 6400);
      const s0 = (w - T0) * TOC_DI; theoQ('dan', BK.rut, Math.min(BK.rut.L - 2, s0 + 30), 10, 2.8, 'di', w, 6450, 0.8); }
    // ---- HỒI 7: Đường số 3 — bốt Pháp, đơn vị Pháp rời bốt đi lên đèo; bộ đội phục trên sườn, tập kích chớp nhoáng
    if (id === 'C07') { const tDung = ST('C07-08').t0, tDanh = ST('C07-09').t0, sF = (wx) => sDG - 130 + (Math.min(wx, tDung) - T0) * TOC_DI;
      nhom('my', D3.bot, [[0, 5, 'dung', 0], [3, -3, 'dung', 2], [-4, -2, '!ban', -2]], w, 0, 0, 7000);
      const sDau = sF(w); if (w < tDung) { theoQ('my', Q3, sDau, 24, 3, 'di', w, 7010, 1.2); TPH.ct = diemS(Q3, sDau); }
      else for (let i = 0; i < 24; i++) { const s = sDau - i * 3, q = ben(Q3, s, (i % 2 ? 1 : -1) * 1.4 - D3.sd * 3.5); const den = w > tDanh; dd('my', den ? (i % 3 ? '!quy' : '!ban') : (i % 4 ? 'dung' : '!quy'), w, ph(i), q.x, hG(q.x, q.z), q.z, huongS(Q3, s) + D3.sd * 1.4, 1, 7010 + i); }
      const danh = w > tDanh; D3.cum.forEach((p, k) => nhom('qgp', p, [[0, 0, danh ? '!ban' : '!quy', huongTo(p, diemS(Q3, sDau - 30))], [1.4, 0.6, danh ? '!quy' : 'dung', huongTo(p, diemS(Q3, sDau - 30))], [-1.3, 0.7, danh ? '!ban' : '!quy', huongTo(p, diemS(Q3, sDau - 30))]], w, 0, 0, 7100 + k * 3));
      if (w > ST('C07-03').t0 - 2 && w < tDanh) { const A = ben(Q3, sDG + 400, D3.sd * 300), B_ = D3.cum[4]; diToi('qgp', A, B_, ST('C07-03').t0 - 2, w, 7150, TOC_DI, 'di', '!quy', diemS(Q3, sDG)); for (let i = 1; i < 10; i++) diToi('qgp', A.clone().add(V3(-i * 1.8, 0, i * 1.2)), B_.clone().add(V3(-i * 1.5, 0, i)), ST('C07-03').t0 - 2, w, 7150 + i, TOC_DI, 'di', '!quy', diemS(Q3, sDG)); }
      if (w > tDanh + 4) D3.cum.slice(1, 4).forEach((p, g) => { const q = ben(Q3, sDau - 20 - g * 20, D3.sd * 8); xungPhong('qgp', p.clone().lerp(q, 0.15), q, tDanh + 4 + g * 1.2, w, 7, 7200 + g * 7, diemS(Q3, sDau - 30), 14); });
      if (id === 'C07' && sh.startsWith('C07-04')) dd('qgp', 'dung', w, 0.2, D3.cum[2].x + 2.4, D3.cum[2].y, D3.cum[2].z + 1.2, huongTo(D3.cum[2], diemS(Q3, sDau)), 1, 7190); }
    // ---- HỒI 8, 10: kíp sơn pháo bên bờ sông (nạp đạn, ngắm), bộ binh nổ súng từ bờ
    for (const [hoi, PHx, Q, s0, j0] of [['C08', PDH, LDH, sDH, 8000], ['C10', PKL, LKL, sKL, 9000]]) if (id === hoi) { const danh = w > ST(hoi === 'C08' ? 'C08-03' : 'C10-02').t0 - 1;
      PHx.forEach((X, k) => { const c = X.c, yw = huongTo(c, diemS(Q, s0)); nhom('qgp', c, [[1.2, -1.6, danh ? '!nap' : 'dung', 0], [-1.2, -1.4, danh ? '!quy' : 'dung', 0], [0.2, -3.2, 'dung', 0], [2.6, -2.8, 'dung', 0]], w, 0, yw, j0 + k * 4); });
      const bb = bo(Q, s0 + 260, 128), yb = huongTo(bb, diemS(Q, s0 + 200)); nhom('qgp', bb, [[0, 0, danh ? '!ban' : '!quy'], [2, 0.6, '!quy'], [-2, 0.4, danh ? '!ban' : '!quy'], [4, 1.4, '!quy'], [-4, 1.2, danh ? '!ban' : 'dung'], [1, 3, 'dung']], w, 0, yb, j0 + 40);
      if (hoi === 'C10' && w > ST('C10-12').t0 - 2) { const r = KEO.r; if (KEO.o && KEO.o.visible && r) { const p = KEO.o.position, f = r.yaw + Math.PI, V = [];
          for (const sd of [-1.1, 1.1]) { let a = [p.x + Math.sin(f) * 1.3 + Math.cos(f) * sd * 0.25, p.y + 0.55, p.z + Math.cos(f) * 1.3 - Math.sin(f) * sd * 0.25];
            for (let k = 0; k < 4; k++) { const lui = 3 + k * 1.6, x = p.x + Math.sin(f) * lui + Math.cos(f) * sd * 0.82, z = p.z + Math.cos(f) * lui - Math.sin(f) * sd * 0.82, b = [x, hG(x, z) + 1.22, z]; V.push(...a, ...b); a = b; } }
          DAY_KEO.geometry.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); DAY_KEO.geometry.computeBoundingSphere(); DAY_KEO.visible = true;
          for (let i = 0; i < 8; i++) { const sd = i % 2 ? 1.1 : -1.1, lui = 3 + Math.floor(i / 2) * 1.6, x = p.x + Math.sin(f) * lui + Math.cos(f) * sd, z = p.z + Math.cos(f) * lui - Math.sin(f) * sd; dd('qgp', 'keo', w, ph(i), x, hG(x, z), z, f, 1, j0 + 60 + i); } }
        const q0 = KS.QKEO.P[0]; nhom('dan', V3(q0[0], 0, q0[1]), [[3, 2, 'dung', 0.4], [-2, 3, 'dung', -0.3], [4, -2, 'dung', 1]], w, 0, 0, j0 + 80); } }
    // ---- HỒI 9: Bông Lau — bộ đội phục trên sườn, hoả lực từ trên cao, xung phong xuống đường; lính Pháp nấp sau xe chống trả
    /* VB47 V0.2 (anh Thắng 06/12): bị tập kích, lính Pháp không ngồi yên trên xe — lần lượt nhảy khỏi thùng / ghế (0,5 s), chạy tán loạn (3,3 m/s, clip chạy)
       ra phía xa chỗ phục kích, mỗi người một hướng, 4–14 m, rồi quỳ / nằm bắn trả về phía phục kích. Trước lúc nhảy: ngồi, đứng trên xe như nguoiXe. */
    const tanLoan = (L, tNhay, w, j0, dich) => L.forEach((X, k) => { const v = xeLuc(X, w); if (!v || !ganMay(v.p.x, v.p.z, 700)) return;
      if (X.o && !X.xep) { X.xep = 1; if (X.ma === 'gmc_cckw') X.o.add(new THREE.Mesh(HOM_GMC, VT.vc)); }
      const tk = tNhay + k * 0.55, fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), px = Math.cos(v.yaw), pz = -Math.sin(v.yaw), sd = ((v.p.x - dich.x) * px + (v.p.z - dich.z) * pz) >= 0 ? 1 : -1;
      (CHO_XE[X.ma] || []).forEach(([lx, ly, lz, clip, dy], i) => { const id_ = j0 + k * 8 + i, t0 = tk + i * 0.32, ngoi = V3(lx, ly, lz).applyQuaternion(v.q).add(v.p);
        if (w < t0) { dongDat('my', clip, w, ph(i + k), ngoi.x, ngoi.y, ngoi.z, v.yaw + dy, 1, id_); return; }
        const ra = 1.7 + Math.abs(lx), g0 = V3(v.p.x + px * sd * ra + fx * lz, 0, v.p.z + pz * sd * ra + fz * lz); g0.y = hG(g0.x, g0.z);
        const u = (w - t0) / 0.5;
        if (u < 1) { const q = ngoi.clone().lerp(g0, u); q.y += Math.sin(Math.PI * u) * 0.5; dd('my', '!chay', w, ph(i + k), q.x, q.y, q.z, Math.atan2(px * sd, pz * sd), 1, id_); return; }
        const a = Math.atan2(px * sd, pz * sd) + (bam(i, k, 3) - 0.5) * 1.5, Dm = 4 + bam(i, k, 4) * 10, d = Math.min((w - t0 - 0.5) * TOC_CHAY, Dm), q = V3(g0.x + Math.sin(a) * d, 0, g0.z + Math.cos(a) * d); q.y = hG(q.x, q.z);
        if (d < Dm) dd('my', '!chay', w, ph(i + k), q.x, q.y, q.z, a, 1, id_);
        else dd('my', (i + k) % 3 === 0 ? '!nam' : (i + k) % 3 === 1 ? '!ban' : '!quy', w, ph(i + k), q.x, q.y, q.z, huongTo(q, dich), 1, id_); }); });
    if (id === 'C09') { const tDanh = ST('C09-08').t0, tXP = ST('C09-10').t0, danh = w > tDanh - 0.5; { const c = BL.cum.reduce((m, p) => m.add(p), V3(0, 0, 0)).multiplyScalar(1 / BL.cum.length); tanLoan(XP.bl.filter((_, i) => i !== 0 || w < ST('C09-09').t0 + 0.4), ST('C09-09').t0 + 0.8, w, 4900, c); }
      BL.cum.forEach((p, k) => nhom('qgp', p, [[0, 0, danh ? '!ban' : '!quy', huongTo(p, diemS(Q4, sBL - 160 + k * 30))], [1.4, 0.6, danh ? '!quy' : '!quy', huongTo(p, diemS(Q4, sBL))], [-1.3, 0.7, danh ? '!ban' : 'dung', huongTo(p, diemS(Q4, sBL))], [0.4, -1.6, danh ? '!nap' : '!quy', huongTo(p, diemS(Q4, sBL))]], w, 0, 0, 9200 + k * 4));
      if (sh.startsWith('C09-04')) { const p = BL.cum[2]; dd('qgp', 'dung', w, 0.1, p.x - 1.8, hG(p.x - 1.8, p.z + 1), p.z + 1, huongTo(p, diemS(Q4, sBL)), 1, 9190); }
      if (w > tXP) BL.cum.slice(1, 4).forEach((p, g) => { const q = ben(Q4, sBL - 100 + g * 50, BL.sd * 9); xungPhong('qgp', p.clone().lerp(q, 0.1), q, tXP + g * 1.3, w, 8, 9300 + g * 8, diemS(Q4, sBL - 100 + g * 50), 16); }); }
    // ---- HỒI 11: lính Pháp rút trên Đường số 3, du kích đánh chặn từ sườn; Đèo Giàng; cáng thương; bộ đội về căn cứ
    if (id === 'C11') { const tDG = ST('C11-10').t0; { const c = D3.cum.reduce((m, p) => m.add(p), V3(0, 0, 0)).multiplyScalar(1 / D3.cum.length); tanLoan(XP.dg.filter((_, i) => i || w < tDG + 1), tDG + 1.2, w, 4950, c); }
      if (w < tDG - 6) { const s0 = sDG + 300 - (w - T0) * TOC_DI; theoQn('my', Q3, s0, 26, 3, 'di', w, 9500, 1.3); TPH.ct = diemS(Q3, s0); }
      const danh = w > ST('C11-04').t0 - 1; D3.cum.forEach((p, k) => nhom(k % 2 ? 'dan' : 'qgp', p, [[0, 0, danh && k % 2 === 0 ? '!ban' : '!quy', huongTo(p, diemS(Q3, sDG))], [1.4, 0.6, danh ? '!quy' : 'dung', huongTo(p, diemS(Q3, sDG))]], w, 0, 0, 9550 + k * 2));
    }
  });

  // ================================================================== CẬP NHẬT MỖI KHUNG
  KS.cap = (t, dt) => { try {
    const w = TW(t), scn = sceneAt(t), shot = shotAt(t), cp = camera.position; nDen = 0; for (const l of DEN) l.intensity = 0;
    for (const V of VUNG) { const d = Math.hypot(cp.x - V.cx, cp.z - V.cz), gan = d < 9000 + V.R; V.mesh.visible = gan; V.meshXa.visible = !gan; }
    for (const Q of [LDH, LKL]) if (Q.mat) Q.mat.visible = Math.hypot(cp.x - Q.P[0][0], cp.z - Q.P[0][1]) < 30000;
    xeCap(w); RUNG.cap(t); NHA.cap(); BAOP.cap();
    tiaCap(w); noVe(w, cp);
    { const cao_ = cp.y - hG(cp.x, cp.z); for (const x of MT) { const on = appMode !== 'explore' && t >= x.t0 && t < x.t1 && cao_ > x.cao; muiTenLienDat(x.m, on, on ? sstep(x.t0, x.t0 + 2.2, t) : 0); } }
    /* máy bay trúng đạn: khói đen kéo dài, lửa ở cánh; chỗ rơi: lửa, cột khói */
    if (w > RB.T() && w < RB.tR && RB.X.o && RB.X.o.visible) { const p = RB.X.o.position; for (let j = 0; j < 8; j++) { const u = j / 8, q = RB.p(w - u * 2.5); dom(false, 0x2a2622, q.x + 4, q.y + u * 6, q.z, 4 + u * 14, 0.6 * (1 - u)); } dom(true, 0xff8a3a, p.x + 4, p.y, p.z, 3.5, 0.9); }
    if (w > RB.tR && w < RB.tR + 90 && cp.distanceTo(RB.cho) < 9000) { const c = RB.cho, a = w - RB.tR; if (a < 1.5) { dom(true, 0xffb060, c.x, c.y + 6, c.z, 30 + a * 40, 0.95 * (1 - a / 1.5)); denNo(c.clone().add(V3(0, 8, 0)), 90, 1.4); }
      for (let j = 0; j < 6; j++) { const u = (w * 0.12 + j / 6) % 1; dom(false, 0x2b2824, c.x + u * 40, c.y + 10 + u * 160, c.z - u * 20, 14 + u * 50, 0.5 * (1 - u)); if (j < 2) dom(true, 0xff7a2a, c.x, c.y + 3 + u * 5, c.z, 8 - u * 5, 0.7 * (1 - u)); } }
    /* khói thuốc súng phủ mặt sông sau loạt pháo (Hồi 8, 10) */
    for (const [Q, s0, hoi] of [[LDH, sDH, 'C08'], [LKL, sKL, 'C10']]) if (scn.id === hoi && w > ST(hoi === 'C08' ? 'C08-05' : 'C10-05').t0 - 2) { for (let j = 0; j < 6; j++) { const u = (w * 0.05 + j / 6) % 1, q = diemS(Q, s0 + 300 - j * 90); dom(false, 0xb8b2a6, q.x + u * 60, Q.wyS(s0) + 4 + u * 30, q.z - u * 30, 30 + u * 70, 0.32 * (1 - u)); } }
    coBay(t); ovCap(t, shot); domXong();
  } catch (e) { if (!KS.loi) { KS.loi = 1; console.error('dàn cảnh Việt Bắc 1947', e); } } };

@@CHEP:2372-2372@@
  /* vệt đạn: ta xanh lục, Pháp đỏ cam */
  { const pt = (p, dy = 1.1) => V3(p.x, hG(p.x, p.z) + dy, p.z);
    const bkTa = BK.cum.map((p) => pt(p)), bkDich = vongQuanh(BK.tap, 30, 8); TIA.nguon.push((w) => (w > ST('C04-08').t0 && w < ST('C04-05').t0 ? [bkTa, bkDich, 0.6] : null));
    TIA.nguon.push((w) => { if (!(w > RB.T() - 6 && w < RB.T() + 2.5)) return null; const p = RB.p(w); return [RB.sung.filter((X) => X.o).map((X) => X.o.position.clone().add(V3(0, 1.3, 0))), [p, p.clone().add(V3(10, 0, 4)), p.clone().add(V3(-12, 3, -6))], 1]; });
    const d3 = D3.cum.map((p) => pt(p)), d3d = (w) => [0, 1, 2, 3].map((k) => pt(ben(Q3, sDG - 100 - k * 20, -D3.sd * 3)));
    TIA.nguon.push((w) => (w > ST('C07-09').t0 && w < H('C07').t1 ? [d3, d3d(w), 0.65] : null));
    TIA.nguon.push((w) => (w > ST('C11-04').t0 && w < H('C11').t1 && (w < ST('C11-05').t0) ? [d3, d3d(w), 0.65] : null));
    const bl = BL.cum.map((p) => pt(p)), bld = [0, 1, 2, 3, 4].map((k) => pt(ben(Q4, sBL - 130 + k * 30, -BL.sd * 4)));
    TIA.nguon.push((w) => (w > ST('C09-08').t0 && w < H('C09').t1 - 3 ? [bl, bld, ST('C09-11').t0 < w ? 0.55 : 0.85] : null));
    for (const [Q, s0, hoi, L] of [[LDH, sDH, 'C08', TAU.dh], [LKL, sKL, 'C10', TAU.kl]]) { const ta = [pt(bo(Q, s0 + 260, 128)), pt(bo(Q, s0 + 230, 125)), pt(bo(Q, s0 + 290, 130))];
      TIA.nguon.push((w) => { if (!(trong(w, hoi) && w > ST(hoi === 'C08' ? 'C08-10' : 'C10-05').t0)) return null; const tau = L.filter((X) => X.o && X.o.visible).map((X) => X.o.position.clone().add(V3(0, 2, 0))); return tau.length ? [ta, tau, w > ST(hoi === 'C08' ? 'C08-12' : 'C10-09').t0 ? 0.55 : 0.9] : null; }); } }
  /* tàu Pháp bắn trả (pháo boong) — đạn rơi quanh bờ */
  for (const [L, Q, s0, hoi, t0f] of [[TAU.dh, LDH, sDH, 'C08', () => ST('C08-12').t0], [TAU.kl, LKL, sKL, 'C10', () => ST('C10-09').t0]]) { const W = []; for (let w = t0f(); w < H(hoi).t1 - 2; w += 3.1) W.push(w); [L[0], L[2]].forEach((X, k) => { if (!X) return; lichBan(X, W.map((b) => b + k * 1.4), (b) => { const p = bo(Q, s0 + (bam(b, k, 1) - 0.5) * 400, 120 + bam(b, k, 2) * 160); return p; }); }); }
  /* bộ đội tập kích (Đường số 3), lựu đạn, mìn đầu xe (Bông Lau, Đèo Giàng) */
  for (let k = 0; k < 10; k++) { const s = sDG - 100 - (k % 5) * 16, q = ben(Q3, s, -D3.sd * 3 + (bam(k, 7, 1) - 0.5) * 10); q.y = hG(q.x, q.z); no(ST('C07-09').t0 + 0.6 + k * 1.3, q, 6); }
  const datD = (Q, s) => { const q = ben(Q, s, 0); q.y = hG(q.x, q.z); return q; };
  no(ST('C09-09').t0 + 0.4, datD(Q4, sBL - 160), 14); no(ST('C09-05').t0 + 0.6, datD(Q4, sBL + 20), 12);
  for (let k = 0; k < 12; k++) { const s = sBL - 150 + (k % 6) * 30, q = ben(Q4, s, (bam(k, 9, 1) - 0.5) * 14); q.y = hG(q.x, q.z); no(ST('C09-08').t0 + 0.8 + k * 1.6, q, 6); }
  no(ST('C11-10').t0 + 1, datD(Q3, sDG - 120), 14);
  for (let k = 0; k < 8; k++) { const s = sDG - 90 + (k % 4) * 30, q = ben(Q3, s, (bam(k, 11, 1) - 0.5) * 14); q.y = hG(q.x, q.z); no(ST('C11-10').t0 + 2 + k * 1.4, q, 6); }
  for (let k = 0; k < 8; k++) { const q = BK.tap.clone().add(V3((bam(k, 4, 1) - 0.5) * 60, 0, (bam(k, 4, 2) - 0.5) * 60)); q.y = hG(q.x, q.z); no(ST('C04-08').t0 + 1 + k * 1.7, q, 4); }

  // ================================================================== MŨI TÊN (trắng, hướng MINH HOẠ, một khối liền) — cỡ theo nền 184 km
  { const CAO = 1500, RR = 600, BC = 700, mtTB = (id, L, cao = CAO, r = RR, d = 0.3) => { const a = ST(id); if (a.t0 > 1e8) return; L.forEach((pts, i) => mtDat(pts, a.t0 + d + i * 0.35, a.t1, cao, r, BC)); };
    const ll_ = (L) => L.map(([la, lo]) => ll(la, lo));
    const DU_ = ll_([[21.60, 106.12], [21.90, 106.00], [22.14, 105.84]]), RC4_ = ll_([[22.26, 106.48], [22.43, 106.43], [22.66, 106.26], [22.55, 106.05], [22.30, 105.92], [22.20, 105.86]]),
      LO_ = ll_([[21.58, 105.24], [21.64, 105.19], [21.82, 105.22], [21.90, 105.19], [22.14, 105.27], [22.16, 105.55]]);
    mtTB('C01-11', [DU_, RC4_, LO_]); mtTB('C02-01', [RC4_, LO_]); mtTB('C02-08', [DU_, RC4_, LO_]); mtTB('C03-01', [DU_, RC4_, LO_]); mtTB('C03-09', [DU_, RC4_, LO_]); mtTB('C03-06', [RC4_.slice(0, 4), LO_.slice(0, 4)]);
    mtTB('C05-07', [RC4_, LO_]); mtTB('C05-06', [RC4_, LO_, DU_]);
    const TA = (L) => ll_(L); mtTB('C06-01', [TA([[21.80, 105.40], [21.70, 105.22]]), TA([[22.10, 106.20], [22.32, 106.42]]), TA([[22.00, 105.60], [22.20, 105.86]])], 1400, 500); mtTB('C06-08', [TA([[21.80, 105.40], [21.70, 105.22]]), TA([[22.10, 106.20], [22.32, 106.42]]), TA([[22.00, 105.60], [22.20, 105.86]])], 1400, 500);
    mtTB('C11-01', [ll_([[22.15, 105.84], [22.40, 106.00], [22.66, 106.26], [22.43, 106.43]]), ll_([[22.16, 105.55], [22.14, 105.27], [21.90, 105.19], [21.64, 105.19]]), ll_([[22.20, 105.88], [21.95, 105.80], [21.70, 105.90]])]);
    mtTB('C11-06', [ll_([[22.15, 105.84], [22.40, 106.00], [22.66, 106.26], [22.43, 106.43]]), ll_([[22.16, 105.55], [22.14, 105.27], [21.90, 105.19], [21.64, 105.19]]), ll_([[22.20, 105.88], [21.95, 105.80], [21.70, 105.90]])]);
    mtTB('C11-12', [ll_([[22.16, 105.55], [22.14, 105.27], [21.90, 105.19], [21.64, 105.19]]), ll_([[22.20, 105.88], [21.95, 105.80], [21.70, 105.90]])]);
    mtTB('C09-06', [[xyz(BL.cum[2]), xyz(ben(Q4, sBL - 60, BL.sd * 10))]], 140, 40, 0.3);
    mtTB('C08-05', PDH.map((X) => [xyz(X.c), xyz(diemS(LDH, sDH + 40))]), 120, 35);
    mtTB('C10-05', PKL.map((X) => [xyz(X.c), xyz(diemS(LKL, sKL + 40))]), 120, 35); }

  // ================================================================== LỚP PHỦ CHỮ (tựa đề, thẻ số liệu — theo tổng kết phía Việt Nam)
@@CHEP:2405-2421@@
  const tdMo = the('td', '<b>VIỆT BẮC THU – ĐÔNG 1947</b><i>Mồ chôn giặc Pháp · Không gian lịch sử · Học Lịch Sử</i>'), tdKet = the('td', '<b>CHIẾN DỊCH VIỆT BẮC THU – ĐÔNG 1947</b><i>Bắc Kạn · sông Lô · Đường số 4 · Đường số 3 — 7/10 – 20/12/1947</i>');
  const tk = the('tk', '<h4>Chiến dịch Việt Bắc 7/10 – 20/12/1947 · theo tổng kết phía Việt Nam</h4><p>Loại khỏi vòng chiến đấu <b>hơn 7.200</b> quân đối phương</p><p>Bắn rơi <b>18</b> máy bay, bắn chìm, bắn cháy <b>54</b> tàu, ca nô</p><p>Phá huỷ <b>255</b> xe quân sự</p><small>Cơ quan đầu não kháng chiến được bảo toàn; chiến lược "đánh nhanh, thắng nhanh" của Pháp thất bại. Nguồn: sources.json (S01, S07).</small>');
  const ovCap = (t, shot) => { const f = appMode === 'film', g = shot.goc || shot.id;
    tdMo.classList.toggle('on', f && t > 5.0 && t < M('C01', 2) - 0.3); tdKet.classList.toggle('on', f && sceneAt(t).id === 'C12' && t > M('C12', 8) - 0.3 && t < H('C12').t1 - 0.5);
    tk.classList.toggle('on', f && sceneAt(t).id === 'C12' && t > ST('C12-05').t0 && t < ST('C12-08').t0 + 1); };

  // ================================================================== GHIM tên khí tài, địa danh, tướng lĩnh hai bên
  GHIM_SAU.push(() => { const gx = (ten, get, dy, xa, cls = 'hero ly') => { const L = addLabel(ten, 0, 0, cls, { grp: 'hero', maxDist: xa }); L.dyn = () => { try { return get(); } catch (e) { return null; } }; L.dy = dy; return L; };
    const kt = (L, ten, dich = false, xa = 1500) => gx(ten, () => { const X = L.find((X) => X.o && X.o.visible); return X ? X.o.position : null; }, 5, xa, dich ? 'hero ly dich' : 'hero ly');
    kt(DU.PL, 'Máy bay vận tải Pháp chở lính dù (mẫu C-47 MINH HOẠ; năm 1947 chủ yếu là Ju 52 / AAC.1)', true, 4000); kt([RB.X], 'Máy bay Pháp trúng đạn, rơi ở Cao Bằng 9/10/1947 (MINH HOẠ)', true, 4000);
    kt(RB.sung, 'Súng máy phòng không 12,7 mm — quân ta (loại súng MINH HOẠ)', false, 900);
    kt([TAU.dh[0], TAU.dh[2]], 'Tàu chiến Pháp ngược sông Lô (MINH HOẠ hình dáng)', true, 2500); kt([TAU.kl[0], TAU.kl[2]], 'Tàu chiến Pháp (MINH HOẠ hình dáng)', true, 2500);
    kt([...TAU.dh.slice(1), ...TAU.kl.slice(1)].filter((X) => X.ma === 'lcvp'), 'Ca nô đổ bộ LCVP', true, 1200);
    kt([...PDH, ...PKL], 'Sơn pháo 75 mm — trận địa ven sông (MINH HOẠ chỗ đặt)', false, 1600); kt(XP.bl, 'Đoàn xe GMC, Jeep quân Pháp', true, 1600); kt(XP.dg, 'Đoàn xe Pháp rút qua Đèo Giàng', true, 1600);
    for (const L of [gx('Sở chỉ huy — ATK Định Hóa (MINH HOẠ vị trí)', () => P.atk, 6, 3000), gx('Bãi nhảy dù Bắc Kạn (MINH HOẠ)', () => P.baiDu, 10, 4000), gx('Đồi súng phòng không (ước lượng)', () => P.caoXa, 8, 3000),
      gx('Đồn Pháp ở Cao Bằng (bố trí MINH HOẠ)', () => DON.c, 10, 3000), gx('Bốt Pháp trên Đường số 3 (MINH HOẠ)', () => D3.bot, 8, 2000), gx('Cầu bị phá (MINH HOẠ)', () => D3.cau, 6, 1500)]) L.show = () => appMode !== 'film' || /Đại toàn|Toàn/.test(shotAt(T).size || '');
    { const c = P.atk, HOP = new Set(['C01', 'C02', 'C03', 'C05', 'C06', 'C11']);
      for (const [dx, dz, ten] of [[-1.7, 0.3, 'Võ Nguyên Giáp — Tổng Chỉ huy Quân đội quốc gia (MINH HOẠ hình dáng)'], [1.8, 0.4, 'Hoàng Văn Thái — Tổng Tham mưu trưởng']]) {
        const L = gx(ten, () => V3(c.x + dx, hG(c.x + dx, c.z + dz) + 1.9, c.z + dz), 0.3, 260, dx < 0 ? 'hero ly ten-tuong' : 'hero ly'); L.show = () => HOP.has(sceneAt(T).id); } }
    { const c = BP.c, HOP = new Set(['C01', 'C02', 'C05']);
      for (const [dx, dz, ten] of [[-1.6, 0.2, 'Tướng Valluy — Tổng chỉ huy quân Pháp ở Đông Dương (MINH HOẠ hình dáng, vị trí)'], [1.6, 0.3, 'Tướng Salan — chỉ huy cuộc hành binh Léa (MINH HOẠ hình dáng, vị trí)']]) {
        const L = gx(ten, () => V3(c.x + dx, hG(c.x + dx, c.z + dz) + 2.1, c.z + dz), 0.3, 260, 'hero ly dich'); L.show = () => HOP.has(sceneAt(T).id); } }
    { const L = gx('Lính dù Pháp hành quân vào thị xã Bắc Kạn', () => (TPH.ct ? V3(TPH.ct.x, hG(TPH.ct.x, TPH.ct.z) + 2.3, TPH.ct.z) : null), 0.3, 900, 'hero ly dich'); L.show = () => !!TPH.ct; }
    const NHO = new Set(['bkRung', 'baiDu', 'caoXa', 'atk']);
    for (const [k, A] of anchors) if (A.label) { A.label.maxDist = NHO.has(k) ? 9000 : 9e5; A.label.show = () => appMode !== 'film' || /Đại toàn|Toàn/.test(shotAt(T).size || ''); } });
  // ================================================================== BẦU TRỜI theo hồi (đầu thu – đông vùng núi Việt Bắc — MINH HOẠ)
@@CHEP:2457-2464@@
  SKYKEYS.length = 0;
  SKYKEYS.push([0, 'Sương sớm', 0.01], [M('C01', 3), 'Thu sáng', 5], [H('C02').t0, 'Thu trưa', 0.01], [H('C03').t0, 'Rạng đông', 0.01], [M('C03', 2), 'Sương sớm', 3], [M('C03', 4), 'Thu sáng', 4],
    [H('C04').t0, 'Thu sáng', 0.01], [M('C04', 5), 'Khói súng', 4], [H('C05').t0, 'Thu trưa', 0.01], [H('C06').t0, 'Thu sáng', 0.01], [H('C07').t0, 'Sương sớm', 0.01], [M('C07', 3), 'Thu sáng', 4], [M('C07', 6), 'Khói súng', 4],
    [H('C08').t0, 'Thu sáng', 0.01], [M('C08', 4), 'Khói súng', 5], [H('C09').t0, 'Thu trưa', 0.01], [M('C09', 3), 'Khói súng', 5], [H('C10').t0, 'Sương sớm', 0.01], [M('C10', 3), 'Khói súng', 5],
    [H('C11').t0, 'Thu trưa', 0.01], [M('C11', 7), 'Chiều thu', 4], [H('C12').t0, 'Sương sớm', 0.01], [M('C12', 1), 'Thu sáng', 6], [M('C12', 8), 'Chiều thu', 6]);
  SKYKEYS.sort((a, b) => a[0] - b[0]);
  KS.dem = (t) => { let k = SKYKEYS[0]; for (const x of SKYKEYS) if (t >= x[0]) k = x; return k[1] === 'Đêm'; };

  // ================================================================== MÁY QUAY — mỗi cú có chủ thể; máy cao, trôi chậm (không giật); cú 'Cxx-yy.k' lấy kho trung – cận của hồi
@@CHEP:2476-2503@@
  const mid = (a, b, k = 0.5) => a.clone().lerp(b, k);
  const goc = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  const vaoNhom = (q, tu_, d, h, fov = 46) => tuGoc(q, goc(q, tu_), d, h, fov, 1.2, 0.12);
  const tu = (w0, f) => (u, t) => (TW(t) < w0() ? null : f(u, t));
  const O = V3(0, 0, 0);
  /* bay ngang qua địa hình: máy đi từ A tới B ở độ cao cố định (trên đỉnh cao nhất dọc đường + cao), nhìn về phía trước — mượt, không bám địa hình */
  const bayQua = (A, B_, cao, nhinXa = 1.2, fov = 50) => { let ym = -1e9; for (let k = 0; k <= 20; k++) { const p = A.clone().lerp(B_, k / 20); for (const [dx, dz] of [[0, 0], [400, 0], [-400, 0], [0, 400], [0, -400]]) ym = Math.max(ym, hG(p.x + dx, p.z + dz)); }
    return (u) => { const p = A.clone().lerp(B_, u); p.y = ym + cao; const l = A.clone().lerp(B_, u + nhinXa * 0.3 + 0.3); l.y = hG(l.x, l.z) + cao * 0.15; return [p, l, fov]; }; };
  const baiDuC = P.baiDu, bk = P.backan, atk = P.atk, cb = P.caoXa;
  const qL = (Q, s) => { const q = diemS(Q, s); return V3(q.x, Q.wyS(s), q.z); };
  const tauC = (L, i, k) => { const [a, b, c] = [[60, 40, 14], [-55, 34, 11], [32, -48, 18]][k % 3]; return theoTau(L, i, a, b, c, 46); };   /* máy tàu: đứng ngoài thân tàu, cao trên mặt nước (không đặt trong boong) */
  const theoTau = (L, i, lui, ngang, h, fov = 46) => (u, t) => { const X = L[i]; if (!X || !X.o || !X.o.visible || !X.r) return null; const p = X.o.position, y = X.r.yaw, f = V3(Math.sin(y), 0, Math.cos(y)), sd = V3(f.z, 0, -f.x);
    return [V3(p.x - f.x * lui + sd.x * ngang, Math.max(p.y + h, hG(p.x - f.x * lui + sd.x * ngang, p.z - f.z * lui + sd.z * ngang) + 2), p.z - f.z * lui + sd.z * ngang), p.clone().addScaledVector(f, 20).add(V3(0, 2, 0)), fov]; };
  /* VB47 V0.2 (anh Thắng 06/12: không cận mặt cả đoàn quân — người giống nhau, chi tiết không cao): máy trung, cao, bay vòng quanh đầu đoàn */
  const quanhDoan = (Q, sF, r, h, a0, a1, fov = 46) => (u, t) => { const s = sF(TW(t)); if (s === null) return null; const q = diemS(Q, Math.max(0, s - 12)), y = huongS(Q, Math.max(0, s - 12)), a = y + a0 + (a1 - a0) * u, c = V3(q.x, hG(q.x, q.z) + 1.2, q.z);
    return [cao(V3(q.x + Math.sin(a) * r, 0, q.z + Math.cos(a) * r), h), c, fov]; };
  const theoMB = (X, lx, ly, lz, tx, ty, tz, fov = 46, l2) => vat(() => (typeof X === 'function' ? X() : X), lx, ly, lz, tx, ty, tz, fov, l2);
  const mbNhin = () => DU.PL.find((X) => X.o && (X.o.visible || X.o.userData.xa)) || DU.PL[2];
  const duNhin = (w) => { let c = V3(0, 0, 0), n = 0; for (const L of DU.L) if (w > L.te + 2 && w < L.tl) { c.add(DU.o(L, w)); n++; } return n ? c.divideScalar(n) : null; };
  const nhinDu = (d, h, a) => (u, t) => { const w = TW(t), c = duNhin(w) || baiDuC.clone().setY(baiDuC.y + 60); const p = V3(c.x + Math.sin(a + u * 0.15) * d, 0, c.z + Math.cos(a + u * 0.15) * d); p.y = Math.max(hG(p.x, p.z) + 20, c.y + h); return [p, c, 46]; };
  // ---- Hồi 1: giữa mây núi Việt Bắc
  { const f = bayQua(LL(21.95, 105.55, 0), LL(22.10, 105.80, 0), 900, 1.2, 52); C['C01-01'] = (u, t) => f(clamp(t / 14, 0, 1)); }
  C['C01-07'] = theoHang(MON, (w) => Math.min(MON.L - 4, (w - H('C01').t0) * TOC_DI + 120), 26, 12, 9, 6, 46);
  C['C01-02'] = (u) => { const s = LDH.L * 0.2 + u * 400, q = qL(LDH, s), y = huongS(LDH, s); return [cao(q.clone().add(V3(Math.cos(y) * 300, 0, -Math.sin(y) * 300)), 260), qL(LDH, s + 900), 50]; };
  C['C01-08'] = quanh(bk, 9000, 3200, 0.4, 0.55, 46);
  C['C01-03'] = quanhDoan(MON, (w) => Math.min(MON.L - 8, (w - H('C01').t0) * TOC_DI + 260), 22, 9, 0.5, 1.0);
  C['C01-04'] = theoHang(MON, (w) => Math.min(MON.L - 4, (w - H('C01').t0) * TOC_DI + 120), 22, -12, 8, 6, 46);
  C['C01-09'] = quanh(atk, 7000, 3400, 1.0, 1.2, 46);
  C['C01-10'] = (u) => { const c = DON.c; return [cao(c.clone().add(V3(-60 + u * 10, 0, 55)), 16), c.clone().setY(c.y + 6), 46]; };
  C['C01-11'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 0.3, 0.38, 44);
  C['C01-05'] = ban(SCH.ban.position);
  C['C01-12'] = vaoNhom(BK.cum[0], BK.tap, 20, 4);
  C['C01-06'] = banXa(SCH.ban.position);
  // ---- Hồi 2: tham vọng kết thúc sớm
  C['C02-07'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 0.6, 0.68, 44);
  C['C02-01'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 0.8, 0.86, 44);
  C['C02-02'] = (u) => { const b = TAU.ben, y = huongTo(b, diemS(LDH, LDH.L - 160)), a = y + 2.2 - u * 0.4; return [cao(b.clone().add(V3(Math.sin(a) * 34, 0, Math.cos(a) * 34)), 12), b.clone().add(V3(Math.sin(y) * 12, 0, Math.cos(y) * 12)).setY(b.y), 46]; };   /* bến: trung trên cao thấy cả lính, cầu tàu, xuồng */
  C['C02-04'] = (u) => { const c = BP.c; return [cao(c.clone().add(V3(4.6 - u * 0.8, 0, 3.4)), 2.2), c.clone().setY(c.y + 1.0), 46]; };
  C['C02-05'] = theoTau(TAU.dh, 0, 120, 60, 40, 46);
  C['C02-03'] = canXe(() => XP.bl[2], 4);
  C['C02-08'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 1.0, 1.08, 44);
  C['C02-09'] = (u) => { const c = SCH.ban.position; return [V3(c.x + 7.8 - u * 1.2, c.y + 1.75, c.z - 6.4), V3(c.x, c.y + 1.1, c.z), 46]; };
  C['C02-06'] = theoHang(MON, (w) => Math.min(MON.L - 8, (w - H('C02').t0) * TOC_DI + 260), 26, 12, 7, 6, 46);
  C['C02-10'] = tuGoc(P.kho, 2.4, 40, 14, 46);
  C['C02-11'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 1.2, 1.3, 44);
  // ---- Hồi 3: hai gọng kìm, một mũi dù
  C['C03-07'] = (u) => [cao(baiDuC.clone().add(V3(-2400 + u * 300, 0, 2200)), 700), bk.clone().setY(bk.y + 40), 50];
  C['C03-01'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 1.5, 1.58, 44);
  C['C03-02'] = theoMB(mbNhin, 9, 4, 3, 0, 1.5, -2, 44);
  C['C03-03'] = (u, t) => { const X = mbNhin(); if (!X.o) return null; const p = X.o.position; return [cao(p.clone().add(V3(-DU.d.x * 400 + DU.d.z * 300, 0, -DU.d.z * 400 - DU.d.x * 300)), 200).setY(Math.max(p.y - 40, hG(p.x, p.z) + 60)), p, 44]; };
  C['C03-05'] = theoHang(Q4, (w) => sBL + 900 - (w - H('C03').t0) * 6 + 2 * 30, 30, 18, 12, -8, 46, true);
  C['C03-04'] = vat(() => TAU.dh[0], 16, 8, 20, 0, 2, 2, 46, [14, 7, 12]);
  C['C03-08'] = theoTau(TAU.dh, 2, 260, -140, 90, 46);
  C['C03-06'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 1.7, 1.76, 44);
  C['C03-09'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 1.82, 1.9, 44);
  C['C03-10'] = (u) => { const s = LKL.L * 0.3 + u * 300, q = qL(LKL, s), y = huongS(LKL, s); return [cao(q.clone().add(V3(Math.cos(y) * 260, 0, -Math.sin(y) * 260)), 220), qL(LKL, s + 700), 50]; };
  C['C03-11'] = ban(SCH.ban.position);
  // ---- Hồi 4: quân dù xuống Bắc Kạn
  C['C04-01'] = (u, t) => { const X = mbNhin(); if (!X.o) return null; const p = X.o.position; return [p.clone().add(V3(-DU.d.x * 140 + DU.d.z * 60, 25, -DU.d.z * 140 - DU.d.x * 60)), baiDuC.clone().setY(baiDuC.y + 20), 50]; };
  C['C04-02'] = (u, t) => { const w = TW(t), L = DU.L.find((L) => w > L.te + 3 && w < L.tl - 6) || DU.L[30]; const p = DU.o(L, w); return [p.clone().add(V3(9, -3, 9)), p.clone().add(V3(0, 4, 0)), 46]; };
  C['C04-03'] = nhinDu(420, 60, 2.0);
  C['C04-04'] = (u) => { const L = DU.L[3], g = DU.o(L, L.tl); g.y = hG(g.x, g.z); return [cao(g.clone().add(V3(-24 + u * 4, 0, 18)), 7), g.clone().setY(g.y + 1), 50]; };   /* lính dù vừa chạm đất, gấp dù quanh chỗ rơi */
  C['C04-07'] = theoHang(BK.vao, (w) => Math.min(BK.vao.L - 2, Math.max(0, w - ST('C04-07').t0 + 2) * TOC_DI + 96), 14, 9, 4, 5, 46);
  C['C04-08'] = quaVai(BK.cum[2], BK.tap, 2.4, 1.6, 48);
  C['C04-09'] = vaoNhom(BK.cum[3], BK.tap, 16, 3.5);
  C['C04-05'] = theoHang(BK.rut, (w) => Math.min(BK.rut.L - 4, Math.max(0, w - ST('C04-05').t0 + 2) * TOC_DI + 40), 20, -11, 8, 6, 46);
  C['C04-06'] = theoHang(BK.rut, (w) => Math.min(BK.rut.L - 2, Math.max(0, w - ST('C04-06').t0 + 2) * TOC_DI + 70), 20, 12, 8, 4, 46);
  C['C04-10'] = quanhDoan(BK.rut, (w) => Math.min(BK.rut.L - 2, Math.max(0, w - ST('C04-06').t0 + 2) * TOC_DI + 70), 22, 9, -0.6, -0.1);
  C['C04-11'] = theoHang(BK.rut, (w) => BK.rut.L * (0.3 + clamp((w - ST('C04-11').t0) * TOC_CHAY / 300, 0, 1) * 0.6), 18, 10, 7, 5, 46);
  // ---- Hồi 5: đòn đánh trúng bí mật
  C['C05-01'] = (u) => [cao(cb.clone().add(V3(-16 + u * 3, 0, 12)), 4), cb.clone().setY(cb.y + 1.2), 46];
  C['C05-02'] = canPhao(RB.sung[0], 0);
  C['C05-03'] = (u, t) => { const w = TW(t), p = RB.p(Math.min(w, RB.tR)); return [cao(cb.clone().add(V3(10, 0, 8)), 3), p, 40]; };
  C['C05-04'] = ban(BP.c);
  C['C05-05'] = (u) => { const c = SCH.ban.position; return [cao(c.clone().add(V3(-4.6, 0, 2.6 - u * 0.6)), 1.75), c.clone().setY(c.y + 1.3).add(V3(-1.2, 0, 0.2)), 44]; };
  C['C05-07'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 2.1, 2.18, 44);
  C['C05-06'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 2.25, 2.32, 44);
  C['C05-08'] = vaoNhom(D3.cum[2], diemS(Q3, sDG), 22, 5);
  C['C05-09'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 2.4, 2.5, 44);
  // ---- Hồi 6: thế trận phản công của toàn dân
  C['C06-07'] = (u) => { const c = SCH.ban.position; return [V3(c.x - 6.8 + u * 1.2, c.y + 1.85, c.z + 6), V3(c.x, c.y + 1.1, c.z), 46]; };
  C['C06-01'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 2.6, 2.66, 44);
  C['C06-08'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 2.7, 2.78, 44);
  C['C06-02'] = (u) => { const c = P.baiQuan, y = huongTo(c, atk) + 0.5 - u * 0.4; return [cao(c.clone().add(V3(Math.sin(y) * 24, 0, Math.cos(y) * 24)), 9), c.clone().setY(c.y + 1.0), 44]; };   /* trung trên cao, lia chậm (không cận mặt hàng quân giống nhau) */
  C['C06-03'] = theoHang(BK.rut, (w) => Math.min(BK.rut.L - 2, (w - H('C06').t0) * TOC_DI + 30), 20, 10, 7, 5, 46);
  C['C06-09'] = tuGoc(D3.cau, 0.9, 22, 6, 46);
  C['C06-04'] = quanhDoan(MON, (w) => Math.min(MON.L - 8, (w - H('C06').t0) * TOC_DI + 260), 20, 8, 2.2, 2.8);
  C['C06-05'] = tuGoc(P.quany, 3.4, 15, 3, 46);
  C['C06-10'] = theoTau(TAU.dh, 0, 160, 90, 60, 46);
  C['C06-11'] = theoHang(MON, (w) => Math.min(MON.L - 4, (w - H('C06').t0) * TOC_DI + 120), 22, -10, 8, 6, 46);
  C['C06-06'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 2.85, 2.9, 44);
  C['C06-12'] = (u) => { const b = bo(LKL, sKL, 90); return [cao(b.clone().add(V3(0, 0, 0)), 30), qL(LKL, sKL - 200 + u * 100), 46]; };
  // ---- Hồi 7: Đường số 3
  const sF7 = (w) => sDG - 130 + (Math.min(w, ST('C07-08').t0) - H('C07').t0) * TOC_DI;
  C['C07-01'] = (u) => { const s = sDG - 900 + u * 500, q = qpt(Q3, s), y = huongS(Q3, s); return [cao(q.clone().add(V3(Math.cos(y) * -180, 0, Math.sin(y) * 180)), 140), qpt(Q3, s + 500).add(V3(0, 10, 0)), 50]; };
  C['C07-02'] = (u) => { const c = D3.bot; return [cao(c.clone().add(V3(-12 + u * 2, 0, 9)), 3), c.clone().setY(c.y + 1.5), 46]; };
  C['C07-07'] = theoHang(Q3, sF7, 18, 10, 5, 4, 46);
  C['C07-03'] = (u, t) => { const p = D3.cum[4]; return [cao(p.clone().add(V3(14, 0, -10)), 4), p.clone().setY(p.y + 1), 46]; };
  C['C07-04'] = (u) => { const p = D3.cum[2]; return quaVai(V3(p.x + 2.4, p.y, p.z + 1.2), diemS(Q3, sDG - 200), 1.6, 1.7, 40)(u); };
  C['C07-05'] = (u) => { const q = qpt(Q3, sDG), p = ben(Q3, sDG, D3.sd * 140); return [cao(p, 60), q, 46]; };
  C['C07-08'] = theoHang(Q3, sF7, 22, -13, 10, 4, 46);
  C['C07-09'] = quaVai(D3.cum[1], () => diemS(Q3, sF7(H('C07').t1)), 2.4, 1.5, 48);
  C['C07-10'] = tuGoc(D3.cau, 2.6, 60, 22, 46);
  C['C07-11'] = quanh(mid(D3.bot, P.backan), 9000, 5200, 2.9, 3.0, 46);
  C['C07-06'] = quanh(P.backan, 30000, 22000, 3.0, 3.1, 44);
  // ---- Hồi 8: sông Lô — Đoan Hùng
  C['C08-01'] = bayQua(qL(LDH, 200), qL(LDH, Math.min(LDH.L - 100, sDH + 400)), 380, 1.0, 50);
  C['C08-02'] = vat(() => TAU.dh[0], 7, 9, 26, 0, 2.5, 2, 44, [5, 8, 20]);
  C['C08-07'] = theoTau(TAU.dh, 1, 150, -70, 40, 46);
  C['C08-08'] = quanh(P.doanHung, 3200, 1300, 0.6, 0.72, 46);
  C['C08-03'] = canPhao(PDH[1], 0);
  C['C08-04'] = canPhao(PDH[0], 1);
  C['C08-09'] = quanh(P.doanHung, 1500, 420, 1.0, 1.15, 46);
  C['C08-05'] = (u) => { const c = PDH[1].c, l = qL(LDH, sDH + 60); return [cao(c.clone().add(V3((c.x - l.x) * 0.08, 0, (c.z - l.z) * 0.08)), 5), l, 46]; };
  C['C08-10'] = (u) => { const b = bo(LDH, sDH + 260, 150); return [cao(b, 24 - u * 3), qL(LDH, sDH + 190), 48]; };
  C['C08-11'] = theoTau(TAU.dh, 0, 70, 90, 20, 46);
  C['C08-12'] = vat(() => TAU.dh[2], -14, 7, -26, 0, 3, 10, 46);
  C['C08-06'] = quanh(qL(LDH, sDH + 100), 1800, 700, 1.4, 1.55, 46);
  C['C08-13'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 3.3, 3.4, 44);
  // ---- Hồi 9: Bông Lau
  const xeDau = () => XP.bl[0], xeGiua = () => XP.bl[3];
  C['C09-01'] = (u) => { const s = sBL + 600 - u * 500, q = qpt(Q4, s), y = huongS(Q4, s); return [cao(q.clone().add(V3(Math.cos(y) * BL.sd * 260, 0, -Math.sin(y) * BL.sd * 260)), 240), qpt(Q4, s - 300).add(V3(0, 10, 0)), 50]; };
  C['C09-02'] = canXe(() => XP.bl[2], 3);
  C['C09-03'] = canXe(() => XP.bl[4], 7);
  C['C09-07'] = vaoNhom(BL.cum[2], diemS(Q4, sBL), 14, 3);
  C['C09-04'] = (u) => { const p = BL.cum[2], c = V3(p.x - 1.8, hG(p.x - 1.8, p.z + 1), p.z + 1); return [cao(c.clone().add(V3(5, 0, -5)), 3.2), c.clone().setY(c.y + 1.0), 44]; };
  C['C09-08'] = quaVai(BL.cum[1], () => diemS(Q4, sBL - 100), 2.4, 1.6, 48);
  C['C09-09'] = canXe(xeDau, 3);
  C['C09-05'] = (u) => { const q = qpt(Q4, sBL - 40), p = ben(Q4, sBL - 40, BL.sd * 160); return [cao(p, 70), q, 48]; };
  C['C09-10'] = bamXung(BL.cum[2].clone().lerp(ben(Q4, sBL - 50, BL.sd * 9), 0.1), ben(Q4, sBL - 50, BL.sd * 9), ST('C09-10').t0 + 1.3, 9, 5, 2.4, 46);
  C['C09-11'] = (u, t) => { const c = XP.bl[3] && XP.bl[3].o; if (!c || !c.visible) return null; const p = c.position, a = 0.6 + u * 0.5; return [cao(p.clone().add(V3(Math.sin(a) * 34, 0, Math.cos(a) * 34)), 16), p.clone().add(V3(0, 1, 0)), 46]; };   /* trung trên cao: lính nhảy khỏi xe, tản ra bắn trả */
  C['C09-06'] = quanh(qpt(Q4, sBL - 60), 900, 380, 0.4, 0.55, 46);
  C['C09-12'] = (u) => { const s = sBL - 200 + u * 120, q = qpt(Q4, s), y = huongS(Q4, s); return [cao(q.clone().add(V3(Math.cos(y) * -BL.sd * 60, 0, Math.sin(y) * BL.sd * 60)), 30), qpt(Q4, s + 60), 46]; };
  C['C09-13'] = quanh(P.bongLau, 26000, 18000, 0.8, 0.9, 44);
  // ---- Hồi 10: Khe Lau
  C['C10-07'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 3.6, 3.68, 44);
  C['C10-08'] = theoTau(TAU.kl, 0, 200, 120, 70, 46);
  C['C10-01'] = quanh(P.kheLau, 2600, 1100, 0.2, 0.32, 46);
  C['C10-03'] = vaoNhom(PKL[1].c, qL(LKL, sKL), 12, 3);
  C['C10-02'] = canPhao(PKL[1], 2);
  C['C10-04'] = canPhao(PKL[2], 0);
  C['C10-05'] = (u) => { const c = PKL[0].c, l = qL(LKL, sKL + 80); return [cao(c.clone().lerp(l, -0.05), 6), l, 46]; };
  C['C10-09'] = quanh(qL(LKL, sKL + 60), 900, 260, 0.9, 1.05, 46);
  C['C10-10'] = theoTau(TAU.kl, 0, 80, -70, 22, 44);
  C['C10-11'] = canPhao(PKL[1], 1);
  C['C10-12'] = vat(() => KEO, -4.5, 2.4, -12, 0, 1, -4, 48, [-3.5, 2.2, -10]);
  C['C10-06'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 3.8, 3.9, 44);
  // ---- Hồi 11: gọng kìm không khép được
  C['C11-07'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 4.0, 4.08, 44);
  C['C11-08'] = tuGoc(atk, 2.0, 40, 14, 46);
  C['C11-09'] = theoHang(Q3, (w) => sDG + 300 - (w - H('C11').t0) * TOC_DI, 24, 13, 10, 4, 46, true);
  C['C11-01'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 4.15, 4.22, 44);
  C['C11-03'] = theoHang(Q3, (w) => sDG + 300 - (w - H('C11').t0) * TOC_DI, 30, -14, 12, 3, 46, true);
  C['C11-02'] = quanhDoan(Q3, (w) => sDG + 300 - (w - H('C11').t0) * TOC_DI + 30, 24, 11, 0.9, 1.5);
  C['C11-04'] = vaoNhom(D3.cum[3], diemS(Q3, sDG), 14, 3.5);
  C['C11-10'] = (u) => { const q = qpt(Q3, sDG - 100), p = ben(Q3, sDG - 100, D3.sd * 150); return [cao(p, 60), q, 48]; };
  C['C11-05'] = quanhDoan(MON, (w) => Math.min(MON.L - 8, (w - H('C11').t0) * TOC_DI + 260), 20, 8, 1.2, 1.8);
  C['C11-11'] = theoHang(MON, (w) => Math.min(MON.L - 4, (w - H('C11').t0) * TOC_DI + 120), 22, 11, 8, 6, 46);
  C['C11-06'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 4.3, 4.38, 44);
  C['C11-12'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 4.42, 4.5, 44);
  // ---- Hồi 12: Việt Bắc đứng vững
  C['C12-01'] = bayQua(LL(22.30, 105.60, 0), LL(22.10, 105.75, 0), 1400, 1.0, 50);
  C['C12-07'] = quanh(atk, 2400, 900, 4.6, 4.75, 46);
  C['C12-02'] = (u) => { const c = P.baiQuan, y = huongTo(c, atk); return [cao(c.clone().add(V3(Math.sin(y) * 14 + Math.cos(y) * 8, 0, Math.cos(y) * 14 - Math.sin(y) * 8)), 3.2), c.clone().setY(c.y + 1.2), 46]; };
  C['C12-05'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 4.8, 4.88, 44);
  C['C12-08'] = (u) => { const c = P.baiQuan, y = huongTo(c, atk); return [cao(c.clone().add(V3(Math.sin(y) * 30 - Math.cos(y) * 14, 0, Math.cos(y) * 30 + Math.sin(y) * 14)), 8), c.clone().setY(c.y + 1), 44]; };
  C['C12-09'] = (u) => { const s = LKL.L * 0.2 + u * 600, q = qL(LKL, s), y = huongS(LKL, s); return [cao(q.clone().add(V3(Math.cos(y) * 400, 0, -Math.sin(y) * 400)), 420), qL(LKL, s + 1500), 50]; };
  C['C12-10'] = (u) => { const s = sBL + 1500 - u * 900, q = qpt(Q4, s), y = huongS(Q4, s); return [cao(q.clone().add(V3(Math.cos(y) * 160, 0, -Math.sin(y) * 160)), 130), qpt(Q4, s - 500).add(V3(0, 20, 0)), 50]; };
  C['C12-04'] = (u) => { const c = P.baiQuan.clone().add(V3(10, 0, 6)); c.y = hG(c.x, c.z); return [cao(c.clone().add(V3(12, 0, -10)), 5), c.clone().setY(c.y + 1.0), 44]; };
  C['C12-03'] = tuGoc(P.quany, 0.4, 9, 2.2, 46, 0.4);
  C['C12-11'] = bayQua(LL(22.05, 105.70, 0), LL(22.25, 105.95, 0), 2200, 1.0, 50);

  // ---- KHO CÚ trung – cận theo hồi (cú .k dùng lại trong hồi: xoay máy quanh chủ thể, đổi cự li)
  KHO_CU.C01 = [C['C01-03'], C['C01-04'], C['C01-12'], C['C01-10'], C['C01-05'], tuGoc(P.kho, 0.6, 14, 2.4, 46)];
  KHO_CU.C02 = [canXe(() => XP.bl[1], 3), C['C02-02'], C['C02-04'], banXa(SCH.ban.position), canXe(() => XP.bl[3], 3), tauC(TAU.dhNeo, 0, 1), C['C02-09']];
  KHO_CU.C03 = [C['C03-02'], theoMB(mbNhin, -16, 6, -30, 0, 2, 6, 46), C['C03-04'], tauC(TAU.dh, 1, 1), C['C03-05'], canXe(() => XP.bl[3], 1), C['C03-11']];
  KHO_CU.C04 = [C['C04-02'], nhinDu(160, 20, 3.4), C['C04-04'], C['C04-08'], C['C04-09'], C['C04-05'], C['C04-10'], vaoNhom(BK.cum[1], BK.tap, 18, 3)];
  KHO_CU.C05 = [C['C05-01'], C['C05-02'], canPhao(RB.sung[1], 2), C['C05-04'], C['C05-05'], C['C05-08']];
  KHO_CU.C06 = [C['C06-02'], C['C06-03'], C['C06-04'], C['C06-05'], C['C06-11'], C['C06-09'], tauC(TAU.dh, 2, 3)];
  KHO_CU.C07 = [C['C07-02'], C['C07-07'], C['C07-04'], C['C07-08'], C['C07-09'], vaoNhom(D3.cum[3], diemS(Q3, sDG), 16, 3)];
  KHO_CU.C08 = [C['C08-02'], C['C08-03'], C['C08-04'], C['C08-10'], tauC(TAU.dh, 1, 1), tauC(TAU.dh, 3, 6), C['C08-11'], canPhao(PDH[2], 2)];
  KHO_CU.C09 = [C['C09-02'], C['C09-07'], C['C09-08'], C['C09-11'], canXe(() => XP.bl[5], 1), vaoNhom(BL.cum[3], diemS(Q4, sBL), 18, 4), C['C09-04']];
  KHO_CU.C10 = [C['C10-03'], C['C10-02'], C['C10-04'], C['C10-11'], tauC(TAU.kl, 1, 1), C['C10-10'], C['C10-12']];
  KHO_CU.C11 = [C['C11-02'], C['C11-04'], C['C11-05'], C['C11-11'], canXe(() => XP.dg[1], 3), C['C11-09']];
  KHO_CU.C12 = [C['C12-02'], C['C12-04'], C['C12-03'], C['C12-08']];
  { const dem = {}; for (const c of STORY.scenes) for (const s of c.shots) { if (!s.goc) continue; if (s.goc === 'C01-01') { C[s.id] = C['C01-01']; continue; } const L = KHO_CU[c.id] || []; if (!L.length) continue; dem[c.id] = dem[c.id] || 0; const i0 = dem[c.id]++;
      C[s.id] = (u, t) => { for (let k = 0; k < L.length; k++) { const j = i0 + k, r = L[j % L.length](u, t); if (!r) continue;
          const vong = Math.floor(j / L.length); if (vong > 0) { const p = r[0].clone(), l = r[1]; r[0] = p; const a = (vong % 2 ? 0.75 : -0.75) * Math.ceil(vong / 2), dx = p.x - l.x, dz = p.z - l.z, c_ = Math.cos(a), s_ = Math.sin(a), kd = vong % 2 ? 0.8 : 1.15;
            p.x = l.x + (dx * c_ + dz * s_) * kd; p.z = l.z + (-dx * s_ + dz * c_) * kd; p.y = Math.max(p.y, hG(p.x, p.z) + 1.2); }
          return r; } return C[s.goc] ? C[s.goc](u, t) : null; }; } }
@@CHEP:2686-2686@@

  // ================================================================== ÂM THANH (máy bay, tàu, xe có tiếng máy theo khoảng cách máy quay; súng bộ binh, pháo, 12,7 mm theo hồi)
  window.__vb47 = { P, DU, RB, TAU, PDH, PKL, XP, D3, BL, BK, Q4, Q3, LDH, LKL, MON, XE, TW, NO, BAN, H, M, ST, KS, VUNG, RUNG, NHA, hG: (x, z) => hG(x, z), diemS, huongS, sBL, sDG, sDH, sKL };
  KS.amPlan = (id, t) => { const w = TW(t);
    if (id === 'C04') return { gio: 0.2, ak47: w > ST('C04-08').t0 - 0.5 && w < ST('C04-05').t0 ? 0.3 : 0 };
    if (id === 'C05') return { gio: 0.2, ak47: Math.abs(w - RB.T() + 1.5) < 4.5 ? 0.42 : 0 };
    if (id === 'C07') return { gio: 0.15, ak47: w > ST('C07-09').t0 ? 0.36 : 0 };
    if (id === 'C08') return { gio: 0.12, ak47: w > ST('C08-10').t0 ? 0.3 : 0 };
    if (id === 'C09') return { gio: 0.1, ak47: w > ST('C09-08').t0 - 0.5 && w < H('C09').t1 - 3 ? 0.38 : 0 };
    if (id === 'C10') return { gio: 0.12, ak47: w > ST('C10-05').t0 ? 0.26 : 0 };
    if (id === 'C11') return { gio: 0.2, ak47: (w > ST('C11-04').t0 && w < ST('C11-05').t0) ? 0.3 : 0 };
    return { gio: 0.3 }; };
  KS.amThem = (p, cp) => { let oto = 0, mb = 0, tau = 0;
    for (const X of XE) { if (!X.o || !X.o.visible) continue; const d = cp.distanceTo(X.o.position);
      if (X.ma === 'gmc_cckw' || X.ma === 'jeep_mb') { if (X.dang) oto = Math.max(oto, clamp(1 - d / 380, 0, 1)); }
      else if (X.ma === 'c47') mb = Math.max(mb, clamp(1 - d / 3500, 0, 1));
      else if ((X.ma === 'lcvp' || X.ma === 'tau-pce') && X.r && !X.r.hong) tau = Math.max(tau, clamp(1 - d / 900, 0, 1)); }
    p.oto = Math.max(p.oto || 0, 0.8 * oto, 0.55 * tau); p.c47 = Math.max(p.c47 || 0, 0.9 * mb); return p; };   /* máy bay cánh quạt: tiếng động cơ pít-tông (không dùng tiếng phản lực) */
@@CHEP:2700-2703@@
  KS.amLap = () => [[ST('C07-09').t0, H('C07').t1, 'no', 0.16, 2.2, 3], [ST('C08-05').t0, H('C08').t1, 'no', 0.18, 2.0, 2.6], [ST('C09-08').t0, H('C09').t1 - 3, 'no', 0.18, 1.8, 2.6], [ST('C10-05').t0, H('C10').t1, 'no', 0.16, 2, 3]];
@@CHEP:2707-2707@@
  { const q = diemS(Q3, sBK + 60); KS.diBo = [q.x, q.z]; }
  }
