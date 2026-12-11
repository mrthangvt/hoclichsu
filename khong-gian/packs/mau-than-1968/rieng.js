// Tết Mậu Thân 1968 · phần riêng của trận (dựng từ rieng.js ĐBP trên không V0.2 bằng tools/sa_ban/mau_than/rieng_tu_dbpk.py), cắm vào bộ máy 2.2.0 tại các chỗ /*@@RIENG:sN@@*/.
// GĐ0 (25/11/2026): BẢN NỀN chép nguyên từ packs/ho-chi-minh-1975/rieng.js (V1.9) để giữ các hàm dùng lại được:
//   giaoTranh, uNap, don, tranDia, banTao, LINH_XE, buiXe, MOC_NGAY, camCot, camVai, window.__kiem.
// Biên đạo, địa danh, lịch xe của Sài Gòn trong tệp này CHƯA thay; sẽ thay ở GĐ3–GĐ4 khi có địa hình Khe Sanh.
// Mỗi đoạn bắt đầu bằng dòng //@@ sN (đoạn rỗng: trận này không có gì ở chỗ đó). Mã chạy chung phạm vi với bộ máy.
//@@ s1
// Sa bàn Hà Nội – Điện Biên Phủ trên không 1972 — three.js (dựng từ rieng.js Khe Sanh V2.1 bằng tools/sa_ban/dbpk/rieng_tu_ks.py), bộ máy 2.2.0 (họ Bạch Đằng). Tái dựng mô phỏng.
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
progress(0.35, 'Đang dựng địa hình ' + (({ 'sai-gon': 'nội đô Sài Gòn', 'vung-sai-gon': 'vùng ven Sài Gòn', 'hue': 'Huế', 'mien-nam': 'toàn miền Nam', 'khe-sanh': 'Khe Sanh – Tà Cơn' })[TANG] || TANG) + ' 1968…');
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
// mốc Tết Mậu Thân 1968 (toạ độ OSM hôm nay, làm tròn; Toà Đại sứ Mỹ theo M4; Đài phát thanh Sài Gòn ƯỚC LƯỢNG). Tên theo năm 1968.
// MOC_T: mốc hiện ở tầng nào.
const MOC = {
  dinh: [10.7769, 106.6953, 'Dinh Độc Lập'], dsq: [10.7833, 106.7004, 'Toà Đại sứ Mỹ (1968)'], dai: [10.7893, 106.7007, 'Đài phát thanh Sài Gòn (ước lượng)'],
  jgs: [10.8033, 106.6715, 'Bộ Tổng tham mưu quân đội Sài Gòn'], tsn: [10.8172, 106.6565, 'Sân bay Tân Sơn Nhất'], cholon: [10.7530, 106.6600, 'Chợ Lớn'], phutho: [10.7659, 106.6546, 'Trường đua Phú Thọ'],
  giadinh: [10.8035, 106.6905, 'Gia Định'], cuchi: [10.9730, 106.4930, 'Củ Chi'], songsg: [10.9850, 106.5750, 'Sông Sài Gòn (đoạn Củ Chi – Bình Dương)'], bienhoa: [10.9500, 106.8200, 'Biên Hoà'],
  kydai: [16.4663, 107.5802, 'Kỳ đài Huế'], ngomon: [16.4676, 107.5789, 'Ngọ Môn'], mangca: [16.4884, 107.5752, 'Mang Cá'], truongtien: [16.4689, 107.5889, 'Cầu Trường Tiền'], dongba: [16.4734, 107.5887, 'Chợ Đông Ba'],
  quochoc: [16.4609, 107.5825, 'Trường Quốc Học (bờ Nam sông Hương)'], phucam: [16.4529, 107.5875, 'Phủ Cam'],
  saigon: [10.776, 106.70, 'Sài Gòn'], hue: [16.464, 107.586, 'Huế'], danang: [16.069, 108.224, 'Đà Nẵng'], nhatrang: [12.247, 109.189, 'Nha Trang'], quinhon: [13.777, 109.226, 'Quy Nhơn'],
  banmethuot: [12.680, 108.045, 'Buôn Ma Thuột'], kontum: [14.348, 108.000, 'Kon Tum'], pleiku: [13.977, 108.002, 'Pleiku'], hoian: [15.880, 108.332, 'Hội An'], cantho: [10.036, 105.787, 'Cần Thơ'],
  khesanh: [16.630, 106.730, 'Khe Sanh'], quangtri: [16.750, 107.190, 'Quảng Trị'], dalat: [11.940, 108.438, 'Đà Lạt'], benhai: [17.000, 107.000, 'Vĩ tuyến 17 – sông Bến Hải'],
  tacon: [16.65433, 106.7243, 'Căn cứ Tà Cơn (Khe Sanh)'], h881n: [16.69069, 106.65958, 'Điểm cao 881 Bắc'], h881s: [16.67167, 106.66256, 'Điểm cao 881 Nam'], h861: [16.6760, 106.6887, 'Điểm cao 861'],
  h558: [16.6833, 106.7046, 'Điểm cao 558'], h950: [16.6885, 106.725, 'Điểm cao 950'], huonghoa: [16.62732, 106.7377, 'Quận lỵ Hướng Hoá (làng Khe Sanh)'], langvay: [16.60048, 106.66822, 'Cứ điểm Làng Vây'],
};   // mốc Khe Sanh: theo gói Khe Sanh 1968 (OSM; 861, 558 theo lưới bản đồ quân sự M30 của gói đó)
const MOC_T = { 'sai-gon': ['cholon', 'phutho', 'giadinh'], 'vung-sai-gon': ['saigon', 'cuchi', 'songsg', 'bienhoa', 'giadinh'], hue: ['kydai', 'ngomon', 'mangca', 'truongtien', 'dongba', 'quochoc', 'phucam'],
  'mien-nam': ['saigon', 'hue', 'danang', 'nhatrang', 'quinhon', 'banmethuot', 'kontum', 'pleiku', 'hoian', 'cantho', 'khesanh', 'quangtri', 'dalat', 'benhai'],
  'khe-sanh': ['tacon', 'h881n', 'h881s', 'h861', 'h558', 'h950', 'huonghoa', 'langvay'] };
