// Vạn Tường 1965 · phần riêng của trận, cắm vào bộ máy 2.2.0 tại các chỗ /*@@RIENG:sN@@*/.
// GĐ0 (25/11/2026): BẢN NỀN chép nguyên từ packs/ho-chi-minh-1975/rieng.js (V1.9) để giữ các hàm dùng lại được:
//   giaoTranh, uNap, don, tranDia, banTao, LINH_XE, buiXe, MOC_NGAY, camCot, camVai, window.__kiem.
// Biên đạo, địa danh, lịch xe của Sài Gòn trong tệp này CHƯA thay; sẽ thay ở GĐ3–GĐ4 khi có địa hình Khe Sanh.
// Mỗi đoạn bắt đầu bằng dòng //@@ sN (đoạn rỗng: trận này không có gì ở chỗ đó). Mã chạy chung phạm vi với bộ máy.
//@@ s1
// Sa bàn Vạn Tường 1965 — three.js (dựng từ rieng.js Khe Sanh bằng tools/sa_ban/vt65/rieng_tu_ks.py), bộ máy 2.2.0 (họ Bạch Đằng). Tái dựng mô phỏng.
//@@ s2
const HCM = false;
const KS = {};       // biên đạo Khe Sanh (GĐ4) — khai báo sớm, tránh TDZ giữa các đoạn   // GĐ3: biên đạo Sài Gòn của bản nền HCM V1.9 tắt hết; Khe Sanh dựng dần ở GĐ4
const progress = (f, m) => { lp.style.width = (f * 100).toFixed(0) + '%'; if (m) lm.textContent = m; };
// ------------------------------------------------------------------ helpers (như Như Nguyệt)
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
function keys(K, t) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const u = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return lerp(K[i - 1][1], K[i][1], ease(u)); } return K[K.length - 1][1]; }
function angLerp(a, b, t) { let d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; return a + d * t; }
function rnd(i, k = 0) { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }
//@@ s3
const STAKE_TOP = 0.0;
const LOW = 0.3, HIGH = 0.3;      // sông, kênh Sài Gòn: mực nước cố định (bộ máy 2.x dùng cho mặt nước)
//@@ s4
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 1, 900000);
camera.position.set(0, R * 0.9, R * 1.6);
//@@ s5
const SEC_X = 1e9;            // trận này không có mặt cắt
const secPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), SEC_X);
//@@ s6
const groundMat = fogShader({
  uniforms: { uGround: U.ground, uLight: U.light },
  fpre: 'uniform vec3 uGround; uniform float uLight;',
  fbody: `float r=length(vW.xz); float n=noise(vW.xz*${(0.0016 * 3180 / R).toFixed(7)})*0.55+noise(vW.xz*${(0.013 * 3180 / R).toFixed(7)})*0.3+noise(vW.xz*0.09)*0.15;
    vec3 c=uGround*(0.82+0.32*n)*uLight; float rim=smoothstep(${(R * 1.28).toFixed(1)},${(R * 1.02).toFixed(1)},r); c*=1.0-0.18*rim; outc=vec4(c,1.);`,
});
//@@ s7
const water = new THREE.Mesh(new THREE.CircleGeometry(R - 0.3, 360), waterMat);
water.rotation.x = -Math.PI / 2; water.renderOrder = 2; scene.add(water);
const sectionMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ visible: false }));
sectionMesh.visible = false; scene.add(sectionMesh);
progress(0.35, 'Đang dựng địa hình ' + (TANG === 'vung' ? 'Chu Lai – Vạn Tường' : 'bán đảo Vạn Tường') + '…');
//@@ s8
const LAYER = { nv: [], xe: [], nha: [] };
//@@ s9
//@@ s10
async function loadModel(name) { throw new Error('trận này không dùng mô hình .mesh.json: ' + name); }
//@@ s11
const NV_KINDS = [];
async function nvNen() {}           // chưa có nhân vật nướng sẵn (.nvz) — GĐ4
//@@ s12
//@@ s13
//@@ s14
//@@ s15
//@@ s16
// nhân vật nướng sẵn (.nvz) và lính lai chưa dùng ở bản thử này; nhân vật có xương đi qua NVX của bộ máy 2.2
function nvPut() {}
function nvBegin() {}
function nvEnd() {}
const farScale = () => EXAG;
const XL = { on: false, load: async () => {} };
const tmpE = new THREE.Euler(), tmpS = new THREE.Vector3(), tmpM = new THREE.Matrix4();
//@@ s17
const tideAt = () => 0.3;
//@@ s18
const BOAT_S = 1, BOAT_DECK = 0, BOAT_STERN = [0, 0, 0], AV_BOAT = 0;
const boats = [];
const boatInst = new THREE.InstancedMesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ visible: false }), 1); boatInst.visible = false;
//@@ s19
//@@ s20
//@@ s21
//@@ s22
// ------------------------------------------------------------------ toạ độ: kinh-vĩ → three (x Đông, z = −Bắc) của tầng đang mở
const KXm = Math.cos((META.lat0 * Math.PI) / 180) * 111320, KYm = 110574;
const LLx = (lat, lon) => (lon - META.lon0) * KXm, LLz = (lat, lon) => -(lat - META.lat0) * KYm;
const LL = (lat, lon, y = 0) => new THREE.Vector3(LLx(lat, lon), y, LLz(lat, lon));
// mốc (lấy từ OSM 24/11/2026; mốc chính chốt theo nguồn ở GĐ5)
// mốc Khe Sanh (toạ độ: OSM 25/11/2026; điểm cao 881 Nam/Bắc, 950, Bản Huội San theo M27–M29 trong sources.json;
// 861, 861A, 558: lưới bản đồ quân sự XD 803-443, 806-445, 820-451 so với căn cứ XD 841-419 (M30), đặt lệch từ toạ độ OSM của căn cứ;
// Co Roc là ƯỚC LƯỢNG (~13 km tây nam căn cứ, M12) — chỉnh ở GĐ4 khi đối chiếu bản đồ 1:50 000)
// mốc Vạn Tường 1965 — vị trí các thôn, bãi đổ bộ, bãi đáp là ƯỚC LƯỢNG theo mô tả trong nguồn (S6: Green Beach phía bắc An Cường, bãi đáp Blue cách bãi biển ~2 km
// về phía tây, White ~2 km tây tây bắc Blue, Red ~2 km bắc White; S8: Blue giữa Nam Yên 3 và đồi 43) — chưa có bản đồ lịch sử có lưới toạ độ. Sân bay Chu Lai, Bình Hải: OSM.
const MOC = {
  bai: [15.2880, 108.8712, 'Bãi đổ bộ An Cường (Green Beach, ước lượng)'], ancuong1: [15.2850, 108.8665, 'An Cường (ước lượng)'], ancuong2: [15.2880, 108.8610, 'An Cường 2 (ước lượng)'],
  ngochuong: [15.2869, 108.8538, 'Đồi Ngọc Hương (ước lượng)'], namyen: [15.2805, 108.8530, 'Nam Yên (ước lượng)'], locan: [15.2843, 108.8488, 'Cánh đồng Lộc An – bãi đáp (ước lượng)'],
  anthoi: [15.2960, 108.8530, 'An Thới (ước lượng)'], loctu: [15.3010, 108.8600, 'Lộc Tự – chiến hào thép (ước lượng)'], vantuong: [15.3185, 108.8592, 'Thôn Vạn Tường (ước lượng)'],
  lzwhite: [15.2905, 108.8320, 'Bãi đáp White (ước lượng)'], lzred: [15.3085, 108.8330, 'Bãi đáp Red (ước lượng)'], phuocthuan: [15.3270, 108.8800, 'Bán đảo Phước Thuận (ước lượng)'],
  binhhai: [15.3197, 108.8629, 'Bình Hải'], bienvt: [15.2900, 108.8930, 'Biển Vạn Tường'],
  chulai: [15.4048, 108.7071, 'Căn cứ Chu Lai (sân bay)'], baichulai: [15.4150, 108.7255, 'Bờ biển Chu Lai'], dungquat: [15.3900, 108.7900, 'Vịnh Dung Quất'],
};
const MOC_LON = new Set(['bai', 'ngochuong', 'loctu', 'vantuong', 'chulai']);
const MOC_MB = new Set(['chulai', 'baichulai', 'dungquat', 'vantuong', 'bai', 'phuocthuan']);   // mốc hiện ở tầng vùng
// đường xe 843, 390 vào Dinh (tools/sa_ban/dia_hinh/tim_duong.py trên mạng đường OSM đã bỏ đường làm sau 1975) + đoạn vào sân Dinh — PHÁC THẢO
const DUONG_DINH = [];
const MV = STORY.moc || {};                                                             // mốc sự kiện theo giây voice (story.json, tools/sa_ban/voice/dung_story_hcm.py)
// Các cảnh vào Dinh viết theo "giờ Dinh" cũ (xe 843 tới cổng phụ 84, 390 húc cổng chính 90, Thận tháo cờ 115, hạ cờ 131, kéo cờ 139…).
// Giờ voice → giờ Dinh: nội suy từng đoạn theo câu đọc tương ứng (bản voice 24/11/2026). Mốc 0 = xe 843 bắt đầu qua cầu Sài Gòn.
const tDinh = (() => {
  if (!MV.c11_ram) { const sc = STORY.scenes.find((c) => c.id === 'T02'); const off = sc ? sc.t0 - 40 : 0; return (t) => t - off; }
  const K = [[MV.c10_dai - 8, -40], [MV.c10_cau, 0], [MV.c10_htt, 42], [MV.c11_843, 76], [MV.c11_ram, 84], [MV.c11_cham, 90], [MV.c11_thao, 115], [MV.c11_chay, 122.5],
    [MV.c11_noc, 131], [MV.c11_keo - 1, 139], [MV.c12_dai, 158]];
  return (t) => { if (t <= K[0][0]) return K[0][1] - (K[0][0] - t);
    for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return K[i - 1][1] + (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]) * (K[i][1] - K[i - 1][1]);
    return K[K.length - 1][1] + t - K[K.length - 1][0]; };
})();
// ĐÁM ĐÔNG (.nvz nướng từ nhân vật có xương bằng tools/sa_ban/nhan_vat_lai/nuong_nvz.py; ảnh màu áo: doi_mau_ao.py). Vẽ hàng loạt mỗi khung:
// DAM = các hàm (tDinh, tVoice) đặt người qua dongDat; chỉ vẽ người gần máy quay. Mẫu lính Quân Giải phóng, lính đối phương: mẫu QĐND, VNCH của
// sa bàn Thành cổ Quảng Trị (dùng lại, giảm lưới). Vị trí, số người, động tác: TÁI DỰNG MINH HOẠ.
const DAN = [], DAM = [], GHIM_SAU = [];   // GHIM_SAU: các ghim tên đặt sau khi có addLabel
const DONG_P = [], dongNap = (ten, nvz, jpg, cap = 1200, tints = [[1, 1, 1], [0.93, 0.92, 0.9], [0.85, 0.84, 0.82]]) => { const p = dongTai(ten, 'models/' + nvz + '.nvz', 'models/' + jpg + '.jpg', tints, cap).catch((e) => console.warn('đám đông', ten, e)); DONG_P.push(p); return p; };
const ganMay = (x, z, r) => { const dx = camera.position.x - x, dz = camera.position.z - z; return dx * dx + dz * dz < r * r; };
const rndS = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const quayXe = (o, lx, ly, lz) => { const p = o.position, y = o.rotation.y, c = Math.cos(y), s = Math.sin(y); return [p.x + lx * c + lz * s, p.y + ly, p.z - lx * s + lz * c, y]; };   // điểm trên xe (mũi +z) → thế giới
// bộ binh ngồi trên thùng xe tải (hai băng ghế dọc, quay mặt vào giữa) / trên nóc xe bọc thép K-63; sc: tỉ lệ (tầng chiến dịch phóng to ×3 như xe)
// thùng xe tải (sàn cao 1,42 m): hai hàng quỳ dọc hai bên thành xe, 5 người mỗi bên (động tác QuyNghi — dáng ngồi duỗi chân cũ bị thành xe che), 3 người đứng giữa (anh Thắng 24/11: thêm người, người ngồi không bị chìm)
const LINH_XE = { tai: [...[-3.0, -2.45, -1.9, -1.35, -0.8].flatMap((z) => [[-0.78, 1.42, z, 1, 'ngoi'], [0.78, 1.42, z, -1, 'ngoi']]), [0, 1.42, -2.7, 2, 'dung'], [0.15, 1.42, -1.9, 2, 'dung'], [-0.15, 1.42, -1.1, 2, 'dung']],
  tang: [[-0.75, 1.95, -2.3, 1, 'ngoi'], [0.75, 1.95, -2.3, -1, 'ngoi'], [-0.6, 1.95, -3.1, 1, 'ngoi'], [0.6, 1.95, -3.1, -1, 'ngoi'], [0.45, 1.5, -0.35, 2, 'dung']],
  // V1.9 (anh Thắng: lính trên K-63 như đứng lơ lửng): đo bằng tia chiếu xuống mẫu xe — mặt sàn sau K-63 cao 1,86–1,92 m (z −2,2…−0,7), trước đây đặt 2,5 m
  k63: [[-0.6, 1.9, -1.75, 1, 'ngoi'], [0.6, 1.9, -1.75, -1, 'ngoi'], [-0.6, 1.9, -0.75, 1, 'ngoi'], [0.6, 1.9, -0.75, -1, 'ngoi'], [0, 1.86, -2.05, 2, 'dung']] };
const linhTrenXe = (o, loai, t, sc = 1, vi = 0) => { if (!o || !o.visible) return;
  for (const [lx, ly, lz, q, clip] of LINH_XE[loai]) { const [x, y, z, yaw] = quayXe(o, lx * sc, ly * sc, lz * sc);
    dongDat('qgp', clip, t, (lx + lz) * 0.37 % 1, x, y, z, yaw + (q === 2 ? 0 : q ? q * Math.PI / 2 : Math.PI), sc, vi++); } };
// KHÓI BỤI sau đoàn xe (anh Thắng 24/11): mỗi xe vài cụm bụi bốc lên, bay ra sau
const BUI = { pool: [], n: 0, mat: null };
const buiXe = (o, sc, t, mau = 0xb49a76) => { if (!o || !o.visible) return; const y = o.rotation.y, fx = Math.sin(y), fz = Math.cos(y);
  for (let k = 0; k < 3; k++) { let s = BUI.pool[BUI.n]; if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({ map: NHOE_TEX, color: mau, transparent: true, depthWrite: false })); scene.add(s); BUI.pool.push(s); }
    BUI.n++; const a = (t * 0.9 + k / 3 + (o.id % 7) * 0.13) % 1, d = (3.5 + a * 14) * sc;
    s.visible = true; s.material.color.setHex(mau); s.position.set(o.position.x - fx * d + (k - 1) * 0.8 * sc, o.position.y + (0.6 + a * 3.5) * sc, o.position.z - fz * d); s.scale.setScalar((2.2 + a * 7) * sc); s.material.opacity = 0.42 * (1 - a); } };
/* <<KHO-KT */
const KHO_KT = {"data/xe/xe-tai.glb": "m35a2"};
// ------------------------------------------------------------------ KHO KHÍ TÀI DÙNG CHUNG (01/12/2026, anh Thắng: thay mọi khí tài Tripo khối liền bằng mẫu kho)
// Mẫu dựng bằng Blender theo bản vẽ + số đo ở _KHO-CHUNG/khi-tai (Project › claude/kho-khi-tai-v0.md), chép vào props/khi-tai/<mã>.glb.
// Bộ phận chuyển động: bánh lăn (rotation.x = quãng đường / bán kính), xích chạy bằng khoá hình chay1/chay2 (s = quãng đường / bước mắt xích, mod 2),
// cánh quạt quay khi khí tài đang chạy hoặc o.userData.quayCanh = true. Mũi xe +Z, gốc ở mặt đất giữa thân — cùng quy ước mẫu Tripo cũ nên mã cảnh không đổi.
// Xa máy quay: một lưới gộp (1 lần vẽ thay vì ~35). Khối này dùng chung, ghép vào rieng.js bằng tools/sa_ban/kho_khi_tai/ghep_kho.py (KHO_KT = bảng tệp cũ → mã kho).
const KHO = { ds: [], gop: {}, _p: new THREE.Vector3(), _f: new THREE.Vector3(), _q: new THREE.Quaternion(), _a: new THREE.Vector3() };
KHO.BGU = await import('@@ENGINE@@vendor/three/addons/utils/BufferGeometryUtils.js').catch(() => null);
{ const g0 = glbLoad; glbLoad = (u) => { const ma = KHO_KT[u]; if (!ma) return g0(u);
    return g0(u.replace(/[^/]+\/[^/]+$/, 'khi-tai/' + ma + '.glb'))   /* data/xe/a.glb → data/khi-tai/<mã>.glb (gói dùng props/… cũng vậy) */.then((g) => { if (!g.__kho) { g.__kho = ma; KHO.chuan(g, ma); } return g; }); }; }
KHO.la = (o) => !!(o && o.__kho);
// chuẩn bị mẫu một lần: tắt bóng, ẩn mui bạt xe tải (thùng hở), gộp lưới làm mức xa, bọc clone() để mọi bản sao tự đăng ký
KHO.chuan = (g, ma) => { const sc = g.scene; sc.updateMatrixWorld(true);
  sc.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = false; } if (/^mui_bat|^khung_mui/.test(o.name) && ma !== 'ats59') o.visible = false; });
  const G = [], inv = new THREE.Matrix4().copy(sc.matrixWorld).invert(); let mat = null;
  sc.traverse((o) => { if (!o.isMesh || !o.visible || !o.geometry) return; let p = o.parent, an = false; while (p) { if (!p.visible) an = true; p = p.parent; } if (an) return;
    if (o.material && o.material.transparent) return; mat = mat || o.material;
    const gg = new THREE.BufferGeometry(), src = o.geometry; for (const k of ['position', 'normal', 'uv']) { const A = src.attributes[k]; if (!A) continue;
      const out = new Float32Array(A.count * A.itemSize); const F = [A.getX, A.getY, A.getZ, A.getW]; for (let i = 0; i < A.count; i++) for (let c = 0; c < A.itemSize; c++) out[i * A.itemSize + c] = F[c].call(A, i);
      gg.setAttribute(k, new THREE.BufferAttribute(out, A.itemSize)); }
    if (src.index) gg.setIndex(Array.from(src.index.array)); gg.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); if (gg.attributes.uv && gg.attributes.normal) G.push(gg); });
  if (G.length && mat && KHO.BGU) { try { const m = new THREE.Mesh(KHO.BGU.mergeGeometries(G.map((x) => (x.index ? x.toNonIndexed() : x))), mat); m.name = '__gop'; m.visible = false; KHO.gop[ma] = m; } catch (e) { console.warn('gộp lưới', ma, e); } }
  const c0 = sc.clone.bind(sc); sc.clone = (r) => { const o = c0(r); KHO.dangKy(o, ma); return o; }; };
// trạng thái giữ ngoài userData (Object3D.clone chép userData bằng JSON → không để tham chiếu vật thể trong đó); bản sao của bản sao cũng tự đăng ký
KHO.dangKy = (o, ma) => { for (const c of [...o.children]) if (c.name === '__gop') o.remove(c);
  const B = [], X = [], Q = [], chi = o.children.filter((c) => c.visible);
  o.traverse((n) => { const u = n.userData || {}; if (u.ban_kinh && /^banh/.test(n.name)) B.push([n, n.rotation.x, u.ban_kinh]);
    if (u.buoc && n.isMesh && n.morphTargetInfluences) X.push([n, u.buoc]); if (u.quay_lien_tuc) Q.push([n, n.quaternion.clone(), u.truc_xoay || 'Y', (u.vong_phut || 360) / 60]); });
  let gop = null; if (KHO.gop[ma]) { gop = KHO.gop[ma].clone(); gop.material = KHO.gop[ma].material; o.add(gop); }
  Object.defineProperty(o, '__kho', { value: { ma, B, X, Q, chi, gop, d: 0, p: null, gan: true }, configurable: true, writable: true });
  o.clone = (r) => { const c = THREE.Object3D.prototype.clone.call(o, r); KHO.dangKy(c, ma); return c; };
  KHO.ds.push(o); return o; };
KHO.capNhat = (tg) => { const cam = camera.position;
  for (const o of KHO.ds) { const K = o.__kho; let v = o.visible, p = o.parent; if (!p) { K.p = null; continue; } while (v && p && p !== scene) { v = p.visible; p = p.parent; } if (!v) { K.p = null; continue; }
    o.getWorldPosition(KHO._p); const s = o.getWorldScale(KHO._a).x || 1;
    if (K.p) { const dx = KHO._p.x - K.p.x, dz = KHO._p.z - K.p.z, l = Math.hypot(dx, dz); if (l > 0.05 * s) K.tm = tg; if (l < 60 * s && l > 1e-5) { KHO._f.set(0, 0, 1).applyQuaternion(o.getWorldQuaternion(KHO._q)); K.d += (dx * KHO._f.x + dz * KHO._f.z) / s; } }
    K.p = (K.p || new THREE.Vector3()).copy(KHO._p);
    const gan = !K.gop || cam.distanceTo(KHO._p) < 150 * s + 40;   // gần máy: mẫu đủ bộ phận chuyển động; xa: một lưới gộp
    if (gan !== K.gan) { K.gan = gan; for (const c of K.chi) c.visible = gan; if (K.gop) K.gop.visible = !gan; }
    if (!gan) continue;
    for (const [n, x0, r] of K.B) n.rotation.x = x0 + K.d / r;
    for (const [n, b] of K.X) { const u = ((K.d / b) % 2 + 2) % 2; n.morphTargetInfluences[0] = u < 1 ? u : 2 - u; n.morphTargetInfluences[1] = u < 1 ? 0 : u - 1; }
    const quay = o.userData.quayCanh || tg - (K.tm || -99) < 2;   // máy bay đỗ: cánh quạt đứng yên
    if (quay) K.g = (K.g || 0) + Math.min(0.1, tg - (K.tq || tg)); K.tq = tg;
    for (const [n, q0, tr, vs] of K.Q) { const g = (K.g || 0) * vs * Math.PI * 2; KHO._a.set(tr === 'X' ? 1 : 0, tr === 'Z' ? 1 : 0, tr === 'Y' ? -1 : 0);   // trục Blender → three: X→X, Z(lên)→Y, Y(dọc thân)→−Z
      n.quaternion.copy(q0).multiply(KHO._q.setFromAxisAngle(KHO._a, g)); } } };
// pháo kéo đặt ở trận địa: mở càng, nâng nòng (HCM V2.1: ~29°)
KHO.trenTranDia = (o, nang = 0.5, cang = 0.49) => { if (!KHO.la(o)) return o; const n = o.getObjectByName('nong'); if (n) n.rotation.x = -nang;
  const ct = o.getObjectByName('cang_trai'), cp = o.getObjectByName('cang_phai'); if (ct) ct.rotation.y = -cang; if (cp) cp.rotation.y = cang; return o; };   // trục đứng Blender Z = three Y, càng trái (+X) mở ra ngoài = góc âm
// số hiệu hai bên tháp pháo (kho không gắn số hiệu, cờ — dán theo chiến dịch)
KHO.soHieu = (obj, so) => { const thap = obj.getObjectByName('thap'); if (!thap) return; const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
  const c = cv.getContext('2d'); c.font = 'bold 96px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = 'rgba(30,32,22,.9)'; c.strokeText(so, 128, 68); c.fillStyle = '#f2efe4'; c.fillText(so, 128, 68);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const m = new THREE.MeshLambertMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  obj.updateMatrixWorld(true); const rc = new THREE.Raycaster(), M = [], inv = new THREE.Matrix4().copy(thap.matrixWorld).invert(); thap.traverse((x) => { if (x.isMesh) M.push(x); });
  for (const sg of [1, -1]) { const o = thap.localToWorld(new THREE.Vector3(sg * 3, 0.42, -0.2)), d = thap.localToWorld(new THREE.Vector3(0, 0.42, -0.2)).sub(o).normalize();
    rc.set(o, d); const h = rc.intersectObjects(M, false)[0]; if (!h) continue; const n = h.face.normal.clone().transformDirection(h.object.matrixWorld);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), m); p.position.copy(h.point).addScaledVector(n, 0.012); p.lookAt(p.position.clone().add(n));
    p.updateMatrix(); p.applyMatrix4(inv); thap.add(p); } };
/* KHO-KT>> */
if (true) { dongNap('qgpA', 'linh-qgp-a', 'linh-qgp-a', 300); dongNap('qgpB', 'linh-qgp-b', 'linh-qgp-b', 300); dongNap('dan0', 'dan-nam-bo-1', 'dan-nam-bo-1', 200); dongNap('dan1', 'dan-nam-bo-2', 'dan-nam-bo-2', 200); dongNap('dan2', 'dan-nam-bo-3', 'dan-nam-bo-3', 200); dongNap('ktA', 'linh-kt-a', 'linh-kt-a', 300); dongNap('ktB', 'linh-kt-b', 'linh-kt-b', 300);
  // V1.5: hai mức chi tiết — gần máy (< 45 m × tỉ lệ) dùng mẫu 4.700 tam giác (không thủng), xa dùng mẫu 1.570 tam giác (nhẹ cho card đồ hoạ)
  dongNap('qgpAx', 'linh-qgp-a-x', 'linh-qgp-a', 700); dongNap('qgpBx', 'linh-qgp-b-x', 'linh-qgp-b', 700); dongNap('my', 'linh-my', 'linh-my', 300); dongNap('myx', 'linh-my-x', 'linh-my', 600);
  // anh Thắng V1.2: bộ đội ta dùng hai mẫu lính Thành cổ (mũ tai bèo / đầu trần, tools/thanh_co_quang_tri/nhan-vat), lấy động tác của mẫu QĐND cùng bộ xương; 'qgp' chia đều hai mẫu
  const _dd0 = dongDat; dongDat = (ten, clip, t, ph, x, y, z, yaw, sc = 1, vi = 0) => { let n = ten === 'qgp' ? (vi % 2 ? 'qgpA' : 'qgpB') : ten === 'kt' ? (vi % 2 ? 'ktA' : 'ktB') : ten === 'dan' ? 'dan' + (vi % 3) : ten;
    if (n === 'qgpA' || n === 'qgpB' || n === 'vnch' || n === 'my') { const c = camera.position, dx = c.x - x, dy = c.y - y, dz = c.z - z, r = 45 * sc; if (dx * dx + dy * dy + dz * dz > r * r && DONG[n + 'x']) n += 'x'; }
    return _dd0(n, clip, t, ph, x, y, z, yaw, sc, vi); }; }
// GIAO TRANH (anh Thắng 24/11: bộ binh bắn nhau khi giữ cầu, xe tăng bắn nhau): đường đạn vạch sáng (đạn vạch phía ta xanh lục, phía đối phương đỏ — màu
// đạn vạch thông dụng của súng Liên Xô / Mỹ), chớp nòng, nổ. Mỗi trận: hai nhóm lính .nvz, thời gian, tỉ lệ (tầng chiến dịch ×3). Thế trận: MINH HOẠ.
const TRV = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }), 900);
TRV.count = 0; TRV.frustumCulled = false; TRV.setColorAt(0, new THREE.Color()); scene.add(TRV);
const _tq = new THREE.Quaternion(), _tm = new THREE.Matrix4(), _ta = new THREE.Vector3(), _tb = new THREE.Vector3(), _tz = new THREE.Vector3(0, 0, 1), _ts = new THREE.Vector3(), _tc = new THREE.Color();
const vach = (ax, ay, az, bx, by, bz, u, dai, day, mau) => {               // một viên đạn vạch đang bay ở phần u (0..1) của đường a→b
  if (TRV.count >= 900) return; _ta.set(bx - ax, by - ay, bz - az); const L = _ta.length(); if (L < 1) return; _ta.divideScalar(L);
  const k = Math.min(dai, L * 0.5), d = u * (L - k); _tb.set(ax + _ta.x * (d + k / 2), ay + _ta.y * (d + k / 2), az + _ta.z * (d + k / 2));
  _tq.setFromUnitVectors(_tz, _ta); _tm.compose(_tb, _tq, _ts.set(day, day, k)); TRV.setMatrixAt(TRV.count, _tm); TRV.setColorAt(TRV.count, _tc.set(mau)); TRV.count++; };
const NHOE_TEX = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const cx = cv.getContext('2d'), gr = cx.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
const nhoe = (mau, cong = true) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: NHOE_TEX, color: mau, transparent: true, depthWrite: false, blending: cong ? THREE.AdditiveBlending : THREE.NormalBlending })); s.visible = false; scene.add(s); return s; };
const GT = [];                                                                             // các trận bộ binh
// o = { t0, t1, voice: dùng giây voice (tầng chiến dịch) hay giờ Dinh, sc, r: bán kính vẽ, A: [[x,z,yaw,clip]…] (ta), B: (đối phương), chet: phần đối phương ngã sau trận }
const giaoTranh = (o) => { o.sc = o.sc || 1; o.r = o.r || 700; o.ph = o.A.concat(o.B).map((_, i) => (i * 0.618) % 1);
  const r = rndS(o.A.length * 31 + 7);
  for (const P of o.A.concat(o.B)) { P[4] = Math.max(hG(P[0], P[1]), CAU_Y(P[0], P[1])); let q = null; for (let n = 0; n < 8 && !q; n++) { const a = r() * 6.28, d = (4 + r() * 6) * o.sc, x = P[0] + Math.cos(a) * d, z = P[1] + Math.sin(a) * d; if (hG(x, z) > 0.4 || CAU_Y(x, z) > 0) q = [x, z]; } P[5] = q || [P[0], P[1]]; }   // chỗ nấp thứ hai (không dưới nước)
  if (o.dong) o.no = Array.from({ length: 5 }, () => nhoe(0xff9a4a));
  GT.push(o); return o; };
// V1.9 (anh Thắng: Rạch Chiếc, cầu Sài Gòn — thêm ụ bê tông, ụ đất để hai bên có chỗ ẩn nấp mà bắn): sau khi giaoTranh tính chỗ nấp (P, P[5]),
// đặt một ụ trước mỗi chỗ nấp, về phía đối phương (A nhìn theo f, B ngược lại); bỏ ụ nào đè lên chỗ đứng của người khác. Kích thước, vị trí: MINH HOẠ.
const uNap = (A, B, f, yf, sc, seed) => { const bt = [], dat = [], rr = rndS(seed);
  for (const [L, huong] of [[A, 1], [B, -1]]) L.forEach((P, i) => { for (const Q of [P, P[5]]) { if (!Q || (Q !== P && i % 2)) continue; const x = Q[0] + f.x * huong * 1.4 * sc, z = Q[1] + f.z * huong * 1.4 * sc;
    if (hG(x, z) < 0.4 && CAU_Y(x, z) <= 0) continue; if (A.concat(B).some((R) => [R, R[5]].some((S) => S && Math.hypot(S[0] - x, S[1] - z) < 1.25 * sc))) continue;
    (rr() < 0.45 ? bt : dat).push([x, Math.max(hG(x, z), CAU_Y(x, z)), z, yf + (rr() - 0.5) * 0.5]); } });
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  const ve = (geo, mat, L, sx, sy, sz) => { const im = new THREE.InstancedMesh(geo, mat, Math.max(1, L.length)); im.count = L.length;
    L.forEach(([x, y, z, a], i) => im.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), q4.setFromAxisAngle(Y, a), new THREE.Vector3(sx * sc, sy * sc, sz * sc)))); im.frustumCulled = false; scene.add(im); return im; };
  ve(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshLambertMaterial({ color: 0x8f8d86 }), bt, 2.2, 1.0, 0.6);                    // ụ bê tông (cao ~1 m: quỳ nấp, đứng bắn qua)
  ve(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x6e5236 }), dat, 1.3, 0.7, 0.75);   // ụ đất, bao cát
  return bt.length + dat.length; };
const BAN = [];                                                                            // các phát pháo xe tăng: { tu, a(), b(), no: nổ ở b, voice }
const banTao = (tu, a, b, o = {}) => { const S = { tu, a, b, sc: o.sc || 1, voice: !!o.voice, loe: nhoe(0xffd08a), no: nhoe(0xff8a3a), khoi: nhoe(0x5a524a, false) }; BAN.push(S); return S; };
DAM.push((t, tv) => {
  for (const o of GT) { const tt = o.voice ? tv : t; if (tt < o.t0 - 0.5 || tt > o.t1 + (o.sau || 25)) continue;
    const c = o.A[0]; if (!ganMay(c[0], c[1], o.r)) continue; const on = tt < o.t1, sc = o.sc;
    const nc = Math.floor(o.B.length * (o.chet || 0));
    // o.dong: lính chạy qua lại giữa hai chỗ nấp, đứng bắn, quỳ bắn, nằm bắn; bên đối phương ngã dần (anh Thắng 24/11: giao tranh ở cầu như trận Thành cổ)
    const vt = (P, i, ben, nga) => { if (!o.dong) return [P[0], P[1], P[2], on ? P[3] : 'dung'];
      if (nga) return [P[0], P[1], P[2], 'nam']; const Ti = 8 + (i % 4) * 1.3, a = tt - o.t0 + o.ph[i] * Ti, c = Math.floor(a / Ti), u = a - c * Ti, q = P[5], A0 = c % 2 ? q : P, B0 = c % 2 ? P : q;
      const chay = ben ? 'chay' : 'chay', nam = ben ? 'namban' : 'truon';
      if (!on) return [P[0], P[1], P[2], ben ? 'dung' : 'nam'];
      const tc = clamp(Math.hypot(B0[0] - A0[0], B0[1] - A0[1]) / ((ben ? 4.0 : 3.8) * sc), 0.6, 3.0);   // chạy đúng nhịp bước (4,0 / 3,8 m/s × tỉ lệ) — không trượt
      if (u < 3.2) return [A0[0], A0[1], P[2], i % 3 ? 'ban' : 'quy'];
      if (u < 3.2 + tc) { const k = (u - 3.2) / tc; return [A0[0] + (B0[0] - A0[0]) * k, A0[1] + (B0[1] - A0[1]) * k, Math.atan2(B0[0] - A0[0], B0[1] - A0[1]), chay]; }
      return [B0[0], B0[1], P[2], u < 5.6 + tc ? (i % 2 ? nam : 'quy') : 'ban']; };
    o.A.forEach((P, i) => { const [x, z, yaw, clip] = vt(P, i, true, false); P[6] = x; P[7] = z; P[8] = clip; dongDat('qgp', clip, tt, o.ph[i], x, Math.max(hG(x, z), CAU_Y(x, z)), z, yaw, sc, i); });
    o.B.forEach((P, i) => { const j = o.A.length + i, nga = o.dong && i < nc && tt > o.t0 + (o.nga0 ?? 4) + i * (o.nga ?? 1.7); if (!on && i >= nc) return;
      const [x, z, yaw, clip] = vt(P, j, false, nga); P[6] = x; P[7] = z; P[8] = clip; dongDat(o.benB || 'my', on || !o.dong ? (o.dong ? clip : P[3]) : 'nam', tt, o.ph[j], x, Math.max(hG(x, z), CAU_Y(x, z)) + (clip === 'nam' ? 0.2 : 0), z, yaw, sc, i); });
    if (o.no) o.no.forEach((S, k) => { const T2 = 2.6 + k * 0.7, u = ((tt - o.t0) / T2 + k * 0.37) % 1, L_ = k % 2 ? o.B : o.A, Q = L_[(((Math.floor((tt - o.t0) / T2) * 7 + k * 5) % L_.length) + L_.length) % L_.length];   /* V1.4: chỉ số âm khi tt < t0 → lỗi 'reading 5', đứng hình Hồi 10 */
      S.visible = on && u < 0.32; if (!S.visible) return; S.position.set(Q[5][0] + (k - 2) * 3 * sc, hG(Q[5][0], Q[5][1]) + (1 + u * 5) * sc, Q[5][1] + 4 * sc); S.scale.setScalar((3 + u * 16) * sc); S.material.opacity = 0.95 * (1 - u / 0.32); });
    if (!on) continue;
    const ban = (P, Q, ph, mau) => { const u = (tt * 1.6 + ph) % 1, c = P[8] || P[3]; if (u > 0.55 || /chay|nam$|truon/.test(c)) return; const px = P[6] ?? P[0], pz = P[7] ?? P[1];
      const y0 = hG(px, pz) + (c === 'quy' ? 1.0 : c === 'namban' ? 0.35 : 1.35) * sc;
      vach(px + Math.sin(P[2]) * 0.6 * sc, y0, pz + Math.cos(P[2]) * 0.6 * sc, Q[6] ?? Q[0], Q[4] + 1.1 * sc, Q[7] ?? Q[1], u / 0.55, 2.4 * sc, 0.07 * sc, mau); };
    o.A.forEach((P, i) => { if (i % 2 === 0) ban(P, o.B[(i * 7) % o.B.length], o.ph[i], 0x9dff7a); });
    o.B.forEach((P, i) => { if (i % 2 === 1) ban(P, o.A[(i * 5) % o.A.length], o.ph[o.A.length + i], 0xff5a3c); }); }
  for (const S of BAN) { const a = (S.voice ? tv : t) - S.tu, sc = S.sc;
    S.loe.visible = a > 0 && a < 0.3; S.no.visible = a > 0.35 && a < 1.6; S.khoi.visible = a > 0.5 && a < 6;
    if (a < 0 || a > 6) continue; const A = S.a(), B = S.b(); if (!A || !B) { S.loe.visible = S.no.visible = S.khoi.visible = false; continue; }
    if (S.loe.visible) { S.loe.position.copy(A); S.loe.scale.setScalar((3 + a * 12) * sc); }
    if (a < 0.35) vach(A.x, A.y, A.z, B.x, B.y, B.z, a / 0.35, 6 * sc, 0.25 * sc, 0xffc070);
    if (S.no.visible) { const b = a - 0.35; S.no.position.set(B.x, B.y + (1 + b * 3) * sc, B.z); S.no.scale.setScalar((5 + b * 14) * sc); S.no.material.opacity = 0.95 * (1 - b / 1.25); }
    if (S.khoi.visible) { const b = (a - 0.5) / 5.5; S.khoi.position.set(B.x, B.y + (2 + b * 16) * sc, B.z); S.khoi.scale.setScalar((6 + b * 22) * sc); S.khoi.material.opacity = 0.55 * (1 - b); } }
});
// CẦU (anh Thắng 24/11: đoàn xe phải đi trên cầu Thị Nghè, cầu Chữ Y…, không lội nước): dò dọc tuyến xe chạy, chỗ nào mặt đất thấp hơn mặt nước thì
// dựng một cây cầu bê tông (mặt cầu, lan can, trụ) có dốc hai đầu; xe chạy trên mặt cầu (CAU_Y của bộ máy 2.2). Hình dáng cầu: GIẢN LƯỢC, chưa theo ảnh từng cầu.
const CAU = [], CAU_MAT = new THREE.MeshLambertMaterial({ color: 0x9c978c }), CAU_LC = new THREE.MeshLambertMaterial({ color: 0xd8d4c8 });
CAU_Y = (x, z) => { let y = -1e9; for (const C of CAU) { if (x < C.x0 || x > C.x1 || z < C.z0 || z > C.z1) continue;
  for (const S of C.S) { const dx = S.bx - S.ax, dz = S.bz - S.az, L2 = dx * dx + dz * dz || 1, k = clamp(((x - S.ax) * dx + (z - S.az) * dz) / L2, 0, 1), px = S.ax + dx * k - x, pz = S.az + dz * k - z;
    if (px * px + pz * pz < C.w2) y = Math.max(y, S.ya + (S.yb - S.ya) * k); } } return y; };
