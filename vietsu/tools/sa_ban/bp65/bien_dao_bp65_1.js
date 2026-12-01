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
