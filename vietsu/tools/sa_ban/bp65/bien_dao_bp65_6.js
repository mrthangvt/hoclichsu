
  // ---------------------------------------------------------------- CẬP NHẬT MỖI KHUNG
  const _f = V3(0, 0, 1), _p = V3(0, 0, 0);
  /* lửa đốt sau ở đuôi máy bay phản lực (MiG-21; MiG-17 khi tăng lực), vệt khí */
  const duoiLua = (p, f, sc, k = 1, dai = 7.3) => { const tx = p.x - f.x * dai * sc, ty = p.y - f.y * dai * sc + 0.15 * sc, tz = p.z - f.z * dai * sc, nh = 0.85 + 0.15 * Math.sin(performance.now() * 0.05);
    dom(true, 0xff2a10, tx, ty, tz, 3.0 * sc * nh, 0.9 * k); dom(true, 0xffc070, tx + f.x * 0.3 * sc, ty, tz + f.z * 0.3 * sc, 1.4 * sc, 0.9 * k);
    for (let j = 1; j <= 10; j++) { const d = 4 + j * 5, a = j / 10; dom(false, 0xd9d5cc, tx - f.x * d * sc, ty - f.y * d * sc, tz - f.z * d * sc, (1.2 + a * 6) * sc, 0.32 * (1 - a) * k); } };
  /* máy bay trúng đạn: rơi theo đường cong xuống điểm rơi, kéo lửa, khói */
  const roiVT = (p0, f0, roi, u) => { const c1 = p0.clone().addScaledVector(f0, p0.distanceTo(roi) * 0.35); c1.y = p0.y * 0.95; const q = (k) => p0.clone().lerp(c1, k).lerp(c1.clone().lerp(roi, k), k);
    const p = q(u), f = q(Math.min(1, u + 0.01)).sub(p).normalize(); return { p, f }; };
  const keoLua = (p, f, s) => { for (let k = 0; k < 9; k++) { const b = k / 9; dom(true, 0xff8a30, p.x - f.x * b * 40 * s, p.y - f.y * b * 40 * s, p.z - f.z * b * 40 * s, (9 - b * 6) * s, 0.9 * (1 - b));
    dom(false, 0x2a2622, p.x - f.x * (b + 0.1) * 70 * s, p.y - f.y * (b + 0.1) * 70 * s + b * 12 * s, p.z - f.z * (b + 0.1) * 70 * s, (12 + b * 26) * s, 0.5 * (1 - b)); } };
  const ROI = [];   /* điểm rơi đã chạm đất: { t, p, s } — cháy âm ỉ */
  const dsMayBayDich = [];
  KS.cap = (t, dt) => { try {
    const scn = sceneAt(t), shot = shotAt(t), dem = KS.dem(t);
    nDen = 0; for (const l of DEN) l.intensity = 0; dsMayBayDich.length = 0; ROI.length = 0;
    // ---- tốp máy bay Mỹ (bay thẳng, bổ nhào)
    for (const o of TOP) { if (t < o.t0 - 1 || t > o.t1 + 1) continue;
      for (let i = 0; i < o.n; i++) { let p = viTri(o, i, t), f = huongTop(o, i, t), ng = 0; const ch = o.chet.find((c) => c.i === i);
        if (ch && t >= ch.t) { const u = clamp((t - ch.t) / (ch.tRoi - ch.t), 0, 1); if (u >= 1) { ROI.push({ t: ch.tRoi, p: ch.roi, s: SB }); continue; } const p0 = viTri(o, i, ch.t), r = roiVT(p0, huongTop(o, i, ch.t), ch.roi, u); p = r.p; f = r.f; ng = u * 2.6; keoLua(p, f, SB * (o.loai === 'b52' ? 3 : 1)); denNo(p, 60 * SB, 0.6); }
        const m = mbLay(o.loai); if (!m) continue; datMB(m, p, f, ng); m.visible = true; if (!ch || t < ch.t) dsMayBayDich.push(p);
        if (o.loai !== 'b52' && (!ch || t < ch.t)) for (let j = 1; j <= 6; j++) dom(false, 0xe8e6e0, p.x - f.x * (8 + j * 6) * SB, p.y - f.y * (8 + j * 6) * SB, p.z - f.z * (8 + j * 6) * SB, (0.8 + j * 0.5) * SB, 0.16 * (1 - j / 7)); } }
    // ---- máy bay theo đường cong (MiG, F-8 không chiến, máy bay cất cánh từ tàu)
    for (const o of MIGP) { if (t < o.t0 - (o.cho || 0) || t > o.t1 + (o.chet ? 12 : 0)) continue; let v;
      if (o.chet && t >= o.chet.t) { const u = clamp((t - o.chet.t) / 9, 0, 1); if (u >= 1) { ROI.push({ t: o.chet.t + 9, p: o.chet.roi, s: SB }); continue; } const a = bayVT(o, o.chet.t), r = roiVT(a.p, a.f, o.chet.roi, u); v = { p: r.p, f: r.f, nghieng: u * 3 }; keoLua(v.p, v.f, SB * 0.8); denNo(v.p, 50 * SB, 0.5); }
      else v = bayVT(o, t);
      const m = mbLay(o.loai); if (!m) continue; datMB(m, v.p, v.f, v.nghieng); m.visible = true; if (o.ben === 'my' && !(o.chet && t >= o.chet.t)) dsMayBayDich.push(v.p);
      if (o.loai === 'mig21' && v.p.y > hG(v.p.x, v.p.z) + 15) duoiLua(v.p, v.f, 1.6); o._p = v.p; o._f = v.f; }
    // MiG-17 nổ súng (C05: 23 mm, 37 mm): đạn vạch ngắn từ mũi MiG về phía chiếc F-8 gần nhất phía trước
    if (HR && HRX.c05) { const { MG, F8 } = HRX.c05; if (t >= M('C05', 10) && t < M('C05', 13) + 3) MG.forEach((o, j) => { if (!o._p) return; let b = null, bd = 2600; for (const q of F8) { if (!q._p || (q.chet && t >= q.chet.t)) continue; const d = q._p.distanceTo(o._p), toi = q._p.clone().sub(o._p).normalize().dot(o._f); if (d < bd && toi > 0.75) { bd = d; b = q._p; } }
      if (b && Math.sin(t * 7 + j * 2) > 0.2) for (let k = 0; k < 3; k++) vach(o._p.x, o._p.y, o._p.z, b.x, b.y, b.z, (t * 2.2 + k / 3 + j * 0.1) % 1, 14 * SB, 0.5 * SB, 0xffd070); }); }
    // ---- máy bay cất cánh từ tàu sân bay (C01, C03): lăn dọc boong, rời mũi tàu, lấy độ cao về phía đất liền
    const catVT = (S, a) => { const P = tauVT(S, S.t0 + a.t0 - S.t0 + 0), y = S.yaw, f = V3(Math.sin(y), 0, Math.cos(y)), r = V3(f.z, 0, -f.x), sc = S.m.scale.x; return { P, f, r, sc }; };
    for (const c of (QBX.cat || []).concat(HRX.cat || [])) { const a = t - c.t0; if (a < -6 || a > 14) continue; const S = c.S; if (t < S.t0 || t > S.t1) continue;
      const P = tauVT(S, t), y = S.yaw, f = V3(Math.sin(y), 0, Math.cos(y)), sc = S.m.scale.x, deck = P.y + 10.6 * sc;
      let p, g; if (a < 0) { p = P.clone().addScaledVector(f, -20 * sc).add(V3(0, deck - P.y, 0)); g = f; } else if (a < 2.2) { const s = -20 + 0.5 * 64 * a * a; p = P.clone().addScaledVector(f, s * sc).setY(deck); g = f; }
      else { const b = a - 2.2, s = (-20 + 0.5 * 64 * 2.2 * 2.2) * sc + b * 140 * SB / 2, ld = QBX.ngk ? huong(P, PM('donghoi')) : y, yy = y + (ld - y) * clamp(b / 8, 0, 1) * 0.6, f2 = V3(Math.sin(yy), 0, Math.cos(yy));
        p = P.clone().addScaledVector(f, (-20 + 0.5 * 64 * 2.2 * 2.2) * sc).addScaledVector(f2, b * 140 * SB / 2); p.y = deck + b * b * 9 * SB / 2; g = f2.clone().setY(clamp(b * 0.08, 0, 0.3)).normalize(); }
      const m = mbLay(c.loai); if (!m) continue; datMB(m, p, g, 0); m.visible = true; if (a > 0 && a < 1.5) dom(false, 0xf2f0ea, p.x - f.x * 10 * sc, deck + 2 * sc, p.z - f.z * 10 * sc, 12 * sc, 0.4 * (1 - a / 1.5)); }   /* hơi máy phóng */
    // ---- tên lửa S-75
    for (const e of TL) { const a = t - e.t0; if (a < 0 || t > e.tHit + 0.05) { e.m.visible = false; if (t >= e.tHit && t < e.tHit + 3) { const tp = viTri(e.o, e.i, e.tHit), k = 1 - (t - e.tHit) / 3, ex = e.trung ? 1 : 0.55;
          dom(true, 0xffd27a, tp.x, tp.y, tp.z, (e.trung ? 140 : 70) * SB * (0.4 + (1 - k)), 0.95 * k * ex); dom(false, 0x3a342e, tp.x, tp.y - (1 - k) * 30, tp.z, 110 * SB * (1.2 - k * 0.6), 0.45 * k); denNo(tp, 160 * SB, k * ex); } continue; }
      const be = e.b, s0 = be.userData.tl.getWorldPosition(_p).clone(), tp = viTri(e.o, e.i, e.tHit), D = s0.distanceTo(tp), c = s0.clone().add(V3(0, D * 0.45, 0)).lerp(tp, 0.25);
      const u = clamp(a / (e.tHit - e.t0), 0, 1), q = (k) => { const A_ = s0.clone().lerp(c, k), B_ = c.clone().lerp(tp, k); return A_.lerp(B_, k); };
      const p = q(u), p2 = q(Math.min(1, u + 0.005)), f = p2.clone().sub(p).normalize(); if (GLB.tlMau && !e.g) { e.g = GLB.tlMau.clone(); scene.add(e.g); e.m.visible = false; e.m = e.g; }
      e.m.visible = true; e.m.position.copy(p); e.m.lookAt(p.clone().add(f)); e.m.scale.setScalar(1 + u * (SB * 1.4 - 1)); be.userData.tl.visible = a > 0.3 ? false : true;
      dom(true, 0xfff1c0, p.x - f.x * 6, p.y - f.y * 6, p.z - f.z * 6, (8 + u * 30) * SB, 0.95); denNo(p, 120 * SB, 0.4);
      for (let k = 1; k <= 22; k++) { const uu = u - k * 0.012; if (uu <= 0) break; const pp = q(uu); dom(false, 0xd8d6d0, pp.x, pp.y, pp.z, (4 + k * 2) * SB * (0.6 + uu), 0.38 * (1 - k / 23)); }
      if (a < 1.6) dom(false, 0xb0a898, s0.x, hG(s0.x, s0.z) + 4, s0.z, 40 * (0.5 + a), 0.55 * (1 - a / 1.6)); }
    for (const e of TL) if (t > e.t0 - 15 && t < e.t0 + 0.3) { const tp = viTri(e.o, e.i, e.tHit), bp = e.b.position; e.b.rotation.y = Math.atan2(tp.x - bp.x, tp.z - bp.z); }
    for (const T_ of Object.values(TD)) for (const b of T_.be) { const tl = b.userData.tl; if (tl.visible === false && !TL.some((e) => e.b === b && t >= e.t0 && t < e.t0 + 40)) tl.visible = true; }
    // ---- xác máy bay rơi: nổ khi chạm đất, cháy âm ỉ
    for (const r of ROI) { const a = t - r.t; if (a < 0 || a > 90 || !trongR(r.p, 1)) continue; const p = r.p, k = a < 2.5 ? 1 - a / 2.5 : 0, s = r.s;
      if (k > 0) { dom(true, 0xffb060, p.x, p.y + 8 * s, p.z, 30 * s * (0.6 + a * 1.4), 0.9 * k); denNo(p.clone().add(V3(0, 20, 0)), 100 * s, k); }
      for (let j = 0; j < 5; j++) { const w = (t * 0.7 + j / 5) % 1; dom(true, 0xff7a2a, p.x + Math.sin(j * 2) * 5 * s, p.y + 1.5 * s + w * 6 * s, p.z + Math.cos(j * 3) * 5 * s, (7 - w * 4) * s, 0.7 * (1 - w));
        dom(false, 0x2b2824, p.x + w * 16 * s, p.y + 8 * s + w * 60 * s, p.z - w * 8 * s, (10 + w * 36) * s, 0.4 * (1 - w)); } }
    // ---- bom: chớp nổ, cột đất (hoặc cột nước), đám cháy
    let nHo = 0;
    for (const b of BOM) { const a = t - b.t; if (a >= 0 && !b.nuoc) nHo++; if (a < 0 || a > (b.chay ? 70 : 6)) continue; const p = b.p;
      if (b.nuoc) { if (a < 3) { dom(false, 0xe9eef0, p.x, p.y + b.s * (0.5 + a), p.z, b.s * (1 + a * 1.2), 0.75 * (1 - a / 3)); if (a < 0.3) dom(true, 0xffd090, p.x, p.y + b.s * 0.4, p.z, b.s * 2, 0.8); } continue; }
      if (a < 0.6) { dom(true, 0xffc070, p.x, p.y + b.s * 0.5, p.z, b.s * (2 + a * 6), 0.95 * (1 - a / 0.6)); if (a < 0.25) denNo(p.clone().add(V3(0, b.s, 0)), b.s * 8, 1); }
      if (a < 6) dom(false, 0x5a5046, p.x, p.y + b.s * (0.6 + a * 0.6), p.z, b.s * (1.5 + a * 1.4), 0.55 * (1 - a / 6));
      if (b.chay && a > 0.5) { const w = (t * 0.8 + b.t) % 1; dom(true, 0xff7a2a, p.x, p.y + b.s * (0.3 + w * 0.6), p.z, b.s * (1.2 - w * 0.6), 0.7 * (1 - w)); dom(false, 0x2e2a26, p.x + w * b.s, p.y + b.s * (1 + w * 4), p.z, b.s * (1.5 + w * 3), 0.35 * (1 - w)); } }
    if (HOBOM.m) { let n = 0; for (let i = 0; i < HOBOM.L.length; i++) if (t >= HOBOM.L[i].t + 0.3) n = i + 1; HOBOM.m.count = trong(t, 'C12') && HR ? HOBOM.L.length : n; }   /* hố bom còn lại tới cuối phim */
    for (const c of CHAY) { const a = t - c.t; if (a < 0 || t > c.het) continue; for (let j = 0; j < 3; j++) { const w = (t * 0.9 + j / 3 + c.t) % 1; dom(true, 0xff8a3a, c.p.x, c.p.y + c.s * w * 1.2, c.p.z, c.s * (1.4 - w), 0.75 * (1 - w)); dom(false, 0x2a2622, c.p.x + w * c.s * 2, c.p.y + c.s * (1 + w * 6), c.p.z, c.s * (1.6 + w * 4), 0.4 * (1 - w)); } }
    // ---- tàu: vị trí, sóng rẽ nước; tàu khu trục bắn pháo hạm; tàu tuần tiễu
    for (const S of TAU) { const on = t >= S.t0 && t <= S.t1; S.m.visible = on; if (!on) continue; const P = tauVT(S, t), sc = S.m.scale.x, f = V3(Math.sin(S.yaw), 0, Math.cos(S.yaw));
      S.m.position.copy(P); S.m.rotation.set(0, S.yaw, Math.sin(t * 0.6 + S.yaw) * 0.01);
      const dai = S.loai === 'sanbay' ? 140 : S.loai === 'khutruc' ? 55 : 11; for (let k = 0; k < 6; k++) { const w = (t * (S.v / 40) + k / 6) % 1; dom(false, 0xf4f6f6, P.x - f.x * (dai + w * dai * 1.6) * sc, P.y + 0.4, P.z - f.z * (dai + w * dai * 1.6) * sc, (3 + w * 12) * sc, 0.45 * (1 - w)); }
      dom(false, 0xf4f6f6, P.x + f.x * dai * sc, P.y + 0.6, P.z + f.z * dai * sc, 4 * sc, 0.5); }
    if (QB) { for (const b of QBX.banHam || []) { const a = t - b.t; if (a < 0 || a > 1.2) continue; const P = tauVT(b.S, t), sc = b.S.m.scale.x, f = V3(Math.sin(b.S.yaw), 0, Math.cos(b.S.yaw)), r = V3(-f.z, 0, f.x), q = P.clone().addScaledVector(f, 34 * sc).addScaledVector(r, -8 * sc).setY(P.y + 8 * sc);
        dom(true, 0xffd28a, q.x, q.y, q.z, 14 * sc * (1 - a), 0.95 * (1 - a)); dom(false, 0x8a8680, q.x - r.x * a * 20 * sc, q.y + a * 6, q.z - r.z * a * 20 * sc, (6 + a * 14) * sc, 0.5 * (1 - a / 1.2)); if (a < 0.2) denNo(q, 60 * sc, 0.8); }
      for (const b of QBX.venBan || []) { const a = t - b.t, o = VB[b.j * 2 % Math.max(1, VB.length)]; if (!o || a < 0 || a > 3.5) continue; const f = V3(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y)), q = o.position.clone().addScaledVector(f, 7).add(V3(0, 2.2, 0));
        if (a < 0.5) { dom(true, 0xffd28a, q.x, q.y, q.z, 9 * (1 - a), 0.95); denNo(q, 60, 0.8); } dom(false, 0x8a8680, q.x, q.y + a * 3, q.z, 5 + a * 9, 0.45 * (1 - a / 3.5));
        if (a > 2.5 && QBX.kht) { const S = QBX.kht[b.j % 2], P = tauVT(S, t), w = (b.j * 37) % 7 - 3; dom(false, 0xeef2f2, P.x + w * 40, P.y + 20 * (a - 2.5) * 6, P.z - w * 30, 40 * (a - 2.4), 0.6 * (3.5 - a)); } } }
    // ---- đoàn xe (đêm: đèn gầm che mờ — MINH HOẠ)
    for (const X of DOAN) { const on = t >= X.t0 && t <= X.t1; X.xe.forEach((o, j) => { if (!on) { o.visible = false; return; } const d = X.d0 + X.chieu * (X.v * (t - X.t0) - j * X.cach); if (d < 0 || d > X.D.L) { o.visible = false; return; }
        const q = diemTren(X.D, d), q2 = diemTren(X.D, Math.min(X.D.L, d + 4)), q1 = diemTren(X.D, Math.max(0, d - 4)), y = Math.max(X.D.hp(d), X === QBX.d11 && QBX.phao && QBX.phao.visible ? tideNow + 1.15 : -99), lech = 1.2 * X.chieu, ox = Math.cos(q.yaw) * lech, oz = -Math.sin(q.yaw) * lech;
        o.visible = true; o.position.set(q.x + ox, y, q.z + oz); o.rotation.set(0, q.yaw + (X.chieu < 0 ? Math.PI : 0), 0); o.rotateX(-Math.atan2(X.D.hp(Math.min(X.D.L, d + 4)) - X.D.hp(Math.max(0, d - 4)), 8) * X.chieu);
        if (X.dem) { const f = V3(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y)); dom(true, 0xffd9a0, o.position.x + f.x * 3.4, y + 0.7, o.position.z + f.z * 3.4, 2.4, 0.7); dom(true, 0xffb060, o.position.x + f.x * 9, y + 0.2, o.position.z + f.z * 9, 7, 0.16); }
        else if (j % 2 === 0 && !dem) dom(false, 0xb49a76, o.position.x - Math.sin(o.rotation.y) * 5, y + 1.2, o.position.z - Math.cos(o.rotation.y) * 5, 4, 0.25); }); }
    // ---- đoàn tàu hoả
    for (const X of TAUHOA) { const on = t >= X.t0 && t <= X.t1; X.m.forEach((m, k) => { if (!on) { m.visible = false; return; } const d = X.d0 + X.v * (t - X.t0) - (k ? 7 + (k - 1) * 13.4 + 6.5 : 0); if (d < 0 || d > X.D.L) { m.visible = false; return; }
        const q = diemTren(X.D, d); m.visible = true; m.position.set(q.x, X.D.hp(d) + 0.2, q.z); m.rotation.set(0, q.yaw, 0);
        if (k === 0) for (let j = 0; j < 6; j++) { const w = (t * 0.8 + j / 6) % 1; dom(false, dem ? 0x8a8680 : 0xdedad2, q.x - Math.sin(q.yaw) * (w * 30 - 4.6), m.position.y + 5 + w * 14, q.z - Math.cos(q.yaw) * (w * 30 - 4.6), 2 + w * 9, 0.5 * (1 - w)); } }); }
    // ---- bến phà Gianh (C08), cầu phao đêm (C11)
    if (QBX.pha) { const on = trong(t, 'C08') && t < M('C08', 6) + 6, P = QBX.pha; P.m.visible = on; if (on) { const T2 = 70, u = ((t / T2) % 1), k = u < 0.5 ? sstep(0.05, 0.45, u) : 1 - sstep(0.55, 0.95, u);
        P.m.position.copy(P.a.clone().lerp(P.b, k)).setY(tideNow); P.m.rotation.y = huong(P.a, P.b); for (let j = 0; j < 5; j++) { const w = (t * 0.3 + j / 5) % 1; dom(false, 0xf2f4f4, P.m.position.x, tideNow + 0.4, P.m.position.z, 5 + w * 10, 0.3 * (1 - w)); } } }
    if (QBX.phao) QBX.phao.visible = t >= M('C11', 11) - 2 && t <= H('C11').t1 + 1;
    // ---- cao xạ, súng máy bắn lên khi có máy bay địch (đạn vạch; hướng theo máy bay gần nhất)
    const hot = HR ? (t >= M('C05', 5) + 4 && t < H('C05').t1) : QB ? ((t >= M('C03', 4) && t < M('C03', 13)) || (t >= M('C04', 2) + 8 && t < M('C04', 10) + 8) || (t >= M('C10', 7) && t < M('C10', 9)) || (t >= M('C11', 9) && t < M('C11', 11)))
      : HN ? ((t >= M('C06', 10) && t < H('C06').t1) || (t >= M('C09', 3) + 2 && t < M('C09', 9))) : false;
    if (hot) { const L = CX.filter((o, j) => j % 2 === 0).concat(DS); L.forEach((o, j) => { const p = o.position; if (!ganMay(p.x, p.z, QB ? 30000 : 9000)) return; let tg = null, bd = 1e9; for (const q of dsMayBayDich) { const d = q.distanceTo(p); if (d < bd) { bd = d; tg = q; } }
        const nong = V3(p.x, p.y + 2.2, p.z); for (let k = 0; k < 4; k++) { const ph = (t * 0.9 + k * 0.25 + j * 0.13) % 1; let b;
          if (tg && bd < 9000 * (QB ? 2.5 : 1)) { const r = V3(Math.sin(j * 3 + k) * 80, Math.cos(j + k * 2) * 60, Math.sin(j + k) * 80); b = tg.clone().add(r); }
          else { const a = 2.3 + Math.sin(j * 3 + k) * 0.5 + Math.sin(t * 0.3 + j) * 0.2, el = 1.0 + 0.25 * Math.sin(k + j), L2 = 1600; b = V3(p.x + Math.sin(a) * Math.cos(el) * L2, p.y + Math.sin(el) * L2, p.z + Math.cos(a) * Math.cos(el) * L2); }
          vach(nong.x, nong.y, nong.z, b.x, b.y, b.z, ph, 22 * (QB ? 2 : 1), 1.4 * (QB ? 2 : 1), k % 2 ? 0xff9a3a : 0xffd060);
          if (ph < 0.08 && k === 0) dom(true, 0xffd090, nong.x, nong.y, nong.z, 4, 0.9); }
        if (o.rotation && tg && CX.includes(o)) o.rotation.y = Math.atan2(tg.x - p.x, tg.z - p.z); }); }
    // ---- ra-đa: ăng-ten quay, sóng (MINH HOẠ)
    for (const [j, o] of RADA.entries()) { const at = o.userData.at; if (at) at.rotation.y = t * 0.9 + j * 1.3; const S = o.userData.song; if (!S) continue; const sc = o.scale.x, gn = ganMay(o.position.x, o.position.z, 2600 * sc);
      S.forEach((m, k) => { m.visible = gn && appMode !== 'pov'; if (!m.visible) return; const a = ((t * 0.55 + k / S.length) % 1), dir = (at || o).getWorldDirection(_f).setY(0).normalize(); dir.y = 0.38; dir.normalize();
        const p0 = (at || o).getWorldPosition(_p); m.position.copy(p0).addScaledVector(dir, (2 + a * 85) * sc).add(V3(0, 1.5 * sc, 0)); m.lookAt(m.position.clone().add(dir)); m.scale.setScalar((1.6 + a * 15) * sc); m.material.opacity = 0.95 * (1 - a) * (a < 0.08 ? a / 0.08 : 1); }); }
    // ---- nhà máy đỏ lửa (C01), khói; đèn che của công binh đêm (C07, C11)
    if (HRX.khoi && (trong(t, 'C01') || trong(t, 'C08'))) for (const k of HRX.khoi) { dom(true, 0xff7a30, k.x, k.y + 1, k.z, 5, 0.5 + 0.2 * Math.sin(t * 5)); for (let j = 0; j < 8; j++) { const w = (t * 0.12 + j / 8) % 1; dom(false, 0x6a6460, k.x + w * 50, k.y + w * 110, k.z - w * 20, 8 + w * 34, 0.45 * (1 - w)); } }
    if (QB && QBX.mgc && t >= M('C07', 16) - 1 && t < H('C07').t1) for (let j = 0; j < 7; j++) { const p = KS.sua && KS.sua[j]; if (p) dom(true, 0xffc070, p.x, p.y + 1.6, p.z, 3.2, 0.55 + 0.1 * Math.sin(t * 3 + j)); }
    if (KS.capThem) KS.capThem(t); if (KS.mtCap) KS.mtCap(t);
    mbXong(); ovCap(t, shot); domXong();
  } catch (e) { if (!KS.loi) { KS.loi = 1; console.error('dàn cảnh Miền Bắc 1965', e); } } };
