  // ================================================================== BẦU TRỜI theo hồi (đồng bằng Mỹ Tho, đầu tháng Giêng — MINH HOẠ)
  /*@@CHEP:troi@@*/
  SKYKEYS.length = 0;
  SKYKEYS.push([0, 'Rạng đông', 0.01], [M('C01', 4), 'Khô sáng', 8], [H('C02').t0, 'Khô sáng', 0.01], [H('C03').t0, 'Khô sáng', 0.01],
    [H('C04').t0, 'Rạng đông', 0.01], [M('C04', 2), 'Khô sáng', 6], [H('C05').t0, 'Khô sáng', 0.01], [M('C05', 3), 'Khói súng', 6],
    [H('C06').t0, 'Khô trưa', 0.01], [M('C06', 6), 'Khói súng', 5], [H('C07').t0, 'Khô trưa', 0.01], [M('C07', 9), 'Khói súng', 6],
    [H('C08').t0, 'Chiều', 0.01], [M('C08', 6), 'Hoàng hôn', 6], [M('C08', 8), 'Đêm', 6], [H('C09').t0, 'Đêm', 0.01], [H('C10').t0, 'Khô sáng', 0.01]);
  SKYKEYS.sort((a, b) => a[0] - b[0]);
  KS.dem = (t) => { let k = SKYKEYS[0]; for (const x of SKYKEYS) if (t >= x[0]) k = x; return k[1] === 'Đêm'; };

  // ================================================================== MÁY QUAY — mỗi cú có chủ thể, đúng cỡ cảnh; cú 'Cxx-yy.k' lấy kho trung – cận của hồi
  const C = {};
  /*@@CHEP:may@@*/
  const HAO_N = new Map([[HB.S, 24], [HB.T, 10], [HB.N, 8], [HB.TN, 14], [HB.TS, 8]]);
  const SLOT = (Pp, k) => { const n = HAO_N.get(Pp) || 0; return n ? (clamp(Math.round(k * n - 0.5), 0, n - 1) + 0.5) / n : k; };
  /*@@CHEP:may2@@*/
  const ab = P.apbac, tt = P.tanthoi, lz2 = P.lz2;
  const nam = () => Pm(300, -460), bac = () => Pm(-1050, 1480), xeGan = () => { const X = XT.X.find((X, i) => i === 6 && X.o && X.o.visible) || XT.X.find((X) => X.o && X.o.visible); return X ? X.o.position : Pm(-1000, 60); };
  const truc = (L, k) => () => L[k];
  const nhinTu = (p, q, h = 2, fov = 46, dy = 1.4) => (u) => [cao(p, h), q.clone().setY(hG(q.x, q.z) + dy), fov];
  const l19 = (k) => (u) => { if (!L19.visible) return null; const p = L19.position, f = V3(Math.sin(L19.rotation.y), 0, Math.cos(L19.rotation.y));
    return k ? [p.clone().add(V3(-f.x * 22 + f.z * 8, 4, -f.z * 22 - f.x * 8)), p.clone(), 40] : [cao(ab.clone().add(V3(-200, 0, 260)), 3), p.clone(), 30]; };
  // ---- Hồi 1
  C['C01-01'] = (u) => [cao(Pm(-2400 + u * 900, -800 + u * 300), 60 - u * 20), ab.clone().setY(ab.y + 10), 46];
  C['C01-02'] = sauHao(HB.S, 0.35, () => Pm(-150, -700), 2.2, 1.4, 44);
  C['C01-03'] = l19(1);
  C['C01-04'] = canTruc(() => TR.c2v[0], 4);
  C['C01-05'] = truoc(HB.S, 0.55, () => Pm(-150, -700), 6, 1.4, 44);
  C['C01-06'] = (u) => [cao(Pm(-420 + u * 60, -420), 3.5), Pm(-300, -190).setY(ab.y + 2), 46];
  // ---- Hồi 2
  C['C02-01'] = quanh(ab, 5200, 5800, 0.3, 0.15, 44);
  C['C02-02'] = vat(() => TR.c2v[1], -40, 8, 20, 0, 1, 4, 46, [-36, 6, -6]);
  C['C02-03'] = canXe(() => XC2[0], 0);
  C['C02-04'] = (u) => { const X = TR.c2[1]; if (!X.bai) return null; return [cao(X.bai.clone().add(V3(40 - u * 6, 0, -32)), 3.5), X.bai.clone().setY(X.bai.y + 1.6), 46]; };
  C['C02-05'] = quanh(Pm(1200, -1200), 5200, 4200, 2.0, 2.3, 44);
  C['C02-06'] = quanh(ab.clone().lerp(tt, 0.5), 2600, 1600, 0.6, 0.85, 44);
  // ---- Hồi 3
  C['C03-01'] = quanh(ab.clone().lerp(tt, 0.45), 2300, 1700, 2.6, 2.9, 44);
  C['C03-02'] = (u) => { const c = CH.c; return [cao(c.clone().add(V3(4.2 - u, 0, 4.0)), 3.4), c.clone().setY(c.y + 0.9), 44]; };
  C['C03-03'] = truoc(HB.T, 0.5, () => lz2, 6, 1.3, 46);
  C['C03-04'] = (u) => [cao(Pm(-500 + u * 120, -330), 9), Pm(-250, -185).setY(ab.y + 1.5), 46];
  C['C03-05'] = sauHao(HB.S, 0.6, nam, 2.2, 1.4, 42);
  C['C03-06'] = sauHao(HB.TN, 0.5, bac, 2.4, 1.6, 46);
  // ---- Hồi 4
  C['C04-01'] = quanh(Pm(1400, 900), 7800, 6200, 0.25, 0.4, 44);
  C['C04-02'] = vat(truc(TR.c4, 2), -46, 4, 34, 0, 0, 0, 46, [-38, 6, 6]);
  C['C04-03'] = (u) => { const X = TR.c4[4]; if (!X.bai) return null; return [cao(X.bai.clone().add(V3(26 - u * 4, 0, -18)), 2.2), X.bai.clone().setY(X.bai.y + 1.6), 48]; };
  C['C04-06'] = quanh(ab.clone().lerp(tt, 0.4), 3400, 2600, 3.6, 3.8, 44);
  C['C04-04'] = (u) => [cao(Pm(320 + u * 20, -560), 2.2), Pm(300, -150).setY(ab.y + 3), 48];
  C['C04-07'] = sauHao(HB.S, 0.75, nam, 2.2, 1.4, 46);
  C['C04-05'] = (u) => [cao(Pm(300, -900), 30 + u * 60), Pm(300, -420).setY(ab.y + 2), 46];
  C['C04-08'] = (u) => [cao(Pm(-1250 - u * 40, 1650), 5), bac(), 46];
  // ---- Hồi 5
  C['C05-01'] = (u) => [cao(lz2.clone().add(V3(-500, 0, 400)), 160 - u * 40), lz2.clone().setY(lz2.y + 30), 46];
  C['C05-07'] = canTruc(truc(TR.vt, 0), 4);
  C['C05-02'] = canTruc(truc(TR.c5, 3), 0);
  C['C05-03'] = sauHao(HB.T, 0.5, () => lz2, 2.2, 1.4, 46);
  C['C05-04'] = (u) => { const X = TR.c5[7]; if (!X.bai) return null; const c = X.bai.clone().add(V3(75, 0, -55)); return [cao(c.clone().add(V3(-160, 0, 140)), 22), c.clone().setY(c.y + 6), 44]; };
  C['C05-08'] = (u) => { const X = TR.c5[1]; if (!X.bai) return null; return [cao(X.bai.clone().add(V3(30, 0, 36)), 1.6), X.bai.clone().setY(X.bai.y + 1.2), 50]; };
  C['C05-05'] = canTruc(truc(TR.c5, 5), 1);
  C['C05-06'] = quanh(lz2.clone().lerp(ab, 0.4), 1800, 1300, 4.4, 4.6, 44);
  // ---- Hồi 6
  C['C06-01'] = quanh(tt, 2000, 1500, 0.1, 0.3, 44);
  C['C06-02'] = (u, t) => { const w = TW(t), k = clamp((w - (M('C06', 2) + 1 - 290 / TOC_DI)) * TOC_DI / 290, 0, 1), p = Pm(-990, 1760 - 290 * k); return [cao(p.clone().add(V3(14, 0, -10)), 2.2), p.setY(p.y + 1.3), 46]; };
  C['C06-03'] = sauHao(HB.TN, 0.55, bac, 2.2, 1.5, 46);
  C['C06-07'] = truoc(HB.TN, 0.4, bac, 6, 1.3, 44);
  C['C06-04'] = (u) => [cao(Pm(-1000, 1650), 26 + u * 10), Pm(-1000, 1380).setY(tt.y + 2), 46];
  C['C06-08'] = canTruc(truc(TR.vt8, 0), 4);
  C['C06-05'] = (u) => { const X = PB.X[1]; if (!X.o) return null; const p = X.o.position; return [cao(p.clone().add(V3(10, 0, 9)), 2.2), p.clone().setY(p.y + 1.2), 48]; };
  C['C06-09'] = quanh(ab.clone().lerp(tt, 0.5), 2600, 1100, 5.2, 5.4, 44);
  // ---- Hồi 7
  C['C07-01'] = (u) => [cao(Pm(-1900, -700), 160 - u * 40), Pm(-1200, 100).setY(ab.y + 2), 46];
  C['C07-07'] = (u) => { const X = XT.X[5]; if (!X.o || !X.o.visible) return null; const p = X.o.position; return [cao(p.clone().add(V3(60, 0, 90)), 12), p.clone().setY(p.y + 1.5), 46]; };
  C['C07-02'] = canXe(() => XT.X[4], 0);
  C['C07-03'] = canXe(() => XT.X[6], 3);
  C['C07-04'] = canXe(() => XT.X[8], 2);
  C['C07-08'] = sauHao(HB.T, 0.4, xeGan, 2.2, 1.4, 46);
  C['C07-09'] = truoc(HB.T, 0.6, xeGan, 6, 1.3, 42);
  C['C07-05'] = sauHao(HB.N, 0.3, xeGan, 2.2, 1.4, 48);
  C['C07-10'] = canXe(() => XT.X[11], 4);
  C['C07-06'] = (u) => [cao(Pm(-1500, 900), 260), Pm(-1000, 60).setY(ab.y + 2), 46];
  // ---- Hồi 8
  C['C08-01'] = quanh(P.dz.clone().lerp(tt, 0.5), 3200, 2400, 4.2, 4.4, 44);
  C['C08-02'] = vat(() => DU.X[0], -60, -14, -40, 0, 0, 10, 46, [-54, -12, 0]);
  C['C08-03'] = (u, t) => { const w = TW(t), n = DU.nguoi[6], r = duViTri(n, w); if (!r) return null; const c = V3(r.x, Math.max(r.y, hG(r.x, r.z)) + 1, r.z); return [cao(c.clone().add(V3(18, 0, 14)), Math.max(2, r.y - hG(r.x, r.z) - 6)), c, 46]; };
  C['C08-07'] = (u) => { const X = PB.X[2]; if (!X.o) return null; const p = X.o.position; return [cao(p.clone().add(V3(-12, 0, 8)), 2.4), p.clone().setY(p.y + 1.2), 50]; };
  C['C08-04'] = sauHao(HB.TS, 0.5, () => Pm(-1700, 1500), 2.2, 1.4, 46);
  C['C08-08'] = truoc(HB.S, 0.4, nam, 6, 1.3, 44);
  C['C08-05'] = (u) => [cao(Pm(-560, -320), 4), Pm(-150, -170).setY(ab.y + 3), 46];
  C['C08-06'] = quanh(ab.clone().lerp(tt, 0.5), 2600, 1200, 5.6, 5.9, 44);
  // ---- Hồi 9
  C['C09-01'] = (u) => [cao(Pm(-900, -900), 30 + u * 20), ab.clone().setY(ab.y + 8), 44];
  C['C09-02'] = theoHang(RUT.Q, (w) => (w - M('C09', 1) + 4) * TOC_DI + 60, 12, 5, 2.2, 5, 46);
  C['C09-03'] = theoHang(RUT.Q, (w) => (w - M('C09', 1) + 4) * TOC_DI + 60, 3, 2.0, 1.6, 3, 40);
  C['C09-04'] = (u) => [cao(Pm(300, 8), 2.0), Pm(180, -70).setY(ab.y + 3), 46];
  C['C09-05'] = quanh(ab.clone().lerp(Pm(1500, -400), 0.5), 3600, 2400, 3.2, 3.4, 44);
  // ---- Hồi 10
  C['C10-01'] = quanh(ab, 3000, 2000, 1.0, 1.2, 44, 5200);
  C['C10-02'] = canXe(() => XT.X[2], 1);
  C['C10-03'] = (u) => { const c = Pm(-300, -150); return [cao(c.clone().add(V3(9 - u * 2, 0, -9)), 2.0), c.clone().setY(c.y + 1.4), 46]; };
  C['C10-04'] = quanh(ab, 5600, 6200, 2.0, 2.2, 44);
  C['C10-05'] = quanh(ab.clone().lerp(tt, 0.4), 2400, 1500, 2.3, 2.9, 44);
  C['C10-06'] = quanh(ab, 1500, 700, 3.0, 3.2, 44);

  // ---- KHO CÚ trung – cận theo hồi (nhiều trung – cận khi bắn nhau)
  const cX = (L, n0 = 0) => L.flatMap((X, i) => [canXe(() => X, n0 + i), canXe(() => X, n0 + i + 2)]);
  const cT = (L, n0 = 0) => L.flatMap((X, i) => [canTruc(() => X, n0 + i), canTruc(() => X, n0 + i + 2)]);
  KHO_CU.C01 = [C['C01-02'], C['C01-05'], C['C01-06'], l19(1), sauHao(HB.T, 0.3, () => lz2, 2.2, 1.4, 46), (u) => [cao(Pm(250, 30), 2), Pm(300, -30).setY(ab.y + 2), 46]];
  KHO_CU.C02 = [canXe(() => XC2[1], 1), canXe(() => XC2[2], 2), ...cT(TR.c2.slice(0, 2), 0), canTruc(() => TR.c2v[0], 1)];
  KHO_CU.C03 = [C['C03-02'], (u) => [V3(CH.c.x - 3.4, CH.c.y + 1.9, CH.c.z + 3.0 - u), CH.c.clone().setY(CH.c.y + 1), 44], C['C03-03'], truoc(HB.S, 0.3, nam, 6, 1.3, 44), sauHao(HB.TS, 0.4, () => lz2, 2.2, 1.4, 46), C['C03-06']];
  KHO_CU.C04 = [...cT(TR.c4.slice(0, 2), 1), C['C04-04'], C['C04-07'], truoc(HB.TN, 0.5, bac, 6, 1.3, 44), sauHao(HB.TN, 0.35, bac, 2.2, 1.4, 46), (u) => [cao(Pm(400, -640), 2.4), Pm(330, -470).setY(ab.y + 1), 46]];
  KHO_CU.C05 = [...cT([TR.c5[0], TR.c5[4]], 0), C['C05-03'], truoc(HB.T, 0.4, () => lz2, 6, 1.3, 44), sauHao(HB.N, 0.5, () => lz2, 2.2, 1.4, 46), canTruc(truc(TR.vt, 1), 4), C['C05-08']];
  KHO_CU.C06 = [C['C06-03'], C['C06-07'], C['C06-02'], sauHao(HB.TN, 0.3, bac, 2.2, 1.4, 46), canTruc(truc(TR.vt8, 1), 4), C['C06-05']];
  KHO_CU.C07 = [...cX([XT.X[3], XT.X[6], XT.X[9]], 0), C['C07-08'], C['C07-09'], C['C07-05'], truoc(HB.N, 0.5, xeGan, 6, 1.3, 44)];
  KHO_CU.C08 = [C['C08-03'], C['C08-04'], C['C08-08'], canTruc(() => DU.X[1], 4), C['C08-07'], sauHao(HB.TN, 0.6, () => Pm(-1700, 1500), 2.2, 1.4, 46)];
  KHO_CU.C09 = [C['C09-02'], C['C09-03'], theoHang(RUT.Q2, (w) => (w - M('C09', 1) + 2) * TOC_DI + 40, 8, 4, 2.0, 4, 46), C['C09-04'], (u) => [cao(Pm(-280, 60), 3), Pm(-300, -40).setY(ab.y + 4), 46]];
  KHO_CU.C10 = [C['C10-02'], canXe(() => XT.X[7], 3), (u) => { const X = TR.c5[7]; if (!X.bai) return null; const c = X.bai.clone().add(V3(150, 0, -110)); return [cao(c.clone().add(V3(14, 0, 12)), 3), c.clone().setY(c.y + 1.5), 46]; }, C['C10-03'], C['C10-05']];
  { const dem = {}; for (const c of STORY.scenes) for (const s of c.shots) { if (!s.goc) continue; const L = KHO_CU[c.id] || []; if (!L.length) continue; dem[c.id] = dem[c.id] || 0; const i0 = dem[c.id]++;
      C[s.id] = (u, t) => { for (let k = 0; k < L.length; k++) { const r = L[(i0 + k) % L.length](u, t); if (r) return r; } return C[s.goc] ? C[s.goc](u, t) : null; }; } }
  for (const [id, fn] of Object.entries(C)) { const cu = SHOTS[id]; SHOTS[id] = (u, t) => { let r = null; try { r = fn(u, t); } catch (e) { r = null; } if (r) { const [p] = r; if (!trongR(p, 0.985)) { const k = R * 0.98 / Math.hypot(p.x, p.z); p.x *= k; p.z *= k; } tren(p, 0.5); KS.nhin = r; } return r || (cu ? cu(u, t) : [V3(0, R * 0.4, R * 0.6), V3(0, 0, 0), 45]); }; }

  // ================================================================== ÂM THANH (khí tài đi lại, bay đều có tiếng — theo khoảng cách máy quay)
  window.__bg = { hG, hS, ngonCay, P, TR, XT, DU, PB, HB, XE, TW, NO, BAN, H, M, ST, KS, VUNG, RUNG, NHA,
    kiemBay: (buoc = 0.1) => { const L = []; for (const X of XE) { if (!/^uh/.test(X.ma)) continue; let r0 = null, r1 = null;
      for (let w = 0; w < STORY.duration; w += buoc) { const r = X.lich(w); if (!r || !r.bay || r.hong) { r0 = r1 = null; continue; }
        if (!r.dat && !r.xuong && r.y - Math.max(hG(r.x, r.z), 0) < ngonCay(r.x, r.z) + 3) L.push([X.ma, +w.toFixed(1), 'thấp', +(r.y - hG(r.x, r.z)).toFixed(1)]);
        if (r0 && r1 && Math.abs(r.y - 2 * r0.y + r1.y) > 60 * buoc * buoc && Math.hypot(r.x - r0.x, r.z - r0.z) < 30) L.push([X.ma, +w.toFixed(1), 'giật', +((r.y - 2 * r0.y + r1.y) / buoc / buoc).toFixed(1)]);
        r1 = r0; r0 = r; } } return L.slice(0, 60); } };
  KS.amPlan = (id, t) => { const w = TW(t), sung = dangDanh(w) ? 0.34 : 0;
    if (id === 'C01') return { gio: 0.28 };
    if (id === 'C02' || id === 'C03' || id === 'C10') return { gio: 0.3 };
    if (id === 'C09') return { gio: 0.22, tieulien: 0.02 };
    return { gio: 0.14, tieulien: sung }; };
  KS.amThem = (p, cp) => { let uh = 0, uhG = 0, xe = 0, xd = 0, mb = 0, lq = 0;
    for (const X of XE) { if (!X.o || !X.o.visible) continue; const d = cp.distanceTo(X.o.position);
      if (X.ma === 'uh34d' || X.ma === 'uh1b') { if (X.r && (!X.r.dat || X.o.userData.quayCanh) && !X.r.hong) { uh = Math.max(uh, clamp(1.15 - d / 2600, 0, 1)); uhG = Math.max(uhG, clamp(1 - d / 600, 0, 1)); } }
      else if (X.ma === 'm113') { if (!(X.r && X.r.hong)) { if (X.dang) xe = Math.max(xe, clamp(1 - d / 450, 0, 1)); else xd = Math.max(xd, clamp(1 - d / 250, 0, 1)); } }
      else if (X.ma === 'c47') mb = Math.max(mb, clamp(1.2 - d / 3000, 0, 1)); }
    if (L19.visible) lq = clamp(1.2 - cp.distanceTo(L19.position) / 1800, 0, 1);
    const song = (appMode === 'film' && playing) || appMode === 'explore', bay = performance.now() / 1000;
    for (const X of XE) { if (X.ma !== 'uh34d' && X.ma !== 'uh1b') continue; if (!X.o || !X.o.visible || !X.r || X.r.dat) { X._bg = false; X._d0 = undefined; continue; }
      const d = cp.distanceTo(X.o.position), v = X._d0 !== undefined && bay > X._t0 ? (X._d0 - d) / (bay - X._t0) : 0;
      if (song && !X._bg && d < 230 && v > 12 && v < 400) { X._bg = true; amShot('baygan', clamp(1.25 - d / 260, 0.3, 1) * 0.85); }
      if (d > 420) X._bg = false; X._d0 = d; X._t0 = bay; }
    p.trucan = Math.max(p.trucan || 0, 0.9 * uh * uhG); p.trucanxa = Math.max(p.trucanxa || 0, 0.85 * uh * (1 - uhG)); p.xetang = Math.max(p.xetang || 0, 0.75 * xe); p.xedung = Math.max(p.xedung || 0, 0.6 * xd); p.c47 = Math.max(p.c47 || 0, 0.75 * mb); p.canhquat = Math.max(p.canhquat || 0, 0.7 * lq); return p; };
  KS.amMoc = () => { const L = [], cp = camera.position, vol = (p, r) => clamp(1.15 - cp.distanceTo(p) / r, 0, 1), w = TW(T), dw = w - T;
    for (const e of NO) { if (Math.abs(e.w - w) > 30) continue; const v = vol(e.p, 3500); if (v > 0.06 && L.length < 300) L.push([e.w + Math.min(2, cp.distanceTo(e.p) / 340) - dw, 'no', 0.6 * v]); }
    for (const b of BAN) { if (Math.abs(b.w - w) > 30) continue; const r = b.X.lich(b.w); if (!r) continue; const p = V3(r.x, hG(r.x, r.z), r.z), v = vol(p, 5000); if (v > 0.05 && L.length < 400) L.push([b.w + Math.min(3, cp.distanceTo(p) / 340) - dw, 'pao_' + (1 + (Math.floor(b.w * 7) % 4)), 0.7 * v]); }
    for (const [k, X] of [[2, TR.c5[2]], [5, TR.c5[5]], [7, TR.c5[7]]]) { const r = X.lich(H('C10').t0 - 1); if (r && r.hongW && Math.abs(r.hongW - w) < 30) L.push([r.hongW - dw, 'no', 0.45]); }
    for (const [i, wh] of Object.entries(W7.hong)) if (Math.abs(wh - w) < 30) L.push([wh - dw, 'no', 0.7]);
    return L; };
  const coCanh = () => { const c = STORY.scenes.find((c) => T >= c.t0 && T < c.t1), s = c && c.shots.find((s) => T >= s.t0 && T < s.t1), z = s ? s.size : '';
    return z === 'Cận' ? 1.3 : z === 'Trung' ? 1.12 : z === 'Đại toàn' ? 0.55 : 0.8; };
  const loat = () => (Math.random() < 0.45 ? 'tl_' + (1 + Math.floor(Math.random() * 3)) : 'dan_' + (1 + Math.floor(Math.random() * 4)));
  KS.amLap = () => { const f = coCanh(); return [[M('C05', 1), M('C05', 3), 'no', 0.16, 1.4, 2.2], [M('C06', 5), M('C06', 6), 'no', 0.14, 1.6, 2.6],
    ...CHIEN().flatMap(([a, b]) => [[a, b, loat(), 0.34 * f, 0.45, 1.3], [a, b, loat(), 0.15 * f, 0.3, 0.9], [a, b, 'trung', 0.2 * f, 1.4, 2.6], [a, b, 'nongan', 0.12, 4, 5]])]; };

  // ---------------------------------------------------------------- nút ⏻ Thoát dùng chung; chỗ bắt đầu đi bộ (bờ rạch đầu tây Ấp Bắc)
  KS.veTrang = () => { if (window.HLS_THOAT && window.HLS_THOAT.mo) return window.HLS_THOAT.mo(); const u = (PACK.ui && PACK.ui.trangChu) || '/'; if (/^https?:/.test(u)) window.open(u, '_blank', 'noopener'); else location.href = u; };
  KS.diBo = [Pm(-700, -60).x, Pm(-700, -60).z];
