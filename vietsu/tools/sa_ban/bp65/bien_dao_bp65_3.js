
  // ---------------------------------------------------------------- tốp máy bay Mỹ: bay thẳng a → b, đội hình chữ V (hoặc hàng dọc), bổ nhào ném bom (lao), chiếc bị bắn rơi (chet)
  // tốp: { t0, t1, a, b, n, loai, cach, lao: { t, h, w }, chet: [{ i, t, roi, tRoi, ngoai }] }
  const TOP = [], BOM = [], TL = [], CHAY = [], BV = [], MIGP = [], TAU = [], DAN = [];
  const topTao = (o) => { o.n = o.n || 4; o.loai = o.loai || 'f105'; o.cach = o.cach || 70 * SB; o.f = o.b.clone().sub(o.a).normalize(); o.chet = o.chet || []; o.doi = o.doi || 'V'; TOP.push(o); return o; };
  const viTri = (o, i, t) => { const L = o.a.distanceTo(o.b), u = (t - o.t0) / (o.t1 - o.t0), k = o.doi === 'hang' ? i : Math.ceil(i / 2), d = u * L - k * o.cach;
    const p = o.a.clone().addScaledVector(o.f, d); if (o.doi !== 'hang' && i) p.addScaledVector(V3(o.f.z, 0, -o.f.x), (i % 2 ? 1 : -1) * k * o.cach * 0.75);
    p.y = o.a.y + ((i % 3) - 1) * 6 * SB; if (o.lao) { const w = Math.exp(-(((t - o.lao.t - i * 0.7) / o.lao.w) ** 2)); p.y = p.y + (Math.max(o.lao.h, hG(p.x, p.z) + 60 * SB) - p.y) * w; } return p; };
  const huongTop = (o, i, t) => viTri(o, i, t + 0.15).sub(viTri(o, i, t - 0.15)).normalize();
  const phong = (td, k, t0, o, i, tHit, trung) => { const T_ = TD[td]; if (!T_) return null; const b = T_.be[k % 6]; const e = { td, k, t0, o, i, tHit, trung, m: tenLua(), b }; TL.push(e); return e; };
  /* loạt bom: n quả dọc trục yaw, dài 'dai' m quanh (x, z); chay: tỉ lệ quả gây cháy; nuoc: cột nước khi rơi xuống sông, biển */
  const bomVet = (t, x, z, dai, yaw, n = 10, chay = 0.25, s = 1) => { BV.push({ t, p: G3(x, z) }); for (let j = 0; j < n; j++) { const d = (j / Math.max(1, n - 1) - 0.5) * dai, X = x + Math.sin(yaw) * d + (rr() - 0.5) * dai * 0.08, Z = z + Math.cos(yaw) * d + (rr() - 0.5) * dai * 0.08;
    const p = G3(X, Z), b = { t: t + j * 0.11 + rr() * 0.06, p, s: (HR ? 16 : HN ? 20 : 60) * s * (0.8 + rr() * 0.5), chay: rr() < chay, nuoc: hG(X, Z) < tideNow + 0.2 }; if (b.nuoc) b.p.y = tideNow; BOM.push(b); if (!b.nuoc) HOBOM.L.push(b); } };
  const dpos = (k, dx = 0, dz = 0) => { const p = PM(k); p.x += dx; p.z += dz; p.y = hG(p.x, p.z); return p; };
  const A = (k, dx, dz, h = ALT) => { const p = PM(k); return V3(p.x + dx, h, p.z + dz); };
  /* đường bay cong (MiG, máy bay không chiến, máy bay cất cánh từ tàu): điểm điều khiển → Catmull-Rom; t0..t1 */
  const bayTao = (o) => { o.cv = new THREE.CatmullRomCurve3(o.pts, false, 'centripetal'); o.f = V3(0, 0, 1); MIGP.push(o); return o; };
  const bayVT = (o, t) => { const u = clamp((t - o.t0) / (o.t1 - o.t0), 0, 1); const p = o.cv.getPointAt(u), q = o.cv.getPointAt(Math.min(1, u + 0.004)), r0 = o.cv.getPointAt(Math.max(0, u - 0.004));
    const f = q.clone().sub(r0).normalize(); const f2 = o.cv.getPointAt(Math.min(1, u + 0.02)).sub(p).normalize(); const nghieng = clamp(-(f.x * f2.z - f.z * f2.x) * 18, -1.2, 1.2); return { p, f, nghieng, u }; };
  /* tàu: { loai, p, yaw, v (m/s), t0, t1 } */
  const tauTao = (o) => { o.m = new THREE.Mesh(TAU_GEO[o.loai], vcMat); o.m.scale.setScalar(o.sc || (o.loai === 'sanbay' || o.loai === 'khutruc' ? (QB ? 2.2 : 1.4) : QB ? 4 : 1.5)); o.m.visible = false; scene.add(o.m); TAU.push(o); return o; };
  const tauVT = (o, t) => { const d = o.v * (t - (o.tg || 0)); return V3(o.p.x + Math.sin(o.yaw) * d, tideNow, o.p.z + Math.cos(o.yaw) * d); };

  // ================================================================== KỊCH BẢN HOẠT CẢNH (mốc theo câu đọc)
  if (HR) {
    // ---- Cảnh 5: sáng 3/4/1965 — các tốp máy bay Mỹ (F-105, F-100, F-8; MINH HOẠ chủng loại) từ biển vào ném bom cầu Hàm Rồng, Đò Lèn; cao xạ bắn trả;
    //      biên đội MiG-17 (Phạm Ngọc Lan) từ hướng bắc tới, không chiến với F-8U; theo tổng kết phía Việt Nam bắn rơi 2 F-8U (S5) — đường bay MINH HOẠ
    { const c = HRX.cauTam || PM('hamrong'), dl = MOC.dolen ? PM('dolen') : c.clone().add(V3(0, 0, -16000));
      const tA = M('C05', 5) - 4;
      const o1 = topTao({ t0: tA, t1: tA + 46, a: V3(c.x + 14000, ALT, c.z + 6000), b: V3(c.x - 12000, ALT * 1.2, c.z - 5500), n: 4, loai: 'f105', lao: { t: tA + 23, h: c.y + 260, w: 3.2 } });
      const o2 = topTao({ t0: tA + 6, t1: tA + 52, a: V3(c.x + 15000, ALT * 1.1, c.z - 3000), b: V3(c.x - 11000, ALT, c.z + 4000), n: 4, loai: 'a4', lao: { t: tA + 29, h: c.y + 240, w: 3 } });
      const o3 = topTao({ t0: tA + 2, t1: tA + 50, a: V3(dl.x + 13000, ALT, dl.z + 7000), b: V3(dl.x - 12000, ALT, dl.z - 4000), n: 4, loai: 'f105', lao: { t: tA + 25, h: dl.y + 250, w: 3 } });
      const yaw = huong(HRX.cauP ? HRX.cauP[0] : c, HRX.cauP ? HRX.cauP[HRX.cauP.length - 1] : c.clone().add(V3(0, 0, 1)));
      bomVet(tA + 23.5, c.x + 60, c.z - 40, 420, yaw + 1.2, 12, 0.2); bomVet(tA + 29.5, c.x - 80, c.z + 50, 380, yaw + 1.0, 12, 0.25); bomVet(tA + 25.5, dl.x, dl.z, 400, 1.4, 10, 0.3);
      // F-8 hộ tống / tuần tiễu trên cao (bị MiG-17 đánh)
      const tF = M('C05', 10) - 2, tB = M('C05', 13) + 1;
      const F8 = [0, 1, 2, 3].map((j) => bayTao({ loai: 'f8', ben: 'my', t0: tF - 6, t1: tB + 12, pts: [V3(c.x + 9000 + j * 300, ALT * 1.9, c.z + 3000 - j * 500), V3(c.x + 2500, ALT * 1.8 - j * 40, c.z + 800 - j * 300), V3(c.x - 1200 + j * 200, ALT * 1.6, c.z - 1600), V3(c.x - 3500, ALT * 1.4 + j * 60, c.z + 900 + j * 300), V3(c.x - 1200, ALT * 1.5, c.z + 3800), V3(c.x + 6000, ALT * 1.9, c.z + 9000)].map((p, k) => p.add(V3(Math.sin(j * 2 + k) * 400, 0, Math.cos(j * 3 + k) * 400))) }));
      // hai F-8U bị bắn rơi (tổng kết phía Việt Nam): rơi xuống vùng đồi phía tây và ra biển — điểm rơi MINH HOẠ
      F8[1].chet = { t: tB - 1.2, roi: lenDat(dpos('hamrong', -5200, -2600), 3000) }; F8[3].chet = { t: tB + 2.2, roi: raBien(c.clone().add(V3(9000, 0, 5000)), 9000) };
      // biên đội MiG-17 bốn chiếc: từ phía bắc (hướng Hà Nội) bay thấp tới, kéo lên tiếp cận F-8, vòng gắt, bám đuôi, rồi về hướng bắc
      const MG = ['Phạm Ngọc Lan', 'Phan Văn Túc', 'Hồ Văn Quỳ', 'Trần Minh Phương'].map((ten, j) => bayTao({ loai: 'mig17', ben: 'vn', ten: j === 0 ? 'MiG-17 · Phạm Ngọc Lan' : '', t0: M('C05', 7) - 1, t1: M('C05', 15) + 6,
        pts: [V3(c.x - 800 + j * 40, ALT * 0.7, c.z - 17000 + j * 60), V3(c.x - 600 + (j % 2 ? 90 : -90), ALT * 0.8, c.z - 9000 + j * 70), V3(c.x - 300, ALT * 1.3, c.z - 3500 + j * 120),
          V3(c.x + 1800 + (j % 2 ? 300 : -300), ALT * 1.7, c.z + 400), V3(c.x + 500, ALT * 1.6, c.z + 2600 + j * 200), V3(c.x - 2600, ALT * 1.45, c.z + 700), V3(c.x - 2000, ALT * 1.3, c.z - 2800), V3(c.x - 600, ALT, c.z - 12000), V3(c.x - 300, ALT * 0.9, c.z - 18000)] }));
      HRX.c05 = { o1, o2, o3, F8, MG, tA, tF, tB, c, dl };
      // ngày 4/4 (câu 14): các tốp tiếp tục tập kích — cao xạ bắn trả
      const t4 = M('C05', 14); topTao({ t0: t4 - 2, t1: t4 + 26, a: V3(c.x + 12000, ALT, c.z + 9000), b: V3(c.x - 11000, ALT, c.z - 8000), n: 4, loai: 'f105', lao: { t: t4 + 11, h: c.y + 300, w: 2.6 } }); bomVet(t4 + 11.5, c.x + 120, c.z + 90, 380, yaw + 0.9, 10, 0.2);
    }
  }
  if (QB) {
    const dh = PM('donghoi'), vl = MOC.vinhlinh ? PM('vinhlinh') : dh, ph = MOC.phagianh ? PM('phagianh') : dh, qk = MOC.quangkhe ? PM('quangkhe') : ph, mg = MOC.muGia ? PM('muGia') : dh;
    /* Hạm đội 7 ngoài khơi (MINH HOẠ — Trạm Yankee thật ở xa bờ hàng trăm km): 3 tàu sân bay + tàu hộ tống */
    const ngk = raBien(MOC.yankee ? PM('yankee') : dh.clone().add(V3(52000, 0, -14000)), 30000); QBX.ngk = ngk;
    /* hiện ở cuối cảnh 1 ("Từ ngoài Biển Đông, những hạm đội tàu sân bay đã sẵn sàng") và đầu cảnh 3 (Mũi Lao Lửa); cảnh 2 ở tầng Hà Nội nên một khoảng thời gian là đủ */
    [[0, 0], [5500, 4200], [-5200, 4800]].forEach(([dx, dz], j) => tauTao({ loai: 'sanbay', p: raBien(ngk.clone().add(V3(dx, 0, dz)), 6000), yaw: -2.3, v: 6, t0: M('C01', 8) - 1, t1: M('C03', 4) + 4, tg: H('C03').t0 }));
    for (let j = 0; j < 5; j++) tauTao({ loai: 'khutruc', p: raBien(ngk.clone().add(V3(Math.sin(j * 1.3) * 7000, 0, Math.cos(j * 1.3) * 7000)), 6000), yaw: -2.3, v: 6, t0: M('C01', 8) - 1, t1: M('C03', 4) + 4, tg: H('C03').t0 });
    QBX.sb = TAU.filter((o) => o.loai === 'sanbay');
    // ---- Cảnh 3: 7/2/1965 — máy bay cất cánh từ tàu sân bay (Mũi Lao Lửa), vào Đồng Hới, Vĩnh Linh; bom; cao xạ bắn trả (vị trí MINH HOẠ)
    { const tL = H('C03').t0 + 2;
      QBX.cat = []; QBX.sb.forEach((S, j) => { for (let k = 0; k < 3; k++) { const t0 = tL + j * 2.5 + k * 4.2; QBX.cat.push({ S, t0, loai: k % 2 ? 'f8' : 'a4' }); } });
      QBX.sb.forEach((S, j) => { for (let k = 0; k < 2; k++) QBX.cat.push({ S, t0: M('C01', 10) + j * 1.6 + k * 3.4, loai: k ? 'f8' : 'a4' }); });   /* C01 câu 10: "hàng trăm máy bay chuẩn bị cất cánh" */
      const t3 = M('C03', 3) - 2;
      const o1 = topTao({ t0: t3, t1: t3 + 40, a: V3(dh.x + 38000, ALT, dh.z - 9000), b: V3(dh.x - 16000, ALT * 1.1, dh.z + 4000), n: 4, loai: 'a4', lao: { t: t3 + 17, h: dh.y + 500, w: 2.6 } });
      const o2 = topTao({ t0: t3 + 2, t1: t3 + 44, a: V3(vl.x + 30000, ALT, vl.z - 12000), b: V3(vl.x - 18000, ALT * 1.1, vl.z + 6000), n: 4, loai: 'f8', lao: { t: t3 + 19, h: vl.y + 500, w: 2.6 } });
      const dt = QBX.dtC || dh; bomVet(t3 + 17.5, dt.x, dt.z, 1300, 1.1, 14, 0.35, 0.9); bomVet(t3 + 19.5, vl.x + 600, vl.z - 300, 1300, 1.2, 14, 0.35, 0.9);
      const tH = M('C03', 8) + 3; o1.chet.push({ i: 2, t: tH, roi: lenDat(dpos('donghoi', -4500, 3500), 4000), tRoi: tH + 9 }); o2.chet.push({ i: 3, t: tH + 4, roi: raBien(dpos('vinhlinh', 9000, 5000), 12000), tRoi: tH + 13 });
      const t5 = M('C03', 11); topTao({ t0: t5 - 4, t1: t5 + 30, a: V3(dh.x + 30000, ALT, dh.z + 9000), b: V3(dh.x - 14000, ALT, dh.z - 6000), n: 4, loai: 'a4', lao: { t: t5 + 9, h: dh.y + 500, w: 2.4 } }); bomVet(t5 + 9.5, dh.x - 1500, dh.z + 800, 1200, 0.9, 12, 0.3, 0.8);
      QBX.c03 = { o1, o2 }; }
    // ---- Cảnh 4: 2/3/1965 Sấm Rền — các tốp vào căn cứ hải quân Quảng Khê, sông Gianh (S4: 160 lượt máy bay ngày đầu, theo tài liệu phía Việt Nam); đánh cầu, đường; công binh sửa, đoàn xe đi tiếp
    { const t2 = M('C04', 2) - 2;
      const L4 = [['quangkhe', 34000, -6000, 'f105'], ['quangkhe', 30000, 9000, 'f105'], ['phagianh', 32000, -14000, 'a4'], ['quangkhe', 28000, 15000, 'f4']];
      L4.forEach(([k, dx, dz, loai], j) => { const p = PM(k); topTao({ t0: t2 + j * 3, t1: t2 + j * 3 + 44, a: V3(p.x + dx, ALT, p.z + dz), b: V3(p.x - dx * 0.5, ALT * 1.1, p.z - dz * 0.5), n: 4, loai, lao: { t: t2 + j * 3 + 20, h: p.y + 500, w: 2.6 } });
        bomVet(t2 + j * 3 + 20.5, p.x + (rr() - 0.5) * 1500, p.z + (rr() - 0.5) * 1500, 1200, 0.6 + j, 12, 0.35, 0.9); });
      const t9 = M('C04', 9); const q1 = tuyen('ql1'), cl = MOC.caulyhoa ? PM('caulyhoa') : dpos('phagianh', -6000, 9000); let cauP = lenDat(cl.clone(), 3000);
      if (q1) { const q = diemTren(q1, quangGan(q1, cl.x, cl.z)); cauP = V3(q.x, hG(q.x, q.z), q.z); } QBX.cauC = cauP;
      topTao({ t0: t9 - 6, t1: t9 + 30, a: V3(cauP.x + 30000, ALT, cauP.z - 8000), b: V3(cauP.x - 14000, ALT, cauP.z + 4000), n: 4, loai: 'f105', lao: { t: t9 + 8, h: cauP.y + 400, w: 2.4 } });
      bomVet(t9 + 8.5, cauP.x, cauP.z, 900, 1.2, 10, 0.2, 0.7); QBX.tCauSap = t9 + 9;
      QBX.c04 = { t2, t9 }; }
    // ---- Cảnh 7: 1966 — B-52 (tháng 4/1966, đèo Mụ Giạ — S7) rải thảm bom dọc đường 12; kho xăng cháy; đêm: công binh, thanh niên xung phong lấp hố bom, đoàn xe đi đường tránh
    { const t10 = M('C07', 10), d12 = tuyen('d12');
      const a = d12 ? (() => { const q = diemTren(d12, d12.L * 0.92); return V3(q.x, 0, q.z); })() : mg, b = d12 ? (() => { const q = diemTren(d12, d12.L * 0.62); return V3(q.x, 0, q.z); })() : mg.clone().add(V3(15000, 0, -8000));
      const yaw = huong(a, b), cc = a.clone().lerp(b, 0.5);
      QBX.b52 = topTao({ t0: t10 - 4, t1: t10 + 40, a: V3(cc.x - Math.sin(yaw) * 26000, ALT * 2.6, cc.z - Math.cos(yaw) * 26000), b: V3(cc.x + Math.sin(yaw) * 26000, ALT * 2.6, cc.z + Math.cos(yaw) * 26000), n: 3, loai: 'b52', doi: 'hang', cach: 260 * SB / 2 });
      for (let j = 0; j < 3; j++) bomVet(t10 + 18 + j * 1.6, cc.x + Math.cos(yaw) * (j - 1) * 900, cc.z - Math.sin(yaw) * (j - 1) * 900, 9000, yaw, 26, 0.3, 1.3);
      QBX.mgc = cc; QBX.mgYaw = yaw;
      if (QBX.kxC) for (let i = 0; i < 6; i++) CHAY.push({ t: M('C07', 14) + i * 0.3, p: QBX.kxC.clone().add(V3((i % 3) * 40, 10, Math.floor(i / 3) * 40)), s: 55, het: H('C07').t1 + 1 }); }
    // ---- Cảnh 10: từ 10/1966 Chiến dịch Rồng Biển — tàu khu trục Mỹ bắn pháo hạm vào bờ; pháo ven bờ, tàu tuần tiễu đánh trả (vị trí, số tàu MINH HOẠ)
    { const kt = raBien(dh.clone().add(V3(16000, 0, -6000)), 15000); QBX.kt = kt;
      QBX.kht = [0, 1].map((j) => tauTao({ loai: 'khutruc', p: raBien(kt.clone().add(V3(j * 3500, 0, j * 2800)), 8000), yaw: -0.4, v: 5, t0: H('C10').t0 - 1, t1: H('C10').t1 + 1, tg: H('C10').t0 }));
      QBX.tt = [0, 1, 2].map((j) => { const p = raBien(qk.clone().add(V3(4200 + j * 450, 0, -2600 - j * 380)), 8000); return tauTao({ loai: 'tuantieu', p, yaw: 2.2, v: 14, t0: M('C10', 3), t1: H('C10').t1 + 1, tg: M('C10', 3) }); });
      QBX.banHam = []; for (let k = 0; k < 26; k++) { const t = M('C10', 1) + 1 + k * 1.15 + rr() * 0.4, S = QBX.kht[k % 2], x = dh.x + 1200 + (rr() - 0.5) * 9000, z = dh.z + (rr() - 0.5) * 12000;
        QBX.banHam.push({ t, S }); if (t < M('C10', 7)) BOM.push({ t: t + 2.2, p: G3(x, z), s: 45 * (0.8 + rr() * 0.4), chay: rr() < 0.2, nuoc: hG(x, z) < tideNow + 0.2 }); }
      QBX.venBan = []; for (let k = 0; k < 18; k++) QBX.venBan.push({ t: M('C10', 5) + k * 0.9 + rr() * 0.3, j: k % 3 });
      // máy bay trên trời (câu 7): một tốp chiến thuật, cao xạ bắn
      const t7 = M('C10', 7); topTao({ t0: t7 - 4, t1: t7 + 30, a: V3(dh.x + 28000, ALT, dh.z + 10000), b: V3(dh.x - 16000, ALT, dh.z - 8000), n: 4, loai: 'f4' }); }
    // ---- Cảnh 3, 4, 11: đoàn xe, cảnh 8 bến phà — ở khối xe (tải mẫu)
    { const t9 = M('C11', 7); topTao({ t0: t9 - 3, t1: t9 + 34, a: V3(ph.x + 30000, ALT, ph.z - 8000), b: V3(ph.x - 16000, ALT, ph.z + 6000), n: 4, loai: 'f4', lao: { t: t9 + 14, h: ph.y + 500, w: 2.4 } });
      bomVet(t9 + 14.5, ph.x + 2500, ph.z - 3000, 1100, 1.0, 10, 0.3, 0.8); }
  }
  if (HN) {
    // ---- Cảnh 2: tốp máy bay trinh sát bay cao trên Hà Nội (MINH HOẠ) — không ném bom; MiG-17 trên sân Nội Bài
    // ---- Cảnh 6: 24/7/1965 — tên lửa phòng không bước vào những trận đánh đầu tiên (S6): một tốp F-4C vào vùng trận địa, đạn tên lửa phóng, máy bay trúng đạn (MINH HOẠ)
    { const c = TD.tdmh ? TD.tdmh.c : PM('hoankiem'), t9 = M('C06', 9);
      const o = topTao({ t0: t9 - 14, t1: t9 + 30, a: V3(c.x - 16000, ALT * 1.4, c.z - 9000), b: V3(c.x + 12000, ALT * 1.4, c.z + 7000), n: 4, loai: 'f4' });
      const tHit = t9 + 6.5; o.chet.push({ i: 1, t: tHit, roi: lenDat(dpos('tdmh', 4200, 2600), 3000), tRoi: tHit + 11 });
      phong('tdmh', 0, t9 + 0.2, o, 1, tHit, true); phong('tdmh', 3, t9 + 1.4, o, 1, tHit + 0.5, false);
      const t10 = M('C06', 10); const o2 = topTao({ t0: t10 - 4, t1: t10 + 40, a: V3(c.x + 15000, ALT * 1.2, c.z - 12000), b: V3(c.x - 13000, ALT * 1.2, c.z + 10000), n: 4, loai: 'f105' });
      phong('tdmh', 1, t10 + 9, o2, 2, t10 + 16, true); phong('tdmh', 4, t10 + 10.5, o2, 0, t10 + 17, false); o2.chet.push({ i: 2, t: t10 + 16, roi: lenDat(dpos('tdmh', -3000, 5200), 3000), tRoi: t10 + 27 });
      HNX.c06 = { o, o2, tHit }; }
    // ---- Cảnh 9: 19/5/1967 — các tốp F-105, F-4 vào Hà Nội ban ngày; tên lửa, cao xạ, MiG-21 đánh chặn; theo tổng kết phía Việt Nam bắn rơi 10 máy bay (S8) — đường bay, điểm rơi MINH HOẠ
    { const hk = PM('hoankiem'), t3 = M('C09', 3) - 3, L9 = [[-17000, -9000, 'f105'], [-15000, 8000, 'f105'], [14000, -14000, 'f4'], [-9000, -16000, 'f105']];
      HNX.c09 = L9.map(([dx, dz, loai], j) => topTao({ t0: t3 + j * 3, t1: t3 + j * 3 + 52, a: V3(hk.x + dx, ALT, hk.z + dz), b: V3(hk.x - dx * 0.6, ALT, hk.z - dz * 0.6), n: 4, loai, lao: { t: t3 + j * 3 + 26, h: hk.y + 420, w: 3 } }));
      const t7 = M('C09', 7); const ts = ['tdmh', 'td2', 'td3'];
      HNX.c09.forEach((o, j) => { const tHit = t7 + 1.5 + j * 2.6; phong(ts[j % 3], j, tHit - 6.5, o, j % 4, tHit, true); o.chet.push({ i: j % 4, t: tHit, roi: lenDat(dpos('hoankiem', -8000 + j * 5200, (j % 2 ? 1 : -1) * 7000), 3000), tRoi: tHit + 10 }); });
      bomVet(t3 + 26.5, hk.x + 2600, hk.z - 4200, 900, 0.8, 10, 0.3); bomVet(t3 + 29.5, hk.x - 3500, hk.z + 3000, 900, 1.6, 10, 0.3);
      // MiG-21 cất cánh từ Nội Bài (câu 5) — 1967 Trung đoàn 921 bay MiG-21 (MINH HOẠ đường bay)
      const rw = duongD('rw_noibai'); if (rw) { const a = rw[0], b = rw[rw.length - 1], f = b.clone().sub(a).normalize(), y0 = hG(a.x, a.z) + 2;
        HNX.mig21 = [0, 1].map((j) => bayTao({ loai: 'mig21', ben: 'vn', ten: j ? '' : 'MiG-21 (Không quân nhân dân Việt Nam)', t0: M('C09', 5) + j * 2.2, t1: M('C09', 5) + j * 2.2 + 36,
          pts: [a.clone().lerp(b, 0.15).setY(y0), a.clone().lerp(b, 0.55).setY(y0 + 1), a.clone().lerp(b, 0.95).setY(y0 + 60), b.clone().addScaledVector(f, 2500).setY(ALT * 0.6), hk.clone().add(V3(-2000 + j * 300, ALT * 1.2, -4000)), hk.clone().add(V3(4000, ALT * 1.3, 2000))] })); } }
  }
