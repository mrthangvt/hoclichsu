// Chiến dịch Việt Bắc Thu – Đông 1947 · phần riêng của trận, cắm vào bộ máy 2.2.0 tại các chỗ /*@@RIENG:sN@@*/.
// GĐ0 (25/11/2026): BẢN NỀN chép nguyên từ packs/ho-chi-minh-1975/rieng.js (V1.9) để giữ các hàm dùng lại được:
//   giaoTranh, uNap, don, tranDia, banTao, LINH_XE, buiXe, MOC_NGAY, camCot, camVai, window.__kiem.
// Biên đạo, địa danh, lịch xe của Sài Gòn trong tệp này CHƯA thay; sẽ thay ở GĐ3–GĐ4 khi có địa hình Khe Sanh.
// Mỗi đoạn bắt đầu bằng dòng //@@ sN (đoạn rỗng: trận này không có gì ở chỗ đó). Mã chạy chung phạm vi với bộ máy.
//@@ s1
// Sa bàn Chiến dịch Việt Bắc Thu – Đông 1947 — three.js (dựng từ rieng.js Biên Giới 1950 V0.6 bằng tools/sa_ban/vb47/rieng_vb47.py), bộ máy 2.2.0 (họ Bạch Đằng). Tái dựng mô phỏng.
//@@ s2
const HCM = false;
const KS = {};
const TEN_TANG = { 'chien-dich': 'Việt Bắc: Cao Bằng – Bắc Kạn – Tuyên Quang – Đoan Hùng' };       // biên đạo Khe Sanh (GĐ4) — khai báo sớm, tránh TDZ giữa các đoạn   // GĐ3: biên đạo Sài Gòn của bản nền HCM V1.9 tắt hết; Khe Sanh dựng dần ở GĐ4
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
// ------------------------------------------------------------------ V1.1 Tây Nguyên 1975: MỘT sa bàn liền (anh Thắng 02/12/2026: phim kể liền mạch, không tải lại trang giữa các hồi)
// Tầng nền 'chien-dich' (R 160 km) + ba MẢNH CHI TIẾT terrain/vung/<tên>/ (Buôn Ma Thuột, Phước An, đường số 7) đặt đúng chỗ trên nền.
// Ở đây (trước khi dựng lưới nền): tải mảnh, hạ địa hình nền dưới lòng mảnh 90 m để lưới nền không chọc lên mặt mảnh.
const VUNG = await Promise.all(['bac-kan', 'doan-hung', 'khe-lau', 'bong-lau', 'cao-bang', 'deo-giang', 'atk'].map(async (ten) => {
  const d = 'terrain/vung/' + ten + '/';
  const [meta, mn] = await Promise.all([getJSON(d + 'meta.json'), getJSON(d + 'matna.json')]);
  const bmp = await loadBitmap(d + 'height.png'), N = meta.N;
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const cx2 = cv.getContext('2d', { willReadFrequently: true }); cx2.drawImage(bmp, 0, 0);
  const px = cx2.getImageData(0, 0, N, N).data, H = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) H[i] = (meta.hmin + ((px[i * 4] * 256 + px[i * 4 + 1]) / 65535) * (meta.hmax - meta.hmin)) * EXH;
  const M = new Uint8Array(mn.n * mn.n); mn.rle.forEach((row, i) => { for (let k = 0; k < row.length; k += 2) M.fill(1, i * mn.n + row[k], i * mn.n + row[k] + row[k + 1]); });
  const kx = Math.cos((META.lat0 * Math.PI) / 180) * 111320;
  return { ten, meta, N, H, M, R: meta.R, half: meta.half, cx: (meta.lon0 - META.lon0) * kx, cz: -(meta.lat0 - META.lat0) * 110574, d };
}));
progress(0.18, 'Đang ghép vùng chi tiết…');
for (const V of VUNG) {
  const r0 = V.R - 600;
  for (let i = 0; i < NG; i++) for (let j = 0; j < NG; j++) { const x = -HALF + (j + 0.5) * PX, z = -HALF + (i + 0.5) * PX; if ((x - V.cx) ** 2 + (z - V.cz) ** 2 < r0 * r0) HG[i * NG + j] -= 160; }   /* vùng núi: lưới nền thô cao hơn lòng thung của mảnh tới ~120 m */
  /* độ cao riêng của mảnh (song tuyến), dùng khi dựng lưới mảnh */
  V.hp = (x, z) => { const P = (2 * V.half) / V.N; let gx = (x - V.cx + V.half) / P - 0.5, gz = (z - V.cz + V.half) / P - 0.5; gx = Math.min(Math.max(gx, 0), V.N - 1.001); gz = Math.min(Math.max(gz, 0), V.N - 1.001);
    const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, a = V.H[j * V.N + i], b = V.H[j * V.N + i + 1], c = V.H[(j + 1) * V.N + i], e = V.H[(j + 1) * V.N + i + 1];
    return (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + e * fx) * fz; };
  /* mặt nạ đường: cây không mọc trên đường */
  V.duong = (x, z) => { const n = V.N, P = (2 * V.half) / n, j = Math.floor((x - V.cx + V.half) / P), i = Math.floor((z - V.cz + V.half) / P); return i >= 0 && j >= 0 && i < n && j < n && V.M[i * n + j] === 1; };
}
const groundMat = fogShader({
  uniforms: { uGround: U.ground, uLight: U.light },
  fpre: 'uniform vec3 uGround; uniform float uLight;',
  fbody: `float r=length(vW.xz); float n=noise(vW.xz*${(0.0016 * 3180 / R).toFixed(7)})*0.55+noise(vW.xz*${(0.013 * 3180 / R).toFixed(7)})*0.3+noise(vW.xz*0.09)*0.15;
    vec3 c=uGround*(0.82+0.32*n)*uLight; float rim=smoothstep(${(R * 1.28).toFixed(1)},${(R * 1.02).toFixed(1)},r); c*=1.0-0.18*rim; outc=vec4(c,1.);`,
});
//@@ s7
// ------------------------------------------------------------------ V1.1: lưới các mảnh chi tiết (768², mép nối với lưới nền), hG mới, vành ngoài sa bàn cùng màu địa hình
{
  const hG0 = hG, DT = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'); const im = c.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) { const v = 150 + Math.random() * 105; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } c.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; return t; })();
  for (const V of VUNG) {
    const luoi = (G, ghiTH) => { const n = G + 1, pos = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), TH_ = ghiTH ? new Float32Array(n * n) : null;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { let x = -V.R + (2 * V.R * j) / G, z = -V.R + (2 * V.R * i) / G; const r = Math.hypot(x, z); if (r > V.R) { x *= V.R / r; z *= V.R / r; }
        x += V.cx; z += V.cz; const y = Math.max(V.hp(x, z), hG0(x, z) + 0.35), k = i * n + j; pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; if (TH_) TH_[k] = y;
        uv[k * 2] = (x + HALF) / (2 * HALF); uv[k * 2 + 1] = (z + HALF) / (2 * HALF); }   /* tạm dùng ảnh nền; ảnh mảnh tải sau khi sa bàn đã hiện */
      const idx = []; for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) { const a = i * n + j; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return { g, TH_ }; };
    const GV = ['bong-lau', 'deo-giang', 'bac-kan'].includes(V.ten) ? 768 : Math.min(768, Math.round(V.R / 6.5)), gan = luoi(GV, true), xa = luoi(96, false);   /* VB47: mảnh có đường xe chạy lưới dày 7,8 m để san mặt đường */
    const mat = new THREE.MeshStandardMaterial({ map: colorTex, roughness: 0.93, metalness: 0 });
    mat.onBeforeCompile = (sh) => { sh.uniforms.uDT = { value: DT };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP2;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP2=(modelMatrix*vec4(transformed,1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP2; uniform sampler2D uDT;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          float dc=length(cameraPosition-vWP2); float fd=1.-smoothstep(120.,1400.,dc);
          float dt=texture2D(uDT,vWP2.xz*0.21).r*0.6+texture2D(uDT,vWP2.xz*0.047).r*0.4;
          diffuseColor.rgb*=mix(1.,0.72+0.5*dt,fd);`); };   /* vân hạt nhỏ khi máy quay đến gần: mặt đất rõ nét hơn */
    clipList.push(mat);
    V.mesh = new THREE.Mesh(gan.g, mat); V.meshXa = new THREE.Mesh(xa.g, mat); V.meshXa.visible = false; scene.add(V.mesh, V.meshXa);
    V.TH = gan.TH_; V.G = GV;
    /* ảnh màu mảnh (~2,5 MB mỗi mảnh) tải sau: đổi toạ độ ảnh sang khung mảnh rồi gắn (pack.json › taiSau) */
    new THREE.TextureLoader().loadAsync(V.d + 'color.jpg').then((tex) => { tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.needsUpdate = true;
      for (const g of [gan.g, xa.g]) { const P = g.attributes.position, U = g.attributes.uv; for (let k = 0; k < P.count; k++) U.setXY(k, (P.getX(k) - V.cx + V.half) / (2 * V.half), (P.getZ(k) - V.cz + V.half) / (2 * V.half)); U.needsUpdate = true; }
      mat.map = tex; mat.needsUpdate = true; }).catch((e) => console.warn('ảnh mảnh', V.ten, e));
    /* độ cao đúng theo tam giác lưới mảnh (người, xe, cây đặt bằng hàm này) */
    V.h = (x, z) => { const G = V.G, n = G + 1, cs = (2 * V.R) / G, gj = (x - V.cx + V.R) / cs, gi = (z - V.cz + V.R) / cs, j = Math.min(G - 1, Math.max(0, Math.floor(gj))), i = Math.min(G - 1, Math.max(0, Math.floor(gi)));
      const fx = gj - j, fz = gi - i, a = V.TH[i * n + j], b = V.TH[i * n + j + 1], c = V.TH[(i + 1) * n + j], d = V.TH[(i + 1) * n + j + 1];
      return fx + fz <= 1 ? a + (b - a) * fx + (c - a) * fz : d + (c - d) * (1 - fx) + (b - d) * (1 - fz); };
  }
  hG = (x, z) => { for (const V of VUNG) { const dx = x - V.cx, dz = z - V.cz; if (dx * dx + dz * dz < (V.R - 2) ** 2) return V.h(x, z); } return hG0(x, z); };
  window.__vung = VUNG;
  // ---- vành ngoài: đất kéo dài từ mép sa bàn ra xa, màu lấy theo màu mép địa hình (anh Thắng: vùng ngoài vòng tròn phải tương đồng màu sa bàn)
  try {
    ground.visible = false;
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const c2 = cv.getContext('2d', { willReadFrequently: true }); c2.drawImage(colorTex.image, 0, 0, 1024, 1024); const im = c2.getImageData(0, 0, 1024, 1024).data;
    const mau = (x, z) => { const u = Math.min(1023, Math.max(0, Math.floor((x + HALF) / (2 * HALF) * 1024))), v = Math.min(1023, Math.max(0, Math.floor((z + HALF) / (2 * HALF) * 1024))), k = (v * 1024 + u) * 4; return [im[k] / 255, im[k + 1] / 255, im[k + 2] / 255]; };
    const NA = 720, RS = [1.0, 1.015, 1.04, 1.08, 1.15, 1.26, 1.42, 1.66, 2.0, 2.5, 3.2, 4.2], pos = [], col = [], idx = [];
    const tb = [0, 0, 0]; let nt = 0; for (let a = 0; a < NA; a++) { const t = (a / NA) * 6.2832, h = hAt(Math.cos(t) * R * 0.99, Math.sin(t) * R * 0.99); if (h > 2) { const m = mau(Math.cos(t) * R * 0.97, Math.sin(t) * R * 0.97); tb[0] += m[0]; tb[1] += m[1]; tb[2] += m[2]; nt++; } }
    const TB = tb.map((v) => v / Math.max(1, nt));
    const nz = (a, r) => Math.sin(a * 37.1 + r * 3.7) * 0.5 + Math.sin(a * 91.7 - r * 7.3) * 0.3 + Math.sin(a * 211.3 + r * 13.1) * 0.2;
    for (let a = 0; a <= NA; a++) { const t = (a / NA) * 6.2832, ct = Math.cos(t), st = Math.sin(t), he = hAt(ct * R * 0.999, st * R * 0.999), bien = he <= 0.5;
      const me = [0, 0, 0]; for (let k = 0; k < 5; k++) { const m = mau(ct * R * (0.93 + k * 0.012), st * R * (0.93 + k * 0.012)); me[0] += m[0] / 5; me[1] += m[1] / 5; me[2] += m[2] / 5; }
      RS.forEach((f, k) => { const r = R * f, u = Math.min(1, (f - 1) / 1.6), s = u * u * (3 - 2 * u), x = ct * r, z = st * r;
        const y = bien ? Math.min(he, -2) : he * (1 - s) + Math.max(he * 0.5, 30) * s; pos.push(x, y + (k === 0 ? -0.2 : 0), z);
        const n = 1 + 0.08 * nz(t, f) * (k ? 1 : 0), cc = bien ? me : [me[0] * (1 - s * 0.6) + TB[0] * s * 0.6, me[1] * (1 - s * 0.6) + TB[1] * s * 0.6, me[2] * (1 - s * 0.6) + TB[2] * s * 0.6]; col.push(cc[0] * n, cc[1] * n, cc[2] * n); }); }
    const nr = RS.length; for (let a = 0; a < NA; a++) for (let k = 0; k < nr - 1; k++) { const p = a * nr + k, q = (a + 1) * nr + k; idx.push(p, q, p + 1, p + 1, q, q + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col.map((v) => Math.pow(Math.min(1, v), 2.2)), 3)); g.setIndex(idx); g.computeVertexNormals();
    const vanh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })); vanh.frustumCulled = false; scene.add(vanh);
  } catch (e) { console.warn('vành ngoài', e); }
}
const water = new THREE.Mesh(new THREE.CircleGeometry(R - 0.3, 360), waterMat);
water.rotation.x = -Math.PI / 2; water.renderOrder = 2; scene.add(water);
const sectionMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ visible: false }));
sectionMesh.visible = false; scene.add(sectionMesh);
progress(0.35, 'Đang dựng địa hình núi rừng Việt Bắc…');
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
  backan: [22.1514, 105.8377, 'Thị xã Bắc Kạn'], baiDu: [22.1400, 105.8270, 'Bãi nhảy dù (MINH HOẠ)'], bkRung: [22.1445, 105.8170, 'Bìa rừng — du kích, tự vệ (MINH HOẠ)'],
  caobang: [22.6658, 106.2588, 'Thị xã Cao Bằng'], caoXa: [22.6700, 106.2440, 'Đồi súng phòng không (ước lượng)'], thatKhe: [22.2562, 106.4760, 'Thất Khê'], dongKhe: [22.4295, 106.4317, 'Đông Khê'],
  bongLau: [22.3200, 106.4580, 'Đèo Bông Lau (ước lượng)'], doanHung: [21.6432, 105.1905, 'Ngã ba Đoan Hùng (sông Lô – sông Chảy)'], kheLau: [21.9046, 105.1923, 'Khe Lau (ngã ba sông Lô – sông Gâm)'],
  tuyenQuang: [21.8200, 105.2175, 'Tuyên Quang'], chiemHoa: [22.1439, 105.2715, 'Chiêm Hóa'], choDon: [22.1576, 105.5946, 'Chợ Đồn'], choMoi: [21.9015, 105.7938, 'Chợ Mới'],
  phuThong: [22.2731, 105.8794, 'Phủ Thông'], deoGiang: [22.2320, 105.8800, 'Đèo Giàng (ước lượng)'], atk: [21.9300, 105.6280, 'ATK Định Hóa — sở chỉ huy (MINH HOẠ vị trí)'], choChu: [21.9114, 105.6433, 'Chợ Chu (Định Hóa)'],
};
const MOC_TANG = { 'chien-dich': ['backan', 'caobang', 'doanHung', 'kheLau', 'tuyenQuang'] };
const MOC_LON = new Set(['backan', 'caobang', 'tuyenQuang', 'thatKhe', 'doanHung', 'kheLau', 'choDon', 'choMoi']);
const MOC_MB = new Set(Object.keys(MOC));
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
const KHO_KT = {"data/khi-tai/gmc_cckw.glb": "gmc_cckw", "data/khi-tai/jeep_mb.glb": "jeep_mb", "data/khi-tai/coi82.glb": "coi82", "data/khi-tai/coi60.glb": "coi60"};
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
if (true) { dongNap('qgpA', 'linh-bd50', 'linh-bd50', 320); dongNap('qgpB', 'linh-bd50', 'linh-bd50', 320); dongNap('dan0', 'dan-cong', 'dan-cong', 220); dongNap('dan1', 'dan-cong', 'dan-cong', 220); dongNap('dan2', 'dan-cong', 'dan-cong', 220); dongNap('giap', 'dai-tuong', 'dai-tuong', 4);
  // V1.5: hai mức chi tiết — gần máy (< 45 m × tỉ lệ) dùng mẫu 4.700 tam giác (không thủng), xa dùng mẫu 1.570 tam giác (nhẹ cho card đồ hoạ)
  dongNap('qgpAx', 'linh-bd50-x', 'linh-bd50', 700); dongNap('qgpBx', 'linh-bd50-x', 'linh-bd50', 700); dongNap('my', 'linh-phap', 'linh-phap', 300); dongNap('myx', 'linh-phap-x', 'linh-phap', 600);   /* 'my' = lính VNCH (Tây Nguyên 1975) */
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
const SG = LL(MOC.backan[0], MOC.backan[1], 0);
const xeCam = (X, back, up, ahead, fov = 40) => (u) => {
  if (!X || !X.obj.visible) { const c = LL(MOC.dinh[0], MOC.dinh[1], 0); return [c.clone().add(V3(260, 160, 260)), c, 40]; }
  const p = X.obj.position, y = X.obj.rotation.y, f = V3(Math.sin(y), 0, Math.cos(y));
  return [p.clone().addScaledVector(f, -back).add(V3(0, up, 0)), p.clone().addScaledVector(f, ahead).add(V3(0, 2, 0)), fov];
};
// GĐ3: máy quay TẠM cho mọi cú máy của tầng đang mở — xoay quanh mốc chính của hồi, xa gần theo cỡ cảnh trong kịch bản camera
// (đại toàn / toàn / trung / cận). Chỉnh tay từng cú máy, máy bám xe, máy qua vai ở GĐ4 (KHUNG_SA_BAN §10 B: máy luôn trong vòng R, trên mặt đất).
const MOC_HOI = { C01: 'atk', C02: 'caobang', C03: 'baiDu', C04: 'baiDu', C05: 'caoXa', C06: 'atk', C07: 'deoGiang', C08: 'doanHung', C09: 'bongLau', C10: 'kheLau', C11: 'deoGiang', C12: 'atk' };
const CO = { 'Đại toàn': [0.85, 0.55], 'Toàn': [0.32, 0.2], 'Trung': [0.11, 0.06], 'Cận': [0.04, 0.018] };
const SHOTS = {};
for (const sc of STORY.scenes) { const k = MOC_HOI[sc.id], m = k && MOC[k] ? LL(MOC[k][0], MOC[k][1], 0) : V3(0, 0, 0);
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
  A.label = addLabel(text, x, z, big ? 'big' : '', { grp: 'key', onClick: () => { showCard(name); flyTo(A.x, A.z, MOC_LON.has(name) ? 7000 : 1600); }, drag: { kind: 'anchor', name } });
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
  const rr = rndS(1950);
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
  const CO_TA = 'co-qgp';   /* cờ Mặt trận Dân tộc Giải phóng miền Nam (ảnh tư liệu Buôn Ma Thuột 1975) — đổi 'co-qgp' nếu anh muốn dùng cờ đỏ sao vàng */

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

  // ---------------------------------------------------------------- công cụ chung (chép từ tools/sa_ban/tn75/bien_dao_tn_than.js: khí tài kho, tách xe, bắn, hào, lô cốt, cờ)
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
    khoG(ma).then((g) => { const o = g.scene.clone(true); o.visible = false; scene.add(o); o.traverse((c) => { if (c.name) X.N[c.name] = c; if (c.isMesh) c.frustumCulled = false; }); X.o = o; if (!o.__kho) try { KHO.dangKy(o, ma); } catch (e) {}   /* VB47: khí tài gói (props/khi-tai) cũng vào KHO — cánh quạt quay, bánh xe lăn theo quãng đường */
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
  const DAU_NONG = { sonphao75: [0, 1.5, 1.95] };   /* V0.5 (anh Thắng: pháo bắn phải có khói lửa ở đầu nòng): mẫu kho không có nút đầu nòng → toạ độ đo trên lưới (hệ khí tài, mũi +z) */
  const dauNong = (X) => { const dn = DAU_NONG[X.ma]; if (dn && X.o) { X.o.updateMatrixWorld(); const p = X.o.localToWorld(V3(...dn)), f = V3(0, 0, 1).applyQuaternion(X.o.getWorldQuaternion(new THREE.Quaternion())); return [p, f]; }
    const n = X.N.dau_nong; if (n) { const p = n.getWorldPosition(V3(0, 0, 0)), f = V3(0, 0, 1).applyQuaternion(n.getWorldQuaternion(new THREE.Quaternion())); return [p, f]; }
    const g = X.N.nong || X.N.nong_phao || X.N.phao; const f = V3(0, 0, 1).applyQuaternion(X.o.getWorldQuaternion(new THREE.Quaternion())); if (X.N.thap) f.applyAxisAngle(V3(0, 1, 0), X.N.thap.rotation.y);
    if (!g) { const p = X.o.position.clone().addScaledVector(f, X.kich[1] + 3.5); p.y += 2.1; return [p, f]; }
    const bb = new THREE.Box3().setFromObject(g), c = bb.getCenter(V3(0, 0, 0)), s = bb.getSize(V3(0, 0, 0)); return [c.addScaledVector(f, Math.max(s.x, s.z) / 2), f]; };
  const lichBan = (X, L, dich) => { for (const b of L) { BAN.push({ w: b, X }); if (dich) { const p = typeof dich === 'function' ? dich(b) : dich; if (p) no(b + 0.45, p.clone ? p.clone() : p, 9); } } X.banL = L; };
  const banNong = KS.banNong = (X, w) => { if (!X.banL) return; const L = X.banL.filter((b) => w >= b && w < b + 4); if (!L.length || !ganMay(X.o.position.x, X.o.position.z, 2500)) return; const a = w - L[L.length - 1]; const [m, f] = dauNong(X);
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
  /* bao cát (V0.4, anh Thắng 05/12: "công sự dùng bao cát đã dựng"): mẫu bao_A…D của bộ "Bao cát công sự" (_KHO-CHUNG/vat-dung/BaoCatCongSu, giảm lưới ~80 tam giác/bao,
     vải bố có ảnh) cho mọi bao trong 160 m quanh máy quay; xa hơn dùng khối bao đơn giản (một lần vẽ). Vị trí mỗi bao giữ ở BAO: [x, y tâm bao, z, hướng]. */
  const BAO_GEO = (() => { const g = new THREE.BoxGeometry(0.58, 0.24, 0.34, 2, 1, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setY(i, y * (1 - 0.35 * (x / 0.29) ** 2)); } g.computeVertexNormals(); return g; })();
  const BAO = [], BAOP = { D: [], uR: { value: 0 }, uC: { value: V3(0, 0, 0) }, cuoi: V3(1e9, 0, 0) };
  const xongBao = () => { if (!BAO.length) return; const D = BAOP.D = BAO.slice(); BAO.length = 0;
    const mF = new THREE.MeshLambertMaterial({ color: 0xffffff }); mF.onBeforeCompile = (sh) => { sh.uniforms.uR = BAOP.uR; sh.uniforms.uC = BAOP.uC;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uR; uniform vec3 uC;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_INSTANCING\n{ vec3 ip=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz; if(distance(ip,uC)<uR) gl_Position=vec4(0.,0.,2.,1.); }\n#endif'); };
    mF.customProgramCacheKey = () => 'baoXa';
    const im = new THREE.InstancedMesh(BAO_GEO, mF, D.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = V3(0, 1, 0), cl = new THREE.Color();
    D.forEach(([x, y, z, a], i) => { im.setMatrixAt(i, m4.compose(V3(x, y, z), q.setFromAxisAngle(Y, a + (bam(i, 2, 7) - 0.5) * 0.25), V3(1, 1, 1))); im.setColorAt(i, cl.setRGB(0.58 + bam(i, 1, 7) * 0.12, 0.5 + bam(i, 1, 7) * 0.1, 0.36 + bam(i, 3, 7) * 0.08, THREE.SRGBColorSpace)); });
    im.computeBoundingSphere(); scene.add(im); BAOP.xa = im;
    const O = BAOP.o = new Map(); D.forEach(([x, , z], i) => { const k = Math.floor(x / 40) * 100003 + Math.floor(z / 40); let L = O.get(k); if (!L) O.set(k, L = []); L.push(i); });
    glbLoad('data/bao-cat/bao-cat.glb').then((g) => { const G = []; g.scene.updateMatrixWorld(true);
      g.scene.traverse((o) => { if (!o.isMesh || !/^bao_[ABCD]/.test(o.name + (o.parent ? o.parent.name : ''))) return; if (o.material && /day/.test(o.material.name || '')) return;
        const geo = o.geometry.clone(); geo.computeBoundingBox(); const b = geo.boundingBox; geo.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -(b.min.z + b.max.z) / 2).scale(0.8, 0.95, 0.95);
        const m = new THREE.MeshLambertMaterial({ map: o.material.map || null, color: o.material.color ? o.material.color.clone() : 0xffffff }); if (m.map) m.map.anisotropy = 4; G.push([geo, m]); });
      if (!G.length) return; const CAP = CL.dt ? 1500 : 3000;
      BAOP.im = G.map(([geo, m]) => { const x = new THREE.InstancedMesh(geo, m, CAP); x.count = 0; x.frustumCulled = false; scene.add(x); return x; });
      BAOP.R = CL.dt ? 110 : 160; BAOP.uR.value = BAOP.R - 4; BAOP.cuoi.set(1e9, 0, 0); }).catch((e) => console.warn('bao cát', e)); };
  BAOP.cap = () => { if (!BAOP.im) return; const cp = camera.position; BAOP.uC.value.copy(cp); const cao = cp.y - hG(cp.x, cp.z);
    if (cao > 500) { if (BAOP.im[0].count) { for (const x of BAOP.im) x.count = 0; BAOP.uR.value = 0; } BAOP.cuoi.set(1e9, 0, 0); return; } BAOP.uR.value = BAOP.R - 4;
    if (cp.distanceTo(BAOP.cuoi) < 5) return; BAOP.cuoi.copy(cp); const R = BAOP.R, n = [0, 0, 0, 0], D = BAOP.D, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = V3(0, 1, 0), p = V3(0, 0, 0), s = V3(1, 1, 1), CAP = BAOP.im[0].instanceMatrix.count;
    for (let i = Math.floor((cp.x - R) / 40); i <= Math.floor((cp.x + R) / 40); i++) for (let j = Math.floor((cp.z - R) / 40); j <= Math.floor((cp.z + R) / 40); j++) { const L = BAOP.o.get(i * 100003 + j); if (!L) continue;
      for (const id of L) { const [x, y, z, a] = D[id]; if ((x - cp.x) ** 2 + (z - cp.z) ** 2 > R * R) continue; const k = id % BAOP.im.length; if (n[k] >= CAP) continue;
        BAOP.im[k].setMatrixAt(n[k]++, m4.compose(p.set(x, y + 0.01, z), q.setFromAxisAngle(Y, a + (bam(id, 2, 7) - 0.5) * 0.25 + (id % 2) * Math.PI), s)); } }
    BAOP.im.forEach((x, k) => { x.count = n[k]; x.instanceMatrix.needsUpdate = true; }); };
  /* V0.3 (anh Thắng 05/12): VẬT CẢN cho người — không để người chui / dính vào lô cốt, nhà, tường bao cát, bờ hào.
     Lô cốt, nhà: hộp xoay (người bị đẩy ra ngoài mép + 0,35 m). Tường bao cát: dò độ cao mặt bao dưới chân (người bước qua đứng trên bao, không lún vào).
     Lưới ô 4 m; chỉ áp cho người đứng gần mặt đất (người trên xe giữ nguyên). */
  const VC = { g: new Map() }; const _vcK = (x, z) => Math.floor(x / 4) + ',' + Math.floor(z / 4);
  const _vcO = (x, z) => { const k = _vcK(x, z); let L = VC.g.get(k); if (!L) VC.g.set(k, L = []); return L; };
  const vcHop = (x, z, yaw, hx, hz) => { const R = Math.hypot(hx, hz) + 0.5, o = [0, x, z, Math.cos(yaw), Math.sin(yaw), hx, hz];
    for (let cx = Math.floor((x - R) / 4); cx <= Math.floor((x + R) / 4); cx++) for (let cz = Math.floor((z - R) / 4); cz <= Math.floor((z + R) / 4); cz++) { const k = cx + ',' + cz; let L = VC.g.get(k); if (!L) VC.g.set(k, L = []); L.push(o); } };
  const vcBao = (x, z, top) => { _vcO(x, z).push([1, x, z, top]); };
  const veVatCan = (x, y, z) => { const L0 = VC.g.get(_vcK(x, z)); if (!L0 && !VC.g.size) return null; const h0 = hG(x, z); if (y - h0 > 0.6) return null;
    let nx = x, nz = z, doi = false;
    for (let lap = 0; lap < 2; lap++) { const L = VC.g.get(_vcK(nx, nz)); if (!L) break; let dich = false;
      for (const o of L) { if (o[0] !== 0) continue; const dx = nx - o[1], dz = nz - o[2], c = o[3], s_ = o[4], lx = dx * c - dz * s_, lz = dx * s_ + dz * c, mx = o[5] + 0.35, mz = o[6] + 0.35;
        if (Math.abs(lx) < mx && Math.abs(lz) < mz) { let ax = lx, az = lz; if (mx - Math.abs(lx) < mz - Math.abs(lz)) ax = Math.sign(lx || 1) * mx; else az = Math.sign(lz || 1) * mz;
          nx = o[1] + ax * c + az * s_; nz = o[2] - ax * s_ + az * c; doi = dich = true; } }
      if (!dich) break; }
    let y2 = doi ? hG(nx, nz) + (y - h0) : y; let top = -1e9;
    for (let cx = -1; cx <= 1; cx++) for (let cz = -1; cz <= 1; cz++) { const L = VC.g.get((Math.floor(nx / 4) + cx) + ',' + (Math.floor(nz / 4) + cz)); if (!L) continue;
      for (const o of L) if (o[0] === 1 && Math.abs(nx - o[1]) < 0.4 && Math.abs(nz - o[2]) < 0.4 && Math.hypot(nx - o[1], nz - o[2]) < 0.36) top = Math.max(top, o[3]); }
    if (top > y2) { y2 = top; doi = true; }
    return doi ? [nx, y2, nz] : null; };
  const tuongBao = (P, hang = 3, dy0 = 0) => { for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], L = Math.hypot(bx - ax, bz - az), a = Math.atan2(bx - ax, bz - az) + Math.PI / 2, n = Math.max(1, Math.floor(L / 0.56));
      for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, x = ax + (bx - ax) * u, z = az + (bz - az) * u, y = hG(x, z) + dy0; for (let h = 0; h < hang; h++) { const o = h % 2 ? 0.28 : 0; BAO.push([x + Math.sin(a + Math.PI / 2) * o * 0, y + 0.12 + h * 0.23, z, a]); } vcBao(x, z, y + 0.12 + hang * 0.23); } } };
  /* HÀO (V0.4, anh Thắng 05/12: giao thông hào Pháp dùng hào đã dựng bằng Blender): mặt cắt + ảnh bề mặt của bộ "Hào công sự" (_KHO-CHUNG/vat-dung/HaoCongSu, atlas
     [bờ | thành | đáy] như sa bàn Điện Biên Phủ). Hào ĐÀO THẬT xuống đất: miệng hào đánh dấu stencil ở chỗ mặt đất thấy được rồi đặt lại độ sâu → thành, đáy hào lộ ra;
     bao cát (mẫu Blender) xếp dọc hai mép. Hào Pháp: miệng 1,7 m, đáy 1,0 m, sâu 1,6 m; người trong hào đứng bậc bắn, lộ từ ngực. */
  const HAO_TEX = (() => { const tl = new THREE.TextureLoader(), a = tl.load(PU('data/hao/hao_atlas.webp')), n = tl.load(PU('data/hao/hao_atlas_n.webp'));
    for (const t of [a, n]) { t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; } a.colorSpace = THREE.SRGBColorSpace; return { a, n }; })();
  const bangU = (k, n, f) => { const a = k / n + 0.006, b = (k + 1) / n - 0.006; return a + (b - a) * f; };
  const lamMin = (P) => { if (P.length < 3) return P; const o = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } o.push(P[P.length - 1]); return o; };
  const chiaDeu = (P, b) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], c = P[i + 1], n = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / b)); for (let k = 0; k < n; k++) o.push([a[0] + (c[0] - a[0]) * k / n, a[1] + (c[1] - a[1]) * k / n]); } o.push(P[P.length - 1]); return o; };
  const HAO_MAT = (() => { const e = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, map: HAO_TEX.a, normalMap: HAO_TEX.n });
    const m1 = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp, stencilZFail: THREE.KeepStencilOp, stencilFail: THREE.KeepStencilOp });
    const m2 = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true, depthFunc: THREE.AlwaysDepth, side: THREE.DoubleSide,
      stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilFail: THREE.KeepStencilOp });
    m2.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n\tgl_FragDepth=1.0;'); }; m2.customProgramCacheKey = () => 'haoMieng2';
    return { e, m1, m2 }; })();
  const haoKhoet = (P0, o = {}) => { const Wt = o.Wt || 1.7, Wb = o.Wb || 1.0, D = o.D || 1.6, lipW = o.lipW || 0.7, lipH = o.lipH || 0.2;
    const P = chiaDeu(lamMin(P0), 2.0), N = P.length; if (N < 2) return null; const pos = [], col = [], uv = [], idx = [], mp = [], mi = [];
    const vtx = (v, c, u, w) => { pos.push(v[0], v[1], v[2]); col.push(c, c, c * 0.97); uv.push(u, w); return pos.length / 3 - 1; };
    let L = 0; const S = P.map(([x, z], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      const nx = -tz, nz = tx, w = Wt / 2, wb = Wb / 2, lw = w + lipW; if (i) L += Math.hypot(x - P[i - 1][0], z - P[i - 1][1]);
      const hL = hG(x + nx * w, z + nz * w), hR = hG(x - nx * w, z - nz * w), hc = hG(x, z), zf = Math.min(hL, hR, hc) - D;
      return { x, z, nx, nz, tx, tz, zf, v: L / 1.8, OL: [x + nx * lw, hG(x + nx * lw, z + nz * lw) - 0.12, z + nz * lw], TL: [x + nx * w, Math.max(hL, hc) + lipH, z + nz * w], BL: [x + nx * wb, zf, z + nz * wb],
        BR: [x - nx * wb, zf, z - nz * wb], TR: [x - nx * w, Math.max(hR, hc) + lipH, z - nz * w], OR: [x - nx * lw, hG(x - nx * lw, z - nz * lw) - 0.12, z - nz * lw] }; });
    const rows = S.map((s, i) => { const j = 0.88 + bam(i, 7, 3) * 0.24, v = s.v;
      return [vtx(s.OL, 0.8 * j, bangU(0, 3, 0), v), vtx(s.TL, 0.8 * j, bangU(0, 3, 1), v), vtx(s.TL, 0.9 * j, bangU(1, 3, 1), v), vtx(s.BL, 0.62 * j, bangU(1, 3, 0), v),
        vtx(s.BL, 0.58 * j, bangU(2, 3, 0), v), vtx(s.BR, 0.58 * j, bangU(2, 3, 1), v), vtx(s.BR, 0.62 * j, bangU(1, 3, 0), v), vtx(s.TR, 0.9 * j, bangU(1, 3, 1), v), vtx(s.TR, 0.8 * j, bangU(0, 3, 1), v), vtx(s.OR, 0.8 * j, bangU(0, 3, 0), v)]; });
    for (let i = 0; i < N - 1; i++) { const a = rows[i], b = rows[i + 1]; for (let k = 0; k < 10; k += 2) idx.push(a[k], b[k], b[k + 1], a[k], b[k + 1], a[k + 1]); }
    for (const [e, sg] of [[S[0], 1], [S[N - 1], -1]]) { const tl = vtx(e.TL, 0.9, bangU(1, 3, 1), 0), tr = vtx(e.TR, 0.9, bangU(1, 3, 1), Wt / 1.8), bl = vtx(e.BL, 0.62, bangU(1, 3, 0), 0), br = vtx(e.BR, 0.62, bangU(1, 3, 0), Wb / 1.8);
      if (sg > 0) idx.push(tr, tl, bl, tr, bl, br); else idx.push(tl, tr, br, tl, br, bl); }
    S.forEach((s) => { mp.push(s.TL[0], s.TL[1] + 0.01, s.TL[2], s.TR[0], s.TR[1] + 0.01, s.TR[2]); }); for (let i = 0; i < N - 1; i++) { const a = i * 2, b = a + 2; mi.push(a, b, b + 1, a, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.Float32BufferAttribute(mp, 3)); mg.setIndex(mi);
    const body = new THREE.Mesh(g, HAO_MAT.e), mo1 = new THREE.Mesh(mg, HAO_MAT.m1), mo2 = new THREE.Mesh(mg, HAO_MAT.m2); mo1.renderOrder = -0.6; mo2.renderOrder = -0.5; scene.add(body, mo1, mo2);
    /* bao cát một – hai lớp dọc hai mép (hào Pháp), cách ~1 m */
    if (o.bao !== false) { let acc = 0.4; for (let i = 0; i < N - 1; i++) { const a = S[i], b = S[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z);
        while (acc < l) { const f = acc / l, x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f, yaw = Math.atan2(a.tx, a.tz) + Math.PI / 2;
          for (const sd of [1, -1]) { if (bam(i, acc * 10, sd + 2) < 0.06) continue; const off = Wt / 2 + 0.3, bx = x + sd * a.nx * off, bz = z + sd * a.nz * off, y0 = Math.max(hG(bx, bz), (sd > 0 ? a.TL[1] : a.TR[1]) - lipH * 0.5) + 0.11;
            BAO.push([bx, y0, bz, yaw]); vcBao(bx, bz, y0 + 0.13); if (sd > 0 || bam(i, acc, 5) < 0.3) { BAO.push([bx + 0.02, y0 + 0.21, bz, yaw + 0.1]); vcBao(bx, bz, y0 + 0.34); } }
          acc += 0.72; } acc -= l; } }
    return { S, zf: S.map((s) => s.zf) }; };
  /* HÀO chữ chi (V0.4): tim hào gãy khúc, đào thật theo haoKhoet; người đứng trong hào đứng trên bậc bắn (sâu 1,0 m dưới miệng) */
  const haoTN = (pts0, ten = '') => { const P = []; for (let i = 1; i < pts0.length; i++) { const [ax, az] = pts0[i - 1], [bx, bz] = pts0[i], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 3.5)), nx = -(bz - az) / L, nz = (bx - ax) / L;
      for (let k = 0; k < n; k++) { const u = k / n, o = [0, 1.3, 0, -1.3][(P.length) % 4]; P.push([ax + (bx - ax) * u + nx * o, az + (bz - az) * u + nz * o]); } } P.push(pts0[pts0.length - 1]);
    haoKhoet(P, {}); HAO.push({ pts: P, ten }); for (const p of P) KHONG_CAY.push([p[0], p[1], 4]); return P; };
  /* LÔ CỐT (V0.4): tường xếp bằng bao cát mẫu Blender (6 lớp, so le nửa bao, chừa lỗ châu mai ở lớp 4 mặt trước và hai bên), mái gỗ tròn phủ đất */
  const LOCOT_GEO = (() => { const L = []; L.push([VT.hop(3.0, 1.3, 3.0).translate(0, 0.65, 0), 0x2a241c]);
    for (let k = 0; k < 8; k++) L.push([new THREE.CylinderGeometry(0.12, 0.12, 4.6, 6).rotateZ(Math.PI / 2).translate(0, 1.5, -2.0 + k * 0.57), 0x5a4228]);
    L.push([new THREE.SphereGeometry(2.4, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.3, 1).translate(0, 1.6, 0), 0x6e5536]); return VT.gop(L); })();
  const loCot = (p, yaw = 0) => { const g = new THREE.Mesh(LOCOT_GEO, VT.vc); const y0 = hG(p.x, p.z); g.position.set(p.x, y0 - 0.08, p.z); g.rotation.y = yaw; scene.add(g);
    const c = Math.cos(yaw), s = Math.sin(yaw), A = 1.85, buoc = 0.62;
    for (let h = 0; h < 6; h++) for (const [ux, uz, dx, dz, mat_] of [[0, A, 1, 0, 'tr'], [0, -A, 1, 0, 'sau'], [A, 0, 0, 1, 'p'], [-A, 0, 0, 1, 't']]) {
      const n = Math.round((2 * A + 0.3) / buoc), lech = h % 2 ? buoc / 2 : 0;
      for (let k = 0; k < n; k++) { const t = -A - 0.15 + lech + (k + 0.5) * buoc; if (Math.abs(t) > A + 0.2) continue; if (h === 3 && mat_ !== 'sau' && Math.abs(t) < 0.55) continue;   /* lỗ châu mai */
        const lx = ux + dx * t, lz = uz + dz * t, x = p.x + lx * c + lz * s, z = p.z - lx * s + lz * c, a = yaw + (dz ? Math.PI / 2 : 0);
        BAO.push([x, Math.min(hG(x, z), y0 + 0.3) + 0.11 + h * 0.215, z, a]); } }
    vcHop(p.x, p.z, yaw, 2.3, 2.3); KHONG_CAY.push([p.x, p.z, 5]); return g; };
  /* nhà dài trong đồn (V0.4: mái hai dốc chạy DỌC thân nhà — trước bị đùn ngang; nền đá kê bằng chỗ cao nhất của đất, chân nền thả xuống chỗ thấp nhất: không lơ lửng, không chìm) */
  const nhaDai = (p, yaw, d = 30, r = 9, mau = 0x8a8c86) => { const c = Math.cos(yaw), s = Math.sin(yaw); let hMin = 1e9, hMax = -1e9;
    for (const [u, v] of [[-r / 2, -d / 2], [r / 2, -d / 2], [-r / 2, d / 2], [r / 2, d / 2], [0, 0], [0, -d / 2], [0, d / 2]]) { const h = hG(p.x + u * c + v * s, p.z - u * s + v * c); hMin = Math.min(hMin, h); hMax = Math.max(hMax, h); }
    const nen = hMax - hMin + 0.5;
    const g = new THREE.Mesh(VT.gop([[VT.hop(r, 3.2, d).translate(0, 3.2 / 2 + 0.35, 0), 0xc4bba4], [VT.dun([[-r / 2 - 0.5, 0], [r / 2 + 0.5, 0], [0, 2.4]], d + 0.8).rotateY(Math.PI / 2).translate(0, 3.55, 0), mau],
      [VT.hop(r + 0.4, nen, d + 0.4).translate(0, 0.35 - nen / 2, 0), 0x7a7266], ...[-0.3, 0, 0.3].map((k) => [VT.hop(0.1, 1.9, 1.2).translate(r / 2 + 0.01, 1.3, d * k), 0x3e3022]),
      ...[-0.38, -0.15, 0.15, 0.38].map((k) => [VT.hop(0.1, 0.8, 1.0).translate(-r / 2 - 0.01, 2.2, d * k), 0x2a2420])]), VT.vc);
    g.position.set(p.x, hMax, p.z); g.rotation.y = yaw; scene.add(g); vcHop(p.x, p.z, yaw, r / 2 + 0.25, d / 2 + 0.4); KHONG_CAY.push([p.x, p.z, Math.max(d, r) * 0.7]); return g; };
  /* CỘT CỜ có kéo cờ: kc(u) đặt lá cờ ở 0..1 chiều cao cột (u = 0 dưới chân, 1 đỉnh) */
  const cotCo = (p, ten, cao = 9, rong = 2.4) => { const c = taoCo(ten, rong, cao); c.position.set(p.x, hG(p.x, p.z), p.z); KHONG_CAY.push([p.x, p.z, 4]); const vai = c.children[1], h0 = rong * 2 / 3;
    c.keo = (u) => { vai.position.y = -(cao - h0 - 1.1) * (1 - clamp(u, 0, 1)); }; c.yCo = () => c.position.y + cao - h0 / 2 + vai.position.y; c.keo(1); return c; };
  /* cờ cắm trên khí tài (đoàn quân mỗi bên mang cờ của bên đó) */
  const coXe = (X, ten, dy = 3.4) => { const c = taoCo(ten, 0.9, 1.6); c.visible = false; X.co = c; return c; };
  // ================================================================== BIÊN GIỚI THU – ĐÔNG 1950 · V0.1 (04/12/2026) — PHẦN DỰNG CẢNH: dáng người, mũi tên liền, cây 3D, nhà sàn, đồn bốt, chất lượng
  // Tiêu chí như Bình Giã 1964 (anh Thắng 03/12): (1) không chiến đấu → chỉ đứng / đi; động tác chiến đấu ghi '!'; (2) tay cầm súng: nhân vật nướng sẵn dáng cầm súng;
  // (3) xe không xuyên người, cây, nhà; (4) khí tài chạy, bay có tiếng; (5) đi đúng nhịp bước (bộ đội 1,0 m/s, chạy 3,3 m/s — đo từ động tác khi nướng);
  // (6) toàn – trung – cận, cảnh toàn ≤ 3,5 s, giao tranh nhiều trung – cận; (7) mũi tên liền một khối. Nhẹ mà đẹp: ảnh KTX2, bóng nướng sẵn, LOD, nút "Chất lượng cao".

  // ---------------------------------------------------------------- CHẤT LƯỢNG: thường / cao (nút trên màn hình, nhớ trong máy)
  const CL = (() => { let cao = false; try { cao = localStorage.getItem('hls_bg50_cl') === 'cao'; } catch (e) {} if (new URLSearchParams(location.search).get('chatluong') === 'cao') cao = true;
    const dt = matchMedia('(pointer: coarse)').matches, kc = +(new URLSearchParams(location.search).get('cay') || 1);
    return { cao, dt, rGan: () => kc * (cao ? 430 : dt ? 170 : 270), rXa: () => kc * (cao ? 1500 : dt ? 520 : 850), nGan: () => kc * (cao ? 14000 : dt ? 2600 : 6500), nXa: () => kc * (cao ? 32000 : dt ? 6000 : 14000) }; })();
  KS.CL = CL;
  const apDungCL = () => { try { renderer.setPixelRatio(Math.min(window.devicePixelRatio, CL.cao ? 2 : CL.dt ? 1.25 : 1.6)); } catch (e) {}
    if (KS.ktx2) KS.ktx2(); if (RUNG.mat) RUNG.mat.forEach((m) => { m.needsUpdate = true; }); RUNG.ban = -1; if (DETAIL.u) DETAIL.u.uPhap.value = CL.cao ? 1 : 0; };
  { const b = document.createElement('button'); b.id = 'btCL'; b.type = 'button';
    const ve = () => { b.textContent = CL.cao ? '✦ Chất lượng cao: BẬT' : '✧ Chất lượng cao'; b.title = 'Máy khoẻ: nhiều cây hơn, nhìn xa hơn, ảnh mặt đất nét hơn, độ phân giải cao hơn'; b.classList.toggle('on', CL.cao); };
    b.onclick = () => { CL.cao = !CL.cao; try { localStorage.setItem('hls_bg50_cl', CL.cao ? 'cao' : 'thuong'); } catch (e) {} ve(); apDungCL(); };
    const st = document.createElement('style'); st.textContent = '#btCL{position:fixed;right:14px;bottom:86px;z-index:36;background:rgba(24,20,15,.86);color:#f1e2b8;border:1px solid #c9a24a;border-radius:99px;padding:7px 14px;font:600 12.5px system-ui,sans-serif;cursor:pointer}#btCL.on{background:#b8862a;color:#1a130b}@media(max-width:640px){#btCL{bottom:128px;right:8px;padding:6px 10px;font-size:11.5px}}';
    document.head.append(st); ve(); document.body.append(b); }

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
  // V0.4: mặt đất vẽ trước (renderOrder −2) để miệng hào khoét được (stencil)
  for (const m of [TERRAIN, ...VUNG.flatMap((V) => [V.mesh, V.meshXa])]) if (m) m.renderOrder = -2;
  // ---------------------------------------------------------------- ĐƯỜNG ĐẤT (V0.4, anh Thắng 05/12: "dùng đường đất em đã vẽ lại bằng Blender"): mặt cắt + ảnh bề mặt của
  // bộ "Đường đất làng quê" (_KHO-CHUNG/vat-dung/DuongDat): lề cỏ 0,6 m | mặt đường khum 3 % | lề cỏ, mép lề loang dần vào đất. Ảnh ghép một atlas
  // [lề cỏ | đất sỏi (Đường số 4 rải cấp phối) | đường mòn vệt chân (đường mòn, đường dân công)], dọc đường lặp mỗi 2 m như bản Blender.
  const DD = {}; { const tl = new THREE.TextureLoader(), a = tl.load(PU('data/duong/duong_atlas.webp')), n = tl.load(PU('data/duong/duong_atlas_n.webp'));
    for (const t of [a, n]) { t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; } a.colorSpace = THREE.SRGBColorSpace;
    DD.mat = new THREE.MeshLambertMaterial({ map: a, normalMap: n, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); }
  const duongDat = (pts0, W, kieu = 'mon') => { const P = []; for (let i = 0; i < pts0.length; i++) { if (i) { const [ax, az] = pts0[i - 1], [bx, bz] = pts0[i], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 2.5); for (let k = 1; k < n; k++) P.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); } P.push(pts0[i]); }
    const bd = kieu === 'soi' ? 1 : 2, E = 0.6, F = 1.0, h2 = W / 2;
    /* cột mặt cắt: [lệch ngang, dải atlas, u trong dải, độ đục, khum] — ba dải riêng (lề trái, mặt đường, lề phải) để ảnh không bị kéo qua chỗ đổi dải */
    const DAI = [[[-h2 - E - F, 0, 0, 0, 0], [-h2 - E, 0, 0.45, 1, 0], [-h2 + 0.05, 0, 1, 1, 0]],
      [[-h2, bd, 0, 1, 0], [-h2 * 0.6, bd, 0.2, 1, 0.4], [-h2 * 0.25, bd, 0.375, 1, 0.75], [0, bd, 0.5, 1, 1], [h2 * 0.25, bd, 0.625, 1, 0.75], [h2 * 0.6, bd, 0.8, 1, 0.4], [h2, bd, 1, 1, 0]],
      [[h2 - 0.05, 0, 1, 1, 0], [h2 + E, 0, 0.45, 1, 0], [h2 + E + F, 0, 0, 0, 0]]];
    const KHUC = 260; for (let c0 = 0; c0 < P.length - 1; c0 += KHUC) { const Q = P.slice(c0, Math.min(P.length, c0 + KHUC + 1)); if (Q.length < 2) continue;
      const pos = [], col = [], uv = [], idx = []; let L = 0;
      const H = Q.map(([x, z], i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
        if (i) L += Math.hypot(x - Q[i - 1][0], z - Q[i - 1][1]); let hm = -1e9; for (const o of [-h2, 0, h2]) hm = Math.max(hm, hG(x - tz * o, z + tx * o)); return { x, z, nx: -tz, nz: tx, hm, v: (L + c0 * 2.5) / 2 }; });
      for (const D of DAI) { const b0 = pos.length / 3, NC = D.length;
        H.forEach((r, i) => { const tone = 0.92 + 0.12 * bam(i + c0, 3, 9); for (const [o, band, u, al, kh] of D) { const x = r.x + r.nx * o, z = r.z + r.nz * o, mep = al < 0.5;
            const y = mep ? hG(x, z) + 0.03 : hG(x, z) + 0.07 + kh * 0.03 * h2;   /* VB47: mặt đường bám đất (đường dốc ngang trên sườn núi — trước nâng tới 1 m, người đi lề thấp bị lún) */ pos.push(x, y, z); uv.push(bangU(band, 3, u), r.v); col.push(tone, tone, tone, al); } });
        for (let i = 0; i < H.length - 1; i++) for (let j = 0; j < NC - 1; j++) { const a = b0 + i * NC + j, b = a + NC; idx.push(a, a + 1, b, a + 1, b + 1, b); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, DD.mat); m.renderOrder = 2; scene.add(m); } };

  // ---------------------------------------------------------------- DÁNG NGƯỜI (anh Thắng 03/12): không chiến đấu → chỉ đứng ('dung') hoặc bước đi ('di');
  // động tác chiến đấu (chạy cúi, bắn, quỳ bắn, ngã) phải ghi rõ bằng dấu '!' ở mã cảnh: dd('qgp', '!chay', …). Dân: đi, đứng (không 'dung2' — dáng chắp tay sau lưng).
  const DI_BO = new Set(['di', 'chay', 'xung', 'truon', 'nhay', 'khom', 'di2']);
  const DANH_OK = new Set(['chay', 'xung', 'ban', 'quy', 'ngam', 'nem', 'nga', 'nam', 'nap', 'nup', 'khom', 'truon']);
  /* V0.2 (anh Thắng 04/12): dân công vác hòm đạn trên vai ('vac'), gánh hai hòm ('ganh'), khiêng cáng hai người ('khieng'), đẩy xe đạp thồ ('xedap');
     lính ngồi ghế xe ('ngoighe'), lái xe ('lai'); tù binh Pháp đi tay đặt trên đầu ('tubinh'), quỳ tay trên đầu ('ngoitb') — không cầm súng */
  const DAN_OK = new Set(['di', 'di2', 'keo', 'day', 'chay', 'vac', 'ganh', 'khieng', 'xedap']);
  const NGOI_OK = new Set(['ngoighe', 'lai', 'tubinh', 'ngoitb']);
  { const _dongDat = dongDat; dongDat = (ten, clip, ...a) => {
      if (ten === 'dan') clip = DAN_OK.has(clip) ? clip : 'dung';
      else if (clip === 'keo' || clip === 'day') { if (ten === 'kt') ten = 'qgp'; }
      else if (typeof clip === 'string' && clip[0] === '!') { clip = clip.slice(1); if (!DANH_OK.has(clip)) clip = 'dung'; if (ten === 'kt') ten = 'qgp'; }
      else if (ten === 'qgp' || ten === 'kt' || ten === 'my') { if (ten === 'kt') ten = 'qgp'; clip = NGOI_OK.has(clip) ? clip : clip === 'ngoiXe' || clip === 'ngoi' ? 'ngoi' : (clip === 'chay' || clip === 'xung') ? clip : DI_BO.has(clip) ? 'di' : 'dung'; }   /* VB47: 'chay' không đổi thành 'di' (người dời 3,3 m/s mà chân bước 1 m/s → trượt) */
      else if (ten === 'giap') clip = clip === 'chi' ? 'chi' : DI_BO.has(clip) ? 'di' : 'dung';
      if (a.length > 4 && typeof a[2] === 'number') { const q = veVatCan(a[2], a[3], a[4]); if (q) { a[2] = q[0]; a[3] = q[1]; a[4] = q[2]; } }   // V0.3: không chui vào lô cốt, nhà, tường bao cát
      return _dongDat(ten, clip, ...a); }; }
  const TOC_DI = 1.0, TOC_CHAY = 3.3;   /* m/s — nhịp bước đo khi nướng (nuong_nvz.py): bộ đội 'di' 1,0 m/s, 'chay' 3,3 m/s — người không trượt */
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
    thong: () => { const L = [than_(0.22, 0.1, 11, 0x5a4a3a, 0, 5)]; for (let k = 0; k < 5; k++) { const y = 4.5 + k * 1.6, r = 2.0 - k * 0.34; L.push(mauDinh(new THREE.ConeGeometry(r, 2.2, 7).translate(0, y, 0), 0x2f4a2a, (x, yy) => 0.6 + 0.4 * clamp((yy - y + 1.1) / 2.2, 0, 1))); } return gopCay(L); },
    thongXa: () => gopCay([than_(0.2, 0.1, 8, 0x54463a, 0, 4), mauDinh(new THREE.ConeGeometry(2.1, 8, 6).translate(0, 8, 0), 0x30482a, (x, y) => 0.65 + 0.35 * clamp((y - 4) / 8, 0, 1))]),
    vuon: () => gopCay([than_(0.2, 0.13, 3.2, 0x5d4c3a, 0.06), tan(2.0, 1.3, 1.0, 1.25, 0.1, 4.6, 0, 0x406a30), tan(1.4, 1.1, 0.9, 1.0, 0.9, 3.9, 0.6, 0x48723a)]),
  };

  // ---------------------------------------------------------------- RỪNG ĐỘNG quanh máy quay (như Điện Biên Phủ: cây thật gần máy, xa là ảnh tán): đọc bản đồ lớp phủ phu.png của từng mảnh
  // (cùng hàm lớp phủ với ảnh màu → cây cao su đúng hàng vẽ trên ảnh). Ô 64 m, sinh cây theo băm cố định; hai mức: gần (đủ chi tiết), xa (giản lược).
  const RUNG = { o: new Map(), loai: {}, mat: [], ban: -1, cuoi: V3(1e9, 0, 0), tg: 0 };
  { const LOAI = ['rung', 'thong', 'bui', 'tre', 'chuoi', 'vuon'], XA = { rung: 'rungXa', thong: 'thongXa', bui: 'buiXa', tre: 'treXa', chuoi: 'buiXa', vuon: 'rungXa' };
    const M_ = new THREE.MeshLambertMaterial({ vertexColors: true }); RUNG.mat.push(M_);
    for (const k of LOAI) { const gG = MAU_CAY[k](), gX = MAU_CAY[XA[k]](); const i1 = new THREE.InstancedMesh(gG, M_, 1), iG = new THREE.InstancedMesh(gG, M_, 1), iX = new THREE.InstancedMesh(gX, M_, 1);
      i1.count = iG.count = iX.count = 0; i1.frustumCulled = iG.frustumCulled = iX.frustumCulled = false; scene.add(i1, iG, iX);
      RUNG.loai[k] = { g1: gG, gG, gX, i1, iG, iX, m1: M_, mG: M_, mX: M_, cap1: 0, capG: 0, capX: 0, L1: [], LG: [], LX: [], k: 1 }; }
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
      /* các lớp khác: điểm rải đều có rung */
      for (let k = 0; k < 150; k++) { const x = x0 + hs(ci, cj, k) * 64, z = z0 + hs(cj, ci, k + 7) * 64, l = RUNG.lop(x, z), r = hs(ci + k, cj, 3);
        if (l === 1) { if (k < 110) them(r < 0.62 ? 'rung' : r < 0.74 ? 'thong' : r < 0.9 ? 'bui' : 'tre', x, z, 0.75 + hs(k, ci, cj) * 0.65, r * 40); }   /* rừng núi Đông Bắc: cây gỗ, thông, bụi, tre nứa */
        else if (l === 3) { if (k < 30) them(r < 0.3 ? 'vuon' : r < 0.55 ? 'tre' : r < 0.72 ? 'chuoi' : 'bui', x, z, 0.8 + hs(k, ci, cj) * 0.4, r * 40); }   /* vườn quanh bản */
        else if (l === 4) { if (k < 7) them(r < 0.6 ? 'bui' : r < 0.85 ? 'rung' : 'thong', x, z, 0.7 + hs(k, ci, cj) * 0.5, r * 40); }   /* đồi cỏ tranh, cây bụi thưa */
        else if (l === 9) { if (k < 12) them(r < 0.75 ? 'bui' : 'rung', x, z, 0.6 + hs(k, ci, cj) * 0.4, r * 40); } }   /* núi đá vôi: bụi bám khe đá */
      RUNG.o.set(key, L); if (RUNG.o.size > 9000) RUNG.o.delete(RUNG.o.keys().next().value); return L; };
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y_ = V3(0, 1, 0), vs = V3(1, 1, 1), vp = V3(0, 0, 0);
    RUNG.cap = (t) => { const cp = camera.position, cao_ = cp.y - hG(cp.x, cp.z); if (!RUNG.phu.length) return;
      const doi = cp.distanceTo(RUNG.cuoi) > 6 || RUNG.ban !== (CL.cao ? 1 : 0); if (!doi && t - RUNG.tg < 0.5) return; RUNG.cuoi.copy(cp); RUNG.ban = CL.cao ? 1 : 0; RUNG.tg = t;
      const rG = cao_ > 900 ? 0 : CL.rGan() * (cao_ > 250 ? 0.5 : 1), rX = cao_ > 2600 ? 0 : CL.rXa() * (cao_ > 1200 ? 0.6 : 1), nG = CL.nGan(), nX = CL.nXa();
      for (const k in RUNG.loai) { const T_ = RUNG.loai[k]; T_.L1.length = 0; T_.LG.length = 0; T_.LX.length = 0; } const r1 = Math.min(rG, RUNG.moi ? (CL.cao ? 160 : CL.dt ? 70 : 110) : 0), n1 = CL.cao ? 2500 : CL.dt ? 500 : 1200; let dem1 = 0;
      let dG = 0, dX = 0; const fx = -Math.sin(camera.rotation.y), fz = -Math.cos(camera.rotation.y); const dir = V3(0, 0, -1).applyQuaternion(camera.quaternion);
      const r = Math.max(rG, rX), c0 = Math.floor((cp.x - r) / 64), c1 = Math.floor((cp.x + r) / 64), d0 = Math.floor((cp.z - r) / 64), d1 = Math.floor((cp.z + r) / 64);
      const O = []; for (let i = c0; i <= c1; i++) for (let j = d0; j <= d1; j++) { const cx = i * 64 + 32 - cp.x, cz = j * 64 + 32 - cp.z, d = Math.hypot(cx, cz); if (d > r + 46) continue;
        const truoc = d < 90 || (cx * dir.x + cz * dir.z) / (d || 1) > -0.35; if (!truoc) continue; O.push([d, i, j]); }
      O.sort((a, b) => a[0] - b[0]);
      /* bỏ cây chắn đường ngắm của cú máy (trong 90 m trước máy) và cây sát máy quay */
      const nh = KS.nhin && appMode === 'film' ? KS.nhin[1] : null, ex = nh ? nh.x - cp.x : 0, ez = nh ? nh.z - cp.z : 0, eL = Math.hypot(ex, ez) || 1;
      const chan = (x, z) => { const dx = x - cp.x, dz = z - cp.z; if (dx * dx + dz * dz < 25) return true; if (!nh) return false; const s_ = (dx * ex + dz * ez) / eL; if (s_ < 0 || s_ > Math.min(eL - 3, 160)) return false; return Math.abs(dx * ez - dz * ex) / eL < 6; };
      for (const [d, i, j] of O) { const L = RUNG.o_(i, j); for (const [k, x, z, s, a] of L) { const dd_ = Math.hypot(x - cp.x, z - cp.z), T_ = RUNG.loai[k]; if (dd_ < 170 && chan(x, z)) continue;
          if (dd_ < r1 && dem1 < n1) { T_.L1.push(x, z, s, a); dem1++; } else if (dd_ < rG && dG < nG) { T_.LG.push(x, z, s, a); dG++; } else if (dd_ < rX && dX < nX) { T_.LX.push(x, z, s, a); dX++; } } if (dG >= nG && dX >= nX) break; }
      for (const k in RUNG.loai) { const T_ = RUNG.loai[k];
        for (const [L, keyI, keyC, keyG, keyM] of [[T_.L1, 'i1', 'cap1', 'g1', 'm1'], [T_.LG, 'iG', 'capG', 'gG', 'mG'], [T_.LX, 'iX', 'capX', 'gX', 'mX']]) { const n = L.length / 4; let im = T_[keyI];
          if (n > T_[keyC]) { const cap = Math.ceil(n * 1.4) + 64; scene.remove(im); im.dispose(); im = new THREE.InstancedMesh(T_[keyG], T_[keyM], cap); im.frustumCulled = false; scene.add(im); T_[keyI] = im; T_[keyC] = cap; }
          for (let m = 0; m < n; m++) { const x = L[m * 4], z = L[m * 4 + 1], s = L[m * 4 + 2], a = L[m * 4 + 3]; vp.set(x, hG(x, z) - 0.15, z); im.setMatrixAt(m, m4.compose(vp, q.setFromAxisAngle(Y_, a), vs.set(s * T_.k, s * T_.k, s * T_.k))); }
          im.count = n; im.instanceMatrix.needsUpdate = true; im.visible = n > 0 && appMode !== 'x'; } } }; }
  /* V0.4 (anh Thắng 05/12: "thay toàn bộ cây bằng cây em đã vẽ lại"): mọi loại cây dùng mẫu "Cây tán rộng" đã duyệt (_KHO-CHUNG/vat-dung/CayTanRong) —
     gần máy (≤ 110 m): lưới LOD1 1.464 tam giác; vừa: LOD2 420 tam giác; xa: ảnh cây (2 tấm chéo + 1 tấm nhìn từ trên, chụp từ chính mẫu, như sa bàn Điện Biên Phủ).
     Loại cây chỉ còn khác cỡ (cây rừng, thông: cao ~10–14 m; vườn: 0,6; tre: 0,75; chuối, bụi: cây non thấp 0,3–0,35). */
  { const CO = { rung: 1, thong: 1.12, vuon: 0.62, tre: 0.75, chuoi: 0.36, bui: 0.3 }, CTR = { W: 11.52, H: 10.85, S: 11.75 };
    const impGeo = () => { const hw = CTR.S / 2, h = CTR.S, tw = CTR.W * 1.02 / 2, ty = CTR.H * 0.8, P_ = [], U = [], N = [], I = [];
      const quad = (a, b, c, d, ua, ub, n) => { const k = P_.length / 3; P_.push(...a, ...b, ...c, ...d); U.push(ua[0], ua[1], ub[0], ua[1], ub[0], ub[1], ua[0], ub[1]); for (let i = 0; i < 4; i++) N.push(...n); I.push(k, k + 1, k + 2, k, k + 2, k + 3); };
      for (const a of [0, Math.PI / 2]) { const c = Math.cos(a) * hw, d = Math.sin(a) * hw; quad([-c, 0, -d], [c, 0, d], [c, h, d], [-c, h, -d], [0, 0], [0.5, 1], [0.35, 0.85, 0.35]); }
      quad([-tw, ty, tw], [tw, ty, tw], [tw, ty, -tw], [-tw, ty, -tw], [0.5, 0], [1, 1], [0, 1, 0]);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P_, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
    const toneLa = (m, gan) => { m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{vec3 c=diffuseColor.rgb;float w=clamp((c.g-max(c.r,c.b))*14.,0.,1.);vec3 d=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,.7)*vec3(' + (gan ? '.78,.95,.55' : '1.25,1.0,.6') + ');diffuseColor.rgb=mix(c,d,' + (gan ? '1.' : 'w') + ');}'); };
      m.customProgramCacheKey = () => 'bgLa' + (gan ? 1 : 0); return m; };
    Promise.all([glbLoad('data/cay/cay-tan-rong.glb'), glbLoad('data/cay/cay-tan-rong-lod2.glb'), new THREE.TextureLoader().loadAsync(PU('data/cay/cay-tan-rong-imp.webp'))]).then(([a, b, tI]) => {
      const lay = (g) => { let m = null; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isMesh && !m) m = o; }); const geo = m.geometry.clone().applyMatrix4(m.matrixWorld); return [geo, m.material]; };
      const [g1, s1] = lay(a), [g2, s2] = lay(b); tI.colorSpace = THREE.SRGBColorSpace; tI.anisotropy = 4;
      const vl = (src) => toneLa(new THREE.MeshLambertMaterial({ map: src.map, alphaTest: 0.45, side: THREE.DoubleSide }), true);
      const m1 = vl(s1), m2 = vl(s2), mX = toneLa(new THREE.MeshBasicMaterial({ map: tI, alphaTest: 0.45, side: THREE.DoubleSide, color: 0xd8d8d0 }), false), gX = impGeo();
      RUNG.mat.push(m1, m2, mX);
      for (const k in RUNG.loai) { const T_ = RUNG.loai[k]; for (const key of ['i1', 'iG', 'iX']) { scene.remove(T_[key]); T_[key].dispose(); T_[key] = new THREE.InstancedMesh(gX, mX, 1); T_[key].count = 0; T_[key].frustumCulled = false; scene.add(T_[key]); }
        Object.assign(T_, { g1, gG: g2, gX, m1, mG: m2, mX, cap1: 0, capG: 0, capX: 0, k: CO[k] || 1 }); }
      RUNG.moi = true; RUNG.ban = -1; RUNG.cuoi.set(1e9, 0, 0); }).catch((e) => console.warn('cây tán rộng', e)); }
  KS.RUNG = RUNG;

  // ---------------------------------------------------------------- NHÀ: nhà lá Nam Bộ (mẫu gói Rạch Gầm, nhân bản hàng loạt), nhà mái tôn (dựng bằng mã, bóng nướng ở chân tường, mái hiên); mức xa: hộp đơn
  const NHA = { ds: [] };
  const nhaTonGeo = (() => { const L = [];   /* NHÀ SÀN Tày – Nùng (dựng bằng mã): cột gỗ, sàn cao 1,8 m, vách nứa, mái lá cọ bốn mái; bóng nướng sẵn dưới gầm sàn */
      for (const x of [-3.2, 0, 3.2]) for (const z of [-2.2, 2.2]) L.push([VT.hop(0.22, 1.9, 0.22).translate(x, 0.95, z), 0x4a3a28]);
      L.push([VT.hop(7.2, 0.18, 5.2).translate(0, 1.9, 0), 0x6a5236], [VT.hop(6.8, 2.0, 4.8).translate(0, 3.0, 0), 0xa89470], [VT.hop(1.0, 1.7, 0.06).translate(0, 2.85, 2.43), 0x3e3022],
        [VT.hop(0.7, 0.6, 0.06).translate(-2.2, 3.3, 2.43), 0x2a2420], [VT.hop(0.7, 0.6, 0.06).translate(2.2, 3.3, 2.43), 0x2a2420],
        [VT.dun([[-3.4, 0], [3.4, 0], [0.6, 2.6], [-0.6, 2.6]], 8.6).translate(0, 4.0, 0), 0x7c6a44], [VT.hop(0.5, 1.9, 1.4).translate(0, 0.95, 3.2), 0x5a4632]);
      const g = VT.gop(L); const p = g.attributes.position, c = g.attributes.color; if (c) for (let i = 0; i < p.count; i++) { const k = p.getY(i) < 1.9 ? 0.55 : 0.75 + 0.25 * clamp((p.getY(i) - 1.9) / 2, 0, 1); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } return g; })();
  const nhaLaTam = VT.gop([[VT.hop(5, 2.2, 7).translate(0, 1.1, 0), 0x9c8462], [VT.dun([[-3.1, 0], [3.1, 0], [0, 2.3]], 8).translate(0, 2.2, 0), 0x8f7a4c]]);
  const nhaXaGeo = VT.gop([[VT.hop(5.5, 3.2, 7.5).translate(0, 1.6, 0), 0x9a8a6a]]);
  NHA.dat = (L) => { /* L: [[x, z, yaw, loai]] — 'la' (nhà lá) | 'ton' (nhà sàn) */ for (const [x, z, a, l] of L) { NHA.ds.push([x, z, a, l]); KHONG_CAY.push([x, z, 6]); } };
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
    tuongBao([...P, P[0]], 4); for (const p of P) loCot(V3(p[0], 0, p[1]), yaw); dai([...P, P[0]].map((p, i, A) => p), 2.2, 0x6b5236, 0.3);
    nhaDai(g(-a * 0.35, 0), yaw, a * 0.9, 7, 0x8a8e8c); nhaDai(g(a * 0.45, a * 0.2), yaw + Math.PI / 2, a * 0.6, 6, 0x8a8e8c); KHONG_CAY.push([c.x, c.z, a * 1.5]); return P; };
  { // khối riêng Việt Bắc 1947 (phạm vi riêng: tên trùng với phần chung trước đó được che)
  // ================================================================== VIỆT BẮC THU – ĐÔNG 1947 · DÀN CẢNH 12 HỒI (giờ thế giới w = TW(t); mốc câu đọc M(hồi, câu))
  // Vị trí sở chỉ huy, trận địa pháo, chỗ phục kích, đội hình tàu, đoàn xe, số máy bay, số người: TÁI DỰNG MINH HOẠ theo mô tả trong nguồn (sources.json › viTri).
  // Lỗi đã sửa ở Biên Giới 1950 giữ nguyên ở đây: thế tay cầm MAT-49 (mẫu đã duyệt), Pháp cùng MAT-49, chạy xung phong 3,3 m/s, đi 1,0 m/s (không trượt chân),
  // tài xế ngồi đúng đệm ghế (GMC 1,28 m, Jeep 0,71 m), không ai đi xuyên công sự (vcHop/vcBao), khí tài có tiếng máy, súng có tiếng và vệt đạn, đầu nòng có lửa khói.
  const CO_DICH = 'co-phap';
  const VUNG_D = [], KHO_CU = {};
  const DGl = (k) => ((INST.duong && INST.duong[k]) || []).map(([la, lo]) => [LLx(la, lo), LLz(la, lo)]);
  const xyz = (p) => [p.x, p.z];
  const llp = (la, lo) => { const p = LL(la, lo, 0); p.y = hG(p.x, p.z); return p; };
  /* điểm gần nhất trên đường Q → quãng s */
  const sTren = (Q, p) => { let b = 1e18, s = 0; for (let i = 1; i < Q.P.length; i++) { const [ax, az] = Q.P[i - 1], [bx, bz] = Q.P[i], ux = bx - ax, uz = bz - az, L2 = ux * ux + uz * uz || 1, k = clamp(((p.x - ax) * ux + (p.z - az) * uz) / L2, 0, 1), d = (ax + ux * k - p.x) ** 2 + (az + uz * k - p.z) ** 2; if (d < b) { b = d; s = Q.d[i - 1] + Math.sqrt(L2) * k; } } return s; };
  const ben = (Q, s, d) => { const q = diemS(Q, s), y = huongS(Q, s); return V3(q.x + Math.cos(y) * d, 0, q.z - Math.sin(y) * d); };   /* điểm lệch d m sang phải hướng đi */
  /* hàng quân đi NGƯỢC chiều đường (s giảm): người đầu ở sDau, người sau ở sDau + i·gian */
  const theoQn = (ten, Q, sDau, n, gian, clip, w, j0 = 0, lech = 1.4) => { for (let i = 0; i < n; i++) { const s = sDau + i * gian; if (s < 0 || s > Q.L) continue; const q = diemS(Q, s), y = huongS(Q, s) + Math.PI;
      const oo = (i % 2 ? 1 : -1) * lech, x = q.x + Math.cos(y) * oo, z = q.z - Math.sin(y) * oo; if (!ganMay(x, z, 600)) continue; dd(ten, clip, w, ph(i + j0), x, hG(x, z), z, y, 1, j0 + i); } };
  const monQ = (L, rong = 2.4) => { const pts = L.map((p) => (Array.isArray(p) ? p : xyz(p))); chanDuong(pts, 4, 5); duongDat(pts, rong, 'mon'); return PATH(pts); };
  const P = {}; for (const k of Object.keys(MOC)) P[k] = PM(k); KS.P = P;
  /* chỗ bằng nhất quanh c (bán kính tìm R, vòng đo r) — sở chỉ huy, trận địa pháo, bãi tập trung đặt trên đất bằng */
  const timPhang = (c, R_ = 160, r = 9, V = null) => { let best = c, bs = 1e9; for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const x = c.x + i * R_ / 8, z = c.z + j * R_ / 8; if (V && !trongVung(V, x, z, 0.85)) continue; let lo = 1e9, hi = -1e9;
      for (let k = 0; k < 12; k++) { const a = k / 12 * 6.2832; for (const rr of [0, r * 0.5, r]) { const h = hG(x + Math.sin(a) * rr, z + Math.cos(a) * rr); lo = Math.min(lo, h); hi = Math.max(hi, h); } }
      const sc = hi - lo + Math.hypot(i, j) * 0.03; if (sc < bs) { bs = sc; best = V3(x, 0, z); } } best.y = hG(best.x, best.z); return best; };
  P.atk = timPhang(P.atk, 220, 10, VG.atk); P.caoXa = timPhang(P.caoXa, 160, 8, VG['cao-bang']); P.baiDu = timPhang(P.baiDu, 260, 30, VG['bac-kan']);
  const huongTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

  // ================================================================== ĐƯỜNG, SÔNG (placement.json › duong — tim_duong_vb47.py)
  const DGv = (k, V) => DGl(k).filter(([x, z]) => !V || trongVung(V, x, z, 0.93));
  /* VB47 V0.2 (anh Thắng 06/12: "đường trên đèo Bông Lau phải đánh mặt đường phẳng song song với xe, không thì đường nghiêng theo mặt núi, xe một bên bánh chìm"):
     san nền đường trên lưới mảnh — mặt cắt ngang phẳng theo cao độ tim đường (làm trơn dọc tuyến), taluy chuyển dần ra 10 m. hG đọc lưới mảnh → người, xe, mặt đường cùng một mặt. */
  const sanDuong = (L, V, nua = 6, ta = 10) => { if (!V || !V.TH || !V.mesh || L.length < 2) return; const G = V.G, n = G + 1, cs = (2 * V.R) / G, pos = V.mesh.geometry.attributes.position;
    const D = []; for (let i = 1; i < L.length; i++) { const [ax, az] = L[i - 1], [bx, bz] = L[i], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 3)); for (let k = 0; k < m; k++) D.push([ax + (bx - ax) * k / m, az + (bz - az) * k / m]); }
    D.push(L[L.length - 1]); const h0 = D.map(([x, z]) => hG(x, z)), h = h0.map((_, i) => { let s = 0, c = 0; for (let k = -6; k <= 6; k++) { const j = i + k; if (j >= 0 && j < h0.length) { s += h0[j]; c++; } } return s / c; });
    const best = new Map(), rr = nua + ta;
    D.forEach(([x, z], di) => { const j0 = Math.floor((x - V.cx + V.R - rr) / cs), j1 = Math.ceil((x - V.cx + V.R + rr) / cs), i0 = Math.floor((z - V.cz + V.R - rr) / cs), i1 = Math.ceil((z - V.cz + V.R + rr) / cs);
      for (let i = Math.max(0, i0); i <= Math.min(G, i1); i++) for (let j = Math.max(0, j0); j <= Math.min(G, j1); j++) { const k = i * n + j, vx = pos.getX(k), vz = pos.getZ(k), d = Math.hypot(vx - x, vz - z);
        if (d > rr || Math.hypot(vx - V.cx, vz - V.cz) > V.R - 3 * cs) continue; const b = best.get(k); if (!b || d < b[0]) best.set(k, [d, h[di]]); } });
    for (const [k, [d, hh]] of best) { const t = d <= nua ? 1 : 1 - (d - nua) / ta, u = t * t * (3 - 2 * t), y = V.TH[k] + (hh - V.TH[k]) * u; V.TH[k] = y; pos.setY(k, y); }
    pos.needsUpdate = true; V.mesh.geometry.computeVertexNormals(); V.mesh.geometry.computeBoundingSphere(); };
  sanDuong(DGv('rc4', VG['bong-lau']), VG['bong-lau']); for (const v of ['bac-kan', 'deo-giang']) sanDuong(DGv('ql3', VG[v]), VG[v]);
  const Q4 = PATH(DGl('rc4')); KS.Q4 = Q4;                                    /* Đường số 4 Cao Bằng → Thất Khê (s tăng về phía nam) */
  { const L = DGv('rc4', VG['bong-lau']); if (L.length > 2) { chanDuong(L, 8, 6); duongDat(L, 5.2, 'soi'); } }
  const Q3 = PATH(DGl('ql3')); KS.Q3 = Q3;                                    /* Đường số 3 Chợ Mới → Bắc Kạn → Phủ Thông (s tăng về phía bắc) */
  for (const v of ['bac-kan', 'deo-giang']) { const L = DGv('ql3', VG[v]); if (L.length > 2) { chanDuong(L, 8, 6); duongDat(L, 5.0, 'soi'); } }
  const sBL = sTren(Q4, P.bongLau), sDG = sTren(Q3, P.deoGiang), sBK = sTren(Q3, P.backan);
  /* sông Lô: tim sông trong mảnh, mặt nước (dải phẳng theo cao độ lòng sông, không bao giờ chảy ngược), tàu chạy trên mặt nước */
  const song = (k, V) => { const Q = PATH(DGv(k, V)); const n = Q.P.length, wy = new Float32Array(n);
    for (let i = 0; i < n; i++) { const [x, z] = Q.P[i]; let m = 1e9; for (const [dx, dz] of [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12]]) m = Math.min(m, hG(x + dx, z + dz)); wy[i] = m + 1.1; }
    for (let i = 1; i < n; i++) wy[i] = Math.min(wy[i], wy[i - 1]);                                       /* s tăng = xuôi dòng (đường dò từ bắc xuống nam) */
    for (let lap = 0; lap < 3; lap++) for (let i = 1; i < n - 1; i++) wy[i] = Math.min(wy[i - 1], (wy[i - 1] + wy[i] * 2 + wy[i + 1]) / 4);
    Q.wy = wy; Q.wyS = (s) => { s = clamp(s, 0, Q.L); let i = 1; while (i < n - 1 && Q.d[i] < s) i++; const u = (s - Q.d[i - 1]) / Math.max(1e-6, Q.d[i] - Q.d[i - 1]); return wy[i - 1] + (wy[i] - wy[i - 1]) * clamp(u, 0, 1); };
    /* dải mặt nước rộng ~185 m (khớp lòng sông vẽ trên ảnh địa hình, sông Lô rộng 150–250 m) */
    const pos = [], idx = [], W = 92; for (let i = 0; i < n; i++) { const s = Q.d[i], y = huongS(Q, s), cx = Math.cos(y), cz = -Math.sin(y); for (const o of [-W, -W * 0.5, 0, W * 0.5, W]) { const [x, z] = Q.P[i]; pos.push(x + cx * o, wy[i], z + cz * o); } }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; idx.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x5f6e5c, transparent: true, opacity: 0.93, depthWrite: true })); m.renderOrder = 1; scene.add(m); Q.mat = m;
    for (let s = 0; s <= Q.L; s += 40) { const q = diemS(Q, s); KHONG_CAY.push([q.x, q.z, 100]); }
    return Q; };
  const LDH = song('lo_dh', VG['doan-hung']), LKL = song('lo_kl', VG['khe-lau']); KS.LDH = LDH; KS.LKL = LKL;
  const sDH = sTren(LDH, P.doanHung), sKL = sTren(LKL, P.kheLau);
  /* bờ sông: điểm cách tim sông d m, chọn bên đất cao hơn mặt nước 3–40 m */
  const bo = (Q, s, d, ben0 = 0) => { const L_ = ben0 ? [ben0] : [1, -1]; let best = null, bs = -1e9; for (const sd of L_) { const p = ben(Q, s, sd * d); p.y = hG(p.x, p.z); const h = p.y - Q.wyS(s), sc = h > 3 && h < 40 ? 100 - h : h > 0 ? 10 : -100; if (sc > bs) { bs = sc; best = p; best.sd = sd; } } return best; };

  // ================================================================== ATK ĐỊNH HÓA — SỞ CHỈ HUY (MINH HOẠ vị trí): lều bạt, bàn bản đồ, điện đài, kho, trạm quân y, đường mòn
  const banDo = (phap) => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 360; const g = cv.getContext('2d'); g.fillStyle = phap ? '#e6dcc0' : '#d6caa2'; g.fillRect(0, 0, 512, 360);
    g.strokeStyle = '#9a8a68'; g.lineWidth = 1; for (let i = 0; i < 512; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 360); g.stroke(); } for (let j = 0; j < 360; j += 32) { g.beginPath(); g.moveTo(0, j); g.lineTo(512, j); g.stroke(); }
    const X = (lo) => (lo - 105.05) / 1.6 * 512, Y = (la) => (22.75 - la) / 1.2 * 360, ve = (k, mau, w) => { const L = (INST.duong && INST.duong[k]) || []; g.strokeStyle = mau; g.lineWidth = w; g.beginPath(); L.forEach(([la, lo], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.stroke(); };
    ve('lo_dh', '#3a6a9a', 4); ve('lo_kl', '#3a6a9a', 4); g.strokeStyle = '#3a6a9a'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(105.19), Y(21.64)); g.lineTo(X(105.22), Y(21.82)); g.lineTo(X(105.19), Y(21.90)); g.lineTo(X(105.27), Y(22.14)); g.stroke();
    ve('rc4', '#7a2a18', 4); ve('ql3', '#7a2a18', 4);
    g.fillStyle = '#1a1a1a'; g.font = 'bold 14px Arial'; for (const [k, t] of [['caobang', 'CAO BẰNG'], ['backan', 'BẮC KẠN'], ['thatKhe', 'THẤT KHÊ'], ['tuyenQuang', 'TUYÊN QUANG'], ['doanHung', 'ĐOAN HÙNG'], ['choDon', 'CHỢ ĐỒN'], ['choMoi', 'CHỢ MỚI']]) { if (!MOC[k]) continue; const [la, lo] = MOC[k]; g.beginPath(); g.arc(X(lo), Y(la), 5, 0, 7); g.fill(); g.fillText(t, X(lo) + 8, Y(la) - 5); }
    g.strokeStyle = phap ? '#1c3a8a' : '#c01818'; g.lineWidth = 5; const mt = (L) => { g.beginPath(); L.forEach(([la, lo], i) => (i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la)))); g.stroke(); const [a, b] = L.slice(-2), an = Math.atan2(Y(b[0]) - Y(a[0]), X(b[1]) - X(a[1])); g.beginPath(); g.moveTo(X(b[1]), Y(b[0])); g.lineTo(X(b[1]) - 16 * Math.cos(an - 0.45), Y(b[0]) - 16 * Math.sin(an - 0.45)); g.lineTo(X(b[1]) - 16 * Math.cos(an + 0.45), Y(b[0]) - 16 * Math.sin(an + 0.45)); g.closePath(); g.fillStyle = g.strokeStyle; g.fill(); };
    mt([[22.26, 106.48], [22.43, 106.43], [22.66, 106.26], [22.40, 106.00], [22.20, 105.86]]); mt([[21.60, 105.20], [21.82, 105.22], [21.90, 105.19], [22.14, 105.27], [22.16, 105.58]]); mt([[21.62, 106.10], [22.15, 105.84]]);
    g.fillStyle = '#1a1a1a'; g.font = '12px Arial'; g.fillText(phap ? 'OPÉRATION LÉA (minh hoạ)' : 'VIỆT BẮC 1947 (minh hoạ)', 12, 348);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return VT.ban(t); };
  const SCH = {}; { const c = P.atk; KHONG_CAY.push([c.x, c.z, 34]); SCH.ban = banDo(false); SCH.ban.position.copy(c); scene.add(SCH.ban);
    SCH.radio = VT.vatDung('radio'); SCH.radio.position.set(c.x + 0.6, c.y + 0.93, c.z - 0.35); scene.add(SCH.radio);
    { const W = 10, D = 8, eave = 2.25, ridge = 3.3, L = [];                                         /* lều bạt che bàn họp, bốn phía để ngỏ (như Biên Giới 1950 V0.4) */
      for (const x of [-W / 2 + 0.3, 0, W / 2 - 0.3]) for (const z of [-D / 2 + 0.3, D / 2 - 0.3]) L.push([VT.tru(0.05, 0.06, eave, 6).translate(x, eave / 2, z), 0x6a5a3a]);
      for (const x of [-W / 2 + 0.3, W / 2 - 0.3]) L.push([VT.tru(0.05, 0.06, ridge, 6).translate(x, ridge / 2, 0), 0x6a5a3a]);
      const doc = Math.atan2(ridge - eave, D / 2), dai_ = Math.hypot(D / 2, ridge - eave) + 0.5;
      for (const sg of [1, -1]) L.push([VT.hop(W + 0.8, 0.04, dai_).translate(0, 0, sg * dai_ / 2).rotateX(sg * doc).translate(0, ridge, 0), 0x56603e]);
      const g = new THREE.Mesh(VT.gop(L), VT.vc); g.position.set(c.x, c.y, c.z); scene.add(g); dai([[c.x - W / 2 - 1, c.z], [c.x + W / 2 + 1, c.z]], D + 2, 0x7a6448, 0.03); }
    SCH.leu = VT.leu(9, 6); SCH.leu.position.set(c.x - 16, hG(c.x - 16, c.z + 12), c.z + 12); scene.add(SCH.leu);
    P.kho = timPhang(c.clone().add(V3(70, 0, 60)), 60, 7, VG.atk); P.quany = timPhang(c.clone().add(V3(-80, 0, 50)), 60, 7, VG.atk); P.baiQuan = timPhang(c.clone().add(V3(40, 0, -110)), 90, 18, VG.atk); }
  { const c = P.kho; KHONG_CAY.push([c.x, c.z, 26]); const g = new THREE.Group(); for (let k = 0; k < 24; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 0.55), mat(k % 3 ? 0xc8b88a : 0x5a5a36)); m.position.set((k % 6 - 2.5) * 1.0, 0.2 + Math.floor(k / 6) * 0.42, (Math.floor(k / 12)) * 1.4); g.add(m); }
    g.position.copy(c); scene.add(g); const l = VT.leu(9, 6); l.position.copy(c).add(V3(0, 0, -8)); l.position.y = hG(l.position.x, l.position.z); scene.add(l); }
  { const c = P.quany; KHONG_CAY.push([c.x, c.z, 22]); const l = VT.leu(11, 7); l.position.set(c.x, hG(c.x, c.z), c.z); scene.add(l);
    for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 1.9), mat(0x8a7a5a)); m.position.set(c.x - 4 + k * 2.2, hG(c.x - 4 + k * 2.2, c.z + 6) + 0.25, c.z + 6); scene.add(m); } }
  KHONG_CAY.push([P.baiQuan.x, P.baiQuan.z, 40]);
  /* đường mòn ATK: từ bìa rừng phía tây nam vào sở chỉ huy, rẽ qua kho (MINH HOẠ) — người đi trên mòn, không ai đi xuyên lều */
  const onAtk = (dx, dz) => { const p = P.atk.clone().add(V3(dx, 0, dz)); p.y = hG(p.x, p.z); return p; };
  const MON = monQ([onAtk(-1500, 1300), onAtk(-1000, 900), onAtk(-560, 520), onAtk(-200, 170), onAtk(-30, 26)], 2.4);
  const MON2 = monQ([onAtk(-200, 170), onAtk(10, 120), P.kho.clone().add(V3(-6, 0, 10))], 2.2);
  const raKhoiDuong = (p, d = 16) => { for (let lap = 0; lap < 4; lap++) { let best = null, bd = 1e9; for (const Q of [MON, MON2]) { const s = sTren(Q, p), q = diemS(Q, s), dd_ = Math.hypot(p.x - q.x, p.z - q.z); if (dd_ < bd) { bd = dd_; best = { Q, s, q }; } }
      if (!best || bd >= d) break; const y = huongS(best.Q, best.s); let sx = Math.cos(y), sz = -Math.sin(y); if ((p.x - best.q.x) * sx + (p.z - best.q.z) * sz < 0) { sx = -sx; sz = -sz; } p.x = best.q.x + sx * d; p.z = best.q.z + sz * d; } p.y = hG(p.x, p.z); return p; };
  for (const k of ['quany', 'baiQuan']) raKhoiDuong(P[k], k === 'baiQuan' ? 40 : 16);

  // ================================================================== BẮC KẠN: thị xã, bãi nhảy dù, bìa rừng (du kích, tự vệ), đường mòn rút vào rừng
  { const L = []; for (let k = -26; k <= 26; k++) { if (Math.abs(k) < 2) continue; const s = sBK + k * 16, sd = k % 2 ? 1 : -1, p = ben(Q3, s, sd * (11 + (k % 3) * 3)); L.push([p.x, p.z, huongS(Q3, s) + (sd > 0 ? -Math.PI / 2 : Math.PI / 2), k % 4 ? 'la' : 'ton']); } NHA.dat(L); }
  KHONG_CAY.push([P.baiDu.x, P.baiDu.z, 380]);
  const BK = {}; { const c = P.baiDu, d = huongTo(c, P.backan); BK.tap = c.clone().add(V3(Math.sin(d) * 120, 0, Math.cos(d) * 120)); BK.tap.y = hG(BK.tap.x, BK.tap.z);
    BK.vao = monQ([BK.tap, BK.tap.clone().lerp(P.backan, 0.5), P.backan.clone().add(V3(-30, 0, 20))], 2.6);          /* lính dù tập hợp rồi hành quân vào thị xã (MINH HOẠ) */
    BK.rung = P.bkRung; KHONG_CAY.push([BK.rung.x, BK.rung.z, 16]);
    BK.cum = Array.from({ length: 4 }, (_, k) => { let best = null; for (let t_ = 0; t_ < 8; t_++) { const a = huongTo(BK.rung, P.baiDu) + (k - 1.5) * 0.35, r = 30 + t_ * 10, p = V3(BK.rung.x + Math.sin(a) * r, 0, BK.rung.z + Math.cos(a) * r); p.y = hG(p.x, p.z); if (!best || p.y > best.y) best = p; } KHONG_CAY.push([best.x, best.z, 9]); return best; });
    BK.rut = monQ([P.backan.clone().add(V3(40, 0, -40)), P.backan.clone().lerp(BK.rung, 0.5).add(V3(0, 0, -200)), BK.rung.clone().add(V3(-260, 0, -120))], 2.2); }   /* đường cơ quan, dân công mang tài liệu rút vào rừng */

  // ================================================================== CAO BẰNG: đồn Pháp, bàn bản đồ (MINH HOẠ vị trí), đồi súng máy phòng không 12,7 mm
  const DON = {}; { const c = P.caobang.clone().add(V3(-160, 0, -120)); c.y = hG(c.x, c.z); DON.c = c; donVuong(c, 0.2, 40); DON.co = cotCo(c.clone().add(V3(6, 0, 6)), CO_DICH, 11, 2.6);
    BK.don = c; const s0 = sTren(Q4, P.caobang), L = []; for (let i = -20; i <= 20; i++) { const s = s0 + i * 15, sd = i % 2 ? 1 : -1, p = ben(Q4, s, sd * (12 + (i % 3) * 3)); if (p.distanceTo(c) > 90) L.push([p.x, p.z, huongS(Q4, s) + (sd > 0 ? -Math.PI / 2 : Math.PI / 2), i % 3 ? 'la' : 'ton']); } NHA.dat(L); }
  const BP = {}; { const c = DON.c.clone().add(V3(8, 0, -14)); lenDat(c); c.y = hG(c.x, c.z); KHONG_CAY.push([c.x, c.z, 16]); BP.c = c; BP.ban = banDo(true); BP.ban.position.copy(c); scene.add(BP.ban); const r = VT.vatDung('radio'); r.position.set(c.x + 0.6, c.y + 0.93, c.z - 0.35); scene.add(r); }
  { const c = P.caoXa; KHONG_CAY.push([c.x, c.z, 30]); tuongBao(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 6.2832; return [c.x + Math.sin(a) * 6.5, c.z + Math.cos(a) * 6.5]; }), 2); }

  // ================================================================== ĐƯỜNG SỐ 3 — ĐÈO GIÀNG: bốt Pháp nhỏ, sườn phục kích, cầu bị phá (MINH HOẠ)
  const D3 = {}; { const pb = ben(Q3, sDG - 700, 38); pb.y = hG(pb.x, pb.z); D3.bot = pb; donVuong(pb, huongS(Q3, sDG - 700), 16); D3.co = cotCo(pb.clone().add(V3(3, 0, 3)), CO_DICH, 8, 2);
    const sdP = (() => { const a = ben(Q3, sDG, 70), b = ben(Q3, sDG, -70); return hG(a.x, a.z) > hG(b.x, b.z) ? 1 : -1; })(); D3.sd = sdP;   /* sườn cao hơn: bộ đội phục */
    D3.cum = [-160, -80, 0, 80, 160].map((ds) => { const p = ben(Q3, sDG + ds, sdP * (55 + Math.abs(ds) * 0.1)); p.y = hG(p.x, p.z); KHONG_CAY.push([p.x, p.z, 10]); return p; });
    for (let k = -12; k <= 12; k++) { const q = diemS(Q3, sDG + k * 20); KHONG_CAY.push([q.x, q.z, 14]); }
    { const s = sDG + 900, q = diemS(Q3, s), y = huongS(Q3, s), g = new THREE.Mesh(VT.gop([[VT.hop(4.2, 0.2, 5).rotateX(0.32).translate(0, 0.3, -2.6), 0x5e4a30], [VT.hop(4.2, 0.2, 5).rotateX(-0.42).translate(0, 0.1, 2.8), 0x5e4a30],
        ...[-1.8, 1.8].flatMap((x) => [[VT.hop(0.22, 1.4, 0.22).translate(x, -0.3, -5), 0x3e3020], [VT.hop(0.22, 1.4, 0.22).translate(x, -0.3, 5), 0x3e3020]])]), VT.vc);
      g.position.set(q.x, hG(q.x, q.z), q.z); g.rotation.y = y; scene.add(g); D3.cau = V3(q.x, hG(q.x, q.z), q.z); } }   /* cầu gỗ bị phá sập hai nhịp trên Đường số 3 — người không đi qua chỗ này */
  // ================================================================== ĐƯỜNG SỐ 4 — BÔNG LAU: sườn phục kích
  const BL = {}; { const a = ben(Q4, sBL, 70), b = ben(Q4, sBL, -70); BL.sd = hG(a.x, a.z) > hG(b.x, b.z) ? 1 : -1;
    BL.cum = [-220, -130, -40, 50, 140].map((ds) => { const p = ben(Q4, sBL + ds, BL.sd * 60); p.y = hG(p.x, p.z); KHONG_CAY.push([p.x, p.z, 10]); return p; });
    for (let k = -16; k <= 12; k++) { const q = diemS(Q4, sBL + k * 20); KHONG_CAY.push([q.x, q.z, 16]); } }
  NHA.xong(); xongBao(); xongCoc();

  // ================================================================== KHÍ TÀI: máy bay C-47 (MINH HOẠ cho Ju 52 / AAC.1), tàu sông, sơn pháo 75 mm, 12,7 mm, GMC, Jeep
  Object.assign(KICH, { gmc_cckw: [1.15, 3.4], jeep_mb: [0.85, 1.7], sonphao75: [0.8, 1.6], coi82: [0.4, 0.6], coi60: [0.35, 0.5], dshk: [0.6, 0.8], lcvp: [1.6, 5.6], 'tau-pce': [2.8, 15.4], c47: [14, 10] });
  Object.assign(DAU_NONG, { 'tau-pce': [0, 5.2, 21], lcvp: [0, 1.9, 2.6], dshk: [0, 1.15, 0.8] });
  /* --- C-47 nhảy dù Bắc Kạn: 6 chiếc bay nối nhau qua bãi dù, mỗi chiếc thả 10 lính (sáng 7/10/1947 — số máy bay, số người MINH HOẠ) */
  const DU = { V: 62, CAO: 210 }; { const c = P.baiDu, a = huongTo(P.baiDu, P.backan) + 1.2; DU.d = V3(Math.sin(a), 0, Math.cos(a)); DU.c = c; }
  DU.T = (k) => H('C04').t0 - 30 + k * 8;                                                                  /* chiếc k bay qua bãi dù lúc này */
  DU.Y = P.baiDu.y + DU.CAO;
  DU.pos = (k, w) => { const u = (w - DU.T(k)) * DU.V, lech = (k % 2 ? 1 : -1) * 45; return V3(DU.c.x + DU.d.x * u + DU.d.z * lech, DU.Y + (k % 3) * 18, DU.c.z + DU.d.z * u - DU.d.x * lech); };
  DU.PL = Array.from({ length: 6 }, (_, k) => khiTai('c47', (w) => { if (Math.abs(w - DU.T(k)) > 75) return null; const p = DU.pos(k, w); return { x: p.x, y: p.y, z: p.z, yaw: Math.atan2(DU.d.x, DU.d.z), bay: true, roll: Math.sin(w * 0.7 + k) * 0.02 }; }, { quay: true }));
  /* lính dù: rời cửa máy bay → 2 s rơi tự do (dù chưa bung) → dù tròn hạ 6 m/s, trôi theo hướng bay → chạm đất, gấp dù, đi về điểm tập hợp */
  DU.L = []; for (let k = 0; k < 6; k++) for (let j = 0; j < 10; j++) { const te = DU.T(k) - 3 + j * 0.65, e = DU.pos(k, te); DU.L.push({ k, j, te, e, tl: te + 2 + (e.y - 8 - hG(e.x + DU.d.x * 40, e.z + DU.d.z * 40)) / 6 }); }
  DU.o = (L, w) => { const dt = w - L.te, troi = Math.min(dt, 3) * 14 + Math.max(0, dt - 3) * 1.2; const x = L.e.x + DU.d.x * troi + (bam(L.j, L.k, 1) - 0.5) * 30 * Math.min(1, dt / 8), z = L.e.z + DU.d.z * troi + (bam(L.j, L.k, 2) - 0.5) * 30 * Math.min(1, dt / 8);
    const g = hG(x, z), y = dt < 2 ? L.e.y - 4.9 * dt * dt : Math.max(g, L.e.y - 19.6 - (dt - 2) * 6); return V3(x, y, z); };
  /* --- Cao Bằng 9/10: máy bay vận tải trúng đạn 12,7 mm, bốc khói, rơi sau núi (MINH HOẠ hình dáng máy bay, chỗ rơi) */
  const RB = {}; { const c = P.caoXa, a = 2.3; RB.d = V3(Math.sin(a), 0, Math.cos(a)); RB.c = c; }
  RB.T = () => ST('C05-02').t0 + 1.2;                                                                       /* lúc trúng đạn */
  RB.p = (w) => { const dt = w - RB.T(), u = dt * 55; const p = V3(RB.c.x + RB.d.x * u - RB.d.z * 260, RB.c.y + 420, RB.c.z + RB.d.z * u + RB.d.x * 260); if (dt > 0) { p.y -= dt * dt * 3.2 + dt * 6; } return p; };
  RB.dat = () => { let lo = RB.T(), hi = RB.T() + 40; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2, p = RB.p(m); if (p.y > hG(p.x, p.z) + 4) lo = m; else hi = m; } return lo; };
  RB.tR = RB.dat(); RB.cho = RB.p(RB.tR); RB.cho.y = hG(RB.cho.x, RB.cho.z);
  RB.X = khiTai('c47', (w) => { if (w < RB.T() - 40 || w > RB.tR) return null; const p = RB.p(w), dt = Math.max(0, w - RB.T()); return { x: p.x, y: p.y, z: p.z, yaw: Math.atan2(RB.d.x, RB.d.z), bay: true, pitch: dt * 0.05, roll: dt * 0.09 }; }, { quay: true });
  RB.sung = [-5, 5].map((dx, k) => { const x = P.caoXa.x + dx, z = P.caoXa.z + (k ? 2 : -2); const X = khiTai('dshk', (w) => (trong(w, 'C05', 2, 0) ? { x, z, yaw: Math.atan2(RB.d.x, RB.d.z) + Math.PI * 0.75, bay: true, y: hG(x, z) } : null), { cap: banNong }); X.an = (w) => !trong(w, 'C05', 2, 0);
    const W = []; for (let w = RB.T() - 6; w < RB.T() + 3; w += 0.22) W.push(w + k * 0.09); X.banL = W; return X; });
  /* --- tàu Pháp trên sông Lô: tàu chiến (mẫu PCE thu nhỏ 0,55 → dài ~31 m, MINH HOẠ) dẫn đầu, LCVP theo sau, ngược dòng (s giảm), cách nhau 70 m */
  const TAU = { dh: [], kl: [], dhNeo: [] };
  const doanTau = (Q, sDau, w0, ma, hong) => ma.map((m, i) => { const sc = m === 'tau-pce' ? 0.55 : 1, X = khiTai(m, (w) => {
      const ws = hong[i] !== undefined ? Math.min(w, hong[i]) : w, s = clamp(sDau - (ws - w0) * 2.4 + i * 70, 20, Q.L - 20), yaw = huongS(Q, s) + Math.PI, h = hong[i] !== undefined && w >= hong[i], a = h ? Math.min(1, (w - hong[i]) / 30) : 0;
      return { x: diemS(Q, s).x, z: diemS(Q, s).z, y: Q.wyS(s) - a * 0.8, yaw, bay: true, roll: Math.sin(w * 0.9 + i) * 0.012 + a * 0.12, pitch: Math.sin(w * 0.6 + i * 2) * 0.008, hong: h, hongW: hong[i] }; },
    { cap: (X, w, r) => { if (!X.sc) { X.o.scale.setScalar(sc); X.sc = 1; } chay(X, w, r); banNong(X, w); }, ph: i * 0.2 }); X.sc0 = sc; return X; });
  /* Đoan Hùng 23 – 24/10 (Hồi 8): 2 tàu chiến + 3 LCVP; tàu chiến đầu và LCVP thứ hai trúng pháo, cháy (nguồn: hai tàu chìm, hai tàu cháy — số tàu dựng MINH HOẠ) */
  TAU.dh = doanTau(LDH, sDH + 520, H('C08').t0, ['tau-pce', 'lcvp', 'tau-pce', 'lcvp', 'lcvp'], { 0: ST('C08-11').t0 + 0.5, 3: ST('C08-12').t0 + 2.5 });
  /* Hồi 2, 3, 6: cùng đoàn tàu nhưng đi ở đoạn dưới (chưa tới trận địa) */
  { const l0 = TAU.dh.map((X) => X.lich); TAU.dh.forEach((X, i) => { X.lich = (w) => { const id = sceneAt(w).id; if (id === 'C08') return l0[i](w); if (!['C02', 'C03', 'C06'].includes(id)) return null; const s = clamp(LDH.L - 250 - (w - H(id).t0) * 2.4 + i * 70, 20, LDH.L - 20), yaw = huongS(LDH, s) + Math.PI;
      return { x: diemS(LDH, s).x, z: diemS(LDH, s).z, y: LDH.wyS(s), yaw, bay: true, roll: Math.sin(w * 0.9 + i) * 0.012 }; }; }); }
  const noTau = (L, hong) => { for (const [i, h] of Object.entries(hong)) { const r = L[i].lich(h); if (r) no(h, V3(r.x, r.y + 2, r.z), 16); } };
  /* Khe Lau 10/11 (Hồi 10): tàu chiến, ca nô ngược sông Lô qua ngã ba sông Gâm; hai tàu chiến và một ca nô bị diệt (nguồn) */
  TAU.kl = doanTau(LKL, sKL + 420, H('C10').t0, ['tau-pce', 'lcvp', 'tau-pce', 'lcvp'], { 0: ST('C10-10').t0 + 0.5, 1: ST('C10-10').t0 + 4.5, 2: ST('C10-06').t0 - 6 });
  TAU.kl.forEach((X) => { X.an = (w) => !trong(w, 'C10', 0, 0); });
  noTau(TAU.dh, { 0: ST('C08-11').t0 + 0.5, 3: ST('C08-12').t0 + 2.5 }); noTau(TAU.kl, { 0: ST('C10-10').t0 + 0.5, 1: ST('C10-10').t0 + 4.5, 2: ST('C10-06').t0 - 6 });
  /* Hồi 2: lính Pháp lên tàu ở bến (đoạn dưới Đoan Hùng): hai LCVP neo sát bờ */
  { const s = LDH.L - 160, wy0 = LDH.wyS(s); let b = null;   /* bến: điểm bờ gần lòng sông nhất mà đất cao hơn mặt nước ≥ 1,2 m (bên đất cao) */
    for (const sd of [1, -1]) for (let d = 30; d <= 260; d += 5) { const p = ben(LDH, s, sd * d); p.y = hG(p.x, p.z); if (p.y - wy0 >= 1.2) { if (!b || d < b.d) { b = p; b.d = d; b.sd = sd; } break; } }
    b = b || bo(LDH, s, 125); TAU.ben = b;
    const c = diemS(LDH, s), dx = c.x - b.x, dz = c.z - b.z, dl = Math.hypot(dx, dz) || 1, e = V3(b.x + dx / dl * 36, wy0, b.z + dz / dl * 36); TAU.benNgoai = e;
    { const cauTau = new THREE.Mesh(new THREE.BoxGeometry(4, 0.5, 42), new THREE.MeshLambertMaterial({ color: 0x6b5236 }));
      cauTau.position.set((b.x + e.x) / 2, Math.max(wy0 + 0.9, b.y - 0.2), (b.z + e.z) / 2); cauTau.rotation.y = Math.atan2(dx, dz); scene.add(cauTau); TAU.cau = cauTau; }   /* cầu tàu gỗ từ bờ ra lòng sông */
    const yS = huongS(LDH, s); TAU.dhNeo = [0, 1].map((i) => khiTai('lcvp', (w) => (trong(w, 'C02', 0, 0) ? { x: e.x + Math.sin(yS) * (i * 14 - 7) + dx / dl * 5, z: e.z + Math.cos(yS) * (i * 14 - 7) + dz / dl * 5, y: wy0, yaw: yS, bay: true, roll: Math.sin(w + i) * 0.01 } : null))); }
  /* trận địa sơn pháo 75 mm ven bờ (MINH HOẠ chỗ đặt): bờ cao, cách tim sông 150 m, bắn thẳng vào đội hình tàu */
  const tranDiaSong = (Q, s0, id, hoi, tBan0) => { const PH = []; for (const [k, ds] of [[0, -120], [1, 0], [2, 130]]) { const p = bo(Q, s0 + ds, 150); const c = timPhang(p, 30, 4); KHONG_CAY.push([c.x, c.z, 16]);
      tuongBao(Array.from({ length: 11 }, (_, i) => { const a = huongTo(c, diemS(Q, s0 + ds)) + Math.PI * 0.62 + (i / 10) * Math.PI * 0.76 + Math.PI; return [c.x + Math.sin(a) * 3.2, c.z + Math.cos(a) * 3.2]; }), 2);
      const X = khiTai('sonphao75', (w) => (trong(w, hoi, 0, 0) ? { x: c.x, z: c.z, yaw: huongTo(c, diemS(Q, s0 + ds - 40)) } : null), { cap: banNong }); X.an = (w) => !trong(w, hoi, 0, 0); X.c = c;
      const W = []; for (let w = tBan0() + k * 0.9; w < H(hoi).t1 - 4; w += 4.2 + k * 0.3) W.push(w); lichBan(X, W, (b) => { const T_ = id[Math.floor(b * 3 + k) % id.length]; let r = null; try { r = T_.lich(b); } catch (e) {} if (!r) return null; return V3(r.x + (bam(b, k, 1) - 0.5) * 50, r.y + 0.5, r.z + (bam(b, k, 2) - 0.5) * 50); }); PH.push(X); }
    return PH; };
  const PDH = tranDiaSong(LDH, sDH, TAU.dh, 'C08', () => ST('C08-03').t0 - 1), PKL = tranDiaSong(LKL, sKL, TAU.kl, 'C10', () => ST('C10-02').t0 - 2);
  /* --- đoàn xe Pháp trên Đường số 4 (Bông Lau 30/10, Hồi 9): GMC, Jeep đi lên phía bắc (s giảm), cách nhau 30 m; xe đầu, xe cuối trúng đạn cháy; các xe giữa dừng */
  const XP = {}; { const tDau = ST('C09-09').t0 + 0.4, tCuoi = ST('C09-05').t0 + 0.6, n = 7, sDung = sBL - 160;
    XP.bl = Array.from({ length: n }, (_, i) => khiTai(i === 1 ? 'jeep_mb' : 'gmc_cckw', (w) => { if (!trong(w, 'C09', 0, 0) && !trong(w, 'C02', 0, 0) && !trong(w, 'C03', 0, 0)) return null;
      const id = sceneAt(w).id, w0 = H(id).t0; if (id !== 'C09') { const s = sBL + 900 - (w - w0) * 6 + i * 30, r0 = trenDuong(Q4, () => s, 0, 0)(w); return r0 ? { ...r0, yaw: huongS(Q4, s) + Math.PI } : null; }
      const hong = i === 0 ? tDau : i === n - 1 ? tCuoi : 1e9, vDau = (wx) => sDung + Math.max(0, tDau - wx) * 6;
      const sw = Math.min(w, tDau), s = Math.max(vDau(sw) + i * 30, sDung + i * 30 - (i === n - 1 ? 0 : 0)), r = trenDuong(Q4, () => s, 0, 0)(w); if (!r) return null;
      return { ...r, yaw: huongS(Q4, s) + Math.PI, hong: w >= hong, hongW: hong }; }, { cap: (X, w, r) => { bui(X, w, r); chay(X, w, r); }, ph: i * 0.2 })); }
  /* --- Đèo Giàng 15/12 (Hồi 11): đoàn xe Pháp rút trên Đường số 3 (đi về nam, s giảm), xe đầu trúng đạn */
  XP.dg = Array.from({ length: 5 }, (_, i) => khiTai(i === 2 ? 'jeep_mb' : 'gmc_cckw', (w) => { if (!trong(w, 'C11', 0, 0)) return null; const tH = ST('C11-10').t0 + 1, sD = sDG - 120, sw = Math.min(w, tH), s = sD + Math.max(0, tH - sw) * 6 + i * 30;
    const r = trenDuong(Q3, () => s, 0, 0)(w); if (!r) return null; return { ...r, yaw: huongS(Q3, s) + Math.PI, hong: i === 0 && w >= tH, hongW: tH }; }, { cap: (X, w, r) => { bui(X, w, r); chay(X, w, r); }, ph: i * 0.3 }));
  /* --- Hồi 1, 2: xe Pháp ở Cao Bằng (đỗ trong đồn), tuần tra trên Đường số 4 */
  XP.cb = Array.from({ length: 3 }, (_, i) => khiTai(i ? 'gmc_cckw' : 'jeep_mb', (w) => { if (!(trong(w, 'C01', 0, 0) || trong(w, 'C02', 0, 0))) return null; const s = sTren(Q4, P.caobang) + 260 + (w - H(sceneAt(w).id).t0) * 5 - i * 28; return trenDuong(Q4, () => s, 0, 0)(w); }, { cap: bui, ph: i * 0.3 }));
  /* sơn pháo được bộ đội kéo dây trên đường mòn ATK (Hồi 10 câu cuối — trinh sát, kéo pháo, dân quân) */
  const TOC_KEO = 0.45; const KEO = khiTai('sonphao75', (w) => { if (!trong(w, 'C10', 0, 0)) return null; const s = clamp(LKL.L * 0 + (w - ST('C10-12').t0 + 30) * TOC_KEO, 0, 60); const Qk = KS.QKEO; const q = diemS(Qk, s); return { x: q.x, z: q.z, yaw: huongS(Qk, s) + Math.PI, s }; });
  { const a = bo(LKL, sKL - 600, 260), b = bo(LKL, sKL - 300, 190, a.sd); KS.QKEO = monQ([a, a.clone().lerp(b, 0.5), b], 2.4); }

  const NGOI_Y = 0.77;
  /* V0.5 (anh Thắng: lính Pháp lái xe tụt xuống ghế): đo bằng tia chiếu đứng trên lưới gmc_cckw — sàn cabin 1,0 m, MẶT ĐỆM GHẾ 1,28 m (trước để 1,0 → người lún 0,28 m); jeep_mb mặt đệm 0,71 m đúng */
  const GHE_GMC = 1.28;
  const CHO_XE = { gmc_cckw: [[0.45, GHE_GMC - NGOI_Y, 0.42, 'lai', 0], [-0.45, GHE_GMC - NGOI_Y, 0.42, 'ngoighe', 0],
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
  const DV = { L: {} }; KS.DV = DV;
  DV.tao = (ten, geo, max) => { const m = new THREE.InstancedMesh(geo, VT.vc, max); m.count = 0; m.frustumCulled = false; m.userData.max = max; scene.add(m); DV.L[ten] = m; };
  DV.dat = () => { for (const m of Object.values(DV.L)) { m.count = 0; m.instanceMatrix.needsUpdate = true; } };
  const _m2 = new THREE.Matrix4(), _m3 = new THREE.Matrix4();
  DV.banh = (x, y, z, yaw, pitch, goc) => { for (const ten of ['xdbT', 'xdbS']) { const m = DV.L[ten]; if (!m || m.count >= m.userData.max) continue; _q.setFromEuler(_e.set(-pitch, yaw, 0, 'YXZ')); _m.compose(_p.set(x, y, z), _q, _s);
      _m.multiply(_m3.makeTranslation(0, m.userData.r, m.userData.z)).multiply(_m2.makeRotationX(goc)); m.setMatrixAt(m.count++, _m); m.instanceMatrix.needsUpdate = true; } };   /* bánh xe đạp quay theo quãng đã đi */
  DV.them = (ten, x, y, z, yaw, pitch = 0) => { const m = DV.L[ten]; if (!m || m.count >= m.userData.max) return; _q.setFromEuler(_e.set(-pitch, yaw, 0, 'YXZ')); _m.compose(_p.set(x, y, z), _q, _s); m.setMatrixAt(m.count++, _m); m.instanceMatrix.needsUpdate = true; };
  { const tre = 0x9c8656, hom = 0x4b4a2e, CANG_Y = 0.74;   /* VB47 (anh Thắng 06/12: cáng hạ thấp cho khớp hai tay): lòng bàn tay động tác 'khieng' đo trên dan-cong.nvz 0,70–0,76 m, cách tim 0,23 m */   /* V0.5 (anh Thắng: người khiêng cáng hai tay nắm hai đòn): đòn ngang tầm bàn tay động tác 'khieng' (0,86–0.97 m), cách nhau 0,52 m như hai tay */
    const cang = [...[-0.235, 0.235].map((x) => [VT.tru(0.022, 0.022, 2.9, 6).rotateX(Math.PI / 2).translate(x, 0, 0), tre]), ...[-0.62, 0, 0.62].map((z) => [VT.hop(0.56, 0.03, 0.04).translate(0, -0.01, z), tre])];
    DV.tao('cang', VT.gop([...cang, [VT.hop(0.5, 0.25, 0.32).translate(0, 0.14, -0.36), hom], [VT.hop(0.5, 0.25, 0.32).translate(0, 0.14, 0.36), hom], [VT.hop(0.5, 0.2, 0.3).translate(0, 0.37, 0), 0x3f3e27]]).translate(0, CANG_Y, 0), 160);
    DV.tao('cangtb', VT.gop([...cang, [VT.hop(0.52, 0.02, 1.9).translate(0, 0.02, 0), 0x7a6e52], [VT.hop(0.42, 0.2, 1.3).translate(0, 0.13, -0.15), 0x55603e], [VT.hop(0.3, 0.12, 0.3).translate(0, 0.1, 0.62), 0x6a6448],   /* thương binh đắp chăn, nằm ngửa */
      [new THREE.SphereGeometry(0.11, 8, 6).translate(0, 0.17, 0.66), 0xa07850], [new THREE.SphereGeometry(0.15, 8, 5, 0, 6.3, 0, 1.5).scale(1, 0.5, 1).translate(0, 0.24, 0.66), 0x5b6142]]).translate(0, CANG_Y, 0), 40);
    const banh = (z) => [new THREE.TorusGeometry(0.33, 0.028, 5, 14).rotateY(Math.PI / 2).translate(0, 0.35, z), 0x1c1c1a], sat = 0x2c2e2a;
    DV.tao('xedap', VT.gop([banh(0.55), banh(-0.55), [VT.hop(0.035, 0.035, 0.9).translate(0, 0.62, 0.02), sat], [VT.hop(0.035, 0.5, 0.035).rotateX(-0.3).translate(0, 0.55, 0.45), sat], [VT.hop(0.035, 0.45, 0.035).translate(0, 0.55, -0.2), sat],
      [VT.hop(0.55, 0.03, 0.03).translate(0, 0.98, 0.5), sat], [VT.tru(0.018, 0.018, 1.15, 5).rotateZ(1.2).translate(0.5, 0.82, 0.38), tre],                     /* ghi đông, cây đòn tre buộc ghi đông bên trái (ga đông) */
      [VT.hop(0.42, 0.06, 0.7).translate(0, 0.8, -0.3), 0x6a5a3a], [VT.hop(0.4, 0.32, 0.6).translate(0, 1.0, -0.3), 0xb8a67a], [VT.hop(0.36, 0.26, 0.5).translate(0, 1.29, -0.3), hom],   /* bao gạo, hòm đạn trên giá */
      [VT.hop(0.16, 0.42, 0.5).translate(0.3, 0.6, -0.3), 0xa89a70], [VT.hop(0.16, 0.42, 0.5).translate(-0.3, 0.6, -0.3), 0xa89a70]]), 120);
    /* V0.4 (anh Thắng 05/12: "xe đạp chở đồ dùng xe đạp trong trận Điện Biên Phủ"): mẫu "Xe đạp thồ Điện Biên Phủ" đã dựng (_KHO-CHUNG/vat-dung/XeDapTho, LOD1 2.323 tam giác:
       khung ngựa sắt, 2 đòn tre, tay lái nối dài bên trái, 4 bao gạo + hòm gỗ). Quy ước mẫu: đầu xe +z, trái +x, gốc giữa hai trục chạm đất — như khối cũ, chỗ đặt giữ nguyên. */
    glbLoad('data/xe-dap/xe-dap-tho.glb').then((g) => { let m = null; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isMesh && !m) m = o; }); if (!m) return;
      const geo = m.geometry.clone().applyMatrix4(m.matrixWorld), mt = new THREE.MeshLambertMaterial({ map: m.material.map, alphaTest: 0.5, side: THREE.DoubleSide, vertexColors: !!geo.attributes.color });
      /* V0.5 (anh Thắng: bánh xe đạp phải quay): tách hai bánh khỏi lưới (tam giác nằm trong đĩa bánh: |x| < 6,5 cm, cách trục < 0,375 m; trục cao 0,345 m, bánh trước z 0,59, bánh sau z −0,567 — đo trên lưới) */
      const R_ = 0.345, BZ = [0.59, -0.567], Pp = geo.attributes.position, I = geo.index ? Array.from(geo.index.array) : [...Array(Pp.count).keys()], O = [[], [], []];
      for (let t = 0; t < I.length; t += 3) { let k = -1; for (let w = 0; w < 2 && k < 0; w++) { let ok = true; for (let j = 0; j < 3 && ok; j++) { const v = I[t + j]; if (Math.abs(Pp.getX(v)) > 0.065 || Math.hypot(Pp.getY(v) - R_, Pp.getZ(v) - BZ[w]) > 0.375) ok = false; } if (ok) k = w; } O[k + 1].push(I[t], I[t + 1], I[t + 2]); }
      const G3 = O.map((ix, i) => { const g2 = geo.clone(); g2.setIndex(ix); if (i) g2.translate(0, -R_, -BZ[i - 1]); return g2; });
      const X = DV.L.xedap; X.geometry = G3[0]; X.material = mt;
      for (const [i, ten] of [[1, 'xdbT'], [2, 'xdbS']]) { DV.tao(ten, G3[i], 120); DV.L[ten].material = mt; DV.L[ten].userData.r = R_; DV.L[ten].userData.z = BZ[i - 1]; } }).catch((e) => console.warn('xe đạp thồ', e)); }   /* hai bao treo hai bên */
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
        dongDat('dan', 'xedap', w, ph(i + j0), x, hG(x, z), z, y, 1, j0 + i); DV.them('xedap', bx, (yA + yB) / 2, bz, y, Math.atan2(yA - yB, 1.1)); DV.banh(bx, (yA + yB) / 2, bz, y, Math.atan2(yA - yB, 1.1), sc / 0.345); }
      else dongDat('dan', k, w, ph(i + j0), x, hG(x, z), z, y, 1, j0 + i); } };
  /* cối 82 mm quân ta quanh Cốc Xá (Hồi 8) */
  const xungPhong = (ten, A, B_, w0, w, n, j0, nhin, rong = 22) => { const yaw = huongTo(A, B_), cx = Math.cos(yaw), cz = -Math.sin(yaw);
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * (rong / Math.max(1, n - 1)), a = V3(A.x + cx * o, 0, A.z + cz * o), b = V3(B_.x + cx * o * 0.8 + (bam(i, j0, 1) - 0.5) * 6, 0, B_.z + cz * o * 0.8 + (bam(i, j0, 2) - 0.5) * 6);
      const L = a.distanceTo(b), k = clamp((w - w0 - i * 0.15) * TOC_CHAY / L, 0, 1); if (w < w0) { diToi(ten, a, a, 0, w, j0 + i, TOC_DI, 'di', 'dung', B_); continue; }
      const x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k; if (!ganMay(x, z, 650)) continue; const den = k >= 1, yw = den && nhin ? huongTo(V3(x, 0, z), nhin) : yaw;
      dd(ten, den ? (i % 3 === 1 ? '!quy' : '!ban') : '!chay', w, ph(i + j0), x, hG(x, z), z, yw, 1, j0 + i); } };
  /* vòng người quanh tâm c (bắn ra ngoài / vào trong) */
  const vongNguoi = (ten, c, r, n, w, clips, j0, vao = false) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + bam(i, j0, 3) * 0.3, rr_ = r * (0.8 + 0.4 * bam(i, j0, 4)), x = c.x + Math.sin(a) * rr_, z = c.z + Math.cos(a) * rr_; if (!ganMay(x, z, 600)) continue;
      dd(ten, clips[i % clips.length], w, ph(i + j0), x, hG(x, z) + 0.1, z, vao ? a + Math.PI : a, 1, j0 + i); } };
  /* vị trí bộ đội trên các điểm cao quanh Cốc Xá (MINH HOẠ): 6 cụm trên vòng 260–420 m, chọn chỗ cao */
  const DAY_KEO = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x8a7350 })); DAY_KEO.frustumCulled = false; DAY_KEO.visible = false; scene.add(DAY_KEO);
  /* dù: tán tròn (ô liu xen trắng), bốn chùm dây treo xuống vai người; dù đã gấp trên đất */
  { const tan = new THREE.SphereGeometry(3.4, 14, 5, 0, 6.2832, 0, 1.25).scale(1, 0.62, 1).translate(0, 5.6, 0), L = [[tan, 0x6e6c4c]];
    const seg = (A, B_) => { const d = A.distanceTo(B_); return new THREE.CylinderGeometry(0.014, 0.014, d, 3).translate(0, d / 2, 0).rotateX(Math.PI / 2).applyMatrix4(new THREE.Matrix4().lookAt(A, B_, V3(0, 1, 0))).translate(B_.x, B_.y, B_.z); };
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832; L.push([seg(V3(Math.sin(a) * 3.3, 5.75, Math.cos(a) * 3.3), V3(Math.sin(a) * 0.18, 1.5, Math.cos(a) * 0.12)), 0xb8b4a0]); }
    DV.tao('du', VT.gop(L), 70); DV.tao('du2', VT.gop([[tan.clone(), 0xd2ccb8], ...L.slice(1)]), 70);
    DV.tao('duxep', VT.gop([[new THREE.SphereGeometry(1.6, 10, 3, 0, 6.2832, 0, 1.3).scale(1.4, 0.18, 0.8).translate(0.8, 0, 0), 0x6e6c4c]]), 70); }
  /* tia lửa cháy, cột khói đen của máy bay rơi (Hồi 5) */

  // ================================================================== ĐÁM ĐÔNG theo hồi — mọi chỗ đặt người qua dd(); động tác chiến đấu ghi '!'
  /* 'my' = lính Pháp (MAT-49, mẫu Biên Giới 1950); 'qgp' = Vệ quốc quân; 'dan' = dân công, du kích áo nâu; 'giap' = Võ Nguyên Giáp (MINH HOẠ hình dáng) */
  const TPH = {}; KS.TPH = TPH;
  const hangDung = (ten, c, yaw, nh, nc, w, j0, clip = 'dung') => { const cx = Math.cos(yaw), cz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw); let j = 0;
    for (let r = 0; r < nh; r++) for (let k = 0; k < nc; k++) { const o = (k - (nc - 1) / 2) * 1.0, b = -r * 1.3, x = c.x + cx * o + fx * b, z = c.z + cz * o + fz * b; if (ganMay(x, z, 600)) dd(ten, clip, w, ph(j + j0), x, hG(x, z), z, yaw, 1, j0 + j); j++; } };
  const hop = (w, c) => { dd('giap', 'chi', w, 0, c.x - 1.7, hG(c.x - 1.7, c.z), c.z + 0.3, Math.PI / 2, 1, 5100);
    nhom('qgp', c, [[1.8, 0.4, 'dung', -Math.PI / 2], [0.4, 1.6, 'dung', Math.PI], [0.5, -1.7, 'dung', 0], [-0.2, 2.4, 'dung', Math.PI]], w, 0, 0, 5101); };
  DAM.push((t) => { const w = TW(t), id = sceneAt(t).id, sh = shotAt(t).id, T0 = H(id).t0; DV.dat(); DAY_KEO.visible = false; TPH.ct = null;
    // ---- ATK: sở chỉ huy (bàn bản đồ), liên lạc, dân công trên đường mòn, kho, quân y, bộ đội
    if (['C01', 'C02', 'C03', 'C05', 'C06', 'C11', 'C12'].includes(id)) { const c = P.atk; hop(w, c);
      quaLai(c.clone().add(V3(3, 0, 6)), SCH.leu.position.clone().add(V3(6, 0, -3)), w, 5110);
      doanDC(MON, Math.min(MON.L - 8, (w - T0) * TOC_DI + 260), 22, 3.4, w, 5300, 0.9, id === 'C11' || id === 'C12');
      theoQ('qgp', MON, Math.min(MON.L - 4, (w - T0) * TOC_DI + 120), 18, 2.6, (w - T0) * TOC_DI + 120 < MON.L - 4 ? 'di' : 'dung', w, 5200, -0.9);
      { const sK = sTren(MON2, P.kho), q = diemS(MON2, Math.max(0, sK - 6)); for (let i = 0; i < 4; i++) quaLai(V3(q.x + (i - 1.5) * 2, 0, q.z), P.kho.clone().add(V3((i - 1.5) * 2.2, 0, 4)), w, 5340 + i, 0, 'dan'); }
      { const c2 = P.quany; nhom('qgp', c2, [[0, 6, '!nam', 1.57], [2.2, 6, '!nam', 1.57], [1.1, 7.6, 'dung', 3.1], [-1.4, 4.6, 'dung', 0.4]], w, 0, 0, 5450); nhom('dan', c2, [[-3, 3, 'dung', 0.6], [3.6, 3.4, 'dung', -0.5]], w, 0, 0, 5456); }
      if (id === 'C12' || id === 'C06') hangDung('qgp', P.baiQuan, huongTo(P.baiQuan, P.atk), 4, 10, w, 5600);
      if (id === 'C12') nhom('dan', P.baiQuan.clone().add(V3(10, 0, 6)), [[0, 0, 'ganh', 0.4], [1.6, 0.8, 'dung', -2.4], [-1.4, 1.2, 'dung', 2.2], [2.6, -1.2, 'vac', 0.4]], w, 0, 0, 5650); }
    // ---- CAO BẰNG: lính Pháp gác đồn, sĩ quan bên bàn bản đồ (Hồi 1, 2, 5)
    if (['C01', 'C02', 'C05'].includes(id)) { const c = DON.c; nhom('my', c, [[0, 6, 'dung', 0], [4, -3, 'dung', 2], [-5, -2, 'dung', -2], [8, 8, 'dung', 0.7], [-34, 10, 'dung', -1.6], [34, -6, 'dung', 1.6]], w, 0, 0, 5010); vongDi(c, 22, 4, w, 5020, 0, 'my');
      nhom('my', BP.c, [[-1.6, 0.2, 'dung', Math.PI / 2], [1.6, 0.3, 'dung', -Math.PI / 2], [0.2, 1.6, 'dung', Math.PI], [0.4, -1.7, 'dung', 0]], w, 0, 0, 5080); nguoiXe(XP.cb, w, 4800); }
    // ---- Hồi 2: lính Pháp đi trên bờ, lên tàu (bến dưới Đoan Hùng)
    if (id === 'C02') { const b = TAU.ben, y = huongTo(b, diemS(LDH, LDH.L - 160)); for (let i = 0; i < 10; i++) { const p = V3(b.x + Math.sin(y + 1.57) * (i - 5) * 1.6 - Math.sin(y) * 6, 0, b.z + Math.cos(y + 1.57) * (i - 5) * 1.6 - Math.cos(y) * 6); dd('my', i % 3 ? 'di' : 'dung', w, ph(i), p.x, hG(p.x, p.z), p.z, y, 1, 5060 + i); }
      nguoiXe(XP.bl, w, 4850); }
    if (id === 'C03') nguoiXe(XP.bl, w, 4850);
    // ---- HỒI 3, 4: lính dù hạ xuống bãi, gấp dù, tập hợp, hành quân vào thị xã Bắc Kạn
    if (id === 'C03' || id === 'C04') { const tVao = ST('C04-07').t0 - 2;
      DU.L.forEach((L, i) => { if (w < L.te) return; const p = DU.o(L, w); if (!ganMay(p.x, p.z, 2600)) return; const dat_ = w >= L.tl;
        if (!dat_) { if (w - L.te > 2) DV.them(i % 4 ? 'du' : 'du2', p.x, p.y, p.z, Math.atan2(DU.d.x, DU.d.z)); dd('my', 'dung', w, ph(i), p.x, p.y, p.z, Math.atan2(DU.d.x, DU.d.z), 1, 4000 + i); return; }
        const g0 = DU.o(L, L.tl); g0.y = hG(g0.x, g0.z); if (w - L.tl < 60) DV.them('duxep', g0.x, g0.y + 0.05, g0.z, bam(i, 3, 3) * 6);
        if (w < tVao) { const B = BK.tap.clone().add(V3(((i % 10) - 4.5) * 1.6, 0, Math.floor(i / 10) * 1.6)), den = diToi('my', g0, B, L.tl + 4, w, 4000 + i, TOC_DI, 'di', 'dung', P.backan); if (w < L.tl + 4) dd('my', 'dung', w, ph(i), g0.x, g0.y, g0.z, huongTo(g0, BK.tap), 1, 4000 + i); } });
      if (w >= tVao) { const s0 = (w - tVao) * TOC_DI + 96;   /* cả đoàn 40 người đã ở trên đường (đầu đoàn đi trước 96 m) */ theoQ('my', BK.vao, Math.min(BK.vao.L - 2, s0), 40, 2.4, s0 < BK.vao.L - 2 ? 'di' : 'dung', w, 4100, 1.2); TPH.ct = diemS(BK.vao, Math.min(BK.vao.L - 2, s0)); } }
    if (id === 'C04') { const danh = w > ST('C04-08').t0 - 1;
      BK.cum.forEach((p, k) => nhom(k < 2 ? 'dan' : 'qgp', p, [[0, 0, danh ? (k < 2 ? 'dung' : '!ban') : 'dung', huongTo(p, BK.tap)], [1.3, 0.6, danh ? '!quy' : 'dung', huongTo(p, BK.tap)], [-1.2, 0.7, danh ? '!ban' : 'dung', huongTo(p, BK.tap)]], w, 0, 0, 4300 + k * 3));
      if (w > ST('C04-05').t0 - 2) doanDC(BK.rut, Math.min(BK.rut.L - 4, (w - ST('C04-05').t0 + 2) * TOC_DI + 40), 10, 3.2, w, 4350, 0.9);
      if (w > ST('C04-06').t0 - 2) { const s0 = (w - ST('C04-06').t0 + 2) * TOC_DI + 10; theoQ('qgp', BK.rut, Math.min(BK.rut.L - 2, s0 + 60), 16, 2.6, 'di', w, 4380, 0.9); }
      if (sh.startsWith('C04-11')) { const A = BK.rut.P[0], B_ = BK.rut.P[BK.rut.P.length - 1]; const k = clamp((w - ST('C04-11').t0) * TOC_CHAY / 300, 0, 1); const q = diemS(BK.rut, BK.rut.L * (0.3 + k * 0.6)); dd('qgp', '!chay', w, 0.3, q.x, hG(q.x, q.z), q.z, huongS(BK.rut, BK.rut.L * (0.3 + k * 0.6)), 1, 4399); } }
    // ---- HỒI 5: khẩu đội 12,7 mm trên đồi Cao Bằng (xạ thủ, nạp đạn, quan sát)
    if (id === 'C05' && w < RB.T() + 40) { for (const [k, X] of RB.sung.entries()) { const r = X.lich(w); if (!r) continue; const ban_ = Math.abs(w - RB.T() + 1.5) < 5; nhom('qgp', V3(r.x, 0, r.z), [[0, -1.3, ban_ ? '!quy' : 'dung', r.yaw], [1.0, -0.4, ban_ ? '!nap' : 'dung', r.yaw], [-1.6, -1.6, 'dung', r.yaw]], w, 0, 0, 4500 + k * 3); } }
    if (id === 'C05' && w > ST('C05-08').t0 - 1) D3.cum.forEach((p, k) => nhom('qgp', p, [[0, 0, '!quy', huongTo(p, diemS(Q3, sDG))], [1.4, 0.6, '!quy', huongTo(p, diemS(Q3, sDG))], [-1.3, 0.5, 'dung', huongTo(p, diemS(Q3, sDG))]], w, 0, 0, 4550 + k * 3));
    // ---- HỒI 6: du kích băng rừng, phá cầu đường (Đường số 3), dân công; bộ đội luồn lối nhỏ (ATK)
    if (id === 'C06') { const c = D3.cau; nhom('qgp', c, [[6, 3, 'dung', -1.6], [-6, 2, 'dung', 1.6], [6.5, -3, 'dung', -1.5], [-5.6, -2.6, 'dung', 1.4]], w, 0, huongS(Q3, sDG + 900), 6400);
      const s0 = (w - T0) * TOC_DI; theoQ('dan', BK.rut, Math.min(BK.rut.L - 2, s0 + 30), 10, 2.8, 'di', w, 6450, 0.8); }
    // ---- HỒI 7: Đường số 3 — bốt Pháp, đơn vị Pháp rời bốt đi lên đèo; bộ đội phục trên sườn, tập kích chớp nhoáng
    if (id === 'C07') { const tDung = ST('C07-08').t0, tDanh = ST('C07-09').t0, sF = (wx) => sDG - 130 + (Math.min(wx, tDung) - T0) * TOC_DI;
      nhom('my', D3.bot, [[0, 5, 'dung', 0], [3, -3, 'dung', 2], [-4, -2, '!ban', -2]], w, 0, 0, 7000);
      const sDau = sF(w); if (w < tDung) { theoQ('my', Q3, sDau, 24, 3, 'di', w, 7010, 1.2); TPH.ct = diemS(Q3, sDau); }
      else for (let i = 0; i < 24; i++) { const s = sDau - i * 3, q = ben(Q3, s, (i % 2 ? 1 : -1) * 1.4 - D3.sd * 3.5); const den = w > tDanh; dd('my', den ? (i % 3 ? '!quy' : '!ban') : (i % 4 ? 'dung' : '!quy'), w, ph(i), q.x, hG(q.x, q.z), q.z, huongS(Q3, s) + D3.sd * 1.4, 1, 7010 + i); }
      const danh = w > tDanh; D3.cum.forEach((p, k) => nhom('qgp', p, [[0, 0, danh ? '!ban' : '!quy', huongTo(p, diemS(Q3, sDau - 30))], [1.4, 0.6, danh ? '!quy' : 'dung', huongTo(p, diemS(Q3, sDau - 30))], [-1.3, 0.7, danh ? '!ban' : '!quy', huongTo(p, diemS(Q3, sDau - 30))]], w, 0, 0, 7100 + k * 3));
      if (w > ST('C07-03').t0 - 2 && w < tDanh) { const A = ben(Q3, sDG + 400, D3.sd * 300), B_ = D3.cum[4]; diToi('qgp', A, B_, ST('C07-03').t0 - 2, w, 7150, TOC_DI, 'di', '!quy', diemS(Q3, sDG)); for (let i = 1; i < 10; i++) diToi('qgp', A.clone().add(V3(-i * 1.8, 0, i * 1.2)), B_.clone().add(V3(-i * 1.5, 0, i)), ST('C07-03').t0 - 2, w, 7150 + i, TOC_DI, 'di', '!quy', diemS(Q3, sDG)); }
      if (w > tDanh + 4) D3.cum.slice(1, 4).forEach((p, g) => { const q = ben(Q3, sDau - 20 - g * 20, D3.sd * 8); xungPhong('qgp', p.clone().lerp(q, 0.15), q, tDanh + 4 + g * 1.2, w, 7, 7200 + g * 7, diemS(Q3, sDau - 30), 14); });
      if (id === 'C07' && sh.startsWith('C07-04')) dd('qgp', 'dung', w, 0.2, D3.cum[2].x + 2.4, D3.cum[2].y, D3.cum[2].z + 1.2, huongTo(D3.cum[2], diemS(Q3, sDau)), 1, 7190); }
    // ---- HỒI 8, 10: kíp sơn pháo bên bờ sông (nạp đạn, ngắm), bộ binh nổ súng từ bờ
    for (const [hoi, PHx, Q, s0, j0] of [['C08', PDH, LDH, sDH, 8000], ['C10', PKL, LKL, sKL, 9000]]) if (id === hoi) { const danh = w > ST(hoi === 'C08' ? 'C08-03' : 'C10-02').t0 - 1;
      PHx.forEach((X, k) => { const c = X.c, yw = huongTo(c, diemS(Q, s0)); nhom('qgp', c, [[1.2, -1.6, danh ? '!nap' : 'dung', 0], [-1.2, -1.4, danh ? '!quy' : 'dung', 0], [0.2, -3.2, 'dung', 0], [2.6, -2.8, 'dung', 0]], w, 0, yw, j0 + k * 4); });
      const bb = bo(Q, s0 + 260, 128), yb = huongTo(bb, diemS(Q, s0 + 200)); nhom('qgp', bb, [[0, 0, danh ? '!ban' : '!quy'], [2, 0.6, '!quy'], [-2, 0.4, danh ? '!ban' : '!quy'], [4, 1.4, '!quy'], [-4, 1.2, danh ? '!ban' : 'dung'], [1, 3, 'dung']], w, 0, yb, j0 + 40);
      if (hoi === 'C10' && w > ST('C10-12').t0 - 2) { const r = KEO.r; if (KEO.o && KEO.o.visible && r) { const p = KEO.o.position, f = r.yaw + Math.PI, V = [];
          for (const sd of [-1.1, 1.1]) { let a = [p.x + Math.sin(f) * 1.3 + Math.cos(f) * sd * 0.25, p.y + 0.55, p.z + Math.cos(f) * 1.3 - Math.sin(f) * sd * 0.25];
            for (let k = 0; k < 4; k++) { const lui = 3 + k * 1.6, x = p.x + Math.sin(f) * lui + Math.cos(f) * sd * 0.82, z = p.z + Math.cos(f) * lui - Math.sin(f) * sd * 0.82, b = [x, hG(x, z) + 1.22, z]; V.push(...a, ...b); a = b; } }
          DAY_KEO.geometry.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); DAY_KEO.geometry.computeBoundingSphere(); DAY_KEO.visible = true;
          for (let i = 0; i < 8; i++) { const sd = i % 2 ? 1.1 : -1.1, lui = 3 + Math.floor(i / 2) * 1.6, x = p.x + Math.sin(f) * lui + Math.cos(f) * sd, z = p.z + Math.cos(f) * lui - Math.sin(f) * sd; dd('qgp', 'keo', w, ph(i), x, hG(x, z), z, f, 1, j0 + 60 + i); } }
        const q0 = KS.QKEO.P[0]; nhom('dan', V3(q0[0], 0, q0[1]), [[3, 2, 'dung', 0.4], [-2, 3, 'dung', -0.3], [4, -2, 'dung', 1]], w, 0, 0, j0 + 80); } }
    // ---- HỒI 9: Bông Lau — bộ đội phục trên sườn, hoả lực từ trên cao, xung phong xuống đường; lính Pháp nấp sau xe chống trả
    /* VB47 V0.2 (anh Thắng 06/12): bị tập kích, lính Pháp không ngồi yên trên xe — lần lượt nhảy khỏi thùng / ghế (0,5 s), chạy tán loạn (3,3 m/s, clip chạy)
       ra phía xa chỗ phục kích, mỗi người một hướng, 4–14 m, rồi quỳ / nằm bắn trả về phía phục kích. Trước lúc nhảy: ngồi, đứng trên xe như nguoiXe. */
    const tanLoan = (L, tNhay, w, j0, dich) => L.forEach((X, k) => { const v = xeLuc(X, w); if (!v || !ganMay(v.p.x, v.p.z, 700)) return;
      if (X.o && !X.xep) { X.xep = 1; if (X.ma === 'gmc_cckw') X.o.add(new THREE.Mesh(HOM_GMC, VT.vc)); }
      const tk = tNhay + k * 0.55, fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), px = Math.cos(v.yaw), pz = -Math.sin(v.yaw), sd = ((v.p.x - dich.x) * px + (v.p.z - dich.z) * pz) >= 0 ? 1 : -1;
      (CHO_XE[X.ma] || []).forEach(([lx, ly, lz, clip, dy], i) => { const id_ = j0 + k * 8 + i, t0 = tk + i * 0.32, ngoi = V3(lx, ly, lz).applyQuaternion(v.q).add(v.p);
        if (w < t0) { dongDat('my', clip, w, ph(i + k), ngoi.x, ngoi.y, ngoi.z, v.yaw + dy, 1, id_); return; }
        const ra = 1.7 + Math.abs(lx), g0 = V3(v.p.x + px * sd * ra + fx * lz, 0, v.p.z + pz * sd * ra + fz * lz); g0.y = hG(g0.x, g0.z);
        const u = (w - t0) / 0.5;
        if (u < 1) { const q = ngoi.clone().lerp(g0, u); q.y += Math.sin(Math.PI * u) * 0.5; dd('my', '!chay', w, ph(i + k), q.x, q.y, q.z, Math.atan2(px * sd, pz * sd), 1, id_); return; }
        const a = Math.atan2(px * sd, pz * sd) + (bam(i, k, 3) - 0.5) * 1.5, Dm = 4 + bam(i, k, 4) * 10, d = Math.min((w - t0 - 0.5) * TOC_CHAY, Dm), q = V3(g0.x + Math.sin(a) * d, 0, g0.z + Math.cos(a) * d); q.y = hG(q.x, q.z);
        if (d < Dm) dd('my', '!chay', w, ph(i + k), q.x, q.y, q.z, a, 1, id_);
        else dd('my', (i + k) % 3 === 0 ? '!nam' : (i + k) % 3 === 1 ? '!ban' : '!quy', w, ph(i + k), q.x, q.y, q.z, huongTo(q, dich), 1, id_); }); });
    if (id === 'C09') { const tDanh = ST('C09-08').t0, tXP = ST('C09-10').t0, danh = w > tDanh - 0.5; { const c = BL.cum.reduce((m, p) => m.add(p), V3(0, 0, 0)).multiplyScalar(1 / BL.cum.length); tanLoan(XP.bl.filter((_, i) => i !== 0 || w < ST('C09-09').t0 + 0.4), ST('C09-09').t0 + 0.8, w, 4900, c); }
      BL.cum.forEach((p, k) => nhom('qgp', p, [[0, 0, danh ? '!ban' : '!quy', huongTo(p, diemS(Q4, sBL - 160 + k * 30))], [1.4, 0.6, danh ? '!quy' : '!quy', huongTo(p, diemS(Q4, sBL))], [-1.3, 0.7, danh ? '!ban' : 'dung', huongTo(p, diemS(Q4, sBL))], [0.4, -1.6, danh ? '!nap' : '!quy', huongTo(p, diemS(Q4, sBL))]], w, 0, 0, 9200 + k * 4));
      if (sh.startsWith('C09-04')) { const p = BL.cum[2]; dd('qgp', 'dung', w, 0.1, p.x - 1.8, hG(p.x - 1.8, p.z + 1), p.z + 1, huongTo(p, diemS(Q4, sBL)), 1, 9190); }
      if (w > tXP) BL.cum.slice(1, 4).forEach((p, g) => { const q = ben(Q4, sBL - 100 + g * 50, BL.sd * 9); xungPhong('qgp', p.clone().lerp(q, 0.1), q, tXP + g * 1.3, w, 8, 9300 + g * 8, diemS(Q4, sBL - 100 + g * 50), 16); }); }
    // ---- HỒI 11: lính Pháp rút trên Đường số 3, du kích đánh chặn từ sườn; Đèo Giàng; cáng thương; bộ đội về căn cứ
    if (id === 'C11') { const tDG = ST('C11-10').t0; { const c = D3.cum.reduce((m, p) => m.add(p), V3(0, 0, 0)).multiplyScalar(1 / D3.cum.length); tanLoan(XP.dg.filter((_, i) => i || w < tDG + 1), tDG + 1.2, w, 4950, c); }
      if (w < tDG - 6) { const s0 = sDG + 300 - (w - T0) * TOC_DI; theoQn('my', Q3, s0, 26, 3, 'di', w, 9500, 1.3); TPH.ct = diemS(Q3, s0); }
      const danh = w > ST('C11-04').t0 - 1; D3.cum.forEach((p, k) => nhom(k % 2 ? 'dan' : 'qgp', p, [[0, 0, danh && k % 2 === 0 ? '!ban' : '!quy', huongTo(p, diemS(Q3, sDG))], [1.4, 0.6, danh ? '!quy' : 'dung', huongTo(p, diemS(Q3, sDG))]], w, 0, 0, 9550 + k * 2));
    }
  });

  // ================================================================== CẬP NHẬT MỖI KHUNG
  KS.cap = (t, dt) => { try {
    const w = TW(t), scn = sceneAt(t), shot = shotAt(t), cp = camera.position; nDen = 0; for (const l of DEN) l.intensity = 0;
    for (const V of VUNG) { const d = Math.hypot(cp.x - V.cx, cp.z - V.cz), gan = d < 9000 + V.R; V.mesh.visible = gan; V.meshXa.visible = !gan; }
    for (const Q of [LDH, LKL]) if (Q.mat) Q.mat.visible = Math.hypot(cp.x - Q.P[0][0], cp.z - Q.P[0][1]) < 30000;
    xeCap(w); RUNG.cap(t); NHA.cap(); BAOP.cap();
    tiaCap(w); noVe(w, cp);
    { const cao_ = cp.y - hG(cp.x, cp.z); for (const x of MT) { const on = appMode !== 'explore' && t >= x.t0 && t < x.t1 && cao_ > x.cao; muiTenLienDat(x.m, on, on ? sstep(x.t0, x.t0 + 2.2, t) : 0); } }
    /* máy bay trúng đạn: khói đen kéo dài, lửa ở cánh; chỗ rơi: lửa, cột khói */
    if (w > RB.T() && w < RB.tR && RB.X.o && RB.X.o.visible) { const p = RB.X.o.position; for (let j = 0; j < 8; j++) { const u = j / 8, q = RB.p(w - u * 2.5); dom(false, 0x2a2622, q.x + 4, q.y + u * 6, q.z, 4 + u * 14, 0.6 * (1 - u)); } dom(true, 0xff8a3a, p.x + 4, p.y, p.z, 3.5, 0.9); }
    if (w > RB.tR && w < RB.tR + 90 && cp.distanceTo(RB.cho) < 9000) { const c = RB.cho, a = w - RB.tR; if (a < 1.5) { dom(true, 0xffb060, c.x, c.y + 6, c.z, 30 + a * 40, 0.95 * (1 - a / 1.5)); denNo(c.clone().add(V3(0, 8, 0)), 90, 1.4); }
      for (let j = 0; j < 6; j++) { const u = (w * 0.12 + j / 6) % 1; dom(false, 0x2b2824, c.x + u * 40, c.y + 10 + u * 160, c.z - u * 20, 14 + u * 50, 0.5 * (1 - u)); if (j < 2) dom(true, 0xff7a2a, c.x, c.y + 3 + u * 5, c.z, 8 - u * 5, 0.7 * (1 - u)); } }
    /* khói thuốc súng phủ mặt sông sau loạt pháo (Hồi 8, 10) */
    for (const [Q, s0, hoi] of [[LDH, sDH, 'C08'], [LKL, sKL, 'C10']]) if (scn.id === hoi && w > ST(hoi === 'C08' ? 'C08-05' : 'C10-05').t0 - 2) { for (let j = 0; j < 6; j++) { const u = (w * 0.05 + j / 6) % 1, q = diemS(Q, s0 + 300 - j * 90); dom(false, 0xb8b2a6, q.x + u * 60, Q.wyS(s0) + 4 + u * 30, q.z - u * 30, 30 + u * 70, 0.32 * (1 - u)); } }
    coBay(t); ovCap(t, shot); domXong();
  } catch (e) { if (!KS.loi) { KS.loi = 1; console.error('dàn cảnh Việt Bắc 1947', e); } } };

  const vongQuanh = (c, r, n, dy = 0.9) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.28; const x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r; return V3(x, hG(x, z) + dy, z); });
  /* vệt đạn: ta xanh lục, Pháp đỏ cam */
  { const pt = (p, dy = 1.1) => V3(p.x, hG(p.x, p.z) + dy, p.z);
    const bkTa = BK.cum.map((p) => pt(p)), bkDich = vongQuanh(BK.tap, 30, 8); TIA.nguon.push((w) => (w > ST('C04-08').t0 && w < ST('C04-05').t0 ? [bkTa, bkDich, 0.6] : null));
    TIA.nguon.push((w) => { if (!(w > RB.T() - 6 && w < RB.T() + 2.5)) return null; const p = RB.p(w); return [RB.sung.filter((X) => X.o).map((X) => X.o.position.clone().add(V3(0, 1.3, 0))), [p, p.clone().add(V3(10, 0, 4)), p.clone().add(V3(-12, 3, -6))], 1]; });
    const d3 = D3.cum.map((p) => pt(p)), d3d = (w) => [0, 1, 2, 3].map((k) => pt(ben(Q3, sDG - 100 - k * 20, -D3.sd * 3)));
    TIA.nguon.push((w) => (w > ST('C07-09').t0 && w < H('C07').t1 ? [d3, d3d(w), 0.65] : null));
    TIA.nguon.push((w) => (w > ST('C11-04').t0 && w < H('C11').t1 && (w < ST('C11-05').t0) ? [d3, d3d(w), 0.65] : null));
    const bl = BL.cum.map((p) => pt(p)), bld = [0, 1, 2, 3, 4].map((k) => pt(ben(Q4, sBL - 130 + k * 30, -BL.sd * 4)));
    TIA.nguon.push((w) => (w > ST('C09-08').t0 && w < H('C09').t1 - 3 ? [bl, bld, ST('C09-11').t0 < w ? 0.55 : 0.85] : null));
    for (const [Q, s0, hoi, L] of [[LDH, sDH, 'C08', TAU.dh], [LKL, sKL, 'C10', TAU.kl]]) { const ta = [pt(bo(Q, s0 + 260, 128)), pt(bo(Q, s0 + 230, 125)), pt(bo(Q, s0 + 290, 130))];
      TIA.nguon.push((w) => { if (!(trong(w, hoi) && w > ST(hoi === 'C08' ? 'C08-10' : 'C10-05').t0)) return null; const tau = L.filter((X) => X.o && X.o.visible).map((X) => X.o.position.clone().add(V3(0, 2, 0))); return tau.length ? [ta, tau, w > ST(hoi === 'C08' ? 'C08-12' : 'C10-09').t0 ? 0.55 : 0.9] : null; }); } }
  /* tàu Pháp bắn trả (pháo boong) — đạn rơi quanh bờ */
  for (const [L, Q, s0, hoi, t0f] of [[TAU.dh, LDH, sDH, 'C08', () => ST('C08-12').t0], [TAU.kl, LKL, sKL, 'C10', () => ST('C10-09').t0]]) { const W = []; for (let w = t0f(); w < H(hoi).t1 - 2; w += 3.1) W.push(w); [L[0], L[2]].forEach((X, k) => { if (!X) return; lichBan(X, W.map((b) => b + k * 1.4), (b) => { const p = bo(Q, s0 + (bam(b, k, 1) - 0.5) * 400, 120 + bam(b, k, 2) * 160); return p; }); }); }
  /* bộ đội tập kích (Đường số 3), lựu đạn, mìn đầu xe (Bông Lau, Đèo Giàng) */
  for (let k = 0; k < 10; k++) { const s = sDG - 100 - (k % 5) * 16, q = ben(Q3, s, -D3.sd * 3 + (bam(k, 7, 1) - 0.5) * 10); q.y = hG(q.x, q.z); no(ST('C07-09').t0 + 0.6 + k * 1.3, q, 6); }
  const datD = (Q, s) => { const q = ben(Q, s, 0); q.y = hG(q.x, q.z); return q; };
  no(ST('C09-09').t0 + 0.4, datD(Q4, sBL - 160), 14); no(ST('C09-05').t0 + 0.6, datD(Q4, sBL + 20), 12);
  for (let k = 0; k < 12; k++) { const s = sBL - 150 + (k % 6) * 30, q = ben(Q4, s, (bam(k, 9, 1) - 0.5) * 14); q.y = hG(q.x, q.z); no(ST('C09-08').t0 + 0.8 + k * 1.6, q, 6); }
  no(ST('C11-10').t0 + 1, datD(Q3, sDG - 120), 14);
  for (let k = 0; k < 8; k++) { const s = sDG - 90 + (k % 4) * 30, q = ben(Q3, s, (bam(k, 11, 1) - 0.5) * 14); q.y = hG(q.x, q.z); no(ST('C11-10').t0 + 2 + k * 1.4, q, 6); }
  for (let k = 0; k < 8; k++) { const q = BK.tap.clone().add(V3((bam(k, 4, 1) - 0.5) * 60, 0, (bam(k, 4, 2) - 0.5) * 60)); q.y = hG(q.x, q.z); no(ST('C04-08').t0 + 1 + k * 1.7, q, 4); }

  // ================================================================== MŨI TÊN (trắng, hướng MINH HOẠ, một khối liền) — cỡ theo nền 184 km
  { const CAO = 1500, RR = 600, BC = 700, mtTB = (id, L, cao = CAO, r = RR, d = 0.3) => { const a = ST(id); if (a.t0 > 1e8) return; L.forEach((pts, i) => mtDat(pts, a.t0 + d + i * 0.35, a.t1, cao, r, BC)); };
    const ll_ = (L) => L.map(([la, lo]) => ll(la, lo));
    const DU_ = ll_([[21.60, 106.12], [21.90, 106.00], [22.14, 105.84]]), RC4_ = ll_([[22.26, 106.48], [22.43, 106.43], [22.66, 106.26], [22.55, 106.05], [22.30, 105.92], [22.20, 105.86]]),
      LO_ = ll_([[21.58, 105.24], [21.64, 105.19], [21.82, 105.22], [21.90, 105.19], [22.14, 105.27], [22.16, 105.55]]);
    mtTB('C01-11', [DU_, RC4_, LO_]); mtTB('C02-01', [RC4_, LO_]); mtTB('C02-08', [DU_, RC4_, LO_]); mtTB('C03-01', [DU_, RC4_, LO_]); mtTB('C03-09', [DU_, RC4_, LO_]); mtTB('C03-06', [RC4_.slice(0, 4), LO_.slice(0, 4)]);
    mtTB('C05-07', [RC4_, LO_]); mtTB('C05-06', [RC4_, LO_, DU_]);
    const TA = (L) => ll_(L); mtTB('C06-01', [TA([[21.80, 105.40], [21.70, 105.22]]), TA([[22.10, 106.20], [22.32, 106.42]]), TA([[22.00, 105.60], [22.20, 105.86]])], 1400, 500); mtTB('C06-08', [TA([[21.80, 105.40], [21.70, 105.22]]), TA([[22.10, 106.20], [22.32, 106.42]]), TA([[22.00, 105.60], [22.20, 105.86]])], 1400, 500);
    mtTB('C11-01', [ll_([[22.15, 105.84], [22.40, 106.00], [22.66, 106.26], [22.43, 106.43]]), ll_([[22.16, 105.55], [22.14, 105.27], [21.90, 105.19], [21.64, 105.19]]), ll_([[22.20, 105.88], [21.95, 105.80], [21.70, 105.90]])]);
    mtTB('C11-06', [ll_([[22.15, 105.84], [22.40, 106.00], [22.66, 106.26], [22.43, 106.43]]), ll_([[22.16, 105.55], [22.14, 105.27], [21.90, 105.19], [21.64, 105.19]]), ll_([[22.20, 105.88], [21.95, 105.80], [21.70, 105.90]])]);
    mtTB('C11-12', [ll_([[22.16, 105.55], [22.14, 105.27], [21.90, 105.19], [21.64, 105.19]]), ll_([[22.20, 105.88], [21.95, 105.80], [21.70, 105.90]])]);
    mtTB('C09-06', [[xyz(BL.cum[2]), xyz(ben(Q4, sBL - 60, BL.sd * 10))]], 140, 40, 0.3);
    mtTB('C08-05', PDH.map((X) => [xyz(X.c), xyz(diemS(LDH, sDH + 40))]), 120, 35);
    mtTB('C10-05', PKL.map((X) => [xyz(X.c), xyz(diemS(LKL, sKL + 40))]), 120, 35); }

  // ================================================================== LỚP PHỦ CHỮ (tựa đề, thẻ số liệu — theo tổng kết phía Việt Nam)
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
  const tdMo = the('td', '<b>VIỆT BẮC THU – ĐÔNG 1947</b><i>Mồ chôn giặc Pháp · Không gian lịch sử · Học Lịch Sử</i>'), tdKet = the('td', '<b>CHIẾN DỊCH VIỆT BẮC THU – ĐÔNG 1947</b><i>Bắc Kạn · sông Lô · Đường số 4 · Đường số 3 — 7/10 – 20/12/1947</i>');
  const tk = the('tk', '<h4>Chiến dịch Việt Bắc 7/10 – 20/12/1947 · theo tổng kết phía Việt Nam</h4><p>Loại khỏi vòng chiến đấu <b>hơn 7.200</b> quân đối phương</p><p>Bắn rơi <b>18</b> máy bay, bắn chìm, bắn cháy <b>54</b> tàu, ca nô</p><p>Phá huỷ <b>255</b> xe quân sự</p><small>Cơ quan đầu não kháng chiến được bảo toàn; chiến lược "đánh nhanh, thắng nhanh" của Pháp thất bại. Nguồn: sources.json (S01, S07).</small>');
  const ovCap = (t, shot) => { const f = appMode === 'film', g = shot.goc || shot.id;
    tdMo.classList.toggle('on', f && t > 5.0 && t < M('C01', 2) - 0.3); tdKet.classList.toggle('on', f && sceneAt(t).id === 'C12' && t > M('C12', 8) - 0.3 && t < H('C12').t1 - 0.5);
    tk.classList.toggle('on', f && sceneAt(t).id === 'C12' && t > ST('C12-05').t0 && t < ST('C12-08').t0 + 1); };

  // ================================================================== GHIM tên khí tài, địa danh, tướng lĩnh hai bên
  GHIM_SAU.push(() => { const gx = (ten, get, dy, xa, cls = 'hero ly') => { const L = addLabel(ten, 0, 0, cls, { grp: 'hero', maxDist: xa }); L.dyn = () => { try { return get(); } catch (e) { return null; } }; L.dy = dy; return L; };
    const kt = (L, ten, dich = false, xa = 1500) => gx(ten, () => { const X = L.find((X) => X.o && X.o.visible); return X ? X.o.position : null; }, 5, xa, dich ? 'hero ly dich' : 'hero ly');
    kt(DU.PL, 'Máy bay vận tải Pháp chở lính dù (mẫu C-47 MINH HOẠ; năm 1947 chủ yếu là Ju 52 / AAC.1)', true, 4000); kt([RB.X], 'Máy bay Pháp trúng đạn, rơi ở Cao Bằng 9/10/1947 (MINH HOẠ)', true, 4000);
    kt(RB.sung, 'Súng máy phòng không 12,7 mm — quân ta (loại súng MINH HOẠ)', false, 900);
    kt([TAU.dh[0], TAU.dh[2]], 'Tàu chiến Pháp ngược sông Lô (MINH HOẠ hình dáng)', true, 2500); kt([TAU.kl[0], TAU.kl[2]], 'Tàu chiến Pháp (MINH HOẠ hình dáng)', true, 2500);
    kt([...TAU.dh.slice(1), ...TAU.kl.slice(1)].filter((X) => X.ma === 'lcvp'), 'Ca nô đổ bộ LCVP', true, 1200);
    kt([...PDH, ...PKL], 'Sơn pháo 75 mm — trận địa ven sông (MINH HOẠ chỗ đặt)', false, 1600); kt(XP.bl, 'Đoàn xe GMC, Jeep quân Pháp', true, 1600); kt(XP.dg, 'Đoàn xe Pháp rút qua Đèo Giàng', true, 1600);
    for (const L of [gx('Sở chỉ huy — ATK Định Hóa (MINH HOẠ vị trí)', () => P.atk, 6, 3000), gx('Bãi nhảy dù Bắc Kạn (MINH HOẠ)', () => P.baiDu, 10, 4000), gx('Đồi súng phòng không (ước lượng)', () => P.caoXa, 8, 3000),
      gx('Đồn Pháp ở Cao Bằng (bố trí MINH HOẠ)', () => DON.c, 10, 3000), gx('Bốt Pháp trên Đường số 3 (MINH HOẠ)', () => D3.bot, 8, 2000), gx('Cầu bị phá (MINH HOẠ)', () => D3.cau, 6, 1500)]) L.show = () => appMode !== 'film' || /Đại toàn|Toàn/.test(shotAt(T).size || '');
    { const c = P.atk, HOP = new Set(['C01', 'C02', 'C03', 'C05', 'C06', 'C11']);
      for (const [dx, dz, ten] of [[-1.7, 0.3, 'Võ Nguyên Giáp — Tổng Chỉ huy Quân đội quốc gia (MINH HOẠ hình dáng)'], [1.8, 0.4, 'Hoàng Văn Thái — Tổng Tham mưu trưởng']]) {
        const L = gx(ten, () => V3(c.x + dx, hG(c.x + dx, c.z + dz) + 1.9, c.z + dz), 0.3, 260, dx < 0 ? 'hero ly ten-tuong' : 'hero ly'); L.show = () => HOP.has(sceneAt(T).id); } }
    { const c = BP.c, HOP = new Set(['C01', 'C02', 'C05']);
      for (const [dx, dz, ten] of [[-1.6, 0.2, 'Tướng Valluy — Tổng chỉ huy quân Pháp ở Đông Dương (MINH HOẠ hình dáng, vị trí)'], [1.6, 0.3, 'Tướng Salan — chỉ huy cuộc hành binh Léa (MINH HOẠ hình dáng, vị trí)']]) {
        const L = gx(ten, () => V3(c.x + dx, hG(c.x + dx, c.z + dz) + 2.1, c.z + dz), 0.3, 260, 'hero ly dich'); L.show = () => HOP.has(sceneAt(T).id); } }
    { const L = gx('Lính dù Pháp hành quân vào thị xã Bắc Kạn', () => (TPH.ct ? V3(TPH.ct.x, hG(TPH.ct.x, TPH.ct.z) + 2.3, TPH.ct.z) : null), 0.3, 900, 'hero ly dich'); L.show = () => !!TPH.ct; }
    const NHO = new Set(['bkRung', 'baiDu', 'caoXa', 'atk']);
    for (const [k, A] of anchors) if (A.label) { A.label.maxDist = NHO.has(k) ? 9000 : 9e5; A.label.show = () => appMode !== 'film' || /Đại toàn|Toàn/.test(shotAt(T).size || ''); } });
  // ================================================================== BẦU TRỜI theo hồi (đầu thu – đông vùng núi Việt Bắc — MINH HOẠ)
  Object.assign(SKY, {
    'Thu sáng': { top: '#5486c0', hor: '#c8d4dc', low: '#a4a48c', ground: '#5e6448', fog: 0.000022, el: 36, az: 115, sun: '#fff2dc', si: 1.85, hs: '#c0ccd8', hg: '#4c5238', hi: 0.95, cover: 0.3, cc: '#ffffff', cs: '#a8a8a8', exp: 0.86, size: 180, glow: 0.2 },
    'Thu trưa': { top: '#4c82c2', hor: '#ccd8e0', low: '#aca890', ground: '#5e6448', fog: 0.00002, el: 58, az: 170, sun: '#fffaf0', si: 2.0, hs: '#c4d0dc', hg: '#4c5238', hi: 1.0, cover: 0.28, cc: '#ffffff', cs: '#a8a8a8', exp: 0.86, size: 170, glow: 0.18 },
    'Sương sớm': { top: '#8a9cb0', hor: '#d4d6d0', low: '#b4b4a6', ground: '#5c6250', fog: 0.00006, el: 12, az: 100, sun: '#ffe6c4', si: 1.3, hs: '#c8ccd0', hg: '#505646', hi: 1.0, cover: 0.7, cc: '#f0f0ec', cs: '#b0b0aa', exp: 0.95, size: 520, glow: 0.7 },
    'Chiều thu': { top: '#4a78b4', hor: '#e2c8a0', low: '#a8947a', ground: '#565a40', fog: 0.000025, el: 20, az: 245, sun: '#ffd8a0', si: 1.7, hs: '#b8c0cc', hg: '#4e4c38', hi: 0.9, cover: 0.35, cc: '#fff0dc', cs: '#9a948c', exp: 0.92, size: 420, glow: 0.6 },
    'Khói súng': { top: '#7c8088', hor: '#c8bca4', low: '#9c8c74', ground: '#5c5040', fog: 0.00004, el: 24, az: 120, sun: '#ffe0b4', si: 1.5, hs: '#b4b0a8', hg: '#4c4234', hi: 0.95, cover: 0.65, cc: '#d8ccb8', cs: '#8a8070', exp: 0.96, size: 500, glow: 0.55 },
  });
  for (const k of ['Đêm', 'Rạng đông', 'Hoàng hôn']) if (SKY[k]) SKY[k].fog = Math.min(SKY[k].fog, 0.00003);   /* sa bàn rộng 54 km: sương mỏng hơn Bình Giã */
  SKYKEYS.length = 0;
  SKYKEYS.push([0, 'Sương sớm', 0.01], [M('C01', 3), 'Thu sáng', 5], [H('C02').t0, 'Thu trưa', 0.01], [H('C03').t0, 'Rạng đông', 0.01], [M('C03', 2), 'Sương sớm', 3], [M('C03', 4), 'Thu sáng', 4],
    [H('C04').t0, 'Thu sáng', 0.01], [M('C04', 5), 'Khói súng', 4], [H('C05').t0, 'Thu trưa', 0.01], [H('C06').t0, 'Thu sáng', 0.01], [H('C07').t0, 'Sương sớm', 0.01], [M('C07', 3), 'Thu sáng', 4], [M('C07', 6), 'Khói súng', 4],
    [H('C08').t0, 'Thu sáng', 0.01], [M('C08', 4), 'Khói súng', 5], [H('C09').t0, 'Thu trưa', 0.01], [M('C09', 3), 'Khói súng', 5], [H('C10').t0, 'Sương sớm', 0.01], [M('C10', 3), 'Khói súng', 5],
    [H('C11').t0, 'Thu trưa', 0.01], [M('C11', 7), 'Chiều thu', 4], [H('C12').t0, 'Sương sớm', 0.01], [M('C12', 1), 'Thu sáng', 6], [M('C12', 8), 'Chiều thu', 6]);
  SKYKEYS.sort((a, b) => a[0] - b[0]);
  KS.dem = (t) => { let k = SKYKEYS[0]; for (const x of SKYKEYS) if (t >= x[0]) k = x; return k[1] === 'Đêm'; };

  // ================================================================== MÁY QUAY — mỗi cú có chủ thể; máy cao, trôi chậm (không giật); cú 'Cxx-yy.k' lấy kho trung – cận của hồi
  const C = {};
  const quanh = (c, r, h, a0, a1, fov = 42, h1) => (u) => { const [p, l, f] = orbit(c, r, h, a0, a1, fov, h1)(u); return [tren(p, 3), l, f]; };
  const vat = (lay, lx, ly, lz, tx, ty, tz, fov = 40, l2) => (u, t) => { const o = typeof lay === 'function' ? lay(t) : lay; const O = o && o.o !== undefined ? o.o : o; if (!O || !(O.visible || O.userData.xa)) return null; const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, O.rotation.y, 0));
    const off = l2 ? V3(lerp(lx, l2[0], ease(u)), lerp(ly, l2[1], ease(u)), lerp(lz, l2[2], ease(u))) : V3(lx, ly, lz); const p = off.applyQuaternion(q).add(O.position); const g = V3(tx, ty, tz).applyQuaternion(q).add(O.position); return [tren(p, 0.6), g, fov]; };
  const cao = (p, dy) => p.clone().setY(Math.max(hG(p.x, p.z), tideNow) + dy);
  const nhin = (A, B_, fov = 46, dyB = 1.4) => (u) => [A, B_.clone().setY(hG(B_.x, B_.z) + dyB), fov];
  /* máy đặt cách điểm c một khoảng d theo hướng a (độ cao h trên đất), nhìn vào c; trôi nhẹ theo u */
  const tuGoc = (c, a, d, h, fov = 46, dy = 1.4, troi = 0.18) => (u) => { const aa = a + u * troi; return [cao(V3(c.x + Math.sin(aa) * d, 0, c.z + Math.cos(aa) * d), h), V3(c.x, hG(c.x, c.z) + dy, c.z), fov]; };
  /* cận khí tài (V0.2, anh Thắng 04/12: không lặp cảnh, đổi góc): 0 thấp sườn trái thấy người lái, 1 trước chéo, 2 bám đuôi cao nhìn vào thùng, 3 trên cao trung,
     4 thấp sườn phải lướt qua bánh, 5 nhìn xuống thùng / lính ngồi, 6 đón đầu thấp, 7 ống dài ngang đoàn xe */
  const canXe = (lay, k) => { const kk = [[4.2, 1.4, 3.2, 0, 1.5, -0.8, 44, [4.0, 1.5, 0.8]], [3.0, 2.6, 9.0, 0, 1.4, 0, 46, [2.2, 2.4, 7.5]], [1.0, 3.9, -9, 0, 1.3, -1.5, 46, [0.8, 3.6, -7.2]],
    [10, 9, 6, 0, 1.2, -1, 46, [11, 9.5, -3]], [-4.6, 0.9, -1.2, 0, 1.3, 0.8, 42, [-4.8, 1.0, 2.2]], [0.6, 5.6, -2.6, 0, 1.0, -1.2, 50, [0.4, 5.0, -0.6]],
    [0.8, 1.2, 14, 0, 1.6, 0, 40, [0.6, 1.3, 11]], [26, 5, 4, 0, 1.2, -8, 30, [26, 5, -4]]][k % 8]; return vat(lay, ...kk.slice(0, 6), kk[6], kk[7]); };
  /* cận khẩu sơn pháo: nòng, khoá nòng, kíp pháo */
  const canPhao = (X, k) => { const kk = [[2.6, 1.3, 2.8, 0, 1.0, 1.2, 42, [2.2, 1.2, 1.8]], [-2.4, 1.6, -3.2, 0, 1.1, 0.4, 46, [-1.8, 1.5, -2.4]], [3.5, 2.2, -2.5, 0, 0.9, 3, 46, [3.8, 2.4, -1.0]]][k % 3]; return vat(() => X, ...kk.slice(0, 6), kk[6], kk[7]); };
  /* máy bám hàng quân trên đường Q (đi bên sườn, ngang tầm người) */
  const theoHang = (Q, sF, lui, ngang, h, truoc = 6, fov = 48, nguoc = false) => (u, t) => { const s = sF(TW(t)); if (s === null) return null; const s2 = nguoc ? s + lui : Math.max(0, s - lui), q = diemS(Q, s2), y = huongS(Q, s2) + (nguoc ? Math.PI : 0), f = V3(Math.sin(y), 0, Math.cos(y)), sd = V3(f.z, 0, -f.x);
    return [cao(V3(q.x + sd.x * ngang + f.x * truoc, 0, q.z + sd.z * ngang + f.z * truoc), h), V3(q.x - f.x * 4, hG(q.x, q.z) + 1.4, q.z - f.z * 4), fov]; };
  /* máy qua vai người lính (người ở tiền cảnh, mục tiêu ở hậu cảnh) */
  /* V0.2: r > 0 — nhóm đứng vòng bán kính r quanh p: máy ở sau người ở mép vòng phía mục tiêu; ngắm không ngửa quá ~8° (mục tiêu trên đồi cao không kéo khung hình lên trời) */
  const quaVai = (p, dich, lui = 2.4, h = 1.6, fov = 50, r = 0) => (u) => { const d = typeof dich === 'function' ? dich() : dich, v = V3(d.x - p.x, 0, d.z - p.z).normalize(), y0 = hG(p.x + v.x * r, p.z + v.z * r);
    const cx = p.x + v.x * (r - lui) + v.z * 0.8, cz = p.z + v.z * (r - lui) - v.x * 0.8, cy = Math.max(y0 + h, hG(cx, cz) + 0.6), dn = Math.hypot(d.x - cx, d.z - cz); return [V3(cx, cy, cz), V3(d.x, Math.min(hG(d.x, d.z) + 2, cy + dn * 0.14), d.z), fov]; };
  /* máy bám mũi xung phong (cùng công thức xungPhong ở dàn cảnh): sau – sườn đội hình, nhìn về mục tiêu */
  const bamXung = (A, B_, w0, lui = 9, ngang = 5, h = 2.2, fov = 46) => (u, t) => { const w = TW(t), L = Math.hypot(B_.x - A.x, B_.z - A.z) || 1, k = clamp((w - w0 - 0.6) * TOC_CHAY / L, 0, 1), dx = (B_.x - A.x) / L, dz = (B_.z - A.z) / L, cx = A.x + (B_.x - A.x) * k, cz = A.z + (B_.z - A.z) * k;
    const px = cx - dx * lui + dz * ngang, pz = cz - dz * lui - dx * ngang, py = Math.max(hG(px, pz), hG(cx, cz)) + h, lx = cx + dx * 5, lz = cz + dz * 5; return [V3(px, py, pz), V3(lx, Math.min(hG(lx, lz) + 0.6, py - 0.4), lz), fov]; };   /* nhìn hơi chúc: đội hình ở giữa khung (thanh điều khiển che 1/4 dưới) */
  const ban = (c) => (u) => [V3(c.x + 0.45, c.y + 2.0, c.z + 1.35 - u * 0.3), V3(c.x, c.y + 0.9, c.z), 40];
  const banXa = (c) => (u) => [V3(c.x - 3.6, c.y + 2.0, c.z + 3.4 - u), c.clone().setY(c.y + 1), 44];
  const qpt = (Q, s) => { const q = diemS(Q, s); return V3(q.x, hG(q.x, q.z), q.z); };
  const mid = (a, b, k = 0.5) => a.clone().lerp(b, k);
  const goc = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
  const vaoNhom = (q, tu_, d, h, fov = 46) => tuGoc(q, goc(q, tu_), d, h, fov, 1.2, 0.12);
  const tu = (w0, f) => (u, t) => (TW(t) < w0() ? null : f(u, t));
  const O = V3(0, 0, 0);
  /* bay ngang qua địa hình: máy đi từ A tới B ở độ cao cố định (trên đỉnh cao nhất dọc đường + cao), nhìn về phía trước — mượt, không bám địa hình */
  const bayQua = (A, B_, cao, nhinXa = 1.2, fov = 50) => { let ym = -1e9; for (let k = 0; k <= 20; k++) { const p = A.clone().lerp(B_, k / 20); for (const [dx, dz] of [[0, 0], [400, 0], [-400, 0], [0, 400], [0, -400]]) ym = Math.max(ym, hG(p.x + dx, p.z + dz)); }
    return (u) => { const p = A.clone().lerp(B_, u); p.y = ym + cao; const l = A.clone().lerp(B_, u + nhinXa * 0.3 + 0.3); l.y = hG(l.x, l.z) + cao * 0.15; return [p, l, fov]; }; };
  const baiDuC = P.baiDu, bk = P.backan, atk = P.atk, cb = P.caoXa;
  const qL = (Q, s) => { const q = diemS(Q, s); return V3(q.x, Q.wyS(s), q.z); };
  const tauC = (L, i, k) => { const [a, b, c] = [[60, 40, 14], [-55, 34, 11], [32, -48, 18]][k % 3]; return theoTau(L, i, a, b, c, 46); };   /* máy tàu: đứng ngoài thân tàu, cao trên mặt nước (không đặt trong boong) */
  const theoTau = (L, i, lui, ngang, h, fov = 46) => (u, t) => { const X = L[i]; if (!X || !X.o || !X.o.visible || !X.r) return null; const p = X.o.position, y = X.r.yaw, f = V3(Math.sin(y), 0, Math.cos(y)), sd = V3(f.z, 0, -f.x);
    return [V3(p.x - f.x * lui + sd.x * ngang, Math.max(p.y + h, hG(p.x - f.x * lui + sd.x * ngang, p.z - f.z * lui + sd.z * ngang) + 2), p.z - f.z * lui + sd.z * ngang), p.clone().addScaledVector(f, 20).add(V3(0, 2, 0)), fov]; };
  /* VB47 V0.2 (anh Thắng 06/12: không cận mặt cả đoàn quân — người giống nhau, chi tiết không cao): máy trung, cao, bay vòng quanh đầu đoàn */
  const quanhDoan = (Q, sF, r, h, a0, a1, fov = 46) => (u, t) => { const s = sF(TW(t)); if (s === null) return null; const q = diemS(Q, Math.max(0, s - 12)), y = huongS(Q, Math.max(0, s - 12)), a = y + a0 + (a1 - a0) * u, c = V3(q.x, hG(q.x, q.z) + 1.2, q.z);
    return [cao(V3(q.x + Math.sin(a) * r, 0, q.z + Math.cos(a) * r), h), c, fov]; };
  const theoMB = (X, lx, ly, lz, tx, ty, tz, fov = 46, l2) => vat(() => (typeof X === 'function' ? X() : X), lx, ly, lz, tx, ty, tz, fov, l2);
  const mbNhin = () => DU.PL.find((X) => X.o && (X.o.visible || X.o.userData.xa)) || DU.PL[2];
  const duNhin = (w) => { let c = V3(0, 0, 0), n = 0; for (const L of DU.L) if (w > L.te + 2 && w < L.tl) { c.add(DU.o(L, w)); n++; } return n ? c.divideScalar(n) : null; };
  const nhinDu = (d, h, a) => (u, t) => { const w = TW(t), c = duNhin(w) || baiDuC.clone().setY(baiDuC.y + 60); const p = V3(c.x + Math.sin(a + u * 0.15) * d, 0, c.z + Math.cos(a + u * 0.15) * d); p.y = Math.max(hG(p.x, p.z) + 20, c.y + h); return [p, c, 46]; };
  // ---- Hồi 1: giữa mây núi Việt Bắc
  { const f = bayQua(LL(21.95, 105.55, 0), LL(22.10, 105.80, 0), 900, 1.2, 52); C['C01-01'] = (u, t) => f(clamp(t / 14, 0, 1)); }
  C['C01-07'] = theoHang(MON, (w) => Math.min(MON.L - 4, (w - H('C01').t0) * TOC_DI + 120), 26, 12, 9, 6, 46);
  C['C01-02'] = (u) => { const s = LDH.L * 0.2 + u * 400, q = qL(LDH, s), y = huongS(LDH, s); return [cao(q.clone().add(V3(Math.cos(y) * 300, 0, -Math.sin(y) * 300)), 260), qL(LDH, s + 900), 50]; };
  C['C01-08'] = quanh(bk, 9000, 3200, 0.4, 0.55, 46);
  C['C01-03'] = quanhDoan(MON, (w) => Math.min(MON.L - 8, (w - H('C01').t0) * TOC_DI + 260), 22, 9, 0.5, 1.0);
  C['C01-04'] = theoHang(MON, (w) => Math.min(MON.L - 4, (w - H('C01').t0) * TOC_DI + 120), 22, -12, 8, 6, 46);
  C['C01-09'] = quanh(atk, 7000, 3400, 1.0, 1.2, 46);
  C['C01-10'] = (u) => { const c = DON.c; return [cao(c.clone().add(V3(-60 + u * 10, 0, 55)), 16), c.clone().setY(c.y + 6), 46]; };
  C['C01-11'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 0.3, 0.38, 44);
  C['C01-05'] = ban(SCH.ban.position);
  C['C01-12'] = vaoNhom(BK.cum[0], BK.tap, 20, 4);
  C['C01-06'] = banXa(SCH.ban.position);
  // ---- Hồi 2: tham vọng kết thúc sớm
  C['C02-07'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 0.6, 0.68, 44);
  C['C02-01'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 0.8, 0.86, 44);
  C['C02-02'] = (u) => { const b = TAU.ben, y = huongTo(b, diemS(LDH, LDH.L - 160)), a = y + 2.2 - u * 0.4; return [cao(b.clone().add(V3(Math.sin(a) * 34, 0, Math.cos(a) * 34)), 12), b.clone().add(V3(Math.sin(y) * 12, 0, Math.cos(y) * 12)).setY(b.y), 46]; };   /* bến: trung trên cao thấy cả lính, cầu tàu, xuồng */
  C['C02-04'] = (u) => { const c = BP.c; return [cao(c.clone().add(V3(4.6 - u * 0.8, 0, 3.4)), 2.2), c.clone().setY(c.y + 1.0), 46]; };
  C['C02-05'] = theoTau(TAU.dh, 0, 120, 60, 40, 46);
  C['C02-03'] = canXe(() => XP.bl[2], 4);
  C['C02-08'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 1.0, 1.08, 44);
  C['C02-09'] = (u) => { const c = SCH.ban.position; return [V3(c.x + 7.8 - u * 1.2, c.y + 1.75, c.z - 6.4), V3(c.x, c.y + 1.1, c.z), 46]; };
  C['C02-06'] = theoHang(MON, (w) => Math.min(MON.L - 8, (w - H('C02').t0) * TOC_DI + 260), 26, 12, 7, 6, 46);
  C['C02-10'] = tuGoc(P.kho, 2.4, 40, 14, 46);
  C['C02-11'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 1.2, 1.3, 44);
  // ---- Hồi 3: hai gọng kìm, một mũi dù
  C['C03-07'] = (u) => [cao(baiDuC.clone().add(V3(-2400 + u * 300, 0, 2200)), 700), bk.clone().setY(bk.y + 40), 50];
  C['C03-01'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 1.5, 1.58, 44);
  C['C03-02'] = theoMB(mbNhin, 9, 4, 3, 0, 1.5, -2, 44);
  C['C03-03'] = (u, t) => { const X = mbNhin(); if (!X.o) return null; const p = X.o.position; return [cao(p.clone().add(V3(-DU.d.x * 400 + DU.d.z * 300, 0, -DU.d.z * 400 - DU.d.x * 300)), 200).setY(Math.max(p.y - 40, hG(p.x, p.z) + 60)), p, 44]; };
  C['C03-05'] = theoHang(Q4, (w) => sBL + 900 - (w - H('C03').t0) * 6 + 2 * 30, 30, 18, 12, -8, 46, true);
  C['C03-04'] = vat(() => TAU.dh[0], 16, 8, 20, 0, 2, 2, 46, [14, 7, 12]);
  C['C03-08'] = theoTau(TAU.dh, 2, 260, -140, 90, 46);
  C['C03-06'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 1.7, 1.76, 44);
  C['C03-09'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 1.82, 1.9, 44);
  C['C03-10'] = (u) => { const s = LKL.L * 0.3 + u * 300, q = qL(LKL, s), y = huongS(LKL, s); return [cao(q.clone().add(V3(Math.cos(y) * 260, 0, -Math.sin(y) * 260)), 220), qL(LKL, s + 700), 50]; };
  C['C03-11'] = ban(SCH.ban.position);
  // ---- Hồi 4: quân dù xuống Bắc Kạn
  C['C04-01'] = (u, t) => { const X = mbNhin(); if (!X.o) return null; const p = X.o.position; return [p.clone().add(V3(-DU.d.x * 140 + DU.d.z * 60, 25, -DU.d.z * 140 - DU.d.x * 60)), baiDuC.clone().setY(baiDuC.y + 20), 50]; };
  C['C04-02'] = (u, t) => { const w = TW(t), L = DU.L.find((L) => w > L.te + 3 && w < L.tl - 6) || DU.L[30]; const p = DU.o(L, w); return [p.clone().add(V3(9, -3, 9)), p.clone().add(V3(0, 4, 0)), 46]; };
  C['C04-03'] = nhinDu(420, 60, 2.0);
  C['C04-04'] = (u) => { const L = DU.L[3], g = DU.o(L, L.tl); g.y = hG(g.x, g.z); return [cao(g.clone().add(V3(-24 + u * 4, 0, 18)), 7), g.clone().setY(g.y + 1), 50]; };   /* lính dù vừa chạm đất, gấp dù quanh chỗ rơi */
  C['C04-07'] = theoHang(BK.vao, (w) => Math.min(BK.vao.L - 2, Math.max(0, w - ST('C04-07').t0 + 2) * TOC_DI + 96), 14, 9, 4, 5, 46);
  C['C04-08'] = quaVai(BK.cum[2], BK.tap, 2.4, 1.6, 48);
  C['C04-09'] = vaoNhom(BK.cum[3], BK.tap, 16, 3.5);
  C['C04-05'] = theoHang(BK.rut, (w) => Math.min(BK.rut.L - 4, Math.max(0, w - ST('C04-05').t0 + 2) * TOC_DI + 40), 20, -11, 8, 6, 46);
  C['C04-06'] = theoHang(BK.rut, (w) => Math.min(BK.rut.L - 2, Math.max(0, w - ST('C04-06').t0 + 2) * TOC_DI + 70), 20, 12, 8, 4, 46);
  C['C04-10'] = quanhDoan(BK.rut, (w) => Math.min(BK.rut.L - 2, Math.max(0, w - ST('C04-06').t0 + 2) * TOC_DI + 70), 22, 9, -0.6, -0.1);
  C['C04-11'] = theoHang(BK.rut, (w) => BK.rut.L * (0.3 + clamp((w - ST('C04-11').t0) * TOC_CHAY / 300, 0, 1) * 0.6), 18, 10, 7, 5, 46);
  // ---- Hồi 5: đòn đánh trúng bí mật
  C['C05-01'] = (u) => [cao(cb.clone().add(V3(-16 + u * 3, 0, 12)), 4), cb.clone().setY(cb.y + 1.2), 46];
  C['C05-02'] = canPhao(RB.sung[0], 0);
  C['C05-03'] = (u, t) => { const w = TW(t), p = RB.p(Math.min(w, RB.tR)); return [cao(cb.clone().add(V3(10, 0, 8)), 3), p, 40]; };
  C['C05-04'] = ban(BP.c);
  C['C05-05'] = (u) => { const c = SCH.ban.position; return [cao(c.clone().add(V3(-4.6, 0, 2.6 - u * 0.6)), 1.75), c.clone().setY(c.y + 1.3).add(V3(-1.2, 0, 0.2)), 44]; };
  C['C05-07'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 2.1, 2.18, 44);
  C['C05-06'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 2.25, 2.32, 44);
  C['C05-08'] = vaoNhom(D3.cum[2], diemS(Q3, sDG), 22, 5);
  C['C05-09'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 2.4, 2.5, 44);
  // ---- Hồi 6: thế trận phản công của toàn dân
  C['C06-07'] = (u) => { const c = SCH.ban.position; return [V3(c.x - 6.8 + u * 1.2, c.y + 1.85, c.z + 6), V3(c.x, c.y + 1.1, c.z), 46]; };
  C['C06-01'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 2.6, 2.66, 44);
  C['C06-08'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 2.7, 2.78, 44);
  C['C06-02'] = (u) => { const c = P.baiQuan, y = huongTo(c, atk) + 0.5 - u * 0.4; return [cao(c.clone().add(V3(Math.sin(y) * 24, 0, Math.cos(y) * 24)), 9), c.clone().setY(c.y + 1.0), 44]; };   /* trung trên cao, lia chậm (không cận mặt hàng quân giống nhau) */
  C['C06-03'] = theoHang(BK.rut, (w) => Math.min(BK.rut.L - 2, (w - H('C06').t0) * TOC_DI + 30), 20, 10, 7, 5, 46);
  C['C06-09'] = tuGoc(D3.cau, 0.9, 22, 6, 46);
  C['C06-04'] = quanhDoan(MON, (w) => Math.min(MON.L - 8, (w - H('C06').t0) * TOC_DI + 260), 20, 8, 2.2, 2.8);
  C['C06-05'] = tuGoc(P.quany, 3.4, 15, 3, 46);
  C['C06-10'] = theoTau(TAU.dh, 0, 160, 90, 60, 46);
  C['C06-11'] = theoHang(MON, (w) => Math.min(MON.L - 4, (w - H('C06').t0) * TOC_DI + 120), 22, -10, 8, 6, 46);
  C['C06-06'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 2.85, 2.9, 44);
  C['C06-12'] = (u) => { const b = bo(LKL, sKL, 90); return [cao(b.clone().add(V3(0, 0, 0)), 30), qL(LKL, sKL - 200 + u * 100), 46]; };
  // ---- Hồi 7: Đường số 3
  const sF7 = (w) => sDG - 130 + (Math.min(w, ST('C07-08').t0) - H('C07').t0) * TOC_DI;
  C['C07-01'] = (u) => { const s = sDG - 900 + u * 500, q = qpt(Q3, s), y = huongS(Q3, s); return [cao(q.clone().add(V3(Math.cos(y) * -180, 0, Math.sin(y) * 180)), 140), qpt(Q3, s + 500).add(V3(0, 10, 0)), 50]; };
  C['C07-02'] = (u) => { const c = D3.bot; return [cao(c.clone().add(V3(-12 + u * 2, 0, 9)), 3), c.clone().setY(c.y + 1.5), 46]; };
  C['C07-07'] = theoHang(Q3, sF7, 18, 10, 5, 4, 46);
  C['C07-03'] = (u, t) => { const p = D3.cum[4]; return [cao(p.clone().add(V3(14, 0, -10)), 4), p.clone().setY(p.y + 1), 46]; };
  C['C07-04'] = (u) => { const p = D3.cum[2]; return quaVai(V3(p.x + 2.4, p.y, p.z + 1.2), diemS(Q3, sDG - 200), 1.6, 1.7, 40)(u); };
  C['C07-05'] = (u) => { const q = qpt(Q3, sDG), p = ben(Q3, sDG, D3.sd * 140); return [cao(p, 60), q, 46]; };
  C['C07-08'] = theoHang(Q3, sF7, 22, -13, 10, 4, 46);
  C['C07-09'] = quaVai(D3.cum[1], () => diemS(Q3, sF7(H('C07').t1)), 2.4, 1.5, 48);
  C['C07-10'] = tuGoc(D3.cau, 2.6, 60, 22, 46);
  C['C07-11'] = quanh(mid(D3.bot, P.backan), 9000, 5200, 2.9, 3.0, 46);
  C['C07-06'] = quanh(P.backan, 30000, 22000, 3.0, 3.1, 44);
  // ---- Hồi 8: sông Lô — Đoan Hùng
  C['C08-01'] = bayQua(qL(LDH, 200), qL(LDH, Math.min(LDH.L - 100, sDH + 400)), 380, 1.0, 50);
  C['C08-02'] = vat(() => TAU.dh[0], 7, 9, 26, 0, 2.5, 2, 44, [5, 8, 20]);
  C['C08-07'] = theoTau(TAU.dh, 1, 150, -70, 40, 46);
  C['C08-08'] = quanh(P.doanHung, 3200, 1300, 0.6, 0.72, 46);
  C['C08-03'] = canPhao(PDH[1], 0);
  C['C08-04'] = canPhao(PDH[0], 1);
  C['C08-09'] = quanh(P.doanHung, 1500, 420, 1.0, 1.15, 46);
  C['C08-05'] = (u) => { const c = PDH[1].c, l = qL(LDH, sDH + 60); return [cao(c.clone().add(V3((c.x - l.x) * 0.08, 0, (c.z - l.z) * 0.08)), 5), l, 46]; };
  C['C08-10'] = (u) => { const b = bo(LDH, sDH + 260, 150); return [cao(b, 24 - u * 3), qL(LDH, sDH + 190), 48]; };
  C['C08-11'] = theoTau(TAU.dh, 0, 70, 90, 20, 46);
  C['C08-12'] = vat(() => TAU.dh[2], -14, 7, -26, 0, 3, 10, 46);
  C['C08-06'] = quanh(qL(LDH, sDH + 100), 1800, 700, 1.4, 1.55, 46);
  C['C08-13'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 3.3, 3.4, 44);
  // ---- Hồi 9: Bông Lau
  const xeDau = () => XP.bl[0], xeGiua = () => XP.bl[3];
  C['C09-01'] = (u) => { const s = sBL + 600 - u * 500, q = qpt(Q4, s), y = huongS(Q4, s); return [cao(q.clone().add(V3(Math.cos(y) * BL.sd * 260, 0, -Math.sin(y) * BL.sd * 260)), 240), qpt(Q4, s - 300).add(V3(0, 10, 0)), 50]; };
  C['C09-02'] = canXe(() => XP.bl[2], 3);
  C['C09-03'] = canXe(() => XP.bl[4], 7);
  C['C09-07'] = vaoNhom(BL.cum[2], diemS(Q4, sBL), 14, 3);
  C['C09-04'] = (u) => { const p = BL.cum[2], c = V3(p.x - 1.8, hG(p.x - 1.8, p.z + 1), p.z + 1); return [cao(c.clone().add(V3(5, 0, -5)), 3.2), c.clone().setY(c.y + 1.0), 44]; };
  C['C09-08'] = quaVai(BL.cum[1], () => diemS(Q4, sBL - 100), 2.4, 1.6, 48);
  C['C09-09'] = canXe(xeDau, 3);
  C['C09-05'] = (u) => { const q = qpt(Q4, sBL - 40), p = ben(Q4, sBL - 40, BL.sd * 160); return [cao(p, 70), q, 48]; };
  C['C09-10'] = bamXung(BL.cum[2].clone().lerp(ben(Q4, sBL - 50, BL.sd * 9), 0.1), ben(Q4, sBL - 50, BL.sd * 9), ST('C09-10').t0 + 1.3, 9, 5, 2.4, 46);
  C['C09-11'] = (u, t) => { const c = XP.bl[3] && XP.bl[3].o; if (!c || !c.visible) return null; const p = c.position, a = 0.6 + u * 0.5; return [cao(p.clone().add(V3(Math.sin(a) * 34, 0, Math.cos(a) * 34)), 16), p.clone().add(V3(0, 1, 0)), 46]; };   /* trung trên cao: lính nhảy khỏi xe, tản ra bắn trả */
  C['C09-06'] = quanh(qpt(Q4, sBL - 60), 900, 380, 0.4, 0.55, 46);
  C['C09-12'] = (u) => { const s = sBL - 200 + u * 120, q = qpt(Q4, s), y = huongS(Q4, s); return [cao(q.clone().add(V3(Math.cos(y) * -BL.sd * 60, 0, Math.sin(y) * BL.sd * 60)), 30), qpt(Q4, s + 60), 46]; };
  C['C09-13'] = quanh(P.bongLau, 26000, 18000, 0.8, 0.9, 44);
  // ---- Hồi 10: Khe Lau
  C['C10-07'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 3.6, 3.68, 44);
  C['C10-08'] = theoTau(TAU.kl, 0, 200, 120, 70, 46);
  C['C10-01'] = quanh(P.kheLau, 2600, 1100, 0.2, 0.32, 46);
  C['C10-03'] = vaoNhom(PKL[1].c, qL(LKL, sKL), 12, 3);
  C['C10-02'] = canPhao(PKL[1], 2);
  C['C10-04'] = canPhao(PKL[2], 0);
  C['C10-05'] = (u) => { const c = PKL[0].c, l = qL(LKL, sKL + 80); return [cao(c.clone().lerp(l, -0.05), 6), l, 46]; };
  C['C10-09'] = quanh(qL(LKL, sKL + 60), 900, 260, 0.9, 1.05, 46);
  C['C10-10'] = theoTau(TAU.kl, 0, 80, -70, 22, 44);
  C['C10-11'] = canPhao(PKL[1], 1);
  C['C10-12'] = vat(() => KEO, -4.5, 2.4, -12, 0, 1, -4, 48, [-3.5, 2.2, -10]);
  C['C10-06'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 3.8, 3.9, 44);
  // ---- Hồi 11: gọng kìm không khép được
  C['C11-07'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 4.0, 4.08, 44);
  C['C11-08'] = tuGoc(atk, 2.0, 40, 14, 46);
  C['C11-09'] = theoHang(Q3, (w) => sDG + 300 - (w - H('C11').t0) * TOC_DI, 24, 13, 10, 4, 46, true);
  C['C11-01'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 4.15, 4.22, 44);
  C['C11-03'] = theoHang(Q3, (w) => sDG + 300 - (w - H('C11').t0) * TOC_DI, 30, -14, 12, 3, 46, true);
  C['C11-02'] = quanhDoan(Q3, (w) => sDG + 300 - (w - H('C11').t0) * TOC_DI + 30, 24, 11, 0.9, 1.5);
  C['C11-04'] = vaoNhom(D3.cum[3], diemS(Q3, sDG), 14, 3.5);
  C['C11-10'] = (u) => { const q = qpt(Q3, sDG - 100), p = ben(Q3, sDG - 100, D3.sd * 150); return [cao(p, 60), q, 48]; };
  C['C11-05'] = quanhDoan(MON, (w) => Math.min(MON.L - 8, (w - H('C11').t0) * TOC_DI + 260), 20, 8, 1.2, 1.8);
  C['C11-11'] = theoHang(MON, (w) => Math.min(MON.L - 4, (w - H('C11').t0) * TOC_DI + 120), 22, 11, 8, 6, 46);
  C['C11-06'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 4.3, 4.38, 44);
  C['C11-12'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 4.42, 4.5, 44);
  // ---- Hồi 12: Việt Bắc đứng vững
  C['C12-01'] = bayQua(LL(22.30, 105.60, 0), LL(22.10, 105.75, 0), 1400, 1.0, 50);
  C['C12-07'] = quanh(atk, 2400, 900, 4.6, 4.75, 46);
  C['C12-02'] = (u) => { const c = P.baiQuan, y = huongTo(c, atk); return [cao(c.clone().add(V3(Math.sin(y) * 14 + Math.cos(y) * 8, 0, Math.cos(y) * 14 - Math.sin(y) * 8)), 3.2), c.clone().setY(c.y + 1.2), 46]; };
  C['C12-05'] = quanh(V3(-9000, 0, 1000), 40000, 88000, 4.8, 4.88, 44);
  C['C12-08'] = (u) => { const c = P.baiQuan, y = huongTo(c, atk); return [cao(c.clone().add(V3(Math.sin(y) * 30 - Math.cos(y) * 14, 0, Math.cos(y) * 30 + Math.sin(y) * 14)), 8), c.clone().setY(c.y + 1), 44]; };
  C['C12-09'] = (u) => { const s = LKL.L * 0.2 + u * 600, q = qL(LKL, s), y = huongS(LKL, s); return [cao(q.clone().add(V3(Math.cos(y) * 400, 0, -Math.sin(y) * 400)), 420), qL(LKL, s + 1500), 50]; };
  C['C12-10'] = (u) => { const s = sBL + 1500 - u * 900, q = qpt(Q4, s), y = huongS(Q4, s); return [cao(q.clone().add(V3(Math.cos(y) * 160, 0, -Math.sin(y) * 160)), 130), qpt(Q4, s - 500).add(V3(0, 20, 0)), 50]; };
  C['C12-04'] = (u) => { const c = P.baiQuan.clone().add(V3(10, 0, 6)); c.y = hG(c.x, c.z); return [cao(c.clone().add(V3(12, 0, -10)), 5), c.clone().setY(c.y + 1.0), 44]; };
  C['C12-03'] = tuGoc(P.quany, 0.4, 9, 2.2, 46, 0.4);
  C['C12-11'] = bayQua(LL(22.05, 105.70, 0), LL(22.25, 105.95, 0), 2200, 1.0, 50);

  // ---- KHO CÚ trung – cận theo hồi (cú .k dùng lại trong hồi: xoay máy quanh chủ thể, đổi cự li)
  KHO_CU.C01 = [C['C01-03'], C['C01-04'], C['C01-12'], C['C01-10'], C['C01-05'], tuGoc(P.kho, 0.6, 14, 2.4, 46)];
  KHO_CU.C02 = [canXe(() => XP.bl[1], 3), C['C02-02'], C['C02-04'], banXa(SCH.ban.position), canXe(() => XP.bl[3], 3), tauC(TAU.dhNeo, 0, 1), C['C02-09']];
  KHO_CU.C03 = [C['C03-02'], theoMB(mbNhin, -16, 6, -30, 0, 2, 6, 46), C['C03-04'], tauC(TAU.dh, 1, 1), C['C03-05'], canXe(() => XP.bl[3], 1), C['C03-11']];
  KHO_CU.C04 = [C['C04-02'], nhinDu(160, 20, 3.4), C['C04-04'], C['C04-08'], C['C04-09'], C['C04-05'], C['C04-10'], vaoNhom(BK.cum[1], BK.tap, 18, 3)];
  KHO_CU.C05 = [C['C05-01'], C['C05-02'], canPhao(RB.sung[1], 2), C['C05-04'], C['C05-05'], C['C05-08']];
  KHO_CU.C06 = [C['C06-02'], C['C06-03'], C['C06-04'], C['C06-05'], C['C06-11'], C['C06-09'], tauC(TAU.dh, 2, 3)];
  KHO_CU.C07 = [C['C07-02'], C['C07-07'], C['C07-04'], C['C07-08'], C['C07-09'], vaoNhom(D3.cum[3], diemS(Q3, sDG), 16, 3)];
  KHO_CU.C08 = [C['C08-02'], C['C08-03'], C['C08-04'], C['C08-10'], tauC(TAU.dh, 1, 1), tauC(TAU.dh, 3, 6), C['C08-11'], canPhao(PDH[2], 2)];
  KHO_CU.C09 = [C['C09-02'], C['C09-07'], C['C09-08'], C['C09-11'], canXe(() => XP.bl[5], 1), vaoNhom(BL.cum[3], diemS(Q4, sBL), 18, 4), C['C09-04']];
  KHO_CU.C10 = [C['C10-03'], C['C10-02'], C['C10-04'], C['C10-11'], tauC(TAU.kl, 1, 1), C['C10-10'], C['C10-12']];
  KHO_CU.C11 = [C['C11-02'], C['C11-04'], C['C11-05'], C['C11-11'], canXe(() => XP.dg[1], 3), C['C11-09']];
  KHO_CU.C12 = [C['C12-02'], C['C12-04'], C['C12-03'], C['C12-08']];
  { const dem = {}; for (const c of STORY.scenes) for (const s of c.shots) { if (!s.goc) continue; if (s.goc === 'C01-01') { C[s.id] = C['C01-01']; continue; } const L = KHO_CU[c.id] || []; if (!L.length) continue; dem[c.id] = dem[c.id] || 0; const i0 = dem[c.id]++;
      C[s.id] = (u, t) => { for (let k = 0; k < L.length; k++) { const j = i0 + k, r = L[j % L.length](u, t); if (!r) continue;
          const vong = Math.floor(j / L.length); if (vong > 0) { const p = r[0].clone(), l = r[1]; r[0] = p; const a = (vong % 2 ? 0.75 : -0.75) * Math.ceil(vong / 2), dx = p.x - l.x, dz = p.z - l.z, c_ = Math.cos(a), s_ = Math.sin(a), kd = vong % 2 ? 0.8 : 1.15;
            p.x = l.x + (dx * c_ + dz * s_) * kd; p.z = l.z + (-dx * s_ + dz * c_) * kd; p.y = Math.max(p.y, hG(p.x, p.z) + 1.2); }
          return r; } return C[s.goc] ? C[s.goc](u, t) : null; }; } }
  for (const [id, fn] of Object.entries(C)) { const cu = SHOTS[id]; SHOTS[id] = (u, t) => { let r = null; try { r = fn(u, t); } catch (e) { r = null; } if (r) { const [p] = r; if (!trongR(p, 0.985)) { const k = R * 0.98 / Math.hypot(p.x, p.z); p.x *= k; p.z *= k; } tren(p, 0.5); KS.nhin = r; } return r || (cu ? cu(u, t) : [V3(0, R * 0.4, R * 0.6), V3(0, 0, 0), 45]); }; }

  // ================================================================== ÂM THANH (máy bay, tàu, xe có tiếng máy theo khoảng cách máy quay; súng bộ binh, pháo, 12,7 mm theo hồi)
  window.__vb47 = { P, DU, RB, TAU, PDH, PKL, XP, D3, BL, BK, Q4, Q3, LDH, LKL, MON, XE, TW, NO, BAN, H, M, ST, KS, VUNG, RUNG, NHA, hG: (x, z) => hG(x, z), diemS, huongS, sBL, sDG, sDH, sKL };
  KS.amPlan = (id, t) => { const w = TW(t);
    if (id === 'C04') return { gio: 0.2, ak47: w > ST('C04-08').t0 - 0.5 && w < ST('C04-05').t0 ? 0.3 : 0 };
    if (id === 'C05') return { gio: 0.2, ak47: Math.abs(w - RB.T() + 1.5) < 4.5 ? 0.42 : 0 };
    if (id === 'C07') return { gio: 0.15, ak47: w > ST('C07-09').t0 ? 0.36 : 0 };
    if (id === 'C08') return { gio: 0.12, ak47: w > ST('C08-10').t0 ? 0.3 : 0 };
    if (id === 'C09') return { gio: 0.1, ak47: w > ST('C09-08').t0 - 0.5 && w < H('C09').t1 - 3 ? 0.38 : 0 };
    if (id === 'C10') return { gio: 0.12, ak47: w > ST('C10-05').t0 ? 0.26 : 0 };
    if (id === 'C11') return { gio: 0.2, ak47: (w > ST('C11-04').t0 && w < ST('C11-05').t0) ? 0.3 : 0 };
    return { gio: 0.3 }; };
  KS.amThem = (p, cp) => { let oto = 0, mb = 0, tau = 0;
    for (const X of XE) { if (!X.o || !X.o.visible) continue; const d = cp.distanceTo(X.o.position);
      if (X.ma === 'gmc_cckw' || X.ma === 'jeep_mb') { if (X.dang) oto = Math.max(oto, clamp(1 - d / 380, 0, 1)); }
      else if (X.ma === 'c47') mb = Math.max(mb, clamp(1 - d / 3500, 0, 1));
      else if ((X.ma === 'lcvp' || X.ma === 'tau-pce') && X.r && !X.r.hong) tau = Math.max(tau, clamp(1 - d / 900, 0, 1)); }
    p.oto = Math.max(p.oto || 0, 0.8 * oto, 0.55 * tau); p.c47 = Math.max(p.c47 || 0, 0.9 * mb); return p; };   /* máy bay cánh quạt: tiếng động cơ pít-tông (không dùng tiếng phản lực) */
  KS.amMoc = () => { const L = [], cp = camera.position, vol = (p, r) => clamp(1.15 - cp.distanceTo(p) / r, 0, 1), w = TW(T), dw = w - T;
    for (const e of NO) { if (Math.abs(e.w - w) > 30) continue; const v = vol(e.p, 3500); if (v > 0.06 && L.length < 300) L.push([e.w + Math.min(2, cp.distanceTo(e.p) / 340) - dw, 'no', 0.6 * v]); }
    for (const b of BAN) { if (Math.abs(b.w - w) > 30) continue; const r = b.X.lich(b.w); if (!r) continue; const p = V3(r.x, hG(r.x, r.z), r.z), v = vol(p, 2500); if (v > 0.05 && L.length < 400) L.push([b.w + Math.min(2, cp.distanceTo(p) / 340) - dw, b.X.ma === 'coi82' ? 'coi' : 'daibac', 0.8 * v]); }
    return L; };
  KS.amLap = () => [[ST('C07-09').t0, H('C07').t1, 'no', 0.16, 2.2, 3], [ST('C08-05').t0, H('C08').t1, 'no', 0.18, 2.0, 2.6], [ST('C09-08').t0, H('C09').t1 - 3, 'no', 0.18, 1.8, 2.6], [ST('C10-05').t0, H('C10').t1, 'no', 0.16, 2, 3]];
  KS.veTrang = () => { if (window.HLS_THOAT && window.HLS_THOAT.mo) return window.HLS_THOAT.mo(); const u = (PACK.ui && PACK.ui.trangChu) || '/'; if (/^https?:/.test(u)) window.open(u, '_blank', 'noopener'); else location.href = u; };
  { const q = diemS(Q3, sBK + 60); KS.diBo = [q.x, q.z]; }
  }

  apDungCL();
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
  return { all: [0, 0, R * 1.9, 180, 45], backan: v('backan', 4000, 200, 35), caobang: v('caobang', 3000, 200, 35), doanhung: v('doanHung', 3000, 230, 35), khelau: v('kheLau', 2600, 200, 35), bonglau: v('bongLau', 3000, 200, 35), deogiang: v('deoGiang', 2600, 200, 35), atk: v('atk', 1500, 230, 30) };
})();
// V1.1: một sa bàn liền — bỏ nút đổi tầng (đổi tầng phải tải lại trang)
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
  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem (Việt Bắc 1947)
      const L = [['Thị xã Bắc Kạn, trên Đường số 3', P('backan').x + 20, P('backan').z + 30, 2, [P('baiDu').x, P('baiDu').z]], ['Bãi nhảy dù Bắc Kạn', P('baiDu').x, P('baiDu').z, 2, [P('backan').x, P('backan').z]],
        ['Ngã ba Đoan Hùng, bờ sông Lô', P('doanHung').x + 120, P('doanHung').z, 2, [P('doanHung').x, P('doanHung').z]], ['Khe Lau, ngã ba sông Lô – sông Gâm', P('kheLau').x + 120, P('kheLau').z, 2, [P('kheLau').x, P('kheLau').z]],
        ['Đèo Bông Lau, Đường số 4', P('bongLau').x, P('bongLau').z, 2, [P('dongKhe').x, P('dongKhe').z]], ['Trên cao, nhìn toàn Việt Bắc', P('backan').x, P('backan').z + 30000, 9000, [P('backan').x, P('backan').z]]];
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
const HCM_BED = ['xetang', 'gio', 'ak47', 'maybay', 'oto', 'trucan', 'lua', 'maybaynb', 'c47'],   /* VB47: tiếng động cơ cánh quạt C-47 (lấy từ gói Ấp Bắc) */ HCM_ONE = ['no', 'daibac', 'lua', 'vut', 'coi', 'dang', 'bomroi', 'nongan'];   // Khe Sanh: chỉ các tệp có trong gói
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
  trucan: (ctx) => { const sr = ctx.sampleRate, n = sr * 4, b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0); let l1 = 0, l2 = 0, l3 = 0;   /* Bình Giã: trực thăng — cánh đập "phạch phạch", máy nổ trầm, tua-bin rít nhẹ, gió cánh */
    for (let i = 0; i < n; i++) { const t = i / sr, w = Math.random() * 2 - 1; l1 += 0.04 * (w - l1); l2 += 0.25 * (w - l2); l3 += 0.6 * (w - l3);
      const f = 4.6, ph = (t * f) % 1, dap = Math.exp(-ph * 16) * (1 + 0.15 * Math.sin(t * 0.7)), may = Math.sin(2 * Math.PI * 38 * t) * 0.5 + Math.sin(2 * Math.PI * 76 * t + Math.sin(2 * Math.PI * 9.2 * t)) * 0.3;
      d[i] = (l1 * 3.0 * (0.35 + dap * 1.6) + (l2 - l3) * 0.25 * (0.6 + dap) + may * 0.16 + Math.sin(2 * Math.PI * (2400 + 30 * Math.sin(t * 2)) * t) * 0.012) * 0.85; }
    for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[n - 4000 + i] * (1 - k); } return b; }
  /* V0.5 (anh Thắng: chưa có tiếng xe tải, xe jeep): bỏ tiếng máy tổng hợp 'oto' — dùng tiếng thật audio/oto.mp3 (động cơ xe tải, tiengdong.com, kho _KHO-CHUNG/nhac-nen) */
};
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
const NGAY_HOI = { C01: ['', 'Mùa thu 1947', 'Núi rừng Việt Bắc'], C02: ['', 'Năm 1947', 'Kế hoạch tiến công của Pháp'], C03: ['Rạng sáng', '7.10.1947', 'Thung lũng Bắc Kạn'],
  C04: ['', '7.10.1947', 'Bắc Kạn, Chợ Mới, Chợ Đồn'], C05: ['', '9.10.1947', 'Cao Bằng'], C06: ['', '15.10.1947', 'Chỉ thị phá cuộc tiến công mùa đông'], C07: ['', 'Tháng 10 – 11.1947', 'Đường số 3'],
  C08: ['', '23 – 24.10.1947', 'Đoan Hùng, sông Lô'], C09: ['', '30.10.1947', 'Đèo Bông Lau, Đường số 4'], C10: ['', '10.11.1947', 'Khe Lau, sông Lô'], C11: ['', '21.11 – 15.12.1947', 'Pháp rút khỏi Việt Bắc · Đèo Giàng'],
  C12: ['', '20.12.1947', 'Việt Bắc đứng vững'] };
const MOC_NGAY = { L: STORY.scenes.filter((c) => NGAY_HOI[c.id]).map((c) => { const [g, d, x] = NGAY_HOI[c.id]; return [c.t0 + 5.5, (g ? g + ' · ' : '') + d, x]; }),
  el: null, cur: -1,
  tick() { if (!this.el) { const st = document.createElement('style');
      st.textContent = '#mocNgay{position:fixed;right:max(16px,2.2vw);top:34%;transform:translateY(-50%);max-width:min(46vw,380px);text-align:right;pointer-events:none;z-index:30;opacity:0;transition:opacity .8s;color:#fff4dc;text-shadow:0 2px 10px rgba(0,0,0,.75),0 0 2px rgba(0,0,0,.9)}#mocNgay.on{opacity:1}#mocNgay u{display:block;text-decoration:none;font-size:clamp(15px,1.9vw,24px);font-weight:700;color:#f0c040;white-space:nowrap}#mocNgay b{display:block;font-size:clamp(22px,3.2vw,42px);font-weight:800;letter-spacing:.02em;line-height:1.1;white-space:nowrap}#mocNgay i{display:block;margin-top:6px;padding-top:6px;border-top:2px solid #f0c040;font-style:normal;font-size:clamp(12px,1.35vw,17px);line-height:1.3;color:#f6e7c4}@media (max-width:700px){#mocNgay{top:auto;bottom:44%;transform:none;max-width:72vw;background:rgba(24,19,14,.62);padding:8px 12px;border-radius:12px}}';
      document.head.append(st); this.el = document.createElement('div'); this.el.id = 'mocNgay'; this.el.innerHTML = '<u></u><b></b><i></i>'; document.body.append(this.el); }
    let k = -1; if (appMode === 'film') for (let i = 0; i < this.L.length; i++) if (T >= this.L[i][0] - 0.2 && T < this.L[i][0] + 6.5) k = i;
    if (k !== this.cur) { this.cur = k; if (k >= 0) { const [g, d] = this.L[k][1].includes(' · ') ? this.L[k][1].split(' · ') : ['', this.L[k][1]]; this.el.querySelector('u').textContent = g; this.el.querySelector('b').textContent = d; this.el.querySelector('i').textContent = this.L[k][2]; } this.el.classList.toggle('on', k >= 0); } } };
const NHAC_DUR = { 'hiep-si': 231.2, 'ke-thu': 130.2, 'thuc-day': 118.5, 'tro-ve': 105.1, 'giua-tran': 146.4, 'quyet-chien': 97, 'vi-thanh': 114.7 };
const NHAC_KS = { C01: ['vi-thanh', 0, 0.34], C02: ['thuc-day', 0, 0.3], C03: ['tro-ve', 0, 0.3], C04: ['ke-thu', 0, 0.3], C05: ['quyet-chien', 0, 0.36], C06: ['vi-thanh', 20, 0.3],
  C07: ['ke-thu', 30, 0.32], C08: ['giua-tran', 0, 0.36], C09: ['quyet-chien', 30, 0.36], C10: ['thuc-day', 30, 0.3], C11: ['tro-ve', 20, 0.3], C12: ['hiep-si', 0, 0.42] };   // nhạc theo hồi (dùng lại nhạc gói Khe Sanh, MINH HOẠ, anh duyệt lại)   // nhạc theo hồi Khe Sanh (MINH HOẠ, anh duyệt lại)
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
  if (appMode === 'film' && scn.tang && scn.tang !== TANG && !update.doi && seeking) { $('sub').hidden = false; $('sub').textContent = 'Thả thanh thời gian để chuyển sang ' + (TEN_TANG[scn.tang] || '') + '…'; }
  else if (appMode === 'film' && scn.tang && scn.tang !== TANG && !update.doi) { update.doi = true; $('sub').hidden = false; $('sub').textContent = 'Đang chuyển sang ' + (HCM ? (scn.tang === 'noi-do' ? 'nội đô Sài Gòn' : 'toàn chiến dịch') : (TEN_TANG[scn.tang] || '')) + '…'; doiTang(scn.tang, Math.max(t, scn.t0 + 0.05), playing); return; }   // t làm tròn có thể rơi về cảnh trước (tầng cũ) → đổi tầng qua lại mãi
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
  const above = Math.max(1, camera.position.y - Math.max(ghm, tideNow));
  camera.near = clamp(Math.min(above * 0.05, camera.position.distanceTo(camLook) * 0.2), 0.15, R * 0.01);   // máy bám sát vật ở trên cao (A-37): không cắt mất vật
  // V1.6 (nháy đen từ trên cao; máy thấp mất xe, chỉ thấy mặt nền): trước đây lời chú thích ở dòng trên nuốt mất lệnh cập nhật — mặt cắt gần chỉ được áp
  // khi đổi góc rộng (fov) hoặc đổi cỡ cửa sổ, nên có lúc còn giữ giá trị của cảnh cao (≈ 565 m) khi máy đã hạ thấp → cắt mất đất và xe trước mặt.
  camera.far = clamp(above * 40 + 60000, 60000, Math.max(R * 4.4, 110000)); camera.updateProjectionMatrix();   /* V1.1: mặt phẳng xa theo độ cao — cận cảnh mặt đất rõ, không nhấp nháy */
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
