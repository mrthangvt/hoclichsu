  // ================================================================== BẦU TRỜI theo hồi (mùa khô miền Đông Nam Bộ tháng 12 — MINH HOẠ)
  Object.assign(SKY, {
    'Khô sáng': { top: '#4c84c4', hor: '#c4d2dc', low: '#a8a088', ground: '#6e6048', fog: 0.000055, el: 38, az: 120, sun: '#fff0d8', si: 1.9, hs: '#c0ccd8', hg: '#5c5038', hi: 0.95, cover: 0.25, cc: '#ffffff', cs: '#a8a8a8', exp: 0.86, size: 180, glow: 0.2 },
    'Khô trưa': { top: '#4a80c0', hor: '#ccd6de', low: '#b0a48c', ground: '#6e6048', fog: 0.00005, el: 62, az: 170, sun: '#fffaf0', si: 2.05, hs: '#c4d0dc', hg: '#5c5038', hi: 1.0, cover: 0.22, cc: '#ffffff', cs: '#a8a8a8', exp: 0.86, size: 170, glow: 0.18 },
    'Chiều': { top: '#4a78b4', hor: '#e0c8a4', low: '#a8947a', ground: '#5e5240', fog: 0.00006, el: 22, az: 245, sun: '#ffd9a8', si: 1.7, hs: '#b8c0cc', hg: '#55493a', hi: 0.9, cover: 0.35, cc: '#fff0dc', cs: '#9a948c', exp: 0.92, size: 420, glow: 0.6 },
    'Khói súng': { top: '#7c8088', hor: '#c8bca4', low: '#9c8c74', ground: '#5c5040', fog: 0.0001, el: 26, az: 230, sun: '#ffe0b4', si: 1.5, hs: '#b4b0a8', hg: '#4c4234', hi: 0.95, cover: 0.65, cc: '#d8ccb8', cs: '#8a8070', exp: 0.96, size: 500, glow: 0.55 },
  });
  SKYKEYS.length = 0;
  SKYKEYS.push([0, 'Khô trưa', 0.01], [H('C02').t0, 'Khô sáng', 0.01], [H('C03').t0, 'Khô sáng', 0.01], [M('C03', 7) - 1, 'Đêm', 3], [M('C03', 9), 'Khô sáng', 3],
    [H('C04').t0, 'Đêm', 0.01], [M('C04', 6) - 1, 'Rạng đông', 4], [M('C04', 7), 'Khô sáng', 4], [H('C05').t0, 'Khô sáng', 0.01], [M('C05', 7), 'Khói súng', 6],
    [H('C06').t0, 'Khô sáng', 0.01], [M('C06', 5), 'Hoàng hôn', 4], [M('C06', 7), 'Khô sáng', 3], [M('C06', 9), 'Hoàng hôn', 4],
    [H('C07').t0, 'Đêm', 0.01], [M('C07', 9), 'Rạng đông', 3], [M('C07', 12), 'Đêm', 3],
    [H('C08').t0, 'Khô sáng', 0.01], [M('C08', 5), 'Khô trưa', 4], [M('C08', 11), 'Khói súng', 6], [H('C09').t0, 'Chiều', 0.01], [M('C09', 5), 'Khô trưa', 3], [M('C09', 7), 'Chiều', 3],
    [H('C10').t0, 'Chiều', 0.01], [M('C10', 6), 'Khói súng', 6], [M('C10', 11), 'Hoàng hôn', 8], [H('C11').t0, 'Khô sáng', 0.01], [M('C11', 7), 'Rạng đông', 3], [M('C11', 8), 'Khô sáng', 4],
    [H('C12').t0, 'Khô sáng', 0.01], [H('C13').t0, 'Khô sáng', 0.01], [M('C13', 6), 'Đêm', 3], [M('C13', 8), 'Rạng đông', 3], [M('C13', 9), 'Khô sáng', 4], [H('C14').t0, 'Chiều', 0.01]);
  SKYKEYS.sort((a, b) => a[0] - b[0]);
  KS.dem = (t) => { let k = SKYKEYS[0]; for (const x of SKYKEYS) if (t >= x[0]) k = x; return k[1] === 'Đêm'; };
  /* đèn chớp nổ nhẹ hơn (đồng bằng sáng): */
  { const _dn = denNo; }

  // ================================================================== MÁY QUAY — mỗi cú có chủ thể, đúng cỡ cảnh; cú 'Cxx-yy.k' lấy kho trung – cận của hồi
  const C = {};
  const quanh = (c, r, h, a0, a1, fov = 42, h1) => (u) => { const [p, l, f] = orbit(c, r, h, a0, a1, fov, h1)(u); return [tren(p, 3), l, f]; };
  const vat = (lay, lx, ly, lz, tx, ty, tz, fov = 40, l2) => (u, t) => { const o = typeof lay === 'function' ? lay(t) : lay; const O = o && o.o !== undefined ? o.o : o; if (!O || !(O.visible || O.userData.xa)) return null; const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, O.rotation.y, 0));
    const off = l2 ? V3(lerp(lx, l2[0], ease(u)), lerp(ly, l2[1], ease(u)), lerp(lz, l2[2], ease(u))) : V3(lx, ly, lz); const p = off.applyQuaternion(q).add(O.position); const g = V3(tx, ty, tz).applyQuaternion(q).add(O.position); return [tren(p, 0.6), g, fov]; };
  const cao = (p, dy) => p.clone().setY(Math.max(hG(p.x, p.z), tideNow) + dy);
  const nhinDiem = (c, a, d, h, fov = 46, dy = 1.4) => (u) => { const aa = a + u * 0.25; return [cao(V3(c.x + Math.sin(aa) * d, 0, c.z + Math.cos(aa) * d), h), V3(c.x, hG(c.x, c.z) + dy, c.z), fov]; };
  /* cận khí tài: 0 thấp bên sườn (xích, bánh), 1 trước chéo, 2 bám đuôi, 3 nóc – súng máy, 4 trên cao trung (máy cách thân xe ≥ 3 m) */
  const canXe = (lay, k) => { const kk = [[5.2, 1.0, 3.0, 0, 0.8, -2.0, 44, [5.0, 1.1, -1.0]], [5.5, 2.0, 9.5, 0, 1.4, 0, 46, [4.0, 1.8, 8.5]], [2.2, 3.0, -15, 0, 1.6, 4, 50, [1.6, 3.4, -12]],
      [-3.0, 4.2, -3.6, 0, 2.3, 5, 42, [-2.6, 4.4, -1.8]], [18, 10, 18, 0, 1.2, 0, 46, [20, 11, -6]]][k % 5]; return vat(lay, ...kk.slice(0, 6), kk[6], kk[7]); };
  /* cận trực thăng: 0 cánh quạt + cửa khoang, 1 sườn thấp, 2 đuôi, 3 trước – buồng lái, 4 bay kèm */
  const canTruc = (lay, k) => { const kk = [[-5.5, 4.2, 2.5, 0, 3.8, 0, 46, [-4.6, 4.6, -1.0]], [9, 1.6, 2, 0, 1.6, 0, 46, [8, 1.8, -4]], [3, 3.5, -16, 0, 2.5, 2, 50, [2, 3.2, -13]], [3.2, 2.2, 10, 0, 2, 0, 44, [1.8, 2.4, 9]], [-22, 3, 6, 0, 1.5, 2, 44, [-21, 4, -6]]][k % 5]; return vat(lay, ...kk.slice(0, 6), kk[6], kk[7]); };
  const canNguoi = (lay, a, d = 7, h = 1.7, fov = 46) => (u, t) => { const c = typeof lay === 'function' ? lay(t) : lay; if (!c) return null; const aa = a + u * 0.35; return [cao(V3(c.x + Math.sin(aa) * d, 0, c.z + Math.cos(aa) * d), h), V3(c.x, hG(c.x, c.z) + 1.3, c.z), fov]; };
  const hy = (X) => (X && X.o && X.r ? X.o.position : null);
  /* máy bám hàng quân trên đường Q (đi bên sườn, ngang tầm người) */
  const theoHang = (Q, sF, lui, ngang, h, truoc = 6, fov = 48) => (u, t) => { const s = sF(TW(t)); if (s === null) return null; const q = diemS(Q, Math.max(0, s - lui)), y = huongS(Q, Math.max(0, s - lui)), f = V3(Math.sin(y), 0, Math.cos(y)), sd = V3(f.z, 0, -f.x);
    return [cao(V3(q.x + sd.x * ngang + f.x * truoc, 0, q.z + sd.z * ngang + f.z * truoc), h), V3(q.x - f.x * 4, hG(q.x, q.z) + 1.4, q.z - f.z * 4), fov]; };
  /* máy đặt sau lưng người trong hào, nhìn ra mục tiêu (cảnh bắn trung – cận) */
  const HAO_N = new Map([[D2.hao, 26], [D2.hao2, 12], [TT.hao, 18], [DT.hao, 16], [QG.hao1, 22], [QG.hao2, 18], [QG.hao3, 10]]);
  const SLOT = (Pp, k) => { const n = HAO_N.get(Pp) || 0; return n ? (clamp(Math.round(k * n - 0.5), 0, n - 1) + 0.5) / n : k; };   /* đúng chỗ một người đứng trong hào (trongHao) */
  /* máy qua vai người lính trong hào (người ở tiền cảnh, mục tiêu ở hậu cảnh) */
  const sauHao = (Pp, k, dich, lui = 2.6, h = 1.75, fov = 50) => (u) => { const q = haoDiem(Pp, SLOT(Pp, k)), d = typeof dich === 'function' ? dich() : dich; if (!d) return null; const v = V3(d.x - q.x, 0, d.z - q.z).normalize();
    const y0 = hG(q.x, q.z); lui = Math.min(lui, 2.4); const cx = q.x - v.x * lui + v.z * 0.8, cz = q.z - v.z * lui - v.x * 0.8, cy = Math.max(y0 + Math.min(h, 1.3), hG(cx, cz) + 0.5);
    const dau = y0 + 0.85, p = Math.atan2(dau - cy, Math.hypot(q.x - cx, q.z - cz)) - 0.1; return [V3(cx, cy, cz), V3(cx + v.x * Math.cos(p) * 40, cy + Math.sin(p) * 40, cz + v.z * Math.cos(p) * 40), fov]; };
  const truoc = (Pp, k, dich, d0 = 7, h = 1.5, fov = 46) => (u) => { const q = haoDiem(Pp, SLOT(Pp, k)), dd_ = typeof dich === 'function' ? dich() : dich; const v = V3(dd_.x - q.x, 0, dd_.z - q.z).normalize(); return [cao(V3(q.x + v.x * d0 + v.z * (2 - u), 0, q.z + v.z * d0 - v.x * (2 - u)), h), V3(q.x, hG(q.x, q.z) + 1.3, q.z), fov]; };
  const ban = (c) => (u) => [V3(c.x + 0.45, c.y + 2.0, c.z + 1.35 - u * 0.3), V3(c.x, c.y + 0.9, c.z), 40];
  const M2 = (i) => () => D2.m113[i], Q2_ = KS.Q2;
  const sLeadT = (w) => { if (w < H('C05').t0 - 5) return null; return Math.min(D2.sA, D2.sA - (W_PK - w) * TOC_M); };
  const ngaThe = (Pp, n) => Array.from({ length: n }, (_, i) => haoDiem(Pp, (i + 0.5) / n));
  const nhinM113 = () => { const q = diemS(Q2_, D2.sA - 60); return V3(q.x, hG(q.x, q.z), q.z); };
  const dongT = () => P.dongtrung, qgT = () => P.quanggioi;
  // ---- Hồi 1 (trailer, ghép nhiều thời điểm)
  C['C01-01'] = vat(() => TR.c8a[0], -40, -6, 26, 0, 0, 0, 46, [-34, -4, 4]);
  C['C01-02'] = canTruc(() => TR.c8a[1], 0);
  C['C01-03'] = canXe(M2(1), 0);
  C['C01-04'] = sauHao(QG.hao1, 0.4, qgT, 3, 1.9, 52);
  C['C01-05'] = quanh(P.ap.clone().lerp(P.phuckich, 0.5), 9000, 7000, 0.6, 0.45, 44, 12000);
  // ---- Hồi 2
  const mid = P.ap.clone().lerp(P.sbBaria, 0.45);
  C['C02-01'] = quanh(mid, 14000, 19000, 0.9, 0.75, 42);
  C['C02-05'] = (u) => { const c = P.congT; return [cao(c.clone().add(V3(-26 + u * 6, 0, 18)), 3.2), c.clone().setY(c.y + 2.6), 46]; };
  C['C02-03'] = vat(() => uhC2[0], -34, 6, 22, 0, 1, 4, 46, [-30, 4, -8]);
  C['C02-04'] = canXe(() => D2.tuan[0], 1);
  C['C02-02'] = theoHang(Q2_, (w) => Q2_.L * 0.15 + (w - H('C02').t0) * 3.0, -18, 9, 2.4, 0, 46);
  C['C02-07'] = quanh(P.ap, 760, 260, 2.2, 2.45, 46);
  C['C02-06'] = quanh(mid, 12000, 15000, 0.75, 0.6, 42, 19000);
  // ---- Hồi 3
  C['C03-01'] = (u) => { const c = P.cancu; return [cao(c.clone().add(V3(4.2 - u, 0, 4.0)), 3.6), c.clone().setY(c.y + 0.9), 44]; };
  C['C03-02'] = theoHang(CC.QM, (w) => (w - H('C03').t0) * TOC_DI + 40, 8, 7, 2.2, 6, 48);
  C['C03-03'] = theoHang(CC.QM, (w) => (w - H('C03').t0) * TOC_DI + 40, 2, 2.6, 1.6, 2.5, 40);
  C['C03-07'] = sauHao(D2.hao, 0.45, nhinM113, 3, 1.9, 50);
  C['C03-04'] = (u) => { const b = P.trangtrong.clone().add(V3(-420, 0, -260)); return [cao(b.clone().add(V3(-4 + u, 0, -4)), 2.0), P.trangtrong.clone().setY(P.trangtrong.y + 6), 46]; };
  C['C03-05'] = theoHang(CC.QD, (w) => Math.min(CC.QD.L - 4, (w - H('C03').t0) * TOC_DI + 30), 10, 6, 2.0, 5, 48);
  C['C03-06'] = quanh(P.ap.clone().lerp(P.cancu, 0.4), 9000, 9000, 0.4, 0.3, 42);
  // ---- Hồi 4 (đêm 1 rạng 2/12)
  C['C04-01'] = quanh(P.ap, 1700, 900, 3.4, 3.6, 46);
  C['C04-02'] = (u) => { const a = apP(-250, -A_R - 30), b = apP(-260, -A_R + 2); return [cao(a.clone().add(V3(-6 + u * 2, 0, 0)), 1.4), b.clone().setY(b.y + 1.2), 50]; };
  /* tổ cối 3 người (anh Thắng 04/12): máy chếch trước – bên phải cối ~6 m, thấy đủ nòng, người quỳ ngắm, người nạp đạn, tổ trưởng phía sau */
  C['C04-03'] = (u) => { const X = COI.X[1]; const r = X.lich(0); if (!r) return null; const p = V3(r.x, hG(r.x, r.z), r.z), f = V3(Math.sin(r.yaw), 0, Math.cos(r.yaw)), sd = V3(f.z, 0, -f.x);
    return [cao(p.clone().add(f.clone().multiplyScalar(3.6 - u * 0.6)).add(sd.clone().multiplyScalar(5.2 - u * 0.8)), 2.6), p.clone().add(f.clone().multiplyScalar(-0.6)).setY(p.y + 0.5), 46]; };
  C['C04-04'] = (u) => { const c = P.don; return [cao(c.clone().add(V3(-70 + u * 10, 0, 55)), 18), c.clone().setY(c.y + 2), 46]; };
  C['C04-07'] = (u) => { const a = apP(-260, -A_R - 120); return [cao(a.clone().add(V3(14, 0, -10)), 2.2), apP(-260, -A_R - 20).setY(a.y + 1.4), 48]; };
  C['C04-05'] = (u) => { const X = TR.c4.find((x) => x.o && x.o.visible); if (!X) return null; const p = X.o.position; return [cao(P.lzDT.clone().add(V3(-180, 0, 140)), 18), p.clone(), 48]; };
  C['C04-08'] = (u) => { const X = TR.c4[2]; if (!X.bai) return null; const p = X.bai; return [cao(p.clone().add(V3(40, 0, 30)), 2.4), p.clone().add(V3(0, 1.4, -20)), 48]; };
  C['C04-06'] = quanh(P.ap.clone().lerp(P.chikhu, 0.5), 5200, 5200, 3.6, 3.75, 44);
  // ---- Hồi 5 (9/12, Đường số 2)
  C['C05-01'] = quanh(diemS(Q2_, D2.sA), 1900, 1100, 0.5, 0.65, 44);
  C['C05-02'] = canXe(M2(2), 0);
  C['C05-03'] = canXe(M2(1), 3);
  C['C05-07'] = (u, t) => { const X = D2.uh[0]; if (!X.o || !X.o.visible) return null; const p = X.o.position; return [cao(V3(p.x - 60, 0, p.z + 40), p.y - hG(p.x, p.z) + 20), p.clone(), 46]; };
  C['C05-04'] = sauHao(D2.hao, 0.35, () => { const X = D2.m113[3]; return X.o ? X.o.position : nhinM113(); }, 3.2, 1.9, 50);
  C['C05-05'] = (u) => { const q = diemS(Q2_, D2.sA - 90), y = huongS(Q2_, D2.sA - 90); return [cao(V3(q.x + Math.cos(y) * 120, 0, q.z - Math.sin(y) * 120), 45), V3(q.x, hG(q.x, q.z) + 2, q.z), 46]; };
  C['C05-08'] = canXe(M2(5), 2);
  C['C05-09'] = canXe(M2(0), 1);
  C['C05-06'] = quanh(diemS(Q2_, D2.sA), 5200, 4800, 0.65, 0.8, 44);
  // ---- Hồi 6
  C['C06-01'] = quanh(P.cancu, 260, 120, 1.2, 1.5, 46);
  C['C06-02'] = (u) => { const c = P.cancu.clone().add(V3(-8, 0, -26)); return [cao(c.clone().add(V3(3, 0, -5 + u)), 1.6), c.clone().setY(c.y + 1.2), 42]; };
  C['C06-04'] = ban(P.cancu);
  C['C06-07'] = nhinDiem(CC.tap, 2.2, 40, 6, 48, 1);
  C['C06-03'] = vat(() => AA.X[1], -1.6, 1.7, -2.6, 0, 1.6, 6, 44, [-1.2, 1.6, -2.2]);
  C['C06-05'] = (u) => [cao(CC.kho.clone().add(V3(14 - u * 3, 0, 12)), 2.6), CC.kho.clone().setY(CC.kho.y + 1.2), 46];
  C['C06-08'] = quanh(P.datdo.clone().add(V3(2500, 0, -1500)), 9000, 9000, 0.9, 0.8, 42);
  C['C06-06'] = quanh(P.ap.clone().lerp(P.cancu, 0.4), 8000, 8000, 0.3, 0.15, 42);
  // ---- Hồi 7 (đêm 27/12)
  C['C07-01'] = quanh(P.ap, 1600, 700, 2.9, 3.1, 46);
  C['C07-02'] = (u) => { const b = apP(-300, -A_R + 2); return [cao(apP(-312, -A_R - 26).add(V3(u, 0, 0)), 1.5), b.setY(b.y + 1.1), 50]; };
  C['C07-03'] = (u) => { const a = apP(-300, -A_R - 60); return [cao(a.clone().add(V3(-22, 0, 8)), 2.5), apP(-300, -A_R).setY(a.y + 1.4), 48]; };
  C['C07-04'] = (u, t) => { const v = AP.doc[1], uu = -300 - clamp((TW(t) - M('C07', 2)) * TOC_CHAY, 0, 220); return [cao(apP(uu - 18, v + 1.5), 2.4), cao(apP(uu + 6, v), 1.6), 48]; };
  C['C07-08'] = (u) => { const c = P.coDonTa, p = c.position, y = c.yCo(), a = 3.6 + u * 0.15, x = p.x + Math.sin(a) * 16, z = p.z + Math.cos(a) * 16; const g = hG(p.x, p.z); return [V3(x, Math.max(hG(x, z) + 4, g + 17), z), V3(p.x, g + 4, p.z), 44]; };
  C['C07-05'] = (u) => { const g = P.congD; return [cao(g.clone().add(V3(-9, 0, 6)), 1.8), g.clone().setY(g.y + 1.5).add(V3(20, 0, -6)), 46]; };
  C['C07-09'] = C['C06-03'];
  C['C07-10'] = canTruc(() => TR.c7[2], 1);
  C['C07-06'] = quanh(P.ap.clone().lerp(P.sbBaria, 0.5), 9000, 8000, 0.8, 0.7, 42);
  // ---- Hồi 8 (28/12)
  C['C08-01'] = (u, t) => { const X = TR.c8a.find((x) => x.o && x.o.visible); if (!X) return null; const p = X.o.position, c = P.trangtrong; return [cao(c.clone().add(V3(-380, 0, 330)), 40), p.clone().lerp(c, 0.3), 46]; };
  C['C08-02'] = canTruc(() => TR.c8a[0], 0);
  C['C08-03'] = (u) => { const X = TR.c8a[1]; if (!X.bai) return null; const p = X.bai; return [cao(p.clone().add(V3(-28, 0, 16)), 2.2), p.clone().setY(p.y + 1.4), 48]; };
  C['C08-07'] = sauHao(TT.hao, 0.5, () => P.trangtrong, 3.2, 1.9, 50);
  C['C08-08'] = (u) => { const c = P.trangtrong.clone().lerp(P.lavan, 0.15); return [cao(c.clone().add(V3(60, 0, 80)), 25), c.clone().setY(c.y + 2), 46]; };
  C['C08-04'] = quanh(P.dongtrung.clone().lerp(P.lzDB, 0.5), 3800, 3000, 0.4, 0.5, 44);
  C['C08-09'] = canTruc(() => TR.vt[0], 4);
  C['C08-05'] = vat(() => AA.X[0], -2.8, 1.5, -1.2, 0, 2.4, 7, 48, [-2.6, 1.6, -0.8]);
  /* C08-10 "Các máy bay phải chuyển hướng, đưa quân xuống đồng trũng": toàn đội hình đang vòng rồi xuống thẳng (máy quay cách tâm đội hình ~250 m) */
  const tamC8 = () => { const L = TR.c8b.filter((x) => x.o && x.o.visible); if (!L.length) return null; const c = V3(0, 0, 0); L.forEach((x) => c.add(x.o.position)); return c.multiplyScalar(1 / L.length); };
  C['C08-10'] = (u) => { const c = tamC8(); if (!c) return null; return [cao(c.clone().add(V3(-190 + u * 40, 0, 170)), 22), c.clone().setY(c.y + 6), 46]; };
  C['C08-06'] = quanh(P.dongtrung, 900, 380, 1.6, 1.9, 46);
  C['C08-11'] = sauHao(DT.hao, 0.5, dongT, 3, 1.9, 50);
  C['C08-12'] = quanh(P.dongtrung, 1500, 700, 2.0, 2.15, 46);
  // ---- Hồi 9 (30/12)
  C['C09-01'] = quanh(P.lzTQLC, 1100, 420, 3.8, 4.0, 46);
  C['C09-02'] = canTruc(() => TR.c9[3], 1);
  C['C09-03'] = (u) => { const X = TR.c9[0]; if (!X.bai) return null; const p = X.bai; return [cao(p.clone().add(V3(-20, 0, 18)), 1.9), p.clone().setY(p.y + 1.5), 50]; };
  C['C09-07'] = (u) => { const b = P.quanggioi.clone().add(V3(-300, 0, 240)); return [cao(b.clone().add(V3(-3 + u, 0, -3.5)), 1.9), P.lzTQLC.clone().setY(P.lzTQLC.y + 3), 44]; };
  C['C09-04'] = theoHang(QG.Q, (w) => Math.min(QG.Q.L - 10, (w - M('C09', 4) - 2) * TOC_DI), 12, 9, 2.4, 6, 48);
  C['C09-05'] = (u, t) => { const X = TR.roi; if (!X.o || !X.o.visible) return null; const p = X.o.position; return [cao(QG.roi.clone().add(V3(-160, 0, 120)), 22), p.clone(), 46]; };
  C['C09-08'] = theoHang(QG.Q, (w) => Math.min(QG.Q.L - 10, (w - M('C09', 4) - 2) * TOC_DI), 4, -6, 1.8, 4, 46);
  C['C09-06'] = quanh(P.quanggioi.clone().lerp(P.lzTQLC, 0.5), 2800, 2600, 0.2, 0.3, 44);
  // ---- Hồi 10 (31/12, Quảng Giới)
  C['C10-01'] = quanh(P.quanggioi, 1500, 650, 3.2, 3.4, 46);
  C['C10-07'] = theoHang(QG.Q, (w) => QG.Q.L - 20 - Math.max(0, M('C10', 3) - w) * TOC_DI, 6, 7, 2.0, 5, 48);
  C['C10-02'] = truoc(QG.hao1, 0.55, qgT, 6, 1.4, 44);
  C['C10-03'] = sauHao(QG.hao1, 0.45, qgT, 3, 1.9, 52);
  C['C10-04'] = sauHao(QG.hao2, 0.4, qgT, 2.2, 1.6, 40);
  C['C10-05'] = quanh(P.quanggioi, 620, 230, 2.4, 2.7, 46);
  C['C10-08'] = (u, t) => { const c = P.quanggioi.clone().add(V3(-170, 0, -150)); return [cao(c.clone().add(V3(14, 0, 10)), 2.0), P.quanggioi.clone().setY(P.quanggioi.y + 1.5), 50]; };
  C['C10-09'] = canTruc(() => TR.vt10[0], 4);
  /* C10-10 "Bộ đội áp sát": máy chạy song song tổ xung phong thứ ba (tính đúng như xungPhong ở bien_dao_bg_canh.js) — anh Thắng 04/12: cảnh chạy phải thấy rõ dáng chạy */
  const chayC10 = (ben, d, toi, h, fov) => (u, t) => { const w = TW(t), c = P.quanggioi, A = c.clone().add(V3(240, 0, 40)), q = diemS(QG.Q, QG.Q.L - 40 - 2 * 70), B = V3(q.x, 0, q.z).lerp(A, 0.55);
    const L = A.distanceTo(B), k = clamp((w - M('C10', 7) - 2 * 2.2 - 0.7) * TOC_CHAY / L, 0, 1), m = A.clone().lerp(B, k), f = B.clone().sub(A).normalize(), sd = V3(f.z, 0, -f.x).multiplyScalar(ben);
    const p = m.clone().add(sd.multiplyScalar(d)).add(f.clone().multiplyScalar(toi)); return [cao(p, h), m.clone().add(f.clone().multiplyScalar(toi * 0.4)).setY(hG(m.x, m.z) + 1.2), fov]; };
  C['C10-10'] = chayC10(1, 20, 6, 1.7, 40);
  C['C10-11'] = (u) => { const p = QG.roi.clone().add(V3(-20, 0, 12)); return [cao(p.clone().add(V3(13 - u * 3, 0, 11)), 3.2), p.clone().setY(p.y + 1.6), 46]; };
  C['C10-06'] = quanh(P.quanggioi, 2600, 2600, 3.4, 3.5, 44);
  // ---- Hồi 11
  C['C11-01'] = quanh(P.ap.clone().lerp(P.chikhu, 0.5), 7000, 7000, 3.6, 3.5, 42);
  C['C11-04'] = (u, t) => { const X = TR.c11.find((x) => x.o && x.o.visible); if (!X) return null; return [cao(P.lzDT.clone().add(V3(-260, 0, 200)), 25), X.o.position.clone(), 48]; };
  C['C11-03'] = (u) => { const X = TR.c11[1]; if (!X.bai) return null; const p = X.bai; return [cao(p.clone().add(V3(-24, 0, 18)), 2.2), p.clone().setY(p.y + 1.4), 48]; };
  C['C11-02'] = canXe(() => XCG.c11[0], 3);
  C['C11-05'] = (u) => { const b = P.quanggioi.clone().add(V3(-120, 0, 420)); return [cao(b.clone().add(V3(-8, 0, -10)), 2.1), b.clone().setY(b.y + 1.4), 46]; };
  C['C11-07'] = quanh(P.ap, 1500, 380, 1.0, 1.25, 44);
  C['C11-06'] = quanh(P.ap.clone().lerp(P.chikhu, 0.4), 8500, 8500, 3.5, 3.35, 42);
  // ---- Hồi 12
  C['C12-01'] = (u) => { const c = CC.sung; return [cao(c.clone().add(V3(-3.5 + u * 3, 0, 3.2)), 1.8), c.clone().setY(c.y + 0.3), 44]; };
  C['C12-05'] = quanh(P.ap, 5200, 4200, 0.2, 0.25, 44);
  C['C12-02'] = canXe(M2(0), 1);
  C['C12-04'] = (u) => [cao(QG.roi.clone().add(V3(-22 + u * 6, 0, 16)), 4.5), QG.roi.clone().setY(QG.roi.y + 1.4), 46];
  C['C12-03'] = (u) => { const t2 = CC.leu.position.clone().add(V3(7, 0, 0)); return [cao(t2.clone().add(V3(1.5 - u, 0, 5.5)), 2.3), t2.clone().setY(t2.y + 0.6), 44]; };
  C['C12-06'] = (u) => { const c = P.cancu.clone().add(V3(-8, 0, -26)); return [cao(c.clone().add(V3(2.2, 0, -3.5 + u)), 1.6), c.clone().setY(c.y + 1.5), 38]; };
  // ---- Hồi 13
  C['C13-01'] = quanh(P.ap.clone().lerp(P.cancu, 0.3), 12000, 14000, 0.1, 0.0, 42);
  C['C13-02'] = theoHang(CC.QM, (w) => (w - H('C13').t0) * TOC_DI + 40, 8, 7, 2.2, 6, 48);
  C['C13-03'] = (u) => { const p = CC.radio.position; return [p.clone().add(V3(0.75 - u * 0.15, 0.4, -0.55)), p.clone().add(V3(0, 0.22, 0)), 40]; };
  C['C13-07'] = C['C03-04'];
  C['C13-04'] = C['C03-05'];
  C['C13-08'] = (u) => { const c = P.lavan; return [cao(c.clone().add(V3(9 - u * 2, 0, 8)), 2.1), c.clone().setY(c.y + 1.3), 46]; };
  C['C13-05'] = theoHang(Q2_, (w) => Q2_.L * 0.2 + (w - M('C13', 8)) * 7, -30, 14, 9, 0, 50);
  C['C13-06'] = quanh(P.ap.clone().lerp(P.sbBaria, 0.4), 13000, 16000, 0.5, 0.3, 42, 22000);
  // ---- Hồi 14
  C['C14-01'] = quanh(P.ap, 1800, 650, 0.2, 0.45, 44);
  C['C14-03'] = quanh(P.ap.clone().lerp(P.phuckich, 0.5), 6000, 5200, 0.4, 0.55, 42);
  C['C14-02'] = (u) => [cao(P.congD.clone().add(V3(-10 + u * 2, 0, 8)), 2.4), P.congD.clone().setY(P.congD.y + 4.2), 46];
  C['C14-04'] = (u) => [cao(P.nhaTho.clone().add(V3(-40, 0, 46)), 6 + u * 4), P.nhaTho.clone().setY(P.nhaTho.y + 12), 46];
  C['C14-05'] = quanh(P.ap.clone().lerp(P.sbBaria, 0.45), 12000, 13000, 0.85, 1.0, 44, 18000);

  // ---- KHO CÚ trung – cận theo hồi (nhiều trung – cận khi bắn nhau)
  const cX = (L, n0 = 0) => L.flatMap((X, i) => [canXe(() => X, n0 + i), canXe(() => X, n0 + i + 2)]);
  const cT = (L, n0 = 0) => L.flatMap((X, i) => [canTruc(() => X, n0 + i), canTruc(() => X, n0 + i + 2)]);
  KHO_CU.C01 = [canXe(M2(3), 1), canTruc(() => TR.c8a[2], 1), sauHao(D2.hao, 0.6, nhinM113, 3, 1.8, 50)];
  KHO_CU.C02 = [canXe(() => D2.tuan[1], 0), canXe(() => D2.tuan[2], 2), (u) => [cao(apP(-200, 10).add(V3(0, 0, 6)), 2.0), apP(-140, 10).setY(P.ap.y + 1.4), 46], quanh(P.ap, 700, 160, 1.4, 1.6, 46),
    (u) => { const g = P.congD; return [cao(g.clone().add(V3(14, 0, 10)), 4), g.clone().setY(g.y + 3), 46]; }, canXe(() => D2.tuan[0], 4), (u) => [cao(P.nhaTho.clone().add(V3(50, 0, 40)), 10), P.nhaTho.clone().setY(P.nhaTho.y + 10), 46]];
  KHO_CU.C03 = [ban(P.cancu), (u) => [V3(P.cancu.x - 3.6, P.cancu.y + 2.0, P.cancu.z + 3.4 - u), P.cancu.clone().setY(P.cancu.y + 1), 44], theoHang(CC.QM, (w) => (w - H('C03').t0) * TOC_DI + 40, 20, -6, 1.9, 4, 46),
    theoHang(CC.QM, (w) => (w - H('C03').t0) * TOC_DI + 40, 30, 5, 2.2, 3, 44), sauHao(D2.hao2, 0.5, nhinM113, 3, 1.8, 48), theoHang(CC.QD, (w) => Math.min(CC.QD.L - 4, (w - H('C03').t0) * TOC_DI + 30), 4, -5, 1.8, 3, 46)];
  KHO_CU.C04 = [(u) => { const a = apP(-230, -A_R - 25); return [cao(a.clone().add(V3(8, 0, -6)), 1.6), apP(-240, -A_R + 10).setY(P.ap.y + 1.4), 48]; }, C['C04-03'], (u) => { const c = P.don; return [cao(c.clone().add(V3(30, 0, 30)), 3), c.clone().setY(c.y + 1.5), 48]; },
    (u) => { const c = P.chikhu; return [cao(c.clone().add(V3(-120, 0, 90)), 14), c.clone().setY(c.y + 4), 46]; }, ...cT(TR.c4.slice(0, 2), 1), C['C04-07'], C['C04-08']];
  KHO_CU.C05 = [...cX([D2.m113[0], D2.m113[2], D2.m113[4], D2.m113[6], D2.m113[8]], 0), sauHao(D2.hao, 0.25, () => { const X = D2.m113[2]; return X.o ? X.o.position : nhinM113(); }, 3, 1.8, 48), truoc(D2.hao, 0.5, nhinM113, 7, 1.5, 44),
    sauHao(D2.hao2, 0.5, nhinM113, 3, 1.8, 48), canTruc(() => D2.uh[1], 4), truoc(D2.hao, 0.7, nhinM113, 6, 1.4, 42)];
  KHO_CU.C06 = [C['C06-02'], C['C06-03'], C['C06-05'], C['C06-07'], ban(P.cancu), (u) => [cao(CC.tap.clone().add(V3(-34, 0, 26)), 1.8), CC.tap.clone().setY(CC.tap.y + 1.2), 46], theoHang(CC.QD, (w) => Math.min(CC.QD.L - 4, (w - H('C06').t0) * TOC_DI + 30), 6, 5, 2, 3, 46)];
  KHO_CU.C07 = [C['C07-02'], C['C07-04'], (u) => { const c = P.don; return [cao(c.clone().add(V3(-26, 0, -18)), 2.2), c.clone().setY(c.y + 2), 50]; }, (u, t) => { const v = AP.doc[1], uu = -560 + clamp((TW(t) - M('C07', 2)) * TOC_CHAY, 0, 100); return [cao(apP(uu - 16, v - 6), 2.0), apP(uu + 6, v).setY(P.ap.y + 1.4), 50]; },
    C['C07-05'], C['C07-08'], (u) => { const c = P.lavan.clone().add(V3(-160, 0, -260)); return [cao(c.clone().add(V3(-12, 0, 10)), 2), c.clone().setY(c.y + 1.4), 46]; }, ...cT(TR.c7.slice(0, 2), 0), canXe(() => XCG.c7[0], 1)];
  KHO_CU.C08 = [C['C08-03'], ...cT([TR.c8a[2], TR.c8b[1]], 1), sauHao(TT.hao, 0.3, () => P.trangtrong, 3, 1.8, 48), truoc(TT.hao, 0.5, () => P.trangtrong, 7, 1.5, 44), C['C08-05'], canTruc(() => TR.vt[1], 4),
    sauHao(DT.hao, 0.3, dongT, 3, 1.8, 48), (u) => { const X = TR.c8b[2]; if (!X.bai) return null; return [cao(X.bai.clone().add(V3(22, 0, -18)), 2.0), X.bai.clone().setY(X.bai.y + 1.4), 50]; },
    (u) => { const c = P.dongtrung.clone().add(V3(-260, 0, 90)); return [cao(c.clone().add(V3(-10, 0, 8)), 1.9), P.dongtrung.clone().setY(P.dongtrung.y + 1.4), 50]; }, truoc(DT.hao, 0.6, dongT, 6, 1.4, 42),
    (u) => { const c = P.dongtrung.clone().add(V3(200, 0, 110)); return [cao(c.clone().add(V3(8, 0, 12)), 2.0), P.dongtrung.clone().setY(P.dongtrung.y + 1.4), 50]; }];
  KHO_CU.C09 = [...cT(TR.c9.slice(0, 3), 0), C['C09-03'], C['C09-07'], C['C09-08'], (u) => [cao(QG.roi.clone().add(V3(-40, 0, 30)), 6), QG.roi.clone().setY(QG.roi.y + 2), 46]];
  KHO_CU.C10 = [sauHao(QG.hao1, 0.25, qgT, 3, 1.8, 50), truoc(QG.hao1, 0.35, qgT, 6, 1.4, 42), sauHao(QG.hao2, 0.6, qgT, 3, 1.8, 50), C['C10-08'], truoc(QG.hao2, 0.5, qgT, 6, 1.4, 44), sauHao(QG.hao3, 0.5, qgT, 3, 1.8, 50),
    (u) => { const q = diemS(QG.Q, QG.Q.L - 110); return [cao(V3(q.x + 12, 0, q.z + 9), 1.8), V3(q.x, hG(q.x, q.z) + 1.3, q.z), 48]; }, C['C10-10'], canTruc(() => TR.vt10[1], 4), (u) => { const q = diemS(QG.Q, QG.Q.L - 40); return [cao(V3(q.x - 14, 0, q.z + 10), 2.2), V3(q.x, hG(q.x, q.z) + 1.3, q.z), 48]; }];
  KHO_CU.C11 = [...cX(XCG.c11.slice(0, 3), 0), ...cT(TR.c11.slice(0, 2), 0), C['C11-05'], C['C11-03']];
  KHO_CU.C12 = [C['C12-01'], C['C12-03'], canXe(M2(9), 2), C['C12-04'], C['C12-06'], canXe(M2(4), 3)];
  KHO_CU.C13 = [theoHang(CC.QM, (w) => (w - H('C13').t0) * TOC_DI + 40, 20, -6, 1.9, 4, 46), C['C13-03'], C['C13-08'], theoHang(CC.QD, (w) => Math.min(CC.QD.L - 4, (w - H('C13').t0) * TOC_DI + 30), 6, 5, 2, 3, 46), C['C03-04'], C['C13-05']];
  KHO_CU.C14 = [quanh(P.ap, 900, 200, 0.6, 0.75, 46), (u) => [cao(P.dongtrung.clone().add(V3(-80, 0, 60)), 4), P.dongtrung.clone().setY(P.dongtrung.y + 2), 46], C['C14-02'], quanh(diemS(Q2_, Q2_.L * 0.5), 600, 140, 0.3, 0.5, 46)];
  { const dem = {}; for (const c of STORY.scenes) for (const s of c.shots) { if (!s.goc) continue; const L = KHO_CU[c.id] || []; if (!L.length) continue; dem[c.id] = dem[c.id] || 0; const i0 = dem[c.id]++;
      C[s.id] = (u, t) => { for (let k = 0; k < L.length; k++) { const r = L[(i0 + k) % L.length](u, t); if (r) return r; } return C[s.goc] ? C[s.goc](u, t) : null; }; } }
  /* cảnh bình minh kết phim: tách cú máy vẫn ở trong ấp (không lấy cận trực thăng) */
  { const L = [(u) => [cao(apP(-430 + u * 50, 5), 5), cao(apP(-180 + u * 50, 0), 2), 46], (u) => [cao(apP(160 - u * 40, -255), 12), P.nhaTho.clone().setY(P.nhaTho.y + 5), 42]];
    let i = 0; for (const c of STORY.scenes) for (const s of c.shots) if (s.goc === 'C11-07') C[s.id] = L[i++ % L.length]; }
  /* dân công (Hồi 3 câu 7–8, Hồi 13; Hồi 6 kho dã chiến): cú tách vẫn quay người vác gạo — trung, cận mặt người đi tới, cận bao gạo trên vai (không lấy bàn bản đồ) */
  { const dc = (id) => (w) => Math.min(CC.QD.L - 4, (w - H(id).t0) * TOC_DI + 30);
    const L3 = (id) => [theoHang(CC.QD, dc(id), 12, 5, 2.4, 6, 46), theoHang(CC.QD, dc(id), 2, 1.9, 1.6, 3.6, 38), theoHang(CC.QD, dc(id), 7, -2.2, 1.9, -2.5, 40)];
    const L6 = [(u) => [cao(CC.kho.clone().add(V3(-16 + u * 3, 0, 22)), 1.7), CC.kho.clone().add(V3(-9, 0, 11)).setY(CC.kho.y + 1.2), 40], (u) => [cao(CC.kho.clone().add(V3(4 - u * 2, 0, 14)), 1.6), CC.kho.clone().add(V3(-6, 0, 8)).setY(CC.kho.y + 1.3), 36], theoHang(CC.QD, dc('C06'), 3, 2, 1.7, 3.5, 40)];
    const hm = (w) => (w - H('C03').t0) * TOC_DI + 40, cg = apP(-655, 0);
    const G = { 'C03-05': L3('C03'), 'C13-04': L3('C13'), 'C06-05': L6,
      'C03-02': [theoHang(CC.QM, hm, 3, 1.8, 1.6, 3.5, 38), theoHang(CC.QM, hm, 16, 4.5, 2.2, 6, 44)],
      'C08-10': [(u) => { const X = TR.c8b[5]; if (!X.bai || !X.o || !X.o.visible) return null; const b = X.bai; return [cao(b.clone().add(V3(52 - u * 8, 0, -38)), 3.5), X.o.position.clone().setY(X.o.position.y + 1), 44]; }],
      'C10-10': [chayC10(1, 32, 14, 3, 46), chayC10(-1, 19, 7, 1.5, 34)],
      'C02-07': [(u) => [cao(apP(-735 + u * 8, 26), 2.0), cg.clone().setY(hG(cg.x, cg.z) + 2.6), 44], (u) => [cao(apP(-600 - u * 6, -30), 2.4), apP(-655, 30).setY(P.ap.y + 3), 40]] }, I = {}; C['C13-04'] = G['C13-04'][0];
    for (const c of STORY.scenes) for (const s of c.shots) if (G[s.goc] && s.id !== s.goc) { I[s.goc] = (I[s.goc] || 0) + 1; C[s.id] = G[s.goc][I[s.goc] % G[s.goc].length]; } }
  /* cây đứng chắn giữa máy quay và chủ thể của cú: rừng động bỏ cây gần đường ngắm (RUNG.chan) */
  for (const [id, fn] of Object.entries(C)) { const cu = SHOTS[id]; SHOTS[id] = (u, t) => { let r = null; try { r = fn(u, t); } catch (e) { r = null; } if (r) { const [p] = r; if (!trongR(p, 0.985)) { const k = R * 0.98 / Math.hypot(p.x, p.z); p.x *= k; p.z *= k; } tren(p, 0.5); KS.nhin = r; } return r || (cu ? cu(u, t) : [V3(0, R * 0.4, R * 0.6), V3(0, 0, 0), 45]); }; }

  // ================================================================== ÂM THANH (anh Thắng ý 4: khí tài đi lại, bay đều có tiếng — tiếng theo khoảng cách máy quay)
  window.__bg = { hG, hS, ngonCay, TT, DT, P, D2, TR, XCG, AA, COI, QG, CC, XE, TW, NO, BAN, H, M, ST, KS, VUNG, RUNG, NHA,
    /* kiểm tra trực thăng: thấp hơn ngọn cây (trừ lúc đậu / xuống thẳng / rơi) và giật (gia tốc đứng > 60 m/s²: độ cao gãy khúc / nhảy bậc) — trả về [mã, w, lỗi, số] */
    kiemBay: (buoc = 0.1) => { const L = []; for (const X of XE) { if (!/^uh/.test(X.ma)) continue; let r0 = null, r1 = null;
      for (let w = 0; w < STORY.duration; w += buoc) { const r = X.lich(w); if (!r || !r.bay || (r.hong && w > r.hongW)) { r0 = r1 = null; continue; }
        if (!r.dat && !r.xuong && r.y - Math.max(hG(r.x, r.z), 0) < ngonCay(r.x, r.z) + 3) L.push([X.ma, +w.toFixed(1), 'thấp', +(r.y - hG(r.x, r.z)).toFixed(1)]);
        if (r0 && r1 && Math.abs(r.y - 2 * r0.y + r1.y) > 60 * buoc * buoc && Math.hypot(r.x - r0.x, r.z - r0.z) < 30) L.push([X.ma, +w.toFixed(1), 'giật', +((r.y - 2 * r0.y + r1.y) / buoc / buoc).toFixed(1)]); r1 = r0; r0 = r; } } return L; } };
  KS.amPlan = (id, t) => { const w = TW(t);
    if (id === 'C01') return { gio: 0.12, ak47: 0.34 };
    if (['C02', 'C03', 'C06', 'C13', 'C14'].includes(id)) return { gio: 0.3 };
    if (id === 'C04') return { gio: 0.15, ak47: w > M('C04', 1) && w < M('C04', 6) ? 0.32 : 0 };
    if (id === 'C05') return { gio: 0.15, ak47: w > W_PK ? 0.36 : 0 };
    if (id === 'C07') return { gio: 0.12, ak47: w > M('C07', 1) && w < M('C07', 5) ? 0.34 : 0.04 };
    if (id === 'C08') return { gio: 0.1, ak47: (w > M('C08', 3) && w < M('C08', 9)) || w > M('C08', 9) ? 0.36 : 0.03 };
    if (id === 'C09') return { gio: 0.2, ak47: 0.03 };
    if (id === 'C10') return { gio: 0.08, ak47: w > M('C10', 3) && w < M('C10', 12) ? 0.38 : 0.03 };
    if (id === 'C11') return { gio: 0.2 };
    return { gio: 0.2 }; };
  KS.amThem = (p, cp) => { let uh = 0, uhG = 0, xe = 0, oto = 0;   /* uhG: trực thăng gần (< ~600 m) nghe đủ tiếng rít cánh; xa chỉ còn tiếng đập trầm (trucanxa) */
    for (const X of XE) { if (!X.o || !X.o.visible) continue; const d = cp.distanceTo(X.o.position);
      if (X.ma === 'uh34d' || X.ma === 'uh1b') { if (X.r && (!X.r.dat || X.o.userData.quayCanh) && !(X.r.hong && X.r.y !== undefined && X.r.y - hG(X.r.x, X.r.z) < 2)) { uh = Math.max(uh, clamp(1.15 - d / (X.r && X.r.dat ? 500 : 2200), 0, 1)); uhG = Math.max(uhG, clamp(1.25 - d / 550, 0, 1)); } }
      else if (X.ma === 'm113') { if (X.dang && !(X.r && X.r.hong)) xe = Math.max(xe, clamp(1 - d / 420, 0, 1)); }
      else if (X.ma === 'gmc_cckw' || X.ma === 'jeep_mb' || X.ma === 'm35a2') { if (X.dang) oto = Math.max(oto, clamp(1 - d / 380, 0, 1)); } }
    /* V0.3: trực thăng lướt ngang gần máy quay (đang tiến lại nhanh > 12 m/s, cách < 230 m) → tiếng "baygan" (to dần, Doppler) một lần mỗi lượt */
    const song = (appMode === 'film' && playing) || appMode === 'explore', bay = performance.now() / 1000;
    for (const X of XE) { if (X.ma !== 'uh34d' && X.ma !== 'uh1b') continue; if (!X.o || !X.o.visible || !X.r || X.r.dat) { X._bg = false; X._d0 = undefined; continue; }
      const d = cp.distanceTo(X.o.position), v = X._d0 !== undefined && bay > X._t0 ? (X._d0 - d) / (bay - X._t0) : 0;
      if (song && !X._bg && d < 230 && v > 12 && v < 400) { X._bg = true; amShot('baygan', clamp(1.25 - d / 260, 0.3, 1) * 0.85); }
      if (d > 420) X._bg = false; X._d0 = d; X._t0 = bay; }
    p.trucan = Math.max(p.trucan || 0, 0.9 * uh * uhG); p.trucanxa = Math.max(p.trucanxa || 0, 0.85 * uh * (1 - uhG)); p.xetang = Math.max(p.xetang || 0, 0.75 * xe); p.oto = Math.max(p.oto || 0, 0.8 * oto); return p; };
  KS.amMoc = () => { const L = [], cp = camera.position, vol = (p, r) => clamp(1.15 - cp.distanceTo(p) / r, 0, 1), w = TW(T), dw = w - T;
    for (const e of NO) { if (Math.abs(e.w - w) > 30) continue; const v = vol(e.p, 3500); if (v > 0.06 && L.length < 300) L.push([e.w + Math.min(2, cp.distanceTo(e.p) / 340) - dw, 'no', 0.6 * v]); }
    for (const b of BAN) { if (Math.abs(b.w - w) > 30) continue; const r = b.X.lich(b.w); if (!r) continue; const p = V3(r.x, hG(r.x, r.z), r.z), v = vol(p, 2500); if (v > 0.05 && L.length < 400) L.push([b.w + Math.min(2, cp.distanceTo(p) / 340) - dw, b.X.ma === 'coi82' ? 'coi' : b.X.ma === 'dshk' ? 'dan_' + (1 + (Math.round(b.w * 7) % 4)) : 'pao_' + (1 + (Math.round(b.w * 13) % 4)), (b.X.ma === 'dshk' ? 0.55 : 0.8) * v]); }
    if (Math.abs(TR.W_ROI - w) < 30) L.push([TR.W_ROI - dw, 'no', 0.5], [TR.W_ROI + 7 - dw, 'no', 0.7]);
    /* máy bay cánh quạt yểm trợ bay qua (ngoài khung hình) đúng câu đọc: C05 "Máy bay yểm trợ lượn trên không", C10 "Trên không, những đợt máy bay tìm cách yểm trợ" */
    for (const [m, v] of [[M('C05', 4) + 0.4, 0.55], [M('C05', 4) + 5.5, 0.35], [M('C10', 9) + 0.3, 0.55], [M('C10', 9) + 6, 0.35]]) if (Math.abs(m - w) < 30) L.push([m - dw, 'cq', v]);
    return L; };
  /* giao tranh (V0.3): ngoài tiếng nổ, có từng loạt AK gần / xa và tiếng đạn trúng bắn ngẫu nhiên; cảnh cận, trung to hơn cảnh toàn */
  const coCanh = () => { const c = STORY.scenes.find((c) => T >= c.t0 && T < c.t1), s = c && c.shots.find((s) => T >= s.t0 && T < s.t1), z = s ? s.size : '';
    return z === 'Cận' ? 1.3 : z === 'Trung' ? 1.12 : z === 'Đại toàn' ? 0.55 : 0.8; };
  const CHIEN = () => [[M('C04', 1), M('C04', 6)], [W_PK, H('C05').t1], [M('C07', 1), M('C07', 5)], [M('C08', 3), M('C08', 5)], [M('C08', 9), H('C08').t1], [M('C10', 3), M('C10', 12)]];
  const loat = () => (Math.random() < 0.3 ? 'tl_' + (1 + Math.floor(Math.random() * 3)) : 'dan_' + (1 + Math.floor(Math.random() * 4)));   /* AK + tiểu liên (bản ghi thật) */
  KS.amLap = () => { const f = coCanh(); return [[W_PK, H('C05').t1, 'no', 0.2, 1.8, 2.4], [M('C07', 1), M('C07', 5), 'no', 0.14, 2.2, 3], [M('C08', 9), H('C08').t1, 'no', 0.18, 1.8, 2.6], [M('C10', 3), M('C10', 12), 'no', 0.2, 1.6, 2.4],
    ...CHIEN().flatMap(([a, b]) => [[a, b, loat(), 0.34 * f, 0.45, 1.3], [a, b, loat(), 0.15 * f, 0.3, 0.9], [a, b, 'trung', 0.2 * f, 1.4, 2.6], [a, b, 'nongan', 0.12, 4, 5]])]; };

  // ---------------------------------------------------------------- nút ⏻ Thoát dùng chung; chỗ bắt đầu đi bộ (cổng ấp Bình Giã)
  KS.veTrang = () => { if (window.HLS_THOAT && window.HLS_THOAT.mo) return window.HLS_THOAT.mo(); const u = (PACK.ui && PACK.ui.trangChu) || '/'; if (/^https?:/.test(u)) window.open(u, '_blank', 'noopener'); else location.href = u; };
  KS.diBo = [P.congT.x - 20, P.congT.z + 10];
  apDungCL();
}
