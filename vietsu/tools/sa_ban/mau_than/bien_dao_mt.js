// ================================================================== TẾT MẬU THÂN 1968 · dàn cảnh V0 (27/11/2026)
// Kịch bản: KICH_BAN_CLAUDE_12_CANH_60_SHOT.md (anh Thắng, 12 hồi, 60 cú máy); voice là đồng hồ (story.moc['Cxx.n'] = giây bắt đầu câu n).
// Bốn tầng: sai-gon (nội đô, địa hình gói HCM 1975), vung-sai-gon (vùng ven, gói HCM 1975), hue (Huế, DEM + OSM 26/11/2026), mien-nam (toàn miền Nam).
// Mọi vị trí quân, số người, xe, hướng tiến công, chỗ nổ, nhà cửa là TÁI DỰNG MINH HOẠ; mốc, ngày giờ theo sources.json.
// Nhân vật, khí tài dùng lại: bộ đội (Thành cổ / HCM / ĐBP trên không), lính Mỹ, lính VNCH (Khe Sanh), người dân (HCM, Rạch Gầm), M113, M48, xe tải, UH-1, C-130A (HCM), pháo 105 mm (Khe Sanh), Dinh Độc Lập (HCM).
{
  const HOI = {}; for (const c of STORY.scenes) HOI[c.id] = c;
  const H = (id) => HOI[id] || { t0: 1e9, t1: 1e9, shots: [] };
  const MC = STORY.moc || {};
  const M = (id, i) => (MC[id + '.' + i] !== undefined ? MC[id + '.' + i] : H(id).t0);
  const SGN = TANG === 'sai-gon', VG = TANG === 'vung-sai-gon', HUE = TANG === 'hue', MN = TANG === 'mien-nam', KSN = TANG === 'khe-sanh';
  const IT = (INST.tang && INST.tang[TANG]) || {};
  const G3 = (x, z, dy = 0) => V3(x, hG(x, z) + dy, z);
  const PM = (k) => { const v = LL(MOC[k][0], MOC[k][1], 0); v.y = hG(v.x, v.z); return v; };
  const MP = (k) => (IT.moc && IT.moc[k] ? G3(IT.moc[k][0], IT.moc[k][1]) : (MOC[k] ? PM(k) : null));
  const tren = (p, k = 2) => { const g = Math.max(hG(p.x, p.z), tideNow) + k; if (p.y < g) p.y = g; return p; };
  const mat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const rr = rndS(1968);
  const huong = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  const shotT = (id) => { for (const c of STORY.scenes) for (const s of c.shots) if (s.id === id) return s; return { t0: 1e9, t1: 1e9 }; };
  const trong = (t, id, a = 0, b = 0) => t >= H(id).t0 - a && t < H(id).t1 + b;
  const trongCu = (t, id) => { const s = shotT(id); return t >= s.t0 && t < s.t1; };
  const duongD = (k) => (IT.duong && IT.duong[k] && IT.duong[k].length > 1 ? IT.duong[k].map(([x, z]) => V3(x, 0, z)) : null);
  const vungD = (k) => (IT.vung && IT.vung[k] ? IT.vung[k].map(([x, z]) => V3(x, 0, z)) : null);
  const tamOf = (P) => { let x = 0, z = 0; for (const p of P) { x += p.x; z += p.z; } return G3(x / P.length, z / P.length); };
  const diemGan = (P, p) => { let b = [1e9, null]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], c = P[i], dx = c.x - a.x, dz = c.z - a.z, L2 = dx * dx + dz * dz || 1, u = clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / L2, 0, 1), q = V3(a.x + dx * u, 0, a.z + dz * u), d = Math.hypot(q.x - p.x, q.z - p.z); if (d < b[0]) b = [d, q]; } return b; };
  const quangGan = (D, p) => { let b = [1e9, 0]; for (let d = 0; d <= D.L; d += 5) { const q = diemTren(D, d), e = Math.hypot(q.x - p.x, q.z - p.z); if (e < b[0]) b = [e, d]; } return b[1]; };
  const ganNhat = (P, p) => { let b = [1e9, 0, 0]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], c = P[i], dx = c.x - a.x, dz = c.z - a.z, L2 = dx * dx + dz * dz || 1, u = clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / L2, 0, 1), d = Math.hypot(a.x + dx * u - p.x, a.z + dz * u - p.z); if (d < b[0]) b = [d, i, Math.atan2(dx, dz)]; } return b; };
  const napSan = (o) => { const an = [], fc = []; o.traverse((c) => { if (!c.visible) { an.push(c); c.visible = true; } if (c.frustumCulled) { fc.push(c); c.frustumCulled = false; }
      const MM = c.material ? (Array.isArray(c.material) ? c.material : [c.material]) : []; for (const m of MM) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap']) if (m[k]) try { renderer.initTexture(m[k]); } catch (e) {} });
    const v0 = o.visible; o.visible = true; const rt = new THREE.WebGLRenderTarget(1, 1), cu = renderer.getRenderTarget();
    try { renderer.setRenderTarget(rt); renderer.render(scene, camera); } catch (e) { console.warn('nạp sẵn mẫu', e); } renderer.setRenderTarget(cu); rt.dispose();
    o.visible = v0; for (const c of an) c.visible = false; for (const c of fc) c.frustumCulled = true; return o; };
  const lenDat = (p, rMax = 800) => { const kho = (x, z) => hG(x, z) > tideNow + 0.8; const ok = (x, z) => kho(x, z) && kho(x + 8, z) && kho(x - 8, z) && kho(x, z + 8) && kho(x, z - 8);
    if (ok(p.x, p.z)) { p.y = hG(p.x, p.z); return p; } for (let r = 10; r <= rMax; r += 10) for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (ok(x, z)) { p.x = x; p.z = z; p.y = hG(x, z); return p; } } p.y = hG(p.x, p.z); return p; };
  /* mặt sân phẳng (bộ máy đọc PHANG trong hG): khuôn viên Đại sứ quán, Đài phát thanh, Dinh, Kỳ đài */
  const phang = (c, yaw, s0, s1, d0, d1, h) => { PHANG.push({ cx: c.x, cz: c.z, c: Math.cos(yaw), s: Math.sin(yaw), s0, s1, d0, d1, h }); };
  KS.H = H; KS.M = M;
  const gop = (L) => merge(L.map(([geo, c]) => colored(geo.index ? geo.toNonIndexed() : geo, c)));
  const vcMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const vcMat2 = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const cyl = (r1, r2, h, n = 10) => new THREE.CylinderGeometry(r1, r2, h, n);
  const vay = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const dat = (L, x, z, yaw = 0, dy = 0) => { const m = new THREE.Mesh(gop(L), vcMat); m.position.set(x, hG(x, z) + dy, z); m.rotation.y = yaw; scene.add(m); return m; };

  // ---------------------------------------------------------------- bầu trời (MINH HOẠ): nắng khô mùa Tết, chạng vạng, đêm đô thị 1968 (đèn thưa), bình minh, mưa phùn Huế
  Object.assign(SKY, {
    'Nắng Tết': { top: '#5f8fc4', hor: '#d9d4c4', low: '#a29a86', ground: '#7a705a', fog: 0.00004, el: 52, az: 150, sun: '#fff3dc', si: 2.1, hs: '#c7d3e0', hg: '#5c5440', hi: 1.05, cover: 0.25, cc: '#f4efe6', cs: '#99a0aa', exp: 1.0, size: 400, glow: 0.5 },
    'Chạng vạng': { top: '#2a3550', hor: '#c08a62', low: '#5d5a58', ground: '#3d3a33', fog: 0.00005, el: 3, az: 250, sun: '#ffb27a', si: 0.9, hs: '#8890a4', hg: '#3a352b', hi: 0.6, cover: 0.45, cc: '#c9a48c', cs: '#4d4c58', exp: 0.95, size: 1400, glow: 1.2 },
    'Đêm': { top: '#070c1a', hor: '#1f2840', low: '#121722', ground: '#181a20', fog: 0.00004, el: 40, az: 200, sun: '#a8bcff', si: 0.45, hs: '#6a78a0', hg: '#222428', hi: 0.6, cover: 0.3, cc: '#2c3446', cs: '#10131c', exp: 1.35, size: 120, glow: 0.05 },
    'Bình minh': { top: '#4a5f86', hor: '#e2b08a', low: '#8a7f78', ground: '#5c564a', fog: 0.00005, el: 7, az: 112, sun: '#ffc48e', si: 1.3, hs: '#a7b0c2', hg: '#48433a', hi: 0.8, cover: 0.45, cc: '#f1d2bd', cs: '#76727c', exp: 0.95, size: 1400, glow: 1.2 },
    'Mưa phùn': { top: '#6e767c', hor: '#a9aca6', low: '#80827c', ground: '#5e6052', fog: 0.00016, el: 30, az: 160, sun: '#e8e8e2', si: 1.0, hs: '#9aa2a6', hg: '#4a4c40', hi: 1.0, cover: 0.95, cc: '#c8cac4', cs: '#7a7e82', exp: 0.92, size: 600, glow: 0.2 },
    'Trời trong': { top: '#4f86c6', hor: '#dfe4e2', low: '#a6a493', ground: '#77705c', fog: 0.00003, el: 48, az: 140, sun: '#fff7e6', si: 2.0, hs: '#c4d2e2', hg: '#5a5440', hi: 1.05, cover: 0.2, cc: '#f7f4ec', cs: '#9ca4ae', exp: 1.0, size: 400, glow: 0.5 },
  });
  SKYKEYS.length = 0;
  /* V1.0 (kịch bản V2): C01 Khe Sanh ban ngày; C02 chạng vạng → đêm; C03 Khe Sanh ban ngày → chạng vạng; C04–C06 đêm 30 rạng 31/1 (bình minh khi trực thăng hạ nóc toà Đại sứ — M3);
     C07 Huế bình minh → mưa phùn; C08 miền Nam trời trong; C09 tháng 2; C10 tháng 5 → chạng vạng; C11 Mỹ; C12 kết sáng dần */
  SKYKEYS.push([0, 'Trời trong', 0.01], [H('C02').t0, 'Chạng vạng', 0.01], [M('C02', 5), 'Đêm', 4], [H('C03').t0, 'Trời trong', 0.01], [M('C03', 8), 'Chạng vạng', 5]);
  for (const id of ['C04', 'C05', 'C06']) SKYKEYS.push([H(id).t0, 'Đêm', 0.01]);
  SKYKEYS.push([M('C06', 5), 'Bình minh', 5], [shotT('C06-05').t0, 'Đêm', 0.01], [M('C06', 11), 'Bình minh', 4]);
  SKYKEYS.push([H('C07').t0, 'Bình minh', 0.01], [M('C07', 4), 'Mưa phùn', 6], [H('C08').t0, 'Trời trong', 0.01], [H('C09').t0, 'Trời trong', 0.01], [H('C10').t0, 'Trời trong', 0.01],
    [M('C10', 6), 'Chạng vạng', 5], [H('C11').t0, 'Bình minh', 0.01], [H('C12').t0, 'Trời trong', 0.01], [M('C12', 13), 'Nắng Tết', 6]);
  SKYKEYS.sort((a, b) => a[0] - b[0]);
  KS.dem = (t) => { let k = SKYKEYS[0]; for (const x of SKYKEYS) if (t >= x[0]) k = x; return k[1] === 'Đêm'; };
  sky.scale.setScalar(Math.max(1, (R * 3.2) / 100000));

  // ---------------------------------------------------------------- bể đốm sáng / khói (sprite) dùng chung, cấp mỗi khung
  const BE = { a: [], b: [], na: 0, nb: 0 };
  const dom = (cong, mau, x, y, z, s, op) => { const L = cong ? BE.a : BE.b, n = cong ? BE.na++ : BE.nb++; let sp = L[n];
    if (!sp) { sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: NHOE_TEX, transparent: true, depthWrite: false, fog: !cong, blending: cong ? THREE.AdditiveBlending : THREE.NormalBlending })); sp.frustumCulled = false; scene.add(sp); L.push(sp); }
    sp.visible = true; sp.material.color.setHex(mau); sp.position.set(x, y, z); sp.scale.setScalar(s); sp.material.opacity = op; return sp; };
  const domXong = () => { for (let i = BE.na; i < BE.a.length; i++) BE.a[i].visible = false; for (let i = BE.nb; i < BE.b.length; i++) BE.b[i].visible = false; BE.na = BE.nb = 0; };
  const DEN = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight(0xffa860, 0, 1, 1.6); scene.add(l); return l; }); let nDen = 0;
  const denNo = (p, s, k) => { if (nDen >= DEN.length) return; const l = DEN[nDen++]; l.position.copy(p); l.distance = s * 14; l.intensity = 6 * k; };
  /* vụ nổ, đám cháy, khói theo lịch: NO[{t, p, s, chay, het}] — chớp, khói bốc, lửa âm ỉ (MINH HOẠ) */
  const NO = [], KHOI = [];
  const no = (t, p, s = 6, chay = 0) => { NO.push({ t, p, s, chay }); return NO[NO.length - 1]; };
  const khoi = (t0, t1, p, s = 10, mau = 0x2e2a26) => KHOI.push({ t0, t1, p, s, mau });

  // ---------------------------------------------------------------- cờ (vải bay): cờ MTDTGP, cờ VNCH, cờ Mỹ — props/*.png
  const CO = [];
  const texCo = {}; const coTex = (f) => texCo[f] || (texCo[f] = (() => { const t = new THREE.TextureLoader().load(PU(f)); t.colorSpace = THREE.SRGBColorSpace; return t; })());
  const coTao = (f, w, h, p, yaw = 0) => { const g = new THREE.PlaneGeometry(w, h, 16, 8).translate(w / 2, 0, 0), m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: coTex(f), side: THREE.DoubleSide }));
    m.position.copy(p); m.rotation.y = yaw; scene.add(m); const o = { m, p0: g.attributes.position.array.slice(), w, hien: () => true }; CO.push(o); return o; };
  const cotCo = (p, h, r = 0.12) => { const m = new THREE.Mesh(cyl(r, r * 1.3, h, 8).translate(0, h / 2, 0), mat(0xd8d6cf)); m.position.copy(p); scene.add(m); return m; };

  // ---------------------------------------------------------------- nhà phố (placement.json › tang.<tầng>.nha, MINH HOẠ): nhà ống dãy mặt tiền dọc đường OSM, mái ngói, mái tôn
  const NHA = { den: null, nha: IT.nha || [] };
  if ((SGN || HUE) && NHA.nha.length) {
    const TUONG = HUE ? [0xc8bfa8, 0xd6ccb0, 0xb9ae96, 0xe0d8c4, 0xa89c84] : [0xd8cfb4, 0xe6dcc0, 0xc9c1ae, 0xefe8d6, 0xb9a98a, 0xd0c6a2],
      MAI = HUE ? [0x7a4a36, 0x6c4434, 0x5f5a52, 0x83533c] : [0x8a4a32, 0x7a4430, 0x6d6a66, 0x93583a, 0x8a8a84];
    const ONHA = new Map(), O = 700;
    const box = vay(1, 1, 1).translate(0, 0.5, 0), mai = (() => { const A = [-0.5, 0, -0.5], B = [0.5, 0, -0.5], C_ = [0.5, 0, 0.5], D = [-0.5, 0, 0.5], E = [-0.5, 1, 0], F = [0.5, 1, 0];
      const v = [A, E, F, A, F, B, D, C_, F, D, F, E, A, D, E, B, F, C_].flat(), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; })();
    for (const n of NHA.nha) { const key = Math.floor(n[0] / O) + ',' + Math.floor(n[1] / O); if (!ONHA.has(key)) ONHA.set(key, []); ONHA.get(key).push(n); }
    const q4 = new THREE.Quaternion(), Y = V3(0, 1, 0), m4 = new THREE.Matrix4(), cl = new THREE.Color();
    for (const [, L] of ONHA) {
      const th = new THREE.InstancedMesh(box, mat(0xffffff), L.length), mm = new THREE.InstancedMesh(mai, mat(0xffffff, { side: THREE.DoubleSide }), L.length); let cx = 0, cz = 0;
      L.forEach(([x, z, yaw, w, d, h, k], i) => { const y = hG(x, z), hh = HUE ? Math.min(h, 6.8) : h; q4.setFromAxisAngle(Y, yaw);
        th.setMatrixAt(i, m4.compose(V3(x, y, z), q4, V3(w, hh, d))); th.setColorAt(i, cl.setHex(TUONG[(k + i) % TUONG.length]));
        const phangMai = !HUE && (i % 5 === 0);                                                    /* một phần nhà Sài Gòn mái bằng bê tông (MINH HOẠ) */
        mm.setMatrixAt(i, m4.compose(V3(x, y + hh, z), q4, V3(w + 0.3, phangMai ? 0.25 : Math.min(2.4, d * 0.2), d + 0.7))); mm.setColorAt(i, cl.setHex(phangMai ? 0x9d978a : MAI[(k + i) % MAI.length])); cx += x; cz += z; });
      const tam = V3(cx / L.length, 0, cz / L.length);
      for (const m of [th, mm]) { m.userData.tam = tam; m.userData.xa = 3800; m.frustumCulled = true; m.computeBoundingSphere(); scene.add(m); LAYER.nha.push(m); } }
    /* đèn đô thị ban đêm — thưa, vàng (FX02: mức đèn 1968, MINH HOẠ) */
    { const n = Math.min(NHA.nha.length, 5000), pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = NHA.nha[Math.floor(i * NHA.nha.length / n)]; pos.set([a[0] + Math.sin(a[2]) * a[4] * 0.55, hG(a[0], a[1]) + 2.6, a[1] + Math.cos(a[2]) * a[4] * 0.55], i * 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      NHA.den = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffc070, size: 6, sizeAttenuation: true, map: NHOE_TEX, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      NHA.den.frustumCulled = false; scene.add(NHA.den); }
  }
  /* đống gạch, nhà đổ dọc một đoạn phố (C08 Huế, C10 Sài Gòn): nhà trong vùng bán kính r quanh tâm → ẩn bớt mái, thêm gạch vụn, khói (MINH HOẠ) */
  const doNat = (c, r, n, seed) => { const L = [], r2 = rndS(seed);
    for (const h of NHA.nha) { const d = Math.hypot(h[0] - c.x, h[1] - c.z); if (d > r || r2() > 0.55) continue; const y = hG(h[0], h[1]);
      for (let j = 0; j < 4; j++) L.push([vay(1 + r2() * 3, 0.4 + r2() * 1.2, 1 + r2() * 3).rotateY(r2() * 3).translate(h[0] + (r2() - 0.5) * h[3], y + 0.4, h[1] + (r2() - 0.5) * h[4]), [0x8b7d6b, 0x6e6458, 0x9a8a72, 0x5b4b3c, 0x7a4a36][Math.floor(r2() * 5)]]);
      if (r2() < 0.35) L.push([vay(0.4, 2 + r2() * 3, 3 + r2() * 2).rotateY(h[2]).rotateZ(0.25 * (r2() - 0.5)).translate(h[0], y + 1.6, h[1]), 0xb7a888]); if (L.length > n * 5) break; }
    const m = new THREE.Mesh(gop(L.length ? L : [[vay(0.1, 0.1, 0.1), 0]]), vcMat); m.visible = false; scene.add(m); return m; };

  // ---------------------------------------------------------------- mẫu dựng bằng mã (MINH HOẠ)
  const BAO_CAT = 0x9a8a62, TUONG_TRANG = 0xe4e0d4, BE_TONG = 0xbdb8aa;
  /* ụ bao cát hình chữ U (cao 1,2 m) */
  const uBaoCat = (w = 3, d = 2.2) => [[vay(w, 1.2, 0.7).translate(0, 0.6, d / 2), BAO_CAT], [vay(0.7, 1.2, d).translate(-w / 2 + 0.35, 0.6, 0), BAO_CAT], [vay(0.7, 1.2, d).translate(w / 2 - 0.35, 0.6, 0), BAO_CAT], [vay(w + 0.2, 0.15, 0.8).translate(0, 1.25, d / 2), 0x8a7a54]];
  /* hàng rào dây thép gai: cọc + cuộn (dọc trục z cục bộ, dài L) */
  const raoThep = (L) => { const A = []; for (let s = -L / 2; s <= L / 2; s += 3) A.push([cyl(0.05, 0.06, 1.6, 5).translate(0, 0.8, s), 0x5a4a3a]); for (let s = -L / 2; s < L / 2; s += 0.9) A.push([new THREE.TorusGeometry(0.42, 0.02, 4, 10).rotateY(Math.PI / 2).translate(0, 0.45, s), 0x6f6a62]); return A; };
  /* chốt gác: ụ bao cát, rào chắn sơn trắng đỏ, cột đèn */
  const chotGac = () => [...uBaoCat(2.6, 2.2), [vay(6, 0.12, 0.12).translate(4.2, 1.0, 1.4), 0xd8d2c4], [vay(0.15, 1.0, 0.15).translate(1.3, 0.5, 1.4), 0x5a4a3a], [vay(0.15, 1.0, 0.15).translate(7.1, 0.5, 1.4), 0x5a4a3a], [cyl(0.06, 0.08, 4.5, 6).translate(-1.5, 2.25, -1.2), 0x4a4a48]];
  /* xuồng ba lá chở hòm (dài 6 m) */
  const xuongGeo = (() => { const L = [[vay(1.3, 0.45, 6).translate(0, 0.22, 0), 0x5b4632], [vay(1.0, 0.3, 1.2).translate(0, 0.25, 3.2).rotateX(-0.1), 0x5b4632], [vay(1.0, 0.3, 1.2).translate(0, 0.25, -3.2).rotateX(0.1), 0x5b4632]];
    for (let i = 0; i < 4; i++) L.push([vay(0.7, 0.45, 0.6).translate((i % 2 - 0.5) * 0.5, 0.65, -1.2 + Math.floor(i / 2) * 0.8), 0x7a6040]); L.push([vay(1.1, 0.06, 1.6).translate(0, 0.92, -0.8), 0x4a5a3a]); return gop(L); })();
  /* hòm gỗ đạn, thùng tiếp tế (DD07: chỉ hình hộp, không chi tiết chế tạo) */
  const homGo = (w = 0.9, h = 0.45, d = 0.5) => [[vay(w, h, d).translate(0, h / 2, 0), 0x7a6040], [vay(w + 0.02, 0.05, d + 0.02).translate(0, h * 0.3, 0), 0x5a4630], [vay(w + 0.02, 0.05, d + 0.02).translate(0, h * 0.75, 0), 0x5a4630]];
  /* cây (thân + tán) — vùng ven, Huế */
  const cayGeo = gop([[cyl(0.18, 0.28, 5, 6).translate(0, 2.5, 0), 0x4a3a2a], [new THREE.SphereGeometry(2.6, 8, 6).scale(1, 0.8, 1).translate(0, 5.6, 0), 0x3f5e2c]]);
  const dua = gop([[cyl(0.12, 0.2, 9, 6).translate(0, 4.5, 0), 0x5a4a38], ...[0, 1, 2, 3, 4, 5].map((k) => [vay(0.35, 0.05, 3.4).translate(0, 0, 1.6).rotateX(0.5).rotateY(k * 1.05).translate(0, 9, 0), 0x4c7034])]);
  const rungCay = (c, r, n, seed, geo = cayGeo, tranh = null) => { const r2 = rndS(seed), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), L = [];
    for (let i = 0; i < n * 3 && L.length < n; i++) { const a = r2() * 6.283, d = Math.sqrt(r2()) * r, x = c.x + Math.sin(a) * d, z = c.z + Math.cos(a) * d; if (hG(x, z) < tideNow + 0.6) continue; if (tranh && tranh(x, z)) continue; L.push([x, z, 0.7 + r2() * 0.7, r2() * 6]); }
    const im = new THREE.InstancedMesh(geo, vcMat, Math.max(1, L.length)); L.forEach(([x, z, s, y], i) => im.setMatrixAt(i, m4.compose(V3(x, hG(x, z), z), q.setFromAxisAngle(V3(0, 1, 0), y), V3(s, s, s)))); im.count = L.length; im.computeBoundingSphere(); scene.add(im); return im; };

  /* túp lều có bàn bản đồ (MINH HOẠ — vị trí, hình dáng không theo tư liệu). kieu 'ghim': bản đồ, lịch tháng Giêng, ghim đỏ (C01-04); 'dothi': bản đồ chỉ có ký hiệu các trung tâm đô thị, không ký hiệu đơn vị (C02) */
  const taoLeu = (c, kieu = 'ghim', O = {}) => { const L = [[vay(6, 0.1, 5).translate(0, 0.05, 0), 0x6a5a44], [vay(6.4, 0.2, 5.4).translate(0, 2.8, 0), 0x9a8a5a], [cyl(0.08, 0.08, 2.8, 5).translate(-3, 1.4, -2.5), 0x5a4a38], [cyl(0.08, 0.08, 2.8, 5).translate(3, 1.4, -2.5), 0x5a4a38],
      [cyl(0.08, 0.08, 2.8, 5).translate(-3, 1.4, 2.5), 0x5a4a38], [cyl(0.08, 0.08, 2.8, 5).translate(3, 1.4, 2.5), 0x5a4a38], [vay(6.4, 1.4, 0.1).translate(0, 3.4, 0).rotateX(0.4), 0x8a7a4a], [vay(2.2, 0.06, 1.4).translate(0, 0.78, 0), 0x6a4a30],
      [vay(0.08, 0.76, 0.08).translate(-1, 0.38, -0.6), 0x5a3a28], [vay(0.08, 0.76, 0.08).translate(1, 0.38, -0.6), 0x5a3a28], [vay(0.08, 0.76, 0.08).translate(-1, 0.38, 0.6), 0x5a3a28], [vay(0.08, 0.76, 0.08).translate(1, 0.38, 0.6), 0x5a3a28]];
    O.leu = dat(L, c.x, c.z, 0.3, 0); O.leuP = c.clone();
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 340; const x2 = cv.getContext('2d'); x2.fillStyle = '#d9cfae'; x2.fillRect(0, 0, 512, 340);
    x2.strokeStyle = 'rgba(80,60,40,.25)'; for (let i = 0; i < 512; i += 32) { x2.beginPath(); x2.moveTo(i, 0); x2.lineTo(i, 340); x2.stroke(); } for (let j = 0; j < 340; j += 32) { x2.beginPath(); x2.moveTo(0, j); x2.lineTo(512, j); x2.stroke(); }
    x2.strokeStyle = '#5b4b3a'; x2.lineWidth = 3; x2.beginPath(); [[300, 10], [330, 60], [360, 120], [372, 180], [350, 240], [300, 290], [250, 320], [210, 300], [230, 250], [260, 200]].forEach(([a, b], i) => i ? x2.lineTo(a, b) : x2.moveTo(a, b)); x2.stroke();
    if (kieu === 'ghim') { x2.fillStyle = '#9a2a20'; for (const [a, b] of [[310, 60], [340, 150], [262, 286], [300, 250]]) { x2.beginPath(); x2.arc(a, b, 7, 0, 7); x2.fill(); } }
    else { x2.font = 'bold 15px sans-serif'; for (const [a, b, ten] of [[330, 62, 'Huế'], [356, 92, 'Đà Nẵng'], [262, 286, 'Sài Gòn'], [224, 306, 'Cần Thơ']]) { x2.fillStyle = '#7a1a14'; x2.fillRect(a - 7, b - 7, 14, 14); x2.fillStyle = '#2a2a2a'; x2.fillText(ten, a + 12, b + 5); } }
    x2.fillStyle = '#2a2a2a'; x2.font = 'bold 18px sans-serif'; x2.fillText(kieu === 'ghim' ? 'BẢN ĐỒ (MINH HOẠ)' : 'CÁC TRUNG TÂM ĐÔ THỊ (MINH HOẠ)', 20, 30);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const bd = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.33), new THREE.MeshLambertMaterial({ map: tx }));
    bd.rotation.x = -Math.PI / 2; bd.rotation.z = -0.3; bd.position.set(c.x, c.y + 0.82, c.z); scene.add(bd); O.banDo = bd;
    const cv2 = document.createElement('canvas'); cv2.width = 128; cv2.height = 160; const x3 = cv2.getContext('2d'); x3.fillStyle = '#f2ecdc'; x3.fillRect(0, 0, 128, 160); x3.fillStyle = '#a3241c'; x3.fillRect(0, 0, 128, 40); x3.fillStyle = '#fff'; x3.font = 'bold 20px sans-serif'; x3.fillText(kieu === 'ghim' ? 'THÁNG 1' : 'THÁNG 12', kieu === 'ghim' ? 18 : 8, 28);
    x3.fillStyle = '#2a2a2a'; x3.font = 'bold 48px sans-serif'; x3.fillText(kieu === 'ghim' ? '1968' : '1967', 8, 110);
    const t2 = new THREE.CanvasTexture(cv2); t2.colorSpace = THREE.SRGBColorSpace; const lich = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), new THREE.MeshLambertMaterial({ map: t2 }));
    lich.position.set(c.x + Math.sin(0.3) * -2.4, c.y + 1.6, c.z + Math.cos(0.3) * -2.4); lich.rotation.y = 0.3; scene.add(lich);
    if (kieu === 'ghim') { const ghim = new THREE.Mesh(cyl(0.012, 0.012, 0.3, 5).translate(0, 0.15, 0), mat(0xb02a20)); scene.add(ghim); O.ghim = ghim; } return O; };

  // ================================================================== TẦNG SÀI GÒN
  const SG = {}; window.__SG = SG;
  if (SGN) {
    // ---- Toà Đại sứ Mỹ (4 Thống Nhất, nay 4 Lê Duẩn — M4: 10,7833 B · 106,7004 Đ): khuôn viên có tường bao, toà chính 6 tầng có tấm chắn bê tông (MINH HOẠ hình khối)
    { const c = LL(10.7833, 106.7004, 0), LD = duongD('leduan'), [, q0] = LD ? diemGan(LD, c) : [0, null];
      const f = q0 ? c.clone().sub(q0).setY(0).normalize() : V3(0, 0, 1), yaw = Math.atan2(f.x, f.z), r = V3(Math.cos(yaw), 0, -Math.sin(yaw));   /* f: từ đường Thống Nhất (Lê Duẩn) nhìn vào khuôn viên */
      const tam = q0 ? q0.clone().addScaledVector(f, 80 / 2 + 13) : c.clone(); const h0 = Math.max(...[-50, 0, 50].flatMap((a) => [-35, 0, 35].map((b) => hG(tam.x + r.x * a + f.x * b, tam.z + r.z * a + f.z * b))));
      phang(tam, Math.atan2(r.z, r.x) * -1 + 0, -62, 62, -44, 44, h0); /* sân phẳng */
      const W = 116, D = 80, L = [];
      L.push([vay(W, 0.06, D).translate(0, 0.03, 0), 0x6e8a4a]);                                      /* bãi cỏ */
      L.push([vay(40, 0.08, 22).translate(0, 0.07, -D / 2 + 30), 0x9a978e]);                           /* sân trước toà */
      /* toà chính (chancery) 6 tầng, ~32 × 20 m, cao 24 m; mặt trước có tấm chắn bê tông lỗ thông gió (breeze-block) */
      const cz_ = -4; L.push([vay(32, 24, 20).translate(0, 12, cz_), 0xd6d2c6]);
      for (let k = 0; k < 6; k++) for (let j = 0; j < 9; j++) L.push([vay(2.8, 3.0, 0.4).translate(-14 + j * 3.5, 2.4 + k * 3.8, cz_ - 10.6), 0xbdb9ad]);
      for (let k = 0; k < 6; k++) L.push([vay(32.6, 0.4, 0.6).translate(0, 4.1 + k * 3.8, cz_ - 10.5), 0xe8e4d8]);
      L.push([vay(33, 0.5, 21).translate(0, 24.25, cz_), 0x8f8b80], [vay(14, 0.1, 14).translate(4, 24.55, cz_), 0x5a5a56]);   /* sân thượng, bãi đáp trực thăng */
      for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) L.push([vay(a ? 0.6 : 4, 0.02, a ? 4 : 0.6).translate(4 + a * 0.5, 24.62, cz_ + b * 0.0), 0xf0f0e8]);
      /* nhà phụ, nhà ở (villa) trong khuôn viên — một trận đánh kết thúc trong một căn nhà trong khuôn viên (M7) */
      L.push([vay(14, 7, 12).translate(-W / 2 + 14, 3.5, D / 2 - 14), 0xe2dccb], [vay(15, 1.6, 13).translate(-W / 2 + 14, 7.8, D / 2 - 14), 0x7a4a34]);
      L.push([vay(10, 4, 8).translate(W / 2 - 12, 2, D / 2 - 10), 0xd8d2c0]);
      /* chậu cây bê tông tròn trên sân (chỗ nấp) */
      for (let i = 0; i < 8; i++) L.push([cyl(1.1, 0.9, 0.8, 12).translate(-18 + i * 5, 0.4, -D / 2 + 18), 0xbab4a4], [new THREE.SphereGeometry(0.9, 8, 6).translate(-18 + i * 5, 1.2, -D / 2 + 18), 0x4c6a34]);
      SG.dsq = dat(L, tam.x, tam.z, yaw, 0); SG.dsq.position.y = h0;
      /* tường bao cao 2,6 m (đoạn thủng mở ra từ câu "dùng chất nổ mở một lỗ trên tường bao" — M9) */
      const TW = [], cua = -18;
      TW.push([vay(W, 2.6, 0.5).translate(0, 1.3, D / 2), TUONG_TRANG], [vay(0.5, 2.6, D).translate(-W / 2, 1.3, 0), TUONG_TRANG], [vay(0.5, 2.6, D).translate(W / 2, 1.3, 0), TUONG_TRANG]);
      TW.push([vay(W / 2 + cua - 4, 2.6, 0.5).translate(-W / 2 + (W / 2 + cua - 4) / 2, 1.3, -D / 2), TUONG_TRANG], [vay(W / 2 - cua - 4 - 8, 2.6, 0.5).translate(cua + 4 + (W / 2 - cua - 4 - 8) / 2 + 0, 1.3, -D / 2), TUONG_TRANG]);
      TW.push([vay(1.2, 3.2, 1.2).translate(cua - 4.6, 1.6, -D / 2), BE_TONG], [vay(1.2, 3.2, 1.2).translate(cua + 4.6, 1.6, -D / 2), BE_TONG], [vay(7, 0.3, 0.4).translate(cua, 2.2, -D / 2 - 0.3), 0x3a3a38]);   /* cổng xe */
      const lo = W / 2 - 4.3;                                                                           /* chỗ tường bị phá (gần góc khuôn viên, MINH HOẠ) */
      const tuong = new THREE.Mesh(gop(TW), vcMat); tuong.position.copy(SG.dsq.position); tuong.rotation.y = yaw; scene.add(tuong);
      const va = new THREE.Mesh(vay(8, 2.6, 0.5).translate(W / 2 - 4, 1.3, -D / 2), mat(TUONG_TRANG)); const vaLo = new THREE.Mesh(gop([[vay(2.5, 2.6, 0.5).translate(W / 2 - 8 + 1.25, 1.3, -D / 2), TUONG_TRANG], [vay(3.6, 2.6, 0.5).translate(W / 2 - 1.8, 1.3, -D / 2), TUONG_TRANG], [vay(1.8, 0.7, 0.5).translate(lo, 2.25, -D / 2), TUONG_TRANG], [vay(1.6, 0.4, 1.4).rotateY(0.4).translate(lo - 0.3, 0.2, -D / 2 - 0.8), 0xcfcabc], [vay(0.9, 0.3, 1.0).rotateY(1.1).translate(lo + 0.6, 0.15, -D / 2 + 0.9), 0xcfcabc]]), vcMat);
      for (const m of [va, vaLo]) { m.position.copy(SG.dsq.position); m.rotation.y = yaw; scene.add(m); } vaLo.visible = false;
      SG.dsqVa = [va, vaLo]; SG.dsqTam = tam.clone().setY(h0); SG.dsqF = f; SG.dsqR = r; SG.dsqYaw = yaw; SG.dsqW = W; SG.dsqD = D;
      const Lw = (a, b, dy = 0) => tam.clone().addScaledVector(r, a).addScaledVector(f, b).setY(h0 + dy);   /* toạ độ khuôn viên: a dọc tường trước, b vào trong */
      SG.Lw = Lw; SG.dsqLo = Lw(lo, -D / 2); SG.dsqToa = Lw(0, cz_); SG.dsqNoc = Lw(4, cz_, 24.6);
      coTao('props/co-my.png', 3.6, 1.9, Lw(-14, -D / 2 + 26, 11), yaw + Math.PI / 2); cotCo(Lw(-14, -D / 2 + 26), 12); }
    // ---- Đài phát thanh Sài Gòn (3 Phan Đình Phùng, nay Nguyễn Đình Chiểu — vị trí ƯỚC LƯỢNG): toà 3 tầng, cột ăng-ten, tường rào
    { const c0 = LL(10.7893, 106.7007, 0), ND = duongD('nguyendinhchieu'), [, q0] = ND ? diemGan(ND, c0) : [0, null], fv = q0 ? c0.clone().sub(q0).setY(0).normalize() : V3(0, 0, 1), yaw = Math.atan2(fv.x, fv.z), c = q0 ? q0.clone().addScaledVector(fv, 30 + 9) : c0, h0 = hG(c.x, c.z);
      phang(c, -Math.atan2(-Math.sin(yaw), Math.cos(yaw)), -45, 45, -35, 35, h0);
      const L = [[vay(80, 0.06, 60).translate(0, 0.03, 0), 0x8a8a7a], [vay(42, 11, 18).translate(0, 5.5, 4), 0xdcd6c4], [vay(43, 0.6, 19).translate(0, 11.3, 4), 0x9a948a], [vay(16, 4, 8).translate(-14, 2, -14), 0xcfc8b4]];
      for (let k = 0; k < 3; k++) for (let j = 0; j < 10; j++) L.push([vay(2.2, 1.6, 0.2).translate(-18 + j * 4, 2 + k * 3.4, -5.05), 0x3c4650]);
      for (const [a, b] of [[-40, 0], [40, 0]]) L.push([vay(0.4, 2.4, 60).translate(a, 1.2, 0), TUONG_TRANG]); L.push([vay(80, 2.4, 0.4).translate(0, 1.2, 30), TUONG_TRANG], [vay(34, 2.4, 0.4).translate(-23, 1.2, -30), TUONG_TRANG], [vay(34, 2.4, 0.4).translate(23, 1.2, -30), TUONG_TRANG]);
      /* cột ăng-ten giàn thép 40 m */
      for (let k = 0; k < 10; k++) { const s = 1.6 - k * 0.12; L.push([vay(s, 0.12, 0.12).translate(0, 4 + k * 4, 12 + s / 2), 0x9a3a30], [vay(s, 0.12, 0.12).translate(0, 4 + k * 4, 12 - s / 2), 0xd8d2c4]); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) L.push([vay(0.1, 4, 0.1).translate(a * s / 2, 2 + k * 4 + 2, 12 + b * s / 2), k % 2 ? 0x9a3a30 : 0xd8d2c4]); }
      L.push(...uBaoCat(3, 2.2).map(([g, cc]) => [g.translate(-8, 0, -31.5), cc]), ...uBaoCat(3, 2.2).map(([g, cc]) => [g.translate(8, 0, -31.5), cc]));
      SG.dai = dat(L, c.x, c.z, yaw, 0); SG.dai.position.y = h0; const f = V3(Math.sin(yaw), 0, Math.cos(yaw)), r = V3(Math.cos(yaw), 0, -Math.sin(yaw));
      SG.daiP = (a, b, dy = 0) => c.clone().addScaledVector(r, a).addScaledVector(f, b).setY(h0 + dy); SG.daiF = f; SG.daiYaw = yaw;
      coTao('props/co-vnch.png', 3, 2, SG.daiP(0, 4, 13.5), yaw); cotCo(SG.daiP(0, 4, 11.6), 2); }
    // ---- Dinh Độc Lập (mẫu gói HCM 1975: tools/sa_ban/dinh/dung_dinh.py — khánh thành 1966, đúng niên đại 1968)
    { const DO = [27.5, 21], DU = [0.7357, -0.6773], DN = [0.6773, 0.7357];
      const DL = (sd, dd) => [DO[0] + sd * DU[0] + dd * DN[0], DO[1] + sd * DU[1] + dd * DN[1]]; SG.DL = (a, b, dy = 0) => { const [x, y] = DL(a, b); return V3(x, (SG.hDinh || 0) + dy, -y); };
      const hs = []; for (let a = -100; a <= 100; a += 20) for (let b = -90; b <= 140; b += 23) { const [x, y] = DL(a, b); hs.push(hG(x, -y)); } hs.sort((p, q) => p - q); SG.hDinh = hs[Math.floor(hs.length * 0.85)];
      PHANG.push({ cx: DO[0], cz: -DO[1], c: Math.cos(Math.atan2(-DU[1], DU[0])), s: Math.sin(Math.atan2(-DU[1], DU[0])), s0: -110, s1: 110, d0: -100, d1: 146, h: SG.hDinh });
      glbLoad('props/dinh/dinh-doc-lap.glb').then((g) => { const o = g.scene; o.position.set(DO[0], SG.hDinh, -DO[1]); o.rotation.y = -0.7441; scene.add(o); SG.dinh = o; LAYER.xe.push(o); napSan(o); }).catch((e) => console.warn('Dinh', e));
      /* ụ bao cát, lính gác trước cổng (MINH HOẠ) */
      for (const a of [-22, 22]) { const p = SG.DL(a, 162); dat(uBaoCat(3.2, 2.4), p.x, p.z, Math.atan2(DN[0], -DN[1]) + Math.PI, 0); }
      SG.dinhCong = SG.DL(0, 158); coTao('props/co-vnch.png', 4, 2.7, SG.DL(0, -6, 33), -0.7441 + Math.PI / 2); }
    // ---- Bộ Tổng tham mưu (nay Bộ Tư lệnh Quân khu 7 — OSM): tường rào, cổng, vài khối nhà (MINH HOẠ)
    { const P = vungD('qk7'); if (P) { const L = []; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], d = a.distanceTo(b), m = a.clone().lerp(b, 0.5);
          const g = vay(0.4, 2.8, d).translate(0, 1.4, 0).rotateY(Math.atan2(b.x - a.x, b.z - a.z)).translate(m.x, hG(m.x, m.z), m.z); L.push([g, 0xd9d2bc]); }
        const c = tamOf(P); for (let i = 0; i < 9; i++) { const x = c.x + ((i % 3) - 1) * 90, z = c.z + (Math.floor(i / 3) - 1) * 70; L.push([vay(48, 9 + (i % 2) * 3, 16).translate(x, hG(x, z) + 4.5, z), 0xd6cfb8], [vay(49, 0.6, 17).translate(x, hG(x, z) + 9.5 + (i % 2) * 3, z), 0x8a5038]); }
        const m = new THREE.Mesh(gop(L), vcMat); scene.add(m);
        /* cổng (điểm tường gần đường Hoàng Văn Thụ nhất) */
        const HVT = duongD('hoangvanthu'); let best = [1e9, P[0]]; if (HVT) for (const p of P) { const d = ganNhat(HVT, p)[0]; if (d < best[0]) best = [d, p]; }
        SG.jgsCong = G3(best[1].x, best[1].z); SG.jgsTam = c; const yc = huong(c, SG.jgsCong);
        const fo = V3(Math.sin(yc), 0, Math.cos(yc)); SG.jgsF = fo; const rt = V3(fo.z, 0, -fo.x);
        for (const s of [-1, 1]) { const p = SG.jgsCong.clone().addScaledVector(rt, s * 7).addScaledVector(fo, -4); dat(uBaoCat(3, 2.4), p.x, p.z, yc, 0); }
        dat([[vay(1.2, 3.6, 1.2).translate(-4, 1.8, 0), BE_TONG], [vay(1.2, 3.6, 1.2).translate(4, 1.8, 0), BE_TONG], [vay(9.5, 0.8, 1).translate(0, 3.6, 0), BE_TONG]], SG.jgsCong.x, SG.jgsCong.z, yc + Math.PI / 2, 0);
        coTao('props/co-vnch.png', 3, 2, SG.jgsCong.clone().addScaledVector(fo, -18).setY(SG.jgsCong.y + 10), yc + Math.PI / 2); cotCo(SG.jgsCong.clone().addScaledVector(fo, -18), 10); } }
    // ---- Tân Sơn Nhất: hàng rào chu vi (OSM), ụ bao cát, nhà chứa máy bay, công sự (MINH HOẠ)
    { const P = vungD('tsn'); if (P) { const L = []; SG.tsnTam = tamOf(P);
        for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], d = a.distanceTo(b); for (let s = 0; s < d; s += 9) { const x = a.x + (b.x - a.x) * s / d, z = a.z + (b.z - a.z) * s / d; L.push([cyl(0.06, 0.07, 2, 4).translate(x, hG(x, z) + 1, z), 0x5a5a50]); }
          const m = a.clone().lerp(b, 0.5); L.push([vay(0.05, 0.05, d).rotateY(Math.atan2(b.x - a.x, b.z - a.z)).translate(m.x, hG(m.x, m.z) + 1.4, m.z), 0x7a7a72], [vay(0.05, 0.05, d).rotateY(Math.atan2(b.x - a.x, b.z - a.z)).translate(m.x, hG(m.x, m.z) + 0.7, m.z), 0x7a7a72]); }
        /* ụ bao cát rải theo chu vi phía tây, tây nam */
        const xL = P.map((p) => p.x), x0 = Math.min(...xL);
        P.forEach((p, i) => { if (i % 6 || p.x > x0 + 900) return; const v = SG.tsnTam.clone().sub(p).setY(0).normalize(), q = p.clone().addScaledVector(v, 18); for (const [g, cc] of uBaoCat(3.2, 2.4)) L.push([g.rotateY(Math.atan2(-v.x, -v.z)).translate(q.x, hG(q.x, q.z), q.z), cc]); });
        scene.add(new THREE.Mesh(gop(L), vcMat));
        /* nhà chứa máy bay, kho, bãi đỗ cạnh đường băng 07L/25R */
        const rw = duongD('rw_07L_25R'); if (rw) { const a = rw[0], b = rw[rw.length - 1], fw = b.clone().sub(a).normalize(), rv = V3(fw.z, 0, -fw.x); SG.rwA = a; SG.rwB = b; SG.rwF = fw; SG.rwR = rv;
          const LH = []; for (let i = 0; i < 6; i++) { const p = a.clone().lerp(b, 0.25 + i * 0.07).addScaledVector(rv, -260); LH.push([vay(40, 12, 50).rotateY(Math.atan2(fw.x, fw.z)).translate(p.x, hG(p.x, p.z) + 6, p.z), 0xa9a69c], [cyl(25, 25, 40, 10, 1).rotateZ(Math.PI / 2).scale(1, 0.25, 1).rotateY(Math.atan2(fw.x, fw.z) + Math.PI / 2).translate(p.x, hG(p.x, p.z) + 12, p.z), 0x8f8c84]); }
          scene.add(new THREE.Mesh(gop(LH), vcMat)); SG.bai = (i, k) => a.clone().lerp(b, 0.28 + i * 0.05).addScaledVector(rv, -150 - k * 40).setY(hG(a.x, a.z)); } } }
    // ---- căn cứ, chốt gác trên đường (C01, C04): chốt gác dọc Hoàng Văn Thụ, Lê Duẩn, CMT8
    SG.chot = [];
    for (const [k, u, s] of [['hoangvanthu', 0.35, 1], ['hoangvanthu', 0.7, -1], ['leduan', 0.3, 1], ['leduan', 0.75, -1], ['cmt8', 0.5, 1], ['nguyendinhchieu', 0.85, 1], ['lythuongkiet', 0.45, -1]]) {
      const P = duongD(k); if (!P) continue; const D = duong(P.map((p) => [p.x, -p.z])), q = diemTren(D, D.L * u), x = q.x - Math.cos(q.yaw) * 9 * s, z = q.z + Math.sin(q.yaw) * 9 * s;
      dat(chotGac(), x, z, q.yaw + (s > 0 ? Math.PI / 2 : -Math.PI / 2), 0); SG.chot.push(G3(x, z)); }
    /* lửa đèn dầu trong lều (đêm C01-04 trở đi, ban ngày không thấy) — bàn tay đánh dấu mục tiêu: một cây ghim đỏ đặt dần lên bản đồ */
    // ---- đường phố cho xe, người
    const DS = (k) => { const P = duongD(k); return P ? duong(P.map((p) => [p.x, -p.z])) : null; };
    SG.dHVT = DS('hoangvanthu'); SG.dLD = DS('leduan'); SG.dCMT8 = DS('cmt8'); SG.dLTK = DS('lythuongkiet'); SG.dNDC = DS('nguyendinhchieu'); SG.dMDC = DS('macdinhchi'); SG.dNT = DS('nguyentrai');
    /* V1.0 · C04-01, C04-02: điểm tập kết của một đội biệt động bên đường Thống Nhất (MINH HOẠ — vị trí, số người không theo tư liệu), hòm vũ khí có nắp mở (chỉ hình hộp, DD07) */
    if (SG.dLD) { const D = SG.dLD; SG.dTK = D.L * 0.52; const q = diemTren(D, SG.dTK); SG.tapYaw = q.yaw + Math.PI / 2; SG.tapKet = lenDat(G3(q.x - Math.cos(q.yaw) * 10, q.z + Math.sin(q.yaw) * 10), 60);
      const c = SG.tapKet; dat(homGo(1.1, 0.5, 0.6), c.x + 0.9, c.z - 0.6, 0.3, 0); SG.homNap = new THREE.Mesh(vay(1.1, 0.06, 0.6).translate(0, 0, 0.3), mat(0x6a5038)); scene.add(SG.homNap);
      const q2 = diemTren(D, D.L * 0.3); SG.chotLD = SG.chot[2] || null; SG.chotF = V3(Math.sin(q2.yaw), 0, Math.cos(q2.yaw)); }
    // ---- C10: phố hư hại gần trường đua Phú Thọ (Chợ Lớn) — vị trí MINH HOẠ
    SG.pt = lenDat(LL(10.7640, 106.6600, 0)); SG.ptNat = doNat(SG.pt, 260, 200, 77); SG.dPT = SG.dLTK ? quangGan(SG.dLTK, SG.pt) : 0;
    if (SG.dLTK) { const q = diemTren(SG.dLTK, SG.dPT + 40); SG.giu = G3(q.x - Math.cos(q.yaw) * 8, q.z + Math.sin(q.yaw) * 8); SG.giuF = V3(-Math.sin(q.yaw), 0, -Math.cos(q.yaw)); }   /* C09-03, C09-04: dãy nhà bộ đội giữ (MINH HOẠ) */
    if (SG.dLTK) { const q = diemTren(SG.dLTK, SG.dPT + 60); SG.qy = G3(q.x - Math.cos(q.yaw) * 7.5, q.z + Math.sin(q.yaw) * 7.5); SG.qyYaw = q.yaw; dat([[vay(4.5, 0.08, 3).translate(0, 0.04, 0), 0x6a6a5a], ...uBaoCat(4.6, 3.4).map(([g, c]) => [g, c])], SG.qy.x, SG.qy.z, q.yaw, 0); }
    /* C12-03: tĩnh vật giữa đổ nát — lá thư, cành mai, bánh tét, ấm chén, xe đạp đổ (MINH HOẠ) */
    { const L = [[vay(0.32, 0.005, 0.22).rotateY(0.3).translate(0.2, 0.32, 0), 0xf1ead6], [vay(0.28, 0.004, 0.2).rotateY(-0.2).translate(0.45, 0.33, 0.12), 0xe8e0c8], [vay(1.4, 0.3, 0.9).translate(0.3, 0.15, 0), 0x8b7d6b],
        [cyl(0.07, 0.07, 0.34, 10).rotateZ(Math.PI / 2).translate(-0.3, 0.37, 0.2), 0x4f6a2e], [cyl(0.09, 0.07, 0.12, 10).translate(-0.1, 0.36, -0.25), 0xdcd8cc], [cyl(0.03, 0.025, 0.05, 8).translate(0.05, 0.33, -0.32), 0xdcd8cc],
        [new THREE.TorusGeometry(0.34, 0.03, 6, 16).rotateX(Math.PI / 2).translate(1.2, 0.04, 0.7), 0x2a2a2a], [new THREE.TorusGeometry(0.34, 0.03, 6, 16).rotateX(Math.PI / 2).translate(2.25, 0.04, 0.7), 0x2a2a2a], [vay(1.1, 0.04, 0.05).translate(1.72, 0.06, 0.7), 0x3a4a3a],
        [cyl(0.015, 0.025, 1.0, 5).rotateZ(0.5).translate(-0.6, 0.75, -0.1), 0x4a3424], [cyl(0.01, 0.015, 0.5, 5).rotateZ(-0.4).translate(-0.35, 1.05, -0.1), 0x4a3424], [cyl(0.12, 0.1, 0.3, 10).translate(-0.75, 0.45, -0.1), 0x8a5a3a]];
      for (let k = 0; k < 26; k++) L.push([new THREE.SphereGeometry(0.035, 6, 4).translate(-0.85 + rr() * 0.7, 0.85 + rr() * 0.55, -0.1 + (rr() - 0.5) * 0.3), 0xf2c21a]);
      SG.tinh = dat(L, SG.pt.x + 9, SG.pt.z + 1.4, 0.4, 0); SG.tinh.visible = false; }
  }

  // ================================================================== TẦNG VÙNG VEN SÀI GÒN (C02): đường hành quân trong rừng ven sông, xuồng, hầm, cơ sở
  const VV = {};
  if (VG) {
    /* chỗ dựng: ven sông Sài Gòn phía tây bắc thành phố (vùng Củ Chi – Hóc Môn), toạ độ MINH HOẠ — dò bờ sông trên mặt nạ nước */
    const goc = LL(10.985, 106.575, 0); let bo = null;
    for (let r = 0; r < 9000 && !bo; r += 120) for (let k = 0; k < 36 && !bo; k++) { const a = k * Math.PI / 18, x = goc.x + Math.sin(a) * r, z = goc.z + Math.cos(a) * r; if (hG(x, z) < tideNow && hG(x + 260, z) > tideNow + 0.5) bo = V3(x, 0, z); }
    VV.song = bo || goc; VV.bo = lenDat(VV.song.clone().add(V3(240, 0, 0)), 3000);
    const c = VV.bo; VV.rung = rungCay(c, 900, 1400, 11, cayGeo); rungCay(c, 900, 260, 12, dua);
    VV.duong = []; for (let i = 0; i <= 12; i++) { const x = c.x + 40 + i * 55, z = c.z - 400 + i * 70 + Math.sin(i * 0.9) * 30; VV.duong.push([x, -z]); }
    VV.D = duong(VV.duong);
    /* đường mòn: dải đất */
    { const L = []; for (let i = 1; i < VV.duong.length; i++) { const a = VV.duong[i - 1], b = VV.duong[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < d; s += 6) { const x = a[0] + (b[0] - a[0]) * s / d, z = -(a[1] + (b[1] - a[1]) * s / d); L.push([vay(2.4, 0.06, 6.4).rotateY(Math.atan2(b[0] - a[0], -(b[1] - a[1]))).translate(x, hG(x, z) + 0.04, z), 0x7a6648]); } }
      scene.add(new THREE.Mesh(gop(L), vcMat2)); }
    /* xuồng trên sông */
    VV.xuong = []; const sv = VV.song; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(xuongGeo, vcMat); scene.add(m); VV.xuong.push(m); }
    /* hầm bí mật dưới nền một túp nhà lá: nắp hầm, hòm gỗ (MINH HOẠ, không thể hiện cách chế tạo) */
    { const p = lenDat(c.clone().add(V3(260, 0, 520))), L = [[vay(7, 0.1, 6).translate(0, 0.05, 0), 0x6a5a44], [vay(7.4, 0.25, 6.4).translate(0, 3.0, 0), 0x9a8a5a], ...[[-3.4, -2.9], [3.4, -2.9], [-3.4, 2.9], [3.4, 2.9]].map(([a, b]) => [cyl(0.1, 0.1, 3, 5).translate(a, 1.5, b), 0x5a4a38]),
        [vay(7.4, 0.15, 3.8).translate(0, 3.5, -1.6).rotateX(0.35), 0x9a8a5a], [vay(7.4, 0.15, 3.8).translate(0, 3.5, 1.6).rotateX(-0.35), 0x9a8a5a], [vay(1.6, 0.2, 1.4).translate(1.5, 0.02, 0.8), 0x2a2018]];
      for (let i = 0; i < 6; i++) L.push(...homGo().map(([g, cc]) => [g.translate(1.0 + (i % 3) * 0.95, 0.05 + Math.floor(i / 3) * 0.46, -1.2), cc]));
      VV.ham = dat(L, p.x, p.z, 0.4, 0); VV.hamP = p; VV.nap = new THREE.Mesh(vay(1.3, 0.08, 1.1), mat(0x6a5038)); scene.add(VV.nap); }
    /* cơ sở nội thành (C02-04): dãy nhà phố mẫu gói HCM ở rìa Sài Gòn – Gia Định, đèn dầu, bàn, máy thu thanh (MINH HOẠ) */
    VV.coSo = lenDat(LL(10.8035, 106.6905, 0), 600);
    /* dãy nhà phố một trệt một lầu, mái ngói, mặt tiền nhìn +z (hình khối MINH HOẠ); nhà thứ ba mở cửa, đèn dầu */
    { const p = VV.coSo, L = []; for (let i = 0; i < 6; i++) { const x = -15 + i * 5.2, mau = [0xd8cfb4, 0xe6dcc0, 0xc9c1ae, 0xefe8d6, 0xb9a98a, 0xd0c6a2][i];
        if (i !== 2) L.push([vay(5.0, 6.4, 12).translate(x, 3.2, -6), mau]); else L.push([vay(0.2, 6.4, 12).translate(x - 2.4, 3.2, -6), mau], [vay(0.2, 6.4, 12).translate(x + 2.4, 3.2, -6), mau], [vay(5.0, 6.4, 0.2).translate(x, 3.2, -11.9), mau], [vay(5.0, 3.6, 0.2).translate(x, 4.6, -0.1), mau], [vay(5.0, 0.2, 12).translate(x, 2.85, -6), 0x6a5a48], [vay(5.0, 0.05, 12).translate(x, 0.03, -6), 0x7a6a52]);
        L.push([vay(5.2, 0.25, 1.4).translate(x, 3.3, 0.6), 0x8a7a64], [new THREE.ConeGeometry(4.2, 2.2, 4, 1).rotateY(Math.PI / 4).scale(0.85, 1, 1.9).translate(x, 7.5, -6), 0x8a4a32]);
        if (i !== 2) L.push([vay(3.2, 2.6, 0.08).translate(x, 1.3, 0.02), 0x5a4632]); }
      dat(L, p.x, p.z, 0, 0); }
    { const p = VV.coSo, L = [[vay(1.8, 0.06, 1.0).translate(0, 0.76, 0), 0x6a4a30], [vay(0.08, 0.74, 0.08).translate(-0.8, 0.37, -0.4), 0x5a3a28], [vay(0.08, 0.74, 0.08).translate(0.8, 0.37, 0.4), 0x5a3a28], [vay(0.08, 0.74, 0.08).translate(-0.8, 0.37, 0.4), 0x5a3a28], [vay(0.08, 0.74, 0.08).translate(0.8, 0.37, -0.4), 0x5a3a28],
        [vay(0.42, 0.26, 0.2).translate(0.4, 0.92, 0.1), 0x3a2a20], [cyl(0.05, 0.05, 0.02, 10).rotateX(Math.PI / 2).translate(0.32, 0.95, 0.21), 0xd8c89a], [vay(0.5, 0.01, 0.36).translate(-0.4, 0.79, 0), 0xefe8d2], [cyl(0.07, 0.09, 0.22, 8).translate(-0.1, 0.9, -0.25), 0xc9b070]];
      VV.ban = dat(L, p.x - 4.6, p.z - 1.0, 0, 0); VV.banP = G3(p.x - 4.6, p.z - 1.0); }
    VV.den = new THREE.PointLight(0xffb060, 0, 14, 1.6); VV.den.position.copy(VV.banP).add(V3(-0.1, 1.2, -0.25)); scene.add(VV.den);
    /* V1.0 · C02-01, C02-02: lều chỉ huy trong rừng ven sông — bàn bản đồ chỉ có ký hiệu các trung tâm đô thị (kịch bản: không bịa toạ độ đơn vị, không mô phỏng một cuộc họp cụ thể) */
    VV.leu = taoLeu(lenDat(c.clone().add(V3(-120, 0, 260)), 400), 'dothi');
    VV.denLeu = new THREE.PointLight(0xffb060, 0, 12, 1.6); VV.denLeu.position.copy(VV.leu.leuP).add(V3(0.6, 1.6, 0.4)); scene.add(VV.denLeu);
    /* V1.0 · C10: một đồn phòng thủ ở vùng ven (đợt tháng 5/1968) — đồn vuông tường đất, bốn lô cốt góc, rào dây thép gai, nhà lính, tháp canh, cờ VNCH.
       Vị trí, kích thước, số người: MINH HOẠ (kịch bản: "các vị trí ở vùng ven Sài Gòn – Gia Định", không nêu tên đồn) */
    { const p = lenDat(c.clone().add(V3(1300, 0, -900)), 1500), y = hG(p.x, p.z), W = 110, L = [], DAT = 0x7a6448;
      for (const [a, b, w, d] of [[0, -W / 2, W, 4], [0, W / 2, W, 4], [-W / 2, 0, 4, W], [W / 2, 0, 4, W]]) L.push([vay(w, 2.6, d).translate(a, 1.3, b), DAT], [vay(w + 0.4, 0.6, d + 0.4).translate(a, 2.7, b), 0x6a5a40]);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) L.push([cyl(5, 5.6, 3.6, 8).translate(a * W / 2, 1.8, b * W / 2), 0x8a8274], [cyl(5.4, 5.4, 0.5, 8).translate(a * W / 2, 3.8, b * W / 2), 0x6e6a5e]);
      for (let i = 0; i < 3; i++) L.push([vay(26, 3.2, 8).translate(-24 + i * 24, 1.6, 18), 0xbdb4a0], [vay(27, 0.3, 9).translate(-24 + i * 24, 3.35, 18), 0x6d6a66]);
      L.push([vay(3, 9, 3).translate(-30, 4.5, -30), 0x6a5a44], [vay(4.4, 0.4, 4.4).translate(-30, 9.2, -30), 0x5a4a38], [cyl(0.08, 0.1, 12, 6).translate(0, 6, -8), 0xd8d6cf]);
      for (const [a, b, yw, Lr] of [[0, -W / 2 - 18, 0, W + 36], [0, W / 2 + 18, 0, W + 36], [-W / 2 - 18, 0, Math.PI / 2, W + 36], [W / 2 + 18, 0, Math.PI / 2, W + 36]]) for (const [g, cc] of raoThep(Lr)) L.push([g.rotateY(yw + Math.PI / 2).translate(a, 0, b), cc]);
      VV.don = dat(L, p.x, p.z, 0.2, 0); VV.donP = p.clone().setY(y); VV.donYaw = 0.2; VV.donW = W;
      VV.dP = (a, b, dy = 0) => { const cs = Math.cos(0.2), sn = Math.sin(0.2), x = p.x + a * cs + b * sn, z = p.z - a * sn + b * cs; return V3(x, hG(x, z) + dy, z); };
      coTao('props/co-vnch.png', 2.4, 1.6, VV.dP(0, -8, 11.4), 0.2 + Math.PI / 2);
      /* bìa rừng phía tây nam đồn: chỗ xuất phát, trận địa cối (MINH HOẠ) */
      rungCay(VV.dP(-260, 300), 220, 420, 13, cayGeo); VV.coi = [VV.dP(-330, 380), VV.dP(-290, 420), VV.dP(-370, 340)]; }
  }

  // ================================================================== TẦNG HUẾ (C07 — V1.0)
  const HU = {}; window.__HU = HU;
  if (HUE) {
    /* tường thành: dọc các đường bao OSM (quan hệ "Vòng Thành") — cao 6,6 m, gạch vồ rêu phong (MINH HOẠ, chưa phân biệt mặt trong/ngoài, pháo đài) */
    { const T_ = IT.vung && IT.vung.tuong ? IT.vung.tuong : [], L = [];
      for (const P of T_) for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], d = Math.hypot(bx - ax, bz - az); if (d < 0.5) continue; const yw = Math.atan2(bx - ax, bz - az);
        for (let s = 0; s < d; s += 14) { const e = Math.min(14, d - s), x = ax + (bx - ax) * (s + e / 2) / d, z = az + (bz - az) * (s + e / 2) / d, y = Math.max(hG(x, z), tideNow + 0.4);
          L.push([vay(1.6, 6.6, e + 0.1).rotateY(yw).translate(x, y + 3.3 - 0.6, z), s % 28 < 14 ? 0x55524b : 0x4f4c46], [vay(1.7, 1.6, e + 0.1).rotateY(yw).translate(x, y + 0.2, z), 0x7a5444], [vay(2.0, 0.5, e + 0.1).rotateY(yw).translate(x, y + 6.0, z), 0x56663e]); } }
      if (L.length) { HU.tuong = new THREE.Mesh(gop(L), vcMat); scene.add(HU.tuong); } }
    /* ---- hình khối dùng chung cho công trình Huế (theo ảnh anh Thắng gửi 27/11): khối tường đá xám đen vát chân, lan can có trụ, mái ngói hai lớp */
    const DA = 0x4f4d47, DA2 = 0x5d5a52, DA3 = 0x45433e, GACH_DO = 0x8a5a44, NGOI_VANG = 0xd9a536, NGOI_XANH = 0x3f6b4c, GO_DO = 0x7e2f22, LAN_CAN = 0x6a665c;
    /* khối lăng trụ vát: P đáy (mảng V3, cùng chiều), cao h, mặt trên co về tâm theo tỉ lệ k (tường xây nghiêng như Kỳ đài, thành) */
    const khoiVat = (P, h, k, y0 = 0) => { const c = P.reduce((a, q) => a.add(V3(q.x / P.length, 0, q.z / P.length)), V3(0, 0, 0)), T_ = P.map((q) => V3(c.x + (q.x - c.x) * k, 0, c.z + (q.z - c.z) * k)), v = [];
      for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], a2 = T_[i], b2 = T_[(i + 1) % P.length]; v.push(a.x, y0, a.z, b.x, y0, b.z, b2.x, y0 + h, b2.z, a.x, y0, a.z, b2.x, y0 + h, b2.z, a2.x, y0 + h, a2.z); }
      for (let i = 1; i < T_.length - 1; i++) v.push(T_[0].x, y0 + h, T_[0].z, T_[i + 1].x, y0 + h, T_[i + 1].z, T_[i].x, y0 + h, T_[i].z);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return { g, top: T_ }; };
    /* lan can: tường thấp 0,8 m dọc mép đa giác, trụ vuông có núm tròn mỗi ~6 m */
    const lanCan = (P, y, L, mau = LAN_CAN) => { for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], d = a.distanceTo(b), yw = Math.atan2(b.x - a.x, b.z - a.z), m = a.clone().lerp(b, 0.5);
        L.push([vay(0.45, 0.8, d).rotateY(yw).translate(m.x, y + 0.4, m.z), mau]);
        for (let s_ = 0; s_ <= d; s_ += 6) { const q = a.clone().lerp(b, s_ / d); L.push([vay(0.6, 1.1, 0.6).translate(q.x, y + 0.55, q.z), mau], [new THREE.SphereGeometry(0.32, 8, 6).translate(q.x, y + 1.3, q.z), 0x9a8a62]); } } };
    const chuNhat = (c, f, r, w, d) => [c.clone().addScaledVector(r, -w / 2).addScaledVector(f, -d / 2), c.clone().addScaledVector(r, w / 2).addScaledVector(f, -d / 2), c.clone().addScaledVector(r, w / 2).addScaledVector(f, d / 2), c.clone().addScaledVector(r, -w / 2).addScaledVector(f, d / 2)];
    /* mái hai lớp kiểu cung đình (giản lược): khối hông mái + đầu hồi, góc đao cong lên */
    const mai2 = (L, c, f, r, w, d, y, h, mau) => { const yaw = Math.atan2(f.x, f.z);
      L.push([new THREE.ConeGeometry(1, 1, 4, 1).rotateY(Math.PI / 4).scale(w * 0.74, h, d * 0.74).rotateY(yaw).translate(c.x, y + h / 2, c.z), mau], [vay(w * 0.62, h * 0.35, 0.5).rotateY(yaw).translate(c.x, y + h * 0.95, c.z), mau]);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = c.clone().addScaledVector(r, a * w * 0.5).addScaledVector(f, b * d * 0.5); L.push([new THREE.ConeGeometry(0.22, 1.4, 5).rotateZ(-a * 0.8).rotateX(b * 0.8).rotateY(yaw).translate(q.x, y + 0.5, q.z), mau]); } };
    /* tầng lầu gỗ: sàn, hàng cột đỏ, lan can */
    const lauGo = (L, c, f, r, w, d, y, h) => { L.push([vay(w, 0.4, d).rotateY(Math.atan2(f.x, f.z)).translate(c.x, y + 0.2, c.z), 0x6a4a34]);
      const nw = Math.max(2, Math.round(w / 3.2)), nd = Math.max(2, Math.round(d / 3.2));
      for (let i = 0; i <= nw; i++) for (const b of [-1, 1]) { const q = c.clone().addScaledVector(r, -w / 2 + w * i / nw).addScaledVector(f, b * d / 2); L.push([cyl(0.22, 0.22, h, 6).translate(q.x, y + h / 2, q.z), GO_DO]); }
      for (let i = 1; i < nd; i++) for (const a of [-1, 1]) { const q = c.clone().addScaledVector(r, a * w / 2).addScaledVector(f, -d / 2 + d * i / nd); L.push([cyl(0.22, 0.22, h, 6).translate(q.x, y + h / 2, q.z), GO_DO]); }
      L.push([vay(w * 0.86, h * 0.8, d * 0.7).rotateY(Math.atan2(f.x, f.z)).translate(c.x, y + h * 0.45, c.z), 0x9a4632]);
      for (const b of [-1, 1]) L.push([vay(w, 0.7, 0.12).rotateY(Math.atan2(f.x, f.z)).translate(c.x + f.x * b * d / 2, y + 0.75, c.z + f.z * b * d / 2), 0xc8a050]); };
    /* cổng thành (12 cổng còn lại): khối đá có cửa vòm, vọng lâu mái hai lớp (MINH HOẠ) */
    { const CG = (IT.vung && IT.vung.cong) || {}, L = [], kt0 = vungD('kinhthanh'), kc = kt0 ? tamOf(kt0) : V3(0, 0, 0);
      for (const [ten, [x, z]] of Object.entries(CG)) { if (ten === 'Ngọ Môn') continue; const y = hG(x, z), f = V3(x - kc.x, 0, z - kc.z).normalize(), r = V3(f.z, 0, -f.x), c = V3(x, 0, z);
        L.push([vay(12, 7, 10).rotateY(Math.atan2(f.x, f.z)).translate(x, y + 3.5, z), DA2], [vay(3.4, 4.2, 10.4).rotateY(Math.atan2(f.x, f.z)).translate(x, y + 2.1, z), 0x1c1a18]);
        lauGo(L, c, f, r, 9, 6, y + 7, 3.2); mai2(L, c, f, r, 11, 8, y + 10.2, 2.6, ten.includes('Ngăn') || ten.includes('Quảng Đức') ? NGOI_VANG : NGOI_XANH); }
      if (L.length) scene.add(new THREE.Mesh(gop(L), vcMat)); }
    /* NGỌ MÔN (theo ảnh: nền đá xám đen hình chữ U, năm lối vào; trên nền là lầu Ngũ Phụng hai tầng — mái giữa ngói vàng, hai bên và hai cánh ngói xanh, cột gỗ son đỏ) — nền theo đường bao OSM */
    { const NP = vungD('ngomon'), KD0 = vungD('kydai'); if (NP) { const P = NP.slice(0, -1), c = tamOf(P), y = Math.max(...P.map((q) => hG(q.x, q.z))), kd0 = KD0 ? tamOf(KD0) : c.clone().add(V3(100, 0, 100));
        const f = V3(kd0.x - c.x, 0, kd0.z - c.z).normalize(), r = V3(f.z, 0, -f.x), L = []; HU.ngomon = c.clone().setY(y); HU.nmF = f; HU.nmR = r;
        const sh = new THREE.Shape(P.map((q) => new THREE.Vector2(q.x, -q.z))), g = new THREE.ExtrudeGeometry(sh, { depth: 5.4, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); L.push([g, DA]);
        const mt = c.clone().addScaledVector(f, 9.6);                                                            /* mặt tiền (phía Kỳ đài) */
        for (const [a, w_, h_] of [[0, 4.2, 4.0], [-6.5, 3.2, 3.4], [6.5, 3.2, 3.4]]) { const q = mt.clone().addScaledVector(r, a); L.push([vay(w_, h_, 0.3).rotateY(Math.atan2(f.x, f.z)).translate(q.x, y + h_ / 2, q.z), 0x161412], [cyl(w_ / 2, w_ / 2, 0.3, 14, 1).rotateX(Math.PI / 2).rotateY(Math.atan2(f.x, f.z)).translate(q.x, y + h_, q.z), 0x161412]); }
        for (const a of [-1, 1]) { const q = c.clone().addScaledVector(r, a * 22).addScaledVector(f, 14); L.push([vay(0.3, 3.0, 2.8).rotateY(Math.atan2(f.x, f.z)).translate(q.x - r.x * a * 3.6, y + 1.5, q.z - r.z * a * 3.6), 0x161412]); }
        lanCan(P, y + 5.4, L, 0x8a7a5c);
        const y1 = y + 5.4; lauGo(L, c.clone().addScaledVector(f, 1.5), f, r, 22, 12, y1, 4.2); mai2(L, c.clone().addScaledVector(f, 1.5), f, r, 25, 15, y1 + 4.2, 2.2, NGOI_VANG);
        lauGo(L, c.clone().addScaledVector(f, 1.5), f, r, 14, 8, y1 + 6.4, 3.4); mai2(L, c.clone().addScaledVector(f, 1.5), f, r, 17, 11, y1 + 9.8, 3.0, NGOI_VANG);
        for (const a of [-1, 1]) { const q = c.clone().addScaledVector(r, a * 17).addScaledVector(f, 1.5); lauGo(L, q, f, r, 10, 10, y1, 3.8); mai2(L, q, f, r, 12.5, 12.5, y1 + 3.8, 2.4, NGOI_XANH); }
        for (const a of [-1, 1]) { const q = c.clone().addScaledVector(r, a * 24).addScaledVector(f, 13); lauGo(L, q, f, r, 8, 9, y1, 3.4); mai2(L, q, f, r, 10.5, 11.5, y1 + 3.4, 2.4, NGOI_XANH); lauGo(L, q, f, r, 5, 5, y1 + 5.8, 2.6); mai2(L, q, f, r, 7, 7, y1 + 8.4, 2.0, NGOI_XANH); }
        /* sân trước Ngọ Môn lát gạch đỏ (giữa Ngọ Môn và Kỳ đài) */
        const s2 = chuNhat(c.clone().lerp(kd0, 0.5), f, r, 120, kd0.distanceTo(c) - 60).map((q) => [q.x, q.z]);
        { const sh2 = new THREE.Shape(s2.map(([x_, z_]) => new THREE.Vector2(x_, -z_))), g2 = new THREE.ShapeGeometry(sh2); g2.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g2, mat(0x7d6c5e)); m.position.y = Math.max(hG(c.x, c.z), hG(kd0.x, kd0.z)) + 0.15; scene.add(m); }
        scene.add(new THREE.Mesh(gop(L), vcMat)); } }
    /* KỲ ĐÀI (theo ảnh: pháo đài năm cạnh nhô ra hào nước — đường bao OSM; trên đó hai tầng đài chữ nhật xây đá xám đen, tường vát, lan can có trụ;
       tầng giữa có cửa vòm, tầng trên có hai vọng canh mái ngói ở hai góc; cột cờ cao, hai sàn đứng, dây néo). Cao ba tầng ~17,4 m; kích thước từng tầng, cột cờ năm 1968: ƯỚC LƯỢNG */
    { const KP = vungD('kydai'); const P = KP ? KP.slice(0, -1) : null; if (P) { const c = tamOf(P), y = Math.min(...P.map((q) => hG(q.x, q.z))), NM = HU.ngomon || c.clone().add(V3(-100, 0, -100));
        const f = V3(c.x - NM.x, 0, c.z - NM.z).normalize(), r = V3(f.z, 0, -f.x), L = [];
        const t1 = khoiVat(P, 6.0, 0.94, y); L.push([t1.g, DA3]); lanCan(t1.top, y + 6.0, L);
        { const sh = new THREE.Shape(t1.top.map((q) => new THREE.Vector2(q.x, -q.z))), g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); g.translate(0, y + 6.02, 0); L.push([g, GACH_DO]); }
        const c2 = c.clone().addScaledVector(f, 4), t2 = khoiVat(chuNhat(c2, f, r, 56, 40), 5.6, 0.92, y + 6); L.push([t2.g, DA]); lanCan(t2.top, y + 11.6, L);
        { const sh = new THREE.Shape(t2.top.map((q) => new THREE.Vector2(q.x, -q.z))), g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); g.translate(0, y + 11.62, 0); L.push([g, 0x6a5448]); }
        const c3 = c2.clone().addScaledVector(f, 2), t3 = khoiVat(chuNhat(c3, f, r, 34, 24), 5.8, 0.9, y + 11.6); L.push([t3.g, DA2]); lanCan(t3.top, y + 17.4, L);
        { const sh = new THREE.Shape(t3.top.map((q) => new THREE.Vector2(q.x, -q.z))), g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); g.translate(0, y + 17.42, 0); L.push([g, 0x6a5448]); }
        /* cửa vòm tầng giữa (mặt nhìn về Ngọ Môn) */
        { const q = c2.clone().addScaledVector(f, -20.3); L.push([vay(2.6, 2.8, 0.3).rotateY(Math.atan2(f.x, f.z)).translate(q.x, y + 7.4, q.z), 0x161412], [cyl(1.3, 1.3, 0.3, 14, 1).rotateX(Math.PI / 2).rotateY(Math.atan2(f.x, f.z)).translate(q.x, y + 8.8, q.z), 0x161412]); }
        /* hai vọng canh ở hai góc tầng trên */
        for (const a of [-1, 1]) { const q = c3.clone().addScaledVector(r, a * 13).addScaledVector(f, 8); L.push([vay(3.2, 2.6, 3.2).rotateY(Math.atan2(f.x, f.z)).translate(q.x, y + 17.4 + 1.3, q.z), 0x7a7262]); mai2(L, q, f, r, 4.4, 4.4, y + 20.0, 1.6, 0x4a4a44); }
        scene.add(new THREE.Mesh(gop(L), vcMat));
        HU.kd = c.clone().setY(y); HU.kdTop = c3.clone().setY(y + 17.4); HU.kdYaw = Math.atan2(f.x, f.z); HU.kdF = f;
        /* cột cờ: thân thép sẫm 30 m, hai sàn đứng, dây néo tới bốn góc tầng trên (MINH HOẠ — cột năm 1968 cần đối chiếu ảnh) */
        const CP = [[cyl(0.32, 0.45, 30, 10).translate(0, 15, 0), 0x2e2e2c], [cyl(1.0, 1.0, 0.25, 12).translate(0, 11, 0), 0x2e2e2c], [cyl(0.8, 0.8, 0.25, 12).translate(0, 20, 0), 0x2e2e2c], [cyl(1.4, 1.6, 0.6, 12).translate(0, 0.3, 0), 0x4a4a46]];
        const cot = new THREE.Mesh(gop(CP), vcMat); cot.position.copy(HU.kdTop); scene.add(cot);
        const dv = []; for (const q of t3.top) for (const hh of [11, 20]) dv.push(q.x, y + 17.4 + 1.0, q.z, HU.kdTop.x, HU.kdTop.y + hh, HU.kdTop.z);
        const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(dv, 3)); scene.add(new THREE.LineSegments(dg, new THREE.LineBasicMaterial({ color: 0x3a3a38 })));
        HU.coMT = coTao('props/co-mtdtgp.png', 10.5, 7, HU.kdTop.clone().add(V3(0.4, 26, 0)), HU.kdYaw + Math.PI / 2);
        HU.coVN = coTao('props/co-vnch.png', 10.5, 7, HU.kdTop.clone().add(V3(0.4, 26, 0)), HU.kdYaw + Math.PI / 2); } }
    /* HOÀNG THÀNH, ĐẠI NỘI (theo ảnh chụp từ trên cao: trục dọc Ngọ Môn – Thái Hoà – Tử Cấm Thành, điện mái ngói vàng trên trục, các cung điện mái đỏ cam hai bên, sân cỏ, hồ;
       Điện Thái Hoà, Kiến Trung theo đường bao OSM; năm 1968 nhiều công trình trong Tử Cấm Thành đã đổ nát — giản lược, MINH HOẠ) */
    { const NM = HU.ngomon, f = HU.nmF || V3(0, 0, 1), r = HU.nmR || V3(1, 0, 0); if (NM) { const L = [], Bk = (q) => q.clone().addScaledVector(f, -1);
        const dien = (q, w, d, h, maiMau, tuongMau = GO_DO) => { const y = hG(q.x, q.z); L.push([vay(w + 2, 0.8, d + 2).rotateY(Math.atan2(f.x, f.z)).translate(q.x, y + 0.4, q.z), 0x8a8274], [vay(w, h, d).rotateY(Math.atan2(f.x, f.z)).translate(q.x, y + 0.8 + h / 2, q.z), tuongMau]); mai2(L, q, f, r, w + 3, d + 3, y + 0.8 + h, Math.max(2.4, h * 0.6), maiMau); };
        const TH = vungD('thaihoa'); const th = TH ? tamOf(TH.slice(0, -1)) : NM.clone().addScaledVector(f, -110); dien(th, 40, 28, 6.5, NGOI_VANG);
        const KT_ = vungD('kientrung'); if (KT_) dien(tamOf(KT_.slice(0, -1)), 34, 20, 9, 0x8a8a84, 0xd8c890);   /* Điện Kiến Trung kiểu Âu (đã hư hại 1968) */
        dien(NM.clone().addScaledVector(f, -70), 20, 8, 4, NGOI_VANG);                                       /* cầu Trung Đạo, nghi môn: giản lược thành một nhà cửa */
        for (const [a, b, w, d, h, m] of [[0, -230, 30, 20, 6, NGOI_VANG], [0, -300, 26, 16, 5.5, NGOI_VANG], [-95, -150, 26, 14, 5, 0xb5532e], [95, -150, 26, 14, 5, 0xb5532e], [-150, -320, 30, 18, 5, 0xb5532e], [150, -320, 30, 18, 5, 0xb5532e],
          [-170, -90, 22, 14, 5, 0xb5532e], [170, -90, 22, 14, 5, 0xb5532e], [-120, -420, 34, 20, 6, 0xb5532e], [120, -420, 34, 20, 6, 0xb5532e]]) dien(NM.clone().addScaledVector(r, a).addScaledVector(f, b), w, d, h, m);
        scene.add(new THREE.Mesh(gop(L), vcMat)); } }
    /* CẦU TRƯỜNG TIỀN (1899; theo ảnh: sáu nhịp vòm thép "răng lược" sơn bạc trên trụ đá; mỗi nhịp ~67 m) — giàn: biên trên cong, thanh đứng, thanh chéo, giằng ngang trên.
       Một nhịp bị đánh sập trong trận Huế tháng 2/1968 — nhịp nào cần đối chiếu (đang để nhịp thứ tư, MINH HOẠ) */
    { const P = duongD('truongtien'); if (P) { const A = P[0], B = P[P.length - 1], tot = A.distanceTo(B), f = B.clone().sub(A).normalize(), r = V3(f.z, 0, -f.x), yw = Math.atan2(f.x, f.z), yD = tideNow + 5.5, nh = tot / 6, L = [], Lg = [], BAC = 0xc9cdd0, BAC2 = 0xaeb3b6;
        const thanh = (L_, p, q, day, mau = BAC) => { const d = p.distanceTo(q), m = p.clone().lerp(q, 0.5), g = vay(day, day, d), o = new THREE.Object3D(); o.position.copy(m); o.lookAt(q); o.updateMatrix(); g.applyMatrix4(o.matrix); L_.push([g, mau]); };
        for (let k = 0; k < 6; k++) { const L_ = k === 3 ? Lg : L, s0 = k * nh, gc = (s_) => A.clone().addScaledVector(f, s0 + s_), cao = (u) => 1.2 + 7.2 * Math.sin(Math.PI * u);
          const mc = gc(nh / 2); L_.push([vay(6.4, 0.7, nh).rotateY(yw).translate(mc.x, yD, mc.z), 0x6a6862]);
          for (const sg of [-1, 1]) { const N = 12, pt = (i) => gc(nh * i / N).addScaledVector(r, sg * 3.4).setY(yD + cao(i / N)), pd = (i) => gc(nh * i / N).addScaledVector(r, sg * 3.4).setY(yD + 0.4);
            for (let i = 0; i < N; i++) { thanh(L_, pt(i), pt(i + 1), 0.5); thanh(L_, pd(i), pd(i + 1), 0.45, BAC2); thanh(L_, pd(i), pt(i), 0.22); thanh(L_, i % 2 ? pd(i) : pd(i + 1), i % 2 ? pt(i + 1) : pt(i), 0.18); }
            thanh(L_, pd(N), pt(N), 0.22); }
          for (let i = 1; i < 12; i += 2) { const q = gc(nh * i / 12), h_ = cao(i / 12); if (h_ < 5) continue; thanh(L_, q.clone().addScaledVector(r, -3.4).setY(yD + h_), q.clone().addScaledVector(r, 3.4).setY(yD + h_), 0.2); }
          /* trụ cầu: khối đá bầu dục */
          if (k > 0) { const q = gc(0); L.push([cyl(1.6, 1.9, yD + 2, 14).scale(1, 1, 4.2).rotateY(yw).translate(q.x, (yD - 2) / 2, q.z), 0x8a8478]); } }
        HU.cau = new THREE.Mesh(gop(L), vcMat); scene.add(HU.cau); HU.nhipGay = new THREE.Mesh(gop(Lg), vcMat); scene.add(HU.nhipGay); HU.cauP = P; HU.cauTam = A.clone().lerp(B, 0.5).setY(yD); } }
    /* Phu Văn Lâu, thuyền trên sông Hương */
    { const P = vungD('phuvanlau'); if (P) { const c = tamOf(P); const y = hG(c.x, c.z), f = HU.kdF || V3(0, 0, 1), r = V3(f.z, 0, -f.x), L = [[vay(18, 1.0, 13).rotateY(Math.atan2(f.x, f.z)).translate(c.x, y + 0.5, c.z), 0x8a8274]]; /* Phu Văn Lâu: lầu hai tầng mái ngói vàng (giản lược) */
        lauGo(L, c, f, r, 14, 9, y + 1, 4); mai2(L, c, f, r, 17, 12, y + 5, 2.2, NGOI_VANG); lauGo(L, c, f, r, 9, 6, y + 7.2, 2.8); mai2(L, c, f, r, 12, 9, y + 10, 2.4, NGOI_VANG); scene.add(new THREE.Mesh(gop(L), vcMat)); } }
    HU.ghe = []; { const P = HU.cauP; if (P) for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(xuongGeo, vcMat); m.scale.set(1.2, 1.2, 1.5); const p = P[0].clone().lerp(P[P.length - 1], 0.2 + i * 0.12), f = P[P.length - 1].clone().sub(P[0]).normalize(), rv = V3(-f.z, 0, f.x);
        p.addScaledVector(rv, (i % 2 ? 1 : -1) * (120 + i * 40)); if (hG(p.x, p.z) < tideNow) { m.position.set(p.x, tideNow - 0.1, p.z); m.rotation.y = Math.atan2(rv.x, rv.z); scene.add(m); HU.ghe.push(m); } } }
    /* cây xanh Huế (MINH HOẠ) */
    { const O_ = new Set(); for (const h of NHA.nha) O_.add(Math.floor(h[0] / 12) + ',' + Math.floor(h[1] / 12)); const tuong = new Set(); for (const P of (IT.vung && IT.vung.tuong) || []) for (const [x, z] of P) tuong.add(Math.floor(x / 30) + ',' + Math.floor(z / 30));
      rungCay(V3(0, 0, 0), 3800, 2600, 21, cayGeo, (x, z) => O_.has(Math.floor(x / 12) + ',' + Math.floor(z / 12)) || tuong.has(Math.floor(x / 30) + ',' + Math.floor(z / 30))); }
    /* C08-03: tường gạch đổ, vật dụng gia đình giữa đổ nát — bàn thờ nhỏ, ghế, nồi, xe đạp, chiếu (MINH HOẠ) */
    { const q = lenDat((MP('thuongtu') || V3(0, 0, 0)).clone().add(V3(60, 0, 80)), 400); HU.vo = q; const L = [];
      L.push([vay(2.2, 2.6, 0.35).translate(-2.4, 1.3, -1.2), 0xb9ae96], [vay(1.4, 1.1, 0.35).translate(-0.6, 0.55, -1.2), 0xb9ae96], [vay(1.6, 0.4, 0.35).rotateZ(0.5).translate(0.8, 0.6, -1.25), 0xb9ae96]);
      for (let k = 0; k < 18; k++) L.push([vay(0.25 + rr() * 0.35, 0.08 + rr() * 0.12, 0.12 + rr() * 0.12).rotateY(rr() * 3).translate(-1 + rr() * 2.8, 0.06, -0.8 + rr() * 1.4), [0x9a5a3e, 0x8b4b34, 0xa86a4a][k % 3]]);
      L.push([vay(1.0, 0.06, 0.5).translate(-2.2, 0.82, -0.7), 0x5a3a22], [vay(0.06, 0.8, 0.06).translate(-2.65, 0.4, -0.5), 0x5a3a22], [vay(0.06, 0.8, 0.06).translate(-1.75, 0.4, -0.5), 0x5a3a22], [cyl(0.1, 0.08, 0.12, 10).translate(-2.2, 0.91, -0.7), 0x8a7a5a]);
      L.push([vay(0.45, 0.04, 0.45).rotateX(1.2).translate(0.3, 0.25, 0.4), 0x6a4a30], [cyl(0.2, 0.16, 0.18, 12).translate(1.1, 0.09, 0.2), 0x3a3a36], [vay(1.4, 0.02, 0.9).rotateY(0.3).translate(-0.4, 0.02, 0.3), 0xcab88a]);
      L.push([new THREE.TorusGeometry(0.34, 0.03, 6, 16).rotateX(Math.PI / 2).translate(1.6, 0.04, -0.4), 0x2a2a2a], [new THREE.TorusGeometry(0.34, 0.03, 6, 16).rotateX(Math.PI / 2).translate(2.6, 0.04, -0.2), 0x2a2a2a], [vay(1.05, 0.04, 0.05).rotateY(-0.2).translate(2.1, 0.06, -0.3), 0x3a4a3a]);
      HU.voM = dat(L, q.x, q.z, 0.3, 0); HU.voM.visible = false; }
    /* phố hư hại (C08): Đông Ba, Thượng Tứ, Nam sông Hương */
    { const t_ = MP('thuongtu') || V3(0, 0, 0); let b = [1e9, null]; for (const h of NHA.nha) { const d = Math.hypot(h[0] - t_.x, h[1] - t_.z); if (d < b[0] && d > 120) b = [d, h]; } HU.natP = b[1] ? G3(b[1][0], b[1][1]) : t_; }
    HU.nat = [doNat(HU.natP, 200, 160, 90), doNat(MP('dongba') || V3(0, 0, 0), 380, 260, 91), doNat(MP('thuongtu') || V3(0, 0, 0), 300, 200, 92), doNat(MP('quochoc') || V3(0, 0, 0), 320, 200, 93)];
    /* vùng kiểm soát (C07-05, C08-05): lớp phủ màu trên mặt đất — ĐỎ: Quân Giải phóng kiểm soát (phần lớn Kinh thành, một phần bờ Nam), XANH: Mang Cá (Sư đoàn 1 VNCH), khu bờ Nam quân Mỹ giữ (M2). Ranh giới, nhịp co dần: MINH HOẠ */
    { const KT = vungD('kinhthanh'); HU.vungDo = null;
      const mk = (P, mau) => { const s = new THREE.Shape(P.map((p) => new THREE.Vector2(p.x, p.z))); const g = new THREE.ShapeGeometry(s); g.rotateX(Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: mau, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
        m.position.y = 22; m.renderOrder = 5; scene.add(m); return m; };
      if (KT) { const c = tamOf(KT); HU.ktTam = c; HU.vungDo = mk(KT.map((p) => p.clone()), 0xd0302a); HU.vungDo.userData.c = c; }
      const mc = MP('mangca'); if (mc) { const P = []; for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; P.push(V3(mc.x + Math.sin(a) * 260, 0, mc.z + Math.cos(a) * 200)); } HU.vungMC = mk(P, 0x2f63c4); }
      const qh = MP('quochoc'), tt = HU.cauP ? HU.cauP[HU.cauP.length - 1] : null; if (qh && tt) { const c = qh.clone().lerp(tt, 0.6), P = []; for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; P.push(V3(c.x + Math.sin(a) * 220, 0, c.z + Math.cos(a) * 160)); } HU.vungNam = mk(P, 0x2f63c4); HU.namTam = G3(c.x, c.z); } }
    /* mưa phùn: hạt mưa quanh máy quay */
    { const n = 2600, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([(rr() - 0.5) * 220, rr() * 120, (rr() - 0.5) * 220], i * 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      HU.mua = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfd6dc, size: 0.18, transparent: true, opacity: 0.55, depthWrite: false })); HU.mua.frustumCulled = false; scene.add(HU.mua); }
  }

  // ================================================================== TẦNG MIỀN NAM (C08 — V1.0): điểm giao tranh theo lịch, Đà Nẵng, Đường 9 – Khe Sanh
  const MNX = { diem: [] };
  if (MN) {
    const ky = (k) => { const v = PM(k); v.y = Math.max(hG(v.x, v.z), 0) + 600; return v; };
    /* đợt sớm rạng sáng 30/1 (M5, M8): Đà Nẵng, Nha Trang, Pleiku, Buôn Ma Thuột, Hội An, Quy Nhơn, Kon Tum; đêm 30 rạng 31/1: Sài Gòn, Huế, Cần Thơ… (lời dẫn) */
    for (const [k, dot, keo] of [['danang', 1, 1], ['nhatrang', 1, 1], ['pleiku', 1, 1], ['banmethuot', 1, 1], ['hoian', 1, 1], ['quinhon', 1, 1], ['kontum', 1, 1], ['saigon', 2, 3], ['hue', 2, 3], ['cantho', 2, 1]])
      if (MOC[k]) MNX.diem.push({ k, p: ky(k), dot, keo, ph: rr() });
    /* V1.0 · C08: tỉnh lỵ, thị xã có mũi tiến công trên bản đồ D4 (toạ độ tỉnh lỵ 1968 gần đúng) — chấm nhỏ */
    for (const [la, lo] of [[16.75, 107.19], [15.57, 108.48], [15.12, 108.80], [13.09, 109.30], [11.57, 108.99], [10.93, 108.10], [11.55, 107.81], [11.94, 108.44], [12.0, 107.69], [11.83, 106.99], [11.31, 106.10], [10.98, 106.65], [10.95, 106.82],
      [10.93, 107.24], [10.50, 107.17], [10.36, 106.67], [10.36, 106.36], [10.24, 106.37], [10.25, 105.97], [10.70, 105.12], [10.01, 105.08], [9.78, 105.47], [9.60, 105.97], [9.29, 105.72], [9.18, 105.15]]) { const v = LL(la, lo, 0); v.y = Math.max(hG(v.x, v.z), 0) + 600; MNX.diem.push({ k: '', p: v, dot: 3, keo: 1, ph: rr() }); }
    MNX.ks = MOC.khesanh ? ky('khesanh') : null;
  }

  // ================================================================== TẦNG KHE SANH – TÀ CƠN (C01, C03 — V1.0)
  /* Căn cứ Tà Cơn theo gói Khe Sanh 1968 (sơ đồ căn cứ M32 của gói đó, khớp vào bản đồ): đường băng ~99°, dài 1.190 m; hàng rào ngoài; hầm bao cát, lều, kho đạn,
     trận địa pháo 105 mm của TQLC Mỹ. Đường mòn hành quân, lều chỉ huy, chiến hào vây lấn, hướng pháo, tuyến rải bom B-52: MINH HOẠ (kịch bản: không bịa vị trí trận địa) */
  const KX = {}; window.__KX = KX;
  if (KSN) {
    const TC = PM('tacon'); KX.tc = TC; const r3 = rndS(1967);
    const SD = { cx: 628.5, cy: 185.5, s: 2.347 }, mp = (px, py) => [TC.x + (px - SD.cx) * SD.s, TC.z + (py - SD.cy) * SD.s];
    const RW_A = mp(378, 147), RW_B = mp(879, 224), RWH = Math.atan2(RW_B[0] - RW_A[0], -(RW_B[1] - RW_A[1])), fx = Math.sin(RWH), fz = -Math.cos(RWH), rx = -fz, rz = fx;
    const dd = (u, v) => [TC.x + fx * u + rx * v, TC.z + fz * u + rz * v]; KX.dd = (u, v, dy = 0) => { const [x, z] = dd(u, v); return V3(x, hG(x, z) + dy, z); }; KX.rwYaw = Math.atan2(fx, fz);
    const RAO = [[25, 50], [55, 22], [110, 8], [170, 5], [230, 18], [262, 55], [300, 92], [340, 95], [450, 82], [530, 105], [600, 127], [700, 150], [790, 172], [860, 192], [905, 214],
      [908, 240], [880, 262], [835, 282], [820, 300], [810, 340], [770, 375], [700, 375], [650, 345], [600, 310], [530, 282], [450, 318], [400, 365], [350, 435], [300, 405], [250, 365],
      [200, 330], [178, 295], [140, 285], [100, 250], [30, 210]].map(([a, b]) => mp(a, b));
    const tamRao = RAO.reduce((c, p) => [c[0] + p[0] / RAO.length, c[1] + p[1] / RAO.length], [0, 0]); KX.tamRao = G3(tamRao[0], tamRao[1]);
    const trongDa = (x, z, P = RAO) => { let o = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) o = !o; } return o; };
    const coGiao = (P, k) => P.map(([x, z]) => [tamRao[0] + (x - tamRao[0]) * k, tamRao[1] + (z - tamRao[1]) * k]);
    const denRW = (x, z) => { const u = (x - TC.x) * fx + (z - TC.z) * fz, v = (x - TC.x) * rx + (z - TC.z) * rz; return Math.abs(u) < 640 ? Math.abs(v) : 1e9; };
    const dai = (P, w, mau, dy = 0.06, h = 0.12) => { const L = []; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], d = Math.hypot(bx - ax, bz - az), yw = Math.atan2(bx - ax, bz - az);
        for (let s_ = 0; s_ < d; s_ += 8) { const e = Math.min(8, d - s_), x = ax + (bx - ax) * (s_ + e / 2) / d, z = az + (bz - az) * (s_ + e / 2) / d; L.push([vay(w, h, e + 0.4).rotateY(yw).translate(x, hG(x, z) + dy, z), mau]); } }
      const m = new THREE.Mesh(gop(L), vcMat); scene.add(m); return m; };
    KX.trongDa = trongDa;
    const rw = []; for (let k = 0; k <= 34; k++) rw.push(dd(-595 + k * 35, 0)); dai(rw, 26, 0x8c918e, 0.1);           /* đường băng tấm nhôm AM-2: xám bạc */
    dai([...RAO, RAO[0]], 3, 0x8a8170, 0.08, 0.5); dai([...coGiao(RAO, 0.95), coGiao(RAO, 0.95)[0]], 2.4, 0x4a3a28, 0.03);   /* hàng rào dây thép gai, chiến hào trong rào */
    { const P = mp(372, 128), Q = mp(402, 158); for (let z = P[1]; z <= Q[1]; z += 12) dai([[P[0], z], [Q[0], z]], 12, 0x7f847f, 0.08); }        /* sân đỗ đầu tây */
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s1 = V3(1, 1, 1), up = V3(0, 1, 0);
    const PIT = []; for (const [px, py] of [[352, 212], [626, 232]]) for (let k = 0; k < 3; k++) { const [x, z] = mp(px + (k - 1) * 16, py + (k % 2) * 9); PIT.push(G3(x, z)); } KX.PIT = PIT;
    { const u = new THREE.InstancedMesh(new THREE.TorusGeometry(4.6, 0.75, 6, 20).rotateX(Math.PI / 2), mat(0x9c8660), PIT.length); PIT.forEach((p, i) => u.setMatrixAt(i, m4.makeScale(1, 1.2, 1).setPosition(p.x, p.y + 0.55, p.z))); scene.add(u); }
    const bao = new THREE.InstancedMesh(vay(7, 2.2, 4), mat(0x9c8660), 300), lieu = new THREE.InstancedMesh(vay(14, 3.4, 6), mat(0x4f5a3c), 46); let nb = 0, nl = 0; KX.bunker = [];
    const [bx0, bz0] = mp(20, 0), [bx1, bz1] = mp(830, 440);
    for (let i = 0; i < 3000 && (nb < 300 || nl < 46); i++) { const x = bx0 + r3() * (bx1 - bx0), z = bz0 + r3() * (bz1 - bz0);
      if (!trongDa(x, z, coGiao(RAO, 0.92)) || denRW(x, z) < 45 || PIT.some((p) => Math.hypot(x - p.x, z - p.z) < 14)) continue;
      const y = hG(x, z); q.setFromAxisAngle(up, RWH + (r3() - 0.5) * 0.6);
      if (r3() < 0.84 && nb < 300) { m4.compose(V3(x, y + 1.0, z), q, s1); bao.setMatrixAt(nb++, m4); KX.bunker.push(G3(x, z)); } else if (nl < 46) { m4.compose(V3(x, y + 1.6, z), q, s1); lieu.setMatrixAt(nl++, m4); } }
    bao.count = nb; lieu.count = nl; scene.add(bao, lieu);
    const kho = (px, py) => { const [kx, kz] = mp(px, py), k = new THREE.InstancedMesh(vay(5, 2.5, 5), mat(0x6e6a52), 24);
      for (let i = 0; i < 24; i++) { const x = kx + (i % 6 - 2.5) * 9, z = kz + (Math.floor(i / 6) - 1.5) * 9; m4.compose(V3(x, hG(x, z) + 1.3, z), q.identity(), s1); k.setMatrixAt(i, m4); } scene.add(k); return G3(kx, kz); };
    KX.kho = kho(700, 250); kho(470, 240);
    { const [tx_, tz_] = mp(565, 160); dat([[vay(5, 14, 5).translate(0, 7, 0), 0x8a8676], [vay(7, 3, 7).translate(0, 15.5, 0), 0x5a6a6a]], tx_, tz_, RWH, 0); KX.thap = G3(tx_, tz_);
      cotCo(G3(tx_ + 14, tz_ + 6), 12); coTao('props/co-my.png', 3.2, 1.7, G3(tx_ + 14, tz_ + 6).add(V3(0, 11, 0)), KX.rwYaw + Math.PI / 2); }
    KX.apron = G3(...mp(387, 143)); KX.apronYaw = KX.rwYaw;
    /* rừng quanh căn cứ (vùng trống trong rào, đường băng chừa lại) */
    rungCay(TC, 6500, 5200, 31, cayGeo, (x, z) => trongDa(x, z, coGiao(RAO, 1.35)) || denRW(x, z) < 160);
    /* C01-02: đường mòn hành quân trong rừng phía tây nam (MINH HOẠ hướng, cách căn cứ trên 3 km) */
    { const A = TC.clone().add(V3(-4300, 0, 3100)); KX.duong = []; for (let i = 0; i <= 16; i++) { const x = A.x + i * 120 + Math.sin(i * 0.8) * 40, z = A.z - i * 45 + Math.cos(i * 1.1) * 35; KX.duong.push([x, -z]); }
      KX.D = duong(KX.duong); dai(KX.duong.map(([x, y]) => [x, -y]), 2.2, 0x7a6648, 0.05); const mid = A.clone().add(V3(960, 0, -360)); rungCay(mid, 1200, 2200, 32, cayGeo, (x, z) => ganNhat(KX.duong.map(([a, b]) => V3(a, 0, -b)), G3(x, z))[0] < 5);
      /* C01-04: lều chỉ huy tái dựng trong rừng (MINH HOẠ) */
      KX.leu = taoLeu(lenDat(A.clone().add(V3(-40, 0, -70)), 300), 'ghim'); }
    /* C03-03: hai chiến hào vây lấn tiến về hàng rào phía nam (MINH HOẠ — kịch bản: "mô hình chiến hào phù hợp") */
    { let nam = RAO[0]; for (const p of RAO) if (p[1] > nam[1]) nam = p; KX.hao = [];
      for (const lech of [-140, 160]) { const P = []; for (let i = 0; i <= 18; i++) { const x = nam[0] + lech + (i % 2 ? 22 : -22) * (i > 0 && i < 18 ? 1 : 0), z = nam[1] + 900 - i * 42; P.push([x, z]); }
        dai(P, 1.8, 0x3e3226, 0.02, 0.06); dai(P.map(([x, z]) => [x + 1.8, z]), 1.0, 0x8a7454, 0.3, 0.6); dai(P.map(([x, z]) => [x - 1.8, z]), 1.0, 0x8a7454, 0.3, 0.6); KX.hao.push(P.map(([x, z]) => G3(x, z))); } }
    /* hướng bom B-52 (MINH HOẠ): tuyến rải bom trên dãy đồi phía tây bắc căn cứ */
    KX.bomA = PM('h881n').clone().add(V3(-900, 0, 1600)); KX.bomB = PM('h950').clone().add(V3(1400, 0, -1500));
  }

  // ---------------------------------------------------------------- tải mẫu GLB: xe, máy bay, pháo
  const XEQ = { m113: [], m48: [], jeep: [], tai: [], uh1: [], c130: [], phao: [], taxi: [], b52: [] };  window.__XEQ = XEQ;
  const taiMau = async (f, n, list, sc = 1, mau = null) => { try { const g = await glbLoad(f); for (let i = 0; i < n; i++) { const o = g.scene.clone(true); o.scale.setScalar(sc);
        if (mau) o.traverse((c) => { if (c.isMesh && c.material) { c.material = c.material.clone(); c.material.color && c.material.color.multiply(new THREE.Color(mau)); } });
        o.visible = false; scene.add(o); list.push(o); } if (list[0]) napSan(list[0]); } catch (e) { console.warn('mẫu', f, e); } };
  /* V1.1 · khí tài kho (_KHO-CHUNG/khi-tai, quy ước Project › kho-khi-tai-v0.md): bộ phận có tên — bánh lăn theo quãng đường (rotation.x = d / bán kính), xích chạy bằng
     khoá hình chay1/chay2 (s = d / bước mod 2), tháp quay (rotation.y), nòng nâng (rotation.x = −góc nâng), vòm chỉ huy + súng máy, cánh quạt quay liên tục */
  const _v = V3(0, 0, 0), _q = new THREE.Quaternion(), _qa = new THREE.Quaternion(), TRUC = { X: V3(1, 0, 0), Y: V3(0, 0, -1), Z: V3(0, 1, 0) };
  const ktB = (o) => { if (o.userData.kt) return o.userData.kt; const P = { banh: [], xich: [], quat: [] };
    o.traverse((c) => { const n = c.name || '', ud = c.userData || {};
      if (/^banh_/.test(n) && ud.ban_kinh) P.banh.push([c, ud.ban_kinh]);
      if (/^xich_/.test(n) && ud.buoc) { const M = []; c.traverse((m) => { if (m.morphTargetInfluences && m.morphTargetInfluences.length >= 2) M.push(m); }); P.xich.push([M, ud.buoc]); }
      if (/^canh_quat/.test(n)) P.quat.push([c, c.quaternion.clone(), TRUC[ud.truc_xoay || 'Z'] || TRUC.Z, Math.min(ud.vong_phut || 900, 900)]); });
    P.thap = o.getObjectByName('thap'); P.nong = o.getObjectByName('nong'); P.dau = o.getObjectByName('dau_nong'); P.vom = o.getObjectByName('vom_chi_huy'); P.sung = o.getObjectByName('sung_may');
    if (P.nong) P.nong.userData.z0 = P.nong.position.z; o.userData.kt = P; o.userData.d = 0; return P; };
  const xeChay = (o) => { const P = ktB(o), d = o.userData.d; for (const [c, r] of P.banh) c.rotation.x = d / r;
    for (const [M, b] of P.xich) { const s_ = (((d / b) % 2) + 2) % 2, a = s_ < 1 ? s_ : 2 - s_, c2 = s_ < 1 ? 0 : s_ - 1; for (const m of M) { m.morphTargetInfluences[0] = a; m.morphTargetInfluences[1] = c2; } } };
  const datXe = (o, p, yaw) => { if (!o) return; const y = Math.max(hG(p.x, p.z), tideNow), P = ktB(o), dx = p.x - o.position.x, dz = p.z - o.position.z, L = Math.hypot(dx, dz);
    if (o.visible && L > 1e-4 && L < 25) o.userData.d += dx * Math.sin(yaw) + dz * Math.cos(yaw);
    o.position.set(p.x, y, p.z); o.rotation.y = yaw; o.visible = true; if (P.banh.length) xeChay(o); };
  /* tháp, nòng (hoặc vòm + súng máy với thiết giáp) ngắm vào điểm T (toạ độ thế giới) */
  const ngamXe = (o, T, cao = 2.2) => { const P = ktB(o); if (!o.visible) return; o.updateMatrixWorld(true); const L = o.worldToLocal(_v.copy(T));
    const D = P.thap || P.vom; if (D) D.rotation.y = Math.atan2(L.x - D.position.x, L.z - D.position.z);
    const e = Math.atan2(L.y - cao, Math.max(1, Math.hypot(L.x, L.z)));
    if (P.thap && P.nong) { const ud = P.nong.userData; P.nong.rotation.x = -clamp(e, (ud.goc_nang_min ?? -9) * Math.PI / 180, (ud.goc_nang_max ?? 19) * Math.PI / 180); }
    if (P.sung) P.sung.rotation.x = -clamp(e, -10 * Math.PI / 180, 60 * Math.PI / 180); };
  /* chớp đầu nòng (pháo: chu kỳ 'chu' giây, nòng giật lùi; súng máy: loạt ngắn) */
  const banXe = (o, t, chu = 4.5, lech = 0, sung = false) => { const P = ktB(o); if (!o.visible) return; const u = (((t + lech) % chu) + chu) % chu, n = sung ? P.sung : P.dau; if (!n) return;
    if (!sung && P.nong) P.nong.position.z = P.nong.userData.z0 - 0.38 * Math.max(0, 1 - u / 0.45);
    if (sung ? (u > 1.8 || u % 0.22 > 0.07) : u > 0.5) return;
    n.getWorldPosition(_v); if (sung) _v.add(V3(0, 0, 1.25).applyQuaternion(n.getWorldQuaternion(_q)));
    dom(true, 0xffd090, _v.x, _v.y, _v.z, sung ? 1.1 : 1.5 + 3.5 * (1 - u / 0.5), 0.95);
    if (!sung) { dom(false, 0x8a8070, _v.x, _v.y + u * 2, _v.z, 2 + u * 12, 0.5 * (1 - u / 0.5)); if (u < 0.06) denNo(_v.clone(), 3, 1); } };
  /* cánh quạt trực thăng, máy bay: quay quanh trục của chính nó (q = q0 · quay(trục, góc)) */
  const quatQuay = (o, t, chay) => { const P = ktB(o); for (const [c, q0, ax, vp] of P.quat) { _qa.setFromAxisAngle(ax, chay ? t * vp / 60 * Math.PI * 2 * 0.37 : 0.6); c.quaternion.copy(q0).multiply(_qa); } };
  (async () => {
    if (SGN) {
      await taiMau('props/xe/jeep_mb.glb', 6, XEQ.jeep);                        /* V1.1: Jeep Willys MB của kho (năm 1968 Mỹ, VNCH dùng nhiều M151 — MINH HOẠ) */
      await taiMau('props/xe/m113.glb', 6, XEQ.m113);                           /* V1.1: M113A1 bộ ACAV của kho — bánh, xích, vòm, súng .50 chuyển động */
      await taiMau('props/xe/xe-tai.glb', 3, XEQ.tai, 1, 0x9aa088);
      await taiMau('props/xe/xe-renault-4cv.glb', 6, XEQ.taxi);                 /* taxi Renault 4CV xanh – kem của Sài Gòn (mẫu anh Thắng bổ sung 27/11) */
      await taiMau('props/may-bay/uh1h.glb', 5, XEQ.uh1);                       /* V1.1: UH-1H của kho, cánh quạt chính + đuôi quay */
      await taiMau('props/may-bay/c130a.glb', 3, XEQ.c130);
      /* đỗ ở Tân Sơn Nhất: C-130, UH-1 */
      if (SG.bai) { XEQ.c130.forEach((o, i) => datXe(o, SG.bai(i, 0), Math.atan2(-SG.rwR.x, -SG.rwR.z))); XEQ.uh1.slice(0, 3).forEach((o, i) => datXe(o, SG.bai(3 + i * 0.4, 1.4), Math.atan2(-SG.rwR.x, -SG.rwR.z))); }
    }
    if (HUE) { await taiMau('props/xe/m48a3.glb', 2, XEQ.m48); await taiMau('props/phao/m2a1-105mm.glb', 2, XEQ.phao); }   /* V1.1: M48A3 của kho */
    if (VG) { /* không có xe ở vùng ven */ }
    if (KSN) {
      await taiMau('props/may-bay/c130a.glb', 2, XEQ.c130); await taiMau('props/may-bay/b52d.glb', 3, XEQ.b52); await taiMau('props/phao/m2a1-105mm.glb', 6, XEQ.phao);   /* V1.1: C-130A, B-52D, UH-1H, M35A2, Jeep, M48A3 của kho */
      await taiMau('props/may-bay/uh1h.glb', 2, XEQ.uh1); await taiMau('props/xe/m35a2.glb', 3, XEQ.tai); await taiMau('props/xe/jeep_mb.glb', 2, XEQ.jeep); await taiMau('props/xe/m48a3.glb', 2, XEQ.m48);
      /* trận địa 105 mm hướng về các điểm cao phía tây bắc (M2A1: nòng theo +Z); C-130 đỗ sân đầu tây; xe tải cạnh kho đạn; UH-1, Jeep cạnh tháp điều khiển (MINH HOẠ) */
      const ng = PM('h881s'); XEQ.phao.forEach((o, i) => { const p = KX.PIT[i]; if (p) datXe(o, p, Math.atan2(ng.x - p.x, ng.z - p.z) + (i % 3 - 1) * 0.06); });
      if (XEQ.c130[1]) datXe(XEQ.c130[1], KX.apron, KX.rwYaw + Math.PI / 2);
      XEQ.tai.forEach((o, i) => datXe(o, KX.kho.clone().add(V3(-40 + i * 9, 0, -38)), KX.rwYaw + 0.3)); XEQ.jeep.forEach((o, i) => datXe(o, KX.thap.clone().add(V3(10 + i * 5, 0, 16)), 1.2));
      if (XEQ.uh1[0]) datXe(XEQ.uh1[0], KX.thap.clone().add(V3(-40, 0, 20)), KX.rwYaw);
      /* hai xe tăng M48 của TQLC Mỹ trong căn cứ (căn cứ Khe Sanh có một trung đội M48 — vị trí đỗ MINH HOẠ), nòng hướng các điểm cao phía tây bắc */
      XEQ.m48.forEach((o, i) => { const p = lenDat(KX.apron.clone().addScaledVector(V3(Math.sin(KX.rwYaw), 0, Math.cos(KX.rwYaw)), 90 + i * 22).add(V3(0, 0, 70 + i * 6)), 60); datXe(o, p, KX.rwYaw - 0.6 - i * 0.2); KX['m48_' + i] = o; }); }
  })();

  // ---------------------------------------------------------------- KỊCH BẢN HOẠT CẢNH V1.0 (kịch bản V2, mốc theo câu đọc: M('Cxx', n) = giây bắt đầu câu n)
  const MT = [];                                                                       /* mũi tên trắng (hướng MINH HOẠ) */
  const mkMT = (pts, t0, t1, cao = 60, rad = 12) => { const m = muiTen(pts.map(([x, z]) => V3(x, Math.max(hG(x, z), tideNow) + cao, z)), 0xffffff, rad); MT.push({ m, t0, t1 }); return m; };
  const TG = {};                                                                       /* C05-01: mục tiêu được đọc tên → vòng sáng (giây bắt đầu câu) */
  if (SGN) {
    /* mũi tiến công vào các mục tiêu từ các hướng ngoại thành — MINH HOẠ, không theo tuyến thật: C04-04 (sau "Tiếng súng đồng loạt vang lên"), C05-01 (khi đọc tên từng mục tiêu) */
    const tg = [['dinh', SG.DL ? SG.DL(0, 150) : null, 3, [2600, 3800]], ['jgs', SG.jgsCong, 4, [-5200, 1200]], ['tsn', SG.tsnTam, 5, [-6200, -1800]], ['dai', SG.daiP ? SG.daiP(0, 0) : null, 7, [3600, -4600]], ['dsq', SG.dsqTam, 8, [-4200, -3800]]];
    for (const [k, p, cau, [ox, oz]] of tg) { if (!p) continue; TG[k] = { p, t: M('C05', cau) };
      const P = [[p.x + ox, p.z + oz], [p.x + ox * 0.45 + 200, p.z + oz * 0.5 - 150], [p.x + ox * 0.08, p.z + oz * 0.08]];
      mkMT(P, M('C04', 7) + 0.3, shotT('C04-05').t0, 300, 95); mkMT(P, M('C05', cau), shotT('C05-02').t0, 300, 95); }
    /* C05-04: các hướng tiến công vào sân bay từ phía tây, tây bắc (MINH HOẠ) */
    if (SG.tsnTam) { const p = SG.tsnTam; for (const [ox, oz] of [[-2600, 600], [-2200, -1500], [-800, -2400]]) mkMT([[p.x + ox, p.z + oz], [p.x + ox * 0.55, p.z + oz * 0.55], [p.x + ox * 0.2, p.z + oz * 0.2]], shotT('C05-04').t0, H('C05').t1, 160, 40); }
    /* nổ: sân bay, cổng Bộ TTM (C04 từ câu "Những trận địa pháo khai hỏa", C05-04), Đại sứ quán (phá tường — M9, M10), Đài phát thanh (C06-05), Chợ Lớn (C09) */
    if (SG.tsnTam) { const p = SG.tsnTam; for (let i = 0; i < 16; i++) no(M('C04', 8) + i * 1.1, G3(p.x - 1200 + rr() * 900, p.z - 600 + rr() * 1300, 1), 8, i % 4 === 0 ? 1 : 0); for (let i = 0; i < 8; i++) no(shotT('C05-04').t0 + i * 0.5, G3(p.x - 1100 + rr() * 800, p.z - 500 + rr() * 1100, 1), 8, 0); }
    if (SG.jgsCong) { for (let i = 0; i < 10; i++) no(M('C04', 9) + i * 1.7, SG.jgsCong.clone().addScaledVector(SG.jgsF, 20 + (i % 3) * 14).add(V3((i % 2 - 0.5) * 16, 1, 0)), 4); khoi(M('C04', 9), H('C06').t1, SG.jgsCong, 10); }
    if (SG.dsqLo) { const tLo = M('C06', 3) + 1.2; no(tLo, SG.dsqLo.clone().add(V3(0, 1, 0)), 7); for (let i = 0; i < 5; i++) no(M('C06', 4) + 0.5 + i * 1.6, SG.Lw(-10 + i * 6, -10, 3), 3); khoi(tLo, H('C06').t1, SG.dsqLo, 6, 0x6a645a); }
    if (SG.daiP) { for (let i = 0; i < 6; i++) no(M('C06', 8) + 1 + i * 2.0, SG.daiP(-12 + i * 5, -28, 1), 4, i === 3 ? 1 : 0); khoi(M('C06', 8), H('C06').t1, SG.daiP(-6, 4, 11), 14); }
    if (SG.DL) for (let i = 0; i < 4; i++) no(shotT('C05-02').t0 + 1 + i * 1.6, SG.DL(-18 + i * 12, 176, 1), 3);
    for (const k of ['dinh', 'jgs', 'tsn', 'dai']) if (TG[k]) khoi(M('C04', 9) + 2, H('C05').t1, TG[k].p, k === 'tsn' ? 40 : 16);   /* C04-05 cuối: khói nhiều nơi trong thành phố */
    if (SG.pt) { for (let i = 0; i < 12; i++) no(shotT('C09-02').t0 + i * 1.2, G3(SG.pt.x + (rr() - 0.5) * 300, SG.pt.z + (rr() - 0.5) * 300, 1), 6, i % 3 === 0 ? 1 : 0); for (let i = 0; i < 6; i++) khoi(H('C09').t0, H('C10').t0, G3(SG.pt.x + (rr() - 0.5) * 420, SG.pt.z + (rr() - 0.5) * 420), 18); }
  }
  if (HUE) {
    /* C07: pháo binh, không kích (câu 5), giao tranh từng con đường (câu 6), công trình hư hại (câu 7) — vụ nổ rải trong Kinh thành, bờ Nam (MINH HOẠ) */
    const kt = HU.ktTam || V3(0, 0, 0);
    for (let i = 0; i < 16; i++) no(M('C07', 5) + i * 0.6, G3(kt.x + (rr() - 0.5) * 1600, kt.z + (rr() - 0.5) * 1600, 1), 10, i % 3 === 0 ? 1 : 0);
    for (let i = 0; i < 18; i++) no(M('C07', 6) + i * 0.9, G3(kt.x + 300 + (rr() - 0.5) * 900, kt.z + (rr() - 0.5) * 900, 1), 7, i % 4 === 0 ? 1 : 0);
    for (let i = 0; i < 7; i++) khoi(M('C07', 2), H('C07').t1, G3(kt.x + (rr() - 0.5) * 1800, kt.z + (rr() - 0.5) * 1800), 12);
    if (HU.natP) for (let i = 0; i < 3; i++) khoi(M('C07', 6), H('C07').t1, G3(HU.natP.x + (i - 1) * 50, HU.natP.z + (i % 2) * 40), 10);
  }
  if (KSN) {
    /* C03-02: pháo của quân Giải phóng bắn vào căn cứ — chỉ dựng điểm rơi trong căn cứ, không dựng vị trí trận địa pháo (kịch bản); một vụ nổ lớn ở kho đạn (M7 của gói Khe Sanh: kho đạn số 1 nổ ngày 21/1/1968) */
    const B = KX.bunker || [];
    KX.dan = []; for (let i = 0; i < 18; i++) { const p = B[Math.floor(rr() * B.length)] || KX.tc, t = M('C03', 2) + i * 0.55; KX.dan.push({ t, p }); no(t, p.clone().add(V3(0, 1, 0)), 7, i % 5 === 0 ? 1 : 0); }
    if (KX.kho) { no(M('C03', 2) + 2.2, KX.kho.clone().add(V3(0, 2, 0)), 26, 1); khoi(M('C03', 2) + 2.2, H('C03').t1, KX.kho, 30, 0x3a342c); }
    for (let i = 0; i < 6; i++) { const p = B[Math.floor(rr() * B.length)] || KX.tc, t = M('C03', 4) + i * 1.3; KX.dan.push({ t, p }); no(t, p.clone().add(V3(0, 1, 0)), 6, 0); }
    /* C03-04: B-52 rải bom trên dãy đồi phía tây bắc (tuyến MINH HOẠ) */
    if (KX.bomA) for (let i = 0; i < 34; i++) { const u = i / 33, p = KX.bomA.clone().lerp(KX.bomB, u).add(V3((rr() - 0.5) * 220, 0, (rr() - 0.5) * 220)); p.y = hG(p.x, p.z); no(M('C03', 6) + 1.6 + i * 0.16, p, 60, 0); }
  }
  if (VG) {
    /* C10-03: cối, pháo bắn vào đồn; C10-05: trận địa hoả lực tiếp tục khai hoả (chớp xa ở chân trời) — MINH HOẠ */
    if (VV.dP) { for (let i = 0; i < 16; i++) no(M('C10', 3) + i * 0.7, VV.dP((rr() - 0.5) * 90, (rr() - 0.5) * 90, 1), 6, i % 4 === 0 ? 1 : 0); khoi(M('C10', 3) + 2, H('C10').t1, VV.donP, 14);
      for (let i = 0; i < 6; i++) no(M('C10', 7) + i * 0.4, VV.dP(-900 + rr() * 1800, 1500 + rr() * 600, 1), 14, 0); }
  }

  // ---------------------------------------------------------------- CẬP NHẬT MỖI KHUNG
  const _p = V3(0, 0, 0);
  /* Cảnh 11: "hình ảnh truyền về" — máy quay phát lại giao tranh ở Đại sứ quán (giờ phát lại = giờ trong cú C06-04) */
  const phatLai = (t) => { if (!trong(t, 'C11')) return t; const s = shotT('C06-04'); return s.t0 + ((t - H('C11').t0) % (s.t1 - s.t0)); };
  const xongCanh = (t, id) => t >= H(id).t1;
  KS.cap = (t, dt) => { try {
    const shot = shotAt(t), dem = KS.dem(t), tt = phatLai(t);
    nDen = 0; for (const l of DEN) l.intensity = 0;
    // vụ nổ, khói
    for (const b of NO) { const a = tt - b.t; if (a < 0 || a > (b.chay ? 60 : 5)) continue; const p = b.p;
      if (a < 0.6) { dom(true, 0xffc070, p.x, p.y + b.s * 0.5, p.z, b.s * (2 + a * 6), 0.95 * (1 - a / 0.6)); if (a < 0.25) denNo(p.clone().add(V3(0, b.s, 0)), b.s * 6, 1); }
      if (a < 5) dom(false, 0x5a5046, p.x, p.y + b.s * (0.6 + a * 0.6), p.z, b.s * (1.5 + a * 1.4), 0.55 * (1 - a / 5));
      if (b.chay && a > 0.5) { const w = (t * 0.8 + b.t) % 1; dom(true, 0xff7a2a, p.x, p.y + b.s * (0.3 + w * 0.6), p.z, b.s * (1.2 - w * 0.6), 0.7 * (1 - w)); dom(false, 0x2e2a26, p.x + w * b.s, p.y + b.s * (1 + w * 4), p.z, b.s * (1.5 + w * 3), 0.35 * (1 - w)); } }
    for (const k of KHOI) { if (tt < k.t0 || tt > k.t1) continue; if (!ganMay(k.p.x, k.p.z, 4000)) continue; for (let j = 0; j < 5; j++) { const w = (t * 0.06 + j / 5 + k.s * 0.01) % 1; dom(false, k.mau, k.p.x + w * k.s * 3, k.p.y + k.s * (0.5 + w * 8), k.p.z - w * k.s, k.s * (1 + w * 4), 0.4 * (1 - w)); } }
    // cờ bay
    for (const o of CO) { o.m.visible = o.hien(t); if (!o.m.visible || !ganMay(o.m.position.x, o.m.position.z, 1500)) continue; const P = o.m.geometry.attributes.position, a0 = o.p0;
      for (let i = 0; i < P.count; i++) { const x = a0[i * 3]; P.array[i * 3 + 2] = Math.sin(x * 1.3 / (o.w / 6) - U.time.value * 4) * 0.35 * (x / o.w) * (o.w / 6); } P.needsUpdate = true; o.m.geometry.computeVertexNormals(); }
    for (const o of XEQ.uh1) if (o.visible) quatQuay(o, t, o.position.y > hG(o.position.x, o.position.z) + 0.5);
    for (const o of XEQ.c130) if (o.visible) quatQuay(o, t, o === XEQ.c130[0] && KSN);
    // ---- Sài Gòn
    if (SGN) {
      if (NHA.den) NHA.den.material.opacity = dem && !trong(t, 'C11') ? 0.75 : 0;
      if (SG.dsqVa) { const lo = tt >= M('C06', 3) + 1.2; SG.dsqVa[0].visible = !lo; SG.dsqVa[1].visible = lo; }
      if (SG.ptNat) SG.ptNat.visible = t >= H('C09').t0;
      if (SG.tinh) SG.tinh.visible = trong(t, 'C12');
      if (SG.homNap) { const s = shotT('C04-02'), u = clamp((t - s.t0) / 2.5, 0, 1), p = SG.tapKet; SG.homNap.position.set(p.x + 0.9, p.y + 0.5 + 0.35 * u, p.z - 0.6); SG.homNap.rotation.set(-u * 1.3, 0.3, 0); }
      // xe: taxi, Jeep ở phố đêm giao thừa (C04-01); xe tải + taxi sát tường Đại sứ quán (C06, C11 — M10); M113 trên phố đêm (C05-05), phản kích ở Chợ Lớn (C09-02); UH-1 hạ nóc toà (C06-04), lượn trên sân bay (C05-04), Chợ Lớn (C09)
      const J = XEQ.jeep, M3 = XEQ.m113, UH = XEQ.uh1, TX = XEQ.taxi;
      for (const o of J) o.visible = false; for (const o of M3.slice(0, 3)) o.visible = false; for (const o of XEQ.m48) o.visible = false; for (const o of XEQ.tai) o.visible = false; for (const o of TX) o.visible = false;
      if (SG.dLD && trongCu(t, 'C04-01')) { TX.slice(1, 5).forEach((o, i) => { const D = SG.dLD, q = diemTren(D, D.L * (0.36 + i * 0.05)); datXe(o, V3(q.x + Math.cos(q.yaw) * 6.5 * (i % 2 ? 1 : -1), 0, q.z - Math.sin(q.yaw) * 6.5 * (i % 2 ? 1 : -1)), q.yaw + (i % 2 ? Math.PI : 0)); });
        J.slice(2, 4).forEach((o, i) => { const D = SG.dLD, q = diemTren(D, D.L * (0.3 + i * 0.45)); datXe(o, V3(q.x + Math.cos(q.yaw) * 4, 0, q.z - Math.sin(q.yaw) * 4), q.yaw + 0.2); }); }
      if (SG.dsqTam && (trong(t, 'C06') || trong(t, 'C11'))) { J.slice(4, 6).forEach((o, i) => { const p = SG.Lw(-30 + i * 9, -48 - i * 3); datXe(o, p, SG.dsqYaw + 1.3 + i * 0.4); });
        const xt = XEQ.tai[0]; if (xt) datXe(xt, SG.Lw(SG.dsqW / 2 - 4, -52), SG.dsqYaw + Math.PI / 2);
        if (TX[0]) datXe(TX[0], SG.Lw(SG.dsqW / 2 - 13, -50.5), SG.dsqYaw + Math.PI / 2); }      /* toán đặc công tới bằng hai xe — một xe tải nhỏ và một taxi theo nhiều tường thuật (M10); mẫu taxi Renault, vị trí đỗ: MINH HOẠ */
      for (const o of M3.slice(3)) o.visible = false;
      if (SG.dCMT8 && trongCu(t, 'C05-05')) { const D = SG.dCMT8, qc = diemTren(D, clamp(D.L * 0.42 + 150, 0, D.L)), C_ = G3(qc.x - Math.cos(qc.yaw) * 9.5, qc.z + Math.sin(qc.yaw) * 9.5).add(V3(0, 1.2, 0));
        M3.slice(0, 2).forEach((o, i) => { const s = shotT('C05-05'), d = clamp(D.L * 0.42 + (t - s.t0) * 2.6 - i * 24, 0, D.L), q = diemTren(D, d); datXe(o, V3(q.x, 0, q.z), q.yaw); ngamXe(o, C_); banXe(o, t, 2.6, i * 1.3, true); }); }
      if (SG.dLTK && trong(t, 'C09')) M3.slice(0, 3).forEach((o, i) => { const D = SG.dLTK, s = shotT('C09-02'), d = clamp(SG.dPT - 260 + (t - s.t0) * 3.2 - i * 26, 0, SG.dPT - 30 - i * 26), q = diemTren(D, d); datXe(o, V3(q.x, 0, q.z), q.yaw);
        if (SG.giu && t < M('C09', 7)) { ngamXe(o, SG.giu.clone().add(V3(0, 1.4, 0))); if (t < M('C09', 6)) banXe(o, t, 2.4, i * 0.9, true); } });
      /* C05-04: một đoàn xe bọc thép M113 (bộ ACAV) của Mỹ tới ứng cứu phía tây sân bay Tân Sơn Nhất (lộ trình, số xe: MINH HOẠ; V1.1: đặt sát mép tây nam sân bay vì phía tây bắc nằm ngoài vùng địa hình nội đô) */
      if (SG.tsnTam && trongCu(t, 'C05-04')) M3.slice(3, 6).forEach((o, i) => { const s = shotT('C05-04'), A = SG.tsnTam.clone().add(V3(-800, 0, 900)), B = SG.tsnTam.clone().add(V3(-200, 0, 380)), f = B.clone().sub(A).setY(0).normalize(),
          d = clamp((t - s.t0) * 7 + 120 - i * 28, 0, A.distanceTo(B)), p = A.clone().addScaledVector(f, d); datXe(o, p, Math.atan2(f.x, f.z)); ngamXe(o, p.clone().add(V3(-260, 4, 160))); banXe(o, t, 2.2, i * 0.7, true); });
      /* UH-1 hạ xuống nóc toà chính lúc trời sáng (M3: lính dù 101 đổ bộ lên nóc toà — MINH HOẠ đường bay) */
      if (UH[3] && SG.dsqNoc) { const t0 = M('C06', 6) - 4, a = clamp((tt - t0) / 10, 0, 1), on = (trong(t, 'C06') || trong(t, 'C11')) && tt > t0 && !trongCu(t, 'C06-05'); UH[3].visible = on;
        if (on) { const p = SG.dsqNoc.clone().addScaledVector(SG.dsqF, -600 * (1 - a)).add(V3(0, 0.05 + 80 * (1 - a) * (1 - a), 0)); UH[3].position.copy(p); UH[3].rotation.y = SG.dsqYaw; } }
      if (UH[4]) { const vong = (c, t0, r, h) => { const a = (t - t0) / 20, an = a * 4; UH[4].visible = true; UH[4].position.set(c.x + Math.sin(an) * r, hG(c.x, c.z) + h, c.z + Math.cos(an) * r); UH[4].rotation.y = an + Math.PI / 2; };
        UH[4].visible = false; if (SG.tsnTam && trongCu(t, 'C05-04')) vong(SG.tsnTam.clone().add(V3(-900, 0, 0)), shotT('C05-04').t0, 600, 160); else if (SG.pt && trong(t, 'C09') && t < M('C09', 7)) vong(SG.pt, H('C09').t0, 380, 120); }
    }
    // ---- vùng ven
    if (VG) { VV.xuong.forEach((m, i) => { const u = ((t - H('C02').t0) * 1.2 + i * 14) % 90, x = VV.song.x - 6 - (i % 2) * 5, z = VV.song.z - 45 + u; m.position.set(x, tideNow - 0.05, z); m.rotation.y = 0; m.visible = trong(t, 'C02'); });
      if (VV.nap) { const s = shotT('C02-03'), u = clamp((t - s.t0) / 3, 0, 1), p = VV.hamP; VV.nap.position.set(p.x + Math.sin(0.4) * 1.5 + Math.cos(0.4) * 0.8, p.y + 0.06 + 0.6 * (1 - u), p.z + Math.cos(0.4) * 1.5 - Math.sin(0.4) * 0.8); VV.nap.rotation.set(-(1 - u) * 1.2, 0.4, 0); }
      const den = dem || (trong(t, 'C02') && t >= M('C02', 5)); VV.den.intensity = den ? 2.2 + 0.3 * Math.sin(t * 9) : 0; VV.denLeu.intensity = trong(t, 'C02') ? 2.0 + 0.3 * Math.sin(t * 7 + 1) : 0;
      /* C10-03: chớp đầu nòng cối ở bìa rừng; C10-05: chớp trận địa hoả lực xa */
      if (VV.coi && t >= M('C10', 3) && t < shotT('C10-04').t0) VV.coi.forEach((p, i) => { const u = (t * 0.9 + i * 0.33) % 1; if (u < 0.12) dom(true, 0xffd090, p.x, p.y + 1.2, p.z, 4 * (1 - u / 0.12), 0.9); });
      if (VV.donP && t >= M('C10', 7) && t < H('C10').t1) for (let i = 0; i < 4; i++) { const u = (t * 0.7 + i * 0.27) % 1, p = VV.dP(-1600 + i * 700, -2200 - i * 300); if (u < 0.1) dom(true, 0xffc080, p.x, p.y + 10, p.z, 60 * (1 - u / 0.1), 0.9); } }
    // ---- Khe Sanh
    if (KSN) {
      /* C-130 hạ cánh từ phía đông (đường băng ~99°, hạ về phía tây — MINH HOẠ hướng): C01-03 và C03-04 câu 7 */
      const C0 = XEQ.c130[0]; if (C0) { C0.visible = false; const ha = (t0) => { const a = clamp((t - t0) / 16, 0, 1), u = 4600 - 5200 * Math.min(a / 0.62, 1) * 0.86 - (a > 0.62 ? 680 * (1 - Math.pow(1 - (a - 0.62) / 0.38, 2)) : 0), h = u > 450 ? (u - 450) / 4150 * 260 : 0;
          const p = KX.dd(u, 0, 0); C0.position.set(p.x, Math.max(p.y, hG(p.x, p.z)) + h + 0.2, p.z); C0.rotation.set(0, KX.rwYaw + Math.PI, 0); if (h > 0) C0.rotateX(-0.05); C0.visible = true; };
        if (trongCu(t, 'C01-03')) ha(shotT('C01-03').t0 + 2); else if (trong(t, 'C03') && t >= M('C03', 7) - 8) ha(M('C03', 7) - 8); }
      /* B-52: ba chiếc bay đội hình hàng dọc trên tuyến rải bom (độ cao vẽ thấp hơn thật để nhìn thấy — MINH HOẠ) */
      XEQ.b52.forEach((o, i) => { o.visible = false; if (!trong(t, 'C03') || t < M('C03', 6) - 4 || t > M('C03', 7) + 2) return; const A = KX.bomA, B = KX.bomB, f = B.clone().sub(A).normalize(), a = (t - (M('C03', 6) + 1.6) + i * 1.8) * 230,
          p = A.clone().addScaledVector(f, a).add(V3(i * 90, 0, -i * 40)); p.y = hG(KX.tc.x, KX.tc.z) + 2200 + i * 40; o.position.copy(p); o.rotation.set(0, Math.atan2(f.x, f.z), 0); o.visible = true; });
      /* hai M48 trong căn cứ: tháp hướng các điểm cao phía tây bắc, bắn khi bị pháo kích (C03) */
      XEQ.m48.forEach((o, i) => { if (!o.visible) return; ngamXe(o, PM(i ? 'h861' : 'h881s').clone().add(V3(0, 60, 0))); if (trong(t, 'C03') && t >= M('C03', 2) && t < M('C03', 6)) banXe(o, t, 5.5, i * 2.1); });
      /* bom rơi từ khoang bom B-52 (MINH HOẠ) */
      if (trong(t, 'C03') && t >= M('C03', 6) + 0.4 && t < M('C03', 6) + 7) XEQ.b52.forEach((o, i) => { if (!o.visible) return; const kb = o.getObjectByName('khoang_bom'); if (!kb) return; kb.getWorldPosition(_v); const f = V3(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y));
        for (let k = 0; k < 8; k++) { const w = (t * 0.9 + k / 8 + i * 0.13) % 1; dom(false, 0x1c1c1a, _v.x - f.x * w * 160, _v.y - w * w * 1900, _v.z - f.z * w * 160, 9, 0.9 * (1 - w * 0.6)); } });
      /* pháo 105 mm của TQLC Mỹ bắn trả (C03-02, C03-04 trước câu 6): chớp đầu nòng */
      if (trong(t, 'C03') && t >= M('C03', 2) && t < M('C03', 6)) XEQ.phao.forEach((o, i) => { const u = (t * 0.5 + i * 0.17) % 1; if (u < 0.08 && o.visible) { const f = V3(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y)); dom(true, 0xffd8a0, o.position.x + f.x * 4.2, o.position.y + 1.8, o.position.z + f.z * 4.2, 6 * (1 - u / 0.08), 0.95); } });
      /* vệt đạn pháo rơi vào căn cứ (không vẽ điểm xuất phát) */
      for (const d of KX.dan || []) { const a = t - d.t + 1.2; if (a < 0 || a > 1.2) continue; const P = d.p; vach(P.x - 2200, P.y + 900, P.z + 600, P.x, P.y, P.z, a / 1.2, 60, 0.8, 0xffe0b0); }
      if (KX.leu && KX.leu.ghim) { const s = shotT('C01-04'), u = clamp((t - s.t0) / (s.t1 - s.t0), 0, 1), c = KX.leu.leuP; KX.leu.ghim.visible = t >= s.t0 - 2 && trong(t, 'C01'); KX.leu.ghim.position.set(c.x + 0.25 - 0.3 * u, c.y + 0.82 + 0.3 * (1 - sstep(0.3, 0.7, u)), c.z - 0.1 + 0.1 * u); }
      /* UH-1 cất cánh khỏi bãi cạnh tháp (C01-03) */
      if (XEQ.uh1[0]) { const o = XEQ.uh1[0], b = KX.thap.clone().add(V3(-40, 0, 20)), a = trongCu(t, 'C01-03') ? clamp((t - M('C01', 4)) / 12, 0, 1) : 0; o.position.set(b.x - a * a * 600, hG(b.x, b.z) + a * 140, b.z + a * 200); o.visible = true; }
    }
    // ---- Huế
    if (HUE) {
      const tCo = M('C07', 3) + 0.5, tVe = M('C07', 9) + 1.5;   /* cờ MTDTGP kéo lên Kỳ đài sáng 31/1 (S4, S5); cờ VNCH kéo lại 24/2 (S4, M6) */
      if (HU.coMT) { HU.coMT.hien = (t_) => t_ >= tCo && t_ < tVe; HU.coVN.hien = (t_) => t_ < tCo || t_ >= tVe; const k = clamp((t - tCo) / 4, 0, 1); HU.coMT.m.position.y = HU.kdTop.y + 4 + 22 * k; }
      if (HU.nhipGay) HU.nhipGay.visible = t < M('C07', 5);
      for (const m of HU.nat) m.visible = t >= M('C07', 6); if (HU.voM) HU.voM.visible = t >= M('C07', 7);
      /* vùng kiểm soát: C07-02 (đỏ: phần lớn Kinh thành, một phần bờ Nam; xanh: Mang Cá, khu bờ Nam), C07-05 từ câu 9 đỏ co dần rồi tắt (cuối tháng 2) — ranh giới MINH HOẠ */
      const z1 = trongCu(t, 'C07-02') && t >= M('C07', 2) - 0.5, z2 = trongCu(t, 'C07-05') && t >= M('C07', 9) - 0.5, on = (z1 || z2) && appMode === 'film';
      if (HU.vungDo) { const k = z2 ? 1 - clamp((t - M('C07', 9)) / Math.max(3, M('C07', 11) - M('C07', 9)), 0, 1) : 1, c = HU.vungDo.userData.c; HU.vungDo.scale.set(k, 1, k); HU.vungDo.position.set(c.x * (1 - k), 22, c.z * (1 - k)); HU.vungDo.material.opacity = on ? 0.34 * Math.min(1, k * 3) : 0; }
      for (const m of [HU.vungMC, HU.vungNam]) if (m) { const k = z2 ? 1 + 1.6 * clamp((t - M('C07', 9)) / 8, 0, 1) : 1; m.scale.set(k, 1, k); m.material.opacity = on ? 0.4 : 0; }
      if (HU.mua) { const mua = t >= M('C07', 4); HU.mua.visible = mua; if (mua) { HU.mua.position.set(camera.position.x, camera.position.y - 60, camera.position.z); const P = HU.mua.geometry.attributes.position; for (let i = 1; i < P.array.length; i += 3) { P.array[i] -= dt * 9; if (P.array[i] < 0) P.array[i] += 120; } P.needsUpdate = true; } }
      /* M48 của TQLC Mỹ bắn trên phố (C07-04), pháo 105 mm bờ Nam */
      if (XEQ.m48[0] && HU.namTam) { for (const o of XEQ.m48) o.visible = false; if (t >= M('C07', 5) - 1) { const p = (MP('thuongtu') || HU.namTam).clone(), f = HU.ktTam ? HU.ktTam.clone().sub(p).setY(0).normalize() : V3(0, 0, -1);
          const q0 = lenDat(p.clone().addScaledVector(f, -160), 200), k = t - (M('C07', 5) - 1), di = clamp(k * 1.8 - Math.max(0, k - 8) * 1.8 * 0.7, 0, 40), q = q0.clone().addScaledVector(f, di - 40);
          datXe(XEQ.m48[0], q, Math.atan2(f.x, f.z)); HU.m48 = XEQ.m48[0]; ngamXe(HU.m48, q.clone().addScaledVector(f, 70).add(V3((Math.sin(t * 0.3) * 6), 3, 0))); banXe(HU.m48, t, 4.5, 0.8); } }
      XEQ.phao.forEach((o, i) => { if (HU.namTam && !o.userData.dat) { const p = lenDat(HU.namTam.clone().add(V3(-300 + i * 14, 0, 420)), 300); datXe(o, p, Math.atan2((HU.ktTam || p).x - p.x, (HU.ktTam || p).z - p.z)); o.userData.dat = 1; } });
    }
    // ---- miền Nam (C08): mọi điểm có giao tranh trong năm 1968 bung toả (lớn: đô thị lời dẫn nêu tên; nhỏ: tỉnh lỵ theo bản đồ D4)
    if (MN) { const L0 = H('C08').t0;
      for (const d of MNX.diem) { const on = t >= L0 + (d.dot === 3 ? 1.5 : 0) && appMode === 'film', p = d.p; if (!on) continue; const s = Math.max(d.dot === 3 ? 5000 : 9000, camera.position.distanceTo(p) * (d.dot === 3 ? 0.011 : 0.018)) * (d.keo > 1 ? 1.6 : 1), mau = d.dot === 3 ? 0xff8a6a : d.dot === 1 ? 0xffb050 : 0xff5a3c;
        for (let k = 0; k < (d.dot === 3 ? 2 : 3); k++) { const w = ((t - L0) * 0.45 + k / 3 + d.ph) % 1; dom(true, mau, p.x, p.y + 400, p.z, s * (0.4 + w * 2.2 * (d.keo > 1 ? 1.4 : 1)), 0.75 * (1 - w)); }
        dom(true, 0xfff0c0, p.x, p.y + 600, p.z, s * 0.35, 0.95); }
      if (MNX.ks) { const p = MNX.ks; for (let k = 0; k < 2; k++) { const w = (t * 0.4 + k / 2) % 1; dom(true, 0xffffff, p.x, p.y + 400, p.z, 8000 * (0.4 + w * 2), 0.6 * (1 - w)); } } }
    // mũi tên
    for (const x of MT) { const on = appMode === 'film' && t >= x.t0 && t < x.t1; muiTenDat(x.m, on, on ? sstep(x.t0, x.t0 + 3, t) : 0); }
    /* C05-01: vòng sáng ở mục tiêu khi đọc tên (Tổng nha Cảnh sát chưa đặt trên sa bàn — thiếu toạ độ đối chiếu) */
    if (SGN && trongCu(t, 'C05-01')) for (const k in TG) { const g = TG[k]; if (t < g.t) continue; const s = Math.max(120, camera.position.distanceTo(g.p) * 0.03); for (let j = 0; j < 3; j++) { const w = ((t - g.t) * 0.5 + j / 3) % 1; dom(true, 0xff5a3c, g.p.x, g.p.y + 30, g.p.z, s * (0.5 + w * 2.4), 0.8 * (1 - w)); } dom(true, 0xfff0c0, g.p.x, g.p.y + 40, g.p.z, s * 0.4, 0.95); }
    { const on = KS.dem(t) && Math.abs(t - denCamT) < 0.6; denCam.intensity = on ? 3.2 : 0; if (on) denCam.position.copy(camera.position).add(V3(0, 2.5, 0)); }
    ovCap(t, shot);
    domXong();
  } catch (e) { if (!KS.loi) { KS.loi = 1; console.error('dàn cảnh Mậu Thân', e); } } };

  // ---------------------------------------------------------------- người (MINH HOẠ, chỉ vẽ khi máy quay gần): biệt động, bộ đội, lính Mỹ, lính VNCH, người dân
  const ph = (i) => (i * 0.37) % 1;
  const NGUOI = (ten, clip, t, i, x, z, yaw, dy = 0, sc = 1) => { if (!ganMay(x, z, 520 * sc)) return; dongDat(ten, clip, t, ph(i), x, Math.max(hG(x, z), tideNow) + dy, z, yaw, sc, i); };
  /* đi theo đường gấp khúc P (mảng V3) */
  const diTheo = (P, d) => { let a = 0; for (let i = 1; i < P.length; i++) { const L = P[i].distanceTo(P[i - 1]); if (a + L >= d) { const u = (d - a) / L; return [P[i - 1].x + (P[i].x - P[i - 1].x) * u, P[i - 1].z + (P[i].z - P[i - 1].z) * u, Math.atan2(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z)]; } a += L; } const n = P.length - 1; return [P[n].x, P[n].z, Math.atan2(P[n].x - P[n - 1].x, P[n].z - P[n - 1].z)]; };
  const doDai = (P) => P.reduce((s, p, i) => s + (i ? p.distanceTo(P[i - 1]) : 0), 0);
  /* đạn vạch giữa hai người */
  const banVach = (t, a, b, i, mau) => { const u = (t * 1.7 + i * 0.37) % 1; if (u > 0.5) return; vach(a.x, a.y + 1.3, a.z, b.x, b.y + 1.1, b.z, u / 0.5, 2.2, 0.06, mau); if (u < 0.06) dom(true, 0xffe0a0, a.x + Math.sin(a.yaw || 0) * 0.7, a.y + 1.35, a.z + Math.cos(a.yaw || 0) * 0.7, 0.9, 0.9); };
  const XANH_LUC = 0x9dff7a, DO_CAM = 0xff5a3c;
  /* cổng Bộ Tổng tham mưu: một đơn vị đánh vào cổng, lính VNCH trong ụ (C04-05, C05-04 nửa sau) */
  const congJGS = (t, danh) => { const g = SG.jgsCong, f = SG.jgsF, rt = V3(f.z, 0, -f.x);
    for (let i = 0; i < 12; i++) { const a = (i % 6 - 2.5) * 5, b = 40 + Math.floor(i / 6) * 9, x = g.x + f.x * b + rt.x * a, z = g.z + f.z * b + rt.z * a, yw = Math.atan2(-f.x, -f.z);
      NGUOI('qgp', danh ? (i % 3 ? 'ban' : 'nup') : (i % 2 ? 'khom' : 'nup'), t, i + 80, x, z, yw);
      if (danh && i % 2 === 0) { const B = { x: g.x - f.x * 6 + rt.x * ((i % 4) - 1.5) * 6, z: g.z - f.z * 6 + rt.z * ((i % 4) - 1.5) * 6 }; B.y = hG(B.x, B.z); banVach(t, { x, z, y: hG(x, z), yaw: yw }, B, i, XANH_LUC); } }
    for (let i = 0; i < 6; i++) { const x = g.x - f.x * (5 + (i % 2) * 3) + rt.x * ((i % 3) - 1) * 7, z = g.z - f.z * (5 + (i % 2) * 3) + rt.z * ((i % 3) - 1) * 7, yw = Math.atan2(f.x, f.z);
      NGUOI('vnch', danh ? (i % 2 ? 'ban' : 'quy') : 'dung', t, i + 100, x, z, yw); if (danh && i % 2) banVach(t, { x, z, y: hG(x, z), yaw: yw }, { x: g.x + f.x * 45, y: hG(g.x, g.z), z: g.z + f.z * 45 }, i + 7, DO_CAM); } };
  DAM.push((t) => {
    const tt = phatLai(t);
    if (SGN) {
      /* C04-01: phố đêm giao thừa trên đường Thống Nhất (Lê Duẩn) — người dân đi đón năm mới (phụ nữ mặc váy liền, áo dài, nam sơ mi; MINH HOẠ); lính gác ở chốt */
      if (trongCu(t, 'C04-01') && SG.dLD) { const D = SG.dLD, s = shotT('C04-01'), DN = ['nuVay0', 'danNam1', 'danNu1', 'nuVay2', 'danNam3', 'nuVay3', 'danNu2', 'nuVay1', 'danNam2', 'danNu3', 'nuVay0', 'danNam1'];
        DN.forEach((n, i) => { const sg = i % 2 ? 1 : -1, d = clamp(D.L * 0.38 + (i * 6.5) + sg * (t - s.t0) * 1.2, 0, D.L), q = diemTren(D, d); NGUOI(n, 'di', t, i + 30, q.x + sg * Math.cos(q.yaw) * 8.6, q.z - sg * Math.sin(q.yaw) * 8.6, q.yaw + (sg > 0 ? 0 : Math.PI)); }); }
      if ((trong(t, 'C04') || trong(t, 'C05')) && SG.chot.length) SG.chot.forEach((p, j) => { for (let i = 0; i < 2; i++) NGUOI('vnch', 'dung', t, j * 2 + i + 120, p.x + i * 1.6, p.z + 1, 0.4 + j); });
      /* C04-01 cuối, C04-02: điểm tập kết của một đội biệt động trong hẻm — đứng chờ, nạp đạn quanh hòm vũ khí (mẫu bộ đội — xem danh sách thiếu: biệt động thường phục) */
      if (SG.tapKet && t >= M('C04', 2) - 1 && t < shotT('C04-03').t0 + 1.5) { const c = SG.tapKet; for (let i = 0; i < 6; i++) { const a = (i % 3 - 1) * 1.5, b = Math.floor(i / 3) * 1.6 - 0.8; NGUOI('qgp', trongCu(t, 'C04-02') ? (i % 2 ? 'nap' : 'dung') : (i === 0 ? 'quansat' : 'dung'), t, i + 140, c.x + a, c.z + b, SG.tapYaw + (i % 2 ? 0.4 : -0.3)); } }
      /* C04-03: biệt động xuất phát dọc Thống Nhất (6 người); từ câu 5: một cánh bộ đội từ vùng ven vào thành phố theo đường Lê Văn Duyệt (CMT8) — hai nhóm tách bạch (kịch bản) */
      if (trongCu(t, 'C04-03') && SG.dLD) { const D = SG.dLD, s = shotT('C04-03'); for (let i = 0; i < 6; i++) { const d = clamp(SG.dTK + (t - s.t0) * 1.3 - i * 2.4, 0, D.L), q = diemTren(D, d); NGUOI('qgp', i === 0 ? 'khom' : 'di', t, i + 140, q.x - Math.cos(q.yaw) * 8.4, q.z + Math.sin(q.yaw) * 8.4, q.yaw); } }
      if (trongCu(t, 'C04-03') && SG.dCMT8) { const D = SG.dCMT8, s = shotT('C04-03'); for (let i = 0; i < 16; i++) { const d = clamp(D.L * 0.3 + (t - s.t0) * 1.1 - i * 2.6, 0, D.L), q = diemTren(D, d); NGUOI('qgp', i % 4 ? 'di' : 'khom', t, i + 60, q.x - Math.cos(q.yaw) * 7.2, q.z + Math.sin(q.yaw) * 7.2, q.yaw); } }
      /* C04-05: cổng Bộ Tổng tham mưu (từ câu 12); người dân chạy khỏi khu giao tranh */
      if (trongCu(t, 'C04-05') && SG.jgsCong) congJGS(t, true);
      if (trongCu(t, 'C05-04') && SG.jgsCong && t >= M('C05', 12) - 0.3) congJGS(t, true);
      if (trongCu(t, 'C04-05') && SG.jgsCong && t >= M('C04', 12) - 1) { const g = SG.jgsCong, f = SG.jgsF, t0 = M('C04', 12) - 1; for (let i = 0; i < 18; i++) { const a = (t - t0) * 3.5 + i * 2, x = g.x + f.x * (90 + a) + (i % 5 - 2) * 4, z = g.z + f.z * (90 + a) + (i % 3 - 1) * 4; NGUOI(i % 4 === 1 ? 'nuVay' + (i % 3) : 'nb' + (1 + i % 3), i % 4 === 1 ? (i % 8 === 1 ? 'chay' : 'chay2') : 'chay', t, i + 160, x, z, Math.atan2(f.x, f.z)); } }
      /* C05-02: Dinh Độc Lập — giao tranh ở cổng, công sự bảo vệ (không vào được Dinh) */
      if (trongCu(t, 'C05-02') && SG.DL) { for (let i = 0; i < 8; i++) { const p = SG.DL(-30 + i * 8, 205 + (i % 2) * 4), B = SG.DL(-20 + (i % 3) * 20, 162); NGUOI('qgp', i % 3 ? 'ban' : 'nup', t, i + 340, p.x, p.z, Math.atan2(B.x - p.x, B.z - p.z)); if (i % 2) banVach(t, { x: p.x, z: p.z, y: p.y }, B, i, XANH_LUC); }
        for (let i = 0; i < 8; i++) { const p = SG.DL(-24 + i * 7, 158), B = SG.DL(-30 + i * 8, 205); NGUOI('vnch', i % 2 ? 'ban' : 'quy', t, i + 360, p.x, p.z, Math.atan2(B.x - p.x, B.z - p.z)); if (i % 2 === 0) banVach(t, { x: p.x, z: p.z, y: p.y }, B, i + 3, DO_CAM); } }
      /* C05-03: một nhóm biệt động nhỏ (5 người, không phóng đại quân số) đánh vào chốt gác trên phố, lính bảo vệ bắn trả */
      if (trongCu(t, 'C05-03') && SG.chotLD) { const c = SG.chotLD, f = SG.chotF, rt = V3(f.z, 0, -f.x);
        for (let i = 0; i < 5; i++) { const x = c.x + f.x * (26 + (i % 2) * 3) + rt.x * (i - 2) * 3.2, z = c.z + f.z * (26 + (i % 2) * 3) + rt.z * (i - 2) * 3.2, yw = Math.atan2(-f.x, -f.z); NGUOI('qgp', i % 2 ? 'ban' : 'nup', t, i + 380, x, z, yw); if (i % 2) banVach(t, { x, z, y: hG(x, z), yaw: yw }, c, i, XANH_LUC); }
        for (let i = 0; i < 3; i++) { const x = c.x + rt.x * (i - 1) * 1.8, z = c.z + rt.z * (i - 1) * 1.8, yw = Math.atan2(f.x, f.z); NGUOI('vnch', i % 2 ? 'quy' : 'ban', t, i + 390, x, z, yw); if (i % 2 === 0) banVach(t, { x, z, y: hG(x, z), yaw: yw }, G3(c.x + f.x * 27, c.z + f.z * 27), i + 2, DO_CAM); } }
      /* C05-05: M113 và bộ binh VNCH tiến trên đường Lê Văn Duyệt ban đêm; chiến sĩ nấp sau góc tường bắn chặn */
      if (trongCu(t, 'C05-05') && XEQ.m113[0] && XEQ.m113[0].visible) { const o = XEQ.m113[1] && XEQ.m113[1].visible ? XEQ.m113[1] : XEQ.m113[0], f = V3(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y)), rt = V3(f.z, 0, -f.x);
        for (let i = 0; i < 8; i++) { const x = o.position.x - f.x * (8 + Math.floor(i / 2) * 4) + rt.x * (i % 2 ? 4 : -4), z = o.position.z - f.z * (8 + Math.floor(i / 2) * 4) + rt.z * (i % 2 ? 4 : -4); NGUOI('vnch', i % 3 ? 'di' : 'ban', t, i + 420, x, z, o.rotation.y); }
        const D = SG.dCMT8, dc = clamp(D.L * 0.42 + 150, 0, D.L), q = diemTren(D, dc); for (let i = 0; i < 4; i++) { const sg = i % 2 ? 1 : -1, x = q.x - Math.cos(q.yaw) * 9.5 * sg + Math.sin(q.yaw) * i * 3, z = q.z + Math.sin(q.yaw) * 9.5 * sg + Math.cos(q.yaw) * i * 3, yw = q.yaw + Math.PI;
          NGUOI('qgp', i % 2 ? 'nup' : 'ban', t, i + 432, x, z, yw); if (i % 2 === 0) banVach(t, { x, z, y: hG(x, z), yaw: yw }, o.position, i, XANH_LUC); } }
      /* C06 (và phát lại ở C11): toán biệt động (19 người — M4; trên sa bàn 12, MINH HOẠ) tiếp cận tường, vào khuôn viên, nấp sau chậu cây bê tông; MP, TQLC Mỹ ứng cứu bên ngoài, bắn vào */
      if ((trong(t, 'C06') || trong(t, 'C11')) && SG.Lw && !trongCu(t, 'C06-05')) { const Lw = SG.Lw, W = SG.dsqW, D = SG.dsqD, tLo = M('C06', 3) + 1.2;
        for (let i = 0; i < 12; i++) { let x, z, yw, clip;
          if (tt < tLo) { const p0 = Lw(W / 2 - 4 - i * 1.6, -D / 2 - 6), k = clamp((tt - M('C06', 2)) / 6, 0, 1); x = p0.x + SG.dsqR.x * 12 * (1 - k); z = p0.z + SG.dsqR.z * 12 * (1 - k); yw = Math.atan2(-SG.dsqR.x, -SG.dsqR.z); clip = k < 1 ? 'khom' : 'nup'; }
          else { const k = clamp((tt - tLo - i * 0.5) / 5, 0, 1), A = Lw(W / 2 - 4.3, -D / 2 - 1.5), B = Lw(-18 + (i % 8) * 5 + 1.6, -D / 2 + 16.5 + Math.floor(i / 8) * 2); x = A.x + (B.x - A.x) * k; z = A.z + (B.z - A.z) * k;
            yw = k < 1 ? Math.atan2(B.x - A.x, B.z - A.z) : Math.atan2(SG.dsqF.x, SG.dsqF.z); const het = tt > M('C06', 6) + 2 + i * 1.0; clip = het ? 'nam' : (k < 1 ? 'chay' : (i % 3 ? 'ban' : 'nup'));
            if (!het && k >= 1 && i % 2 === 0) { const T_ = SG.dsqToa; banVach(t, { x, z, y: SG.dsqTam.y, yaw: yw }, { x: T_.x + (i % 4 - 1.5) * 6, y: T_.y + 2, z: T_.z - SG.dsqF.z * 10 }, i, XANH_LUC); } }
          NGUOI('qgp', clip, t, i + 200, x, z, yw, (SG.dsqTam.y - hG(x, z)) * (tt >= tLo ? 1 : 0)); }
        if (tt >= M('C06', 4)) for (let i = 0; i < 12; i++) { const p = Lw(-W / 2 + 6 + i * 9, -D / 2 - 14 - (i % 3) * 3), yw = Math.atan2(SG.dsqF.x, SG.dsqF.z), clip = tt >= M('C06', 5) ? (i % 3 ? 'ban' : 'quy') : 'chay';
          NGUOI('my', clip, t, i + 240, p.x, p.z, yw); if (tt >= M('C06', 5) && i % 2 && tt < M('C06', 7) + 4) banVach(t, { x: p.x, z: p.z, y: p.y, yaw: yw }, Lw(-18 + (i % 8) * 5, -D / 2 + 16), i + 3, DO_CAM); }
        /* lính dù trên nóc toà sau khi trực thăng hạ (M3) */
        if (tt > M('C06', 6) + 7) for (let i = 0; i < 6; i++) { const p = SG.dsqNoc.clone().addScaledVector(SG.dsqR, -8 + i * 3); NGUOI('my', i % 2 ? 'ngam' : 'di', t, i + 260, p.x, p.z, Math.atan2(SG.dsqF.x, SG.dsqF.z), p.y - hG(p.x, p.z)); } }
      /* C06-05: Đài phát thanh — tổ biệt động đánh vào cổng; lính bảo vệ (VNCH) */
      if (trongCu(t, 'C06-05') && SG.daiP) { const tb = M('C06', 8); for (let i = 0; i < 10; i++) { const k = clamp((t - tb - i * 0.4) / 6, 0, 1), A = SG.daiP(-20 + i * 4, -70), B = SG.daiP(-14 + i * 3, -36), x = A.x + (B.x - A.x) * k, z = A.z + (B.z - A.z) * k, yw = Math.atan2(SG.daiF.x, SG.daiF.z);
          NGUOI('qgp', k < 1 ? 'chay' : (t > M('C06', 10) && i % 3 === 0 ? 'nam' : (i % 2 ? 'ban' : 'quy')), t, i + 300, x, z, yw); if (k >= 1 && i % 2 && t < M('C06', 11)) banVach(t, { x, z, y: hG(x, z), yaw: yw }, SG.daiP(-8 + (i % 3) * 8, -29), i, XANH_LUC); }
        for (let i = 0; i < 6; i++) { const p = SG.daiP(-10 + i * 4, -28), yw = SG.daiYaw + Math.PI; NGUOI('vnch', i % 2 ? 'ban' : 'quy', t, i + 320, p.x, p.z, yw); if (i % 2 === 0 && t >= tb + 4) banVach(t, { x: p.x, z: p.z, y: p.y, yaw: yw }, SG.daiP(-14 + i * 3, -40), i + 5, DO_CAM); } }
      /* C09-02: phản kích ở Chợ Lớn — bộ binh Mỹ, VNCH đi sau M113 */
      if (trong(t, 'C09') && SG.dLTK && t < M('C09', 7)) { const D = SG.dLTK, s = shotT('C09-02');
        for (let i = 0; i < 16; i++) { const d = clamp(SG.dPT - 260 + (t - s.t0) * 3.2 - 30 - i * 4.5, 0, SG.dPT - 60 - i * 4.5), q = diemTren(D, d), sg = i % 2 ? 1 : -1; NGUOI(i % 3 ? 'vnch' : 'my', (t - s.t0) % 9 < 6 ? 'chay' : 'ban', t, i + 400, q.x - Math.cos(q.yaw) * 5 * sg, q.z + Math.sin(q.yaw) * 5 * sg, q.yaw); } }
      /* C09-03: bộ đội giữ dãy nhà đổ, bắn chặn xe thiết giáp; C09-04: đưa thương binh rời công sự, rút về (MINH HOẠ, không máu me) */
      if (trong(t, 'C09') && SG.giu && t >= M('C09', 2) && t < M('C09', 7)) { const c = SG.giu, f = SG.giuF, rt = V3(f.z, 0, -f.x), rut = t >= M('C09', 6), k = rut ? clamp((t - M('C09', 6)) / 10, 0, 1) : 0;
        for (let i = 0; i < 8; i++) { const a = (i % 4 - 1.5) * 6, b = Math.floor(i / 4) * 5 - k * 60, x = c.x + rt.x * a + f.x * b, z = c.z + rt.z * a + f.z * b, yw = rut ? Math.atan2(-f.x, -f.z) : Math.atan2(f.x, f.z);
          NGUOI('qgp', rut ? 'khom' : (i % 2 ? 'ban' : 'nup'), t, i + 470, x, z, yw); if (!rut && i % 2) banVach(t, { x, z, y: hG(x, z), yaw: yw }, G3(c.x + f.x * 70 + rt.x * a, c.z + f.z * 70 + rt.z * a), i, XANH_LUC); }
        if (t >= M('C09', 5) - 1) { const q = c.clone().addScaledVector(f, -6 - k * 60); NGUOI('qgp', 'nam', t, 490, q.x, q.z, Math.atan2(rt.x, rt.z), 0.05); NGUOI('kt', k > 0 ? 'nhat' : 'khom', t, 491, q.x + rt.x * 1.2, q.z + rt.z * 1.2, Math.atan2(-rt.x, -rt.z)); NGUOI('kt', 'khom', t, 492, q.x - rt.x * 1.1, q.z - rt.z * 1.1, Math.atan2(rt.x, rt.z)); } }
      /* C09-05: quân y VNCH, người dân sơ tán khỏi khu phố đổ nát */
      if (trong(t, 'C09') && SG.qy && t >= M('C09', 7) - 1) { const c = SG.qy, f = V3(Math.sin(SG.qyYaw), 0, Math.cos(SG.qyYaw)), rt = V3(f.z, 0, -f.x); for (let i = 0; i < 8; i++) { const a = (i % 4 - 1.5) * 1.1, b = Math.floor(i / 4) * 1.6 - 0.8; NGUOI(i < 3 ? 'vnch' : (i < 6 ? 'kt' : 'danNam1'), i < 3 ? 'nam' : (i < 6 ? (i % 2 ? 'nhat' : 'dung') : 'dung'), t, i + 440, c.x + f.x * a + rt.x * b, c.z + f.z * a + rt.z * b, SG.qyYaw + (i < 3 ? Math.PI / 2 : 0), i < 3 ? 0.15 : 0); } }
      if (trong(t, 'C09') && SG.pt && t >= M('C09', 7) - 2) { const c = SG.pt; for (let i = 0; i < 30; i++) { const a = (t - M('C09', 7) + 2) * 1.1 + i * 3.1, x = c.x - 60 - a * 0.8 + (i % 4) * 2, z = c.z - 30 + a * 0.6 + (i % 5) * 1.5; NGUOI(i % 3 ? (i % 7 === 1 ? 'nuVay' + (i % 4) : 'nb' + (1 + i % 3)) : (i % 2 ? 'danNu0' : 'danNam2'), 'di', t, i + 460, x, z, -0.93); } }
      /* C12-02: chiến sĩ và người dân giữa khu phố đã hư hại (không cá nhân hoá) */
      if (trong(t, 'C12') && SG.pt) { const L = ['qgp', 'danNu0', 'danNam1', 'nb1', 'nuVay1', 'qgp', 'nb2', 'danNam3', 'nuVay0', 'danNu2', 'qgp']; L.forEach((n, i) => { const x = SG.pt.x + 4 + (i % 6) * 2.6, z = SG.pt.z - 6 + Math.floor(i / 6) * 3.2 + (i % 2) * 0.6; NGUOI(n, 'dung', t, i + 500, x, z, 2.4 + (i % 3 - 1) * 0.3); }); }
    }
    if (VG) {
      /* C02-01: nhóm chỉ huy quanh bàn bản đồ trong lều (MINH HOẠ, không mô phỏng một cuộc họp cụ thể) */
      if (trong(t, 'C02') && VV.leu && t < shotT('C02-03').t0) { const c = VV.leu.leuP; [[-1.2, 0.2, 1.5], [1.2, -0.3, -1.5], [0, 1.1, 3.14], [0.4, -1.1, 0], [-0.9, -1.0, 0.6]].forEach(([a, b, y], i) => NGUOI(i === 4 ? 'kt' : 'qgp', i === 2 ? 'quansat' : (i === 4 ? 'chongnanh' : 'dung'), t, i, c.x + a, c.z + b, y)); }
      /* C02-03: bộ đội chủ lực, đặc công kiểm tra trang bị bên hầm; hai người xếp hòm (mẫu bộ đội không súng) */
      if (trong(t, 'C02') && VV.hamP) { const p = VV.hamP; NGUOI('kt', 'nhat', t, 70, p.x + 1.2, p.z - 0.3, 3.5); NGUOI('kt', 'tha', t, 71, p.x - 0.6, p.z + 0.9, 0.4);
        for (let i = 0; i < 8; i++) NGUOI('qgp', i % 3 ? 'dung' : 'nap', t, i + 72, p.x - 5 - (i % 4) * 1.4, p.z - 4 - Math.floor(i / 4) * 1.6, 0.6); }
      /* C02-04: cơ sở trong đô thị — ba người quanh bàn (máy thu thanh, đèn dầu) */
      if (trong(t, 'C02') && VV.banP) { const p = VV.banP; NGUOI('danNam1', 'dung', t, 80, p.x - 1.3, p.z, Math.PI / 2); NGUOI('danNu1', 'dung', t, 81, p.x + 1.3, p.z + 0.2, -Math.PI / 2); NGUOI('kt', 'chongnanh', t, 82, p.x, p.z - 1.2, 0); }
      /* C02-05 (từ câu 9), C10-05: đoàn quân đi trên đường mòn; xuồng chở hàng (C02) */
      if ((trong(t, 'C02') && t >= M('C02', 9) - 1) || (trong(t, 'C10') && t >= M('C10', 6) - 1)) for (let i = 0; i < 34; i++) { const d = ((t - H('C02').t0) * 1.1 + 900 - i * 3.4) % VV.D.L, q = diemTren(VV.D, ((d % VV.D.L) + VV.D.L) % VV.D.L); NGUOI('qgp', 'di', t, i + 100, q.x, q.z, q.yaw); }
      if (trong(t, 'C02')) VV.xuong.forEach((m, i) => { NGUOI('nb' + (1 + i % 3), 'cheo', t, i + 50, m.position.x, m.position.z - 2.4, 0, m.position.y + 0.3 - hG(m.position.x, m.position.z)); });
      /* C10-02, C10-03: tiến công đồn ở vùng ven (đợt tháng 5) — bộ binh vận động từ bìa rừng, đặc công bò tới hàng rào, lính VNCH bắn trả trên tường (MINH HOẠ) */
      if (trong(t, 'C10') && VV.dP && t >= shotT('C10-02').t0 - 1 && t < shotT('C10-04').t0) { const s = shotT('C10-02'), xong = t >= M('C10', 3);
        for (let i = 0; i < 20; i++) { const k = clamp((t - s.t0) / 12, 0, 1), A = VV.dP(-260 + (i % 5) * 14, 300 + Math.floor(i / 5) * 12), B = VV.dP(-110 + (i % 5) * 10, 110 + Math.floor(i / 5) * 6), x = A.x + (B.x - A.x) * k, z = A.z + (B.z - A.z) * k, yw = Math.atan2(B.x - A.x, B.z - A.z);
          NGUOI('qgp', k < 1 ? (i % 3 ? 'chay' : 'khom') : (i % 3 ? 'ban' : 'namban'), t, i + 200, x, z, yw); if (k >= 1 && i % 2) banVach(t, { x, z, y: hG(x, z), yaw: yw }, VV.dP(-50 + (i % 5) * 12, 50), i, XANH_LUC); }
        if (xong) for (let i = 0; i < 4; i++) { const k = clamp((t - M('C10', 3)) / 14, 0, 1), A = VV.dP(-100 + i * 8, 100), B = VV.dP(-80 + i * 8, 76), x = A.x + (B.x - A.x) * k, z = A.z + (B.z - A.z) * k; NGUOI('qgp', 'truon', t, i + 230, x, z, Math.atan2(B.x - A.x, B.z - A.z)); }
        for (let i = 0; i < 10; i++) { const p = VV.dP(-54 + (i % 5) * 10, 54 + Math.floor(i / 5) * 2, 2.6), yw = VV.donYaw + Math.PI * 0.75; NGUOI('vnch', i % 2 ? 'ban' : 'quy', t, i + 250, p.x, p.z, yw, 2.6); if (i % 2) banVach(t, { x: p.x, z: p.z, y: p.y, yaw: yw }, VV.dP(-110 + (i % 5) * 10, 110), i + 3, DO_CAM); } }
    }
    if (KSN) {
      /* C01-02: đoàn quân hành quân trên đường mòn trong rừng (bộ đội, ba lô — MINH HOẠ) */
      if (trong(t, 'C01') && KX.D && t < shotT('C01-03').t0 + 1) for (let i = 0; i < 30; i++) { const d = clamp(KX.D.L * 0.2 + (t - H('C01').t0) * 1.1 - i * 3.4, 0, KX.D.L), q = diemTren(KX.D, d); NGUOI('qgp', 'di', t, i, q.x, q.z, q.yaw); }
      /* C01-04: tổ chỉ huy quanh bản đồ (MINH HOẠ) */
      if (KX.leu && trong(t, 'C01') && t >= shotT('C01-04').t0 - 3) { const c = KX.leu.leuP; [[-1.2, 0.2, 1.5], [1.2, -0.3, -1.5], [0, 1.1, 3.14], [0.4, -1.1, 0]].forEach(([a, b, y], i) => NGUOI('qgp', i === 2 ? 'quansat' : 'dung', t, i + 40, c.x + a, c.z + b, y)); }
      /* lính TQLC Mỹ trong căn cứ: sân đỗ, cạnh hầm (C01-03), trong công sự khi bị pháo kích (C03) */
      if (KX.apron && (trongCu(t, 'C01-03') || trong(t, 'C03'))) { const B = KX.bunker || [], c3 = trong(t, 'C03');
        for (let i = 0; i < 18; i++) { const p = i < 8 ? KX.apron.clone().add(V3(-14 + (i % 4) * 7, 0, 22 + Math.floor(i / 4) * 5)) : (B[(i * 37) % Math.max(1, B.length)] || KX.tc).clone().add(V3(4, 0, 3)); NGUOI('my', c3 ? (i % 3 ? 'nup' : 'ngam') : (i % 3 ? 'dung' : 'di'), t, i + 60, p.x, p.z, KX.rwYaw + (i % 4) * 0.7); } }
      /* C03-03: bộ binh quân Giải phóng trong chiến hào vây lấn, tiến dần về phía hàng rào (MINH HOẠ) */
      if (trong(t, 'C03') && KX.hao && t >= M('C03', 3) - 1 && t < M('C03', 5)) KX.hao.forEach((P, j) => { const L = doDai(P); for (let i = 0; i < 9; i++) { const d = clamp(L * 0.25 + (t - M('C03', 3)) * 0.9 - i * 4, 0, L - 8), [x, z, y] = diTheo(P, d); NGUOI('qgp', i % 4 ? 'khom' : 'di', t, j * 10 + i + 90, x, z, y, -0.15); } });
    }
    if (HUE) {
      const kt = HU.ktTam || V3(0, 0, 0), CG = (IT.vung && IT.vung.cong) || {};
      /* C07-02: bộ đội vào Kinh thành qua cổng phía tây (Cửa Chánh Tây, Cửa Hữu — MINH HOẠ hướng); bờ Nam: một đơn vị chốt quanh trường Quốc Học (tách hai bờ sông — kịch bản) */
      for (const [ten, j] of [['Cửa Chánh Tây', 0], ['Cửa Hữu', 1]]) { const g = CG[ten]; if (!g || !trong(t, 'C07') || t >= M('C07', 5)) continue; const A = V3(g[0], 0, g[1]), f = kt.clone().sub(A).setY(0).normalize(), P = [A.clone().addScaledVector(f, -120), A, A.clone().addScaledVector(f, 260)];
        for (let i = 0; i < 18; i++) { const d = clamp((t - M('C07', 1)) * 3.6 - i * 3, 0, doDai(P)); const [x, z, y] = diTheo(P, d); NGUOI('qgp', d >= doDai(P) - 0.1 ? 'ban' : 'chay', t, i + j * 20, x + (i % 3 - 1) * 1.4, z, y); } }
      const qh = MP('quochoc'); if (qh && trong(t, 'C07') && t >= M('C07', 1) && t < M('C07', 9)) for (let i = 0; i < 10; i++) { const x = qh.x - 30 + (i % 5) * 12, z = qh.z + 40 + Math.floor(i / 5) * 8, yw = 2.6; NGUOI('qgp', i % 2 ? 'ban' : 'nup', t, i + 170, x, z, yw); }
      /* lính VNCH giữ Mang Cá (bắn ra) */
      const mc = MP('mangca'); if (mc && trong(t, 'C07')) for (let i = 0; i < 8; i++) { const x = mc.x - 40 + i * 9, z = mc.z + 60, yw = Math.atan2(kt.x - x, kt.z - z); NGUOI('vnch', i % 2 ? 'ban' : 'quy', t, i + 60, x, z, yw); if (i % 2) banVach(t, { x, z, y: hG(x, z), yaw: yw }, G3(x + Math.sin(yw) * 120, z + Math.cos(yw) * 120), i, DO_CAM); }
      /* C07-04: TQLC Mỹ, lính VNCH tiến từng quãng ngắn sau xe tăng, phía trước là bộ đội giữ dãy nhà (MINH HOẠ) */
      if (trong(t, 'C07') && HU.m48 && t >= M('C07', 5) - 1) { const p = HU.m48.position, f = V3(Math.sin(HU.m48.rotation.y), 0, Math.cos(HU.m48.rotation.y)), rt = V3(f.z, 0, -f.x);
        for (let i = 0; i < 14; i++) { const ky = (t * 0.25 + i * 0.13) % 1, tien = ky < 0.25 ? ky / 0.25 : 1, a = (i % 7 - 3) * 4, b = -6 - Math.floor(i / 7) * 6 + tien * 3, x = p.x + f.x * b + rt.x * a, z = p.z + f.z * b + rt.z * a;
          NGUOI(i % 2 ? 'my' : 'vnch', ky < 0.25 ? 'chay' : (i % 3 ? 'ban' : 'nup'), t, i + 80, x, z, Math.atan2(f.x, f.z)); if (ky > 0.3 && i % 3) banVach(t, { x, z, y: hG(x, z), yaw: Math.atan2(f.x, f.z) }, G3(p.x + f.x * 70 + rt.x * a, p.z + f.z * 70 + rt.z * a), i, DO_CAM); }
        for (let i = 0; i < 8; i++) { const a = (i % 4 - 1.5) * 9, x = p.x + f.x * (68 + (i % 2) * 6) + rt.x * a, z = p.z + f.z * (68 + (i % 2) * 6) + rt.z * a, yw = Math.atan2(-f.x, -f.z); NGUOI('qgp', i % 2 ? 'ban' : 'nup', t, i + 100, x, z, yw); if (i % 2) banVach(t, { x, z, y: hG(x, z), yaw: yw }, G3(p.x + rt.x * a * 0.5, p.z + rt.z * a * 0.5), i + 4, XANH_LUC); } }
      /* C07-05 câu 8: người dân Huế sơ tán khỏi khu phố đổ nát (đi trên bờ, không qua cầu đã sập nhịp) */
      if (trong(t, 'C07') && HU.natP && t >= M('C07', 8) - 2) { const c = HU.natP, f = c.clone().sub(kt).setY(0).normalize(), t0 = M('C07', 8) - 2; for (let i = 0; i < 26; i++) { const a = (t - t0) * 1.1 - i * 2.4, x = c.x + f.x * (20 + a) + (i % 3 - 1) * 1.6, z = c.z + f.z * (20 + a) + (i % 5 - 2) * 1.2;
          NGUOI(i % 4 ? (i % 3 ? 'nb' + (1 + i % 3) : 'danNu' + (i % 4)) : 'kt', i % 4 ? 'di' : 'dung', t, i + 120, x, z, Math.atan2(f.x, f.z)); } }
      /* C07-03: hai người kéo cờ trên Kỳ đài */
      if (HU.kdTop && t >= M('C07', 3) - 1 && t < M('C07', 4) + 6) for (let i = 0; i < 3; i++) NGUOI('qgp', i ? 'dung' : 'ngam', t, i + 150, HU.kdTop.x + 1.2 + i * 1.3, HU.kdTop.z + 0.8, HU.kdYaw, HU.kdTop.y - hG(HU.kdTop.x, HU.kdTop.z) - 0.2);
    }
  });

  // ---------------------------------------------------------------- MÁY QUAY từng cú (u: tiến độ trong cú 0..1, t: giây phim) → [vị trí, điểm nhìn, góc]
  const C = {};
  const quanh = (c, r, h, a0, a1, fov = 42, h1) => (u) => { const [p, l, f] = orbit(c, r, h, a0, a1, fov, h1)(u); return [tren(p, 3), l, f]; };
  const dolly = (a, b, la, lb = la, fov = 40) => (u) => { const e = ease(u); return [tren(a.clone().lerp(b, e), 1.2), la.clone().lerp(lb, e), fov]; };
  const ben = (p, f, sau, ngang, cao, fov = 44, nhin = 8) => { const rt = V3(f.z, 0, -f.x); return [tren(p.clone().addScaledVector(f, -sau).addScaledVector(rt, ngang).add(V3(0, cao, 0)), 1.2), p.clone().addScaledVector(f, nhin).add(V3(0, 1.4, 0)), fov]; };
  const bamXe = (o, sau, ngang, cao, fov = 44) => (u) => { if (!o || !o.visible) return null; const f = V3(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y)); return ben(o.position, f, sau, ngang, cao, fov, 12); };
  const bamDuong = (D, d0, v, s, lech, cao, sau, fov = 46) => (u, t) => { if (!D) return null; const d = clamp(D.L * d0 + (t - s.t0) * v, 0, D.L), q = diemTren(D, d), p = V3(q.x, hG(q.x, q.z), q.z), f = V3(Math.sin(q.yaw), 0, Math.cos(q.yaw)); return ben(p, f, sau, lech, cao, fov, 14); };
  /* cắt trong một cú theo câu đọc: [[giây bắt đầu, hàm máy], …] — đoạn sau thay đoạn trước khi tới giây của nó; u tính lại trong từng đoạn */
  const cat = (s, D) => (u, t) => { let k = 0; for (let i = 0; i < D.length; i++) if (t >= D[i][0]) k = i; const a = k === 0 ? s.t0 : D[k][0], b = k + 1 < D.length ? D[k + 1][0] : s.t1; return D[k][1](clamp((t - a) / Math.max(0.5, b - a), 0, 1), t); };
  /* V1.1 · cận khí tài (anh Thắng 29/11: nhiều cảnh cận xe tăng, bọc thép): 'banh' sát xích nhìn dọc thân (bánh, xích chạy), 'thap' cạnh tháp nhìn theo nòng,
     'truoc' thấp 3/4 trước, 'sung' sau vòm chỉ huy theo súng máy. lay(): lấy xe lúc chạy (xe chưa hiện thì trả null → giữ máy cũ) */
  const denCam = new THREE.PointLight(0xffe2b8, 0, 40, 1.4); scene.add(denCam); let denCamT = -9;   /* đèn rọi nhẹ khi quay cận xe ban đêm (ánh lửa, đèn đường — MINH HOẠ) */
  const camXe = (lay, kieu, ben_ = 1) => (u, t) => { const o = lay(); if (!o || !o.visible) return null; const f = V3(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y)), r = V3(f.z, 0, -f.x), p = o.position, P = ktB(o); denCamT = t;
    if (kieu === 'banh') return [tren(p.clone().addScaledVector(r, ben_ * 3.3).addScaledVector(f, 4.6 - u * 1.8).add(V3(0, 0.7, 0)), 0.45), p.clone().addScaledVector(f, -3.2).addScaledVector(r, ben_ * 1.4).add(V3(0, 0.5, 0)), 58];
    if (kieu === 'thap' || kieu === 'sung') { const D = kieu === 'sung' ? (P.sung || P.vom) : (P.thap || P.vom), N = kieu === 'sung' ? (P.sung || P.vom) : (P.dau || P.sung); if (!D || !N) return null;
      const T_ = D.getWorldPosition(V3(0, 0, 0)), g = N.getWorldPosition(V3(0, 0, 0)), fs = g.clone().sub(T_).setY(0); if (kieu === 'sung' || fs.length() < 0.5) fs.copy(V3(0, 0, 1).applyQuaternion(N.getWorldQuaternion(_q)).setY(0));
      fs.normalize(); const rs = V3(fs.z, 0, -fs.x), lui = kieu === 'sung' ? 3.4 : 7.5 - u * 1.2, ngang = kieu === 'sung' ? 1.4 : 3.6;
      return [tren(T_.clone().addScaledVector(fs, -lui).addScaledVector(rs, ben_ * ngang).add(V3(0, kieu === 'sung' ? 1.3 : 1.9, 0)), 0.5), T_.clone().addScaledVector(fs, kieu === 'sung' ? 6 : 5).add(V3(0, kieu === 'sung' ? -0.4 : -0.3, 0)), kieu === 'sung' ? 54 : 46]; }
    return [tren(p.clone().addScaledVector(f, 10 - u * 2.5).addScaledVector(r, ben_ * 4.8).add(V3(0, 1.1, 0)), 0.5), p.clone().add(V3(0, 1.5, 0)), 46]; };
  if (SGN) {
    const tam = V3(0, hG(0, 0), 0), tsn = SG.tsnTam || tam, dsq = SG.dsqTam || tam, jgs = SG.jgsCong || tam, dinh = SG.DL ? SG.DL(0, 40) : tam;
    const dF = SG.dsqF || V3(0, 0, 1), dR = SG.dsqR || V3(1, 0, 0);
    const congJ = (u) => { const f = SG.jgsF || V3(0, 0, 1), rt = V3(f.z, 0, -f.x); return [tren(jgs.clone().addScaledVector(f, 72).addScaledVector(rt, 34 - u * 24).add(V3(0, 16, 0))), jgs.clone().addScaledVector(f, 18).add(V3(0, 1, 0)), 48]; };
    const tsnC = (() => { const aT = Math.atan2(-tsn.x, -tsn.z); return quanh(tsn.clone().lerp(V3(0, tsn.y, 0), 0.12), 1100, 480, aT - 0.35, aT + 0.25, 46, 380); })();
    // Cảnh 4 — đêm giao thừa
    C['C04-01'] = cat(shotT('C04-01'), [[0, bamDuong(SG.dLD, 0.36, 1.1, shotT('C04-01'), -12, 5, 22, 48)], [M('C04', 2) - 0.2, (u) => { const c = SG.tapKet; if (!c) return null; const f = V3(Math.sin(SG.tapYaw), 0, Math.cos(SG.tapYaw)); return ben(c, f, 9 - u * 2, 4, 2.6, 46, 0); }]]);
    C['C04-02'] = (u) => { const c = SG.tapKet; if (!c) return null; return [G3(c.x + 2.4 - u * 0.4, c.z + 1.8, 1.7), G3(c.x + 0.6, c.z - 0.4, 0.5), 46]; };
    C['C04-03'] = cat(shotT('C04-03'), [[0, (u, t) => { const D = SG.dLD; if (!D) return null; const d = clamp(SG.dTK + (t - shotT('C04-03').t0) * 1.3 - 6, 0, D.L), q = diemTren(D, d), x = q.x - Math.cos(q.yaw) * 8.4, z = q.z + Math.sin(q.yaw) * 8.4, f = V3(Math.sin(q.yaw), 0, Math.cos(q.yaw)); return ben(G3(x, z), f, -3, 1.6, 0.6, 50, -2); }],
      [M('C04', 5) - 0.3, bamDuong(SG.dCMT8, 0.3, 1.1, shotT('C04-03'), 10, 9, 30, 50)]]);
    C['C04-04'] = quanh(tam.clone().add(V3(-1500, 0, -1500)), 9500, 7200, 3.0, 3.4, 44);
    C['C04-05'] = cat(shotT('C04-05'), [[0, quanh(tam, 9000, 6400, 4.6, 4.9, 44)], [M('C04', 12) - 0.3, congJ], [M('C04', 13) - 0.3, quanh(tam.clone().add(V3(-1200, 0, -800)), 7000, 4200, 5.2, 5.6, 44)]]);
    // Cảnh 5 — các mũi tiến công vào đầu não
    C['C05-01'] = quanh(tam.clone().add(V3(-1800, 0, -1500)), 8800, 6600, 3.4, 3.9, 44);
    C['C05-02'] = (u) => { if (!SG.DL) return null; return [SG.DL(30 - u * 40, 222, 16), SG.DL(0, 168, 2), 48]; };
    C['C05-03'] = (u) => { const c = SG.chotLD; if (!c) return null; const f = SG.chotF, rt = V3(f.z, 0, -f.x); return [tren(c.clone().addScaledVector(f, 34 + u * 2).addScaledVector(rt, 7 - u * 3).add(V3(0, 2.2, 0)), 1.2), c.clone().add(V3(0, 1.2, 0)), 46]; };
    C['C05-04'] = cat(shotT('C05-04'), [[0, camXe(() => XEQ.m113[3], 'truoc', -1)], [M('C05', 11) + 1.4, camXe(() => XEQ.m113[4], 'sung', 1)], [M('C05', 12) - 0.3, congJ]]);
    C['C05-05'] = cat(shotT('C05-05'), [[0, (u) => { const o = XEQ.m113[0]; return o && o.visible ? bamXe(o, 22, 12, 7, 48)(u) : null; }], [M('C05', 14) - 0.3, camXe(() => XEQ.m113[0], 'banh', 1)], [M('C05', 14) + 2.6, camXe(() => XEQ.m113[0], 'sung', -1)], [M('C05', 15) - 0.3, (u, t) => { const D = SG.dCMT8; if (!D) return null; const q = diemTren(D, clamp(D.L * 0.42 + 150, 0, D.L)), f = V3(Math.sin(q.yaw + Math.PI), 0, Math.cos(q.yaw + Math.PI)); return ben(G3(q.x - Math.cos(q.yaw) * 9.5, q.z + Math.sin(q.yaw) * 9.5), f, 4.5, 2.2, 1.6, 48, 30); }]]);
    // Cảnh 6 — Toà Đại sứ Mỹ, Đài phát thanh
    C['C06-01'] = (u) => [tren(dsq.clone().addScaledVector(dF, -240).addScaledVector(dR, 160 - u * 100).add(V3(0, 150 - u * 40, 0))), dsq.clone().add(V3(0, 10, 0)), 44];
    C['C06-02'] = (u) => { if (!SG.Lw) return null; const p = SG.Lw(SG.dsqW / 2 + 14 - u * 10, -SG.dsqD / 2 - 12, 2.2); return [p, SG.Lw(SG.dsqW / 2 - 14, -SG.dsqD / 2 - 3, 1.2), 46]; };
    C['C06-03'] = (u) => { if (!SG.Lw) return null; return [SG.Lw(-14 + u * 6, -SG.dsqD / 2 + 12.5, 1.4), SG.Lw(-4, -SG.dsqD / 2 + 36, 6), 50]; };
    C['C06-04'] = (u) => { if (!SG.Lw) return null; return [SG.Lw(-SG.dsqW / 2 + 4 + u * 30, -SG.dsqD / 2 - 30, 6 + u * 10), SG.Lw(-4, -SG.dsqD / 2 + 14, 4 + u * 8), 48]; };
    C['C06-05'] = cat(shotT('C06-05'), [[0, quanh((SG.daiP ? SG.daiP(0, 0) : tam), 900, 420, 2.2, 2.6, 46, 260)], [M('C06', 9) - 0.3, (u) => { if (!SG.daiP) return null; return [tren(SG.daiP(-34 + u * 14, -64, 8)), SG.daiP(-8, -32, 2), 48]; }],
      [M('C06', 11) - 0.3, (u) => [tren(dsq.clone().addScaledVector(dF, -300 - u * 1500).addScaledVector(dR, -200).add(V3(0, 120 + u * 1600, 0))), dsq.clone().add(V3(0, 15, 0)), 44]]]);
    // Cảnh 9 — phản kích, tổn thất (Chợ Lớn, gần trường đua Phú Thọ — vị trí MINH HOẠ)
    C['C09-01'] = quanh(tam.clone().add(V3(-2000, 0, 800)), 7800, 5600, 3.6, 3.9, 44);
    C['C09-02'] = cat(shotT('C09-02'), [[0, camXe(() => XEQ.m113[0], 'truoc', 1)], [shotT('C09-02').t0 + 2.4, camXe(() => XEQ.m113[0], 'banh', -1)]]);
    C['C09-03'] = cat(shotT('C09-03'), [[0, camXe(() => XEQ.m113[0], 'sung', 1)], [M('C09', 4) - 0.3, (u) => { const c = SG.giu; if (!c) return null; const f = SG.giuF, rt = V3(f.z, 0, -f.x); return [tren(c.clone().addScaledVector(f, -9 + u * 2).addScaledVector(rt, 8).add(V3(0, 3, 0)), 1.2), c.clone().addScaledVector(f, 20).add(V3(0, 1, 0)), 48]; }]]);
    C['C09-04'] = (u, t) => { const c = SG.giu; if (!c) return null; const f = SG.giuF, rt = V3(f.z, 0, -f.x), k = t >= M('C09', 6) ? clamp((t - M('C09', 6)) / 10, 0, 1) : 0, q = c.clone().addScaledVector(f, -6 - k * 60); return [tren(q.clone().addScaledVector(rt, 4.5).addScaledVector(f, 3).add(V3(0, 1.8, 0)), 1.0), q.clone().add(V3(0, 0.3, 0)), 46]; };
    C['C09-05'] = cat(shotT('C09-05'), [[0, (u) => { const c = SG.pt; if (!c) return null; return [tren(G3(c.x + 120 - u * 90, c.z - 150 + u * 60, 40 - u * 22)), G3(c.x - 40 - u * 30, c.z - 10), 46]; }], [M('C09', 9) - 0.3, quanh(SG.pt || tam, 1800, 900, 1.0, 1.6, 44, 2800)]]);
    // Cảnh 11 (lớp phủ truyền hình, báo in; nền 3D phát lại Đại sứ quán)
    C['C11-01'] = C['C06-04']; C['C11-02'] = C['C06-01']; C['C11-03'] = C['C06-04']; C['C11-04'] = quanh(dsq, 700, 380, 0.4, 1.2, 44); C['C11-05'] = quanh(dsq, 500, 260, 1.2, 2.2, 44);
    // Cảnh 12
    C['C12-01'] = quanh(tam, 9000, 6800, 5.2, 5.7, 44);
    C['C12-02'] = cat(shotT('C12-02'), [[0, (u) => { const c = SG.pt; if (!c) return null; return [G3(c.x + 22 - u * 6, c.z - 16 + u * 4, 3.2), G3(c.x + 8, c.z - 4, 1.4), 46]; }], [M('C12', 7) - 0.3, (u) => { const c = SG.pt; if (!c) return null; return [G3(c.x + 9.5 - u * 0.6, c.z + 3.1, 1.0), G3(c.x + 9, c.z + 1.4, 0.2), 44]; }]]);
    C['C12-03'] = quanh(tam, 7000, 3800, 2.4, 2.6, 44, 3400);
    C['C12-04'] = quanh(dinh, 1400, 380, 2.2, 3.0, 44, 900);
    C['C12-05'] = quanh(tam, 6000, 3200, 3.0, 3.4, 44, 7000);
  }
  if (VG) {
    const c = VV.bo, coDuong = (lech = -14, cao = 9, sau = 22) => (u, t) => { const d = (((t - H('C02').t0) * 1.1 + 900 - 10) % VV.D.L + VV.D.L) % VV.D.L, q = diemTren(VV.D, d), f = V3(Math.sin(q.yaw), 0, Math.cos(q.yaw)); return ben(G3(q.x, q.z), f, sau, lech, cao, 48, 20); };
    const leu = VV.leu ? VV.leu.leuP : c;
    C['C02-01'] = (u) => [G3(leu.x + 5.2 - u * 1.2, leu.z + 4.4 - u, 2.6), G3(leu.x, leu.z, 0.9), 46];
    C['C02-02'] = (u) => [G3(leu.x + 0.5 - u * 0.2, leu.z + 0.6, 1.95 - u * 0.25), G3(leu.x - 0.05, leu.z - 0.05, 0.8), 44];
    C['C02-03'] = (u) => { const p = VV.hamP; if (!p) return null; return [G3(p.x + 3.0 - u * 0.5, p.z - 1.6, 1.9), G3(p.x - 1.4, p.z - 2, 0.6), 50]; };
    C['C02-04'] = (u) => { const p = VV.banP; if (!p) return null; return [G3(p.x + 3.0 - u * 1.4, p.z + 13, 3.6), G3(p.x, p.z - 0.5, 1.2), 44]; };
    C['C02-05'] = (u, t) => t < M('C02', 9) + 3 ? quanh(c, 26000, 20000, 0.2, 0.5, 44)(u) : coDuong()(u, t);
    const don = VV.donP || c;
    C['C10-01'] = quanh(c.clone().add(V3(4000, 0, 6000)), 28000, 21000, 0.5, 0.8, 44);
    C['C10-02'] = (u) => [tren(VV.dP ? VV.dP(-340 + u * 40, 460 - u * 40, 26) : don.clone().add(V3(0, 30, 0))), don.clone().add(V3(0, 4, 0)), 46];
    C['C10-03'] = cat(shotT('C10-03'), [[0, (u) => VV.dP ? [tren(VV.dP(-150 + u * 20, 170, 9)), VV.dP(-40, 40, 2), 48] : null], [M('C10', 4) - 0.3, (u) => VV.coi ? [tren(VV.coi[0].clone().add(V3(-8 + u * 3, 3, 10))), VV.coi[0].clone().add(V3(0, 1.4, 0)), 46] : null]]);
    C['C10-04'] = quanh(c.clone().add(V3(4000, 0, 6000)), 30000, 23000, 0.9, 1.1, 44);
    C['C10-05'] = cat(shotT('C10-05'), [[0, coDuong()], [M('C10', 7) - 0.3, (u) => [tren(don.clone().add(V3(500 - u * 200, 160, 900))), don.clone().add(V3(-800, 40, -2200)), 46]], [M('C10', 9) - 0.3, quanh(c, 24000, 18000, 0.6, 0.9, 44)]]);
  }
  if (KSN) {
    const tc = KX.tc || V3(0, 0, 0), leu = KX.leu ? KX.leu.leuP : tc, yw = KX.rwYaw || 1.7, fR = V3(Math.sin(yw), 0, Math.cos(yw)), rR = V3(fR.z, 0, -fR.x);
    const cot = (lech = -14, cao = 9, sau = 22) => (u, t) => { const D = KX.D; if (!D) return null; const d = clamp(D.L * 0.2 + (t - H('C01').t0) * 1.1 - 12, 0, D.L), q = diemTren(D, d), f = V3(Math.sin(q.yaw), 0, Math.cos(q.yaw)); return ben(G3(q.x, q.z), f, sau, lech, cao, 48, 20); };
    const ha = (u, t) => { const o = XEQ.c130[0]; if (!o || !o.visible) return null; const f = V3(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y)); return [tren(o.position.clone().addScaledVector(f, -70).addScaledVector(V3(f.z, 0, -f.x), 40).add(V3(0, 18, 0)), 3), o.position.clone().add(V3(0, 4, 0)), 46]; };
    C['C01-01'] = quanh(tc.clone().add(V3(-1500, 0, 1200)), 9000, 6000, 3.7, 4.1, 46);
    C['C01-02'] = cot();
    C['C01-03'] = cat(shotT('C01-03'), [[0, (u) => { const a = KX.apron; if (!a) return null; return [tren(a.clone().addScaledVector(rR, 70 - u * 20).addScaledVector(fR, -60 + u * 40).add(V3(0, 9, 0))), a.clone().add(V3(0, 4, 0)), 48]; }], [M('C01', 4) - 0.3, ha], [M('C01', 5) - 0.3, camXe(() => XEQ.m48[0], 'truoc', 1)], [M('C01', 5) + 3.6, camXe(() => XEQ.m48[0], 'thap', -1)]]);
    C['C01-04'] = (u) => [V3(leu.x + 1.2 - u * 0.4, leu.y + 2.1 - u * 0.3, leu.z + 1.1), V3(leu.x, leu.y + 0.8, leu.z), 46];
    C['C01-05'] = quanh(tc, 7000, 4200, 4.1, 4.4, 46, 9000);
    C['C03-01'] = quanh(tc.clone().add(V3(-1600, 0, -400)), 6200, 3200, 2.0, 2.6, 46);
    C['C03-02'] = (u) => { const b = KX.kho || tc; return [tren(b.clone().addScaledVector(rR, -260 + u * 40).addScaledVector(fR, -220).add(V3(0, 40, 0)), 3), b.clone().add(V3(0, 6, 0)), 48]; };
    C['C03-03'] = (u, t) => { const P = KX.hao && KX.hao[0]; if (!P) return null; const L = doDai(P), d = clamp(L * 0.25 + (t - M('C03', 3)) * 0.9 + 6, 0, L - 2), [x, z, y] = diTheo(P, d), f = V3(Math.sin(y), 0, Math.cos(y)); return [tren(G3(x, z).addScaledVector(f, 9).addScaledVector(V3(f.z, 0, -f.x), 7).add(V3(0, 5.5, 0)), 1.0), G3(x, z).addScaledVector(f, -10).add(V3(0, -0.4, 0)), 50]; };
    C['C03-04'] = cat(shotT('C03-04'), [[0, (u) => { const p = KX.PIT && KX.PIT[0]; if (!p) return null; return [tren(p.clone().addScaledVector(rR, 40).addScaledVector(fR, -30 + u * 20).add(V3(0, 12, 0)), 3), p.clone().add(V3(0, 2, 0)), 48]; }],
      [M('C03', 5) - 0.3, camXe(() => XEQ.m48[1], 'thap', 1)],
      [M('C03', 6) - 0.3, (u, t) => { const o = XEQ.b52[1]; if (o && o.visible) { const f = V3(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y)); return [o.position.clone().addScaledVector(f, -260).add(V3(-120, -60, 0)), o.position.clone().addScaledVector(f, 200).add(V3(0, -400, 0)), 46]; }
        const A = KX.bomA, B = KX.bomB; return A ? [tren(A.clone().lerp(B, 0.5).add(V3(2600, 900, 2400)), 50), A.clone().lerp(B, 0.5), 46] : null; }],
      [M('C03', 6) + 2.2, (u) => { const A = KX.bomA, B = KX.bomB; if (!A) return null; const m = A.clone().lerp(B, 0.3 + u * 0.4); return [tren(tc.clone().add(V3(-300, 160, -400)), 50), m.add(V3(0, 200, 0)), 44]; }], [M('C03', 7) - 0.3, ha]]);
    C['C03-05'] = quanh(tc, 6000, 2600, 2.6, 3.0, 46, 16000);
  }
  if (HUE) {
    const kt = HU.ktTam || V3(0, 0, 0), kd = HU.kd || kt, cau = HU.cauTam || kt, KD = HU.kdYaw || 2.4, fK = V3(Math.sin(KD), 0, Math.cos(KD));
    const cong = (u) => { const g = (IT.vung && IT.vung.cong && IT.vung.cong['Cửa Chánh Tây']) || [kt.x - 600, kt.z]; const A = G3(g[0], g[1]), f = kt.clone().sub(A).setY(0).normalize(); return ben(A, f, 40 - u * 10, 26, 12, 48, 30); };
    const vung = quanh(kt.clone().add(V3(500, 0, 400)), 4200, 3600, 0.4, 0.8, 44);
    C['C07-01'] = (u) => { const a = cau.clone().addScaledVector(fK, 900).add(V3(-1500, 0, 600)); return [tren(a.clone().lerp(cau.clone().addScaledVector(fK, -200), u).add(V3(0, 420 - u * 120, 0))), kt.clone().lerp(kd, u), 46]; };
    C['C07-02'] = cat(shotT('C07-02'), [[0, cong], [M('C07', 2) - 0.3, vung]]);
    C['C07-03'] = cat(shotT('C07-03'), [[0, (u) => { const p = HU.kdTop || kd; return [p.clone().addScaledVector(fK, 26 - u * 6).add(V3(10, 8 + u * 10, 0)), p.clone().add(V3(0, 18 + u * 6, 0)), 44]; }],
      [M('C07', 4) - 0.3, (u) => { const rt = V3(fK.z, 0, -fK.x); return [tren(kd.clone().addScaledVector(fK, 130).addScaledVector(rt, -70 + u * 110).add(V3(0, 38 - u * 10, 0))), kd.clone().add(V3(0, 18, 0)).lerp(HU.ngomon || kd, 0.35), 48]; }]]);
    C['C07-04'] = cat(shotT('C07-04'), [[0, (u) => { const o = HU.m48; if (!o || !o.visible) return null; const f = V3(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y)); return ben(o.position, f, 26 - u * 6, -8, 3.2, 48, 40); }], [M('C07', 5) + 3.2, camXe(() => HU.m48, 'thap', 1)], [M('C07', 6) - 0.3, camXe(() => HU.m48, 'banh', -1)], 
      [M('C07', 6) + 2.4, (u) => { const p = HU.natP || kt; return [tren(p.clone().add(V3(-70 + u * 50, 26, 60))), p.clone().add(V3(0, 2, 0)), 48]; }]]);
    C['C07-05'] = cat(shotT('C07-05'), [[0, (u) => { const q = HU.vo; if (!q) return null; return [G3(q.x + 3.4 - u * 0.8, q.z + 3.0, 1.3), G3(q.x - 0.2, q.z, 0.7), 46]; }],
      [M('C07', 8) - 0.3, (u) => { const c = HU.natP || kt, f = c.clone().sub(kt).setY(0).normalize(), rt = V3(f.z, 0, -f.x), q = c.clone().addScaledVector(f, 30 + u * 12); return [tren(q.clone().addScaledVector(f, 14).addScaledVector(rt, 8).add(V3(0, 4, 0)), 1.2), q.clone().add(V3(0, 1.2, 0)), 48]; }],
      [M('C07', 9) - 0.3, quanh(kt.clone().add(V3(500, 0, 400)), 4400, 3800, 0.8, 1.2, 44)]]);
  }
  if (MN) {
    const P = (k) => (MOC[k] ? PM(k) : V3(0, 0, 0)), sg = P('saigon'), dn = P('danang'), qt = P('quangtri'), ct = P('cantho'), giua = V3(0, 0, 0);
    const LLm = (la, lo) => { const v = LL(la, lo, 0); v.y = hG(v.x, v.z); return v; }, tn = LLm(11.31, 106.10), mt = LLm(10.36, 106.36);
    C['C08-01'] = (u) => { const a = qt.clone().lerp(dn, 0.5); return [V3(a.x + 260000 * (1 - u) + 60000, 520000 - u * 420000, a.z + 380000 * (1 - u) + 90000), giua.clone().lerp(a, u), 42]; };
    C['C08-02'] = (u) => { const a = tn.clone().lerp(mt, u); return [V3(a.x + 70000, 90000, a.z + 110000), a, 44]; };
    C['C08-03'] = (u) => { const a = tn.clone().lerp(sg, 0.4 + u * 0.2); return [tren(V3(a.x - 30000 + u * 12000, 9000, a.z + 26000)), a.clone().add(V3(0, 0, -20000)), 46]; };
    C['C08-04'] = (u) => { const a = ct.clone().lerp(mt, u); return [tren(V3(a.x + 18000, 7000, a.z + 22000)), a, 46]; };
    C['C08-05'] = quanh(giua, 960000, 880000, 0.08, 0.25, 40);
  }
  for (const [id, fn] of Object.entries(C)) { const cu = SHOTS[id]; SHOTS[id] = (u, t) => { let r = null; try { r = fn(u, t); } catch (e) { r = null; } return r || (cu ? cu(u, t) : [V3(0, R * 0.4, R * 0.6), V3(0, 0, 0), 45]); }; }
  // ---------------------------------------------------------------- LỚP PHỦ: thẻ bản đồ miền Nam (ảnh DEM + biên giới OSM), đồng hồ, bàn máy phát thanh, truyền hình – báo in – Washington (Hồi 11), tựa đề cuối
  const OV = document.createElement('div'); OV.id = 'mtOv'; document.body.append(OV);
  const st = document.createElement('style'); st.textContent = `#mtOv{position:fixed;inset:0;pointer-events:none;z-index:28}
#mtOv .k{position:absolute;opacity:0;transition:opacity .7s;color:#f3ead6;font-family:'Be Vietnam Pro',system-ui,sans-serif;text-shadow:0 1px 4px rgba(0,0,0,.8)}
#mtOv .k.on{opacity:1}
#mtOv .bd{left:50%;top:44%;transform:translate(-50%,-50%);height:min(68vh,720px);aspect-ratio:900/1230;background:rgba(24,20,15,.92);border:1px solid #c9a24a;border-radius:14px;padding:10px}
#mtOv .bd .kh{position:relative;width:100%;aspect-ratio:900/1100;border-radius:8px;overflow:hidden}
#mtOv .bd img,#mtOv .bd svg{position:absolute;inset:0;width:100%;height:100%}
#mtOv .bd p{margin:6px 2px 0;font-size:12px;color:#c9b88f}
#mtOv .bd .ng{position:absolute;right:16px;top:16px;background:rgba(24,20,15,.88);border:1px solid #c9a24a;border-radius:10px;padding:6px 12px;font-weight:800;color:#ffe9a8;font-size:clamp(14px,2vw,22px)}
#mtOv .dh{right:max(16px,2.5vw);top:16%;background:rgba(24,20,15,.88);border:1px solid #c9a24a;border-radius:12px;padding:10px 16px;text-align:center}
#mtOv .dh canvas{width:min(22vh,170px);height:min(22vh,170px);display:block;margin:0 auto}
#mtOv .dh i{display:block;font-style:normal;font-size:13px;color:#e8dcbf;margin-top:6px}
#mtOv .ma{left:50%;top:46%;transform:translate(-50%,-50%);width:min(720px,88vw);background:rgba(20,18,15,.94);border:1px solid #c9a24a;border-radius:14px;padding:10px}
#mtOv .ma canvas{width:100%;display:block;border-radius:8px}#mtOv .ma p{margin:6px 2px 0;font-size:12px;color:#c9b88f}
#mtOv .tv{inset:0;background:radial-gradient(ellipse at 50% 46%,transparent 0 24%,rgba(8,6,4,.97) 25%)}
#mtOv .tv .vo{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:min(62vw,86vh);aspect-ratio:4/3;border:22px solid #4a3626;border-radius:40px/60px;box-shadow:0 0 0 6px #2a1e14,0 30px 80px rgba(0,0,0,.9),inset 0 0 60px rgba(0,0,0,.8)}
#mtOv .tv .vo::after{content:'';position:absolute;inset:0;border-radius:24px/40px;background:repeating-linear-gradient(0deg,rgba(0,0,0,.22) 0 2px,transparent 2px 4px)}
#mtOv .tv .ng{position:absolute;left:50%;bottom:7%;transform:translateX(-50%);display:flex;gap:6vw;align-items:flex-end}
#mtOv .tv .ng b{display:block;width:min(9vw,90px);height:min(16vw,150px);background:#0b0907;border-radius:48% 48% 8px 8px}
#mtOv .tv .ng b:nth-child(2){height:min(19vw,170px)}
#mtOv .tv p{position:absolute;left:50%;bottom:2%;transform:translateX(-50%);margin:0;font-size:12px;color:#c9b88f;white-space:nowrap}
#mtOv .bao{left:50%;top:48%;transform:translate(-50%,-50%) rotate(-2deg);width:min(560px,80vw);background:#e9e2cf;color:#2a2620;border-radius:4px;padding:18px 22px;box-shadow:0 20px 60px rgba(0,0,0,.7);text-shadow:none;font-family:Georgia,serif}
#mtOv .bao .ma1{font-size:12px;letter-spacing:.2em;border-bottom:3px double #2a2620;padding-bottom:6px;display:flex;justify-content:space-between}
#mtOv .bao .h{height:28px;margin:12px 0 8px;background:linear-gradient(90deg,#2a2620 0 70%,transparent 70%);opacity:.85;filter:blur(1.5px)}
#mtOv .bao .anh{height:150px;background:#7a7468;margin:8px 0;filter:grayscale(1)}
#mtOv .bao .d{height:8px;margin:6px 0;background:#5a554b;opacity:.45;filter:blur(1px)}
#mtOv .bao small{display:block;margin-top:10px;font-family:system-ui,sans-serif;font-size:11px;color:#6a6252}
#mtOv .wa{left:50%;top:46%;transform:translate(-50%,-50%);width:min(640px,86vw);background:rgba(24,20,15,.93);border:1px solid #c9a24a;border-radius:14px;padding:14px 18px;text-align:center}
#mtOv .wa svg{width:100%;height:auto;display:block}
#mtOv .wa h4{margin:6px 0 2px;font-size:clamp(16px,2vw,22px);color:#ffe9a8}#mtOv .wa p{margin:4px 0;font-size:13px;color:#e8dcbf}#mtOv .wa ul{text-align:left;margin:8px auto 0;max-width:460px;font-size:14px;line-height:1.5}
#mtOv .td{left:50%;top:40%;transform:translate(-50%,-50%);text-align:center;width:92vw}
#mtOv .td b{display:block;font-size:clamp(26px,5.4vw,72px);font-weight:800;color:#ffe9a8;letter-spacing:.03em;line-height:1.1}
#mtOv .td i{display:block;margin-top:10px;font-style:normal;font-size:clamp(15px,2vw,24px);color:#f3ead6}
#mtOv .sl{left:50%;transform:translateX(-50%);top:15%;max-width:min(560px,90vw);background:rgba(24,20,15,.9);border:1px solid #c9a24a;border-left:5px solid #c9a24a;border-radius:10px;padding:10px 14px}
#mtOv .sl h4{margin:0 0 4px;font-size:clamp(15px,1.8vw,20px);color:#ffe9a8}#mtOv .sl p{margin:4px 0 0;font-size:13px;color:#e8dcbf}
#mtOv .bd .pha{display:flex;gap:4px;margin:6px 0 0}#mtOv .bd .pha span{flex:1;font-size:11px;text-align:center;padding:3px 2px;border-radius:5px;background:rgba(255,255,255,.06);color:#9a8f78}#mtOv .bd .pha span.on{background:#8c2a1e;color:#ffe9a8;font-weight:700}
#mtOv .ds{left:max(16px,2.5vw);top:22%;width:min(330px,40vw);background:rgba(24,20,15,.9);border:1px solid #c9a24a;border-radius:12px;padding:10px 14px}
#mtOv .ds h4{margin:0 0 6px;font-size:15px;color:#ffe9a8}#mtOv .ds li{list-style:none;margin:5px 0;font-size:14px;opacity:.15;transition:opacity .5s}#mtOv .ds li.on{opacity:1}#mtOv .ds li::before{content:'◉ ';color:#ff5a3c}#mtOv .ds li small{color:#c9b88f}#mtOv .ds ul{margin:0;padding:0}
#mtOv .so{left:50%;top:44%;transform:translate(-50%,-50%);width:min(760px,92vw);background:rgba(24,20,15,.93);border:1px solid #c9a24a;border-radius:16px;padding:16px 20px;text-align:center}
#mtOv .so .r{display:flex;gap:14px;justify-content:center;flex-wrap:wrap}#mtOv .so .r div{flex:1;min-width:150px}#mtOv .so b{display:block;white-space:nowrap;font-size:clamp(24px,4.2vw,50px);color:#ffe9a8;font-weight:800;line-height:1.05}#mtOv .so i{display:block;font-style:normal;font-size:14px;color:#e8dcbf}
#mtOv .so p{margin:10px 0 0;font-size:12px;color:#c9b88f}
#mtOv .pa{left:50%;top:45%;transform:translate(-50%,-50%);width:min(720px,92vw);background:rgba(24,20,15,.94);border:1px solid #c9a24a;border-radius:14px;padding:12px 16px;text-align:center}
#mtOv .pa svg{width:100%;height:auto;display:block;border-radius:8px}#mtOv .pa h4{margin:8px 0 2px;font-size:clamp(16px,2vw,22px);color:#ffe9a8}#mtOv .pa p{margin:3px 0;font-size:12.5px;color:#e8dcbf}
#mtOv .tl{left:50%;top:44%;transform:translate(-50%,-50%);width:min(860px,94vw);background:rgba(24,20,15,.93);border:1px solid #c9a24a;border-radius:14px;padding:14px 18px}
#mtOv .tl svg{width:100%;height:auto;display:block}#mtOv .tl p{margin:6px 0 0;font-size:12px;color:#c9b88f;text-align:center}
#mtOv .bt{left:50%;bottom:16%;transform:translateX(-50%);width:min(680px,90vw);text-align:center}#mtOv .bt svg{width:100%;height:auto}#mtOv .bt p{margin:2px 0 0;font-size:12px;color:#c9b88f}
@media (max-width:700px){#mtOv .bd{height:62vh}#mtOv .sl{top:16%}#mtOv .ds{top:14%;width:56vw}}`;
  document.head.append(st);
  const the = (cls, html) => { const d = document.createElement('div'); d.className = 'k ' + cls; d.innerHTML = html; OV.append(d); return d; };
  /* thẻ bản đồ miền Nam: khung chiếu tuyến tính (props/ban-do-mien-nam.json: bắc 17,4 – nam 8,4, tây 102,4 – đông 110) */
  const BK = { bac: 17.4, nam: 8.4, tay: 102.4, dong: 110, w: 900, h: 1100 };
  const BX = (lo) => (lo - BK.tay) / (BK.dong - BK.tay) * BK.w, BY = (la) => (la - BK.bac) / (BK.nam - BK.bac) * BK.h;
  /* thành phố (toạ độ OSM, tên năm 1968); dot 1 = rạng sáng 30/1 (M5, M8), 2 = đêm 30 rạng 31/1 (lời dẫn) */
  const TP = [['Sài Gòn', 10.776, 106.70, 2, 1], ['Huế', 16.464, 107.586, 2, 1], ['Đà Nẵng', 16.069, 108.224, 1, 1], ['Nha Trang', 12.247, 109.189, 1, 1], ['Quy Nhơn', 13.777, 109.226, 1, 0], ['Buôn Ma Thuột', 12.68, 108.045, 1, 1],
    ['Kon Tum', 14.348, 108.0, 1, 0], ['Pleiku', 13.977, 108.002, 1, 0], ['Hội An', 15.88, 108.332, 1, 0], ['Cần Thơ', 10.036, 105.787, 2, 1], ['Khe Sanh', 16.63, 106.73, 0, 1],
    /* dot 3: các tỉnh lỵ, thị xã khác có mũi tiến công trên bản đồ "Cuộc Tổng tiến công và nổi dậy Tết Mậu Thân 1968" (D4 — tư liệu anh Thắng gửi 27/11); toạ độ tỉnh lỵ năm 1968 lấy gần đúng */
    ...[['Quảng Trị', 16.75, 107.19], ['Tam Kỳ', 15.57, 108.48], ['Quảng Ngãi', 15.12, 108.80], ['Tuy Hoà', 13.09, 109.30], ['Phan Rang', 11.57, 108.99], ['Phan Thiết', 10.93, 108.10], ['Bảo Lộc', 11.55, 107.81], ['Đà Lạt', 11.94, 108.44],
      ['Gia Nghĩa', 12.0, 107.69], ['Phước Bình', 11.83, 106.99], ['Tây Ninh', 11.31, 106.10], ['Thủ Dầu Một', 10.98, 106.65], ['Biên Hoà', 10.95, 106.82], ['Xuân Lộc', 10.93, 107.24], ['Bà Rịa', 10.50, 107.17], ['Gò Công', 10.36, 106.67],
      ['Mỹ Tho', 10.36, 106.36], ['Bến Tre', 10.24, 106.37], ['Vĩnh Long', 10.25, 105.97], ['Châu Đốc', 10.70, 105.12], ['Rạch Giá', 10.01, 105.08], ['Vị Thanh', 9.78, 105.47], ['Sóc Trăng', 9.60, 105.97], ['Bạc Liêu', 9.29, 105.72], ['Cà Mau', 9.18, 105.15]].map(([a_, b_, c_]) => [a_, b_, c_, 3, 0])];
  let svg = `<svg viewBox="0 0 900 1100"><defs><marker id="mtM" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#fff"/></marker></defs>`;
  svg += `<line x1="${BX(105.9)}" y1="${BY(17.0)}" x2="${BX(107.15)}" y2="${BY(17.0)}" stroke="#ffe9a8" stroke-width="3" stroke-dasharray="10 6"/><text x="${BX(105.4)}" y="${BY(17.0) - 10}" fill="#ffe9a8" font-size="18">Vĩ tuyến 17 – sông Bến Hải</text>`;
  svg += `<g id="mtMui" opacity="0">` + [[11.4, 106.2, 10.85, 106.62], [11.0, 106.95, 10.82, 106.74], [14.2, 107.7, 16.3, 107.5], [16.2, 107.2, 16.43, 107.52], [12.4, 108.4, 12.65, 108.9], [14.6, 107.9, 15.9, 108.15]]
    .map(([a, b, c, d]) => `<line x1="${BX(b)}" y1="${BY(a)}" x2="${BX(d)}" y2="${BY(c)}" stroke="#fff" stroke-width="4" stroke-dasharray="14 8" opacity=".9" marker-end="url(#mtM)"/>`).join('') + `</g>`;
  TP.forEach(([ten, la, lo, dot, nhan], i) => { const x = BX(lo), y = BY(la), mau = dot === 1 ? '#ffb050' : dot === 2 ? '#ff5a3c' : '#ffffff';
    if (dot === 3) { svg += `<g class="tp" data-dot="3"><circle cx="${x}" cy="${y}" r="6" fill="#ff8a6a" stroke="#fff" stroke-width="1.5"/></g>`; return; }
    svg += `<g class="tp" data-dot="${dot}"><circle cx="${x}" cy="${y}" r="9" fill="${mau}" stroke="#fff" stroke-width="2"/>` + [0, 1, 2].map((k) => `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${mau}" stroke-width="3"><animate attributeName="r" values="9;46" dur="2.4s" begin="${k * 0.8}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.95;0" dur="2.4s" begin="${k * 0.8}s" repeatCount="indefinite"/></circle>`).join('')
      + (nhan ? (lo > 108.9 ? `<text x="${x - 14}" y="${y - 10}" fill="#fff" font-size="22" font-weight="700" text-anchor="end">${ten}</text>` : `<text x="${x + 14}" y="${y - 10}" fill="#fff" font-size="22" font-weight="700">${ten}</text>`) : '') + `</g>`; });
  svg += `<g id="mtXanh" opacity="0">` + [[10.776, 106.70], [16.464, 107.586]].map(([la, lo]) => `<circle cx="${BX(lo)}" cy="${BY(la)}" r="26" fill="none" stroke="#5aa0ff" stroke-width="5" stroke-dasharray="8 5"><animate attributeName="r" values="22;34;22" dur="1.8s" repeatCount="indefinite"/></circle>`).join('') + `</g>`;
  svg += '</svg>';
  const bdEl = the('bd', `<div class="kh"><img src="${PU('props/ban-do-mien-nam.jpg')}" alt="">${svg}<div class="ng"></div></div><div class="pha"><span>Đợt 1 · Xuân (31/1 – 25/2)</span><span>Đợt 2 · tháng 5 – 6</span><span>Đợt 3 · tháng 8 – 9</span></div><p>MINH HOẠ theo M5, M8, D4 — không phải sơ đồ tác chiến. Nền: AWS Terrain, © OSM.</p>`);
  const bdNg = bdEl.querySelector('.ng'), bdTP = [...bdEl.querySelectorAll('.tp')], bdMui = bdEl.querySelector('#mtMui'), bdPha = [...bdEl.querySelectorAll('.pha span')], bdPhaH = bdEl.querySelector('.pha');
  /* đồng hồ (C04-02): kim chạy, không ghi giờ — thời điểm nổ súng mỗi nơi khác nhau */
  const dhEl = the('dh', '<canvas width="240" height="240"></canvas><i>Đêm 30, rạng sáng 31/1/1968</i>'), dhCv = dhEl.querySelector('canvas'), dhX = dhCv.getContext('2d');
  const dhVe = (t) => { const c = dhX, r = 110; c.clearRect(0, 0, 240, 240); c.save(); c.translate(120, 120); c.fillStyle = '#e8dfc8'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = '#3a3025'; c.lineWidth = 6; c.stroke();
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; c.lineWidth = k % 3 ? 3 : 6; c.beginPath(); c.moveTo(Math.sin(a) * r * 0.8, -Math.cos(a) * r * 0.8); c.lineTo(Math.sin(a) * r * 0.93, -Math.cos(a) * r * 0.93); c.stroke(); }
    const ph_ = t * 0.25, mk = (a, L, w, m) => { c.strokeStyle = m; c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a) * L, -Math.cos(a) * L); c.stroke(); }; mk(ph_ / 12, r * 0.5, 7, '#2a2420'); mk(ph_, r * 0.78, 4, '#2a2420'); mk(t * 2 * Math.PI / 6, r * 0.82, 2, '#a3241c'); c.restore(); };
  /* Cảnh 11: truyền hình (khung TV, nền 3D phát lại giao tranh ở Đại sứ quán, đen trắng), báo in (không tít, không chữ đọc được), Washington, 31/3/1968 */
  const tvEl = the('tv', '<div class="vo"></div><div class="ng"><b></b><b></b><b></b></div><p>Truyền hình thập niên 1960 — hình phát lại trên sa bàn, MINH HOẠ</p>');
  const baoEl = the('bao', '<div class="ma1"><span>BÁO IN · THÁNG 2/1968</span><span>MINH HOẠ</span></div><div class="h"></div><div class="anh"></div><div class="d"></div><div class="d" style="width:92%"></div><div class="d" style="width:96%"></div><div class="d" style="width:80%"></div><small>Trang báo vẽ minh hoạ: không có tít, không phải trang báo thật (theo yêu cầu kịch bản).</small>');
  const waEl = the('wa', `<svg viewBox="0 0 600 220"><rect width="600" height="220" fill="#1c2330"/><path d="M140 170 L460 170 L460 120 L300 82 L140 120 Z" fill="#e8e4da"/><rect x="200" y="120" width="200" height="50" fill="#f4f1ea"/>${[0, 1, 2, 3, 4, 5].map((k) => `<rect x="${214 + k * 32}" y="122" width="8" height="48" fill="#d4cfc2"/>`).join('')}<rect x="100" y="170" width="400" height="8" fill="#c9c4b6"/><text x="300" y="206" fill="#c9b88f" font-size="16" text-anchor="middle">Nhà Trắng — hình biểu tượng, MINH HOẠ</text></svg><h4>Nhà Trắng · Washington</h4><p>Sức chấn động từ chiến trường miền Nam (lời dẫn)</p>`);
  const jsEl = the('wa', `<svg viewBox="0 0 600 200"><rect width="600" height="200" fill="#151a22"/><rect x="250" y="70" width="100" height="110" fill="#3a3226"/><rect x="236" y="60" width="128" height="16" fill="#4a3f30"/><path d="M300 60 L300 34" stroke="#888" stroke-width="3"/><circle cx="300" cy="30" r="6" fill="#999"/><circle cx="300" cy="10" r="0"/></svg><h4>Ngày 31.3.1968 · Tổng thống Lyndon B. Johnson phát biểu</h4><ul><li>Hạn chế ném bom miền Bắc (một phần, không phải ngừng toàn bộ)</li><li>Sẵn sàng cho nỗ lực đàm phán</li><li>Không tiếp tục tranh cử tổng thống</li></ul><p style="font-size:11px;color:#a99d86">Tóm tắt theo lời dẫn và M1 — không phải lời nguyên văn; hình bục phát biểu MINH HOẠ, không dựng chân dung.</p>`);
  const tdEl = the('td', '<b>MẬU THÂN 1968</b><i>Mùa xuân làm rung chuyển nước Mỹ · Không gian lịch sử · Học Lịch Sử</i>');
  /* C05-01: danh sách mục tiêu theo lời dẫn — hiện dần khi đọc tên (Tổng nha Cảnh sát chưa đặt trên sa bàn) */
  const dsEl = the('ds', '<h4>Các mục tiêu ở Sài Gòn (lời dẫn)</h4><ul><li>Dinh Độc Lập</li><li>Bộ Tổng tham mưu quân đội Sài Gòn</li><li>Sân bay Tân Sơn Nhất</li><li>Tổng nha Cảnh sát <small>— chưa đặt trên sa bàn (cần toạ độ đối chiếu)</small></li><li>Đài phát thanh Sài Gòn <small>— vị trí ước lượng</small></li><li>Toà Đại sứ Mỹ <small>— vị trí theo M4</small></li></ul>'), dsLi = [...dsEl.querySelectorAll('li')];
  /* C08-05: số liệu theo tổng kết phía Việt Nam */
  const soEl = the('so', '<div class="r"><div><b>4/6</b><i>thành phố lớn</i></div><div><b>37/44</b><i>thị xã</i></div><div><b>hàng trăm</b><i>quận lỵ, thị trấn</i></div></div><p>Theo tổng kết của phía Việt Nam (S7 Nhân Dân: "trong gần hai tháng"; S8 VOH: 31/1 – 25/2/1968). Lời dẫn ghi "trong ba đợt tiến công" — phạm vi thời gian của số liệu cần đối chiếu thêm.</p>');
  /* C12-03: Paris, 13/5/1968 — hình minh hoạ bàn đàm phán (không chân dung, không phải ảnh tư liệu) */
  const paEl = the('pa', `<svg viewBox="0 0 700 260"><rect width="700" height="260" fill="#1c2026"/><rect x="60" y="40" width="580" height="12" fill="#3a3226"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<rect x="${90 + k * 70}" y="52" width="40" height="70" fill="#2a2e36"/>`).join('')}
    <ellipse cx="350" cy="168" rx="250" ry="52" fill="#5a3a24"/><ellipse cx="350" cy="164" rx="244" ry="48" fill="#6e4a2e"/>${[0, 1, 2, 3, 4].map((k) => `<rect x="${170 + k * 42}" y="104" width="22" height="30" rx="8" fill="#14171c"/><rect x="${170 + k * 42}" y="198" width="22" height="30" rx="8" fill="#14171c"/>`).join('')}
    <rect x="205" y="140" width="34" height="22" fill="#da251d"/><polygon points="222,144 224.5,150 231,150 226,154 228,160 222,156.5 216,160 218,154 213,150 219.5,150" fill="#ffde00"/>
    <rect x="461" y="140" width="34" height="22" fill="#b22234"/>${[0, 1, 2, 3, 4, 5].map((k) => `<rect x="461" y="${142 + k * 3.4}" width="34" height="1.7" fill="#fff"/>`).join('')}<rect x="461" y="140" width="15" height="11" fill="#3c3b6e"/>
    <text x="350" y="248" fill="#c9b88f" font-size="14" text-anchor="middle">Paris — hình minh hoạ, không phải ảnh tư liệu</text></svg><h4>13.5.1968 · Paris</h4><p>Cuộc đàm phán chính thức giữa Việt Nam Dân chủ Cộng hoà và Hoa Kỳ bắt đầu (S10, M11, M12)</p>`);
  /* C12-04: dòng thời gian 1968 → 1975 (các mốc theo nguồn; không hàm ý quan hệ nhân quả trực tiếp — kịch bản) */
  const tlEl = the('tl', `<svg viewBox="0 0 860 170"><line x1="40" y1="80" x2="820" y2="80" stroke="#c9a24a" stroke-width="4"/>${[[60, '31.1.1968', 'Tổng tiến công', 'và nổi dậy Xuân Mậu Thân'], [250, '13.5.1968', 'Đàm phán Paris', 'Việt Nam DCCH – Hoa Kỳ bắt đầu'], [560, '27.1.1973', 'Hiệp định Paris', 'được ký kết'], [800, '30.4.1975', 'Đại thắng', 'mùa Xuân 1975']].map(([x, d, a, b]) => `<circle cx="${x}" cy="80" r="11" fill="#8c2a1e" stroke="#ffe9a8" stroke-width="3"/><text x="${x}" y="52" fill="#ffe9a8" font-size="17" font-weight="800" text-anchor="middle">${d}</text><text x="${x}" y="112" fill="#f3ead6" font-size="15" text-anchor="middle">${a}</text><text x="${x}" y="132" fill="#c9b88f" font-size="13" text-anchor="middle">${b}</text>`).join('')}</svg><p>Dòng thời gian 1968 → 1975 — các mốc theo S10, M11, M12 và lời dẫn; khoảng cách trên trục không theo tỉ lệ.</p>`);
  /* C11-03: biểu tình phản chiến (bóng người, biểu ngữ để trống — minh hoạ) */
  const btEl = the('bt', `<svg viewBox="0 0 680 150">${Array.from({ length: 16 }, (_, k) => { const x = 20 + k * 41 + (k % 3) * 4, h = 70 + (k % 4) * 8; return `<rect x="${x}" y="${150 - h}" width="24" height="${h}" rx="10" fill="#0b0907"/><circle cx="${x + 12}" cy="${150 - h - 10}" r="11" fill="#0b0907"/>` + (k % 3 === 0 ? `<rect x="${x + 11}" y="${150 - h - 56}" width="3" height="46" fill="#0b0907"/><rect x="${x - 14}" y="${150 - h - 84}" width="52" height="32" fill="#d8d0bc"/>` : ''); }).join('')}</svg><p>Biểu tình phản đối chiến tranh tại Mỹ — hình minh hoạ, biểu ngữ để trống</p>`);
  /* C11-05: từ Nhà Trắng tới tuyến ngoại giao (sơ đồ biểu tượng, không theo tỉ lệ) */
  const ngEl = the('wa', `<svg viewBox="0 0 600 220"><rect width="600" height="220" fill="#151a22"/><path d="M90 140 Q 220 30 330 110" stroke="#c9a24a" stroke-width="3" fill="none" stroke-dasharray="9 6"/><path d="M330 110 Q 430 40 520 150" stroke="#c9a24a" stroke-width="3" fill="none" stroke-dasharray="9 6"/>
    ${[[90, 140, 'Washington'], [330, 110, 'Paris'], [520, 150, 'Hà Nội']].map(([x, y, n]) => `<circle cx="${x}" cy="${y}" r="9" fill="#ffe9a8"/><text x="${x}" y="${y + 30}" fill="#f3ead6" font-size="17" text-anchor="middle">${n}</text>`).join('')}</svg><h4>Từ chiến trường tới bàn đàm phán</h4><p>Sơ đồ biểu tượng, không theo tỉ lệ</p>`);
  const sl = (h) => the('sl', h);
  const SL = [
    [M('C03', 1), M('C03', 2) + 1, sl('<h4>Đường 9 – Khe Sanh</h4><p>Chiến dịch mở từ đêm 20/1/1968 — chi tiết ở sa bàn "Chiến dịch Đường 9 – Khe Sanh 1968". Ở đây: căn cứ Tà Cơn, đường băng, hàng rào theo gói đó; điểm rơi đạn, chiến hào, tuyến bom: MINH HOẠ.</p>')],
    [M('C06', 6), M('C06', 7) + 1, sl('<h4>Toà Đại sứ Mỹ, rạng sáng 31/1/1968</h4><p>Toán biệt động 19 người (M4) đột nhập khuôn viên; giao tranh khoảng sáu giờ (M7); toà nhà chính không bị chiếm (M4, M10).</p>')],
    [M('C07', 3), M('C07', 5), sl('<h4>Kỳ đài Huế, sáng 31/1/1968</h4><p>Cờ Mặt trận Dân tộc Giải phóng miền Nam Việt Nam được kéo lên Kỳ đài (S4, S5); ngày 24/2/1968 quân đội Sài Gòn chiếm lại Kỳ đài (S4, M6).</p>')],
    [M('C07', 8), M('C07', 9), sl('<h4>Tổn thất dân thường ở Huế</h4><p>Ước tính số nạn nhân, trách nhiệm từng vụ việc khác nhau giữa các nguồn — sa bàn không nêu con số (theo yêu cầu kịch bản).</p>')],
    [M('C08', 3), shotT('C08-04').t0 + 2, sl('<h4>Vùng nông thôn</h4><p>Lực lượng vũ trang phối hợp cơ sở cách mạng địa phương ở một số địa bàn (lời dẫn). Hình minh hoạ, không đánh dấu địa điểm — không hàm ý mọi nơi đều nổi dậy (kịch bản).</p>')],
    [M('C09', 9), M('C09', 10) + 1, sl('<h4>Tổn thất</h4><p>Số liệu tổn thất khác nhau giữa các nguồn Việt Nam và Mỹ — sa bàn không nêu con số (theo yêu cầu kịch bản).</p>')],
  ];

  /* thẻ bản đồ theo cú máy: trạng thái từng chấm — 'an' ẩn, 'tinh' chấm trắng tĩnh, 'vang' vàng bung toả (đô thị được nhắc), 'tc' cam/đỏ bung toả theo đợt (1 = rạng sáng 30/1, 2 = đêm 30 rạng 31/1, 3 = tỉnh lỵ theo D4) */
  const LON = new Set(['Sài Gòn', 'Huế', 'Đà Nẵng', 'Cần Thơ']);
  const BD = {
    'C01-01': { ng: () => 'Năm 1968', dot: (d, ten) => (d === 3 ? 'an' : 'tinh') },
    'C01-05': { ng: () => 'Mùa xuân Mậu Thân đang đến gần', dot: (d, ten) => (['Sài Gòn', 'Huế', 'Đà Nẵng'].includes(ten) ? 'vang' : d === 3 ? 'an' : 'tinh') },
    'C02-05': { ng: () => 'Cuối 1967 – tháng 1/1968', dot: (d, ten) => (d === 3 ? 'an' : 'tinh'), mui: 1, het: () => M('C02', 9) + 3 },
    'C03-05': { ng: (t) => (t < M('C03', 9) ? 'Tháng 1/1968 · Khe Sanh' : 'Các đô thị'), dot: (d, ten, t) => { if (ten === 'Khe Sanh') return 'vang'; const k = { 'Sài Gòn': 9, 'Huế': 10, 'Đà Nẵng': 11, 'Cần Thơ': 12 }[ten]; if (k !== undefined) return t >= M('C03', k) ? 'tc' : 'an'; return t >= M('C03', 13) ? 'tc' : 'an'; }, tu: () => M('C03', 8) },
    'C04-04': { ng: (t) => (t < M('C04', 7) ? 'Đêm 30, rạng sáng 31/1/1968' : 'Cam: rạng sáng 30/1 · Đỏ: đêm 30, rạng 31/1'), dot: (d, ten, t) => (ten === 'Khe Sanh' ? 'an' : t < M('C04', 7) ? (d === 3 ? 'an' : 'tinh') : d === 3 ? 'an' : 'tc'), het: () => M('C04', 8) },
    'C04-05': { ng: () => 'Từ Sài Gòn – Gia Định đến đồng bằng sông Cửu Long', dot: (d, ten) => (ten === 'Khe Sanh' ? 'an' : 'tc'), tu: () => M('C04', 11), het: () => M('C04', 12) - 0.3 },
    'C09-01': { ng: () => 'Đầu tháng 2/1968 · phản kích', dot: (d, ten) => (ten === 'Sài Gòn' || ten === 'Huế' ? 'tc' : ten === 'Khe Sanh' ? 'an' : d === 3 ? 'an' : 'mo'), xanh: 1 },
    'C10-01': { ng: () => 'Đợt 2 · tháng 5 – tháng 6/1968', dot: (d, ten) => (ten === 'Sài Gòn' ? 'tc' : ten === 'Khe Sanh' || d === 3 ? 'an' : 'mo'), pha: 2 },
    'C10-04': { ng: () => 'Đợt 3 · tháng 8 – tháng 9/1968', dot: (d, ten) => (ten === 'Sài Gòn' ? 'tc' : ten === 'Khe Sanh' || d === 3 ? 'an' : 'mo'), pha: 3 },
    'C12-01': { ng: () => 'Năm 1968', dot: (d, ten) => (ten === 'Khe Sanh' ? 'tinh' : 'tc'), pha: 9 },
  };
  const ovCap = (t, shot) => { const film = appMode === 'film', id = shot.id, cfg = BD[id];
    const dau = shot.id === ((sceneAt(t).shots || [])[0] || {}).id, b = film && cfg && !(dau && t < shot.t0 + 3.5) && (!cfg.tu || t >= cfg.tu()) && (!cfg.het || t < cfg.het()); bdEl.classList.toggle('on', !!b);
    if (b) { bdNg.textContent = cfg.ng(t); bdPhaH.style.display = cfg.pha ? '' : 'none'; bdPha.forEach((s_, i) => s_.classList.toggle('on', cfg.pha === 9 || cfg.pha === i + 1));
      bdTP.forEach((g, i) => { const d = +g.dataset.dot, ten = TP[i][0], st = cfg.dot(d, ten, t); g.style.display = st === 'an' ? 'none' : ''; g.style.opacity = st === 'mo' ? '0.35' : '1';
        const [c0, ...vong] = g.querySelectorAll('circle'); if (d === 3) return; c0.setAttribute('fill', st === 'tinh' || st === 'mo' ? '#f4efe2' : st === 'vang' ? '#ffd27a' : d === 1 ? '#ffb050' : d === 2 ? '#ff5a3c' : '#ffd27a');
        for (const v of vong) { v.style.display = st === 'tinh' || st === 'mo' ? 'none' : ''; v.setAttribute('stroke', st === 'vang' ? '#ffd27a' : d === 1 ? '#ffb050' : d === 2 ? '#ff5a3c' : '#ffd27a'); } });
      bdMui.setAttribute('opacity', cfg.mui ? '1' : '0'); bdEl.querySelector('#mtXanh').setAttribute('opacity', cfg.xanh ? '1' : '0'); }
    const dOn = film && id === 'C04-02'; dhEl.classList.toggle('on', dOn); if (dOn) dhVe(t);
    dsEl.classList.toggle('on', film && id === 'C05-01' && t >= M('C05', 3) - 0.5); if (id === 'C05-01') dsLi.forEach((li, i) => li.classList.toggle('on', t >= M('C05', 3 + i)));
    soEl.classList.toggle('on', film && id === 'C08-05' && t >= M('C08', 5));
    const tv = film && (id === 'C11-01' || id === 'C11-03' || (id === 'C06-05' && t > M('C06', 11) + 1.5));
    tvEl.classList.toggle('on', tv); tvEl.querySelector('.ng').style.display = id === 'C11-03' ? '' : 'none'; renderer.domElement.style.filter = tv ? 'grayscale(1) contrast(1.15) brightness(1.05)' : '';
    btEl.classList.toggle('on', film && id === 'C11-03' && t >= M('C11', 9) - 0.3);
    baoEl.classList.toggle('on', film && id === 'C11-02'); jsEl.classList.toggle('on', film && id === 'C11-04');
    waEl.classList.toggle('on', film && id === 'C11-05' && t < shot.t0 + (shot.t1 - shot.t0) * 0.45); ngEl.classList.toggle('on', film && id === 'C11-05' && t >= shot.t0 + (shot.t1 - shot.t0) * 0.45);
    paEl.classList.toggle('on', film && id === 'C12-03'); tlEl.classList.toggle('on', film && id === 'C12-04');
    for (const [a, b2, el] of SL) el.classList.toggle('on', film && t >= a && t < b2);
    tdEl.classList.toggle('on', film && id === 'C12-05' && t >= M('C12', 15) - 0.3); };

  // ---------------------------------------------------------------- ghim tên khí tài, địa danh sự kiện
  GHIM_SAU.push(() => { const gx = (ten, get, dy, xa, cls = 'hero ly') => { const L = addLabel(ten, 0, 0, cls, { grp: 'hero', maxDist: xa }); L.dyn = () => { try { return get(); } catch (e) { return null; } }; L.dy = dy; };
    if (SGN) { gx('Toà Đại sứ Mỹ (1968) — vị trí theo M4', () => SG.dsqToa, 30, 3500); gx('Đài phát thanh Sài Gòn (vị trí ƯỚC LƯỢNG)', () => (SG.daiP ? SG.daiP(0, 4) : null), 44, 3500); gx('Dinh Độc Lập', () => (SG.DL ? SG.DL(0, 0) : null), 34, 4000);
      gx('Bộ Tổng tham mưu quân đội Sài Gòn', () => SG.jgsTam, 20, 5000); gx('Sân bay Tân Sơn Nhất', () => SG.tsnTam, 60, 9000);
      gx('Xe bọc thép M113', () => (XEQ.m113[0] && XEQ.m113[0].visible ? XEQ.m113[0].position : null), 4, 600, 'hero ly dich'); gx('Trực thăng UH-1', () => (XEQ.uh1[3] && XEQ.uh1[3].visible ? XEQ.uh1[3].position : null), 5, 900, 'hero ly dich');
      gx('Xe Jeep (mẫu MINH HOẠ)', () => (XEQ.jeep[2] && XEQ.jeep[2].visible ? XEQ.jeep[2].position : null), 3, 300, 'hero ly dich'); gx('Máy bay vận tải C-130', () => (XEQ.c130[0] ? XEQ.c130[0].position : null), 12, 1500, 'hero ly dich');
      gx('Taxi Renault 4CV', () => (XEQ.taxi[0] && XEQ.taxi[0].visible ? XEQ.taxi[0].position : null), 3, 250, 'hero ly dich'); gx('Điểm tập kết biệt động (MINH HOẠ)', () => (trongCu(T, 'C04-02') ? SG.tapKet : null), 4, 300); }
    if (HUE) { gx('Kỳ đài Huế', () => HU.kdTop, 32, 3500); gx('Ngọ Môn', () => HU.ngomon, 20, 2500); gx('Cầu Trường Tiền', () => HU.cauTam, 12, 3000); gx('Mang Cá (Sư đoàn 1 VNCH)', () => MP('mangca'), 20, 4000);
      gx('Xe tăng M48 (TQLC Mỹ)', () => (HU.m48 && HU.m48.visible ? HU.m48.position : null), 4, 700, 'hero ly dich'); }
    if (MN && MNX.ks) gx('Đường 9 – Khe Sanh', () => MNX.ks, 0, 2e6);
    if (VG) { gx('Đồn ở vùng ven (MINH HOẠ)', () => VV.donP, 14, 3000, 'hero ly dich'); gx('Lều chỉ huy (tái dựng MINH HOẠ)', () => (VV.leu ? VV.leu.leuP : null), 5, 400); }
    if (KSN) { gx('Đường băng Tà Cơn (1.190 m)', () => KX.dd ? KX.dd(-300, 0, 2) : null, 6, 5000); gx('Máy bay vận tải C-130', () => (XEQ.c130[0] && XEQ.c130[0].visible ? XEQ.c130[0].position : (XEQ.c130[1] ? XEQ.c130[1].position : null)), 12, 2500, 'hero ly dich');
      gx('Máy bay ném bom B-52', () => (XEQ.b52[0] && XEQ.b52[0].visible ? XEQ.b52[0].position : null), 30, 9000, 'hero ly dich'); gx('Pháo 105 mm (TQLC Mỹ)', () => (XEQ.phao[0] ? XEQ.phao[0].position : null), 4, 700, 'hero ly dich');
      gx('Đường mòn hành quân (MINH HOẠ)', () => (KX.D ? diemTren(KX.D, KX.D.L * 0.5) : null), 3, 1200); gx('Chiến hào vây lấn (MINH HOẠ)', () => (KX.hao ? KX.hao[0][9] : null), 3, 1200); gx('Sở chỉ huy (tái dựng MINH HOẠ)', () => (KX.leu ? KX.leu.leuP : null), 5, 400); } });
  /* film: ghim địa danh chỉ hiện ở cú đại toàn */
  GHIM_SAU.push(() => { for (const L of labels) if (L.grp === 'key' && !L.show) L.show = () => appMode !== 'film' || shotAt(T).size === 'Đại toàn'; });

  // ---------------------------------------------------------------- âm thanh: nền theo cảnh, tiếng nổ theo sự kiện, súng, xe, trực thăng
  window.__mt = { SG, HU, VV, MNX, KX, XEQ, NO, MT, hG, KS, cam: camera };
  KS.amPlan = (id, t, u) => {
    if (id === 'C01') return { gio: 0.3, maybaynb: trongCu(t, 'C01-03') ? 0.3 : 0 };
    if (id === 'C02') return { gio: 0.22 };
    if (id === 'C03') return { gio: 0.2, ak47: trongCu(t, 'C03-03') ? 0.25 : 0, maybaynb: t >= M('C03', 6) - 2 && t < M('C03', 8) ? 0.6 : 0, };
    if (id === 'C04') return { gio: 0.1, ak47: t > M('C04', 7) ? 0.45 : 0, lua: t > M('C04', 9) ? 0.12 : 0 };
    if (id === 'C05') return { gio: 0.1, ak47: t > M('C05', 9) ? 0.5 : 0.15, xetang: trongCu(t, 'C05-05') ? 0.3 : 0 };
    if (id === 'C06') return { gio: 0.1, ak47: t > M('C06', 3) ? 0.5 : 0, lua: 0.2 };
    if (id === 'C07') return { gio: 0.25, ak47: t > M('C07', 1) ? 0.4 : 0, lua: 0.25, xetang: t > M('C07', 5) && t < M('C07', 7) ? 0.25 : 0 };
    if (id === 'C08') return { gio: 0.3 };
    if (id === 'C09') return { gio: 0.15, ak47: t < M('C09', 7) ? 0.4 : 0.05, xetang: t < M('C09', 5) ? 0.4 : 0, lua: 0.25 };
    if (id === 'C10') return { gio: 0.15, ak47: t >= shotT('C10-02').t0 && t < shotT('C10-04').t0 ? 0.45 : 0 };
    if (id === 'C11') return { gio: 0.05 };
    return { gio: 0.25 }; };
  KS.amThem = (p, cp) => { let tr = 0; for (const o of XEQ.uh1) if (o.visible && o.position.y > hG(o.position.x, o.position.z) + 3) tr = Math.max(tr, clamp(1 - cp.distanceTo(o.position) / 900, 0, 1));
    p.maybay = Math.max(p.maybay || 0, 0.7 * tr); let xe = 0; for (const o of XEQ.m113.concat(XEQ.m48, XEQ.jeep)) if (o.visible) xe = Math.max(xe, clamp(1 - cp.distanceTo(o.position) / 300, 0, 1)); p.oto = Math.max(p.oto || 0, 0.8 * xe); return p; };
  KS.amMoc = () => { const L = [], cp = camera.position, vol = (p, r) => clamp(1.15 - cp.distanceTo(p) / r, 0, 1);
    for (const b of NO) { if (Math.abs(b.t - T) > 40) continue; const v = vol(b.p, MN ? 600000 : KSN ? 9000 : 3000); if (v > 0.05 && L.length < 300) L.push([b.t + Math.min(2, cp.distanceTo(b.p) / 340), b.s > 6 ? 'no' : 'nongan', 0.7 * v]); }
    if (SGN) L.push([M('C04', 7) - 0.3, 'coi', 0.5]);
    return L; };
  KS.amLap = () => HUE ? [[M('C07', 1), H('C07').t1, 'daibac', 0.28, 2.2, 2.0]] : SGN ? [[M('C04', 8), H('C04').t1, 'daibac', 0.22, 2.5, 2.0], [shotT('C09-02').t0, M('C09', 5), 'daibac', 0.25, 2.4, 1.6]]
    : KSN ? [[M('C03', 2), M('C03', 6), 'daibac', 0.3, 2.0, 1.8]] : VG ? [[M('C10', 3), shotT('C10-04').t0, 'daibac', 0.3, 2.2, 1.6], [M('C10', 7), H('C10').t1, 'daibac', 0.18, 3.0, 2.2]] : [];

  // ---------------------------------------------------------------- nút Trang chủ, điểm xuất phát Khám phá
  KS.veTrang = () => { const u = (PACK.ui && PACK.ui.trangChu) || '/', ngoai = window.parent !== window && window.parent.__doiTang;
    if (ngoai) { if (/^https?:/.test(u)) window.open(u, '_blank', 'noopener'); else window.parent.__doiTang(''); } else location.href = u; };
  { const tag = document.querySelector('.card.title .tag'); if (tag) { const b = document.createElement('button'); b.id = 'btTrangChu'; b.type = 'button'; b.textContent = '⌂ Trang chủ'; b.title = 'Về Trang chủ'; b.onclick = () => KS.veTrang(); tag.replaceWith(b); } }
  KS.diBo = SGN && SG.dLD ? (() => { const q = diemTren(SG.dLD, SG.dLD.L * 0.45); return [q.x - Math.cos(q.yaw) * 8, q.z + Math.sin(q.yaw) * 8]; })() : HUE && HU.kd ? [HU.kd.x + 60, HU.kd.z + 60] : VG && VV.bo ? [VV.bo.x + 60, VV.bo.z] : KSN && KX.apron ? [KX.apron.x + 30, KX.apron.z + 30] : null;
}
