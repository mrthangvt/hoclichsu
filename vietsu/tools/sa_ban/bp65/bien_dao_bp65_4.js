
  // ---------------------------------------------------------------- đoàn xe, đoàn tàu hoả, bến phà, cầu phao (MINH HOẠ: số xe, thời điểm, chỗ qua sông)
  // xe tải: mẫu props/xe/xe-tai.glb (gói HCM 1975) qua xeTao của bộ máy (bám đường, nghiêng theo dốc, mũi +z = hướng đi)
  const DOAN = [];   /* { D, n, cach, v, t0, t1, d0, dem, xe: [] } */
  const doanTao = (k, o) => { const D = tuyen(k); if (!D) return null; matTuyen(D); const X = { D, n: o.n || 6, cach: o.cach || 38, v: o.v || 8, t0: o.t0, t1: o.t1, dem: !!o.dem, xe: [], k, chieu: o.chieu || 1 };
    X.d0 = o.qua ? quangGan(D, o.qua.x, o.qua.z) - X.v * ((o.tQua || X.t0) - X.t0) * X.chieu : (o.d0 || 0); DOAN.push(X); return X; };
  const TAUHOA = [];  /* { D, toa, v, t0, t1, d0 } */
  const tauHoaTao = (k, o) => { const D = tuyen(k); if (!D) return null; matTuyen(D, o.cauY || null); const X = { D, toa: o.toa || 9, v: o.v || 11, t0: o.t0, t1: o.t1, m: [] };
    X.d0 = o.qua ? quangGan(D, o.qua.x, o.qua.z) - X.v * ((o.tQua || X.t0) - X.t0) : 0; TAUHOA.push(X);
    X.m.push(new THREE.Mesh(TAUHOA_GEO.dau, vcMat)); for (let i = 0; i < X.toa; i++) X.m.push(new THREE.Mesh(TAUHOA_GEO.toa, vcMat)); for (const m of X.m) { m.visible = false; scene.add(m); } return X; };
  const cauHR = (x, z) => (HRX.cauP && gan(HRX.cauP, x, z) < 9 ? tideNow + 12.6 : -1e9);
  if (HR) {
    const c = HRX.cauTam || PM('hamrong');
    doanTao('ql1', { n: 8, v: 8, t0: H('C12').t0, t1: H('C12').t1 + 1, qua: c, tQua: shotT('C12-02').t0 + 5, chieu: 1 });
    tauHoaTao('ds', { toa: 8, v: 9, t0: H('C12').t0, t1: H('C12').t1, qua: c, tQua: shotT('C12-02').t0 + 1, cauY: cauHR });
  }
  if (QB) {
    const ph = MOC.phagianh ? PM('phagianh') : PM('donghoi'), cau = QBX.cauC || ph;
    /* C01: miền Bắc thời bình — đoàn xe trên Quốc lộ 1, đoàn tàu Bắc – Nam qua vùng Đồng Hới (MINH HOẠ) */
    const dh0 = PM('donghoi');
    QBX.d01 = doanTao('ql1', { n: 7, v: 9, t0: H('C01').t0, t1: H('C01').t1, qua: dpos('donghoi', -1500, -4500), tQua: shotT('C01-04').t0 + 2 });
    tauHoaTao('ds', { toa: 10, v: 11, t0: H('C01').t0, t1: H('C01').t1, qua: dpos('donghoi', -4000, -3000), tQua: shotT('C01-03').t0 + 2 });
    QBX.d04 = doanTao('ql1', { n: 7, v: 8, t0: M('C04', 14) - 1, t1: H('C04').t1 + 1, qua: cau, tQua: shotT('C04-05').t0 + 6 });
    QBX.d08 = doanTao('ql1', { n: 6, v: 8, t0: H('C08').t0, t1: M('C08', 6), qua: ph, tQua: shotT('C08-02').t0 + 2 });
    QBX.d07 = doanTao('d12', { n: 8, v: 6, t0: M('C07', 16) - 2, t1: H('C07').t1 + 1, qua: QBX.mgc || ph, tQua: shotT('C07-05').t0 + 6, dem: true });
    QBX.d08d = doanTao('d12', { n: 8, v: 6, t0: M('C08', 6) - 1, t1: H('C08').t1 + 1, qua: QBX.mgc || ph, tQua: shotT('C08-04').t0 + 6, dem: true });
    QBX.d11 = doanTao('ql1', { n: 8, v: 5, t0: M('C11', 11) - 2, t1: H('C11').t1 + 1, qua: ph, tQua: shotT('C11-05').t0 + 5, dem: true });
    tauHoaTao('ds', { toa: 9, v: 11, t0: H('C08').t0, t1: M('C08', 6), qua: dpos('donghoi', 0, -4000), tQua: shotT('C08-02').t0 + 4 });
    /* bến phà Gianh (cầu Gianh xây năm 1998 — năm 1965 qua sông bằng phà): phà chở 2 xe qua lại giữa hai bến A, B */
    const pa = duongD('phaA'), pb = duongD('phaB');
    if (pa && pb) { QBX.pha = { a: pa[0].clone().setY(tideNow), b: pb[0].clone().setY(tideNow), m: new THREE.Mesh(TAU_GEO.pha, vcMat), xe: [] }; QBX.pha.m.visible = false; scene.add(QBX.pha.m); }
    /* cầu phao ban đêm (C11, MINH HOẠ — cầu phao, cầu tạm thay phà là cách làm phổ biến ở Quân khu 4): dãy phao + mặt cầu ván nối hai bến */
    { /* cầu phao đặt đúng chỗ đoàn xe C11 vượt sông trên tuyến QL1 (đoạn đường đi qua mặt nước), dãy phao + mặt ván */
      const D = tuyen('ql1'); if (D && ph) { const d0 = quangGan(D, ph.x, ph.z), L = []; let a = null, b = null;
        for (let d = Math.max(0, d0 - 2500); d < Math.min(D.L, d0 + 2500); d += 7) { const q = diemTren(D, d); if (hG(q.x, q.z) > tideNow + 0.6) continue;
          const yaw = q.yaw; L.push([vay(6.4, 1.1, 6.4).rotateY(yaw).translate(q.x, tideNow + 0.25, q.z), 0x3a372f], [vay(4.6, 0.3, 7.1).rotateY(yaw).translate(q.x, tideNow + 0.95, q.z), 0x8a7656]);
          const V = V3(q.x, tideNow, q.z); a = a || V; b = V; }
        if (L.length) { QBX.phao = new THREE.Mesh(gop(L), vcMat); QBX.phao.visible = false; scene.add(QBX.phao); QBX.phaoP = [a, b]; } } }
  }

  // ---------------------------------------------------------------- tải mẫu GLB
  const SONG_GEO = new THREE.RingGeometry(0.8, 1, 40, 1, Math.PI * 0.2, Math.PI * 0.6);   /* cung sóng ra-đa */
  const GLB = {}; const B52 = [], MIG21 = [], RADA = [], CX = [], DS = [], VB = [];
  /* các mẫu tải song song (không chờ nhau) — vật nào tải xong trước thì dựng trước */
  (async () => {
    try { const g = await glbLoad('props/xe/xe-tai.glb'); GLB.xe = g.scene;
      for (const X of DOAN) for (let j = 0; j < X.n; j++) { const o = g.scene.clone(true); o.visible = false; scene.add(o); X.xe.push(o); }
      if (QBX.pha) for (let j = 0; j < 2; j++) { const o = g.scene.clone(true); o.position.set(j ? 2.1 : -2.1, 1.4, j ? -4 : 4); QBX.pha.m.add(o); QBX.pha.xe.push(o); }
      const x0 = DOAN[0] && DOAN[0].xe[0]; if (x0) napSan(x0); } catch (e) { console.warn('xe tải', e); }
  })();
  (async () => {
    if (QB && QBX.b52) try { const g = await glbLoad('props/may-bay/b-52d.glb'); for (let i = 0; i < 3; i++) { const o = g.scene.clone(true); o.scale.setScalar(SB / 2); o.visible = false; scene.add(o); B52.push(o); } napSan(B52[0]); } catch (e) { console.warn('B-52', e); }
  })();
  (async () => {
    if (HN) try { const g = await glbLoad('props/may-bay/mig-21.glb'); for (let i = 0; i < 2; i++) { const o = g.scene.clone(true); o.scale.setScalar(1.6); o.visible = false; scene.add(o); MIG21.push(o); } napSan(MIG21[0]); } catch (e) { console.warn('MiG-21', e); }
  })();
  (async () => {
    if (HN) try { const g = await glbLoad('props/phao/s-75-be-phong.glb'), tlN = g.scene.getObjectByName('ten_lua');
      for (const T_ of Object.values(TD)) for (const b of T_.be) { for (const c of b.children) c.visible = false; const o = g.scene.clone(true); b.add(o); b.userData.tl = o.getObjectByName('ten_lua') || b.userData.tl; }
      if (tlN) { const m = tlN.clone(); m.geometry = tlN.geometry.clone(); m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(V3(0, 0, 0)); m.geometry.translate(-c.x, -c.y, -c.z); m.geometry.rotateX(0.14); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); GLB.tlMau = m; }
      const b0 = Object.values(TD)[0]; if (b0) napSan(b0.be[0]); } catch (e) { console.warn('S-75', e); }
  })();
  (async () => {
    if (HN) try { const g = await glbLoad('props/xe/xe-ra-da.glb'); const dat = (p, yaw, sc = 1) => { const o = g.scene.clone(true); o.position.copy(p); o.rotation.y = yaw; o.scale.setScalar(sc); scene.add(o);
        o.userData.at = o.getObjectByName('ang_ten'); o.userData.song = [0, 1, 2, 3, 4].map(() => { const m = new THREE.Mesh(SONG_GEO, new THREE.MeshBasicMaterial({ color: 0x8dffb4, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.visible = false; scene.add(m); return m; });
        RADA.push(o); return o; };
      for (const T_ of Object.values(TD)) { T_.rd.visible = false; T_.rdG = dat(T_.rd.position, T_.rd.rotation.y + 0.6); }
      for (const k of ['rada1', 'rada2']) if (MOC[k]) { const p = lenDat(PM(k), 600); dat(p, rr() * 6); }
      if (RADA[0]) napSan(RADA[0]); } catch (e) { console.warn('xe ra-đa', e); }
  })();
  (async () => {
    try { const g = await glbLoad('props/phao/cao-xa-37-2-nong.glb'); for (const [k, dx, dz] of KS.caoxa) { if (!MOC[k]) continue; const p = lenDat(dpos(k, dx, dz), 900); if (!trongR(p, 0.93)) continue;
        for (let i = 0; i < 4; i++) { const x = p.x + (i % 2) * 14, z = p.z + Math.floor(i / 2) * 14, o = g.scene.clone(true); o.position.set(x, hG(x, z), z); o.rotation.y = 2.3 + i * 0.1; o.userData.k = k; scene.add(o); CX.push(o); } }
      if (CX[0]) napSan(CX[0]); } catch (e) { console.warn('cao xạ', e); }
  })();
  (async () => {
    try { const g = await glbLoad('props/phao/dshk-12-7mm.glb'); for (const [k, dx, dz] of KS.dshk) { if (!MOC[k]) continue; const p = lenDat(dpos(k, dx, dz), 600); if (!trongR(p, 0.93)) continue; const o = g.scene.clone(true); o.position.set(p.x, hG(p.x, p.z), p.z); o.rotation.y = 0.6; scene.add(o); DS.push(o); }
      if (DS[0]) napSan(DS[0]); } catch (e) { console.warn('12,7 mm', e); }
  })();
  (async () => {
    if (QB) try { const g = await glbLoad('props/phao/m-46-130mm.glb'); for (const [k, dx, dz] of KS.venbo) { if (!MOC[k]) continue; const p = lenDat(dpos(k, dx, dz), 2500); for (let i = 0; i < 2; i++) { const o = g.scene.clone(true), x = p.x + i * 22, z = p.z + i * 6;
          o.position.set(x, hG(x, z), z); o.rotation.y = QBX.kt ? Math.atan2(QBX.kt.x - x, QBX.kt.z - z) : 1.2; scene.add(o); VB.push(o); } } if (VB[0]) napSan(VB[0]); } catch (e) { console.warn('pháo ven bờ', e); }
  })();
  /* máy bay dựng bằng mã: bể theo loại */
  const MBB = { mig17: [], f8: [], a4: [], f105: [], f4: [] }, MBN = { mig17: 0, f8: 0, a4: 0, f105: 0, f4: 0 };
  const mbLay = (loai) => { if (loai === 'b52') return B52[MBN.b52 = (MBN.b52 || 0) + 1, MBN.b52 - 1] || null; if (loai === 'mig21') return MIG21[MBN.mig21 = (MBN.mig21 || 0) + 1, MBN.mig21 - 1] || null;
    const L = MBB[loai]; if (!L) return null; const n = MBN[loai]++; if (!L[n]) L.push(mbMesh(loai)); return L[n]; };
  const mbXong = () => { for (const k of Object.keys(MBB)) { for (let i = MBN[k]; i < MBB[k].length; i++) MBB[k][i].visible = false; MBN[k] = 0; } for (let i = MBN.b52 || 0; i < B52.length; i++) B52[i].visible = false; for (let i = MBN.mig21 || 0; i < MIG21.length; i++) MIG21[i].visible = false; MBN.b52 = 0; MBN.mig21 = 0; };
  /* máy bay đỗ trên boong tàu sân bay (hai hàng ở đuôi boong) */
  for (const S of TAU) if (S.loai === 'sanbay') { S.boong = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(MB_GEO[i % 3 ? 'a4' : 'f8'], vcMat2); m.scale.setScalar(1); m.position.set(i % 2 ? 6 : -9, 10.5, -70 - Math.floor(i / 2) * 18); m.rotation.y = i % 2 ? -0.6 : 0.6; S.m.add(m); S.boong.push(m); } }
  /* MiG-17 đỗ ở sân Nội Bài (C02, trước khi có MiG-21 — Trung đoàn 921 về Nội Bài tháng 8/1964): một hàng ngang, mũi quay ra đường lăn */
  if (HN) { const rw = duongD('rw_noibai'); if (rw) { const a = rw[0], b = rw[rw.length - 1], f = b.clone().sub(a).normalize(), r = V3(f.z, 0, -f.x); HNX.mig17 = [];
      for (let i = 0; i < 6; i++) { const p = a.clone().lerp(b, 0.12).addScaledVector(r, 70).addScaledVector(f, i * 16), m = new THREE.Mesh(MB_GEO.mig17, vcMat2); m.position.set(p.x, hG(p.x, p.z) + 1.5, p.z); m.rotation.y = Math.atan2(-r.x, -r.z); scene.add(m); HNX.mig17.push(m); }
      HNX.migNB = HNX.mig17[0].position.clone(); } }
