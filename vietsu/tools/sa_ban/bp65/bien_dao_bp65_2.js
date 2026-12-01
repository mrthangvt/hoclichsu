
  // ---------------------------------------------------------------- dữ liệu tuyến (placement.json › tang[TANG]: đường, đường sắt, cầu, làng — OSM hôm nay, toạ độ three x Đông, z Nam)
  const TI = (INST.tang && INST.tang[TANG]) || {};
  const duongD = (k) => { const P = (TI.duong && TI.duong[k]) || (HN && INST.duong && INST.duong[k]); return P && P.length > 1 ? P.map(([x, z]) => V3(x, 0, z)) : null; };
  const tuyen = (k) => { const P = duongD(k); return P ? duong(P.map((p) => [p.x, -p.z])) : null; };
  const gan = (P, x, z) => { let b = 1e9; for (let i = 1; i < P.length; i++) { const a = P[i - 1], c = P[i], dx = c.x - a.x, dz = c.z - a.z, L2 = dx * dx + dz * dz || 1; let u = ((x - a.x) * dx + (z - a.z) * dz) / L2; u = clamp(u, 0, 1); b = Math.min(b, Math.hypot(a.x + dx * u - x, a.z + dz * u - z)); } return b; };
  /* quãng trên tuyến D gần điểm (x, z) nhất */
  const quangGan = (D, x, z) => { let best = [1e9, 0]; for (let d = 0; d <= D.L; d += Math.max(5, D.L / 600)) { const p = diemTren(D, d), e = Math.hypot(p.x - x, p.z - z); if (e < best[0]) best = [e, d]; } return best[1]; };
  /* mặt đường: độ cao trung bình trượt dọc tuyến, không thấp hơn mặt nước + 0,4 m; trên cầu lấy mặt cầu */
  const matTuyen = (D, cauY = null) => { const n = Math.max(2, Math.ceil(D.L / 8)), h = []; for (let i = 0; i <= n; i++) { const { x, z } = diemTren(D, D.L * i / n); h.push(hG(x, z)); }
    const s = h.map((_, i) => { let a = 0, c = 0; for (let k = -3; k <= 3; k++) { const j = i + k; if (j >= 0 && j <= n) { a += h[j]; c++; } } return Math.max(a / c, tideNow + 0.4); });
    D.hp = (d) => { const u = clamp(d / D.L, 0, 1) * n, i = Math.floor(u), k = u - i; let y = s[i] + (s[Math.min(n, i + 1)] - s[i]) * k; if (cauY) { const q = diemTren(D, d), c = cauY(q.x, q.z); if (c > y) y = c; } return y; }; return D; };

  // ---------------------------------------------------------------- làng, nhà (MINH HOẠ): nhà tranh, nhà ngói quanh điểm làng OSM; dãy nhà thị xã
  const nhaTao = (L) => { if (!L.length) return; const TUONG = [0xc8b48a, 0xd2c39c, 0xb7a684, 0xbfa478], MAI = [0x9a8550, 0x8c7746, 0x7d5a3c, 0xa58e58];
    const O = 1500, ONHA = new Map(); for (const n of L) { const key = Math.floor(n[0] / O) + ',' + Math.floor(n[1] / O); if (!ONHA.has(key)) ONHA.set(key, []); ONHA.get(key).push(n); }
    const q4 = new THREE.Quaternion(), Y = V3(0, 1, 0), m4 = new THREE.Matrix4(), cl = new THREE.Color();
    for (const [, A] of ONHA) { const th = new THREE.InstancedMesh(NHA_GEO.than, mat(0xffffff), A.length), mm = new THREE.InstancedMesh(NHA_GEO.mai, mat(0xffffff, { side: THREE.DoubleSide }), A.length); let cx = 0, cz = 0;
      A.forEach(([x, z, yaw, w, d, h, k], i) => { const y = hG(x, z); q4.setFromAxisAngle(Y, yaw);
        th.setMatrixAt(i, m4.compose(V3(x, y, z), q4, V3(w, h, d))); th.setColorAt(i, cl.setHex(TUONG[k % TUONG.length]));
        mm.setMatrixAt(i, m4.compose(V3(x, y + h, z), q4, V3(w + 0.8, Math.min(3.2, d * 0.42), d + 0.9))); mm.setColorAt(i, cl.setHex(MAI[(k + i) % MAI.length])); cx += x; cz += z; });
      const tam = V3(cx / A.length, 0, cz / A.length); for (const m of [th, mm]) { m.userData.tam = tam; m.userData.xa = QB ? 16000 : 6000; m.frustumCulled = true; m.computeBoundingSphere(); scene.add(m); LAYER.nha.push(m); } } };
  if (!HN && TI.nha) nhaTao(TI.nha);
  /* lũy tre, cây quanh làng (khối tròn xanh sẫm, MINH HOẠ) */
  if (!HN && TI.cay && TI.cay.length) { const g = new THREE.IcosahedronGeometry(1, 0), m = new THREE.InstancedMesh(g, mat(0x3f5a32, { flatShading: true }), TI.cay.length), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion();
    TI.cay.forEach(([x, z, s], i) => m.setMatrixAt(i, m4.compose(V3(x, hG(x, z) + s * 0.7, z), q4, V3(s, s * 1.3, s)))); m.computeBoundingSphere(); scene.add(m); LAYER.nha.push(m); m.userData.xa = QB ? 12000 : 5000; m.userData.tam = V3(0, 0, 0); }

  // ---------------------------------------------------------------- HÀM RỒNG: cầu Hàm Rồng (cầu thép, khánh thành 19/5/1964), đường sắt, Quốc lộ 1, trận địa cao xạ, nhà máy (MINH HOẠ)
  const HRX = {};
  /* cầu giàn thép trên tuyến cầu P (mặt cầu hD m trên mặt nước): giàn tam giác hai bên, dầm ngang; trụ giữa dòng — giản lược, MINH HOẠ */
  const cauGian = (P, hD = 11, rong = 9, nhip = 2, mau = 0x4a4a46) => { const L = [], tot = P.reduce((s, p, i) => s + (i ? p.distanceTo(P[i - 1]) : 0), 0), dn = tot / nhip; let acc = 0;
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], d = a.distanceTo(b), f = b.clone().sub(a).normalize(), yaw = Math.atan2(f.x, f.z);
      for (let s = 0; s < d; s += 4) { const x = a.x + f.x * (s + 2), z = a.z + f.z * (s + 2), sA = acc + s + 2, u = (sA % dn) / dn, top = hD + 2 + 7.5 * Math.sin(Math.PI * u);
        const y0 = Math.max(hG(x, z), tideNow) > hD - 1 ? hG(x, z) : hD + tideNow;
        L.push([vay(rong, 0.8, 4.2).rotateY(yaw).translate(x, y0, z), 0x5a5650]);
        for (const sg of [-1, 1]) { const ox = Math.cos(yaw) * rong / 2 * sg, oz = -Math.sin(yaw) * rong / 2 * sg;
          L.push([vay(0.4, 0.4, 4.2).rotateY(yaw).translate(x + ox, y0 + top - hD, z + oz), mau], [vay(0.3, top - hD, 0.3).translate(x + ox, y0 + (top - hD) / 2, z + oz), mau],
            [vay(0.22, Math.hypot(4, top - hD), 0.22).rotateX(Math.atan2(4, top - hD) * (Math.floor(sA / 4) % 2 ? 1 : -1)).rotateY(yaw).translate(x + ox, y0 + (top - hD) / 2, z + oz), mau]); }
        L.push([vay(rong, 0.3, 0.3).rotateY(yaw).translate(x, y0 + top - hD, z), mau]);
        if (u < 0.05 || u > 0.97) L.push([vay(rong + 2, hD + 6, 6).rotateY(yaw).translate(x, tideNow + hD / 2 - 3, z), 0x7a7266]); }
      acc += d; }
    const m = new THREE.Mesh(gop(L), vcMat); scene.add(m); return m; };
  if (HR) {
    const CP = duongD('cauhr');
    if (CP) { HRX.cau = cauGian(CP, 12, 10, 2); HRX.cauP = CP; HRX.cauTam = CP[0].clone().lerp(CP[CP.length - 1], 0.5); HRX.cauTam.y = tideNow + 12; }
    else if (MOC.hamrong) { const c = PM('hamrong'); HRX.cauP = [V3(c.x, 0, c.z - 90), V3(c.x, 0, c.z + 90)]; HRX.cau = cauGian(HRX.cauP, 12, 10, 2); HRX.cauTam = V3(c.x, tideNow + 12, c.z); }
  }
  {
    /* nhà máy (MINH HOẠ): xưởng mái răng cưa, ống khói đỏ lửa (C01 "Những nhà máy vẫn đỏ lửa") — vị trí ước lượng */
    if (QB && MOC.nhamay) { const c = lenDat(PM('nhamay'), 800), L = [];
      for (let i = 0; i < 3; i++) { const x = c.x - 60 + i * 55, z = c.z; L.push([vay(44, 10, 120).translate(x, hG(x, z) + 5, z), 0x8d7e6a]); for (let j = 0; j < 7; j++) L.push([vay(44, 3, 4).translate(x, hG(x, z) + 11.2, z - 54 + j * 18), 0x5a524a]); }
      for (const dx of [110, 140]) L.push([cyl(2, 3, 46, 12).translate(c.x + dx, hG(c.x + dx, c.z) + 23, c.z + 30), 0x7b5a46]);
      scene.add(new THREE.Mesh(gop(L), vcMat)); HRX.khoi = [V3(c.x + 110, hG(c.x + 110, c.z) + 47, c.z + 30), V3(c.x + 140, hG(c.x + 140, c.z) + 47, c.z + 30)]; HRX.nm = c; }
  }

  // ---------------------------------------------------------------- QUẢNG BÌNH: thị xã Đồng Hới, doanh trại, căn cứ hải quân Quảng Khê, bến phà Gianh, kho xăng (MINH HOẠ)
  const QBX = {};
  if (QB) {
    if (MOC.doanhtrai) { const c = lenDat(PM('doanhtrai'), 1500), L = []; for (let i = 0; i < 8; i++) { const x = c.x + (i % 4) * 70 - 105, z = c.z + Math.floor(i / 4) * 60 - 30; L.push([vay(48, 6, 14).translate(x, hG(x, z) + 3, z), 0xb9aa86], [vay(50, 1.2, 16).translate(x, hG(x, z) + 6.6, z), 0x7d6a4a]); }
      QBX.dt = new THREE.Mesh(gop(L), vcMat); scene.add(QBX.dt); QBX.dtC = c; }
    if (MOC.khoxang) { const c = lenDat(PM('khoxang'), 2000), L = []; for (let i = 0; i < 6; i++) { const x = c.x + (i % 3) * 40, z = c.z + Math.floor(i / 3) * 40; L.push([cyl(12, 12, 9, 16).translate(x, hG(x, z) + 4.5, z), 0x8f9289]); }
      QBX.kx = new THREE.Mesh(gop(L), vcMat); scene.add(QBX.kx); QBX.kxC = c; }
    if (MOC.quangkhe) QBX.qk = PM('quangkhe');
  }
  /* hố bom (đĩa đất sẫm sát mặt đất, hai mặt) — hiện từ lúc bom nổ; dùng chung các tầng */
  const HOBOM = { L: [], m: null };
  const hoBomTao = () => { if (!HOBOM.L.length) return; const g = new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: 0x4a3e30, side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false }), HOBOM.L.length);
    const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(); HOBOM.L.forEach((b, i) => m.setMatrixAt(i, m4.compose(V3(b.p.x, Math.max(hG(b.p.x, b.p.z), tideNow) + 0.25, b.p.z), q4, V3(b.s * (QB ? 0.2 : 0.4), 1, b.s * (QB ? 0.2 : 0.4)))));
    m.count = 0; m.renderOrder = 2; m.frustumCulled = false; scene.add(m); HOBOM.m = m; };

  // ---------------------------------------------------------------- HÀ NỘI (địa hình, nhà phố, cầu Long Biên, đường băng Nội Bài từ gói Điện Biên Phủ trên không 1972)
  const HNX = {};
  if (HN && INST.nha) {
    const TUONG = [0xcdb27a, 0xd8c79a, 0xbfb6a2, 0xe0d6bc, 0xb79e74], MAI = [0x8a4a32, 0x7a4430, 0x5d5a55, 0x93583a];
    const ONHA = new Map(), O = 900, box = vay(1, 1, 1).translate(0, 0.5, 0);
    for (const n of INST.nha) { const key = Math.floor(n[0] / O) + ',' + Math.floor(n[1] / O); if (!ONHA.has(key)) ONHA.set(key, []); ONHA.get(key).push(n); }
    const q4 = new THREE.Quaternion(), Y = V3(0, 1, 0), m4 = new THREE.Matrix4(), cl = new THREE.Color();
    for (const [, L] of ONHA) { const th = new THREE.InstancedMesh(box, mat(0xffffff), L.length), mm = new THREE.InstancedMesh(NHA_GEO.mai, mat(0xffffff, { side: THREE.DoubleSide }), L.length); let cx = 0, cz = 0;
      L.forEach(([x, z, yaw, w, d, h, k], i) => { const y = hG(x, z); q4.setFromAxisAngle(Y, yaw);
        th.setMatrixAt(i, m4.compose(V3(x, y, z), q4, V3(w, h, d))); th.setColorAt(i, cl.setHex(TUONG[k % TUONG.length]));
        mm.setMatrixAt(i, m4.compose(V3(x, y + h, z), q4, V3(w + 0.3, Math.min(2.4, d * 0.2), d + 0.7))); mm.setColorAt(i, cl.setHex(MAI[(k + i) % MAI.length])); cx += x; cz += z; });
      const tam = V3(cx / L.length, 0, cz / L.length); for (const m of [th, mm]) { m.userData.tam = tam; m.userData.xa = 4500; m.frustumCulled = true; m.computeBoundingSphere(); scene.add(m); LAYER.nha.push(m); } }
    /* cầu Long Biên (1903): giàn thép trên từng nhịp (giản lược, MINH HOẠ) */
    const LB = duongD('longbien'); if (LB) { HNX.lb = cauGian(LB, 11, 9, 19, 0x3d3a35); HNX.lbP = LB; }
    /* hầm trú ẩn cá nhân (nắp tròn) dọc vỉa hè — C02 "những hầm trú ẩn được đào sâu"; đống đất đào mới cạnh hầm */
    HNX.ham = []; for (const k of ['dinhtienhoang', 'trangtien', 'hangbong']) { const P = duongD(k); if (!P) continue; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], d = a.distanceTo(b), f = b.clone().sub(a).normalize();
        for (let s = 4; s < d; s += 22) for (const sg of [-1, 1]) { const x = a.x + f.x * s + f.z * 7.5 * sg, z = a.z + f.z * s - f.x * 7.5 * sg; HNX.ham.push(V3(x, hG(x, z), z)); } } }
    if (HNX.ham.length) { const L = []; for (const p of HNX.ham) L.push([cyl(0.55, 0.6, 0.35, 10).translate(p.x, p.y + 0.17, p.z), 0x8f8b80], [new THREE.SphereGeometry(0.7, 6, 4).scale(1, 0.4, 1).translate(p.x + 1.1, p.y, p.z + 0.4), 0x6e5a42]); scene.add(new THREE.Mesh(gop(L), vcMat)); }
  }

  // ---------------------------------------------------------------- trận địa tên lửa S-75 (C06, C09 — Hà Nội; MINH HOẠ vị trí), ra-đa, cao xạ, súng máy
  const TD = {};
  const DS_TD = HN ? [['tdmh', 'Trận địa tên lửa S-75 (MINH HOẠ vị trí)'], ['td2', ''], ['td3', '']] : [];
  for (const [k, ten] of DS_TD) { if (!MOC[k]) continue; const c = lenDat(PM(k), 800); if (!trongR(c, 0.9)) continue;
    const yaw0 = rr() * 6.28, be = [];
    for (let i = 0; i < 6; i++) { const a = yaw0 + i * Math.PI / 3, x = c.x + Math.sin(a) * 75, z = c.z + Math.cos(a) * 75; be.push(bePhong(x, z, a, 1)); }
    const dk = new THREE.Mesh(xeDKGeo, vcMat); dk.position.set(c.x - 6, hG(c.x, c.z), c.z); scene.add(dk);
    const rd = new THREE.Mesh(raDaGeo, vcMat); rd.position.set(c.x + 8, hG(c.x, c.z), c.z + 4); scene.add(rd);
    const ux = new THREE.Mesh(new THREE.TorusGeometry(9, 1.6, 4, 18, Math.PI * 1.6).rotateX(-Math.PI / 2), mat(0x6b5a40));
    const ng = new THREE.Mesh(nguyTrangGeo, vcMat2);
    TD[k] = { c, be, dk, rd, ten, s: 1, ux: be.map((b) => { const u = ux.clone(); u.position.copy(b.position).add(V3(0, 0.3, 0)); u.rotation.y = b.rotation.y + Math.PI * 0.7; scene.add(u); return u; }),
      ng: be.map((b) => { const n = ng.clone(); n.position.copy(b.position); n.rotation.y = b.rotation.y; scene.add(n); return n; }) }; }
  KS.TD = TD;
  /* vị trí khẩu đội cao xạ 37 mm, súng 12,7 mm, pháo ven bờ (MINH HOẠ): [mốc, lệch x, lệch z] */
  KS.caoxa = HN ? [['longbien', 260, 160], ['longbien', -300, -200], ['hoankiem', -700, -900], ['noibai', 600, 700], ['tdmh', 500, -400], ['hotay', 600, 900]]
    : HR ? [['nuingoc', 0, 0], ['nuirong', 0, 0], ['hamrong', -900, 500], ['hamrong', 700, -700], ['dolen', 300, 300]]
    : [['donghoi', 1800, -1500], ['donghoi', -1200, 1600], ['phagianh', 900, 700], ['phagianh', -800, -900], ['vinhlinh', 1000, 0], ['quangkhe', -600, 900], ['caulyhoa', 700, -500]];
  KS.dshk = HN ? [['hoankiem', 160, 60], ['hoankiem', -220, 180], ['dinhtienhoang', 0, 0], ['longbien', -500, 300]]
    : HR ? [['hamrong', 300, 300], ['hamrong', -400, -250], ['nuingoc', 200, -200]]
    : [['donghoi', 600, 300], ['vinhlinh', -500, 400], ['phagianh', 300, -300], ['quangkhe', 300, 300]];
  KS.venbo = QB ? [['quangkhe', -900, -1400], ['donghoi', 3200, -1000], ['vinhlinh', 7000, -1000]] : [];