const MOC_LON = new Set(['dinh', 'saigon', 'hue', 'kydai', 'danang', 'tacon']);
const MOC_MB = new Set(MOC_T[TANG] || []);   // mốc hiện ở tầng đang mở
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
if (true) { dongNap('qgpA', 'linh-qdvn-mtb', 'linh-qdvn-mtb', 600); dongNap('vnch', 'linh-vnch', 'linh-vnch', 300); dongNap('vnchx', 'linh-vnch-x', 'linh-vnch', 500); dongNap('my', 'linh-my', 'linh-my', 300); dongNap('myx', 'linh-my-x', 'linh-my', 500);
  dongNap('nb1', 'dan-nam-bo-1', 'dan-nam-bo-1', 200); dongNap('nb2', 'dan-nam-bo-2', 'dan-nam-bo-2', 200); dongNap('nb3', 'dan-nam-bo-3', 'dan-nam-bo-3', 200);
  dongNap('danNam1', 'dan-sg-nam', 'dan-sg-nam-trang', 200);
  dongNap('nuVay0', 'dan-sg-nu-vay', 'dan-sg-nu-vay-trang', 200); dongNap('nuVay1', 'dan-sg-nu-vay', 'dan-sg-nu-vay-xanh', 200); dongNap('nuVay2', 'dan-sg-nu-vay', 'dan-sg-nu-vay-vang', 200); dongNap('nuVay3', 'dan-sg-nu-vay', 'dan-sg-nu-vay-do', 200); dongNap('danNam2', 'dan-sg-nam', 'dan-sg-nam-xanh', 200); dongNap('danNu0', 'dan-sg-nu', 'dan-sg-nu-trang', 200); dongNap('danNu1', 'dan-sg-nu', 'dan-sg-nu-xanh', 200); dongNap('danNu2', 'dan-sg-nu', 'dan-sg-nu-hong', 200); dongNap('danNu3', 'dan-sg-nu', 'dan-sg-nu-tim', 200); dongNap('danNam3', 'dan-sg-nam', 'dan-sg-nam-kem', 200);
  dongNap('ktA', 'linh-kt-a', 'linh-kt-a', 300); dongNap('ktB', 'linh-kt-b', 'linh-kt-b', 300);
  // V1.5: hai mức chi tiết — gần máy (< 45 m × tỉ lệ) dùng mẫu 4.700 tam giác (không thủng), xa dùng mẫu 1.570 tam giác (nhẹ cho card đồ hoạ)
  dongNap('qgpAx', 'linh-qdvn-mtb-x', 'linh-qdvn-mtb', 1400);
  // anh Thắng V1.2: bộ đội ta dùng hai mẫu lính Thành cổ (mũ tai bèo / đầu trần, tools/thanh_co_quang_tri/nhan-vat), lấy động tác của mẫu QĐND cùng bộ xương; 'qgp' chia đều hai mẫu
  const _dd0 = dongDat; dongDat = (ten, clip, t, ph, x, y, z, yaw, sc = 1, vi = 0) => { let n = ten === 'qgp' ? 'qgpA' : ten === 'kt' ? (vi % 2 ? 'ktA' : 'ktB') : ten;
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
const SG = LL(META.lat0, META.lon0, 0);
const xeCam = (X, back, up, ahead, fov = 40) => (u) => {
  if (!X || !X.obj.visible) { const c = LL(MOC.dinh[0], MOC.dinh[1], 0); return [c.clone().add(V3(260, 160, 260)), c, 40]; }
  const p = X.obj.position, y = X.obj.rotation.y, f = V3(Math.sin(y), 0, Math.cos(y));
  return [p.clone().addScaledVector(f, -back).add(V3(0, up, 0)), p.clone().addScaledVector(f, ahead).add(V3(0, 2, 0)), fov];
};
// GĐ3: máy quay TẠM cho mọi cú máy của tầng đang mở — xoay quanh mốc chính của hồi, xa gần theo cỡ cảnh trong kịch bản camera
// (đại toàn / toàn / trung / cận). Chỉnh tay từng cú máy, máy bám xe, máy qua vai ở GĐ4 (KHUNG_SA_BAN §10 B: máy luôn trong vòng R, trên mặt đất).
const MOC_HOI = { C01: 'tacon', C02: 'songsg', C03: 'tacon', C04: 'jgs', C05: 'dinh', C06: 'dsq', C07: 'kydai', C08: 'danang', C09: 'phutho', C10: 'songsg', C11: 'dsq', C12: 'dinh' };
const CO = { 'Đại toàn': [0.85, 0.55], 'Toàn': [0.32, 0.2], 'Trung': [0.11, 0.06], 'Cận': [0.04, 0.018] };
const SHOTS = {};
for (const sc of STORY.scenes) { if ((sc.tang || 'sai-gon') !== TANG) continue;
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
  ...Object.entries(MOC).filter(([k, [la, lo]]) => Math.hypot(LLx(la, lo), LLz(la, lo)) < R * 0.96 && MOC_MB.has(k))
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
  A.label = addLabel(text, x, z, big ? 'big' : '', { grp: 'key', onClick: () => { showCard(name); flyTo(A.x, A.z, TANG === 'mien-nam' ? 120000 : TANG === 'vung-sai-gon' ? 15000 : TANG === 'khe-sanh' ? 4000 : 1500); }, drag: { kind: 'anchor', name } });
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
      await taiMau('props/xe/m35a2.glb', 3, XEQ.tai);   /* 01/12: xe tải M35A2 của kho thay mẫu Tripo khối liền (xe tải Mỹ, VNCH) */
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
  KS.veTrang = () => { if (window.HLS_THOAT) return window.HLS_THOAT.mo(); /* nút Thoát chung 01/12/2026 */ const u = (PACK.ui && PACK.ui.trangChu) || '/', ngoai = window.parent !== window && window.parent.__doiTang;
    if (ngoai) { if (/^https?:/.test(u)) window.open(u, '_blank', 'noopener'); else window.parent.__doiTang(''); } else location.href = u; };
  { const tag = document.querySelector('.card.title .tag'); if (tag) { const b = document.createElement('button'); b.id = 'btTrangChu'; b.type = 'button'; b.textContent = '⌂ Trang chủ'; b.title = 'Về Trang chủ'; b.onclick = () => KS.veTrang(); tag.after(b); } }   /* giữ nhãn Tái dựng mô phỏng; nút ⏻ Thoát chung thay cho nút này */
  KS.diBo = SGN && SG.dLD ? (() => { const q = diemTren(SG.dLD, SG.dLD.L * 0.45); return [q.x - Math.cos(q.yaw) * 8, q.z + Math.sin(q.yaw) * 8]; })() : HUE && HU.kd ? [HU.kd.x + 60, HU.kd.z + 60] : VG && VV.bo ? [VV.bo.x + 60, VV.bo.z] : KSN && KX.apron ? [KX.apron.x + 30, KX.apron.z + 30] : null;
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
  if (TANG === 'khe-sanh') return { all: [0, 0, R * 1.9, 180, 40], tacon: v('tacon', 2600, 200, 32), h881s: v('h881s', 3000, 200, 30), h861: v('h861', 2600, 200, 30) };
  if (TANG === 'mien-nam') return { all: [0, 0, R * 1.9, 180, 40], saigon: v('saigon', 120000, 200, 35), hue: v('hue', 120000, 200, 35), danang: v('danang', 120000, 200, 35), khesanh: v('khesanh', 90000, 200, 35) };
  if (TANG === 'hue') return { all: [0, 0, R * 1.9, 180, 40], kydai: v('kydai', 700, 200, 30), mangca: v('mangca', 900, 200, 30), truongtien: v('truongtien', 900, 200, 30) };
  if (TANG === 'vung-sai-gon') return { all: [0, 0, R * 1.9, 180, 40], songsg: v('songsg', 6000, 200, 30), saigon: v('saigon', 15000, 200, 35) };
  return { all: [0, 0, R * 1.9, 180, 40], dsq: v('dsq', 600, 200, 30), dai: v('dai', 600, 200, 30), dinh: v('dinh', 900, 200, 30), jgs: v('jgs', 1200, 200, 30), tsn: v('tsn', 3000, 200, 35) };
})();
{ // 2.2: nút đổi tầng địa hình (tải lại trang ở cùng thời điểm phim)
  const b = document.createElement('button'); b.className = 'tang'; b.textContent = '⇄ ' + (({ 'sai-gon': 'nội đô Sài Gòn', 'vung-sai-gon': 'vùng ven Sài Gòn', 'hue': 'Huế', 'mien-nam': 'toàn miền Nam', 'khe-sanh': 'Khe Sanh – Tà Cơn' })[({ 'sai-gon': 'vung-sai-gon', 'vung-sai-gon': 'hue', 'hue': 'mien-nam', 'mien-nam': 'khe-sanh', 'khe-sanh': 'sai-gon' })[TANG]] || '');
  b.title = 'Đổi tầng địa hình (tải lại sa bàn tại cùng thời điểm)'; b.onclick = () => doiTang(({ 'sai-gon': 'vung-sai-gon', 'vung-sai-gon': 'hue', 'hue': 'mien-nam', 'mien-nam': 'khe-sanh', 'khe-sanh': 'sai-gon' })[TANG] || 'sai-gon', T, playing);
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
  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem (Mậu Thân 1968)
      const L = TANG === 'sai-gon' ? [['Trước Toà Đại sứ Mỹ', P('dsq').x - 60, P('dsq').z + 60, 1.6, [P('dsq').x, P('dsq').z]], ['Trước cổng Dinh Độc Lập', P('dinh').x + 110, P('dinh').z - 110, 1.6, [P('dinh').x, P('dinh').z]], ['Gần Đài phát thanh', P('dai').x - 50, P('dai').z + 50, 1.6, [P('dai').x, P('dai').z]]]
        : TANG === 'hue' ? [['Trước Kỳ đài Huế', P('kydai').x + 80, P('kydai').z + 80, 1.6, [P('kydai').x, P('kydai').z]], ['Đầu cầu Trường Tiền', P('truongtien').x + 60, P('truongtien').z + 60, 3, [P('kydai').x, P('kydai').z]]]
        : TANG === 'khe-sanh' ? [['Trong căn cứ Tà Cơn', P('tacon').x + 40, P('tacon').z + 120, 1.6, [P('h861').x, P('h861').z]], ['Trên điểm cao 881 Nam', P('h881s').x, P('h881s').z, 2, [P('tacon').x, P('tacon').z]]]
        : TANG === 'mien-nam' ? [['Trên trời miền Nam', 0, 0, 200000, [P('saigon').x, P('saigon').z]]] : [['Bờ sông Sài Gòn', P('songsg').x + 300, P('songsg').z, 3, [P('songsg').x, P('songsg').z]]];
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
const HCM_BED = ['xetang', 'gio', 'ak47', 'maybay', 'oto', 'trucan', 'lua', 'maybaynb'], HCM_ONE = ['no', 'daibac', 'lua', 'vut', 'coi', 'dang', 'bomroi', 'coibd', 'nongan'];   // Khe Sanh: chỉ các tệp có trong gói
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
const NGAY_HOI = { C01: ['', 'Xuân 1968', 'Mùa xuân trước cơn bão lớn'], C02: ['', 'Cuối năm 1967', 'Quyết tâm chuyển hướng chiến lược'], C03: ['', 'Tháng 1.1968', 'Đường 9 – Khe Sanh'],
  C04: ['Đêm 30, rạng', '31.1.1968', 'Thời khắc giao thừa'], C05: ['Rạng sáng', '31.1.1968', 'Sài Gòn – Gia Định'], C06: ['Rạng sáng', '31.1.1968', 'Toà Đại sứ Mỹ · Đài phát thanh'],
  C07: ['', '31.1 – 24.2.1968', 'Huế'], C08: ['', 'Năm 1968', 'Toàn miền Nam'], C09: ['', 'Đầu tháng 2.1968', 'Các đô thị miền Nam'],
  C10: ['', 'Tháng 5 – tháng 9.1968', 'Đợt 2 và đợt 3'], C11: ['', 'Tháng 2 – 31.3.1968', 'Nước Mỹ'], C12: ['', '1968 → 1975', 'Bước ngoặt lịch sử'] };
const MOC_NGAY = { L: STORY.scenes.filter((c) => NGAY_HOI[c.id]).map((c) => { const [g, d, x] = NGAY_HOI[c.id]; return [c.t0 + 5.5, (g ? g + ' · ' : '') + d, x]; }),
  el: null, cur: -1,
  tick() { if (!this.el) { const st = document.createElement('style');
      st.textContent = '#mocNgay{position:fixed;right:max(16px,2.2vw);top:34%;transform:translateY(-50%);max-width:min(46vw,380px);text-align:right;pointer-events:none;z-index:30;opacity:0;transition:opacity .8s;color:#fff4dc;text-shadow:0 2px 10px rgba(0,0,0,.75),0 0 2px rgba(0,0,0,.9)}#mocNgay.on{opacity:1}#mocNgay u{display:block;text-decoration:none;font-size:clamp(15px,1.9vw,24px);font-weight:700;color:#f0c040;white-space:nowrap}#mocNgay b{display:block;font-size:clamp(22px,3.2vw,42px);font-weight:800;letter-spacing:.02em;line-height:1.1;white-space:nowrap}#mocNgay i{display:block;margin-top:6px;padding-top:6px;border-top:2px solid #f0c040;font-style:normal;font-size:clamp(12px,1.35vw,17px);line-height:1.3;color:#f6e7c4}@media (max-width:700px){#mocNgay{top:auto;bottom:44%;transform:none;max-width:72vw;background:rgba(24,19,14,.62);padding:8px 12px;border-radius:12px}}';
      document.head.append(st); this.el = document.createElement('div'); this.el.id = 'mocNgay'; this.el.innerHTML = '<u></u><b></b><i></i>'; document.body.append(this.el); }
    let k = -1; if (appMode === 'film') for (let i = 0; i < this.L.length; i++) if (T >= this.L[i][0] - 0.2 && T < this.L[i][0] + 6.5) k = i;
    if (k !== this.cur) { this.cur = k; if (k >= 0) { const [g, d] = this.L[k][1].includes(' · ') ? this.L[k][1].split(' · ') : ['', this.L[k][1]]; this.el.querySelector('u').textContent = g; this.el.querySelector('b').textContent = d; this.el.querySelector('i').textContent = this.L[k][2]; } this.el.classList.toggle('on', k >= 0); } } };
const NHAC_DUR = { 'hiep-si': 231.2, 'ke-thu': 130.2, 'thuc-day': 118.5, 'tro-ve': 105.1, 'giua-tran': 146.4, 'quyet-chien': 97, 'vi-thanh': 114.7 };
const NHAC_KS = { C01: ['thuc-day', 0, 0.3], C02: ['ke-thu', 0, 0.32], C03: ['giua-tran', 0, 0.32], C04: ['quyet-chien', 0, 0.32], C05: ['ke-thu', 50, 0.3], C06: ['giua-tran', 40, 0.3],
  C07: ['quyet-chien', 20, 0.3], C08: ['hiep-si', 0, 0.32], C09: ['tro-ve', 0, 0.3], C10: ['giua-tran', 60, 0.3], C11: ['tro-ve', 40, 0.28], C12: ['vi-thanh', 0, 0.42] };   // nhạc theo cảnh (dùng lại nhạc gói HCM / Khe Sanh, MINH HOẠ, anh duyệt lại)   // nhạc theo cảnh (dùng lại nhạc gói HCM / Khe Sanh, MINH HOẠ, anh duyệt lại)   // nhạc theo hồi Khe Sanh (MINH HOẠ, anh duyệt lại)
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
  if (appMode === 'film' && scn.tang && scn.tang !== TANG && !update.doi && seeking) { $('sub').hidden = false; $('sub').textContent = 'Thả thanh thời gian để chuyển sang ' + (({ 'sai-gon': 'nội đô Sài Gòn', 'vung-sai-gon': 'vùng ven Sài Gòn', 'hue': 'Huế', 'mien-nam': 'toàn miền Nam', 'khe-sanh': 'Khe Sanh – Tà Cơn' })[scn.tang] || scn.tang) + '…'; }
  else if (appMode === 'film' && scn.tang && scn.tang !== TANG && !update.doi) { update.doi = true; $('sub').hidden = false; $('sub').textContent = 'Đang chuyển sang ' + (HCM ? (scn.tang === 'noi-do' ? 'nội đô Sài Gòn' : 'toàn chiến dịch') : (({ 'sai-gon': 'nội đô Sài Gòn', 'vung-sai-gon': 'vùng ven Sài Gòn', 'hue': 'Huế', 'mien-nam': 'toàn miền Nam', 'khe-sanh': 'Khe Sanh – Tà Cơn' })[scn.tang] || scn.tang)) + '…'; doiTang(scn.tang, Math.max(t, scn.t0 + 0.05), playing); return; }   // t làm tròn có thể rơi về cảnh trước (tầng cũ) → đổi tầng qua lại mãi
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
  updateLabels(); amTick(dt); MU.tick(); MOC_NGAY.tick();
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
