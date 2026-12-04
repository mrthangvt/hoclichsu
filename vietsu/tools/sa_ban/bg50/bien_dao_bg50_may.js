  // ================================================================== BẦU TRỜI theo hồi (đầu thu vùng núi Đông Bắc: sương sớm, nắng hanh, chiều vàng — MINH HOẠ)
  Object.assign(SKY, {
    'Thu sáng': { top: '#5486c0', hor: '#c8d4dc', low: '#a4a48c', ground: '#5e6448', fog: 0.000022, el: 36, az: 115, sun: '#fff2dc', si: 1.85, hs: '#c0ccd8', hg: '#4c5238', hi: 0.95, cover: 0.3, cc: '#ffffff', cs: '#a8a8a8', exp: 0.86, size: 180, glow: 0.2 },
    'Thu trưa': { top: '#4c82c2', hor: '#ccd8e0', low: '#aca890', ground: '#5e6448', fog: 0.00002, el: 58, az: 170, sun: '#fffaf0', si: 2.0, hs: '#c4d0dc', hg: '#4c5238', hi: 1.0, cover: 0.28, cc: '#ffffff', cs: '#a8a8a8', exp: 0.86, size: 170, glow: 0.18 },
    'Sương sớm': { top: '#8a9cb0', hor: '#d4d6d0', low: '#b4b4a6', ground: '#5c6250', fog: 0.00006, el: 12, az: 100, sun: '#ffe6c4', si: 1.3, hs: '#c8ccd0', hg: '#505646', hi: 1.0, cover: 0.7, cc: '#f0f0ec', cs: '#b0b0aa', exp: 0.95, size: 520, glow: 0.7 },
    'Chiều thu': { top: '#4a78b4', hor: '#e2c8a0', low: '#a8947a', ground: '#565a40', fog: 0.000025, el: 20, az: 245, sun: '#ffd8a0', si: 1.7, hs: '#b8c0cc', hg: '#4e4c38', hi: 0.9, cover: 0.35, cc: '#fff0dc', cs: '#9a948c', exp: 0.92, size: 420, glow: 0.6 },
    'Khói súng': { top: '#7c8088', hor: '#c8bca4', low: '#9c8c74', ground: '#5c5040', fog: 0.00004, el: 24, az: 120, sun: '#ffe0b4', si: 1.5, hs: '#b4b0a8', hg: '#4c4234', hi: 0.95, cover: 0.65, cc: '#d8ccb8', cs: '#8a8070', exp: 0.96, size: 500, glow: 0.55 },
  });
  for (const k of ['Đêm', 'Rạng đông', 'Hoàng hôn']) if (SKY[k]) SKY[k].fog = Math.min(SKY[k].fog, 0.00003);   /* sa bàn rộng 54 km: sương mỏng hơn Bình Giã */
  SKYKEYS.length = 0;
  SKYKEYS.push([0, 'Thu sáng', 0.01], [H('C02').t0, 'Thu trưa', 0.01], [H('C03').t0, 'Thu sáng', 0.01], [M('C03', 10), 'Chiều thu', 4],
    [H('C04').t0, 'Thu sáng', 0.01], [M('C04', 9), 'Chiều thu', 3], [M('C04', 11) - 0.5, 'Đêm', 2.5],
    [H('C05').t0, 'Rạng đông', 0.01], [M('C05', 2), 'Sương sớm', 2], [M('C05', 3), 'Khói súng', 4], [M('C05', 13) - 0.5, 'Đêm', 2], [M('C05', 14), 'Khói súng', 3],
    [H('C06').t0, 'Thu sáng', 0.01], [M('C06', 4), 'Thu trưa', 3], [H('C07').t0, 'Thu trưa', 0.01], [M('C07', 9), 'Chiều thu', 4],
    [H('C08').t0, 'Sương sớm', 0.01], [M('C08', 3), 'Thu sáng', 3], [M('C08', 5), 'Khói súng', 5], [H('C09').t0, 'Chiều thu', 0.01], [M('C09', 4), 'Khói súng', 5], [M('C09', 11), 'Chiều thu', 4],
    [H('C10').t0, 'Thu sáng', 0.01], [M('C10', 8), 'Thu trưa', 3], [H('C11').t0, 'Thu trưa', 0.01], [H('C12').t0, 'Thu sáng', 0.01], [M('C12', 8), 'Chiều thu', 6]);
  SKYKEYS.sort((a, b) => a[0] - b[0]);
  KS.dem = (t) => { let k = SKYKEYS[0]; for (const x of SKYKEYS) if (t >= x[0]) k = x; return k[1] === 'Đêm'; };

  // ================================================================== MÁY QUAY — mỗi cú có chủ thể, đúng cỡ cảnh; cú 'Cxx-yy.k' lấy kho trung – cận của hồi
  const C = {};
  const quanh = (c, r, h, a0, a1, fov = 42, h1) => (u) => { const [p, l, f] = orbit(c, r, h, a0, a1, fov, h1)(u); return [tren(p, 3), l, f]; };
  const vat = (lay, lx, ly, lz, tx, ty, tz, fov = 40, l2) => (u, t) => { const o = typeof lay === 'function' ? lay(t) : lay; const O = o && o.o !== undefined ? o.o : o; if (!O || !(O.visible || O.userData.xa)) return null; const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, O.rotation.y, 0));
    const off = l2 ? V3(lerp(lx, l2[0], ease(u)), lerp(ly, l2[1], ease(u)), lerp(lz, l2[2], ease(u))) : V3(lx, ly, lz); const p = off.applyQuaternion(q).add(O.position); const g = V3(tx, ty, tz).applyQuaternion(q).add(O.position); return [tren(p, 0.6), g, fov]; };
  const cao = (p, dy) => p.clone().setY(Math.max(hG(p.x, p.z), tideNow) + dy);
  const nhin = (A, B_, fov = 46, dyB = 1.4) => (u) => [A, B_.clone().setY(hG(B_.x, B_.z) + dyB), fov];
  /* máy đặt cách điểm c một khoảng d theo hướng a (độ cao h trên đất), nhìn vào c; trôi nhẹ theo u */
  const tuGoc = (c, a, d, h, fov = 46, dy = 1.4, troi = 0.18) => (u) => { const aa = a + u * troi; return [cao(V3(c.x + Math.sin(aa) * d, 0, c.z + Math.cos(aa) * d), h), V3(c.x, hG(c.x, c.z) + dy, c.z), fov]; };
  /* cận khí tài (V0.2, anh Thắng 04/12: không lặp cảnh, đổi góc): 0 thấp sườn trái thấy người lái, 1 trước chéo, 2 bám đuôi cao nhìn vào thùng, 3 trên cao trung,
     4 thấp sườn phải lướt qua bánh, 5 nhìn xuống thùng / lính ngồi, 6 đón đầu thấp, 7 ống dài ngang đoàn xe */
  const canXe = (lay, k) => { const kk = [[4.2, 1.4, 3.2, 0, 1.5, -0.8, 44, [4.0, 1.5, 0.8]], [3.0, 2.6, 9.0, 0, 1.4, 0, 46, [2.2, 2.4, 7.5]], [1.0, 3.9, -9, 0, 1.3, -1.5, 46, [0.8, 3.6, -7.2]],
    [10, 9, 6, 0, 1.2, -1, 46, [11, 9.5, -3]], [-4.6, 0.9, -1.2, 0, 1.3, 0.8, 42, [-4.8, 1.0, 2.2]], [0.6, 5.6, -2.6, 0, 1.0, -1.2, 50, [0.4, 5.0, -0.6]],
    [0.8, 1.2, 14, 0, 1.6, 0, 40, [0.6, 1.3, 11]], [26, 5, 4, 0, 1.2, -8, 30, [26, 5, -4]]][k % 8]; return vat(lay, ...kk.slice(0, 6), kk[6], kk[7]); };
  /* cận khẩu sơn pháo: nòng, khoá nòng, kíp pháo */
  const canPhao = (X, k) => { const kk = [[2.6, 1.3, 2.8, 0, 1.0, 1.2, 42, [2.2, 1.2, 1.8]], [-2.4, 1.6, -3.2, 0, 1.1, 0.4, 46, [-1.8, 1.5, -2.4]], [3.5, 2.2, -2.5, 0, 0.9, 3, 46, [3.8, 2.4, -1.0]]][k % 3]; return vat(() => X, ...kk.slice(0, 6), kk[6], kk[7]); };
  /* máy bám hàng quân trên đường Q (đi bên sườn, ngang tầm người) */
  const theoHang = (Q, sF, lui, ngang, h, truoc = 6, fov = 48, nguoc = false) => (u, t) => { const s = sF(TW(t)); if (s === null) return null; const s2 = nguoc ? s + lui : Math.max(0, s - lui), q = diemS(Q, s2), y = huongS(Q, s2) + (nguoc ? Math.PI : 0), f = V3(Math.sin(y), 0, Math.cos(y)), sd = V3(f.z, 0, -f.x);
    return [cao(V3(q.x + sd.x * ngang + f.x * truoc, 0, q.z + sd.z * ngang + f.z * truoc), h), V3(q.x - f.x * 4, hG(q.x, q.z) + 1.4, q.z - f.z * 4), fov]; };
  /* máy qua vai người lính (người ở tiền cảnh, mục tiêu ở hậu cảnh) */
  /* V0.2: r > 0 — nhóm đứng vòng bán kính r quanh p: máy ở sau người ở mép vòng phía mục tiêu; ngắm không ngửa quá ~8° (mục tiêu trên đồi cao không kéo khung hình lên trời) */
  const quaVai = (p, dich, lui = 2.4, h = 1.6, fov = 50, r = 0) => (u) => { const d = typeof dich === 'function' ? dich() : dich, v = V3(d.x - p.x, 0, d.z - p.z).normalize(), y0 = hG(p.x + v.x * r, p.z + v.z * r);
    const cx = p.x + v.x * (r - lui) + v.z * 0.8, cz = p.z + v.z * (r - lui) - v.x * 0.8, cy = Math.max(y0 + h, hG(cx, cz) + 0.6), dn = Math.hypot(d.x - cx, d.z - cz); return [V3(cx, cy, cz), V3(d.x, Math.min(hG(d.x, d.z) + 2, cy + dn * 0.14), d.z), fov]; };
  /* máy bám mũi xung phong (cùng công thức xungPhong ở dàn cảnh): sau – sườn đội hình, nhìn về mục tiêu */
  const bamXung = (A, B_, w0, lui = 9, ngang = 5, h = 2.2, fov = 46) => (u, t) => { const w = TW(t), L = Math.hypot(B_.x - A.x, B_.z - A.z) || 1, k = clamp((w - w0 - 0.6) * TOC_CHAY / L, 0, 1), dx = (B_.x - A.x) / L, dz = (B_.z - A.z) / L, cx = A.x + (B_.x - A.x) * k, cz = A.z + (B_.z - A.z) * k;
    const px = cx - dx * lui + dz * ngang, pz = cz - dz * lui - dx * ngang, py = Math.max(hG(px, pz), hG(cx, cz)) + h, lx = cx + dx * 5, lz = cz + dz * 5; return [V3(px, py, pz), V3(lx, Math.min(hG(lx, lz) + 0.6, py - 0.4), lz), fov]; };   /* nhìn hơi chúc: đội hình ở giữa khung (thanh điều khiển che 1/4 dưới) */
  const ban = (c) => (u) => [V3(c.x + 0.45, c.y + 2.0, c.z + 1.35 - u * 0.3), V3(c.x, c.y + 0.9, c.z), 40];
  const banXa = (c) => (u) => [V3(c.x - 3.6, c.y + 2.0, c.z + 3.4 - u), c.clone().setY(c.y + 1), 44];
  const qpt = (Q, s) => { const q = diemS(Q, s); return V3(q.x, hG(q.x, q.z), q.z); };
  const DKc = P.dongkhe, CXc = P.cocxa, D477 = P.d477, sQL = (k) => qpt(QL, QL.L * k);
  const mid = (a, b, k = 0.5) => a.clone().lerp(b, k);
  const goc = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  /* chủ thể giao tranh: nhóm lính Pháp, mũi tiến công của ta (vị trí như trong DAM — bien_dao_bg50_canh.js) */
  const MUI5 = [[P.camphay, V3(-60, 0, -110)], [P.phiakhoa, V3(140, 0, -40)], [P.yenngua, V3(-30, 0, 150)], [P.dongkhe, V3(120, 0, -120)]].map(([p, v]) => ({ p, A: p.clone().add(v), B: p.clone().add(v.clone().multiplyScalar(0.22)) }));
  const nhomCX = [0, 1, 2, 3].map((g) => { const q = CXc.clone().add(V3((g % 2 ? 1 : -1) * (60 + g * 30), 0, (g < 2 ? 1 : -1) * 70)); q.y = hG(q.x, q.z); return q; });
  const nhom477 = [0, 1, 2, 3].map((g) => qpt(QL, QL.L - 40 - g * 70));
  const ganNhat = (p, L) => L.reduce((b, q) => (q.distanceTo(p) < b.distanceTo(p) ? q : b), L[0]);
  const vaoNhom = (q, tu_, d, h, fov = 46) => tuGoc(q, goc(q, tu_), d, h, fov, 1.2, 0.12);   /* máy đứng phía 'tu_' (hướng địch / ta), cách nhóm d m */
  // ---- Hồi 1: một con đường giữa núi rừng (không mở bằng cháy nổ — bay men sườn núi, đường số 4, bản đồ)
  C['C01-01'] = (u) => { const s = sDK - 2600 + u * 900, q = qpt(Q4, s), y = huongS(Q4, s), sd = V3(Math.cos(y), 0, -Math.sin(y)); return [cao(q.clone().add(sd.clone().multiplyScalar(160)).add(V3(-Math.sin(y) * 120, 0, -Math.cos(y) * 120)), 110), q.clone().add(V3(Math.sin(y) * 260, 20, Math.cos(y) * 260)), 50]; };
  C['C01-02'] = canXe(() => XP.c1[1], 4);
  C['C01-03'] = quanh(mid(P.caobang, P.thatkhe), 34000, 30000, 0.2, 0.32, 42);
  C['C01-07'] = quanh(DKc, 1500, 520, 2.2, 2.6, 44);
  C['C01-04'] = (u) => { const p = ben(Q4, sDK - 1500, 6); return [cao(p.clone().add(V3(9 - u * 2, 0, 7)), 2.0), p.clone().setY(hG(p.x, p.z) + 1.4), 46]; };
  C['C01-05'] = ban(BP.c);
  C['C01-08'] = (u) => { const q = qpt(Q4, sDK - 900 + u * 6), y = huongS(Q4, sDK - 900); return [cao(q.clone().add(V3(Math.cos(y) * 3, 0, -Math.sin(y) * 3)), 1.2), qpt(Q4, sDK - 960), 50]; };
  C['C01-09'] = (u) => [cao(DKc.clone().add(V3(-70 + u * 8, 0, 60)), 14), DKc.clone().setY(DKc.y + 8), 44];
  C['C01-10'] = quanh(mid(P.caobang, P.thatkhe), 30000, 34000, 0.5, 0.58, 42);
  C['C01-06'] = quanh(DKc, 9000, 7000, 0.8, 0.95, 44);
  C['C01-11'] = quanh(DKc, 6000, 4800, 1.0, 1.25, 44, 9000);
  // ---- Hồi 2: phá thế bao vây Việt Bắc
  C['C02-01'] = quanh(mid(P.caobang, P.thatkhe), 36000, 38000, 0.9, 1.0, 42);
  C['C02-02'] = ban(SCH.ban.position);
  C['C02-03'] = canXe(() => XP.c2[0], 0);
  C['C02-07'] = theoHang(MON_TA, (w) => Math.min(MON_TA.L - 2, (w - H('C02').t0) * TOC_DI + 30), 18, -6, 1.9, 4, 46);
  C['C02-04'] = banXa(SCH.ban.position);
  C['C02-05'] = ban(SCH.ban.position);
  C['C02-06'] = quanh(mid(P.sch, DKc), 12000, 11000, 1.4, 1.55, 42);
  // ---- Hồi 3: dân công
  const sDC = (w) => KS.sDC(w, H('C03').t0);
  C['C03-01'] = theoHang(DC, sDC, 30, 14, 6, 6, 46);
  C['C03-02'] = theoHang(DC, sDC, 8, -2.4, 0.7, 2, 50);
  C['C03-03'] = tuGoc(P.cau, 0.9, 16, 4, 46);
  C['C03-05'] = tuGoc(P.kho, 2.4, 40, 14, 46);
  C['C03-04'] = canPhao(PH.keo, 0);
  C['C03-07'] = vat(() => PH.keo, -4.5, 2.4, -12, 0, 1, -4, 48, [-3.5, 2.2, -10]);
  C['C03-08'] = tuGoc(P.kho, 0.6, 14, 2.4, 46);
  C['C03-09'] = tuGoc(P.quany, 3.4, 15, 3, 46);
  C['C03-10'] = tuGoc(P.baitap, 0.2, 45, 6, 46);
  C['C03-11'] = tuGoc(P.cau, 2.6, 60, 22, 46);
  C['C03-06'] = quanh(mid(P.kho, DKc), 4500, 3200, 0.6, 0.75, 44);
  C['C03-12'] = theoHang(DC, sDC, 5, 2, 0.6, 1.5, 52);
  // ---- Hồi 4: chọn Đông Khê
  C['C04-01'] = tuGoc(P.sch, 2.3, 24, 7, 46);
  C['C04-02'] = ban(SCH.ban.position);
  C['C04-03'] = quanh(mid(P.caobang, P.thatkhe), 32000, 30000, 1.6, 1.7, 42);
  C['C04-07'] = quanh(mid(P.caobang, P.thatkhe, 0.55), 32000, 34000, 1.75, 1.85, 42);
  C['C04-08'] = (u) => { const c = SCH.ban.position; return [cao(c.clone().add(V3(-4.6, 0, 2.6 - u * 0.6)), 1.75), c.clone().setY(c.y + 1.3).add(V3(-1.2, 0, 0.2)), 44]; };
  const tu = (w0, f) => (u, t) => (TW(t) < w0() ? null : f(u, t));
  C['C04-06'] = theoHang(TC, (w) => Math.min(TC.L - 2, Math.max(0, w - M('C04', 7) + 1) * TOC_DI + 40), 14, -7, 2.4, 4, 46);
  C['C04-04'] = (u) => { const c = P.nalan, v = V3(DKc.x - c.x, 0, DKc.z - c.z).normalize(); return [cao(c.clone().add(V3(v.x * 9 + v.z * 5, 0, v.z * 9 - v.x * 5)), 2.2), c.clone().setY(c.y + 1.5), 46]; };
  C['C04-05'] = quaVai(P.nalan, DKc, 2.0, 1.6, 30);
  C['C04-09'] = theoHang(MON_TA, (w) => Math.min(MON_TA.L - 4, Math.max(0, w - M('C04', 10)) * TOC_DI + 260), 6, 4, 2, 3, 46);
  C['C04-10'] = quanh(DKc, 900, 320, 3.2, 3.5, 44);
  // ---- Hồi 5: rạng sáng 16/9
  C['C05-01'] = (u) => { const c = P.phao1; return [cao(c.clone().add(V3(-30 + u * 6, 0, 26)), 9), DKc.clone().setY(DKc.y + 20), 48]; };
  C['C05-02'] = canPhao(PH.X[0], 0);
  C['C05-07'] = quanh(DKc, 700, 260, 0.4, 0.7, 46);
  C['C05-08'] = tuGoc(P.camphay, 0.9, 60, 18, 46, 3);
  C['C05-03'] = quaVai(MUI5[0].A.clone().lerp(MUI5[0].B, 0.05), MUI5[0].p, 2.6, 1.6, 50);
  C['C05-04'] = (u) => { const lc = P.camphay.clone().add(V3(9, 0, 0)), v = V3(-0.48, 0, -0.88); return [cao(lc.clone().add(V3(v.x * 12 + 3, 0, v.z * 12)), 2.0), lc.clone().setY(hG(lc.x, lc.z) + 1.2), 46]; };
  C['C05-09'] = bamXung(MUI5[3].A, MUI5[3].B, M('C05', 4) - 0.5 + 3 * 1.4, 10, 5, 3.4, 46);   /* V0.2: bám tổ xung kích (trước nhìn lên trời) */
  C['C05-05'] = tuGoc(P.yenngua, 3.4, 70, 18, 46, 2);
  C['C05-10'] = (u) => { const c = DKc, v = V3(0.7, 0, -0.7); return [cao(c.clone().add(V3(v.x * 22 - 2, 0, v.z * 22)), 1.7), c.clone().add(V3(v.x * 140, 0, v.z * 140)).setY(c.y - 10), 52]; };
  C['C05-11'] = canPhao(PH.X[2], 2);
  C['C05-06'] = (u) => { const p = P.phao1.clone().add(V3(-40, 0, 30)); return [cao(p.clone().add(V3(6, 0, 5)), 1.8), p.clone().setY(hG(p.x, p.z) + 0.6), 46]; };
  C['C05-12'] = quanh(DKc, 650, 220, 1.2, 1.45, 46);
  C['C05-13'] = quanh(DKc, 2600, 1500, 1.6, 1.75, 44);
  // ---- Hồi 6: Đông Khê thất thủ
  C['C06-01'] = quanh(DKc, 420, 150, 2.4, 2.7, 46);
  C['C06-07'] = (u) => [cao(DKc.clone().add(V3(-9 + u, 0, 12)), 2.2), DKc.clone().add(V3(4.6, 0, -3)).setY(DKc.y + 8.5), 46];
  C['C06-02'] = tuGoc(KS.sungThu, 0.5, 7, 2.6, 46, 0.3);
  C['C06-03'] = quanh(DKc, 7000, 6200, 2.0, 2.12, 44);
  C['C06-08'] = quanh(P.caobang, 6000, 4200, 0.4, 0.55, 44);
  C['C06-09'] = quanh(P.thatkhe, 6000, 4200, 3.0, 3.15, 44);
  C['C06-04'] = theoHang(Q4, (w) => sDK + 160 + Math.max(0, w - M('C06', 8) + 1) * TOC_DI, 20, -7, 2.2, 5, 46);
  C['C06-05'] = ban(BP.c);
  C['C06-06'] = quanh(mid(P.caobang, P.thatkhe), 32000, 31000, 2.2, 2.3, 42);
  C['C06-10'] = quanh(mid(DKc, P.thatkhe), 14000, 9000, 2.4, 2.55, 44);
  // ---- Hồi 7: hai binh đoàn
  const sLPf = (w) => Math.max(sNP + 40, sTK - 600 - (w - H('C07').t0) * TOC_DI * 6), sCHf = (w) => clamp(QL.L * 0.45 + (w - H('C07').t0) * TOC_DI, 0, QL.L - 10);
  C['C07-01'] = quanh(mid(P.caobang, P.thatkhe), 33000, 33000, 2.6, 2.7, 42);
  C['C07-02'] = theoHang(Q4, sLPf, 12, 8, 2.2, 4, 46, true);
  C['C07-04'] = theoHang(QL, sCHf, 16, -7, 2.4, 5, 46);
  C['C07-03'] = theoHang(Q4, sLPf, 4, 2.6, 0.8, 1.5, 50, true);
  C['C07-07'] = quanh(mid(P.napa, CXc), 3600, 1500, 0.3, 0.45, 44);
  C['C07-08'] = (u, t) => { const A = P.napa.clone().lerp(P.cocxa, 0.5).add(V3(0, 0, -500)), B_ = P.napa.clone().lerp(P.cocxa, 0.5).add(V3(80, 0, -180)), Qm = PATH([xyz(A), xyz(A.clone().lerp(B_, 0.5).add(V3(40, 0, 0))), xyz(B_)]);
    return theoHang(Qm, (w) => Math.min(Qm.L - 2, (w - H('C07').t0) * TOC_DI + 30), 10, -5, 1.9, 4, 46)(u, t); };
  C['C07-09'] = (u) => { const p = CX.cum[1]; return [cao(p.clone().add(V3(-6, 0, 7)), 2.0), p.clone().setY(p.y + 1.2), 46]; };
  C['C07-05'] = ban(BP.c);
  C['C07-06'] = quanh(mid(P.napa, D477), 9000, 5200, 0.9, 1.0, 44);
  C['C07-10'] = theoHang(QL, sCHf, 10, 6, 2.0, 4, 46);
  C['C07-11'] = quanh(mid(P.namnang, P.napa), 14000, 11000, 1.1, 1.2, 44);
  // ---- Hồi 8: Cốc Xá
  C['C08-01'] = quanh(CXc, 1800, 700, 0.2, 0.45, 44);
  C['C08-07'] = tuGoc(CXc.clone().add(V3(-60, 0, 70)), 1.0, 26, 5, 46);
  C['C08-02'] = quaVai(CX.cum[0], CXc, 2.4, 1.5, 48);
  C['C08-03'] = (u, t) => { const p = CX.cum[2].clone().lerp(CXc, 0.3); return [cao(p.clone().add(V3(10, 0, 8)), 2.2), p.clone().setY(hG(p.x, p.z) + 1.2), 46]; };
  C['C08-04'] = vaoNhom(nhomCX[1], CX.cum[1], 55, 16, 46);
  C['C08-08'] = bamXung(CX.cum[1].clone().lerp(CXc, 0.12), CX.cum[1].clone().lerp(CXc, 0.62), M('C08', 4) + 1 + 1.6, 9, -5, 3.0, 48);
  C['C08-09'] = vaoNhom(nhomCX[0], CX.cum[3], 19, 3.2, 46);   /* V0.2: nhìn vào nhóm lính Pháp chống trả (trước: máy trong vòng người nhìn ra, khung trống) */
  C['C08-10'] = (u, t) => { const a = CXc.clone().add(V3(-40, 0, -30)), b = a.clone().add(V3(-120, 0, -160)), k = clamp((TW(t) - M('C08', 8)) * TOC_CHAY / a.distanceTo(b), 0, 1), q = a.clone().lerp(b, k); q.y = hG(q.x, q.z); return tuGoc(q, goc(q, b) + 0.6, 22, 5, 48)(u); };
  C['C08-06'] = quanh(CXc, 2600, 1500, 0.9, 1.05, 44);
  C['C08-05'] = (u) => { const p = CX.cum[3]; return [cao(p.clone().add(V3(2.4, 0, 2.4)), 1.4), p.clone().setY(p.y + 0.8), 44]; };
  C['C08-11'] = (u) => { const p = CX.cum[1].clone().add(V3(30, 0, 40)); return [cao(p.clone().add(V3(6, 0, 6)), 2), p.clone().setY(p.y + 0.6), 46]; };
  C['C08-12'] = quanh(mid(CXc, D477), 4200, 2400, 1.3, 1.4, 44);
  // ---- Hồi 9: điểm cao 477
  const qQL = (k) => qpt(QL, QL.L - k);
  C['C09-01'] = quanh(D477, 2600, 1100, 0.2, 0.4, 44);
  C['C09-02'] = theoHang(QL, (w) => QL.L - 20 - Math.max(0, M('C09', 2) - w) * TOC_DI, 12, 7, 2.2, 4, 46);
  C['C09-04'] = quaVai(DQ.cum[0], () => qQL(60), 2.4, 1.6, 48);
  C['C09-07'] = (u) => { const p = DQ.cum[1].clone().lerp(qQL(110), 0.4); return [cao(p.clone().add(V3(9, 0, -6)), 2.0), p.clone().setY(hG(p.x, p.z) + 1.2), 46]; };
  C['C09-08'] = bamXung(DQ.cum[1].clone().lerp(qQL(110), 0.2), DQ.cum[1].clone().lerp(qQL(110), 0.75), M('C09', 3) + 1 + 1.5, 10, 6, 3.4, 48);
  C['C09-05'] = (u) => { const p = DQ.cum[2]; return [cao(p.clone().add(V3(2.2, 0, -2.2)), 1.4), p.clone().setY(p.y + 0.8), 44]; };
  C['C09-09'] = quaVai(DQ.cum[1], () => qQL(110), 2.2, 1.5, 48);
  C['C09-10'] = bamXung(DQ.cum[0].clone().lerp(qQL(40), 0.2), DQ.cum[0].clone().lerp(qQL(40), 0.75), M('C09', 3) + 1, 7, -4, 2.8, 48);
  C['C09-03'] = (u) => { const q = qQL(60); return [cao(q.clone().add(V3(5, 0, 3)), 1.9), q.clone().setY(q.y + 1.1), 44]; };
  C['C09-11'] = tuGoc(qQL(60), 2.6, 20, 4.5, 48);
  C['C09-12'] = (u, t) => { const a = qQL(60), k = clamp((TW(t) - M('C09', 11) - 0.5) * TOC_DI, 0, 360), q = a.clone().add(V3(k * 0.707, 0, k * 0.707)); q.y = hG(q.x, q.z); return [cao(q.clone().add(V3(13, 0, -9)), 2.2), q.clone().setY(q.y + 1.3), 46]; };
  C['C09-06'] = quanh(mid(CXc, D477), 6000, 4200, 1.8, 1.95, 44);
  // ---- Hồi 10: Đường số 4 chuyển chủ
  C['C10-01'] = quanh(mid(DKc, P.thatkhe), 26000, 22000, 0.4, 0.5, 42);
  C['C10-02'] = canXe(() => XP.c10[1], 2);
  C['C10-03'] = (u) => { const c = P.thatkhe; return [cao(c.clone().add(V3(-38 + u * 4, 0, 40)), 3), c.clone().setY(c.y + 3), 46]; };
  C['C10-07'] = quanh(P.thatkhe, 14000, 15000, 0.25, 0.35, 42);
  C['C10-04'] = theoHang(Q4, (w) => sDK + 200 + (w - H('C10').t0) * TOC_DI, 14, -7, 2.2, 5, 46);
  C['C10-05'] = quanh(mid(P.caobang, P.thatkhe), 34000, 36000, 0.6, 0.7, 42);
  C['C10-06'] = (u) => { const s = sDK - 3000 + u * 1500, q = qpt(Q4, s); return [cao(q.clone().add(V3(400, 0, 300)), 450), qpt(Q4, s + 2500), 46]; };
  C['C10-08'] = theoHang(DC, (w) => KS.sDC(w, H('C10').t0), 12, 6, 2, 4, 46);
  C['C10-09'] = tuGoc(P.cocxa, 1.2, 140, 30, 46);
  C['C10-10'] = quanh(DKc, 12000, 9500, 2.8, 2.95, 44);
  C['C10-11'] = theoHang(Q4, (w) => sDK + 200 + (w - H('C10').t0) * TOC_DI, 6, 4, 1.8, 3, 46);
  // ---- Hồi 11: những con số
  C['C11-04'] = quanh(mid(P.caobang, P.thatkhe), 36000, 36000, 3.0, 3.1, 42);
  C['C11-01'] = tuGoc(KS.sungThu, 2.0, 6, 2.2, 46, 0.3);
  C['C11-07'] = quanh(mid(P.caobang, P.thatkhe, 0.7), 30000, 32000, 3.2, 3.3, 42);
  C['C11-05'] = theoHang(MON_TA, (w) => Math.min(MON_TA.L - 2, (w - H('C11').t0) * TOC_DI + 30), 14, 6, 1.9, 4, 46);
  C['C11-02'] = tuGoc(P.cau, 4.2, 22, 5, 46);
  C['C11-06'] = tuGoc(P.camphay, 3.6, 18, 3.5, 46, 1);
  C['C11-03'] = tuGoc(P.quany, 0.4, 9, 2.2, 46, 0.4);
  C['C11-08'] = theoHang(DC, (w) => KS.sDC(w, H('C11').t0), 18, -8, 3, 5, 46);
  C['C11-09'] = quanh(mid(DKc, P.thatkhe, 0.3), 24000, 22000, 3.4, 3.5, 42);
  C['C11-10'] = theoHang(MON_TA, (w) => Math.min(MON_TA.L - 2, (w - H('C11').t0) * TOC_DI + 30), 4, -3, 1.6, 3, 48);
  // ---- Hồi 12: bước ngoặt
  C['C12-01'] = (u) => { const s = sDK + 1800 - u * 1200, q = qpt(Q4, s), y = huongS(Q4, s); return [cao(q.clone().add(V3(Math.cos(y) * 140, 0, -Math.sin(y) * 140)), 120), qpt(Q4, s - 500).add(V3(0, 30, 0)), 50]; };
  C['C12-02'] = (u) => { const c = KS.dkDoi; return [cao(c.clone().add(V3(-6 + u * 4, 0, -12)), 2.0), c.clone().add(V3(0, 0, 3)).setY(hG(c.x, c.z) + 1.4), 46]; };
  C['C12-07'] = quanh(mid(DKc, CXc), 9000, 7000, 2.8, 2.9, 44);
  C['C12-04'] = quanh(mid(P.caobang, P.thatkhe), 38000, 40000, 3.8, 3.9, 42);
  C['C12-03'] = canPhao(PH.X[1], 1);
  C['C12-05'] = quanh(DKc, 14000, 6000, 4.0, 4.15, 44, 9000);
  C['C12-08'] = (u) => { const s = sDK - 4000 + u * 900, q = qpt(Q4, s), y = huongS(Q4, s); return [cao(q.clone().add(V3(Math.cos(y) * -120, 0, Math.sin(y) * 120)), 90), qpt(Q4, s + 400).add(V3(0, 10, 0)), 50]; };
  C['C12-09'] = quanh(DKc, 600, 180, 4.4, 4.7, 46);
  C['C12-06'] = quanh(DKc, 3000, 1800, 4.8, 5.1, 44, 4200);

  // ---- KHO CÚ trung – cận theo hồi (nhiều trung – cận khi bắn nhau)
  KHO_CU.C01 = [canXe(() => XP.c1[2], 5), canXe(() => XP.c1[3], 1), C['C01-04'], C['C01-08'], (u) => [cao(DKc.clone().add(V3(30, 0, 34)), 3), DKc.clone().setY(DKc.y + 2), 48], canXe(() => XP.c1[0], 0), canXe(() => XP.c1[4], 7), canXe(() => XP.c1[1], 6)];
  KHO_CU.C02 = [canXe(() => XP.c2[1], 5), theoHang(Q4, (w) => sDK + 200 + (w - H('C02').t0) * TOC_DI, 8, 4, 1.8, 3, 46), C['C02-07'], banXa(SCH.ban.position), canXe(() => XP.c2[2], 2), tuGoc(P.sch, 0.4, 12, 3, 46), canXe(() => XP.c2[0], 6), canXe(() => XP.c2[1], 3)];
  KHO_CU.C03 = [C['C03-02'], C['C03-07'], C['C03-08'], C['C03-09'], C['C03-12'], canPhao(PH.keo, 1), theoHang(DC, sDC, 20, -5, 1.8, 3, 46), tuGoc(P.baitap, 1.4, 22, 2.4, 46)];
  KHO_CU.C04 = [C['C04-08'], C['C04-02'], quanh(DKc, 2600, 1300, 0.5, 0.65, 44), tu(() => M('C04', 9), C['C04-05']), tu(() => M('C04', 7), C['C04-06']), banXa(SCH.ban.position), tu(() => M('C04', 10), C['C04-09']), quanh(mid(DKc, P.thatkhe, 0.15), 6000, 3600, 0.2, 0.3, 44)];
  KHO_CU.C05 = [canPhao(PH.X[1], 1), vaoNhom(MUI5[0].p, MUI5[0].A, 34, 7), C['C05-09'], vaoNhom(MUI5[1].p, MUI5[1].A, 30, 6), canPhao(PH.X[3], 2), vaoNhom(MUI5[3].p, MUI5[3].A, 52, 9),
    C['C05-04'], vaoNhom(MUI5[2].p, MUI5[2].A, 30, 6), quaVai(MUI5[1].A.clone().lerp(MUI5[1].B, 0.1), MUI5[1].p, 2.4, 1.5, 48), C['C05-06']];
  KHO_CU.C06 = [C['C06-07'], C['C06-02'], tuGoc(P.phiakhoa, 1.8, 16, 3, 46), C['C06-04'], theoHang(Q4, (w) => sDK + 160 + Math.max(0, w - M('C06', 8) + 1) * TOC_DI, 6, 3.5, 1.7, 3, 48), C['C06-05']];
  KHO_CU.C07 = [C['C07-03'], C['C07-02'], C['C07-10'], C['C07-05'], C['C07-08'], C['C07-09'], theoHang(QL, sCHf, 4, -2.8, 1.0, 2, 50)];
  KHO_CU.C08 = [vaoNhom(nhomCX[0], CX.cum[0], 26, 4), C['C08-02'], vaoNhom(nhomCX[2], CX.cum[3], 24, 4), C['C08-05'], vaoNhom(nhomCX[3], CX.cum[4], 30, 6), quaVai(CX.cum[2], CXc, 2.4, 1.5, 48), C['C08-07'], C['C08-11'], tuGoc(COI.c, 0.6, 9, 2.2, 46), vaoNhom(nhomCX[1], CX.cum[1], 28, 5)];
  KHO_CU.C09 = [vaoNhom(nhom477[0], DQ.cum[0], 24, 4), C['C09-05'], C['C09-09'], vaoNhom(nhom477[2], DQ.cum[2], 26, 5), C['C09-10'], quaVai(DQ.cum[2], () => qQL(40), 2.4, 1.5, 48), C['C09-03'], vaoNhom(nhom477[3], DQ.cum[3], 30, 6)];
  KHO_CU.C10 = [canXe(() => XP.c10[2], 0), canXe(() => XP.c10[4], 1), C['C10-04'], canXe(() => XP.c10[0], 5), canXe(() => XP.c10[3], 7), canXe(() => XP.c10[5], 4), C['C10-11'], C['C10-08'], C['C10-03']];
  KHO_CU.C11 = [C['C11-01'], C['C11-03'], C['C11-10'], C['C11-02'], C['C11-06'], C['C11-08']];
  KHO_CU.C12 = [C['C12-02'], C['C12-03'], (u) => { const c = KS.dkDoi; return [cao(c.clone().add(V3(9, 0, 4)), 1.8), c.clone().add(V3(0, 0, 2)).setY(hG(c.x, c.z) + 1.5), 48]; }, C['C12-09']];
  { const dem = {}; for (const c of STORY.scenes) for (const s of c.shots) { if (!s.goc) continue; const L = KHO_CU[c.id] || []; if (!L.length) continue; dem[c.id] = dem[c.id] || 0; const i0 = dem[c.id]++;
      C[s.id] = (u, t) => { for (let k = 0; k < L.length; k++) { const j = i0 + k, r = L[j % L.length](u, t); if (!r) continue;
          const vong = Math.floor(j / L.length); if (vong > 0) { const p = r[0].clone(), l = r[1]; r[0] = p; const a = (vong % 2 ? 0.75 : -0.75) * Math.ceil(vong / 2), dx = p.x - l.x, dz = p.z - l.z, c = Math.cos(a), s_ = Math.sin(a), kd = vong % 2 ? 0.8 : 1.15;   /* cú dùng lại trong hồi: xoay máy quanh chủ thể, đổi cự li — không lặp khuôn hình */
            p.x = l.x + (dx * c + dz * s_) * kd; p.z = l.z + (-dx * s_ + dz * c) * kd; p.y = Math.max(p.y, hG(p.x, p.z) + 1.2); }
          return r; } return C[s.goc] ? C[s.goc](u, t) : null; }; } }
  /* cây đứng chắn giữa máy quay và chủ thể của cú: rừng động bỏ cây gần đường ngắm (RUNG.chan) */
  for (const [id, fn] of Object.entries(C)) { const cu = SHOTS[id]; SHOTS[id] = (u, t) => { let r = null; try { r = fn(u, t); } catch (e) { r = null; } if (r) { const [p] = r; if (!trongR(p, 0.985)) { const k = R * 0.98 / Math.hypot(p.x, p.z); p.x *= k; p.z *= k; } tren(p, 0.5); KS.nhin = r; } return r || (cu ? cu(u, t) : [V3(0, R * 0.4, R * 0.6), V3(0, 0, 0), 45]); }; }

  // ================================================================== ÂM THANH (khí tài đi lại có tiếng — theo khoảng cách máy quay; pháo, cối, súng bộ binh theo hồi)
  window.__bg50 = { P, DK, PH, XP, COI, CX, DQ, Q4, QL, LP, DC, XE, TW, NO, BAN, H, M, ST, KS, VUNG, RUNG, NHA, hG: (x, z) => hG(x, z), diemS, huongS, MON_TA };
  KS.amPlan = (id, t) => { const w = TW(t);
    if (id === 'C05') return { gio: 0.12, ak47: w > M('C05', 4) - 1 ? 0.34 : 0.02 };
    if (id === 'C06') return { gio: 0.25, ak47: w < M('C06', 2) ? 0.12 : 0 };
    if (id === 'C08') return { gio: 0.1, ak47: w > M('C08', 3) - 1 && w < M('C08', 13) ? 0.36 : 0.03 };
    if (id === 'C09') return { gio: 0.1, ak47: w > M('C09', 2) && w < M('C09', 10) ? 0.36 : 0.02 };
    return { gio: 0.3 }; };
  KS.amThem = (p, cp) => { let oto = 0;
    for (const X of XE) { if (!X.o || !X.o.visible) continue; const d = cp.distanceTo(X.o.position);
      if (X.ma === 'gmc_cckw' || X.ma === 'jeep_mb') { if (X.dang) oto = Math.max(oto, clamp(1 - d / 380, 0, 1)); } }
    p.oto = Math.max(p.oto || 0, 0.8 * oto); return p; };
  KS.amMoc = () => { const L = [], cp = camera.position, vol = (p, r) => clamp(1.15 - cp.distanceTo(p) / r, 0, 1), w = TW(T), dw = w - T;
    for (const e of NO) { if (Math.abs(e.w - w) > 30) continue; const v = vol(e.p, 3500); if (v > 0.06 && L.length < 300) L.push([e.w + Math.min(2, cp.distanceTo(e.p) / 340) - dw, 'no', 0.6 * v]); }
    for (const b of BAN) { if (Math.abs(b.w - w) > 30) continue; const r = b.X.lich(b.w); if (!r) continue; const p = V3(r.x, hG(r.x, r.z), r.z), v = vol(p, 2500); if (v > 0.05 && L.length < 400) L.push([b.w + Math.min(2, cp.distanceTo(p) / 340) - dw, b.X.ma === 'coi82' ? 'coi' : 'daibac', 0.8 * v]); }
    return L; };
  KS.amLap = () => [[M('C05', 4), M('C06', 1), 'no', 0.16, 2.2, 3], [M('C08', 5), M('C08', 13), 'no', 0.18, 1.8, 2.6], [M('C09', 4), M('C09', 10), 'no', 0.16, 2, 3]];

  // ---------------------------------------------------------------- nút ⏻ Thoát dùng chung; chỗ bắt đầu đi bộ (thị trấn Đông Khê, trên Đường số 4)
  KS.veTrang = () => { if (window.HLS_THOAT && window.HLS_THOAT.mo) return window.HLS_THOAT.mo(); const u = (PACK.ui && PACK.ui.trangChu) || '/'; if (/^https?:/.test(u)) window.open(u, '_blank', 'noopener'); else location.href = u; };
  { const q = diemS(Q4, sDK + 120); KS.diBo = [q.x, q.z]; }
  apDungCL();
}
