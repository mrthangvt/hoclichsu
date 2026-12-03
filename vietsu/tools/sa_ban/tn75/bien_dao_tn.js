// ================================================================== CHIẾN DỊCH TÂY NGUYÊN 1975 · dàn cảnh V1.1 (02/12/2026; V0.1 01/12)
// Kịch bản: KICH_BAN_CLAUDE_CAMERA_13_CANH_78_SHOT.md (anh Thắng); voice là đồng hồ (story.moc['Cxx.n'] = giây bắt đầu câu n).
// Vị trí đồn, kho, sở chỉ huy, đường hành quân, số xe, số người, máy bay là TÁI DỰNG MINH HOẠ theo mô tả trong nguồn (sources.json); không phải toạ độ, đội hình đã xác minh.
// Mọi hoạt cảnh là hàm thuần của "giờ thế giới" w = TW(t). Hồi 1 (đoạn mở màn) mượn giờ thế giới của các hồi sau.
// Phần công cụ đầu khối (đến hết "lang") chép từ tools/sa_ban/vt65/bien_dao_vt.js bằng ghep_bien_dao.py.
{
  const HOI = {}; for (const c of STORY.scenes) HOI[c.id] = c;
  const H = (id) => HOI[id] || { t0: 1e9, t1: 1e9, shots: [] };
  const MC = STORY.moc || {};
  const M = (id, i) => (MC[id + '.' + i] !== undefined ? MC[id + '.' + i] : H(id).t0);
  const VTG = TANG === 'van-tuong';
  const PM = (k) => { const v = LL(MOC[k][0], MOC[k][1], 0); v.y = hG(v.x, v.z); return v; };
  const G3 = (x, z, dy = 0) => V3(x, hG(x, z) + dy, z);
  const tren = (p, k = 2) => { const g = Math.max(hG(p.x, p.z), tideNow) + k; if (p.y < g) p.y = g; return p; };
  const trongR = (v, m = 0.97) => Math.hypot(v.x, v.z) < R * m;
  const mat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const rr = rndS(1975);
  const huong = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  const shotT = (id) => { for (const c of STORY.scenes) for (const s of c.shots) if (s.id === id) return s; return { t0: 1e9, t1: 1e9 }; };
  const trong = (t, id, a = 0, b = 0) => t >= H(id).t0 - a && t < H(id).t1 + b;
  const napSan = (o) => { const an = [], fc = []; o.traverse((c) => { if (!c.visible) { an.push(c); c.visible = true; } if (c.frustumCulled) { fc.push(c); c.frustumCulled = false; }
      const MM = c.material ? (Array.isArray(c.material) ? c.material : [c.material]) : []; for (const m of MM) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap']) if (m[k]) try { renderer.initTexture(m[k]); } catch (e) {} });
    const v0 = o.visible; o.visible = true; const rt = new THREE.WebGLRenderTarget(1, 1), cu = renderer.getRenderTarget();
    try { renderer.setRenderTarget(rt); renderer.render(scene, camera); } catch (e) { console.warn('nạp sẵn mẫu', e); } renderer.setRenderTarget(cu); rt.dispose();
    o.visible = v0; for (const c of an) c.visible = false; for (const c of fc) c.frustumCulled = true; return o; };
  /* đặt lên đất liền: chỗ định đặt là nước thì dò ra chỗ khô gần nhất */
  const lenDat = (p, rMax = 600) => { const kho = (x, z) => hG(x, z) > tideNow + 0.8; if (kho(p.x, p.z)) return p;
    for (let r = 10; r <= rMax; r += 10) for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (kho(x, z)) { p.x = x; p.z = z; p.y = hG(x, z); return p; } } return p; };
  KS.H = H; KS.M = M;

  // ---------------------------------------------------------------- GIỜ THẾ GIỚI: Hồi 1 (mở màn 25 s) mượn khoảnh khắc của các hồi sau; C14-02 hồi tưởng khí tài
  const TWL = [];   /* [t0 phim, t1 phim, w0 giờ thế giới] */
  const twSet = (id, w0) => { const s = shotT(id); if (s.t0 < 1e8) TWL.push([s.t0, s.t1, w0]); };
  const TW = (t) => { for (const [a, b, w] of TWL) if (t >= a && t < b) return w + (t - a); return t; };
  KS.TW = TW;

  // ---------------------------------------------------------------- bầu trời: mùa khô Tây Nguyên tháng Ba (MINH HOẠ)
  Object.assign(SKY, {
    'Sáng hè': { top: '#4f86c0', hor: '#cfe0ea', low: '#9fb1aa', ground: '#6e6a52', fog: 0.00006, el: 42, az: 110, sun: '#fff2dc', si: 2.0, hs: '#c4d6e6', hg: '#5a5440', hi: 1.0, cover: 0.35, cc: '#ffffff', cs: '#9aa7b2', exp: 0.95, size: 260, glow: 0.4 },
    'Trưa hè': { top: '#3f7cc0', hor: '#d6e4ec', low: '#a8b5ac', ground: '#6e6a52', fog: 0.00006, el: 70, az: 160, sun: '#fffaf0', si: 2.3, hs: '#c8d8e6', hg: '#5a5440', hi: 1.05, cover: 0.3, cc: '#ffffff', cs: '#9fabb6', exp: 0.92, size: 220, glow: 0.3 },
    'Rạng đông': { top: '#2c3f68', hor: '#e2a77c', low: '#7f7678', ground: '#4c4840', fog: 0.00007, el: 4, az: 95, sun: '#ffb880', si: 1.2, hs: '#97a2b8', hg: '#3f3b33', hi: 0.7, cover: 0.45, cc: '#f0c8a8', cs: '#5d5a66', exp: 1.0, size: 1400, glow: 1.3 },
    'Hoàng hôn': { top: '#2d3a5c', hor: '#d9906a', low: '#6d6460', ground: '#45413a', fog: 0.00007, el: 4, az: 275, sun: '#ffa66a', si: 1.1, hs: '#8f95a8', hg: '#3d382f', hi: 0.6, cover: 0.5, cc: '#e8b494', cs: '#504c58', exp: 1.0, size: 1400, glow: 1.2 },
    'Đêm': { top: '#0e1830', hor: '#33435f', low: '#1d2433', ground: '#2a2f38', fog: 0.00004, el: 38, az: 200, sun: '#c4d4ff', si: 1.25, hs: '#8292bc', hg: '#33363e', hi: 1.3, cover: 0.3, cc: '#46506a', cs: '#1a1f2c', exp: 1.7, size: 120, glow: 0.05 },
    'Âm u': { top: '#76848e', hor: '#c4c6c0', low: '#8c8c80', ground: '#6a6656', fog: 0.00007, el: 30, az: 150, sun: '#fff0dc', si: 1.4, hs: '#b4bcc2', hg: '#55503f', hi: 1.0, cover: 0.8, cc: '#e7e6e0', cs: '#8a9096', exp: 0.95, size: 500, glow: 0.4 },
  });
  Object.assign(SKY, {
    'Khô sáng': { top: '#4f86c4', hor: '#bccbd8', low: '#a89a84', ground: '#7a5a40', fog: 0.00005, el: 40, az: 110, sun: '#fff0d8', si: 1.8, hs: '#c0ccd8', hg: '#6a4c36', hi: 0.95, cover: 0.2, cc: '#ffffff', cs: '#a8a8a8', exp: 0.84, size: 160, glow: 0.18 },
    'Khô trưa': { top: '#4c82c2', hor: '#c4d0da', low: '#b0a28a', ground: '#7a5a40', fog: 0.00005, el: 68, az: 160, sun: '#fffaf0', si: 2.0, hs: '#c4d0dc', hg: '#6a4c36', hi: 1.0, cover: 0.18, cc: '#ffffff', cs: '#a8a8a8', exp: 0.86, size: 160, glow: 0.18 },
    'Bụi khói': { top: '#8c8a80', hor: '#c8b89c', low: '#a08a70', ground: '#6a5040', fog: 0.00011, el: 30, az: 140, sun: '#ffe2b8', si: 1.5, hs: '#b8b0a4', hg: '#5a4636', hi: 0.95, cover: 0.6, cc: '#d8ccb8', cs: '#8a8070', exp: 0.95, size: 520, glow: 0.6 },
  });
  SKYKEYS.length = 0;
  SKYKEYS.push([0, 'Khô sáng', 0.01], [H('C02').t0, 'Khô sáng', 0.01], [H('C04').t0, 'Khô trưa', 0.01], [M('C04', 3), 'Hoàng hôn', 3], [M('C04', 4), 'Khô trưa', 3], [M('C05', 12), 'Hoàng hôn', 6],
    [H('C06').t0, 'Đêm', 0.01], [H('C07').t0, 'Rạng đông', 0.01], [M('C07', 3), 'Khô sáng', 10], [H('C08').t0, 'Khô sáng', 0.01], [H('C09').t0, 'Khô trưa', 0.01],
    [H('C10').t0, 'Bụi khói', 0.01], [M('C10', 7), 'Hoàng hôn', 8], [H('C11').t0, 'Bụi khói', 0.01], [H('C12').t0, 'Khô sáng', 0.01], [H('C13').t0, 'Khô sáng', 0.01], [M('C13', 9), 'Hoàng hôn', 8]);
  SKYKEYS.sort((a, b) => a[0] - b[0]);
  KS.dem = (t) => { let k = SKYKEYS[0]; for (const x of SKYKEYS) if (t >= x[0]) k = x; return k[1] === 'Đêm'; };

  // ---------------------------------------------------------------- bể đốm sáng / khói dùng chung (cấp mỗi khung)
  const BE = { a: [], b: [], na: 0, nb: 0 };
  const dom = (cong, mau, x, y, z, s, op) => { const L = cong ? BE.a : BE.b, n = cong ? BE.na++ : BE.nb++; let sp = L[n];
    if (!sp) { sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: NHOE_TEX, transparent: true, depthWrite: false, fog: !cong, blending: cong ? THREE.AdditiveBlending : THREE.NormalBlending })); sp.frustumCulled = false; scene.add(sp); L.push(sp); }
    sp.visible = true; sp.material.color.setHex(mau); sp.position.set(x, y, z); sp.scale.setScalar(s); sp.material.opacity = op; return sp; };
  const domXong = () => { for (let i = BE.na; i < BE.a.length; i++) BE.a[i].visible = false; for (let i = BE.nb; i < BE.b.length; i++) BE.b[i].visible = false; BE.na = BE.nb = 0; };
  const DEN = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffa860, 0, 1, 1.6); scene.add(l); return l; }); let nDen = 0;
  const denNo = (p, s, k) => { if (nDen >= DEN.length) return; const l = DEN[nDen++]; l.position.copy(p); l.distance = s * 4; l.intensity = 5 * k; };
  /* vụ nổ (pháo, bom, cối): cột đất, chớp lửa, khói tan dần — vẽ theo giờ thế giới w */
  const NO = [];   /* { w, p, s (m), loai } */
  const no = (w, p, s = 8, loai = 'dat') => NO.push({ w, p, s, loai });
  const noVe = (w, cp) => { for (const e of NO) { const a = w - e.w; if (a < 0 || a > 9) continue; const p = e.p, s = e.s; if (cp.distanceTo(p) > 6000) continue;
      if (a < 0.5) { dom(true, 0xffc070, p.x, p.y + s * 0.4, p.z, s * (1.6 + a * 5), 0.95 * (1 - a / 0.5)); if (a < 0.2) denNo(p.clone().add(V3(0, s, 0)), s * 3, 1); }
      if (a < 2.2) for (let k = 0; k < 4; k++) { const u = a / 2.2; dom(false, e.loai === 'nuoc' ? 0xdfe6e8 : 0x6b5a44, p.x + (k - 1.5) * s * 0.25, p.y + s * (0.5 + u * 2.2) * (1 - k * 0.12), p.z + Math.sin(k) * s * 0.3, s * (0.9 + u * 1.6), 0.7 * (1 - u)); }
      dom(false, 0x4d4842, p.x + a * s * 0.25, p.y + s * (1 + a * 0.55), p.z, s * (1.4 + a * 0.5), 0.42 * (1 - a / 9)); } };

  // ---------------------------------------------------------------- vệt đạn lửa (như Khe Sanh V2.0): nguồn (w) → [điểm bên A[], điểm bên B[]]
  const TIA = { nguon: [], n: matchMedia('(pointer: coarse)').matches ? 60 : 110, r: [] };
  { TIA.m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }), TIA.n);
    TIA.m.frustumCulled = false; TIA.m.renderOrder = 5; TIA.m.count = 0; TIA.m.setColorAt(0, new THREE.Color()); scene.add(TIA.m);
    TIA.m4 = new THREE.Matrix4(); TIA.q = new THREE.Quaternion(); TIA.v = V3(0, 0, 0); TIA.s = V3(1, 1, 1); TIA.z = V3(0, 0, 1); TIA.d = V3(0, 0, 0); TIA.c = new THREE.Color(); }
  const bam = (i, c, k) => { const x = Math.sin(i * 127.1 + c * 311.7 + k * 74.7) * 43758.5453; return x - Math.floor(x); };
  const tiaCap = (w) => { const cap = []; for (const f of TIA.nguon) { const c = f(w); if (c && c[0].length && c[1].length) cap.push(c); }
    TIA.m.visible = cap.length > 0; if (!TIA.m.visible) return; let n = 0; const cp = camera.position;
    for (let i = 0; i < TIA.n; i++) { const P = 0.9 + 1.3 * bam(i, 0, 0), x = w + P * bam(i, 0, 1), c = Math.floor(x / P), s_ = x - c * P - bam(i, c, 7) * 0.4 * P;
      const C = cap[Math.floor(bam(i, c, 0) * cap.length)], f = bam(i, c, 1) < (C[2] ?? 0.5) ? 0 : 1, A = C[f], B = C[1 - f];
      const a = A[Math.floor(bam(i, c, 2) * A.length)], b = TIA.d.copy(B[Math.floor(bam(i, c, 3) * B.length)]).add(TIA.v.set((bam(i, c, 4) - 0.5) * 6, (bam(i, c, 5) - 0.3) * 2, (bam(i, c, 6) - 0.5) * 6));
      const L = Math.max(5, a.distanceTo(b)), bay = L / 260; if (s_ < 0 || s_ > bay) continue;
      TIA.v.copy(a).lerp(b, s_ / bay); b.sub(a).normalize(); TIA.q.setFromUnitVectors(TIA.z, b);
      const kc = TIA.v.distanceTo(cp), th = Math.max(0.06, kc * 0.0011); TIA.s.set(th, th, Math.max(3, kc * 0.011));
      TIA.m4.compose(TIA.v, TIA.q, TIA.s); TIA.m.setMatrixAt(n, TIA.m4); TIA.m.setColorAt(n, TIA.c.setHex(f ? 0xff6a4a : 0xb6ff8a)); n++; }   /* bên A (ta) xanh lục, bên B (Mỹ) đỏ cam */
    TIA.m.count = n; TIA.m.instanceMatrix.needsUpdate = true; if (TIA.m.instanceColor) TIA.m.instanceColor.needsUpdate = true; };

  // ---------------------------------------------------------------- dải phủ mặt đất (hào, đường đất, bờ ụ) bám địa hình; cờ bay
  const dai = (pts0, rong, mau, nang = 0.08, op = 1) => {
    const pts = []; for (let i = 0; i < pts0.length; i++) { if (i) { const [ax, az] = pts0[i - 1], [bx, bz] = pts0[i], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 5); for (let k = 1; k < n; k++) pts.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); } pts.push(pts0[i]); }
    const pos = [], idx = [];
    pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
      for (const s of [-1, 1]) { const x = p[0] - dz * rong / 2 * s, z = p[1] + dx * rong / 2 * s; pos.push(x, hG(x, z) + nang, z); } });
    for (let i = 0; i < pts.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: mau, transparent: op < 1, opacity: op, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.renderOrder = 3; scene.add(m); return m; };
  /* giao thông hào: lòng hào sẫm + hai bờ ụ đất nhô (người đứng trong hào hạ thấp 0,95 m — địa hình không khoét, thân dưới khuất dưới mặt đất) */
  const HAO = [];
  const hao = (pts, ten = '') => { dai(pts, 1.1, 0x3b2e20, 0.05); const L = [], R_ = [];
    pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const d = Math.hypot(dx, dz) || 1; L.push([p[0] - dz / d * 1.05, p[1] + dx / d * 1.05]); R_.push([p[0] + dz / d * 1.05, p[1] - dx / d * 1.05]); });
    const u = (P) => { const m = dai(P, 0.8, 0x6d5338, 0.32); return m; }; u(L); u(R_); HAO.push({ pts, ten }); return pts; };
  /* điểm dọc hào theo tỉ lệ 0..1 */
  const haoDiem = (P, k) => { let L = 0; const d = [0]; for (let i = 1; i < P.length; i++) { L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); d.push(L); } const s = clamp(k, 0, 1) * L; let i = 1; while (i < P.length - 1 && d[i] < s) i++;
    const u = (s - d[i - 1]) / Math.max(1e-6, d[i] - d[i - 1]), x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, z = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u; return { x, z, yaw: Math.atan2(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) }; };
  const COTX = {}; const coTex = (ten) => COTX[ten] || (COTX[ten] = (() => { const t = new THREE.TextureLoader().load(PU('data/' + ten + '.png')); t.colorSpace = THREE.SRGBColorSpace; return t; })());
  const CO = [];
  const taoCo = (ten, rong = 1.5, cot = 3.2) => { const g = new THREE.Group(), tx = coTex(ten), cao = rong * (ten === 'co-my' ? 10 / 19 : 2 / 3);
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.025 * cot / 3, 0.03 * cot / 3, cot, 6).translate(0, cot / 2, 0), mat(0x4a3a26)));
    const geo = new THREE.PlaneGeometry(rong, cao, 12, 4).translate(rong / 2, cot - cao / 2, 0), vai = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tx, side: THREE.DoubleSide }));
    g.add(vai); const goc = Float32Array.from(geo.attributes.position.array); scene.add(g); CO.push({ g, vai, goc, rong, ph: rr() * 6 }); return g; };
  const coBay = (t) => { for (const F of CO) { if (!F.g.visible) continue; const a = F.vai.geometry.attributes.position, g0 = F.goc;
    for (let i = 0; i < a.count; i++) { const x = g0[i * 3]; a.array[i * 3 + 2] = Math.sin(x * 4.2 / F.rong - t * 5 + F.ph) * 0.09 * F.rong * (x / F.rong); } a.needsUpdate = true; } };
  const CO_TA = 'co-mtdtgp';   /* cờ Mặt trận Dân tộc Giải phóng miền Nam (ảnh tư liệu Buôn Ma Thuột 1975) — đổi 'co-qgp' nếu anh muốn dùng cờ đỏ sao vàng */

  // ---------------------------------------------------------------- hàng loạt: nhà tranh, tre, dừa, cây, bụi (InstancedMesh)
  const DS = { nha: [], tre: [], dua: [], cay: [], bui: [] };
  const datHL = (geo, L, sc = 1) => { if (!L.length) return null; const im = new THREE.InstancedMesh(geo, VT.vc, L.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = V3(0, 1, 0);
    L.forEach(([x, z, a, s], i) => im.setMatrixAt(i, m4.compose(V3(x, hG(x, z) - 0.1, z), q.setFromAxisAngle(Y, a), V3(s * sc, s * sc, s * sc)))); im.frustumCulled = false; scene.add(im); return im; };
  const KHONG_CAY = [];   /* vùng phải trống (bãi đáp, đường xe, chỗ máy quay sát đất): [x, z, r] */
  const trongTrong = (x, z) => KHONG_CAY.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < r * r);
  const lang = (c, r, nNha, nTre, nDua = 6, nCay = 6) => { for (let i = 0; i < nNha * 6 && DS.nha.length < 2000; i++) { if (i >= nNha * 6) break; const a = rr() * 6.28, d = Math.sqrt(rr()) * r * 0.8, x = c.x + Math.sin(a) * d, z = c.z + Math.cos(a) * d;
      if (hG(x, z) < tideNow + 1 || trongTrong(x, z) || DS.nha.some(([px, pz]) => (px - x) ** 2 + (pz - z) ** 2 < 140)) continue; DS.nha.push([x, z, rr() * 6.28, 0.9 + rr() * 0.3]); if (DS.nha.filter(([px, pz]) => Math.hypot(px - c.x, pz - c.z) < r).length >= nNha) break; }
    for (let i = 0; i < nTre; i++) { const a = i / nTre * 6.28 + rr() * 0.2, d = r * (0.85 + rr() * 0.3), x = c.x + Math.sin(a) * d, z = c.z + Math.cos(a) * d; if (hG(x, z) > tideNow + 1 && !trongTrong(x, z)) DS.tre.push([x, z, rr() * 6, 0.8 + rr() * 0.5]); }   /* lũy tre bao quanh xóm */
    for (let i = 0; i < nDua; i++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * r, x = c.x + Math.sin(a) * d, z = c.z + Math.cos(a) * d; if (hG(x, z) > tideNow + 1 && !trongTrong(x, z)) DS.dua.push([x, z, rr() * 6, 0.85 + rr() * 0.35]); }
    for (let i = 0; i < nCay; i++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * r, x = c.x + Math.sin(a) * d, z = c.z + Math.cos(a) * d; if (hG(x, z) > tideNow + 1 && !trongTrong(x, z)) DS.cay.push([x, z, rr() * 6, 0.7 + rr() * 0.6]); } };

  // ================================================================== TÂY NGUYÊN 1975 · V1.1 (02/12/2026) — MỘT sa bàn liền: nền chiến dịch + ba mảnh chi tiết (vung_tn.js)
  // Sửa theo anh Thắng: xe không xuyên nhau, không xuyên người, cây; cây không mọc trên đường; hào, công sự giống hơn; kéo cờ từ từ; lửa khói đầu nòng khi bắn;
  // mũi tên trên địa hình thay sơ đồ bật lên; cắt cảnh nhanh, trung – cận; phim liền mạch (không đổi tầng, không tải lại trang).
  const CO_DICH = 'co-vnch';
  const VG = {}; for (const V of VUNG) VG[V.ten] = V;
  const trongVung = (V, x, z, k = 0.92) => (x - V.cx) ** 2 + (z - V.cz) ** 2 < (V.R * k) ** 2;
  /* đường xe (placement.json › duong, tim_duong_tn.py): [lat, lon] → [x, z], chỉ giữ đoạn trong mảnh chi tiết */
  const DG = (k, V) => { const L = (INST.duong && INST.duong[k]) || []; return L.map(([la, lo]) => [LLx(la, lo), LLz(la, lo)]).filter(([x, z]) => !V || trongVung(V, x, z, 0.9)); };
  const PATH = (P) => { const d = [0]; for (let i = 1; i < P.length; i++) d.push(d[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, d, L: d[d.length - 1] || 1 }; };
  const diemS = (Q, s) => { s = clamp(s, 0, Q.L); let i = 1; while (i < Q.P.length - 1 && Q.d[i] < s) i++; const a = Q.P[i - 1] || [0, 0], b = Q.P[i] || a, u = (s - Q.d[i - 1]) / Math.max(1e-6, Q.d[i] - Q.d[i - 1]);
    return { x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u }; };
  const huongS = (Q, s) => { const a = diemS(Q, s - 6), b = diemS(Q, s + 6); return Math.atan2(b.x - a.x, b.z - a.z); };
  const sGan = (Q, p) => { let best = 0, bd = 1e18; for (let s = 0; s <= Q.L; s += 5) { const q = diemS(Q, s), d = (q.x - p.x) ** 2 + (q.z - p.z) ** 2; if (d < bd) { bd = d; best = s; } } return best; };
  /* lịch quãng đường: K = [[w, s], …] — đi đều v m/s giữa hai mốc, không vượt mốc kế */
  const lichS = (K) => (w) => { if (!K.length || w < K[0][0]) return null; let k = 0; while (k + 1 < K.length && w >= K[k + 1][0]) k++; if (k + 1 >= K.length) return K[k][1];
    const [w0, s0] = K[k], [w1, s1] = K[k + 1]; return s0 + (s1 - s0) * clamp((w - w0) / Math.max(1e-3, w1 - w0), 0, 1); };   /* nội suy liên tục giữa các mốc — xe không nhảy cóc */
  /* cú máy kịch bản bị chia (dung_story.py V1.1): khoảng thời gian cả họ 'Cxx-yy', 'Cxx-yy.2'… */
  const ST = (id) => { let t0 = 1e9, t1 = -1e9; for (const c of STORY.scenes) for (const s of c.shots) if (s.id === id || s.goc === id) { t0 = Math.min(t0, s.t0); t1 = Math.max(t1, s.t1); } return { t0, t1 }; };
  const chanDuong = (P, r = 12, buoc = 6) => { for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / buoc)); for (let k = 0; k <= n; k++) KHONG_CAY.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n, r]); } };

  // ---------------------------------------------------------------- KHÍ TÀI KHO CHUNG + chống xuyên nhau
  const KICH = { t54b: [1.7, 4.7], k63: [1.5, 3.5], m113: [1.45, 2.7], m41a3: [1.65, 3.3], m35a2: [1.25, 3.5], zil157: [1.2, 3.5], m46: [1.25, 5.2], uh1h: [1.5, 6.5], ch47a: [2.2, 8], a37b: [5.5, 4.6], p105: [1.1, 3] };
  const KHOM = {}; const khoG = (ma) => KHOM[ma] || (KHOM[ma] = glbLoad('data/khi-tai/' + ma + '.glb'));
  const XE = []; const daNap = {};
  const khiTai = (ma, lich, o2 = {}) => { const X = { ma, lich, o: null, N: {}, kich: KICH[ma], ...o2 }; XE.push(X);
    khoG(ma).then((g) => { const o = g.scene.clone(true); o.visible = false; scene.add(o); o.traverse((c) => { if (c.name) X.N[c.name] = c; if (c.isMesh) c.frustumCulled = false; }); X.o = o;
      if (o2.so) try { KHO.soHieu(o, o2.so); } catch (e) {}
      if (o2.tranDia) try { KHO.trenTranDia(o, o2.nang ?? 0.5); } catch (e) {}
      if (o2.quay) o.userData.quayCanh = true;
      if (!daNap[ma]) { daNap[ma] = 1; napSan(o); } }).catch((e) => console.warn('khí tài', ma, e)); return X; };
  const dungYen = (x, z, yaw, r = 9) => { KHONG_CAY.push([x, z, r]); const f = () => ({ x, z, yaw }); f.tinh = true; return f; };
  /* đi theo đường: đầu đoàn ở s(w) (không vượt cuối đường), xe sau cách 'lui' m — đoàn dừng ở cuối đường vẫn giữ khoảng cách */
  const trenDuong = (Q, lich, lui = 0, lech = 0, hong = 1e9) => (w) => { const s0 = lich(w); if (s0 === null) return null; const s = Math.min(s0, Q.L - 4) - lui; if (s < 0) return null; const q = diemS(Q, s), yaw = huongS(Q, s);
    return { x: q.x + Math.cos(yaw) * lech, z: q.z - Math.sin(yaw) * lech, yaw, hong: w >= hong, hongW: hong, s }; };
  let VX = [];   /* xe mặt đất đang hiện trong khung: { x, z, c, s, hw, hl, X } — người được đẩy ra ngoài hộp xe */
  const tachXe = () => { const L = XE.filter((X) => X.o && X.o.visible && X.r && !X.r.bay && X.kich);
    const doan = (X) => { const p = X.o.position, f = X.r.yaw, hl = X.kich[1] - X.kich[0]; return [p.x - Math.sin(f) * hl, p.z - Math.cos(f) * hl, p.x + Math.sin(f) * hl, p.z + Math.cos(f) * hl]; };
    const gan = (a, b) => { const [ax, az, bx, bz] = a, [cx, cz, dx, dz] = b; let best = [1e9, 0, 0];
      const thu = (px, pz, qx, qz, rx, rz, dau) => { const ux = rx - qx, uz = rz - qz, L2 = ux * ux + uz * uz || 1, t = clamp(((px - qx) * ux + (pz - qz) * uz) / L2, 0, 1), x = qx + ux * t, z = qz + uz * t, d = Math.hypot(px - x, pz - z); if (d < best[0]) best = [d, (px - x) * dau, (pz - z) * dau]; };
      thu(ax, az, cx, cz, dx, dz, 1); thu(bx, bz, cx, cz, dx, dz, 1); thu(cx, cz, ax, az, bx, bz, -1); thu(dx, dz, ax, az, bx, bz, -1); return best; };   /* [khoảng cách, vectơ B → A] */
    for (let it = 0; it < 3; it++) for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { const A = L[a], Bv = L[b], pa = A.o.position, pb = Bv.o.position; if ((pa.x - pb.x) ** 2 + (pa.z - pb.z) ** 2 > 260) continue;
      const g = gan(doan(A), doan(Bv)), can = A.kich[0] + Bv.kich[0] + 0.5; if (g[0] >= can) continue;
      const M_ = A.lich.tinh && !Bv.lich.tinh ? Bv : !A.lich.tinh && Bv.lich.tinh ? A : Bv, dau = M_ === Bv ? -1 : 1;   /* xe đứng yên không bị đẩy; xe sau trong đoàn lùi lại */
      let nx = g[1] * dau, nz = g[2] * dau; const n = Math.hypot(nx, nz); if (n < 1e-3) { nx = -Math.sin(M_.r.yaw); nz = -Math.cos(M_.r.yaw); } else { nx /= n; nz /= n; }
      const day = can - g[0], q = M_.o.position; q.x += nx * day; q.z += nz * day; q.y = (M_.cao ? M_.cao({ ...M_.r, x: q.x, z: q.z }) : hG(q.x, q.z)) + (M_.r.dy || 0); }
    VX = L.map((X) => ({ x: X.o.position.x, z: X.o.position.z, c: Math.cos(X.r.yaw), s: Math.sin(X.r.yaw), hw: X.kich[0], hl: X.kich[1] })); };
  const xeCap = (w) => { const cp = camera.position;
    for (const X of XE) { if (!X.o) continue; let r = null; try { r = X.lich(w); } catch (e) { r = null; } if (r && X.an && X.an(w)) r = null;
      if (!r) { X.o.visible = false; X.o.userData.xa = false; X.r = null; continue; }
      const xa = (r.x - cp.x) ** 2 + (r.z - cp.z) ** 2 > (r.bay ? 30000 : 7000) ** 2;   /* xa máy quay: vẫn đặt chỗ (máy quay còn bám được) nhưng không vẽ */
      X.o.visible = !xa; X.o.userData.xa = xa;
      if (r.bay) { X.o.position.set(r.x, r.y, r.z); X.o.rotation.set(r.pitch || 0, r.yaw, r.roll || 0, 'YXZ'); }
      else { const y = X.cao ? X.cao(r) : hG(r.x, r.z); X.o.position.set(r.x, y + (r.dy || 0), r.z); X.o.rotation.set(0, r.yaw, 0); const f = V3(Math.sin(r.yaw), 0, Math.cos(r.yaw));
        const pitch = Math.atan2(hG(r.x + f.x * 3, r.z + f.z * 3) - hG(r.x - f.x * 3, r.z - f.z * 3), 6); X.o.rotateX(-pitch); }
      X.r = r; }
    tachXe();
    for (const X of XE) if (X.o && X.o.visible && X.cap) try { X.cap(X, w, X.r); } catch (e) {} };
  /* người: không đứng trong thân xe — đẩy ra mép hộp xe gần nhất */
  const ngoaiXe = (x, z) => { for (const v of VX) { const dx = x - v.x, dz = z - v.z, a = dx * v.s + dz * v.c, b = dx * v.c - dz * v.s; if (Math.abs(a) < v.hl + 0.6 && Math.abs(b) < v.hw + 0.6) {
      const nb = (b >= 0 ? 1 : -1) * (v.hw + 0.8); return [v.x + a * v.s + nb * v.c, v.z + a * v.c - nb * v.s]; } } return null; };
  const dd = (ten, clip, w, p, x, y, z, yaw, sc = 1, vi = 0) => { const q = ngoaiXe(x, z); if (q) { const dy = y - hG(x, z); x = q[0]; z = q[1]; y = hG(x, z) + dy; } dongDat(ten, clip, w, p, x, y, z, yaw, sc, vi); };
  /* khí tài cháy (không đồ hoạ thương vong) */
  const chay = (X, w, r) => { if (!r.hong) return; const a = r.hongW !== undefined ? w - r.hongW : 99, p = X.o.position; if (!ganMay(p.x, p.z, 4000)) return;
    if (a < 1.2) { dom(true, 0xffb060, p.x, p.y + 2.5, p.z, 9 + a * 16, 0.95 * (1 - a / 1.2)); denNo(p.clone().add(V3(0, 3, 0)), 30, 1 - a / 1.2); }
    for (let j = 0; j < 5; j++) { const u = (w * 0.3 + j / 5 + (X.ph || 0)) % 1; dom(false, 0x2b2824, p.x + u * 9, p.y + 3 + u * 26, p.z - u * 4, 3 + u * 11, 0.5 * (1 - u)); if (j < 2) dom(true, 0xff7a2a, p.x, p.y + 1.6 + u * 2, p.z, 2.6 - u * 1.8, 0.65 * (1 - u)); } };
  const bui = (X, w, r) => { if (!r || r.hong || r.bay) return; const p = X.o.position; if (!X.pt) { X.pt = p.clone(); X.dang = false; return; } const v = p.distanceTo(X.pt); X.pt.copy(p); X.dang = v > 0.02; if (!X.dang || !ganMay(p.x, p.z, 900)) return; const f = V3(Math.sin(r.yaw), 0, Math.cos(r.yaw));
    for (let j = 0; j < 2; j++) { const u = (w * 0.9 + j / 2 + (X.ph || 0)) % 1; dom(false, 0xa8644a, p.x - f.x * (X.kich[1] + u * 10), p.y + 0.6 + u * 2.5, p.z - f.z * (X.kich[1] + u * 10), 2 + u * 6, 0.35 * (1 - u)); } };
  // ---------------------------------------------------------------- BẮN: chớp lửa, cầu lửa, khói xoè quanh đầu nòng, khói trắng kéo dài, bụi đất bốc trước nòng; nòng giật
  const BAN = [];   /* { w, X } — dùng cho tiếng đại bác */
  const dauNong = (X) => { const n = X.N.dau_nong; if (n) { const p = n.getWorldPosition(V3(0, 0, 0)), f = V3(0, 0, 1).applyQuaternion(n.getWorldQuaternion(new THREE.Quaternion())); return [p, f]; }
    const g = X.N.nong || X.N.nong_phao || X.N.phao; const f = V3(0, 0, 1).applyQuaternion(X.o.getWorldQuaternion(new THREE.Quaternion())); if (X.N.thap) f.applyAxisAngle(V3(0, 1, 0), X.N.thap.rotation.y);
    if (!g) { const p = X.o.position.clone().addScaledVector(f, X.kich[1] + 3.5); p.y += 2.1; return [p, f]; }
    const bb = new THREE.Box3().setFromObject(g), c = bb.getCenter(V3(0, 0, 0)), s = bb.getSize(V3(0, 0, 0)); return [c.addScaledVector(f, Math.max(s.x, s.z) / 2), f]; };
  const lichBan = (X, L, dich) => { for (const b of L) { BAN.push({ w: b, X }); if (dich) { const p = typeof dich === 'function' ? dich(b) : dich; if (p) no(b + 0.45, p.clone ? p.clone() : p, 9); } } X.banL = L; };
  const banNong = (X, w) => { if (!X.banL) return; const L = X.banL.filter((b) => w >= b && w < b + 4); if (!L.length || !ganMay(X.o.position.x, X.o.position.z, 2500)) return; const a = w - L[L.length - 1]; const [m, f] = dauNong(X);
    const sd = V3(f.z, 0, -f.x);
    if (a < 0.12) { dom(true, 0xfff4d0, m.x + f.x * 1.2, m.y + f.y * 1.2, m.z + f.z * 1.2, 4.5, 1); dom(true, 0xffd27a, m.x + f.x * 3, m.y, m.z + f.z * 3, 7, 0.9); denNo(m, 40, 1.6); }
    if (a < 0.55) { const u = a / 0.55; dom(true, 0xff9a3a, m.x + f.x * (2 + u * 3), m.y + u * 0.6, m.z + f.z * (2 + u * 3), 2 + u * 4, 0.85 * (1 - u)); }
    if (a < 1.6) for (let k = 0; k < 6; k++) { const u = a / 1.6, ang = (k / 6) * Math.PI * 2, rx = Math.cos(ang), ry = Math.sin(ang), rr_ = 1 + u * 4.5;
      dom(false, 0xc9c2b4, m.x + sd.x * rx * rr_ + f.x * u * 2, m.y + ry * rr_ * 0.7, m.z + sd.z * rx * rr_ + f.z * u * 2, 1.6 + u * 3.5, 0.6 * (1 - u)); }
    for (let k = 0; k < 4; k++) { const u = clamp(a / 4, 0, 1), d = 3 + k * 2.5 + a * 4; dom(false, 0xbdb6a8, m.x + f.x * d, m.y + 0.4 + a * 1.2 + k * 0.3, m.z + f.z * d, 2.5 + a * 2 + k, 0.45 * (1 - u)); }
    if (a < 1.8) { const y0 = hG(m.x + f.x * 4, m.z + f.z * 4); for (let k = 0; k < 4; k++) { const u = a / 1.8, ang = k * 1.7; dom(false, 0xa0684a, m.x + f.x * (4 + u * 6) + Math.cos(ang) * u * 5, y0 + 0.6 + u * 1.8, m.z + f.z * (4 + u * 6) + Math.sin(ang) * u * 5, 2 + u * 5, 0.45 * (1 - u)); } }
    const ng = X.N.nong; if (ng) { if (ng.userData.z0 === undefined) ng.userData.z0 = ng.position.z; ng.position.z = ng.userData.z0 - 0.35 * Math.max(0, 1 - a / 0.5); } };

  // ---------------------------------------------------------------- vật dựng: nền đất cận cảnh, nhà phố, rừng, hàng rào dây thép gai, lô cốt bao cát, hào chữ chi
  const NEN_TEX = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = '#8f6a44'; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) { const x = rr() * 256, y = rr() * 256, k = rr(); c.fillStyle = k < 0.45 ? '#9a5a36' : k < 0.8 ? '#8a8650' : '#6d7a3e'; c.globalAlpha = 0.35 + rr() * 0.4; c.fillRect(x, y, 2 + rr() * 5, 2 + rr() * 5); }
    c.globalAlpha = 1; const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const nen = (c, r) => { const n = 48, pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const x = c.x + (i / n - 0.5) * 2 * r, z = c.z + (j / n - 0.5) * 2 * r; pos.push(x, hG(x, z) + 0.15, z); uv.push(i / n, j / n); }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j; idx.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const cx = cv.getContext('2d'); const gr = cx.createRadialGradient(32, 32, 12, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#000'); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: NEN_TEX, alphaMap: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 }));
    const lap = (r / 12).toFixed(1); m.material.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#ifdef USE_MAP\n vec4 sampledDiffuseColor = texture2D( map, vMapUv * ' + lap + ' ); diffuseColor *= sampledDiffuseColor;\n#endif'); };
    m.material.customProgramCacheKey = () => 'nen' + lap; m.renderOrder = 2; scene.add(m); return m; };
  const nhaPhoGeo = VT.gop([[VT.hop(6, 4.2, 12).translate(0, 2.1, 0), 0xd8cbb0], [VT.dun([[-3.4, 0], [3.4, 0], [0, 2.0]], 12.6).translate(0, 4.2, 0), 0x9a5038], [VT.hop(2.2, 2.4, 0.08).translate(0, 1.2, 6.02), 0x5c4632]]);
  const nhaPho = (L) => { if (!L || !L.length) return; const im = new THREE.InstancedMesh(nhaPhoGeo, VT.vc, L.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = V3(0, 1, 0); let n = 0;
    for (const [la, lo, yaw, d, r] of L) { const x = LLx(la, lo), z = LLz(la, lo); if (trongTrong(x, z)) continue; im.setMatrixAt(n++, m4.compose(V3(x, hG(x, z) - 0.1, z), q.setFromAxisAngle(Y, yaw), V3(r / 6, 0.9 + (n % 3) * 0.15, d / 12))); }
    im.count = n; im.computeBoundingSphere(); scene.add(im); return im; };
  const rung = (c, r, n, chon) => { for (let i = 0; i < n; i++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * r, x = c.x + Math.sin(a) * d, z = c.z + Math.cos(a) * d; if (chon && !chon(x, z)) continue; (rr() < 0.55 ? DS.cay : DS.bui).push([x, z, rr() * 6, 0.8 + rr() * 0.9]); } };
  const quanhDiem = (c, r, n, sc = 1) => { for (let i = 0; i < n; i++) { const a = rr() * 6.28, d = r * (0.3 + rr() * 0.7), x = c.x + Math.sin(a) * d, z = c.z + Math.cos(a) * d; DS.cay.push([x, z, rr() * 6, sc * (0.8 + rr() * 0.8)]); } };
  const trenDuongMN = (x, z) => VUNG.some((V) => trongVung(V, x, z, 1) && V.duong(x, z));
  /* dựng hàng loạt cây, bụi, nhà tranh của một vùng: bỏ chỗ phải trống (đường xe, khí tài, hào) và ô có đường trên ảnh (mặt nạ OSM) — anh Thắng: cây đang mọc giữa đường */
  const xongCay = () => { for (const k of Object.keys(DS)) DS[k] = DS[k].filter(([x, z]) => !trongTrong(x, z) && !trenDuongMN(x, z));
    for (const [geo, L, sc] of [[VT.nhaTranh, DS.nha, 1], [VT.cay, DS.cay, 1.5], [VT.bui, DS.bui, 1.4], [VT.tre, DS.tre, 1]]) { const im = datHL(geo, L, sc); if (im) { im.frustumCulled = true; im.computeBoundingSphere(); } }
    for (const k of Object.keys(DS)) DS[k] = []; };
  /* hàng rào dây thép gai: cọc + ba sợi dây + một cuộn kẽm gai (đường chữ chi) bám đất */
  const DAY_MAT = new THREE.LineBasicMaterial({ color: 0x4c4a46 }), COC_GEO = new THREE.BoxGeometry(0.09, 1.6, 0.09).translate(0, 0.8, 0), COC = [];
  const hangRao = (c, r, chua = null) => { const n = Math.ceil((2 * Math.PI * r) / 3), L = [[], [], [], []];
    for (let k = 0; k <= n; k++) { const a = (k / n) * 6.2832; if (chua && Math.abs(Math.atan2(Math.sin(a - chua[0]), Math.cos(a - chua[0]))) < chua[1]) { for (const l of L) if (l.length) l.push(null); continue; }
      const x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r, y = hG(x, z); COC.push([x, y, z]); L[0].push([x, y + 0.45, z]); L[1].push([x, y + 0.95, z]); L[2].push([x, y + 1.45, z]);
      const x2 = c.x + Math.sin(a + 0.5 / r) * (r + 1.1), z2 = c.z + Math.cos(a + 0.5 / r) * (r + 1.1); L[3].push([x2, hG(x2, z2) + 0.35 + (k % 2) * 0.4, z2]); }
    for (const l of L) { let seg = []; const ve = () => { if (seg.length > 1) { const g = new THREE.BufferGeometry().setFromPoints(seg.map(([x, y, z]) => V3(x, y, z))); scene.add(new THREE.Line(g, DAY_MAT)); } seg = []; };
      for (const p of l) { if (!p) { ve(); continue; } seg.push(p); } ve(); } };
  const xongCoc = () => { if (!COC.length) return; const im = new THREE.InstancedMesh(COC_GEO, mat(0x4a3a2a), COC.length), m4 = new THREE.Matrix4(); COC.forEach(([x, y, z], i) => im.setMatrixAt(i, m4.makeTranslation(x, y, z))); im.computeBoundingSphere(); scene.add(im); COC.length = 0; };
  /* bao cát (InstancedMesh, màu lệch nhẹ từng bao) */
  const BAO_GEO = (() => { const g = new THREE.BoxGeometry(0.58, 0.24, 0.34, 2, 1, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setY(i, y * (1 - 0.35 * (x / 0.29) ** 2)); } g.computeVertexNormals(); return g; })();
  const BAO = []; const xongBao = () => { if (!BAO.length) return; const im = new THREE.InstancedMesh(BAO_GEO, new THREE.MeshLambertMaterial({ color: 0xffffff }), BAO.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = V3(0, 1, 0), cl = new THREE.Color();
    BAO.forEach(([x, y, z, a], i) => { im.setMatrixAt(i, m4.compose(V3(x, y, z), q.setFromAxisAngle(Y, a + (bam(i, 2, 7) - 0.5) * 0.25), V3(1, 1, 1))); im.setColorAt(i, cl.setRGB(0.58 + bam(i, 1, 7) * 0.12, 0.5 + bam(i, 1, 7) * 0.1, 0.36 + bam(i, 3, 7) * 0.08, THREE.SRGBColorSpace)); });
    im.computeBoundingSphere(); scene.add(im); BAO.length = 0; };
  const tuongBao = (P, hang = 3, dy0 = 0) => { for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], L = Math.hypot(bx - ax, bz - az), a = Math.atan2(bx - ax, bz - az) + Math.PI / 2, n = Math.max(1, Math.floor(L / 0.56));
      for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, x = ax + (bx - ax) * u, z = az + (bz - az) * u, y = hG(x, z) + dy0; for (let h = 0; h < hang; h++) { const o = h % 2 ? 0.28 : 0; BAO.push([x + Math.sin(a + Math.PI / 2) * o * 0, y + 0.12 + h * 0.23, z, a]); } } } };
  /* HÀO chữ chi: lòng hào sẫm, bờ đất hai bên, tường bao cát phía trước (3 lớp) và phía sau (2 lớp). Người đứng trong hào hạ 0,45 m — lộ từ ngực trở lên */
  const haoTN = (pts0, ten = '') => { const P = []; for (let i = 1; i < pts0.length; i++) { const [ax, az] = pts0[i - 1], [bx, bz] = pts0[i], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 3.5)), nx = -(bz - az) / L, nz = (bx - ax) / L;
      for (let k = 0; k < n; k++) { const u = k / n, o = [0, 1.3, 0, -1.3][(P.length) % 4]; P.push([ax + (bx - ax) * u + nx * o, az + (bz - az) * u + nz * o]); } } P.push(pts0[pts0.length - 1]);
    dai(P, 1.15, 0x2a2016, 0.04);
    const ben = (s) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const d = Math.hypot(dx, dz) || 1; return [p[0] - dz / d * s, p[1] + dx / d * s]; });
    dai(ben(1.9), 1.6, 0x7b5d3c, 0.22); dai(ben(-1.9), 1.6, 0x7b5d3c, 0.22); tuongBao(ben(0.9), 3); tuongBao(ben(-0.9), 2);
    HAO.push({ pts: P, ten }); for (const p of P) KHONG_CAY.push([p[0], p[1], 4]); return P; };
  /* LÔ CỐT: tường bao cát, mái gỗ tròn phủ đất, lỗ châu mai */
  const LOCOT_GEO = (() => { const L = []; for (let h = 0; h < 5; h++) L.push([VT.hop(3.8 - h * 0.06, 0.26, 3.8 - h * 0.06).translate(0, 0.13 + h * 0.25, 0), h % 2 ? 0x8f7c5a : 0x9a8762]);
    for (let k = 0; k < 7; k++) L.push([new THREE.CylinderGeometry(0.13, 0.13, 4.4, 6).rotateZ(Math.PI / 2).translate(0, 1.38, -1.8 + k * 0.6), 0x5a4228]);
    L.push([new THREE.SphereGeometry(2.3, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.32, 1).translate(0, 1.5, 0), 0x6e5536]);
    L.push([VT.hop(1.4, 0.22, 0.12).translate(0, 0.92, 1.92), 0x14110e]); L.push([VT.hop(0.12, 0.22, 1.0).translate(1.92, 0.92, 0), 0x14110e]); return VT.gop(L); })();
  const loCot = (p, yaw = 0) => { const g = new THREE.Mesh(LOCOT_GEO, VT.vc); g.position.set(p.x, hG(p.x, p.z) - 0.08, p.z); g.rotation.y = yaw; scene.add(g); KHONG_CAY.push([p.x, p.z, 5]); return g; };
  const nhaDai = (p, yaw, d = 30, r = 9, mau = 0x8a8c86) => { const g = new THREE.Mesh(VT.gop([[VT.hop(r, 4, d).translate(0, 2, 0), 0xc4bba4], [VT.dun([[-r / 2 - 0.3, 0], [r / 2 + 0.3, 0], [0, 2.2]], d + 0.6).translate(0, 4, 0), mau],
      [VT.hop(r + 0.2, 0.5, d + 0.2).translate(0, 0.25, 0), 0x8a8070]]), VT.vc); g.position.set(p.x, hG(p.x, p.z) - 0.1, p.z); g.rotation.y = yaw; scene.add(g); KHONG_CAY.push([p.x, p.z, Math.max(d, r) * 0.7]); return g; };
  /* CỘT CỜ có kéo cờ: kc(u) đặt lá cờ ở 0..1 chiều cao cột (u = 0 dưới chân, 1 đỉnh) */
  const cotCo = (p, ten, cao = 9, rong = 2.4) => { const c = taoCo(ten, rong, cao); c.position.set(p.x, hG(p.x, p.z), p.z); KHONG_CAY.push([p.x, p.z, 4]); const vai = c.children[1], h0 = rong * 2 / 3;
    c.keo = (u) => { vai.position.y = -(cao - h0 - 1.1) * (1 - clamp(u, 0, 1)); }; c.yCo = () => c.position.y + cao - h0 / 2 + vai.position.y; c.keo(1); return c; };
  /* cờ cắm trên khí tài (đoàn quân mỗi bên mang cờ của bên đó) */
  const coXe = (X, ten, dy = 3.4) => { const c = taoCo(ten, 0.9, 1.6); c.visible = false; X.co = c; return c; };

  // ---------------------------------------------------------------- DÁNG QUÂN ĐỘI VIỆT NAM (anh Thắng 03/12): chỉ đứng cầm súng hoặc bước đi; không ngồi, cúi, quỳ, nằm, bò.
  // Ngồi duy nhất một chỗ: ngồi trên xe tăng phủ lá ngụy trang ('ngoiXe'). Lính kỹ thuật không súng ('kt') cũng đổi sang bộ đội cầm súng.
  const DI_BO = new Set(['di', 'chay', 'xung', 'truon', 'nhay', 'khom']);
  { const _dongDat = dongDat; dongDat = (ten, clip, ...a) => { if (ten === 'qgp' || ten === 'kt') { ten = 'qgp'; clip = clip === 'ngoiXe' ? 'ngoi' : DI_BO.has(clip) ? 'di' : 'dung'; } return _dongDat(ten, clip, ...a); }; }
  const TOC_DI = 1.3;   /* m/s — bước đi của bộ đội; người đi phải thật sự dời chỗ */
  /* đi vòng quanh một điểm (họp bàn, quanh xe, quanh pháo): n người cách đều, mặt theo hướng đi */
  const vongDi = (c, r, n, w, j0, a0 = 0, y0 = 0) => { for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 6.2832 + (w * TOC_DI) / r, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r; if (!ganMay(x, z, 500)) continue;
      dd('qgp', 'di', w, ph(i + j0), x, hG(x, z) + y0, z, a + Math.PI / 2, 1, j0 + i); } };
  /* đi qua lại giữa A và B (dừng đứng 2 s ở mỗi đầu) */
  const quaLai = (A, B_, w, j0, lech = 0) => { const L = Math.hypot(B_.x - A.x, B_.z - A.z) || 1, Tdi = L / TOC_DI, chu = 2 * Tdi + 4, u = (w + bam(j0, 1, 5) * chu) % chu;
    let k, dung = false, ve = false; if (u < Tdi) k = u / Tdi; else if (u < Tdi + 2) { k = 1; dung = true; } else if (u < 2 * Tdi + 2) { k = 1 - (u - Tdi - 2) / Tdi; ve = true; } else { k = 0; dung = true; }
    const x = A.x + (B_.x - A.x) * k + (B_.z - A.z) / L * lech, z = A.z + (B_.z - A.z) * k - (B_.x - A.x) / L * lech; if (!ganMay(x, z, 500)) return; const yaw = Math.atan2(B_.x - A.x, B_.z - A.z) + (ve || (dung && k === 1) ? Math.PI : 0);
    dd('qgp', dung ? 'dung' : 'di', w, ph(j0), x, hG(x, z), z, yaw, 1, j0); };
  const diaPhuong = (c, yaw, dx, dz) => V3(c.x + dx * Math.cos(yaw) + dz * Math.sin(yaw), 0, c.z - dx * Math.sin(yaw) + dz * Math.cos(yaw));

  // ---------------------------------------------------------------- NGƯỜI (đám đông .nvz) — mọi chỗ đặt người đi qua dd() (không đứng trong xe)
  const ph = (i) => (i * 0.618) % 1;
  const nhom = (ten, c, L, w, y0 = 0, xoay = 0, j0 = 0) => { const cr = Math.cos(xoay), sr = Math.sin(xoay);
    L.forEach(([dx, dz, clip, yaw = 0], i) => { const x = c.x + dx * cr + dz * sr, z = c.z - dx * sr + dz * cr; dd(ten, clip, w, ph(i + j0), x, hG(x, z) + y0, z, yaw + xoay, 1, j0 + i); }); };
  const trongHao = (P, k0, k1, n, w, clips, nhin, j0 = 0, ten = 'qgp') => { let Lh = 0; for (let i = 1; i < P.length; i++) Lh += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    for (let i = 0; i < n; i++) { const di = ten === 'qgp' && i % 4 === 1, A = 9 / Math.max(Lh, 1), ph_ = w * TOC_DI / 9 + i;
      const kk = k0 + (k1 - k0) * (i + 0.5) / n + (di ? A * Math.sin(ph_) : 0), q = haoDiem(P, clamp(kk, 0.01, 0.99)); if (!ganMay(q.x, q.z, 700)) continue;
      if (di) { dongDat(ten, 'di', w, ph(i + j0), q.x, hG(q.x, q.z) - 0.45, q.z, q.yaw + (Math.cos(ph_) >= 0 ? 0 : Math.PI), 1, j0 + i); continue; }
      const cl = clips[(i + Math.floor(w / 6 + i * 0.37)) % clips.length];
      const yaw = nhin ? Math.atan2(nhin.x - q.x, nhin.z - q.z) + (bam(i, 3, 1) - 0.5) * 0.5 : q.yaw; dongDat(ten, cl === 'namban' ? 'ban' : cl, w, ph(i + j0), q.x, hG(q.x, q.z) - (cl === 'nup' && ten !== 'qgp' ? 0.15 : 0.45), q.z, yaw, 1, j0 + i); } };
  const theoQ = (ten, Q, sDau, n, gian, clip, w, j0 = 0, lech = 1.4, nguoc = false) => { for (let i = 0; i < n; i++) { const s = sDau - i * gian; if (s < 0 || s > Q.L) continue; const q = diemS(Q, s), y = huongS(Q, s) + (nguoc ? Math.PI : 0), o = (i % 2 ? 1 : -1) * Math.abs(lech) * (lech < 0 ? -1 : 1) * (lech < 0 ? -1 : 1);
      const oo = lech < 0 ? lech : (i % 2 ? 1 : -1) * lech; const x = q.x + Math.cos(y) * oo, z = q.z - Math.sin(y) * oo; if (!ganMay(x, z, 600)) continue; dd(ten, clip, w, ph(i + j0), x, hG(x, z), z, y, 1, j0 + i); } };
  /* lính đi kèm khí tài: hai hàng hai bên sườn xe (không đi trong vệt xích), lùi sau đuôi xe */
  const kemXe = (ten, X, n, w, clipChay, clipDung, j0) => { if (!X || !X.o || !X.o.visible || !X.r) return; const p = X.o.position, f = X.r.yaw; if (!ganMay(p.x, p.z, 500)) return; const chay_ = X.dang && !X.r.hong;
    for (let k = 0; k < n; k++) { const s = (k % 2 ? 1 : -1) * (X.kich[0] + 1.6 + (k % 3) * 0.7), b = -X.kich[1] * 0.4 - Math.floor(k / 2) * 2.6, x = p.x + Math.cos(f) * s + Math.sin(f) * b, z = p.z - Math.sin(f) * s + Math.cos(f) * b;
      dd(ten, chay_ ? clipChay : clipDung[k % clipDung.length], w, ph(k + j0), x, hG(x, z), z, f, 1, j0 + k); } };

  // ================================================================== VÙNG (mỗi vùng: dựng một lần; ẩn khi máy quay ở xa — nhẹ card đồ hoạ)
  const VUNG_D = [];
  const vung = (c, r, fn) => { const n0 = scene.children.length; fn(); const objs = scene.children.slice(n0).filter((o) => !XE.some((X) => X.o === o)); VUNG_D.push({ c, r, objs }); };
  const MT = [], CAM = {}, KHO_CU = {}, GHIM = [], DAMV = [];
  const mtDat = (pts, t0, t1, cao, r, buoc) => { const P = []; for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / buoc)); for (let k = 0; k < n; k++) P.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); } P.push(pts[pts.length - 1]);
    const Y = P.map(([x, z]) => Math.max(hG(x, z), 0)); const Ys = Y.map((_, i) => Math.max(...Y.slice(Math.max(0, i - 2), i + 3))); const m = muiTen(P.map(([x, z], i) => V3(x, Ys[i] + cao, z)), 0xffffff, r); if (m.material) m.material.opacity = 0.9; MT.push({ m, t0, t1, cao: cao > 400 ? 15000 : 0 }); return m; };
  const ll = (la, lo) => [LLx(la, lo), LLz(la, lo)];

  // ================================================================== VÙNG 1 · THỊ XÃ BUÔN MA THUỘT (Hồi 1, 6, 7, 8; khu rừng tây bắc: Hồi 2 – 4; làng: Hồi 12 – 13)
  const B = {}; KS.B = B;
  { const V = VG['buon-ma-thuot']; vung(V3(V.cx, 0, V.cz), V.R, () => {
    const NS = PM('ngasau'), SD0 = PM('sd23'), KM = PM('khomhd'), SB = PM('sbtx'), HB = PM('hoabinh');
    Object.assign(B, { NS, KM, SB, HB });
    B.Qxt = PATH(DG('xetang', V)); B.Qsd = PATH(DG('sd23', V)); B.Qrut = PATH(DG('rut_bmt', V));
    // ---- sở chỉ huy Sư đoàn 23 (MINH HOẠ bố trí): cổng ở cuối đường 'sd23'; sân trong: lối xe vào, nhà chỉ huy, nhà lính hai bên lối, thiết giáp đỗ ngoài lối
    { const e = B.Qsd.P[B.Qsd.P.length - 1] || [SD0.x, SD0.z]; B.CONG = V3(e[0], 0, e[1]); B.CONG.y = hG(B.CONG.x, B.CONG.z); const v = SD0.clone().sub(B.CONG).setY(0).normalize(); B.vCong = v;
      B.Qsd = PATH([...B.Qsd.P, [B.CONG.x + v.x * 30, B.CONG.z + v.z * 30], [B.CONG.x + v.x * 62, B.CONG.z + v.z * 62]]); }
    const v = B.vCong, ngang = V3(v.z, 0, -v.x), SDp = (u, s) => { const p = B.CONG.clone().addScaledVector(v, u).addScaledVector(ngang, s); p.y = hG(p.x, p.z); return p; };
    const SD = SDp(105, 0); B.SD = SD; B.SDp = SDp;
    for (const Q of [B.Qxt, B.Qsd, B.Qrut]) chanDuong(Q.P, 13);
    KHONG_CAY.push([SD.x, SD.z, 130], [KM.x, KM.z, 120], [HB.x, HB.z, 260], [SB.x, SB.z, 120]);
    const gocCong = Math.atan2(-v.x, -v.z);   /* hướng từ tâm sân ra cổng */
    hangRao(SD, 105, [gocCong, 0.09]);
    { const L = []; for (let i = 0; i <= 40; i++) { const a = gocCong + 0.16 + (i / 40) * (6.2832 - 0.32); L.push([SD.x + Math.sin(a) * 88, SD.z + Math.cos(a) * 88]); } B.haoSD = haoTN(L, 'Hào, công sự sở chỉ huy Sư đoàn 23 (MINH HOẠ)'); }
    for (let k = 0; k < 8; k++) { const a = gocCong + 0.45 + k * 0.72; loCot(V3(SD.x + Math.sin(a) * 93, 0, SD.z + Math.cos(a) * 93), a); }
    nhaDai(SDp(118, 0), Math.atan2(v.x, v.z) + Math.PI / 2, 40, 14, 0x8c4a34);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) nhaDai(SDp(28 + k * 32, s * 38), Math.atan2(v.x, v.z), 24, 8);
    /* cột cờ giữa sân: hạ cờ ba sọc, kéo cờ giải phóng từ từ (Hồi 8 câu 9 — "cờ giải phóng xuất hiện trên những vị trí vừa được làm chủ") */
    B.coSD = cotCo(SDp(92, 14), CO_DICH, 11, 2.6); B.coSD2 = cotCo(SDp(92, 14), CO_TA, 11, 2.6); B.coSD2.keo(0); B.coSD2.visible = false;
    { const g = new THREE.Group(), yaw = Math.atan2(v.x, v.z); g.position.copy(B.CONG); g.rotation.y = yaw; scene.add(g);
      for (const s of [-1, 1]) { const tru = new THREE.Mesh(new THREE.BoxGeometry(0.9, 3.8, 0.9).translate(0, 1.9, 0), mat(0xb8b0a0)); tru.position.set(s * 5, 0, 0); g.add(tru); }
      B.canh = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 4.5, 0, 0); for (let k = 0; k < 9; k++) p.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 0.08).translate(-s * (0.25 + k * 0.5), 1.35, 0), mat(0x2e302e)));
        p.add(new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 0.1).translate(-s * 2.2, 0.3, 0), mat(0x2e302e)), new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 0.1).translate(-s * 2.2, 2.5, 0), mat(0x2e302e))); g.add(p); return p; });
      tuongBao([[B.CONG.x + ngang.x * 7, B.CONG.z + ngang.z * 7], [B.CONG.x + ngang.x * 11, B.CONG.z + ngang.z * 11]], 4); tuongBao([[B.CONG.x - ngang.x * 7, B.CONG.z - ngang.z * 7], [B.CONG.x - ngang.x * 11, B.CONG.z - ngang.z * 11]], 4); }
    // ---- khu kho Mai Hắc Đế (ước lượng), sân bay thị xã (ước lượng), sân bay Hòa Bình
    hangRao(KM, 105); B.kho = []; for (let k = 0; k < 7; k++) { const p = KM.clone().add(V3((k % 4 - 1.5) * 44, 0, (Math.floor(k / 4) - 0.5) * 50)); B.kho.push(p); nhaDai(p, 0, 34, 12, 0x7c8084); }
    dai([[SB.x - 450, SB.z], [SB.x + 450, SB.z]], 22, 0x7c7468, 0.12); for (let k = 0; k < 4; k++) loCot(V3(SB.x - 300 + k * 200, 0, SB.z + 40), 0);
    dai([[HB.x - 900, HB.z + 30], [HB.x + 900, HB.z + 30]], 32, 0x6f6c66, 0.12); dai([[HB.x - 300, HB.z - 70], [HB.x + 300, HB.z - 70]], 60, 0x857c6c, 0.1);
    for (let k = 0; k < 6; k++) loCot(V3(HB.x - 500 + k * 200, 0, HB.z - 140), 0);
    B.uhDo = [0, 1, 2, 3].map((k) => khiTai('uh1h', dungYen(HB.x - 220 + k * 40, HB.z - 75, Math.PI, 14))); B.ch47 = khiTai('ch47a', dungYen(HB.x + 120, HB.z - 70, Math.PI, 16));
    cotCo(HB.clone().add(V3(260, 0, -110)), CO_DICH, 9, 2.4);
    // ---- trận địa pháo quân ta (M-46 130 mm — chủng loại MINH HOẠ) ở tây bắc thị xã
    B.PH = NS.clone().add(V3(-3600, 0, -2200)); lenDat(B.PH); KHONG_CAY.push([B.PH.x, B.PH.z, 90]);
    const W_PHAO = [M('C07', 1) - 0.2, M('C07', 1) + 1.1, M('C07', 2) + 0.4, M('C08', 3) - 0.3, M('C08', 3) + 1.0, M('C08', 4) + 0.6];
    B.m46 = [0, 1, 2].map((k) => { const x = B.PH.x + (k - 1) * 26, z = B.PH.z + (k % 2) * 8, yaw = Math.atan2(SD.x - x, SD.z - z); const X = khiTai('m46', dungYen(x, z, yaw, 12), { tranDia: true, nang: 0.35, cap: banNong });
      lichBan(X, W_PHAO.map((b) => b + k * 0.25), (b) => { const p = SD.clone().add(V3((bam(b * 10, k, 1) - 0.5) * 200, 0, (bam(b * 10, k, 2) - 0.5) * 200)); p.y = hG(p.x, p.z); return p; }); return X; });
    for (const X of B.m46) { const [x, z] = [X.lich().x, X.lich().z]; tuongBao(Array.from({ length: 9 }, (_, i) => { const a = X.lich().yaw + Math.PI / 2 + (i / 8) * Math.PI; return [x + Math.sin(a) * 5.5, z + Math.cos(a) * 5.5]; }), 3); }
    // ---- xe tăng T-54B (Đại đội 9, Trung đoàn 273 — S6: 10 T-54B, 10 K-63; sa bàn vẽ 5 + 3), cách nhau 30 m, đi lệch hai bên tim đường
    const L1 = B.Qxt.L;
    const lichXT = lichS([[M('C06', 9) - 2, L1 - 300], [H('C08').t0 - 1, L1 - 30]]);   /* ~2,7 m/s — xe tăng đi cùng bộ binh (người đi bộ không trượt); đoàn từ cửa mở vào Ngã Sáu (MINH HOẠ) */
    const lichSD = lichS([[H('C08').t0, B.Qsd.L - 150], [ST('C08-07').t0 + 2, B.Qsd.L - 65], [ST('C08-07').t0 + 6, B.Qsd.L - 36]]);   /* mũi xe 980 chạm cổng lúc cú C08-07 + 2 s */
    B.lichXT = lichXT; B.sBB = (w) => L1 - 330 + (w - M('C06', 9)) * TOC_DI;   /* bộ binh vào qua cửa mở, đi bộ trước và bên cạnh xe tăng */
    B.W_HUC = ST('C08-07').t0 + 2;
    const xtLich = (i, gap, lech) => (w) => (w >= H('C08').t0 - 1 ? trenDuong(B.Qsd, lichSD, i * gap, lech)(w) : trenDuong(B.Qxt, lichXT, i * gap, lech)(w));
    B.t54 = [0, 1, 2, 3, 4].map((i) => khiTai('t54b', xtLich(i, 30, i % 2 ? 1.0 : -1.0), { so: i === 0 ? '980' : '', ph: i * 0.2, cap: (X, w, r) => { bui(X, w, r); banNong(X, w); } }));
    B.k63 = [0, 1, 2].map((i) => khiTai('k63', xtLich(5 + i, 30, i % 2 ? -1.0 : 1.0), { ph: 0.5 + i * 0.2, cap: bui }));
    /* xe tăng bắn vào công sự (Hồi 7 sau câu 3; Hồi 8 trước khi húc cổng) — đạn nổ ở hào sở chỉ huy */
    const dichSD = (b) => { const q = haoDiem(B.haoSD, bam(b, 4, 4)); return V3(q.x, hG(q.x, q.z), q.z); };
    B.t54.forEach((X, i) => lichBan(X, [M('C07', 4) + 1 + i * 2.3, M('C07', 6) + i * 2.9, M('C07', 9) + 1 + i * 1.7, ST('C07-06').t0 + 3 + i * 3.1, H('C08').t0 + 6 + i * 2.2, ST('C08-02').t0 + 2 + i * 2.5, ST('C08-07').t0 - 4 + i], dichSD));
    // ---- thiết giáp VNCH (Trung đoàn 8 thiết giáp — S9) trong sân sở chỉ huy: đỗ ngoài lối xe vào, nòng hướng cổng; bị bắn cháy (MINH HOẠ)
    B.m41 = [-1, 1].map((s, k) => { const p = SDp(80, s * 24); const X = khiTai('m41a3', (w) => ({ x: p.x, z: p.z, yaw: Math.atan2(B.CONG.x - p.x, B.CONG.z - p.z), hong: w >= (k ? ST('C08-02').t0 + 3 : M('C07', 12)), hongW: k ? ST('C08-02').t0 + 3 : M('C07', 12) }), { cap: (X, w, r) => { chay(X, w, r); if (!r.hong) banNong(X, w); }, ph: k * 0.3 });
      X.lich.tinh = true; KHONG_CAY.push([p.x, p.z, 8]); lichBan(X, [M('C07', 5) + k * 2, M('C07', 8) + k * 1.5, H('C08').t0 + 4 + k], (b) => { const q = diemS(B.Qsd, 0.3 * B.Qsd.L + bam(b, 5, 5) * 200); return V3(q.x + 25, hG(q.x + 25, q.z), q.z); }); return X; });
    B.m113 = [[60, -60], [60, 60], [130, -40]].map(([u, s], k) => { const p = SDp(u, s); KHONG_CAY.push([p.x, p.z, 7]); return khiTai('m113', (w) => ({ x: p.x, z: p.z, yaw: Math.atan2(v.x, v.z) + Math.PI + k * 0.4, hong: w >= (k === 1 ? M('C08', 5) + 1 : 1e9), hongW: M('C08', 5) + 1 }), { cap: chay, ph: 0.4 + k * 0.2 }); });
    for (const X of B.m113) X.lich.tinh = true;
    // ---- A-37 bổ nhào vào đội hình tiến quân (Hồi 7 câu 10) — bom nổ cạnh đội hình, MINH HOẠ
    B.W_A37 = M('C07', 10) - 1.5; B.cA37 = diemS(B.Qxt, Math.max(0, lichXT(B.W_A37 + 5) - 60));
    B.a37 = [0, 1].map((j) => khiTai('a37b', (w) => { const u = (w - B.W_A37 - j * 2.2) / 10; if (u < 0 || u > 1) return null; const c = B.cA37; const a = V3(c.x - 5200, 0, c.z + 3400), b = V3(c.x + 5200, 0, c.z - 2600);
      const p = a.lerp(b, u); const yaw = Math.atan2(b.x - a.x, b.z - a.z); return { bay: true, x: p.x + j * 60, y: hG(c.x, c.z) + 120 + 480 * Math.abs(u - 0.5) * 2, z: p.z - j * 40, yaw, pitch: (u - 0.5) * 0.8, roll: j ? 0.3 : -0.3 }; }));
    { const c = B.cA37, y = huongS(B.Qxt, lichXT(B.W_A37 + 5)); for (let k = 0; k < 4; k++) { const sd = (k % 2 ? 1 : -1) * (48 + k * 6), dc = (k - 1.5) * 40, p = V3(c.x + Math.cos(y) * sd + Math.sin(y) * dc, 0, c.z - Math.sin(y) * sd + Math.cos(y) * dc); p.y = hG(p.x, p.z); no(B.W_A37 + 5 + k * 0.5, p, 18); } }   /* bom rơi cạnh đội hình, không trúng xe (MINH HOẠ) */
    // ---- UH-1H rời sân bay Hòa Bình (dùng cho Hồi 1)
    B.W_UH = M('C08', 12);
    B.uhBay = [0, 1, 2].map((j) => khiTai('uh1h', (w) => { const u = (w - B.W_UH - j * 1.5) / 24; if (u < 0 || u > 1) return null; const a = HB.clone().add(V3(-200 + j * 40, 0, -80)), b = HB.clone().add(V3(6000, 0, 1200 - j * 300));
      const p = a.lerp(b, u); return { bay: true, x: p.x, y: hG(HB.x, HB.z) + 6 + 260 * sstep(0, 0.3, u), z: p.z, yaw: Math.atan2(b.x - a.x, b.z - a.z), pitch: 0.12 * sstep(0, 0.15, u), roll: 0 }; }, { quay: true }));
    // ---- đặc công, nổ, cháy đêm 9 rạng 10/3 (2 giờ 03, S8)
    B.W_NO = M('C06', 5);
    for (let k = 0; k < 10; k++) { const p = B.kho[k % B.kho.length].clone().add(V3((bam(k, 1, 1) - 0.5) * 30, 0, (bam(k, 2, 1) - 0.5) * 20)); p.y = hG(p.x, p.z); no(B.W_NO + k * 0.7, p, 16); }
    for (let k = 0; k < 6; k++) { const p = SB.clone().add(V3(-300 + k * 120, 0, 30)); p.y = hG(p.x, p.z); no(B.W_NO + 1.5 + k * 0.9, p, 12); }
    for (let k = 0; k < 8; k++) { const p = HB.clone().add(V3(-260 + k * 70, 0, -80 + (k % 2) * 40)); p.y = hG(p.x, p.z); no(M('C06', 8) + k * 0.8, p, 14); }
    for (let w = B.W_NO, k = 0; w < H('C08').t0 + 50; w += 3.1, k++) { const C_ = [SD, KM, SB, NS][k % 4], p = C_.clone().add(V3((bam(k, 7, 1) - 0.5) * 240, 0, (bam(k, 8, 2) - 0.5) * 240)); p.y = hG(p.x, p.z); no(w, p, 9 + bam(k, 9, 3) * 6); }
    B.lua = [...B.kho.slice(0, 4), SB.clone().add(V3(-100, 0, 30)), HB.clone().add(V3(-180, 0, -75))].map((p) => { p.y = hG(p.x, p.z); return p; });
    B.W_CHIEM = M('C08', 8) + 2;   /* khoảng 10 giờ 30 ngày 11/3 làm chủ sở chỉ huy Sư đoàn 23 */
    B.W_HACO = M('C08', 8) - 1; B.W_KEOCO = B.W_HACO + 7;   /* hạ cờ ba sọc 6 s, kéo cờ giải phóng 8 s (từ từ) — trọn trong họ cú C08-04 */
    B.radio = (() => { const p = NS.clone().add(V3(40, 0, -30)); const g = new THREE.Group(); g.position.set(p.x, hG(p.x, p.z), p.z); scene.add(g); KHONG_CAY.push([p.x, p.z, 6]);
      [['radio', 0, 0], ['bandan', 0.6, 0.2], ['bidong', -0.5, 0.3], ['mu', 0.3, -0.5]].forEach(([k, x, z]) => { const m = VT.vatDung(k); m.position.set(x, 0, z); g.add(m); }); return g; })();
    B.coNS = cotCo(NS.clone().add(V3(14, 0, 14)), CO_TA, 8, 2.0); B.coNS.keo(0); B.coNS.visible = false;
    // ---- khu rừng tây bắc thị xã: chỗ tập kết, ngụy trang xe tăng, đường hành quân bí mật, cầu tạm (Hồi 2 – 4; MINH HOẠ, không phải toạ độ thật)
    { const q0 = B.Qxt.P[0] || [NS.x - 4000, NS.z - 1500]; B.A = V3(q0[0] + 380, 0, q0[1] - 700); B.A.y = hG(B.A.x, B.A.z); }
    const A = B.A; B.dA = [[A.x - 330, A.z + 250], [A.x - 120, A.z + 80], [A.x + 60, A.z - 20], [A.x + 260, A.z - 160], [A.x + 420, A.z - 330]]; dai(B.dA, 6, 0xa0583a, 0.12); B.QA = PATH(B.dA); chanDuong(B.dA, 9);
    for (let i = 0; i < 900; i++) { const a = rr() * 6.28, d = 10 + Math.sqrt(rr()) * 420; DS.cay.push([A.x + Math.sin(a) * d, A.z + Math.cos(a) * d, rr() * 6, 1.6 + rr() * 1.4]); }
    const lichA = (w0, s0, v_) => (w) => (w < w0 ? null : s0 + (w - w0) * v_);
    B.zil = [0, 1, 2, 3].map((i) => khiTai('zil157', trenDuong(B.QA, lichA(H('C02').t0, 140, 3.0), i * 24, 0), { cap: bui, ph: i * 0.2, an: (w) => !(trong(w, 'C02') || trong(w, 'C12')) }));
    B.t54A = [0, 1, 2].map((i) => khiTai('t54b', (w) => { if (trong(w, 'C02')) return trenDuong(B.QA, lichA(ST('C02-05').t0 - 8, 80, 2.5), i * 30, 0)(w); const q = diemS(B.QA, 520 + i * 30), y = huongS(B.QA, 520);
      return { x: q.x + Math.cos(y) * (i - 1) * 14, z: q.z - Math.sin(y) * (i - 1) * 14 + 0, yaw: y }; }, { cap: (X, w, r) => { bui(X, w, r); }, ph: i * 0.3, an: (w) => !(trong(w, 'C02') || trong(w, 'C03') || trong(w, 'C04')) }));
    { const q = diemS(B.QA, 330), y = huongS(B.QA, 330), g = new THREE.Group(); g.position.set(q.x, hG(q.x, q.z) + 0.3, q.z); g.rotation.y = y; for (let k = -6; k <= 6; k++) g.add(new THREE.Mesh(new THREE.BoxGeometry(5, 0.25, 0.35).translate(0, 0, k * 0.8), mat(0x6b4e30))); scene.add(g); }
    B.nguyTrang = B.t54A.map((X) => { const g = new THREE.Group(); for (let k = 0; k < 16; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 0).scale(1.4, 0.5, 1), mat(k % 2 ? 0x4e6a30 : 0x5d7a38)); m.position.set((bam(k, 1, 9) - 0.5) * 3, 2.35 + bam(k, 2, 9) * 0.4, (bam(k, 3, 9) - 0.5) * 5); g.add(m); } g.visible = false; scene.add(g); return { X, g }; });
    /* sở chỉ huy chiến dịch (MINH HOẠ): lều, bàn bản đồ, điện đài — dựng trong rừng tây bắc, không theo toạ độ thật */
    B.HQ = A.clone().add(V3(-520, 0, -380)); B.HQ.y = hG(B.HQ.x, B.HQ.z); KHONG_CAY.push([B.HQ.x, B.HQ.z, 22]); quanhDiem(B.HQ, 160, 260, 1.8);
    B.banTex = (() => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 340; const c = cv.getContext('2d'); c.fillStyle = '#d8cca6'; c.fillRect(0, 0, 512, 340);
      c.strokeStyle = '#8a7a5a'; c.lineWidth = 1; for (let i = 0; i < 512; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 340); c.stroke(); } for (let j = 0; j < 340; j += 32) { c.beginPath(); c.moveTo(0, j); c.lineTo(512, j); c.stroke(); }
      const X = (lo) => (lo - 107.4) / 2.0 * 512, Y = (la) => (14.6 - la) / 2.4 * 340, ve = (L, mau, w) => { c.strokeStyle = mau; c.lineWidth = w; c.beginPath(); L.forEach(([la, lo], i) => (i ? c.lineTo(X(lo), Y(la)) : c.moveTo(X(lo), Y(la)))); c.stroke(); };
      ve([[14.35, 108.0], [13.975, 108.0], [13.70, 108.08], [13.53, 108.08], [12.68, 108.045], [12.45, 107.62]], '#7a2a18', 4); ve([[13.975, 108.0], [13.95, 108.66], [13.85, 109.1]], '#7a2a18', 4); ve([[12.68, 108.045], [12.71, 108.31], [12.75, 108.74], [12.49, 109.13]], '#7a2a18', 4);
      ve([[13.70, 108.08], [13.40, 108.445], [13.05, 108.98], [13.09, 109.31]], '#9a6a28', 3);
      c.fillStyle = '#1a1a1a'; c.font = 'bold 15px Arial'; for (const [la, lo, t] of [[14.35, 108.0, 'KON TUM'], [13.975, 108.0, 'PLEIKU'], [12.68, 108.045, 'BUÔN MA THUỘT'], [13.40, 108.445, 'CHEO REO'], [12.45, 107.62, 'ĐỨC LẬP']]) { c.beginPath(); c.arc(X(lo), Y(la), 6, 0, 7); c.fill(); c.fillText(t, X(lo) + 8, Y(la) - 6); }
      c.fillStyle = '#b02020'; c.font = 'bold 14px Arial'; c.fillText('14', X(108.06) + 6, Y(13.2)); c.fillText('19', X(108.4), Y(13.93)); c.fillText('21', X(108.5), Y(12.68)); c.fillText('7', X(108.8), Y(13.2));
      c.strokeStyle = '#c01818'; c.lineWidth = 3; c.beginPath(); c.arc(X(108.045), Y(12.68), 20, 0, 7); c.stroke(); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    B.ban = VT.ban(B.banTex); B.ban.position.copy(B.HQ); scene.add(B.ban);
    B.leu = VT.leu(10, 7); B.leu.position.set(B.HQ.x - 12, hG(B.HQ.x - 12, B.HQ.z - 10), B.HQ.z - 10); scene.add(B.leu);
    B.radioHQ = VT.vatDung('radio'); B.radioHQ.position.set(B.HQ.x + 0.6, B.HQ.y + 0.93, B.HQ.z - 0.35); scene.add(B.radioHQ);
    /* làng phía đông bắc thị xã: dân đón bộ đội (Hồi 12), đoàn tụ (Hồi 13) — MINH HOẠ */
    B.E = NS.clone().add(V3(2600, 0, -1800)); B.E.y = hG(B.E.x, B.E.z); lang(B.E, 160, 14, 0, 0, 16); KHONG_CAY.push([B.E.x, B.E.z, 26]);
    B.dE = [[B.E.x - 220, B.E.z + 140], [B.E.x - 40, B.E.z + 10], [B.E.x + 200, B.E.z - 160]]; dai(B.dE, 6, 0xa0583a, 0.12); B.QE = PATH(B.dE); chanDuong(B.dE, 9);
    B.doanE = [0, 1, 2, 3, 4, 5].map((i) => khiTai(i < 3 ? 't54b' : 'zil157', (w) => (trong(w, 'C12') || trong(w, 'C13') ? trenDuong(B.QE, (ww) => 20 + ((ww - H('C12').t0) * 1.6) % (B.QE.L + 60), i * 30, 0)(w) : null), { cap: bui, ph: i * 0.17 }));
    // ---- thị xã: nhà phố dọc phố OSM (lõi ~2,6 km quanh Ngã Sáu, MINH HOẠ), buôn làng, rừng
    nhaPho(INST.nha && INST.nha['buon-ma-thuot']);
    for (const [la, lo] of [[12.705, 108.020], [12.650, 108.010], [12.700, 108.090], [12.640, 108.080], [12.655, 108.120]]) lang(LL(la, lo, 0), 160, 14, 0, 0, 10);
    rung(V3(V.cx, 0, V.cz), V.R * 0.95, 5200, (x, z) => Math.hypot(x - NS.x, z - NS.z) > 2400); quanhDiem(NS, 2300, 600, 0.9);
    xongCay(); xongBao(); xongCoc();
  }); }

  // ================================================================== VÙNG 2 · PHƯỚC AN – CHƯ CÚC (Hồi 9)
  const P_ = {}; KS.P = P_;
  { const V = VG['phuoc-an']; vung(V3(V.cx, 0, V.cz), V.R, () => {
    const PAn = PM('phuocan'), LZ = PM('lzpa'), CC = PM('chucuc'), NT = PM('nongtrai'); Object.assign(P_, { PAn, LZ, CC, NT });
    P_.Q = PATH(DG('ql21', V)); chanDuong(P_.Q.P, 14); KHONG_CAY.push([LZ.x, LZ.z, 110]);
    P_.sPA = sGan(P_.Q, PAn); P_.sCC = sGan(P_.Q, CC);
    const doc = (s, lech, n = 10) => { const q = diemS(P_.Q, s), y = huongS(P_.Q, s); return Array.from({ length: n + 1 }, (_, i) => { const t = (i / n - 0.5) * 240; return [q.x + Math.sin(y) * t + Math.cos(y) * lech, q.z + Math.cos(y) * t - Math.sin(y) * lech]; }); };
    P_.hao1 = haoTN(doc(P_.sCC - 300, 110), 'Chốt Sư đoàn 10 (MINH HOẠ)'); P_.hao2 = haoTN(doc(P_.sCC - 150, -125), 'Chốt Sư đoàn 10 (MINH HOẠ)'); P_.hao3 = haoTN(doc(P_.sCC - 520, 150, 8));
    for (const [h, k] of [[P_.hao1, 0.2], [P_.hao1, 0.8], [P_.hao2, 0.5]]) { const q = haoDiem(h, k); loCot(V3(q.x, 0, q.z), q.yaw); }
    P_.wDap = M('C09', 2) + 3; P_.vaoTu = V3(0.8, 0, -0.6).normalize();
    P_.dUH = Array.from({ length: 6 }, (_, j) => { const a = j / 6 * 6.28, P = LZ.clone().add(V3(Math.sin(a) * 42, 0, Math.cos(a) * 42)); P.y = hG(P.x, P.z); return { P, wDap: P_.wDap + j * 1.4, dung: 14, yaw: Math.atan2(-P_.vaoTu.x, -P_.vaoTu.z) }; });
    P_.uh = P_.dUH.map((D) => khiTai('uh1h', (w) => { const tA = D.wDap - 24, tC = D.wDap + D.dung, tD = tC + 26; if (w < tA || w > tD) return null; const A = D.P.clone().addScaledVector(P_.vaoTu, 3800).setY(D.P.y + 220), Bq = D.P.clone().addScaledVector(P_.vaoTu, 320).setY(D.P.y + 50);
      let p, pitch = 0; if (w < D.wDap - 6) { const u = (w - tA) / (D.wDap - 6 - tA); p = A.clone().lerp(Bq, u); pitch = 0.1; } else if (w < D.wDap) { p = Bq.clone().lerp(D.P.clone().setY(D.P.y + 0.1), sstep(D.wDap - 6, D.wDap, w)); pitch = -0.15; }
      else if (w < tC) p = D.P.clone().setY(D.P.y + 0.1); else { const u = (w - tC) / (tD - tC); p = D.P.clone().lerp(A, u * u); p.y = D.P.y + 260 * u * u; pitch = 0.12; }
      return { bay: true, x: p.x, y: p.y, z: p.z, yaw: D.yaw, pitch, roll: 0 }; }, { quay: true, cap: (X, w) => { const p = X.o.position; if (p.y - hG(p.x, p.z) < 25 && ganMay(p.x, p.z, 700)) for (let j = 0; j < 4; j++) { const u = (w * 1.6 + j / 4) % 1, a = j * 1.6 + w; dom(false, 0xb0704a, p.x + Math.sin(a) * (4 + u * 14), hG(p.x, p.z) + 0.8 + u * 2, p.z + Math.cos(a) * (4 + u * 14), 3 + u * 8, 0.38 * (1 - u)); } } }));
    P_.ch47 = khiTai('ch47a', (w) => { const u = (w - M('C09', 7)) / 22; if (u < 0 || u > 1) return null; const a = CC.clone().add(V3(-3000, 0, 2600)), b = CC.clone().add(V3(3600, 0, -2200)); const p = a.lerp(b, u); return { bay: true, x: p.x, y: hG(CC.x, CC.z) + 320, z: p.z, yaw: Math.atan2(b.x - a.x, b.z - a.z), pitch: 0.05, roll: 0.05 }; }, { quay: true });
    P_.uhVong = [0, 1].map((j) => khiTai('uh1h', (w) => { if (w < M('C09', 7) - 2 || w > H('C09').t1) return null; const a = w * 0.11 + j * Math.PI, r = 900; return { bay: true, x: CC.x + Math.sin(a) * r, y: hG(CC.x, CC.z) + 260 + j * 30, z: CC.z + Math.cos(a) * r, yaw: a + Math.PI / 2, pitch: 0.06, roll: -0.25 }; }, { quay: true }));
    /* đội hình phản kích theo đường 21 (đông → tây), xe cách 34 m, dừng trước chốt Chư Cúc (MINH HOẠ) */
    const s0 = P_.sPA + 120, sStop = P_.sCC - 260; P_.sStop = sStop;
    const lichPK = lichS([[H('C09').t0, Math.max(s0, sStop - 1000)], [ST('C09-05').t0, sStop - 160], [ST('C09-06').t0, sStop]]);   /* ~20 km/h */
    const pk = (i, ma, hong) => khiTai(ma, (w) => { const s_ = lichPK(w); if (s_ === null) return null; const s = Math.min(sStop, s_) - i * 34; if (s < 0) return null; const q = diemS(P_.Q, s), yaw = huongS(P_.Q, s); return { x: q.x + (i % 2 ? 0.9 : -0.9) * Math.cos(yaw), z: q.z - (i % 2 ? 0.9 : -0.9) * Math.sin(yaw), yaw, hong: w >= hong, hongW: hong }; },
      { cap: (X, w, r) => { chay(X, w, r); bui(X, w, r); if (!r.hong) banNong(X, w); }, ph: i * 0.13 });
    P_.pk = [pk(0, 'm113', ST('C09-05').t0 + 3), pk(1, 'm41a3', ST('C09-06').t0 + 2), pk(2, 'm113', ST('C09-06').t0 + 5), pk(3, 'm35a2', 1e9), pk(4, 'm113', 1e9), pk(5, 'm35a2', ST('C09-06').t0 + 9), pk(6, 'm41a3', 1e9)];
    lichBan(P_.pk[1], [M('C09', 5) + 1, M('C09', 6) + 2], () => { const q = haoDiem(P_.hao1, 0.5); return V3(q.x, hG(q.x, q.z), q.z); }); lichBan(P_.pk[6], [M('C09', 6) + 4], () => { const q = haoDiem(P_.hao2, 0.4); return V3(q.x, hG(q.x, q.z), q.z); });
    /* xe tăng quân ta ở rìa đồi bắn xuống đường */
    P_.t54 = [0, 1].map((k) => { const q = diemS(P_.Q, P_.sCC - 330 - k * 120), yaw = huongS(P_.Q, P_.sCC), x = q.x + Math.cos(yaw) * (95 + k * 20), z = q.z - Math.sin(yaw) * (95 + k * 20);
      const X = khiTai('t54b', dungYen(x, z, Math.atan2(q.x - x, q.z - z), 10), { cap: banNong }); lichBan(X, [ST('C09-05').t0 + 1.5, ST('C09-05').t0 + 5.5, ST('C09-06').t0 + 1, ST('C09-06').t0 + 4, ST('C09-06').t0 + 8].map((b) => b + k * 0.9), (b) => { const r_ = P_.pk[Math.floor(bam(b, k, 3) * 4)].lich(b); return r_ ? V3(r_.x + 4, hG(r_.x + 4, r_.z), r_.z) : null; }); return X; });
    { const c = PAn.clone().add(V3(260, 0, 200)); for (let i = 0; i < 3; i++) { const g = VT.coi(82); const x = c.x + i * 4, z = c.z; g.position.set(x, hG(x, z), z); scene.add(g); } }
    for (let w = M('C09', 5), k = 0; w < H('C09').t1; w += 2.2, k++) { const q = diemS(P_.Q, P_.sCC - 300 - (k % 7) * 60), p = V3(q.x + (bam(k, 1, 1) - 0.5) * 70, 0, q.z + (bam(k, 2, 1) - 0.5) * 70); p.y = hG(p.x, p.z); no(w, p, 11); }
    nhaPho(INST.nha && INST.nha['phuoc-an']); lang(NT, 180, 16, 0, 0, 10);
    rung(V3(V.cx, 0, V.cz), V.R * 0.95, 6000, (x, z) => Math.hypot(x - PAn.x, z - PAn.z) > 600); quanhDiem(CC, 400, 260, 1.2);
    cotCo(LZ.clone().add(V3(70, 0, 80)), CO_DICH, 6, 1.8);
    xongCay(); xongBao(); xongCoc();
  }); }

  // ================================================================== VÙNG 3 · ĐƯỜNG SỐ 7 – CHEO REO – CẦU SÔNG BỜ (Hồi 10, 11)
  const S7 = {}; KS.S7 = S7;
  { const V = VG['duong-7']; vung(V3(V.cx, 0, V.cz), V.R, () => {
    const CR = PM('cheoreo'), CB = PM('caubo'); Object.assign(S7, { CR, CB });
    S7.Q = PATH(DG('ql7', V)); chanDuong(S7.Q.P, 15); S7.sCau = sGan(S7.Q, CB);
    const sA = S7.sCau - 70, sB = S7.sCau + 70, yA = hG(diemS(S7.Q, sA).x, diemS(S7.Q, sA).z), yB = hG(diemS(S7.Q, sB).x, diemS(S7.Q, sB).z);
    S7.yDuong = (s, x, z) => (s > sA && s < sB ? Math.max(hG(x, z), yA + (yB - yA) * (s - sA) / (sB - sA)) : hG(x, z));
    { const a = diemS(S7.Q, sA), b = diemS(S7.Q, sB), d = Math.hypot(b.x - a.x, b.z - a.z), g = new THREE.Group(); g.position.set((a.x + b.x) / 2, (yA + yB) / 2, (a.z + b.z) / 2); g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
      g.add(new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.6, d).translate(0, -0.3, 0), mat(0x7a7670))); for (const s of [-1, 1]) g.add(new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.0, d).translate(s * 3.6, 0.4, 0), mat(0x5a5650)));
      for (let k = 1; k < 5; k++) g.add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 14, 1.2).translate(0, -7, -d / 2 + k * d / 5), mat(0x6e6a64))); scene.add(g); S7.cau = g; }
    /* đoàn rút chạy (MINH HOẠ số xe): xe cách nhau 26 m khi chạy; kẹt ở đầu cầu thì dồn còn 15 m, xe lệch nhau hai làn — không đè nhau */
    const sKet = S7.sCau - 60;
    const lichD7 = lichS([[H('C10').t0, Math.max(0, sKet - 2100)], [ST('C10-03').t0, sKet - 1500], [ST('C10-05').t0, sKet - 1100], [H('C11').t0, sKet - 560], [ST('C11-07').t0, sKet]]);
    const DOAN = ['m113', 'm41a3', 'm35a2', 'm35a2', 'm113', 'm35a2', 'm35a2', 'm113', 'm35a2', 'm41a3', 'm35a2', 'm113', 'm35a2', 'm35a2', 'm113', 'm35a2'];
    const HONG = { 1: ST('C11-04').t0 + 2, 4: ST('C11-04').t0 + 5, 6: ST('C11-02').t0 - 3, 9: ST('C11-04').t0 + 8, 12: ST('C11-02').t0 - 6 };
    S7.xe = DOAN.map((ma, i) => khiTai(ma, (w) => { const s_ = lichD7(w); if (s_ === null) return null; const ket = w > ST('C11-07').t0; let s = Math.min(s_, sKet) - (ket ? i * 15 : i * 26 + (i > 8 ? 30 : 0)); if (s < 0) return null;
      const q = diemS(S7.Q, s), yaw = huongS(S7.Q, s), lech = ket ? (i % 2 ? 2.2 : -2.2) : (i % 2 ? 0.9 : -0.9); return { x: q.x + Math.cos(yaw) * lech, z: q.z - Math.sin(yaw) * lech, yaw: yaw + (ket ? (i % 2 ? 0.08 : -0.06) : 0), hong: w >= (HONG[i] || 1e9), hongW: HONG[i], s }; },
      { cao: (r) => S7.yDuong(r.s, r.x, r.z), cap: (X, w, r) => { chay(X, w, r); bui(X, w, r); }, ph: i * 0.11 }));
    glbLoad('data/phao/m2a1-105mm.glb').then((g) => { S7.p105 = [2, 5, 10].map((i) => { const o = g.scene.clone(true); o.visible = false; scene.add(o); return { o, i }; }); napSan(S7.p105[0].o); }).catch(() => {});
    S7.boLai = [['m35a2', 0], ['m113', 1], ['m35a2', 2]].map(([ma, i]) => { const s = sKet - 1600 + i * 260, q = diemS(S7.Q, s), yaw = huongS(S7.Q, s), x = q.x + Math.cos(yaw) * 10, z = q.z - Math.sin(yaw) * 10;
      KHONG_CAY.push([x, z, 8]); const f = (w) => (w > ST('C11-02').t0 - 30 && w < H('C11').t1 ? { x, z, yaw: yaw + 0.5 } : null); f.tinh = true; return khiTai(ma, f, {}); });
    S7.W_320 = M('C11', 4);
    for (let w = S7.W_320, k = 0; w < H('C11').t1; w += 2.6, k++) { const q = diemS(S7.Q, sKet - 120 - (k % 9) * 110), side = k % 2 ? 1 : -1, p = V3(q.x + side * (30 + bam(k, 3, 1) * 50), 0, q.z + (bam(k, 4, 1) - 0.5) * 60); p.y = hG(p.x, p.z); no(w, p, 9); }
    { const q = diemS(S7.Q, S7.sCau + 260), yaw = huongS(S7.Q, S7.sCau + 260); S7.hao = haoTN(Array.from({ length: 11 }, (_, i) => { const t = (i / 10 - 0.5) * 300; return [q.x + Math.sin(yaw + 1.2) * t + Math.cos(yaw) * 140, q.z + Math.cos(yaw + 1.2) * t - Math.sin(yaw) * 140]; }), 'Chốt chặn Sư đoàn 320 (MINH HOẠ)'); }
    S7.t54 = [0, 1].map((k) => { const q = diemS(S7.Q, S7.sCau + 420 + k * 120), yaw = huongS(S7.Q, S7.sCau + 420), x = q.x - Math.cos(yaw) * (60 + k * 25), z = q.z + Math.sin(yaw) * (60 + k * 25);
      const f = (w) => (w > S7.W_320 - 10 ? { x, z, yaw: Math.atan2(CB.x - x, CB.z - z) } : null); f.tinh = true; KHONG_CAY.push([x, z, 9]);
      const X = khiTai('t54b', f, { cap: banNong }); lichBan(X, [ST('C11-04').t0 + 1 + k, ST('C11-04').t0 + 4.5 + k, ST('C11-04').t0 + 7.5 + k, ST('C11-02').t0 + 1 + k * 2], (b) => { const r_ = S7.xe[[1, 4, 9, 6][Math.floor(bam(b, k, 2) * 4)]].lich(b); return r_ ? V3(r_.x, hG(r_.x, r_.z), r_.z) : null; }); return X; });
    nhaPho(INST.nha && INST.nha['duong-7']); rung(V3(V.cx, 0, V.cz), V.R * 0.95, 6000, (x, z) => Math.hypot(x - CR.x, z - CR.z) > 900);
    for (const [la, lo] of [[13.430, 108.470], [13.370, 108.410], [13.360, 108.470], [13.440, 108.400]]) lang(LL(la, lo, 0), 150, 12, 0, 0, 8);
    cotCo(CR.clone().add(V3(40, 0, 30)), CO_DICH, 9, 2.2);
    xongCay(); xongBao(); xongCoc();
  }); }

  // ================================================================== NỀN CHIẾN DỊCH: sân bay Cù Hanh, chốt đường 21, Thuần Mẫn, Đức Lập (đĩa nền đất cận cảnh) + dải đường, dấu cắt đường
  const C_ = {}; KS.C = C_;
  vung(PM('pleiku'), 200000, () => {
    C_.PK = PM('pleiku'); C_.CH = PM('cuhanh'); C_.D21 = PM('d21'); C_.BM = PM('bmt');
    const Ch = C_.CH; nen(Ch, 900); KHONG_CAY.push([Ch.x, Ch.z, 1000]);
    dai([[Ch.x - 1000, Ch.z + 80], [Ch.x + 1000, Ch.z - 80]], 40, 0x6f6c66, 0.2);
    C_.daCH = [0, 1, 2, 3, 4].map((k) => khiTai(k < 3 ? 'uh1h' : 'a37b', dungYen(Ch.x - 300 + k * 60, Ch.z - 140 + k * 5, Math.PI, 14)));
    C_.chCH = khiTai('ch47a', dungYen(Ch.x + 120, Ch.z - 130, Math.PI, 16)); for (let k = 0; k < 5; k++) nhaDai(V3(Ch.x - 400 + k * 70, 0, Ch.z - 260), 0.08, 26, 10);
    cotCo(Ch.clone().add(V3(0, 0, -200)), CO_DICH, 10, 2.6); for (let k = 0; k < 6; k++) loCot(V3(Ch.x - 500 + k * 200, 0, Ch.z + 160), Math.PI);
    hangRao(Ch.clone().add(V3(0, 0, -60)), 620);
    for (let k = 0; k < 10; k++) { const p = Ch.clone().add(V3((bam(k, 1, 3) - 0.5) * 800, 0, (bam(k, 2, 3) - 0.5) * 300)); p.y = hG(p.x, p.z); no(M('C04', 3) + k * 0.6, p, 40); }
    C_.bchDich = Ch.clone().add(V3(-200, 0, -330)); C_.bchDich.y = hG(C_.bchDich.x, C_.bchDich.z); C_.banDich = VT.ban(B.banTex); C_.banDich.position.copy(C_.bchDich); scene.add(C_.banDich); nhaDai(C_.bchDich.clone().add(V3(0, 0, -14)), 0, 20, 9, 0x7a6a5a);
    const Dd = C_.D21; nen(Dd, 500); C_.dD = [[Dd.x - 500, Dd.z + 120], [Dd.x - 160, Dd.z + 30], [Dd.x + 160, Dd.z - 30], [Dd.x + 500, Dd.z - 150]]; dai(C_.dD, 8, 0x7c6a58, 0.25); C_.QD = PATH(C_.dD); chanDuong(C_.dD, 11);
    quanhDiem(Dd, 480, 420, 1.6);
    C_.haoD = haoTN(Array.from({ length: 9 }, (_, i) => [Dd.x - 60 + i * 15, Dd.z - 40 - Math.sin(i) * 6]), 'Chốt cắt đường 21 (MINH HOẠ)');
    { const g = new THREE.Group(); for (let k = 0; k < 5; k++) g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 12, 6).rotateZ(Math.PI / 2).translate(0, 0.4 + k * 0.15, k * 0.9 - 2), mat(0x5a4632))); g.position.set(Dd.x + 40, hG(Dd.x + 40, Dd.z - 10), Dd.z - 10); g.rotation.y = 0.3; scene.add(g); KHONG_CAY.push([Dd.x + 40, Dd.z - 10, 9]); }
    C_.m35 = [0, 1].map((i) => { const f = (w) => (trong(w, 'C05') ? { x: Dd.x + 78 + i * 16, z: Dd.z - 22 - i * 3, yaw: -Math.PI / 2 - 0.2 } : null); f.tinh = true; KHONG_CAY.push([Dd.x + 78 + i * 16, Dd.z - 22, 8]); return khiTai('m35a2', f); });
    C_.doanD = [0, 1, 2, 3, 4, 5].map((i) => khiTai(i < 4 ? 't54b' : 'zil157', (w) => (trong(w, 'C13') ? trenDuong(C_.QD, (ww) => 40 + ((ww - H('C13').t0) * 1.8) % (C_.QD.L + 200), i * 30, 0)(w) : null), { cap: bui, ph: i * 0.17 }));
    C_.DL = PM('duclap'); nen(C_.DL, 300); C_.m46 = [0, 1].map((k) => { const X = khiTai('m46', dungYen(C_.DL.x + 1400 + k * 24, C_.DL.z - 900, Math.atan2(-1400, 900), 12), { tranDia: true, nang: 0.4, cap: banNong });
      lichBan(X, [M('C05', 9) + 0.5 + k * 0.4, M('C05', 9) + 2.2 + k * 0.4, M('C05', 9) + 3.6], (b) => { const p = C_.DL.clone().add(V3((bam(b, k, 3) - 0.5) * 500, 0, (bam(b, k, 4) - 0.5) * 500)); p.y = hG(p.x, p.z); return p; }); return X; });
    nen(C_.DL.clone().add(V3(1400, 0, -900)), 160);
    C_.TM = PM('thuanman'); nen(C_.TM, 400); for (let k = 0; k < 10; k++) { const p = C_.TM.clone().add(V3((bam(k, 5, 3) - 0.5) * 500, 0, (bam(k, 6, 3) - 0.5) * 500)); p.y = hG(p.x, p.z); no(M('C05', 8) + k * 0.4, p, 24); }
    lang(C_.TM, 220, 14, 0, 0, 10); C_.coTM = cotCo(C_.TM.clone().add(V3(30, 0, 30)), CO_TA, 8, 2.4);
    xongCay(); xongBao(); xongCoc();
  });
  /* dải đường trục năm 1975 trên sa bàn lớn (vàng) + tên đường; dấu ✕ đường bị cắt (đỏ) — thay sơ đồ bật lên (anh Thắng 02/12) */
  const DUONG_SD = { 'Đường 14': [[14.35, 108.0], [13.975, 108.0], [13.70, 108.08], [13.53, 108.08], [13.2, 108.2], [12.95, 108.1], [12.68, 108.045], [12.45, 107.62]], 'Đường 19': [[13.975, 108.0], [13.95, 108.66], [13.85, 109.1], [13.78, 109.2]],
    'Đường 21': [[12.68, 108.045], [12.71, 108.31], [12.75, 108.74], [12.49, 109.13]], 'Đường số 7': [[13.70, 108.08], [13.53, 108.32], [13.40, 108.445], [13.20, 108.70], [13.05, 108.98], [13.09, 109.30]] };
  const DAI_SD = {};
  vung(PM('pleiku'), 200000, () => { for (const [ten, L] of Object.entries(DUONG_SD)) { const P = []; for (let i = 1; i < L.length; i++) { const [a, b] = [ll(...L[i - 1]), ll(...L[i])], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 700); for (let k = 0; k < n; k++) P.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } P.push(ll(...L[L.length - 1]));
      const m = dai(P, 1100, 0xffd166, 90, 0.82); m.material.depthWrite = false; m.visible = false; DAI_SD[ten] = { m, P }; }
    C_.cat = [[13.955, 108.69], [12.76, 108.64], [13.40, 108.14]].map(([la, lo]) => { const [x, z] = ll(la, lo), g = new THREE.Group(); for (const a of [0.785, -0.785]) g.add(new THREE.Mesh(new THREE.BoxGeometry(5200, 300, 900).rotateY(a), new THREE.MeshBasicMaterial({ color: 0xd8342a, transparent: true, opacity: 0.9 }))); g.position.set(x, Math.max(hG(x, z), 0) + 400, z); g.visible = false; scene.add(g); return g; }); });
  const HIEN_DUONG = [['C02-03', ['Đường 14', 'Đường 19', 'Đường 21']], ['C02-06', ['Đường 14', 'Đường 19', 'Đường 21']], ['C05-01', ['Đường 14', 'Đường 19', 'Đường 21']], ['C05-06', ['Đường 14', 'Đường 21']],
    ['C03-06', ['Đường 14', 'Đường 19', 'Đường 21']], ['C10-02', ['Đường 19', 'Đường số 7']], ['C10-06', ['Đường số 7']], ['C11-06', ['Đường số 7']], ['C12-05', ['Đường 19', 'Đường 21', 'Đường số 7']], ['C13-01', ['Đường 19', 'Đường 21', 'Đường số 7']], ['C13-07', ['Đường 19', 'Đường 21', 'Đường số 7']]];

  // ================================================================== GIỜ THẾ GIỚI CỦA HỒI 1 (mở màn mượn khoảnh khắc các hồi sau, ở nhiều nơi trên cùng sa bàn)
  twSet('C01-01', ST('C07-02').t0 + 1); twSet('C01-02', M('C07', 1) - 0.4); twSet('C01-03', M('C06', 4)); twSet('C01-04', P_.wDap - 3);
  twSet('C01-07', ST('C07-08').t0 + 3); twSet('C01-05', ST('C11-01').t0 + 6); twSet('C01-06', H('C08').t0 + 30);
  for (const s of (STORY.scenes[0] || { shots: [] }).shots) if (s.goc === 'C01-06') twSet(s.id, H('C08').t0 + 30 + (s.t0 - ST('C01-06').t0));

  // ================================================================== ĐÁM ĐÔNG theo hồi
  DAM.push((t) => { const w = TW(t), id = sceneAt(t).id, sh = shotAt(t).id;
    // ---- Buôn Ma Thuột
    if (w > M('C06', 0) - 5 && w < H('C07').t0 + 10) [[B.KM, V3(-1, 0, 0.3)], [B.SB, V3(0.2, 0, -1)], [B.HB, V3(0.1, 0, 1)]].forEach(([c, v], g) => { v.normalize(); const d0 = Math.max(45, 160 - Math.max(0, w - M('C06', 2)) * TOC_DI), dang = d0 > 45;
      for (let i = 0; i < 8; i++) { const sd = (i - 3.5) * 3.2, x = c.x + v.x * (d0 + (i % 2) * 4) + v.z * sd, z = c.z + v.z * (d0 + (i % 2) * 4) - v.x * sd; if (!ganMay(x, z, 500)) continue;
        dd('qgp', dang ? 'di' : 'dung', w, ph(i + g * 8), x, hG(x, z), z, Math.atan2(-v.x, -v.z), 1, 3000 + g * 10 + i); } });
    /* bộ binh vào qua cửa mở — đi mép đường, lệch 6 m khỏi vệt xe; trước khi xe tăng tới */
    if (w > M('C06', 9) - 2 && w < H('C07').t0 + 6) theoQ('qgp', B.Qxt, B.sBB(w), 36, 3, 'di', w, 3100, 6.5);
    if (w > M('C07', 3) - 2 && w < H('C08').t1) for (const [i, X] of [...B.t54, ...B.k63].entries()) kemXe('qgp', X, 4, w, 'chay', ['ban', 'quy', 'nup'], 3200 + i * 6);
    if (w > M('C06', 0) && w < B.W_CHIEM) trongHao(B.haoSD, 0, 1, 30, w, ['ban', 'nup', 'ban', 'ngam'], B.CONG, 3400, 'my');
    if (w > H('C08').t0 && w < H('C08').t1 + 5) { const s = Math.min(B.Qsd.L - 40, B.Qsd.L - 200 + (w - H('C08').t0) * TOC_DI); theoQ('qgp', B.Qsd, s, 30, 2.6, 'di', w, 3500, 7);
      if (w > B.W_CHIEM) { nhom('qgp', B.SDp(70, -16), Array.from({ length: 6 }, (_, i) => [(i % 3 - 1) * 5, Math.floor(i / 3) * 6 - 3, 'dung', i * 0.9]), w, 0, 0, 3600); vongDi(B.SDp(70, -16), 9, 5, w, 3610);
        for (let k = 0; k < 4; k++) quaLai(B.SDp(30 + k * 12, -26 + k * 4), B.SDp(30 + k * 12, 22 - k * 3), w, 3620 + k); }
      if (w > B.W_HACO - 3) { const p = B.coSD.position; nhom('qgp', p, [[1.6, 0.9, 'dung', -2.2], [-1.4, 1.1, 'dung', 2.4], [0.2, 2.2, 'dung', 3.1]], w, 0, 0, 3650); } }
    if (id === 'C08' || sh === 'C01-07') { const r_ = B.radio.position; nhom('qgp', r_, [[1.1, 0.6, 'dung', 3.6], [-1.1, 0.8, 'dung', 3.0]], w, 0, 0, 3700); quaLai(r_.clone().add(V3(0.6, 0, 2.2)), r_.clone().add(V3(14, 0, 10)), w, 3702); quaLai(r_.clone().add(V3(-0.8, 0, 2.4)), r_.clone().add(V3(-12, 0, 16)), w, 3703); }
    for (const [k, X] of B.m46.entries()) { if (!X.o || !X.o.visible || !ganMay(X.o.position.x, X.o.position.z, 400)) continue; const p = X.o.position, f = X.o.rotation.y;
      [[2.0, -3.8], [-2.0, -3.5]].forEach(([dx, dz], i) => { const q = diaPhuong(p, f, dx, dz); dd('qgp', 'dung', w, ph(k * 4 + i), q.x, hG(q.x, q.z), q.z, f, 1, 3800 + k * 4 + i); });
      quaLai(diaPhuong(p, f, 0.6, -4.5), diaPhuong(p, f, 3.5, -12), w, 3802 + k * 4); quaLai(diaPhuong(p, f, -0.8, -4.8), diaPhuong(p, f, -4, -13), w, 3803 + k * 4); }
    if (sh.startsWith('C01-05')) for (const [i, X] of S7.xe.entries()) if (i % 3 === 0) kemXe('my', X, 3, w, 'chay', ['chay'], 3900 + i * 3);
    // ---- rừng tây bắc thị xã (Hồi 2 – 4), sở chỉ huy chiến dịch (Hồi 3)
    if (id === 'C02' || id === 'C04') { theoQ('qgp', B.QA, (w - H(id).t0) * 1.1 + 100, 34, 2.6, 'di', w, 5000, 4.2); theoQ('dan', B.QA, (w - H(id).t0) * 0.9 + 20, 12, 3.4, 'di2', w, 5050, 4.6); }
    if (id === 'C03') { nhom('qgp', B.HQ, [[-1.8, 0.2, 'dung', Math.PI / 2]], w, 0, 0, 5100); vongDi(B.HQ, 2.9, 3, w, 5101, 0.4);
      quaLai(B.HQ.clone().add(V3(1.6, 0, -1.6)), B.leu.position.clone().add(V3(4, 0, 4)), w, 5105); quaLai(B.HQ.clone().add(V3(-1.2, 0, 2.2)), B.HQ.clone().add(V3(-14, 0, 12)), w, 5106);
      { const q = diemS(B.QA, 430), y = huongS(B.QA, 430); for (let k = 0; k < 6; k++) { const s_ = (k % 2 ? 1 : -1) * (4.5 + (k % 3)); quaLai(diaPhuong(q, y, s_, -18 + k * 2), diaPhuong(q, y, s_, 10 + k * 2), w, 5120 + k); } } }
    if (id === 'C03' || id === 'C04') for (const [i, X] of B.t54A.entries()) { if (!X.o || !X.o.visible || !X.r || !ganMay(X.o.position.x, X.o.position.z, 400)) continue; const p = X.o.position, f = X.r.yaw;
      /* bộ đội ngồi trên xe tăng phủ lá ngụy trang (chỗ ngồi duy nhất) */
      [[1.0, 0.9, 0.5], [-1.0, 0.6, -0.5], [0.2, -2.2, Math.PI]].forEach(([dx, dz, a], k) => { const q = diaPhuong(p, f, dx, dz); dongDat('qgp', 'ngoiXe', w, ph(i * 3 + k), q.x, p.y + 2.3, q.z, f + a, 1, 5140 + i * 3 + k); });   /* ngồi trên lớp lá phủ thân xe */
      if (id === 'C03') vongDi(p, 8, 2, w, 5160 + i * 2, i); }
    // ---- làng: nhân dân đón bộ đội (Hồi 12), đoàn tụ (Hồi 13) — MINH HOẠ
    if (id === 'C12' || id === 'C13') { nhom('dan', B.E, Array.from({ length: 22 }, (_, i) => [(i % 11 - 5) * 2.6, (Math.floor(i / 11) ? 9 : -9) + (i % 2), i % 3 ? 'dung' : 'dung2', Math.floor(i / 11) ? Math.PI : 0]), w, 0, 0.4, 5400);
      for (const [i, X] of B.doanE.entries()) if (i < 3) kemXe('qgp', X, 4, w, 'di', ['dung'], 5500 + i * 4); }
    // ---- Phước An
    for (const [j, D] of P_.dUH.entries()) { if (w < D.wDap + 1 || w > H('C09').t1 + 5 || !ganMay(D.P.x, D.P.z, 900)) continue;
      for (let i = 0; i < 7; i++) { if (w < D.wDap + 1 + i * 0.6) continue; const a = (i / 7) * 6.28 + D.yaw, k = clamp((w - D.wDap - 1 - i * 0.6) / 7, 0, 1), r = 4 + (24 + (i % 3) * 6 - 4) * k;
        const x = D.P.x + Math.sin(a) * r, z = D.P.z + Math.cos(a) * r; dd('my', k < 1 ? 'chay' : ['ban', 'quy', 'ban'][i % 3], w, ph(i + j * 7), x, hG(x, z), z, a, 1, 4000 + j * 7 + i); } }
    if (w > M('C09', 3) && w < H('C09').t1 + 5) { const q = diemS(P_.Q, P_.sStop - 60), nhin = V3(q.x, 0, q.z); trongHao(P_.hao1, 0, 1, 18, w, ['ban', 'nup', 'ngam', 'nem'], nhin, 4100); trongHao(P_.hao2, 0, 1, 16, w, ['ban', 'ngam', 'nup'], nhin, 4130); trongHao(P_.hao3, 0, 1, 10, w, ['ban', 'nup'], nhin, 4150); }
    for (const [i, X] of P_.pk.entries()) kemXe('my', X, 3, w, 'chay', ['quy', 'nup', 'ban'], 4200 + i * 3);
    // ---- đường số 7: thường dân sơ tán đi bộ mép đường (cách xa chỗ nổ, không đồ hoạ thương vong); lính theo xe; Sư đoàn 320 trên chốt
    if (id === 'C10' || id === 'C11' || sh.startsWith('C01-05')) { const lichDan = (ww) => (ww < H('C10').t0 ? null : Math.min(S7.sCau - 260, Math.max(0, S7.sCau - 2000) + (ww - H('C10').t0) * 1.15 + (ww > H('C11').t0 ? 300 : 0)));
      const sD = lichDan(w); if (sD !== null) { theoQ('dan', S7.Q, sD, 60, 3.2, w > ST('C11-07').t0 ? 'dung' : 'di', w, 4300, 8.5); theoQ('dan', S7.Q, sD - 60, 40, 3.6, w > ST('C11-07').t0 ? 'dung2' : 'di2', w, 4370, -9); }
      for (const [i, X] of S7.xe.entries()) if (i % 3 === 0) kemXe('my', X, 3, w, 'di', ['nup', 'dung', 'quy'], 4450 + i * 3);
      if (w > S7.W_320 - 4) { trongHao(S7.hao, 0, 1, 22, w, ['ban', 'nup', 'ngam', 'ban', 'nem'], S7.CB, 4500); const q = diemS(S7.Q, S7.sCau + 600), y = huongS(S7.Q, S7.sCau + 600);
        for (let i = 0; i < 24; i++) { const s = (w - S7.W_320) * 2.2 - i * 3; if (s < 0) continue; const x = q.x - Math.cos(y) * (200 - s * 0.5) + Math.sin(y) * (i % 6) * 3, z = q.z + Math.sin(y) * (200 - s * 0.5) + Math.cos(y) * (i % 6) * 3; if (!ganMay(x, z, 600)) continue; dd('qgp', 'chay', w, ph(i), x, hG(x, z), z, Math.atan2(S7.CB.x - x, S7.CB.z - z), 1, 4540 + i); } } }
    // ---- nền chiến dịch: Cù Hanh, chốt đường 21, Thuần Mẫn, Đức Lập
    if (id === 'C04') { nhom('my', C_.bchDich, [[-1.5, 0.2, 'dung', Math.PI / 2], [1.6, 0.3, 'dung', -Math.PI / 2], [0.3, 1.3, 'dung', Math.PI], [-0.6, -1.3, 'nap', 0]], w, 0, 0, 5200);
      for (let i = 0; i < 12; i++) { const x = C_.CH.x - 330 + i * 18, z = C_.CH.z - 190; if (ganMay(x, z, 600)) dd('my', i % 3 ? 'dung' : 'di', w, ph(i), x, hG(x, z), z, Math.PI, 1, 5210 + i); } }
    if (id === 'C05') { trongHao(C_.haoD, 0, 1, 12, w, ['ban', 'nup', 'ngam'], C_.D21.clone().add(V3(150, 0, -40)), 5300); { const tien = clamp((w - M('C05', 7)) * TOC_DI, 0, 28); nhom('qgp', C_.TM, Array.from({ length: 14 }, (_, i) => [(i % 7 - 3) * 6, Math.floor(i / 7) * 8 - 60 + tien, tien > 0 && tien < 28 ? 'di' : 'dung', 0]), w, 0, 0, 5320); }
      for (const [i, X] of C_.m46.entries()) if (X.o && X.o.visible) { const p = X.o.position, f = X.o.rotation.y; nhom('qgp', p, [[2.0, -3.8, 'dung', 0], [-2.0, -3.5, 'dung', 0]], w, 0, f, 5340 + i * 3); quaLai(diaPhuong(p, f, 0.5, -4.6), diaPhuong(p, f, 3, -12), w, 5342 + i * 3); } }
    if (id === 'C13') for (const [i, X] of C_.doanD.entries()) if (i < 4) kemXe('qgp', X, 2, w, 'di', ['dung'], 5560 + i * 2);
  });

  // ================================================================== CẬP NHẬT MỖI KHUNG
  KS.cap = (t, dt) => { try {
    const w = TW(t), scn = sceneAt(t), shot = shotAt(t), cp = camera.position; nDen = 0; for (const l of DEN) l.intensity = 0;
    for (const V of VUNG) { const d = Math.hypot(cp.x - V.cx, cp.z - V.cz), gan = d < 40000 + V.R; V.mesh.visible = gan; V.meshXa.visible = !gan; }
    for (const D of VUNG_D) { const on = Math.hypot(cp.x - D.c.x, cp.z - D.c.z) < D.r + 30000 && cp.y - hG(cp.x, cp.z) < 60000; for (const o of D.objs) if (o.userData.an !== true) o.visible = on && o.userData.anTam !== true; }
    xeCap(w);
    /* cổng sở chỉ huy đổ khi xe 980 húc (S6, S7) */
    { const u = clamp((w - B.W_HUC) / 0.6, 0, 1); B.canh.forEach((p, k) => { p.rotation.x = -u * 1.45; p.rotation.y = (k ? 1 : -1) * u * 0.25; }); if (w > B.W_HUC && w < B.W_HUC + 1.2) { const a = w - B.W_HUC; for (let j = 0; j < 4; j++) dom(false, 0x9a7a60, B.CONG.x + (j - 1.5) * 2, B.CONG.y + 1 + a * 3, B.CONG.z, 4 + a * 8, 0.5 * (1 - a / 1.2)); } }
    /* KÉO CỜ TỪ TỪ: hạ cờ ba sọc (6 s), rồi kéo cờ giải phóng lên đỉnh cột (9 s) */
    { const h = clamp((w - B.W_HACO) / 6, 0, 1), k = clamp((w - B.W_KEOCO) / 8, 0, 1); B.coSD.keo(1 - h); B.coSD.userData.anTam = h >= 1; B.coSD2.userData.anTam = w < B.W_KEOCO; B.coSD2.keo(k * k * (3 - 2 * k));
      const k2 = clamp((w - M('C08', 10)) / 9, 0, 1); B.coNS.userData.anTam = w < M('C08', 10); B.coNS.keo(k2); C_.coTM.keo(clamp((w - M('C05', 8) - 2) / 8, 0, 1)); }
    B.radio.userData.anTam = !(scn.id === 'C08' || shot.id.startsWith('C06-04') || scn.id === 'C01');
    if (w > B.W_NO + 2 && w < H('C08').t0 + 60) B.lua.forEach((p, k) => { if (cp.distanceTo(p) > 7000) return; const dem_ = KS.dem(t); for (let j = 0; j < 4; j++) { const u = (w * 0.2 + j / 4 + k * 0.17) % 1; dom(false, 0x2f2b28, p.x + u * 18, p.y + 6 + u * 70, p.z - u * 8, 8 + u * 30, 0.5 * (1 - u)); if (j < 2) dom(true, 0xff8a3a, p.x + (j - 0.5) * 6, p.y + 2 + u * 6, p.z, 7 - u * 4, (dem_ ? 0.9 : 0.6) * (1 - u)); } if (dem_ && k < 3) denNo(p.clone().add(V3(0, 6, 0)), 60, 0.6); });
    if (scn.id === 'C06' && w > B.W_NO) for (let k = 0; k < 3; k++) { const a = (w + k * 6.5) % 20, c = [B.SD, B.KM, B.NS][k], hh = 380 - a * 13; if (hh < 40) continue; dom(true, 0xfff2c4, c.x + a * 3, c.y + hh, c.z, 16, 0.95); dom(true, 0xffe9b0, c.x + a * 3, c.y + hh, c.z, 80, 0.22); denNo(V3(c.x, c.y + hh, c.z), 70, 0.9); }
    if (S7.p105) for (const { o, i } of S7.p105) { const X = S7.xe[i]; o.visible = !!(X && X.o && X.o.visible && X.r); if (!o.visible) continue; const p = X.o.position, f = X.r.yaw; const x = p.x - Math.sin(f) * 8.6, z = p.z - Math.cos(f) * 8.6; o.position.set(x, S7.yDuong(Math.max(0, (X.r.s || 0) - 8.6), x, z), z); o.rotation.set(0, f + Math.PI, 0); }
    for (const { X, g } of B.nguyTrang) { g.visible = !!(X.o && X.o.visible) && (scn.id === 'C04' || scn.id === 'C03'); if (g.visible) { g.position.copy(X.o.position); g.rotation.y = X.o.rotation.y; } }
    B.ban.visible = B.leu.visible = B.radioHQ.visible = scn.id === 'C03' || scn.id === 'C02';
    for (const [id_, ds] of HIEN_DUONG) { const on = appMode === 'film' && shot.id === id_; for (const ten of ds) if (on) DAI_SD[ten].m.visible = true; }
    for (const k of Object.keys(DAI_SD)) { const on = appMode === 'film' && cp.y - hG(cp.x, cp.z) > 15000 && HIEN_DUONG.some(([id_, ds]) => shot.id === id_ && ds.includes(k)); DAI_SD[k].m.visible = on; }
    { const caoM = cp.y - hG(cp.x, cp.z) > 15000; C_.cat.forEach((g, k) => { g.visible = appMode === 'film' && caoM && (((shot.id === 'C05-01' || shot.id === 'C05-06') && t > M('C05', [1, 3, 3][k]) - 1) || (shot.id === 'C10-02' && k === 0)); }); }
    tiaCap(w); noVe(w, cp);
    { const cao_ = cp.y - hG(cp.x, cp.z); for (const x of MT) { const on = appMode !== 'explore' && t >= x.t0 && t < x.t1 && cao_ > x.cao; muiTenDat(x.m, on, on ? sstep(x.t0, x.t0 + 2.5, t) : 0); } }
    coBay(t); ovCap(t, shot); domXong();
  } catch (e) { if (!KS.loi) { KS.loi = 1; console.error('dàn cảnh Tây Nguyên', e); } } };

  // ---------------------------------------------------------------- vệt đạn (ta xanh lục, quân Sài Gòn đỏ cam)
  const vongQuanh = (c, r, n, dy = 0.8) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.28; const x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r; return V3(x, hG(x, z) + dy, z); });
  const diemHao = (P, n, dy = 1.0) => Array.from({ length: n }, (_, i) => { const q = haoDiem(P, (i + 0.5) / n); return V3(q.x, hG(q.x, q.z) + dy, q.z); });
  { const dk = [[B.KM, V3(-1, 0, 0.3)], [B.SB, V3(0.2, 0, -1)], [B.HB, V3(0.1, 0, 1)]].map(([c, v]) => { v.normalize(); return [Array.from({ length: 6 }, (_, i) => { const x = c.x + v.x * 140 + v.z * (i - 2.5) * 4, z = c.z + v.z * 140 - v.x * (i - 2.5) * 4; return V3(x, hG(x, z) + 0.4, z); }), vongQuanh(c, 60, 6)]; });
    for (const [A_, B_] of dk) TIA.nguon.push((w) => (w > B.W_NO && w < H('C07').t0 + 5 ? [A_, B_, 0.6] : null));
    const sdB = diemHao(B.haoSD, 10, 1.2);
    TIA.nguon.push((w) => { if (!(w > M('C07', 3) && w < B.W_CHIEM)) return null; const A_ = [...B.t54, ...B.k63].filter((X) => X.o && X.o.visible).map((X) => X.o.position.clone().add(V3(0, 2.2, 0))); return A_.length ? [A_, sdB, 0.55] : null; }); }
  { const A_ = diemHao(P_.hao1, 8).concat(diemHao(P_.hao2, 8)); TIA.nguon.push((w) => { if (!(w > M('C09', 4) && w < H('C09').t1)) return null; const B_ = P_.pk.filter((X) => X.o && X.o.visible).map((X) => X.o.position.clone().add(V3(0, 2, 0))); return B_.length ? [A_, B_, 0.55] : null; }); }
  { const A_ = diemHao(S7.hao, 10); TIA.nguon.push((w) => { if (!(w > S7.W_320 && w < H('C11').t1)) return null; const B_ = S7.xe.filter((X) => X.o && X.o.visible).slice(0, 8).map((X) => X.o.position.clone().add(V3(0, 2, 0))); return B_.length ? [A_, B_, 0.5] : null; }); }

  // ================================================================== MŨI TÊN TRÊN ĐỊA HÌNH (trắng 0,9 — hướng MINH HOẠ). Thay toàn bộ sơ đồ bật lên.
  { const CA = 1300, RR = 2600, BC = 2500;
    for (const id of ['C03-06', 'C04-06']) { const a = ST(id); mtDat([ll(14.62, 107.80), ll(14.42, 107.93)], a.t0 + 0.3, a.t1, CA, RR * 0.7, BC); mtDat([ll(14.15, 107.70), ll(14.00, 107.92)], a.t0 + 0.6, a.t1, CA, RR * 0.7, BC); mtDat([ll(13.80, 108.35), ll(13.95, 108.12)], a.t0 + 0.9, a.t1, CA, RR * 0.7, BC);
      mtDat([ll(13.25, 107.75), ll(12.98, 107.90), ll(12.75, 108.01)], a.t0 + 1.2, a.t1, CA, RR * 1.2, BC); mtDat([ll(12.40, 107.80), ll(12.60, 107.98)], a.t0 + 1.5, a.t1, CA, RR, BC); }
    { const a = ST('C05-01'); mtDat([ll(14.15, 108.75), ll(13.98, 108.70)], a.t0 + 0.4, a.t1, CA, RR * 0.8, BC); mtDat([ll(12.95, 108.75), ll(12.78, 108.64)], a.t0 + 0.8, a.t1, CA, RR * 0.8, BC); mtDat([ll(13.45, 107.80), ll(13.53, 108.02)], a.t0 + 1.2, a.t1, CA, RR * 0.8, BC); }
    { const a = ST('C05-06'); for (const [la, lo] of [[12.98, 107.90], [12.75, 107.75], [12.45, 107.95], [12.62, 108.35], [12.95, 108.25]]) mtDat([ll(la, lo), ll(12.68 + (la - 12.68) * 0.25, 108.045 + (lo - 108.045) * 0.25)], a.t0 + 0.4, a.t1, CA * 0.6, RR * 0.6, 1200); }
    for (const id of ['C12-05', 'C13-01', 'C13-07']) { const a = ST(id); mtDat([ll(12.68, 108.10), ll(12.72, 108.60), ll(12.52, 109.05)], a.t0 + 0.3, a.t1, CA, RR, BC); mtDat([ll(13.40, 108.50), ll(13.10, 108.95), ll(13.09, 109.25)], a.t0 + 0.7, a.t1, CA, RR, BC);
      mtDat([ll(13.95, 108.20), ll(13.95, 108.70), ll(13.80, 109.15)], a.t0 + 1.1, a.t1, CA, RR, BC); mtDat([ll(12.60, 108.95), ll(12.25, 109.15), ll(11.95, 109.15)], a.t0 + 1.5, a.t1, CA, RR * 0.8, BC); }
    { const a = ST('C02-06'); mtDat([ll(13.30, 107.70), ll(12.85, 107.95)], a.t0 + 0.5, a.t1, CA, RR * 0.8, BC); }
    /* đường rút quân Pleiku → Cheo Reo → Củng Sơn → Tuy Hòa (Hồi 10, 11) */
    for (const id of ['C10-02', 'C10-06', 'C11-06']) { const a = ST(id); mtDat([ll(13.97, 108.02), ll(13.70, 108.10), ll(13.53, 108.32), ll(13.40, 108.445), ll(13.20, 108.70), ll(13.05, 108.98), ll(13.09, 109.25)], a.t0 + 0.4, a.t1, 700, 1500, 1500); }
    { const a = ST('C11-06'); mtDat([ll(13.45, 108.25), ll(13.40, 108.40)], a.t0 + 1, a.t1, 500, 1000, 800); }
    /* Buôn Ma Thuột: các mũi vào thị xã (không ghi tên hướng — chưa đối chiếu sơ đồ) */
    { const a = ST('C07-01'), c = B.NS, tb = (p) => [p.x, p.z];
      mtDat([[c.x - 3200, c.z - 1200], [c.x - 1400, c.z - 300], tb(c)], a.t0 + 0.3, a.t1 + 2, 45, 20, 40); mtDat([[c.x - 1500, c.z - 3000], [c.x - 600, c.z - 1200], tb(c)], a.t0 + 0.6, a.t1 + 2, 45, 20, 40); mtDat([[c.x + 600, c.z + 2600], [c.x + 200, c.z + 900], tb(c)], a.t0 + 0.9, a.t1 + 2, 45, 20, 40);
      mtDat([[c.x - 2600, c.z + 1800], [c.x - 1300, c.z + 900], tb(B.SD)], a.t0 + 1.2, a.t1 + 2, 45, 20, 40); mtDat([[B.HB.x - 1600, B.HB.z + 1500], tb(B.HB)], a.t0 + 1.5, a.t1 + 2, 45, 20, 40);
      const b = ST('C07-06'); mtDat([tb(B.NS), tb(B.SD)], b.t0 + 0.5, b.t0 + 3.5, 40, 16, 30);
      /* đêm 9 – 10/3: ba mũi đặc công vào ba mục tiêu khác nhau (thay sơ đồ thị xã) */
      const d = ST('C06-03'); for (const [p, v] of [[B.KM, V3(-1, 0, 0.3)], [B.SB, V3(0.2, 0, -1)], [B.HB, V3(0.1, 0, 1)]]) { v.normalize(); mtDat([[p.x + v.x * 900, p.z + v.z * 900], [p.x + v.x * 120, p.z + v.z * 120]], d.t0 + 0.2, d.t1, 35, 14, 30); } }
    { const a = ST('C09-03'), tb = (p) => [p.x, p.z]; const q = diemS(P_.Q, P_.sCC - 300);
      mtDat([tb(P_.PAn), [q.x, q.z]], a.t0 + 0.3, a.t1, 60, 24, 40); mtDat([tb(P_.LZ), [P_.LZ.x - 1800, P_.LZ.z - 300]], a.t0 + 0.6, a.t1, 60, 20, 40); mtDat([tb(P_.NT), [P_.NT.x + 900, P_.NT.z + 200]], a.t0 + 0.9, a.t1, 60, 20, 40); }
    { const a = ST('C10-07'), b = ST('C11-01'), d = []; for (let s = 0.1; s <= 0.95; s += 0.05) { const q = diemS(S7.Q, s * S7.Q.L); d.push([q.x, q.z]); } mtDat(d, a.t0 + 0.4, a.t1, 70, 22, 40); mtDat(d, b.t0 + 0.4, b.t1, 70, 22, 40); } }

  // ================================================================== LỚP PHỦ CHỮ (đồng hồ, tựa đề, thẻ Cam Ranh) — không còn sơ đồ bật lên
  const OV = document.createElement('div'); OV.id = 'tnOv'; document.body.append(OV);
  const st = document.createElement('style'); st.textContent = `#tnOv{position:fixed;inset:0;pointer-events:none;z-index:28}
#tnOv .k{position:absolute;opacity:0;transition:opacity .6s;color:#f3ead6;font-family:'Be Vietnam Pro',system-ui,sans-serif;text-shadow:0 1px 4px rgba(0,0,0,.8)}
#tnOv .k.on{opacity:1}
#tnOv .dh{right:max(16px,2.5vw);top:16%;background:rgba(24,20,15,.88);border:1px solid #c9a24a;border-radius:12px;padding:10px 16px;text-align:right}
#tnOv .dh b{display:block;font-size:clamp(30px,5vw,58px);font-weight:800;color:#ffe9a8;letter-spacing:.04em;font-variant-numeric:tabular-nums}
#tnOv .dh i{display:block;font-style:normal;font-size:13px;color:#e8dcbf}
#tnOv .sl{left:50%;transform:translateX(-50%);top:14%;max-width:min(520px,92vw);background:rgba(24,20,15,.86);border:1px solid #c9a24a;border-left:5px solid #c9a24a;border-radius:10px;padding:10px 14px}
#tnOv .sl h4{margin:0 0 4px;font-size:clamp(15px,1.8vw,20px);color:#ffe9a8}#tnOv .sl p{margin:4px 0 0;font-size:13px;color:#e8dcbf}
#tnOv .td{left:50%;top:40%;transform:translate(-50%,-50%);text-align:center;width:92vw}
#tnOv .td b{display:block;font-size:clamp(26px,5.4vw,72px);font-weight:800;color:#ffe9a8;letter-spacing:.03em;line-height:1.1}
#tnOv .td i{display:block;margin-top:10px;font-style:normal;font-size:clamp(15px,2vw,24px);color:#f3ead6}
#tnOv .tua{inset:0;background:radial-gradient(ellipse at center,rgba(60,40,20,.12),rgba(30,20,10,.6));display:grid;place-items:center}
#tnOv .tua b{font-size:clamp(30px,6vw,84px);font-weight:800;color:#ffe9a8;letter-spacing:.12em}#tnOv .tua i{display:block;font-style:normal;text-align:center;font-size:clamp(14px,2vw,22px);color:#f3ead6;margin-top:8px}
@media (max-width:700px){#tnOv .sl{top:16%}#tnOv .dh{top:12%}}`;
  document.head.append(st);
  const the = (cls, html) => { const d = document.createElement('div'); d.className = 'k ' + cls; d.innerHTML = html; OV.append(d); return d; };
  const OVL = [['C10-01', the('sl', '<h4>14/3/1975 · Cam Ranh</h4><p>Tổng thống Nguyễn Văn Thiệu quyết định cho Quân đoàn II rút khỏi Kon Tum, Pleiku. Sa bàn không dựng hình người của cuộc họp.</p>')],
    ['C13-05', the('sl', '<h4>Mùa Xuân 1975</h4><p>Chiến dịch Tây Nguyên 4 – 24/3 · Huế – Đà Nẵng 5/3 – 2/4 · Hồ Chí Minh 26 – 30/4/1975.</p>')]];
  const dh = the('dh', '<b>02:03</b><i>10/3/1975</i>'), tua = the('tua', '<div><b>◀◀ 1974</b><i>Quay ngược về cuối năm 1974</i></div>');
  const td = the('td', '<b>TÂY NGUYÊN 1975</b><i>Đòn mở đầu mùa Xuân toàn thắng · Không gian lịch sử · Học Lịch Sử</i>'), tdMo = the('td', '<b>BUÔN MA THUỘT</b><i>Tháng Ba năm 1975</i>');
  const ovCap = (t, shot) => { const f = appMode === 'film', g = shot.goc || shot.id;
    for (const [id, el] of OVL) el.classList.toggle('on', f && g === id && t > ST(id).t0 + 0.4 && t < ST(id).t0 + 9);
    const don = f && ((t >= M('C06', 5) - 0.5 && t < M('C06', 6) + 1) || (t >= M('C08', 8) && t < M('C08', 9) + 1));
    dh.classList.toggle('on', don); if (don) { const o = t >= M('C08', 8) - 1; dh.querySelector('b').textContent = o ? '10:30' : '02:03'; dh.querySelector('i').textContent = o ? '11/3/1975 · theo các tài liệu lịch sử quân sự Việt Nam' : '10/3/1975 · giờ nổ súng theo báo Nhân Dân'; }
    tua.classList.toggle('on', f && g === 'C01-06' && t > ST('C01-06').t0 + 1.5 && t < ST('C01-06').t0 + 6);
    tdMo.classList.toggle('on', f && shot.id === 'C01-07'); td.classList.toggle('on', f && g === 'C13-06' && t > M('C13', 11) - 0.3); };

  // ================================================================== GHIM: đơn vị trên sa bàn lớn, khí tài, đường
  GHIM_SAU.push(() => { const gx = (ten, get, dy, xa, cls = 'hero ly') => { const L = addLabel(ten, 0, 0, cls, { grp: 'hero', maxDist: xa }); L.dyn = () => { try { return get(); } catch (e) { return null; } }; L.dy = dy; return L; };
    const kt = (L, ten, dich = false, xa = 1500) => gx(ten, () => { const X = L.find((X) => X.o && X.o.visible); return X ? X.o.position : null; }, 5, xa, dich ? 'hero ly dich' : 'hero ly');
    const dv = (ten, la, lo, hoi, dich) => { const L = addLabel(ten, LLx(la, lo), LLz(la, lo), 'hero ly' + (dich ? ' dich' : ''), { grp: 'hero', maxDist: 9e5 }); L.yFn = () => Math.max(hG(LLx(la, lo), LLz(la, lo)), 0) + 2500; L.show = () => appMode !== 'film' || (hoi.includes(sceneAt(T).id) && /Đại toàn|Toàn/.test(shotAt(T).size || '')); };
    dv('Sư đoàn 968 — nghi binh', 14.10, 107.85, ['C03', 'C04'], 0); dv('Sư đoàn 23 (VNCH) — Pleiku', 13.92, 108.10, ['C02', 'C03', 'C04'], 1); dv('Quân đoàn II (VNCH) — Pleiku', 14.03, 107.95, ['C02', 'C04'], 1);
    dv('Sư đoàn 316', 12.95, 107.85, ['C04', 'C05'], 0); dv('Sư đoàn 320A', 13.45, 107.92, ['C05'], 0); dv('Sư đoàn 10', 12.55, 107.85, ['C05'], 0); dv('Sư đoàn 3 — đường 19', 14.05, 108.78, ['C05'], 0); dv('Trung đoàn 25 — đường 21', 12.86, 108.62, ['C05'], 0);
    for (const [ten, { m, P }] of Object.entries(DAI_SD)) { const q = P[Math.floor(P.length / 2)]; const L = addLabel(ten, q[0], q[1], 'hero tong', { grp: 'hero', maxDist: 9e5 }); L.yFn = () => Math.max(hG(q[0], q[1]), 0) + 1600; L.show = () => m.visible; }
    kt(B.t54A, 'Xe tăng T-54B — Trung đoàn 273 (ngụy trang)', false, 2500); kt(B.zil, 'Xe tải ZiL-157 — hậu cần', false, 1500); kt(C_.daCH, 'Trực thăng UH-1H, A-37 — sân bay Cù Hanh (VNCH)', true, 4000); kt(C_.m35, 'Xe tải M35 (VNCH) bị chặn', true, 900); kt(C_.m46, 'Pháo 130 mm M-46 (chủng loại MINH HOẠ)', false, 1500);
    gx('Xe tăng T-54B số 980 (Đại đội 9, Trung đoàn 273 — theo hồi ức)', () => (B.t54[0].o && B.t54[0].o.visible ? B.t54[0].o.position : null), 5, 1500); kt(B.k63, 'Xe bọc thép K-63'); kt(B.m41, 'Xe tăng M41A3 (VNCH)', true); kt(B.m113, 'Xe bọc thép M113 (VNCH)', true);
    kt(B.m46, 'Pháo 130 mm M-46 — quân ta (chủng loại MINH HOẠ)', false, 2500); kt(B.a37, 'Cường kích A-37 (không quân Sài Gòn)', true, 5000); kt(B.uhDo, 'Trực thăng UH-1H (VNCH) — sân bay Hòa Bình', true, 3000); kt(B.uhBay, 'Trực thăng UH-1H (VNCH)', true, 4000);
    gx('Cổng sở chỉ huy Sư đoàn 23 (MINH HOẠ)', () => B.CONG, 6, 1200);
    kt(P_.uh, 'Trực thăng UH-1H đổ quân (VNCH)', true, 3000); kt(P_.pk.filter((X) => X.ma === 'm113'), 'Xe bọc thép M113 (VNCH)', true, 2000); kt(P_.pk.filter((X) => X.ma === 'm41a3'), 'Xe tăng M41A3 (VNCH)', true, 2000); kt(P_.t54, 'Xe tăng T-54B — quân ta', false, 2000); kt([P_.ch47], 'Trực thăng CH-47 (VNCH)', true, 5000);
    kt(S7.xe.filter((X) => X.ma === 'm113'), 'Xe bọc thép M113 (VNCH)', true, 1800); kt(S7.xe.filter((X) => X.ma === 'm35a2'), 'Xe tải M35 (VNCH)', true, 1500); kt(S7.xe.filter((X) => X.ma === 'm41a3'), 'Xe tăng M41A3 (VNCH)', true, 1800); kt(S7.t54, 'Xe tăng T-54B — Sư đoàn 320 (MINH HOẠ)', false, 1800);
    gx('Cầu Sông Bờ', () => S7.CB, 12, 4000);
    for (const h of HAO) if (h.ten) { const q = haoDiem(h.pts, 0.5); gx(h.ten, () => V3(q.x, hG(q.x, q.z), q.z), 3, 800); }
    const NHO = new Set(['ngasau', 'sd23', 'khomhd', 'sbtx', 'hoabinh', 'cuamo', 'lzpa', 'chucuc', 'nongtrai', 'caubo', 'hoaPhong']);
    for (const [k, A] of anchors) if (A.label) { A.label.maxDist = NHO.has(k) ? 9000 : 9e5; if (!NHO.has(k)) A.label.show = () => appMode !== 'film' || camera.position.y - hG(camera.position.x, camera.position.z) > 6000; else A.label.show = () => appMode !== 'film' || /Đại toàn|Toàn/.test(shotAt(T).size || ''); } });

  // ================================================================== MÁY QUAY — góc kịch bản (cú đầu mỗi họ) + KHO CÚ trung – cận theo hồi (các cú 'Cxx-yy.k')
  const C = {};
  const quanh = (c, r, h, a0, a1, fov = 42, h1) => (u) => { const [p, l, f] = orbit(c, r, h, a0, a1, fov, h1)(u); return [tren(p, 3), l, f]; };
  const vat = (lay, lx, ly, lz, tx, ty, tz, fov = 40, l2) => (u, t) => { const o = typeof lay === 'function' ? lay(t) : lay; const O = o && o.o !== undefined ? o.o : o; if (!O || !(O.visible || O.userData.xa)) return null; const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, O.rotation.y, 0));
    const off = l2 ? V3(lerp(lx, l2[0], ease(u)), lerp(ly, l2[1], ease(u)), lerp(lz, l2[2], ease(u))) : V3(lx, ly, lz); const p = off.applyQuaternion(q).add(O.position); const g = V3(tx, ty, tz).applyQuaternion(q).add(O.position); return [tren(p, 0.6), g, fov]; };
  const cao = (p, dy) => p.clone().setY(Math.max(hG(p.x, p.z), tideNow) + dy);
  const nhinDiem = (c, a, d, h, fov = 46, dy = 1.4) => (u) => { const aa = a + u * 0.25; return [cao(V3(c.x + Math.sin(aa) * d, 0, c.z + Math.cos(aa) * d), h), V3(c.x, hG(c.x, c.z) + dy, c.z), fov]; };
  /* các kiểu cận khí tài: 0 thấp bên sườn (xích, bánh), 1 trước chéo, 2 bám đuôi, 3 tháp pháo – nòng, 4 trên cao trung */
  const canXe = (lay, k) => { const L = (t) => { const X = typeof lay === 'function' ? lay(t) : lay; return X; }, kk = [[5.2, 1.0, 3.0, 0, 0.8, -2.0, 44, [5.0, 1.1, -1.0]], [5.5, 2.0, 9.5, 0, 1.4, 0, 46, [4.0, 1.8, 8.5]], [2.2, 3.0, -15, 0, 1.6, 4, 50, [1.6, 3.4, -12]],
      [-3.0, 4.2, -3.6, 0, 2.3, 5, 42, [-2.6, 4.4, -1.8]], [18, 10, 18, 0, 1.2, 0, 46, [20, 11, -6]]][k % 5]; return vat(L, ...kk.slice(0, 6), kk[6], kk[7]); };
  const canNguoi = (lay, a, d = 7, h = 1.7, fov = 46) => (u, t) => { const c = typeof lay === 'function' ? lay(t) : lay; if (!c) return null; const aa = a + u * 0.35; return [cao(V3(c.x + Math.sin(aa) * d, 0, c.z + Math.cos(aa) * d), h), V3(c.x, hG(c.x, c.z) + 1.3, c.z), fov]; };
  const hy = (X) => (X && X.o && X.r ? X.o.position : null);
  const NS = B.NS, SD = B.SD, t5 = (k) => B.t54[k];
  const camCot = (Q, sF, lui, ngang, h, truoc = 10, fov = 46) => (u, t) => { const s = sF(TW(t)); if (s === null) return null; const q = diemS(Q, s - lui), y = huongS(Q, s - lui), f = V3(Math.sin(y), 0, Math.cos(y)), sd = V3(f.z, 0, -f.x);
    return [cao(V3(q.x + sd.x * ngang + f.x * truoc, 0, q.z + sd.z * ngang + f.z * truoc), h), V3(q.x - f.x * 6, hG(q.x, q.z) + 1.5, q.z - f.z * 6), fov]; };
  // ---- Hồi 1 (mở màn: nhiều nơi trên sa bàn)
  C['C01-01'] = vat(t5(1), 4.2, 0.8, 3.2, 0.2, 0.5, -2.5, 44, [4.0, 0.9, 0.6]);
  C['C01-02'] = vat(() => B.m46[1], 3.4, 1.7, 3.8, 0, 1.6, 4, 46, [2.8, 1.9, 2.2]);
  const dacCong = (c, v0, lui) => (u, t) => { const v = v0.clone().normalize(), d = Math.max(45, 160 - Math.max(0, TW(t) - M('C06', 2)) * TOC_DI); const p = c.clone().addScaledVector(v, d + lui).add(V3(v.z * 6, 0, -v.x * 6)); const q = c.clone().addScaledVector(v, d); return [cao(p, 1.1), q.setY(hG(q.x, q.z) + 0.3), 48]; };
  C['C01-03'] = dacCong(B.KM, V3(-1, 0, 0.3), -8);
  C['C01-04'] = vat(() => P_.uh[1], -16, 4, 10, 0, 1.5, 0, 50, [-14, 3, 2]);
  C['C01-07'] = canXe(() => t5(2), 4);
  C['C01-05'] = vat(() => S7.xe[2], 7, 2.2, 9, 0, 1.6, 0, 46, [8, 2.6, -4]);
  C['C01-06'] = quanh(NS, 2600, 1500, 3.6, 4.0, 44);
  // ---- Hồi 2 – 4 (rừng tây bắc thị xã, sở chỉ huy chiến dịch, Pleiku; ba cú bản đồ)
  const mid = C_.BM.clone().lerp(C_.PK, 0.5);
  const sMarch = (id) => (t) => (t - H(id).t0) * 1.1 + 100;
  const theoDoan = (id, lech, h, lui) => (u, t) => { const s = sMarch(id)(t) - lui, q = diemS(B.QA, s), y = huongS(B.QA, s); return [cao(V3(q.x + Math.cos(y) * lech + Math.sin(y) * 10, 0, q.z - Math.sin(y) * lech + Math.cos(y) * 10), h), V3(q.x + Math.cos(y) * 4.2, hG(q.x, q.z) + 1.4, q.z - Math.sin(y) * 4.2), 48]; };
  C['C02-01'] = quanh(mid, 130000, 330000, -0.12, 0.0, 42);
  C['C02-02'] = (u) => { const q = diemS(B.QA, 160 + u * 60); return [cao(V3(q.x + 22, 0, q.z - 26), 26), V3(q.x + 30, hG(q.x, q.z), q.z + 30), 50]; };
  C['C02-03'] = quanh(mid, 130000, 330000, 0.0, 0.03, 42);
  C['C02-04'] = theoDoan('C02', 9, 2.2, 14);
  C['C02-05'] = vat(() => B.t54A[0], 4.4, 0.9, 3.0, 0.3, 0.5, -3, 44, [4.2, 1.0, -0.4]);
  C['C02-06'] = quanh(mid, 130000, 330000, 0.03, 0.12, 42);
  C['C03-01'] = (u) => [cao(B.HQ.clone().add(V3(Math.sin(u * 0.8 + 0.3) * (22 - u * 8), 0, Math.cos(u * 0.8 + 0.3) * (22 - u * 8))), 9 - u * 4), B.HQ.clone().setY(B.HQ.y + 1), 46];
  C['C03-02'] = (u) => [V3(B.HQ.x + 0.4, B.HQ.y + 2.1, B.HQ.z + 1.3 - u * 0.3), V3(B.HQ.x, B.HQ.y + 0.9, B.HQ.z), 40];
  C['C03-03'] = (u) => { const q = diemS(B.QA, 430); return [cao(V3(q.x + 14 - u * 3, 0, q.z + 10), 3), V3(q.x, hG(q.x, q.z) + 0.8, q.z), 48]; };
  C['C03-04'] = (u) => { const p = B.radioHQ.position; return [p.clone().add(V3(0.75 - u * 0.15, 0.4, -0.55)), p.clone().add(V3(0, 0.22, 0)), 40]; };
  C['C03-05'] = vat(() => B.t54A[1], 4.4, 1.6, 3.2, 0, 0.9, 0, 44, [3.8, 1.4, 1.0]);
  C['C03-06'] = quanh(mid, 130000, 330000, 0.12, 0.15, 42);
  C['C04-01'] = nhinDiem(C_.CH, 2.6, 900, 140, 44, 10);
  C['C04-02'] = (u) => [cao(C_.CH.clone().add(V3(-4200, 0, 3000)), 260), C_.CH.clone().setY(C_.CH.y + 40), 34];
  C['C04-03'] = (u) => { const p = C_.bchDich; return [cao(p.clone().add(V3(Math.sin(u + 0.6) * 5, 0, Math.cos(u + 0.6) * 5)), 3.2), p.clone().setY(p.y + 1), 48]; };
  C['C04-05'] = theoDoan('C04', -9, 5, 30);
  C['C04-04'] = vat(() => B.t54A[2], 6.5, 2.4, 6.5, 0, 1.6, 0, 44, [5.5, 2.2, 2.0]);
  C['C04-06'] = quanh(mid, 130000, 330000, 0.15, 0.18, 42);
  // ---- Hồi 5 (đường 21, Thuần Mẫn, Đức Lập)
  C['C05-01'] = quanh(mid.clone().add(V3(30000, 0, 0)), 130000, 330000, -0.05, 0.02, 42);
  C['C05-02'] = (u) => { const h = haoDiem(C_.haoD, 0.5); return [cao(V3(h.x - 10, 0, h.z - 14), 3), C_.D21.clone().setY(C_.D21.y + 2), 48]; };
  C['C05-03'] = vat(() => C_.m35[0], 4.6, 1.2, 5.0, 0, 0.9, 0.5, 42, [4.2, 1.1, 2.6]);
  C['C05-04'] = nhinDiem(C_.TM, 1.0, 650, 160, 46, 10);
  C['C05-05'] = vat(() => C_.m46[0], -3.6, 1.6, -4.8, 0, 1.6, 4, 48, [-2.8, 1.4, -2.6]);
  C['C05-06'] = quanh(C_.BM, 90000, 80000, -0.15, 0.05, 44, 50000);
  // ---- Hồi 6 (đêm), 7, 8 — Buôn Ma Thuột
  C['C06-07'] = quanh(NS, 1800, 700, 2.4, 2.7, 44);
  C['C06-01'] = C['C01-03'];
  C['C06-03'] = quanh(NS.clone().add(V3(1500, 0, 0)), 4200, 2400, 3.0, 3.2, 50);
  C['C06-02'] = dacCong(B.SB, V3(0.2, 0, -1), 14);
  C['C06-04'] = (u) => { const p = B.radio.position; return [p.clone().add(V3(1.4 - u * 0.4, 0.8, 1.2)), p.clone().add(V3(0, 0.25, 0)), 44]; };
  C['C06-08'] = (u) => [cao(B.KM.clone().add(V3(-260 + u * 40, 0, 180)), 45), B.KM.clone().setY(B.KM.y + 8), 46];
  C['C06-09'] = (u) => [cao(B.HB.clone().add(V3(-360 + u * 80, 0, 300)), 60), B.HB.clone().add(V3(-120, 0, -60)).setY(B.HB.y + 6), 46];
  C['C06-05'] = camCot(B.Qxt, B.sBB, 10, 14, 3, 12);
  C['C06-06'] = quanh(NS, 2600, 1200, 4.0, 4.2, 46);
  C['C07-01'] = quanh(NS, 4600, 3200, 3.3, 3.45, 46);
  C['C07-07'] = vat(() => B.m46[0], -4.2, 2.2, -6.2, 0, 2.4, 6, 48, [-3.4, 1.8, -3.6]);
  C['C07-05'] = (u) => [cao(SD.clone().add(V3(-140 + u * 30, 0, 120)), 28), SD.clone().setY(SD.y + 4), 46];
  C['C07-02'] = vat(t5(0), -2.4, 3.4, -2.6, 0.2, 2.2, 6, 42, [-2.8, 3.2, -0.6]);
  C['C07-03'] = vat(t5(1), 2.2, 1.0, -13.5, 0, 1.6, 3, 52, [1.6, 1.2, -11.5]);
  C['C07-04'] = vat(t5(0), -3.6, 3.6, -1.5, 0, 2.3, 2, 42, [-3.0, 3.8, -3.0]);
  C['C07-08'] = camCot(B.Qxt, () => (t5(0).r ? t5(0).r.s : null), 50, 20, 7, 30, 46);
  C['C07-09'] = (u, t) => { const A = B.a37.find((X) => X.o && X.o.visible); const c = B.cA37, p = V3(c.x - 200, 0, c.z + 140); return [cao(p, 20), A ? A.o.position.clone() : V3(c.x, hG(c.x, c.z) + 200, c.z), 52]; };
  C['C07-06'] = quanh(NS.clone().lerp(SD, 0.5), 1400, 650, 0.9, 1.2, 46);
  C['C08-05'] = quanh(SD, 520, 230, 2.0, 2.4, 44);
  C['C08-01'] = vat(() => B.m46[2], 3.2, 1.5, -3.7, 0, 1.4, 3, 48, [2.6, 1.3, -2.2]);
  C['C08-02'] = vat(t5(0), 7.5, 2.2, 6.5, 0, 1.6, -2, 46, [8.5, 2.0, -2]);
  C['C08-07'] = (u) => { const g = B.CONG, v = B.vCong; return [cao(g.clone().addScaledVector(v, 24).add(V3(v.z * 9, 0, -v.x * 9)), 2.2), g.clone().addScaledVector(v, -12).setY(g.y + 1.6), 50]; };
  C['C08-03'] = camCot(B.Qsd, (w) => Math.min(B.Qsd.L - 70, lichS([[H('C08').t0, B.Qsd.L - 470], [ST('C08-03').t0, B.Qsd.L - 140]])(w) || 0), 30, 9, 3, -6, 50);
  const coDang = () => (TW(T) < B.W_KEOCO ? B.coSD : B.coSD2);
  const camCo = (dx, dy, dz, fov) => (u) => { const c = coDang(), p = c.position, y = c.yCo(); return [V3(p.x + dx, Math.max(hG(p.x + dx, p.z + dz) + 1.6, y - dy), p.z + dz), V3(p.x, y, p.z), fov]; };
  C['C08-04'] = camCo(11, 5, 9, 40);
  C['C08-06'] = (u) => { const p = B.radio.position; return [p.clone().add(V3(4 - u, 2.2, 3)), p.clone().add(V3(0, 0.9, 0)), 46]; };
  // ---- Hồi 9 — Phước An
  { const q = diemS(P_.Q, P_.sStop - 60), QC = V3(q.x, hG(q.x, q.z), q.z); P_.QC = QC;
    C['C09-03'] = quanh(P_.PAn.clone().lerp(P_.CC, 0.5), 4200, 2600, 3.4, 3.55, 46);
    C['C09-01'] = (u) => [cao(P_.LZ.clone().add(V3(110, 0, 90)), 20 - u * 6), P_.LZ.clone().setY(P_.LZ.y + 10), 48];
    C['C09-02'] = vat(() => P_.uh[1], -4.6, 1.1, 1.4, 0, 1.0, -0.6, 46, [-4.3, 0.9, -1.5]);
    C['C09-04'] = (u) => { const h = haoDiem(P_.hao1, 0.45); return [cao(V3(h.x + 4 - u * 2, 0, h.z + 6), 2.0), QC.clone().setY(QC.y + 3), 48]; };
    C['C09-05'] = vat(() => P_.t54[0], 4.6, 1.2, 3.6, 0.4, 0.8, -1.5, 46, [4.3, 1.3, 1.0]);
    C['C09-07'] = (u) => [cao(P_.CC.clone().add(V3(-500, 0, 420)), 80), P_.CC.clone().setY(P_.CC.y + 200), 50];
    C['C09-06'] = quanh(QC, 380, 110, 1.0, 1.4, 46); }
  // ---- Hồi 10, 11 — đường số 7
  { const CR = S7.CR, CB = S7.CB, X7 = (i) => () => S7.xe[i];
    C['C10-07'] = quanh(CR.clone().lerp(CB, 0.5), 3800, 1800, 3.8, 4.0, 46);
    C['C10-01'] = quanh(CR, 2200, 800, 4.2, 4.3, 44);
    C['C10-02'] = quanh(mid.clone().add(V3(50000, 0, 0)), 110000, 260000, 0.1, 0.14, 42);
    C['C10-03'] = vat(X7(2), 16, 6, 20, 0, 2, -10, 46, [18, 7, 4]);
    C['C10-04'] = vat(X7(2), 4.2, 1.0, -3.0, 0.6, 0.6, -6, 42, [4.0, 1.1, -5.0]);
    C['C10-05'] = (u, t) => { const s = Math.min(S7.sCau - 260, Math.max(0, S7.sCau - 2000) + (TW(t) - H('C10').t0) * 1.15) - 20; const q = diemS(S7.Q, s), y = huongS(S7.Q, s); return [cao(V3(q.x + Math.cos(y) * 17 + Math.sin(y) * 16, 0, q.z - Math.sin(y) * 17 + Math.cos(y) * 16), 2.2), V3(q.x + Math.cos(y) * 8.5, hG(q.x, q.z) + 1.3, q.z - Math.sin(y) * 8.5), 50]; };
    C['C10-06'] = quanh(mid.clone().add(V3(60000, 0, 0)), 110000, 240000, 0.14, 0.18, 42);
    C['C11-01'] = (u) => { const q = diemS(S7.Q, S7.sCau - 700), y = huongS(S7.Q, S7.sCau - 700); return [cao(V3(q.x + Math.cos(y) * 220, 0, q.z - Math.sin(y) * 220), 140 + u * 20), V3(q.x, hG(q.x, q.z), q.z), 48]; };
    C['C11-07'] = (u) => { const q = diemS(S7.Q, S7.sCau - 90), y = huongS(S7.Q, S7.sCau - 90); return [cao(V3(q.x + Math.cos(y) * 24 - Math.sin(y) * 30, 0, q.z - Math.sin(y) * 24 - Math.cos(y) * 30), 7), CB.clone().setY(hG(CB.x, CB.z) + 3), 48]; };
    C['C11-03'] = (u) => { const h = haoDiem(S7.hao, 0.5); return [cao(V3(h.x + 6, 0, h.z + 6), 2.2), CB.clone().setY(hG(CB.x, CB.z) + 2), 48]; };
    C['C11-04'] = (u) => [cao(CB.clone().add(V3(-200 + u * 50, 0, 240)), 45), CB.clone().setY(hG(CB.x, CB.z) + 4), 46];
    C['C11-02'] = vat(() => S7.boLai[1], 7, 1.6, 6, 0, 1.0, 0, 44, [5.5, 1.4, 3.5]);
    C['C11-05'] = (u, t) => { const s = Math.min(S7.sCau - 260, Math.max(0, S7.sCau - 2000) + (TW(t) - H('C10').t0) * 1.15 + 300) - 50; const q = diemS(S7.Q, s), y = huongS(S7.Q, s); return [cao(V3(q.x - Math.cos(y) * 21, 0, q.z + Math.sin(y) * 21), 2.1), V3(q.x - Math.cos(y) * 9, hG(q.x, q.z) + 1.3, q.z + Math.sin(y) * 9), 50]; };
    C['C11-06'] = quanh(mid.clone().add(V3(60000, 0, 0)), 110000, 240000, 0.18, 0.22, 42); }
  // ---- Hồi 12, 13
  C['C12-01'] = quanh(mid.clone().add(V3(20000, 0, 0)), 130000, 300000, 0.2, 0.3, 42);
  C['C12-02'] = nhinDiem(C_.CH, 0.4, 1600, 420, 46, 10);
  C['C12-06'] = canXe(() => B.doanE[4], 2);
  C['C12-03'] = (u) => [cao(B.E.clone().add(V3(13 - u * 4, 0, 12)), 2.4), B.E.clone().setY(B.E.y + 1.4), 48];
  C['C12-04'] = canXe(() => B.doanE[1], 3);
  C['C12-05'] = quanh(mid.clone().add(V3(60000, 0, 0)), 130000, 300000, 0.3, 0.4, 42);
  C['C13-01'] = quanh(mid.clone().add(V3(60000, 0, 0)), 130000, 290000, 0.4, 0.5, 42);
  C['C13-02'] = canXe(() => C_.doanD[0], 4);
  C['C13-07'] = quanh(mid.clone().add(V3(60000, 0, 0)), 130000, 290000, 0.5, 0.55, 42);
  C['C13-03'] = canXe(() => C_.doanD[2], 3);
  C['C13-04'] = (u) => [cao(B.E.clone().add(V3(-10 + u * 3, 0, -12)), 2.3), B.E.clone().setY(B.E.y + 1.3), 48];
  C['C13-05'] = quanh(mid.clone().add(V3(40000, 0, 0)), 130000, 310000, 0.55, 0.65, 42);
  C['C13-06'] = quanh(C_.BM, 140000, 110000, 0.7, 0.9, 44, 150000);
  // ---- KHO CÚ trung – cận theo hồi (các cú 'Cxx-yy.k' lấy lần lượt, không lặp liền nhau)
  const xeCan = (L, n0 = 0) => L.flatMap((X, i) => [canXe(() => X, n0 + i), canXe(() => X, n0 + i + 2)]);
  const hNg = (X, a) => canNguoi(() => hy(X), a, 9, 1.6);
  KHO_CU.C01 = [canXe(() => t5(3), 0), canXe(() => t5(2), 1), canXe(() => B.m46[0], 3)];
  KHO_CU.C02 = [canXe(() => B.zil[0], 0), canXe(() => B.zil[1], 1), theoDoan('C02', 7, 1.8, 6), theoDoan('C02', -6, 2.2, 24), canXe(() => B.zil[2], 2), canXe(() => B.t54A[1], 0), canXe(() => B.t54A[0], 1), canXe(() => B.zil[3], 4), theoDoan('C02', 10, 3.5, 40)];
  KHO_CU.C03 = [(u) => [V3(B.HQ.x - 3.6, B.HQ.y + 2.0, B.HQ.z + 3.4 - u), V3(B.HQ.x, B.HQ.y + 1.0, B.HQ.z), 44], (u) => [V3(B.HQ.x + 4.2, B.HQ.y + 2.2, B.HQ.z + 2.4 - u * 0.5), V3(B.HQ.x - 0.2, B.HQ.y + 1.0, B.HQ.z), 42],
    canNguoi(() => diemS(B.QA, 430), 0.8, 14, 2.2), canNguoi(() => diemS(B.QA, 430), 3.6, 13, 1.9), canXe(() => B.t54A[1], 0), canXe(() => B.t54A[2], 3), canXe(() => B.t54A[0], 1), (u) => [V3(B.HQ.x - 0.9, B.HQ.y + 2.3, B.HQ.z - 0.4), V3(B.HQ.x + 0.2, B.HQ.y + 0.95, B.HQ.z), 40], canXe(() => B.t54A[2], 4)];
  KHO_CU.C04 = [nhinDiem(C_.CH, 0.4, 260, 18, 46, 4), canXe(() => C_.daCH[0], 1), canXe(() => C_.daCH[3], 1), (u) => { const p = C_.bchDich; return [cao(p.clone().add(V3(-4, 0, 3)), 2.2), p.clone().setY(p.y + 1), 44]; },
    theoDoan('C04', 7, 1.8, 8), canXe(() => B.t54A[0], 3), canXe(() => B.t54A[1], 4), theoDoan('C04', -6, 2.4, 20), canXe(() => C_.chCH, 4)];
  KHO_CU.C05 = [(u) => { const h = haoDiem(C_.haoD, 0.3); return [cao(V3(h.x + 4, 0, h.z - 6), 1.9), C_.D21.clone().add(V3(120, 0, 0)).setY(C_.D21.y + 2), 46]; }, canXe(() => C_.m35[1], 0), canXe(() => C_.m46[1], 3), nhinDiem(C_.TM, 2.2, 220, 28, 46, 6), canXe(() => C_.m46[0], 1),
    (u) => [cao(C_.TM.clone().add(V3(20, 0, -40)), 3), C_.TM.clone().setY(C_.TM.y + 2), 46], canXe(() => C_.m35[0], 4)];
  KHO_CU.C06 = [dacCong(B.HB, V3(0.1, 0, 1), -7), dacCong(B.SB, V3(0.2, 0, -1), -6), (u) => [cao(B.kho[1].clone().add(V3(-60, 0, 50)), 9), B.kho[1].clone().setY(B.kho[1].y + 4), 46], dacCong(B.KM, V3(-1, 0, 0.3), 16),
    camCot(B.Qxt, B.sBB, 30, -8, 2.2, 6), (u) => [cao(B.HB.clone().add(V3(-200, 0, 40)), 6), B.HB.clone().add(V3(-160, 0, -75)).setY(B.HB.y + 2), 46], canXe(() => t5(0), 4), canXe(() => B.uhDo[1], 1)];
  KHO_CU.C07 = [...xeCan([t5(0), t5(1), B.k63[0], t5(2)], 0), (u) => [cao(SD.clone().add(V3(-80, 0, 60)), 6), SD.clone().setY(SD.y + 2), 44], canXe(() => B.m41[0], 1), canXe(() => B.m46[1], 3), canNguoi(() => hy(t5(1)), 1.2, 11, 1.6), canXe(() => B.k63[1], 2)];
  KHO_CU.C08 = [...xeCan([t5(0), t5(1)], 1), (u) => { const p = B.SDp(40, 18); return [cao(p, 2.2), B.CONG.clone().setY(B.CONG.y + 1.5), 46]; }, canXe(() => B.m41[1], 0), canXe(() => B.m113[1], 1), (u) => { const c = B.coSD2.position; return [c.clone().add(V3(-6, 2, 7)), c.clone().add(V3(0, 7, 0)), 40]; },
    (u) => { const p = B.SDp(70, -16); return [cao(p.clone().add(V3(15, 0, 12)), 3), p.clone().setY(p.y + 1.4), 46]; }, (u) => { const p = B.radio.position; return [p.clone().add(V3(-2.4, 1.4, 2)), p.clone().add(V3(0, 0.7, 0)), 44]; }, canXe(() => B.m46[2], 4)];
  KHO_CU.C09 = [canXe(() => P_.uh[0], 4), canXe(() => P_.uh[2], 1), ...xeCan([P_.pk[0], P_.pk[1], P_.pk[2]], 0), canXe(() => P_.t54[1], 3), (u) => { const h = haoDiem(P_.hao2, 0.5); return [cao(V3(h.x - 4, 0, h.z + 5), 1.9), P_.QC.clone().setY(P_.QC.y + 2), 46]; }, canXe(() => P_.ch47, 4), canXe(() => P_.t54[0], 0)];
  KHO_CU.C10 = [...xeCan([S7.xe[0], S7.xe[1], S7.xe[3], S7.xe[5]], 0), (u, t) => C['C10-05'](u, t), canXe(() => S7.xe[7], 4)];
  KHO_CU.C11 = [...xeCan([S7.xe[4], S7.xe[6], S7.xe[8]], 1), (u) => { const h = haoDiem(S7.hao, 0.3); return [cao(V3(h.x - 5, 0, h.z + 4), 1.9), S7.CB.clone().setY(hG(S7.CB.x, S7.CB.z) + 2), 46]; }, canXe(() => S7.t54[0], 3), canXe(() => S7.boLai[0], 0), (u, t) => C['C11-05'](u, t), canXe(() => S7.xe[1], 4)];
  KHO_CU.C12 = [canXe(() => B.doanE[0], 1), canXe(() => B.doanE[3], 0), canNguoi(() => B.E, 0.6, 10, 1.8), canXe(() => B.doanE[2], 3), canNguoi(() => B.E, 3.4, 7, 1.6), canXe(() => B.doanE[1], 2), nhinDiem(C_.CH, 2.0, 380, 60, 46, 4), canXe(() => B.doanE[4], 4)];
  KHO_CU.C13 = [...xeCan([C_.doanD[0], C_.doanD[1], C_.doanD[2]], 0), canNguoi(() => B.E, 2.2, 8, 1.7), canXe(() => C_.doanD[4], 4), canNguoi(() => B.E, 5.0, 6, 1.6), canXe(() => C_.doanD[3], 2)];
  B.camCo = [camCo(-8, 3, 12, 38), camCo(14, 7, -6, 44), camCo(-6, 2, -9, 36)];
  /* nối: cú 'Cxx-yy.k' → kho cú của hồi (thứ tự xoay vòng, bỏ cú không có chủ thể) */
  { const dem = {}; for (const c of STORY.scenes) for (const s of c.shots) { if (!s.goc) continue; const L = KHO_CU[c.id] || []; if (!L.length) continue; dem[c.id] = (dem[c.id] || 0); const i0 = dem[c.id]++;
      C[s.id] = (u, t) => { for (let k = 0; k < L.length; k++) { const r = L[(i0 + k) % L.length](u, t); if (r) return r; } return C[s.goc] ? C[s.goc](u, t) : null; }; } }
  /* hạ cờ, kéo cờ (Hồi 8): mọi cú của họ C08-04 nhìn theo lá cờ */
  { let k = 0; for (const c of STORY.scenes) for (const s of c.shots) if (s.goc === 'C08-04') C[s.id] = B.camCo[k++ % B.camCo.length]; }
  for (const [id, fn] of Object.entries(C)) { const cu = SHOTS[id]; SHOTS[id] = (u, t) => { let r = null; try { r = fn(u, t); } catch (e) { r = null; } if (r) { const [p] = r; if (!trongR(p, 0.985)) { const k = R * 0.98 / Math.hypot(p.x, p.z); p.x *= k; p.z *= k; } tren(p, 0.5); } return r || (cu ? cu(u, t) : [V3(0, R * 0.4, R * 0.6), V3(0, 0, 0), 45]); }; }

  // ================================================================== ÂM THANH
  window.__tn = { B, P_, S7, C_, XE, TW, NO, BAN, H, M, ST, KS, VUNG };
  KS.amPlan = (id, t) => { const w = TW(t);
    if (id === 'C01') return { gio: 0.15, ak47: 0.3, xetang: 0.2 };
    if (['C02', 'C03', 'C12', 'C13'].includes(id)) return { gio: 0.3 };
    if (id === 'C04' || id === 'C05') return { gio: 0.25, ak47: id === 'C05' && t > M('C05', 3) ? 0.15 : 0 };
    if (id === 'C06') return { gio: 0.2, ak47: w > B.W_NO ? 0.32 : 0 };
    if (id === 'C07' || id === 'C08') return { gio: 0.08, ak47: 0.34 };
    if (id === 'C09') return { gio: 0.1, ak47: t > M('C09', 4) ? 0.3 : 0.05 };
    if (id === 'C10') return { gio: 0.3 };
    if (id === 'C11') return { gio: 0.15, ak47: t > M('C11', 4) ? 0.25 : 0 };
    return { gio: 0.2 }; };
  KS.amThem = (p, cp) => { let uh = 0, mb = 0, xe = 0;
    for (const X of XE) { if (!X.o || !X.o.visible) continue; const d = cp.distanceTo(X.o.position);
      if (X.ma === 'uh1h' || X.ma === 'ch47a') { if (X.r && X.r.bay) uh = Math.max(uh, clamp(1.1 - d / 1200, 0, 1)); } else if (X.ma === 'a37b') mb = Math.max(mb, clamp(1.2 - d / 3000, 0, 1)); else if (X.dang && !(X.r && X.r.hong)) xe = Math.max(xe, clamp(1 - d / 350, 0, 1)); }
    p.trucan = Math.max(p.trucan || 0, 0.8 * uh); p.maybaynb = Math.max(p.maybaynb || 0, 0.8 * mb); p.xetang = Math.max(p.xetang || 0, 0.7 * xe); return p; };
  KS.amMoc = () => { const L = [], cp = camera.position, vol = (p, r) => clamp(1.15 - cp.distanceTo(p) / r, 0, 1), w = TW(T), dw = w - T;
    for (const e of NO) { if (Math.abs(e.w - w) > 30) continue; const v = vol(e.p, 3500); if (v > 0.06 && L.length < 300) L.push([e.w + Math.min(2, cp.distanceTo(e.p) / 340) - dw, 'no', 0.6 * v]); }
    for (const b of BAN) { if (Math.abs(b.w - w) > 30) continue; const r = b.X.lich(b.w); if (!r) continue; const p = V3(r.x, hG(r.x, r.z), r.z), v = vol(p, 3000); if (v > 0.05 && L.length < 400) L.push([b.w + Math.min(2, cp.distanceTo(p) / 340) - dw, 'daibac', 0.85 * v]); }
    return L; };
  KS.amLap = () => [[B.W_NO, H('C06').t1, 'no', 0.22, 1.6, 2.2], [M('C07', 1), H('C08').t1, 'no', 0.2, 1.8, 2.6], [M('C09', 4), H('C09').t1, 'no', 0.2, 1.8, 2.4], [M('C11', 4), H('C11').t1, 'no', 0.18, 2, 2.8]];

  // ---------------------------------------------------------------- nút ⏻ Thoát dùng chung (chung/thoat.js): mã gọi HLS_THOAT.mo(); chỗ bắt đầu đi bộ
  KS.veTrang = () => { if (window.HLS_THOAT && window.HLS_THOAT.mo) return window.HLS_THOAT.mo(); const u = (PACK.ui && PACK.ui.trangChu) || '/'; if (/^https?:/.test(u)) window.open(u, '_blank', 'noopener'); else location.href = u; };
  KS.diBo = [B.NS.x + 20, B.NS.z + 20];
}