const cauGan = (x, z, d) => { for (const C of CAU) { if (x < C.x0 - d || x > C.x1 + d || z < C.z0 - d || z > C.z1 + d) continue; const w = Math.sqrt(C.w2) + d;
  for (const S of C.S) { const dx = S.bx - S.ax, dz = S.bz - S.az, L2 = dx * dx + dz * dz || 1, k = clamp(((x - S.ax) * dx + (z - S.az) * dz) / L2, -0.5, 1.5), px = S.ax + dx * k - x, pz = S.az + dz * k - z; if (px * px + pz * pz < w * w) return true; } } return false; };
const cauTao = (P, o = {}) => { if (!P || P.length < 2) return 0;
  const k = o.k || 1, rong = (o.rong || 12) * k, muc = 0.36, cao = (o.cao || 4.5) * k, D = duong(P), runs = [], buoc = 3 * k; let a = null;
  for (let d = 0; d <= D.L; d += buoc) { const p = diemTren(D, d), uot = hG(p.x, p.z) < muc; if (uot && a === null) a = d; if ((!uot || d + buoc > D.L) && a !== null) { if (d - a >= 5 * k && d - a < 1500 * k) runs.push([a, d]); a = null; } }
  for (const [a0, b0] of runs) {
    const a = Math.max(0, a0 - 16 * k), b = Math.min(D.L, b0 + 16 * k), pa = diemTren(D, a), pb = diemTren(D, b), ya = hG(pa.x, pa.z), yb = hG(pb.x, pb.z), Y = Math.max(ya, yb, muc + cao), r = Math.min(28 * k, (b - a) / 3);
    const yAt = (d) => (d < a + r ? ya + (Y - ya) * sstep(a, a + r, d) : d > b - r ? yb + (Y - yb) * (1 - sstep(b - r, b, d)) : Y);
    const C = { S: [], w2: (rong / 2 + 1) ** 2, x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }, g = new THREE.Group(), n = Math.max(2, Math.ceil((b - a) / (6 * k)));
    for (let i = 0; i < n; i++) { const d0 = a + (b - a) * i / n, d1 = a + (b - a) * (i + 1) / n, p0 = diemTren(D, d0), p1 = diemTren(D, d1), y0 = yAt(d0), y1 = yAt(d1);
      C.S.push({ ax: p0.x, az: p0.z, bx: p1.x, bz: p1.z, ya: y0, yb: y1 });
      const L = Math.hypot(p1.x - p0.x, p1.z - p0.z), yaw = Math.atan2(p1.x - p0.x, p1.z - p0.z), pit = -Math.atan2(y1 - y0, L), mx = (p0.x + p1.x) / 2, mz = (p0.z + p1.z) / 2, my = (y0 + y1) / 2;
      const san = new THREE.Mesh(new THREE.BoxGeometry(rong, 0.9 * k, L + 0.3 * k), CAU_MAT); san.position.set(mx, my - 0.45 * k, mz); san.rotation.set(pit, yaw, 0, 'YXZ'); g.add(san);
      for (const s of [-1, 1]) { const lc = new THREE.Mesh(new THREE.BoxGeometry(0.35 * k, 1.1 * k, L + 0.3 * k), CAU_LC); lc.position.set(mx + Math.cos(yaw) * s * (rong / 2 - 0.2 * k), my + 0.55 * k, mz - Math.sin(yaw) * s * (rong / 2 - 0.2 * k)); lc.rotation.copy(san.rotation); g.add(lc); }
      if (i % 4 === 2 && d0 > a0 && d1 < b0) { const tru = new THREE.Mesh(new THREE.BoxGeometry(rong * 0.8, my + 3, 1.6 * k), CAU_MAT); tru.position.set(mx, (my - 3) / 2, mz); tru.rotation.y = yaw; g.add(tru); }
      for (const p of [p0, p1]) { C.x0 = Math.min(C.x0, p.x - rong); C.x1 = Math.max(C.x1, p.x + rong); C.z0 = Math.min(C.z0, p.z - rong); C.z1 = Math.max(C.z1, p.z + rong); } }
    scene.add(g); CAU.push(C); }
  return runs.length; };
