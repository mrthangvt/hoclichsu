// ================================================================== VẠN TƯỜNG 1965 · dàn cảnh V0.2 (12/12/2026: khí tài kho chung, đội tàu theo nguồn, Ontos)
// Kịch bản: KICH_BAN_CLAUDE_CAMERA_14_CANH.md (anh Thắng); voice là đồng hồ (story.moc['Cxx.n'] = giây bắt đầu câu n).
// Vị trí thôn, bãi đổ bộ, bãi đáp, hào, trận địa cối, số tàu, xe, trực thăng, người là TÁI DỰNG MINH HOẠ theo mô tả trong nguồn (sources.json); không phải toạ độ, đội hình đã xác minh.
// Mọi hoạt cảnh là hàm thuần của "giờ thế giới" w = TW(t): phim tua, dừng, xuất đều đúng. Hồi 1 (đoạn mở màn) và cú hồi tưởng C14-02 mượn giờ thế giới của các hồi sau.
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
  const rr = rndS(1965);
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

  // ---------------------------------------------------------------- bầu trời: hè miền Trung (MINH HOẠ)
  Object.assign(SKY, {
    'Sáng hè': { top: '#4f86c0', hor: '#cfe0ea', low: '#9fb1aa', ground: '#6e6a52', fog: 0.00006, el: 42, az: 110, sun: '#fff2dc', si: 2.0, hs: '#c4d6e6', hg: '#5a5440', hi: 1.0, cover: 0.35, cc: '#ffffff', cs: '#9aa7b2', exp: 0.95, size: 260, glow: 0.4 },
    'Trưa hè': { top: '#3f7cc0', hor: '#d6e4ec', low: '#a8b5ac', ground: '#6e6a52', fog: 0.00006, el: 70, az: 160, sun: '#fffaf0', si: 2.3, hs: '#c8d8e6', hg: '#5a5440', hi: 1.05, cover: 0.3, cc: '#ffffff', cs: '#9fabb6', exp: 0.92, size: 220, glow: 0.3 },
    'Rạng đông': { top: '#2c3f68', hor: '#e2a77c', low: '#7f7678', ground: '#4c4840', fog: 0.00007, el: 4, az: 95, sun: '#ffb880', si: 1.2, hs: '#97a2b8', hg: '#3f3b33', hi: 0.7, cover: 0.45, cc: '#f0c8a8', cs: '#5d5a66', exp: 1.0, size: 1400, glow: 1.3 },
    'Hoàng hôn': { top: '#2d3a5c', hor: '#d9906a', low: '#6d6460', ground: '#45413a', fog: 0.00007, el: 4, az: 275, sun: '#ffa66a', si: 1.1, hs: '#8f95a8', hg: '#3d382f', hi: 0.6, cover: 0.5, cc: '#e8b494', cs: '#504c58', exp: 1.0, size: 1400, glow: 1.2 },
    'Đêm': { top: '#0e1830', hor: '#33435f', low: '#1d2433', ground: '#2a2f38', fog: 0.00004, el: 38, az: 200, sun: '#c4d4ff', si: 1.25, hs: '#8292bc', hg: '#33363e', hi: 1.3, cover: 0.3, cc: '#46506a', cs: '#1a1f2c', exp: 1.7, size: 120, glow: 0.05 },
    'Âm u': { top: '#76848e', hor: '#c4c6c0', low: '#8c8c80', ground: '#6a6656', fog: 0.00007, el: 30, az: 150, sun: '#fff0dc', si: 1.4, hs: '#b4bcc2', hg: '#55503f', hi: 1.0, cover: 0.8, cc: '#e7e6e0', cs: '#8a9096', exp: 0.95, size: 500, glow: 0.4 },
  });
  SKYKEYS.length = 0;
  SKYKEYS.push([0, 'Sáng hè', 0.01], [H('C02').t0, 'Sáng hè', 0.01], [H('C04').t0, 'Trưa hè', 0.01], [M('C04', 8), 'Hoàng hôn', 6],
    [H('C05').t0, 'Đêm', 0.01], [M('C05', 11), 'Rạng đông', 6], [H('C06').t0, 'Rạng đông', 0.01], [M('C06', 8), 'Sáng hè', 10], [H('C07').t0, 'Sáng hè', 0.01],
    [H('C08').t0, 'Trưa hè', 0.01], [H('C11').t0, 'Trưa hè', 0.01], [M('C11', 9), 'Hoàng hôn', 8], [H('C12').t0, 'Đêm', 0.01], [M('C12', 11), 'Rạng đông', 8],
    [H('C13').t0, 'Âm u', 0.01], [H('C14').t0, 'Sáng hè', 0.01], [M('C14', 6), 'Rạng đông', 0.01], [M('C14', 7), 'Sáng hè', 0.01]);
  SKYKEYS.sort((a, b) => a[0] - b[0]);
  KS.dem = (t) => { let k = SKYKEYS[0]; for (const x of SKYKEYS) if (t >= x[0]) k = x; return k[1] === 'Đêm'; };

  // ---------------------------------------------------------------- bể đốm sáng / khói dùng chung (cấp mỗi khung)
  const BE = { a: [], b: [], na: 0, nb: 0 };
  const dom = (cong, mau, x, y, z, s, op) => { const L = cong ? BE.a : BE.b, n = cong ? BE.na++ : BE.nb++; let sp = L[n];
    if (!sp) { sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: NHOE_TEX, transparent: true, depthWrite: false, fog: !cong, blending: cong ? THREE.AdditiveBlending : THREE.NormalBlending })); sp.frustumCulled = false; scene.add(sp); L.push(sp); }
    sp.visible = true; sp.material.color.setHex(mau); sp.position.set(x, y, z); sp.scale.setScalar(s); sp.material.opacity = op; return sp; };
  const domXong = () => { for (let i = BE.na; i < BE.a.length; i++) BE.a[i].visible = false; for (let i = BE.nb; i < BE.b.length; i++) BE.b[i].visible = false; BE.na = BE.nb = 0; };
  const DEN = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffa860, 0, 1, 1.6); scene.add(l); return l; }); let nDen = 0;
  const denNo = (p, s, k) => { if (nDen >= DEN.length) return; const l = DEN[nDen++]; l.position.copy(p); l.distance = s * 14; l.intensity = 40 * k; };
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
  const CO_TA = 'co-mtdtgp';   /* cờ Mặt trận Dân tộc Giải phóng miền Nam (Quân Giải phóng 1965) — đổi 'co-qgp' nếu anh muốn thống nhất cờ đỏ sao vàng */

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

  // ================================================================== TẦNG BÁN ĐẢO VẠN TƯỜNG
  const VTX = { lvt: [], m48: [], uh: [], ub: [], a4: [], tau: [], coi: [], sm: null, nguoi: [] };
  KS.VTX = VTX;
  let BAI, AC1, AC2, NH, NY, LA, AT, LT, VTU, LZW, LZR, BIEN, F_BIEN, F_NGANG;
  if (VTG) {
    BAI = PM('bai'); AC1 = PM('ancuong1'); AC2 = PM('ancuong2'); NH = PM('ngochuong'); NY = PM('namyen'); LA = PM('locan'); AT = PM('anthoi'); LT = PM('loctu'); VTU = PM('vantuong'); LZW = PM('lzwhite'); LZR = PM('lzred');
    /* hướng ra biển ở bãi: dò theo mặt nước (từ bãi đi về phía đông tới khi gặp nước) */
    { let best = 0, bd = 1e9; for (let k = 0; k < 36; k++) { const a = k / 36 * 6.28; let d = 0; while (d < 900 && hG(BAI.x + Math.sin(a) * d, BAI.z + Math.cos(a) * d) > tideNow) d += 10; if (d < bd) { bd = d; best = a; } }
      F_BIEN = V3(Math.sin(best), 0, Math.cos(best)); F_NGANG = V3(F_BIEN.z, 0, -F_BIEN.x); BIEN = BAI.clone().addScaledVector(F_BIEN, bd); BIEN.y = tideNow; }
    /* bãi đổ bộ: đẩy mốc tới mép cát (cách mép nước 25 m) */
    BAI = BIEN.clone().addScaledVector(F_BIEN, -25); BAI.y = hG(BAI.x, BAI.z);
    KHONG_CAY.push([LA.x, LA.z, 110], [LZW.x, LZW.z, 90], [LZR.x, LZR.z, 90], [BAI.x, BAI.z, 160], [AC2.x + 21, AC2.z - 29, 22]);
    // ---------- giao thông hào, công sự (MINH HOẠ — hướng hào, chiều dài không theo sơ đồ)
    const vong = (c, r0, n, lech = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = lech + i / n * Math.PI * 1.6, r = r0 * (1 + 0.12 * Math.sin(i * 2.3)); return [c.x + Math.sin(a) * r, c.z + Math.cos(a) * r]; });
    const ngoan = (A, B, n = 9, bien = 18) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, x = A.x + (B.x - A.x) * u, z = A.z + (B.z - A.z) * u, d = Math.hypot(B.x - A.x, B.z - A.z) || 1; const o = (i % 2 ? 1 : -1) * bien * (i > 0 && i < n ? 1 : 0); return [x - (B.z - A.z) / d * o, z + (B.x - A.x) / d * o]; });
    VTX.haoNH = hao(vong(NH, 75, 14, 3.4), 'Ngọc Hương'); VTX.haoNY = hao(vong(NY, 140, 16, 5.6), 'Nam Yên'); VTX.haoAC = hao(vong(AC2, 150, 16, 1.2), 'An Cường');
    VTX.haoLT = hao(ngoan(LT.clone().add(V3(-180, 0, 60)), LT.clone().add(V3(200, 0, -90)), 14, 14), 'Lộc Tự'); VTX.haoLT2 = hao(ngoan(LT.clone().add(V3(-150, 0, -50)), LT.clone().add(V3(160, 0, -190)), 12, 12), 'Lộc Tự');
    VTX.haoNoi = hao(ngoan(NH, AC2, 10, 20)); hao(ngoan(AC2, LT, 10, 22)); hao(ngoan(LT, VTU, 12, 25)); hao(ngoan(NY, NH, 6, 15));
    VTX.haoAC1 = hao(vong(AC1, 120, 12, 4.0), 'An Cường 1');
    VTX.dHQ = [[AT.x - 60, AT.z + 40], [AT.x, AT.z], [AT.x + 120, AT.z + 30], [AC2.x - 40, AC2.z - 30]];   /* đường làng Trung đoàn 1 hành quân về (C03), MINH HOẠ */
    VTX.dRut = [[NY.x + 40, NY.z - 80], [NY.x - 60, NY.z + 40], [NY.x - 260, NY.z + 220], [NY.x - 520, NY.z + 420], [NY.x - 900, NY.z + 650]];   /* đêm 18/8: hướng ra khỏi vòng vây, MINH HOẠ */
    VTX.dTT = [[AT.x, AT.z], [AC2.x - 30, AC2.z], [LT.x, LT.z]];   /* dân công, cáng thương */
    /* 2. không đặt nhà, cây sát hào, sát chỗ máy quay cận */
    for (const h of [VTX.haoNH, VTX.haoNY, VTX.haoAC, VTX.haoLT, VTX.haoLT2, VTX.haoAC1, VTX.haoNoi]) for (let k = 0; k < h.length; k++) KHONG_CAY.push([h[k][0], h[k][1], 14]);
    for (const P of [VTX.dHQ, VTX.dRut, VTX.dTT]) for (let k = 0; k <= 20; k++) { const q = haoDiem(P, k / 20); KHONG_CAY.push([q.x, q.z, 12]); }
    // ---------- xóm làng 1965 (MINH HOẠ): An Cường 1, 2, Nam Yên, An Thới, Lộc Tự, Vạn Tường và các xóm nhỏ
    lang(AC1, 170, 22, 26, 10, 8); lang(AC2, 190, 26, 30, 8, 10); lang(NY, 200, 26, 30, 6, 10); lang(AT, 180, 20, 26, 6, 8); lang(LT, 170, 18, 26, 6, 8); lang(VTU, 260, 40, 40, 10, 14);
    for (const [la, lo, r] of [[15.3090, 108.8460, 160], [15.2750, 108.8420, 180], [15.2990, 108.8390, 150], [15.3260, 108.8720, 170], [15.2700, 108.8620, 160], [15.3120, 108.8700, 150]]) { const c = LL(la, lo, 0); if (trongR(c, 0.92)) lang(c, r, 14, 22, 5, 6); }
    /* dừa dọc bờ cát, cây bụi rải trên gò, cây đơn lẻ trên bờ ruộng */
    for (let i = 0; i < 160; i++) { const s = (i / 160 - 0.5) * 7000, p = BIEN.clone().addScaledVector(F_NGANG, s).addScaledVector(F_BIEN, -(80 + rr() * 260)); if (trongR(p, 0.95) && hG(p.x, p.z) > tideNow + 1.5 && !trongTrong(p.x, p.z)) DS.dua.push([p.x, p.z, rr() * 6, 0.8 + rr() * 0.4]); }
    for (let i = 0; i < 1400; i++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * R * 0.95, x = Math.sin(a) * d, z = Math.cos(a) * d; if (hG(x, z) < tideNow + 1.5 || trongTrong(x, z)) continue; (rr() < 0.7 ? DS.bui : DS.cay).push([x, z, rr() * 6, 0.6 + rr() * 0.7]); }
    // ---------- trận địa cối của ta (sau Nam Yên, hướng bãi đáp Lộc An — MINH HOẠ)
    { const c0 = NY.clone().add(V3(-60, 0, 150)); for (let i = 0; i < 4; i++) { const co = i < 2 ? 60 : 82, x = c0.x + (i % 2) * 22 - 11 + (i >= 2 ? 40 : 0), z = c0.z + Math.floor(i / 2) * 8; const g = VT.coi(co); g.position.set(x, hG(x, z) - 0.06, z); g.rotation.y = huong(g.position, LA); scene.add(g);
        const u = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.35, 5, 16, Math.PI * 1.7).rotateX(-Math.PI / 2), mat(0x6d5338)); u.position.set(x, hG(x, z) + 0.1, z); u.rotation.y = g.rotation.y + 2.4; scene.add(u);
        for (let k = 0; k < 2; k++) { const hd = VT.homDan(); hd.position.set(x - 1.2 + k * 0.6, hG(x, z) - 0.1, z - 1.3); hd.rotation.y = rr(); scene.add(hd); } VTX.coi.push(g); } }
    // ---------- súng máy của ta ở rìa đồi Ngọc Hương (cận C08-03)
    { const p = haoDiem(VTX.haoNH, 0.25); VTX.sm = VT.sungMay(); VTX.sm.position.set(p.x, hG(p.x, p.z) + 0.25, p.z); VTX.sm.rotation.y = huong(VTX.sm.position, LA); scene.add(VTX.sm);
      for (let k = 0; k < 10; k++) { const v = VT.vatDung('bandan'); v.position.set(p.x + 0.3 + rr() * 0.6, hG(p.x, p.z) + 0.2, p.z + rr() * 0.6); v.rotation.y = rr() * 6; v.scale.setScalar(0.5); scene.add(v); } }
    // ---------- vật dụng bộ đội ta ở bờ hào An Cường (C03-03), dấu tích sau trận (C13-02)
    { const p = haoDiem(VTX.haoAC, 0.4), y = hG(p.x, p.z) + 0.3; VTX.vd = new THREE.Group(); VTX.vd.position.set(p.x, y, p.z); VTX.vd.rotation.y = p.yaw; scene.add(VTX.vd);
      [['bidong', 0.4, 0.2], ['xeng', -0.5, 0.1], ['tuithuoc', 0.1, 0.5], ['mu', 1.1, -0.2], ['radio', -1.2, 0.4], ['bandan', 0.7, 0.6]].forEach(([k, x, z]) => { const m = VT.vatDung(k); m.position.set(x, 0, z); m.rotation.y = x * 2; VTX.vd.add(m); }); }
    // ---------- hạm đội ngoài khơi (MINH HOẠ: số tàu, chỗ neo; khoảng cách tới bờ thu ngắn để thấy trên sa bàn)
    const kc = (d, s) => BIEN.clone().addScaledVector(F_BIEN, d).addScaledVector(F_NGANG, s);
    const datTau = (o, p, yaw) => { o.position.set(p.x, tideNow, p.z); o.rotation.y = yaw; scene.add(o); VTX.tau.push(o); return o; };
    /* tàu theo nguồn (U.S. Marines in Vietnam 1965): pháo hạm ngày 18/8 là khu trục Orleck (DD-886) và tuần dương Galveston (CLG-3, kho chưa có mẫu — chưa đặt);
       nhóm đổ bộ: Bayfield (APA-33), Cabildo (LSD-16, kho chưa có), Vernon County (LST-1161, dựng bằng mã). Chỗ neo MINH HOẠ */
    VTX.dd = [datTau(VT.khuTruc('886'), kc(1900, -900), Math.atan2(F_NGANG.x, F_NGANG.z))];
    VTX.lst = [datTau(VT.lst('1161'), kc(1250, -250), Math.atan2(-F_BIEN.x, -F_BIEN.z)), datTau(VT.bayfield('33'), kc(1700, 700), Math.atan2(-F_BIEN.x, -F_BIEN.z))];
    for (const o of VTX.tau) if (!trongR(o.position, 0.97)) { const k = (R * 0.94) / Math.hypot(o.position.x, o.position.z); o.position.x *= k; o.position.z *= k; }
    { const c = taoCo('co-my', 3.2, 6); VTX.lst[0].add(c); c.position.set(0, 21, -47); c.rotation.y = Math.PI / 2; c.scale.setScalar(1); }
    // ---------- xe lội nước LVTP-5 (8 chiếc, 2 đợt) đi từ tàu đổ bộ vào bãi An Cường, rồi tiến vào An Cường
    const W_DB = M('C06', 6) + 1.5;                                                       /* chạm bãi: câu "Cửa đổ bộ mở xuống" */
    for (let i = 0; i < 8; i++) { const o = VT.lvt('' + (21 + i)); o.visible = false; scene.add(o); const s = (i % 4 - 1.5) * 38 + (i >= 4 ? 19 : 0), sau = i >= 4 ? 70 : 0;
      const A = kc(1150 + sau, s * 2.2), B = kc(-8 - sau * 0.2, s), C_ = BAI.clone().addScaledVector(F_BIEN, -60 - sau * 0.3).addScaledVector(F_NGANG, s * 0.8);
      const D = AC1.clone().add(V3((i % 4 - 1.5) * 26, 0, (i >= 4 ? 40 : -10))), E = AC2.clone().add(V3((i % 4 - 1.5) * 30 + 60, 0, (i >= 4 ? 60 : 0)));
      const w0 = W_DB + (i >= 4 ? 9 : 0) - A.distanceTo(B) / 7.5;
      const L = [[w0, A], [W_DB + (i >= 4 ? 9 : 0), B], [W_DB + 14 + (i >= 4 ? 9 : 0), C_], [M('C09', 1), C_], [M('C09', 4) + 4, D], [M('C10', 0), D], [H('C11').t0 + 20, E]];
      VTX.lvt.push({ o, L, i, d0: 0 }); }
    // ---------- xe tăng M48A3 (mẫu kho anh Thắng): 3 chiếc lên bãi sau đợt LVT, vào An Cường, Lộc Tự; 2 chiếc bị đánh hỏng ở Lộc Tự (hồ sơ di tích: hai xác xe tăng)
    const LTD = [LT.clone().add(V3(-260, 0, 120)), LT.clone().add(V3(-80, 0, 40)), LT.clone().add(V3(60, 0, -30))];
    VTX.m48D = [0, 1, 2].map((i) => { const A = BAI.clone().addScaledVector(F_NGANG, -60 + i * 30).addScaledVector(F_BIEN, -40), B = AC1.clone().add(V3(-40 + i * 25, 0, -60)), C_ = AC2.clone().add(V3(20 + i * 20, 0, -90));
      const D = LTD[0].clone().add(V3(i * -28, 0, i * 30)), E = LTD[1].clone().add(V3(i * -12, 0, i * 9));
      const hong = i < 2 ? M('C10', 2) + 3 + i * 6 : 1e9;
      return { L: [[M('C06', 7) + 6, A], [M('C09', 2), A], [M('C09', 6), B], [M('C10', 0) - 4, C_], [M('C10', 1) + 2, D], [hong, E]], hong, i }; });
    // ---------- pháo tự hành chống tăng M50A1 Ontos (2 chiếc, đi sau đoàn M48A3 — TQLC 1965 có trung đội Ontos đi cùng; số xe, đường đi MINH HOẠ)
    VTX.ontosD = [0, 1].map((j) => ({ L: VTX.m48D[2].L.map(([w, P]) => [w + 7 + j * 5, P.clone().addScaledVector(F_NGANG, -18 - j * 12).addScaledVector(F_BIEN, -10 - j * 8)]), hong: 1e9, i: 3 + j }));
    VTX.ontos = VTX.ontosD.map((D) => { const o = VT.ontos(); o.visible = false; scene.add(o); return { o, D }; });
    // ---------- khu di tích Lộc Tự hôm nay (C10-06, C13-06, C14-04): nền, bia, hàng rào thấp — MINH HOẠ
    { const g = new THREE.Group(), p = LTD[1].clone().add(V3(-6, 0, 4)); KHONG_CAY.push([p.x, p.z, 40]); g.position.set(p.x, hG(p.x, p.z), p.z); scene.add(g);
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 0.25, 32).translate(0, 0.05, 0), mat(0x8a8272)));
      g.add(new THREE.Mesh(VT.gop([[VT.hop(3.2, 4.2, 0.8).translate(0, 2.4, -13), 0x8f8a80], [VT.hop(4.2, 0.4, 1.4).translate(0, 0.2, -13), 0x77736a]]), VT.vc));
      for (let k = 0; k < 40; k++) { const a = k / 40 * 6.28; const b = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.7, 0.15).translate(0, 0.35, 0), mat(0x5b5b58)); b.position.set(Math.sin(a) * 15.6, 0.1, Math.cos(a) * 15.6); g.add(b); }
      const bia = VT.chu('DI TÍCH CHIẾN THẮNG VẠN TƯỜNG', 3.0, 0.5, '#f5e6b0', '#5a1e14', 0.45); bia.position.set(0, 3.6, -12.58); g.add(bia);
      g.visible = false; VTX.diTich = g; }
    // ---------- trận địa pháo 105 mm Mỹ (C11-02, vị trí MINH HOẠ — thực tế các khẩu đội chi viện bắn từ Chu Lai và các trận địa phía bắc)
    VTX.p105c = LZR.clone().add(V3(-120, 0, -160)); lenDat(VTX.p105c);
    // ---------- máy bay: UH-34D (đợt đổ quân, tiếp tế), UH-1B hộ tống, A-4
    const vaoTu = V3(-0.8, 0, -0.6).normalize();                                          /* hướng tới từ Chu Lai (tây bắc) */
    const doan = (LZ, n, wDap, o = {}) => { const L = []; for (let j = 0; j < n; j++) { const a = (j / n) * Math.PI * 2 + (o.lech || 0), r = n > 1 ? (o.r || 34) : 0, P = LZ.clone().add(V3(Math.sin(a) * r, 0, Math.cos(a) * r)); P.y = hG(P.x, P.z);
        L.push({ P, wDap: wDap + j * (o.cach ?? 1.6), dung: o.dung || 18, yaw: Math.atan2(-vaoTu.x, -vaoTu.z) + (j % 2 ? 0.2 : -0.2), so: 'YL-' + (10 + L.length + (o.so || 0)) }); } return L; };
    const D_UH = [...doan(LA, 6, M('C06', 8) + 3), ...doan(LZW, 4, M('C06', 8) + 5, { so: 20 }), ...doan(LZR, 4, M('C06', 8) + 7, { so: 30 }),
      ...doan(LA.clone().add(V3(40, 0, -60)), 3, H('C07').t0 + 4, { so: 40, lech: 1 }), ...doan(LA.clone().add(V3(-60, 0, 90)), 3, M('C11', 2) + 2.5, { so: 50, dung: 16 })];
    VTX.dUH = D_UH; VTX.vaoTu = vaoTu;
    for (let k = 0; k < D_UH.length; k++) { const o = VT.uh34(D_UH[k].so); o.visible = false; scene.add(o); VTX.uh.push(o); }
    VTX.a4D = [{ w: M('C06', 3) - 1.5, a: NH.clone().add(V3(-2600, 260, 1500)), b: NH.clone().add(V3(2600, 300, -1200)), bom: [NH.clone().add(V3(-120, 0, 160)), NH.clone().add(V3(-160, 0, 220))] },
      { w: M('C06', 3), a: NY.clone().add(V3(-2600, 300, 1800)), b: NY.clone().add(V3(2600, 320, -1300)), bom: [NY.clone().add(V3(-260, 0, 220)), NY.clone().add(V3(-200, 0, 300))] },
      { w: M('C09', 7), a: AC2.clone().add(V3(-2400, 280, 2000)), b: AC2.clone().add(V3(2600, 330, -1600)), bom: [AC2.clone().add(V3(-260, 0, -260))] },
      { w: M('C11', 4), a: NH.clone().add(V3(-2400, 280, -1600)), b: NH.clone().add(V3(2600, 330, 1500)), bom: [NH.clone().add(V3(-220, 0, -180)), LT.clone().add(V3(-320, 0, 220))] }];
    for (const D of VTX.a4D) for (let j = 0; j < 2; j++) { const o = VT.a4(); o.visible = false; scene.add(o); VTX.a4.push({ o, D, j }); }
    for (const D of VTX.a4D) D.bom.forEach((p, k) => { p.y = hG(p.x, p.z); no(D.w + 4.5 + k * 0.4, p, 16); no(D.w + 4.8 + k * 0.4, p.clone().add(V3(30, 0, 20)), 12); });
    // pháo hạm: hai tàu khu trục bắn chi viện (C06 câu 2–4, C09 câu 7, C11 câu 4); đạn nổ trên gò, trước bãi đổ bộ — không bắn vào xóm làng (kịch bản C06-01)
    const MT_PH = [NH.clone().add(V3(-200, 0, 260)), NY.clone().add(V3(-300, 0, 260)), BAI.clone().addScaledVector(F_BIEN, -420).addScaledVector(F_NGANG, 260), LZW.clone().add(V3(-260, 0, -80)), NH.clone().add(V3(-260, 0, -60))];
    for (const p of MT_PH) { lenDat(p); p.y = hG(p.x, p.z); }
    VTX.ban = [];
    const loat = (w0, w1, nhip) => { for (let w = w0, k = 0; w < w1; w += nhip, k++) { const d = k % VTX.dd.length, P = MT_PH[(k * 3) % MT_PH.length].clone().add(V3((bam(k, 1, 2) - 0.5) * 120, 0, (bam(k, 2, 3) - 0.5) * 120)); P.y = hG(P.x, P.z);
      VTX.ban.push({ w, d, i: k % 4, P }); no(w + 2.2, P, 14); } };
    loat(M('C06', 2) - 0.6, M('C06', 5) - 1, 0.9); loat(M('C09', 7) - 0.5, M('C09', 9), 1.3); loat(M('C11', 4), M('C11', 5) + 2, 1.4); loat(M('C01', 1) + 13 - 5, M('C01', 1) + 13 + 6, 0.7);
    // cối của ta bắn vào bãi đáp Lộc An (C07 câu 1–9): nổ quanh đội hình Mỹ
    VTX.coiBan = [];
    for (let w = M('C07', 1) + 1, k = 0; w < H('C07').t1 + 10; w += 1.1, k++) { const g = VTX.coi[k % 4], P = LA.clone().add(V3((bam(k, 5, 1) - 0.5) * 140, 0, (bam(k, 6, 2) - 0.5) * 140)); P.y = hG(P.x, P.z); VTX.coiBan.push({ w, g }); no(w + 6, P, 7); }
    // nổ rải rác giao tranh cả ngày (C08, C10, C11) — pháo binh, cối hai bên, MINH HOẠ
    for (let w = H('C08').t0, k = 0; w < H('C11').t1; w += 2.3, k++) { const C_ = [NH, NY, AC2, LT, AT][k % 5], P = C_.clone().add(V3((bam(k, 7, 1) - 0.5) * 360, 0, (bam(k, 8, 2) - 0.5) * 360)); P.y = hG(P.x, P.z); if (Math.hypot(P.x - C_.x, P.z - C_.z) < 60) continue; no(w, P, 9 + bam(k, 9, 3) * 6); }
    // cột khói cháy sau trận (C11 cuối, C12, C13)
    VTX.khoi = [NH.clone().add(V3(-140, 0, 120)), NY.clone().add(V3(80, 0, -60)), AC2.clone().add(V3(-60, 0, 40)), LT.clone().add(V3(-90, 0, 60)), LTD[0].clone(), LTD[1].clone()].map((p) => { p.y = hG(p.x, p.z); return p; });
    // ---------- máy vô tuyến, đèn gác của lính Mỹ ở bãi đáp (C08-05, C12-05)
    { const rd = VT.vatDung('radio'); rd.position.set(LA.x + 0.8, hG(LA.x + 0.8, LA.z + 0.5), LA.z + 0.5); rd.rotation.y = 0.6; scene.add(rd); VTX.radio = rd; }
    // ---------- cờ ta ở sở chỉ huy trong thôn Vạn Tường (ẩn trong xóm), cờ Mỹ ở bãi biển sau khi chiếm bãi
    VTX.coTa = taoCo(CO_TA, 1.4, 4.2); VTX.coTa.position.copy(VTU.clone().add(V3(20, 0, 30))).setY(hG(VTU.x + 20, VTU.z + 30));
    VTX.coMy = taoCo('co-my', 1.6, 4.2); { const p = BAI.clone().addScaledVector(F_BIEN, -50); VTX.coMy.position.set(p.x, hG(p.x, p.z), p.z); }
    // ---------- 105 mm (mẫu gói Khe Sanh), M48A3, UH-1B (mẫu kho; data/may-bay/uh1h.glb → khi-tai/uh1b.glb qua KHO_KT) — tải sau
    glbLoad('data/xe/m48a3.glb').then((g) => { VTX.m48 = VTX.m48D.map((D) => { const o = g.scene.clone(true); o.visible = false; scene.add(o); const N = {}; o.traverse((c) => { if (c.name) N[c.name] = c; if (c.isMesh) c.frustumCulled = false; });
        const x = []; o.traverse((c) => { if (c.morphTargetDictionary && /xich/.test(c.name + (c.parent ? c.parent.name : ''))) x.push(c); }); return { o, N, xich: x, D }; }); napSan(VTX.m48[0].o); }).catch((e) => console.warn('M48A3', e));
    glbLoad('data/may-bay/uh1h.glb').then((g) => { VTX.ub = [0, 1].map(() => { const o = g.scene.clone(true); o.visible = false; scene.add(o); const N = {}; o.traverse((c) => { if (c.name) N[c.name] = c; }); return { o, N }; }); napSan(VTX.ub[0].o); }).catch((e) => console.warn('UH-1', e));
    glbLoad('data/phao/m2a1-105mm.glb').then((g) => { VTX.p105 = [0, 1, 2].map((i) => { const o = g.scene.clone(true), x = VTX.p105c.x + (i - 1) * 22, z = VTX.p105c.z + (i % 2) * 10; o.position.set(x, hG(x, z), z); o.rotation.y = huong(o.position, NH); scene.add(o); return o; }); napSan(VTX.p105[0]); }).catch((e) => console.warn('105', e));
    /* V0.2: dọn nhà, tre, cây dọc đường xe trên cạn (LVT, M48, Ontos) — xe không đi xuyên nhà */
    { const Z = []; for (const Lc of [...VTX.m48D, ...VTX.ontosD, ...VTX.lvt].map((D) => D.L)) for (let k = 1; k < Lc.length; k++) { const a = Lc[k - 1][1], b = Lc[k][1], n = Math.max(1, Math.ceil(a.distanceTo(b) / 8));
        for (let j = 0; j <= n; j++) { const p = a.clone().lerp(b, j / n); if (hG(p.x, p.z) > tideNow) Z.push([p.x, p.z]); } }
      const xa = (e) => Z.every(([a, b]) => (e[0] - a) ** 2 + (e[1] - b) ** 2 > 110); for (const k of ['nha', 'tre', 'dua', 'cay']) if (DS[k]) DS[k] = DS[k].filter(xa); }
    // xếp cây sau cùng (đã biết chỗ trống)
    datHL(VT.nhaTranh, DS.nha); datHL(VT.tre, DS.tre); datHL(VT.dua, DS.dua); datHL(VT.cay, DS.cay); datHL(VT.bui, DS.bui);
  }

  // ================================================================== TẦNG VÙNG (Chu Lai – Vạn Tường – biển)
  const VG = { uh: [], lvt: [], tau: [], xe: [] };
  let CL = null, CLA = null, CLB = null, RW_F = null, RW_R = null, VTV = null, BIENV = null;
  if (!VTG) {
    CL = PM('chulai'); VTV = PM('vantuong');
    /* sân bay Chu Lai 1965: đường băng SATS (tấm nhôm) ~1,2 km — đặt giữa đường băng 14/32 hôm nay (OSM), MINH HOẠ */
    const a = LL(15.4156, 108.6958, 0), b = LL(15.3963, 108.7160, 0); RW_F = b.clone().sub(a).normalize(); RW_R = V3(RW_F.z, 0, -RW_F.x); const m = a.clone().lerp(b, 0.42);
    CLA = m.clone().addScaledVector(RW_F, -600); CLB = m.clone().addScaledVector(RW_F, 600); CL = m; CL.y = hG(m.x, m.z);
    dai([[CLA.x, CLA.z], [CLB.x, CLB.z]], 22, 0x8d9290, 0.12); dai([[CLA.x + RW_R.x * 70, CLA.z + RW_R.z * 70], [CLB.x + RW_R.x * 70, CLB.z + RW_R.z * 70]], 40, 0x7c7a6a, 0.1);
    /* trực thăng đỗ thành hàng (sân đỗ phía tây đường băng), lều, xe tải, bàn bản đồ */
    for (let i = 0; i < 12; i++) { const o = VT.uh34('YL-' + (10 + i)), p = CL.clone().addScaledVector(RW_F, -330 + i * 55).addScaledVector(RW_R, 70); o.position.set(p.x, hG(p.x, p.z), p.z); o.rotation.y = Math.atan2(-RW_R.x, -RW_R.z); scene.add(o); VG.uh.push(o); }
    for (let i = 0; i < 8; i++) { const l = VT.leu(10, 7), p = CL.clone().addScaledVector(RW_F, -300 + i * 70).addScaledVector(RW_R, 190 + (i % 2) * 18); l.position.set(p.x, hG(p.x, p.z), p.z); l.rotation.y = Math.atan2(RW_F.x, RW_F.z); scene.add(l); }
    VG.ban = (() => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 300; const c = cv.getContext('2d'); c.fillStyle = '#d9cfa8'; c.fillRect(0, 0, 512, 300); c.fillStyle = '#9ec0cf'; c.beginPath(); c.moveTo(512, 0); c.lineTo(330, 0); c.bezierCurveTo(360, 120, 300, 200, 280, 300); c.lineTo(512, 300); c.fill();
      c.strokeStyle = '#6b5a3a'; c.lineWidth = 1; for (let i = 0; i < 512; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 300); c.stroke(); } for (let j = 0; j < 300; j += 32) { c.beginPath(); c.moveTo(0, j); c.lineTo(512, j); c.stroke(); }
      c.fillStyle = '#2a4a1a'; for (const [x, y] of [[230, 160], [200, 190], [250, 210], [180, 140]]) { c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); } c.strokeStyle = '#1f3fa0'; c.lineWidth = 4; c.beginPath(); c.moveTo(420, 190); c.lineTo(300, 190); c.stroke();
      c.strokeStyle = '#b02020'; c.beginPath(); c.moveTo(60, 40); c.lineTo(190, 150); c.stroke(); c.fillStyle = '#222'; c.font = 'bold 16px Arial'; c.fillText('VAN TUONG', 170, 120); c.fillText('GREEN', 360, 215);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    { const p = CL.clone().addScaledVector(RW_F, 100).addScaledVector(RW_R, 230); VG.banP = p;       const bn = VT.ban(VG.ban); bn.position.set(p.x, hG(p.x, p.z), p.z); bn.rotation.y = Math.atan2(RW_F.x, RW_F.z); scene.add(bn); VG.banO = bn; const c = taoCo('co-my', 1.6, 5); c.position.set(p.x + 8, hG(p.x + 8, p.z + 6), p.z + 6); }
    /* LVT, M48 tập kết trên bờ biển Chu Lai (C04-05) */
    const BC = PM('baichulai'); lenDat(BC, 2500); VG.bc = BC;
    for (let i = 0; i < 6; i++) { const o = VT.lvt('' + (11 + i)), p = BC.clone().add(V3(-40 + i * 15, 0, -30 - (i % 2) * 6)); lenDat(p, 1500); o.position.set(p.x, hG(p.x, p.z), p.z); o.rotation.y = 0.6; scene.add(o); VG.lvt.push(o); }
    glbLoad('data/xe/m48a3.glb').then((g) => { VG.m48 = [0, 1].map((i) => { const o = g.scene.clone(true), p = VG.bc.clone().add(V3(-40 + i * 16, 0, -70)); lenDat(p, 1500); o.position.set(p.x, hG(p.x, p.z), p.z); o.rotation.y = 0.6; scene.add(o); return o; }); }).catch(() => {});
    VG.ontos = [0, 1].map((i) => { const o = VT.ontos(), p = VG.bc.clone().add(V3(-12 + i * 10, 0, -82)); lenDat(p, 1500); o.position.set(p.x, hG(p.x, p.z), p.z); o.rotation.y = 0.6; scene.add(o); return o; });
    glbLoad('data/xe/xe-tai.glb').then((g) => { VG.xe = [0, 1, 2].map((i) => { const o = g.scene.clone(true); o.visible = false; scene.add(o); return o; }); }).catch(() => {});
    /* hạm đội ngoài khơi Vạn Tường (C05: đêm 17/8 tập kết) và tàu đổ bộ minh hoạ ngoài khơi Chu Lai (C02-02) */
    let best = 0, bd = 1e9; for (let k = 0; k < 36; k++) { const a = k / 36 * 6.28; let d = 0; while (d < 6000 && hG(VTV.x + Math.sin(a) * d, VTV.z + Math.cos(a) * d) > tideNow) d += 30; if (d < bd) { bd = d; best = a; } }
    const FB = V3(Math.sin(best), 0, Math.cos(best)), FN = V3(FB.z, 0, -FB.x); BIENV = VTV.clone().addScaledVector(FB, bd); VG.FB = FB; VG.FN = FN;
    const tau = (o, p, yaw) => { o.position.set(p.x, tideNow, p.z); o.rotation.y = yaw; scene.add(o); VG.tau.push(o); return o; };
    /* [0] Orleck DD-886, [1] Vernon County LST-1161, [2] Bayfield APA-33 (theo nguồn; chỗ neo MINH HOẠ) */
    VG.ham = [tau(VT.khuTruc('886'), BIENV.clone().addScaledVector(FB, 3200).addScaledVector(FN, -1500), Math.atan2(FN.x, FN.z)),
      tau(VT.lst('1161'), BIENV.clone().addScaledVector(FB, 2400), Math.atan2(-FB.x, -FB.z)), tau(VT.bayfield('33'), BIENV.clone().addScaledVector(FB, 2900).addScaledVector(FN, 900), Math.atan2(-FB.x, -FB.z))];
    for (const o of VG.ham) if (!trongR(o.position, 0.96)) { const k = (R * 0.94) / Math.hypot(o.position.x, o.position.z); o.position.x *= k; o.position.z *= k; }
    /* xuồng LCVP hạ từ giàn Welin của Bayfield (điểm diem_ha_xuong_1…4 của mẫu kho), nằm sát mạn tàu */
    VG.ham[2].updateMatrixWorld(true);
    VG.lcvp = [0, 1, 2].map((i) => { const o = VT.lcvp(), L = VG.ham[2], q = VT.diemHaXuong(L, i), ra = L.localToWorld(V3(i === 2 ? -1 : 1, 0, 0)).sub(L.position).setY(0).normalize();
      const p = q.addScaledVector(ra, 4.5); o.position.set(p.x, tideNow, p.z); o.rotation.y = L.rotation.y; scene.add(o); return o; });
    VG.tauCL = [0, 1].map((i) => { const B = PM('baichulai'); const o = VT.lst(''); o.position.set(B.x + 900 + i * 500, tideNow, B.z - 1100 - i * 300); o.rotation.y = 3.6; if (!trongR(o.position)) o.visible = false; scene.add(o); return o; });
    { const c = taoCo('co-my', 3.2, 6); VG.ham[1].add(c); c.position.set(0, 21, -47); }
    /* tổ quan sát của ta trên đồi cát ven biển (C05-05, MINH HOẠ) */
    VG.quanSat = BIENV.clone().addScaledVector(FB, -260); lenDat(VG.quanSat); VG.quanSat.y = hG(VG.quanSat.x, VG.quanSat.z);
    { const q = VG.quanSat, L = []; for (let k = -6; k <= 6; k++) { const p = q.clone().addScaledVector(FN, k * 2.5); L.push([p.x, p.z]); } dai(L, 1.1, 0x3b2e20, 0.05); }
    /* làng ven biển Vạn Tường (C02-05) */
    lang(VTV, 260, 40, 40, 12, 14); lang(VTV.clone().add(V3(-700, 0, 600)), 200, 22, 28, 6, 8); lang(VTV.clone().add(V3(500, 0, 900)), 200, 22, 28, 8, 8);
    for (let i = 0; i < 2500; i++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * R * 0.95, x = Math.sin(a) * d, z = Math.cos(a) * d; if (hG(x, z) < tideNow + 1.5) continue; if (Math.hypot(x - CL.x, z - CL.z) < 700) continue; (rr() < 0.6 ? DS.bui : DS.cay).push([x, z, rr() * 6, 1 + rr()]); }
    datHL(VT.nhaTranh, DS.nha); datHL(VT.tre, DS.tre); datHL(VT.dua, DS.dua); datHL(VT.cay, DS.cay, 1.4); datHL(VT.bui, DS.bui, 1.6);
  }

  // ================================================================== VỊ TRÍ THEO GIỜ THẾ GIỚI
  const theoLich = (L, w) => { if (w <= L[0][0]) return { p: L[0][1].clone(), f: L[1][1].clone().sub(L[0][1]).setY(0).normalize(), d: 0, chay: false, dau: w < L[0][0] };
    let d = 0; for (let i = 1; i < L.length; i++) { const [wa, A] = L[i - 1], [wb, B] = L[i], dd = A.distanceTo(B);
      if (w < wb) { const u = clamp((w - wa) / Math.max(1e-3, wb - wa), 0, 1), e = u; const p = A.clone().lerp(B, e); const f = dd > 0.5 ? B.clone().sub(A).setY(0).normalize() : null; return { p, f, d: d + dd * e, chay: dd > 0.5 }; }
      d += dd; }
    const n = L.length; let f = null; for (let i = n - 1; i > 0 && !f; i--) if (L[i][1].distanceTo(L[i - 1][1]) > 0.5) f = L[i][1].clone().sub(L[i - 1][1]).setY(0).normalize(); return { p: L[n - 1][1].clone(), f, d, chay: false }; };
  const lvtViTri = (X, w) => { const r = theoLich(X.L, w); const f = r.f || V3(0, 0, 1); const p = r.p; const nuoc = hG(p.x, p.z) < tideNow + 0.1; p.y = nuoc ? tideNow - 0.9 + Math.sin(w * 1.6 + X.i) * 0.08 : hG(p.x, p.z); return { p, f, d: r.d, nuoc, chay: r.chay }; };
  /* trực thăng: tới từ tây bắc (cao 220 m) → hạ cánh → đứng (cửa mở, lính xuống) → cất cánh bay ngược về */
  const uhViTri = (D, w) => { const vz = VTX.vaoTu, tA = D.wDap - 26, tC = D.wDap + D.dung, tD = tC + 28; if (w < tA - 1 || w > tD) return null;
    const cao = 220, A = D.P.clone().addScaledVector(vz, 4200).setY(D.P.y + cao), Bq = D.P.clone().addScaledVector(vz, 380).setY(D.P.y + 60), P = D.P.clone().setY(D.P.y + 0.05);
    let p, f = vz.clone().negate(), nghieng = 0, v = 1, mo = 0;
    if (w < D.wDap - 6) { const u = clamp((w - tA) / (D.wDap - 6 - tA), 0, 1); p = A.clone().lerp(Bq, u); p.y = A.y + (Bq.y - A.y) * u * u; nghieng = 0.12; }
    else if (w < D.wDap) { const u = sstep(D.wDap - 6, D.wDap, w); p = Bq.clone().lerp(P, u); nghieng = -0.18 * (1 - u); }
    else if (w < tC) { p = P.clone(); mo = clamp((w - D.wDap - 0.5) / 1.5, 0, 1) * (1 - clamp((w - tC + 2.5) / 1.5, 0, 1)); }
    else { const u = clamp((w - tC) / (tD - tC), 0, 1); p = P.clone().lerp(A.clone().addScaledVector(VTX.vaoTu.clone().negate().applyAxisAngle(V3(0, 1, 0), 1.2), 900), u * u); p.y = P.y + 300 * u * u + 8 * sstep(0, 0.1, u); f = VTX.vaoTu.clone().applyAxisAngle(V3(0, 1, 0), 0.0); nghieng = 0.15 * sstep(0, 0.2, u); }
    return { p, f, nghieng, v, mo, yaw: Math.atan2(f.x, f.z) }; };
  const m48ViTri = (D, w) => { const r = theoLich(D.L, w); if (w < D.L[0][0]) return null; const p = r.p; p.y = hG(p.x, p.z); return { p, f: r.f || V3(0, 0, 1), d: r.d, chay: r.chay, hong: w >= D.hong }; };

  // ================================================================== NGƯỜI (đám đông .nvz)
  const ph = (i) => (i * 0.618) % 1;
  const HA = 0.95;                                                                            /* hạ người trong hào */
  /* lính Mỹ xuống từ trực thăng: chạy ra vòng ngoài 25–40 m rồi quỳ / nằm bắn */
  const linhUH = (D, w, j0) => { if (w < D.wDap + 1 || !ganMay(D.P.x, D.P.z, 900)) return; const n = 8, tChay = 7;
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + D.yaw, k = clamp((w - D.wDap - 1 - i * 0.6) / tChay, 0, 1); if (w < D.wDap + 1 + i * 0.6) continue;
      const r0 = 2.5, r1 = 26 + (i % 3) * 7, x = D.P.x + Math.sin(a) * (r0 + (r1 - r0) * k), z = D.P.z + Math.cos(a) * (r0 + (r1 - r0) * k);
      const c = k < 1 ? 'chay' : (i % 3 === 0 ? 'namban' : i % 3 === 1 ? 'quy' : 'ban'); dongDat('my', c, w, ph(i + j0), x, hG(x, z), z, k < 1 ? a : a + (i % 2 ? 0.3 : -0.3), 1, j0 + i); } };
  /* nhóm đứng / nấp theo danh sách tương đối: [dx, dz, clip, yaw] */
  const nhom = (ten, c, L, w, y0 = 0, xoay = 0, j0 = 0) => { const cr = Math.cos(xoay), sr = Math.sin(xoay);
    L.forEach(([dx, dz, clip, yaw = 0], i) => { const x = c.x + dx * cr + dz * sr, z = c.z - dx * sr + dz * cr; dongDat(ten, clip, w, ph(i + j0), x, hG(x, z) + y0, z, yaw + xoay, 1, j0 + i); }); };
  /* bộ đội trong hào: dọc hào P từ k0 tới k1, n người, động tác theo pha */
  const duongDai = (P) => { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; };
  /* bộ đội trong hào: nc cụm đều dọc hào (k0…k1), mỗi cụm đứng cách nhau ~3 m — cụm c có tâm ở k0 + (k1 − k0)(c + 0,5)/nc (máy quay cumCam dùng cùng công thức) */
  const trongHao = (P, k0, k1, n, w, clips, nhin, j0 = 0, ten = 'qgp', nc = 3) => { const L = duongDai(P), per = Math.ceil(n / nc);
    for (let i = 0; i < n; i++) { const c = i % nc, j = Math.floor(i / nc), q = haoDiem(P, k0 + (k1 - k0) * (c + 0.5) / nc + (j - (per - 1) / 2) * 3.2 / L); if (!ganMay(q.x, q.z, 700)) continue;
      const cl = clips[(i + Math.floor(w / 6 + i * 0.37)) % clips.length]; const yaw = nhin ? Math.atan2(nhin.x - q.x, nhin.z - q.z) + (bam(i, 3, 1) - 0.5) * 0.5 : q.yaw;
      dongDat(ten, cl, w, ph(i + j0), q.x, hG(q.x, q.z) - (cl === 'nup' || cl === 'ngoi' ? 0.55 : HA), q.z, yaw, 1, j0 + i); } };
  const dauDoan = (P, w, w0, v, lui = 0) => { const L = duongDai(P), s_ = clamp((w - w0) * v - lui, 0, L); return haoDiem(P, s_ / L); };
  const diTheoDuong = (ten, P, w, w0, v, n, gian, clip, j0 = 0, lech = 1.2) => { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    for (let i = 0; i < n; i++) { const s = (w - w0) * v - i * gian; if (s < 0 || s > L) continue; const q = haoDiem(P, s / L), o = (i % 2 ? 1 : -1) * lech * 0.5;
      const x = q.x + Math.cos(q.yaw) * o, z = q.z - Math.sin(q.yaw) * o; if (!ganMay(x, z, 600)) continue; dongDat(ten, clip, w, ph(i + j0), x, hG(x, z), z, q.yaw, 1, j0 + i); } };
  if (VTG) DAM.push((t) => { const w = TW(t), id = sceneAt(t).id, sh = shotAt(t).id;
    const toi = KS.dem(t);
    // C03: Trung đoàn 1 hành quân về Vạn Tường (đường làng từ tây sang), nghỉ quân, đào hào, dân tải lương thực
    if (id === 'C03' || id === 'C05' || id === 'C02') {
      const DUONG = VTX.dHQ;
      if (id === 'C03') diTheoDuong('qgp', DUONG, w, H('C03').t0, 1.15, 40, 2.4, 'di', 0, 1.3);
      if (id === 'C03') { nhom('qgp', AC2.clone().add(V3(-30, 0, 40)), [[0, 0, 'ngoi', 1], [2, 1, 'ngoi', 2], [-2, 2, 'ngoi', 0.5], [3, -2, 'dung', 3], [-1, -3, 'ngoi', 2.2], [5, 2, 'quansat', 1.5]], w, 0, 0, 60);
        trongHao(VTX.haoAC, 0.3, 0.55, 10, w, ['nhat', 'tha', 'vuon', 'nhat'], null, 70, 'kt');   /* đào, đắp hào (động tác cúi nhặt, thả — MINH HOẠ) */
        diTheoDuong('dan', [[AC1.x, AC1.z], [AC2.x - 20, AC2.z + 10]], w, H('C03').t0 + 20, 1.0, 10, 4, 'di', 90, 1.0); }
      if (id === 'C05') { trongHao(VTX.haoAC1, 0.2, 0.6, 8, w, ['quansat', 'ngam', 'nup'], BIEN, 120); trongHao(VTX.haoAC, 0.6, 0.9, 6, w, ['nup', 'quansat'], BIEN, 140); } }
    // C01 (mượn giờ C06–C10) + C06–C11: hai bên giao tranh
    if (w >= M('C06', 7) - 2 && w < H('C12').t0 - 4) {
      for (const [j, D] of VTX.dUH.entries()) if (w > D.wDap && w < H('C12').t0 - 4) linhUH(D, Math.min(w, D.wDap + 40), j * 10);
      /* lính Mỹ ở bãi biển (theo LVT) */
      if (ganMay(BAI.x, BAI.z, 900)) for (let i = 0; i < 24; i++) { const k = clamp((w - M('C06', 7) - (i % 8) * 0.7) / 30, 0, 1); if (w < M('C06', 7) + (i % 8) * 0.7) continue; const s = (i % 8 - 3.5) * 9, h0 = 10 + Math.floor(i / 8) * 6;
        const p = BAI.clone().addScaledVector(F_NGANG, s).addScaledVector(F_BIEN, -(h0 + 120 * k)); dongDat('my', k < 1 ? 'chay' : ['namban', 'quy', 'ban'][i % 3], w, ph(i), p.x, hG(p.x, p.z), p.z, Math.atan2(-F_BIEN.x, -F_BIEN.z), 1, 200 + i); }
      /* bộ đội ta trong hào: Ngọc Hương, Nam Yên, An Cường, Lộc Tự — bắn, nấp, ném lựu đạn */
      const BAN = ['ban', 'ngam', 'nup', 'ban', 'nem'];
      trongHao(VTX.haoNH, 0, 1, 16, w, BAN, LA, 300); trongHao(VTX.haoNY, 0, 1, 18, w, BAN, LA, 330);
      trongHao(VTX.haoAC, 0, 1, 16, w, BAN, BAI, 360); trongHao(VTX.haoAC1, 0, 1, 12, w, BAN, BAI, 380);
      trongHao(VTX.haoLT, 0, 1, 18, w, BAN, AC1, 400); trongHao(VTX.haoLT2, 0, 1, 12, w, BAN, AC1, 420);
      /* kíp cối */
      VTX.coi.forEach((g, i) => { if (!ganMay(g.position.x, g.position.z, 400)) return; const p = g.position, f = huong(p, LA);
        [[0.9, -0.4, 'tha'], [-0.9, -0.3, 'nhat'], [0.2, -1.6, 'vuon']].forEach(([dx, dz, c], k) => { const x = p.x + dx * Math.cos(f) + dz * Math.sin(f), z = p.z - dx * Math.sin(f) + dz * Math.cos(f); dongDat('kt', c, w, ph(i * 3 + k), x, hG(x, z) - 0.25, z, f, 1, 500 + i * 3 + k); }); });
      /* kíp súng máy */
      if (VTX.sm && ganMay(VTX.sm.position.x, VTX.sm.position.z, 300)) { const p = VTX.sm.position, f = VTX.sm.rotation.y; dongDat('qgp', 'namban', w, 0.1, p.x - Math.sin(f) * 1.1, hG(p.x, p.z) - 0.35, p.z - Math.cos(f) * 1.1, f, 1, 520); dongDat('qgp', 'nup', w, 0.4, p.x - Math.sin(f) * 0.8 + Math.cos(f), hG(p.x, p.z) - HA, p.z - Math.cos(f) * 0.8 - Math.sin(f), f, 1, 521); }
      /* lính Mỹ đi cùng xe (An Cường → Lộc Tự) */
      if (VTX.m48) VTX.m48.forEach((X, i) => { if (!X.o.visible) return; const p = X.o.position, f = X.o.rotation.y; if (!ganMay(p.x, p.z, 600)) return;
        for (let k = 0; k < 6; k++) { const s = (k % 2 ? 1 : -1) * (3 + (k % 3)), b = -6 - Math.floor(k / 2) * 4, x = p.x + Math.cos(f) * s + Math.sin(f) * b, z = p.z - Math.sin(f) * s + Math.cos(f) * b;
          dongDat('my', X.chay ? 'di' : (k % 2 ? 'quy' : 'ban'), w, ph(k + i * 6), x, hG(x, z), z, f, 1, 600 + i * 6 + k); } });
      for (const X of VTX.lvt) { const r = lvtViTri(X, w); if (r.nuoc || !ganMay(r.p.x, r.p.z, 400) || w < M('C09', 1) - 5) continue;
        for (let k = 0; k < 4; k++) { const x = r.p.x - r.f.x * (7 + k * 2.5) + r.f.z * (k % 2 ? 2 : -2), z = r.p.z - r.f.z * (7 + k * 2.5) - r.f.x * (k % 2 ? 2 : -2); dongDat('my', r.chay ? 'di' : ['quy', 'ban', 'namban'][k % 3], w, ph(k + X.i * 4), x, hG(x, z), z, Math.atan2(r.f.x, r.f.z), 1, 700 + X.i * 4 + k); } }
      /* Mỹ giữ bãi đáp Lộc An: vòng phòng ngự, lính liên lạc (C07-04, C08-05) */
      if (ganMay(LA.x, LA.z, 700)) { nhom('my', LA, [[0, 0, 'quy', 0], [1.2, 0.4, 'quansat', 0.3], [-1.5, 0.8, 'nup', 2], [0.6, -1.4, 'ban', 1.5]], w, 0, 0.4, 800); }
      /* C10: lính ta đánh xe tăng từ hào Lộc Tự (ném, bắn) — động tác 'nem' */
      if (id === 'C10' || (sh === 'C01-05')) trongHao(VTX.haoLT, 0.35, 0.65, 8, w, ['nem', 'ban', 'nup'], LT.clone().add(V3(-120, 0, 60)), 860);
      /* dân quân, dân công tải đạn, cáng thương (C11-05) */
      if (id === 'C11' || id === 'C08') { const P = VTX.dTT;
        diTheoDuong('dan', P, w, H(id).t0 + 2, 1.1, 8, 3.5, 'di', 900, 1.2); diTheoDuong('kt', P, w, H(id).t0 + 6, 1.0, 8, 2.2, 'di', 920, 1.6); } }
    // C12 đêm: Mỹ đứng chân canh giữ; ta dẫn đường, dìu thương binh, rút qua khoảng hở (hướng tây nam) — MINH HOẠ
    if (id === 'C12') {
      nhom('my', LA, [[0, 0, 'quy', 0], [6, 3, 'quansat', 1], [-5, 4, 'namban', 2], [3, -6, 'quy', 3], [-7, -4, 'dung', 4], [9, -2, 'namban', 0.5]], w, 0, 0, 1000);
      nhom('my', AC1, [[0, 0, 'quy', 3], [5, 2, 'dung', 3.2], [-4, 3, 'namban', 2.6]], w, 0, 0, 1010);
      const RUT = VTX.dRut;
      diTheoDuong('dan', RUT, w, M('C12', 3), 1.05, 3, 4, 'di', 1100, 0.8);                    /* du kích dẫn đường đi trước */
      diTheoDuong('qgp', RUT, w, M('C12', 3) - 3, 1.05, 46, 2.3, 'di', 1110, 1.2);
      diTheoDuong('kt', RUT, w, M('C12', 3) - 30, 1.0, 12, 4.5, 'di', 1170, 1.0); }
    // C13: sau trận — bộ đội, dân quân cứu thương (MINH HOẠ, không đồ hoạ thương tích)
    if (id === 'C13') { nhom('kt', AC2.clone().add(V3(20, 0, -30)), [[0, 0, 'nhat', 0], [1.4, 0.6, 'tha', 2], [-1.2, 1.1, 'vuon', 4], [2.6, -1, 'dung', 1]], w, 0, 0, 1200);
      nhom('dan', AC2.clone().add(V3(28, 0, -24)), [[0, 0, 'dung', 3], [1.5, 0.2, 'dung2', 3.5], [-1, 1.4, 'di', 2]], w, 0, 0, 1220); }
    // C14: người dân trên bờ biển hôm nay (bình minh); khách viếng di tích Lộc Tự
    if (id === 'C14') { const p = BAI.clone().addScaledVector(F_BIEN, -30); nhom('dan', p, [[0, 0, 'di', 1.2], [4, 3, 'dung', 2], [-6, 2, 'dung', 0], [10, -4, 'di', 1.4]], w, 0, 0, 1300);
      if (VTX.diTich) nhom('dan', VTX.diTich.position.clone().add(V3(0, 0, -8)), [[0, 0, 'dung', Math.PI], [1.5, 0.5, 'dung2', Math.PI], [-1.4, 0.3, 'dung', Math.PI]], w, 0, 0, 1320); }
  });
  /* tầng vùng: lính Mỹ ở Chu Lai (C04-01 bàn bản đồ, C04-04 xếp hàng lên trực thăng, C05-03 kiểm tra vũ khí), dân ở Vạn Tường (C02-05) */
  if (!VTG) DAM.push((t) => { const w = t, id = sceneAt(t).id; if (!CL) return;
    if (VG.banP && ganMay(VG.banP.x, VG.banP.z, 400)) { const f = Math.atan2(RW_F.x, RW_F.z); nhom('my', VG.banP, [[-1.6, 0.2, 'quansat', Math.PI / 2], [1.6, 0.3, 'dung', -Math.PI / 2], [0.4, 1.3, 'quansat', Math.PI], [-0.6, -1.3, 'dung', 0], [0.9, -1.4, 'dung', 0.2]], w, 0, f, 1400); }
    for (const [j, o] of VG.uh.entries()) { if (j > 5 || !ganMay(o.position.x, o.position.z, 500)) continue; const p = o.position, f = o.rotation.y;
      for (let i = 0; i < 8; i++) { const x = p.x + Math.cos(f) * (-6) + Math.sin(f) * (i * 1.2 - 4), z = p.z - Math.sin(f) * (-6) + Math.cos(f) * (i * 1.2 - 4); dongDat('my', id === 'C05' ? (i % 3 ? 'dung' : 'nap') : 'dung', w, ph(i + j * 8), x, hG(x, z), z, f + Math.PI / 2, 1, 1500 + j * 8 + i); } }
    if (VG.quanSat && ganMay(VG.quanSat.x, VG.quanSat.z, 300)) { const q = VG.quanSat, f = Math.atan2(VG.FB.x, VG.FB.z); [-3, 0, 2.5].forEach((k, i) => { const p = q.clone().addScaledVector(VG.FN, k); dongDat('qgp', i === 1 ? 'quansat' : 'nup', w, ph(i), p.x, hG(p.x, p.z) - 0.9, p.z, f, 1, 1700 + i); }); }
    if (VTV && ganMay(VTV.x, VTV.z, 900)) { diTheoDuong('dan', [[VTV.x - 300, VTV.z + 120], [VTV.x, VTV.z], [VTV.x + 200, VTV.z - 140]], w, H('C02').t0, 1.1, 14, 6, 'di', 1600, 1.4);
      nhom('qgp', VTV.clone().add(V3(40, 0, -20)), [[0, 0, 'di', 1], [2, 2, 'di', 1], [-2, 3, 'quansat', 1.3]], w, 0, 0, 1650); } });

  // ================================================================== CẬP NHẬT MỖI KHUNG
  const _q = V3(0, 0, 0);
  const datBay = (o, p, f, nghieng = 0, pitch = 0) => { o.position.copy(p); o.rotation.set(pitch, Math.atan2(f.x, f.z), nghieng, 'YXZ'); };
  KS.cap = (t, dt) => { try {
    const w = TW(t), scn = sceneAt(t), shot = shotAt(t), cp = camera.position, dem = KS.dem(t); nDen = 0; for (const l of DEN) l.intensity = 0;
    if (VTG) {
      // tàu: dập dềnh, pháo hạm ngắm và bắn
      for (const o of VTX.tau) { o.position.y = tideNow + Math.sin(w * 0.5 + o.position.x) * 0.15; o.rotation.z = Math.sin(w * 0.4 + o.position.z) * 0.012; o.visible = scn.id !== 'C14' || w < H('C14').t0; }
      for (const [k, D] of VTX.dd.entries()) { const L = VTX.ban.filter((b) => b.d === k && w >= b.w - 3 && w < b.w + 1.5); const b = L[L.length - 1];
        const tgt = b ? b.P : NH; VT.khuTrucNgam(D, huong(D.position, tgt), 0.22, b ? clamp(1 - (w - b.w) / 0.4, 0, 1) * (w >= b.w ? 1 : 0) : 0);
        for (const e of L) { const a = w - e.w; if (a < 0 || a > 1.4) continue; const m = VT.dauNong(D, e.i % 4); dom(true, 0xffd090, m.x, m.y, m.z, 6 + a * 10, 0.95 * (1 - a / 1.4)); dom(false, 0x8d8a84, m.x + a * 4, m.y + a * 6, m.z, 8 + a * 22, 0.55 * (1 - a / 1.4)); if (a < 0.15) denNo(m, 40, 1); } }
      // LVT
      for (const X of VTX.lvt) { const vis = (w >= X.L[0][0] - 2 && w < H('C13').t0) && scn.id !== 'C14' && !(scn.id === 'C13'); X.o.visible = vis; if (!vis) continue;
        const r = lvtViTri(X, w); X.o.position.copy(r.p); X.o.rotation.set(0, Math.atan2(r.f.x, r.f.z), 0);
        const pitch = r.nuoc ? 0 : Math.atan2(hG(r.p.x + r.f.x * 3, r.p.z + r.f.z * 3) - hG(r.p.x - r.f.x * 3, r.p.z - r.f.z * 3), 6); X.o.rotateX(-pitch);
        const tDB = X.L[1][0], mo = w > tDB + 3 && w < tDB + 12 ? sstep(tDB + 3, tDB + 4.5, w) * (1 - sstep(tDB + 10, tDB + 12, w)) : (w > M('C09', 1) && w < M('C09', 1) + 9 && X.i < 2 ? sstep(M('C09', 1) + 1, M('C09', 1) + 2.5, w) * (1 - sstep(M('C09', 1) + 7, M('C09', 1) + 9, w)) : 0);
        VT.lvtCap(X.o, r.d, mo);
        if (r.nuoc && r.chay) for (let k = 0; k < 3; k++) { const a = (w * 1.3 + k / 3 + X.i * 0.21) % 1; dom(false, 0xe8eef0, r.p.x - r.f.x * (5 + a * 10) + (k - 1) * 1.6, tideNow + 0.4 + a * 0.8, r.p.z - r.f.z * (5 + a * 10), 2 + a * 5, 0.5 * (1 - a)); }   /* bọt sóng sau xe */
        if (r.nuoc && r.chay) dom(false, 0xf2f6f6, r.p.x + r.f.x * 4.8, tideNow + 0.6, r.p.z + r.f.z * 4.8, 3.2, 0.45); }
      // M48
      if (VTX.m48) for (const X of VTX.m48) { const r = m48ViTri(X.D, w); const xac = shot.id === 'C10-06' || shot.id === 'C13-06' || shot.id === 'C14-04', vis = xac ? X.D.i < 2 : !['C13', 'C14'].includes(scn.id);
        X.o.visible = !!r && vis; if (!X.o.visible) continue; X.o.position.copy(r.p); X.o.rotation.set(0, Math.atan2(r.f.x, r.f.z), 0); X.chay = r.chay && !r.hong;
        const pitch = Math.atan2(hG(r.p.x + r.f.x * 3, r.p.z + r.f.z * 3) - hG(r.p.x - r.f.x * 3, r.p.z - r.f.z * 3), 6); X.o.rotateX(-pitch);
        if (X.N.thap) X.N.thap.rotation.y = (X.D.i - 1) * 0.35 + Math.sin(w * 0.2 + X.D.i) * 0.25;
        if (r.hong) { const a = w - X.D.hong; if (a < 1.2) { dom(true, 0xffb060, r.p.x, r.p.y + 2.5, r.p.z, 10 + a * 18, 0.95 * (1 - a / 1.2)); denNo(r.p.clone().add(V3(0, 3, 0)), 30, 1 - a / 1.2); }
          const k = (scn.id === 'C13' || scn.id === 'C14' || shot.id === 'C10-06') ? 0 : 1; if (k) for (let j = 0; j < 6; j++) { const u = (w * 0.35 + j / 6) % 1; dom(false, 0x2b2824, r.p.x + u * 10, r.p.y + 3 + u * 26, r.p.z - u * 4, 3 + u * 12, 0.55 * (1 - u)); if (j < 2 && a < 60) dom(true, 0xff7a2a, r.p.x, r.p.y + 2 + u * 2, r.p.z, 3 - u * 2, 0.7 * (1 - u)); } }
        else if (X.chay) for (let j = 0; j < 2; j++) { const u = (w * 0.9 + j / 2 + X.D.i * 0.3) % 1; dom(false, 0xb09878, r.p.x - r.f.x * (4 + u * 10), r.p.y + 0.6 + u * 2.5, r.p.z - r.f.z * (4 + u * 10), 2 + u * 6, 0.35 * (1 - u)); } }
      // Ontos: theo đoàn xe tăng; tháp sáu nòng xoay dò
      for (const X of VTX.ontos) { const r = m48ViTri(X.D, w); X.o.visible = !!r && !['C13', 'C14'].includes(scn.id) && !(shot.id === 'C10-06'); if (!X.o.visible) continue;
        X.o.position.copy(r.p); X.o.rotation.set(0, Math.atan2(r.f.x, r.f.z), 0); X.o.rotateX(-Math.atan2(hG(r.p.x + r.f.x * 2, r.p.z + r.f.z * 2) - hG(r.p.x - r.f.x * 2, r.p.z - r.f.z * 2), 4));
        VT.ontosCap(X.o, Math.sin(w * 0.15 + X.D.i) * 0.45);
        if (r.chay) { const u = (w * 0.9 + X.D.i * 0.3) % 1; dom(false, 0xb09878, r.p.x - r.f.x * (3 + u * 8), r.p.y + 0.5 + u * 2, r.p.z - r.f.z * (3 + u * 8), 2 + u * 5, 0.3 * (1 - u)); } }
      if (VTX.diTich) VTX.diTich.visible = shot.id === 'C10-06' || shot.id === 'C13-06' || shot.id === 'C14-04' || (scn.id === 'C14' && shot.id !== 'C14-02');
      // UH-34D
      VTX.dUH.forEach((D, k) => { const o = VTX.uh[k], r = uhViTri(D, w); o.visible = !!r && scn.id !== 'C12' && scn.id !== 'C13' && scn.id !== 'C14' || (shot.id === 'C14-02' && !!r); if (!o.visible) return;
        datBay(o, r.p, r.f, r.nghieng, r.nghieng * 0.6); VT.uh34Cap(o, w, r.v, r.mo);
        if (r.p.y - hG(r.p.x, r.p.z) < 30) for (let j = 0; j < 5; j++) { const u = (w * 1.6 + j / 5) % 1, a = j * 1.25 + w; const g = hG(r.p.x, r.p.z); dom(false, 0xb8a37e, r.p.x + Math.sin(a) * (4 + u * 14), g + 0.8 + u * 2, r.p.z + Math.cos(a) * (4 + u * 14), 3 + u * 8, 0.38 * (1 - u) * (1 - (r.p.y - g) / 30)); } });   /* bụi cánh quạt */
      // UH-1B hộ tống: bay vòng quanh bãi đáp (C06 câu 9 → hết C07)
      if (VTX.ub) VTX.ub.forEach((U, j) => { const on = w >= M('C06', 8) && w < H('C07').t1 && !['C12', 'C13', 'C14'].includes(scn.id); U.o.visible = on; if (!on) return; const a = w * 0.12 + j * Math.PI, c = LA.clone(), r_ = 520;
        const p = V3(c.x + Math.sin(a) * r_, c.y + 140 + j * 20, c.z + Math.cos(a) * r_), f = V3(Math.cos(a), 0, -Math.sin(a)); datBay(U.o, p, f, -0.25, 0.08); });
      // A-4
      for (const A of VTX.a4) { const D = A.D, u = (w - D.w) / 9; A.o.visible = u > 0 && u < 1 && !['C12', 'C13', 'C14'].includes(scn.id); if (!A.o.visible) continue; const f = D.b.clone().sub(D.a).normalize(), r = V3(f.z, 0, -f.x);
        const p = D.a.clone().lerp(D.b, u).addScaledVector(f, -A.j * 60).addScaledVector(r, A.j * 40); p.y -= 140 * Math.sin(u * Math.PI); datBay(A.o, p, f, A.j ? 0.2 : -0.2, -0.3 * Math.cos(u * Math.PI)); }
      // cối ta khai hoả
      for (const e of VTX.coiBan) { const a = w - e.w; if (a < 0 || a > 1.2) continue; const m = e.g.localToWorld(e.g.userData.mieng.clone()); dom(true, 0xffd080, m.x, m.y + 0.1, m.z, 0.5 + a * 1.0, 0.85 * (1 - a / 1.2)); dom(false, 0x9c958a, m.x, m.y + 0.6 + a * 2, m.z, 1.5 + a * 4, 0.5 * (1 - a / 1.2)); }
      // súng máy ta chớp nòng
      if (VTX.sm && w > M('C07', 0) && w < H('C11').t1 && ganMay(VTX.sm.position.x, VTX.sm.position.z, 400)) { const m = VTX.sm.localToWorld(V3(0, 0.52, 1.15)); if ((w * 9) % 1 < 0.45) dom(true, 0xffd690, m.x, m.y, m.z, 0.16, 0.8); }
      // khói cháy sau giao tranh
      if (w > M('C11', 8) && scn.id !== 'C14') VTX.khoi.forEach((p, k) => { if (cp.distanceTo(p) > 5000) return; const tan = scn.id === 'C13' ? 0.5 : 1; for (let j = 0; j < 5; j++) { const u = (w * 0.12 + j / 5 + k * 0.17) % 1; dom(false, 0x3d3a36, p.x + u * 30, p.y + 4 + u * 90, p.z - u * 12, 8 + u * 40, 0.45 * (1 - u) * tan); } });
      if (scn.id === 'C12' && ganMay(LA.x, LA.z, 300)) { dom(true, 0xffd28a, LA.x + 1.4, LA.y + 0.35, LA.z + 0.4, 0.22, 0.9); denNo(V3(LA.x + 1.4, LA.y + 0.8, LA.z + 0.4), 2, 0.08); }   /* đèn gác che sáng */
      // pháo sáng Mỹ trong đêm C12 (MINH HOẠ)
      if (scn.id === 'C12') for (let k = 0; k < 4; k++) { const T_ = 22, a = (w + k * 5.5) % T_, c = [LA, AC1, LZW, BAI][k], h = 320 - a * 11; if (h < 30) continue; const x = c.x + (k - 1.5) * 90 + a * 2, z = c.z + 60 - a; dom(true, 0xfff2c4, x, c.y + h, z, 14, 0.95); dom(true, 0xffe9b0, x, c.y + h, z, 70, 0.25); denNo(V3(x, c.y + h, z), 60, 0.9); }
      // xác vật dụng chỉ ở C03-03 (đủ đồ), C13-02 (dấu tích)
      if (VTX.vd) VTX.vd.visible = shot.id === 'C03-03' || shot.id === 'C13-02' || shot.id === 'C14-02';
      if (VTX.coTa) VTX.coTa.visible = !['C12'].includes(scn.id); if (VTX.coMy) VTX.coMy.visible = w > M('C06', 7) + 20 && w < H('C12').t1 && scn.id !== 'C14';
      // ánh lửa súng ở bãi đáp, bãi biển (vệt đạn)
      tiaCap(w);
      noVe(w, cp);
    } else {
      // tầng vùng
      for (const o of VG.tau) { o.position.y = tideNow + Math.sin(w * 0.5 + o.position.x) * 0.2; o.rotation.z = Math.sin(w * 0.4 + o.position.z) * 0.012; }
      const cat = trong(t, 'C04', 0, 0) && t > M('C04', 6) || trong(t, 'C05') && t > M('C05', 5);
      VG.uh.forEach((o, j) => VT.uh34Cap(o, w, cat && j < 6 ? 1 : 0, j < 6 && cat ? 1 : 0));
      VG.lcvp.forEach((o, i) => { o.position.y = tideNow - 0.3 + Math.sin(w * 1.2 + i) * 0.1; VT.lcvpCap(o, shotT('C05-02').t0 <= t && t < shotT('C05-02').t1 ? sstep(shotT('C05-02').t0 + 1, shotT('C05-02').t0 + 4, t) * 0.9 : 0); });
      if (VG.xe && VG.xe.length && CL) VG.xe.forEach((o, i) => { const u = ((w * 0.012 + i / 3) % 1), d = (u - 0.5) * 1000; const p = CL.clone().addScaledVector(RW_F, d).addScaledVector(RW_R, 110 + i * 8); o.position.set(p.x, hG(p.x, p.z), p.z); o.rotation.y = Math.atan2(RW_F.x, RW_F.z); o.visible = trong(t, 'C02') || trong(t, 'C04'); });
      if (scn.id === 'C05') { const den = t < M('C05', 9); for (const o of VG.ham) { const p = o.position; if (den && cp.distanceTo(p) < 9000) { dom(true, 0xffe0a0, p.x, p.y + 18, p.z, 6, 0.9); dom(true, 0xff4030, p.x + 4, p.y + 12, p.z + 30, 3, 0.8); } } }
    }
    for (const x of MT) { const on = appMode === 'explore' ? false : t >= x.t0 && t < x.t1; muiTenDat(x.m, on, on ? sstep(x.t0, x.t0 + 3, t) : 0); }
    coBay(t); ovCap(t, shot); domXong();
  } catch (e) { if (!KS.loi) { KS.loi = 1; console.error('dàn cảnh Vạn Tường', e); } } };

  // ---------------------------------------------------------------- vệt đạn: các nguồn giao tranh (bên A = ta, bên B = Mỹ) theo giờ thế giới
  if (VTG) {
    const diemHao = (P, n, dy = 0.55) => Array.from({ length: n }, (_, i) => { const q = haoDiem(P, (i + 0.5) / n); return V3(q.x, hG(q.x, q.z) + dy, q.z); });
    const vongQuanh = (c, r, n, dy = 0.6) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.28; const x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r; return V3(x, hG(x, z) + dy, z); });
    const A_NH = diemHao(VTX.haoNH, 8), A_NY = diemHao(VTX.haoNY, 8), A_AC = diemHao(VTX.haoAC, 8), A_AC1 = diemHao(VTX.haoAC1, 6), A_LT = diemHao(VTX.haoLT, 8);
    const B_LA = vongQuanh(LA, 32, 10), B_BAI = Array.from({ length: 8 }, (_, i) => { const p = BAI.clone().addScaledVector(F_NGANG, (i - 3.5) * 10).addScaledVector(F_BIEN, -60); p.y = hG(p.x, p.z) + 0.6; return p; });
    const xeB = () => (VTX.m48 || []).filter((X) => X.o.visible).map((X) => X.o.position.clone().add(V3(0, 2.2, 0)));
    TIA.nguon.push((w) => (w > M('C06', 13) && w < H('C08').t1 + 20 ? [A_NH.concat(A_NY), B_LA, 0.55] : null));
    TIA.nguon.push((w) => (w > M('C06', 8) + 20 && w < H('C09').t1 ? [A_AC1.concat(A_AC), B_BAI, 0.55] : null));
    TIA.nguon.push((w) => { if (!(w > M('C09', 2) && w < H('C11').t1)) return null; const B = xeB().concat(VTX.lvt.filter((X) => X.o.visible && !lvtViTri(X, w).nuoc).map((X) => X.o.position.clone().add(V3(0, 2.5, 0)))); return B.length ? [A_AC.concat(A_LT), B, 0.5] : null; });
    TIA.nguon.push((w) => (w > H('C11').t0 && w < M('C11', 11) ? [A_NH.concat(A_LT, A_NY), B_LA.concat(B_BAI), 0.5] : null));
    TIA.nguon.push((w) => (w > H('C12').t0 && w < M('C12', 3) ? [A_NY.slice(0, 3), B_LA.slice(0, 4), 0.3] : null));
    /* đạn chống tăng vào M48 ở Lộc Tự (C10): vệt lửa từ hào tới xe, nổ ở thân xe */
    VTX.m48D.forEach((D) => { if (D.hong > 1e8) return; const tu = haoDiem(VTX.haoLT, 0.45 + D.i * 0.1); TIA.nguon.push((w) => { if (!(w > D.hong - 1.2 && w < D.hong)) return null; const X = VTX.m48 && VTX.m48[D.i]; if (!X) return null; return [[V3(tu.x, hG(tu.x, tu.z) + 0.8, tu.z)], [X.o.position.clone().add(V3(0, 1.6, 0))], 0.0]; }); });
  }

  // ================================================================== MŨI TÊN (trắng 0,9 — hướng MINH HOẠ)
  const MT = [];
  const mt = (pts, t0, t1, cao = 120, r = 26) => { const m = muiTen(pts.map(([x, z]) => V3(x, Math.max(hG(x, z), 0) + cao, z)), 0xffffff, r); if (m.material) m.material.opacity = 0.9; MT.push({ m, t0, t1 }); };
  if (VTG) {
    const tb = (p) => [p.x, p.z], bienXa = BIEN.clone().addScaledVector(F_BIEN, 1300);
    const chuLaiHuong = LA.clone().addScaledVector(VTX.vaoTu, 4200);
    // C06-07: biển + trực thăng + hướng Chu Lai
    const sh67 = shotT('C06-07'), sh76 = shotT('C07-06');
    mt([tb(bienXa), tb(BIEN), tb(AC1)], sh67.t0, sh67.t1); mt([tb(chuLaiHuong), tb(LA.clone().addScaledVector(VTX.vaoTu, 1500)), tb(LA)], sh67.t0 + 1, sh67.t1); mt([tb(chuLaiHuong.clone().add(V3(500, 0, -800))), tb(LZR)], sh67.t0 + 1.5, sh67.t1);
    mt([[VTU.x - 600, VTU.z - 2500], [VTU.x - 300, VTU.z - 900], tb(VTU)], sh67.t0 + 2, sh67.t1);
    mt([tb(LA), tb(NH), tb(AC2)], sh76.t0, sh76.t1); mt([tb(AC1), tb(AC2)], sh76.t0 + 1, sh76.t1); mt([tb(LZW), tb(AT)], sh76.t0 + 1.5, sh76.t1);
    // C12: hướng quân ta rút ra (tây nam, qua khoảng hở) — MINH HOẠ, không theo tuyến GPS (kịch bản C12-04)
    const s121 = shotT('C12-01'), s126 = shotT('C12-06');
    mt([tb(NY), [NY.x - 500, NY.z + 300], [NY.x - 1300, NY.z + 900]], s121.t0 + 6, s121.t1); mt([tb(NY), [NY.x - 500, NY.z + 300], [NY.x - 1500, NY.z + 1000]], s126.t0, s126.t1);
  } else {
    const tb = (p) => [p.x, p.z]; const bai = PM('bai'), la = PM('locan'), s = shotT('C04-03');
    mt([tb(BIENV.clone().addScaledVector(VG.FB, 3000)), tb(BIENV), tb(bai)], s.t0 + 0.5, s.t1 + 1, 600, 160);
    mt([tb(CL), [CL.x * 0.5 + la.x * 0.5 - 600, CL.z * 0.5 + la.z * 0.5 + 300], tb(la)], s.t0 + 1.5, s.t1 + 1, 600, 160);
    mt([tb(CL), [CL.x * 0.4 + VTV.x * 0.6 + 400, CL.z * 0.4 + VTV.z * 0.6 - 900], tb(VTV)], s.t0 + 2.5, s.t1 + 1, 600, 160);
  }

  // ================================================================== LỚP PHỦ: bản đồ sơ đồ, đồng hồ, thẻ số liệu có nguồn, tựa đề
  const OV = document.createElement('div'); OV.id = 'vtOv'; document.body.append(OV);
  const st = document.createElement('style'); st.textContent = `#vtOv{position:fixed;inset:0;pointer-events:none;z-index:28}
#vtOv .k{position:absolute;opacity:0;transition:opacity .6s;color:#f3ead6;font-family:'Be Vietnam Pro',system-ui,sans-serif;text-shadow:0 1px 4px rgba(0,0,0,.8)}
#vtOv .k.on{opacity:1}
#vtOv .bd{left:50%;top:44%;transform:translate(-50%,-50%);width:min(720px,86vw);background:rgba(24,20,15,.92);border:1px solid #c9a24a;border-radius:14px;padding:12px 14px}
#vtOv .bd svg{width:100%;height:auto;display:block}
#vtOv .bd p,#vtOv .sl p{margin:6px 2px 0;font-size:12px;color:#c9b88f}
#vtOv .dh{right:max(16px,2.5vw);top:16%;background:rgba(24,20,15,.88);border:1px solid #c9a24a;border-radius:12px;padding:10px 16px;text-align:right}
#vtOv .dh b{display:block;font-size:clamp(30px,5vw,58px);font-weight:800;color:#ffe9a8;letter-spacing:.04em;font-variant-numeric:tabular-nums}
#vtOv .dh i{display:block;font-style:normal;font-size:13px;color:#e8dcbf}
#vtOv .sl{left:50%;transform:translateX(-50%);top:14%;max-width:min(560px,92vw);background:rgba(24,20,15,.9);border:1px solid #c9a24a;border-left:5px solid #c9a24a;border-radius:10px;padding:10px 14px}
#vtOv .sl h4{margin:0 0 4px;font-size:clamp(15px,1.8vw,20px);color:#ffe9a8}
#vtOv .sl .so{font-size:clamp(26px,4vw,46px);font-weight:800;color:#fff;line-height:1.1}
#vtOv .sl .ba{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:6px}
#vtOv .sl .ba>div{background:rgba(255,255,255,.05);border-radius:8px;padding:8px;font-size:13px}
#vtOv .td{left:50%;top:40%;transform:translate(-50%,-50%);text-align:center;width:92vw}
#vtOv .td b{display:block;font-size:clamp(26px,5.4vw,72px);font-weight:800;color:#ffe9a8;letter-spacing:.03em;line-height:1.1}
#vtOv .td i{display:block;margin-top:10px;font-style:normal;font-size:clamp(15px,2vw,24px);color:#f3ead6}
#vtOv .tua{inset:0;background:radial-gradient(ellipse at center,rgba(60,40,20,.15),rgba(30,20,10,.75));display:grid;place-items:center}
#vtOv .tua b{font-size:clamp(30px,6vw,84px);font-weight:800;color:#ffe9a8;letter-spacing:.12em}
#vtOv .tua i{display:block;font-style:normal;text-align:center;font-size:clamp(14px,2vw,22px);color:#f3ead6;margin-top:8px}
@media (max-width:700px){#vtOv .sl{top:16%}#vtOv .dh{top:12%}}`;
  document.head.append(st);
  const the = (cls, html) => { const d = document.createElement('div'); d.className = 'k ' + cls; d.innerHTML = html; OV.append(d); return d; };
  /* bản đồ sơ đồ: đường bờ biển giản lược (gần đúng), không vẽ biên giới hôm nay — MINH HOẠ */
  const BO = [[17.0, 107.1], [16.6, 107.4], [16.25, 107.9], [16.07, 108.22], [15.88, 108.4], [15.57, 108.55], [15.42, 108.72], [15.33, 108.88], [15.2, 108.95], [14.9, 108.94], [14.6, 109.06], [14.2, 109.1], [13.75, 109.22], [13.1, 109.3], [12.6, 109.4], [12.2, 109.2], [11.6, 109.12], [11.2, 108.75], [10.9, 108.2], [10.6, 107.5], [10.35, 107.1], [10.4, 106.8], [9.9, 106.6], [9.5, 106.3], [8.6, 104.8], [9.3, 104.8], [10.1, 104.6]];
  const svgMap = (lat0, lat1, lon0, lon1, diem, mui, chu) => { const W_ = 820, Hh = 460, X = (lo) => (lo - lon0) / (lon1 - lon0) * W_, Y = (la) => (lat1 - la) / (lat1 - lat0) * Hh;
    let s = `<svg viewBox="0 0 ${W_} ${Hh}"><defs><marker id="mt" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#fff"/></marker></defs><rect width="${W_}" height="${Hh}" fill="#25343d"/>`;
    s += `<path d="M${BO.map(([la, lo]) => X(lo).toFixed(1) + ',' + Y(la).toFixed(1)).join(' L')} L${X(lon0 - 2)},${Y(lat0 - 2)} L${X(lon0 - 2)},${Y(lat1 + 2)} Z" fill="#6f6b52" stroke="#c9b88f" stroke-width="1.5"/>`;
    for (const [la, lo, la2, lo2] of mui) s += `<line x1="${X(lo)}" y1="${Y(la)}" x2="${X(lo2)}" y2="${Y(la2)}" stroke="#fff" stroke-width="4" stroke-dasharray="14 8" opacity=".9" marker-end="url(#mt)"/>`;
    for (const [la, lo, ten, mau, dx = 10] of diem) s += `<circle cx="${X(lo)}" cy="${Y(la)}" r="8" fill="${mau}" stroke="#fff" stroke-width="2"/><text x="${X(lo) + dx}" y="${Y(la) - 10}" fill="#fff" font-size="20" font-weight="700" ${dx < 0 ? 'text-anchor="end"' : ''}>${ten}</text>`;
    return s + (chu ? `<text x="12" y="${Hh - 12}" fill="#e8dcbf" font-size="15">${chu}</text>` : '') + '</svg>'; };
  const vongLoang = (lat0, lat1, lon0, lon1, P) => P.map(([la, lo, mau]) => { const X = (lo - lon0) / (lon1 - lon0) * 820, Y = (lat1 - la) / (lat1 - lat0) * 460;
    return [0, 1, 2].map((k) => `<circle cx="${X}" cy="${Y}" r="8" fill="none" stroke="${mau}" stroke-width="3"><animate attributeName="r" values="8;60" dur="2.4s" begin="${k * 0.8}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.95;0" dur="2.4s" begin="${k * 0.8}s" repeatCount="indefinite"/></circle>`).join(''); }).join('');
  const bdMN = the('bd', svgMap(10.0, 17.4, 104.0, 112.2, [[16.07, 108.22, 'Đà Nẵng — TQLC Mỹ đổ bộ 8/3/1965', '#3b6fb6'], [15.40, 108.71, 'Chu Lai', '#3b6fb6', -14], [15.12, 108.80, 'Quảng Ngãi', '#c0392b', -14], [15.30, 108.86, 'Vạn Tường', '#c0392b']], [], 'Sơ đồ giản lược bờ biển miền Trung — không theo tỉ lệ chính xác, không vẽ biên giới')
    .replace('</svg>', vongLoang(10.0, 17.4, 104.0, 112.2, [[16.07, 108.22, '#5b8ff0'], [15.30, 108.86, '#ff5a3c']]) + '</svg>') + '<p>Tháng 3/1965 những đơn vị lính thủy đánh bộ Mỹ đầu tiên đổ bộ lên Đà Nẵng; căn cứ Chu Lai được xây dựng ở phía nam Quảng Nam, sát bắc Quảng Ngãi.</p>');
  const bdDN = the('sl', '<h4>Đà Nẵng, 8/3/1965</h4><p>Lữ đoàn TQLC Mỹ đổ bộ lên bãi biển phía tây bắc Đà Nẵng. Cảnh tàu trên sa bàn là MINH HOẠ ngoài khơi Chu Lai — không phải bãi Đà Nẵng, không phải bãi Vạn Tường.</p>');
  const bd3 = the('bd', svgMap(15.24, 15.44, 108.64, 108.96, [[15.40, 108.707, 'Chu Lai', '#3b6fb6', -14], [15.2880, 108.8712, 'Bãi An Cường (Green)', '#3b6fb6'], [15.2843, 108.8488, 'Lộc An – bãi đáp', '#3b6fb6', -14], [15.3185, 108.8592, 'Vạn Tường', '#c0392b']],
    [[15.29, 108.95, 15.288, 108.875], [15.40, 108.71, 15.29, 108.85], [15.42, 108.75, 15.33, 108.86]], 'Ba hướng chức năng MINH HOẠ — không phải tuyến hành quân theo bản đồ gốc')
    + '<p>Kế hoạch Starlite: mũi từ biển vào bãi An Cường; mũi trực thăng vận xuống các bãi đáp phía trong; từ Chu Lai các đơn vị khác tiến xuống chốt chặn phía bắc.</p>');
  const dh = the('dh', '<b>06:15</b><i>Rạng sáng 18/8/1965 · theo hồ sơ di tích Vạn Tường</i>');
  const sl = (h) => the('sl', h);
  const SL = [
    [M('C04', 6), M('C04', 7), sl('<h4>Lực lượng huy động — theo tổng kết phía Việt Nam</h4><div class="so">~9.000 quân</div><p>Gồm các đơn vị tham gia và chi viện, cùng nhiều xe tăng, xe lội nước, trực thăng, tàu chiến (lời dẫn; nguồn tổng kết phía Việt Nam). Một số tài liệu Việt Nam khác ghi khoảng 8.000 quân Mỹ.</p>')],
    [M('C04', 7), M('C04', 8) + 1, sl('<h4>Hồ sơ tác chiến phía Mỹ</h4><div class="so">3 tiểu đoàn TQLC</div><p>Trực tiếp tham gia đòn tiến công ban đầu (Tiểu đoàn 3/3 đổ bộ đường biển, Tiểu đoàn 2/4 trực thăng vận), cùng lực lượng chi viện, dự bị — USMC History Division. Các nguồn Mỹ ghi tổng quân số chiến dịch khoảng 5.500.</p>')],
    [M('C07', 5), M('C07', 6), sl('<h4>Cánh đồng Lộc An</h4><p>Theo bài nghiên cứu nghệ thuật quân sự của Báo Quân đội nhân dân: ngay khi quân Mỹ đổ xuống cánh đồng Lộc An, các khẩu đội cối 60 và 82 mm của Trung đoàn 1 tập trung hỏa lực vào khu vực bãi đổ quân. Vị trí trên sa bàn là ước lượng.</p>')],
    [M('C08', 0), M('C08', 1) + 2, sl('<h4>Khoảng 9 giờ 30 sáng 18/8</h4><div class="so">Ngọc Hương</div><p>Giao tranh quyết liệt ở cánh đồng phía nam đồi Ngọc Hương — theo hồ sơ di tích Vạn Tường.</p>')],
    [M('C10', 5), M('C10', 6) + 3, sl('<h4>Chiến hào thép Lộc Tự</h4><p>Theo hồ sơ di tích chiến thắng Vạn Tường, khu vực chiến hào thép Lộc Tự hiện còn lưu giữ xác hai chiếc xe tăng từ trận chiến năm 1965. Khu di tích trên sa bàn là MINH HOẠ.</p>')],
    [shotT('C13-04').t0, shotT('C13-04').t1, sl('<h4>Theo tổng kết phía Việt Nam</h4><div class="ba"><div><div class="so">919</div>lính Mỹ bị loại khỏi vòng chiến đấu</div><div><div class="so">22</div>xe tăng, xe bọc thép bị bắn cháy, bắn hỏng</div><div><div class="so">13</div>máy bay bị bắn rơi</div></div><p>Nguồn: hồ sơ di tích Quốc gia Chiến thắng Vạn Tường; Báo Quân đội nhân dân. "Loại khỏi vòng chiến đấu" gồm chết và bị thương — không phải số tử trận.</p>')],
    [shotT('C13-05').t0, shotT('C13-05').t1, sl('<h4>Theo các tài liệu quân sử Mỹ (cả chiến dịch 18 – 24/8/1965)</h4><div class="ba"><div><div class="so">45</div>TQLC tử trận</div><div><div class="so">203</div>bị thương</div><div><div class="so">614</div>quân Giải phóng chết (số đếm phía Mỹ công bố)</div></div><p>USMC History Division; Vietnam War Commemoration. Hai bên thống kê theo cách khác nhau và cho các khoảng thời gian khác nhau — không cộng, không so trực tiếp với số liệu phía Việt Nam.</p>')],
  ];
  const tua = the('tua', '<div><b>◀◀ 1965</b><i>Quay ngược về năm 1965</i></div>');
  const td = the('td', '<b>VẠN TƯỜNG 1965</b><i>Đòn đổ bộ bị chặn đứng · Không gian lịch sử · Học Lịch Sử</i>');
  const tdMo = the('td', '<b>VẠN TƯỜNG</b><i>18 tháng 8 năm 1965</i>');
  const ovCap = (t, shot) => { const f = appMode === 'film';
    bdMN.classList.toggle('on', f && (shot.id === 'C02-01' || shot.id === 'C14-05'));
    bdDN.classList.toggle('on', f && shot.id === 'C02-02');
    bd3.classList.toggle('on', f && shot.id === 'C04-03');
    const s67 = shotT('C06-07'), don = f && ((t >= s67.t0 && t < s67.t1) || (t >= M('C08', 0) && t < M('C08', 1) + 2)); dh.classList.toggle('on', don);
    if (don) { const o = t >= M('C08', 0) - 1; dh.querySelector('b').textContent = o ? '09:30' : '06:15'; dh.querySelector('i').textContent = o ? 'Sáng 18/8/1965 · theo hồ sơ di tích Vạn Tường' : 'Rạng sáng 18/8/1965 · theo hồ sơ di tích Vạn Tường'; }
    for (const [a, b, el] of SL) el.classList.toggle('on', f && t >= a && t < b);
    tua.classList.toggle('on', f && shot.id === 'C01-06' && t > shot.t0 + 1.2);
    tdMo.classList.toggle('on', f && shot.id === 'C01-05' && t > M('C01', 5) + 0.6);
    td.classList.toggle('on', f && shot.id === 'C14-06'); };

  // ================================================================== GIỜ THẾ GIỚI CỦA HỒI 1 VÀ CÚ HỒI TƯỞNG (sau khi có mốc các hồi)
  if (VTG) {
    twSet('C01-02', VTX.dUH[0].wDap - 3); twSet('C01-01', M('C06', 2) + 1); twSet('C01-04', M('C06', 7) + 4); twSet('C01-03', VTX.lvt[1].L[1][0] - 1.6);
    twSet('C01-07', M('C07', 2)); twSet('C01-05', M('C10', 2) + 1.5); twSet('C01-06', M('C10', 3));
    twSet('C14-02', VTX.dUH[6].wDap + 3);
  }

  // ================================================================== MÁY QUAY từng cú (u: tiến độ 0..1, t: giây phim) → [vị trí, điểm nhìn, fov]
  const C = {};
  const quanh = (c, r, h, a0, a1, fov = 42, h1) => (u) => { const [p, l, f] = orbit(c, r, h, a0, a1, fov, h1)(u); return [tren(p, 3), l, f]; };
  const dolly = (a, b, la, lb = la, fov = 40) => (u) => { const e = ease(u); return [tren(a.clone().lerp(b, e), 1.2), la.clone().lerp(lb, e), fov]; };
  const vat = (lay, lx, ly, lz, tx, ty, tz, fov = 40, l2) => (u, t) => { const o = lay(t); if (!o || !o.visible) return null; const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, o.rotation.y, 0));
    const off = l2 ? V3(lerp(lx, l2[0], ease(u)), lerp(ly, l2[1], ease(u)), lerp(lz, l2[2], ease(u))) : V3(lx, ly, lz); const p = off.applyQuaternion(q).add(o.position); const g = V3(tx, ty, tz).applyQuaternion(q).add(o.position); return [tren(p, 0.6), g, fov]; };
  const cao = (p, dy) => p.clone().setY(Math.max(hG(p.x, p.z), tideNow) + dy);
  if (VTG) {
    const uhO = (k) => () => VTX.uh[k], lvtO = (k) => () => VTX.lvt[k] && VTX.lvt[k].o, m48O = (k) => () => VTX.m48 && VTX.m48[k] && VTX.m48[k].o;
    const tamBD = BAI.clone().lerp(NH, 0.5); tamBD.y = hG(tamBD.x, tamBD.z);
    const cumCam = (P, nc, c, nhin, xa = 7, h = 2.4, fov = 48) => (u) => { const q = haoDiem(P, (c + 0.5) / nc), y = hG(q.x, q.z), d = V3(nhin.x - q.x, 0, nhin.z - q.z).normalize(), sd = V3(d.z, 0, -d.x);
      return [V3(q.x - d.x * xa + sd.x * (2.5 + u * 1.5), y + h, q.z - d.z * xa + sd.z * (2.5 + u * 1.5)), V3(q.x + d.x * 5, y + 0.6, q.z + d.z * 5), fov]; };
    const theoDoan = (P, w0, v, lui, ngang, cao_, truoc = 8, fov = 48) => (u, t) => { const q = dauDoan(P, t, w0, v, lui), y = hG(q.x, q.z), f = V3(Math.sin(q.yaw), 0, Math.cos(q.yaw)), sd = V3(f.z, 0, -f.x);
      return [V3(q.x + sd.x * ngang + f.x * truoc, y + cao_, q.z + sd.z * ngang + f.z * truoc), V3(q.x - f.x * 4, y + 1.0, q.z - f.z * 4), fov]; };
    const haoCam = (P, k0, k1, h, nhin, fov = 50) => (u) => { const q = haoDiem(P, k0 + (k1 - k0) * ease(u)), q2 = haoDiem(P, Math.min(1, k0 + (k1 - k0) * ease(u) + 0.04)); return [V3(q.x, hG(q.x, q.z) + h, q.z), nhin ? nhin.clone().setY(hG(nhin.x, nhin.z) + 1.5) : V3(q2.x, hG(q2.x, q2.z) + h * 0.8, q2.z), fov]; };
    // Hồi 1 — mở màn (giờ thế giới mượn của các hồi sau)
    C['C01-02'] = vat(uhO(0), -7, 2.6, 6, 0, 3.6, 1, 50, [-5, 1.8, 2]);
    C['C01-01'] = (u) => { const D = VTX.dd[0].position; return [D.clone().addScaledVector(F_BIEN, 220).addScaledVector(F_NGANG, -120 + u * 60).setY(38), D.clone().lerp(NH, 0.45).setY(20), 46]; };
    C['C01-04'] = (u) => { const p = BAI.clone().addScaledVector(F_BIEN, -150).addScaledVector(F_NGANG, 30); return [cao(p, 2.2), BAI.clone().addScaledVector(F_BIEN, -30 - u * 40).setY(BAI.y + 1.5), 48]; };
    C['C01-03'] = vat(lvtO(1), 7.5, 1.4, 4, 0, 0.9, 1.5, 46, [7, 1.6, -1]);
    C['C01-07'] = cumCam(VTX.haoNH, 3, 0, LA, 6, 2.2);
    C['C01-05'] = (u) => { const p = LT.clone().add(V3(-420, 0, 260)); return [cao(p, 70 - u * 20), LT.clone().add(V3(-100, 0, 40)).setY(LT.y + 10), 46]; };
    C['C01-06'] = quanh(tamBD, 4200, 2800, 3.4, 4.6, 42, 3400);
    // Hồi 3
    C['C03-02'] = theoDoan(VTX.dHQ, H('C03').t0, 1.15, 12, 14, 6, 14, 46);
    C['C03-01'] = quanh(tamBD, 4600, 2200, 4.6, 5.3, 42, 1800);
    C['C03-03'] = (u) => { const o = VTX.vd; if (!o) return null; const p = o.position; return [p.clone().add(V3(Math.sin(o.rotation.y + 1.2) * (2.4 - u * 0.6), 1.3, Math.cos(o.rotation.y + 1.2) * (2.4 - u * 0.6))), p.clone().add(V3(0, 0.15, 0)), 44]; };
    C['C03-04'] = (u) => { const q = haoDiem(VTX.haoAC, 0.3 + 0.25 * 0.5), y = hG(q.x, q.z), f = V3(Math.sin(q.yaw), 0, Math.cos(q.yaw)), sd = V3(f.z, 0, -f.x); return [V3(q.x + sd.x * 6 - f.x * 5, y + 3, q.z + sd.z * 6 - f.z * 5), V3(q.x, y - 0.3, q.z), 48]; };
    C['C03-05'] = haoCam(VTX.haoNoi, 0.1, 0.7, 1.0, null, 56);
    C['C03-06'] = quanh(tamBD, 5200, 3600, 5.3, 5.6, 44);
    // Hồi 6
    C['C06-01'] = (u) => { const D = VTX.dd[0].position, p = D.clone().addScaledVector(F_NGANG, -260).addScaledVector(F_BIEN, 160); return [cao(p, 60 + u * 40), D.clone().lerp(NH, 0.15 + u * 0.5).setY(10), 44]; };
    C['C06-02'] = vat(() => VTX.dd[0], 12, 10.5, 54, 0, 6.3, 41.5, 46, [10, 10, 50]);
    C['C06-03'] = (u, t) => { const X = VTX.lvt[2]; if (!X.o.visible) return null; const p = X.o.position; return [cao(p.clone().addScaledVector(F_NGANG, 90).addScaledVector(F_BIEN, 60), 26), p.clone().addScaledVector(F_BIEN, -40), 46]; };
    C['C06-04'] = vat(lvtO(1), -5.5, 1.3, 7.5, 0, 1.2, 1.0, 46, [-6, 1.5, 5]);
    C['C06-05'] = (u, t) => { const o = VTX.uh[2]; const c = cao(LA.clone().addScaledVector(VTX.vaoTu, 90).addScaledVector(V3(VTX.vaoTu.z, 0, -VTX.vaoTu.x), 70), 14); if (!o.visible) return [c, LA.clone().setY(LA.y + 10), 50]; return [c, o.position.clone().lerp(LA, 0.25), 52]; };
    C['C06-06'] = vat(uhO(1), -8, 1.4, 3.6, 0, 1.8, 1.0, 52, [-9, 1.2, 1]);
    C['C06-07'] = quanh(tamBD.clone().add(V3(-400, 0, -200)), 5000, 4200, 0.6, 0.75, 46);
    C['C06-08'] = cumCam(VTX.haoNH, 3, 1, LA, 8, 2.6);
    // Hồi 7
    C['C07-01'] = quanh(LA.clone().setY(LA.y + 4), 520, 160, 2.2, 2.9, 44);
    C['C07-04'] = (u) => [cao(LA.clone().add(V3(-34 + u * 8, 0, 18)), 1.7), LA.clone().add(V3(10, 0, -4)).setY(LA.y + 1.2), 50];
    C['C07-05'] = vat(uhO(14), -18, 3, 10, 0, 3.5, 0, 48, [-20, 5, 4]);
    C['C07-02'] = vat(() => VTX.coi[0], 2.6, 1.0, 1.6, 0, 0.5, 0.4, 48, [2.2, 1.3, 2.4]);
    C['C07-03'] = vat(() => VTX.coi[2], -2.8, 1.2, 1.4, 0, 0.6, 0.6, 48, [-2.4, 1.4, 2.6]);
    C['C07-06'] = quanh(LA.clone().add(V3(200, 0, -100)), 2600, 2400, 1.0, 1.25, 46);
    // Hồi 8
    C['C08-01'] = quanh(NH.clone().setY(NH.y + 6), 720, 170, 3.2, 3.9, 44, 120);
    C['C08-02'] = cumCam(VTX.haoNY, 3, 0, LA, 7, 2.4);
    C['C08-04'] = (u) => { const X = VTX.m48 && VTX.m48[0]; if (!X || !X.o.visible) return null; const p = X.o.position, d = AC1.clone().sub(p).setY(0).normalize(), sd = V3(d.z, 0, -d.x); return [cao(p.clone().addScaledVector(d, 120 - u * 15).addScaledVector(sd, 18), 1.3), p.clone().add(V3(0, 1.6, 0)), 40]; };
    C['C08-03'] = (u) => { const o = VTX.sm; if (!o) return null; const f = o.rotation.y, p = o.position; return [V3(p.x - Math.sin(f) * 1.6 + Math.cos(f) * (0.8 - u * 0.5), p.y + 0.5, p.z - Math.cos(f) * 1.6 - Math.sin(f) * (0.8 - u * 0.5)), p.clone().add(V3(Math.sin(f) * 2, 0.35, Math.cos(f) * 2)), 46]; };
    C['C08-06'] = quanh(NY.clone().setY(NY.y + 5), 420, 120, 0.6, 1.2, 44);
    C['C08-05'] = (u) => [cao(LA.clone().add(V3(3.2 - u, 0, 2.8)), 1.3), LA.clone().setY(LA.y + 0.9), 46];
    // Hồi 9
    C['C09-01'] = (u) => { const p = BIEN.clone().addScaledVector(F_BIEN, 260).addScaledVector(F_NGANG, -200); return [cao(p, 90 - u * 30), AC1.clone().lerp(AC2, u * 0.5).setY(AC1.y + 5), 46]; };
    C['C09-02'] = vat(lvtO(0), 1.6, 2.2, 9.5, 0, 1.2, 2.5, 48, [0.8, 1.8, 7.5]);
    C['C09-03'] = vat(lvtO(2), 7.5, 1.2, 4, 0, 0.9, -1, 46, [7.5, 1.2, -4]);
    C['C09-04'] = vat(lvtO(3), -5, 1.6, -12, 0, 1.4, 0, 48, [-4, 1.6, -9]);
    C['C09-05'] = cumCam(VTX.haoAC1, 3, 1, BAI, 7, 2.4);
    C['C09-06'] = quanh(AC1.clone().lerp(AC2, 0.5).setY(AC1.y + 5), 900, 600, 0.9, 1.5, 44, 900);
    // Hồi 10
    C['C10-01'] = quanh(LT.clone().setY(LT.y + 5), 640, 380, 3.0, 3.6, 44);
    C['C10-02'] = vat(m48O(0), 3.6, 3.3, 4.5, 0, 2.3, -0.5, 46, [3.0, 3.1, 2.5]);
    C['C10-04'] = cumCam(VTX.haoLT, 3, 1, AC1, 7, 2.4);
    C['C10-03'] = vat(m48O(2), 5.2, 1.0, 3.2, 1.2, 0.7, -1.5, 46, [5.2, 1.1, -2.5]);
    C['C10-06'] = (u) => { const g = VTX.diTich; if (!g) return null; const p = g.position; return [p.clone().add(V3(30 - u * 10, 9 - u * 3, 34 - u * 8)), p.clone().add(V3(0, 1.5, 0)), 46]; };
    C['C10-05'] = (u) => { const p = LT.clone().add(V3(-420, 0, 260)); return [cao(p, 60 + u * 15), LT.clone().add(V3(-180, 0, 80)).setY(LT.y + 4), 44]; };
    // Hồi 11
    C['C11-01'] = quanh(tamBD.clone().add(V3(-500, 0, -200)), 3800, 3300, 2.3, 2.6, 46);
    C['C11-03'] = vat(uhO(17), -14, 2.2, 6, 0, 2.4, 0, 48, [-12, 2.2, 10]);
    C['C11-02'] = (u) => { const o = VTX.p105 && VTX.p105[1]; if (!o) return quanh(VTX.p105c, 60, 10, 0, 0.5)(u); const f = o.rotation.y; return [o.position.clone().add(V3(Math.sin(f + 2.6) * (5 - u), 1.8, Math.cos(f + 2.6) * (5 - u))), o.position.clone().add(V3(Math.sin(f) * 2, 1.1, Math.cos(f) * 2)), 46]; };
    C['C11-04'] = (u, t) => { const k = u < 0.5; return k ? [cao(LA.clone().add(V3(2.6, 0, -2.2)), 1.2), LA.clone().setY(LA.y + 0.8), 46] : C['C08-03'](u); };
    C['C11-05'] = theoDoan(VTX.dTT, H('C11').t0 + 6, 1.0, 4, 9, 3.5, 10);
    C['C11-06'] = quanh(NH.clone().setY(NH.y + 6), 1400, 500, 4.0, 4.4, 44);
    // Hồi 12 (đêm)
    C['C12-01'] = quanh(NY.clone().add(V3(-300, 0, 200)), 2600, 2200, 0.5, 0.9, 46);
    C['C12-02'] = theoDoan(VTX.dRut, M('C12', 3), 1.05, 2, 8, 3.2, 9);
    C['C12-05'] = (u) => [cao(LA.clone().add(V3(3.2 - u * 0.6, 0, 2.6)), 1.25), LA.clone().add(V3(0.6, 0, 0.3)).setY(LA.y + 0.5), 46];
    C['C12-03'] = theoDoan(VTX.dRut, M('C12', 3) - 3, 1.05, 22, 3.5, 1.3, 4, 50);
    C['C12-04'] = theoDoan(VTX.dRut, M('C12', 3) - 3, 1.05, 50, 70, 45, 40, 46);
    C['C12-06'] = quanh(NY.clone().add(V3(-600, 0, 400)), 3200, 2600, 0.9, 1.15, 46);
    // Hồi 13
    C['C13-01'] = quanh(tamBD, 2600, 900, 2.2, 2.8, 44);
    C['C13-04'] = quanh(tamBD, 3000, 1600, 2.8, 2.9, 44); C['C13-05'] = quanh(tamBD, 3000, 1600, 2.9, 3.0, 44);
    C['C13-06'] = (u) => { const g = VTX.diTich, p = g ? g.position : LT; return [cao(p.clone().add(V3(30 + u * 600, 0, 40 + u * 500)), 8 + u * 380), p.clone().lerp(VTU, u * 0.6).setY(p.y + 3), 46]; };
    C['C13-03'] = (u) => { const p = AC2.clone().add(V3(21, 0, -29)); return [cao(p.clone().add(V3(6 - u * 1.5, 0, 4)), 2.0), p.clone().setY(p.y + 0.8), 46]; };
    C['C13-02'] = C['C03-03'];
    // Hồi 14
    C['C14-01'] = quanh(tamBD, 4400, 2400, 5.6, 6.1, 44);
    C['C14-02'] = (u, t) => { const k = Math.min(3, Math.floor(u * 4)), v = (u * 4) % 1; const L = [vat(uhO(6), -8, 1.6, 4, 0, 2.2, 1.0, 50, [-9, 1.4, 1]), vat(lvtO(1), -6, 1.6, 8, 0, 1.2, 1.0, 46, [-6.5, 1.8, 5]), C['C11-02'], C['C08-03']]; return L[k](v, t) || C['C14-01'](u); };
    C['C14-03'] = (u) => { const p = BAI.clone().addScaledVector(F_NGANG, -200 + u * 80).addScaledVector(F_BIEN, -40); return [cao(p, 3), BIEN.clone().addScaledVector(F_BIEN, 1500).addScaledVector(F_NGANG, -100).setY(20), 50]; };
    C['C14-04'] = (u) => { const g = VTX.diTich; if (!g) return null; const p = g.position; return [p.clone().add(V3(-14 + u * 6, 3.2, 26)), p.clone().add(V3(0, 2.4, -12)), 48]; };
    C['C14-05'] = quanh(tamBD, 4000, 2500, 6.1, 6.6, 44, 4600);
    C['C14-06'] = quanh(tamBD, 4600, 3600, 6.6, 6.7, 44);
  } else {
    const vtv = VTV.clone(), cl = CL.clone(), tam = cl.clone().lerp(vtv, 0.5);
    // Hồi 2
    C['C02-01'] = quanh(tam, 22000, 16000, 3.6, 3.7, 42);
    C['C02-02'] = (u) => { const o = VG.tauCL[0]; if (!o || !o.visible) return quanh(PM('baichulai'), 1200, 300, 0.5, 1.0)(u); return [o.position.clone().add(V3(-260 + u * 80, 40, 180)), o.position.clone().add(V3(0, 8, 0)), 44]; };
    C['C02-03'] = (u) => [cao(cl.clone().addScaledVector(RW_F, -650 + u * 200).addScaledVector(RW_R, -120), 60), cl.clone().addScaledVector(RW_F, -200 + u * 300).addScaledVector(RW_R, 60), 46];
    C['C02-04'] = (u) => { const o = VG.m48 && VG.m48[0]; if (!o) return quanh(VG.bc, 60, 12, 0, 0.5)(u); return [o.localToWorld(V3(4.6 + u * 0.6, 1.1, 3.4)), o.localToWorld(V3(0, 0.7, 0.5)), 46]; };
    C['C02-05'] = quanh(vtv.clone().setY(vtv.y + 5), 700, 180, 4.2, 4.9, 44);
    C['C02-06'] = (u) => { const a = cl.clone().add(V3(0, 2400, 0)), b = vtv.clone().add(V3(800, 1800, 1600)); return [a.lerp(b, ease(u)), cl.clone().lerp(vtv, 0.25 + 0.75 * ease(u)), 44]; };
    // Hồi 4
    C['C04-01'] = (u) => { const p = VG.banP; return [p.clone().add(V3(Math.sin(u * 1.2 + 0.4) * 5, 3.4, Math.cos(u * 1.2 + 0.4) * 5)), p.clone().add(V3(0, 1, 0)), 48]; };
    C['C04-03'] = quanh(cl.clone().lerp(vtv, 0.5), 20000, 22000, 3.5, 3.55, 44);
    C['C04-02'] = vat(() => VG.ham[0], 12, 10.5, 54, 0, 6.3, 41.5, 46, [10, 10, 50]);
    C['C04-04'] = vat(() => VG.uh[2], -9, 2.8, 7, 0, 4.3, 2, 50, [-7, 2.0, 3]);
    C['C04-05'] = (u) => { const o = VG.lvt[2]; return [o.position.clone().add(V3(-10 + u * 5, 2.4, 9)), o.position.clone().add(V3(0, 1.4, 0)), 46]; };
    C['C04-06'] = (u) => { const o = VG.ham[2]; return [o.position.clone().addScaledVector(VG.FN, 600).addScaledVector(VG.FB, 300).setY(90), o.position.clone().setY(10), 44]; };
    // Hồi 5
    C['C05-01'] = (u) => { const o = VG.ham[2]; return [o.position.clone().addScaledVector(VG.FN, -900 + u * 300).addScaledVector(VG.FB, 600).setY(160), o.position.clone().setY(10), 44]; };
    C['C05-02'] = (u) => { const o = VG.lcvp[0], p = o.position; return [p.clone().addScaledVector(VG.FN, -16 + u * 3).addScaledVector(VG.FB, 10).setY(tideNow + 6), p.clone().add(V3(0, 0.6, 0)), 44]; };
    C['C05-03'] = (u) => { const o = VG.uh[1]; const p = o.position, f = o.rotation.y; return [p.clone().add(V3(Math.cos(f) * -9 + Math.sin(f) * 2, 1.7, -Math.sin(f) * -9 + Math.cos(f) * 2)), p.clone().add(V3(Math.cos(f) * -6, 1.3, -Math.sin(f) * -6)), 46]; };
    C['C05-04'] = vat(() => VG.uh[0], -7, 2.2, 9, 0, 4.4, 2, 52, [-6, 2.6, 7]);
    C['C05-05'] = (u) => { const p = VG.quanSat; return [cao(p.clone().addScaledVector(VG.FB, -9).addScaledVector(VG.FN, 3 + u), 3.2), p.clone().addScaledVector(VG.FB, 400).setY(p.y - 4), 44]; };
    C['C05-06'] = quanh(vtv.clone().lerp(BIENV, 0.5), 9000, 6000, 0.6, 0.9, 44);
  }
  for (const [id, fn] of Object.entries(C)) { const cu = SHOTS[id]; SHOTS[id] = (u, t) => { let r = null; try { r = fn(u, t); } catch (e) { r = null; } if (r) { const [p, l, f] = r; if (!trongR(p, 0.985)) { const k = R * 0.98 / Math.hypot(p.x, p.z); p.x *= k; p.z *= k; } tren(p, 0.5); } return r || (cu ? cu(u, t) : [V3(0, R * 0.4, R * 0.6), V3(0, 0, 0), 45]); }; }

  // ================================================================== GHIM TÊN khí tài, địa danh
  GHIM_SAU.push(() => { const gx = (ten, get, dy, xa, cls = 'hero ly') => { const L = addLabel(ten, 0, 0, cls, { grp: 'hero', maxDist: xa }); L.dyn = () => { try { return get(); } catch (e) { return null; } }; L.dy = dy; };
    if (VTG) {
      gx('Tàu khu trục USS Orleck (DD-886) — pháo hạm 127 mm', () => (VTX.dd[0].visible ? VTX.dd[0].position : null), 30, 9000, 'hero ly dich');
      gx('Tàu đổ bộ USS Vernon County (LST-1161, mẫu dựng bằng mã)', () => (VTX.lst[0].visible ? VTX.lst[0].position : null), 26, 9000, 'hero ly dich');
      gx('Tàu vận tải tấn công USS Bayfield (APA-33)', () => (VTX.lst[1].visible ? VTX.lst[1].position : null), 34, 9000, 'hero ly dich');
      gx('Xe lội nước LVTP-5 (TQLC Mỹ)', () => { const X = VTX.lvt.find((X) => X.o.visible); return X ? X.o.position : null; }, 4, 1500, 'hero ly dich');
      gx('Trực thăng UH-34D (TQLC Mỹ)', () => { const o = VTX.uh.find((o) => o.visible); return o ? o.position : null; }, 6, 2500, 'hero ly dich');
      gx('Trực thăng vũ trang UH-1B hộ tống (TQLC 1965 dùng UH-1E cùng thân)', () => (VTX.ub && VTX.ub[0].o.visible ? VTX.ub[0].o.position : null), 5, 2500, 'hero ly dich');
      gx('Cường kích A-4C Skyhawk', () => { const A = VTX.a4.find((A) => A.o.visible); return A ? A.o.position : null; }, 5, 4000, 'hero ly dich');
      gx('Xe tăng M48A3 (TQLC Mỹ)', () => (VTX.m48 && VTX.m48[2].o.visible ? VTX.m48[2].o.position : null), 5, 1500, 'hero ly dich');
      gx('Pháo tự hành chống tăng M50A1 Ontos (TQLC Mỹ)', () => { const X = VTX.ontos.find((X) => X.o.visible); return X ? X.o.position : null; }, 3.5, 1500, 'hero ly dich');
      gx('Cối 82 mm, 60 mm — Trung đoàn 1 (vị trí MINH HOẠ)', () => VTX.coi[2].position, 2.5, 700);
      gx('Súng máy — quân Giải phóng (MINH HOẠ)', () => (VTX.sm ? VTX.sm.position : null), 1.6, 400);
      gx('Pháo 105 mm M101A1 Mỹ (vị trí MINH HOẠ)', () => (VTX.p105 ? VTX.p105[1].position : null), 4, 900, 'hero ly dich');
      gx('Khu di tích chiến hào thép Lộc Tự (hôm nay, MINH HOẠ)', () => (VTX.diTich && VTX.diTich.visible ? VTX.diTich.position : null), 8, 1500);
      for (const h of HAO) if (h.ten) { const q = haoDiem(h.pts, 0.5); gx('Giao thông hào ' + h.ten + ' (MINH HOẠ)', () => V3(q.x, hG(q.x, q.z), q.z), 3, 600); }
    } else {
      gx('Sân bay Chu Lai — đường băng SATS 1965 (MINH HOẠ)', () => CL, 20, 30000, 'hero ly dich');
      gx('Trực thăng UH-34D (TQLC Mỹ)', () => VG.uh[0].position, 6, 3000, 'hero ly dich');
      gx('Xe lội nước LVTP-5', () => VG.lvt[0].position, 4, 3000, 'hero ly dich');
      gx('Tàu khu trục USS Orleck (DD-886)', () => VG.ham[0].position, 30, 30000, 'hero ly dich');
      gx('Tàu đổ bộ USS Vernon County (LST-1161)', () => VG.ham[1].position, 26, 30000, 'hero ly dich');
      gx('Tàu vận tải tấn công USS Bayfield (APA-33)', () => VG.ham[2].position, 34, 30000, 'hero ly dich');
    } });
  /* phim: ghim địa danh chỉ hiện ở cú đại toàn / toàn (đỡ rối hình) */
  GHIM_SAU.push(() => { for (const L of labels) if (L.grp === 'key' && !L.show) L.show = () => appMode !== 'film' || /Đại toàn|Toàn/.test(shotAt(T).size || ''); });

  // ================================================================== ÂM THANH: nền theo hồi, tiếng nổ theo sự kiện, trực thăng, máy bay, sóng biển
  window.__vt = { VTX, VG, TW, NO, H, M, KS };
  KS.amPlan = (id, t, u) => { const w = TW(t);
    if (id === 'C01') return { gio: 0.15, ak47: 0.35, trucan: 0.3, song: 0.3 };
    if (id === 'C02') return { gio: 0.25, song: 0.2, oto: 0.1 };
    if (id === 'C03') return { gio: 0.3, song: 0.12 };
    if (id === 'C04') return { gio: 0.2, song: 0.15, trucan: t > M('C04', 6) ? 0.2 : 0 };
    if (id === 'C05') return { gio: 0.2, song: 0.35, trucan: t > M('C05', 5) && t < M('C05', 6) ? 0.3 : 0 };
    if (id === 'C06') return { gio: 0.1, song: 0.3, maybay: t > M('C06', 1) ? 0.15 : 0, trucan: t > M('C06', 8) - 6 ? 0.3 : 0, ak47: t > M('C06', 13) ? 0.18 : 0 };
    if (id === 'C07' || id === 'C08' || id === 'C09' || id === 'C10' || id === 'C11') return { gio: 0.08, ak47: 0.34, trucan: id === 'C07' || id === 'C11' ? 0.2 : 0.06, song: id === 'C09' ? 0.25 : 0.05 };
    if (id === 'C12') return { gio: 0.25, ak47: t < M('C12', 3) ? 0.1 : 0 };
    if (id === 'C13') return { gio: 0.3, lua: 0.1 };
    return { gio: 0.2, song: 0.4 }; };
  KS.amThem = (p, cp) => { let uh = 0, mb = 0, xe = 0;
    if (VTG) { for (const o of VTX.uh) if (o.visible) uh = Math.max(uh, clamp(1.1 - cp.distanceTo(o.position) / 900, 0, 1)); if (VTX.ub) for (const U of VTX.ub) if (U.o.visible) uh = Math.max(uh, clamp(1 - cp.distanceTo(U.o.position) / 1200, 0, 1));
      for (const A of VTX.a4) if (A.o.visible) mb = Math.max(mb, clamp(1.2 - cp.distanceTo(A.o.position) / 2500, 0, 1));
      for (const X of VTX.lvt) if (X.o.visible) xe = Math.max(xe, clamp(1 - cp.distanceTo(X.o.position) / 300, 0, 1)); if (VTX.m48) for (const X of VTX.m48) if (X.o.visible && X.chay) xe = Math.max(xe, clamp(1 - cp.distanceTo(X.o.position) / 350, 0, 1)); }
    else { for (const o of VG.uh) if (cp.distanceTo(o.position) < 400) uh = Math.max(uh, 0.6 * clamp(1 - cp.distanceTo(o.position) / 400, 0, 1)); }
    p.trucan = Math.max(p.trucan || 0, 0.8 * uh); p.maybay = Math.max(p.maybay || 0, 0.8 * mb); p.xetang = Math.max(p.xetang || 0, 0.7 * xe); return p; };
  KS.amMoc = () => { const L = [], cp = camera.position, vol = (p, r) => clamp(1.15 - cp.distanceTo(p) / r, 0, 1); if (!VTG) return L;
    for (const e of NO) { if (Math.abs(e.w - TW(T)) > 30) continue; const v = vol(e.p, 3500); if (v > 0.06 && L.length < 300) L.push([e.w + Math.min(2, cp.distanceTo(e.p) / 340) - (TW(T) - T), 'no', 0.6 * v]); }
    for (const b of VTX.ban) { if (Math.abs(b.w - TW(T)) > 30) continue; const D = VTX.dd[b.d], v = vol(D.position, 5000); if (v > 0.05) L.push([b.w - (TW(T) - T), 'daibac', 0.7 * v]); }
    for (const e of VTX.coiBan) { if (Math.abs(e.w - TW(T)) > 30) continue; const v = vol(e.g.position, 1200); if (v > 0.05) L.push([e.w - (TW(T) - T), 'dang', 0.5 * v]); }
    if (VTX.m48D) for (const D of VTX.m48D) if (D.hong < 1e8) L.push([D.hong, 'nongan', 0.9]);
    return L; };
  KS.amLap = () => VTG ? [[M('C07', 1), H('C07').t1, 'no', 0.25, 1.2, 1.6], [H('C08').t0, H('C11').t1, 'no', 0.2, 1.8, 2.4]] : [];

  // ---------------------------------------------------------------- nút Trang chủ, chỗ bắt đầu đi bộ
  KS.veTrang = () => { if (window.HLS_THOAT) return window.HLS_THOAT.mo(); /* nút Thoát chung 01/12/2026 */ const u = (PACK.ui && PACK.ui.trangChu) || '/', ngoai = window.parent !== window && window.parent.__doiTang;
    if (ngoai) { if (/^https?:/.test(u)) window.open(u, '_blank', 'noopener'); else window.parent.__doiTang(''); } else location.href = u; };
  { const tag = document.querySelector('.card.title .tag'); if (tag) { const b = document.createElement('button'); b.id = 'btTrangChu'; b.type = 'button'; b.textContent = '⌂ Trang chủ'; b.title = 'Về Trang chủ'; b.onclick = () => KS.veTrang(); tag.after(b); } }   /* giữ nhãn Tái dựng mô phỏng; nút ⏻ Thoát chung thay cho nút này */
  if (VTG) { const p = AC2.clone().add(V3(-40, 0, 40)); lenDat(p); KS.diBo = [p.x, p.z]; } else { KS.diBo = [CL.x + RW_R.x * 120, CL.z + RW_R.z * 120]; }
}
