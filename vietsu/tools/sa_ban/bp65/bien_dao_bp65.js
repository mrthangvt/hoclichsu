// ================================================================== MIỀN BẮC 1965–1968 – BẦU TRỜI RỰC LỬA · dàn cảnh V0 (28/11/2026)
// Kịch bản: KICH_BAN_CAMERA_CLAUDE_12_CANH_60_SHOT.md (anh Thắng); voice là đồng hồ (story.moc['Cxx.n'] = giây bắt đầu câu n).
// Ba tầng: ham-rong (cảnh 1, 5, 12), ha-noi (cảnh 2, 6, 9 — địa hình gói Điện Biên Phủ trên không 1972), quang-binh (cảnh 3, 4, 7, 8, 10, 11).
// Mọi vị trí trận địa, đường bay, điểm bom, điểm rơi, số người, số tàu, số máy bay trên hình là TÁI DỰNG MINH HOẠ; mốc, số liệu theo sources.json.
// Cỡ máy bay, tàu, tên lửa trên sa bàn được phóng to để nhìn được; khoảng cách tàu sân bay tới bờ được thu ngắn (Trạm Yankee thật ở xa bờ hàng trăm km).
{
  const HOI = {}; for (const c of STORY.scenes) HOI[c.id] = c;
  const H = (id) => HOI[id] || { t0: 1e9, t1: 1e9, shots: [] };
  const MC = STORY.moc || {};
  const M = (id, i) => (MC[id + '.' + i] !== undefined ? MC[id + '.' + i] : H(id).t0);
  const HN = TANG === 'ha-noi', QB = TANG === 'quang-binh', HR = TANG === 'ham-rong';
  const SB = HN ? 3.4 : QB ? 7 : 2.6;                /* phóng to máy bay, tàu, tên lửa */
  const ALT = HN ? 2200 : QB ? 2600 : 1100;          /* độ cao bay của tốp máy bay chiến thuật trên sa bàn */
  const PM = (k) => { const v = LL(MOC[k][0], MOC[k][1], 0); v.y = hG(v.x, v.z); return v; };
  const G3 = (x, z, dy = 0) => V3(x, hG(x, z) + dy, z);
  const tren = (p, k = 3) => { const g = Math.max(hG(p.x, p.z), tideNow) + k; if (p.y < g) p.y = g; return p; };
  const trongR = (v, m = 0.97) => Math.hypot(v.x, v.z) < R * m;
  const kep = (v, m = 0.95) => { const d = Math.hypot(v.x, v.z), r = R * m; if (d > r) { v.x *= r / d; v.z *= r / d; } return v; };
  const mat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const rr = rndS(1965);
  const huong = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  const napSan = (o) => { const an = [], fc = []; o.traverse((c) => { if (!c.visible) { an.push(c); c.visible = true; } if (c.frustumCulled) { fc.push(c); c.frustumCulled = false; }
      const MM = c.material ? (Array.isArray(c.material) ? c.material : [c.material]) : []; for (const m of MM) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap']) if (m[k]) try { renderer.initTexture(m[k]); } catch (e) {} });
    const v0 = o.visible; o.visible = true; const rt = new THREE.WebGLRenderTarget(1, 1), cu = renderer.getRenderTarget();
    try { renderer.setRenderTarget(rt); renderer.render(scene, camera); } catch (e) { console.warn('nạp sẵn mẫu', e); } renderer.setRenderTarget(cu); rt.dispose();
    o.visible = v0; for (const c of an) c.visible = false; for (const c of fc) c.frustumCulled = true; return o; };
  KS.H = H; KS.M = M;
  const trong = (t, id, a = 0, b = 0) => t >= H(id).t0 - a && t < H(id).t1 + b;
  const kho = (x, z, d = 1.2) => hG(x, z) > tideNow + d;
  /* đặt khí tài lên đất liền: chỗ định đặt là nước thì dò vòng ra chỗ cao hơn mặt nước */
  const lenDat = (p, rMax = 1200) => { const ok = (x, z) => kho(x, z) && kho(x + 30, z) && kho(x - 30, z) && kho(x, z + 30) && kho(x, z - 30);
    if (ok(p.x, p.z)) { p.y = hG(p.x, p.z); return p; } for (let r = 20; r <= rMax; r += 20) for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (ok(x, z)) { p.x = x; p.z = z; p.y = hG(x, z); return p; } } return p; };
  /* đặt tàu xuống biển: chỗ định đặt là đất thì dò ra chỗ nước sâu */
  const raBien = (p, rMax = 20000) => { const ok = (x, z) => hG(x, z) < tideNow - 2 && hG(x + 300, z) < tideNow - 2 && hG(x - 300, z) < tideNow - 2 && hG(x, z + 300) < tideNow - 2 && hG(x, z - 300) < tideNow - 2;
    if (ok(p.x, p.z)) { p.y = tideNow; return p; } for (let r = 200; r <= rMax; r += 200) for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (ok(x, z) && Math.hypot(x, z) < R * 0.95) { p.x = x; p.z = z; p.y = tideNow; return p; } } p.y = tideNow; return p; };
  const shotT = (id) => { for (const c of STORY.scenes) for (const s of c.shots) if (s.id === id) return s; return { t0: 1e9, t1: 1e9 }; };
  const tuTrong = (t, id) => { const s = shotT(id); return clamp((t - s.t0) / Math.max(0.1, s.t1 - s.t0), 0, 1); };

  // ---------------------------------------------------------------- bầu trời theo cảnh (MINH HOẠ): ngày nắng, nhiều mây, chiều, đêm, bình minh
  Object.assign(SKY, {
    'Chạng vạng': { top: '#2a3550', hor: '#b98a6a', low: '#5d5a58', ground: '#3d3a33', fog: 0.00005, el: 3, az: 245, sun: '#ffb27a', si: 0.9, hs: '#8890a4', hg: '#3a352b', hi: 0.6, cover: 0.6, cc: '#c9a48c', cs: '#4d4c58', exp: 0.95, size: 1400, glow: 1.2 },
    'Đêm': { top: '#0a1124', hor: '#2a3650', low: '#161c28', ground: '#1c1f26', fog: 0.00003, el: 40, az: 200, sun: '#b4c6ff', si: 0.85, hs: '#7080a8', hg: '#26282f', hi: 0.85, cover: 0.35, cc: '#3a4256', cs: '#141824', exp: 1.35, size: 120, glow: 0.05 },
    'Bình minh': { top: '#4a5f86', hor: '#e2b08a', low: '#8a7f78', ground: '#5c564a', fog: 0.00005, el: 6, az: 105, sun: '#ffc48e', si: 1.3, hs: '#a7b0c2', hg: '#48433a', hi: 0.8, cover: 0.5, cc: '#f1d2bd', cs: '#76727c', exp: 0.95, size: 1400, glow: 1.2 },
    'Khói lửa': { top: '#5a6470', hor: '#b7a894', low: '#7a7066', ground: '#615a4a', fog: 0.00006, el: 30, az: 200, sun: '#ffe4c4', si: 1.6, hs: '#a8aeb2', hg: '#4f4a3c', hi: 0.95, cover: 0.7, cc: '#d8d2c8', cs: '#7a7a80', exp: 0.95, size: 700, glow: 0.6 },
  });
  SKYKEYS.length = 0;
  SKYKEYS.push([0, 'Sáng trong', 0.01]);
  SKYKEYS.push([H('C02').t0, 'Ngày nhiều mây', 0.01], [H('C03').t0, 'Ngày nhiều mây', 0.01], [M('C03', 5), 'Khói lửa', 6], [H('C04').t0, 'Sáng trong', 0.01], [M('C04', 9), 'Khói lửa', 6],
    [H('C05').t0, 'Sáng trong', 0.01], [H('C06').t0, 'Trưa nắng', 0.01], [H('C07').t0, 'Ngày nhiều mây', 0.01], [M('C07', 11), 'Khói lửa', 6], [M('C07', 16) - 1.5, 'Đêm', 4],
    [H('C08').t0, 'Sáng trong', 0.01], [M('C08', 6), 'Đêm', 4], [M('C08', 8), 'Chạng vạng', 3], [H('C09').t0, 'Sáng trong', 0.01], [H('C10').t0, 'Ngày nhiều mây', 0.01],
    [H('C11').t0, 'Ngày nhiều mây', 0.01], [M('C11', 11) - 1, 'Đêm', 4], [H('C12').t0, 'Bình minh', 0.01], [M('C12', 3), 'Sáng trong', 10]);
  SKYKEYS.sort((a, b) => a[0] - b[0]);
  KS.dem = (t) => { let k = SKYKEYS[0]; for (const x of SKYKEYS) if (t >= x[0]) k = x; return k[1] === 'Đêm'; };
  sky.scale.setScalar(Math.max(1, (R * 3.2) / 100000));

  // ---------------------------------------------------------------- bể đốm sáng / khói (sprite) dùng chung, cấp mỗi khung
  const BE = { a: [], b: [], na: 0, nb: 0 };
  const dom = (cong, mau, x, y, z, s, op) => { const L = cong ? BE.a : BE.b, n = cong ? BE.na++ : BE.nb++; let sp = L[n];
    if (!sp) { sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: NHOE_TEX, transparent: true, depthWrite: false, fog: !cong, blending: cong ? THREE.AdditiveBlending : THREE.NormalBlending })); sp.frustumCulled = false; scene.add(sp); L.push(sp); }
    sp.visible = true; sp.material.color.setHex(mau); sp.position.set(x, y, z); sp.scale.setScalar(s); sp.material.opacity = op; return sp; };
  const domXong = () => { for (let i = BE.na; i < BE.a.length; i++) BE.a[i].visible = false; for (let i = BE.nb; i < BE.b.length; i++) BE.b[i].visible = false; BE.na = BE.nb = 0; };
  const DEN = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffa860, 0, 1, 1.6); scene.add(l); return l; }); let nDen = 0;
  const denNo = (p, s, k) => { if (nDen >= DEN.length) return; const l = DEN[nDen++]; l.position.copy(p); l.distance = s * 14; l.intensity = 6 * k * (HR ? 1 : HN ? 1 : 20); };

  // ---------------------------------------------------------------- mẫu dựng bằng mã (MINH HOẠ): tên lửa V-750, bệ phóng, xe điều khiển, ra-đa; máy bay; tàu; đoàn tàu hoả; nhà tranh
  const gop = (L) => merge(L.map(([geo, c]) => colored(geo.index ? geo.toNonIndexed() : geo, c)));
  const vcMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const vcMat2 = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const XANH = 0x5d6b4a, SAM = 0xd9dccf, XAM = 0x6b6f6c;
  const cyl = (r1, r2, h, n = 10) => new THREE.CylinderGeometry(r1, r2, h, n);
  const vay = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  /* tên lửa V-750 (dài ~10,6 m): trục +Z = mũi */
  const tenLuaGeo = (() => { const L = [];
    L.push([cyl(0.25, 0.25, 7.4).rotateX(Math.PI / 2).translate(0, 0, 2.6), SAM], [cyl(0.02, 0.25, 1.4).rotateX(Math.PI / 2).translate(0, 0, 7.0), SAM]);
    L.push([cyl(0.33, 0.33, 3.0).rotateX(Math.PI / 2).translate(0, 0, -2.6), 0xc9ccbf]);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4;
      L.push([vay(0.04, 1.25, 1.5).translate(0, 0.95, -3.4).rotateZ(a), 0xbfc2b6], [vay(0.03, 0.75, 1.6).translate(0, 0.6, 2.2).rotateZ(a), SAM], [vay(0.03, 0.35, 0.5).translate(0, 0.38, 5.9).rotateZ(a), SAM]); }
    return gop(L); })();
  const tenLua = () => { const m = new THREE.Mesh(tenLuaGeo, vcMat); m.visible = false; scene.add(m); return m; };
  const bePhongGeo = (() => gop([[vay(3.6, 0.8, 4.6).translate(0, 0.4, 0), XANH], [cyl(1.3, 1.5, 0.6, 12).translate(0, 1.1, 0), XANH], [vay(0.6, 0.5, 7.5).translate(0, 0, 2.2).rotateX(-0.6).translate(0, 2.0, -0.6), 0x4f5c3e], [vay(1.6, 1.1, 1.0).translate(0, 1.7, -1.6), 0x4f5c3e]]))();
  const bePhong = (x, z, yaw, sc = 1) => { const g = new THREE.Group(), b = new THREE.Mesh(bePhongGeo, vcMat); g.add(b); const tl = new THREE.Mesh(tenLuaGeo, vcMat); tl.position.set(0, 2.55, 1.5); tl.rotation.x = -0.6; g.add(tl);
    g.position.set(x, hG(x, z), z); g.rotation.y = yaw; g.scale.setScalar(sc); scene.add(g); g.userData.tl = tl; return g; };
  const xeDKGeo = (() => gop([[vay(2.5, 2.6, 6.5).translate(0, 1.6, 0), XANH], [cyl(0.45, 0.45, 0.4).rotateZ(Math.PI / 2).translate(1.3, 0.45, 2.2), 0x222222], [cyl(0.45, 0.45, 0.4).rotateZ(Math.PI / 2).translate(-1.3, 0.45, 2.2), 0x222222],
    [cyl(0.45, 0.45, 0.4).rotateZ(Math.PI / 2).translate(1.3, 0.45, -2.2), 0x222222], [cyl(0.45, 0.45, 0.4).rotateZ(Math.PI / 2).translate(-1.3, 0.45, -2.2), 0x222222]]))();
  const raDaGeo = (() => gop([[vay(3.0, 2.4, 3.0).translate(0, 1.2, 0), XANH], [cyl(0.5, 0.5, 1.2).translate(0, 3.0, 0), XAM], [vay(6.5, 0.9, 0.7).translate(0, 4.2, 0.6), 0x8a8f86], [vay(0.9, 6.0, 0.7).translate(3.6, 4.2, 0.6), 0x8a8f86], [cyl(0.9, 0.9, 0.3, 14).rotateX(Math.PI / 2).translate(-2.3, 5.3, 0.6), 0x9aa094]]))();
  /* lưới ngụy trang (C06: "trận địa được ngụy trang kỹ lưỡng"): tấm lưới xanh lá phủ chếch trên bệ phóng */
  const nguyTrangGeo = (() => { const g = new THREE.PlaneGeometry(14, 12, 6, 5); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (Math.sin(p.getX(i) * 1.3) + Math.cos(p.getY(i) * 1.7)) * 0.35); g.computeVertexNormals(); return colored(g.rotateX(-Math.PI / 2).translate(0, 4.2, 0).toNonIndexed(), 0x52603c); })();

  /* máy bay dựng bằng hình khối (giản lược, MINH HOẠ — chưa có mẫu GLB): trục +Z = mũi, cánh theo X.
     MiG-17 (cánh xuôi 45°, cửa hút gió ở mũi, đuôi chữ T thấp), F-8 Crusader (cánh trên cao, cửa hút gió dưới mũi), A-4 Skyhawk (cánh tam giác nhỏ),
     F-105 Thunderchief (thân dài, cánh xuôi mỏng), F-4 Phantom II. Kích thước theo số liệu phổ biến, làm tròn. */
  const canhXuoi = (nua, goc, day, tam, y, mau, mong = 0.12) => { const sh = new THREE.Shape(); const s = Math.tan(goc);
    sh.moveTo(0, tam + day / 2); sh.lineTo(nua, tam + day / 2 - nua * s); sh.lineTo(nua, tam + day / 2 - nua * s - day * 0.42); sh.lineTo(0, tam - day / 2); sh.lineTo(0, tam + day / 2);
    const g = new THREE.ExtrudeGeometry(sh, { depth: mong, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y + mong / 2, 0); const g2 = g.clone().scale(-1, 1, 1);
    return [[g, mau], [g2, mau]]; };
  const duoiDung = (cao, goc, day, z0, y0, mau) => { const sh = new THREE.Shape(), s = Math.tan(goc); sh.moveTo(z0 - day / 2, 0); sh.lineTo(z0 + day / 2, 0); sh.lineTo(z0 + day / 2 - cao * s, cao); sh.lineTo(z0 - day / 2 - cao * s * 0.4 + day * 0.4, cao); sh.lineTo(z0 - day / 2, 0);
    return [[new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(0.06, y0, 0), mau]]; };
  /* thân máy bay tiện tròn theo mặt cắt [z (m, mũi +), bán kính], trục +Z; ep: dẹt theo chiều đứng */
  const thanTien = (P, mau, ep = 1, n = 14) => { const g = new THREE.LatheGeometry(P.map(([z, r]) => new THREE.Vector2(Math.max(r, 0.001), z)), n).rotateX(Math.PI / 2).scale(1, ep, 1); g.deleteAttribute('uv'); return [g, mau]; };
  const kinh = (z, y, dai, rong, cao) => [new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(rong, cao, dai).translate(0, y, z), 0x34434e];
  const sv = (g) => { if (g.attributes.uv) g.deleteAttribute('uv'); return g; };
  const gopMB = (L) => gop(L.map(([g, c]) => [sv(g), c]));
  const MB_GEO = {
    /* MiG-17F (dài ~11,3 m, sải cánh ~9,6 m): cửa hút gió tròn ở mũi, cánh xuôi 45° có vách ngăn, đuôi đứng xuôi, cánh đuôi ngang ở lưng đuôi — kim loại trần (MINH HOẠ) */
    mig17: (() => { const B = 0xc4c8ca, D = 0x9ca1a3; return gopMB([thanTien([[5.45, 0.5], [5.2, 0.58], [4.2, 0.66], [2.6, 0.72], [0.5, 0.74], [-2.2, 0.66], [-4.6, 0.5], [-5.8, 0.42]], B, 0.95),
      [new THREE.TorusGeometry(0.52, 0.07, 6, 16).translate(0, 0, 5.43), D], [new THREE.CircleGeometry(0.47, 14).translate(0, 0, 5.32), 0x1c1d1e], [new THREE.CircleGeometry(0.34, 12).rotateY(Math.PI).translate(0, 0, -5.79), 0x4a423a],
      kinh(2.3, 0.55, 0.95, 0.36, 0.34), [vay(0.08, 0.32, 1.6).translate(0, 0.72, 0.8), B],
      ...canhXuoi(4.8, 0.78, 3.1, 0.4, -0.2, B, 0.16), [vay(0.04, 0.22, 2.4).translate(2.1, -0.05, -0.4), D], [vay(0.04, 0.22, 2.4).translate(-2.1, -0.05, -0.4), D],
      ...duoiDung(2.3, 0.9, 2.3, -3.9, 0.45, B), ...canhXuoi(1.6, 0.8, 1.15, -4.6, 1.15, B, 0.08)]); })(),
    /* F-8 Crusader (dài ~16,5 m, sải ~10,9 m): cửa hút gió dưới mũi, cánh trên cao, xám hải quân */
    f8: (() => { const B = 0xa5a9a7, W = 0xdcdcd6; return gopMB([thanTien([[8.4, 0.05], [7.6, 0.42], [6.2, 0.7], [3.5, 0.84], [0, 0.86], [-4, 0.78], [-7.2, 0.6], [-8.1, 0.55]], B, 0.95),
      [new THREE.SphereGeometry(1, 12, 8).scale(0.75, 0.42, 0.3).translate(0, -0.55, 6.3), 0x1d1e1f], [vay(1.4, 0.7, 2.6).translate(0, -0.45, 5.0), B],
      kinh(4.6, 0.62, 1.2, 0.4, 0.38), [vay(0.1, 0.36, 2.4).translate(0, 0.84, 3.2), B],
      ...canhXuoi(5.45, 0.74, 3.9, 0.2, 0.8, W, 0.16), ...canhXuoi(2.4, 0.78, 1.6, -6.7, -0.2, W, 0.08), ...duoiDung(3.0, 0.85, 2.8, -5.9, 0.6, B), [new THREE.CircleGeometry(0.5, 12).rotateY(Math.PI).translate(0, 0, -8.1), 0x2a2420]]); })(),
    /* A-4 Skyhawk (dài ~12,2 m, sải ~8,4 m): cánh tam giác thấp, cửa hút gió hai bên, đuôi đứng cao */
    a4: (() => { const B = 0xa9adaf, W = 0xe2e2dc; return gopMB([thanTien([[6.3, 0.05], [5.4, 0.36], [3.8, 0.6], [1, 0.7], [-2.4, 0.64], [-5.2, 0.4], [-5.9, 0.34]], B, 0.95),
      kinh(3.0, 0.5, 0.95, 0.34, 0.32), [vay(0.08, 0.3, 2.2).translate(0, 0.66, 1.4), B],
      [new THREE.CylinderGeometry(0.34, 0.38, 2.2, 10).rotateX(Math.PI / 2).translate(0.72, -0.05, 1.3), B], [new THREE.CylinderGeometry(0.34, 0.38, 2.2, 10).rotateX(Math.PI / 2).translate(-0.72, -0.05, 1.3), B],
      [new THREE.CircleGeometry(0.3, 10).translate(0.72, -0.05, 2.41), 0x1c1d1e], [new THREE.CircleGeometry(0.3, 10).translate(-0.72, -0.05, 2.41), 0x1c1d1e],
      ...canhXuoi(4.2, 0.58, 4.2, -0.6, -0.45, W, 0.16), ...canhXuoi(1.7, 0.62, 1.3, -4.6, 0.25, W, 0.08), ...duoiDung(2.6, 0.72, 2.5, -4.1, 0.45, B)]); })(),
    /* F-105 Thunderchief (dài ~19,6 m, sải ~10,7 m): mũi nhọn dài, cửa hút gió xuôi ở gốc cánh, sơn rằn ri Đông Nam Á (MINH HOẠ) */
    f105: (() => { const B = 0x8c9877, T = 0xa99a72, D = 0x5f6a52; return gopMB([thanTien([[9.9, 0.04], [8.5, 0.32], [6.5, 0.62], [3, 0.84], [0, 0.88], [-4, 0.8], [-8.4, 0.6], [-9.6, 0.55]], B, 0.95),
      kinh(5.9, 0.68, 1.3, 0.38, 0.36), [vay(0.08, 0.32, 3).translate(0, 0.86, 3.6), T],
      [vay(0.5, 0.7, 1.8).translate(0.95, -0.1, 0.9), T], [vay(0.5, 0.7, 1.8).translate(-0.95, -0.1, 0.9), T],
      ...canhXuoi(5.35, 0.8, 3.8, -0.8, -0.2, T, 0.12), ...canhXuoi(2.6, 0.8, 1.8, -8.2, 0.05, B, 0.08), ...duoiDung(3.7, 0.9, 3.5, -7.3, 0.6, D),
      [new THREE.CircleGeometry(0.52, 12).rotateY(Math.PI).translate(0, 0, -9.6), 0x2a2420]]); })(),
    /* F-4 Phantom II (dài ~19,2 m, sải ~11,7 m): mũi ra-đa, cửa hút gió hai bên, đầu cánh vểnh, cánh đuôi chúc xuống — xám (MINH HOẠ) */
    f4: (() => { const B = 0x8b948d, D = 0x6f7871; return gopMB([thanTien([[9.6, 0.05], [8.4, 0.45], [6.5, 0.72], [3, 0.95], [-1, 1.0], [-5.5, 0.8], [-8.6, 0.6]], B, 0.88),
      kinh(4.8, 0.72, 2.0, 0.42, 0.4), [vay(0.9, 1.0, 4.5).translate(1.05, -0.1, 2.0), D], [vay(0.9, 1.0, 4.5).translate(-1.05, -0.1, 2.0), D],
      ...canhXuoi(5.85, 0.79, 4.6, -1.0, -0.35, B, 0.16), ...duoiDung(3.3, 0.9, 3.4, -6.6, 0.7, B),
      [vay(2.6, 0.08, 1.8).rotateZ(-0.4).translate(1.6, -0.6, -7.7), B], [vay(2.6, 0.08, 1.8).rotateZ(0.4).translate(-1.6, -0.6, -7.7), B],
      [new THREE.CircleGeometry(0.45, 12).rotateY(Math.PI).translate(0.45, -0.1, -8.6), 0x2a2420], [new THREE.CircleGeometry(0.45, 12).rotateY(Math.PI).translate(-0.45, -0.1, -8.6), 0x2a2420]]); })(),
  };
  /* tàu (MINH HOẠ, mũi +Z): tàu sân bay lớp Essex/Forrestal giản lược (~300 m), tàu khu trục (~120 m, 2–3 tháp pháo), tàu tuần tiễu nhỏ (~25 m) */
  const TAU_GEO = {
    sanbay: (() => { const L = [[vay(26, 9, 250).translate(0, 4.5, 0), 0x6f767c], [vay(32, 1.4, 280).translate(0, 9.7, -4), 0x5b6066], [vay(14, 0.1, 270).translate(-2, 10.45, -6), 0x6a6f74],
      [vay(6, 14, 26).translate(13, 17, 10), 0x7a8086], [vay(4, 5, 8).translate(13, 26, 12), 0x7a8086], [cyl(0.3, 0.3, 10, 6).translate(13, 33, 12), 0x55595e],
      [new THREE.ConeGeometry(13, 30, 4, 1).rotateX(Math.PI / 2).rotateZ(Math.PI / 4).scale(1, 0.32, 1).translate(0, 4.2, 138), 0x6f767c]];
      for (let i = 0; i < 9; i++) L.push([vay(0.4, 0.06, 6).translate(-2, 10.5, -120 + i * 30), 0xe8e4d0]); return gop(L); })(),
    khutruc: (() => { const L = [[vay(12, 6, 104).translate(0, 3, 0), 0x6d747a], [new THREE.ConeGeometry(6, 16, 4, 1).rotateX(Math.PI / 2).rotateZ(Math.PI / 4).scale(1, 0.5, 1).translate(0, 3, 60), 0x6d747a],
      [vay(8, 6, 20).translate(0, 9, 14), 0x7b8288], [vay(5, 4, 6).translate(0, 14, 17), 0x7b8288], [cyl(1.4, 1.6, 7, 8).translate(0, 12, -6), 0x55595e], [cyl(1.4, 1.6, 7, 8).translate(0, 12, -18), 0x55595e]];
      for (const z of [34, -34]) { L.push([cyl(2.4, 2.6, 2.6, 10).translate(0, 7.3, z), 0x767d83], [vay(0.4, 0.4, 6).translate(-0.5, 7.8, z + (z > 0 ? 4 : -4)), 0x3d4145], [vay(0.4, 0.4, 6).translate(0.5, 7.8, z + (z > 0 ? 4 : -4)), 0x3d4145]); }
      return gop(L); })(),
    tuantieu: (() => gop([[vay(4.4, 2.0, 22).translate(0, 1.0, 0), 0x7c8378], [new THREE.ConeGeometry(2.2, 6, 4, 1).rotateX(Math.PI / 2).rotateZ(Math.PI / 4).scale(1, 0.7, 1).translate(0, 1.0, 14), 0x7c8378],
      [vay(2.8, 2.2, 5).translate(0, 3.1, 2), 0x8a9186], [cyl(0.5, 0.5, 1.2, 8).translate(0, 2.6, 8), 0x50544d], [vay(0.2, 0.2, 2.2).translate(0, 2.9, 9.4), 0x2c2e2a], [cyl(0.08, 0.08, 4, 5).translate(0, 5.5, 2), 0x50544d]]))(),
    pha: (() => gop([[vay(9, 1.4, 26).translate(0, 0.7, 0), 0x6a6152], [vay(9.4, 0.6, 1.2).translate(0, 1.6, 12.6), 0x5a5246], [vay(9.4, 0.6, 1.2).translate(0, 1.6, -12.6), 0x5a5246], [vay(2.4, 2.4, 3).translate(3.2, 2.6, -9), 0x8a8170]]))(),
    thuyen: (() => gop([[vay(1.6, 0.6, 8).translate(0, 0.3, 0), 0x5a4632], [new THREE.ConeGeometry(0.8, 2, 4, 1).rotateX(Math.PI / 2).rotateZ(Math.PI / 4).scale(1, 0.45, 1).translate(0, 0.3, 5), 0x5a4632]]))(),
  };
  /* đoàn tàu hoả: đầu máy hơi nước (đen, ống khói), toa hàng (nâu), dài ~ 12–14 m mỗi toa, trục +Z = đầu tàu */
  const TAUHOA_GEO = {
    dau: (() => { const L = [[vay(2.8, 1.0, 12).translate(0, 1.1, 0), 0x2a2a2a], [cyl(1.15, 1.15, 7.5, 12).rotateX(Math.PI / 2).translate(0, 2.6, 1.8), 0x1f2021], [vay(2.9, 2.8, 3.2).translate(0, 3.0, -3.6), 0x2b2c2d],
      [cyl(0.36, 0.48, 1.6, 10).translate(0, 4.4, 4.6), 0x1a1a1a], [vay(3.0, 0.2, 3.6).translate(0, 4.5, -3.6), 0x3a3a3a], [vay(0.3, 0.2, 12).translate(1.3, 0.8, 0), 0x7a2a1e], [vay(0.3, 0.2, 12).translate(-1.3, 0.8, 0), 0x7a2a1e]];
      for (const z of [3.8, 1.6, -0.6]) for (const s of [-1, 1]) L.push([cyl(0.75, 0.75, 0.2, 14).rotateZ(Math.PI / 2).translate(s * 1.35, 0.75, z), 0x8a2b1e]); return gop(L); })(),
    toa: (() => { const L = [[vay(2.9, 2.7, 12.5).translate(0, 2.3, 0), 0x6b4a34], [vay(3.0, 0.2, 12.7).translate(0, 3.7, 0), 0x4a3a2e], [vay(2.6, 0.5, 13).translate(0, 0.75, 0), 0x2a2a2a]];
      for (const z of [4.6, 3.4, -3.4, -4.6]) for (const s of [-1, 1]) L.push([cyl(0.45, 0.45, 0.16, 12).rotateZ(Math.PI / 2).translate(s * 1.2, 0.45, z), 0x2a2a2a]); return gop(L); })(),
  };
  /* nhà tranh nông thôn (mái rạ hai dốc), nhà ngói — làng 1965 MINH HOẠ */
  const NHA_GEO = (() => { const A = [-0.5, 0, -0.5], B = [0.5, 0, -0.5], C_ = [0.5, 0, 0.5], D = [-0.5, 0, 0.5], E = [-0.5, 1, 0], F = [0.5, 1, 0];
    const v = [A, E, F, A, F, B, D, C_, F, D, F, E, A, D, E, B, F, C_].flat(), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return { than: vay(1, 1, 1).translate(0, 0.5, 0), mai: g }; })();
  const datMB = (o, p, f, nghieng = 0) => { o.position.copy(p); const yaw = Math.atan2(f.x, f.z), pitch = Math.atan2(f.y, Math.hypot(f.x, f.z)); o.rotation.set(-pitch, yaw, nghieng, 'YXZ'); };
  const MBM = {}; const mbMesh = (loai) => { const m = new THREE.Mesh(MB_GEO[loai], vcMat2); m.visible = false; m.scale.setScalar(SB); scene.add(m); return m; };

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

  // ---------------------------------------------------------------- lớp phủ: thẻ bản đồ (nền địa hình miền Bắc từ DEM), màn hình ra-đa (mô phỏng), thẻ số liệu có nguồn, thẻ chữ 31/3/1968, tựa đề cuối
  const OV = document.createElement('div'); OV.id = 'dbOv'; document.body.append(OV);
  const st = document.createElement('style'); st.textContent = `#dbOv{position:fixed;inset:0;pointer-events:none;z-index:28}
#dbOv .k{position:absolute;opacity:0;transition:opacity .7s;color:#f3ead6;font-family:'Be Vietnam Pro',system-ui,sans-serif;text-shadow:0 1px 4px rgba(0,0,0,.8)}
#dbOv .k.on{opacity:1}
#dbOv .ra{left:50%;top:46%;transform:translate(-50%,-50%);width:min(60vh,72vw);background:rgba(6,14,10,.88);border:1px solid #3e6b4a;border-radius:14px;padding:10px 10px 8px;box-shadow:0 10px 40px rgba(0,0,0,.6)}
#dbOv .ra canvas{width:100%;aspect-ratio:1;display:block;border-radius:50%}
#dbOv .ra p{margin:6px 4px 0;font-size:12px;color:#9fcfa9;text-align:center}
#dbOv .bd{left:50%;top:45%;transform:translate(-50%,-50%);width:min(720px,86vw);background:rgba(24,20,15,.92);border:1px solid #c9a24a;border-radius:14px;padding:12px 14px}
#dbOv .bd svg{width:100%;height:auto;max-height:64vh;display:block;border-radius:8px;margin:0 auto}
#dbOv .bd{width:auto;max-width:min(720px,86vw)}
#dbOv .bd p,#dbOv .sl p{margin:6px 2px 0;font-size:12px;color:#c9b88f}
#dbOv .bd .dd{opacity:0;transition:opacity .6s}#dbOv .bd .dd.on{opacity:1}
#dbOv .sl{left:50%;transform:translateX(-50%);top:14%;max-width:min(560px,90vw);background:rgba(24,20,15,.9);border:1px solid #c9a24a;border-left:5px solid #c9a24a;border-radius:10px;padding:10px 14px}
#dbOv .sl h4{margin:0 0 4px;font-size:clamp(15px,1.8vw,20px);color:#ffe9a8}
#dbOv .sl .so{font-size:clamp(26px,4vw,46px);font-weight:800;color:#fff;line-height:1.1}
#dbOv .sl .ba{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}#dbOv .sl .ba>div{background:rgba(255,255,255,.05);border-radius:8px;padding:8px;text-align:center}
#dbOv .sl .ba .so{font-size:clamp(22px,3.4vw,40px)}
#dbOv .tc{left:50%;top:42%;transform:translate(-50%,-50%);width:min(620px,88vw);background:rgba(14,14,18,.93);border:1px solid #9db8e8;border-radius:12px;padding:16px 20px;text-align:left}
#dbOv .tc h4{margin:0 0 6px;font-size:clamp(16px,2vw,22px);color:#eef3ff}#dbOv .tc .ng{font-size:clamp(20px,2.8vw,32px);font-weight:800;color:#fff;margin:2px 0 8px}#dbOv .tc p{margin:6px 0 0;font-size:13px;color:#c7d3ea}
#dbOv .td{left:50%;top:40%;transform:translate(-50%,-50%);text-align:center;width:92vw}
#dbOv .td b{display:block;font-size:clamp(26px,5.4vw,72px);font-weight:800;color:#ffe9a8;letter-spacing:.03em;line-height:1.1}
#dbOv .td i{display:block;margin-top:10px;font-style:normal;font-size:clamp(15px,2vw,24px);color:#f3ead6}
@media (max-width:700px){#dbOv .sl{top:16%}}`;
  document.head.append(st);
  const the = (cls, html) => { const d = document.createElement('div'); d.className = 'k ' + cls; d.innerHTML = html; OV.append(d); return d; };
  const raEl = the('ra', '<canvas width="520" height="520"></canvas><p></p>'), raCv = raEl.querySelector('canvas'), raCx = raCv.getContext('2d');
  const RA = { 'C02-02': ['Màn hiện sóng ra-đa cảnh giới — MÔ PHỎNG (không phải thông số thật)', 0, 4], 'C06-03': ['Màn hình điều khiển tên lửa: bám mục tiêu, lệnh phóng — MÔ PHỎNG', 0, 4], 'C09-02': ['Ra-đa phát hiện nhiều tốp mục tiêu — MÔ PHỎNG', 0, 8] };
  const raVe = (t, nh, nt) => { const W = 520, c = raCx, r = W / 2; c.fillStyle = '#031208'; c.fillRect(0, 0, W, W);
    c.strokeStyle = 'rgba(80,200,120,.35)'; c.lineWidth = 1; for (let k = 1; k <= 4; k++) { c.beginPath(); c.arc(r, r, r * k / 4.2, 0, 7); c.stroke(); }
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; c.beginPath(); c.moveTo(r, r); c.lineTo(r + Math.cos(a) * r, r + Math.sin(a) * r); c.stroke(); }
    const sw = (t * 1.6) % (Math.PI * 2);
    for (let k = 0; k < 40; k++) { const a = sw - k * 0.02; c.strokeStyle = `rgba(90,255,140,${0.5 * (1 - k / 40)})`; c.beginPath(); c.moveTo(r, r); c.lineTo(r + Math.cos(a) * r, r + Math.sin(a) * r); c.stroke(); }
    for (let j = 0; j < nt; j++) { const d = r * (0.85 - ((t * 0.02 + j * 0.07) % 0.6)), a = -0.9 + j * 0.23 + Math.sin(j) * 0.1; const sang = Math.max(0, Math.cos(sw - a)) ** 30; c.fillStyle = `rgba(200,255,210,${0.35 + 0.65 * sang})`; c.beginPath(); c.arc(r + Math.cos(a) * d, r + Math.sin(a) * d, 4, 0, 7); c.fill(); } };
  /* thẻ bản đồ: nền là ảnh địa hình miền Bắc dựng từ DEM (props/ban-do-mien-bac.jpg, khung ảnh IMG); toàn Việt Nam dùng đường bờ biển giản lược (MINH HOẠ) */
  const IMG = { s: 14.9495, n: 23.4505, w: 101.4293, e: 110.3707, src: PU('props/ban-do-mien-bac.jpg') };
  const IMG_VN = { s: 8.0, n: 24.0, w: 100.5, e: 116.5, src: PU('props/ban-do-viet-nam.jpg') };
  const BO = [[23.0, 106.8], [21.6, 108.0], [21.0, 107.3], [20.7, 106.8], [20.3, 106.6], [19.9, 106.1], [19.5, 105.8], [18.9, 105.7], [18.2, 106.4], [17.5, 106.6], [16.7, 107.3], [16.1, 108.2], [15.3, 108.9], [14.0, 109.2], [12.7, 109.4], [11.6, 109.1], [10.7, 107.9], [10.4, 106.8], [9.5, 106.5], [8.6, 104.8], [10.0, 104.8], [10.5, 104.0], [11.6, 103.0], [12.6, 101.4], [13.4, 100.9], [12.9, 100.0], [11.0, 99.5]];
  const svgMap = (lat0, lat1, lon0, lon1, o = {}) => { const W = 820, Hh = Math.round(820 * (lat1 - lat0) / (lon1 - lon0) * 1.06), X = (lo) => (lo - lon0) / (lon1 - lon0) * W, Y = (la) => (lat1 - la) / (lat1 - lat0) * Hh;
    let s = `<svg viewBox="0 0 ${W} ${Hh}"><defs><marker id="mt" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#fff"/></marker></defs><rect width="${W}" height="${Hh}" fill="#25343d"/>`;
    const I = o.anh === 'vn' ? IMG_VN : IMG;
    if (o.anh) s += `<image href="${I.src}" x="${X(I.w)}" y="${Y(I.n)}" width="${X(I.e) - X(I.w)}" height="${Y(I.s) - Y(I.n)}" preserveAspectRatio="none"/>`;
    if (o.anh === 'vn') s += `<text x="${X(111.9)}" y="${Y(17.4)}" fill="#e8dcbf" font-size="15" text-anchor="middle">Quần đảo Hoàng Sa</text><text x="${X(114.3)}" y="${Y(11.9)}" fill="#e8dcbf" font-size="15" text-anchor="middle">Quần đảo Trường Sa</text>`;
    else s += `<path d="M${BO.map(([la, lo]) => X(lo).toFixed(1) + ',' + Y(la).toFixed(1)).join(' L')} L${X(lon0 - 1)},${Y(lat0 - 2)} L${X(lon0 - 1)},${Y(lat1 + 1)} L${X(106.8)},${Y(lat1 + 1)} Z" fill="#6f6b52" stroke="#c9b88f" stroke-width="1.5"/>`;
    for (const [la, ten, mau = '#ffe9a8', net = '8 6'] of o.vt || []) s += `<line x1="0" y1="${Y(la)}" x2="${W}" y2="${Y(la)}" stroke="${mau}" stroke-width="2.5" stroke-dasharray="${net}"/><text x="${W - 8}" y="${ten.length > 20 ? Y(la) + 24 : Y(la) - 8}" fill="${mau}" font-size="18" font-weight="700" text-anchor="end">${ten}</text>`;
    for (const [la0_, la1_, mau] of o.vung || []) s += `<rect x="0" y="${Y(la1_)}" width="${W}" height="${Y(la0_) - Y(la1_)}" fill="${mau}"/>`;
    for (const [la, lo, la2, lo2, cls = ''] of o.mui || []) s += `<line class="${cls}" x1="${X(lo)}" y1="${Y(la)}" x2="${X(lo2)}" y2="${Y(la2)}" stroke="#fff" stroke-width="4" stroke-dasharray="14 8" opacity=".9" marker-end="url(#mt)"/>`;
    for (const [pts, cls = ''] of o.duong || []) s += `<polyline class="${cls}" points="${pts.map(([la, lo]) => X(lo).toFixed(1) + ',' + Y(la).toFixed(1)).join(' ')}" fill="none" stroke="#ffcf6a" stroke-width="5" stroke-dasharray="12 6" marker-end="url(#mt)"/>`;
    for (const [la, lo, ten, mau, dx = 10, cls = ''] of o.diem || []) s += `<g class="${cls}"><circle cx="${X(lo)}" cy="${Y(la)}" r="8" fill="${mau}" stroke="#fff" stroke-width="2"/><text x="${X(lo) + dx}" y="${Y(la) - 10}" fill="#fff" font-size="20" font-weight="700" ${dx < 0 ? 'text-anchor="end"' : ''} style="paint-order:stroke;stroke:#000;stroke-width:3px">${ten}</text></g>`;
    for (const [la, lo, mau] of o.loang || []) s += [0, 1, 2].map((k) => `<circle cx="${X(lo)}" cy="${Y(la)}" r="8" fill="none" stroke="${mau}" stroke-width="3"><animate attributeName="r" values="8;54" dur="2.4s" begin="${k * 0.8}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.95;0" dur="2.4s" begin="${k * 0.8}s" repeatCount="indefinite"/></circle>`).join('');
    return s + (o.chu ? `<text x="12" y="${Hh - 12}" fill="#e8dcbf" font-size="15" style="paint-order:stroke;stroke:#000;stroke-width:3px">${o.chu}</text>` : '') + '</svg>'; };
  const DO = '#c0392b', XA = '#3b6fb6';
  const BD = {
    'C01-01': the('bd', svgMap(8.0, 24.0, 100.5, 116.5, { anh: 'vn', vt: [[17.0, 'Vĩ tuyến 17 — giới tuyến quân sự tạm thời']], diem: [[21.03, 105.85, 'Hà Nội', DO], [10.78, 106.70, 'Sài Gòn', XA], [17.0, 107.05, 'Cầu Hiền Lương', '#ffe9a8']],
      chu: 'Sơ đồ giản lược — không theo tỉ lệ chính xác' }) + '<p>Năm 1965: miền Bắc xã hội chủ nghĩa và miền Nam ngăn cách ở vĩ tuyến 17 theo Hiệp định Genève (1954).</p>'),
    'C04-01': the('bd', svgMap(16.4, 22.8, 102.0, 109.6, { anh: true, vt: [[17.0, 'Vĩ tuyến 17']], diem: [[21.03, 105.85, 'Hà Nội', DO], [17.70, 106.47, 'Sông Gianh', DO, 10], [19.86, 105.80, 'Hàm Rồng', DO], [18.68, 105.68, 'Vinh', DO, -12], [17.47, 106.62, 'Đồng Hới', DO, 12]],
      mui: [[18.3, 108.6, 17.75, 106.6], [19.4, 108.8, 18.75, 105.8, 'dd d2'], [20.2, 108.9, 19.9, 105.9, 'dd d3'], [16.6, 104.2, 18.6, 105.5, 'dd d4'], [17.3, 103.0, 20.5, 105.2, 'dd d5']],
      chu: 'Hướng tập kích MINH HOẠ: không quân hải quân từ vịnh Bắc Bộ, không quân từ Thái Lan qua Lào — không phải tuyến bay thật' }) + '<p>Chiến dịch Sấm Rền (Rolling Thunder) từ 2/3/1965 — các đợt không kích mở rộng dần về phía Bắc.</p>'),
    'C07-01': the('bd', svgMap(16.4, 22.8, 102.0, 109.6, { anh: true, diem: [[21.03, 105.85, 'Hà Nội', DO, 10, 'dd p1'], [20.86, 106.68, 'Hải Phòng', DO, 10, 'dd p2'], [21.59, 105.85, 'Thái Nguyên', DO, 10, 'dd p3'], [19.81, 105.78, 'Thanh Hóa', DO, -12, 'dd p4'], [18.68, 105.68, 'Nghệ An', DO, -12, 'dd p5'], [17.66, 105.78, 'Đèo Mụ Giạ', '#ffe9a8', -12, 'dd p6']],
      chu: 'Một số trọng điểm bị đánh phá năm 1966 — sơ đồ giản lược' }) + '<p>Năm 1966: khu công nghiệp, nhà máy điện, mỏ than, đường sắt, kho xăng dầu, tuyến giao thông trở thành trọng điểm không kích.</p>'),
    'C08-04': the('bd', svgMap(14.6, 22.0, 101.8, 109.4, { anh: true, diem: [[21.03, 105.85, 'Hà Nội', DO], [17.66, 105.78, 'Đèo Mụ Giạ', '#ffe9a8', -12], [17.47, 106.62, 'Quảng Bình', DO, 12]],
      duong: [[[[21.0, 105.85], [19.8, 105.78], [18.7, 105.7], [17.75, 106.3], [17.66, 105.78], [16.8, 106.2], [15.6, 106.8], [14.9, 107.6]]]], vt: [[17.0, 'Vĩ tuyến 17', '#ffe9a8']],
      chu: 'Tuyến vận tải chiến lược Trường Sơn — hướng chung MINH HOẠ, không phải tuyến đường thật' }) + '<p>Hàng hoá từ hậu phương miền Bắc qua Quân khu 4, vượt Trường Sơn vào chiến trường miền Nam.</p>'),
    'C09-01': the('bd', svgMap(19.8, 22.4, 104.2, 107.6, { anh: true, diem: [[21.03, 105.85, 'Hà Nội', DO], [20.86, 106.68, 'Hải Phòng', DO]], loang: [[21.03, 105.85, '#ff5a3c'], [20.86, 106.68, '#ff5a3c']],
      mui: [[21.9, 104.4, 21.15, 105.6], [20.0, 107.5, 20.85, 106.55], [20.3, 104.4, 20.95, 105.7], [21.9, 107.4, 21.1, 106.0]], chu: 'Hướng tiếp cận MINH HOẠ — sơ đồ giản lược' }) + '<p>Năm 1967: Mỹ tăng cường tiến công các trung tâm công nghiệp, giao thông quanh Hà Nội, Hải Phòng.</p>'),
    'C10-01': null,
    'C11-01': the('bd', svgMap(8.0, 24.0, 100.5, 116.5, { anh: 'vn', diem: [[10.78, 106.70, 'Sài Gòn', '#ff5a3c', 10, 'dd m1'], [16.46, 107.59, 'Huế', '#ff5a3c', 10, 'dd m2'], [16.05, 108.21, 'Đà Nẵng', '#ff5a3c', 10, 'dd m3'], [21.03, 105.85, 'Hà Nội', DO, 10, 'dd m4']],
      loang: [[10.78, 106.70, '#ff5a3c'], [16.46, 107.59, '#ff5a3c']], vt: [[17.0, 'Vĩ tuyến 17', '#ffe9a8']], chu: 'Một số đô thị bị tiến công Tết Mậu Thân 1968 — sơ đồ giản lược' }) + '<p>Xuân Mậu Thân 1968: cuộc Tổng tiến công và nổi dậy ở miền Nam làm rung chuyển chính trường nước Mỹ.</p>'),
    'C11-03': the('bd', svgMap(16.4, 22.8, 102.0, 109.6, { anh: true, vung: [[17.0, 20.0, 'rgba(200,40,30,.22)']], vt: [[20.0, 'Vĩ tuyến 20: Mỹ tuyên bố ngừng ném bom từ đây trở ra (31/3/1968)', '#fff', '10 6'], [17.0, 'Vĩ tuyến 17', '#ffe9a8']],
      diem: [[21.03, 105.85, 'Hà Nội', DO], [19.81, 105.78, 'Thanh Hóa', DO, -12], [18.68, 105.68, 'Vinh', DO, -12], [17.47, 106.62, 'Đồng Hới', DO, 12]], chu: 'Vùng tô đỏ: Quân khu 4 — các đợt không kích, đánh phá của hải quân Mỹ tiếp tục dữ dội' }) + '<p>Sau 31/3/1968, đánh phá tập trung vào địa bàn từ vĩ tuyến 20 trở vào, nhất là các tuyến giao thông chi viện miền Nam.</p>'),
    'C12-04': the('bd', svgMap(16.4, 22.8, 102.0, 109.6, { anh: true, diem: [[21.03, 105.85, 'Hà Nội', DO], [20.86, 106.68, 'Hải Phòng', DO], [19.86, 105.80, 'Hàm Rồng', DO, -12], [17.47, 106.62, 'Quảng Bình', DO, 12], [17.06, 107.0, 'Vĩnh Linh', DO, 12]],
      chu: 'Miền Bắc 1965 – 1968' }) + '<p>Ngày 1/11/1968, Mỹ chấm dứt ném bom miền Bắc.</p>'),
  };
  const tcEl = the('tc', '<h4>Washington, ngày 31 tháng 3 năm 1968</h4><div class="ng">Tổng thống Lyndon B. Johnson tuyên bố hạn chế ném bom miền Bắc</div><p>Ngừng đánh phá từ vĩ tuyến 20 trở ra; đánh phá vẫn tiếp diễn ở phía Nam vĩ tuyến 20.</p><p style="color:#9fb2d6">Thẻ chữ thay cho hình ảnh tư liệu — không dựng lại người thật, không trích lời phát biểu.</p>');
  const sl = (h) => the('sl', h);
  const SL = [
    [M('C03', 12), M('C03', 13) + 3, sl('<h4>Chiến dịch Mũi Lao Lửa · 7 – 11/2/1965</h4><div class="so">4 máy bay Mỹ bị bắn rơi</div><p>Quân và dân Quảng Bình, Vĩnh Linh — theo tổng kết của phía Việt Nam (lời dẫn). Phía Mỹ gọi là Flaming Dart I, II.</p>')],
    [M('C04', 2), M('C04', 3) + 1, sl('<h4>Ngày 2/3/1965 — ngày đầu Chiến dịch Sấm Rền</h4><div class="so">160 lượt máy bay</div><p>tiến công căn cứ hải quân khu vực sông Gianh — theo tài liệu lịch sử quân sự Việt Nam (lời dẫn).</p>')],
    [M('C05', 13), M('C05', 14), sl('<h4>Ngày 3/4/1965 — trận đầu của Không quân nhân dân Việt Nam</h4><div class="so">2 máy bay F-8U bị bắn rơi</div><p>Biên đội MiG-17 Phạm Ngọc Lan, Phan Văn Túc, Hồ Văn Quỳ, Trần Minh Phương — theo tổng kết của phía Việt Nam. Hồ sơ phía Mỹ ghi khác (chiếc F-8 của trung tá Spence Thomas về được tàu) — xem nguồn.</p>')],
    [M('C06', 11), M('C06', 12), sl('<h4>24 – 27/7/1965 — những trận đầu của bộ đội tên lửa</h4><div class="so">10 máy bay Mỹ bị bắn rơi</div><p>Bộ đội tên lửa phối hợp pháo phòng không — theo tổng kết của Báo Quân đội nhân dân (lời dẫn). Trận đầu 24/7/1965 ở vùng trời tây bắc Thủ đô; trận địa trên sa bàn là MINH HOẠ.</p>')],
    [M('C09', 7), M('C09', 8) + 2, sl('<h4>Ngày 19/5/1967 — bảo vệ Hà Nội</h4><div class="so">10 máy bay Mỹ bị bắn rơi</div><p>Theo tổng kết của phía Việt Nam (lời dẫn). Đường bay, điểm rơi trên sa bàn là MINH HOẠ.</p>')],
    [M('C12', 6) + 0.5, M('C12', 9) - 0.3, sl('<h4>Miền Bắc 1965 – 1968 · theo tổng kết của phía Việt Nam</h4><div class="ba"><div><div class="so">3.243</div>máy bay Mỹ bị bắn rơi</div><div><div class="so">363</div>phi công bị bắt</div><div><div class="so">143</div>tàu chiến bị bắn cháy, bắn chìm</div></div><p>Số liệu phía Việt Nam; phía Mỹ công bố số máy bay mất thấp hơn nhiều — xem nguồn.</p>')],
  ];
  const tdEl = the('td', '<b>MIỀN BẮC 1965 – 1968</b><i>Bầu trời rực lửa · Tái dựng mô phỏng · Học Lịch Sử</i>');
  const ovCap = (t, shot) => { const film = appMode === 'film', r = RA[shot.id], on = film && !!r && (shot.id !== 'C02-02' || t < M('C02', 4) - 0.3);
    raEl.classList.toggle('on', on); if (on) { raVe(t, r[1], r[2]); raEl.querySelector('p').textContent = r[0]; }
    for (const [id, el] of Object.entries(BD)) { if (!el) continue; let o = film && shot.id === id; if (id === 'C11-01') o = o && t < M('C11', 4) - 0.2; if (id === 'C12-04') o = o && t < M('C12', 6) + 0.4; el.classList.toggle('on', o);
      if (o) el.querySelectorAll('.dd').forEach((d) => { const m = /\b([dpm])(\d)\b/.exec(d.getAttribute('class')) || []; const k = +m[2];
        const tt = m[1] === 'p' ? M('C07', 3 + k) : m[1] === 'm' ? M('C11', 2) + (k - 1) * 1.6 : M('C04', 3) + (k - 2) * 1.2; d.classList.toggle('on', t >= tt); }); }
    tcEl.classList.toggle('on', film && shot.id === 'C11-02');
    for (const [a, b, el] of SL) el.classList.toggle('on', film && t >= a && t < b);
    tdEl.classList.toggle('on', film && t >= M('C12', 9) && t < H('C12').t1); };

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

  // ---------------------------------------------------------------- ghim tên khí tài, địa danh sự kiện
  GHIM_SAU.push(() => { const gx = (ten, get, dy, xa, cls = 'hero ly') => { const L = addLabel(ten, 0, 0, cls, { grp: 'hero', maxDist: xa }); L.dyn = () => { try { return get(); } catch (e) { return null; } }; L.dy = dy; };
    const bay = (loai) => () => { const L = MBB[loai]; if (!L) return null; for (const m of L) if (m.visible) return m.position; return null; };
    if (!HN || true) { gx('MiG-17 (Không quân nhân dân Việt Nam)', bay('mig17'), 4 * SB, HR ? 9000 : 3000);
      gx('F-8U Crusader (Hải quân Mỹ)', bay('f8'), 4 * SB, HR ? 9000 : 40000, 'hero ly dich'); gx('F-105 Thunderchief (Không quân Mỹ)', bay('f105'), 4 * SB, HR ? 9000 : 40000, 'hero ly dich');
      gx('A-4 Skyhawk (Hải quân Mỹ)', bay('a4'), 4 * SB, HR ? 9000 : 40000, 'hero ly dich'); gx('F-4 Phantom II', bay('f4'), 4 * SB, HN ? 9000 : 40000, 'hero ly dich'); }
    if (HR && HRX.c05) gx('MiG-17 · biên đội Phạm Ngọc Lan', () => { const o = HRX.c05.MG[0]; return o._p && T >= o.t0 && T <= o.t1 ? o._p : null; }, 9, 4000);
    if (B52.length || QB) gx('B-52 (Không quân Mỹ)', () => (B52[0] && B52[0].visible ? B52[0].position : null), 60, 60000, 'hero ly dich');
    if (MIG21.length || HN) gx('MiG-21 (Không quân nhân dân Việt Nam)', () => (MIG21[0] && MIG21[0].visible ? MIG21[0].position : null), 6, 3000);
    if (QB) { gx('Tàu sân bay Mỹ (Hạm đội 7) — vị trí MINH HOẠ', () => (QBX.sb && QBX.sb[0] && QBX.sb[0].m.visible ? QBX.sb[0].m.position : null), 60, 60000, 'hero ly dich');
      gx('Tàu khu trục Mỹ', () => (QBX.kht && QBX.kht[0] && QBX.kht[0].m.visible ? QBX.kht[0].m.position : null), 40, 40000, 'hero ly dich');
      gx('Tàu tuần tiễu Hải quân nhân dân Việt Nam', () => (QBX.tt && QBX.tt[0] && QBX.tt[0].m.visible ? QBX.tt[0].m.position : null), 20, 12000);
      gx('Pháo ven bờ (MINH HOẠ vị trí)', () => (VB[0] ? VB[0].position : null), 6, 2500); gx('Bến phà Gianh (1965 chưa có cầu)', () => (QBX.pha && QBX.pha.m.visible ? QBX.pha.m.position : null), 12, 4000);
      gx('Cầu phao (MINH HOẠ)', () => (QBX.phao && QBX.phao.visible && QBX.phaoP ? QBX.phaoP[0].clone().lerp(QBX.phaoP[1], 0.5).setY(tideNow) : null), 6, 3000);
      gx('Đoàn xe vận tải', () => { for (const X of DOAN) for (const o of X.xe) if (o.visible) return o.position; return null; }, 5, 3000);
      gx('Kho xăng dầu (MINH HOẠ)', () => QBX.kxC || null, 20, 8000); gx('Doanh trại (MINH HOẠ vị trí)', () => QBX.dtC || null, 14, 8000); gx('Cầu trên Quốc lộ 1 (MINH HOẠ)', () => QBX.cauC || null, 10, 3000);
      gx('Đoàn tàu Bắc – Nam', () => { const X = TAUHOA[0] || TAUHOA[1]; return X && X.m[0].visible ? X.m[0].position : null; }, 7, 3000); }
    if (HR) { gx('Cầu Hàm Rồng (khánh thành 19/5/1964)', () => HRX.cauTam || null, 22, 9000); gx('Đoàn tàu', () => { const X = TAUHOA[0]; return X && X.m[0].visible ? X.m[0].position : null; }, 7, 3000); }
    gx('Pháo cao xạ 37 mm', () => (CX[0] ? CX[0].position : null), 5, 2500); gx('Súng máy phòng không 12,7 mm (dân quân, tự vệ)', () => (DS[0] ? DS[0].position : null), 3, 1200);
    for (const [k, T_] of Object.entries(TD)) if (T_.ten) gx(T_.ten, () => T_.c.clone().setY(T_.c.y + 12), 0, 9000);
    if (RADA[0]) gx('Xe ra-đa (mẫu MINH HOẠ)', () => RADA[0].position, 12, 3000);
    if (HN && HNX.mig17) gx('MiG-17 · sân bay Nội Bài (Trung đoàn 921)', () => (trong(T, 'C02') ? HNX.migNB : null), 6, 1500);
    if (HRX.nm) gx('Nhà máy (MINH HOẠ)', () => HRX.nm, 30, 6000);
  });
  /* film: ghim địa danh chỉ hiện ở cú đại toàn (đỡ rối hình) */
  GHIM_SAU.push(() => { for (const L of labels) if (L.grp === 'key' && !L.show) L.show = () => appMode !== 'film' || shotAt(T).size === 'Đại toàn'; });

  // ---------------------------------------------------------------- âm thanh: nền theo cảnh, tiếng nổ theo sự kiện, tiếng tên lửa phóng, còi báo động, sóng biển
  window.__ks = { TL, TOP, BOM, viTri, MIGP, TAU, DOAN, TAUHOA, HRX, QBX, HNX, TD, RADA, CX, DS, VB, hG, tide: () => tideNow, KS };
  KS.amPlan = (id, t, u) => {
    if (id === 'C01') return { gio: 0.26, song: t > M('C01', 8) ? 0.3 : 0 };
    if (id === 'C02') return { gio: 0.22 };
    if (id === 'C03') return { gio: 0.12, song: t < M('C03', 3) ? 0.32 : 0.1, maybaynb: t > M('C03', 4) && t < M('C03', 7) ? 0.32 : 0, lua: t > M('C03', 6) ? 0.15 : 0 };
    if (id === 'C04') return { gio: 0.12, maybaynb: t > M('C04', 2) && t < M('C04', 9) ? 0.3 : 0, lua: t > M('C04', 5) ? 0.12 : 0 };
    if (id === 'C05') return { gio: 0.12, maybaynb: t > M('C05', 5) ? 0.22 : 0 };
    if (id === 'C06') return { gio: 0.18 };
    if (id === 'C07') return { gio: 0.14, maybaynb: t > M('C07', 10) && t < M('C07', 15) ? 0.4 : 0, lua: t > M('C07', 12) ? 0.4 : 0 };
    if (id === 'C08') return { gio: 0.2, song: t > M('C08', 4) && t < M('C08', 6) ? 0.2 : 0 };
    if (id === 'C09') return { gio: 0.1, maybaynb: t > M('C09', 3) && t < M('C09', 9) ? 0.22 : 0 };
    if (id === 'C10') return { gio: 0.12, song: 0.36 };
    if (id === 'C11') return { gio: 0.18 };
    return { gio: 0.26 }; };
  KS.amThem = (p, cp) => { let mb = 0; for (const k of Object.keys(MBB)) for (const o of MBB[k]) if (o.visible) mb = Math.max(mb, clamp(1.1 - cp.distanceTo(o.position) / (1500 * SB), 0, 1));
    for (const o of [...B52, ...MIG21]) if (o.visible) mb = Math.max(mb, clamp(1.1 - cp.distanceTo(o.position) / (2500 * SB), 0, 1));
    p.maybay = Math.max(p.maybay || 0, 0.75 * mb);
    let xe = 0; for (const X of DOAN) for (const o of X.xe) if (o.visible) xe = Math.max(xe, clamp(1 - cp.distanceTo(o.position) / 260, 0, 1));
    for (const X of TAUHOA) if (X.m[0].visible) xe = Math.max(xe, 0.8 * clamp(1 - cp.distanceTo(X.m[0].position) / 400, 0, 1));
    p.oto = Math.max(p.oto || 0, 0.8 * xe); return p; };
  KS.amMoc = () => { const L = [], cp = camera.position, vol = (p, r) => clamp(1.15 - cp.distanceTo(p) / r, 0, 1), xa = QB ? 60000 : 9000;
    for (const e of TL) { const v = vol(e.b.position, xa); if (v > 0.05) L.push([e.t0, 'vut', 0.9 * v]); const tp = viTri(e.o, e.i, e.tHit), v2 = vol(tp, xa * 1.5), tre = Math.min(3, cp.distanceTo(tp) / 340);
      if (v2 > 0.05) L.push([e.tHit + tre, 'no', 0.8 * v2]); if (e.trung) L.push([e.tHit + tre + 0.05, 'nongan', Math.max(0.45, v2)]); }
    for (const b of BOM) { if (Math.abs(b.t - T) > 30) continue; const v = vol(b.p, xa); if (v > 0.08 && L.length < 400) L.push([b.t + Math.min(2.5, cp.distanceTo(b.p) / 340), 'no', 0.55 * v]); }
    for (const b of BV) { if (Math.abs(b.t - T) > 30) continue; const v = vol(b.p, xa * 1.2); if (v > 0.05) L.push([b.t - 1.3, 'bomroi', Math.max(0.35, 0.9 * v)]); }
    for (const o of TOP) for (const ch of o.chet) { L.push([ch.t, 'nongan', 0.6]); L.push([ch.tRoi + 0.25, 'no', Math.max(0.35, vol(ch.roi, xa))]); }
    for (const o of MIGP) if (o.chet) { L.push([o.chet.t, 'nongan', 0.6]); L.push([o.chet.t + 9.2, 'no', Math.max(0.35, vol(o.chet.roi, xa))]); }
    for (const b of QBX.banHam || []) { const v = vol(tauVT(b.S, b.t), 30000); if (v > 0.05) L.push([b.t, 'daibac', 0.7 * v]); }
    for (const b of QBX.venBan || []) L.push([b.t, 'daibac', 0.55]);
    if (HN) L.push([M('C02', 5) - 0.5, 'coibd', 0.35]); if (QB) L.push([M('C08', 1) - 0.3, 'coibd', 0.4], [M('C03', 7) - 0.5, 'coibd', 0.35]); if (HR) L.push([M('C05', 6) - 1, 'coibd', 0.35]);
    return L; };
  KS.amLap = () => HR ? [[M('C05', 6), M('C05', 13), 'daibac', 0.3, 1.4, 1.4], [M('C05', 14), M('C05', 15), 'daibac', 0.28, 1.6, 1.6]]
    : QB ? [[M('C03', 8), M('C03', 11), 'daibac', 0.3, 1.4, 1.4], [M('C04', 4), M('C04', 8), 'daibac', 0.26, 1.6, 1.6], [M('C10', 5), M('C10', 7), 'daibac', 0.3, 1.2, 1.2], [M('C11', 9), M('C11', 11), 'daibac', 0.26, 1.6, 1.6]]
    : [[M('C06', 10), M('C06', 12), 'daibac', 0.26, 1.6, 1.6], [M('C09', 4), M('C09', 9), 'daibac', 0.3, 1.2, 1.4]];
  /* điểm xuất phát khi Khám phá / đi bộ: trên đất, gần chủ thể chính của tầng */
  { const p = HR ? (HRX.cauP ? HRX.cauP[0].clone().add(V3(-40, 0, 0)) : PM('hamrong')) : QB ? dpos('donghoi', -1500, -4500) : PM('hoankiem').clone().add(V3(120, 0, 60)); lenDat(p, 600); KS.diBo = [p.x, p.z]; }
  /* anh Thắng 26/11: bỏ chữ "CẦN ĐỐI CHIẾU TƯ LIỆU" ở góc thẻ tên — chỗ đó đặt nút trở về Trang chủ (địa chỉ: pack.json › ui.trangChu, mặc định "/") */
  KS.veTrang = () => { const u = (PACK.ui && PACK.ui.trangChu) || '/', ngoai = window.parent !== window && window.parent.__doiTang;
    if (ngoai) { if (/^https?:/.test(u)) window.open(u, '_blank', 'noopener'); else window.parent.__doiTang(''); } else location.href = u; };
  { const tag = document.querySelector('.card.title .tag'); if (tag) { const b = document.createElement('button'); b.id = 'btTrangChu'; b.type = 'button'; b.textContent = '⌂ Trang chủ'; b.title = 'Về Trang chủ'; b.onclick = () => KS.veTrang(); tag.replaceWith(b); } }
  hoBomTao();
}