const XEX = { x843: null, x390: null, lai843: null, ctt: null, than: null };
if ((HCM && TANG === 'noi-do') && DUONG_DINH.length) {
  progress(0.4, 'Đang tải xe tăng 843, 390…');
  const L0 = (() => { let a = 0; for (let i = 1; i < DUONG_DINH.length; i++) a += Math.hypot(DUONG_DINH[i][0] - DUONG_DINH[i - 1][0], DUONG_DINH[i][1] - DUONG_DINH[i - 1][1]); return a; })();
  XEX.L = L0;
  // DINH ĐỘC LẬP (dáng trước 1975, tools/sa_ban/dinh/dung_dinh.py): gốc giữa mặt tiền O, mặt tiền nhìn phương vị 42,6° (nền nhà OSM)
  progress(0.45, 'Đang dựng Dinh Độc Lập…');
  const DO = [27.5, 21], DU = [0.7357, -0.6773], DN = [0.6773, 0.7357];
  const DL = (sd, dd) => [DO[0] + sd * DU[0] + dd * DN[0], DO[1] + sd * DU[1] + dd * DN[1]];          // (dọc mặt tiền, ra cổng) → Blender [x, y_Bắc]
  { const hs = []; for (let a = -100; a <= 100; a += 20) for (let b = -90; b <= 140; b += 23) { const [x, y] = DL(a, b); hs.push(hG(x, -y)); }
    hs.sort((p, q) => p - q); XEX.hDinh = hs[Math.floor(hs.length * 0.85)]; }
  matPhang(DO[0], -DO[1], Math.atan2(-DU[1], DU[0]), -110, 110, -100, 146, XEX.hDinh);     // trong rào: mặt sân phẳng
  { const g = await glbLoad('data/dinh/dinh-doc-lap.glb'); const o = g.scene; o.position.set(DO[0], XEX.hDinh, -DO[1]); o.rotation.y = -0.7441; scene.add(o);
    XEX.dinh = o; XEX.cong = { trai: o.getObjectByName('CongTrai'), phai: o.getObjectByName('CongPhai'), phu: o.getObjectByName('CongPhuDuong') }; LAYER.xe.push(o); }
  // đường vào: theo Lê Duẩn tới cổng chính (trục Dinh) — bỏ đoạn rẽ phải cũ của tim_duong
  const iNga = DUONG_DINH.reduce((b, p, i) => { const q = DL(2, 151), e = Math.hypot(p[0] - q[0], p[1] - q[1]); return e < b[0] ? [e, i] : b; }, [1e9, 0])[1];
  const GOC = DUONG_DINH.slice(0, iNga + 1);
  // C10 (bản voice): đoàn xe đi từ cầu Sài Gòn → ngã tư Hàng Xanh → cầu Thị Nghè (placement.json › duong.causg_thinghe, tim_duong.py) rồi theo GOC vào Dinh
  const CT = (INST.duong && INST.duong.causg_thinghe) || [GOC[0]];
  const D843 = [...CT.slice(0, -1), ...GOC.slice(0, -1), DL(6, 168), DL(13, 159), DL(13, 149.6),      // 843: lệch trái vào cổng phụ bên trái, sát cổng chính (ảnh 30/4)
                DL(13, 140)],                                                                          // húc đổ cổng phụ, chết máy, kẹt lại ở cổng (anh Thắng 24/11)
        D390 = [...CT.slice(0, -1), ...GOC.slice(0, -1), DL(0, 162), DL(0, 149.3), DL(-1.5, 138), DL(-10, 118), DL(-20, 100), DL(-19, 72), DL(-9, 42)];
  const dai = (P, k) => { let a = 0; for (let i = 1; i <= k; i++) a += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return a; };
  const L1 = dai(CT, CT.length - 1), g843 = dai(D843, D843.length - 2), g390 = dai(D390, CT.length - 1 + GOC.length);   // L1: cầu Sài Gòn → Thị Nghè; 843 tới cổng phụ; 390 tới cổng chính
  const HX = LL(10.8013, 106.7113);                                                       // ngã tư Hàng Xanh (toạ độ OSM 2026)
  const dHX = (() => { let b = [1e9, 0], a = 0; for (let i = 1; i < CT.length; i++) { a += Math.hypot(CT[i][0] - CT[i - 1][0], CT[i][1] - CT[i - 1][1]);
    const e = Math.hypot(CT[i][0] - HX.x, -CT[i][1] - HX.z); if (e < b[0]) b = [e, a]; } return b[1]; })();
  const fD = tDinh, cat = 0.02;                                                            // f: giây voice → giờ Dinh; cat: chuyển cảnh (xe "nhảy" theo cú máy)
  // từng đoạn theo cú máy C10: đầu cầu Sài Gòn (M48) · ngã tư Hàng Xanh (390 đi đầu, bắn cháy M113) · cầu Thị Nghè · Hồng Thập Tự
  XEX.L1 = L1; XEX.dHX = dHX;
  // 843 húc cổng phụ bên trái, bị kẹt lại ở cổng phụ (TƯ LIỆU §2: S7, S8, S18; vietnamnet); xe 390 húc đổ cổng chính (S34, S33)
  const LC = MV.c10_cau ? (a, b, c, d, e) => [[-999, a], [fD(MV.c10_cau), a], [fD(MV.c10_hx) - cat, a + 160], [fD(MV.c10_hx), b], [fD(MV.c10_tn) - cat, c], [fD(MV.c10_tn), d], [42, e]] : () => [[42, L1]];
  XEX.x843 = await xeTao('data/xe/xe-tang-843.glb', { duong: D843, lich: [...LC(60, dHX - 120, dHX + 10, L1 - 210, L1 + 40), [84, g843], [85.2, g843 + 4], [999, g843 + 4]], hien: (t) => t >= -60, ten: 'Xe tăng 843' });
  XEX.x390 = await xeTao('data/xe/xe-tang-390.glb', { duong: D390, lich: [...LC(15, dHX - 60, dHX + 70, L1 - 255, L1 - 5), [90, g390], [108, dai(D390, D390.length - 1)]], hien: (t) => t >= -60, ten: 'Xe tăng 390' });
  XEX.DL = DL;
  console.log('cầu nội đô', cauTao(CT), cauTao(GOC), cauTao((INST.duong && INST.duong.chu_y) || null));
  // NHÀ CỬA SÀI GÒN 1975 — vị trí xếp sẵn bằng tools/sa_ban/nha/xep_nha.py (props/nha/xep.json), mẫu dung_nha_pho.py (props/nha/nha-pho.glb).
  // Theo ảnh anh Thắng gửi 24/11: nhà phố cũ (4 kiểu chi tiết sát lộ trình xe tăng), phố nhìn từ trên cao (nhà xa: mái ngói, mái tôn, bê tông kín lõi khối phố),
  // nhà lá trên cọc ven kênh (ảnh kênh Hàng Bàng – Chợ Lớn), xuồng, ghe. MINH HOẠ mật độ đô thị, không phải bản đồ từng căn.
  // Vẽ hàng loạt theo ô 1,5 km × kiểu (InstancedMesh), ô xa thì ẩn bớt (ẩn trước: nhà chi tiết, nhà lá, ghe).
  { const [g, X] = await Promise.all([glbLoad('data/nha/nha-pho.glb'), fetch(PU('data/nha/xep.json')).then((r) => r.json())]);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y1 = new THREE.Vector3(0, 1, 0), cl = new THREE.Color(), O = 1500;
    const DT = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 820;   // điện thoại, máy tính bảng: tỉa tiếp, nhìn gần hơn
    XEX.nha = []; let tong = 0;
    // V1.9 (anh Thắng: 11:57 giữa ngã tư Hàng Xanh có cái nhà, nhìn không hợp lý): bỏ nhà nằm trên lòng đường đoàn xe đi (cách tim đường < 12 m)
    // và mọi nhà trong vòng 55 m quanh tâm ngã tư Hàng Xanh
    const TUYEN = [CT, GOC].filter((P) => P && P.length > 1), treoDuong = (x, y) => { if (Math.hypot(x - HX.x, -y - HX.z) < 55) return true;
      for (const P of TUYEN) for (let k = 1; k < P.length; k++) { const [ax, ay] = P[k - 1], [bx, by] = P[k], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
        if (Math.hypot(x - ax - u * dx, y - ay - u * dy) < 12) return true; } return false; };
    for (const [kieu, A0] of Object.entries(X.kieu)) {
      const ten = kieu.replace(/[~^]/g, ''), tia = kieu.endsWith('^') || ten === 'Xuong' || ten === 'Ghe' ? 0 : !ten.startsWith('Xa') ? 0.5 : DT ? (kieu.endsWith('~') ? 0.91 : 0.86) : (kieu.endsWith('~') ? 0.85 : 0.81);   /* V1.6 (22:04): giảm thêm một nửa, cả nhà chi tiết, nhà lá; giữ nhà sát lộ trình */   // '^': sát lộ trình (không tỉa); '~': lõi khối phố — anh Thắng V1.2: bớt nhà để thêm xe
      const A = []; for (let i = 0; i < A0.length; i += 4) if ((!tia || ((((i >> 2) * 2246822519) >>> 0) / 4294967296) >= tia) && !cauGan(A0[i], -A0[i + 1], 40) && !(A0[i] > 1450 && A0[i + 1] < 900 && A0[i + 1] > -2600) && !treoDuong(A0[i], A0[i + 1])) A.push(A0[i], A0[i + 1], A0[i + 2], A0[i + 3]);   // bỏ nhà che lối lên cầu; bỏ hết nhà bán đảo Thủ Thiêm (V1.3: máy quay không nhìn sang đó)
      const src = g.scene.getObjectByName(ten); if (!src) continue; const mesh = src.isMesh ? src : src.children.find((c) => c.isMesh);
      mesh.updateWorldMatrix(true, false); const mq = mesh.matrixWorld.clone();             // ma trận giải nén toạ độ (meshopt lượng tử hoá)
      const la = ten.startsWith('La'), ghe = ten === 'Xuong' || ten === 'Ghe', xa = (la || ghe || ten.startsWith('Nha') ? 1800 : 5200) * (DT ? 0.65 : 1), o = new Map();
      for (let i = 0; i < A.length; i += 4) { const k = Math.floor(A[i] / O) + ',' + Math.floor(A[i + 1] / O); if (!o.has(k)) o.set(k, []); o.get(k).push(i); }
      for (const [k, L] of o) {
        const im = new THREE.InstancedMesh(mesh.geometry, mesh.material, L.length); let cx = 0, cz = 0;
        L.forEach((i, n) => { const x = A[i], z = -A[i + 1], h = ghe ? 0.3 : la ? Math.max(hG(x, z), 0.6) + 0.5 : hG(x, z) - 0.2, r = ((i * 2654435761) >>> 0) / 4294967296;
          m4.compose(new THREE.Vector3(x, h, z), q.setFromAxisAngle(Y1, A[i + 2] * Math.PI / 180), new THREE.Vector3(A[i + 3] / 100, 1, 1)); im.setMatrixAt(n, m4.multiply(mq));
          const c = 0.8 + r * 0.28; im.setColorAt(n, cl.setRGB(c, c * (0.96 + r * 0.05), c * (0.92 + r * 0.06))); cx += x; cz += z; });
        im.computeBoundingSphere(); im.userData.tam = new THREE.Vector3(cx / L.length, 0, cz / L.length); im.userData.xa = xa; scene.add(im); LAYER.nha.push(im); XEX.nha.push(im); tong += L.length; } }
    XEX.nhaTong = tong; }
  // TÀU HẢI QUÂN VNCH kiểu PCE (ảnh HQ-07 anh Thắng gửi) neo ở bến Bạch Đằng — Bộ Tư lệnh Hải quân, mục tiêu hướng Đông (S3, S6). Kích thước lớp PCE: S43. Số tàu, vị trí neo: MINH HOẠ.
  { const g = await glbLoad('data/tau/tau-hq-pce.glb');
    for (const [x, y] of [[1312, -215], [1316, -290]]) { const o = g.scene.clone(true); o.position.set(x, 0.3, -y); o.rotation.y = Math.atan2(0.058, -0.998) + Math.PI; scene.add(o); LAYER.xe.push(o); } }
  // CỜ MẶT TRẬN trên khí tài Quân Giải phóng (anh Thắng dặn 24/11; ảnh tư liệu 30/4: xe tăng cắm cờ trên tháp pháo; "xe nào cũng được trang bị lá cờ", S12/baophapluat).
  // Bùi Quang Thận tháo lá cờ trên tháp pháo xe 843 mang lên nóc Dinh (S37) → cờ xe 843 biến mất khi anh rời xe.
  const coXeTex = new THREE.TextureLoader().load('data/co-mtdtgp.png'); coXeTex.colorSpace = THREE.SRGBColorSpace;
  const coXe = (obj, cao = 2.0, w = 1.15) => {
    const bb = new THREE.Box3().setFromObject(obj), sz = bb.getSize(new THREE.Vector3()), g = new THREE.Group();
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, cao, 5).translate(0, cao / 2, 0), new THREE.MeshLambertMaterial({ color: 0x3a2c1c }));
    const m = new THREE.MeshLambertMaterial({ map: coXeTex, side: THREE.DoubleSide }); m.onBeforeCompile = (sh) => { sh.uniforms.uT = U.time;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.x += sin(uv.x * 6.0 - uT * 6.0) * 0.12 * uv.x;'); };
    const la = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.66, 10, 2).translate(w / 2, cao - w * 0.33, 0).rotateY(Math.PI / 2), m);   // lá cờ bay về phía sau xe (−z)
    g.add(can, la); g.position.set(sz.x * 0.17, sz.y * 0.8, -sz.z * 0.1); obj.add(g); return g; };
  XEX.co843 = coXe(XEX.x843.obj); XEX.co390 = coXe(XEX.x390.obj); XEX.coXe = coXe;
  // ĐOÀN XE CHỞ BỘ BINH theo sau xe tăng (anh Thắng 24/11, mốc 12:22 — đường Hồng Thập Tự): Trung đoàn 66 đi cùng Lữ đoàn 203 trong mũi thọc sâu
  // (giaoduc.net.vn: "Trung đoàn 66 cùng với xe tăng của Lữ đoàn 203"). Số xe, thứ tự xe tải / K-63, khoảng cách: MINH HOẠ. Đoàn dừng ngoài cổng, bộ binh xuống xe vào sân.
  { const KX = ['tang', 'tai', 'tai', 'k63', 'tai', 'tang', 'tai', 'tai', 'k63', 'tai', 'tang', 'tai', 'tai', 'k63'], L390 = [...LC(15, dHX - 60, dHX + 70, L1 - 255, L1 - 5), [90, g390]];
    XEX.doan = [];
    for (let k = 0; k < KX.length; k++) {
      const lui = 34 + k * 21, ld = (d) => Math.max(0, d - lui), dung = g390 - 22 - k * 13;     // dừng thành hàng trên đại lộ Thống Nhất, trước cổng
      const X = await xeTao(KX[k] === 'tai' ? 'data/xe/xe-tai.glb' : KX[k] === 'tang' ? 'data/xe/xe-tang-390.glb' : 'data/xe/xe-boc-thep-k63.glb', { duong: D390, lich: [...L390.map(([t, d]) => [t, ld(d)]), [90 + k * 0.8, Math.min(dung, ld(g390))], [999, Math.min(dung, ld(g390))]],
        hien: (t) => t >= fD(MV.c10_tn) - 1, lech: k % 2 ? 1.6 : -1.6, ten: KX[k] === 'tai' ? 'Xe tải chở bộ binh' : KX[k] === 'tang' ? 'Xe tăng T-54' : 'Xe bọc thép K-63' });
      if (KX[k] === 'tang') X.obj.traverse((m) => { if (/^so-hieu/.test(m.name)) m.visible = false; });
      coXe(X.obj, KX[k] === 'tai' ? 2.4 : 2.0, 1.0); LAYER.xe.push(X.obj); XEX.doan.push({ X, loai: KX[k], k }); }
    DAM.push((t) => { for (const { X, loai, k } of XEX.doan) { if (!ganMay(X.obj.position.x, X.obj.position.z, 600)) continue; if (t < 93 + k * 0.6) linhTrenXe(X.obj, loai, t, 1, k * 9);
        if (t < 89.5) buiXe(X.obj, 1, t, 0x9a948a); }
      for (const X of [XEX.x843, XEX.x390]) if (X && X.obj.visible && t < 89 && ganMay(X.obj.position.x, X.obj.position.z, 600)) buiXe(X.obj, 1.2, t, 0x8a857c);
      if (XEX.x390 && XEX.x390.obj.visible && t < 89) for (const [i, P] of LINH_XE.tang.slice(0, 4).entries()) { const [x, y, z, yaw] = quayXe(XEX.x390.obj, P[0], P[1], P[2]); dongDat('qgp', 'ngoi', t, i * 0.3, x, y, z, yaw + P[3] * Math.PI / 2, 1, i); } }); }   // bộ binh ngồi trên sàn xe 390
  // XE TĂNG BẮN NHAU (anh Thắng 24/11). Đầu cầu Sài Gòn: đối phương chống trả quyết liệt (Tiền Phong 30/4/2026), M48 chặn đầu cầu (S33), hai M48 bị bắn cháy
  // (giaoduc.net.vn: ĐKZ). Cầu Thị Nghè: xe 843 bắn cháy 2 xe M41 (S26). Chớp nòng, đường đạn, nổ, cháy theo câu đọc; từng phát bắn: MINH HOẠ.
  XEX.ban = [];                                                                              // { tu, a: () => điểm nòng, b: () => điểm trúng, no: true khi trúng xe }
  // NGƯỜI DÂN SÀI GÒN 1975 cận cảnh (có xương; mẫu anh Thắng 24/11: nữ áo dài, nam sơ mi quần tây) — trước cổng Dinh, vẫy tay, vỗ tay khi xe tăng vào.
  // Vị trí, số người là TÁI DỰNG MINH HOẠ (S32: người dân đổ ra đường trưa 30/4).
  { const rnd = (() => { let a = 30475; return () => (a = (a * 16807) % 2147483647) / 2147483647; })(), CL = ['vay', 'vay2', 'vota', 'dung', 'vay'];
    for (let i = 0; i < 26; i++) {
      const sg = i % 2 ? 1 : -1, sd = sg * (17 + rnd() * 26), dd = 152 + rnd() * 22, [x, y] = DL(sd, dd), [cx, cy] = DL(sd * 0.4, 146);
      const yaw = Math.atan2(cx - x, -cy + y), clip = CL[i % CL.length], t0 = 156 + rnd() * 10, nu = i % 3 !== 0;   // ra đường sau khi cờ lên (giờ Dinh 158 = câu "tại Đài phát thanh")
      nvxTao('models/' + (nu ? 'dan-sg-nu' : 'dan-sg-nam') + '.glb', (t) => (t < t0 ? null : { x, z: -y, yaw, clip: t < t0 + 3 ? 'di' : clip, toc: 0.85 + (i % 5) * 0.07 }), { ten: 'Người dân Sài Gòn' })
        .catch((e) => console.warn('dân SG', e));
    } }
  // CẮM CỜ TRÊN NÓC DINH (cảnh T03): Đại đội trưởng Bùi Quang Thận (trưởng xe 843) tháo lá cờ Mặt trận trên tháp pháo, không mang vũ khí,
  // chạy vào Dinh (S37); trên nóc hạ lá cờ ba sọc — cờ to, vải dày nên mất nhiều phút (S37, S38); đúng 11 giờ 30 cờ được kéo lên cột cờ (S38).
  { const H = XEX.hDinh, P3 = (a, b) => { const [x, y] = DL(a, b); return { x, z: -y }; }, cot = P3(0, -4), dung = P3(1.0, -2.6), cua = P3(0, 20);   // chân bậc thềm (nền Dinh cao 2,7 m)
    const yawTo = (f, t) => Math.atan2(t.x - f.x, t.z - f.z), lerpP = (a, b, u) => ({ x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u });
    XEX.than = await nvxTao('models/linh-tang.glb', (t) => {
      if (t < 115) return null;
      const X = XEX.x843.obj.position, ben = { x: X.x + Math.cos(XEX.x843.obj.rotation.y) * 2.6, z: X.z - Math.sin(XEX.x843.obj.rotation.y) * 2.6 };
      if (t < 116.4) { const u = (t - 115) / 1.4; const p = lerpP(X, ben, u); return { ...p, y: X.y + 1.35 * (1 - u), yaw: yawTo(X, ben), clip: 'leo' }; }
      // anh Thắng 24/11: dáng chạy dứt khoát như bộ binh, tốc độ thật (~7 m/s). Quãng cổng phụ → thềm Dinh ~135 m dài hơn thời gian câu đọc → hai đoạn chạy thật,
      // nối ở chỗ chuyển cú máy (T03-A → T03-A2, câu "chạy").
      const L = Math.hypot(cua.x - ben.x, cua.z - ben.z), V = 7, TOC = 7 / 9.2,   /* nhịp bước 'chaynhanh' 9,2 m/s (đo khi nướng) → chân khớp tốc độ, không trượt */ dx = (cua.x - ben.x) / L, dz = (cua.z - ben.z) / L, yaw = yawTo(ben, cua);
      if (t < 122.5) { const d = Math.min(L, V * (t - 116.4)); return { x: ben.x + dx * d, z: ben.z + dz * d, yaw, clip: 'chaynhanh', toc: TOC }; }   // từ xe 843 kẹt ở cổng phụ chạy vào sân
      if (t < 128) { const d = Math.min(L, V * (128 - t)); return { x: cua.x - dx * d, z: cua.z - dz * d, yaw, clip: 'chaynhanh', toc: TOC }; }        // băng qua bãi cỏ tới thềm
      if (t < 129) return null;                                                                // trong Dinh, lên cầu thang
      const keo = t >= 131 && t < 146;
      return { ...dung, y: H + 27.5, yaw: t < 147 ? yawTo(dung, cot) : yawTo(dung, P3(1.0, 20)), clip: keo ? 'keo' : 'dung' };
    }, { ten: 'Bùi Quang Thận' });
    const cv = (src) => { const tx = new THREE.TextureLoader().load(src); tx.colorSpace = THREE.SRGBColorSpace; return tx; };
    const coMat = (tx) => { const m = new THREE.MeshLambertMaterial({ map: tx, side: THREE.DoubleSide }); m.onBeforeCompile = (sh) => { sh.uniforms.uT = U.time;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z += sin(uv.x * 6.0 - uT * 5.0) * 0.16 * uv.x;'); }; return m; };
    const co = (src, w, h) => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 12, 3).translate(w / 2, -h / 2, 0), coMat(cv(src)));
      g.add(m); g.position.set(cot.x, H + 27.5, cot.z); g.rotation.y = -0.7441; scene.add(g); LAYER.xe.push(g); return g; };
    XEX.coVnch = co('data/co-vnch.png', 2.4, 1.6); XEX.coMt = co('data/co-mtdtgp.png', 1.8, 1.2);
    XEX.coCap = (t) => {                                                                     // độ cao mép trên lá cờ so với chân cột (cột 7 m)
      const hv = t < 131 ? 6.9 : t < 137 ? 6.9 - (t - 131) / 6 * 5.6 : -1, hm = t < 139 ? -1 : 1.4 + Math.min(1, (t - 139) / 6) * 5.5;
      XEX.coVnch.visible = hv > 0; XEX.coVnch.position.y = H + 27.5 + hv; XEX.coMt.visible = hm > 0; XEX.coMt.position.y = H + 27.5 + hm;
    }; }
  // Xác M41 cháy án ngữ đầu cầu Thị Nghè: xe 387 bắn cháy một M41 và một M113 ở đây sáng 30/4 (S36).
  { const D = duong(GOC), tn = [LLx(MOC.thinghe[0], MOC.thinghe[1]), LLz(MOC.thinghe[0], MOC.thinghe[1])];
    let best = [1e9, 0]; for (let d = 0; d < D.L; d += 5) { const p = diemTren(D, d), e = Math.hypot(p.x - tn[0], p.z - tn[1]); if (e < best[0]) best = [e, d]; }
    const p = diemTren(D, best[1] + 45), g = await glbLoad('data/xe/xe-tang-m41.glb'), o = g.scene.clone(true);
    XEX.matsCua = (o) => { const M = []; o.traverse((m) => { if (m.isMesh) { if (!m.material.userData.rieng) { m.material = m.material.clone(); m.material.userData.rieng = 1; } M.push([m.material, m.material.color.clone()]); } }); return M; };   // cháy đen từ lúc trúng đạn (tu)
    const x = p.x + Math.cos(p.yaw) * 9, z = p.z - Math.sin(p.yaw) * 9; o.position.set(x, hG(x, z), z); o.rotation.set(0.04, p.yaw + 2.3, -0.06); scene.add(o);
    XEX.m41chay = o; LAYER.xe.push(o);
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const cx = cv.getContext('2d'), gr = cx.createRadialGradient(32, 32, 2, 32, 32, 31);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
    const km = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), color: 0x3a3836, transparent: true, opacity: 0.4, depthWrite: false });   // khói đen bốc lên
    const khoi = () => Array.from({ length: 10 }, (_, i) => { const sp = new THREE.Sprite(km.clone()); sp.userData.k = i / 10; scene.add(sp); LAYER.xe.push(sp); return sp; });
    XEX.chay = [{ o, khoi: khoi() }]; XEX.khoiTao = khoi;
    // xác M113 cháy cạnh M41, bên kia đường (S36: xe 387 bắn cháy M41 và M113 án ngữ cầu Thị Nghè)
    { const q = diemTren(D, best[1] + 60), g2 = await glbLoad('data/xe/xe-boc-thep-m113.glb'), o2 = g2.scene.clone(true);
      const x2 = q.x - Math.cos(q.yaw) * 8, z2 = q.z + Math.sin(q.yaw) * 8; o2.position.set(x2, hG(x2, z2), z2); o2.rotation.set(-0.03, q.yaw - 0.6, 0.05); scene.add(o2); LAYER.xe.push(o2);
      XEX.chay.push({ o: o2, khoi: khoi() }); }
    // M113 ở ngã tư Hàng Xanh: lời dẫn (S36) — xe 390 bắn cháy chiếc M113 cản đường. Vị trí trên ngã tư, hướng xe: MINH HOẠ.
    if (MV.c10_ban) { const DC = duong(CT), q = diemTren(DC, XEX.dHX + 35), g4 = await glbLoad('data/xe/xe-boc-thep-m113.glb'), o4 = g4.scene.clone(true);
      const mats = []; o4.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); mats.push([m.material, m.material.color.clone()]); } });
      const x4 = q.x + Math.cos(q.yaw) * 5, z4 = q.z - Math.sin(q.yaw) * 5; o4.position.set(x4, hG(x4, z4), z4); o4.rotation.y = q.yaw + Math.PI + 0.25; scene.add(o4); LAYER.xe.push(o4);
      const tu = tDinh(MV.c10_ban + 1.2); XEX.m113hx = o4; XEX.chay.push({ o: o4, khoi: khoi(), tu, mats });
      const spr = (col) => { const sp = new THREE.Sprite(km.clone()); sp.material.color.set(col); sp.material.opacity = 0.95; sp.visible = false; scene.add(sp); return sp; };
      XEX.loe = spr(0xffd08a); XEX.no113 = spr(0xff8a3a); XEX.tBan = tDinh(MV.c10_ban + 0.6); }
    // M48 ở đầu cầu Sài Gòn phía nội đô (S33: tại đầu cầu Sài Gòn, đơn vị xe tăng ta đối mặt xe tăng M48) — tình trạng xe không rõ trong nguồn, đặt nguyên vẹn
    { const cs = LL(MOC.causg[0], MOC.causg[1]), g3 = await glbLoad('data/xe/xe-tang-m48.glb'), o3 = g3.scene.clone(true);
      const pm = diemTren(duong(CT), 150), x3 = pm.x + Math.cos(pm.yaw) * 7, z3 = pm.z - Math.sin(pm.yaw) * 7; o3.position.set(x3, hG(x3, z3), z3); o3.rotation.y = pm.yaw + Math.PI + 0.35;  /* chặn đầu cầu phía nội đô, mũi hướng về cầu */ scene.add(o3); LAYER.xe.push(o3); XEX.m48 = o3; } }
  // GHIM TÊN ĐƯỜNG (tên năm 1975) và TÊN KHÍ TÀI (anh Thắng 24/11). Đoạn Hàng Xanh – Thị Nghè chưa chắc tên năm 1975 → chưa ghim.
  XEX.ghimND = () => { const DC = duong(CT), DG = duong(GOC), du = (D, d, ten) => { const p = diemTren(D, d); const L = addLabel(ten, p.x, p.z, 'vil duong', { maxDist: 2500 }); L.yFn = () => hG(p.x, p.z) + 14; };
    du(DC, Math.min(400, XEX.dHX * 0.5), 'Xa lộ Biên Hòa'); du(DC, XEX.dHX, 'Ngã tư Hàng Xanh'); du(DG, DG.L * 0.35, 'Đường Hồng Thập Tự'); du(DG, DG.L - 160, 'Đại lộ Thống Nhất');
    const gx = (ten, get, dy = 4.2, xa = 450) => { const L = addLabel(ten, 0, 0, 'hero ly', { grp: 'hero', maxDist: xa }); L.dyn = get; L.dy = dy; };
    const vt = (o) => () => (o.visible ? o.position : null);
    gx('Xe tăng M48 (đối phương)', vt(XEX.m48)); gx('Xe tăng M41 (đối phương)', vt(XEX.chay[0].o)); gx('Xe bọc thép M113 (đối phương)', vt(XEX.chay[1].o));
    if (XEX.m113hx) gx('Xe bọc thép M113 (đối phương)', vt(XEX.m113hx));
    const d1 = XEX.doan.find((d) => d.loai === 'tai'), d2 = XEX.doan.find((d) => d.loai === 'k63');
    if (d1) gx('Xe tải chở bộ binh (Quân Giải phóng)', vt(d1.X.obj), 4); if (d2) gx('Xe bọc thép K-63 (Quân Giải phóng)', vt(d2.X.obj), 4); };   // gọi sau khi có addLabel
  // ---- XE TĂNG BẮN NHAU, BỘ BINH GIAO TRANH Ở CẦU (anh Thắng 24/11). Phát bắn, vị trí bộ binh: MINH HOẠ theo câu đọc.
  { const V3 = (x, y, z) => new THREE.Vector3(x, y, z), tD = tDinh, nong = (X, k = 4.2) => () => { const o = X.obj || X; if (!o.visible) return null; const y = o.rotation.y; return V3(o.position.x + Math.sin(y) * k, o.position.y + 2.2, o.position.z + Math.cos(y) * k); };
    const than = (o) => () => V3(o.position.x, o.position.y + 1.4, o.position.z), canh = (o, dx, dz) => () => V3(o.position.x + dx, hG(o.position.x + dx, o.position.z + dz) + 0.5, o.position.z + dz);
    const m48 = XEX.m48, mats48 = []; m48.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); mats48.push([m.material, m.material.color.clone()]); } });
    const k48 = () => { const y = m48.rotation.y; return () => V3(m48.position.x + Math.sin(y) * 5, m48.position.y + 2.2, m48.position.z + Math.cos(y) * 5); };
    // đầu cầu Sài Gòn: M48 bắn trước (trượt, nổ cạnh xe 843), xe ta bắn trả, M48 trúng đạn bốc cháy (tiếng đại bác, nổ đã có ở mốc c10_m48 + 1,6 / 2,1)
    banTao(tD(MV.c10_m48 + 0.5), k48(), canh(XEX.x843.obj, 6, -5)); banTao(tD(MV.c10_m48 + 1.6), nong(XEX.x843), than(m48));
    banTao(tD(MV.c10_m48 + 4.2), nong(XEX.x390), than(m48));
    XEX.chay.push({ o: m48, khoi: XEX.khoiTao(), tu: tD(MV.c10_m48 + 2.0), mats: mats48 });
    // bộ binh Trung đoàn 66 (ta) bám xe tăng ở đầu cầu, đối phương chốt quanh M48 phía nội đô
    { const DC = duong(CT), r = rndS(66), A = [], B = [], p0 = diemTren(DC, 40), f = V3(m48.position.x - p0.x, 0, m48.position.z - p0.z).normalize(), n = V3(f.z, 0, -f.x), yf = Math.atan2(f.x, f.z);
      for (let i = 0; i < 22; i++) { const p = diemTren(DC, 10 + r() * 70), s = (r() < 0.5 ? -1 : 1) * (4 + r() * 7); A.push([p.x + Math.cos(p.yaw) * s, p.z - Math.sin(p.yaw) * s, yf + (r() - 0.5) * 0.4, r() < 0.5 ? 'quy' : 'ban']); }
      for (let i = 0; i < 16; i++) { const a = 8 + r() * 40, b = (r() - 0.5) * 50; B.push([m48.position.x + f.x * a + n.x * b, m48.position.z + f.z * a + n.z * b, yf + Math.PI + (r() - 0.5) * 0.4, r() < 0.4 ? 'quy' : 'ban']); }
      giaoTranh({ dong: true, t0: tD(MV.c10_cau), t1: tD(MV.c10_m48 + 5), A, B, chet: 0.4, sau: tD(MV.c10_hx) - tD(MV.c10_m48 + 5), r: 900 }); uNap(A, B, f, yf, 1, 6666); }
    // cầu Thị Nghè: M41 bắn trước, xe 843 bắn cháy M41 (S26), xe cùng đoàn bắn cháy M113 (S36: xe 387)
    const [c41, c113] = XEX.chay; c41.mats = XEX.matsCua(c41.o); c113.mats = XEX.matsCua(c113.o); c41.tu = tD(MV.c10_tn + 2.6); c113.tu = tD(MV.c10_tn + 4.6);
    const k41 = () => { const o = c41.o, y = o.rotation.y; return V3(o.position.x + Math.sin(y) * 4.5, o.position.y + 2.0, o.position.z + Math.cos(y) * 4.5); };
    banTao(tD(MV.c10_tn + 0.8), k41, canh(XEX.x843.obj, -5, 7)); banTao(tD(MV.c10_tn + 2.2), nong(XEX.x843), than(c41.o)); banTao(tD(MV.c10_tn + 4.2), nong(XEX.x390), than(c113.o)); }
  const tren = (X, dy, lui) => (t) => { if (!X.obj.visible) return null; const p = X.obj.position, y = X.obj.rotation.y; return { x: p.x - Math.sin(y) * lui, z: p.z - Math.cos(y) * lui, y: p.y + dy, yaw: y, clip: 'dung' }; };   // trưởng xe đứng ở cửa tháp pháo
  const t843 = tren(XEX.x843, 1.35, 0.4);
  XEX.lai843 = await nvxTao('models/linh-tang.glb', (t) => (t < 115 ? t843(t) : null), { ten: 'Trưởng xe 843' });   // từ 1:55 Bùi Quang Thận rời xe (nhân vật riêng bên dưới)
  XEX.lai390 = await nvxTao('models/linh-tang.glb', tren(XEX.x390, 1.35, 0.4), { ten: 'Trưởng xe 390' });
  for (const X of [XEX.x843, XEX.x390]) LAYER.xe.push(X.obj);
}
if ((HCM && TANG === 'noi-do') && DUONG_DINH.length) {
  // NGƯỜI DÂN SÀI GÒN đón quân giải phóng trưa 30/4 (S32; nhandan.vn: lúc xe tăng vào đường rất vắng, sau đó người dân tràn ra đường): đứng thẳng hai bên
  // đường thành hàng, quay mặt ra lòng đường, vẫy cờ Mặt trận, vẫy hoa, vỗ tay. Áo dài nhiều màu, đàn ông sơ mi; tỉ lệ các kiểu: MINH HOẠ.
  const LOAI = [['nuco', 'dan-sg-nu-co', ['trang', 'xanh', 'vang', 'hong'], ['vay', 'vay2', 'vay']], ['nuhoa', 'dan-sg-nu-hoa', ['trang', 'hong', 'xanh'], ['vay', 'vay2']],
    ['nu', 'dan-sg-nu', ['trang', 'xanh', 'hong', 'tim'], ['vota', 'vay', 'vota']], ['namco', 'dan-sg-nam-co', ['trang', 'ke'], ['vay', 'vay2']], ['nam', 'dan-sg-nam', ['trang', 'kem', 'xanh'], ['vota', 'vota', 'vay']],
    ['nb', 'dan-nam-bo', ['1', '2', '3'], ['dung', 'dung', 'dung2']]];   // V1.9 (anh Thắng 23:00): thêm người mặc áo Nam bộ (mẫu Rạch Gầm, áo bà ba) thay bớt đồ tây, áo dài
  // V1.9: nhiều người vỗ tay, cầm hoa vẫy hơn; bớt cờ (tỉ lệ MINH HOẠ)
  const TL = [0.1, 0.22, 0.16, 0.07, 0.17, 0.28];
  for (const [ten, nvz, mau] of LOAI) mau.forEach((m, i) => (ten === 'nb' ? dongNap(ten + i, nvz + '-' + m, nvz + '-' + m, 500) : dongNap(ten + i, nvz, (ten === 'nuhoa' ? 'dan-sg-nu-co' : nvz) + '-' + m, 500)));
  const D = duong(DUONG_DINH), L0 = D.L, rnd = rndS(1975);
  const chon = () => { let r = rnd(), k = 0; while (k < TL.length - 1 && r > TL[k]) r -= TL[k++]; const L = LOAI[k]; return { ten: L[0] + Math.floor(rnd() * L[2].length), clip: L[3][Math.floor(rnd() * L[3].length)], sc: L[0] === 'nb' ? 1.06 : 1 }; };
  for (let d = 40; d < L0 - 200;) {                                                      // hai bên đường, hai hàng, mỗi 1,4–2 m một người; chừa khoảng trống ở ngã tư, hẻm
    if (rnd() < 0.08) { d += 18 + rnd() * 25; continue; }
    for (const s of [-1, 1]) for (const h of [0, 1]) { if (rnd() < 0.47) continue; /* V1.6 (22:04): dân giảm một nửa; V1.9 (23:00): đông lại một chút để thấy dân vỗ tay, vẫy hoa hai bên phố */ const c = chon();
      DAN.push({ ...c, d: d + (h ? 0.7 : 0) + rnd() * 0.3, lech: s * (10.6 + h * 1.25 + rnd() * 0.3), quay: s, ph: rnd(), vi: DAN.length, t0: 20 + rnd() * 5 + d / L0 * 6 }); }   // anh Thắng V1.2: dân ra đứng hai bên đường cổ vũ khi đoàn xe tăng đi qua
    d += 1.4 + rnd() * 0.6;
  }
  for (let d = 60; d < L0 - 200; d += 22 + rnd() * 30) for (const s of [-1, 1]) if (rnd() < 0.35) {   // V1.6: giảm một nửa · người đi bộ sát mặt tiền dãy nhà (vỉa hè trong)
    const nu = rnd() < 0.55, L = nu ? LOAI[2] : LOAI[4]; DAN.push({ ten: L[0] + Math.floor(rnd() * L[2].length), clip: 'di', di: true, d, lech: s * (15.2 + rnd() * 0.8), v: (rnd() < 0.5 ? 1 : -1) * (1.1 + rnd() * 0.4), ph: rnd(), vi: DAN.length, t0: 20 + rnd() * 10 }); }
  const G = (() => { const [x, y] = XEX.DL(0, 160); const p = diemTren(D, L0 - 95); return { x, z: -y, yaw: p.yaw }; })();   // ngoài cổng Dinh, đầu đại lộ Thống Nhất
  for (let i = 0; i < 130; i++) {   // V1.6: 260 → 130                                                        // trước cổng: dân kéo tới, đứng thành từng lớp hai bên, chừa lòng đường
    const r = 8 + rnd() * 50, lat = (rnd() < 0.5 ? -1 : 1) * (12 + rnd() * 30), sy = Math.sin(G.yaw), cy = Math.cos(G.yaw), c = chon();
    DAN.push({ ...c, cong: true, x: G.x - sy * r + cy * lat, z: G.z - cy * r - sy * lat, ph: rnd(), vi: i, t0: 150 + rnd() * 10, buoc: 4 + rnd() * 8 });
  }
  const ben = (d, lech) => { const p = diemTren(D, d); return { x: p.x + Math.cos(p.yaw) * lech, z: p.z - Math.sin(p.yaw) * lech, yaw: p.yaw }; };
  for (const N of DAN) if (!N.cong && !N.di) { const p = ben(N.d, N.lech); N.x = p.x; N.z = p.z; N.y = hG(p.x, p.z) + 0.1; N.yaw = p.yaw + N.quay * Math.PI / 2 + (rnd() - 0.5) * 0.25; } else if (N.di) { const p = ben(N.d, N.lech); N.x = p.x; N.z = p.z; }   // quay mặt ra đường
  DAM.push((t) => {
    const r = camera.position.y < 300 ? 420 : 900;
    for (const N of DAN) {
      if (t < N.t0 || !ganMay(N.x, N.z, r)) continue;
      if (N.cong) {                                                                       // đi về phía cổng rồi đứng lại
        const u = Math.min(1, (t - N.t0) / 9), dx = G.x - N.x, dz = G.z - N.z, l = Math.hypot(dx, dz) || 1, w = Math.min(N.buoc, l - 6) * u, px = N.x + dx / l * w, pz = N.z + dz / l * w;
        const di = u < 1 && DONG[N.ten] && DONG[N.ten].clips.di;   // V1.9: đang đi tới thì bước chân (khớp nhịp bước), không trượt
        dongDat(N.ten, di ? 'di' : u < 1 ? 'dung' : N.clip, di ? t * (N.buoc / 9) / 2.38 : t, N.ph, px, hG(px, pz) + 0.1, pz, Math.atan2(dx, dz), N.sc || 1, N.vi); continue;
      }
      if (N.di) { const d = N.d + ((N.v * (t - N.t0)) % 60 + 60) % 60 - 30, p = ben(d, N.lech); dongDat(N.ten, 'di', t * Math.abs(N.v) / 2.38, N.ph, p.x, hG(p.x, p.z) + 0.1, p.z, p.yaw + (N.v > 0 ? 0 : Math.PI), 1.0, N.vi); continue; }
      dongDat(N.ten, N.clip, t, N.ph, N.x, N.y, N.z, N.yaw, N.sc || 1, N.vi);
    }
  });
  // BỘ BINH QUÂN GIẢI PHÓNG Ở DINH (ảnh tư liệu trưa 30/4: bộ đội đứng khắp sân, trên thềm, ban công, sân thượng): sau khi xe 390 húc đổ cổng (90 s),
  // bộ binh đi theo xe tăng chạy vào sân rồi toả ra đứng gác; khoảng 118 s lên ban công, 126 s lên sân thượng, mái bằng (sau Bùi Quang Thận). MINH HOẠ.
  { const H = XEX.hDinh, CG = XEX.DL(0, 156), CT2 = XEX.DL(0, 136), L = [], r2 = rndS(304), A0 = XEX.DL(0, 0), A1 = XEX.DL(0, 10), YG = Math.atan2(A1[0] - A0[0], -(A1[1] - A0[1]));   // YG: mặt nhìn ra cổng
    const them = (n, sd0, sd1, dd0, dd1, y, t0, dt, clips) => { for (let i = 0; i < n; i++) { const sd = sd0 + r2() * (sd1 - sd0), dd = dd0 + r2() * (dd1 - dd0), [x, yb] = XEX.DL(sd, dd);
      L.push({ x, z: -yb, y: H + y, t0: t0 + r2() * dt, clip: clips[Math.floor(r2() * clips.length)], ph: r2(), vi: L.length, yaw: YG + (r2() - 0.5) * (y < 1 ? 1.6 : 0.5), chay: y < 3 }); } };
    // V1.6 (anh Thắng 22:04: "bỏ bớt lính ở Dinh, khoảng 30 lính"): 204 → 30
    them(8, -95, -30, 25, 138, 0.05, 92, 14, ['dung', 'quansat', 'quy', 'quansat']); them(8, 30, 95, 25, 138, 0.05, 92, 14, ['dung', 'quansat', 'quy', 'quansat']);   // hai bãi cỏ
    them(6, -40, 40, 4, 10.5, 2.75, 100, 12, ['dung', 'dung', 'ban']);                                                  // thềm trước sảnh
    them(2, -6.5, 6.5, 1, 3.5, 11.95, 118, 6, ['dung']);              // ban công giữa
    them(4, -44, 44, -3.5, 0.8, 18.55, 126, 12, ['dung', 'quansat', 'ban']); them(2, -18, 18, -22, -6, 27.55, 129, 8, ['quansat', 'quy']);   // sân thượng, mái bằng
    DAM.push((t) => { if (t < 90) return; const r = camera.position.y < 300 ? 500 : 900;
      for (const N of L) { if (t < N.t0 || !ganMay(N.x, N.z, r)) continue; let x = N.x, z = N.z, clip = N.clip, yaw = N.yaw;
        if (N.chay) { const u = (t - N.t0) * 4.0, l1 = Math.hypot(CT2[0] - CG[0], CT2[1] - CG[1]);   // chạy qua cổng chính (CG → CT2 trong sân) rồi tới chỗ đứng, 4 m/s = nhịp bước động tác 'chay'
          const dx = N.x - CT2[0], dz = N.z + CT2[1], l2 = Math.hypot(dx, dz);
          if (u < l1) { const k = u / l1; x = CG[0] + (CT2[0] - CG[0]) * k; z = -(CG[1] + (CT2[1] - CG[1]) * k); clip = 'chay'; yaw = Math.atan2(CT2[0] - CG[0], -(CT2[1] - CG[1])); }
          else if (u < l1 + l2) { const k = (u - l1) / l2; x = CT2[0] + dx * k; z = -CT2[1] + dz * k; clip = 'chay'; yaw = Math.atan2(dx, dz); } }
        dongDat('qgp', clip, t, N.ph, x, N.y, z, yaw, 1.0, N.vi); } });
    XEX.linhDinh = L; }
}
// ------------------------------------------------------------------ C04 · PHI ĐỘI QUYẾT THẮNG (28/4/1975)
// 16h15 năm A-37 thu được xuất kích từ Phan Rang (S29), ném bom khu đỗ máy bay Tân Sơn Nhất; 18h15 hạ cánh Thành Sơn (S17).
// Vị trí khu đỗ, nhà chứa máy bay của không quân VNCH ("Vietnamese Hangars") theo sơ đồ sân bay 1968 (M3) khớp affine vào bản đồ:
// 2 đầu đường băng (OSM) + "Vietnam Staff Compound" = Bộ Tổng tham mưu (nay Bộ Tư lệnh Quân khu 7, OSM). Sai số vài trăm m — sơ đồ vẽ phỏng.
// Số máy bay đỗ, thứ tự bom rơi là TÁI DỰNG MINH HOẠ (các nguồn ghi số máy bay bị phá khác nhau).
const C04 = {};
if ((HCM && TANG === 'noi-do')) {
  const SD = (px, py) => [12.6712604 * px + 6.28036399 * py - 9247.06099, -1.468 * px - 11.5504249 * py + 7007.62698];   // px sơ đồ 1968 → Blender [x, y_Bắc]
  const P3 = (b, y = 0) => V3(b[0], (y === null ? hG(b[0], -b[1]) : y), -b[1]);
  // Sơ đồ 1968: dãy "Vietnamese Hangars" nằm phía Nam, song song đường băng, ở nửa phía Tây. Khớp affine đặt dãy này lệch Nam ~400 m (sơ đồ vẽ
  // phỏng) → đặt khu đỗ song song đường băng 07R/25L (OSM, hướng 20,9°), phía Bắc "Nhà ga Quân sự Tân Sơn Nhất" ngày nay (OSM, −5003; 3703).
  const RW = [Math.cos(0.3648), Math.sin(0.3648)], NB = [-RW[1], RW[0]], apC = [-5050, 3880];
  const ap0 = [apC[0] - RW[0] * 350, apC[1] - RW[1] * 350], ap1 = [apC[0] + RW[0] * 350, apC[1] + RW[1] * 350];
  const apY = (u, k) => [ap0[0] + (ap1[0] - ap0[0]) * u + NB[0] * k, ap0[1] + (ap1[1] - ap0[1]) * u + NB[1] * k];   // dọc khu đỗ; k: lùi về phía đường băng (m)
  const yaw0 = Math.atan2(ap1[0] - ap0[0], -(ap1[1] - ap0[1]));
  // mặt đường băng, khu đỗ (để nhận ra sân bay): hai đường băng song song theo OSM; đầu Đông 07R/25L cắt ngang đầu Đông 07L (sơ đồ 1968 vẽ hai
  // đường băng dài gần bằng nhau; đoạn kéo dài sau này chưa rõ năm) — GIẢN LƯỢC
  { const mat = new THREE.MeshLambertMaterial({ color: 0x8b8a84, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const dai = (A, B, rong) => {                                                       // dải phẳng bám mặt đất (lưới 20 m)
      const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), n = Math.max(2, Math.ceil(L / 20)), m = Math.max(1, Math.ceil(rong / 20)), ux = dx / L, uy = dy / L;
      const g = new THREE.PlaneGeometry(1, 1, m, n), P = g.attributes.position;
      for (let i = 0; i < P.count; i++) { const a = P.getX(i) * rong, b = (P.getY(i) + 0.5) * L, x = A[0] + ux * b - uy * a, y = A[1] + uy * b + ux * a; P.setXYZ(i, x, hG(x, -y) + 0.35, -y); }
      g.index.array.reverse(); g.computeVertexNormals(); const o = new THREE.Mesh(g, mat); o.frustumCulled = false; scene.add(o); LAYER.xe.push(o); };
    dai([-6361, 4204], [-3514, 5291], 46); dai([-6394, 3800], [-3499, 4905], 46);
    dai(apY(-0.05, 35), apY(1.05, 35), 150);                                                // khu đỗ (giữa hai hàng máy bay và đường lăn)
  }
  C04.do = []; C04.no = [];
  const [ga, gc, gu] = await Promise.all(['data/may-bay/a-37.glb', 'data/may-bay/c-130a.glb', 'data/may-bay/uh-1.glb'].map((f) => glbLoad(f)));
  const dat = (g, b, yaw, sc = 1) => { const o = g.scene.clone(true); const h = hG(b[0], -b[1]) + 0.4; o.position.set(b[0], h, -b[1]); o.rotation.y = yaw; o.scale.setScalar(sc); scene.add(o); LAYER.xe.push(o);
    o.traverse((m) => { if (m.isMesh) m.material = m.material.clone(); }); return o; };
  for (let i = 0; i < 14; i++) C04.do.push({ o: dat(ga, apY(0.08 + i * 0.065, (i % 2) * 22), yaw0 + Math.PI / 2 + 0.05 * (i % 3)), loai: 'A-37' });   // A-37 VNCH đỗ hai hàng
  C04.do.push({ o: dat(gc, apY(0.2, 75), yaw0 + Math.PI / 2), loai: 'C-130A' }, { o: dat(gc, apY(0.62, 75), yaw0 + Math.PI / 2), loai: 'C-130A' });
  for (const [px, py] of [[188, 316], [194, 322], [184, 322]]) C04.do.push({ o: dat(gu, SD(px, py), 0.6), loai: 'UH-1' });
  // trúng bom: A-37 hàng trước, theo thứ tự lượt bay
  const trung = [1, 3, 4, 6, 8, 9, 11, 14];
  // phi đội: 5 chiếc, bay vào từ hướng Đông Bắc (phía Phan Rang), bổ nhào qua dãy đỗ rồi vòng ra Tây Nam
  const tam = apY(0.5, 11), vao = [tam[0] + 1300, tam[1] + 1150], ra = [tam[0] + 700, tam[1] - 2300];   // V1.5: vào từ Đông Bắc, ra về phía Nam — cả đường bay nằm trong sa bàn (bán kính 6,8 km)
  C04.bay = [];
  for (let k = 0; k < 5; k++) { const o = ga.scene.clone(true); o.visible = false; scene.add(o); LAYER.xe.push(o); C04.bay.push({ o, k }); }
  const sprTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
  const sprite = (col, op) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sprTex, color: col, transparent: true, opacity: op, depthWrite: false })); sp.visible = false; scene.add(sp); return sp; };
  trung.forEach((i, n) => { const D = C04.do[i]; C04.no.push({ D, t0: 0, lua: sprite(0xffa040, 0.9), chay: [sprite(0xff7a20, 0.9), sprite(0xffb040, 0.8), sprite(0xff5a10, 0.85)],
    khoi: Array.from({ length: 9 }, (_, j) => Object.assign(sprite(0x2e2b29, 0.4), { k: j / 9 })) }); });   // anh Thắng 24/11: bom trúng thì có lửa cháy, khói bốc cao
  const T0 = STORY.scenes.find((c) => c.id === 'C04'), t0 = T0 ? T0.t0 : 40, BAY0 = MV.c04_bom ? MV.c04_bom - 6.2 : t0 + 9, BAY1 = BAY0 + 14;   // bom rơi đúng câu "những quả bom được thả xuống"
  C04.no.forEach((N, n) => { N.t0 = BAY0 + 6.2 + n * 0.55; });
  const CAT = MV.c04_catcanh || BAY0 - 11, vao2 = [vao[0] + 850, vao[1] + 750];                // vào từ hướng Đông Bắc (phía Phan Rang), ~220 m/s
  C04.camBay = () => { const V = C04.bay.filter((B) => B.o.visible); if (!V.length) return null; const c = V3(); V.forEach((B) => c.add(B.o.position)); c.divideScalar(V.length);
    const y = V[0].o.rotation.y, f = V3(Math.sin(y), 0, Math.cos(y)), r = V3(f.z, 0, -f.x);
    const L = V[0].o.position, k = clamp((T - (MV.c04_catcanh || 0)) / 9, 0, 1);              // anh Thắng V1.2: đầu đoạn cận một chiếc (thấy rõ kiểu A-37), sau lùi ra thấy cả biên đội
    const near = [L.clone().addScaledVector(f, -16).addScaledVector(r, 9).add(V3(0, 3.5, 0)), L.clone().addScaledVector(f, 6)], far = [c.clone().addScaledVector(f, -95).addScaledVector(r, 55).add(V3(0, 16, 0)), c.clone().addScaledVector(f, 220).add(V3(0, -30, 0))];
    const e = k < 0.6 ? 0 : sstep(0.6, 1, k); return [near[0].lerp(far[0], e), near[1].lerp(far[1], e), 50]; };
  // ghim tên khí tài (anh Thắng 24/11: để người xem học các loại vũ khí của hai bên)
  GHIM_SAU.push(() => { const gx = (ten, get, dy, xa = 900) => { const L = addLabel(ten, 0, 0, 'hero ly', { grp: 'hero', maxDist: xa }); L.dyn = get; L.dy = dy; };
    gx('Cường kích A-37 · Phi đội Quyết Thắng (ta, máy bay thu được)', () => (C04.bay[0].o.visible ? C04.bay[0].o.position : null), 6, 2500);
    const loai = { 'A-37': 'Cường kích A-37 (không quân VNCH)', 'C-130A': 'Vận tải C-130A (không quân VNCH)', 'UH-1': 'Trực thăng UH-1 (không quân VNCH)' }, da = {};
    for (const D of C04.do) { const k = D.loai + (D.loai === 'A-37' ? Math.floor(C04.do.indexOf(D) / 5) : ''); if (da[k]) continue; da[k] = 1;   // mỗi loại một ghim (A-37 ba ghim theo dãy)
      gx(loai[D.loai] || D.loai, () => (D.o.visible ? D.o.position : null), D.loai === 'C-130A' ? 13 : D.loai === 'UH-1' ? 6 : 5, 3500); } });
  C04.tam = tam; C04.h = hG(tam[0], -tam[1]); C04.t0 = t0; C04.t1 = T0 ? T0.t1 : 75; C04.apY = apY; C04.sprite = sprite;
  C04.cap = (t, dt) => {
    const on = t >= C04.t0 - 0.5 && t < C04.t1 + 0.5;
    for (const B of C04.bay) {
      const u = (t - BAY0 - B.k * 0.45) / (BAY1 - BAY0), tr = (t - CAT) / (BAY0 + B.k * 0.45 - CAT);
      if (on && u <= 0 && tr > 0 && tr <= 1) {                                          // từ câu "cất cánh": cả biên đội bay về Sài Gòn (anh Thắng 24/11), máy quay bám theo
        const lech = [(B.k - 2) * 45, -(B.k) * 25], x = vao2[0] + (vao[0] - vao2[0]) * tr + lech[0], yb = vao2[1] + (vao[1] - vao2[1]) * tr + lech[1];
        B.o.visible = true; B.o.position.set(x, C04.h + 820 - 170 * tr + Math.sin(t * 1.3 + B.k) * 3, -yb); B.o.rotation.set(0.04, Math.atan2(vao[0] - vao2[0], -(vao[1] - vao2[1])), Math.sin(t * 0.9 + B.k) * 0.04, 'YXZ'); continue; }
      const vis = on && u > 0 && u < 1; B.o.visible = vis; if (!vis) continue;
      const lech = [(B.k - 2) * 45, -(B.k) * 25], uu = u < 0.5 ? u * 2 : (u - 0.5) * 2;
      const A = u < 0.5 ? vao : tam, Bp = u < 0.5 ? tam : ra, y = u < 0.5 ? 650 - 470 * uu : 180 + 520 * uu * uu;
      const x = A[0] + (Bp[0] - A[0]) * uu + lech[0], yb = A[1] + (Bp[1] - A[1]) * uu + lech[1];
      B.o.position.set(x, y + C04.h, -yb); B.o.rotation.set(u < 0.5 ? 0.25 : -0.3, Math.atan2(Bp[0] - A[0], -(Bp[1] - A[1])), 0, 'YXZ');   // mũi máy bay +z three
    }
    for (const N of C04.no) {
      const a = t - N.t0, p = N.D.o.position, chay = a > 0 && t >= C04.t0 - 0.5;
      N.D.o.traverse((m) => { if (m.isMesh) m.material.color.setScalar(chay ? 0.25 : 1); });
      N.lua.visible = chay && a < 1.6; if (N.lua.visible) { N.lua.position.set(p.x, p.y + 3 + a * 6, p.z); N.lua.scale.setScalar(6 + a * 22); N.lua.material.opacity = 0.95 * (1 - a / 1.6); }
      const khoi = chay && t < C04.t1 + 0.5;                                              // 28/4: khói lửa; các cảnh sau (30/4) chỉ còn xác cháy đen
      N.chay.forEach((F, j) => { F.visible = khoi && a > 0.6; if (!F.visible) return; const f = Math.sin(U.time.value * (11 + j * 3) + j * 2) * 0.5 + 0.5;
        F.position.set(p.x + (j - 1) * 2.2, p.y + 1.6 + f * 1.5 + j * 0.6, p.z + (j % 2) * 1.5); F.scale.setScalar(4.5 + f * 3 + j); F.material.opacity = 0.75 + f * 0.2; });
      for (const K of N.khoi) { K.visible = khoi; if (!khoi) continue; const v = (K.k + U.time.value * 0.05) % 1; K.position.set(p.x + v * 16, p.y + 3 + v * 110, p.z - v * 9); K.scale.setScalar(6 + v * 40); K.material.opacity = 0.5 * (1 - v) * Math.min(1, a / 2); }
    }
  };
}
// ------------------------------------------------------------------ C07 · TÂN SƠN NHẤT 30/4 (S27, S1): 5h30 Sư đoàn 10 cùng hai đại đội xe tăng Trung đoàn 273
// tiến công sân bay; 9h45 Trung đoàn 24 tiếp tục tiến công; 11h30 làm chủ sân bay. Đội hình xe (xe bọc thép K-63, xe tải cắm cờ Mặt trận) và
// đường đi trên sân bay, các điểm nổ: MINH HOẠ (chưa có mẫu xe tăng không số hiệu → không đặt xe tăng ở cảnh này).
const C07 = {}, C89 = {};
if ((HCM && TANG === 'noi-do') && C04.apY && MV.c07_tc) {
  const A = C04.apY, P = [A(-0.05, 125), A(0.08, 105), A(0.2, 82), A(0.3, 55)], fD = tDinh;   // V1.5: đường đi nằm trong sa bàn (khu đỗ ở sát mép), xe chạy ~8 m/s   // đường ngắn lại để xe chạy chậm như thật (anh Thắng 24/11)
  const [gk, gt] = await Promise.all([glbLoad('data/xe/xe-boc-thep-k63.glb'), glbLoad('data/xe/xe-tai.glb')]).catch(() => [null, null]);
  C07.xe = [];
  if (gk && gt) for (let k = 0; k < 4; k++) {
    const D = duong(P), L = D.L, f0 = fD(MV.c07_tc + k * 1.5), f1 = fD(MV.c07_chu - 6 + k * 1.5);
    const X = await xeTao(k % 2 ? 'data/xe/xe-tai.glb' : 'data/xe/xe-boc-thep-k63.glb', { duong: P, lich: [[-1e4, 0], [f0, 0], [f1, L - 30 - k * 28], [1e4, L - 30 - k * 28]], hien: (t) => t >= f0 - 2, ten: k % 2 ? 'Xe tải (minh hoạ)' : 'Xe bọc thép K-63 (minh hoạ)' });
    if (XEX.coXe) XEX.coXe(X.obj, 2.2, 1.1); LAYER.xe.push(X.obj); X.loai = k % 2 ? 'tai' : 'k63'; C07.xe.push(X); }
  DAM.push((t) => { for (const X of C07.xe) if (X.obj.visible && ganMay(X.obj.position.x, X.obj.position.z, 700)) linhTrenXe(X.obj, X.loai, t, 1, 3); });   // bộ binh trên xe (Sư đoàn 10)
  // XE TĂNG TRUNG ĐOÀN 273 dẫn đầu (S27: Sư đoàn 10 cùng hai đại đội xe tăng Trung đoàn 273 tiến công sân bay; mẫu T-54 = xe 390 ẩn số hiệu), bắn cháy máy bay trên
  // khu đỗ, bộ binh chạy theo xe vừa chạy vừa bắn (anh Thắng 24/11, mốc 8:11). Số xe, máy bay trúng đạn, thứ tự phát bắn: MINH HOẠ.
  C07.tang = []; GHIM_SAU.push(() => { const L = addLabel('Xe tăng T-54 · Trung đoàn 273', 0, 0, 'hero ly', { grp: 'hero', maxDist: 600 }); L.dyn = () => (C07.tang[0] && C07.tang[0].obj.visible ? C07.tang[0].obj.position : null); L.dy = 4.2; });
  { const PT = [...P, A(0.62, 35)], DT = duong(PT), LT = DT.L;
    for (let j = 0; j < 2; j++) { const f0 = fD(MV.c07_tc - 3 + j * 1.2), f1 = fD(MV.c07_chu - 7 + j * 1.2);
      const X = await xeTao('data/xe/xe-tang-390.glb', { duong: PT, lich: [[-1e4, 0], [f0, 0], [f1, LT - 6 - j * 24], [1e4, LT - 6 - j * 24]], hien: (t) => t >= f0 - 2, lech: j ? 4 : -2, ten: 'Xe tăng T-54' });
      X.obj.traverse((m) => { if (/^so-hieu/.test(m.name)) m.visible = false; }); if (XEX.coXe) XEX.coXe(X.obj, 2.2, 1.1); LAYER.xe.push(X.obj); C07.tang.push(X); }
    const nong = (X) => () => { const o = X.obj; if (!o.visible) return null; const y = o.rotation.y; return V3(o.position.x + Math.sin(y) * 5, o.position.y + 2.2, o.position.z + Math.cos(y) * 5); };
    C07.chay = [];
    [[0, 5, 0], [2, 9, 1], [15, 13, 0], [5, 17.5, 1], [7, 22, 0], [10, 26, 1]].forEach(([i, dt, j]) => { const D = C04.do[i]; if (!D) return;
      const tu = MV.c07_tc + dt; banTao(tu, nong(C07.tang[j]), () => V3(D.o.position.x, D.o.position.y + 1.5, D.o.position.z), { voice: true });
      C07.chay.push({ D, tu: tu + 0.4, lua: [C04.sprite(0xff7a20, 0.9), C04.sprite(0xffb040, 0.8)], khoi: Array.from({ length: 6 }, (_, k) => Object.assign(C04.sprite(0x2e2b29, 0.4), { k: k / 6 })) }); });
    // bộ binh Sư đoàn 10 bám sau xe tăng: chạy theo, khi xe dừng thì quỳ / đứng bắn
    // bộ binh chạy theo sau xe (4 m/s = nhịp bước 'chay'; xe tăng nhanh hơn nên bộ binh tụt dần phía sau, tới nơi thì quỳ, đứng bắn)
    DAM.push((t, tv) => { for (const [j, X] of C07.tang.entries()) { const t0 = MV.c07_tc - 1 + j * 1.2, dd = DT.L - 30 - j * 24;
      for (let i = 0; i < 9; i++) { const d = Math.min(dd - 6 - Math.floor(i / 2) * 4.5, Math.max(0, (tv - t0 - i * 0.25) * 4.0)), p = diemTren(DT, d), toi = d >= dd - 6 - Math.floor(i / 2) * 4.5 - 0.01;
        if (tv < t0 || !ganMay(p.x, p.z, 500)) continue; const l = (i % 2 ? 1 : -1) * (3.5 + (i % 3) * 2.2) + (j ? 4 : -2), x = p.x + Math.cos(p.yaw) * l, z = p.z - Math.sin(p.yaw) * l;
        dongDat('qgp', toi ? (i % 3 ? 'ban' : 'quy') : (i % 4 === 3 ? 'xung' : 'chay'), tv, (i * 0.31 + j * 0.5) % 1, x, hG(x, z), z, p.yaw, 1, i + j * 9); } } }); }
  C07.no = Array.from({ length: 6 }, (_, k) => ({ sp: C04.sprite(0xff9a4a, 0.9), p: A(-0.6 + k * 0.28, 20 + (k % 3) * 35), ph: k * 0.43 }));
  C07.cap = (t) => { const on = t > MV.c07_tc && t < MV.c07_chu;
    for (const N of C07.no) { const u = ((t - MV.c07_tc + N.ph * 2.4) / 2.4) % 1, v = on && u < 0.45; N.sp.visible = v;
      if (v) { const h = hG(N.p[0], -N.p[1]); N.sp.position.set(N.p[0], h + 6 + u * 30, -N.p[1]); N.sp.scale.setScalar(14 + u * 70); N.sp.material.opacity = 0.9 * (1 - u / 0.45); } }
    for (const C of C07.chay) { const a = t - C.tu, chay = a > 0, p = C.D.o.position; if (C.da !== chay) { C.da = chay; C.D.o.traverse((m) => { if (m.isMesh) m.material.color.setScalar(chay ? 0.25 : 1); }); }   // máy bay trúng đạn cháy đen
      const lua = chay && t < MV.c07_chu + 30; C.lua.forEach((F, j) => { F.visible = lua; if (!lua) return; const f = Math.sin(U.time.value * (12 + j * 4) + j) * 0.5 + 0.5; F.position.set(p.x + (j - 0.5) * 3, p.y + 2 + f * 2, p.z); F.scale.setScalar(6 + f * 4 + j * 2); });
      for (const K of C.khoi) { K.visible = lua; if (!lua) continue; const v = (K.k + U.time.value * 0.05) % 1; K.position.set(p.x + v * 14, p.y + 3 + v * 90, p.z - v * 8); K.scale.setScalar(6 + v * 34); K.material.opacity = 0.5 * (1 - v) * Math.min(1, a / 2); } } };
}
//@@ s23
const ARROW_N = 1;
function updateSmoke() {}
//@@ s24
//@@ s25
const FIRE_N = 1;
//@@ s26
//@@ s27
//@@ s28
//@@ s29
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// ------------------------------------------------------------------ 5 hướng tiến công (PHÁC THẢO theo bản đồ Quyết tâm, S3 — chốt ở GĐ5)
const HUONG = HCM && TANG === 'chien-dich' ? [
  ['Hướng Bắc · Quân đoàn 1', [[11.16, 106.60], [10.98, 106.67], [10.86, 106.68], [10.80, 106.665]]],
  ['Hướng Tây Bắc · Quân đoàn 3', [[11.00, 106.47], [10.92, 106.55], [10.86, 106.62], [10.82, 106.655]]],
  ['Hướng Đông · Quân đoàn 4', [[10.96, 107.02], [10.94, 106.86], [10.85, 106.76], [10.78, 106.71]]],
  ['Hướng Đông Nam · Quân đoàn 2', [[10.76, 107.00], [10.78, 106.86], [10.80, 106.75], [10.78, 106.70]]],
  ['Hướng Tây – Tây Nam · Đoàn 232', [[10.66, 106.43], [10.72, 106.55], [10.77, 106.63], [10.775, 106.685]]],
] : [];
const MUITEN = HUONG.map(([ten, pts], k) => ({ ten, m: muiTen(pts.map(([la, lo]) => LL(la, lo, 900)), 0xd2442b, 420), k }));   // có đầu nhọn chỉ hướng đến
for (const M of MUITEN) muiTenDat(M.m, false);
//@@ s30
const FOGK = 3180 / R;          // sương theo cỡ sa bàn (bảng màu trời gốc làm cho vòng 3,18 km)
const SKY = {
  'Sáng trong': { top: '#3f78b0', hor: '#c7d8e0', low: '#8d9a8a', ground: '#77765a', fog: 0.00003, el: 32, az: 135, sun: '#fff1d8', si: 2.6, hs: '#bcd3e6', hg: '#5f5a44', hi: 0.9, cover: 0.3, cc: '#ffffff', cs: '#a3b0bd', exp: 0.92, size: 900, glow: 1 },
  'Ngày nhiều mây': { top: '#56789a', hor: '#c3c9c6', low: '#7d8072', ground: '#6f6d55', fog: 0.00004, el: 38, az: 170, sun: '#fff4e4', si: 2.0, hs: '#b9c6cf', hg: '#575343', hi: 1.0, cover: 0.58, cc: '#f2f1ec', cs: '#7f8892', exp: 0.95, size: 800, glow: 0.8 },
  'Trưa nắng': { top: '#3a70a8', hor: '#d2dbe0', low: '#8d9a8a', ground: '#7a7858', fog: 0.000028, el: 70, az: 160, sun: '#fff6e8', si: 2.8, hs: '#c4d6e6', hg: '#5f5a44', hi: 1.0, cover: 0.25, cc: '#ffffff', cs: '#a8b4c0', exp: 0.9, size: 900, glow: 0.9 },
};
const SKYKEYS = [[0, 'Ngày nhiều mây'], [MV.c04_catcanh || 40, 'Sáng trong'], [(MV.c11_toi || 80) - 4, 'Trưa nắng']];   // 28/4 chiều · sáng 29–30/4 · trưa 30/4
//@@ s31
function applySky(t, forced) {
  let A, B, u;
  if (forced) { A = B = SKY[forced]; u = 0; }
  else {
    let i = 0; while (i < SKYKEYS.length - 1 && t >= SKYKEYS[i + 1][0]) i++;
    A = SKY[SKYKEYS[i][1]];
    const dd = SKYKEYS[i][2] !== undefined ? SKYKEYS[i][2] : 7; if (i > 0 && t - SKYKEYS[i][0] < dd) { B = A; A = SKY[SKYKEYS[i - 1][1]]; u = sstep(0, dd, t - SKYKEYS[i][0]); }
    else { B = A; u = 0; }
  }
  mixHex(A.top, B.top, u, U.top.value); mixHex(A.hor, B.hor, u, U.hor.value); mixHex(A.low, B.low, u, U.low.value);
  mixHex(A.ground, B.ground, u, U.ground.value); mixHex(A.cc, B.cc, u, U.cloudCol.value); mixHex(A.cs, B.cs, u, U.cloudShade.value);
  mixHex(A.sun, B.sun, u, sun.color); U.sunCol.value.copy(sun.color).multiplyScalar(lerp(A.si, B.si, u) * 0.5);
  sun.intensity = lerp(A.si, B.si, u);
  mixHex(A.hs, B.hs, u, hemi.color); mixHex(A.hg, B.hg, u, hemi.groundColor); hemi.intensity = lerp(A.hi, B.hi, u) * 1.35; amb.color.copy(hemi.color);
  U.cover.value = lerp(A.cover, B.cover, u); U.sunSize.value = lerp(A.size, B.size, u); U.glow.value = lerp(A.glow, B.glow, u);
  const el = THREE.MathUtils.degToRad(lerp(A.el, B.el, u)), az = THREE.MathUtils.degToRad(lerp(A.az, B.az, u));
  U.sunDir.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
  sun.position.copy(U.sunDir.value).multiplyScalar(5000); sun.target.position.set(0, 0, 0);
  scene.fog.color.copy(U.hor.value); scene.fog.density = lerp(A.fog, B.fog, u) * FOGK;
  renderer.toneMappingExposure = lerp(A.exp, B.exp, u);
  U.light.value = 0.45 + 0.55 * Math.min(1, sun.intensity / 2.2) * 0.8 + hemi.intensity * 0.12;
  U.deep.value.copy(U.hor.value).multiplyScalar(0.25).lerp(new THREE.Color(0x2e3a3c), 0.6);
  U.shallow.value.copy(U.hor.value).multiplyScalar(0.45).lerp(new THREE.Color(0x5a6a5a), 0.55);
}
//@@ s32
let tideNow = 0.3;
//@@ s33
//@@ s34
// ------------------------------------------------------------------ góc máy theo cảnh (bản thử)
const SG = LL(MOC.ancuong2[0], MOC.ancuong2[1], 0);
const xeCam = (X, back, up, ahead, fov = 40) => (u) => {
  if (!X || !X.obj.visible) { const c = LL(MOC.dinh[0], MOC.dinh[1], 0); return [c.clone().add(V3(260, 160, 260)), c, 40]; }
  const p = X.obj.position, y = X.obj.rotation.y, f = V3(Math.sin(y), 0, Math.cos(y));
  return [p.clone().addScaledVector(f, -back).add(V3(0, up, 0)), p.clone().addScaledVector(f, ahead).add(V3(0, 2, 0)), fov];
};
// GĐ3: máy quay TẠM cho mọi cú máy của tầng đang mở — xoay quanh mốc chính của hồi, xa gần theo cỡ cảnh trong kịch bản camera
// (đại toàn / toàn / trung / cận). Chỉnh tay từng cú máy, máy bám xe, máy qua vai ở GĐ4 (KHUNG_SA_BAN §10 B: máy luôn trong vòng R, trên mặt đất).
const MOC_HOI = { C01: 'bai', C02: 'chulai', C03: 'ancuong2', C04: 'chulai', C05: 'bienvt', C06: 'bai', C07: 'locan', C08: 'ngochuong', C09: 'ancuong1', C10: 'loctu', C11: 'ancuong2', C12: 'namyen', C13: 'loctu', C14: 'bai' };
const CO = { 'Đại toàn': [0.85, 0.55], 'Toàn': [0.32, 0.2], 'Trung': [0.11, 0.06], 'Cận': [0.04, 0.018] };
const SHOTS = {};
for (const sc of STORY.scenes) { if ((sc.tang || 'van-tuong') !== TANG) continue;
  const k = MOC_HOI[sc.id], m = k && MOC[k] ? LL(MOC[k][0], MOC[k][1], 0) : V3(0, 0, 0);
  if (Math.hypot(m.x, m.z) > R * 0.9) m.set(0, 0, 0);
  m.y = hG(m.x, m.z);
  sc.shots.forEach((sh, i) => { const [rr, hh] = CO[sh.size] || CO['Toàn'], a0 = 2.4 + i * 0.9;
    const r = Math.min(R * rr, R * 0.9), h = R * hh + (sh.size === 'Cận' ? 30 : 0);
    SHOTS[sh.id] = orbit(m, r, h, a0, a0 + 0.45, 45); });
}
//@@ s35
function sceneAt(t) { for (const s of STORY.scenes) if (t >= s.t0 && t < s.t1) return s; return STORY.scenes[STORY.scenes.length - 1]; }
//@@ s36
const SECTION_SHOTS_X = new Set();
const CARDS = [];
const LABEL_SHOTS = {};
//@@ s37
//@@ s38
// mốc: thị xã, thị trấn (tên năm 1975, terrain/meta.json) + mốc nội đô
const ANCH = [
  ...Object.entries(MOC).filter(([k, [la, lo]]) => Math.hypot(LLx(la, lo), LLz(la, lo)) < R * 0.96 && (TANG === 'vung' ? MOC_MB.has(k) : !['chulai', 'baichulai', 'dungquat', 'bienvt'].includes(k)))
    .map(([k, [la, lo, ten]]) => [k, ten, LLx(la, lo), LLz(la, lo), 'Mốc (toạ độ OSM hoặc theo nguồn trong sources.json; "ước lượng" là chưa chốt)', MOC_LON.has(k)]),
  ...(false ? META.places.filter((p) => p[0] === 'city').map(([typ, ten, x, y], k) => ['p' + k, ten, x, -y, 'Thị xã (tên hiện nay)', false]) : []),
];
//@@ s39
{ const st = document.createElement('style'); st.textContent = '.lbl.hero.dich b{border-color:#fff;background:rgba(60,59,110,.92);color:#fff}.lbl.hero.dich i{background:linear-gradient(#fff,transparent)}'; document.head.append(st); }
function addLabel(text, x, z, cls, opts = {}) {
  const el = document.createElement('div'); el.className = 'lbl ' + (cls || '') + (/hero/.test(cls || '') && /đối phương|VNCH|\(địch\)/i.test(text) ? ' dich' : '');   // V1.9: ghim khí tài đối phương nền xanh cờ Mỹ, chữ trắng
  const b = document.createElement('b'); b.textContent = text; const i = document.createElement('i'); el.append(b, i); $('labels').appendChild(el);
  const L = { el, b, x, z, cls, grp: opts.grp || 'anc', maxDist: opts.maxDist || Infinity, yFn: opts.yFn || null, show: opts.show || null };
  if (opts.onClick) b.addEventListener('click', (e) => { e.stopPropagation(); if (!dragging) opts.onClick(); });
  if (opts.drag) b.addEventListener('pointerdown', (e) => { if (uiMode === 'drag' && canWrite !== false) { e.preventDefault(); e.stopPropagation(); startDrag(opts.drag, e); } });
  labels.push(L); return L;
}
for (const [name, text, x, z, desc, big] of ANCH) {
  const A = { name, text, x0: x, z0: z, x, z, desc, big };
  A.label = addLabel(text, x, z, big ? 'big' : '', { grp: 'key', onClick: () => { showCard(name); flyTo(A.x, A.z, TANG === 'van-tuong' ? 1200 : 9000); }, drag: { kind: 'anchor', name } });
  anchors.set(name, A);
}
// TƯỚNG CHỈ HUY từng cánh quân (anh Thắng 24/11): nhandan.vn (QĐ1: Nguyễn Hòa – Hoàng Minh Thi; QĐ4: Hoàng Cầm – Hoàng Thế Thiện), sggp.org.vn (QĐ2: Nguyễn Hữu An –
// Lê Linh), baophapluat.vn (QĐ3: Vũ Lăng – Đặng Vũ Hiệp, khi thành lập 27/3/1975), vtcnews.vn (cánh Tây – Tây Nam do Trung tướng Lê Đức Anh, Phó Tư lệnh chiến dịch, chỉ huy)
const TUONG = ['Tư lệnh: Thiếu tướng Nguyễn Hòa · Chính ủy: Thiếu tướng Hoàng Minh Thi', 'Tư lệnh: Thiếu tướng Vũ Lăng · Chính ủy: Đại tá Đặng Vũ Hiệp',
  'Tư lệnh: Thiếu tướng Hoàng Cầm · Chính ủy: Thiếu tướng Hoàng Thế Thiện', 'Tư lệnh: Thiếu tướng Nguyễn Hữu An · Chính ủy: Thiếu tướng Lê Linh', 'Chỉ huy cánh quân: Trung tướng Lê Đức Anh (Phó Tư lệnh chiến dịch)'];
