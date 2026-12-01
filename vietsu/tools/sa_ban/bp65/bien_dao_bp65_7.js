
  // ---------------------------------------------------------------- người (MINH HOẠ, chỉ vẽ khi máy quay gần): kíp pháo, dân quân, kíp tên lửa, công binh, thanh niên xung phong, nông dân, người sơ tán, người bốc hàng
  // mẫu: 'qgp' bộ đội cầm súng, 'kt' bộ đội không súng (kíp khí tài, công binh), 'nb1..3' dân áo bà ba nón lá (tạm dùng mẫu dân Nam bộ của gói HCM 1975 — MINH HOẠ, cần mẫu nông dân miền Bắc 1965),
  // 'danNam1..3', 'danNu0..3' dân đô thị (gói HCM). Bộ đội ta đi thẳng, đứng thẳng (bài học ĐBPK 26/11).
  const ph = (i) => (i * 0.37) % 1;
  const nb = (i) => 'nb' + (1 + (i % 3));
  /* điểm công binh, thanh niên xung phong sửa đường (đêm C07; C04 bên cầu sập; C12 bên cầu Hàm Rồng) */
  KS.sua = [];
  if (QB && QBX.mgc) { const D = tuyen('d12'); if (D) { matTuyen(D); const d0 = quangGan(D, QBX.mgc.x, QBX.mgc.z); for (let j = 0; j < 7; j++) { const dd = clamp(d0 - 300 + j * 90, 0, D.L), q = diemTren(D, dd); KS.sua.push(V3(q.x + Math.cos(q.yaw) * 5, D.hp(dd), q.z - Math.sin(q.yaw) * 5)); } KS.d12 = D; } }
  const DONG = (TI.dong || []).map(([x, z]) => V3(x, hG(x, z), z));
  DAM.push((t) => {
    // kíp pháo cao xạ 37 mm: 5 người quanh khẩu (2 người nạp đạn, 1 ngắm, 2 đứng sau) — bắn thì động tác 'ngam'
    const hot = (HR && t >= M('C05', 5)) || (QB && !trong(t, 'C08')) || (HN && (trong(t, 'C06') || trong(t, 'C09') || trong(t, 'C02')));
    CX.forEach((o, j) => { const p = o.position; if (!ganMay(p.x, p.z, 380)) return; const y = o.rotation.y, c = Math.cos(y), s_ = Math.sin(y);
      [[-1.8, -2.2, 'kt', 'nhat'], [1.8, -2.2, 'kt', 'tha'], [0, -3.2, 'qgp', hot ? 'ngam' : 'quansat'], [-3.2, 1.2, 'qgp', 'dung'], [3.2, 1.0, 'kt', 'dung']].forEach(([a, b, ten, clip], i) => {
        const x = p.x + a * c + b * s_, z = p.z - a * s_ + b * c; dongDat(ten, clip, t, ph(i + j), x, hG(x, z), z, y, 1, j * 5 + i); }); });
    // dân quân bên súng máy 12,7 mm (C02 luyện tập; khi có máy bay thì ngắm bắn)
    DS.forEach((o, j) => { const p = o.position; if (!ganMay(p.x, p.z, 300)) return; for (let i = 0; i < 3; i++) { const x = p.x - 1.4 + i * 1.4, z = p.z - 1.6; dongDat(i === 1 ? 'qgp' : nb(i + j), i === 1 ? 'ngam' : 'dung', t, ph(i + j), x, hG(x, z), z, o.rotation.y, 1, 100 + j * 3 + i); } });
    // pháo ven bờ (C10): kíp pháo 4 người
    VB.forEach((o, j) => { const p = o.position; if (!ganMay(p.x, p.z, 500)) return; const y = o.rotation.y, c = Math.cos(y), s_ = Math.sin(y);
      [[-2, -4, 'kt', 'nhat'], [2, -4, 'kt', 'tha'], [0, -5.5, 'qgp', 'quansat'], [-3.5, -1, 'qgp', 'dung']].forEach(([a, b, ten, clip], i) => { const x = p.x + a * c + b * s_, z = p.z - a * s_ + b * c; dongDat(ten, clip, t, ph(i + j), x, hG(x, z), z, y, 1, 140 + j * 4 + i); }); });
    // trận địa tên lửa: mỗi bệ 4 người không súng thao tác + 1 người cầm súng gác; cạnh xe điều khiển 3 + 1
    for (const T_ of Object.values(TD)) { const c = T_.c; if (!ganMay(c.x, c.z, 900)) continue;
      T_.be.forEach((b, i) => { const p = b.position, rx = p.x - c.x, rz = p.z - c.z, rl = Math.hypot(rx, rz) || 1, ux = rx / rl, uz = rz / rl, vx = -uz, vz = ux;
        [[5.2, -2.8, 'dung'], [6.0, -0.9, i % 2 ? 'nhat' : 'dung'], [5.8, 1.2, 'chongnanh'], [4.6, 3.1, i % 3 ? 'vuon' : 'dung']].forEach(([a, l, clip], j) => { const x = p.x + ux * a + vx * l, z = p.z + uz * a + vz * l; dongDat('kt', clip, t, ph(i * 5 + j), x, hG(x, z), z, Math.atan2(p.x - x, p.z - z), 1, 200 + i * 5 + j); });
        const x = p.x + ux * 13 + vx * 3.5, z = p.z + uz * 13 + vz * 3.5; dongDat('qgp', 'dung', t, ph(i + 30), x, hG(x, z), z, Math.atan2(ux, uz), 1, 240 + i); });
      for (let i = 0; i < 4; i++) { const x = c.x - 9 + i * 2.2, z = c.z + 5; dongDat(i === 3 ? 'qgp' : 'kt', i === 3 ? 'dung' : ['dung', 'chongnanh', 'dung'][i], t, ph(i + 3), x, hG(x, z), z, Math.PI, 1, 250 + i); } }
    for (const [j, o] of RADA.entries()) { const p = o.position; if (!ganMay(p.x, p.z, 500)) continue; const cr = Math.cos(o.rotation.y), sr = Math.sin(o.rotation.y);
      [[-3.6, 3.4, 'kt', 'dung'], [-3.4, 0.6, 'kt', 'chongnanh'], [3.8, 4.6, 'qgp', 'dung'], [4.2, -4.4, 'qgp', 'dung']].forEach(([dx, dz, ten, clip], i) => { const x = p.x + dx * cr + dz * sr, z = p.z - dx * sr + dz * cr; dongDat(ten, clip, t, ph(i + j), x, hG(x, z), z, Math.atan2(p.x - x, p.z - z) + (ten === 'qgp' ? Math.PI : 0), 1, 270 + j * 4 + i); }); }
    // MiG-17 ở Nội Bài (C02): kíp kỹ thuật, phi công bên máy bay
    if (HN && HNX.mig17 && trong(t, 'C02')) HNX.mig17.forEach((m, j) => { const p = m.position; if (!ganMay(p.x, p.z, 260)) return; for (let i = 0; i < 3; i++) { const a = m.rotation.y + Math.PI / 2, x = p.x + Math.sin(a) * (3 + i * 1.3), z = p.z + Math.cos(a) * (3 + i * 1.3); dongDat(i ? 'kt' : 'qgp', i ? (i === 1 ? 'vuon' : 'dung') : 'dung', t, ph(i + j), x, hG(x, z), z, a + Math.PI, 1, 290 + j * 3 + i); } });
    // Hà Nội C02: người dân đào hầm trú ẩn (cạnh nắp hầm), đoàn người sơ tán đi dọc phố (gồng gánh — MINH HOẠ)
    if (HN && HNX.ham && trong(t, 'C02')) { let n = 0; for (const p of HNX.ham) { if (n > 26) break; if (!ganMay(p.x, p.z, 260)) continue; dongDat(n % 3 ? 'kt' : nb(n), n % 3 ? (n % 2 ? 'nhat' : 'tha') : 'dung', t, ph(n), p.x + 1.4, p.y, p.z - 0.9, n * 0.7, 1, 320 + n); n++; }
      const D = tuyen('hangbong') || tuyen('trangtien'); if (D) { matTuyen(D); for (let i = 0; i < 30; i++) { const d = ((i * 23 + t * 1.1) % D.L), q = diemTren(D, d), x = q.x - Math.cos(q.yaw) * (3 + (i % 3)), z = q.z + Math.sin(q.yaw) * (3 + (i % 3)); if (!ganMay(x, z, 300)) continue;
          dongDat(i % 4 ? nb(i) : ('danNu' + (i % 4)), 'di', t, ph(i), x, D.hp(d), z, q.yaw, 1, 360 + i); } } }
    // nông dân trên đồng (C01, C08, C12)
    if ((HR && trong(t, 'C12')) || (QB && (trong(t, 'C01') || (trong(t, 'C08') && t < M('C08', 6))))) DONG.forEach((p, i) => { if (!ganMay(p.x, p.z, 340)) return; for (let k = 0; k < 4; k++) { const x = p.x + Math.sin(i * 3 + k * 1.7) * 9, z = p.z + Math.cos(i * 5 + k * 2.1) * 9; dongDat(nb(i + k), k % 2 ? 'dung2' : 'dung', t, ph(i + k), x, hG(x, z), z, i + k, 1, 400 + (i * 4 + k) % 120); } });
    // công binh, thanh niên xung phong lấp hố bom dưới đèn che (C07 đêm), sửa cầu (C04)
    if (QB && t >= M('C07', 15) - 1 && t < H('C07').t1) KS.sua.forEach((p, j) => { if (!ganMay(p.x, p.z, 300)) return; for (let i = 0; i < 6; i++) { const x = p.x + Math.sin(i * 1.1 + j) * 4, z = p.z + Math.cos(i * 1.3 + j) * 4; dongDat(i % 3 === 2 ? nb(i + j) : 'kt', ['nhat', 'tha', 'dung', 'nhat', 'vuon', 'tha'][i], t, ph(i + j), x, hG(x, z), z, i * 1.1 + j, 1, 520 + j * 6 + i); } });
    if (QB && QBX.cauD && t >= QBX.tCauSap + 2 && t < H('C04').t1) { const { D, d0 } = QBX.cauD; for (let i = 0; i < 16; i++) { const sg = i % 2 ? 1 : -1, d = d0 + sg * (34 + (i >> 1) * 3.2), q = diemTren(D, d), l = ((i >> 1) % 3 - 1) * 2.6, x = q.x + Math.cos(q.yaw) * l, z = q.z - Math.sin(q.yaw) * l;
      if (!ganMay(x, z, 350)) continue; dongDat(i % 3 ? 'kt' : nb(i), ['nhat', 'tha', 'dung', 'vuon'][i % 4], t, ph(i), x, Math.max(hG(x, z), D.hp(d)), z, q.yaw + (sg > 0 ? Math.PI : 0), 1, 580 + i); } }
    if (HR && HRX.cauP && trong(t, 'C12')) { for (let i = 0; i < 14; i++) { const P = HRX.cauP, a = i % 2 ? P[0] : P[P.length - 1], f = (i % 2 ? P[1] : P[P.length - 2]).clone().sub(a).normalize(), x = a.x - f.x * (20 + (i >> 1) * 6) + f.z * (i % 4 < 2 ? 7 : -7), z = a.z - f.z * (20 + (i >> 1) * 6) - f.x * (i % 4 < 2 ? 7 : -7);
        if (!ganMay(x, z, 350)) continue; dongDat(i % 3 ? 'kt' : nb(i), ['nhat', 'tha', 'dung', 'vuon'][i % 4], t, ph(i), x, hG(x, z), z, Math.atan2(f.x, f.z) + i, 1, 600 + i); } }
    // bốc hàng lên xe (C08-05 cận: thùng đạn, bao gạo) — xe đứng cạnh kho hàng (MINH HOẠ)
    if (KS.boc && trong(t, 'C08') && t >= M('C08', 7) - 1) { const { p, yaw } = KS.boc, f = V3(Math.sin(yaw), 0, Math.cos(yaw)), r = V3(f.z, 0, -f.x);
      for (let i = 0; i < 8; i++) { const x = p.x - f.x * (5 + (i % 4) * 1.6) + r.x * (i < 4 ? 2.4 : -2.4), z = p.z - f.z * (5 + (i % 4) * 1.6) + r.z * (i < 4 ? 2.4 : -2.4); dongDat(i % 4 === 3 ? nb(i) : 'kt', i % 2 ? 'nhat' : 'tha', t, ph(i), x, hG(x, z), z, yaw + (i < 4 ? -Math.PI / 2 : Math.PI / 2), 1, 640 + i); } }
  });
  /* xe đứng bốc hàng + thùng đạn, bao gạo (C08-05) — đặt cạnh tuyến đường 12 gần đèo, ban ngày chạng vạng */
  if (QB && KS.d12) { const D = KS.d12, d = clamp(quangGan(D, QBX.mgc.x, QBX.mgc.z) + 1400, 0, D.L), q = diemTren(D, d), x = q.x + Math.cos(q.yaw) * 9, z = q.z - Math.sin(q.yaw) * 9;
    KS.boc = { p: V3(x, hG(x, z), z), yaw: q.yaw }; const L = [], f = V3(Math.sin(q.yaw), 0, Math.cos(q.yaw)), r = V3(f.z, 0, -f.x);
    for (let i = 0; i < 18; i++) { const u = -10 - (i % 6) * 1.1, v = (Math.floor(i / 6) - 1) * 1.0, X = x + f.x * u + r.x * v, Z = z + f.z * u + r.z * v, hang = i % 3;
      L.push([hang ? vay(0.9, 0.45, 0.5) : new THREE.CylinderGeometry(0.32, 0.36, 0.9, 8).rotateZ(Math.PI / 2), hang ? 0x4f5a3a : 0xd8cfae]); L[L.length - 1][0].rotateY(q.yaw).translate(X, hG(X, Z) + 0.25 + (i % 2) * 0.45, Z); }
    scene.add(new THREE.Mesh(gop(L), vcMat));
    const tao = () => { if (!GLB.xe) return setTimeout(tao, 800); const o = GLB.xe.clone(true); o.position.copy(KS.boc.p); o.rotation.y = q.yaw; scene.add(o); KS.boc.o = o; }; tao(); }
