// Miền Bắc 1965–1968 – Bầu trời rực lửa · phần riêng của trận, cắm vào bộ máy 2.2.0 tại các chỗ /*@@RIENG:sN@@*/.
// GĐ0 (25/11/2026): BẢN NỀN chép nguyên từ packs/ho-chi-minh-1975/rieng.js (V1.9) để giữ các hàm dùng lại được:
//   giaoTranh, uNap, don, tranDia, banTao, LINH_XE, buiXe, MOC_NGAY, camCot, camVai, window.__kiem.
// Biên đạo, địa danh, lịch xe của Sài Gòn trong tệp này CHƯA thay; sẽ thay ở GĐ3–GĐ4 khi có địa hình Khe Sanh.
// Mỗi đoạn bắt đầu bằng dòng //@@ sN (đoạn rỗng: trận này không có gì ở chỗ đó). Mã chạy chung phạm vi với bộ máy.
//@@ s1
// Sa bàn Miền Bắc 1965–1968 – Bầu trời rực lửa — three.js (dựng từ rieng.js Điện Biên Phủ trên không 1972 V0.2.2 bằng tools/sa_ban/bp65/rieng_tu_dbpk.py), bộ máy 2.2.0 (họ Bạch Đằng). Tái dựng mô phỏng.
//@@ s2
const HCM = false;
const TEN_TANG = { 'quang-binh': 'Quảng Bình – Vĩnh Linh', 'ha-noi': 'Hà Nội', 'ham-rong': 'Hàm Rồng – Thanh Hóa' };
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
progress(0.35, 'Đang dựng địa hình ' + TEN_TANG[TANG] + '…');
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
// mốc Hà Nội – miền Bắc (toạ độ OSM hôm nay, làm tròn). Trận địa tên lửa: chỉ Tiểu đoàn 77 ở Chèm có nguồn ghi địa danh (S3);
// các trận địa khác, đài ra-đa, sân bay Cẩm Thủy là ƯỚC LƯỢNG (ghi rõ trên nhãn) — chờ đối chiếu sơ đồ bố trí của Quân chủng PK-KQ.
const MOC = {
  // tầng ha-noi (toạ độ OSM hôm nay, làm tròn; trận địa, ra-đa là MINH HOẠ vị trí)
  hanoi: [21.0285, 105.8542, 'Hà Nội'], hoankiem: [21.0288, 105.8524, 'Hồ Hoàn Kiếm'], longbien: [21.0425, 105.8605, 'Cầu Long Biên'], hotay: [21.0560, 105.8200, 'Hồ Tây'],
  dinhtienhoang: [21.0300, 105.8535, 'Phố Đinh Tiên Hoàng'], noibai: [21.2190, 105.8070, 'Sân bay Nội Bài'], gialam: [21.0400, 105.8860, 'Sân bay Gia Lâm'],
  tdmh: [21.1350, 105.7600, 'Trận địa tên lửa S-75 (MINH HOẠ vị trí)'], td2: [21.0000, 105.7900, 'Trận địa tên lửa (MINH HOẠ)'], td3: [21.1150, 105.9050, 'Trận địa tên lửa (MINH HOẠ)'],
  rada1: [21.1650, 105.7750, 'Đài ra-đa (MINH HOẠ)'], rada2: [20.9700, 105.9100, 'Đài ra-đa (MINH HOẠ)'],
  // tầng quang-binh (OSM hôm nay; doanh trại, kho xăng, nhà máy, vị trí hạm đội là MINH HOẠ)
  donghoi: [17.4668, 106.6045, 'Đồng Hới'], doanhtrai: [17.4900, 106.5800, 'Doanh trại (MINH HOẠ vị trí)'], quangkhe: [17.7000, 106.4720, 'Cửa Gianh · căn cứ hải quân Quảng Khê (ước lượng)'],
  phagianh: [17.7126, 106.4426, 'Bến phà Gianh'], bado: [17.7565, 106.4299, 'Ba Đồn'], vinhlinh: [17.0636, 107.0089, 'Vĩnh Linh'], hienluong: [17.0039, 107.0515, 'Cầu Hiền Lương · vĩ tuyến 17'],
  muGia: [17.6720, 105.7654, 'Đèo Mụ Giạ'], caulyhoa: [17.6382, 106.5196, 'Cầu Lý Hòa (Quốc lộ 1)'], khoxang: [17.7400, 106.0600, 'Kho xăng dầu (MINH HOẠ)'], nhamay: [17.4950, 106.5700, 'Nhà máy (MINH HOẠ)'],
  // tầng ham-rong (OSM hôm nay; tên núi hai đầu cầu là ước lượng theo bờ)
  hamrong: [19.83835, 105.79416, 'Cầu Hàm Rồng'], nuirong: [19.84088, 105.79091, 'Núi Rồng (ước lượng)'], nuingoc: [19.83751, 105.79626, 'Núi Ngọc (ước lượng)'],
  dolen: [19.97916, 105.84411, 'Cầu Đò Lèn (sông Lèn)'], thanhhoa: [19.8070, 105.7760, 'Thị xã Thanh Hóa'],
};
const MOC_T = {}; for (const k of Object.keys(MOC)) MOC_T[k] = MOC[k][0] > 19.5 && MOC[k][0] < 20.2 ? 'ham-rong' : MOC[k][0] > 20.5 ? 'ha-noi' : 'quang-binh';