for (const M of MUITEN) { const p = HUONG[M.k][1][0]; const L = addLabel(M.ten, LLx(p[0], p[1]), LLz(p[0], p[1]), 'hero tong', { grp: 'muiten', yFn: () => 2500, show: () => M.m.visible });
  if (TUONG[M.k]) addLabel(TUONG[M.k], LLx(p[0], p[1]), LLz(p[0], p[1]), 'vil tuong', { grp: 'muiten', yFn: () => 1350, show: () => M.m.visible }); }
if (MUITEN.length) addLabel('Bộ Tư lệnh chiến dịch: Đại tướng Văn Tiến Dũng (Tư lệnh) · Phạm Hùng (Chính ủy)', SG.x, SG.z, 'hero', { grp: 'muiten', yFn: () => 4200, show: () => MUITEN.some((M) => M.m.visible) });   // nhandan.vn, vietnamnet.vn
// ------------------------------------------------------------------ C05 · PHÁ TUYẾN NGOÀI (29/4/1975) — tầng chiến dịch
// 5h30 29/4 pháo bắn chuẩn bị vào căn cứ Đồng Dù (Sư đoàn 25 VNCH); 10h30 Sư đoàn 320A (Quân đoàn 3) cắm cờ trên sở chỉ huy sư đoàn;
// 23h Quân đoàn 3 nhận nhiệm vụ đánh Bộ Tổng tham mưu (S5). Lữ đoàn đặc công – biệt động 316 đánh chiếm, giữ cầu Rạch Chiếc 27–30/4 (S19, S40).
// Toạ độ: căn cứ Đồng Dù 10,9875 B · 106,5125 Đ (S41, Wikipedia "Củ Chi Base Camp"); cầu Rạch Chiếc 10,8133 B · 106,7569 Đ (S42).
// Vị trí trận địa pháo, đường bay đạn là MINH HOẠ.
const C05 = {}, C01 = {}, C03 = {}, C06 = {}, KT = { cot: [], td: [], don: {} };
if (HCM && TANG === 'chien-dich') {
  const sc = STORY.scenes.find((c) => c.id === 'C05'); C05.t0 = sc ? sc.t0 : 1e9; C05.t1 = sc ? sc.t1 : 1e9; const T0 = C05.t0;
  const DD = [10.9875, 106.5125], RC = [10.8133, 106.7569], BT = [10.80326, 106.67153];
  const dd = LL(DD[0], DD[1]), rc = LL(RC[0], RC[1]); dd.y = hG(dd.x, dd.z); rc.y = hG(rc.x, rc.z); C05.dd = dd; C05.rc = rc;
  const tex = (src) => { const t = new THREE.TextureLoader().load(src); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const coTx = tex('data/co-mtdtgp.png');
  const ghim = (p, h, w) => {                                                            // cờ ghim trên sa bàn (kiểu sa bàn thật): cán + lá cờ bay
    const g = new THREE.Group(), can = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.035, w * 0.035, h, 6).translate(0, h / 2, 0), new THREE.MeshLambertMaterial({ color: 0x3a2c1c }));
    const m = new THREE.MeshLambertMaterial({ map: coTx, side: THREE.DoubleSide }); m.onBeforeCompile = (sh) => { sh.uniforms.uT = U.time;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z += sin(uv.x * 5.0 - uT * 3.0) * 0.08 * ' + w.toFixed(1) + ' * uv.x;'); };
    const la = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.66, 10, 2).translate(w / 2, h - w * 0.33, 0), m);
    g.add(can, la); g.position.copy(p); g.scale.setScalar(0.001); g.visible = false; scene.add(g); return g; };
  C05.coDD = ghim(dd, 2600, 1500); C05.coRC = ghim(rc, 2200, 1300);
  const vongMat = new THREE.MeshBasicMaterial({ color: 0xffd36a, transparent: true, opacity: 0.8, depthWrite: false, depthTest: false, side: THREE.DoubleSide });   // không bị núi che (anh Thắng 24/11)
  const vong = (p) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 64).rotateX(-Math.PI / 2), vongMat.clone()); m.position.copy(p).y += 450; m.renderOrder = 6; m.visible = false; scene.add(m); return m; };
  C05.vDD = vong(dd); C05.vRC = vong(rc);
  // pháo bắn chuẩn bị: 6 trận địa minh hoạ ở phía Bắc – Tây Bắc căn cứ, đạn bay theo đường cong
  const sprTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
  const spr = (col, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sprTex, color: col, transparent: true, depthWrite: false })); sp.scale.setScalar(s); sp.visible = false; scene.add(sp); return sp; };
  const phaoTao = (p, huong, n = 6) => Array.from({ length: n }, (_, k) => {               // trận địa pháo MINH HOẠ quanh hướng `huong` (rad, 0 = Bắc), bắn vào p
    const a = huong - 0.45 + k * 0.9 / (n - 1), r = 9000 + (k % 3) * 1800, src = V3(p.x + Math.sin(a) * r, 0, p.z - Math.cos(a) * r); src.y = hG(src.x, src.z);
    const dich = V3(p.x + (k - n / 2) * 500, p.y, p.z + ((k * 37) % 5 - 2) * 400);
    return { src, dich, dan: spr(0xffe0a0, 700), no: spr(0xff8a3a, 2600), ph: k * 0.37 }; });
  const phaoCap = (L, on, u0, u1, u) => { for (const P of L) {                             // đạn bay theo đường cong, nổ ở đích
    const ph = ((u - u0 + P.ph) / 2.4) % 1, ban = on && u > u0 && u < u1;
    P.dan.visible = ban && ph < 0.8; P.no.visible = ban && ph >= 0.8;
    if (P.dan.visible) { const k = ph / 0.8; P.dan.position.lerpVectors(P.src, P.dich, k).y += Math.sin(Math.PI * k) * 4500; }
    if (P.no.visible) { const k = (ph - 0.8) / 0.2; P.no.position.copy(P.dich).y += 600; P.no.scale.setScalar(1500 + k * 3000); P.no.material.opacity = 1 - k; } } };
  C05.phao = phaoTao(dd, -0.4);
  C05.ten = [addLabel('Căn cứ Đồng Dù (Sư đoàn 25)', dd.x, dd.z, 'hero', { grp: 'muiten', yFn: () => 3600, show: () => C05.vDD.visible }),
             addLabel('Cầu Rạch Chiếc — đặc công 316 giữ cầu', rc.x, rc.z, 'hero', { grp: 'muiten', yFn: () => 3200, show: () => C05.vRC.visible })];
  // ---- C01 · Cánh cửa phía Đông: Xuân Lộc 9–21/4 (S21). Toạ độ thị xã theo terrain/meta.json (OSM). Mũi tên theo đường số 1 về Biên Hòa: MINH HOẠ ý "cửa mở".
  const noi = (ten) => { const q = META.places.find((p) => p[1].startsWith(ten)); const v = V3(q[2], 0, -q[3]); v.y = hG(v.x, v.z); return v; };
  { const sc1 = STORY.scenes.find((c) => c.id === 'C01'); C01.t0 = sc1 ? sc1.t0 : 1e9; C01.t1 = sc1 ? sc1.t1 : 1e9;
    C01.xl = noi('Xuân Lộc'); C01.v = vong(C01.xl); C01.phao = phaoTao(C01.xl, 0.3, 5);
    C01.ten = addLabel('Xuân Lộc — trận đánh 9–21/4', C01.xl.x, C01.xl.z, 'hero', { grp: 'muiten', yFn: () => 3600, show: () => C01.v.visible });
    const dg = noi('Dầu Giây'), bh = noi('Biên Hòa');
    C01.mt = muiTen([C01.xl, dg, bh].map((v) => V3(v.x, 900, v.z)), 0xd2442b, 420); muiTenDat(C01.mt, false);
    C01.cap = (t) => { const on = t >= C01.t0 - 0.5 && t < C01.t1 + 0.5, u = t - C01.t0;
      C01.v.visible = on; if (on) { const k = (u * 0.5) % 1; C01.v.scale.setScalar(2500 + k * 4000); C01.v.material.opacity = 0.8 * (1 - k); }
      phaoCap(C01.phao, on, MV.c01_phao0 - C01.t0, MV.c01_phao1 - C01.t0, u); muiTenDat(C01.mt, on && t >= MV.c01_mt, sstep(MV.c01_mt, MV.c01_mt + 9, t)); }; }
  // ---- C03 · Nổ súng mở màn 17h 26/4 (S2, S26): pháo binh Quân đoàn 2 nổ súng hướng Đông, Đông Nam, chi viện đánh Nước Trong, Long Thành (S39).
  { const sc3 = STORY.scenes.find((c) => c.id === 'C03'); C03.t0 = sc3 ? sc3.t0 : 1e9; C03.t1 = sc3 ? sc3.t1 : 1e9;
    C03.lt = noi('Long Thành'); C03.v = vong(C03.lt); C03.phao = phaoTao(C03.lt, 1.3, 8);
    C03.ten = addLabel('Long Thành, Nước Trong — 17 giờ 26/4', C03.lt.x, C03.lt.z, 'hero', { grp: 'muiten', yFn: () => 3600, show: () => C03.v.visible });
    C03.cap = (t) => { const on = t >= C03.t0 - 0.5 && t < C03.t1 + 0.5, u = t - C03.t0;
      C03.v.visible = on; if (on) { const k = (u * 0.5) % 1; C03.v.scale.setScalar(2500 + k * 4000); C03.v.material.opacity = 0.8 * (1 - k); }
      phaoCap(C03.phao, on, MV.c03_phao0 - C03.t0, MV.c03_phao1 - C03.t0, u); }; }
  // ---- C06 · Rạng sáng 30/4 (S1, S19): năm cánh quân đồng loạt tổng công kích; 7h15 pháo cối bắn vào Tân Sơn Nhất và Bộ Tổng tham mưu;
  // 7h30 xe tăng đầu tiên của Lữ đoàn 203 qua cầu Rạch Chiếc. Trận địa cối, đường đạn, mũi tên qua cầu: MINH HOẠ.
  { const sc6 = STORY.scenes.find((c) => c.id === 'C06'); C06.t0 = sc6 ? sc6.t0 : 1e9; C06.t1 = sc6 ? sc6.t1 : 1e9;
    const tsn = LL(MOC.tsn[0], MOC.tsn[1]), btt = LL(BT[0], BT[1]); tsn.y = hG(tsn.x, tsn.z); btt.y = hG(btt.x, btt.z); C06.muc = V3((tsn.x + btt.x) / 2, 0, (tsn.z + btt.z) / 2);
    C06.phao = [...phaoTao(tsn, -0.9, 4), ...phaoTao(btt, -0.2, 4)]; C06.vT = vong(tsn); C06.vB = vong(btt);
    const cs = LL(MOC.causg[0], MOC.causg[1]);
    C06.mt = muiTen([rc, LL(10.807, 106.742), cs].map((v) => V3(v.x, 700, v.z)), 0xd2442b, 260); muiTenDat(C06.mt, false);
    C06.ten = [addLabel('7 giờ 30 · xe tăng Lữ đoàn 203 qua cầu', rc.x, rc.z, 'hero', { grp: 'muiten', yFn: () => 2600, show: () => C06.mt.visible }),
               addLabel('7 giờ 15 · pháo cối vào Tân Sơn Nhất, Bộ Tổng tham mưu', C06.muc.x, C06.muc.z, 'hero', { grp: 'muiten', yFn: () => 3200, show: () => C06.vT.visible })];
    C06.cap = (t) => { const on = t >= C06.t0 - 0.5 && t < C06.t1 + 0.5, u = t - C06.t0;
      C06.vT.visible = C06.vB.visible = on && t >= MV.c06_phao - 1 && t < MV.c06_rc + 2;
      for (const v of [C06.vT, C06.vB]) if (v.visible) { const k = (u * 0.5) % 1; v.scale.setScalar(1200 + k * 2000); v.material.opacity = 0.8 * (1 - k); }
      phaoCap(C06.phao, on, MV.c06_phao - C06.t0, MV.c06_rc + 3 - C06.t0, u);
      muiTenDat(C06.mt, on && t >= MV.c06_rc + 2, sstep(MV.c06_rc + 2, MV.c06_rc + 12, t)); }; }
  // ---- KHÍ TÀI MINH HOẠ TRÊN TẦNG CHIẾN DỊCH (anh Thắng 24/11): lời dẫn nói về đối phương → máy bay vòng cung quanh đồn lũy; nói về
  // Quân Giải phóng → máy lướt sát trên đầu đoàn quân đang tiến về Sài Gòn; nói về pháo → cận cảnh, trung cảnh trận địa pháo ta đang bắn.
  // Mẫu xe, pháo phóng to ×3 (kiểu quân cờ trên sa bàn) để thấy được ở tầm chiến dịch. Vị trí đồn, trận địa, đội hình đoàn xe: MINH HOẠ.
  { const KS = 3, tx = (src) => { const t = new THREE.TextureLoader().load(PU(src)); t.colorSpace = THREE.SRGBColorSpace; return t; }, txM = tx('data/co-mtdtgp.png'), txV = tx('data/co-vnch.png');
    const [gK, gT, gP, g41, g113, gTK] = await Promise.all(['data/xe/xe-boc-thep-k63.glb', 'data/xe/xe-tai.glb', 'data/phao/m-46-130mm.glb', 'data/xe/xe-tang-m41.glb', 'data/xe/xe-boc-thep-m113.glb', 'data/xe/xe-tang-390.glb'].map((f) => glbLoad(f).catch(() => null)));
    const coMat = (t) => { const m = new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }); m.onBeforeCompile = (sh) => { sh.uniforms.uT = U.time;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z += sin(uv.x * 6.0 - uT * 5.0) * 0.12 * uv.x * 6.0;'); }; return m; };
    const mMT = coMat(txM), mVN = coMat(txV), mCan = new THREE.MeshLambertMaterial({ color: 0x3a2c1c });
    const co = (cao, w, mat) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(w * 0.03, w * 0.03, cao, 5).translate(0, cao / 2, 0), mCan),
      new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.66, 8, 1).translate(w / 2, cao - w * 0.33, 0), mat)); return g; };
    const moi = (g, s = KS) => { const o = g.scene.clone(true); o.scale.setScalar(s); return o; };
    const huong = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);                              // mũi xe theo +z
    // ĐỒN LŨY ĐỐI PHƯƠNG (anh Thắng 24/11): thành vuông như thành trì — tường đất, hai cổng ra vào, bốn lô cốt góc, hàng rào dây thép gai, dãy nhà lính,
    // xe tăng M41, xe bọc thép M113, cờ ba sọc, lính đối phương trên tường và trong đồn. Trong lúc pháo ta bắn: nổ trong đồn; sau khi đồn mất (tDo): tường sụt,
    // nhà sập, xe cháy, lính tử trận, cờ Mặt trận trên cột cờ, bộ đội ta trong đồn. Kích thước (cạnh 360 m), bố trí: MINH HOẠ kiểu "quân cờ" trên sa bàn.
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c }), cua = (o) => { const M = []; o.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); M.push([m.material, m.material.color.clone()]); } }); return M; };
    const don = (p, tTC, tDo, chet = 0.35, quay = 0.3) => { const g = new THREE.Group(), S = 180, dat = mat(0x7b6040), bt = mat(0x5d6150), mai = mat(0x8d918a), soi = mat(0xa39272);
      const D = { g, tTC, tDo, chet, tuong: [], nha: [], xe: [], lua: [], no: [], A: [], B: [], hu: null };
      const hop = (w, h, d, m, x, y, z, ry = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.y = ry; g.add(b); return b; };
      hop(2 * S - 10, 1, 2 * S - 10, soi, 0, 0.4, 0);                                               // nền đồn
      for (const [sx, sz, ngang, cong] of [[0, S, 1, 1], [0, -S, 1, 1], [S, 0, 0, 0], [-S, 0, 0, 0]])  // tường đất từng đoạn 60 m; hai cạnh trước, sau chừa cổng 36 m
        for (let k = 0; k < 6; k++) { let a = -S + k * 60, b = a + 60; const doan = cong && a < 18 && b > -18 ? [[a, -18], [18, b]] : [[a, b]];
          for (const [a1, b1] of doan) { const m = (a1 + b1) / 2, L = b1 - a1; const w = hop(ngang ? L : 14, 7, ngang ? 14 : L, dat, ngang ? m : sx, 3.5, ngang ? sz : m); D.tuong.push(w);
            for (let j = 0; j < 2; j++) { const u = (j + 0.5) / 2, q = a1 + L * u, x = ngang ? q : sx, z = ngang ? sz : q; D.B.push([x, z, Math.atan2(ngang ? 0 : sx, ngang ? sz : 0), 7.2, 'tuong']); } } }
      for (const sz of [S, -S]) for (const sx of [-24, 24]) hop(12, 13, 16, bt, sx, 6.5, sz);      // tháp hai bên cổng
      for (const sx of [-S, S]) for (const sz of [-S, S]) { hop(20, 16, 20, bt, sx, 8, sz); hop(24, 2, 24, mai, sx, 17, sz); }   // lô cốt bốn góc
      for (const [w, d, x, z] of [[2 * S + 80, 1.6, 0, S + 40], [2 * S + 80, 1.6, 0, -S - 40], [1.6, 2 * S + 80, S + 40, 0], [1.6, 2 * S + 80, -S - 40, 0]]) hop(w, 2.4, d, mat(0x2b2b28), x, 1.2, z);   // rào thép gai
      for (const [x, z] of [[-95, -100], [95, -100], [-95, 15], [95, 15], [-95, 110]]) D.nha.push(hop(80, 9, 18, mai, x, 4.5, z));   // dãy nhà lính mái tôn
      const cv = co(70, 34, mVN); cv.position.set(0, 0, -40); g.add(cv); D.coV = cv; const cm = co(70, 34, mMT); cm.position.set(0, 0, -40); cm.visible = false; g.add(cm); D.coM = cm;
      [[g41, 40, 60, 0.5], [g41, -30, 90, 2.0], [g113, 60, -40, 3.6], [g113, -50, -50, 1.2], [g113, 20, 120, 0.2]].forEach(([gg, x, z, y]) => { if (!gg) return; const o = moi(gg); o.position.set(x, 1, z); o.rotation.y = y; g.add(o); D.xe.push({ o, mats: cua(o), ten: gg === g41 ? 'Xe tăng M41 (đối phương)' : 'Xe bọc thép M113 (đối phương)' }); });
      const r = rndS(Math.round(p.x) % 9999 + 7); for (let i = 0; i < 22; i++) D.B.push([(r() - 0.5) * 260, (r() - 0.5) * 260, r() * 6.28, 1, r() < 0.4 ? 'nup' : r() < 0.5 ? 'di' : 'dung']);
      for (let i = 0; i < 24; i++) D.A.push([(r() - 0.5) * 240, (r() - 0.5) * 240, r() * 6.28, 1, 'dung']);   // bộ đội ta trong đồn sau trận
      for (let i = 0; i < 7; i++) { D.lua.push(nhoe(0xff7a2a)); D.no.push(nhoe(0x58504a, false)); }
      g.position.set(p.x, hG(p.x, p.z), p.z); g.rotation.y = quay; scene.add(g); g.updateMatrixWorld(true);
      const W = (P) => { const v = g.localToWorld(V3(P[0], P[3], P[1])); return [v.x, v.y, v.z, P[2] + quay, P[4]]; };
      D.Bw = D.B.map(W); D.Aw = D.A.map(W); D.ph = D.B.map((_, i) => (i * 0.61) % 1);
      // V1.9 (anh Thắng: pháo ta bắn vào cứ điểm thì xe tăng, xe bọc thép, lính địch trong đồn phải chạy toán loạn, tháo chạy): mỗi người, mỗi xe có một
      // đường tháo chạy — chạy loạn trong đồn rồi ra cổng phía Sài Gòn, chạy xa ra ngoài. Lính trong đồn chạy ngay khi pháo bắt đầu, lính trên tường bắn trả
      // nửa đầu trận rồi mới bỏ chạy. Khi đồn mất: người bị trúng đạn nằm lại chỗ đang chạy, xe cháy tại chỗ. Đường chạy, thời điểm: MINH HOẠ.
      { const rf = rndS(Math.round(p.x * 7) % 9999 + 11), cg = [g.localToWorld(V3(0, 0, S)), g.localToWorld(V3(0, 0, -S))], gi = cg[0].distanceToSquared(SG) < cg[1].distanceToSquared(SG) ? 0 : 1;
        const CG = cg[gi], vin = g.localToWorld(V3(0, 0, gi ? -S + 30 : S - 30)), dir = V3(SG.x - CG.x, 0, SG.z - CG.z).normalize(), ng = V3(dir.z, 0, -dir.x);
        const tuyen = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z)); return { P, L }; };
        D.chayBo = D.Bw.map((B, i) => { const tuong = B[4] === 'tuong', q = g.localToWorld(V3((rf() - 0.5) * 260, 0, (rf() - 0.5) * 260)), xa = 300 + rf() * 420, ngang = (rf() - 0.5) * 360;
          const E = V3(CG.x + dir.x * xa + ng.x * ngang, 0, CG.z + dir.z * xa + ng.z * ngang);
          return { ts: tuong ? tTC + (tDo - tTC) * 0.45 + rf() * 5 : tTC + 0.3 + rf() * 2.5, T: tuyen(tuong ? [V3(B[0], 0, B[2]), vin, CG, E] : [V3(B[0], 0, B[2]), q, vin, CG, E]) }; });
        D.chayXe = D.xe.map((X, i) => { const w = g.localToWorld(X.o.position.clone()), xa = 650 + rf() * 400, ngang = (i - 2) * 140 + (rf() - 0.5) * 80, E = V3(CG.x + dir.x * xa + ng.x * ngang, 0, CG.z + dir.z * xa + ng.z * ngang);
          return { ts: tTC + 1 + i * 1.6, p0: X.o.position.clone(), y0: X.o.rotation.y, T: tuyen([w, g.localToWorld(V3((rf() - 0.5) * 200, 0, (rf() - 0.5) * 200)), vin, CG, V3(CG.x + dir.x * 120, 0, CG.z + dir.z * 120), E]) }; });   // vòng loạn trong đồn rồi mới ra cổng
        D.diem = (T, s) => { const L = T.L; s = Math.min(Math.max(0, s), L[L.length - 1] - 0.01); let k = 1; while (k < L.length - 1 && L[k] < s) k++;
          const A = T.P[k - 1], B = T.P[k], u = (s - L[k - 1]) / Math.max(1e-6, L[k] - L[k - 1]); return [A.x + (B.x - A.x) * u, A.z + (B.z - A.z) * u, Math.atan2(B.x - A.x, B.z - A.z), s >= L[L.length - 1] - 0.02]; }; }
      D.hong = D.tuong.filter((_, i) => (i * 7) % 5 < 2);                                         // các đoạn tường bị phá
      D.cap = (t) => { const hu = t >= tDo; if (hu !== D.hu) { D.hu = hu;
          for (const w of D.hong) { w.position.y = hu ? 1.2 : 3.5; w.rotation.z = hu ? 0.22 : 0; w.scale.y = hu ? 0.45 : 1; }
          for (const n of D.nha) { n.scale.y = hu ? 0.3 : 1; n.position.y = hu ? 1.4 : 4.5; n.material = hu ? mat(0x3a3532) : mai; }
          for (const X of D.xe) if (X.mats) for (const [m, c0] of X.mats) m.color.copy(c0).multiplyScalar(hu ? 0.28 : 1);
          D.coV.visible = !hu; D.coM.visible = hu; }
        const danh = t >= tTC && t < tDo, chay = hu && t < tDo + 40;
        D.lua.forEach((s, i) => { const P = i < D.xe.length ? D.xe[i].o.position : D.nha[i % D.nha.length].position, w = g.localToWorld(V3(P.x, 2, P.z));
          if (danh) { const u = (t * 0.55 + i * 0.37) % 1; s.visible = u < 0.4; if (s.visible) { const q = g.localToWorld(V3(((i * 53) % 300) - 150, 2, ((i * 97) % 300) - 150)); s.position.set(q.x, q.y + 6 + u * 40, q.z); s.scale.setScalar(25 + u * 120); s.material.opacity = 0.95 * (1 - u / 0.4); } }
          else if (chay) { s.visible = true; s.position.set(w.x, w.y + 6 + (Math.sin(t * 9 + i) + 1) * 2, w.z); s.scale.setScalar(16 + Math.sin(t * 13 + i * 2) * 4); s.material.opacity = 0.85; }
          else s.visible = false;
          const k = D.no[i]; k.visible = danh || chay; if (k.visible) { const u = (t * 0.12 + i / 7) % 1; k.position.set(w.x + u * 40, w.y + 10 + u * 160, w.z - u * 25); k.scale.setScalar(30 + u * 120); k.material.opacity = 0.5 * (1 - u); } }); };
      KT.dons.push(D); return D; };
    KT.dons = [];
    KT.don.xl = don(C01.xl, MV.c01_phao0, MV.c01_rut, 0.2, 0.4); KT.don.lt = don(C03.lt, MV.c03_phao0, MV.c03_phao1 + 4, 0.35, 1.1); KT.don.dd = don(C05.dd, MV.c05_phao0, MV.c05_co, 0.35, -0.2);
    for (const k of ['xl', 'lt', 'dd']) KT.don[k] = Object.assign(KT.don[k].g, { D: KT.don[k] });
    DAM.push((t, tv) => { for (const D of KT.dons) { const p = D.g.position; if (!ganMay(p.x, p.z, 2600)) continue; D.cap(tv); const hu = tv >= D.tDo, nc = Math.floor(D.Bw.length * D.chet);
      const tc = Math.min(tv, D.tDo);
      D.Bw.forEach((P, i) => { if (hu && i >= nc) return; const C = D.chayBo[i];
        if (tc > C.ts) { const [x, z, yaw, het] = D.diem(C.T, (tc - C.ts) * 4.0 * KS); if (het && !hu) return;   // 4 m/s × KS: khớp nhịp bước động tác 'chay'
          dongDat('vnch', hu ? 'nam' : 'chay', tv, D.ph[i], x, hG(x, z) + (hu ? 0.3 : 0), z, yaw, KS, i); return; }
        const clip = hu ? 'nam' : P[4] === 'tuong' ? (tv >= D.tTC ? 'ban' : 'dung') : P[4]; dongDat('vnch', clip, tv, D.ph[i], P[0], P[1] + (hu ? 0.3 : 0), P[2], P[3], KS, i); });
      D.xe.forEach((X, i) => { const C = D.chayXe[i]; if (tc <= C.ts) { X.o.position.copy(C.p0); X.o.rotation.y = C.y0; return; }
        const [x, z, yaw] = D.diem(C.T, (tc - C.ts) * 8 * KS), l = D.g.worldToLocal(V3(x, hG(x, z) + 1, z)); X.o.position.copy(l); X.o.rotation.y = yaw - D.g.rotation.y; });
      if (hu) D.Aw.forEach((P, i) => dongDat('qgp', 'dung', tv, D.ph[i % D.ph.length], P[0], P[1], P[2], P[3], KS, i)); }
      for (const D of KT.dons) if (!ganMay(D.g.position.x, D.g.position.z, 2600)) D.cap(tv); });
    // trận địa pháo ta: 4 khẩu M-46 130 mm (cắm cờ Mặt trận), chớp lửa đầu nòng, khói — đặt ở điểm xuất phát đường đạn phaoTao
    const tranDia = (P, t0, t1) => { const f = V3().subVectors(P.dich, P.src).setY(0).normalize(), r = V3(f.z, 0, -f.x), yaw = Math.atan2(f.x, f.z), S = [];
      for (let k = 0; k < 4; k++) { if (!gP) break; const o = moi(gP, 2.6), x = P.src.x + r.x * (k - 1.5) * 42, z = P.src.z + r.z * (k - 1.5) * 42;
        o.position.set(x, hG(x, z), z); o.rotation.y = yaw; scene.add(o); const c = co(11, 5, mMT); c.position.set(x - f.x * 14, hG(x, z), z - f.z * 14); scene.add(c);
        const lua = spr(0xffc070, 40), khoi = spr(0xbab4a8, 60); S.push({ x, z, y: hG(x, z), lua, khoi, ph: k * 0.29 }); }
      const N = [], rr = rndS(Math.round(P.src.x) % 9999 + 3);                                        // pháo thủ (3 người mỗi khẩu) + bộ binh bảo vệ trận địa đứng bắn (anh Thắng 24/11)
      // V1.9 (anh Thắng): 3 pháo thủ đứng sát khoá nòng điều khiển pháo; bộ binh còn lại chạy qua chạy lại rồi dừng bắn
      for (const G of S) for (const [lr, lf, yq, cl] of [[-6, -3, 0.9, 'quy'], [6, -3, -0.9, 'quansat'], [0, -10, 0, 'dung']]) { const x = G.x + r.x * lr + f.x * lf, z = G.z + r.z * lr + f.z * lf; N.push([x, hG(x, z), z, yaw + yq, cl]); }
      for (let j = 0; j < 12; j++) { const a = 70 + rr() * 30, b = (j - 5.5) * 13, x = P.src.x + f.x * a + r.x * b, z = P.src.z + f.z * a + r.z * b;
        N.push([x, hG(x, z), z, yaw + (rr() - 0.5) * 0.3, rr() < 0.65 ? 'ban' : 'namban', { ph: rr(), chieu: rr() < 0.5 ? 1 : -1 }]); }
      const T = { P, f, r, S, t0, t1, N }; KT.td.push(T); return T; };
    KT.td1 = tranDia(C01.phao[0], MV.c01_phao0, MV.c01_phao1); KT.td3 = tranDia(C03.phao[0], MV.c03_phao0, MV.c03_phao1);
    KT.td5 = tranDia(C05.phao[0], MV.c05_phao0, MV.c05_phao1); KT.td6 = tranDia(C06.phao[0], MV.c06_phao, MV.c06_rc + 3);
    // đoàn quân ta: xe bọc thép K-63, xe tải chở bộ binh, xe kéo pháo M-46 (cắm cờ), chạy theo đường tiến về Sài Gòn trong khung giờ của cú máy
    const VAN = 9, CACH = 55;                                                             // tốc độ (m/s), khoảng cách xe — anh Thắng 24/11: chạy chậm như xe thật, không "tua nhanh"
    const RT = (k) => { const P = (INST.duong && INST.duong['cot_' + k]) || [], i = P.findIndex(([x, y]) => Math.hypot(x, y) < R - 1500); return i > 0 ? P.slice(i) : P; };   // V1.5: bỏ đoạn đường nằm ngoài sa bàn (đường Xuân Lộc bắt đầu cách tâm 69 km > bán kính 56,5 km → xe, máy quay rơi xuống dưới đất)
    console.log('cầu chiến dịch', ['xl', 'bac', 'tb', 'dong', 'dn', 'dd', 'tn'].map((k) => cauTao(RT(k), { k: 2.2, rong: 13 })));                          // tuyến theo đường bộ OSM (tools/sa_ban/dia_hinh/tuyen_cot.py), không xuyên sông hồ
    const MAU = { xl: 0xd2442b, dong: 0xd2442b, bac: 0xe58a1f, tb: 0xc0408c, dd: 0xc0408c, dn: 0x2f7fd6, lt: 0x2f7fd6, tn: 0x2fa35a };
    let VET_N = 0;   // V1.4: mỗi dải màu một thứ tự vẽ và độ cao riêng — dải chồng nhau (gần Sài Gòn) không còn tranh nhau nhấp nháy
    const vet = (P, mau, rong = 16) => { const D = duong(P), n = Math.max(2, Math.floor(D.L / 40)), pos = new Float32Array(n * 2 * 3), idx = [], dy = 6 + (VET_N % 8) * 1.2, ro = 2 + (VET_N++ % 8);
      for (let i = 0; i < n; i++) { const d = i / (n - 1) * D.L, a = diemTren(D, d), b = diemTren(D, Math.min(D.L, d + 5)), dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l * rong, nz = dx / l * rong;
        pos.set([a.x + nx, hG(a.x + nx, a.z + nz) + dy, a.z + nz, a.x - nx, hG(a.x - nx, a.z - nz) + dy, a.z - nz], i * 6); if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: mau, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 }));
      m.renderOrder = ro; m.visible = false; m.userData = { n, L: D.L }; scene.add(m); return m; };
    KT.vetDat = (m, d) => { const k = Math.max(0, Math.min(m.userData.n - 1, Math.floor(d / m.userData.L * (m.userData.n - 1)))); m.geometry.setDrawRange(0, k * 6); };
    const cot = (k, t0, t1, f1) => { const P = RT(k), D = duong(P), X = [];
      ['TK', 'TK', 'TK', 'K', 'T', 'T', 'TP', 'TK', 'K', 'T', 'T', 'TP', 'T', 'TK', 'K', 'T', 'T', 'TP', 'T', 'TK', 'K', 'T', 'T', 'TP', 'T', 'T', 'K', 'T'].forEach((k, i) => {   /* anh Thắng V1.2: đoàn dài hơn, nhiều xe tăng, xe chở quân, xe kéo pháo */ const g = k === 'K' ? gK : k === 'TK' ? gTK : gT; if (!g) return;   // TK: xe tăng T-54 (mẫu 390, ẩn số hiệu)
        const o = moi(g); o.visible = false; scene.add(o); const c = co(3.6, 1.8, mMT); c.position.set(0, k === 'TK' ? 2.9 : 2.4, -2.2); o.add(c);
        if (k === 'TK') o.traverse((m) => { if (/^so-hieu/.test(m.name)) m.visible = false; });
        let keo = null; if (k === 'TP' && gP) { keo = moi(gP, KS * 0.8); keo.visible = false; scene.add(keo); } X.push({ o, keo, i, k }); });
      const d1 = f1 * D.L, d0 = Math.max(0, d1 - VAN * (t1 - t0)); const C = { D, X, t0, t1, d0, d1, k, vet: vet(P, MAU[k] || 0xd2442b) }; KT.cot.push(C); return C; };
    KT.c01a = cot('xl', MV.c01_l1 - 1, MV.c01_d + 1, 0.55); KT.c01b = cot('xl', MV.c01_l2 - 1, MV.c01_p + 1, 0.82); KT.c01c = cot('xl', MV.c01_l3 - 1, MV.c01_rut, 0.95);
    KT.c02a = cot('bac', MV.c02_l1 - 1, MV.c02_l2 + 1, 0.75); KT.c02b = cot('tb', MV.c02_l2 - 1, MV.c02_vay + 1, 0.8);
    KT.c03 = cot('lt', MV.c03_l - 1, MV.c03_phao1 + 1, 0.92); KT.c05 = cot('dd', MV.c05_l - 1, MV.c05_phao1 + 1, 0.94);
    KT.c05b = cot('dn', MV.c05_l2 - 1, MV.c05_l2e + 1, 0.93); KT.c06a = cot('dong', MV.c06_l1 - 1, MV.c06_tc + 1, 0.9); KT.c06b = cot('bac', MV.c06_l2 - 1, MV.c06_phao + 1, 0.93);
    // 7h30 30/4 chiếc xe tăng đầu tiên của Lữ đoàn 203 qua cầu Rạch Chiếc (VOH): đoàn xe tăng đi đầu tới cầu đúng câu đọc (c06_rc + 3 s)
    { const P = RT('dong'), D = duong(P); let bd = [1e18, 0]; for (let d = 0; d < D.L; d += 20) { const q = diemTren(D, d), e = (q.x - C05.rc.x) ** 2 + (q.z - C05.rc.z) ** 2; if (e < bd[0]) bd = [e, d]; }
      const t0 = MV.c06_rc - 1, t1 = C06.t1 || MV.c06_rc + 30, d1 = Math.min(D.L - 5, bd[1] + VAN * (t1 - MV.c06_rc - 3)); KT.c06rc = cot('dong', t0, t1, d1 / D.L); KT.c06rc.dCau = bd[1]; }
    // cận cảnh xe tăng đi đầu: máy thấp bên mũi xe nhìn về phía sau (đoàn quân đang tiến lên) → vòng ra sau xe nhìn con đường vào nội đô → cẩu lên cao
    KT.camTang = (C) => (u, t) => { const X = C.X[0]; if (!X || !X.o.visible) return orbit(C05.rc, 11000, 6500, 4.2, 4.8, 42)(u);
      const p = X.o.position, y = X.o.rotation.y, f = V3(Math.sin(y), 0, Math.cos(y)), r = V3(f.z, 0, -f.x), e = (a, b, k) => a + (b - a) * sstep(0, 1, k);
      if (u < 0.42) { const k = u / 0.42; return [p.clone().addScaledVector(f, 9 * KS - k * 3 * KS).addScaledVector(r, 4.5 * KS).add(V3(0, 1.4 * KS, 0)), p.clone().addScaledVector(f, -14 * KS).add(V3(0, 1.2 * KS, 0)), 48]; }
      if (u < 0.66) { const k = (u - 0.42) / 0.24, a = e(0, Math.PI, k), c = V3(Math.cos(a) * 9 * KS, 0, 0); const pos = p.clone().addScaledVector(f, Math.cos(a) * 9 * KS).addScaledVector(r, Math.sin(a) * 6 * KS + 4.5 * KS * (1 - k)).add(V3(0, (1.4 + k * 0.8) * KS, 0));
        return [pos, p.clone().addScaledVector(f, e(-14, 60, k) * KS).add(V3(0, 1.2 * KS, 0)), 48]; }
      const k = (u - 0.66) / 0.34; return [p.clone().addScaledVector(f, -12 * KS - k * 300).add(V3(0, 2.2 * KS + e(0, 900, k), 0)), p.clone().addScaledVector(f, 120 + k * 1800), 48 - k * 6]; };
    // hồi 6: vệt năm cánh quân vẽ dần trên đường bộ về Sài Gòn
    KT.vet6 = ['bac', 'tb', 'dong', 'dn', 'tn'].map((k) => vet(RT(k), MAU[k], 240));
    // Sài Gòn: vòng tròn bung tỏa khi các cánh quân áp sát, tiến công vào Sài Gòn (như Long Thành)
    KT.vSG = vong(V3(SG.x, hG(SG.x, SG.z), SG.z));
    const S2 = STORY.scenes.find((c) => c.id === 'C02'), S3 = STORY.scenes.find((c) => c.id === 'C03'), VONG = () => [C01.v, C03.v, C05.vDD, C05.vRC, C06.vT, C06.vB, KT.vSG];
    KT.cap = (t) => {
      { const on6 = t >= C06.t0 && t < C06.t1; for (const m of KT.vet6) { m.visible = on6; if (on6) KT.vetDat(m, m.userData.L * sstep(C06.t0, MV.c06_tc + 4, t)); } }
      for (const C of KT.cot) { const on = t >= C.t0 && t < C.t1, dh = C.d0 + (C.d1 - C.d0) * clamp((t - C.t0) / (C.t1 - C.t0), 0, 1);
        C.vet.visible = on; if (on) KT.vetDat(C.vet, dh - C.X.length * CACH);
        for (const X of C.X) { X.o.visible = on; if (X.keo) X.keo.visible = on; if (!on) continue;
          const d = dh - X.i * CACH, p = diemTren(C.D, d), q = diemTren(C.D, d + 8), y = huong(p, q);
          X.o.position.set(p.x, Math.max(hG(p.x, p.z) + 0.5, CAU_Y(p.x, p.z)), p.z); X.o.rotation.y = y;
          if (X.keo) { const b = diemTren(C.D, d - 34); X.keo.position.set(b.x, Math.max(hG(b.x, b.z) + 0.5, CAU_Y(b.x, b.z)), b.z); X.keo.rotation.y = y + Math.PI; } } }
      for (const T of KT.td) { const on = t >= T.t0 && t < T.t1; T.on = on;
        for (const G of T.S) { const ph = ((t - T.t0) / 2.4 + G.ph) % 1, ban = on && ph < 0.09;
          G.lua.visible = ban; if (ban) { G.lua.position.set(G.x + T.f.x * 40, G.y + 9, G.z + T.f.z * 40); G.lua.scale.setScalar(30 + ph * 300); }
          G.khoi.visible = on && ph < 0.7; if (G.khoi.visible) { G.khoi.position.set(G.x + T.f.x * (44 + ph * 30), G.y + 10 + ph * 40, G.z + T.f.z * (44 + ph * 30)); G.khoi.scale.setScalar(40 + ph * 160); G.khoi.material.opacity = 0.55 * (1 - ph / 0.7); } } }
      const sg = (t >= MV.c02_vay && t < S2.t1) || (t >= MV.c03_phao1 && t < S3.t1) || (t >= C06.t0 && t < C06.t1);
      KT.vSG.visible = sg; if (sg) { const k = (t * 0.5) % 1; KT.vSG.scale.setScalar(3000 + k * 6000); KT.vSG.material.opacity = 0.8 * (1 - k); }
      if (camera.position.y < 2500) for (const v of [...VONG(), C05.coDD, C05.coRC]) if (v) v.visible = false;
      if (camera.position.y - hG(camera.position.x, camera.position.z) < 60) { for (const m of KT.vet6) m.visible = false; for (const C of KT.cot) C.vet.visible = false; } };   // cảnh cận: ẩn dải màu đường tiến quân (máy ở dưới dải → cả khung đỏ)   // cảnh cận (đoàn quân, trận địa, đồn): ẩn vòng tròn (vòng nằm trên cao, không bị núi che)
    // máy quay: lướt trên đoàn quân (từ cuối đoàn lên đầu, sát trên nóc xe); vòng cung quanh đồn; trung cảnh trận địa pháo
    // V1.6 (anh Thắng 22:09: "đoạn đầu cũng mất xe, thay góc camera khác"): bỏ cú máy thấp sau đuôi đoàn; nay máy bay song song bên sườn đoàn xe,
    // cao ~75 m, cách đường ~140 m, nhìn chéo xuống giữa đoàn — thấy cả hàng xe, cờ, lính trên xe, không bị đồi hay mặt đất che.
    KT.camCot = (C) => (u, t) => { const dh = C.d0 + (C.d1 - C.d0) * clamp((t - C.t0) / (C.t1 - C.t0), 0, 1);
      // V1.9 (anh Thắng: máy trên cao đừng lấy K-63 làm tâm mãi): mỗi cú máy chọn một xe làm tâm (xe tăng, xe tải chở bộ binh, xe kéo pháo, K-63…) theo thứ tự trong đoàn,
      // trong cú máy lia dần sang xe kế tiếp; cú máy chẵn, lẻ bay ở hai bên sườn đoàn
      const ks = Math.abs(Math.floor(C.t0 * 13)), sel = [1, 4, 6, 3, 0, 5, 8, 2][ks % 8], dm = dh - (sel + u * 1.4) * CACH, ben = ks % 2 ? -1 : 1;
      const m = diemTren(C.D, Math.max(0, dm)), a = diemTren(C.D, Math.max(0, dm - 100)), b = diemTren(C.D, Math.max(0, dm + 100));
      const n = V3(b.z - a.z, 0, a.x - b.x); if (n.lengthSq() < 1e-6) n.set(1, 0, 0); n.normalize().multiplyScalar(140 * ben);
      const cx = a.x + n.x, cz = a.z + n.z, hc = Math.max(hG(cx, cz), hG(a.x, a.z), hG(m.x, m.z));
      return [V3(cx, hc + 75, cz), V3(m.x, hG(m.x, m.z) + 3, m.z), 40]; };
    // CÚ MÁY QUA VAI BỘ BINH (anh Thắng 24/11): một tổ bộ binh đứng ven đường phía trước đoàn xe, máy đặt sau vai một chiến sĩ nhìn đoàn xe đang tiến về Sài Gòn
    KT.camVai = (C) => (u, t) => {
      if (!C.vai) { const dA = Math.min(C.D.L - 20, C.d1 + 70), p = diemTren(C.D, dA), px = p.x + Math.cos(p.yaw) * 24, pz = p.z - Math.sin(p.yaw) * 24, q = diemTren(C.D, dA - 260), yaw = Math.atan2(q.x - px, q.z - pz), f = [Math.sin(yaw), Math.cos(yaw)], r = [f[1], -f[0]];
        const N = [[0, 0, 'dung'], [5, -3.5, 'ban'], [-4.5, 2.5, 'quy'], [9, 1.5, 'dung'], [-8.5, -4, 'dung'], [3, 7, 'di']].map(([a, b, c], i) => { const x = px + r[0] * a * KS / 3 + f[0] * b * KS / 3, z = pz + r[1] * a * KS / 3 + f[1] * b * KS / 3; return [x, hG(x, z), z, yaw + (i ? (i % 3 - 1) * 0.25 : 0), c]; });
        C.vai = { N, f, r, yaw, on: -1 }; KT.vai.push(C.vai); }
      const V = C.vai, S = V.N[0]; V.on = t; const dh = C.d0 + (C.d1 - C.d0) * clamp((t - C.t0) / (C.t1 - C.t0), 0, 1), h = diemTren(C.D, Math.max(0, dh - 2 * CACH));
      const cam = V3(S[0] - V.f[0] * 1.7 * KS + V.r[0] * 0.55 * KS, S[1] + 1.62 * KS, S[2] - V.f[1] * 1.7 * KS + V.r[1] * 0.55 * KS);
      return [cam, V3(h.x, hG(h.x, h.z) + 2 * KS, h.z), 44 - u * 6]; };
    KT.vai = []; KT.vaiT = -99; KT.vaiNV = [];
    // V1.9 (anh Thắng: cảnh cận 0:50, 3:40 lính bị thủng): tổ lính cạnh máy quay dùng mẫu Thành cổ ĐỦ LƯỚI có xương (21 nghìn tam giác, units/linh-qgp-*-gan.glb,
    // tools/sa_ban/nhan_vat_lai/lam_linh_gan.py) thay cho đám đông .nvz đã giảm còn 4,7 nghìn tam giác (nhìn gần rách ở mũ, ba lô)
    KT.vaiVT = (i) => { const V = KT.vai.find((v) => Math.abs(v.on - KT.vaiT) < 0.6); if (!V) return null; const P = V.N[i]; return { x: P[0], y: P[1], z: P[2], yaw: P[3], clip: P[4] }; };
    { const p = Promise.all([0, 1, 2, 3, 4, 5].map((i) => nvxTao('models/linh-qgp-' + (i % 2 ? 'b' : 'a') + '-gan.glb', () => KT.vaiVT(i), { sc: KS, ten: 'Bộ binh (cận cảnh)' })))
        .then((L) => { KT.vaiNV = L; }).catch((e) => console.warn('lính cận cảnh', e)); DONG_P.push(p); }
    DAM.push((t, tv) => { KT.vaiT = tv; if (KT.vaiNV.length) return; for (const V of KT.vai) if (Math.abs(V.on - tv) < 0.6) V.N.forEach((P, i) => dongDat('qgp', P[4], tv, (i * 0.29) % 1, P[0], P[1], P[2], P[3], KS, i)); });
    KT.camDon = (g, a0, a1) => (u) => orbit(g.position, 700, 260, a0, a1, 42, 200)(u);
    KT.camTD = (T) => (u) => { const c = V3(T.P.src.x, hG(T.P.src.x, T.P.src.z), T.P.src.z), f = T.f, r = T.r, w = -1 + u * 0.6;
      return [V3(c.x - f.x * 150 + r.x * 150 * w, c.y + 38, c.z - f.z * 150 + r.z * 150 * w), V3(c.x + f.x * 160, c.y + 30, c.z + f.z * 160), 44]; };
    // người trên khí tài: bộ binh ngồi trên xe tải, trên nóc K-63; trưởng xe đứng ở cửa tháp pháo xe tăng; pháo thủ, bộ binh ở trận địa pháo (×3 như xe)
    DAM.push((t, tv) => {
      for (const C of KT.cot) { if (tv < C.t0 || tv >= C.t1) continue;
        for (const X of C.X) { const p = X.o.position; if (!X.o.visible || !ganMay(p.x, p.z, 1500)) continue;
          buiXe(X.o, KS, tv); if (X.keo) buiXe(X.keo, KS * 0.6, tv + 0.3);
          if (X.k === 'T' || X.k === 'TP') linhTrenXe(X.o, 'tai', tv, KS, X.i * 7); else if (X.k === 'K') linhTrenXe(X.o, 'k63', tv, KS, X.i * 7);
          else linhTrenXe(X.o, 'tang', tv, KS, X.i * 7); } }
      for (const T of KT.td) { if (tv < T.t0 - 2 || tv > T.t1 + 2 || !ganMay(T.P.src.x, T.P.src.z, 2200)) continue;
        T.N.forEach((P, i) => { const M = P[5]; if (!M) { dongDat('qgp', P[4], tv, (i * 0.37) % 1, P[0], P[1], P[2], P[3], 2.6, i); return; }
          // chu kỳ 9 s: chạy 4 s (4 m/s × 2,6 — khớp nhịp bước), dừng bắn 5 s; lượt sau chạy ngược lại
          const u = (tv - T.t0) / 9 + M.ph, c = Math.floor(u), k = u - c, L = 41.6, di = (c % 2 ? -1 : 1) * M.chieu, chay = k < 4 / 9;
          const o = (c % 2 ? L : 0) * M.chieu + (chay ? di * L * k * 9 / 4 : (c % 2 ? -L : L) * M.chieu), x = P[0] + T.r.x * o, z = P[2] + T.r.z * o;
          if (chay) dongDat('qgp', 'chay', tv, M.ph, x, hG(x, z), z, Math.atan2(T.r.x * di, T.r.z * di), 2.6, i);
          else dongDat('qgp', P[4], tv, M.ph, x, hG(x, z), z, P[3], 2.6, i); }); } });
    // CẦU RẠCH CHIẾC (VOH: rạng sáng 28/4 đối phương phản công chiếm lại cầu; 29/4 ta đánh chiếm lại, giữ cầu cho đại quân): đặc công giữ hai đầu cầu,
    // đối phương phản kích từ phía nội đô — đấu súng bộ binh, đạn vạch. Vị trí từng người: MINH HOẠ.
    { const P = RT('dong'), D = duong(P); let bd = [1e18, 0]; for (let d = 0; d < D.L; d += 20) { const q = diemTren(D, d), e = (q.x - C05.rc.x) ** 2 + (q.z - C05.rc.z) ** 2; if (e < bd[0]) bd = [e, d]; }
      const d0 = bd[1], r = rndS(316), A = [], B = [], o = diemTren(D, d0), q = diemTren(D, d0 + 40), f = V3(q.x - o.x, 0, q.z - o.z).normalize(), yf = Math.atan2(f.x, f.z);
      const ben0 = (d, lech) => { const p = diemTren(D, d); return [p.x + Math.cos(p.yaw) * lech, p.z - Math.sin(p.yaw) * lech]; };
      const ben = (d, lech) => { for (let n = 0; n < 12; n++) { const q = ben0(d, lech); if (hG(q[0], q[1]) > 0.4 || CAU_Y(q[0], q[1]) > 0) return q; lech *= 0.6; d += (n % 2 ? 1 : -1) * 18 * (n + 1); } return ben0(d, 0); };   // không đứng dưới nước
      for (let i = 0; i < 26; i++) { const [x, z] = ben(d0 + (i < 13 ? -40 - r() * 50 : 20 + r() * 50), (r() < 0.5 ? -1 : 1) * (8 + r() * 30)); A.push([x, z, yf + (r() - 0.5) * 0.4, r() < 0.6 ? 'quy' : 'ban']); }
      for (let i = 0; i < 22; i++) { const [x, z] = ben(d0 + 200 + r() * 220, (r() < 0.5 ? -1 : 1) * (6 + r() * 60)); B.push([x, z, yf + Math.PI + (r() - 0.5) * 0.4, r() < 0.5 ? 'ban' : r() < 0.6 ? 'quy' : 'chay']); }
      // V1.9 (anh Thắng): cuối trận nhiều lính đối phương bị bắn hạ — 16/22 người ngã dần trong cú máy cận (C05-C, 12 s)
      KT.rc = giaoTranh({ dong: true, voice: true, t0: MV.c05_rc - 1, t1: (STORY.scenes.find((c) => c.id === 'C05') || {}).t1 || MV.c05_rc + 25, A, B, sc: KS, chet: 0.75, nga0: 5, nga: 0.5, sau: 60, r: 3000 });
      uNap(A, B, f, yf, KS, 4242);   // V1.9: ụ bê tông, ụ đất cho hai bên nấp
      const cA = V3(...ben(d0 - 150, -40).flatMap((v, i) => (i ? [0, v] : [v]))), cB = V3(...ben(d0 + 300, 0).flatMap((v, i) => (i ? [0, v] : [v])));
      // máy quay hạ thấp sát mặt đất giữa tổ đặc công ở đầu cầu (như các cảnh Thành cổ): rung nhẹ, tiến chậm về phía trước, nhìn về phía đối phương
      const fa = A.slice(13), ca = fa.reduce((v, P) => v.add(V3(P[0], 0, P[1])), V3()).divideScalar(fa.length), cb = B.reduce((v, P) => v.add(V3(P[0], 0, P[1])), V3()).divideScalar(B.length);
      KT.camRC = (u, t) => { const x = ca.x - f.x * (34 - u * 14) + f.z * 7, z = ca.z - f.z * (34 - u * 14) - f.x * 7, n = Math.sin(t * 7.3) * 0.25 + Math.sin(t * 3.1) * 0.35;
        return [V3(x, Math.max(hG(x, z), CAU_Y(x, z), 0.3) + 4.2 + n * 0.4, z), V3(cb.x + n * 2, Math.max(hG(cb.x, cb.z), CAU_Y(cb.x, cb.z)) + 4, cb.z), 46]; }; }
    // GHIM TÊN (anh Thắng 24/11): tên đường năm 1975 dọc tuyến tiến quân (tools/sa_ban/dia_hinh/tuyen_cot.py › duong.ten_cot), tên khí tài khi máy quay ở gần.
    for (const [x, y, ten, k] of (INST.duong && INST.duong.ten_cot) || []) { const L = addLabel(ten, x, -y, 'vil duong', { grp: 'muiten', maxDist: 60000, show: () => KT.cot.some((C) => C.vet.visible && C.k === k) || KT.vet6.some((m) => m.visible) }); L.yFn = () => hG(x, -y) + 300; }
    const ghimXe = (ten, get, dy, xa = 900) => { const L = addLabel(ten, 0, 0, 'hero ly', { grp: 'hero', maxDist: xa }); L.dyn = get; L.dy = dy; };
    const dau = (k) => () => { for (const C of KT.cot) for (const X of C.X) if (X.k === k && X.o.visible) return X.o.position; return null; };
    ghimXe('Xe tăng T-54 (Quân Giải phóng)', dau('TK'), 11); ghimXe('Xe bọc thép K-63 (Quân Giải phóng)', dau('K'), 10); ghimXe('Xe tải chở bộ binh (Quân Giải phóng)', dau('T'), 10);
    ghimXe('Xe tăng đi đầu Lữ đoàn 203 · qua cầu Rạch Chiếc 7 giờ 30', () => (KT.c06rc && KT.c06rc.X[0] && KT.c06rc.X[0].o.visible ? KT.c06rc.X[0].o.position : null), 17, 2500); ghimXe('Pháo M-46 130 mm (Quân Giải phóng, xe kéo)', () => { for (const C of KT.cot) for (const X of C.X) if (X.keo && X.keo.visible) return X.keo.position; return null; }, 9);
    ghimXe('Pháo M-46 130 mm (Quân Giải phóng)', () => { for (const T of KT.td) if (T.on && T.S[0]) return V3(T.S[0].x, T.S[0].y, T.S[0].z); return null; }, 12, 2200);
    for (const D of KT.dons) { const X41 = D.xe.find((X) => /M41/.test(X.ten)), X113 = D.xe.find((X) => /M113/.test(X.ten)), w = (X) => () => X.o.getWorldPosition(V3());
      if (X41) ghimXe('Xe tăng M41 (đối phương)', w(X41), 10, 1400); if (X113) ghimXe('Xe bọc thép M113 (đối phương)', w(X113), 9, 1400); }
  }
  // 23h 29/4: Quân đoàn 3 nhận nhiệm vụ đánh Bộ Tổng tham mưu
  { const bt = LL(BT[0], BT[1]); C05.ten.push(addLabel('Bộ Tổng tham mưu', bt.x, bt.z, 'hero', { grp: 'muiten', yFn: () => 3000, show: () => C05.mt.visible })); }
  C05.mt = muiTen([dd, LL((DD[0] + BT[0]) / 2 + 0.02, (DD[1] + BT[1]) / 2 - 0.02), LL(BT[0], BT[1])].map((v) => V3(v.x, 900, v.z)), 0xd2442b, 380); muiTenDat(C05.mt, false);
  C05.cap = (t) => {
    const on = t >= T0 - 0.5 && t < C05.t1 + 0.5, u = t - T0;
    const on6 = C06.t0 !== undefined && t >= C06.t0 - 0.5 && t < C06.t1 + 0.5;            // C06: cầu Rạch Chiếc vẫn giữ, xe tăng qua cầu 7h30
    C05.vDD.visible = on && t < MV.c05_rc; C05.vRC.visible = (on && t >= MV.c05_rc) || (on6 && t >= MV.c06_rc);
    for (const [v, a] of [[C05.vDD, u], [C05.vRC, t - MV.c05_rc]]) if (v.visible) { const k = (a * 0.5) % 1; v.scale.setScalar(1500 + k * 2500); v.material.opacity = 0.8 * (1 - k); }
    phaoCap(C05.phao, on, MV.c05_phao0 - T0, MV.c05_phao1 - T0, u);                     // 5h30: bắn chuẩn bị
    const cm = (g, a, o = on) => { g.visible = o && a > 0; if (g.visible) g.scale.setScalar(Math.min(1, a / 1.2)); };
    cm(C05.coDD, t - MV.c05_co); cm(C05.coRC, on6 ? 9 : t - MV.c05_rc - 3, on || on6);       // 10h30 cắm cờ Đồng Dù; cờ ở cầu Rạch Chiếc
    muiTenDat(C05.mt, on && t >= MV.c05_btt, sstep(MV.c05_btt, MV.c05_btt + 8, t));         // 23h: nhiệm vụ mới → Bộ Tổng tham mưu
  };
}
// ------------------------------------------------------------------ C08 · BỘ TỔNG THAM MƯU (S1, S5) và C09 · HƯỚNG TÂY – TÂY NAM (S1) — tầng nội đô
// C08: tiến công từ hai phía — Sư đoàn 10 cổng số 1, Trung đoàn 48 cổng số 2, Trung đoàn 28 có xe tăng dẫn đầu vào cổng chính; 11h30 làm chủ.
//      Vị trí từng cổng chưa có nguồn → chỉ vẽ hai mũi tên từ hai phía (phía sân bay, phía Tây Bắc) và cờ ghim lúc 11h30: PHÁC THẢO.
// C09: Trung đoàn 1 Sư đoàn 9 qua Bà Quẹo, Bảy Hiền, theo đường Lê Văn Duyệt hướng Bộ Tư lệnh Biệt khu Thủ đô; một trung đoàn vượt cầu Chữ Y,
//      10h30 đánh chiếm Bộ Tư lệnh Cảnh sát quốc gia. Toạ độ Bà Quẹo, Bảy Hiền, cầu Chữ Y: OSM 2026 (gần đúng); đường mũi tên: PHÁC THẢO.
if ((HCM && TANG === 'noi-do') && MV.c08_tc) {
  const P = (la, lo, dy = 45) => { const v = LL(la, lo); v.y = hG(v.x, v.z) + dy; return v; }, BT = P(MOC.btt[0], MOC.btt[1], 0);
  const mt = (pts, r = 14) => { const m = muiTen(pts.map(([la, lo]) => P(la, lo)), 0xd2442b, r); muiTenDat(m, false); return m; };
  C89.btt = BT;
  C89.m8 = [mt([[10.8098, 106.6560], [10.8062, 106.6630], [MOC.btt[0], MOC.btt[1]]]), mt([[10.8170, 106.6440], [10.8110, 106.6600], [10.8060, 106.6690], [MOC.btt[0] + 0.0004, MOC.btt[1] - 0.0006]])];
  C89.mTay = mt([[10.7915, 106.6380], [10.7932, 106.6532], [10.7870, 106.6640], [10.7805, 106.6780]], 20);
  C89.mNam = mt([[10.7420, 106.6850], [10.7509, 106.6874], [10.7600, 106.6890]], 16);
  const DE = [...((INST.duong && INST.duong.causg_thinghe) || []), ...DUONG_DINH].filter((_, i, a) => i % 6 === 0 || i === a.length - 1);
  C89.mDong = DE.length > 2 ? muiTen(DE.map(([x, y]) => new THREE.Vector3(x, hG(x, -y) + 45, -y)), 0xd2442b, 22) : null; if (C89.mDong) muiTenDat(C89.mDong, false);
  const ten = (s, la, lo, h, fn) => { const v = LL(la, lo); return addLabel(s, v.x, v.z, 'hero', { grp: 'muiten', yFn: () => h, show: fn }); };
  const in9 = () => T >= STORY.scenes.find((c) => c.id === 'C09').t0 && T < STORY.scenes.find((c) => c.id === 'C09').t1;
  ten('Bà Quẹo', 10.7915, 106.6380, 160, in9); ten('Bảy Hiền', 10.7932, 106.6532, 160, in9); ten('Cầu Chữ Y', 10.7509, 106.6874, 140, in9);
  ten('Trung đoàn 1, Sư đoàn 9 · theo đường Lê Văn Duyệt', 10.7840, 106.6720, 260, () => C89.mTay.visible);
  ten('10 giờ 30 · hướng Bộ Tư lệnh Cảnh sát quốc gia', 10.7600, 106.6890, 220, () => C89.mNam.visible);
  ten('Sư đoàn 10 · cổng số 1', 10.8090, 106.6580, 200, () => C89.m8[0].visible); ten('Trung đoàn 48, 28 · từ phía Tây Bắc', 10.8160, 106.6460, 200, () => C89.m8[1].visible);
  // ĐOÀN XE VƯỢT CẦU CHỮ Y (S…: "một trung đoàn vượt cầu Chữ Y" — lời dẫn C09; anh Thắng 24/11: xe đi trên cầu, không lội nước). Tuyến: tim_duong.py trên mạng đường OSM
  // (placement.json › duong.chu_y). Số xe, loại xe: MINH HOẠ.
  { const P = (INST.duong && INST.duong.chu_y) || []; C89.xeCY = [];
    if (P.length > 2 && MV.c09_cy) { const D = duong(P), cy = LL(10.7509, 106.6874); let bd = [1e18, 0]; for (let d = 0; d < D.L; d += 10) { const q = diemTren(D, d), e = (q.x - cy.x) ** 2 + (q.z - cy.z) ** 2; if (e < bd[0]) bd = [e, d]; }
      const tb = tDinh(MV.c09_cy + 4), dB = bd[1];
      for (let k = 0; k < 6; k++) { const lui = k * 24, loai = k % 3 === 0 ? 'k63' : 'tai';
        const X = await xeTao(loai === 'tai' ? 'data/xe/xe-tai.glb' : 'data/xe/xe-boc-thep-k63.glb', { duong: P, lich: [[tb - 60, Math.max(0, dB - 540 - lui)], [tb + 60, Math.min(D.L - 5, dB + 540 - lui)]],
          hien: (t) => T >= S9.t0 && T < S9.t1, ten: loai === 'tai' ? 'Xe tải chở bộ binh' : 'Xe bọc thép K-63' });
        if (XEX.coXe) XEX.coXe(X.obj, 2.2, 1.0); LAYER.xe.push(X.obj); X.loai = loai; C89.xeCY.push(X); }
      DAM.push((t) => { for (const X of C89.xeCY) if (X.obj.visible && ganMay(X.obj.position.x, X.obj.position.z, 900)) { linhTrenXe(X.obj, X.loai, t, 1, 5); buiXe(X.obj, 1, t, 0x9a948a); } }); } }
  // cờ ghim trên Bộ Tổng tham mưu lúc 11h30
  { const tx = new THREE.TextureLoader().load(PU('data/co-mtdtgp.png')); tx.colorSpace = THREE.SRGBColorSpace; const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 60, 6).translate(0, 30, 0), new THREE.MeshLambertMaterial({ color: 0x3a2c1c })),
          new THREE.Mesh(new THREE.PlaneGeometry(30, 20).translate(15, 50, 0), new THREE.MeshLambertMaterial({ map: tx, side: THREE.DoubleSide })));
    g.position.copy(BT); g.visible = false; scene.add(g); C89.co = g; }
  const S8 = STORY.scenes.find((c) => c.id === 'C08'), S9 = STORY.scenes.find((c) => c.id === 'C09');
  C89.cap = (t) => { const on8 = t >= S8.t0 && t < S8.t1, on9 = t >= S9.t0 && t < S9.t1, hoi = on9 && t >= MV.c09_hoi;
    muiTenDat(C89.m8[0], (on8 && t >= MV.c08_tc - 1) || hoi, hoi ? 1 : sstep(MV.c08_tc - 1, MV.c08_tc + 5, t));
    muiTenDat(C89.m8[1], (on8 && t >= MV.c08_tc + 2) || hoi, hoi ? 1 : sstep(MV.c08_tc + 2, MV.c08_tc + 9, t));
    muiTenDat(C89.mTay, on9 && t >= MV.c09_tay - 1, sstep(MV.c09_tay - 1, MV.c09_lvd + 4, t));
    muiTenDat(C89.mNam, on9 && t >= MV.c09_cy - 2 && camera.position.y > 220, sstep(MV.c09_cy - 2, MV.c09_cs + 2, t));   // cảnh cận cầu Chữ Y: ẩn mũi tên để thấy đoàn xe
    if (C89.mDong) muiTenDat(C89.mDong, hoi, sstep(MV.c09_hoi, MV.c09_hoi + 8, t));
    C89.co.visible = (on8 && t >= MV.c08_chu) || (t >= S8.t1 && t < S9.t1); if (C89.co.visible) C89.co.scale.setScalar(Math.min(1, (t - MV.c08_chu) / 1.5) || 1); };
}
const HERO_PINS = (HCM && TANG === 'noi-do') ? [['Xe tăng 843 · T-54B', () => (XEX.x843 && XEX.x843.obj.visible ? XEX.x843.obj.position : null)], ['Xe tăng 390 · T-59', () => (XEX.x390 && XEX.x390.obj.visible ? XEX.x390.obj.position : null)],
  ['Đại đội trưởng Bùi Quang Thận', () => (XEX.than && XEX.than.obj.visible ? XEX.than.obj.position : null), 2.3]] : [];
