  // ================================================================== BÌNH GIÃ 1964–1965 · V0.1 (03/12/2026) — PHẦN DỰNG CẢNH: dáng người, mũi tên liền, cây 3D, nhà, ấp, chất lượng
  // Anh Thắng 03/12: (1) dáng đi / đứng; chạy cúi chỉ khi chiến đấu, tiến công; (2) tay cầm súng chuẩn; (3) xe không xuyên người, tường, nhà, cây; (4) khí tài chạy, bay có tiếng;
  // (5) quân đi không trượt; dân Nam Bộ, không dùng dáng chắp tay sau lưng; (6) toàn – trung – cận, không dừng lâu ở cảnh toàn, bắn nhau nhiều cảnh trung – cận;
  // (7) mũi tên liền một khối (thân + đầu chung một lưới). Thêm (22:32): ảnh KTX2, bóng nướng sẵn, tải dần theo mức chi tiết, nút "Chất lượng cao".

  // ---------------------------------------------------------------- CHẤT LƯỢNG: thường / cao (nút trên màn hình, nhớ trong máy)
  const CL = (() => { let cao = false; try { cao = localStorage.getItem('hls_chat_luong') === 'cao' || localStorage.getItem('hls_bg_cl') === 'cao'; } catch (e) {}   /* V8.4: dùng chung khoá 'hls_chat_luong' với nút Chất lượng cao của mọi sa bàn (chung/giao-dien.js) */ if (new URLSearchParams(location.search).get('chatluong') === 'cao') cao = true;
    const dt = matchMedia('(pointer: coarse)').matches, kc = +(new URLSearchParams(location.search).get('cay') || 1);
    return { cao, dt, rGan: () => kc * (cao ? 430 : dt ? 170 : 270), rXa: () => kc * (cao ? 1500 : dt ? 520 : 850), nGan: () => kc * (cao ? 14000 : dt ? 2600 : 6500), nXa: () => kc * (cao ? 32000 : dt ? 6000 : 14000) }; })();
  KS.CL = CL;
  const apDungCL = () => { try { renderer.setPixelRatio(Math.min(window.devicePixelRatio, CL.cao ? 2 : CL.dt ? 1.25 : 1.6)); } catch (e) {}
    if (KS.ktx2) KS.ktx2(); if (RUNG.mat) RUNG.mat.forEach((m) => { m.needsUpdate = true; }); RUNG.ban = -1; if (DETAIL.u) DETAIL.u.uPhap.value = CL.cao ? 1 : 0; };
  { const b = document.createElement('button'); b.id = 'btCL'; b.type = 'button';
    const ve = () => { b.textContent = CL.cao ? '✦ Chất lượng cao: BẬT' : '✧ Chất lượng cao'; b.title = 'Máy khoẻ: nhiều cây hơn, nhìn xa hơn, ảnh mặt đất nét hơn, độ phân giải cao hơn'; b.classList.toggle('on', CL.cao); };
    b.onclick = () => { CL.cao = !CL.cao; try { localStorage.setItem('hls_bg_cl', CL.cao ? 'cao' : 'thuong'); localStorage.setItem('hls_chat_luong', CL.cao ? 'cao' : 'thuong'); } catch (e) {} ve(); apDungCL(); };
    const st = document.createElement('style'); st.textContent = '#btCL{position:fixed;right:14px;bottom:86px;z-index:36;background:rgba(24,20,15,.86);color:#f1e2b8;border:1px solid #c9a24a;border-radius:99px;padding:7px 14px;font:600 12.5px system-ui,sans-serif;cursor:pointer}#btCL.on{background:#b8862a;color:#1a130b}@media(max-width:640px){#btCL{bottom:128px;right:8px;padding:6px 10px;font-size:11.5px}}';
    document.head.append(st); ve(); setTimeout(() => { if (!document.getElementById('gdChatLuong')) document.body.append(b); }, 2500); }   /* có nút chung của trang (giao-dien.js) thì không thêm nút thứ hai */

  // ---------------------------------------------------------------- ẢNH MẶT ĐẤT KTX2 (nén GPU, nhẹ bộ nhớ card đồ hoạ) — JPG tải trước, KTX2 thay khi tải xong; máy không đọc KTX2 giữ JPG
  KS.ktx2 = (() => { let xong = false; return () => { if (xong) return; xong = true;
    import('@@ENGINE@@vendor/three/addons/loaders/KTX2Loader.js').then(async ({ KTX2Loader }) => {
      const L = new KTX2Loader().setTranscoderPath('@@ENGINE@@vendor/three/addons/libs/basis/').detectSupport(renderer);
      const thay = async (url, mat) => { if (!mat) return; try { const t = await L.loadAsync(PU(url)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = CL.cao ? 16 : 8; t.flipY = false; mat.map = t; mat.needsUpdate = true; } catch (e) { console.warn('KTX2', url, e); } };
      await thay('terrain/color.ktx2', TERRAIN && TERRAIN.material);
      for (const V of VUNG) await thay(V.d + 'color.ktx2', V.mesh && V.mesh.material);
    }).catch((e) => console.warn('KTX2Loader', e)); }; })();
  setTimeout(() => KS.ktx2(), 1500);

  // ---------------------------------------------------------------- VÂN ĐẤT CẬN CẢNH (như Điện Biên Phủ: ảnh đất tex/dat.webp + pháp tuyến dat_n.webp khi máy quay xuống thấp)
  const DETAIL = {};
  { const tl = new THREE.TextureLoader(); const tD = tl.load(PU('data/dat.webp')), tN = tl.load(PU('data/dat_n.webp'));
    for (const t of [tD, tN]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; } tD.colorSpace = THREE.SRGBColorSpace;
    DETAIL.u = { uDat: { value: tD }, uDatN: { value: tN }, uPhap: { value: CL.cao ? 1 : 0 } };
    const gan = (mat) => { if (!mat || mat.userData.bgDetail) return; mat.userData.bgDetail = 1; const ob = mat.onBeforeCompile;
      mat.onBeforeCompile = (sh, r) => { if (ob) ob(sh, r); Object.assign(sh.uniforms, DETAIL.u);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPd;').replace('#include <project_vertex>', '#include <project_vertex>\nvWPd=(modelMatrix*vec4(transformed,1.)).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPd; uniform sampler2D uDat, uDatN; uniform float uPhap;')
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
            { float dc=length(cameraPosition-vWPd); float k=1.-smoothstep(25.,420.,dc);
              if(k>0.001){ vec2 q=vWPd.xz*0.19; vec3 d1=texture2D(uDat,q).rgb, d2=texture2D(uDat,q*0.23+0.37).rgb;
                float l=dot(mix(d1,d2,0.4),vec3(0.333)); diffuseColor.rgb*=mix(1.,0.55+0.9*l,k*0.85);
                if(uPhap>0.5){ vec3 nn=texture2D(uDatN,q).xyz*2.-1.; normal=normalize(normal+vec3(nn.x,0.,nn.y)*0.55*k); } } }`); };
      mat.customProgramCacheKey = () => 'bgDet' + (mat.uuid || ''); mat.needsUpdate = true; };
    DETAIL.gan = gan; gan(TERRAIN && TERRAIN.material); for (const V of VUNG) gan(V.mesh && V.mesh.material); }

  // ---------------------------------------------------------------- DÁNG NGƯỜI (anh Thắng 03/12): không chiến đấu → chỉ đứng ('dung') hoặc bước đi ('di');
  // động tác chiến đấu (chạy cúi, bắn, quỳ bắn, ngã) phải ghi rõ bằng dấu '!' ở mã cảnh: dd('qgp', '!chay', …). Dân: đi, đứng (không 'dung2' — dáng chắp tay sau lưng).
  const DI_BO = new Set(['di', 'chay', 'xung', 'truon', 'nhay', 'khom', 'di2']);
  const DANH_OK = new Set(['chay', 'xung', 'ban', 'quy', 'ngam', 'nem', 'nga', 'nam', 'nap']);
  { const _dongDat = dongDat; dongDat = (ten, clip, ...a) => {
      if (ten === 'coi') { /* tổ cối: giữ nguyên động tác thao tác pháo */ }
      else if (ten === 'dan' || ten === 'dc') clip = clip === 'di' || clip === 'di2' ? 'di' : 'dung';   /* mẫu dân 04/12: chỉ 'dung' (đứng thẳng, đưa tay nhẹ) và 'di'; 'dc' dân công vác bao gạo */
      else if (typeof clip === 'string' && clip[0] === '!') { clip = clip.slice(1); if (!DANH_OK.has(clip)) clip = 'dung'; if (ten === 'kt') ten = 'qgp'; }
      else if (ten === 'qgp' || ten === 'kt' || ten === 'my') { if (ten === 'kt') ten = 'qgp'; clip = clip === 'ngoiXe' ? 'ngoi' : DI_BO.has(clip) ? 'di' : 'dung'; }
      const nb = NHIP[ten] && NHIP[ten][clip]; if (nb) a[0] = a[0] * (clip === 'di' ? TOC_DI : TOC_CHAY) / nb;   /* nhịp chân khớp tốc độ di chuyển: không trượt */
      return _dongDat(ten, clip, ...a); }; }
  /* tốc độ di chuyển trong phim (m/s). Mỗi mẫu bước một độ dài khác nhau: nhịp bước đo trên xương khi nướng (nhan_vat_lai/do_nhip.py) →
     tua nhanh / chậm động tác để bàn chân không trượt: bộ đội (mẫu Mậu Thân) đi 1,12, chạy 3,01; dân 1,33; lính VNCH đi 1,13, chạy 3,04 */
  const TOC_DI = 1.3, TOC_CHAY = 3.0, NHIP = { qgp: { di: 1.12, chay: 3.01, xung: 3.01 }, dan: { di: 1.33 }, dc: { di: 1.33 }, my: { di: 1.13, chay: 3.04, xung: 3.04 } };   /* V0.3: chạy = 'Rifle Run' (Shooter Pack, _KHO-CHUNG/dong-tac), lính VNCH dùng chung động tác bộ đội */
  const vongDi = (c, r, n, w, j0, a0 = 0, ten = 'qgp') => { for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 6.2832 + (w * TOC_DI) / r, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r; if (!ganMay(x, z, 500)) continue;
      dd(ten, 'di', w, ph(i + j0), x, hG(x, z), z, a + Math.PI / 2, 1, j0 + i); } };
  const quaLai = (A, B_, w, j0, lech = 0, ten = 'qgp') => { const L = Math.hypot(B_.x - A.x, B_.z - A.z) || 1, Tdi = L / TOC_DI, chu = 2 * Tdi + 4, u = (w + bam(j0, 1, 5) * chu) % chu;
    let k, dung = false, ve = false; if (u < Tdi) k = u / Tdi; else if (u < Tdi + 2) { k = 1; dung = true; } else if (u < 2 * Tdi + 2) { k = 1 - (u - Tdi - 2) / Tdi; ve = true; } else { k = 0; dung = true; }
    const x = A.x + (B_.x - A.x) * k + (B_.z - A.z) / L * lech, z = A.z + (B_.z - A.z) * k - (B_.x - A.x) / L * lech; if (!ganMay(x, z, 500)) return; const yaw = Math.atan2(B_.x - A.x, B_.z - A.z) + (ve || (dung && k === 1) ? Math.PI : 0);
    dd(ten, dung ? 'dung' : 'di', w, ph(j0), x, hG(x, z), z, yaw, 1, j0); };
  const diaPhuong = (c, yaw, dx, dz) => V3(c.x + dx * Math.cos(yaw) + dz * Math.sin(yaw), 0, c.z - dx * Math.sin(yaw) + dz * Math.cos(yaw));
  const ph = (i) => (i * 0.618) % 1;
  /* người đi từ A tới B (dời chỗ đúng tốc độ bước) từ giờ w0; tới nơi thì đứng (hoặc làm động tác 'cuoi') */
  const diToi = (ten, A, B_, w0, w, j, toc = TOC_DI, clip = 'di', cuoi = 'dung', nhin) => { const L = Math.hypot(B_.x - A.x, B_.z - A.z) || 1, k = clamp((w - w0) * toc / L, 0, 1);
    const x = A.x + (B_.x - A.x) * k, z = A.z + (B_.z - A.z) * k; if (!ganMay(x, z, 600)) return null; const den = k >= 1;
    const yaw = den && nhin ? Math.atan2(nhin.x - x, nhin.z - z) : Math.atan2(B_.x - A.x, B_.z - A.z); dd(ten, w < w0 ? (cuoi === 'an' ? 'dung' : 'dung') : den ? cuoi : clip, w, ph(j), x, hG(x, z), z, yaw, 1, j); return den; };
  const nhom = (ten, c, L, w, y0 = 0, xoay = 0, j0 = 0) => { const cr = Math.cos(xoay), sr = Math.sin(xoay);
    L.forEach(([dx, dz, clip, yaw = 0], i) => { const x = c.x + dx * cr + dz * sr, z = c.z - dx * sr + dz * cr; if (!ganMay(x, z, 600)) return; dd(ten, clip, w, ph(i + j0), x, hG(x, z) + y0, z, yaw + xoay, 1, j0 + i); }); };
  const trongHao = (P, k0, k1, n, w, clips, nhin, j0 = 0, ten = 'qgp') => { let Lh = 0; for (let i = 1; i < P.length; i++) Lh += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    for (let i = 0; i < n; i++) { const kk = k0 + (k1 - k0) * (i + 0.5) / n, q = haoDiem(P, clamp(kk, 0.01, 0.99)); if (!ganMay(q.x, q.z, 700)) continue;
      const cl = clips[(i + Math.floor(w / 6 + i * 0.37)) % clips.length];
      const yaw = nhin ? Math.atan2(nhin.x - q.x, nhin.z - q.z) + (bam(i, 3, 1) - 0.5) * 0.5 : q.yaw; dd(ten, cl, w, ph(i + j0), q.x, hG(q.x, q.z) - 0.2, q.z, yaw, 1, j0 + i); } };
  /* hàng quân đi theo đường Q (người sau cách 'gian' m), lệch hai bên tim đường */
  const theoQ = (ten, Q, sDau, n, gian, clip, w, j0 = 0, lech = 1.4, nguoc = false) => { for (let i = 0; i < n; i++) { const s = sDau - i * gian; if (s < 0 || s > Q.L) continue; const q = diemS(Q, s), y = huongS(Q, s) + (nguoc ? Math.PI : 0);
      const oo = lech < 0 ? lech : (i % 2 ? 1 : -1) * lech; const x = q.x + Math.cos(y) * oo, z = q.z - Math.sin(y) * oo; if (!ganMay(x, z, 600)) continue; dd(ten, clip, w, ph(i + j0), x, hG(x, z), z, y, 1, j0 + i); } };
  const kemXe = (ten, X, n, w, clipChay, clipDung, j0) => { if (!X || !X.o || !X.o.visible || !X.r) return; const p = X.o.position, f = X.r.yaw; if (!ganMay(p.x, p.z, 500)) return; const chay_ = X.dang && !X.r.hong;
    for (let k = 0; k < n; k++) { const s = (k % 2 ? 1 : -1) * (X.kich[0] + 1.8 + (k % 3) * 0.7), b = -X.kich[1] - 2 - Math.floor(k / 2) * 2.6, x = p.x + Math.cos(f) * s + Math.sin(f) * b, z = p.z - Math.sin(f) * s + Math.cos(f) * b;
      dd(ten, chay_ ? clipChay : clipDung[k % clipDung.length], w, ph(k + j0), x, hG(x, z), z, f, 1, j0 + k); } };

  // ---------------------------------------------------------------- MŨI TÊN LIỀN MỘT KHỐI (anh Thắng 03/12 ý 7): thân dải phẳng + đầu nhọn chung MỘT lưới, viền sẫm bằng màu đỉnh; trắng, độ đục 0,9
  const muiTenLien = (pts3, rong, op = 0.9) => { const curve = new THREE.CatmullRomCurve3(pts3), Ld = curve.getLength(), N = Math.max(24, Math.min(160, Math.ceil(Ld / Math.max(4, rong * 0.6))));
    const g = new THREE.BufferGeometry(), mat_ = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false });
    const m = new THREE.Mesh(g, mat_); m.frustumCulled = false; m.renderOrder = 6; scene.add(m); m.visible = false;
    const COT = [-1, -0.72, 0, 0.72, 1], MAU = [0.18, 1, 1, 1, 0.18];
    m.userData.ve = (p) => { p = clamp(p, 0.001, 1); const Lp = Ld * p, Lh = Math.min(rong * 4.2, Lp * 0.5), hw = rong / 2, hh = rong * 1.55;
      const S = []; for (let i = 0; i <= N; i++) { const s = (i / N) * (Lp - Lh); S.push([s, hw * (0.7 + 0.3 * Math.min(1, s / (rong * 2)))]); }
      S.push([Lp - Lh, hh]); for (let i = 1; i <= 8; i++) { const s = Lp - Lh + (i / 8) * Lh; S.push([s, hh * (1 - i / 8) + 0.001]); }
      const pos = new Float32Array(S.length * 5 * 3), col = new Float32Array(S.length * 5 * 3), idx = [], tg = V3(0, 0, 0);
      S.forEach(([s, w], i) => { const u = clamp(s / Ld, 0, 1), c = curve.getPointAt(u); curve.getTangentAt(u, tg); const nx = -tg.z, nz = tg.x, nl = Math.hypot(nx, nz) || 1;
        COT.forEach((k, j) => { const o = (i * 5 + j) * 3; pos[o] = c.x + (nx / nl) * w * k; pos[o + 1] = c.y; pos[o + 2] = c.z + (nz / nl) * w * k; col[o] = col[o + 1] = col[o + 2] = MAU[j]; }); });
      for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j, b = a + 5; idx.push(a, b, a + 1, a + 1, b, b + 1); }
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.attributes.position.needsUpdate = true; m.userData.p = p; };
    m.userData.ve(1); return m; };
  const muiTenLienDat = (m, on, p = 1) => { m.visible = on; if (on && Math.abs((m.userData.p || 0) - p) > 0.004) m.userData.ve(p); };
  const MT = [];
  const mtDat = (pts, t0, t1, cao, r, buoc) => { const P = []; for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx, bz] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / buoc)); for (let k = 0; k < n; k++) P.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); } P.push(pts[pts.length - 1]);
    const Y = P.map(([x, z]) => Math.max(hG(x, z), 0)); const Ys = Y.map((_, i) => Math.max(...Y.slice(Math.max(0, i - 3), i + 4))); const m = muiTenLien(P.map(([x, z], i) => V3(x, Ys[i] + cao, z)), r * 2.0);
    MT.push({ m, t0, t1, cao: cao > 200 ? 2500 : 0 }); return m; };
  const ll = (la, lo) => [LLx(la, lo), LLz(la, lo)];

  // ---------------------------------------------------------------- MẪU CÂY 3D (dựng bằng mã, màu đỉnh có BÓNG NƯỚNG SẴN: gốc, lòng tán, mặt dưới tán tối hơn) — hai mức chi tiết
  const mauDinh = (geo, mau, ao) => { const p = geo.attributes.position, c = new Float32Array(p.count * 3), C = new THREE.Color(mau); for (let i = 0; i < p.count; i++) { const k = ao(p.getX(i), p.getY(i), p.getZ(i)); c[i * 3] = C.r * k; c[i * 3 + 1] = C.g * k; c[i * 3 + 2] = C.b * k; }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo; };
  const BGU = KHO.BGU;
  const gopCay = (L) => { const G2 = L.map((g) => { const x = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(x.attributes)) if (!['position', 'normal', 'color'].includes(k)) x.deleteAttribute(k); if (!x.attributes.normal) x.computeVertexNormals(); return x; }); return BGU.mergeGeometries(G2); };
  const tan = (r, sx, sy, sz, x, y, z, mau, chiTiet = 1) => { const g = new THREE.IcosahedronGeometry(r, chiTiet); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), n = 1 + 0.18 * Math.sin(a * 3.1 + c * 2.3) * Math.cos(b * 2.7); p.setXYZ(i, a * sx * n + x, b * sy * n + y, c * sz * n + z); }
    g.computeVertexNormals(); return mauDinh(g, mau, (X, Y, Z) => 0.55 + 0.5 * clamp((Y - (y - r * sy)) / (2 * r * sy), 0, 1) * (0.75 + 0.25 * Math.hypot(X - x, Z - z) / r)); };
  const than_ = (r0, r1, h, mau, nghieng = 0, n = 6) => mauDinh(new THREE.CylinderGeometry(r1, r0, h, n, 2).translate(0, h / 2, 0).rotateZ(nghieng), mau, (x, y) => 0.55 + 0.45 * clamp(y / h, 0, 1));
  const MAU_CAY = {
    caosu: () => gopCay([than_(0.17, 0.12, 8.5, 0x8a8478, 0.04), tan(1.6, 1.3, 1.0, 1.2, 0.35, 8.6, 0.1, 0x3f6430), tan(1.3, 1.2, 0.9, 1.1, -0.6, 7.6, 0.5, 0x43682f), tan(1.2, 1.1, 0.9, 1.3, 0.3, 7.2, -0.7, 0x3b5c2c)]),
    caosuXa: () => gopCay([than_(0.17, 0.12, 7.4, 0x7c766c, 0, 4), tan(1.9, 1.35, 0.95, 1.3, 0, 8.2, 0, 0x3f6230, 0)]),
    rung: () => gopCay([than_(0.32, 0.18, 9, 0x5d4c3a, 0.05), tan(2.4, 1.6, 0.85, 1.5, 0.4, 11, 0.2, 0x37582a), tan(2.0, 1.4, 0.8, 1.3, -1.2, 9.8, 0.9, 0x3c5f2c), tan(1.9, 1.3, 0.8, 1.4, 0.9, 9.4, -1.1, 0x34532a), tan(1.5, 1.2, 0.9, 1.1, -0.3, 12.6, -0.4, 0x426633)]),
    rungXa: () => gopCay([than_(0.3, 0.2, 9, 0x54473a, 0, 4), tan(2.8, 1.5, 0.9, 1.5, 0, 11, 0, 0x385a2b, 0)]),
    bui: () => gopCay([tan(1.3, 1.3, 0.7, 1.2, 0, 0.8, 0, 0x4f6a34), tan(0.9, 1.1, 0.7, 1.1, 0.9, 0.6, 0.4, 0x56723a)]),
    buiXa: () => gopCay([tan(1.5, 1.3, 0.7, 1.2, 0, 0.8, 0, 0x50693a, 0)]),
    tre: () => { const L = []; for (let k = 0; k < 9; k++) { const a = k * 2.4, r = 0.25 + (k % 3) * 0.25, h = 9 + (k % 4) * 1.6, ng = 0.12 + (k % 3) * 0.09;
        const g = than_(0.07, 0.04, h, 0x7c8a4a, 0, 5).rotateZ(Math.cos(a) * ng).rotateX(Math.sin(a) * ng).translate(Math.sin(a) * r, 0, Math.cos(a) * r); L.push(g);
        L.push(tan(1.1, 0.9, 1.6, 0.9, Math.sin(a) * (r + h * ng * 0.9), h * 0.82, Math.cos(a) * (r + h * ng * 0.9), 0x5f7c34)); } return gopCay(L); },
    treXa: () => gopCay([than_(0.5, 0.3, 8, 0x6c7a44, 0, 5), tan(2.6, 1.2, 1.5, 1.2, 0, 8, 0, 0x5d7a34, 0)]),
    dua: () => { const L = [than_(0.2, 0.15, 9, 0x7a6a52, 0.12)]; for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.28, g = new THREE.PlaneGeometry(0.9, 4.4, 1, 4).translate(0, 2.2, 0); const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, -y * y * 0.07); } g.rotateX(-1.0).rotateY(a).translate(Math.sin(0.12) * 9 * 0.95, 9, 0); g.computeVertexNormals(); L.push(mauDinh(g, 0x587a34, (x, y) => 0.65 + 0.35 * clamp((y - 6.5) / 3, 0, 1))); } return gopCay(L); },
    chuoi: () => { const L = [than_(0.16, 0.12, 2.4, 0x7c8a52)]; for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.28, g = new THREE.PlaneGeometry(0.7, 2.6, 1, 3).translate(0, 1.3, 0); const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, -y * y * 0.16); } g.rotateX(-0.55).rotateY(a).translate(0, 2.3, 0); g.computeVertexNormals(); L.push(mauDinh(g, 0x6a9640, () => 0.85)); } return gopCay(L); },
    vuon: () => gopCay([than_(0.2, 0.13, 3.2, 0x5d4c3a, 0.06), tan(2.0, 1.3, 1.0, 1.25, 0.1, 4.6, 0, 0x406a30), tan(1.4, 1.1, 0.9, 1.0, 0.9, 3.9, 0.6, 0x48723a)]),
  };

  // ---------------------------------------------------------------- RỪNG ĐỘNG quanh máy quay (như Điện Biên Phủ: cây thật gần máy, xa là ảnh tán): đọc bản đồ lớp phủ phu.png của từng mảnh
  // (cùng hàm lớp phủ với ảnh màu → cây cao su đúng hàng vẽ trên ảnh). Ô 64 m, sinh cây theo băm cố định; hai mức: gần (đủ chi tiết), xa (giản lược).
  const RUNG = { o: new Map(), loai: {}, mat: [], ban: -1, cuoi: V3(1e9, 0, 0), tg: 0 };
  { const LOAI = ['caosu', 'rung', 'bui', 'tre', 'dua', 'chuoi', 'vuon'], XA = { caosu: 'caosuXa', rung: 'rungXa', bui: 'buiXa', tre: 'treXa', dua: 'rungXa', chuoi: 'buiXa', vuon: 'rungXa' };
    const M_ = new THREE.MeshLambertMaterial({ vertexColors: true }); RUNG.mat.push(M_);
    for (const k of LOAI) { const gG = MAU_CAY[k](), gX = MAU_CAY[XA[k]](); const iG = new THREE.InstancedMesh(gG, M_, 1), iX = new THREE.InstancedMesh(gX, M_, 1);
      iG.count = iX.count = 0; iG.frustumCulled = iX.frustumCulled = false; scene.add(iG, iX); RUNG.loai[k] = { gG, gX, iG, iX, capG: 0, capX: 0, LG: [], LX: [] }; }
    RUNG.phu = []; for (const V of VUNG) { const img = new Image(); img.src = PU(V.d + 'phu.png'); img.onload = () => { const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(img, 0, 0);
      const d = c.getImageData(0, 0, img.width, img.height).data, A = new Uint8Array(img.width * img.height); for (let i = 0; i < A.length; i++) A[i] = d[i * 4]; RUNG.phu.push({ V, A, n: img.width }); RUNG.o.clear(); RUNG.ban = -1; }; }
    const CS = (VUNG[0] && VUNG[0].meta && VUNG[0].meta.caoSu) || { goc: 0.0698, hang: 7, cay: 3.2 }; const cg = Math.cos(CS.goc), sg = Math.sin(CS.goc), LO0 = (CS.lo || [420, 300])[0], LO1 = (CS.lo || [420, 300])[1];
    RUNG.lop = (x, z) => { for (const P of RUNG.phu) { const V = P.V, dx = x - V.cx, dz = z - V.cz; if (dx * dx + dz * dz > (V.R - 900) ** 2) continue; const i = Math.floor((dz + V.half) / (2 * V.half) * P.n), j = Math.floor((dx + V.half) / (2 * V.half) * P.n);
      if (i < 0 || j < 0 || i >= P.n || j >= P.n) continue; return P.A[i * P.n + j]; } return 0; };
    /* lưới tra nhanh vùng phải trống (KHONG_CAY): ô 32 m */
    RUNG.kc = null; RUNG.trong = (x, z) => { if (!RUNG.kc || RUNG.kcN !== KHONG_CAY.length) { RUNG.kc = new Map(); RUNG.kcN = KHONG_CAY.length; RUNG.o.clear(); for (const [a, b, r] of KHONG_CAY) for (let i = Math.floor((a - r) / 32); i <= Math.floor((a + r) / 32); i++) for (let j = Math.floor((b - r) / 32); j <= Math.floor((b + r) / 32); j++) { const k = i * 100003 + j; if (!RUNG.kc.has(k)) RUNG.kc.set(k, []); RUNG.kc.get(k).push([a, b, r]); } }
      const L = RUNG.kc.get(Math.floor(x / 32) * 100003 + Math.floor(z / 32)); if (!L) return false; for (const [a, b, r] of L) if ((x - a) ** 2 + (z - b) ** 2 < r * r) return true; return false; };
    const hs = (a, b, k) => { const s = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
    RUNG.o_ = (ci, cj) => { const key = ci * 100003 + cj; let L = RUNG.o.get(key); if (L) return L; L = []; const x0 = ci * 64, z0 = cj * 64;
      const them = (k, x, z, s, a) => { if (RUNG.trong(x, z) || trenDuongMN(x, z)) return; L.push([k, x, z, s, a]); };
      /* cao su theo hàng (toạ độ thế giới Bắc = −z) */
      const N_ = -z0, u0 = x0 * cg + N_ * sg; let umin = 1e9, umax = -1e9, vmin = 1e9, vmax = -1e9;
      for (const [dx, dz] of [[0, 0], [64, 0], [0, 64], [64, 64]]) { const X = x0 + dx, Nn = -(z0 + dz), u = X * cg + Nn * sg, v = -X * sg + Nn * cg; umin = Math.min(umin, u); umax = Math.max(umax, u); vmin = Math.min(vmin, v); vmax = Math.max(vmax, v); }
      for (let v = Math.ceil(vmin / CS.hang) * CS.hang; v <= vmax; v += CS.hang) for (let u = Math.ceil(umin / CS.cay) * CS.cay; u <= umax; u += CS.cay) { const X = u * cg - v * sg, Nn = u * sg + v * cg, Z = -Nn;
        if (X < x0 || X >= x0 + 64 || Z < z0 || Z >= z0 + 64) continue; if ((((u % LO0) + LO0) % LO0) < 8 || (((v % LO1) + LO1) % LO1) < 7) continue; if (RUNG.lop(X, Z) !== 2) continue; them('caosu', X + (hs(u, v, 1) - 0.5) * 0.3, Z + (hs(u, v, 2) - 0.5) * 0.3, 0.85 + hs(u, v, 3) * 0.3, hs(u, v, 4) * 6.28); }
      /* các lớp khác: điểm rải đều có rung */
      for (let k = 0; k < 150; k++) { const x = x0 + hs(ci, cj, k) * 64, z = z0 + hs(cj, ci, k + 7) * 64, l = RUNG.lop(x, z), r = hs(ci + k, cj, 3);
        if (l === 1) { if (k < 120) them(r < 0.72 ? 'rung' : r < 0.9 ? 'bui' : 'tre', x, z, 0.75 + hs(k, ci, cj) * 0.65, r * 40); }
        else if (l === 3) { if (k < 34) them(r < 0.3 ? 'vuon' : r < 0.5 ? 'dua' : r < 0.68 ? 'chuoi' : r < 0.85 ? 'tre' : 'bui', x, z, 0.8 + hs(k, ci, cj) * 0.4, r * 40); }
        else if (l === 8) { if (k < 24) them(r < 0.4 ? 'vuon' : r < 0.65 ? 'dua' : r < 0.85 ? 'chuoi' : 'bui', x, z, 0.8 + hs(k, ci, cj) * 0.4, r * 40); }
        else if (l === 4) { if (k < 5) them(r < 0.55 ? 'bui' : 'rung', x, z, 0.7 + hs(k, ci, cj) * 0.5, r * 40); }
        else if (l === 5) { if (k < 1 && r < 0.5) them(r < 0.3 ? 'vuon' : 'dua', x, z, 0.85, r * 40); } }
      RUNG.o.set(key, L); if (RUNG.o.size > 9000) RUNG.o.delete(RUNG.o.keys().next().value); return L; };
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y_ = V3(0, 1, 0), vs = V3(1, 1, 1), vp = V3(0, 0, 0);
    RUNG.cap = (t) => { const cp = camera.position, cao_ = cp.y - hG(cp.x, cp.z); if (!RUNG.phu.length) return;
      const doi = cp.distanceTo(RUNG.cuoi) > 6 || RUNG.ban !== (CL.cao ? 1 : 0); if (!doi && t - RUNG.tg < 0.5) return; RUNG.cuoi.copy(cp); RUNG.ban = CL.cao ? 1 : 0; RUNG.tg = t;
      const rG = cao_ > 900 ? 0 : CL.rGan() * (cao_ > 250 ? 0.5 : 1), rX = cao_ > 2600 ? 0 : CL.rXa() * (cao_ > 1200 ? 0.6 : 1), nG = CL.nGan(), nX = CL.nXa();
      for (const k in RUNG.loai) { const T_ = RUNG.loai[k]; T_.LG.length = 0; T_.LX.length = 0; }
      let dG = 0, dX = 0; const fx = -Math.sin(camera.rotation.y), fz = -Math.cos(camera.rotation.y); const dir = V3(0, 0, -1).applyQuaternion(camera.quaternion);
      const r = Math.max(rG, rX), c0 = Math.floor((cp.x - r) / 64), c1 = Math.floor((cp.x + r) / 64), d0 = Math.floor((cp.z - r) / 64), d1 = Math.floor((cp.z + r) / 64);
      const O = []; for (let i = c0; i <= c1; i++) for (let j = d0; j <= d1; j++) { const cx = i * 64 + 32 - cp.x, cz = j * 64 + 32 - cp.z, d = Math.hypot(cx, cz); if (d > r + 46) continue;
        const truoc = d < 90 || (cx * dir.x + cz * dir.z) / (d || 1) > -0.35; if (!truoc) continue; O.push([d, i, j]); }
      O.sort((a, b) => a[0] - b[0]);
      /* bỏ cây chắn đường ngắm của cú máy (trong 90 m trước máy) và cây sát máy quay */
      const nh = KS.nhin && appMode === 'film' ? KS.nhin[1] : null, ex = nh ? nh.x - cp.x : 0, ez = nh ? nh.z - cp.z : 0, eL = Math.hypot(ex, ez) || 1;
      const chan = (x, z) => { const dx = x - cp.x, dz = z - cp.z; if (dx * dx + dz * dz < 25) return true; if (!nh) return false; const s_ = (dx * ex + dz * ez) / eL; if (s_ < 0 || s_ > Math.min(eL - 3, 160)) return false; return Math.abs(dx * ez - dz * ex) / eL < 6; };
      for (const [d, i, j] of O) { const L = RUNG.o_(i, j); for (const [k, x, z, s, a] of L) { const dd_ = Math.hypot(x - cp.x, z - cp.z), T_ = RUNG.loai[k]; if (dd_ < 170 && chan(x, z)) continue;
          if (dd_ < rG && dG < nG) { T_.LG.push(x, z, s, a); dG++; } else if (dd_ < rX && dX < nX) { T_.LX.push(x, z, s, a); dX++; } } if (dG >= nG && dX >= nX) break; }
      for (const k in RUNG.loai) { const T_ = RUNG.loai[k];
        for (const [L, keyI, keyC, keyG] of [[T_.LG, 'iG', 'capG', 'gG'], [T_.LX, 'iX', 'capX', 'gX']]) { const n = L.length / 4; let im = T_[keyI];
          if (n > T_[keyC]) { const cap = Math.ceil(n * 1.4) + 64; scene.remove(im); im.dispose(); im = new THREE.InstancedMesh(T_[keyG], M_, cap); im.frustumCulled = false; scene.add(im); T_[keyI] = im; T_[keyC] = cap; }
          for (let m = 0; m < n; m++) { const x = L[m * 4], z = L[m * 4 + 1], s = L[m * 4 + 2], a = L[m * 4 + 3]; vp.set(x, hG(x, z) - 0.15, z); im.setMatrixAt(m, m4.compose(vp, q.setFromAxisAngle(Y_, a), vs.set(s, s, s))); }
          im.count = n; im.instanceMatrix.needsUpdate = true; im.visible = n > 0 && appMode !== 'x'; } } }; }
  KS.RUNG = RUNG;

  // ---------------------------------------------------------------- NHÀ: nhà lá Nam Bộ (mẫu gói Rạch Gầm, nhân bản hàng loạt), nhà mái tôn (dựng bằng mã, bóng nướng ở chân tường, mái hiên); mức xa: hộp đơn
  const NHA = { ds: [] };
  const nhaTonGeo = (() => { const L = [[VT.hop(6, 2.6, 8).translate(0, 1.3, 0), 0xb8ad98], [VT.dun([[-3.5, 0], [3.5, 0], [0, 1.6]], 8.8).translate(0, 2.6, 0), 0x8a8e8c], [VT.hop(1.1, 1.9, 0.06).translate(0, 0.95, 4.02), 0x4a3a2c],
      [VT.hop(0.8, 0.7, 0.06).translate(-1.9, 1.5, 4.02), 0x2a2420], [VT.hop(0.8, 0.7, 0.06).translate(1.9, 1.5, 4.02), 0x2a2420], [VT.hop(6.6, 0.25, 8.6).translate(0, 0.12, 0), 0x8f8270]];
    const g = VT.gop(L); const p = g.attributes.position, c = g.attributes.color; if (c) for (let i = 0; i < p.count; i++) { const k = 0.62 + 0.38 * clamp(p.getY(i) / 1.4, 0, 1); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } return g; })();   /* bóng nướng: chân tường tối */
  const nhaLaTam = VT.gop([[VT.hop(5, 2.2, 7).translate(0, 1.1, 0), 0x9c8462], [VT.dun([[-3.1, 0], [3.1, 0], [0, 2.3]], 8).translate(0, 2.2, 0), 0x8f7a4c]]);
  const nhaXaGeo = VT.gop([[VT.hop(5.5, 3.2, 7.5).translate(0, 1.6, 0), 0x9a8a6a]]);
  NHA.dat = (L) => { /* L: [[x, z, yaw, loai]] — 'la' | 'ton' */ for (const [x, z, a, l] of L) { NHA.ds.push([x, z, a, l]); KHONG_CAY.push([x, z, 6]); } };
  NHA.xong = async () => { const la = NHA.ds.filter((n) => n[3] === 'la'), ton = NHA.ds.filter((n) => n[3] !== 'la'), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y_ = V3(0, 1, 0), s1 = V3(1, 1, 1);
    const datIM = (geo, mat_, L, sc = 1) => { if (!L.length) return null; const im = new THREE.InstancedMesh(geo, mat_, L.length); L.forEach(([x, z, a], i) => im.setMatrixAt(i, m4.compose(V3(x, hG(x, z) - 0.12, z), q.setFromAxisAngle(Y_, a), V3(sc, sc, sc)))); im.computeBoundingSphere(); scene.add(im); return im; };
    NHA.ton = datIM(nhaTonGeo, VT.vc, ton); NHA.xa = datIM(nhaXaGeo, VT.vc, NHA.ds); if (NHA.xa) NHA.xa.visible = false;
    try { const g = await glbLoad('data/nha/nha-la.glb'); const M = []; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isMesh) M.push(o); });
      const bb = new THREE.Box3().setFromObject(g.scene), sz = bb.getSize(V3(0, 0, 0)), k = 7.5 / Math.max(sz.x, sz.z); NHA.la = [];
      for (const o of M) { const geo = o.geometry.clone().applyMatrix4(o.matrixWorld).translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2).scale(k, k, k);
        const im = datIM(geo, o.material, la); if (im) { NHA.la.push(im); napSan(im); } } }
    catch (e) { console.warn('nhà lá', e); NHA.la = [datIM(nhaLaTam, VT.vc, la)]; } };
  NHA.cap = () => { const cp = camera.position, xa = cp.y - hG(cp.x, cp.z) > 1800; if (NHA.xa) NHA.xa.visible = xa; for (const im of [NHA.ton, ...(NHA.la || [])]) if (im) im.visible = !xa; };
  /* nhà thờ (Bình Giã là ấp đồng bào Công giáo di cư 1954 — MINH HOẠ hình khối), đồn bảo an, chòi canh, rào tre + dây thép gai, cổng ấp */
  const nhaTho = (p, yaw) => { const g = new THREE.Mesh(VT.gop([[VT.hop(12, 7, 26).translate(0, 3.5, 0), 0xd8d0bc], [VT.dun([[-6.6, 0], [6.6, 0], [0, 4.2]], 27).translate(0, 7, 0), 0x7c4a36],
      [VT.hop(5, 15, 5).translate(0, 7.5, 14.6), 0xe0d8c6], [new THREE.ConeGeometry(3.4, 5, 4).rotateY(Math.PI / 4).translate(0, 17.5, 14.6), 0x6e4432], [VT.hop(0.3, 2.4, 0.2).translate(0, 21, 14.6), 0x30302c], [VT.hop(1.4, 0.24, 0.2).translate(0, 21.6, 14.6), 0x30302c],
      [VT.hop(2.4, 3.6, 0.1).translate(0, 1.8, 17.15), 0x4a3426], [VT.hop(12.8, 0.4, 27).translate(0, 0.2, 0), 0x958a78]]), VT.vc); g.position.set(p.x, hG(p.x, p.z) - 0.1, p.z); g.rotation.y = yaw; scene.add(g); KHONG_CAY.push([p.x, p.z, 22]); return g; };
  const choiCanh = (p) => { const L = []; for (const [x, z] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) L.push([VT.hop(0.16, 6.5, 0.16).translate(x, 3.25, z), 0x5a4630]);
    L.push([VT.hop(2.8, 0.15, 2.8).translate(0, 5, 0), 0x6a5236], [VT.hop(2.8, 1.0, 0.08).translate(0, 5.6, 1.4), 0x7a6a4c], [VT.hop(2.8, 1.0, 0.08).translate(0, 5.6, -1.4), 0x7a6a4c], [VT.hop(0.08, 1.0, 2.8).translate(1.4, 5.6, 0), 0x7a6a4c],
      [VT.dun([[-1.8, 0], [1.8, 0], [0, 1.3]], 3.4).translate(0, 7.3, 0), 0x8a7650]); const g = new THREE.Mesh(VT.gop(L), VT.vc); g.position.set(p.x, hG(p.x, p.z), p.z); scene.add(g); KHONG_CAY.push([p.x, p.z, 5]); return g; };
  const RAO = { tre: [], coc: [], than: [] };
  /* rào ấp chiến lược: hai lớp cọc tre vót nhọn cắm chéo + dây thép gai giữa; chừa lối cổng */
  const raoAp = (P4, cong) => { for (let i = 0; i < P4.length; i++) { const [ax, az] = P4[i], [bx, bz] = P4[(i + 1) % P4.length], L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / 0.9), yaw = Math.atan2(bx - ax, bz - az);
      for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, x = ax + (bx - ax) * u, z = az + (bz - az) * u; if (cong.some(([cx, cz]) => (x - cx) ** 2 + (z - cz) ** 2 < 40)) continue;
        RAO.tre.push([x, z, yaw, 0.35 + (k % 3) * 0.12]); const nx = Math.cos(yaw) * 1.6, nz = -Math.sin(yaw) * 1.6; RAO.tre.push([x + nx, z + nz, yaw, -0.3 - (k % 2) * 0.15]); if (k % 3 === 0) RAO.coc.push([x, z, yaw]); }
      RAO.than.push([ax, az, bx, bz]); } };
  const xongRao = () => { if (!RAO.tre.length) return; const gT = new THREE.CylinderGeometry(0.02, 0.07, 2.5, 5).translate(0, 1.25, 0), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const im = new THREE.InstancedMesh(gT, mat(0x8a7a4a), RAO.tre.length); RAO.tre.forEach(([x, z, yaw, ng], i) => im.setMatrixAt(i, m4.compose(V3(x, hG(x, z) - 0.2, z), q.setFromEuler(e.set((i % 2 ? 1 : -1) * ng, yaw, 0, 'YXZ')), V3(1, 1, 1)))); im.computeBoundingSphere(); scene.add(im);
    /* ba thanh tre ngang buộc dọc hàng rào */
    { const TH = []; for (const [ax, az, bx, bz] of RAO.than) { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 4), yaw = Math.atan2(bx - ax, bz - az);
        for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, x = ax + (bx - ax) * u, z = az + (bz - az) * u; for (const h of [0.55, 1.15, 1.75]) TH.push([x, z, yaw, h]); } }
      const im2 = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.07, 4.05), mat(0x7a6a40), TH.length); TH.forEach(([x, z, yaw, h], i) => im2.setMatrixAt(i, m4.compose(V3(x, hG(x, z) + h, z), q.setFromEuler(e.set(0, yaw, 0)), V3(1, 1, 1)))); im2.computeBoundingSphere(); scene.add(im2); }
    const L = [[], [], []]; for (const [x, z, yaw] of RAO.coc) { const y = hG(x, z); L[0].push(V3(x, y + 0.5, z)); L[1].push(V3(x, y + 1.0, z)); L[2].push(V3(x, y + 1.5, z)); }
    for (const l of L) { for (let i = 0; i < l.length - 1; i += 1) { if (l[i].distanceTo(l[i + 1]) > 4) continue; } const g = new THREE.BufferGeometry().setFromPoints(l.flatMap((p, i) => (i && p.distanceTo(l[i - 1]) < 4 ? [l[i - 1], p] : []))); scene.add(new THREE.LineSegments(g, DAY_MAT)); } };
  const congAp = (p, yaw) => { const g = new THREE.Mesh(VT.gop([[VT.hop(0.4, 4.2, 0.4).translate(-3.2, 2.1, 0), 0x6a5236], [VT.hop(0.4, 4.2, 0.4).translate(3.2, 2.1, 0), 0x6a5236], [VT.hop(7.2, 0.5, 0.4).translate(0, 4.1, 0), 0x6a5236],
      [VT.hop(3.6, 0.7, 0.08).translate(0, 4.8, 0.2), 0xd8cfb8]]), VT.vc); g.position.set(p.x, hG(p.x, p.z), p.z); g.rotation.y = yaw; scene.add(g); return g; };
  /* đồn (bảo an trong ấp / chi khu Đức Thạnh): tường đất + bao cát vuông, lô cốt góc, nhà lính, cột cờ */
  const donVuong = (c, yaw, a = 34) => { const g = (u, v) => diaPhuong(c, yaw, u, v); const P = [g(-a, -a), g(a, -a), g(a, a), g(-a, a)].map((p) => [p.x, p.z]);
    /* cổng ở giữa cạnh (u, −a): tường chừa lối 7 m, khung cổng thẳng hàng với tường (anh Thắng 04/12) */
    const gL = g(-3.6, -a), gR = g(3.6, -a), gC = g(0, -a), o = gC.clone().sub(c); tuongBao([[gR.x, gR.z], P[1], P[2], P[3], P[0], [gL.x, gL.z]], 4);
    const cong = { p: V3(gC.x, 0, gC.z), yaw: Math.atan2(o.x, o.z) }; congAp(cong.p, cong.yaw); KHONG_CAY.push([gC.x + o.x * 0.3, gC.z + o.z * 0.3, 14]); for (const p of P) loCot(V3(p[0], 0, p[1]), yaw); dai([...P, P[0]].map((p, i, A) => p), 2.2, 0x6b5236, 0.3);
    nhaDai(g(-a * 0.35, 0), yaw, a * 0.9, 7, 0x8a8e8c); nhaDai(g(a * 0.45, a * 0.2), yaw + Math.PI / 2, a * 0.6, 6, 0x8a8e8c); KHONG_CAY.push([c.x, c.z, a * 1.5]); return { P, cong }; };