const MOC_LON = new Set(['hanoi', 'donghoi', 'hamrong']);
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
const KHO_KT = {"props/may-bay/b-52d.glb": "b52d", "props/may-bay/mig-21.glb": "mig21", "props/xe/xe-tai.glb": "zil157", "data/xe/xe-tai.glb": "zil157", "props/phao/m-46-130mm.glb": "m46", "data/phao/m-46-130mm.glb": "m46"};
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
if (true) { dongNap('qgpA', 'linh-qgp-a', 'linh-qgp-a', 300); dongNap('qgpB', 'linh-qgp-b', 'linh-qgp-b', 300); dongNap('danNam1', 'dan-sg-nam', 'dan-sg-nam-trang', 200); dongNap('danNam2', 'dan-sg-nam', 'dan-sg-nam-xanh', 200); dongNap('danNu0', 'dan-sg-nu', 'dan-sg-nu-trang', 200); dongNap('danNu1', 'dan-sg-nu', 'dan-sg-nu-xanh', 200); dongNap('danNu2', 'dan-sg-nu', 'dan-sg-nu-hong', 200); dongNap('danNu3', 'dan-sg-nu', 'dan-sg-nu-tim', 200); dongNap('danNam3', 'dan-sg-nam', 'dan-sg-nam-kem', 200);
  dongNap('ktA', 'linh-kt-a', 'linh-kt-a', 300); dongNap('ktB', 'linh-kt-b', 'linh-kt-b', 300);
  dongNap('nb1', 'dan-nam-bo-1', 'dan-nam-bo-1', 200); dongNap('nb2', 'dan-nam-bo-2', 'dan-nam-bo-2', 200); dongNap('nb3', 'dan-nam-bo-3', 'dan-nam-bo-3', 200);   // nông dân, người sơ tán: tạm dùng mẫu dân áo bà ba gói HCM 1975 (MINH HOẠ)
  // V1.5: hai mức chi tiết — gần máy (< 45 m × tỉ lệ) dùng mẫu 4.700 tam giác (không thủng), xa dùng mẫu 1.570 tam giác (nhẹ cho card đồ hoạ)
  dongNap('qgpAx', 'linh-qgp-a-x', 'linh-qgp-a', 700); dongNap('qgpBx', 'linh-qgp-b-x', 'linh-qgp-b', 700);
  // anh Thắng V1.2: bộ đội ta dùng hai mẫu lính Thành cổ (mũ tai bèo / đầu trần, tools/thanh_co_quang_tri/nhan-vat), lấy động tác của mẫu QĐND cùng bộ xương; 'qgp' chia đều hai mẫu
  const _dd0 = dongDat; dongDat = (ten, clip, t, ph, x, y, z, yaw, sc = 1, vi = 0) => { let n = ten === 'qgp' ? (vi % 2 ? 'qgpA' : 'qgpB') : ten === 'kt' ? (vi % 2 ? 'ktA' : 'ktB') : ten;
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
      const [x, z, yaw, clip] = vt(P, j, false, nga); P[6] = x; P[7] = z; P[8] = clip; dongDat('vnch', on || !o.dong ? (o.dong ? clip : P[3]) : 'nam', tt, o.ph[j], x, Math.max(hG(x, z), CAU_Y(x, z)) + (clip === 'nam' ? 0.2 : 0), z, yaw, sc, i); });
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
const SG = LL(MOC.hoankiem[0], MOC.hoankiem[1], 0);
const xeCam = (X, back, up, ahead, fov = 40) => (u) => {
  if (!X || !X.obj.visible) { const c = LL(MOC.dinh[0], MOC.dinh[1], 0); return [c.clone().add(V3(260, 160, 260)), c, 40]; }
  const p = X.obj.position, y = X.obj.rotation.y, f = V3(Math.sin(y), 0, Math.cos(y));
  return [p.clone().addScaledVector(f, -back).add(V3(0, up, 0)), p.clone().addScaledVector(f, ahead).add(V3(0, 2, 0)), fov];
};
// GĐ3: máy quay TẠM cho mọi cú máy của tầng đang mở — xoay quanh mốc chính của hồi, xa gần theo cỡ cảnh trong kịch bản camera
// (đại toàn / toàn / trung / cận). Chỉnh tay từng cú máy, máy bám xe, máy qua vai ở GĐ4 (KHUNG_SA_BAN §10 B: máy luôn trong vòng R, trên mặt đất).
const MOC_HOI = { C01: 'donghoi', C02: 'hoankiem', C03: 'donghoi', C04: 'quangkhe', C05: 'hamrong', C06: 'tdmh', C07: 'muGia', C08: 'phagianh', C09: 'hoankiem', C10: 'donghoi', C11: 'phagianh', C12: 'hamrong' };
const CO = { 'Đại toàn': [0.85, 0.55], 'Toàn': [0.32, 0.2], 'Trung': [0.11, 0.06], 'Cận': [0.04, 0.018] };
const SHOTS = {};
for (const sc of STORY.scenes) { if ((sc.tang || 'ha-noi') !== TANG) continue;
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
  ...Object.entries(MOC).filter(([k, [la, lo]]) => Math.hypot(LLx(la, lo), LLz(la, lo)) < R * 0.985 && MOC_T[k] === TANG)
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
  A.label = addLabel(text, x, z, big ? 'big' : '', { grp: 'key', onClick: () => { showCard(name); flyTo(A.x, A.z, TANG === 'quang-binh' ? 20000 : 1500); }, drag: { kind: 'anchor', name } });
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
          o.position.set(x, hG(x, z), z); o.rotation.y = QBX.kt ? Math.atan2(QBX.kt.x - x, QBX.kt.z - z) : 1.2; KHO.trenTranDia(o); scene.add(o); VB.push(o); } } if (VB[0]) napSan(VB[0]); } catch (e) { console.warn('pháo ven bờ', e); }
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
  KS.veTrang = () => { if (window.HLS_THOAT) return window.HLS_THOAT.mo(); /* nút Thoát chung 01/12/2026 */ const u = (PACK.ui && PACK.ui.trangChu) || '/', ngoai = window.parent !== window && window.parent.__doiTang;
    if (ngoai) { if (/^https?:/.test(u)) window.open(u, '_blank', 'noopener'); else window.parent.__doiTang(''); } else location.href = u; };
  { const tag = document.querySelector('.card.title .tag'); if (tag) { const b = document.createElement('button'); b.id = 'btTrangChu'; b.type = 'button'; b.textContent = '⌂ Trang chủ'; b.title = 'Về Trang chủ'; b.onclick = () => KS.veTrang(); tag.after(b); } }   /* giữ nhãn Tái dựng mô phỏng; nút ⏻ Thoát chung thay cho nút này */
  hoBomTao();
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
  if (TANG === 'quang-binh') return { all: [0, 0, R * 1.9, 180, 40], donghoi: v('donghoi', 20000, 200, 35), gianh: v('phagianh', 15000, 200, 35), vinhlinh: v('vinhlinh', 20000, 200, 35), mugia: v('muGia', 25000, 120, 35) };
  if (TANG === 'ham-rong') return { all: [0, 0, R * 1.9, 180, 40], hamrong: v('hamrong', 1800, 200, 28), dolen: v('dolen', 3000, 200, 30) };
  return { all: [0, 0, R * 1.9, 180, 40], hoankiem: v('hoankiem', 2500, 200, 30), longbien: v('longbien', 2500, 200, 30), noibai: v('noibai', 3000, 200, 30) };
})();
{ // 2.2: nút đổi tầng địa hình (tải lại trang ở cùng thời điểm phim)
  const kt = { 'quang-binh': 'ha-noi', 'ha-noi': 'ham-rong', 'ham-rong': 'quang-binh' }[TANG] || 'quang-binh';
  const b = document.createElement('button'); b.className = 'tang'; b.textContent = '⇄ ' + TEN_TANG[kt];
  b.title = 'Đổi tầng địa hình (tải lại sa bàn tại cùng thời điểm)'; b.onclick = () => doiTang(kt, T, playing);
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
  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem
      const L = TANG === 'ha-noi' ? [['Bên Hồ Hoàn Kiếm', P('hoankiem').x + 120, P('hoankiem').z + 60, 3, [P('hoankiem').x, P('hoankiem').z]], ['Đầu cầu Long Biên', P('longbien').x - 400, P('longbien').z + 120, 12, [P('longbien').x, P('longbien').z]],
        ['Trận địa tên lửa (MINH HOẠ)', P('tdmh').x + 60, P('tdmh').z + 60, 3, [P('tdmh').x, P('tdmh').z]]]
        : TANG === 'ham-rong' ? [['Đầu cầu Hàm Rồng', P('hamrong').x - 220, P('hamrong').z + 60, 3, [P('hamrong').x, P('hamrong').z]], ['Trên núi Rồng', P('nuirong').x, P('nuirong').z, 4, [P('hamrong').x, P('hamrong').z]]]
        : [['Bến phà Gianh', P('phagianh').x + 150, P('phagianh').z + 120, 3, [P('phagianh').x, P('phagianh').z]], ['Bờ biển Đồng Hới', P('donghoi').x + 1800, P('donghoi').z, 3, [P('donghoi').x + 12000, P('donghoi').z]], ['Đèo Mụ Giạ', P('muGia').x + 900, P('muGia').z, 3, [P('muGia').x, P('muGia').z]]];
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
const HCM_BED = ['xetang', 'gio', 'ak47', 'maybay', 'oto', 'trucan', 'lua', 'maybaynb', 'song'], HCM_ONE = ['no', 'daibac', 'lua', 'vut', 'coi', 'dang', 'bomroi', 'coibd', 'nongan'];   // Khe Sanh: chỉ các tệp có trong gói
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
const NGAY_HOI = { C01: ['', 'Năm 1965', 'Miền Bắc xây dựng, chi viện tiền tuyến'], C02: ['', 'Từ tháng 9.1964', 'Chuẩn bị thế trận phòng không'], C03: ['', '7.2.1965', 'Mũi Lao Lửa — Quảng Bình, Vĩnh Linh'],
  C04: ['', '2.3.1965', 'Chiến dịch Sấm Rền bắt đầu'], C05: ['Sáng', '3.4.1965', 'Hàm Rồng — trận đầu của không quân'], C06: ['', '24.7.1965', 'Bộ đội tên lửa ra quân'],
  C07: ['', 'Năm 1966', 'Đèo Mụ Giạ, tuyến đường sống còn'], C08: ['', '1965 – 1968', 'Hậu phương lớn chi viện tiền tuyến'], C09: ['', '19.5.1967', 'Bảo vệ Hà Nội'],
  C10: ['Từ', '10.1966', 'Rồng Biển — đánh trả tàu chiến'], C11: ['', '31.3.1968', 'Hạn chế ném bom từ vĩ tuyến 20'], C12: ['', '1.11.1968', 'Mỹ chấm dứt ném bom miền Bắc'] };
const MOC_NGAY = { L: STORY.scenes.filter((c) => NGAY_HOI[c.id]).map((c) => { const [g, d, x] = NGAY_HOI[c.id]; return [c.t0 + 5.5, (g ? g + ' · ' : '') + d, x]; }),
  el: null, cur: -1,
  tick() { if (!this.el) { const st = document.createElement('style');
      st.textContent = '#mocNgay{position:fixed;right:max(16px,2.2vw);top:34%;transform:translateY(-50%);max-width:min(46vw,380px);text-align:right;pointer-events:none;z-index:30;opacity:0;transition:opacity .8s;color:#fff4dc;text-shadow:0 2px 10px rgba(0,0,0,.75),0 0 2px rgba(0,0,0,.9)}#mocNgay.on{opacity:1}#mocNgay u{display:block;text-decoration:none;font-size:clamp(15px,1.9vw,24px);font-weight:700;color:#f0c040;white-space:nowrap}#mocNgay b{display:block;font-size:clamp(22px,3.2vw,42px);font-weight:800;letter-spacing:.02em;line-height:1.1;white-space:nowrap}#mocNgay i{display:block;margin-top:6px;padding-top:6px;border-top:2px solid #f0c040;font-style:normal;font-size:clamp(12px,1.35vw,17px);line-height:1.3;color:#f6e7c4}@media (max-width:700px){#mocNgay{top:auto;bottom:44%;transform:none;max-width:72vw;background:rgba(24,19,14,.62);padding:8px 12px;border-radius:12px}}';
      document.head.append(st); this.el = document.createElement('div'); this.el.id = 'mocNgay'; this.el.innerHTML = '<u></u><b></b><i></i>'; document.body.append(this.el); }
    let k = -1; if (appMode === 'film') for (let i = 0; i < this.L.length; i++) if (T >= this.L[i][0] - 0.2 && T < this.L[i][0] + 6.5) k = i;
    if (k !== this.cur) { this.cur = k; if (k >= 0) { const [g, d] = this.L[k][1].includes(' · ') ? this.L[k][1].split(' · ') : ['', this.L[k][1]]; this.el.querySelector('u').textContent = g; this.el.querySelector('b').textContent = d; this.el.querySelector('i').textContent = this.L[k][2]; } this.el.classList.toggle('on', k >= 0); } } };
const NHAC_DUR = { 'hiep-si': 231.2, 'ke-thu': 130.2, 'thuc-day': 118.5, 'tro-ve': 105.1, 'giua-tran': 146.4, 'quyet-chien': 97, 'vi-thanh': 114.7 };
const NHAC_KS = { C01: ['thuc-day', 0, 0.3], C02: ['hiep-si', 50, 0.34], C03: ['ke-thu', 0, 0.34], C04: ['quyet-chien', 0, 0.34], C05: ['giua-tran', 0, 0.36], C06: ['ke-thu', 50, 0.32],
  C07: ['quyet-chien', 20, 0.32], C08: ['tro-ve', 0, 0.3], C09: ['giua-tran', 40, 0.36], C10: ['quyet-chien', 0, 0.34], C11: ['tro-ve', 30, 0.3], C12: ['vi-thanh', 0, 0.44] };   // nhạc theo cảnh (dùng lại nhạc gói HCM / Khe Sanh, MINH HOẠ, anh duyệt lại)   // nhạc theo cảnh (dùng lại nhạc gói HCM / Khe Sanh, MINH HOẠ, anh duyệt lại)   // nhạc theo hồi Khe Sanh (MINH HOẠ, anh duyệt lại)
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
  if (appMode === 'film' && scn.tang && scn.tang !== TANG && !update.doi && seeking) { $('sub').hidden = false; $('sub').textContent = 'Thả thanh thời gian để chuyển sang ' + TEN_TANG[scn.tang] + '…'; }
  else if (appMode === 'film' && scn.tang && scn.tang !== TANG && !update.doi) { update.doi = true; $('sub').hidden = false; $('sub').textContent = 'Đang chuyển sang ' + (HCM ? (scn.tang === 'noi-do' ? 'nội đô Sài Gòn' : 'toàn chiến dịch') : TEN_TANG[scn.tang]) + '…'; doiTang(scn.tang, Math.max(t, scn.t0 + 0.05), playing); return; }   // t làm tròn có thể rơi về cảnh trước (tầng cũ) → đổi tầng qua lại mãi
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
  if (scn.id !== lastScene) { lastScene = scn.id; $('stitle').textContent = `${scn.id} · ${scn.title}`; if (appMode === 'film') $('sdate').textContent = `Cảnh ${i + 1}/${NSC} · ${scn.ten || scn.title}`; $('slist').querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', k === i)); }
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