// ================================================================== VẠN TƯỜNG 1965 · mẫu dựng bằng mã (V0.1, 30/11/2026)
// Kho chung chưa có UH-34D, LVTP-5, tàu khu trục, tàu đổ bộ LST, xuồng LCVP, A-4, cối 60/82 mm: dựng hình khối theo số đo phổ biến (ghi ở từng mẫu) — MINH HOẠ,
// chờ anh Thắng dựng mẫu kho (quy ước kho: mũi +Z, trên +Y, mét, gốc giữa thân chạm đất / mặt nước). Mọi mẫu ở đây cùng quy ước đó.
const VT = {};
{
  const gop = (L) => merge(L.map(([g, c]) => colored(g.index ? g.toNonIndexed() : g, c)));
  const vc = new THREE.MeshLambertMaterial({ vertexColors: true });
  const vc2 = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const hop = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const tru = (r1, r2, h, n = 12) => new THREE.CylinderGeometry(r1, r2, h, n);
  const cau = (r, a = 12, b = 8) => new THREE.SphereGeometry(r, a, b);
  const doc = (g) => g.rotateX(Math.PI / 2);                                    /* trục trụ dọc theo Z */
  /* khối đùn từ mặt cắt dọc (y, z) theo bề ngang X */
  const dun = (pts, w) => { const sh = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? sh.lineTo(z, y) : sh.moveTo(z, y)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }); g.rotateY(-Math.PI / 2); g.translate(w / 2, 0, 0); return g; };   /* shape (x=z, y=y) → z dọc thân */
  /* khối đùn từ hình chiếu bằng (x, z) theo chiều cao */
  const dunBang = (pts, y0, y1) => { const sh = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); return g; };
  const chu = (txt, w, h, mau = '#e8e8e0', nen = null, co = 0.62) => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w); const c = cv.getContext('2d');
    if (nen) { c.fillStyle = nen; c.fillRect(0, 0, cv.width, cv.height); } c.fillStyle = mau; c.font = `bold ${Math.round(cv.height * co)}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, cv.width / 2, cv.height / 2);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); };
  const XANH_TQLC = 0x48502f, XANH2 = 0x3c4428, DEN = 0x1d1f1c, KINH = 0x2b3a40, XAM_TAU = 0x7d858a, XAM2 = 0x666d71, BOONG = 0x5d6264;

  // ---------------------------------------------------------------- UH-34D Seahorse (Sikorsky H-34, TQLC Mỹ 1965): thân 14,25 m, quạt chính Ø 17,07 m 4 lá, quạt đuôi Ø 2,9 m,
  // động cơ hướng tâm ở mũi, buồng lái cao phía trên động cơ, khoang chở 12–16 lính, cửa trượt bên phải, càng hai bánh chính + bánh đuôi (số đo: Sikorsky, Jane's) — MINH HOẠ
  const uh34Than = (() => { const L = [];
    L.push([cau(1, 16, 12).scale(1.05, 1.15, 1.0).translate(0, 1.9, 5.95), XANH_TQLC]);                                    /* mũi động cơ tròn */
    L.push([doc(tru(0.98, 1.08, 1.4, 16)).translate(0, 1.95, 5.2), XANH_TQLC]);
    L.push([hop(1.55, 1.2, 1.9).translate(0, 3.05, 4.65), XANH_TQLC], [hop(1.5, 0.75, 1.7).translate(0, 3.32, 4.7).translate(0, 0.06, 0.05), KINH]);   /* buồng lái + kính */
    L.push([hop(1.56, 0.5, 1.4).translate(0, 3.62, 4.45), XANH_TQLC]);
    L.push([hop(1.75, 2.15, 4.6).translate(0, 2.08, 1.9), XANH_TQLC]);                                                       /* khoang chở quân */
    L.push([hop(1.8, 0.3, 4.6).translate(0, 1.05, 1.9), XANH2]);
    L.push([hop(1.2, 0.6, 2.2).translate(0, 3.42, 2.0), XANH2]);                                                             /* bệ hộp số dưới trục quạt */
    /* đuôi: côn thon cong lên */
    for (let k = 0; k < 10; k++) { const u = k / 10, z = -0.4 - u * 7.0, r = 0.95 - u * 0.62, y = 2.15 + u * 0.75;
      L.push([doc(tru(r * 0.92, r, 0.72, 10)).translate(0, y, z - 0.35), XANH_TQLC]); }
    L.push([hop(0.22, 2.2, 1.0).rotateX(-0.25).translate(0, 3.55, -7.45), XANH_TQLC]);                                      /* trụ đuôi */
    L.push([hop(2.3, 0.08, 0.7).translate(0, 3.2, -7.4), XANH_TQLC]);                                                         /* cánh lái độ cao */
    for (const s of [-1, 1]) { L.push([tru(0.06, 0.06, 1.9, 6).rotateZ(s * 0.75).translate(s * 1.35, 0.95, 4.2), DEN], [doc(tru(0.06, 0.06, 1.4, 6)).rotateY(s * 0.4).translate(s * 1.3, 0.8, 3.8), DEN]);
      L.push([tru(0.42, 0.42, 0.24, 14).rotateZ(Math.PI / 2).translate(s * 1.95, 0.42, 4.2), DEN]); }                        /* càng, bánh chính (vệt ~3,7 m) */
    L.push([tru(0.05, 0.05, 1.0, 6).translate(0, 1.2, -6.4), DEN], [tru(0.2, 0.2, 0.12, 12).rotateZ(Math.PI / 2).translate(0, 0.2, -6.4), DEN]);   /* bánh đuôi */
    L.push([hop(0.04, 1.05, 1.45).translate(-0.9, 2.05, 2.75), DEN]);                                                         /* khung cửa trượt phải (−X) */
    L.push([hop(0.06, 0.55, 0.6).translate(0.9, 2.5, 2.6), KINH], [hop(0.06, 0.55, 0.6).translate(0.9, 2.5, 1.4), KINH], [hop(0.06, 0.5, 0.5).translate(-0.9, 2.5, 0.8), KINH]);
    L.push([doc(tru(0.18, 0.12, 0.8, 8)).translate(-0.75, 1.6, 6.2), 0x2a2622]);                                             /* ống xả */
    return gop(L); })();
  const uh34Cua = gop([[hop(0.05, 1.05, 1.42), XANH_TQLC], [hop(0.06, 0.4, 0.5).translate(-0.01, 0.15, 0), KINH]]);
  const laGeo = gop([[hop(0.5, 0.06, 8.2).translate(0, 0, 4.35), 0x222420], [hop(0.52, 0.065, 0.4).translate(0, 0, 8.35), 0xc8c050]]);   /* lá quạt, đầu lá sơn vàng */
  const hubGeo = gop([[tru(0.3, 0.38, 0.6, 12), 0x2a2c28], [tru(0.12, 0.12, 0.9, 8).translate(0, -0.6, 0), 0x2a2c28]]);
  const laDuoi = gop([[hop(0.18, 0.04, 1.45).translate(0, 0, 0.72), 0x222420], [hop(0.18, 0.04, 1.45).translate(0, 0, -0.72), 0x222420], [hop(0.19, 0.045, 1.45).rotateY(Math.PI / 2).translate(0.72, 0, 0), 0x222420], [hop(0.19, 0.045, 1.45).rotateY(Math.PI / 2).translate(-0.72, 0, 0), 0x222420]]);
  const daQuat = new THREE.Mesh(new THREE.CircleGeometry(8.5, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1a1a18, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
  VT.uh34 = (so = '') => { const g = new THREE.Group(); g.add(new THREE.Mesh(uh34Than, vc));
    const cua = new THREE.Mesh(uh34Cua, vc); cua.position.set(-0.93, 2.05, 2.75); g.add(cua);
    const q = new THREE.Group(); q.position.set(0, 4.6, 2.3); q.add(new THREE.Mesh(hubGeo, vc)); for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(laGeo, vc); l.rotation.y = k * Math.PI / 2; l.position.y = 0.15; q.add(l); }
    const mo = daQuat.clone(); mo.position.y = 0.15; mo.visible = false; q.add(mo); g.add(q);
    const qd = new THREE.Group(); qd.position.set(0.18, 3.95, -7.5); const ld = new THREE.Mesh(laDuoi, vc); ld.rotation.z = Math.PI / 2; qd.add(ld); g.add(qd);
    for (const s of [-1, 1]) { const m = chu('MARINES', 2.6, 0.45); m.position.set(s * 0.82, 2.5, -2.4); m.rotation.y = s * Math.PI / 2; g.add(m);
      const n = chu(so || 'YL', 1.0, 0.5, '#e8e8e0'); n.position.set(s * 0.84, 2.4, 4.2); n.rotation.y = s * Math.PI / 2; g.add(n); }
    g.userData = { quat: q, quatDuoi: qd, cua, mo, loai: 'uh34' }; return g; };
  /* quay quạt: v = 0..1 tốc độ (đáp tắt máy 0); cửa mở 0..1 (trượt về sau 1,4 m) */
  VT.uh34Cap = (g, t, v = 1, mo = 0) => { const U = g.userData; U.quat.rotation.y = -t * 22 * v; U.quatDuoi.rotation.x = t * 110 * v; U.mo.visible = v > 0.6; U.cua.position.z = 2.75 - 1.45 * mo; };

  // ---------------------------------------------------------------- LVTP-5 (xe lội nước chở quân, TQLC Mỹ): dài 9,04 m, rộng 3,57 m, cao 2,92 m (cả tháp súng), cửa dốc mũi lớn,
  // xích chạy hết sườn, tháp súng máy .30 trên nóc phía trước — số đo phổ biến (FAS, Jane's). Hình khối giản lược, MINH HOẠ
  const lvtThan = (() => { const L = [];
    L.push([dun([[-4.5, 0.5], [3.1, 0.5], [3.1, 0.5], [3.1, 2.38], [-4.5, 2.38]], 2.5), XANH_TQLC]);                          /* thân giữa hai xích */
    L.push([hop(3.3, 0.2, 9.0).translate(0, 2.42, -0.6), XANH2]);                                                                /* nóc, mép tràn ra trên xích */
    L.push([hop(3.57, 0.45, 8.6).translate(0, 1.95, -0.55), XANH_TQLC]);                                                         /* gờ chắn bùn trên xích */
    for (const s of [-1, 1]) L.push([hop(0.12, 0.9, 8.2).translate(s * 1.72, 1.35, -0.55), XANH2]);                            /* tấm che xích trên */
    L.push([tru(0.55, 0.6, 0.45, 14).translate(-0.85, 2.75, 2.2), XANH_TQLC], [doc(tru(0.05, 0.05, 1.2, 6)).translate(-0.85, 2.85, 3.0), DEN]);   /* tháp súng .30 */
    L.push([hop(0.9, 0.35, 0.9).translate(1.0, 2.6, 2.4), XANH2], [hop(2.0, 0.1, 1.5).translate(0, 2.55, -2.0), XANH2]);       /* nắp lái, nắp hàng */
    L.push([hop(3.2, 0.3, 0.3).translate(0, 2.2, -4.55), XANH2]);
    return gop(L); })();
  const lvtCua = gop([[dun([[0, 0], [1.55, 0], [0.2, 1.88], [0, 1.88]], 2.45), XANH_TQLC], [hop(2.3, 0.06, 0.06).translate(0, 0.95, 0.85).rotateX(-0.95), XANH2]]);   /* cửa dốc mũi (bản lề dưới) */
  const lvtTrong = gop([[hop(2.3, 1.7, 6.8).translate(0, 1.4, -0.6), 0x232520], [hop(2.3, 0.05, 6.8).translate(0, 0.6, -0.6), 0x3c3a32]]);
  const xichTex = (() => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 8; const c = cv.getContext('2d'); c.fillStyle = '#26261f'; c.fillRect(0, 0, 64, 8);
    c.fillStyle = '#3a3a31'; for (let i = 0; i < 8; i++) c.fillRect(i * 8, 0, 3, 8); c.fillStyle = '#1b1b17'; c.fillRect(0, 3, 64, 2); const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.repeat.set(24, 1); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  VT.lvt = (so = '') => { const g = new THREE.Group(); g.add(new THREE.Mesh(lvtThan, vc)); const tr = new THREE.Mesh(lvtTrong, vc); g.add(tr);
    const cua = new THREE.Mesh(lvtCua, vc); cua.position.set(0, 0.5, 3.1); g.add(cua);
    const X = []; for (const s of [-1, 1]) { const tx = xichTex.clone(); tx.needsUpdate = true; const m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.5, 8.6), [new THREE.MeshLambertMaterial({ map: tx }), new THREE.MeshLambertMaterial({ map: tx }), new THREE.MeshLambertMaterial({ map: tx }), new THREE.MeshLambertMaterial({ map: tx }), new THREE.MeshLambertMaterial({ color: 0x2a2a24 }), new THREE.MeshLambertMaterial({ color: 0x2a2a24 })]);
      m.position.set(s * 1.47, 0.95, -0.55); g.add(m); X.push(tx); }
    for (const s of [-1, 1]) { const m = chu(so || 'TQLC', 1.4, 0.5, '#e6e2cc'); m.position.set(s * 1.79, 1.95, -2.5); m.rotation.y = s * Math.PI / 2; g.add(m); }
    g.userData = { cua, xich: X, loai: 'lvt' }; return g; };
  /* d: quãng đường đã đi (m) → xích chạy; mo: cửa mũi 0 (đóng) … 1 (hạ phẳng) */
  VT.lvtCap = (g, d, mo = 0) => { const U = g.userData; for (const t of U.xich) t.offset.x = -d / 1.0 * 0.11; U.cua.rotation.x = mo * 1.25; };

  // ---------------------------------------------------------------- tàu khu trục (lớp Fletcher/Gearing, pháo hạm 127 mm): dài ~115 m, rộng ~12 m, 5 tháp pháo 5"/38 (Fletcher) — MINH HOẠ
  const kt = (() => { const L = [], len = 114, B = 6;
    const vo = [[0, 57], [1.6, 52], [3.6, 44], [5.4, 32], [6.0, 18], [6.0, -40], [5.2, -52], [3.6, -57], [-3.6, -57], [-5.2, -52], [-6.0, -40], [-6.0, 18], [-5.4, 32], [-3.6, 44], [-1.6, 52], [0, 57]];
    L.push([dunBang(vo, -4, 0.2), 0x5b5f62], [dunBang(vo, 0.2, 4.2), XAM_TAU], [dunBang(vo.map(([x, z]) => [x * 0.985, z * 0.995]), 4.2, 4.4), BOONG]);
    L.push([dunBang([[0, 57], [2.5, 46], [4.5, 36], [-4.5, 36], [-2.5, 46], [0, 57]], 4.2, 6.6), XAM_TAU]);                     /* sàn mũi cao */
    L.push([hop(8, 5, 12).translate(0, 7, 22), XAM_TAU], [hop(6, 3.5, 6).translate(0, 11, 24), XAM_TAU], [hop(6.2, 1.1, 2.2).translate(0, 12.3, 27.2), KINH]);   /* đài chỉ huy */
    L.push([tru(0.35, 0.45, 18, 8).translate(0, 20, 20), XAM2], [hop(7, 0.3, 0.3).translate(0, 25, 20), XAM2], [hop(2.2, 1.4, 0.6).translate(0, 22.5, 20.5), XAM2]);   /* cột ăng-ten, ra-đa */
    L.push([tru(2.2, 2.4, 7, 14).translate(0, 8, 6).scale(1, 1, 1.4), XAM2], [tru(2.2, 2.4, 7, 14).translate(0, 8, -3).scale(1, 1, 1.35), XAM2]);   /* hai ống khói */
    L.push([tru(2.25, 2.25, 0.8, 14).translate(0, 11.6, 6).scale(1, 1, 1.4), 0x2a2a2a], [tru(2.25, 2.25, 0.8, 14).translate(0, 11.6, -3).scale(1, 1, 1.35), 0x2a2a2a]);
    L.push([hop(7, 3.5, 16).translate(0, 6, -18), XAM_TAU], [hop(5, 3, 7).translate(0, 9, -20), XAM_TAU]);
    return gop(L); })();
  const thapPhao = gop([[hop(3.2, 2.4, 4.4).translate(0, 1.2, 0), XAM_TAU], [hop(3.0, 0.5, 3.4).translate(0, 2.55, -0.3), XAM2]]);
  const nongPhao = gop([[doc(tru(0.11, 0.13, 5.5, 8)).translate(0, 0, 2.75), XAM2]]);
  VT.khuTruc = (so = '') => { const g = new THREE.Group(); g.add(new THREE.Mesh(kt, vc)); const P = [];
    for (const [z, y] of [[44, 6.6], [35, 8.8], [-28, 7.8], [-37, 4.4], [-46, 4.4]]) { const t = new THREE.Group(); t.position.set(0, y, z); t.add(new THREE.Mesh(thapPhao, vc));
      const n = new THREE.Mesh(nongPhao, vc); n.position.set(0, 1.25, 2.1); t.add(n); if (z < 0) t.rotation.y = Math.PI; g.add(t); P.push({ t, n }); }
    for (const s of [-1, 1]) { const m = chu(so, 6, 3.2, '#f0f0ea'); m.position.set(s * 6.05, 2.6, 46); m.rotation.y = s * Math.PI / 2; g.add(m); }
    g.userData = { phao: P, loai: 'kt' }; return g; };
  /* ngắm: hướng thế giới (rad), giật: 0..1 */
  VT.khuTrucNgam = (g, huongTG, nang = 0.25, giat = 0) => { for (const { t, n } of g.userData.phao) { t.rotation.y = huongTG - g.rotation.y; n.rotation.x = -nang; n.position.z = 2.1 - 0.9 * giat; } };
  VT.dauNong = (g, i) => { const { n } = g.userData.phao[i]; return n.localToWorld(V3(0, 0, 5.6)); };

  // ---------------------------------------------------------------- tàu đổ bộ LST (lớp Terrebonne Parish, 1952–54): dài ~117 m, rộng ~17 m, cửa mũi hai cánh + cầu dốc, đài chỉ huy phía đuôi — MINH HOẠ
  const lst = (() => { const L = [];
    const vo = [[0, 58.5], [4, 57.5], [7.5, 54], [8.5, 48], [8.5, -54], [7.8, -58], [-7.8, -58], [-8.5, -54], [-8.5, 48], [-7.5, 54], [-4, 57.5], [0, 58.5]];
    L.push([dunBang(vo, -3, 0.2), 0x55595b], [dunBang(vo, 0.2, 6.5), XAM_TAU], [dunBang(vo.map(([x, z]) => [x * 0.98, z * 0.99]), 6.5, 6.7), BOONG]);
    L.push([hop(15, 7, 18).translate(0, 10, -44), XAM_TAU], [hop(11, 4, 9).translate(0, 15.5, -42), XAM_TAU], [hop(11.2, 1.1, 1.5).translate(0, 16.4, -37.6), KINH]);
    L.push([tru(0.35, 0.45, 14, 8).translate(0, 22, -42), XAM2], [hop(2.2, 6, 3).translate(0, 15, -51), XAM2]);
    for (const s of [-1, 1]) for (const z of [-20, 0, 20]) L.push([hop(0.4, 4, 0.4).translate(s * 7.2, 8.7, z), XAM2], [hop(2.4, 0.3, 0.4).translate(s * 6.2, 10.6, z), XAM2]);   /* cần cẩu xuồng */
    L.push([hop(16.6, 0.1, 0.1).translate(0, 6.75, 52), 0x3a3a3a]);                                                                /* đường ghép cửa mũi */
    return gop(L); })();
  VT.lst = (so = '') => { const g = new THREE.Group(); g.add(new THREE.Mesh(lst, vc));
    for (const s of [-1, 1]) { const m = chu(so, 8, 4, '#f0f0ea'); m.position.set(s * 8.55, 4.0, 40); m.rotation.y = s * Math.PI / 2; g.add(m); } g.userData = { loai: 'lst' }; return g; };
  /* xuồng đổ bộ LCVP (11 m, cửa dốc mũi bằng thép, chở 36 lính) */
  const lcvpThan = gop([[dun([[-5.4, -0.6], [3.8, -0.6], [3.8, 1.4], [-5.4, 1.4]], 3.2), 0x5f6662], [hop(3.0, 0.1, 8.8).translate(0, 0.0, -0.8), 0x3d403c], [hop(1.0, 1.3, 1.2).translate(-0.9, 1.6, -4.4), 0x5f6662]]);
  const lcvpCua = gop([[hop(2.9, 2.0, 0.12).translate(0, 1.0, 0), 0x5a615d]]);
  VT.lcvp = () => { const g = new THREE.Group(); g.add(new THREE.Mesh(lcvpThan, vc)); const c = new THREE.Mesh(lcvpCua, vc); c.position.set(0, -0.6, 3.85); g.add(c); g.userData = { cua: c, loai: 'lcvp' }; return g; };
  VT.lcvpCap = (g, mo) => { g.userData.cua.rotation.x = mo * 1.35; };

  // ---------------------------------------------------------------- A-4 Skyhawk (cường kích hải quân, TQLC): dài 12,2 m, sải cánh 8,4 m, cánh tam giác — MINH HOẠ hình khối
  const a4 = (() => { const L = [], XAM_A4 = 0xb7bab6, TRANG = 0xe3e3de;
    L.push([doc(tru(0.55, 0.7, 7.5, 12)).translate(0, 1.0, 0.2), XAM_A4], [doc(tru(0.05, 0.55, 2.6, 12)).translate(0, 1.0, 5.25), XAM_A4], [doc(tru(0.5, 0.3, 2.4, 12)).translate(0, 1.05, -4.7), XAM_A4]);
    L.push([cau(0.5, 10, 6).scale(0.7, 0.7, 1.6).translate(0, 1.55, 2.8), KINH]);
    L.push([dunBang([[0, 1.2], [4.2, -2.6], [4.2, -3.6], [0, -3.2], [-4.2, -3.6], [-4.2, -2.6], [0, 1.2]], 0.75, 0.95), TRANG]);
    L.push([dun([[-3.4, 1.4], [-5.9, 3.6], [-6.4, 3.6], [-5.6, 1.4]], 0.18), XAM_A4], [dunBang([[0, -4.6], [1.7, -6.0], [-1.7, -6.0], [0, -4.6]], 1.5, 1.6), XAM_A4]);
    for (const s of [-1, 1]) L.push([doc(tru(0.32, 0.36, 1.2, 10)).translate(s * 0.75, 1.15, 1.6), XAM_A4], [doc(tru(0.2, 0.2, 2.2, 8)).translate(s * 2.2, 0.55, -0.6), 0x6b6f6a]);   /* cửa hút gió, bom */
    return gop(L); })();
  VT.a4 = () => { const g = new THREE.Group(); g.add(new THREE.Mesh(a4, vc)); g.userData = { loai: 'a4' }; return g; };

  // ---------------------------------------------------------------- cối 60 mm, 82 mm (bộ đội ta): nòng + bàn đế + giá hai chân — MINH HOẠ hình khối
  VT.coi = (co = 82) => { const k = co === 60 ? 0.72 : 1, L = [];
    L.push([tru(0.045 * k + 0.01, 0.05 * k + 0.012, 1.25 * k, 10).translate(0, 0.62 * k, 0).rotateX(-0.85).translate(0, 0.05, -0.08), 0x2e3328]);
    L.push([tru(0.28 * k, 0.32 * k, 0.06, 14).translate(0, 0.03, -0.42 * k), 0x2b2c26]);
    for (const s of [-1, 1]) L.push([tru(0.016, 0.016, 0.85 * k, 6).rotateZ(s * 0.32).translate(s * 0.15 * k, 0.4 * k, 0.32 * k), 0x2e3328]);
    L.push([hop(0.22 * k, 0.12 * k, 0.1 * k).translate(0.12 * k, 0.62 * k, 0.25 * k), 0x262822]);
    const g = new THREE.Group(); g.add(new THREE.Mesh(gop(L), vc)); g.userData = { co, mieng: V3(0, 0.05 + Math.cos(0.85) * 1.25 * k, -0.08 + Math.sin(0.85) * 1.25 * k) }; return g; };
  /* đạn cối xếp hòm (cận cảnh) */
  VT.homDan = () => new THREE.Mesh(gop([[hop(0.55, 0.22, 0.32).translate(0, 0.11, 0), 0x4b4a2e], [hop(0.5, 0.04, 0.28).translate(0, 0.24, 0), 0x3d3c26]]), vc);
  // ---------------------------------------------------------------- súng máy (bộ đội ta, trên giá ba chân) — MINH HOẠ, chưa định loại theo ảnh tư liệu
  VT.sungMay = () => { const L = [[doc(tru(0.03, 0.035, 1.1, 8)).translate(0, 0.52, 0.55), 0x1f211d], [hop(0.12, 0.16, 0.6).translate(0, 0.52, 0.0), 0x2a2b26], [hop(0.06, 0.1, 0.3).translate(0, 0.48, -0.42), 0x5a3e24],
      [hop(0.16, 0.12, 0.16).translate(0.12, 0.5, 0.05), 0x4b4a2e]];
    for (const a of [0, 2.2, -2.2]) L.push([tru(0.015, 0.015, 0.6, 6).rotateX(0.6).translate(0, 0.25, 0.18).rotateY(a), 0x1f211d]);
    return new THREE.Mesh(gop(L), vc); };
  // ---------------------------------------------------------------- vật dụng: máy vô tuyến (mang vai, MINH HOẠ), bản đồ trên bàn, lều chỉ huy, mũ sắt, bi đông, xẻng
  VT.vatDung = (loai) => { const L = [];
    if (loai === 'radio') L.push([hop(0.3, 0.38, 0.12).translate(0, 0.19, 0), 0x4a4d34], [hop(0.24, 0.06, 0.1).translate(0, 0.4, 0), 0x2b2c26], [tru(0.006, 0.006, 1.6, 4).translate(0.1, 1.2, 0), 0x1d1d1d]);
    if (loai === 'mu') L.push([cau(0.15, 12, 6).scale(1, 0.75, 1.15).translate(0, 0.04, 0), 0x45502f]);
    if (loai === 'bidong') L.push([tru(0.06, 0.06, 0.2, 10).scale(1.3, 1, 0.8).translate(0, 0.1, 0), 0x50553a], [tru(0.015, 0.015, 0.04, 6).translate(0, 0.22, 0), 0x2b2b26]);
    if (loai === 'xeng') L.push([hop(0.03, 0.6, 0.03).translate(0, 0.3, 0), 0x6e5536], [hop(0.16, 0.2, 0.01).translate(0, 0.02, 0), 0x3b3d38]);
    if (loai === 'tuithuoc') L.push([hop(0.22, 0.16, 0.1).translate(0, 0.08, 0), 0x7a7656], [hop(0.07, 0.07, 0.005).translate(0, 0.1, 0.051), 0xc02a20], [hop(0.025, 0.07, 0.006).translate(0, 0.1, 0.051), 0xf0f0f0]);
    if (loai === 'bandan') { const m = new THREE.Group(); for (let i = 0; i < 12; i++) m.add(new THREE.Mesh(tru(0.012, 0.012, 0.07, 6).rotateZ(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xb8913a }))), m.children[i].position.set(0, 0.012, i * 0.025); return m; }
    return new THREE.Mesh(gop(L), vc); };
  VT.ban = (anh) => { const g = new THREE.Group(); g.add(new THREE.Mesh(gop([[hop(2.4, 0.06, 1.4).translate(0, 0.9, 0), 0x6e5a3c], ...[[-1.1, -0.6], [1.1, -0.6], [-1.1, 0.6], [1.1, 0.6]].map(([x, z]) => [hop(0.06, 0.9, 0.06).translate(x, 0.45, z), 0x5a4630])]), vc));
    if (anh) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.2).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: anh })); m.position.y = 0.94; g.add(m); } return g; };
  VT.leu = (w = 8, d = 6) => new THREE.Mesh(gop([[hop(w, 2.2, d).translate(0, 1.1, 0), 0x5b6142], [dun([[-d / 2, 0], [d / 2, 0], [0, 1.6]], w + 0.4).translate(0, 2.2, 0), 0x4f5539]]), vc2);
  // ---------------------------------------------------------------- làng quê Quảng Ngãi (MINH HOẠ): nhà tranh vách đất, bụi tre, dừa, cây vườn
  VT.nhaTranh = gop([[hop(6, 2.3, 4).translate(0, 1.15, 0), 0x9c8462], [dun([[-2.6, 0], [2.6, 0], [0, 2.2]], 6.8).translate(0, 2.3, 0), 0x8a7446], [hop(1.0, 1.7, 0.08).translate(0, 0.85, 2.02), 0x3b2e22]]);
  VT.tre = gop([...Array.from({ length: 7 }, (_, i) => { const a = i * 0.9, r = 0.8 + (i % 3) * 0.5; return [new THREE.ConeGeometry(1.5 + (i % 2), 9 + (i % 4), 6).translate(Math.sin(a) * r, 4.5 + (i % 4) * 0.5, Math.cos(a) * r).rotateZ(Math.sin(a) * 0.12).rotateX(Math.cos(a) * 0.12), i % 2 ? 0x4f6e32 : 0x5f7d3a]; })]);
  VT.dua = gop([[tru(0.15, 0.22, 9, 6).translate(0, 4.5, 0).rotateZ(0.12), 0x6b5a44], ...Array.from({ length: 8 }, (_, i) => [hop(0.5, 0.06, 4.2).translate(0, 0, 2.0).rotateX(0.45).rotateY(i * Math.PI / 4).translate(1.1, 9.0, 0), 0x55732f])]);
  VT.cay = gop([[tru(0.2, 0.3, 3, 6).translate(0, 1.5, 0), 0x5a4632], [new THREE.IcosahedronGeometry(2.6, 0).scale(1, 0.85, 1).translate(0, 4.6, 0), 0x4b6a31]]);
  VT.bui = gop([[new THREE.IcosahedronGeometry(1.3, 0).scale(1.2, 0.7, 1).translate(0, 0.7, 0), 0x587236]]);
  VT.vc = vc; VT.gop = gop; VT.chu = chu; VT.hop = hop; VT.tru = tru; VT.dun = dun;
}
// ================================================================== VẠN TƯỜNG 1965 · dàn cảnh V0.1 (30/11/2026)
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
    { const c0 = NY.clone().add(V3(-60, 0, 150)); for (let i = 0; i < 4; i++) { const co = i < 2 ? 60 : 82, x = c0.x + (i % 2) * 22 - 11 + (i >= 2 ? 40 : 0), z = c0.z + Math.floor(i / 2) * 8; const g = VT.coi(co); g.position.set(x, hG(x, z) - 0.25, z); g.rotation.y = huong(g.position, LA); scene.add(g);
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
    VTX.dd = [datTau(VT.khuTruc('DD 821'), kc(1900, -900), Math.atan2(F_NGANG.x, F_NGANG.z)), datTau(VT.khuTruc('DD 712'), kc(2300, 1300), Math.atan2(-F_NGANG.x, -F_NGANG.z))];
    VTX.lst = [datTau(VT.lst('1159'), kc(1250, -250), Math.atan2(-F_BIEN.x, -F_BIEN.z)), datTau(VT.lst('1160'), kc(1350, 500), Math.atan2(-F_BIEN.x, -F_BIEN.z))];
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
    const loat = (w0, w1, nhip) => { for (let w = w0, k = 0; w < w1; w += nhip, k++) { const d = k % 2, P = MT_PH[(k * 3) % MT_PH.length].clone().add(V3((bam(k, 1, 2) - 0.5) * 120, 0, (bam(k, 2, 3) - 0.5) * 120)); P.y = hG(P.x, P.z);
      VTX.ban.push({ w, d, i: k % 5, P }); no(w + 2.2, P, 14); } };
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
    // ---------- 105 mm (mẫu gói Khe Sanh), M48A3, UH-1H (UH-1B MINH HOẠ) — tải sau
    glbLoad('data/xe/m48a3.glb').then((g) => { VTX.m48 = VTX.m48D.map((D) => { const o = g.scene.clone(true); o.visible = false; scene.add(o); const N = {}; o.traverse((c) => { if (c.name) N[c.name] = c; if (c.isMesh) c.frustumCulled = false; });
        const x = []; o.traverse((c) => { if (c.morphTargetDictionary && /xich/.test(c.name + (c.parent ? c.parent.name : ''))) x.push(c); }); return { o, N, xich: x, D }; }); napSan(VTX.m48[0].o); }).catch((e) => console.warn('M48A3', e));
    glbLoad('data/may-bay/uh1h.glb').then((g) => { VTX.ub = [0, 1].map(() => { const o = g.scene.clone(true); o.visible = false; scene.add(o); const N = {}; o.traverse((c) => { if (c.name) N[c.name] = c; }); return { o, N }; }); napSan(VTX.ub[0].o); }).catch((e) => console.warn('UH-1', e));
    glbLoad('data/phao/m2a1-105mm.glb').then((g) => { VTX.p105 = [0, 1, 2].map((i) => { const o = g.scene.clone(true), x = VTX.p105c.x + (i - 1) * 22, z = VTX.p105c.z + (i % 2) * 10; o.position.set(x, hG(x, z), z); o.rotation.y = huong(o.position, NH); scene.add(o); return o; }); napSan(VTX.p105[0]); }).catch((e) => console.warn('105', e));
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
    glbLoad('data/xe/xe-tai.glb').then((g) => { VG.xe = [0, 1, 2].map((i) => { const o = g.scene.clone(true); o.visible = false; scene.add(o); return o; }); }).catch(() => {});
    /* hạm đội ngoài khơi Vạn Tường (C05: đêm 17/8 tập kết) và tàu đổ bộ minh hoạ ngoài khơi Chu Lai (C02-02) */
    let best = 0, bd = 1e9; for (let k = 0; k < 36; k++) { const a = k / 36 * 6.28; let d = 0; while (d < 6000 && hG(VTV.x + Math.sin(a) * d, VTV.z + Math.cos(a) * d) > tideNow) d += 30; if (d < bd) { bd = d; best = a; } }
    const FB = V3(Math.sin(best), 0, Math.cos(best)), FN = V3(FB.z, 0, -FB.x); BIENV = VTV.clone().addScaledVector(FB, bd); VG.FB = FB; VG.FN = FN;
    const tau = (o, p, yaw) => { o.position.set(p.x, tideNow, p.z); o.rotation.y = yaw; scene.add(o); VG.tau.push(o); return o; };
    VG.ham = [tau(VT.khuTruc('DD 821'), BIENV.clone().addScaledVector(FB, 3200).addScaledVector(FN, -1500), Math.atan2(FN.x, FN.z)), tau(VT.khuTruc('DD 712'), BIENV.clone().addScaledVector(FB, 3800).addScaledVector(FN, 1800), Math.atan2(FN.x, FN.z)),
      tau(VT.lst('1159'), BIENV.clone().addScaledVector(FB, 2400), Math.atan2(-FB.x, -FB.z)), tau(VT.lst('1160'), BIENV.clone().addScaledVector(FB, 2600).addScaledVector(FN, 600), Math.atan2(-FB.x, -FB.z))];
    for (const o of VG.ham) if (!trongR(o.position, 0.96)) { const k = (R * 0.94) / Math.hypot(o.position.x, o.position.z); o.position.x *= k; o.position.z *= k; }
    VG.lcvp = [0, 1, 2].map((i) => { const o = VT.lcvp(), L = VG.ham[2]; const p = L.position.clone().addScaledVector(FN, -22 - i * 6).addScaledVector(FB, -30 + i * 14); o.position.set(p.x, tideNow, p.z); o.rotation.y = L.rotation.y; scene.add(o); return o; });
    VG.tauCL = [0, 1].map((i) => { const B = PM('baichulai'); const o = VT.lst('' + (1150 + i)); o.position.set(B.x + 900 + i * 500, tideNow, B.z - 1100 - i * 300); o.rotation.y = 3.6; if (!trongR(o.position)) o.visible = false; scene.add(o); return o; });
    { const c = taoCo('co-my', 3.2, 6); VG.ham[2].add(c); c.position.set(0, 21, -47); }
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
        for (const e of L) { const a = w - e.w; if (a < 0 || a > 1.4) continue; const m = VT.dauNong(D, e.i % 5); dom(true, 0xffd090, m.x, m.y, m.z, 6 + a * 10, 0.95 * (1 - a / 1.4)); dom(false, 0x8d8a84, m.x + a * 4, m.y + a * 6, m.z, 8 + a * 22, 0.55 * (1 - a / 1.4)); if (a < 0.15) denNo(m, 40, 1); } }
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
        const s = (r.d / 0.1749) % 2; for (const m of X.xich) { const I = m.morphTargetInfluences, Dd = m.morphTargetDictionary; if (!I || !Dd) continue; if (Dd.chay1 !== undefined) I[Dd.chay1] = s < 1 ? s : 2 - s; if (Dd.chay2 !== undefined) I[Dd.chay2] = s < 1 ? 0 : s - 1; }
        for (const [n, c] of Object.entries(X.N)) if (/^banh/.test(n)) c.rotation.x = r.d / (/banh_do/.test(n) ? 0.15 : /banh_(chu|dan)/.test(n) ? 0.3 : 0.33);
        if (X.N.thap) X.N.thap.rotation.y = (X.D.i - 1) * 0.35 + Math.sin(w * 0.2 + X.D.i) * 0.25;
        if (r.hong) { const a = w - X.D.hong; if (a < 1.2) { dom(true, 0xffb060, r.p.x, r.p.y + 2.5, r.p.z, 10 + a * 18, 0.95 * (1 - a / 1.2)); denNo(r.p.clone().add(V3(0, 3, 0)), 30, 1 - a / 1.2); }
          const k = (scn.id === 'C13' || scn.id === 'C14' || shot.id === 'C10-06') ? 0 : 1; if (k) for (let j = 0; j < 6; j++) { const u = (w * 0.35 + j / 6) % 1; dom(false, 0x2b2824, r.p.x + u * 10, r.p.y + 3 + u * 26, r.p.z - u * 4, 3 + u * 12, 0.55 * (1 - u)); if (j < 2 && a < 60) dom(true, 0xff7a2a, r.p.x, r.p.y + 2 + u * 2, r.p.z, 3 - u * 2, 0.7 * (1 - u)); } }
        else if (X.chay) for (let j = 0; j < 2; j++) { const u = (w * 0.9 + j / 2 + X.D.i * 0.3) % 1; dom(false, 0xb09878, r.p.x - r.f.x * (4 + u * 10), r.p.y + 0.6 + u * 2.5, r.p.z - r.f.z * (4 + u * 10), 2 + u * 6, 0.35 * (1 - u)); } }
      if (VTX.diTich) VTX.diTich.visible = shot.id === 'C10-06' || shot.id === 'C13-06' || shot.id === 'C14-04' || (scn.id === 'C14' && shot.id !== 'C14-02');
      // UH-34D
      VTX.dUH.forEach((D, k) => { const o = VTX.uh[k], r = uhViTri(D, w); o.visible = !!r && scn.id !== 'C12' && scn.id !== 'C13' && scn.id !== 'C14' || (shot.id === 'C14-02' && !!r); if (!o.visible) return;
        datBay(o, r.p, r.f, r.nghieng, r.nghieng * 0.6); VT.uh34Cap(o, w, r.v, r.mo);
        if (r.p.y - hG(r.p.x, r.p.z) < 30) for (let j = 0; j < 5; j++) { const u = (w * 1.6 + j / 5) % 1, a = j * 1.25 + w; const g = hG(r.p.x, r.p.z); dom(false, 0xb8a37e, r.p.x + Math.sin(a) * (4 + u * 14), g + 0.8 + u * 2, r.p.z + Math.cos(a) * (4 + u * 14), 3 + u * 8, 0.38 * (1 - u) * (1 - (r.p.y - g) / 30)); } });   /* bụi cánh quạt */
      // UH-1B hộ tống: bay vòng quanh bãi đáp (C06 câu 9 → hết C07)
      if (VTX.ub) VTX.ub.forEach((U, j) => { const on = w >= M('C06', 8) && w < H('C07').t1 && !['C12', 'C13', 'C14'].includes(scn.id); U.o.visible = on; if (!on) return; const a = w * 0.12 + j * Math.PI, c = LA.clone(), r_ = 520;
        const p = V3(c.x + Math.sin(a) * r_, c.y + 140 + j * 20, c.z + Math.cos(a) * r_), f = V3(Math.cos(a), 0, -Math.sin(a)); datBay(U.o, p, f, -0.25, 0.08);
        if (U.N.canh_quat) U.N.canh_quat.rotation.z = w * 34; if (U.N.canh_quat_duoi) U.N.canh_quat_duoi.rotation.x = w * 170; });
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
    C['C01-03'] = vat(lvtO(1), 7.5, 1.4, 4, 0, 1.0, 8, 46, [7, 1.6, -1]);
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
    C['C06-02'] = vat(() => VTX.dd[0], 8, 9.5, 53, 0, 7.6, 45, 46, [6, 9, 51]);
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
    C['C04-02'] = vat(() => VG.ham[0], 8, 9.5, 53, 0, 7.6, 45, 46, [6, 9, 51]);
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
      gx('Tàu khu trục Mỹ — pháo hạm 127 mm (mẫu MINH HOẠ)', () => (VTX.dd[0].visible ? VTX.dd[0].position : null), 30, 9000, 'hero ly dich');
      gx('Tàu đổ bộ LST Mỹ (mẫu MINH HOẠ)', () => (VTX.lst[0].visible ? VTX.lst[0].position : null), 26, 9000, 'hero ly dich');
      gx('Xe lội nước LVTP-5 (TQLC Mỹ)', () => { const X = VTX.lvt.find((X) => X.o.visible); return X ? X.o.position : null; }, 4, 1500, 'hero ly dich');
      gx('Trực thăng UH-34D (TQLC Mỹ)', () => { const o = VTX.uh.find((o) => o.visible); return o ? o.position : null; }, 6, 2500, 'hero ly dich');
      gx('Trực thăng UH-1B hộ tống (mẫu UH-1H, MINH HOẠ)', () => (VTX.ub && VTX.ub[0].o.visible ? VTX.ub[0].o.position : null), 5, 2500, 'hero ly dich');
      gx('Cường kích A-4 Skyhawk (mẫu MINH HOẠ)', () => { const A = VTX.a4.find((A) => A.o.visible); return A ? A.o.position : null; }, 5, 4000, 'hero ly dich');
      gx('Xe tăng M48A3 (TQLC Mỹ)', () => (VTX.m48 && VTX.m48[2].o.visible ? VTX.m48[2].o.position : null), 5, 1500, 'hero ly dich');
      gx('Cối 82 mm, 60 mm — Trung đoàn 1 (vị trí MINH HOẠ)', () => VTX.coi[2].position, 2.5, 700);
      gx('Súng máy — quân Giải phóng (MINH HOẠ)', () => (VTX.sm ? VTX.sm.position : null), 1.6, 400);
      gx('Pháo 105 mm M101A1 Mỹ (vị trí MINH HOẠ)', () => (VTX.p105 ? VTX.p105[1].position : null), 4, 900, 'hero ly dich');
      gx('Khu di tích chiến hào thép Lộc Tự (hôm nay, MINH HOẠ)', () => (VTX.diTich && VTX.diTich.visible ? VTX.diTich.position : null), 8, 1500);
      for (const h of HAO) if (h.ten) { const q = haoDiem(h.pts, 0.5); gx('Giao thông hào ' + h.ten + ' (MINH HOẠ)', () => V3(q.x, hG(q.x, q.z), q.z), 3, 600); }
    } else {
      gx('Sân bay Chu Lai — đường băng SATS 1965 (MINH HOẠ)', () => CL, 20, 30000, 'hero ly dich');
      gx('Trực thăng UH-34D (TQLC Mỹ)', () => VG.uh[0].position, 6, 3000, 'hero ly dich');
      gx('Xe lội nước LVTP-5', () => VG.lvt[0].position, 4, 3000, 'hero ly dich');
      gx('Tàu khu trục Mỹ (MINH HOẠ)', () => VG.ham[0].position, 30, 30000, 'hero ly dich');
      gx('Tàu đổ bộ LST Mỹ (MINH HOẠ)', () => VG.ham[2].position, 26, 30000, 'hero ly dich');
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
if (XEX.ghimND) XEX.ghimND(); for (const f of GHIM_SAU) f();
for (const [text, get, dy] of HERO_PINS) { const L = addLabel(text, 0, 0, 'hero ly', { grp: 'hero', maxDist: 1200 }); L.dyn = get; L.dy = dy || 3.4; }
DAN.dat = (t) => { dongXoa(); TRV.count = 0; BUI.n = 0; if ($('ly-nv').checked) for (const f of DAM) { try { f(t, T); } catch (e) { if (!f.loi) { f.loi = 1; console.error('Lỗi đám đông', e); } } } for (let i = BUI.n; i < BUI.pool.length; i++) BUI.pool[i].visible = false; TRV.instanceMatrix.needsUpdate = true; if (TRV.instanceColor) TRV.instanceColor.needsUpdate = true; dongXong($('ly-nv').checked); };   // mọi đám đông vẽ chung một lượt
//@@ s40

function updateLabels() {
  const w = innerWidth, h = innerHeight, showA = $('ly-lbl').checked, showP = $('ly-pin').checked;
  for (const L of labels) {
    let on = L.cls === 'pin' || L.cls === 'pin done' ? showP : showA;
    if (on && L.show && !L.show()) on = false;
    if (on && L.dyn) { const p = L.dyn(); if (!p) on = false; else { L.x = p.x; L.z = p.z; L.hy = p.y + L.dy; } }
    if (on) {
      const y = L.dyn ? L.hy : L.yFn ? L.yFn() : Math.max(hG(L.x, L.z), tideNow) + 2;
      v3.set(L.x, y, L.z);
      if (v3.distanceTo(camera.position) > L.maxDist) on = false;
      v3.project(camera);
      if (v3.z > 1 || Math.abs(v3.x) > 1.1 || Math.abs(v3.y) > 1.1) on = false;
      if (on) { L.el.style.left = ((v3.x + 1) / 2) * w + 'px'; L.el.style.top = ((1 - v3.y) / 2) * h - 2 + 'px'; }
    }
    L.el.style.display = on ? '' : 'none';
  }
}
//@@ s41
const VIEWS = (() => {
  const v = (k, d, az, el) => { const [la, lo] = MOC[k]; return [LLx(la, lo), LLz(la, lo), d, az, el]; };
  if (TANG === 'vung') return { all: [0, 0, R * 1.9, 180, 40], chulai: v('chulai', 6000, 200, 35), vantuong: v('vantuong', 9000, 200, 35) };
  return { all: [0, 0, R * 1.9, 180, 40], bai: v('bai', 1500, 250, 30), ngochuong: v('ngochuong', 1500, 200, 30), loctu: v('loctu', 1500, 200, 30), vantuong: v('vantuong', 1800, 200, 30) };
})();
{ // 2.2: nút đổi tầng địa hình (tải lại trang ở cùng thời điểm phim)
  const b = document.createElement('button'); b.className = 'tang'; b.textContent = TANG === 'van-tuong' ? '⇄ Chu Lai – Vạn Tường' : '⇄ Bán đảo Vạn Tường';
  b.title = 'Đổi tầng địa hình (tải lại sa bàn tại cùng thời điểm)'; b.onclick = () => doiTang(TANG === 'van-tuong' ? 'vung' : 'van-tuong', T, playing);
  const vw = $('views'); if (vw) vw.prepend(b);
}
//@@ s42
function drawMinimap() {
  if ($('minimap').hidden || getComputedStyle($('minimap')).display === 'none') return;
  const w = 300, iw = mmImg.width, ih = mmImg.height, s0 = ((HALF - R) / (2 * HALF)), s1 = (2 * R) / (2 * HALF);
  mmx.clearRect(0, 0, w, w); mmx.save(); mmx.beginPath(); mmx.arc(w / 2, w / 2, w / 2 - 1, 0, 7); mmx.clip();
  mmx.drawImage(mmImg, s0 * iw, s0 * ih, s1 * iw, s1 * ih, 0, 0, w, w);
  for (const A of anchors.values()) { const [px, py] = mmPx(A.x, A.z); mmx.fillStyle = A.big ? '#d8705a' : 'rgba(226,183,104,.9)'; mmx.fillRect(px - 2.5, py - 2.5, 5, 5); }
  for (const P of pins.values()) { const [px, py] = mmPx(P.x, P.z); mmx.fillStyle = '#d8705a'; mmx.beginPath(); mmx.arc(px, py, 3.5, 0, 7); mmx.fill(); }
  for (const X of XE) if (X.obj.visible) { const [px, py] = mmPx(X.obj.position.x, X.obj.position.z); mmx.fillStyle = '#c0392b'; mmx.fillRect(px - 3, py - 3, 6, 6); }
  const tg = appMode === 'film' && !userCam ? camLook : controls.target;
  const [tx, ty] = mmPx(tg.x, tg.z), [cx, cy] = mmPx(camera.position.x, camera.position.z);
  mmx.strokeStyle = 'rgba(255,240,210,.9)'; mmx.lineWidth = 2; mmx.beginPath(); mmx.moveTo(cx, cy); mmx.lineTo(tx, ty); mmx.stroke();
  mmx.fillStyle = '#e2b768'; mmx.beginPath(); mmx.arc(tx, ty, 5, 0, 7); mmx.fill(); mmx.strokeStyle = '#23190d'; mmx.lineWidth = 1.5; mmx.stroke();
  mmx.restore(); mmx.strokeStyle = 'rgba(222,180,110,.6)'; mmx.lineWidth = 2; mmx.beginPath(); mmx.arc(w / 2, w / 2, w / 2 - 1, 0, 7); mmx.stroke();
  mmx.fillStyle = '#e2b768'; mmx.font = 'bold 18px sans-serif'; mmx.textAlign = 'center'; mmx.fillText('B', w / 2, 22);
}
mm.addEventListener('click', (e) => {
  const r = mm.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
  const x = -R + u * 2 * R, z = -R + v * 2 * R; if (Math.hypot(x, z) > R) return;
  flyTo(x, z, clamp(camera.position.distanceTo(controls.target), R * 0.05, R * 1.5));
});
$('mmLeg').textContent = 'Bấm để bay tới · ô vàng: mốc, điểm cao';
//@@ s43
function renderList() {
  $('n-pins').textContent = pins.size; $('n-moves').textContent = moves.size; $('n-all').textContent = pins.size + moves.size;
  const list = $('list'); list.replaceChildren(); const who = (id) => (id && id === myId ? 'Anh' : names[id] || 'Ai đó');
  if (tab === 'pins') {
    const arr = [...pins.entries()].sort((a, b) => (a[1].doc.status === 'xong') - (b[1].doc.status === 'xong') || String(b[1].doc.created).localeCompare(String(a[1].doc.created)));
    if (!arr.length) { const e = document.createElement('div'); e.className = 'empty'; e.textContent = 'Chưa có ghi chú. Chọn “＋ Ghi chú” rồi bấm lên sa bàn tại chỗ cần góp ý: hướng tiến công, vị trí mục tiêu, đường xe, sai lệch sử liệu…'; list.append(e); }
    for (const [id, P] of arr) {
      const d = P.doc, it = document.createElement('div'); it.className = 'item' + (d.status === 'xong' ? ' done' : '');
      const h = document.createElement('h3'); h.textContent = d.title; const m = document.createElement('div'); m.className = 'meta';
      const chip = document.createElement('span'); chip.className = 'chiplet c-' + d.cat; chip.textContent = CAT[d.cat] || d.cat;
      const sp = document.createElement('span'); sp.textContent = `${who(d.author)} · ${fmtTime(d.updated || d.created)}${d.canh ? ' · ' + d.canh : ''}`;
      m.append(chip, sp); it.append(h, m);
      if (d.text) { const p = document.createElement('p'); p.textContent = d.text; it.append(p); }
      const acts = document.createElement('div'); acts.className = 'acts'; acts.append(btn('Bay tới', () => flyTo(P.x, P.z, 500)), btn('Sửa', () => openDialog(id)), btn(d.status === 'xong' ? 'Mở lại' : 'Đã xử lý', () => toggleDone(id)));
      it.append(acts); list.append(it);
    }
    resolveNames(arr.map(([, P]) => P.doc.author));
  } else {
    const arr = [...moves.values()].sort((a, b) => String(b.updated).localeCompare(String(a.updated)));
    if (!arr.length) { const e = document.createElement('div'); e.className = 'empty'; e.textContent = 'Chưa dời mốc nào. Chọn “✋ Kéo mốc” rồi kéo các mốc vàng tới vị trí đúng.'; list.append(e); }
    for (const d of arr) {
      const it = document.createElement('div'); it.className = 'item mv'; const h = document.createElement('h3'); h.textContent = d.label;
      const m = document.createElement('div'); m.className = 'meta'; m.textContent = `Dời ${Math.round(Math.hypot(d.x - d.from_x, d.z - d.from_z))} m · ${who(d.author)} · ${fmtTime(d.updated)}`;
      const acts = document.createElement('div'); acts.className = 'acts'; acts.append(btn('Bay tới', () => flyTo(d.x, d.z, 500)), btn('Trả về vị trí cũ', () => undoMove(d.name)));
      it.append(h, m, acts); list.append(it);
    }
    resolveNames(arr.map((d) => d.author));
  }
}
$('export').onclick = async () => {
  const out = { du_an: 'Sa bàn Chiến dịch Hồ Chí Minh 1975', tang: TANG, xuat_luc: nowIso(), goc_toa_do: [META.lat0, META.lon0],
    ghi_chu: [...pins.values()].map((P) => ({ loai: CAT[P.doc.cat], tieu_de: P.doc.title, noi_dung: P.doc.text, trang_thai: P.doc.status, canh: P.doc.canh, lat: P.doc.lat, lon: P.doc.lon, x: P.doc.x, z: P.doc.z })),
    moc_da_doi: [...moves.values()].map((d) => ({ moc: d.name, ten: d.label, tu: [d.from_lat, d.from_lon], den: [d.lat, d.lon], do_dich_m: Math.round(Math.hypot(d.x - d.from_x, d.z - d.from_z)) })) };
  const txt = JSON.stringify(out, null, 1);
  try { await navigator.clipboard.writeText(txt); $('export').textContent = 'Đã sao chép ✓'; setTimeout(() => ($('export').textContent = 'Sao chép dữ liệu review (JSON)'), 2000); }
  catch (e) { const ta = document.createElement('textarea'); ta.id = 'copybox'; ta.value = txt; ta.readOnly = true; $('list').prepend(ta); ta.focus(); ta.select(); }
};
$('revbtn').onclick = () => { const open = $('review').hidden; $('review').hidden = !open; $('revbtn').setAttribute('aria-pressed', open); if (open) $('info').hidden = true; };
$('revx').onclick = () => { $('review').hidden = true; $('revbtn').setAttribute('aria-pressed', 'false'); };
//@@ s44
// ĐI BỘ TRÊN SA BÀN (anh Thắng V1.2): người xem xuống đi bộ trong vai một chiến sĩ Quân Giải phóng (mẫu lính Thành cổ), phím W A S D / cần ảo, Shift để chạy
function setWalk(on) {
  W.on = on; document.body.classList.toggle('walking', on);
  $('bwalk').classList.toggle('on', on); $('bwalk').textContent = on ? '🚶 Đang đi bộ · thoát' : '🚶 Xuống đi bộ';
  $('joy').hidden = !on; $('runbtn').hidden = !on; $('walkhelp').hidden = !on; const hp = document.querySelector('#explorebar .help'); if (hp) hp.hidden = on;
  if (on) {
    setUiMode('view'); flyA = null; setAuto(false); controls.enablePan = false;
    let x = controls.target.x, z = controls.target.z;
    if (KS.diBo && (camera.position.distanceTo(controls.target) > 3000 || Math.hypot(x, z) > R - 30 || hG(x, z) < tideNow + 0.5)) { [x, z] = KS.diBo; } else if (camera.position.distanceTo(controls.target) > 3000 || Math.hypot(x, z) > R - 30) { if (XEX.DL) { const [a, b] = XEX.DL(0, 175); x = a; z = -b; } else { x = SG.x; z = SG.z; } }
    W.boat = false;
    const dx = camera.position.x - controls.target.x, dz = camera.position.z - controls.target.z; W.yaw = Math.atan2(-dx, -dz);
    placeAvatarAt(x, z); controls.target.copy(W.pos).add(V3(0, 2.4, 0));
    camera.position.copy(controls.target).add(V3(-Math.sin(W.yaw) * 9, 2.2, -Math.cos(W.yaw) * 9)); setPovWalk();
  } else { W.keys = {}; W.joy.x = W.joy.y = 0; controls.enablePan = true; controls.minDistance = 4; controls.maxDistance = 40000; controls.minPolarAngle = 0; controls.maxPolarAngle = Math.PI * 0.47; flyTo(W.pos.x, W.pos.z, (HCM && TANG === 'noi-do') ? 400 : 6000); }
}
DAM.push(() => { if (!W.on || W.fp) return; const tt = performance.now() / 1000; W.boat = false;   // nhân vật đi bộ (vẽ cùng đám đông)
  dongDat('qgpA', W.moving ? (W.runNow ? 'chay' : 'di') : 'dung', W.moving ? tt * (W.runNow ? 7 / 4.0 : 2 / 1.07) : tt, 0, W.pos.x, Math.max(W.pos.y, CAU_Y(W.pos.x, W.pos.z)), W.pos.z, W.yaw, 1, 0); });
//@@ s45
function drawAvatar() {}
// V1.6 (Khe Sanh: "nhân vật chạy đi lại trong bảo tàng"): bản nền HCM thiếu bộ nghe phím W A S D / mũi tên và cần ảo cho chế độ đi bộ — chép từ gói Như Nguyệt
addEventListener('keydown', (e) => { if (W.on && !(e.target.closest && e.target.closest('input, select, textarea'))) { W.keys[e.code] = true; if (e.code.startsWith('Arrow')) e.preventDefault(); } });
addEventListener('keyup', (e) => { W.keys[e.code] = false; });
{
  const jb = $('joy'), jk = jb.querySelector('span'); let id = null;
  const move = (e) => { if (e.pointerId !== id) return; const r = jb.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } W.joy.x = x; W.joy.y = y; jk.style.transform = `translate(${x * 38}px,${y * 38}px)`; };
  jb.addEventListener('pointerdown', (e) => { id = e.pointerId; jb.setPointerCapture(id); e.preventDefault(); move(e); });
  jb.addEventListener('pointermove', move);
  const end = () => { id = null; W.joy.x = W.joy.y = 0; jk.style.transform = ''; }; jb.addEventListener('pointerup', end); jb.addEventListener('pointercancel', end);
}
//@@ s46
// GÓC NHÌN NHÂN VẬT (anh Thắng V1.2): nhìn qua mắt nhân vật đang có trong cảnh, hoặc đứng xem tại một địa điểm; kéo màn hình để quay đầu, phim vẫn chạy
const mat3 = (o, dx, dy, dz) => { if (!o || !o.visible) return null; const y = o.rotation.y, c = Math.cos(y), s = Math.sin(y); return { p: V3(o.position.x + dx * c + dz * s, o.position.y + dy, o.position.z - dx * s + dz * c), yaw: y }; };
const POV_VAI = (HCM && TANG === 'noi-do') ? [
  ['Trưởng xe tăng 843 (trên tháp pháo)', () => (XEX.x843 && XEX.tDinh < 115 ? mat3(XEX.x843.obj, 0.35, 3.25, -0.2) : null)],
  ['Trưởng xe tăng 390 (trên tháp pháo)', () => (XEX.x390 ? mat3(XEX.x390.obj, 0.35, 3.25, -0.2) : null)],
  ['Bộ binh ngồi trên xe tăng 390', () => (XEX.x390 && XEX.tDinh < 89 ? mat3(XEX.x390.obj, -0.7, 2.95, -1.7) : null)],
  ['Bộ binh ngồi trên xe tải giữa đoàn xe', () => { const d = XEX.doan && XEX.doan.find((d) => d.k >= 4 && d.loai === 'tai' && d.X.obj.visible); return d && XEX.tDinh < 93 ? mat3(d.X.obj, 0.05, 3.05, -0.3) : null; }],
  ['Đại đội trưởng Bùi Quang Thận', () => (XEX.than && XEX.than.obj.visible ? { p: XEX.than.obj.position.clone().add(V3(0, 1.62, 0)), yaw: XEX.than.obj.rotation.y } : null)],
  ['Phi công A-37 dẫn đầu (Phi đội Quyết Thắng)', () => (C04.bay && C04.bay[0].o.visible ? mat3(C04.bay[0].o, 0, 1.4, 1.5) : null)],
  ['Trưởng xe tăng T-54 tiến vào Tân Sơn Nhất', () => (C07.tang && C07.tang[0] ? mat3(C07.tang[0].obj, 0.35, 3.25, -0.2) : null)],
] : [
  ['Trưởng xe tăng đi đầu Lữ đoàn 203 (cầu Rạch Chiếc)', () => (KT.c06rc && KT.c06rc.X[0] ? mat3(KT.c06rc.X[0].o, 0.45 * 3, 3.3 * 3, -0.2 * 3) : null)],
  ['Bộ binh ngồi trên xe tải trong đoàn quân', () => { for (const C of KT.cot) for (const X of C.X) if (X.k === 'T' && X.o.visible) return mat3(X.o, 0.78 * 3, 2.6 * 3, -1.4 * 3); return null; }],
  ['Pháo thủ trận địa M-46', () => { const Tt = KT.td.find((x) => x.on); if (!Tt) return null; const P = Tt.N[1]; return { p: V3(P[0], P[1] + 1.6 * 2.6, P[2]), yaw: P[3] }; }],
  ['Đặc công giữ cầu Rạch Chiếc', () => { const o = KT.rc; if (!o || T < o.t0 - 0.5 || T > o.t1 + 20) return null; const P = o.A[16]; const x = P[6] ?? P[0], z = P[7] ?? P[1]; return { p: V3(x, Math.max(hG(x, z), CAU_Y(x, z)) + 1.5 * 3, z), yaw: P[2] }; }],
];
const POV_DD = (HCM && TANG === 'noi-do') ? (() => { const D = XEX.DL || ((a, b) => [0, 0]), h = XEX.hDinh || 0, P = (a, b) => { const [x, y] = D(a, b); return [x, -y]; };
  const tn = LL(MOC.thinghe[0], MOC.thinghe[1]), cs = LL(MOC.causg[0], MOC.causg[1]), dinh = P(0, 0);
  return [['Trước cổng Dinh Độc Lập', ...P(6, 185), 1.6, dinh], ['Trên nóc Dinh Độc Lập', ...P(3, -1), 27.5 + 1.6, P(0, 160)], ['Đầu cầu Thị Nghè', tn.x + 30, tn.z + 30, 1.6, [cs.x, cs.z]],
    ['Khu đỗ máy bay Tân Sơn Nhất', ...(C04.tam ? [C04.tam[0] + 60, -C04.tam[1] + 40] : [0, 0]), 1.6, C04.tam ? [C04.tam[0], -C04.tam[1]] : [0, 0]]]; })()
  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem (Vạn Tường 1965)
      const L = TANG === 'van-tuong' ? [['Trên bãi An Cường', P('bai').x - 40, P('bai').z, 3, [P('bai').x + 600, P('bai').z]], ['Đỉnh đồi Ngọc Hương', P('ngochuong').x, P('ngochuong').z, 4, [P('locan').x, P('locan').z]],
        ['Hào Lộc Tự', P('loctu').x, P('loctu').z, 2, [P('ancuong2').x, P('ancuong2').z]], ['Thôn Vạn Tường', P('vantuong').x, P('vantuong').z, 3, [P('bai').x, P('bai').z]]]
        : [['Sân bay Chu Lai', P('chulai').x, P('chulai').z, 6, [P('vantuong').x, P('vantuong').z]]];
      return L.filter((q) => Math.hypot(q[1], q[2]) < R * 0.95); })();
//@@ s47
function povTick() {
  let E = null;
  if (POV.dd >= 0) { const [, x, z, h, M] = POV_DD[POV.dd]; const y = (h > 20 && (HCM && TANG === 'noi-do') ? (XEX.hDinh || 0) : Math.max(hG(x, z), CAU_Y(x, z), tideNow)) + h; E = { p: V3(x, y, z), yaw: Math.atan2(M[0] - x, M[1] - z) }; }
  else E = POV_VAI[POV.sel] ? POV_VAI[POV.sel][1]() : null;
  $('povmsg').textContent = E ? 'Kéo màn hình để quay đầu nhìn quanh · phim vẫn chạy theo lời dẫn' : 'Nhân vật này không có trong cảnh hiện tại · đang xem góc máy của phim';
  if (!E) { POV.has = false; return false; }
  if (POV.has) POV.eye.lerp(E.p, 0.35); else POV.eye.copy(E.p); POV.has = true;
  const yw = E.yaw + POV.yaw, cp = Math.cos(POV.pitch);
  camera.position.copy(POV.eye); camLook.set(POV.eye.x + Math.sin(yw) * cp * 5, POV.eye.y + Math.sin(POV.pitch) * 5, POV.eye.z + Math.cos(yw) * cp * 5);
  camera.lookAt(camLook); if (camera.fov !== 60) { camera.fov = 60; camera.updateProjectionMatrix(); }
  return true;
}
//@@ s48
const SCENE_FACTS = {};
async function fillDocs() {
  const el = $('docsbody'); if (el.dataset.ok) return; el.dataset.ok = '1';
  try {
    const S = await (await fetch('sources.json')).json();
    el.innerHTML = '<p><b>Tái dựng mô phỏng.</b> ' + S.reconstruction.replace(/</g, '&lt;') + '</p><ol>' + S.sources.map((s) => `<li><b>${s.id}</b> · ${s.title.replace(/</g, '&lt;')} <small>(${s.type})</small>${s.url ? ` · <a href="${s.url}" target="_blank" rel="noopener">mở nguồn</a>` : ''}<br><small>${(s.used_for || '').replace(/</g, '&lt;')}</small></li>`).join('') + '</ol>';
  } catch (e) { el.textContent = 'Chưa tải được danh sách nguồn.'; }
}
//@@ s49
// âm thanh nền, hiệu ứng (kho _KHO-CHUNG/nhac-nen: tiengdong.com; Epidemic Sound; tiếng pháo "daibac" dùng lại của gói Ngọc Hồi – Đống Đa)
const HCM_BED = ['xetang', 'gio', 'ak47', 'maybay', 'oto', 'trucan', 'lua', 'maybaynb', 'song'], HCM_ONE = ['no', 'daibac', 'lua', 'vut', 'coi', 'dang', 'bomroi', 'nongan'];   // Khe Sanh: chỉ các tệp có trong gói
// bản Artifact: AudioContext, bộ đệm tiếng, vòng lặp nền, hai thẻ nhạc nằm ở trang khung ngoài → nhạc, hiệu ứng chạy liền khi đổi tầng (iframe thay mới)
const KHUNG = (() => { try { return window.parent !== window && window.parent.__voxA ? window.parent : null; } catch (e) { return null; } })();
// bản Artifact: tầng địa hình kế tiếp được nạp sẵn trong một khung ẩn (#cho=1) ~35 s trước khi đổi tầng → đổi tầng không còn màn tải (anh Thắng 24/11)
const CHO = { on: QS.get('cho') === '1' };
const MAY_MANH = false;   // V1.5: không nạp sẵn tầng kế tiếp (đơ hình khi đổi tầng). Cũ:   // V1.5: chỉ máy ≥ 8 GB mới nạp sẵn tầng kế tiếp (hai sa bàn cùng lúc dễ tràn bộ nhớ đồ hoạ)
window.__amChung = () => { if (!KHUNG) return null;
  if (!KHUNG.__AMS) { const ctx = new (KHUNG.AudioContext || KHUNG.webkitAudioContext)(), out = ctx.createGain(), sfx = ctx.createGain(); out.gain.value = 0.9; out.connect(ctx.destination); sfx.connect(out);
    KHUNG.__AMS = { K: KHUNG, ctx, out, sfx, buf: {}, beds: {}, ready: false, deck: null, cur: 0 }; }
  return KHUNG.__AMS; };
function amPlan(i, u) {                                                                    // mức âm nền theo hồi và mốc câu đọc
  const id = SC[i] && SC[i].id, t = T;
  const gan = (() => { const X = XEX.x843; if (!X || !X.obj.visible) return 0; return clamp(1 - camera.position.distanceTo(X.obj.position) / 260, 0, 1); })();
  if (!HCM && KS.amPlan) return KS.amPlan(id, t, u);
  switch (id) {
    case 'C01': return { gio: 0.32 };
    case 'C02': return { gio: 0.28 };
    case 'C03': return { gio: 0.18, ak47: t > MV.c03_phao0 ? 0.1 : 0 };
    case 'C04': return { gio: 0.14 };
    case 'C05': return { gio: 0.18, ak47: t > MV.c05_rc - 1 ? 0.42 : t > MV.c05_phao0 && t < MV.c05_co ? 0.14 : 0 };
    case 'C06': return { gio: 0.16, xetang: t > MV.c06_tc ? 0.22 : 0 };
    case 'C07': return { ak47: 0.26, xetang: 0.22 };
    case 'C08': return { ak47: 0.26, xetang: t > MV.c08_xt ? 0.3 : 0.08 };
    case 'C09': return { ak47: 0.16, gio: 0.12 };
    case 'C10': return { xetang: 0.22 + gan * 0.55, ak47: t > MV.c10_cau && t < MV.c10_hx ? 0.3 : t > MV.c10_tn && t < MV.c10_tn + 6 ? 0.15 : 0, reoho: t > MV.c10_tn + 6 ? 0.32 : 0 };   // dân reo hò hai bên đường
    case 'C11': return { xetang: t < MV.c11_thao ? 0.22 + gan * 0.55 : 0.1, reoho: t > MV.c11_keo + 1 ? 0.3 : t < MV.c11_843 ? 0.22 : 0 };
    case 'C12': return { reoho: t > MV.c12_dan - 2 ? 0.45 : 0.2, gio: t > MV.c12_ket ? 0.16 : 0 };
  }
  return {};
}
// tiếng pháo, tiếng nổ lặp lại trong khoảng mốc: [mốc đầu, mốc cuối, tệp, âm lượng, cách tối thiểu, ngẫu nhiên thêm]
const AM_LAP = () => !HCM ? (KS.amLap ? KS.amLap() : []) : [[MV.c01_phao0, MV.c01_phao1, 'daibac', 0.32, 1.1, 1.6], [MV.c03_phao0, MV.c03_phao1, 'daibac', 0.36, 0.9, 1.4], [MV.c05_phao0, MV.c05_phao1, 'daibac', 0.36, 0.9, 1.4],
  [MV.c06_phao, MV.c06_rc + 3, 'no', 0.32, 0.8, 1.2], [MV.c07_tc, MV.c07_chu, 'no', 0.3, 1.2, 2.2], [MV.c08_tc, MV.c08_chu, 'no', 0.26, 1.6, 2.4], [MV.c09_tay, MV.c09_cs, 'no', 0.2, 2.0, 3.0], [MV.c05_rc, MV.c05_rc + 16, 'no', 0.45, 1.6, 1.4], [MV.c10_cau, MV.c10_m48 + 5, 'no', 0.3, 1.8, 1.6]];
// tiếng theo đúng câu đọc: [giây voice, tệp, âm lượng]
const AM_MOC = () => !HCM ? (KS.amMoc ? (AM_MOC.c && AM_MOC.ct === Math.round(T / 2) ? AM_MOC.c : (AM_MOC.ct = Math.round(T / 2), AM_MOC.c = KS.amMoc())) : []) : [[MV.c04_bom - 5, 'vut', 0.7], ...Array.from({ length: 8 }, (_, n) => [MV.c04_bom + n * 0.55, 'no', 0.75]), [MV.c10_m48 + 0.5, 'daibac', 0.5], [MV.c10_m48 + 1.6, 'daibac', 0.6], [MV.c10_m48 + 2.1, 'no', 0.55], [MV.c10_m48 + 4.2, 'daibac', 0.5], [MV.c10_m48 + 4.6, 'no', 0.5], [MV.c10_tn + 0.8, 'daibac', 0.5], [MV.c10_tn + 2.2, 'daibac', 0.6], [MV.c10_tn + 2.6, 'no', 0.6], [MV.c10_tn + 4.2, 'daibac', 0.5], [MV.c10_tn + 4.6, 'no', 0.55],
  ...[5, 9, 13, 17.5, 22, 26].flatMap((d) => [[MV.c07_tc + d, 'daibac', 0.6], [MV.c07_tc + d + 0.4, 'no', 0.7]]), [MV.c10_ban + 0.6, 'daibac', 0.85], [MV.c10_ban + 1.1, 'no', 0.9], [MV.c10_ban + 1.3, 'lua', 0.5], [MV.c10_tn + 2, 'daibac', 0.55], [MV.c11_ram, 'no', 0.85], [MV.c11_ram + 0.1, 'lua', 0.35],
  [MV.c11_cham, 'no', 0.95], [MV.c11_cham + 0.15, 'lua', 0.45], [MV.c11_keo - 9, 'dang', 0.35], [MV.c11_keo + 0.5, 'votay', 0.6], [MV.c12_dan + 3, 'coi', 0.25], [MV.c12_dan + 9, 'coi', 0.2], [MV.c12_dan, 'votay', 0.55]];
// TIẾNG TỔNG HỢP (không tải tệp): tiếng phản lực A-37 và tiếng động cơ xe tải — tạo bằng nhiễu lọc, vòng lặp liền
const AM_TONG = {
  maybay: (ctx) => { const sr = ctx.sampleRate, n = sr * 4, b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0); let l1 = 0, l2 = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l1 += 0.06 * (w - l1); l2 += 0.5 * (w - l2); const t = i / sr;
      d[i] = (l1 * 2.6 + (w - l2) * 0.35 + Math.sin(2 * Math.PI * (2900 + 40 * Math.sin(t * 3)) * t) * 0.05) * 0.8; }
    for (let i = 0; i < 2000; i++) { const k = i / 2000; d[i] = d[i] * k + d[n - 2000 + i] * (1 - k); } return b; },
  trucan: (ctx) => { const sr = ctx.sampleRate, n = sr * 2, b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0); let l1 = 0;   /* trực thăng: nhiễu trầm đập theo nhịp cánh quạt ~5,5 lần/giây */
    for (let i = 0; i < n; i++) { const t = i / sr, w = Math.random() * 2 - 1; l1 += 0.05 * (w - l1); const nh = Math.pow(0.5 + 0.5 * Math.cos(2 * Math.PI * 5.5 * t), 6); d[i] = (l1 * 3.2 * (0.25 + nh) + Math.sin(2 * Math.PI * 55 * t) * 0.08) * 0.9; }
    return b; },
  oto: (ctx) => { const sr = ctx.sampleRate, n = sr * 3, b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0); let br = 0, lp = 0;
    for (let i = 0; i < n; i++) { const t = i / sr, w = Math.random() * 2 - 1; br = (br + 0.02 * w) * 0.995; const f = 36, ph = (t * f) % 1;
      const x = (ph * 2 - 1) * 0.5 + Math.sin(2 * Math.PI * f * 2 * t) * 0.3 + br * 6; lp += 0.08 * (x - lp); d[i] = lp * (0.75 + 0.25 * Math.sin(2 * Math.PI * 9 * t)) * 0.9; }
    return b; } };
async function amLoad() {
  const S = window.__amChung(); if (S && S.ready) { AM.ready = true; return; }
  for (const n of Object.keys(AM_TONG)) AM.buf[n] = AM_TONG[n](AM.ctx);
  await Promise.all([...HCM_BED, ...HCM_ONE].filter((n) => !AM_TONG[n]).map(async (n) => { try { const r = await fetch(PU('am/' + n + '.mp3')); AM.buf[n] = await AM.ctx.decodeAudioData(await r.arrayBuffer()); } catch (e) { console.warn('âm thanh', n, e); } }));
  for (const n of HCM_BED) { if (!AM.buf[n]) continue; const s = AM.ctx.createBufferSource(); s.buffer = AM.buf[n]; s.loop = true; const g = AM.ctx.createGain(); g.gain.value = 0; s.connect(g).connect(AM.sfx); s.start(0, Math.random() * AM.buf[n].duration); AM.beds[n] = g; }
  AM.ready = true; if (S) S.ready = true;
}
async function amPrefetch() {}
const THE_EL = () => THE_EL.el || (THE_EL.el = (() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;right:0;top:30%;z-index:20;text-align:center;pointer-events:none;color:#f4e6c4;text-shadow:0 2px 14px #000c,0 0 2px #000';
  d.innerHTML = '<div style="font:600 clamp(16px,2.2vw,26px)/1.2 system-ui;letter-spacing:.18em;color:#e9b44c"></div><div style="font:800 clamp(26px,4.4vw,58px)/1.12 system-ui;margin-top:.25em;padding:0 6vw"></div>'; d.style.display = 'none'; document.body.append(d); return d; })());
//@@ s50
const amThem = (p) => { p = { ...p }; const cp = camera.position;                          // tiếng máy bay, tiếng đoàn xe theo khoảng cách máy quay
  if (C04.bay) { let g = 0; for (const B of C04.bay) if (B.o.visible) g = Math.max(g, 1 - cp.distanceTo(B.o.position) / 1800); p.maybay = Math.max(p.maybay || 0, 0.6 * clamp(g, 0, 1)); }
  let xe = 0; const gan = (o, r) => { if (o && o.visible) xe = Math.max(xe, 1 - cp.distanceTo(o.position) / r); };
  if (KT.cot) for (const C of KT.cot) if (T >= C.t0 && T < C.t1) for (const X of C.X) gan(X.o, 1500);
  if (XEX.doan) for (const d of XEX.doan) gan(d.X.obj, 450); for (const L of [C07.xe, C07.tang, C89.xeCY]) if (L) for (const X of L) gan(X.obj, 450);
  if (XEX.tDinh < 90) for (const X of [XEX.x843, XEX.x390]) if (X) gan(X.obj, 450);                // xe tăng 843, 390 đang chạy
  xe = clamp(xe, 0, 1); p.oto = Math.max(p.oto || 0, 0.85 * xe); p.xetang = Math.max(p.xetang || 0, 0.7 * xe); if (!HCM && KS.amThem) p = KS.amThem(p, cp); return p; };   // anh Thắng V1.2: có xe chạy là có tiếng nổ máy
function amTick(dt) {
  if (!AM.ready || !AM.on) { AM.prevT = T; return; }
  const live = (appMode === 'film' && playing) || appMode === 'explore', i = sceneIdx(T), sc = SC[i], u = clamp((T - sc.t0) / (sc.t1 - sc.t0), 0, 1);
  const plan = amThem(amPlan(i, u)), k = live ? 1 : 0.15, now = AM.ctx.currentTime, duck = voxNoi() ? (HCM ? 0.75 : 0.45) : (HCM ? 1 : 0.8);
  for (const n in AM.beds) AM.beds[n].gain.setTargetAtTime((plan[n] || 0) * k * duck, now, 0.6);
  if (live && appMode === 'film' && T > AM.prevT && T - AM.prevT < 1) {
    for (const [tc, n, v] of AM_MOC()) if (tc > AM.prevT && tc <= T) amShot(n, v);
    const tt = performance.now() / 1000;
    AM_LAP().forEach(([a, b, n, v, g, r], j) => { if (!(T >= a && T <= b)) return; if (!(j in AM.next)) AM.next[j] = tt + Math.random() * g; if (tt >= AM.next[j]) { amShot(n, v * (0.7 + Math.random() * 0.3)); AM.next[j] = tt + g + Math.random() * r; } });
  }
  if (!HCM && AM.sfx) AM.sfx.gain.setTargetAtTime(voxNoi() ? 0.42 : 0.75, AM.ctx.currentTime, 0.3);   /* V2.0: tiếng nổ / bắn từng phát nhỏ lại khi voice đang đọc */
  AM.prevT = T;
}
// ------------------------------------------------------------------ nhạc nền theo hồi (Epidemic Sound, kho chung _KHO-CHUNG/nhac-nen; bản nén dùng lại của gói Bạch Đằng)
// V1.9: 'hiep-si' 35 s đầu rất nhỏ (−25…−35 dB) → đầu Hồi 2 (1:41–2:12) gần như chỉ có voice; Hồi 2 vào nhạc từ giây 50 (đoạn đầy)
const NHAC = { C01: ['thuc-day', 0, 0.34], C02: ['hiep-si', 50, 0.42], C03: ['giua-tran', 0, 0.34], C04: ['quyet-chien', 0, 0.34], C05: ['ke-thu', 0, 0.34], C06: ['giua-tran', 40, 0.36],
  C07: ['quyet-chien', 20, 0.32], C08: ['ke-thu', 50, 0.32], C09: ['thuc-day', 30, 0.32], C10: ['quyet-chien', 0, 0.38], C11: ['hiep-si', 100, 0.4], C12: ['vi-thanh', 0, 0.46] };
// V1.9 (anh Thắng): khi voice đọc tới mốc ngày giờ, hiện chữ ngày giờ ở bên phải màn hình (cỡ chữ co theo màn hình, điện thoại vẫn cân đối).
// Mốc lấy đúng giây câu đọc (story.json › subs); dòng nhỏ tóm tắt câu đọc đó.
// chữ ngày giờ (V1.9): mỗi hồi hiện một mốc sau thẻ hồi; ngày theo bảng mốc docs/KHE_SANH_1968_TU_LIEU.md mục 2. Khi có voice: đặt theo câu đọc (GĐ5)
const NGAY_HOI = { C01: ['', '18.8.1965', 'Vạn Tường, Quảng Ngãi'], C02: ['', '1965', 'Đà Nẵng – Chu Lai – Quảng Ngãi'], C03: ['', 'Mùa hè 1965', 'Trung đoàn 1 – Quân khu 5'],
  C04: ['', 'Tháng 8.1965', 'Kế hoạch Starlite'], C05: ['Đêm', '17.8.1965', 'Trước giờ nổ súng'], C06: ['Rạng sáng', '18.8.1965', 'Từ biển, từ trời, từ đất liền'],
  C07: ['Sáng', '18.8.1965', 'Bãi đáp, cánh đồng Lộc An'], C08: ['Khoảng 9 giờ 30', '18.8.1965', 'Ngọc Hương – Nam Yên'], C09: ['', '18.8.1965', 'An Cường'],
  C10: ['', '18.8.1965', 'Lộc Tự'], C11: ['Trưa, chiều', '18.8.1965', 'Chiến sự tiếp diễn'], C12: ['Đêm 18, rạng sáng', '19.8.1965', 'Mở đường ra khỏi vòng vây'],
  C13: ['', 'Sau trận đánh', 'Những con số và mất mát'], C14: ['', '1965 – hôm nay', 'Vạn Tường'] };
const MOC_NGAY = { L: STORY.scenes.filter((c) => NGAY_HOI[c.id]).map((c) => { const [g, d, x] = NGAY_HOI[c.id]; return [c.t0 + 5.5, (g ? g + ' · ' : '') + d, x]; }),
  el: null, cur: -1,
  tick() { if (!this.el) { const st = document.createElement('style');
      st.textContent = '#mocNgay{position:fixed;right:max(16px,2.2vw);top:34%;transform:translateY(-50%);max-width:min(46vw,380px);text-align:right;pointer-events:none;z-index:30;opacity:0;transition:opacity .8s;color:#fff4dc;text-shadow:0 2px 10px rgba(0,0,0,.75),0 0 2px rgba(0,0,0,.9)}#mocNgay.on{opacity:1}#mocNgay u{display:block;text-decoration:none;font-size:clamp(15px,1.9vw,24px);font-weight:700;color:#f0c040;white-space:nowrap}#mocNgay b{display:block;font-size:clamp(22px,3.2vw,42px);font-weight:800;letter-spacing:.02em;line-height:1.1;white-space:nowrap}#mocNgay i{display:block;margin-top:6px;padding-top:6px;border-top:2px solid #f0c040;font-style:normal;font-size:clamp(12px,1.35vw,17px);line-height:1.3;color:#f6e7c4}@media (max-width:700px){#mocNgay{top:auto;bottom:44%;transform:none;max-width:72vw;background:rgba(24,19,14,.62);padding:8px 12px;border-radius:12px}}';
      document.head.append(st); this.el = document.createElement('div'); this.el.id = 'mocNgay'; this.el.innerHTML = '<u></u><b></b><i></i>'; document.body.append(this.el); }
    let k = -1; if (appMode === 'film') for (let i = 0; i < this.L.length; i++) if (T >= this.L[i][0] - 0.2 && T < this.L[i][0] + 6.5) k = i;
    if (k !== this.cur) { this.cur = k; if (k >= 0) { const [g, d] = this.L[k][1].includes(' · ') ? this.L[k][1].split(' · ') : ['', this.L[k][1]]; this.el.querySelector('u').textContent = g; this.el.querySelector('b').textContent = d; this.el.querySelector('i').textContent = this.L[k][2]; } this.el.classList.toggle('on', k >= 0); } } };
const NHAC_DUR = { 'hiep-si': 231.2, 'ke-thu': 130.2, 'thuc-day': 118.5, 'tro-ve': 105.1, 'giua-tran': 146.4, 'quyet-chien': 97, 'vi-thanh': 114.7 };
const NHAC_KS = { C01: ['quyet-chien', 0, 0.42], C02: ['thuc-day', 0, 0.3], C03: ['vi-thanh', 0, 0.3], C04: ['ke-thu', 0, 0.34], C05: ['thuc-day', 40, 0.3], C06: ['hiep-si', 0, 0.38],
  C07: ['quyet-chien', 0, 0.34], C08: ['giua-tran', 0, 0.34], C09: ['quyet-chien', 30, 0.34], C10: ['giua-tran', 40, 0.34], C11: ['ke-thu', 30, 0.32], C12: ['tro-ve', 0, 0.3],
  C13: ['vi-thanh', 0, 0.3], C14: ['hiep-si', 40, 0.42] };   // nhạc theo hồi (dùng lại nhạc gói Khe Sanh, MINH HOẠ, anh duyệt lại)   // nhạc theo hồi Khe Sanh (MINH HOẠ, anh duyệt lại)
const nhacCua = (i) => (HCM ? NHAC : NHAC_KS)[SC[i].id] || ['thuc-day', 0, 0.3];
const MU = {
  deck: [], cur: 0,
  init() {
    const S = window.__amChung(); this.S = S; if (S && S.deck) { this.deck = S.deck; this.cur = S.cur || 0; return; }
    for (let k = 0; k < 2; k++) {
      const el = S ? new S.K.Audio() : new Audio(); el.preload = 'auto'; el.loop = true; el.crossOrigin = 'anonymous';
      const g = AM.ctx.createGain(); g.gain.value = 0;
      try { AM.ctx.createMediaElementSource(el).connect(g); g.connect(AM.out); } catch (e) { el.volume = 0; }
      this.deck.push({ el, g, ch: -1, f: '', seek: null });
    }
    if (S) S.deck = this.deck;
  },
  pos(i) { const [f, off] = nhacCua(i), d = NHAC_DUR[f]; return (off + Math.max(0, T - SC[i].t0)) % d; },
  tick() {
    if (!this.deck.length) return;
    const now = AM.ctx.currentTime, film = appMode === 'film', on = !$('ly-nhac') || $('ly-nhac').checked;
    const live = AM.on && on && ((film && playing) || appMode === 'explore');
    const i = sceneIdx(T), [f, , vol] = nhacCua(i);
    let D = this.deck[this.cur];
    if (D.ch !== i) {                                                                      // đổi hồi → chuyển nhạc mượt
      if (D.f === f && Math.abs((D.el.currentTime || 0) - this.pos(i)) < 3) D.ch = i;
      else { D.g.gain.setTargetAtTime(0, now, 0.7); this.cur = 1 - this.cur; D = this.deck[this.cur];
        if (D.f !== f) { D.f = f; D.el.src = new URL(PU('nhac/' + f + '.mp3'), location.href).href; } D.ch = i; D.seek = this.pos(i); D.g.gain.setValueAtTime(0, now); }
      if (this.S) this.S.cur = this.cur;
    }
    const other = this.deck[1 - this.cur];
    if (other.g.gain.value < 0.01 && !other.el.paused) other.el.pause();
    if (D.seek !== null && D.el.readyState >= 1) { try { D.el.currentTime = D.seek; } catch (e) {} D.seek = null; }
    if (live) {
      if (D.el.paused) D.el.play().catch(() => {});
      D.el.playbackRate = film ? clamp(speed, 0.5, 2) : 1;
      const p = this.pos(i); if (D.seek === null && D.el.readyState >= 1 && Math.abs(D.el.currentTime - p) > 3) D.el.currentTime = p;
      D.g.gain.setTargetAtTime(Math.min(0.75, vol * 1.45) * (voxNoi() ? (HCM ? 0.72 : 0.5) : 1), now, 0.8);
    } else { D.g.gain.setTargetAtTime(0, now, 0.25); if (D.g.gain.value < 0.01 && !D.el.paused) D.el.pause(); }
  },
};
// ------------------------------------------------------------------ VOICE THU ÂM là đồng hồ chính của phim (quy trình gắn voice, docs dự án)
// Một tệp voice chạy suốt phim; đang phát thì giây phim bám theo giây voice; voice chưa tải / bị chặn / tắt lời bình thì phim tự đếm giờ.
// Trình duyệt chặn tiếng khi trang vừa mở (cả lúc tải lại để đổi tầng địa hình) → dừng phim, hiện nút "Tiếp tục cùng lời dẫn".
const VOX = { a: null, ok: false, fail: false, cho: false };
function voxNoi() { const a = VOX.a; return !!(a && !a.paused && !a.ended); }
function voxInit() {
  if (!STORY.voice || VOX.a || location.hash === '#still' || QS.get('voice') === '0') return;
  // bản Artifact: trang khung ngoài giữ một thẻ voice chạy suốt, kể cả lúc đổi tầng địa hình (trang trong nạp lại) → voice không ngắt
  const K = (() => { try { return window.parent !== window && window.parent.__voxA ? window.parent : null; } catch (e) { return null; } })();
  if (K) { const a = K.__voxA; VOX.a = a; VOX.ok = a.readyState >= 2; a.addEventListener('canplay', () => { VOX.ok = true; }); a.addEventListener('error', () => { VOX.fail = true; });
    VOX.tiep = !a.paused && QS.get('phat') === '1'; return; }                              // đang phát dở: phim nhảy tới giây voice khi tải xong
  const a = new Audio(); a.preload = 'auto'; VOX.a = a;
  a.addEventListener('canplay', () => { VOX.ok = true; }); a.addEventListener('error', () => { VOX.fail = true; });
  fetch(PU('am/voice.mp3')).then((r) => (r.ok ? r.blob() : Promise.reject(r.status))).then((b) => { a.src = URL.createObjectURL(b); a.load(); })
    .catch(() => { a.src = PU('am/voice.mp3'); a.load(); });
}
function voxChan() {
  setPlaying(false); if (document.getElementById('vox-mo')) return;
  const b = document.createElement('button'); b.id = 'vox-mo'; b.textContent = '▶ Tiếp tục cùng lời dẫn';
  b.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;padding:14px 26px;border-radius:24px;border:0;background:#e9b44c;color:#2a2116;font:600 17px system-ui;box-shadow:0 6px 24px #0007;cursor:pointer';
  b.onclick = () => { b.remove(); voUnlock(); if (!AM.on) amEnable(true); const a = VOX.a; try { a.currentTime = T; } catch (e) {} a.play().catch(() => {}); setPlaying(true); };
  document.body.append(b);
}
function voxTick() {                                                                        // true: giây phim vừa lấy theo voice
  const a = VOX.a; if (!a || VOX.fail || CHO.on) return false;                             // khung chờ không đụng tới voice đang phát
  if (VOX.nghi) { if (playing && appMode === 'film' && performance.now() < VOX.nghi) { if (!a.paused) a.pause(); T = VOX.nghiT; return true; }   // nghỉ đầu hồi
    VOX.nghi = 0; VOX.tiep = false; try { a.currentTime = T; } catch (e) {} }
  if (VOX.tiep) { if (!(playing && appMode === 'film')) return false; VOX.tiep = false; if (!a.paused) { T = a.currentTime; return true; } }
  const want = VO.on && playing && appMode === 'film' && !seeking;
  if (!want) { if (!a.paused) a.pause(); return false; }
  if (!VOX.ok || a.readyState < 2 || T >= a.duration - 0.05) return false;
  a.playbackRate = clamp(speed, 0.5, 2);
  if (a.paused) { if (Math.abs(a.currentTime - T) > 0.25) try { a.currentTime = T; } catch (e) {}
    if (!VOX.cho) { VOX.cho = true; a.play().then(() => { VOX.cho = false; }).catch((e) => { VOX.cho = false; if (e && e.name === 'NotAllowedError') voxChan(); }); }
    return false; }
  if (a.seeking) return true;
  if (Math.abs(a.currentTime - T) > 0.8) { try { a.currentTime = T; } catch (e) {} VOX.tc = T; return true; }     // người xem tua / chọn cảnh: voice nhảy theo
  const tc = VOX.tc === undefined ? T : VOX.tc; T = a.currentTime; VOX.tc = T;
  // (bỏ nghỉ đầu hồi theo anh Thắng V1.2: dừng voice làm ngắt tiếng, ngắt hình)
  return true;
}
const VOX_NGHI = 2600;
voxInit();
for (const ev of ['pointerup', 'touchend', 'mouseup']) $('seek').addEventListener(ev, () => { seeking = false; });
//@@ s51
function updSub(force) {
  const el = $('sub'), sc = SC[sceneIdx(T)]; let txt = '', key = '';
  if (appMode === 'film') (sc.subs || []).forEach((s, k) => { if (T >= s[0] && T < s[1]) { txt = s[2]; key = sc.id + ':' + k; } });
  if (key && key !== lastLine) { lastLine = key; if (!STORY.voice) speak(txt); }        // có voice thu âm thì không dùng giọng máy
  const on = appMode === 'film' && $('ly-sub').checked;
  if (!on) { el.hidden = true; return; }
  if (el.textContent !== txt || force) el.textContent = txt; el.hidden = !txt;
}
//@@ s52
function update(dt) {
  if (appMode === 'film' && playing) { const dv = voxTick(); if (!dv) T += dt * speed; if (T >= DUR) { T = DUR - 0.01; setPlaying(false); } } else voxTick();
  if (appMode === 'explore') { const sc = SC[exploreI]; T += dt; if (T >= sc.t1 || T < sc.t0) T = sc.t0 + 0.01; }
  const t = T;
  U.time.value += dt;
  if (W.on) walkTick(dt);
  const i = sceneIdx(t), scn = SC[i], shot = shotAt(t);
  // 2.2: cảnh thuộc tầng khác → đổi tầng (tải lại ở cùng thời điểm)
  if (KHUNG && KHUNG.__chuanBi && MAY_MANH && appMode === 'film' && playing && !CHO.on && !update.cb) {    // nạp trước tầng kế tiếp (bản Artifact)
    const nx = SC.find((c) => c.t0 > T && c.t0 - T < 35); if (nx && nx.tang && nx.tang !== TANG) { update.cb = 1; const q = new URLSearchParams(QS); q.delete('cho'); q.delete('chuong'); q.delete('chan-doan');
      q.set('tang', nx.tang); q.set('t', (nx.t0 + 0.05).toFixed(2)); q.set('phat', '1'); KHUNG.__chuanBi(q.toString()); } }
  if (appMode === 'film' && scn.tang && scn.tang !== TANG && !update.doi && seeking) { $('sub').hidden = false; $('sub').textContent = 'Thả thanh thời gian để chuyển sang ' + (scn.tang === 'van-tuong' ? 'bán đảo Vạn Tường' : 'Chu Lai – Vạn Tường') + '…'; }
  else if (appMode === 'film' && scn.tang && scn.tang !== TANG && !update.doi) { update.doi = true; $('sub').hidden = false; $('sub').textContent = 'Đang chuyển sang ' + (HCM ? (scn.tang === 'noi-do' ? 'nội đô Sài Gòn' : 'toàn chiến dịch') : (scn.tang === 'van-tuong' ? 'bán đảo Vạn Tường' : 'Chu Lai – Vạn Tường')) + '…'; doiTang(scn.tang, Math.max(t, scn.t0 + 0.05), playing); return; }   // t làm tròn có thể rơi về cảnh trước (tầng cũ) → đổi tầng qua lại mãi
  tideNow = 0.3; U.level.value = tideNow; water.position.y = tideNow; U.wetTop.value = tideNow + 0.4;
  applySky(t, appMode === 'explore' ? forcedSky : '');
  scene.fog.density /= 1 + Math.max(0, camera.position.y - R * 0.2) / (R * 0.3);
  if (C04.cap) C04.cap(t, dt);                                                          // cảnh C04 Phi đội Quyết Thắng: dùng giây phim gốc
  { const t = tDinh(T); XEX.tDinh = t;                                                    // các cảnh vào Dinh viết theo mốc cũ (T02 bắt đầu 40 s) → dời theo story
  xeCapNhat(t);
  nvxCapNhat(t, dt);
  DAN.dat(t);
  if (XEX.coCap) XEX.coCap(t);
  if (XEX.co843) XEX.co843.visible = t < 115;                                         // cờ xe 843 đã được tháo mang lên nóc Dinh
  if (XEX.loe) { const a = t - XEX.tBan, X = XEX.x390.obj, y = X.rotation.y;              // Hàng Xanh: chớp nòng pháo 390, nổ ở M113
    XEX.loe.visible = a > 0 && a < 0.35; if (XEX.loe.visible) { XEX.loe.position.set(X.position.x + Math.sin(y) * 7, X.position.y + 2.3, X.position.z + Math.cos(y) * 7); XEX.loe.scale.setScalar(5 + a * 20); }
    const b = a - 0.45; XEX.no113.visible = b > 0 && b < 1.4; if (XEX.no113.visible) { const q = XEX.m113hx.position; XEX.no113.position.set(q.x, q.y + 2 + b * 4, q.z); XEX.no113.scale.setScalar(6 + b * 16); XEX.no113.material.opacity = 0.95 * (1 - b / 1.4); } }
  if (XEX.chay) for (const C of XEX.chay) { const p = C.o.position, chay = !C.tu || t >= C.tu;
    if (C.mats && C.mats.chay !== chay) { C.mats.chay = chay; for (const [m, c0] of C.mats) m.color.copy(c0).multiplyScalar(chay ? 0.3 : 1); }
    if (!chay) { for (const sp of C.khoi) sp.visible = false; continue; }
    for (const sp of C.khoi) { sp.visible = true; const u = (sp.userData.k + U.time.value * 0.06) % 1;
    sp.position.set(p.x + u * 6, p.y + 2 + u * 28, p.z - u * 4); sp.scale.setScalar(2.5 + u * 10); sp.material.opacity = 0.45 * (1 - u); } }
  if (XEX.cong && XEX.cong.phai) {                                                       // 843 húc đổ cổng phụ (84 s) rồi kẹt lại; 390 húc đổ cổng chính (90 s)
    const rung = t > 84 && t < 86.5 ? 0.08 * Math.sin((t - 84) * 20) * (1 - (t - 84) / 2.5) : 0, k1 = sstep(90, 90.7, t), k2 = sstep(90.45, 91.6, t);
    // V1.9 (anh Thắng: 390 húc cổng thì cánh cổng vỡ thành 2 cánh, rơi ra 2 bên xuống đất): hai cánh bật tung vào trong, rồi đổ nghiêng ra HAI BÊN lối vào
    // (trước đây đổ vào giữa, nằm chắn ngang lối như một tấm phẳng). Cánh đổ hơi vặn — gãy khỏi bản lề.
    // Gốc toạ độ mỗi cánh ở TÂM cánh (không phải bản lề); trục Dinh: cổng ở z ≈ −146, sân là phía +z. Cánh bị húc bật vào sân, gãy khỏi trụ,
    // rồi đổ nằm phẳng trên bãi cỏ HAI BÊN lối vào (tâm cách trục 4,1 m, vào sân 3 m), xe 390 đi giữa. Vị trí cuối: MINH HOẠ.
    const Cg = XEX.cong; if (!Cg.p0) Cg.p0 = [Cg.trai.position.clone(), Cg.phai.position.clone()];
    [[Cg.trai, Cg.p0[0], -1], [Cg.phai, Cg.p0[1], 1]].forEach(([o, p, sg]) => { const v = Math.sin(k2 * Math.PI) * 1.2;   // v: cánh văng lên một chút giữa chừng
      o.position.set(p.x + (sg * 4.1 - p.x) * k2, p.y + (0.12 - p.y) * k2 + v, p.z + 0.6 * k1 + 2.4 * k2);
      o.rotation.set(0.28 * k1 * (1 - k2) + k2 * Math.PI / 2, sg * k2 * Math.PI / 2, sg * 0.1 * k2, 'YXZ'); });
    if (XEX.cong.phu) XEX.cong.phu.rotation.x = rung + sstep(84, 84.9, t) * 1.25;          // 843 húc đổ cổng phụ, cánh cổng đổ đè dưới xích xe (xe chết máy, kẹt lại)
  }
  }
  { const on = !$('ly-nha') || $('ly-nha').checked, c = camera.position; for (const m of LAYER.nha) m.visible = on && Math.hypot(m.userData.tam.x - c.x, m.userData.tam.z - c.z) < (m.userData.xa + Math.max(0, c.y) * 2) * (m.visible ? 1.12 : 1); }   // có trễ: ô nhà không bật tắt liên tục (nháy) khi máy quay ở sát ngưỡng
  const xeOn = $('ly-nv').checked; for (const m of LAYER.xe) m.visible = m.visible && xeOn; for (const N of NVX) N.obj.visible = N.obj.visible && xeOn;
  const arrOn = $('ly-arr').checked && $('ly-muiten').checked, ex = appMode === 'explore';
  { const c2 = STORY.scenes.find((c) => c.id === 'C02') || STORY.scenes[0], c6 = STORY.scenes.find((c) => c.id === 'C06');   // năm hướng: C02 lần lượt theo câu đọc; C06 đủ năm hướng
    for (const M of MUITEN) { const t0 = MV.c02_m ? MV.c02_m[M.k] : c2.t0 + 14 + M.k * 9, in6 = c6 && (MV.c06_tc ? t >= MV.c06_tc && t < MV.c06_l2 : t >= c6.t0 && t < c6.t1), gan = MV.c02_l1 && t >= MV.c02_l1 && t < MV.c02_vay;   // C06: đủ năm hướng (cú máy toàn); ẩn khi máy lướt sát đoàn quân
      const on = arrOn && (ex || (t >= t0 && t < c2.t1 && !gan) || in6); muiTenDat(M.m, on, ex || in6 ? 1 : sstep(t0, t0 + 6, t)); } }
  if (KS.cap) KS.cap(t, dt); if (C05.cap) C05.cap(t); if (C01.cap) C01.cap(t); if (C03.cap) C03.cap(t); if (C06.cap) C06.cap(t); if (KT.cap) KT.cap(t); if (C07.cap) C07.cap(t, dt); if (C89.cap) C89.cap(t);
  // máy quay
  let povDone = false; if (appMode === 'film' && povOn) povDone = povTick();
  if (appMode === 'film' && !userCam && !povDone) {
    const fn = SHOTS[shot.id], u = clamp((t - shot.t0) / (shot.t1 - shot.t0), 0, 1);
    if (fn) {
      const [p, l, fov] = fn(u, t);
      if (blend) { const k = Math.min((performance.now() - blend.t0) / 1200, 1), e = k * k * (3 - 2 * k); p.lerpVectors(blend.p0, p, e); l.lerpVectors(blend.q0, l, e); if (k >= 1) blend = null; }
      camera.position.copy(p); camLook.copy(l); camera.lookAt(l); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
      controls.target.copy(l);
    }
  } else if (!povDone) {
    if (held) orbitCam(held[0], held[1], held[2]);
    if (flyA) { const k = Math.min((performance.now() - flyA.t0) / flyA.dur, 1), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; camera.position.lerpVectors(flyA.p0, flyA.p1, e); controls.target.lerpVectors(flyA.q0, flyA.q1, e); if (k >= 1) flyA = null; }
    controls.update(); camLook.copy(controls.target);
    if (camera.fov !== 45) { camera.fov = 45; camera.updateProjectionMatrix(); }
  }
  const gh = hAt(camera.position.x, camera.position.z), inR = Math.hypot(camera.position.x, camera.position.z) < R;
  const ghm = inR ? Math.max(gh, hG(camera.position.x, camera.position.z)) : gh;
  if (camera.position.y < ghm + 1.2) { camera.position.y = ghm + 1.2; if (appMode === 'film' && !userCam) camera.lookAt(camLook); }   // V1.5: chặn máy dưới đất ở mọi nơi (cả ngoài vòng sa bàn)
  const above = Math.max(1, camera.position.y - Math.max(gh, tideNow));
  camera.near = clamp(Math.min(above * 0.05, camera.position.distanceTo(camLook) * 0.2), 0.15, R * 0.01);   // máy bám sát vật ở trên cao (A-37): không cắt mất vật
  // V1.6 (nháy đen từ trên cao; máy thấp mất xe, chỉ thấy mặt nền): trước đây lời chú thích ở dòng trên nuốt mất lệnh cập nhật — mặt cắt gần chỉ được áp
  // khi đổi góc rộng (fov) hoặc đổi cỡ cửa sổ, nên có lúc còn giữ giá trị của cảnh cao (≈ 565 m) khi máy đã hạ thấp → cắt mất đất và xe trước mặt.
  camera.far = Math.max(R * 4, 110000); camera.updateProjectionMatrix();
  sky.position.copy(camera.position); fill.position.copy(camera.position); fill.intensity = 2.2;
  $('underwater').style.opacity = 0;
  if (appMode === 'film' && playing && !userCam) { const ds = Math.min(t - scn.t0, scn.t1 - t); veil.style.opacity = ds < 0.45 ? 1 - ds / 0.45 : 0; } else veil.style.opacity = 0;
  if (scn.id !== lastScene) { lastScene = scn.id; $('stitle').textContent = `${scn.id} · ${scn.title}`; if (appMode === 'film') $('sdate').textContent = `Hồi ${i + 1}/${NSC} · ${scn.ten || scn.title}`; $('slist').querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', k === i)); }
  if (shot.id !== lastShot) { lastShot = shot.id; $('snote').textContent = `${shot.id} · ${shot.size} · ${shot.desc}`; $('snote').hidden = false; }
  $('stime').textContent = `${fmtT(t)} / ${fmtT(DUR)}`; if (!seeking) $('seek').value = Math.round((t / DUR) * 1000);
  updSub();
  { const el = THE_EL(); let c = null; if (appMode === 'film') for (const x of STORY.the || []) if (t >= x[0] && t < x[1]) c = x;   // thẻ hồi
    if (c) { const k = Math.min(1, (t - c[0]) / 0.6, (c[1] - t) / 0.8); if (el.dataset.k !== c[0] + '') { el.dataset.k = c[0] + ''; el.children[0].textContent = c[2]; el.children[1].textContent = c[3]; } el.style.opacity = k; el.style.display = ''; }
    else el.style.display = 'none'; }
  updateLabels(); amTick(dt); MU.tick(); MOC_NGAY.tick(); try { KHO.capNhat(performance.now() / 1000); } catch (e) { if (!KHO.loi) { KHO.loi = 1; console.error('Lỗi khí tài', e); } }
  fpsN++; const nw = performance.now(); if (nw - fpsT > 1000) { $('fps').textContent = Math.round((fpsN * 1000) / (nw - fpsT)) + ' fps'; fpsN = 0; fpsT = nw; drawMinimap(); }
  else if ((fpsN & 7) === 0) drawMinimap();
}
progress(0.97, 'Đang chuẩn bị hình ảnh…');
//@@ s53
function frame() { if (CHO.on) { clock.getDelta(); return setTimeout(frame, 500); } requestAnimationFrame(frame);   // V1.4: hẹn khung sau TRƯỚC — một lỗi trong khung này không làm đứng cả phim
  const dt = Math.min(clock.getDelta(), 0.1); try { update(first ? 0 : dt); } catch (e) { if (!frame.loi) { frame.loi = 1; console.error('Lỗi khung hình', e); } } first = false; renderer.render(scene, camera); }   // khung chờ: không vẽ, đỡ tốn máy
setAppMode('film');
{ const t0 = parseFloat(QS.get('t')); T = Number.isFinite(t0) ? clamp(t0, 0, DUR - 0.01) : (SC.find((s) => s.tang === TANG) || SC[0]).t0; }
// V1.3 (Hồi 10 đứng hình): dựng sẵn mọi chương trình đồ hoạ lúc tải — trước đây vật nào ẩn tới cảnh sau (đám đông, xe, đạn vạch…) mới dựng khi lần đầu hiện,
// trên Windows (ANGLE/D3D) mỗi lần dựng tốn hàng trăm ms → nhiều thứ cùng hiện ở Hồi 10 làm đứng hình.
await Promise.race([Promise.all(DONG_P), new Promise((r) => setTimeout(r, 20000))]);
{ const an = [], tam = [], mx = new THREE.Matrix4().makeTranslation(0, -9999, 0);
  scene.traverse((o) => { if (!o.visible) { an.push(o); o.visible = true; } });
  for (const K of Object.values(DONG)) { const C = Object.values(K.clips)[0]; if (!C || !C.frames[0]) continue; const im = new THREE.InstancedMesh(C.frames[0], K.mat, 1); im.setMatrixAt(0, mx); im.setColorAt(0, new THREE.Color(1, 1, 1)); im.frustumCulled = false; scene.add(im); tam.push(im); }
  TRV.count = 1; try { renderer.compile(scene, camera); } catch (e) { console.warn('dựng sẵn', e); }
  const daTx = new Set(); scene.traverse((o) => { const M = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of M) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) { const t = m[k]; if (t && t.isTexture && !daTx.has(t)) { daTx.add(t); try { renderer.initTexture(t); } catch (e) {} } } });   // nạp sẵn ảnh màu lên GPU
  // V1.5: compile() chỉ dựng chương trình, KHÔNG nạp hình khối — vật ẩn tới cảnh sau (xe ở Dinh, cờ, đạn…) vẫn nạp khi lần đầu hiện (đo: ~90 hình khối, 1,5–10 s ở 13:44).
  // Vẽ cả cảnh một lần (bỏ cắt khung nhìn) vào khung 1×1 điểm ảnh để nạp hết lên GPU trong lúc còn màn hình tải.
  { const rt = new THREE.WebGLRenderTarget(1, 1), fc = []; scene.traverse((o) => { if (o.frustumCulled) { fc.push(o); o.frustumCulled = false; } });
    try { const cu = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(cu); } catch (e) { console.warn('nạp sẵn cảnh', e); }
    for (const o of fc) o.frustumCulled = true; rt.dispose(); }
  for (const o of an) o.visible = false; for (const im of tam) { scene.remove(im); im.dispose(); } TRV.count = 0;
  // V1.5 (giật ~1–10 s ở 13:44, Hồi 10): mỗi khung hình của mỗi động tác đám đông là một lưới riêng (~980 lưới, ~53 MB) và chỉ được đưa lên GPU khi lần đầu
  // xuất hiện → cảnh nào nhiều người đổi động tác cùng lúc thì đứng hình. Nay vẽ thử một lần mọi lưới vào khung 1×1 điểm ảnh lúc tải để nạp sẵn hết.
  { const sc = new THREE.Scene(), rt = new THREE.WebGLRenderTarget(1, 1), ims = [], mx2 = new THREE.Matrix4().makeTranslation(0, -9999, 0), mau = new THREE.Color(1, 1, 1);
    for (const K of Object.values(DONG)) for (const C of Object.values(K.clips)) for (const g of C.frames) { if (!g) continue; const im = new THREE.InstancedMesh(g, K.mat, 1); im.setMatrixAt(0, mx2); im.setColorAt(0, mau); im.frustumCulled = false; sc.add(im); ims.push(im); }
    try { const cu = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(sc, camera); renderer.setRenderTarget(cu); } catch (e) { console.warn('nạp sẵn đám đông', e); }
    for (const im of ims) im.dispose(); rt.dispose(); window.__napSan = ims.length; } }
update(0); renderer.compile(scene, camera); renderer.render(scene, camera);
renderList(); connectStore();
const STILL = location.hash === '#still';
window.__kiem = () => { const c = camera.position, out = []; if (c.y < Math.max(hG(c.x, c.z), hAt(c.x, c.z)) + 0.5) out.push('máy dưới đất'); if (camera.near > camera.position.distanceTo(camLook) * 0.5 || Math.abs(camera.projectionMatrix.elements[14] + 2 * camera.far * camera.near / (camera.far - camera.near)) > 1e-3 * Math.abs(camera.projectionMatrix.elements[14])) out.push('mặt cắt gần sai');   // V1.6   // V1.5: kiểm tra tự động (tools: quét cả phim)
  let ng = 0; for (const X of XE) if (X.obj.visible && Math.hypot(X.obj.position.x, X.obj.position.z) > R - 50) ng++; for (const C of KT.cot || []) for (const X of C.X) if (X.o.visible && Math.hypot(X.o.position.x, X.o.position.z) > R - 50) ng++;
  if (ng) out.push(ng + ' xe ngoài sa bàn'); if (Math.hypot(c.x, c.z) > R * 1.02 && c.y < 3000) out.push('máy ngoài sa bàn, thấp'); return out; };
window.__sa = { DAM, get dongDat() { return dongDat; }, renderer, scene, THREE, KT, C89, C07, C04, DAN, DONG, get NHA() { return XEX.nhaTong; }, get VOX() { return VOX; }, XE, NVX, XEX, TANG, camera, controls, seek: (t) => { T = clamp(t, 0, DUR - 0.01); }, setPlaying, setAppMode, goView, get T() { return T; }, get DUR() { return DUR; }, render: () => { update(0); renderer.render(scene, camera); }, ve: () => renderer.render(scene, camera), tinh: () => update(0), buoc: (dt) => { update(dt); renderer.render(scene, camera); } };
// V1.5: card đồ hoạ mất ngữ cảnh (máy yếu, tràn bộ nhớ) → tự dựng lại sa bàn ở đúng giây đang xem, thay vì để màn hình đen
renderer.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (update.mat) return; update.mat = 1; console.warn('mất ngữ cảnh WebGL — dựng lại');
  if (CHO.on) { window.__sanSang = false; return; }   // V1.6: khung nạp sẵn mất ngữ cảnh → bỏ, khi tới hồi đó sẽ tải bình thường
  // V1.6: chống vòng tải lại vô hạn (máy treo) — quá 2 lần trong 2 phút thì dừng, báo anh chị đóng bớt thẻ trình duyệt
  let L = []; try { L = JSON.parse(sessionStorage.getItem('sb-mat') || '[]').filter((x) => Date.now() - x < 120000); L.push(Date.now()); sessionStorage.setItem('sb-mat', JSON.stringify(L)); } catch (er) {}
  $('sub').hidden = false;
  if (L.length > 2) { $('sub').textContent = 'Máy đồ hoạ quá tải. Hãy đóng bớt thẻ trình duyệt rồi tải lại trang.'; return; }
  $('sub').textContent = 'Máy đồ hoạ quá tải — đang dựng lại sa bàn…'; setTimeout(() => doiTang(TANG, T, playing), 600); });
window.__dong = () => { update.mat = 1; CHO.on = true; try { renderer.dispose(); renderer.forceContextLoss(); } catch (e) {} };   // V1.6: khung bị thay — trả bộ nhớ đồ hoạ ngay
function closeLoad() { $('load').classList.add('done'); setTimeout(() => $('load').remove(), 700); }
if (STILL) { document.body.classList.add('ready'); closeLoad(); }
else {
  progress(1, 'Đã tải xong sa bàn');
  document.body.classList.add('ready');
  $('ldtrack').hidden = true; $('ldgo').hidden = false; $('bstart').focus();
  $('bstart').onclick = () => { voUnlock(); if (!AM.on) amEnable(true); closeLoad(); setPlaying(true); };   // Play bật cả nhạc, hiệu ứng
  $('bexplore').onclick = () => { voUnlock(); closeLoad(); setAppMode('explore'); };
  if (CHO.on) {                                                                            // khung chờ: nạp xong thì đứng yên, khung ngoài gọi __tiep khi tới giờ đổi tầng
    window.__tiep = (t, phat) => { CHO.on = false; T = clamp(+t || T, 0, DUR - 0.01); closeLoad(); if (KHUNG && KHUNG.__AMS && !AM.on) amEnable(true);
      VOX.tiep = !!(VOX.a && !VOX.a.paused); VOX.tc = T;
      setAppMode('film'); setPlaying(phat !== false); update(0); renderer.render(scene, camera); };
    window.__sanSang = true;
  } else if (QS.get('phat') === '1') { closeLoad(); if (KHUNG && KHUNG.__AMS && !AM.on) amEnable(true); setPlaying(true); }
  requestAnimationFrame(frame);
}
