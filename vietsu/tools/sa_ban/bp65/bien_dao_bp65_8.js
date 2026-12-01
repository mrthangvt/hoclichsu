
  // ---------------------------------------------------------------- cầu bê tông trên Quốc lộ 1 bị đánh sập (C04, "Những cây cầu bắc qua sông bị đánh sập") — cầu Lý Hòa hôm nay, MINH HOẠ hình dạng
  if (QB && QBX.cauC) { const D = tuyen('ql1'); if (D) { matTuyen(D); const d0 = quangGan(D, QBX.cauC.x, QBX.cauC.z), L1 = [], L2 = [], L3 = [], yC = Math.max(D.hp(d0), tideNow + 6);
      for (let s = -36; s <= 36; s += 6) { const q = diemTren(D, d0 + s), y = Math.max(D.hp(d0 + s), yC - Math.abs(s) * 0.05); const g = vay(9, 0.9, 6.4).rotateY(q.yaw).translate(q.x, y, q.z); (Math.abs(s) < 13 ? L2 : L1).push([g, 0x9b968c]);
        if (s % 18 === 0) L1.push([vay(1.2, 8, 1.2).rotateY(q.yaw).translate(q.x, y - 4.4, q.z), 0x7d786e]); }
      { const q = diemTren(D, d0); L3.push([vay(9, 0.9, 24).rotateZ(0.12).rotateX(0.28).rotateY(q.yaw).translate(q.x, tideNow + 1.2, q.z), 0x8a857a]); for (let k = 0; k < 10; k++) L3.push([vay(1 + rr() * 2, 0.6 + rr(), 1 + rr() * 2).rotateY(rr() * 3).translate(q.x + (rr() - 0.5) * 14, tideNow + 0.6, q.z + (rr() - 0.5) * 14), 0x6e6a62]); }
      scene.add(new THREE.Mesh(gop(L1), vcMat)); QBX.nhipCau = new THREE.Mesh(gop(L2), vcMat); scene.add(QBX.nhipCau); QBX.nhipSap = new THREE.Mesh(gop(L3), vcMat); QBX.nhipSap.visible = false; scene.add(QBX.nhipSap);
      /* cầu tạm bằng gỗ, dầm thép khôi phục (từ cuối cảnh 4) */
      const L4 = []; for (let s = -14; s <= 14; s += 2) { const q = diemTren(D, d0 + s); L4.push([vay(6, 0.4, 2.2).rotateY(q.yaw).translate(q.x, yC - 0.2, q.z), 0x7a6248]); if (s % 6 === 0) L4.push([vay(0.5, 7, 0.5).rotateY(q.yaw).translate(q.x, yC - 3.8, q.z), 0x5c4a36]); }
      QBX.cauTam = new THREE.Mesh(gop(L4), vcMat); QBX.cauTam.visible = false; scene.add(QBX.cauTam); QBX.cauD = { D, d0, yC }; } }
  KS.capThem = (t) => { if (QBX.nhipCau) { const sap = t >= (QBX.tCauSap || 1e9) && t < M('C04', 14); QBX.nhipCau.visible = !sap && !(t >= M('C04', 14)); QBX.nhipSap.visible = sap || t >= M('C04', 14); QBX.cauTam.visible = t >= M('C04', 14); } };

  // ---------------------------------------------------------------- mũi tên trên sa bàn (trắng, đục 0,9; một khối liền; đặt cao hơn đỉnh địa hình dọc đường) — hướng MINH HOẠ
  const MT = [];
  const nangMT = (pts, cao) => { const L = []; for (let i = 0; i < pts.length; i++) { const p = pts[i]; let h = 0; for (let k = -2; k <= 2; k++) { const q = pts[Math.min(pts.length - 1, Math.max(0, i + k))]; h = Math.max(h, hG(q.x, q.z)); } L.push(V3(p.x, Math.max(h, tideNow) + cao, p.z)); } return L; };
  const mtTao = (pts, t0, t1, r, cao) => { if (pts.length < 2) return; const m = muiTen(nangMT(pts, cao), 0xffffff, r); m.material.opacity = 0.9; MT.push({ m, t0, t1 }); };
  const tuyenMT = (D, d0, d1, n = 24) => { const L = []; for (let i = 0; i <= n; i++) { const q = diemTren(D, d0 + (d1 - d0) * i / n); L.push(V3(q.x, 0, q.z)); } return L; };
  if (QB) { const dh = PM('donghoi'), vl = PM('vinhlinh'), qk = MOC.quangkhe ? PM('quangkhe') : dh, ngk = QBX.ngk || dh.clone().add(V3(50000, 0, -14000));
    const cong = (a, b, k = 0.15) => { const m = a.clone().lerp(b, 0.5), r = V3(b.z - a.z, 0, a.x - b.x).multiplyScalar(k); return [a, m.add(r), b]; };
    mtTao(cong(ngk, dh.clone().add(V3(1500, 0, 0))), M('C03', 1), M('C03', 5), 420, 1200); mtTao(cong(ngk.clone().add(V3(0, 0, 9000)), vl.clone().add(V3(2000, 0, 0)), -0.12), M('C03', 1) + 0.8, M('C03', 5), 420, 1200);
    mtTao(cong(ngk.clone().add(V3(-6000, 0, -12000)), qk.clone().add(V3(1200, 0, 0))), M('C04', 2), M('C04', 4), 420, 1200);
    const d12 = KS.d12 || tuyen('d12'); if (d12) { if (!d12.hp) matTuyen(d12); mtTao(tuyenMT(d12, d12.L * 0.15, d12.L * 0.98), M('C08', 7), M('C08', 8) + 2, 520, 900); }
    const q1 = tuyen('ql1'); if (q1) { const a = quangGan(q1, PM('phagianh').x, PM('phagianh').z); mtTao(tuyenMT(q1, a, Math.min(q1.L, a + 26000)), shotT('C11-05').t0 + 3, H('C11').t1, 300, 500); } }
  if (HN && HNX.c09) for (const [j, o] of HNX.c09.entries()) { const hk = PM('hoankiem'); mtTao([V3(o.a.x, 0, o.a.z), V3(o.a.x * 0.5 + hk.x * 0.5, 0, o.a.z * 0.5 + hk.z * 0.5), hk.clone().lerp(V3(o.a.x, 0, o.a.z), 0.12)], H('C09').t0 + 1 + j * 0.8, M('C09', 3), 160, 900); }
  if (HR && HRX.c05) { const c = HRX.cauTam, o = HRX.c05.o1; mtTao([V3(o.a.x, 0, o.a.z), V3(o.a.x * 0.45 + c.x * 0.55, 0, o.a.z * 0.45 + c.z * 0.55 + 1500), c.clone().lerp(V3(o.a.x, 0, o.a.z), 0.1)], M('C05', 5), M('C05', 7), 120, 700); }
  KS.mtCap = (t) => { for (const x of MT) { const on = appMode === 'film' && t >= x.t0 && t < x.t1; muiTenDat(x.m, on, on ? sstep(x.t0, x.t0 + 3, t) : 0); } };

  // ---------------------------------------------------------------- MÁY QUAY từng cú (u: tiến độ trong cú 0..1, t: giây phim) → [vị trí, điểm nhìn, góc]
  const C = {};
  const quanh = (c, r, h, a0, a1, fov = 42, h1, r1) => (u) => { const e = ease(u), rr_ = r1 === undefined ? r : r + (r1 - r) * e; const [p, l, f] = orbit(c, rr_, h, a0, a1, fov, h1)(u); return [kep(tren(p, 4)), l, f]; };
  const dolly = (a, b, la, lb = la, fov = 40) => (u) => { const e = ease(u); return [kep(tren(a.clone().lerp(b, e), 3)), la.clone().lerp(lb, e), fov]; };
  const theoTop = (lay, sau, cao, ngang, fov = 40) => (u, t) => { const r = lay(t); if (!r || !r[0]) return null; const [o, i] = r, p = viTri(o, i, t), f = huongTop(o, i, t), rv = V3(f.z, 0, -f.x);
    return [kep(tren(p.clone().addScaledVector(f, -sau * SB).addScaledVector(rv, ngang * SB).add(V3(0, cao * SB, 0)), 10)), p.clone().addScaledVector(f, 30 * SB), fov]; };
  const theoBay = (o, sau, cao, ngang, fov = 44, sau1, cao1, ngang1) => (u, t) => { if (!o) return null; const e = ease(u), v = bayVT(o, t), rv = V3(v.f.z, 0, -v.f.x), s_ = sau1 === undefined ? sau : sau + (sau1 - sau) * e,
      c_ = cao1 === undefined ? cao : cao + (cao1 - cao) * e, n_ = ngang1 === undefined ? ngang : ngang + (ngang1 - ngang) * e;
    return [kep(tren(v.p.clone().addScaledVector(v.f, -s_ * SB).addScaledVector(rv, n_ * SB).add(V3(0, c_ * SB, 0)), 6)), v.p.clone().addScaledVector(v.f, 25 * SB), fov]; };
  const xeVT = (X, j, t) => { if (!X) return null; const d = X.d0 + X.chieu * (X.v * (t - X.t0) - j * X.cach); if (d < 0 || d > X.D.L) return null; const q = diemTren(X.D, d), lech = 2.0 * X.chieu;
    return { p: V3(q.x + Math.cos(q.yaw) * lech, X.D.hp(d), q.z - Math.sin(q.yaw) * lech), f: V3(Math.sin(q.yaw), 0, Math.cos(q.yaw)).multiplyScalar(X.chieu) }; };
  const theoXe = (X, j, sau, cao, ngang, fov = 46, sau1, cao1, ngang1, nhin = 12) => (u, t) => { const v = xeVT(X, j, t); if (!v) return null; const e = ease(u), rv = V3(v.f.z, 0, -v.f.x),
      s_ = sau1 === undefined ? sau : sau + (sau1 - sau) * e, c_ = cao1 === undefined ? cao : cao + (cao1 - cao) * e, n_ = ngang1 === undefined ? ngang : ngang + (ngang1 - ngang) * e;
    return [kep(tren(v.p.clone().addScaledVector(v.f, -s_).addScaledVector(rv, n_).add(V3(0, c_, 0)), 1.2)), v.p.clone().addScaledVector(v.f, nhin).add(V3(0, 1.5, 0)), fov]; };
  const tauHoaVT = (X, t) => { if (!X) return null; const d = X.d0 + X.v * (t - X.t0); if (d < 0 || d > X.D.L) return null; const q = diemTren(X.D, d); return { p: V3(q.x, X.D.hp(d) + 2, q.z), f: V3(Math.sin(q.yaw), 0, Math.cos(q.yaw)) }; };
  const sungGan = (k, j = 0) => { const L = CX.filter((o) => o.userData.k === k); return L[j] || CX[0]; };
  const tdCam = (k, r, h, a0, a1, fov = 44, h1, r1) => (u) => { const T_ = TD[k]; if (!T_) return null; const c = T_.c.clone(); c.y += 6; return quanh(c, r, h, a0, a1, fov, h1, r1)(u); };
  if (QB) {
    const dh = PM('donghoi'), ph = PM('phagianh'), qk = MOC.quangkhe ? PM('quangkhe') : ph, vl = PM('vinhlinh'), mgc = QBX.mgc || dh, NM = HRX.nm || dh, ql = dpos('donghoi', -1500, -4500);
    // Cảnh 1
    C['C01-01'] = quanh(dh.clone().setY(0), 34000, 30000, 3.3, 3.5, 40);
    C['C01-02'] = quanh(ql.clone().setY(ql.y + 10), 2400, 650, 2.2, 2.9, 44, 520);
    C['C01-03'] = (u, t) => { const c = NM.clone().add(V3(0, 18, 0)); const [p, , f] = quanh(c, 260, 60, 3.6, 4.2, 46)(u); const tr = tauHoaVT(TAUHOA[0], t); return [p, tr && tr.p.distanceTo(c) < 2500 ? c.clone().lerp(tr.p, 0.35 * ease(u)) : c, f]; };
    C['C01-04'] = theoXe(QBX.d01, 2, 2.5, 1.0, 3.6, 50, 5, 1.6, 4.2, 8);
    C['C01-05'] = (u, t) => { const S = QBX.sb && QBX.sb[0]; if (!S) return null; const P = tauVT(S, t), e = sstep(0, 0.75, u), a = dh.clone().add(V3(-1500, 2600, 2500)), b = P.clone().add(V3(-2600, 700, 2300));
      const p = a.clone().lerp(b, e); p.y = lerp(2600, 700, e) + 1600 * Math.sin(Math.PI * e); return [kep(p), dh.clone().lerp(P, Math.min(1, e * 1.3)), 42]; };
    // Cảnh 3
    C['C03-01'] = (u, t) => { const S = QBX.sb && QBX.sb[0]; if (!S) return null; const P = tauVT(S, t), f = V3(Math.sin(S.yaw), 0, Math.cos(S.yaw)), r = V3(f.z, 0, -f.x), sc = S.m.scale.x;
      return [P.clone().addScaledVector(r, (260 + u * 400) * sc).addScaledVector(f, (-120 + u * 60) * sc).add(V3(0, (40 + u * 260) * sc, 0)), P.clone().addScaledVector(f, (40 + u * 200) * sc).add(V3(0, (14 + u * 120) * sc, 0)), 44]; };
    C['C03-02'] = (u, t) => { const o = QBX.c03 && QBX.c03.o1; if (!o) return null; const p = viTri(o, 0, t), f = huongTop(o, 0, t), r = V3(f.z, 0, -f.x); return [kep(tren(p.clone().addScaledVector(f, -900 + u * 300).addScaledVector(r, 420).add(V3(0, 260, 0)), 30)), p.clone().lerp(dh, 0.18 + u * 0.3), 44]; };
    C['C03-03'] = (u) => { const o = sungGan('donghoi'); if (!o) return null; const p = o.position; return [tren(p.clone().add(V3(Math.sin(1 + u * 0.8) * 36, 9 + u * 3, Math.cos(1 + u * 0.8) * 36)), 2), p.clone().add(V3(0, 4, 0)), 46]; };
    C['C03-04'] = (u) => { const o = sungGan('donghoi', 1); if (!o) return null; const p = o.position, y = o.rotation.y; return [p.clone().add(V3(Math.sin(y + 2.5) * 8.5, 3.4, Math.cos(y + 2.5) * 8.5)), p.clone().add(V3(Math.sin(y) * 2, 1.4 + u * 1.5, Math.cos(y) * 2)), 50]; };
    C['C03-05'] = quanh(dh.clone().lerp(vl, 0.4).setY(0), 26000, 16000, 0.4, 0.7, 42, 14000);
    // Cảnh 4
    C['C04-01'] = quanh(qk.clone().setY(0), 30000, 24000, 0.8, 1.0, 40);
    C['C04-02'] = theoTop((t) => [TOP.find((o) => o.t0 >= H('C04').t0 && o.t0 < H('C04').t1), 0], 160, 28, 70, 42);
    C['C04-03'] = (u, t) => { const o = sungGan('quangkhe'); if (!o) return null; const p = o.position, L = TOP.find((x) => t >= x.t0 && t <= x.t1); return [tren(p.clone().add(V3(-22 + u * 10, 4, 18)), 2), L ? p.clone().lerp(viTri(L, 0, t), 0.25) : p.clone().add(V3(0, 300, 0)), 50]; };
    C['C04-04'] = (u) => { const B = QBX.cauD; if (!B) return null; const q = diemTren(B.D, B.d0 + 58 - u * 8), c = diemTren(B.D, B.d0), r = V3(Math.cos(q.yaw), 0, -Math.sin(q.yaw)); return [tren(V3(q.x, B.D.hp(B.d0 + 58) + 5 - u * 1.5, q.z).addScaledVector(r, 7), 1.5), V3(c.x, B.yC - 3, c.z), 50]; };
    C['C04-05'] = theoXe(QBX.d04, 3, 90, 40, 50, 46, 300, 520, 260, 60);
    // Cảnh 7
    C['C07-01'] = quanh(mgc.clone().setY(0), 30000, 24000, 4.0, 4.2, 40);
    C['C07-02'] = (u, t) => { const o = QBX.b52; if (!o) return null; const f = o.f, r = V3(f.z, 0, -f.x), p = mgc.clone().addScaledVector(r, 14000).add(V3(0, 4200, 0)).addScaledVector(f, -3000 + u * 4000); return [kep(p), mgc.clone().lerp(viTri(o, 1, t), 0.55), 42]; };
    C['C07-03'] = (u) => { const p = KS.sua[3]; if (!p) return null; return quanh(p.clone().add(V3(0, 1, 0)), 34, 9, 0.6, 1.3, 48, 7)(u); };
    C['C07-04'] = (u) => { const p = KS.sua[2]; if (!p) return null; return [p.clone().add(V3(4.5 - u, 1.3, 3)), p.clone().add(V3(0, 0.3, 0)), 50]; };
    C['C07-05'] = theoXe(QBX.d07, 2, 36, 9, 12, 46, 70, 24, 18, 30);
    // Cảnh 8
    C['C08-01'] = quanh(NM.clone().add(V3(0, 20, 0)), 1800, 420, 0.5, 1.2, 44, 360);
    C['C08-02'] = (u, t) => { const tr = tauHoaVT(TAUHOA[1], t), d = DONG.length ? DONG.reduce((b, p) => (p.distanceTo(dh) < b.distanceTo(dh) ? p : b), DONG[0]) : dh; if (!tr) return quanh(d.clone().add(V3(0, 3, 0)), 60, 12, 0, 0.6)(u);
      const r = V3(tr.f.z, 0, -tr.f.x); return [tren(tr.p.clone().addScaledVector(r, 46).addScaledVector(tr.f, 30 - u * 50).add(V3(0, 7, 0)), 3), tr.p.clone().addScaledVector(tr.f, -20), 46]; };
    C['C08-03'] = (u, t) => { const P = QBX.pha; if (!P) return quanh(ph.clone().add(V3(0, 10, 0)), 400, 100, 0, 0.6)(u); const c = P.a.clone().lerp(P.b, 0.5); return [c.clone().add(V3(Math.sin(2 + u * 0.7) * 260, 70 - u * 20, Math.cos(2 + u * 0.7) * 260)), P.m.visible ? P.m.position.clone() : c, 44]; };
    C['C08-04'] = (u) => [kep(mgc.clone().add(V3(26000 - u * 6000, 22000, 18000))), mgc.clone().add(V3(-20000, 0, 12000)), 42];
    C['C08-05'] = (u) => { const b = KS.boc; if (!b) return null; const f = V3(Math.sin(b.yaw), 0, Math.cos(b.yaw)), r = V3(f.z, 0, -f.x); return [b.p.clone().addScaledVector(f, -16 + u * 3).addScaledVector(r, 6 - u * 2).add(V3(0, 2.2 + u * 2, 0)), b.p.clone().addScaledVector(f, -8).add(V3(0, 1.2, 0)), 50]; };
    // Cảnh 10
    const kt = QBX.kt || dh.clone().add(V3(16000, 0, -6000));
    C['C10-01'] = (u) => [kep(kt.clone().add(V3(9000 - u * 2500, 7000, 6000))), dh.clone().lerp(kt, 0.6), 42];
    C['C10-02'] = (u, t) => { const S = QBX.kht && QBX.kht[0]; if (!S) return null; const P = tauVT(S, t), f = V3(Math.sin(S.yaw), 0, Math.cos(S.yaw)), r = V3(f.z, 0, -f.x), sc = S.m.scale.x;
      return [P.clone().addScaledVector(r, -150 * sc).addScaledVector(f, (-40 + u * 80) * sc).add(V3(0, 22 * sc, 0)), P.clone().addScaledVector(f, 20 * sc).add(V3(0, 8 * sc, 0)), 44]; };
    C['C10-03'] = (u, t) => { const S = QBX.tt && QBX.tt[0]; if (!S || t < S.t0) return null; const P = tauVT(S, t), f = V3(Math.sin(S.yaw), 0, Math.cos(S.yaw)), r = V3(f.z, 0, -f.x), sc = S.m.scale.x;
      return [P.clone().addScaledVector(f, -30 * sc).addScaledVector(r, 18 * sc).add(V3(0, 7 * sc, 0)), P.clone().addScaledVector(f, 20 * sc), 46]; };
    C['C10-04'] = (u) => { const o = VB[0]; if (!o) return null; const y = o.rotation.y, f = V3(Math.sin(y), 0, Math.cos(y)), r = V3(f.z, 0, -f.x), p = o.position;
      return [tren(p.clone().addScaledVector(f, -9).addScaledVector(r, 3.5 - u * 2).add(V3(0, 2.6, 0)), 1), p.clone().addScaledVector(f, 400).add(V3(0, 12, 0)), 46]; };
    C['C10-05'] = (u) => dolly(kt.clone().add(V3(3000, 900, 1500)), dh.clone().add(V3(5000, 9000, 9000)), dh.clone().lerp(kt, 0.3), dh.clone().add(V3(-6000, 0, -2000)), 42)(u);
    // Cảnh 11
    C['C11-01'] = quanh(dh.clone().setY(0), 32000, 26000, 5.0, 5.2, 40);
    C['C11-02'] = quanh(dh.clone().setY(0), 28000, 20000, 5.2, 5.35, 40);
    C['C11-03'] = quanh(ph.clone().setY(0), 30000, 24000, 5.35, 5.5, 40);
    C['C11-04'] = (u, t) => { const o = sungGan('phagianh'); if (!o) return null; const p = o.position, L = TOP.find((x) => t >= x.t0 && t <= x.t1), tg = L ? viTri(L, 0, t) : p.clone().add(V3(800, 900, 0)), f = tg.clone().sub(p).setY(0).normalize(), r = V3(f.z, 0, -f.x);
      return [tren(p.clone().addScaledVector(f, -19 + u * 4).addScaledVector(r, 8).add(V3(0, 7.5, 0)), 2), p.clone().addScaledVector(f, 26).add(V3(0, 7 + u * 3, 0)), 52]; };
    C['C11-05'] = theoXe(QBX.d11, 2, 24, 7, 12, 50, 64, 38, 34, 26);
  }
  if (HR) {
    const c = HRX.cauTam || PM('hamrong'), cc = c.clone().setY(c.y);
    C['C05-01'] = quanh(cc, 1700, 520, 2.2, 3.0, 44, 380);
    C['C05-02'] = theoTop((t) => [HRX.c05 && HRX.c05.o1, 0], 140, 22, 50, 42);
    C['C05-03'] = (u, t) => { const o = HRX.c05 && HRX.c05.MG[0]; return theoBay(o, 15, 3.2, 8.5, 48, 22, 4.5, 10)(u, t); };
    C['C05-04'] = (u, t) => { const o = HRX.c05 && HRX.c05.MG[0]; return theoBay(o, 30, 6, 12, 46, 220, 70, 160)(u, t); };
    C['C05-05'] = quanh(cc, 5200, 3600, 3.0, 3.4, 42, 4200);
    C['C12-01'] = quanh(cc, 2600, 600, 1.2, 1.7, 44, 420);
    C['C12-02'] = (u) => { const P = HRX.cauP; if (!P) return null; const f = P[P.length - 1].clone().sub(P[0]).setY(0).normalize(), r = V3(f.z, 0, -f.x); return [cc.clone().addScaledVector(r, 120).addScaledVector(f, -40 + u * 30).setY(tideNow + 16), cc.clone().setY(tideNow + 12), 48]; };
    C['C12-03'] = (u) => { const P = HRX.cauP; if (!P) return null; const lo = hG(P[0].x, P[0].z) <= hG(P[P.length - 1].x, P[P.length - 1].z), a = lo ? P[0] : P[P.length - 1], f = (lo ? P[1] : P[P.length - 2]).clone().sub(a).setY(0).normalize(), r = V3(f.z, 0, -f.x), p = a.clone().addScaledVector(f, -30).addScaledVector(r, 9); p.y = hG(p.x, p.z) + 1.7; return [p.clone().addScaledVector(f, u * 4), p.clone().addScaledVector(f, -12).addScaledVector(r, -6).setY(p.y - 0.4), 50]; };
    C['C12-04'] = quanh(cc, 7000, 5200, 1.9, 2.3, 42);
    C['C12-05'] = theoXe(DOAN[0], 4, 40, 12, 18, 46, 900, 1300, 400, 120);
  }
  if (HN) {
    const hk = PM('hoankiem'), lb = HNX.lbP ? HNX.lbP[0].clone().lerp(HNX.lbP[HNX.lbP.length - 1], 0.5) : hk, tam = V3(hk.x + 500, hG(hk.x, hk.z), hk.z - 2600);
    const DTH = tuyen('hangbong') || tuyen('trangtien'); if (DTH) matTuyen(DTH);
    const phoCam = (u0, u1, h, truoc, lech, fov = 50) => (u) => { if (!DTH) return null; const d = DTH.L * (u0 + (u1 - u0) * ease(u)), q = diemTren(DTH, d), q2 = diemTren(DTH, Math.min(DTH.L, d + truoc)); const ox = -Math.cos(q.yaw) * lech, oz = Math.sin(q.yaw) * lech;
      return [V3(q.x + ox, DTH.hp(d) + h, q.z + oz), V3(q2.x, DTH.hp(d) + 1.4, q2.z), fov]; };
    // Cảnh 2
    C['C02-01'] = quanh(tam, 14000, 9000, 3.6, 4.0, 42, 7000);
    C['C02-02'] = (u, t) => { if (t < M('C02', 4) - 0.25) { const P = RADA[RADA.length - 1] || (TD.tdmh && TD.tdmh.rdG); if (!P) return null; return quanh(P.position.clone().add(V3(0, 5, 0)), 34, 9, 0.4, 1.0, 48)(u * 1.6); }
      const p = HNX.migNB; if (!p) return null; const k = clamp((t - M('C02', 4)) / 4, 0, 1); return [p.clone().add(V3(-60 + k * 30, 9 - k * 3, -40 + k * 70)), p.clone().add(V3(20 + k * 10, 1.5, 10)), 46]; };
    C['C02-03'] = phoCam(0.25, 0.42, 3.4, 40, 3.5, 54);
    C['C02-04'] = (u) => { const o = DS[0]; if (!o) return null; const p = o.position; return [p.clone().add(V3(Math.sin(u * 0.8) * 6 + 4, 2.2, 5.5)), p.clone().add(V3(0, 1.4 + u * 2, -2)), 48]; };
    C['C02-05'] = quanh(lb.clone().setY(tideNow + 12), 700, 160, 4.4, 5.0, 44, 1600, 2400);
    // Cảnh 6
    C['C06-01'] = tdCam('tdmh', 1100, 650, 1.0, 1.5, 44, 120, 320);
    C['C06-02'] = tdCam('tdmh', 42, 8, 2.0, 2.6, 48);
    C['C06-03'] = tdCam('tdmh', 26, 5, 2.6, 2.8, 48);
    C['C06-04'] = (u, t) => { const e = TL.find((x) => x.td === 'tdmh' && x.t0 >= M('C06', 9) - 1); if (!e) return null; const bp = e.b.position, tp = viTri(e.o, e.i, e.tHit), k = clamp((t - e.t0) / (e.tHit - e.t0), 0, 1);
      const f = tp.clone().sub(bp).setY(0).normalize(); return [bp.clone().addScaledVector(f, -45).add(V3(18, 9 + k * 30, 0)), bp.clone().lerp(tp, Math.min(1, 0.05 + k * 1.05)), 50]; };
    C['C06-05'] = tdCam('tdmh', 7500, 4200, 3.0, 3.4, 42);
    // Cảnh 9
    C['C09-01'] = quanh(tam, 16000, 11000, 4.2, 4.4, 40);
    C['C09-02'] = (u) => { const P = RADA[0]; if (!P) return null; return quanh(P.position.clone().add(V3(0, 5, 0)), 40, 10, 1.4, 2.0, 48)(u); };
    C['C09-03'] = (u, t) => { const o = HNX.mig21 && HNX.mig21[0]; if (!o) return null; if (t < o.t0) { const p = bayVT(o, o.t0).p; return [p.clone().add(V3(-25, 6, -18)), p, 46]; } return theoBay(o, 12, 2.4, 6, 50, 26, 5, 10)(u, t); };
    C['C09-04'] = (u, t) => { const T_ = TD.tdmh; if (!T_) return null; const c = T_.c, L = TOP.find((x) => t >= x.t0 && t <= x.t1 && x.t0 >= H('C09').t0); return [tren(c.clone().add(V3(90 - u * 40, 30, 70)), 4), L ? c.clone().lerp(viTri(L, 0, t), 0.35) : c.clone().add(V3(0, 800, 0)), 50]; };
    C['C09-05'] = quanh(tam, 9000, 6500, 4.6, 5.1, 42, 1400, 3200);
  }
  for (const [id, fn] of Object.entries(C)) { const cu = SHOTS[id]; SHOTS[id] = (u, t) => { let r = null; try { r = fn(u, t); } catch (e) { r = null; } return r || (cu ? cu(u, t) : [V3(0, R * 0.4, R * 0.6), V3(0, 0, 0), 45]); }; }
