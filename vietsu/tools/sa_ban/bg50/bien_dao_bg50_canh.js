  // ================================================================== BIÊN GIỚI 1950 · DÀN CẢNH 12 HỒI (giờ thế giới w = TW(t); mốc câu đọc M(hồi, câu))
  // Vị trí đồn phụ, trận địa pháo, sở chỉ huy, kho, đường mòn Quang Liệt, đường rút của binh đoàn Le Page, số người: TÁI DỰNG MINH HOẠ theo mô tả trong nguồn (sources.json › viTri).
  const CO_DICH = 'co-phap';
  const VUNG_D = [], CAM = {}, KHO_CU = {}, GHIM = [];
  const DGl = (k) => ((INST.duong && INST.duong[k]) || []).map(([la, lo]) => [LLx(la, lo), LLz(la, lo)]);
  const P = {}; for (const k of Object.keys(MOC)) P[k] = PM(k); KS.P = P;
  const xyz = (p) => [p.x, p.z];
  const llp = (la, lo) => { const p = LL(la, lo, 0); p.y = hG(p.x, p.z); return p; };
  /* điểm gần nhất trên đường Q → quãng s */
  const sTren = (Q, p) => { let b = 1e18, s = 0; for (let i = 1; i < Q.P.length; i++) { const [ax, az] = Q.P[i - 1], [bx, bz] = Q.P[i], ux = bx - ax, uz = bz - az, L2 = ux * ux + uz * uz || 1, k = clamp(((p.x - ax) * ux + (p.z - az) * uz) / L2, 0, 1), d = (ax + ux * k - p.x) ** 2 + (az + uz * k - p.z) ** 2; if (d < b) { b = d; s = Q.d[i - 1] + Math.sqrt(L2) * k; } } return s; };
  const ben = (Q, s, d) => { const q = diemS(Q, s), y = huongS(Q, s); return V3(q.x + Math.cos(y) * d, 0, q.z - Math.sin(y) * d); };   /* điểm lệch d m sang phải hướng đi */
  /* hàng quân đi NGƯỢC chiều đường (s giảm): người đầu ở sDau, người sau ở sDau + i·gian */
  const theoQn = (ten, Q, sDau, n, gian, clip, w, j0 = 0, lech = 1.4) => { for (let i = 0; i < n; i++) { const s = sDau + i * gian; if (s < 0 || s > Q.L) continue; const q = diemS(Q, s), y = huongS(Q, s) + Math.PI;
      const oo = (i % 2 ? 1 : -1) * lech, x = q.x + Math.cos(y) * oo, z = q.z - Math.sin(y) * oo; if (!ganMay(x, z, 600)) continue; dd(ten, clip, w, ph(i + j0), x, hG(x, z), z, y, 1, j0 + i); } };

  // ================================================================== ĐƯỜNG SỐ 4 VÀ ĐƯỜNG MÒN
  const Q4 = PATH(DGl('rc4')); KS.Q4 = Q4; chanDuong(Q4.P, 8, 6);
  const sDK = sTren(Q4, P.dkTown), sNN = sTren(Q4, P.namnang), sNP = sTren(Q4, P.napa), sTK = sTren(Q4, P.thatkhe), sCB = sTren(Q4, P.caobang);
  const monQ = (L, rong = 2.4) => { const pts = L.map((p) => (Array.isArray(p) ? p : xyz(p))); chanDuong(pts, 4, 5); dai(pts, rong, 0x8a6e50, 0.05); return PATH(pts); };
  /* đường mòn Quang Liệt (Charton rời Đường số 4 ở khu Nậm Nàng, xuống phía nam về điểm cao 477 — hướng MINH HOẠ) */
  const QL = monQ([P.namnang, llp(22.4700, 106.3600), llp(22.4400, 106.3420), llp(22.4120, 106.3380), P.d477]);
  /* đường Le Page từ Na Pá vòng tây qua Cốc Xá (MINH HOẠ) và lối lên 477 */
  const LP = monQ([P.napa, llp(22.3880, 106.4050), llp(22.3950, 106.3850), P.cocxa]);
  const LP2 = monQ([P.cocxa, llp(22.3975, 106.3560), P.d477]);
  /* tuyến dân công, kho, trận địa pháo (MINH HOẠ) */
  const DC = monQ([llp(22.4545, 106.4762), llp(22.4500, 106.4705), P.kho, llp(22.4440, 106.4560), P.phao1], 2.8);
  const KP = monQ([llp(22.4450, 106.4520), P.phao1], 2.6);
  const MON_TA = monQ([P.sch, llp(22.4385, 106.4520), llp(22.4400, 106.4420), P.phao1], 2.2);
  /* đường bộ đội tiếp cận cứ điểm đêm 15/9 (MINH HOẠ, từ đông bắc) */
  KS.sDC = (w, T0) => Math.min(DC.L - 6, DC.L * 0.16 + 60 + (w - T0) * TOC_DI);
  const TC = monQ([llp(22.4440, 106.4500), llp(22.4390, 106.4430), llp(22.4350, 106.4380)], 2.0);

  // ================================================================== CỨ ĐIỂM ĐÔNG KHÊ (đồn chính trên đồi bắc thị trấn + các vị trí phụ — bố trí MINH HOẠ)
  const DK = {};
  { const c = P.dongkhe; DK.c = c; DK.tuong = donVuong(c, 0.35, 34); DK.coP = cotCo(c.clone().add(V3(4, 0, -3)), CO_DICH, 10, 2.4); DK.coT = cotCo(c.clone().add(V3(5.2, 0, -3)), CO_TA, 10, 2.4); DK.coT.keo(0); DK.coT.visible = false;
    hangRao(c, 58, null); hangRao(c, 66, null); choiCanh(c.clone().add(V3(-26, 0, 26)));
    DK.phu = ['yenngua', 'phiakhoa', 'camphay'].map((k) => { const p = P[k]; const vong = Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * 6.2832; return [p.x + Math.sin(a) * 13, p.z + Math.cos(a) * 13]; });
      tuongBao(vong, 3); loCot(p.clone().add(V3(9, 0, 0)), 0); loCot(p.clone().add(V3(-9, 0, 2)), Math.PI); hangRao(p, 30, null); return p; });
    /* giao thông hào nối đồn chính với các vị trí phụ */
    DK.hao = [haoTN([xyz(c), xyz(c.clone().lerp(P.camphay, 0.5).add(V3(12, 0, 6))), xyz(P.camphay)], ''), haoTN([xyz(c), xyz(c.clone().lerp(P.phiakhoa, 0.5).add(V3(-8, 0, 14))), xyz(P.phiakhoa)], ''),
      haoTN([xyz(c), xyz(c.clone().lerp(P.yenngua, 0.5).add(V3(16, 0, 0))), xyz(P.yenngua)], '')];
    /* thị trấn Đông Khê: nhà hai bên Đường số 4 */
    const L = []; for (let k = -30; k <= 30; k++) { if (Math.abs(k) < 2) continue; const s = sDK + k * 16, sd = k % 2 ? 1 : -1, p = ben(Q4, s, sd * (11 + (k % 3) * 3)); L.push([p.x, p.z, huongS(Q4, s) + (sd > 0 ? -Math.PI / 2 : Math.PI / 2), k % 4 ? 'la' : 'ton']); }
    NHA.dat(L.filter(([x, z]) => Math.hypot(x - c.x, z - c.z) > 90)); }
  /* bàn bản đồ (ảnh vẽ bằng mã): đường số 4, các cứ điểm — dùng ở sở chỉ huy ta và đồn Pháp */
  const banDo = (phap) => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 340; const g = cv.getContext('2d'); g.fillStyle = phap ? '#e6dcc0' : '#d6caa2'; g.fillRect(0, 0, 512, 340);
    g.strokeStyle = '#9a8a68'; g.lineWidth = 1; for (let i = 0; i < 512; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 340); g.stroke(); } for (let j = 0; j < 340; j += 32) { g.beginPath(); g.moveTo(0, j); g.lineTo(512, j); g.stroke(); }
    const X = (lo) => (lo - 106.18) / 0.36 * 512, Y = (la) => (22.70 - la) / 0.48 * 340; const R4 = (INST.duong && INST.duong.rc4) || [];
    g.strokeStyle = '#7a2a18'; g.lineWidth = 4; g.beginPath(); R4.forEach(([la, lo], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.stroke();
    g.fillStyle = '#1a1a1a'; g.font = 'bold 15px Arial'; for (const [k, t] of [['caobang', 'CAO BẰNG'], ['dkTown', 'ĐÔNG KHÊ'], ['thatkhe', 'THẤT KHÊ']]) { const [la, lo] = MOC[k]; g.beginPath(); g.arc(X(lo), Y(la), 6, 0, 7); g.fill(); g.fillText(t, X(lo) + 9, Y(la) - 6); }
    g.strokeStyle = '#c01818'; g.lineWidth = 3; g.beginPath(); g.arc(X(MOC.dkTown[1]), Y(MOC.dkTown[0]), 18, 0, 7); g.stroke(); g.font = '12px Arial'; g.fillText(phap ? 'R.C. 4' : 'ĐƯỜNG SỐ 4', X(106.46), Y(22.33));
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return VT.ban(t); };
  // ---- Cao Bằng, Thất Khê: đồn Pháp (MINH HOẠ bố trí), nhà phố
  const DON = {}; for (const [k, a] of [['caobang', 60], ['thatkhe', 46]]) { const c = P[k]; donVuong(c, 0.2, a); DON[k] = cotCo(c.clone().add(V3(6, 0, 6)), CO_DICH, 11, 2.6); DON[k + 'Ta'] = cotCo(c.clone().add(V3(7.4, 0, 6)), CO_TA, 11, 2.6); DON[k + 'Ta'].keo(0); DON[k + 'Ta'].visible = false;
    const s0 = sTren(Q4, c), L = []; for (let i = -22; i <= 22; i++) { const s = s0 + i * 15, sd = i % 2 ? 1 : -1, p = ben(Q4, s, sd * (12 + (i % 3) * 3)); if (p.distanceTo(c) > a * 1.8) L.push([p.x, p.z, huongS(Q4, s) + (sd > 0 ? -Math.PI / 2 : Math.PI / 2), i % 3 ? 'la' : 'ton']); } NHA.dat(L); }
  // ---- bản làng (nhà sàn, nhà lá) quanh Cốc Xá, Nà Lạn, Na Pá, ven đường
  for (const k of ['cocxa', 'nalanBan', 'napa', 'banDK1', 'banDK2', 'banDK3']) if (P[k]) { const c = P[k]; for (let i = 0; i < 14; i++) { const a = i * 2.39996, d = 22 + Math.sqrt(i) * 24, x = c.x + Math.sin(a) * d, z = c.z + Math.cos(a) * d;
    if (!RUNG.trong(x, z) && !trenDuongMN(x, z)) NHA.dat([[x, z, a * 3.1, i % 3 ? 'ton' : 'la']]); } }
  // ---- sở chỉ huy chiến dịch (MINH HOẠ vị trí): lán, bàn bản đồ, điện đài
  const SCH = {}; { const c = P.sch; KHONG_CAY.push([c.x, c.z, 30]); SCH.ban = banDo(false); SCH.ban.position.copy(c); scene.add(SCH.ban);
    SCH.leu = VT.leu(10, 7); SCH.leu.position.set(c.x - 11, hG(c.x - 11, c.z + 9), c.z + 9); scene.add(SCH.leu); SCH.radio = VT.vatDung('radio'); SCH.radio.position.set(c.x + 0.6, c.y + 0.93, c.z - 0.35); scene.add(SCH.radio); }
  // ---- đài quan sát Nà Lạn (ước lượng): mỏm đất trống, lán nhỏ
  { const c = P.nalan; KHONG_CAY.push([c.x, c.z, 18]); const l = VT.leu(4, 3); l.position.set(c.x - 6, hG(c.x - 6, c.z + 5), c.z + 5); scene.add(l); }
  // ---- kho, trạm quân y, bãi tập (MINH HOẠ)
  const KHO_ = {}; { const c = P.kho; KHONG_CAY.push([c.x, c.z, 28]); const g = new THREE.Group(); for (let k = 0; k < 24; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 0.55), mat(k % 3 ? 0xc8b88a : 0x5a5a36)); m.position.set((k % 6 - 2.5) * 1.0, 0.2 + Math.floor(k / 6) * 0.42, (Math.floor(k / 12)) * 1.4); g.add(m); }
    g.position.copy(c); scene.add(g); const l = VT.leu(9, 6); l.position.copy(c).add(V3(0, 0, -8)); l.position.y = hG(l.position.x, l.position.z); scene.add(l); KHO_.g = g; }
  { const c = P.quany; KHONG_CAY.push([c.x, c.z, 22]); const l = VT.leu(11, 7); l.position.set(c.x, hG(c.x, c.z), c.z); scene.add(l);
    for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 1.9), mat(0x8a7a5a)); m.position.set(c.x - 4 + k * 2.2, hG(c.x - 4 + k * 2.2, c.z + 6) + 0.25, c.z + 6); scene.add(m); } }
  { const c = P.baitap; KHONG_CAY.push([c.x, c.z, 45]); loCot(c.clone().add(V3(18, 0, -10)), 0.3); hangRao(c.clone().add(V3(18, 0, -10)), 9, null); }
  // ---- cầu tạm của công binh trên tuyến dân công
  { const p = diemS(DC, DC.L * 0.16), y = huongS(DC, DC.L * 0.16); const g = new THREE.Mesh(VT.gop([[VT.hop(3.2, 0.18, 9).translate(0, 0.6, 0), 0x6e5a3a], ...[-1.4, 1.4].flatMap((x) => [-3.8, 0, 3.8].map((z) => [VT.hop(0.16, 1.6, 0.16).translate(x, -0.1, z), 0x4e3e2a]))]), VT.vc);
    g.position.set(p.x, hG(p.x, p.z), p.z); g.rotation.y = y; scene.add(g); KS.cau = g; P.cau = V3(p.x, hG(p.x, p.z), p.z); }
  // ---- trận địa sơn pháo (ụ đất bao cát) quanh Đông Khê
  for (const k of ['phao1', 'phao2']) { const c = P[k]; KHONG_CAY.push([c.x, c.z, 22]); for (const dx of [-7, 7]) { const p = c.clone().add(V3(dx, 0, 0)); tuongBao(Array.from({ length: 11 }, (_, i) => { const a = Math.PI * 0.15 + (i / 10) * Math.PI * 1.7; return [p.x + Math.sin(a) * 3.2, p.z + Math.cos(a) * 3.2]; }), 2); } }
  NHA.xong(); xongBao(); xongCoc();

  // ================================================================== KHÍ TÀI (kho chung): sơn pháo 75 mm (mẫu Điện Biên Phủ), GMC, Jeep Willys, cối 60/82 mm
  Object.assign(KICH, { gmc_cckw: [1.15, 3.4], jeep_mb: [0.85, 1.7], sonphao75: [0.8, 1.6], coi82: [0.4, 0.6], coi60: [0.35, 0.5] });
  const huongTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  const PH = {}; { const W = []; for (let w = M('C05', 1) - 0.4; w < M('C05', 3); w += 1.3) W.push(w); for (let w = M('C05', 10) - 0.5; w < M('C05', 14); w += 2.2) W.push(w); 
    const muc = [P.dongkhe, P.yenngua, P.phiakhoa, P.camphay];
    PH.X = [];
    for (const [k, c] of [['phao1', P.phao1], ['phao2', P.phao2]].entries()) for (const [j, dx] of [-7, 7].entries()) { const x = c[1].x + dx, z = c[1].z, yaw = huongTo(V3(x, 0, z), P.dongkhe);
      const X = khiTai('sonphao75', dungYen(x, z, yaw, 6), { cap: banNong }); X.an = (w) => !(trong(w, 'C04', 0, 0) || trong(w, 'C05') || trong(w, 'C12'));
      lichBan(X, W.map((b) => b + (k * 2 + j) * 0.37), (b) => { const m = muc[Math.floor(b * 7 + j) % muc.length], p = m.clone().add(V3((bam(b * 10, j, 1) - 0.5) * 50, 0, (bam(b * 10, j, 2) - 0.5) * 50)); p.y = hG(p.x, p.z); return p; }); PH.X.push(X); } }
  /* Hồi 3: bộ đội kéo sơn pháo lên dốc (một khẩu chạy theo đường kéo pháo) */
  const TOC_KEO = 0.45;
  PH.keo = khiTai('sonphao75', (w) => { if (!(trong(w, 'C03') || trong(w, 'C11'))) return null; const s = clamp((w - H(trong(w, 'C03') ? 'C03' : 'C11').t0) * TOC_KEO, 0, KP.L - 3); const q = diemS(KP, s); return { x: q.x, z: q.z, yaw: huongS(KP, s) + Math.PI, s }; });
  /* đoàn xe Pháp trên Đường số 4 (GMC, Jeep): Hồi 1 (bắc Đông Khê, đi về Cao Bằng), Hồi 2 (tuần tra), Hồi 10 (rời Thất Khê xuống nam) */
  const XP = {};
  XP.c1 = Array.from({ length: 5 }, (_, i) => khiTai(i === 0 ? 'jeep_mb' : 'gmc_cckw', (w) => { if (!trong(w, 'C01')) return null; const s = sDK - 400 - (w - H('C01').t0) * 7 + i * 26; return trenDuong(Q4, () => s, 0, 0)(w); }, { cap: bui, ph: i * 0.2 }));
  XP.c1.forEach((X) => { const l0 = X.lich; X.lich = (w) => { const r = l0(w); if (r) r.yaw += Math.PI; return r; }; });   /* đi ngược chiều đường (về phía Cao Bằng) */
  XP.c2 = Array.from({ length: 3 }, (_, i) => khiTai(i === 1 ? 'jeep_mb' : 'gmc_cckw', (w) => { if (!trong(w, 'C02')) return null; const s = sDK + 300 + (w - H('C02').t0) * 6 - i * 26; return trenDuong(Q4, () => s, 0, 0)(w); }, { cap: bui, ph: i * 0.3 }));
  XP.c10 = Array.from({ length: 6 }, (_, i) => khiTai(i % 3 === 0 ? 'jeep_mb' : 'gmc_cckw', (w) => { if (!trong(w, 'C10')) return null; const s = Math.min(Q4.L - 30, sTK - 80 + (w - H('C10').t0) * 7) - i * 26; return trenDuong(Q4, () => s, 0, 0)(w); }, { cap: bui, ph: i * 0.15 }));
  /* V0.2 (anh Thắng 04/12): xe có người lái ngồi trong cabin; thùng Jeep chở lính cầm súng; thùng GMC (bỏ mui bạt) có hòm đồ và lính đứng.
     Chỗ ngồi đo bằng tia chiếu xuống mẫu kho: ghế cabin GMC cao 1,0 m (z +0,3…+1,1), sàn thùng 0,89 m (z −3,7…0); ghế Jeep 0,71 m (trước z −0,25, sau z −1,15).
     Dáng 'ngoighe'/'lai' (nướng V0.2): mông cao 0,77 m trên gốc → gốc người = mặt ghế − 0,77. Hệ xe: mũi +z, trái +x. */
  const NGOI_Y = 0.77;
  const CHO_XE = { gmc_cckw: [[0.45, 1.0 - NGOI_Y, 0.42, 'lai', 0], [-0.45, 1.0 - NGOI_Y, 0.42, 'ngoighe', 0],
      [-0.55, 0.89, -2.25, 'dung', 0.5], [0.55, 0.89, -2.4, 'dung', -0.5], [0, 0.89, -2.85, 'dung', 0], [-0.5, 0.89, -3.3, 'dung', 1.4], [0.5, 0.89, -3.25, 'dung', -1.5]],
    jeep_mb: [[0.3, 0.71 - NGOI_Y, -0.32, 'lai', 0], [-0.3, 0.71 - NGOI_Y, -0.32, 'ngoighe', 0], [0.3, 0.71 - NGOI_Y, -1.18, 'ngoighe', 0], [-0.3, 0.71 - NGOI_Y, -1.18, 'ngoighe', 0]] };
  /* hòm đồ trong thùng GMC (nửa trước thùng): hòm gỗ lớn, hòm đạn chồng hai tầng, can xăng */
  const HOM_GMC = (() => { const L = [], Y = 0.89;
    for (const x of [-0.6, 0, 0.6]) L.push([VT.hop(0.55, 0.62, 0.8).translate(x, Y + 0.31, -0.55), 0x6a5a3a], [VT.hop(0.57, 0.04, 0.82).translate(x, Y + 0.62, -0.55), 0x54472e]);
    for (const x of [-0.62, 0, 0.62]) L.push([VT.hop(0.58, 0.22, 0.34).translate(x, Y + 0.75, -0.4), 0x4b4a2e], [VT.hop(0.58, 0.22, 0.34).translate(x, Y + 0.75, -0.76), 0x3f3e27]);   /* lớp hòm đạn trên cùng nhô khỏi thành thùng */
    L.push([VT.hop(1.3, 0.3, 0.6).translate(0, Y + 1.0, -0.58), 0x6b6a4a]);                                                                                   /* bạt phủ, bó lại */
    for (let k = 0; k < 6; k++) L.push([VT.hop(0.6, 0.22, 0.32).translate(-0.62 + (k % 3) * 0.62, Y + 0.11 + Math.floor(k / 3) * 0.23, -1.25), k % 2 ? 0x4b4a2e : 0x3f3e27]);
    for (const x of [-0.7, -0.45, 0.45, 0.7]) L.push([VT.hop(0.17, 0.46, 0.33).translate(x, Y + 0.23, -1.7), 0x3c4a2c]);
    return VT.gop(L); })();
  const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _p = V3(0, 0, 0), _s = V3(1, 1, 1);
  /* vị trí, hướng xe ở giờ w — tính như xeCap (độ cao đất, chúc ngóc theo dốc) để người ngồi khớp xe ngay trong khung hình */
  const xeLuc = (X, w) => { let r = null; try { r = X.lich(w); } catch (e) { r = null; } if (!r || (X.an && X.an(w))) return null; const fx = Math.sin(r.yaw), fz = Math.cos(r.yaw);
    const pitch = Math.atan2(hG(r.x + fx * 3, r.z + fz * 3) - hG(r.x - fx * 3, r.z - fz * 3), 6); return { p: V3(r.x, hG(r.x, r.z) + (r.dy || 0), r.z), q: new THREE.Quaternion().setFromEuler(_e.set(-pitch, r.yaw, 0, 'YXZ')), yaw: r.yaw }; };
  const nguoiXe = (L, w, j0) => L.forEach((X, k) => { if (X.o && !X.xep) { X.xep = 1; if (X.ma === 'gmc_cckw') X.o.add(new THREE.Mesh(HOM_GMC, VT.vc)); }
    const v = xeLuc(X, w); if (!v || !ganMay(v.p.x, v.p.z, 700)) return;
    (CHO_XE[X.ma] || []).forEach(([lx, ly, lz, clip, dy], i) => { const q = V3(lx, ly, lz).applyQuaternion(v.q).add(v.p); dongDat('my', clip, w, ph(i + k), q.x, q.y, q.z, v.yaw + dy, 1, j0 + k * 8 + i); }); });
  /* ĐỒ VẬT nhân bản (một lần vẽ mỗi loại): cáng tre khiêng hòm đạn, cáng thương binh, xe đạp thồ */
  const DV = { L: {} };
  DV.tao = (ten, geo, max) => { const m = new THREE.InstancedMesh(geo, VT.vc, max); m.count = 0; m.frustumCulled = false; m.userData.max = max; scene.add(m); DV.L[ten] = m; };
  DV.dat = () => { for (const m of Object.values(DV.L)) { m.count = 0; m.instanceMatrix.needsUpdate = true; } };
  DV.them = (ten, x, y, z, yaw, pitch = 0) => { const m = DV.L[ten]; if (!m || m.count >= m.userData.max) return; _q.setFromEuler(_e.set(-pitch, yaw, 0, 'YXZ')); _m.compose(_p.set(x, y, z), _q, _s); m.setMatrixAt(m.count++, _m); m.instanceMatrix.needsUpdate = true; };
  { const tre = 0x9c8656, hom = 0x4b4a2e, CANG_Y = 0.72;
    const cang = [...[-0.26, 0.26].map((x) => [VT.tru(0.022, 0.022, 2.9, 6).rotateX(Math.PI / 2).translate(x, 0, 0), tre]), ...[-0.62, 0, 0.62].map((z) => [VT.hop(0.56, 0.03, 0.04).translate(0, -0.01, z), tre])];
    DV.tao('cang', VT.gop([...cang, [VT.hop(0.5, 0.25, 0.32).translate(0, 0.14, -0.36), hom], [VT.hop(0.5, 0.25, 0.32).translate(0, 0.14, 0.36), hom], [VT.hop(0.5, 0.2, 0.3).translate(0, 0.37, 0), 0x3f3e27]]).translate(0, CANG_Y, 0), 160);
    DV.tao('cangtb', VT.gop([...cang, [VT.hop(0.52, 0.02, 1.9).translate(0, 0.02, 0), 0x7a6e52], [VT.hop(0.42, 0.2, 1.3).translate(0, 0.13, -0.15), 0x55603e], [VT.hop(0.3, 0.12, 0.3).translate(0, 0.1, 0.62), 0x6a6448],   /* thương binh đắp chăn, nằm ngửa */
      [new THREE.SphereGeometry(0.11, 8, 6).translate(0, 0.17, 0.66), 0xa07850], [new THREE.SphereGeometry(0.15, 8, 5, 0, 6.3, 0, 1.5).scale(1, 0.5, 1).translate(0, 0.24, 0.66), 0x5b6142]]).translate(0, CANG_Y, 0), 40);
    const banh = (z) => [new THREE.TorusGeometry(0.33, 0.028, 5, 14).rotateY(Math.PI / 2).translate(0, 0.35, z), 0x1c1c1a], sat = 0x2c2e2a;
    DV.tao('xedap', VT.gop([banh(0.55), banh(-0.55), [VT.hop(0.035, 0.035, 0.9).translate(0, 0.62, 0.02), sat], [VT.hop(0.035, 0.5, 0.035).rotateX(-0.3).translate(0, 0.55, 0.45), sat], [VT.hop(0.035, 0.45, 0.035).translate(0, 0.55, -0.2), sat],
      [VT.hop(0.55, 0.03, 0.03).translate(0, 0.98, 0.5), sat], [VT.tru(0.018, 0.018, 1.15, 5).rotateZ(1.2).translate(0.5, 0.82, 0.38), tre],                     /* ghi đông, cây đòn tre buộc ghi đông bên trái (ga đông) */
      [VT.hop(0.42, 0.06, 0.7).translate(0, 0.8, -0.3), 0x6a5a3a], [VT.hop(0.4, 0.32, 0.6).translate(0, 1.0, -0.3), 0xb8a67a], [VT.hop(0.36, 0.26, 0.5).translate(0, 1.29, -0.3), hom],   /* bao gạo, hòm đạn trên giá */
      [VT.hop(0.16, 0.42, 0.5).translate(0.3, 0.6, -0.3), 0xa89a70], [VT.hop(0.16, 0.42, 0.5).translate(-0.3, 0.6, -0.3), 0xa89a70]]), 120); }   /* hai bao treo hai bên */
  /* đống súng tù binh bỏ lại (điểm cao 477): súng trường xếp chéo trên đất */
  { const L = []; for (let k = 0; k < 14; k++) { const a = (k % 2 ? 0.5 : -0.5) + (k * 0.37) % 0.4, y = 0.04 + Math.floor(k / 2) * 0.05;
      L.push([VT.hop(0.05, 0.05, 1.0).rotateY(a).translate((k % 4) * 0.12 - 0.2, y, 0), 0x3a2c1e], [VT.hop(0.03, 0.03, 0.5).rotateY(a).translate((k % 4) * 0.12 - 0.2 + Math.sin(a) * 0.45, y + 0.03, Math.cos(a) * 0.45), 0x1e1e1c]); }
    DV.tao('sungbo', VT.gop(L), 4); }
  /* ĐOÀN DÂN CÔNG trên đường Q (đi xuôi chiều s tăng; người sau ở s nhỏ hơn): xen kẽ vác hòm trên vai, gánh hai hòm, khiêng cáng hai người (trước – sau), đẩy xe đạp thồ */
  const MAU_DC = ['vac', 'ganh', 'cang', 'xedap', 'ganh', 'vac', 'cang', 'xedap', 'ganh', 'vac', 'cang'];
  const doanDC = (Q, sDau, n, gian, w, j0, lech = 0.9, tb = false) => { let s = sDau;
    for (let i = 0; i < n; i++) { const k = MAU_DC[(i + j0) % MAU_DC.length], dai = k === 'cang' ? gian + 2.3 : k === 'xedap' ? gian + 1.2 : gian, sc = s - dai / 2; s -= dai; if (sc < 2 || sc > Q.L - 2) continue;
      const q = diemS(Q, sc), y = huongS(Q, sc), fx = Math.sin(y), fz = Math.cos(y), tx = Math.cos(y), tz = -Math.sin(y), oo = k === 'cang' ? 0 : (i % 2 ? 1 : -1) * lech, x = q.x + tx * oo, z = q.z + tz * oo;
      if (!ganMay(x, z, 600)) continue;
      if (k === 'cang') { const yA = hG(x + fx * 1.15, z + fz * 1.15), yB = hG(x - fx * 1.15, z - fz * 1.15), hoTb = tb && i % 2 === 0;
        dongDat('dan', 'khieng', w, ph(i + j0), x + fx * 1.15, yA, z + fz * 1.15, y, 1, j0 + i); dongDat('dan', 'khieng', w, ph(i + j0) + 0.5, x - fx * 1.15, yB, z - fz * 1.15, y, 1, j0 + i + 400);
        DV.them(hoTb ? 'cangtb' : 'cang', x, (yA + yB) / 2, z, y, Math.atan2(yA - yB, 2.3));
      }
      else if (k === 'xedap') { const bx = x - tx * 0.55 + fx * 0.2, bz = z - tz * 0.55 + fz * 0.2, yA = hG(bx + fx * 0.55, bz + fz * 0.55), yB = hG(bx - fx * 0.55, bz - fz * 0.55);
        dongDat('dan', 'xedap', w, ph(i + j0), x, hG(x, z), z, y, 1, j0 + i); DV.them('xedap', bx, (yA + yB) / 2, bz, y, Math.atan2(yA - yB, 1.1)); }
      else dongDat('dan', k, w, ph(i + j0), x, hG(x, z), z, y, 1, j0 + i); } };
  /* cối 82 mm quân ta quanh Cốc Xá (Hồi 8) */
  const COI = { X: [] }; { const c = P.cocxa, v = c.clone().add(V3(-650, 0, -380)); lenDat(v); KHONG_CAY.push([v.x, v.z, 20]); COI.c = v; const W = []; for (let w = M('C08', 4); w < M('C08', 10); w += 2.6) W.push(w);
    COI.X = [0, 1].map((k) => { const x = v.x + (k - 0.5) * 8, z = v.z, X = khiTai('coi82', dungYen(x, z, huongTo(V3(x, 0, z), c), 5), { cap: banNong }); X.an = (w) => !trong(w, 'C08');
      lichBan(X, W.map((b) => b + k * 0.9), (b) => { const p = c.clone().add(V3((bam(b * 10, k, 1) - 0.5) * 220, 0, (bam(b * 10, k, 2) - 0.5) * 160)); p.y = hG(p.x, p.z); return p; }); return X; }); }

  // ================================================================== ĐỒNG HỒ GIỜ THẾ GIỚI — mỗi hồi chạy theo giờ phim (không mượn khoảnh khắc)

  // ================================================================== ĐÁM ĐÔNG theo hồi — mọi chỗ đặt người qua dd(); động tác chiến đấu ghi '!'
  /* 'my' = lính Pháp (Lê dương, Âu – Phi; mẫu 1954 MINH HOẠ); 'qgp' = bộ đội 1950; 'dan' = dân công; 'giap' = Đại tướng (MINH HOẠ hình dáng) */
  const xungPhong = (ten, A, B_, w0, w, n, j0, nhin, rong = 22) => { const yaw = huongTo(A, B_), cx = Math.cos(yaw), cz = -Math.sin(yaw);
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * (rong / Math.max(1, n - 1)), a = V3(A.x + cx * o, 0, A.z + cz * o), b = V3(B_.x + cx * o * 0.8 + (bam(i, j0, 1) - 0.5) * 6, 0, B_.z + cz * o * 0.8 + (bam(i, j0, 2) - 0.5) * 6);
      const L = a.distanceTo(b), k = clamp((w - w0 - i * 0.15) * TOC_CHAY / L, 0, 1); if (w < w0) { diToi(ten, a, a, 0, w, j0 + i, TOC_DI, 'di', 'dung', B_); continue; }
      const x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k; if (!ganMay(x, z, 650)) continue; const den = k >= 1, yw = den && nhin ? huongTo(V3(x, 0, z), nhin) : yaw;
      dd(ten, den ? (i % 3 === 1 ? '!quy' : '!ban') : '!chay', w, ph(i + j0), x, hG(x, z), z, yw, 1, j0 + i); } };
  /* vòng người quanh tâm c (bắn ra ngoài / vào trong) */
  const vongNguoi = (ten, c, r, n, w, clips, j0, vao = false) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + bam(i, j0, 3) * 0.3, rr_ = r * (0.8 + 0.4 * bam(i, j0, 4)), x = c.x + Math.sin(a) * rr_, z = c.z + Math.cos(a) * rr_; if (!ganMay(x, z, 600)) continue;
      dd(ten, clips[i % clips.length], w, ph(i + j0), x, hG(x, z) + 0.1, z, vao ? a + Math.PI : a, 1, j0 + i); } };
  /* vị trí bộ đội trên các điểm cao quanh Cốc Xá (MINH HOẠ): 6 cụm trên vòng 260–420 m, chọn chỗ cao */
  const CX = {}; { const c = P.cocxa; CX.cum = Array.from({ length: 6 }, (_, k) => { let best = null; for (let t = 0; t < 10; t++) { const a = k / 6 * 6.2832 + t * 0.07, r = 260 + t * 18, p = V3(c.x + Math.sin(a) * r, 0, c.z + Math.cos(a) * r); p.y = hG(p.x, p.z); if (!best || p.y > best.y) best = p; } KHONG_CAY.push([best.x, best.z, 14]); return best; }); }
  const DQ = {}; { const c = P.d477; DQ.yen = LP2.P.length ? (() => { const q = diemS(LP2, LP2.L * 0.55); return V3(q.x, hG(q.x, q.z), q.z); })() : c.clone(); DQ.cum = Array.from({ length: 5 }, (_, k) => { const a = k / 5 * 6.2832 + 0.4, p = V3(c.x + Math.sin(a) * 300, 0, c.z + Math.cos(a) * 300); p.y = hG(p.x, p.z); KHONG_CAY.push([p.x, p.z, 12]); return p; }); }
  /* chiến trường lộ thiên (rừng bị chặt, đốt quanh đồn, khu giao chiến — MINH HOẠ): bỏ cây 3D để thấy người trong cú toàn, trung */
  { KHONG_CAY.push([P.cocxa.x, P.cocxa.z, 200]); for (const p of CX.cum) { KHONG_CAY.push([p.x, p.z, 40]); chanDuong([xyz(p), xyz(P.cocxa)], 30, 10); }
    for (let k = 0; k < 8; k++) { const q = diemS(QL, QL.L - k * 60); KHONG_CAY.push([q.x, q.z, 70]); } for (const p of DQ.cum) { KHONG_CAY.push([p.x, p.z, 40]); const q = diemS(QL, QL.L - 100); chanDuong([xyz(p), [q.x, q.z]], 30, 10); }
    KHONG_CAY.push([P.dongkhe.x, P.dongkhe.z, 160]); for (const [p, v] of [[P.camphay, V3(-60, 0, -110)], [P.phiakhoa, V3(140, 0, -40)], [P.yenngua, V3(-30, 0, 150)], [P.dongkhe, V3(120, 0, -120)]]) { const A = p.clone().add(v); KHONG_CAY.push([A.x, A.z, 45], [p.x, p.z, 60]); chanDuong([xyz(A), xyz(p)], 36, 10); }
    for (const k of ['phao1', 'phao2', 'nalan', 'sch']) KHONG_CAY.push([P[k].x, P[k].z, 45]); }
  /* tấm bạt vũ khí thu được (Hồi 6, 11 — MINH HOẠ, không đúng số lượng) */
  { const c = P.dongkhe.clone().add(V3(-12, 0, 10)); c.y = hG(c.x, c.z); KS.sungThu = c; const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(6, 0.03, 4), mat(0x5a5a3a)));
    const sung = VT.gop([[VT.hop(0.07, 0.07, 0.62).translate(0, 0, 0.31), 0x2a2a28], [VT.hop(0.06, 0.12, 0.42).translate(0, -0.02, -0.18), 0x6a4a2e], [VT.hop(0.045, 0.045, 0.35).translate(0, 0.01, 0.78), 0x222220]]);
    for (let k = 0; k < 30; k++) { const m = new THREE.Mesh(sung, VT.vc); m.position.set(-2.6 + (k % 10) * 0.55, 0.05, -1.4 + Math.floor(k / 10) * 1.25); m.rotation.set(Math.PI / 2, 0, 0.1 * ((k % 3) - 1)); g.add(m); }
    for (let k = 0; k < 6; k++) { const h = VT.homDan(); h.position.set(-2.4 + k * 0.9, 0.03, 1.7); g.add(h); } g.position.copy(c); scene.add(g); }
  /* bàn bản đồ của Pháp (đồn Thất Khê → binh đoàn Le Page ở Na Pá), điện đài */
  const BP = {}; { const c = P.napa.clone().add(V3(40, 0, -30)); lenDat(c); c.y = hG(c.x, c.z); KHONG_CAY.push([c.x, c.z, 16]); BP.c = c; BP.ban = banDo(true); BP.ban.position.copy(c); scene.add(BP.ban); const r = VT.vatDung('radio'); r.position.set(c.x + 0.6, c.y + 0.93, c.z - 0.35); scene.add(r); }

  DAM.push((t) => { const w = TW(t), id = sceneAt(t).id, sh = shotAt(t).id;
    const T0 = H(id).t0; DV.dat();
    // ---- người trên xe Pháp (lái, ngồi, đứng thùng) — đặt thẳng (không đẩy ra khỏi hộp xe như người đi bộ)
    if (id === 'C01') nguoiXe(XP.c1, w, 4800); if (id === 'C02') nguoiXe(XP.c2, w, 4850); if (id === 'C10') nguoiXe(XP.c10, w, 4880);
    // ---- lính Pháp gác chốt trên Đường số 4 (Hồi 1, 2), tuần tra
    if (id === 'C01' || id === 'C02') { const p = ben(Q4, sDK - 1500, 6); nhom('my', p, [[0, 0, 'dung', 0.4], [2.2, 1.0, 'dung', 2.6], [-1.6, 2.0, 'dung', -1.3]], w, 0, 0, 5000);
      nhom('my', P.dongkhe, [[0, 6, 'dung', 0], [4, -3, 'dung', 2], [-5, -2, 'dung', -2], [8, 8, 'dung', 0.7]], w, 0, 0, 5010); vongDi(P.dongkhe, 20, 4, w, 5020, 0, 'my');
      for (const p of [P.yenngua, P.phiakhoa, P.camphay]) nhom('my', p, [[3, 0, 'dung', 1.6], [-3, 1, 'dung', -1.6]], w, 0, 0, 5030);
      if (id === 'C02') theoQ('my', Q4, sDK + 200 + (w - T0) * TOC_DI, 10, 3, 'di', w, 5050, 1.2); }
    // ---- căn cứ ta: sở chỉ huy (Đại tướng bên bàn bản đồ, cán bộ đứng nghe), liên lạc đi lại (Hồi 2, 4, 3)
    if (id === 'C02' || id === 'C04' || id === 'C03') { const c = P.sch; dd('giap', 'chi', w, 0, c.x - 1.7, hG(c.x - 1.7, c.z), c.z + 0.3, Math.PI / 2, 1, 5100);
      nhom('qgp', c, [[1.8, 0.4, 'dung', -Math.PI / 2], [0.4, 1.6, 'dung', Math.PI], [0.5, -1.7, 'dung', 0], [-0.2, 2.4, 'dung', Math.PI]], w, 0, 0, 5101);
      quaLai(c.clone().add(V3(2, 0, 4)), SCH.leu.position.clone().add(V3(5, 0, -2)), w, 5110); for (let i = 0; i < 4; i++) { const p = c.clone().add(V3(-20 + i * 9, 0, -16)); dd('qgp', 'dung', w, ph(i), p.x, hG(p.x, p.z), p.z, Math.PI, 1, 5115 + i); } }
    // ---- bộ đội hành quân trên đường mòn (Hồi 2, 7, 11) — đi đúng tốc độ bước
    if (id === 'C02' || id === 'C11') { const s0 = (w - T0) * TOC_DI + 30; theoQ('qgp', MON_TA, Math.min(MON_TA.L - 2, s0), 30, 2.6, s0 < MON_TA.L - 2 ? 'di' : 'dung', w, 5200, 0.9); }
    // ---- HỒI 3: dân công gùi gạo, tải đạn (hàng dọc), công binh ở cầu, kéo pháo, kho, quân y, bãi tập
    if (id === 'C03' || id === 'C11' || id === 'C10') { doanDC(DC, KS.sDC(w, T0), 30, 3.4, w, 5300, 0.9, id === 'C11');
      for (let i = 0; i < 4; i++) quaLai(P.kho.clone().add(V3(-6 + i * 3, 0, 4)), P.kho.clone().add(V3(-14 + i * 5, 0, 18)), w, 5340 + i, 0, 'dan'); }
    if (id === 'C03' || id === 'C11') { const c = P.cau; nhom('qgp', c, [[2.2, 2, 'dung', -1.6], [-2.3, 1.6, 'dung', 1.6], [2.4, -2.2, 'dung', -1.5], [-2, -2.6, 'dung', 1.4]], w, 0, 0, 5400);
      /* kéo pháo: tốp người đi trước khẩu pháo, động tác kéo dây (đi đúng tốc độ khẩu pháo) */
      if (PH.keo.o && PH.keo.o.visible && PH.keo.r) { const p = PH.keo.o.position, f = PH.keo.r.yaw + Math.PI; for (let i = 0; i < 8; i++) { const sd = i % 2 ? 1.1 : -1.1, lui = 3 + Math.floor(i / 2) * 1.6, x = p.x + Math.sin(f) * lui + Math.cos(f) * sd, z = p.z + Math.cos(f) * lui - Math.sin(f) * sd; dd('qgp', 'keo', w, ph(i), x, hG(x, z), z, f, 1, 5420 + i); }
        for (let i = 0; i < 3; i++) { const x = p.x - Math.sin(f) * (2.2 + i * 0.4) + Math.cos(f) * (i - 1) * 0.9, z = p.z - Math.cos(f) * (2.2 + i * 0.4) - Math.sin(f) * (i - 1) * 0.9; dd('qgp', 'day', w, ph(i + 9), x, hG(x, z), z, f, 1, 5432 + i); } }
      if (id === 'C11') { const c = P.quany; nhom('qgp', c, [[0, 6, '!nam', 1.57], [2.2, 6, '!nam', 1.57], [1.1, 7.6, 'dung', 3.1], [-1.4, 4.6, 'dung', 0.4]], w, 0, 0, 5450); }
      if (id === 'C03') { const c = P.quany; nhom('qgp', c, [[0, 6, '!nam', 1.57], [2.2, 6, '!nam', 1.57], [1.1, 7.6, 'dung', 3.1], [-1.4, 4.6, 'dung', 0.4]], w, 0, 0, 5450); quaLai(c.clone().add(V3(-6, 0, 2)), c.clone().add(V3(8, 0, 8)), w, 5458); }
      if (id === 'C03') { const c = P.baitap, u = ((w - T0) % 14); xungPhong('qgp', c.clone().add(V3(-34, 0, 24)), c.clone().add(V3(8, 0, -4)), w - u + 2, w, 9, 5460, c.clone().add(V3(18, 0, -10)), 18);
        for (let i = 0; i < 6; i++) { const p = c.clone().add(V3(-40 + i * 3, 0, -30)); dd('qgp', 'dung', w, ph(i), p.x, hG(p.x, p.z), p.z, 0.9, 1, 5480 + i); } } }
    // ---- HỒI 4: Nà Lạn (nhóm người quan sát — không dựng chân dung), bộ đội vào trận địa đêm, chuyển đạn
    if (id === 'C04') { const c = P.nalan; nhom('qgp', c, [[0, 0, 'dung', huongTo(c, P.dongkhe)], [1.5, -0.8, 'dung', huongTo(c, P.dongkhe)], [-1.3, -1.0, 'dung', huongTo(c, P.dongkhe) + 0.2], [0.8, 3, 'dung', 2.8]], w, 0, 0, 5500);
      if (w > M('C04', 7) - 1) { const s0 = (w - M('C04', 7) + 1) * TOC_DI; theoQ('qgp', TC, Math.min(TC.L - 2, s0 + 40), 34, 2.4, s0 + 40 < TC.L - 2 ? 'di' : 'dung', w, 5520, 0.8); }
      if (w > M('C04', 10)) { doanDC(MON_TA, Math.min(MON_TA.L - 4, (w - M('C04', 10)) * TOC_DI + 260), 12, 3.2, w, 5560, 0.9);
        for (const k of ['phao1', 'phao2']) nhom('qgp', P[k], [[-7, -2.6, 'dung', 0], [-5.4, -3.0, 'dung', 0], [7, -2.6, 'dung', 0], [8.6, -3.0, 'dung', 0]], w, 0, huongTo(P[k], P.dongkhe), 5580 + (k === 'phao2') * 4); } }
    // ---- HỒI 5: rạng sáng 16/9 — pháo bắn, bộ binh vượt rào, bộc phá, đánh lô cốt; lính Pháp trong công sự bắn chặn; đêm giành giật
    if (id === 'C05') { const danh = w > M('C05', 4) - 1;
      for (const k of ['phao1', 'phao2']) nhom('qgp', P[k], [[-7, -2.6, w > M('C05', 1) ? '!nap' : 'dung', 0], [-5.2, -3.0, 'dung', 0], [7, -2.6, w > M('C05', 1) ? '!nap' : 'dung', 0], [8.8, -3.0, 'dung', 0], [0, -6, 'dung', 0]], w, 0, huongTo(P[k], P.dongkhe), 6000 + (k === 'phao2') * 5);
      /* lính Pháp trong các vị trí */
      if (w < M('C06', 1)) { vongNguoi('my', P.dongkhe, 26, 14, w, danh ? ['!ban', '!quy', '!ban'] : ['dung'], 6100); for (const [j, p] of [P.yenngua, P.phiakhoa, P.camphay].entries()) vongNguoi('my', p, 11, 6, w, danh ? ['!ban', '!quy'] : ['dung'], 6130 + j * 6); }
      if (danh) { const muc = [[P.camphay, V3(-60, 0, -110)], [P.phiakhoa, V3(140, 0, -40)], [P.yenngua, V3(-30, 0, 150)], [P.dongkhe, V3(120, 0, -120)]];
        muc.forEach(([p, v], g) => { const A = p.clone().add(v), B_ = p.clone().add(v.clone().multiplyScalar(0.22)); xungPhong('qgp', A, B_, M('C05', 4) - 0.5 + g * 1.4, w, 12, 6200 + g * 12, p, 36); });
        /* tổ bộc phá: 3 người chạy tới hàng rào, đặt bộc phá, lùi lại; nổ ở câu 7 */
        { const p = P.dongkhe, A = p.clone().add(V3(60, 0, -95)), B_ = p.clone().add(V3(30, 0, -54)); if (w < M('C05', 7) + 3) xungPhong('qgp', A, B_, M('C05', 6), w, 3, 6260, p, 6); } }
      if (w > M('C05', 11)) { const p = P.phao1.clone().add(V3(-40, 0, 30)); nhom('qgp', p, [[0, 0, '!nam', 1.57], [1.8, 0.4, '!quy', -1.6], [-1.6, -0.2, '!quy', 1.6]], w, 0, 0, 6280); doanDC(MON_TA, MON_TA.L - 30, 7, 3, w, 6290, 0.9); } }
    // ---- HỒI 6: 18/9 — làm chủ Đông Khê: cờ, bộ đội trong công sự, thu vũ khí; đơn vị cơ động rời cứ điểm (đi về nam)
    if (id === 'C06' || id === 'C12' || id === 'C11') { const c = P.dongkhe; nhom('qgp', c, [[3, 1, 'dung', 1], [-3, 1.4, 'dung', -1], [0.5, 4, 'dung', 3], [5, -4, 'dung', 0.5], [-6, -5, 'dung', -2.5]], w, 0, 0, 6400); vongDi(c, 18, 5, w, 6410);
      nhom('qgp', KS.sungThu, [[0, 3, 'dung', 3.1], [1.6, 2.8, 'dung', 3.3], [-1.8, 2.6, 'dung', 2.9], [3.5, 0, 'dung', -1.6]], w, 0, 0, 6420);
      for (const [j, p] of [P.yenngua, P.phiakhoa, P.camphay].entries()) nhom('qgp', p, [[3, 0, 'dung', 1.6], [-3, 1, 'dung', -1.6], [0, 4, 'dung', 0]], w, 0, 0, 6430 + j * 3);
      if (id === 'C06' && w > M('C06', 8) - 1) { const s0 = sDK + 160 + (w - M('C06', 8) + 1) * TOC_DI; theoQ('qgp', Q4, s0, 40, 2.6, 'di', w, 6450, 1.3); } }
    // ---- HỒI 7: binh đoàn Le Page đi bắc trên Đường số 4 rồi tới Na Pá; binh đoàn Charton trên đường mòn Quang Liệt; quân ta cơ động
    if (id === 'C07') { const sLP = Math.max(sNP + 40, sTK - 600 - (w - T0) * TOC_DI * 6); theoQn('my', Q4, sLP, 36, 3, 'di', w, 7000, 1.3);
      { const s0 = clamp(QL.L * 0.45 + (w - T0) * TOC_DI, 0, QL.L - 10); theoQ('my', QL, s0, 36, 3, 'di', w, 7040, 0.9); }
      nhom('my', BP.c, [[-1.6, 0.2, 'dung', Math.PI / 2], [1.6, 0.3, 'dung', -Math.PI / 2], [0.2, 1.6, 'dung', Math.PI], [0.4, -1.7, 'dung', 0]], w, 0, 0, 7080);
      /* quân ta: đội hình xuyên rừng giữa Na Pá và Cốc Xá, mang súng máy lên điểm cao */
      { const A = P.napa.clone().lerp(P.cocxa, 0.5).add(V3(0, 0, -500)), B_ = P.napa.clone().lerp(P.cocxa, 0.5).add(V3(80, 0, -180)), Qm = PATH([xyz(A), xyz(A.clone().lerp(B_, 0.5).add(V3(40, 0, 0))), xyz(B_)]);
        theoQ('qgp', Qm, Math.min(Qm.L - 2, (w - T0) * TOC_DI + 30), 24, 2.6, 'di', w, 7100, 0.8); }
      for (const [k, p] of CX.cum.slice(0, 3).entries()) if (w > M('C07', 6)) nhom('qgp', p, [[0, 0, 'dung', huongTo(p, P.cocxa)], [1.2, 0.8, 'dung', huongTo(p, P.cocxa)], [-1.2, 0.6, 'dung', huongTo(p, P.cocxa)]], w, 0, 0, 7140 + k * 3); }
    // ---- HỒI 8: Cốc Xá — lính Pháp dồn trong thung lũng (chống trả), bộ đội từ các điểm cao áp sát, xung phong cự ly gần
    if (id === 'C08' || (id === 'C12' && sh.startsWith('C12-07'))) { const c = P.cocxa, danh = w > M('C08', 3) - 1;
      for (let g = 0; g < 4; g++) { const q = c.clone().add(V3((g % 2 ? 1 : -1) * (60 + g * 30), 0, (g < 2 ? 1 : -1) * 70)); vongNguoi('my', q, 9 + g, 10, w, danh ? ['!ban', '!quy', '!nup'] : ['dung', 'di'], 8000 + g * 10); }
      if (w > M('C08', 8) && w < M('C08', 10)) for (let i = 0; i < 12; i++) { const a = V3(c.x - 40 + i * 4, 0, c.z - 30), b = a.clone().add(V3(-120, 0, -160)); diToi('my', a, b, M('C08', 8), w, 8050 + i, TOC_CHAY, '!chay', '!quy'); }
      CX.cum.forEach((p, k) => { nhom('qgp', p, [[0, 0, danh ? '!ban' : 'dung', huongTo(p, c)], [1.4, 0.6, danh ? '!quy' : 'dung', huongTo(p, c)], [-1.3, 0.7, danh ? '!ban' : 'dung', huongTo(p, c)], [0.4, -1.6, danh ? '!nap' : 'dung', huongTo(p, c)]], w, 0, 0, 8100 + k * 4); });
      if (w > M('C08', 4)) CX.cum.slice(0, 4).forEach((p, g) => { const B_ = p.clone().lerp(c, 0.62); xungPhong('qgp', p.clone().lerp(c, 0.12), B_, M('C08', 4) + 1 + g * 1.6, w, 10, 8130 + g * 10, c, 26); });
      if (w > M('C08', 6)) CX.cum.slice(4).forEach((p, g) => { const B_ = p.clone().lerp(c, 0.8); xungPhong('qgp', p.clone().lerp(c, 0.4), B_, M('C08', 6) + g * 1.4, w, 8, 8180 + g * 8, c, 18); });
      for (const [k, X] of COI.X.entries()) { const r = X.lich(w); if (!r) continue; nhom('qgp', V3(r.x, 0, r.z), [[1.1, -1.0, w > M('C08', 4) ? '!nap' : 'dung', 0], [-1.0, -0.8, 'dung', 0.3]], w, 0, r.yaw, 8200 + k * 2); }
      if (w > M('C08', 11)) { const p = CX.cum[1].clone().add(V3(30, 0, 40)); nhom('qgp', p, [[0, 0, '!nam', 1.57], [1.6, 0.5, '!quy', -1.4], [-1.5, 0, '!quy', 1.4]], w, 0, 0, 8220); quaLai(CX.cum[2], CX.cum[2].clone().add(V3(60, 0, 80)), w, 8230, 0, 'dan'); quaLai(CX.cum[2], CX.cum[2].clone().add(V3(64, 0, 76)), w, 8231, 1.5, 'dan'); } }
    // ---- HỒI 9: điểm cao 477 — đội hình Charton vượt dốc, bị chặn; giao tranh trên yên ngựa; tan rã; tù binh (MINH HOẠ)
    if (id === 'C09') { const c = P.d477, danh = w > M('C09', 2), tan = w > M('C09', 10);
      if (!danh) theoQ('my', QL, QL.L - 20 - Math.max(0, M('C09', 2) - w) * TOC_DI, 34, 3, 'di', w, 9000, 0.9);
      else if (!tan) { for (let g = 0; g < 4; g++) { const q = diemS(QL, QL.L - 40 - g * 70); vongNguoi('my', V3(q.x, 0, q.z), 7 + g * 2, 9, w, ['!ban', '!quy', '!nup'], 9000 + g * 9); } }
      else { /* V0.2 (anh Thắng 04/12: quân ta, quân Pháp đứng lẫn cạnh nhau là bất hợp lý): tù binh tách riêng — bỏ súng thành đống, quỳ tay trên đầu ở giữa;
             bộ đội đứng gác vòng ngoài cách 9–12 m quay vào; khi dẫn đi: tù binh đi hai hàng ở giữa (tay trên đầu), bộ đội đi kèm hai bên cách 4 m và đi đầu, đi cuối */
        const q = diemS(QL, QL.L - 60), c = V3(q.x, 0, q.z), di_ = w > M('C09', 11) + 0.5;
        DV.them('sungbo', c.x + 7, hG(c.x + 7, c.z - 2), c.z - 2, 0.4);
        if (!di_) { for (let i = 0; i < 16; i++) { const r_ = (i % 4) * 1.5, col = Math.floor(i / 4) * 1.5 - 2.2, x = c.x + col, z = c.z + r_ - 2.2; if (!ganMay(x, z, 600)) continue; dd('my', 'ngoitb', w, ph(i), x, hG(x, z), z, Math.PI * 0.25, 1, 9040 + i); }
          vongNguoi('qgp', c, 11, 10, w, ['dung'], 9060, true); }
        else { const huong = V3(0.707, 0, 0.707), ben = V3(0.707, 0, -0.707), k = (w - M('C09', 11) - 0.5) * TOC_DI, yaw = Math.atan2(huong.x, huong.z);
          for (let i = 0; i < 16; i++) { const hang = Math.floor(i / 2), b_ = (i % 2 ? 1 : -1) * 0.8, d = k - hang * 1.8, x = c.x + huong.x * d + ben.x * b_, z = c.z + huong.z * d + ben.z * b_; if (!ganMay(x, z, 600)) continue;
            dd('my', 'tubinh', w, ph(i), x, hG(x, z), z, yaw, 1, 9040 + i); }
          for (let i = 0; i < 10; i++) { const vt = i < 8 ? [Math.floor(i / 2) * 4.2 - 2, (i % 2 ? 1 : -1) * 4.2] : [i === 8 ? -4 : 17, 0], d = k - vt[0], x = c.x + huong.x * d + ben.x * vt[1], z = c.z + huong.z * d + ben.z * vt[1]; if (!ganMay(x, z, 600)) continue;
            dd('qgp', 'di', w, ph(i + 3), x, hG(x, z), z, yaw, 1, 9060 + i); } } }
      DQ.cum.forEach((p, k) => nhom('qgp', p, [[0, 0, danh && !tan ? '!ban' : 'dung', huongTo(p, c)], [1.4, 0.6, danh && !tan ? '!quy' : 'dung', huongTo(p, c)], [-1.3, 0.7, danh && !tan ? '!ban' : 'dung', huongTo(p, c)]], w, 0, 0, 9100 + k * 3));
      if (w > M('C09', 3) && !tan) DQ.cum.slice(0, 3).forEach((p, g) => { const q = diemS(QL, QL.L - 40 - g * 70); xungPhong('qgp', p.clone().lerp(V3(q.x, 0, q.z), 0.2), p.clone().lerp(V3(q.x, 0, q.z), 0.75), M('C09', 3) + 1 + g * 1.5, w, 10, 9120 + g * 10, V3(q.x, 0, q.z), 24); }); }
    // ---- HỒI 10: Pháp rút khỏi Thất Khê xuống nam; bộ đội, du kích kiểm soát đường; bản làng yên bình
    if (id === 'C10') { theoQ('my', Q4, Math.min(Q4.L - 20, sTK + 60 + (w - T0) * TOC_DI * 2.4), 30, 3, 'di', w, 9500, 1.3);
      theoQ('qgp', Q4, sDK + 200 + (w - T0) * TOC_DI, 26, 2.8, 'di', w, 9540, 1.3); const c = P.cocxa; for (let i = 0; i < 6; i++) quaLai(c.clone().add(V3(-20 + i * 6, 0, 8)), c.clone().add(V3(-26 + i * 7, 0, 44)), w, 9570 + i, 0, 'dan'); }
    // ---- HỒI 11: dân công chuyển gạo, thương binh, bộ đội trở về (đã có ở trên); HỒI 12: đội hình chủ lực trên sân trước đồn (MINH HOẠ)
    if (id === 'C12') { const c = P.dkTown.clone().add(V3(80, 0, -60)); c.y = hG(c.x, c.z); for (let i = 0; i < 40; i++) { const p = c.clone().add(V3((i % 10) * 1.6 - 7.2, 0, Math.floor(i / 10) * 1.8)); dd('qgp', 'dung', w, ph(i), p.x, hG(p.x, p.z), p.z, Math.PI, 1, 9900 + i); } } });
  KS.dkDoi = P.dkTown.clone().add(V3(80, 0, -60));
  const CO12 = cotCo(KS.dkDoi.clone().add(V3(0, 0, -5)), CO_TA, 9, 2.2); CO12.visible = false;

  // ================================================================== CẬP NHẬT MỖI KHUNG
  KS.cap = (t, dt) => { try {
    const w = TW(t), scn = sceneAt(t), shot = shotAt(t), cp = camera.position; nDen = 0; for (const l of DEN) l.intensity = 0;
    for (const V of VUNG) { const d = Math.hypot(cp.x - V.cx, cp.z - V.cz), gan = d < 14000 + V.R; V.mesh.visible = gan; V.meshXa.visible = !gan; }
    for (const D of VUNG_D) { const on = Math.hypot(cp.x - D.c.x, cp.z - D.c.z) < D.r + 9000 && cp.y - hG(cp.x, cp.z) < 9000; for (const o of D.objs) if (o.userData.an !== true) o.visible = on && o.userData.anTam !== true; }
    xeCap(w); RUNG.cap(t); NHA.cap();
    /* cờ đồn Đông Khê: hạ cờ Pháp, kéo cờ đỏ sao vàng (Hồi 6 câu 1); Cao Bằng, Thất Khê đổi cờ ở Hồi 10 */
    { const W1 = M('C06', 1) - 0.5, sau = w > W1, h = clamp((w - W1) / 2.5, 0, 1), k = clamp((w - W1 - 2.6) / 3, 0, 1); DK.coP.keo(sau ? 1 - h : 1); DK.coP.visible = !(sau && h >= 1); DK.coT.visible = sau && w > W1 + 2.6; DK.coT.keo(k);
      const W2 = M('C10', 3), s2 = w > W2; for (const k_ of ['caobang', 'thatkhe']) { DON[k_].visible = !s2; DON[k_ + 'Ta'].visible = s2; DON[k_ + 'Ta'].keo(clamp((w - W2) / 3, 0, 1)); }
      CO12.visible = scn.id === 'C12'; }
    tiaCap(w); noVe(w, cp);
    { const cao_ = cp.y - hG(cp.x, cp.z); for (const x of MT) { const on = appMode !== 'explore' && t >= x.t0 && t < x.t1 && cao_ > x.cao; muiTenLienDat(x.m, on, on ? sstep(x.t0, x.t0 + 2.2, t) : 0); } }
    /* khói trên cứ điểm, thung lũng sau trận */
    for (const [p, a0, a1] of [[P.dongkhe, M('C05', 2), H('C06').t0 + 20], [P.yenngua, M('C05', 3), M('C06', 3)], [P.cocxa, M('C08', 5), H('C09').t0], [diemS(QL, QL.L - 60), M('C09', 4), H('C10').t0]]) if (w > a0 && w < a1 && cp.distanceTo(V3(p.x, cp.y, p.z)) < 6000) { const y = hG(p.x, p.z);
      for (let j = 0; j < 4; j++) { const u = (w * 0.15 + j / 4) % 1; dom(false, 0x3a3631, p.x + u * 30, y + 6 + u * 90, p.z - u * 10, 10 + u * 40, 0.45 * (1 - u)); } }
    coBay(t); ovCap(t, shot); domXong();
  } catch (e) { if (!KS.loi) { KS.loi = 1; console.error('dàn cảnh Biên Giới 1950', e); } } };

  // ---------------------------------------------------------------- vệt đạn (ta xanh lục, đối phương đỏ cam), nổ
  const vongQuanh = (c, r, n, dy = 0.9) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.28; const x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r; return V3(x, hG(x, z) + dy, z); });
  { const don = vongQuanh(P.dongkhe, 24, 8).concat(vongQuanh(P.yenngua, 10, 4), vongQuanh(P.phiakhoa, 10, 4), vongQuanh(P.camphay, 10, 4)),
      ta = [[P.camphay, V3(-60, 0, -110)], [P.phiakhoa, V3(140, 0, -40)], [P.yenngua, V3(-30, 0, 150)], [P.dongkhe, V3(120, 0, -120)]].map(([p, v]) => { const q = p.clone().add(v.clone().multiplyScalar(0.3)); return V3(q.x, hG(q.x, q.z) + 1, q.z); });
    TIA.nguon.push((w) => (w > M('C05', 4) && w < M('C06', 1) ? [ta, don, 0.6] : null)); TIA.nguon.push((w) => (w > M('C05', 6) && w < M('C06', 1) ? [don, ta, 0.45] : null)); }
  { const ta = CX.cum.map((p) => p.clone().setY(p.y + 1.2)), dich = vongQuanh(P.cocxa, 70, 10); TIA.nguon.push((w) => (w > M('C08', 3) && w < M('C08', 13) ? [ta, dich, 0.62] : null)); TIA.nguon.push((w) => (w > M('C08', 5) && w < M('C08', 12) ? [dich, ta, 0.45] : null)); }
  { const ta = DQ.cum.map((p) => p.clone().setY(p.y + 1.2)), dich = [0, 1, 2, 3].map((g) => { const q = diemS(QL, QL.L - 40 - g * 70); return V3(q.x, hG(q.x, q.z) + 1, q.z); });
    TIA.nguon.push((w) => (w > M('C09', 2) && w < M('C09', 10) ? [ta, dich, 0.62] : null)); TIA.nguon.push((w) => (w > M('C09', 3) && w < M('C09', 9) ? [dich, ta, 0.45] : null)); }
  /* bộc phá phá rào (Hồi 5 câu 7), lựu đạn ở Cốc Xá, 477 */
  no(M('C05', 7) + 2.2, P.dongkhe.clone().add(V3(36, 0, -60)).setY(hG(P.dongkhe.x + 36, P.dongkhe.z - 60)), 14);
  for (let k = 0; k < 14; k++) { const w0 = M('C08', 6) + k * 1.9, p = P.cocxa.clone().add(V3((bam(k, 8, 1) - 0.5) * 200, 0, (bam(k, 8, 2) - 0.5) * 160)); p.y = hG(p.x, p.z); no(w0, p, 6); }
  for (let k = 0; k < 10; k++) { const w0 = M('C09', 5) + k * 2.1, q = diemS(QL, QL.L - 40 - (k % 4) * 70), p = V3(q.x + (bam(k, 9, 1) - 0.5) * 40, 0, q.z + (bam(k, 9, 2) - 0.5) * 40); p.y = hG(p.x, p.z); no(w0, p, 5); }

  // ================================================================== MŨI TÊN TRÊN ĐỊA HÌNH (trắng 0,9 — hướng MINH HOẠ, một khối liền)
  { const CAO = 420, RR = 150, BC = 200, mtTB = (id, L, cao = CAO, r = RR, d = 0.3) => { const a = ST(id); L.forEach((pts, i) => mtDat(pts, a.t0 + d + i * 0.35, a.t1, cao, r, BC)); };
    const q4 = (s) => xyz(diemS(Q4, s)), doan = (s0, s1, n = 8) => Array.from({ length: n + 1 }, (_, i) => q4(s0 + (s1 - s0) * i / n));
    const pp = (k, dx = 0, dz = 0) => [P[k].x + dx, P[k].z + dz];
    mtTB('C01-10', [doan(sTK, sDK + 700), doan(sCB + 500, sDK - 700)], 520, 220);
    mtTB('C01-06', [doan(sDK - 2500, sDK - 400, 4), doan(sDK + 2500, sDK + 400, 4)], 520, 200);
    mtTB('C02-06', [[pp('sch', 3000, -4000), pp('sch'), pp('dongkhe', 400, -300)], [pp('sch', -2000, -6000), pp('dongkhe', -900, -900), pp('dongkhe', -200, -200)]], 520, 200);
    mtTB('C04-03', [[pp('sch'), pp('dongkhe', 300, -300)]], 480, 180);
    mtTB('C04-07', [doan(sTK, sNP), doan(sCB + 500, sNN)], 520, 220);
    mtTB('C06-06', [doan(sTK, sNP + 400), doan(sCB + 500, sNN + 600)], 520, 220);
    mtTB('C07-01', [doan(sTK, sNP), QL.P.slice(0).map((p) => p)], 520, 200);
    mtTB('C07-11', [LP.P, QL.P], 360, 140);
    mtTB('C08-06', CX.cum.map((p) => [xyz(p), xyz(p.clone().lerp(P.cocxa, 0.75))]), 160, 45);
    mtTB('C08-12', [[xyz(P.cocxa), xyz(P.cocxa.clone().lerp(P.d477, 0.85))]], 260, 80);
    mtTB('C09-06', DQ.cum.map((p) => [xyz(p), xyz(p.clone().lerp(diemS(QL, QL.L - 60), 0.75))]), 160, 45);
    mtTB('C10-01', [doan(sTK, Q4.L - 20, 5)], 480, 220);
    mtTB('C10-07', [doan(sTK - 2000, Q4.L - 10, 6)], 520, 260);
    mtTB('C11-09', [doan(sDK + 3000, sDK + 300, 4), doan(sTK, sNP), [xyz(P.cocxa), xyz(P.d477)]], 520, 220);
    mtTB('C12-07', [[pp('phao1'), pp('dongkhe', 150, -150)], [xyz(P.napa), xyz(P.cocxa)], [xyz(P.cocxa), xyz(P.d477)]], 420, 160); }

  // ================================================================== LỚP PHỦ CHỮ (tựa đề, đồng hồ, thẻ số liệu — theo tổng kết phía Việt Nam)
  const OV = document.createElement('div'); OV.id = 'bgOv'; document.body.append(OV);
  const st = document.createElement('style'); st.textContent = `#bgOv{position:fixed;inset:0;pointer-events:none;z-index:28}
#bgOv .k{position:absolute;opacity:0;transition:opacity .6s;color:#f3ead6;font-family:'Be Vietnam Pro',system-ui,sans-serif;text-shadow:0 1px 4px rgba(0,0,0,.8)}
#bgOv .k.on{opacity:1}
#bgOv .dh{right:max(16px,2.5vw);top:16%;background:rgba(24,20,15,.88);border:1px solid #c9a24a;border-radius:12px;padding:10px 16px;text-align:right}
#bgOv .dh b{display:block;font-size:clamp(26px,4.4vw,52px);font-weight:800;color:#ffe9a8;letter-spacing:.04em}
#bgOv .dh i{display:block;font-style:normal;font-size:13px;color:#e8dcbf}
#bgOv .tk{left:50%;transform:translateX(-50%);top:12%;width:min(560px,92vw);background:rgba(24,20,15,.9);border:1px solid #c9a24a;border-left:5px solid #c9a24a;border-radius:10px;padding:12px 16px}
#bgOv .tk h4{margin:0 0 6px;font-size:clamp(15px,1.8vw,20px);color:#ffe9a8}#bgOv .tk p{margin:3px 0;font-size:14px;color:#efe4c8}#bgOv .tk small{display:block;margin-top:6px;color:#c9b88f;font-size:11.5px}
#bgOv .tk b{color:#ffd877;font-size:1.15em}
#bgOv .td{left:50%;top:40%;transform:translate(-50%,-50%);text-align:center;width:92vw}
#bgOv .td b{display:block;font-size:clamp(26px,5.4vw,72px);font-weight:800;color:#ffe9a8;letter-spacing:.03em;line-height:1.1}
#bgOv .td i{display:block;margin-top:10px;font-style:normal;font-size:clamp(15px,2vw,24px);color:#f3ead6}
#bgOv .ten{position:absolute;font:700 clamp(12px,1.3vw,16px) system-ui,sans-serif;color:#ffe9a8;background:rgba(24,20,15,.82);border:1px solid #c9a24a;border-radius:8px;padding:4px 10px;transform:translate(-50%,-120%)}
@media (max-width:700px){#bgOv .tk{top:14%}#bgOv .dh{top:12%}}`;
  document.head.append(st);
  const the = (cls, html) => { const d = document.createElement('div'); d.className = 'k ' + cls; d.innerHTML = html; OV.append(d); return d; };
  const dh = the('dh', '<b></b><i></i>');
  const tdMo = the('td', '<b>BIÊN GIỚI 1950</b><i>Con đường quyết định cục diện · Không gian lịch sử · Học Lịch Sử</i>'), tdKet = the('td', '<b>CHIẾN DỊCH BIÊN GIỚI THU – ĐÔNG 1950</b><i>Từ Đông Khê đến Cốc Xá, điểm cao 477 và toàn tuyến Đường số 4</i>');
  const tk11 = the('tk', '<h4>Chiến dịch Biên giới 16/9 – 14/10/1950 · theo tổng kết của các cơ quan lịch sử quân sự Việt Nam</h4><p>Loại khỏi vòng chiến đấu <b>hơn 8.000</b> quân đối phương, trong đó <b>hàng nghìn</b> người bị bắt</p><p>Thu một khối lượng lớn vũ khí, đạn dược, vật chất quân sự</p><p>Giải phóng vùng biên giới từ Cao Bằng xuống phía Lạng Sơn</p><small>Nguồn: Báo Quân đội nhân dân (S01, S02 — sources.json). Sa bàn không dựng đủ số người, vật thể theo số liệu.</small>');
  /* nhãn hướng Na Sầm – Đồng Đăng – Lạng Sơn (ngoài sa bàn, phía nam Thất Khê) */
  const nhanLS = the('ten', '↓ Na Sầm – Đồng Đăng – Lạng Sơn');
  const DHL = [['C05', 0, 1, 'Rạng sáng', '16/9/1950 · Đông Khê'], ['C06', 0, 1, '18/9/1950', 'Quân ta làm chủ Đông Khê'], ['C07', 1, 2, '30/9/1950', 'Binh đoàn Le Page rời Thất Khê'], ['C07', 2, 3, '3/10/1950', 'Binh đoàn Charton rời Cao Bằng'],
    ['C08', 10, 11, '3 – 7/10/1950', 'Cốc Xá'], ['C09', 10, 11, '7 – 8/10/1950', 'Điểm cao 477'], ['C10', 9, 10, '14/10/1950', 'Kết thúc chiến dịch']];
  const ovCap = (t, shot) => { const f = appMode === 'film', g = shot.goc || shot.id; let o = null;
    for (const [id, a, b, x, y] of DHL) if (f && t >= M(id, a) - 0.3 && t < M(id, b) + 0.8) o = [x, y];
    dh.classList.toggle('on', !!o); if (o) { dh.querySelector('b').textContent = o[0]; dh.querySelector('i').textContent = o[1]; }
    tdMo.classList.toggle('on', f && t > 5.0 && t < M('C01', 2) - 0.3); tdKet.classList.toggle('on', f && sceneAt(t).id === 'C12' && t > M('C12', 10) - 0.3);
    tk11.classList.toggle('on', f && t > M('C11', 0) + 0.5 && t < M('C11', 2));
    { const on = f && (g === 'C10-07' || g === 'C10-01' || g === 'C11-07'); nhanLS.classList.toggle('on', on); if (on) { const p = diemS(Q4, Q4.L - 40), v = V3(p.x, hG(p.x, p.z) + 400, p.z).project(camera); nhanLS.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; nhanLS.style.top = ((1 - v.y) / 2 * innerHeight) + 'px'; nhanLS.style.display = v.z < 1 ? '' : 'none'; } } };

  // ================================================================== GHIM tên khí tài, địa danh
  GHIM_SAU.push(() => { const gx = (ten, get, dy, xa, cls = 'hero ly') => { const L = addLabel(ten, 0, 0, cls, { grp: 'hero', maxDist: xa }); L.dyn = () => { try { return get(); } catch (e) { return null; } }; L.dy = dy; return L; };
    const kt = (L, ten, dich = false, xa = 1500) => gx(ten, () => { const X = L.find((X) => X.o && X.o.visible); return X ? X.o.position : null; }, 5, xa, dich ? 'hero ly dich' : 'hero ly');
    kt(PH.X, 'Sơn pháo 75 mm — pháo binh quân ta (mẫu kho, MINH HOẠ)', false, 1500); kt([PH.keo], 'Sơn pháo 75 mm — bộ đội kéo lên trận địa', false, 1200);
    kt([...XP.c1, ...XP.c2], 'Xe GMC, Jeep quân Pháp', true, 1400); kt(XP.c10, 'Xe quân Pháp rời Thất Khê', true, 1600); kt(COI.X, 'Cối 82 mm — quân ta', false, 1200);
    for (const L of [gx('Cứ điểm Đông Khê — đồn chính (bố trí MINH HOẠ)', () => P.dongkhe, 10, 3000), gx('Vị trí Yên Ngựa (MINH HOẠ)', () => P.yenngua, 8, 1500), gx('Vị trí Phìa Khóa (MINH HOẠ)', () => P.phiakhoa, 8, 1500),
      gx('Vị trí Cạm Phầy (MINH HOẠ)', () => P.camphay, 8, 1500), gx('Sở chỉ huy chiến dịch (MINH HOẠ vị trí)', () => P.sch, 6, 2000), gx('Kho, trạm tiếp tế (MINH HOẠ)', () => P.kho, 6, 1500),
      gx('Trạm quân y dã chiến (MINH HOẠ)', () => P.quany, 6, 1200), gx('Đài quan sát Nà Lạn — nơi Chủ tịch Hồ Chí Minh theo dõi trận Đông Khê (vị trí ước lượng)', () => P.nalan, 8, 3500)]) L.show = () => appMode !== 'film' || /Đại toàn|Toàn/.test(shotAt(T).size || '');
    for (const h of HAO) if (h.ten) { const q = haoDiem(h.pts, 0.5); const L = gx(h.ten, () => V3(q.x, hG(q.x, q.z), q.z), 3, 900); L.show = () => appMode !== 'film'; }
    const NHO = new Set(['napa', 'namnang', 'quangliet', 'phao1', 'phao2', 'kho', 'quany', 'sch', 'baitap', 'yenngua', 'phiakhoa', 'camphay', 'nalanBan', 'banDK1', 'banDK2', 'banDK3']);
    for (const [k, A] of anchors) if (A.label) { A.label.maxDist = NHO.has(k) ? 9000 : 9e5; A.label.show = () => appMode !== 'film' || /Đại toàn|Toàn/.test(shotAt(T).size || ''); } });
