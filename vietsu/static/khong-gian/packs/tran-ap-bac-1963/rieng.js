// Trận Ấp Bắc 1963 · phần riêng của trận, cắm vào bộ máy 2.2.0 tại các chỗ /*@@RIENG:sN@@*/.
// GĐ0 (25/11/2026): BẢN NỀN chép nguyên từ packs/ho-chi-minh-1975/rieng.js (V1.9) để giữ các hàm dùng lại được:
//   giaoTranh, uNap, don, tranDia, banTao, LINH_XE, buiXe, MOC_NGAY, camCot, camVai, window.__kiem.
// Biên đạo, địa danh, lịch xe của Sài Gòn trong tệp này CHƯA thay; sẽ thay ở GĐ3–GĐ4 khi có địa hình Khe Sanh.
// Mỗi đoạn bắt đầu bằng dòng //@@ sN (đoạn rỗng: trận này không có gì ở chỗ đó). Mã chạy chung phạm vi với bộ máy.
//@@ s1
// Sa bàn Trận Ấp Bắc 1963 — three.js (dựng từ rieng.js Bình Giã 1964 bằng tools/sa_ban/ab63/rieng_tu_bg.py), bộ máy 2.2.0 (họ Bạch Đằng). Tái dựng mô phỏng.
//@@ s2
const HCM = false;
const KS = {};
const TEN_TANG = { 'chien-dich': 'Cai Lậy – Mỹ Tho', 'ap-bac': 'Ấp Bắc – Tân Thới' };       // biên đạo Khe Sanh (GĐ4) — khai báo sớm, tránh TDZ giữa các đoạn   // GĐ3: biên đạo Sài Gòn của bản nền HCM V1.9 tắt hết; Khe Sanh dựng dần ở GĐ4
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
const VUNG = await Promise.all(['ap-bac'].map(async (ten) => {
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
  const r0 = V.R - 500;
  for (let i = 0; i < NG; i++) for (let j = 0; j < NG; j++) { const x = -HALF + (j + 0.5) * PX, z = -HALF + (i + 0.5) * PX; if ((x - V.cx) ** 2 + (z - V.cz) ** 2 < r0 * r0) HG[i * NG + j] -= 90; }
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
    const gan = luoi(768, true), xa = luoi(128, false);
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
    V.TH = gan.TH_; V.G = 768;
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
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const c2 = cv.getContext('2d', { willReadFrequently: true }); c2.drawImage(ANH_MAU, 0, 0, 1024, 1024); const im = c2.getImageData(0, 0, 1024, 1024).data;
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
progress(0.35, 'Đang dựng địa hình Ấp Bắc – Tân Thới…');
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
  apbac: [10.43576, 106.1905, 'Ấp Bắc (ước lượng)'],
  tanthoi: [10.44751, 106.18137, 'Ấp Tân Thới (ước lượng)'],
  tanhoi: [10.41885, 106.18776, 'Ấp Tân Hội, lộ đất Tân Hội (ước lượng)'],
  lzMT: [10.45936, 106.18319, 'Bãi đổ quân Mỹ Thành (ước lượng)'],
  lz2: [10.43856, 106.18, 'Bãi đổ quân phía tây Ấp Bắc (MINH HOẠ)'],
  dz: [10.44987, 106.17223, 'Khu thả dù phía tây Tân Thới (MINH HOẠ)'],
  phao: [10.40736, 106.15762, 'Trận địa pháo 105 mm (MINH HOẠ)'],
  myphuoc: [10.4732, 106.19461, 'Mỹ Phước'],
  xomtram: [10.43042, 106.20968, 'Xóm Tràm (ước lượng)'],
  nhibinh: [10.44317, 106.21151, 'Nhị Bình (ước lượng)'],
};
const MOC_TANG = { 'chien-dich': ['apbac', 'tanthoi', 'tanhoi', 'myphuoc'] };
const MOC_LON = new Set(['apbac', 'tanthoi', 'myphuoc']);
const MOC_MB = new Set(Object.keys(MOC));   /* V1.1: một sa bàn liền — mọi mốc đều hiện (mốc chi tiết chỉ khi máy quay ở gần) */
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
const KHO_KT = {"data/khi-tai/m113.glb": "m113", "data/khi-tai/uh1b.glb": "uh1b", "data/khi-tai/uh34d.glb": "uh34d", "data/khi-tai/c47.glb": "c47", "data/khi-tai/m2a1.glb": "m2a1"};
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
/* trục quay của cánh quạt không khai báo: chiều mỏng nhất của hộp bao (hệ toạ độ của nút cánh) */
KHO.trucMong = (n) => { const bb = new THREE.Box3(), m4 = new THREE.Matrix4(); let co = false;
  n.traverse((m) => { if (!m.isMesh || !m.geometry) return; m.geometry.computeBoundingBox(); m4.identity(); for (let p = m; p && p !== n; p = p.parent) m4.premultiply(p.matrix); bb.union(m.geometry.boundingBox.clone().applyMatrix4(m4)); co = true; });
  if (!co) return null; const s = bb.getSize(new THREE.Vector3()), k = s.x <= s.y && s.x <= s.z ? 0 : s.y <= s.z ? 1 : 2; return new THREE.Vector3(k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0); };
KHO.dangKy = (o, ma) => { for (const c of [...o.children]) if (c.name === '__gop') o.remove(c);
  const B = [], X = [], Q = [], chi = o.children.filter((c) => c.visible);
  o.traverse((n) => { const u = n.userData || {}; if (u.ban_kinh && /^banh/.test(n.name)) B.push([n, n.rotation.x, u.ban_kinh]);
    if (u.buoc && n.isMesh && n.morphTargetInfluences) X.push([n, u.buoc]); if (u.quay_lien_tuc) Q.push([n, n.quaternion.clone(), u.truc_xoay || 'Y', (u.vong_phut || 360) / 60]); else if (/^canh_quat/.test(n.name)) { const tr = KHO.trucMong(n); if (tr) Q.push([n, n.quaternion.clone(), tr, /duoi/.test(n.name) ? 20 : 5]); } });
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
    for (const [n, q0, tr, vs] of K.Q) { const g = (K.g || 0) * vs * Math.PI * 2; if (tr.isVector3) KHO._a.copy(tr); else KHO._a.set(tr === 'X' ? 1 : 0, tr === 'Z' ? 1 : 0, tr === 'Y' ? -1 : 0);   // trục Blender → three: X→X, Z(lên)→Y, Y(dọc thân)→−Z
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
if (true) { dongNap('qgpA', 'linh-qgp-a', 'linh-qgp-a', 300); dongNap('qgpB', 'linh-qgp-a', 'linh-qgp-b', 300); dongNap('dan0', 'dan-nam-bo', 'dan-nam-bo-nau', 200); dongNap('dan1', 'dan-nam-bo', 'dan-nam-bo-den', 200); dongNap('dan2', 'dan-nam-bo', 'dan-nam-bo-trang', 200); dongNap('dc0', 'dan-cong', 'dan-cong-nau', 120); dongNap('dc1', 'dan-cong', 'dan-cong-den', 120); dongNap('dc2', 'dan-cong', 'dan-cong-trang', 120); dongNap('coi', 'to-coi', 'linh-qgp-a', 30); 
  // V1.5: hai mức chi tiết — gần máy (< 45 m × tỉ lệ) dùng mẫu 4.700 tam giác (không thủng), xa dùng mẫu 1.570 tam giác (nhẹ cho card đồ hoạ)
  dongNap('qgpAx', 'linh-qgp-a-x', 'linh-qgp-a', 700); dongNap('qgpBx', 'linh-qgp-a-x', 'linh-qgp-b', 700); dongNap('my', 'linh-vnch', 'linh-vnch', 300); dongNap('myx', 'linh-vnch-x', 'linh-vnch', 600);   /* 'my' = lính VNCH (Tây Nguyên 1975) */
  // anh Thắng V1.2: bộ đội ta dùng hai mẫu lính Thành cổ (mũ tai bèo / đầu trần, tools/thanh_co_quang_tri/nhan-vat), lấy động tác của mẫu QĐND cùng bộ xương; 'qgp' chia đều hai mẫu
  const _dd0 = dongDat; dongDat = (ten, clip, t, ph, x, y, z, yaw, sc = 1, vi = 0) => { let n = ten === 'qgp' ? (vi % 2 ? 'qgpA' : 'qgpB') : ten === 'kt' ? (vi % 2 ? 'ktA' : 'ktB') : ten === 'dan' ? 'dan' + (vi % 3) : ten === 'dc' ? 'dc' + (vi % 3) : ten;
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
const SG = LL(MOC.apbac[0], MOC.apbac[1], 0);
const xeCam = (X, back, up, ahead, fov = 40) => (u) => {
  if (!X || !X.obj.visible) { const c = LL(MOC.dinh[0], MOC.dinh[1], 0); return [c.clone().add(V3(260, 160, 260)), c, 40]; }
  const p = X.obj.position, y = X.obj.rotation.y, f = V3(Math.sin(y), 0, Math.cos(y));
  return [p.clone().addScaledVector(f, -back).add(V3(0, up, 0)), p.clone().addScaledVector(f, ahead).add(V3(0, 2, 0)), fov];
};
// GĐ3: máy quay TẠM cho mọi cú máy của tầng đang mở — xoay quanh mốc chính của hồi, xa gần theo cỡ cảnh trong kịch bản camera
// (đại toàn / toàn / trung / cận). Chỉnh tay từng cú máy, máy bám xe, máy qua vai ở GĐ4 (KHUNG_SA_BAN §10 B: máy luôn trong vòng R, trên mặt đất).
const MOC_HOI = { C01: 'apbac', C02: 'apbac', C03: 'apbac', C04: 'apbac', C05: 'lz2', C06: 'tanthoi', C07: 'apbac', C08: 'dz', C09: 'apbac', C10: 'apbac' };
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
  A.label = addLabel(text, x, z, big ? 'big' : '', { grp: 'key', onClick: () => { showCard(name); flyTo(A.x, A.z, MOC_LON.has(name) ? 6000 : 1500); }, drag: { kind: 'anchor', name } });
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
  const rr = rndS(1963);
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
  // ================================================================== (chép từ Bình Giã 1964 V0.3.1) — PHẦN DỰNG CẢNH: dáng người, mũi tên liền, cây 3D, nhà, ấp, chất lượng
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
        if (l === 1) { if (k < 70) them(r < 0.3 ? 'rung' : r < 0.55 ? 'dua' : r < 0.8 ? 'tre' : 'bui', x, z, 0.7 + hs(k, ci, cj) * 0.5, r * 40); }
        else if (l === 3) { if (k < 40) them(r < 0.22 ? 'vuon' : r < 0.52 ? 'dua' : r < 0.66 ? 'chuoi' : r < 0.88 ? 'tre' : 'bui', x, z, 0.8 + hs(k, ci, cj) * 0.4, r * 40); }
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
  // ================================================================== ẤP BẮC 2/1/1963 · DÀN CẢNH 10 HỒI (giờ thế giới w = TW(t); mốc câu đọc M(hồi, câu)) — bản đầu 04/12/2026
  // Kịch bản: tools/sa_ban/ab63/KICH_BAN_AP_BAC_1963.md (ChatGPT, anh Thắng). Vị trí ấp, hào, bãi đổ quân, hướng tiến của xe M113, chỗ thả dù, số người, số máy bay:
  // TÁI DỰNG MINH HOẠ theo mô tả trong nguồn (sources.json › viTri), không phải sơ đồ đã đối chiếu. Không mô phỏng chính xác từng vụ máy bay rơi (lưu ý sử liệu của kịch bản).
  const CO_DICH = 'co-vnch';
  const VUNG_D = [], KHO_CU = {};
  const P = {}; for (const k of Object.keys(MOC)) P[k] = PM(k); KS.P = P;
  /* toạ độ m quanh tâm khu di tích (x Đông, y Bắc) → three (z = −Bắc) */
  const Pm = (x, y) => { const v = V3(x, 0, -y); v.y = hG(v.x, v.z); return v; };
  const xy = (x, y) => [x, -y];
  const DUOI = (L) => L.map(([x, y]) => xy(x, y));

  // ================================================================== CẢNH VẬT CHUNG
  /* nhà lá dọc dải vườn các ấp (MINH HOẠ mật độ): hai bên rạch, quay mặt ra rạch */
  const XOM = {
    apbac: [[-760, -70], [-420, -95], [-120, -80], [220, -40], [560, -20], [900, 10]], tanthoi: [[-1750, 1120], [-1350, 1190], [-950, 1250], [-560, 1290], [-250, 1330]],
    tanhoi: [[-1500, -1880], [-700, -1940], [200, -1960], [1100, -1900]], xomtram: [[1700, -700], [2100, -650], [2550, -560]], nhibinh: [[1900, 700], [2300, 760], [2700, 850]],
    hdv: [[1100, 1700], [1450, 1800], [1800, 1900]], mythanh: [[-2600, 2500], [-2200, 2600], [-1800, 2650]] };
  { const L = []; let k = 0;
    for (const [ten, pts] of Object.entries(XOM)) { const buoc = ten === 'apbac' || ten === 'tanthoi' ? 34 : 52;
      for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], d = Math.hypot(bx - ax, by - ay), n = Math.floor(d / buoc), nx = -(by - ay) / d, ny = (bx - ax) / d;
        for (let j = 0; j < n; j++) { const u = (j + 0.5) / n; for (const s of [-1, 1]) { k++; if (bam(k, 3, 1) < 0.25) continue; const o = s * (26 + bam(k, 3, 2) * 30), x = ax + (bx - ax) * u + nx * o, y = ay + (by - ay) * u + ny * o;
            L.push([x, -y, Math.atan2(-nx * s, ny * s) + (bam(k, 3, 3) - 0.5) * 0.4, 'la']); } } } }
    NHA.dat(L); }
  /* hào, công sự của quân ta dọc bờ mương, mép rặng cây (MINH HOẠ — nguồn: "dựa vào hệ thống bờ mương, công sự, rặng cây") */
  const HB = {
    S: haoTN(DUOI([[-650, -178], [-450, -196], [-250, -192], [-50, -180], [150, -160], [350, -140], [560, -122]]), 'Công sự quân ta dọc bờ mương phía nam Ấp Bắc (MINH HOẠ)'),
    T: haoTN(DUOI([[-835, 70], [-850, -20], [-845, -110], [-820, -170]]), 'Công sự đầu tây Ấp Bắc (MINH HOẠ)'),
    N: haoTN(DUOI([[-720, 52], [-560, 36], [-400, 28], [-240, 34]]), ''),
    TN: haoTN(DUOI([[-1650, 1218], [-1450, 1252], [-1250, 1290], [-1050, 1330], [-850, 1360], [-600, 1385]]), 'Công sự quân ta mép bắc Tân Thới (MINH HOẠ)'),
    TS: haoTN(DUOI([[-1600, 1030], [-1350, 1095], [-1100, 1140], [-850, 1170]]), '') };
  /* bàn chỉ huy trong Ấp Bắc (Hồi 3: đồng chí Nguyễn Văn Điều — Hai Hoàng — với chỉ huy các đơn vị; MINH HOẠ, chưa có mẫu nhân vật riêng) */
  const CH = {}; { const c = Pm(120, -55); KHONG_CAY.push([c.x, c.z, 16]); CH.c = c;
    CH.ban = VT.ban((() => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 340; const g = cv.getContext('2d'); g.fillStyle = '#d8cfa8'; g.fillRect(0, 0, 512, 340);
      const X = (x) => 256 + x / 12, Y = (y) => 190 - y / 12;
      g.strokeStyle = '#5a7a8a'; g.lineWidth = 3; for (const L of [[[-1900, 1110], [-150, 1320]], [[-900, -60], [1000, 20]], [[-1700, -2000], [-1600, 2400]]]) { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); }
      g.strokeStyle = '#3f5a2c'; g.lineWidth = 12; for (const L of [XOM.apbac, XOM.tanthoi]) { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); }
      g.strokeStyle = '#b01a10'; g.lineWidth = 3; for (const L of [[[-650, -178], [560, -122]], [[-835, 70], [-820, -170]], [[-1650, 1218], [-600, 1385]]]) { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); }
      g.fillStyle = '#1a1a1a'; g.font = 'bold 15px Arial'; g.fillText('ẤP BẮC', X(-200), Y(-260)); g.fillText('TÂN THỚI', X(-1500), Y(1480)); g.font = '12px Arial'; g.fillText('Kinh Bà Kỳ', X(-1680), Y(-900));
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })());
    CH.ban.position.copy(c); scene.add(CH.ban); CH.radio = VT.vatDung('radio'); CH.radio.position.set(c.x + 0.6, c.y + 0.93, c.z - 0.35); scene.add(CH.radio); }
  /* trận địa pháo 105 mm của đối phương (Hồi 6, 8) — vị trí MINH HOẠ, ngoài vùng giao tranh */
  const PB = { c: Pm(-3600, -3200) }; KHONG_CAY.push([PB.c.x, PB.c.z, 60]);
  /* đường xe M113 qua ruộng (Hồi 7): 13 làn song song từ phía tây, dừng trước rặng cây (không xuyên bờ mương, nhà) */
  const XT = { lan: Array.from({ length: 13 }, (_, i) => { const y = -260 + i * 52, x1 = -930 - Math.abs(i - 5) * 14; return { A: Pm(-1480 - (i % 3) * 40, y + 40), B: Pm(x1, y) }; }) };
  for (const L of XT.lan) chanDuong([[L.A.x, L.A.z], [L.B.x, L.B.z]], 7, 6);
  NHA.xong(); xongBao(); xongCoc();

  // ================================================================== KHÍ TÀI: trực thăng (H-21 chưa có mẫu → dùng tạm H-34), UH-1 vũ trang, M113, C-47, pháo 105 mm, L-19 (dựng bằng mã)
  Object.assign(KICH, { m113: [1.45, 2.7], uh34d: [2.2, 8.5], uh1b: [1.5, 6.5], gmc_cckw: [1.15, 3.4], jeep_mb: [0.85, 1.7], m35a2: [1.25, 3.5] });
  /* anh Thắng 04/12: trực thăng bay trên ngọn cây, không xuyên rừng. Ngọn cây theo lớp phủ phu.png (rừng ~21 m, cao su ~12 m, vườn, tre ~15 m),
     lấy cao nhất trong vòng cánh quạt (5 điểm ±12 m); bãi đáp (KHONG_CAY) không có cây. Thân trực thăng luôn cao hơn ngọn cây ≥ 6 m, trừ lúc rơi. */
  const NGON = [0, 21, 12, 15, 10, 9, 0, 0, 15];
  /* V0.3 (anh Thắng 04/12: trực thăng bay bị giật): ngọn cây lấy theo LƯỚI MỊN 20 m (cao nhất trong vòng cánh quạt rồi làm mờ 100 m), đọc nội suy —
     độ cao bay đổi liền mạch, không nhảy bậc khi trực thăng đi từ ô rừng sang ô ruộng. Bãi đáp (KHONG_CAY) không có cây. */
  const NG = { b: 20, n: 0 };
  const ngonLuoi = () => { if (NG.g || !RUNG.lop || !RUNG.phu || !RUNG.phu.length) return NG.g; let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
    for (const P_ of RUNG.phu) { const V = P_.V; x0 = Math.min(x0, V.cx - V.R); x1 = Math.max(x1, V.cx + V.R); z0 = Math.min(z0, V.cz - V.R); z1 = Math.max(z1, V.cz + V.R); }
    const b = NG.b, nx = Math.ceil((x1 - x0) / b) + 1, nz = Math.ceil((z1 - z0) / b) + 1; let g = new Float32Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * b, z = z0 + j * b; let m = 0;
      for (const [a_, c_] of [[0, 0], [-7, -7], [7, -7], [-7, 7], [7, 7]]) { if (RUNG.trong(x + a_, z + c_)) continue; m = Math.max(m, NGON[RUNG.lop(x + a_, z + c_)] || 0); } g[j * nx + i] = m; }
    const loc = (src, r, f) => { const o = new Float32Array(src.length); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let m = f === 'max' ? 0 : 0, c = 0;
      for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= nx || jj >= nz) continue; const v = src[jj * nx + ii]; if (f === 'max') m = Math.max(m, v); else { m += v; c++; } }
      o[j * nx + i] = f === 'max' ? m : m / c; } return o; };
    g = loc(g, 1, 'max'); g = loc(g, 2, 'tb'); g = loc(g, 2, 'tb');
    NG.g = g; NG.x0 = x0; NG.z0 = z0; NG.nx = nx; NG.nz = nz; return g; };
  const ngonCay = (x, z) => { const g = ngonLuoi(); if (!g) return 24; const fx = (x - NG.x0) / NG.b, fz = (z - NG.z0) / NG.b; if (fx < 0 || fz < 0 || fx >= NG.nx - 1 || fz >= NG.nz - 1) return 0;
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, n = NG.nx;
    return (g[j * n + i] * (1 - u) + g[j * n + i + 1] * u) * (1 - v) + (g[(j + 1) * n + i] * (1 - u) + g[(j + 1) * n + i + 1] * u) * v; };
  /* giữ trực thăng trên ngọn cây + LÀM MƯỢT độ cao theo thời gian (lọc tam giác ±2 s trên đường bao "max(độ cao bay, ngọn cây + 9 m)")
     — trước đây độ cao bám địa hình/ngọn cây từng điểm nên máy bay nhấp nhô, giật khi lướt qua ở cảnh cận/trung (anh Thắng 04/12, C11) */
  /* mặt đất MƯỢT cho máy bay (lưới 25 m, mỗi nút = trung bình 5×5 điểm trong ô 60 m, nội suy song tuyến): hG có chỗ nhảy bậc 2–3 m
     (ghép ô địa hình) — máy bay bám hG từng điểm thì giật lên xuống. Chạm đất thì vẫn dùng hG thật. */
  const HS = new Map(), hS = (x, z) => { const b = 25, fx = x / b, fz = z / b, i = Math.floor(fx), k = Math.floor(fz), u = fx - i, v = fz - k;
    const nut = (a_, c_) => { const key = a_ * 100003 + c_; let h = HS.get(key); if (h === undefined) { h = 0; for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) h += Math.max(hG(a_ * b + p * 15, c_ * b + q * 15), 0); h /= 25; HS.set(key, h); } return h; };
    return nut(i, k) * (1 - u) * (1 - v) + nut(i + 1, k) * u * (1 - v) + nut(i, k + 1) * (1 - u) * v + nut(i + 1, k + 1) * u * v; };
  const tranhCay = (lich) => { const san = (r, d) => hS(r.x, r.z) + ngonCay(r.x, r.z) + d, hop = (r) => r && r.bay && !r.dat && !r.hong && !r.xuong;
    /* nâng = phần phải nâng lên cho qua ngọn cây (0 khi đang xuống thẳng / đậu) — lọc tam giác ±2,5 s nên vào/ra lúc hạ cánh, cất cánh không bị nhảy bậc */
    const nang = (q) => (hop(q) ? Math.max(0, san(q, 10) - q.y) : 0);
    return (w) => { const r = lich(w); if (!r || !r.bay || r.dat || r.hong) return r; let s = 0, n = 0;
      for (let d = -2.5; d <= 2.501; d += 0.25) { const k = 1 - Math.abs(d) / 2.75; s += (d ? nang(lich(w + d)) : nang(r)) * k; n += k; }
      r.y += s / n; if (hop(r)) r.y = Math.max(r.y, san(r, 4)); return r; }; };
  /* bay từ A tới B. Hạ cánh (cao1 < cao0): giảm tốc đều trên đoạn cuối D m, hạ dần tới điểm treo trên bãi (cao Hh, trên ngọn cây quanh bãi),
     rồi XUỐNG THẲNG TỪ TỪ trong T_XUONG giây (anh Thắng 04/12: "cảnh hạ cánh máy bay phải hạ từ từ xuống đất") */
  const giamD = (L) => Math.min(380, L * 0.4), T_XUONG = 8;
  const bayTo = (A, B_, w0, toc, cao0, cao1, ha = 0, j = 0, qua = null, Dmax = 380) => {
    /* qua: các điểm đi qua (đường cong CatmullRom, tham số theo độ dài cung) — dùng cho đoạn "chuyển hướng" C08; không có thì bay thẳng */
    const cv = qua && qua.length ? new THREE.CatmullRomCurve3([A, ...qua, B_].map((p) => V3(p.x, 0, p.z)), false, 'centripetal') : null;
    const L = cv ? cv.getLength() : A.distanceTo(B_) || 1, ha_ = cao1 < cao0, D = ha_ ? Math.min(Dmax, L * 0.4) : 0, Ta = (L + D) / toc, T = Ta + (ha_ ? T_XUONG : 0);
    const yaw0 = Math.atan2(B_.x - A.x, B_.z - A.z), yawT = (k) => { if (!cv) return yaw0; const g = cv.getTangentAt(Math.min(1, Math.max(0, k))); return Math.atan2(g.x, g.z); }, yawB = yawT(1);
    let Hh = null; const treo = () => Hh !== null && NG.g ? Hh : (Hh = NG.g ? Math.max(16, [[0, 0], [25, 0], [-25, 0], [0, 25], [0, -25]].reduce((m, [a_, b_]) => Math.max(m, ngonCay(B_.x + a_, B_.z + b_)), 0) + 9) : null) ?? 24;
    const f = (w) => { const t = w - w0; if (t < 0 || t > T * 1.6) return null; let s, v = toc;
      if (!ha_) s = Math.min(L, t * toc); else { const t1 = (L - D) / toc; if (t <= t1) s = t * toc; else { const tg = Math.min(t - t1, 2 * D / toc); s = L - D + toc * tg - toc * toc * tg * tg / (4 * D); v = toc - toc * toc * tg / (2 * D); } }
      const k = s / L, pt = cv ? cv.getPointAt(Math.min(1, k)) : null, x = pt ? pt.x : A.x + (B_.x - A.x) * k, z = pt ? pt.z : A.z + (B_.z - A.z) * k, con = L - s, xong = t >= T;
      const chuan = hS(x, z) + (ha_ ? (Math.max(hG(B_.x, B_.z), 0) - hS(B_.x, B_.z)) * (1 - sstep(0, Math.max(D, 60), con)) : 0);
      const yaw = yawT(k), roll = cv ? Math.max(-0.42, Math.min(0.42, -Math.atan(v * v * (((yawT(k + 30 / L) - yaw + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) / 30 / 9.8))) : 0;
      if (ha_) { const hh = treo(); if (t >= Ta) { const q = sstep(0, 1, (t - Ta) / T_XUONG); return { bay: true, x: B_.x, y: Math.max(hG(B_.x, B_.z), 0) + cao1 + hh * (1 - q), z: B_.z, yaw: yawB, pitch: -0.03 * (1 - q), roll: 0, xong, xuong: true }; }
        const cao = hh + (cao0 - hh) * sstep(0, D * 1.15, con); return { bay: true, x, y: chuan + cao, z, yaw, pitch: con > D ? 0.12 : -0.1 * Math.sin(Math.PI * (1 - con / D)), roll: roll * Math.min(1, con / D), xong }; }
      const cao = xong ? cao1 : cao0 + (cao1 - cao0) * sstep(1 - ha, 1, k);
      return { bay: true, x, y: chuan + cao, z, yaw, pitch: xong ? 0 : 0.12, roll, xong }; };
    f.yawB = yawB; f.Ta = Ta; return f; };
  /* cất cánh: lên thẳng vài giây rồi mới tăng tốc, bay thấp dần lên 160 m (6 giây đầu không ép theo ngọn cây — đang lên thẳng giữa bãi trống) */
  const catCanh = (B2, C2, w0, toc) => { const L = B2.distanceTo(C2) || 1, yaw = Math.atan2(C2.x - B2.x, C2.z - B2.z), a = 2.6, tA = toc / a, t0 = 3.5;
    return (w) => { const t = w - w0; if (t < 0) return null; const tt = Math.max(0, t - t0), s = tt < tA ? a * tt * tt / 2 : a * tA * tA / 2 + toc * (tt - tA); if (s > L) return null;
      const k = s / L, x = B2.x + (C2.x - B2.x) * k, z = B2.z + (C2.z - B2.z) * k, h = 160 * sstep(0, 26, t) ** 0.8, g0 = Math.max(hG(B2.x, B2.z), 0);
      return { bay: true, x, y: hS(x, z) + (g0 - hS(B2.x, B2.z)) * (1 - sstep(0, 250, s)) + h, z, yaw, pitch: t < t0 ? 0 : -0.1 * sstep(t0, t0 + 3, t), roll: 0, xuong: t < 6 }; }; };
  /* đội hình trực thăng: bay từ A tới bãi B (đội hình hai hàng so le), hạ cánh (treo rồi xuống thẳng), đậu (cánh quạt quay), cất cánh đi theo hướng ra */
  const doiTruc = (ma, n, A, B_, wDen, toc, ra, wDi, gian = 30, qua = null, Dmax = 380, tre = 0.8) => Array.from({ length: n }, (_, i) => { const yaw = Math.atan2(B_.x - A.x, B_.z - A.z), sd = i % 2 ? 1 : -1, lui = Math.floor(i / 2) * gian * 1.3, ngang = sd * (gian * 0.7 + (i % 3) * 4);
    const thuTu = ra && (B_.x - A.x) * (ra.x - B_.x) + (B_.z - A.z) * (ra.z - B_.z) < 0 ? n - 1 - i : i;   /* cất cánh: chiếc nào ở phía hướng ra thì đi trước */
    const oY = (p, y) => p.clone().add(V3(Math.cos(y) * ngang - Math.sin(y) * lui, 0, -Math.sin(y) * ngang - Math.cos(y) * lui)), o = (p) => oY(p, yaw);
    /* có đường vòng (qua): đội hình xoay theo hướng bay tại từng điểm (mỗi chiếc một đường song song) — không dịch cứng cả đường, để khỏi cắt nhau khi vòng */
    const goc = qua && qua.length ? (() => { const P_ = [A, ...qua, B_].map((p) => V3(p.x, 0, p.z)), cv = new THREE.CatmullRomCurve3(P_, false, 'centripetal'); return P_.map((_, k) => { const g = cv.getTangent(k / (P_.length - 1)); return Math.atan2(g.x, g.z); }); })() : null;
    const A2 = goc ? oY(A, goc[0]) : o(A), B2 = goc ? oY(B_, goc[goc.length - 1]) : o(B_), Q2 = goc ? qua.map((q, k) => oY(q, goc[k + 1])) : null;
    B2.y = hG(B2.x, B2.z); KHONG_CAY.push([B2.x, B2.z, 22]); const w0 = wDen - bayTo(A2, B2, 0, toc, 140, 0, 0.3, 0, Q2, Dmax).Ta - T_XUONG - (n - 1 - i) * tre;
    const den = bayTo(A2, B2, w0, toc, 140, 0, 0.3, 0, Q2, Dmax), di = ra ? catCanh(B2, o(ra), wDi + thuTu * 1.2, toc * 0.8) : null, dat = { bay: true, x: B2.x, y: B2.y + 0.02, z: B2.z, yaw: den.yawB, pitch: 0, roll: 0, dat: true };
    const X = khiTai(ma, tranhCay((w) => { if (w < w0) return null; if (w < wDen - (n - 1 - i) * tre) return den(w);
      if (w < wDi + thuTu * 1.2 || !di) return dat; return di(w); }), { quay: true, i });
    X.bai = B2; X.yawBai = den.yawB; X.wDat = wDen - (n - 1 - i) * tre; return X; });
  /* trực thăng vũ trang bay vòng (UH-1B), từ w0 tới w1, tâm c, bán kính r, cao h */
  const bayVong = (ma, c, r, h, w0, w1, j = 0, toc = 42) => khiTai(ma, tranhCay((w) => { if (w < w0 || w > w1) return null; const a = (w - w0) * toc / r + j * 2.1, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r;
    return { bay: true, x, y: hS(x, z) + h + Math.sin(w * 0.4 + j) * 6, z, yaw: a + Math.PI / 2, pitch: 0.08, roll: -0.28 }; }), { quay: true });
  const BAI = { A: [] };
  Object.assign(KICH, { c47: [14, 9], m2a1: [1.2, 3] });
  /* L-19 Bird Dog (dựng bằng mã, giản lược: thân, cánh trên, đuôi, cánh quạt) — MINH HOẠ, chưa có mẫu kho */
  const L19 = (() => { const g = new THREE.Group(), m = mat(0x7d8270), m2 = mat(0x3a3a36);
    const than_ = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.25, 7.6, 8).rotateX(Math.PI / 2), m); than_.position.set(0, 1.4, 0); g.add(than_);
    const canh = new THREE.Mesh(new THREE.BoxGeometry(11, 0.12, 1.6), m); canh.position.set(0, 2.15, 0.8); g.add(canh);
    const duoi = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 0.9), m); duoi.position.set(0, 1.5, -3.6); g.add(duoi);
    const lai = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.2, 1.0), m); lai.position.set(0, 2.0, -3.6); g.add(lai);
    const kinh = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.6, 1.6), mat(0x9fb4bf)); kinh.position.set(0, 1.85, 1.2); g.add(kinh);
    const quat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.06), m2); quat.position.set(0, 1.4, 3.9); g.add(quat); g.userData.quat = quat;
    g.visible = false; scene.add(g); return g; })();
  const L19_bay = (w) => { if (w > H('C08').t1 || w < 4) return null; const c = Pm(-300, 500), r = 1500, a = w * 38 / r, x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r;
    return { x, y: 320 + Math.sin(w * 0.05) * 20, z, yaw: a + Math.PI / 2, roll: -0.25 }; };
  /* đợt trực thăng vận 1 (Hồi 4): từ hướng đông (sân bay Thân Cửu Nghĩa — ngoài sa bàn) xuống bãi Mỹ Thành (ƯỚC LƯỢNG) */
  const TR = {};
  TR.c4 = doiTruc('uh34d', 10, Pm(5600, 1800), P.lzMT, M('C04', 1) + 7, 46, Pm(5600, 3200), M('C04', 3) + 2, 34);
  /* Hồi 2: hoạt cảnh minh hoạ chiến thuật — một tốp đổ quân xuống ruộng xa phía đông nam */
  TR.c2 = doiTruc('uh34d', 4, Pm(5400, -500), Pm(2600, -2600), M('C02', 2) + 4, 44, Pm(5600, -3600), M('C02', 4) + 1, 34);
  /* đợt trực thăng vận vào bãi phía tây Ấp Bắc (Hồi 5): hạ thấp, bị đánh trả; một chiếc buộc hạ xuống ruộng, một chiếc hỏng tại bãi, một chiếc nghiêng cánh thoát ra.
     Số máy bay, chiếc nào trúng đạn, chỗ rơi: MINH HOẠ (nguồn chỉ nêu tổng số 5 trực thăng bị bắn rơi trong trận — QĐND) */
  { const A = Pm(5200, 2600), B_ = P.lz2, wDen = M('C05', 3) + 1.5, wDi = M('C05', 4) + 0.5;
    TR.c5 = doiTruc('uh34d', 8, A, B_, wDen, 46, Pm(-5200, 3400), wDi, 34);
    const giu = (X, wHong) => { const f = X.lich; X.lich = (w) => { const r = f(w); if (w > wHong && X.bai) return { bay: true, x: X.bai.x, y: X.bai.y + 0.02, z: X.bai.z, yaw: X.yawBai + 0.3, pitch: 0.05, roll: 0.12, dat: true, hong: true, hongW: wHong }; return r; }; };
    giu(TR.c5[2], M('C05', 5) + 0.6); giu(TR.c5[5], M('C05', 5) + 3.2);
    /* chiếc trúng đạn lúc cất cánh: chao nghiêng, hạ khẩn cấp xuống ruộng cách bãi ~180 m */
    const X = TR.c5[7], f0 = X.lich, W = M('C05', 5) - 0.3;
    X.lich = (w) => { if (w < W || !X.bai) return f0(w); const a = clamp((w - W) / 6, 0, 1), c = X.bai.clone().add(V3(150, 0, -110)), x = X.bai.x + (c.x - X.bai.x) * a, z = X.bai.z + (c.z - X.bai.z) * a;
      const y = Math.max(hG(x, z), 0) + 26 * Math.sin(Math.PI * a) * (1 - a * 0.4); return { bay: true, x, y: a >= 1 ? hG(c.x, c.z) + 0.1 : y, z, yaw: X.yawBai + a * 2.4, pitch: 0.12 * a, roll: 0.35 * Math.sin(a * 5) * (1 - a) + 0.15 * a, dat: a >= 1, hong: true, hongW: W + 6 }; };
    X.cap = chay; for (const k of [2, 5]) TR.c5[k].cap = chay; }
  TR.vt = [0, 1, 2, 3].map((j) => bayVong('uh1b', P.apbac, 650 + j * 110, 140 + j * 15, M('C05', 1) - 3, H('C06').t1 + 2, j));
  TR.vt8 = [0, 1].map((j) => bayVong('uh1b', P.tanthoi, 700 + j * 120, 160, M('C06', 5) - 2, H('C08').t1, j));
  TR.c2v = [0, 1].map((j) => khiTai('uh34d', tranhCay(bayTo(Pm(-5200, -1200 + j * 60), Pm(5200, -900 + j * 60), H('C02').t0 + 1, 44, 130, 130, 0, j)), { quay: true }));
  /* Hồi 2: ba xe M113 minh hoạ "thiết xa vận" lội ruộng (phía nam, xa Ấp Bắc) */
  const XC2 = [0, 1, 2].map((i) => { const A = Pm(-2600 + i * 30, -2500 + i * 40), B_ = Pm(-600 + i * 30, -2700 + i * 40), Q = PATH([[A.x, A.z], [B_.x, B_.z]]);
    return khiTai('m113', (w) => { if (!trong(w, 'C02')) return null; const s = (w - H('C02').t0) * 5.2 - i * 26; if (s < 0) return null; const q = diemS(Q, s); return { x: q.x, z: q.z, yaw: huongS(Q, s), s }; }, { cap: bun, ph: i * 0.3 }); });
  /* Hồi 7: 13 xe M113 tiến qua ruộng nước từ phía tây; ba chiếc bị phá huỷ ở ba chỗ khác nhau; số còn lại khựng lại, lùi (không đột phá được) */
  const W7 = { di: H('C07').t0 + 1, toi: M('C07', 10) + 1, hong: { 2: M('C07', 9) + 1.5, 7: M('C07', 10) + 3, 11: M('C07', 12) + 0.6 } };
  XT.X = XT.lan.map((L, i) => { const Q = PATH([[L.A.x, L.A.z], [L.B.x, L.B.z]]), wh = W7.hong[i] || 1e9, tre = (i % 4) * 2.2;
    return khiTai('m113', (w) => { if (w < W7.di - 2 || w > H('C10').t1) return null; if (w > H('C09').t0 && !(i in W7.hong)) return null;
      const k = sstep(0, 1, (w - W7.di - tre) / (W7.toi - W7.di - tre)), lui = w > M('C07', 11) && !(i in W7.hong) ? clamp((w - M('C07', 11)) * 2.2, 0, 40) : 0;
      let s = Q.L * Math.min(k, i in W7.hong ? (wh - W7.di - tre) / (W7.toi - W7.di - tre) * 0.98 : 1) - lui; s = Math.max(0, s); const q = diemS(Q, s);
      return { x: q.x, z: q.z, yaw: huongS(Q, Math.max(6, s)), hong: w >= wh, hongW: wh, s }; }, { cap: (X, w, r) => { bun(X, w, r); chay(X, w, r); }, ph: i * 0.13 }); });
  /* pháo 105 mm (4 khẩu) */
  PB.X = [0, 1, 2, 3].map((k) => { const x = PB.c.x + (k - 1.5) * 22, z = PB.c.z + (k % 2) * 8, yaw = Math.atan2(P.apbac.x - x, P.apbac.z - z); return khiTai('m2a1', dungYen(x, z, yaw, 8), { cap: banNong }); });
  { const W = []; for (let w = M('C06', 6) - 0.5; w < H('C06').t1; w += 2.6) W.push(w); for (let w = M('C08', 4) - 0.5; w < M('C08', 7); w += 2.4) W.push(w); for (let w = M('C04', 0) + 3; w < M('C04', 1); w += 3.1) W.push(w);
    const dich = (b) => { const L = bam(b * 7, 1, 1) < 0.6 ? XOM.apbac : XOM.tanthoi, j = Math.floor(bam(b * 7, 1, 2) * (L.length - 1)), u = bam(b * 7, 1, 3), [ax, ay] = L[j], [bx, by] = L[j + 1];
      return Pm(ax + (bx - ax) * u + (bam(b * 7, 1, 4) - 0.5) * 160, ay + (by - ay) * u + (bam(b * 7, 1, 5) - 0.5) * 200); };
    PB.X.forEach((X, k) => lichBan(X, W.filter((_, i) => i % 4 === k), (b) => dich(b + k))); }
  /* C-47 thả dù xuống khu vực Tân Thới (Hồi 8): hai chiếc bay từ tây nam lên đông bắc; 2 × 16 người nhảy (MINH HOẠ số lượng) */
  const DU = { W: M('C08', 2) + 1.5, A: Pm(-5600, -600), B_: Pm(1800, 4200), nguoi: [] };
  DU.X = [0, 1].map((j) => khiTai('c47', (w) => { const t = w - DU.W + 26 - j * 9; if (t < 0 || t > 80) return null; const L = DU.A.distanceTo(DU.B_), s = t * 75, k = s / L; if (k > 1) return null;
      const x = DU.A.x + (DU.B_.x - DU.A.x) * k + j * 60, z = DU.A.z + (DU.B_.z - DU.A.z) * k + j * 40; return { bay: true, x, y: 240 + j * 20, z, yaw: Math.atan2(DU.B_.x - DU.A.x, DU.B_.z - DU.A.z), pitch: 0, roll: 0 }; }, { quay: true }));
  { const dz = P.dz, f = V3(DU.B_.x - DU.A.x, 0, DU.B_.z - DU.A.z).normalize();
    for (let j = 0; j < 2; j++) for (let i = 0; i < 16; i++) { const te = DU.W + j * 9 - 4 + i * 0.5, ox = (i - 8) * 0.5 * 75 * 0.5, p0 = dz.clone().add(f.clone().multiplyScalar((i - 8) * 18 + j * 70)).add(V3(j * 60, 0, j * 40));
      const p1 = p0.clone().add(V3((bam(i, j, 1) - 0.5) * 90, 0, (bam(i, j, 2) - 0.5) * 90)); DU.nguoi.push({ te, p0: p0.setY(240 + j * 20), p1, j: i + j * 16 }); } }
  const DU_TOC = 7.5;
  DU.vom = (() => { const g = new THREE.SphereGeometry(3.4, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1).translate(0, 4.2, 0), im = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ color: 0xc9c4ae, side: THREE.DoubleSide }), 32);
    im.count = 0; im.frustumCulled = false; scene.add(im); return im; })();
  const duViTri = (n, w) => { const t = w - n.te; if (t < 0) return null; const h0 = n.p0.y, fall = t < 2 ? 4.9 * t * t : 19.6 + (t - 2) * DU_TOC, k = clamp(t / 14, 0, 1);
    const x = n.p0.x + (n.p1.x - n.p0.x) * k, z = n.p0.z + (n.p1.z - n.p0.z) * k, g = hG(x, z), y = Math.max(g, h0 - fall); return { x, y, z, dat: y <= g + 0.01, mo: t > 1.6, t }; };
  /* L-19 cập nhật mỗi khung (không qua khiTai) */
  const l19Cap = (w) => { const r = L19_bay(w); L19.visible = !!r; if (!r) return; L19.position.set(r.x, r.y, r.z); L19.rotation.set(0, r.yaw, r.roll, 'YXZ'); L19.userData.quat.rotation.z = w * 60; L19.userData.r = r; };
  /* bùn bắn lên sau xích M113 (ruộng nước) */
  function bun(X, w, r) { if (!r || r.hong || r.bay) return; const p = X.o.position; if (!X.pt) { X.pt = p.clone(); X.dang = false; return; } const v = p.distanceTo(X.pt); X.pt.copy(p); X.dang = v > 0.02; if (!X.dang || !ganMay(p.x, p.z, 900)) return;
    const f = V3(Math.sin(r.yaw), 0, Math.cos(r.yaw)); for (let j = 0; j < 3; j++) { const u = (w * 1.3 + j / 3 + (X.ph || 0)) % 1, s = j % 2 ? 1 : -1;
      dom(false, j === 2 ? 0x8a9488 : 0x5e5444, p.x - f.x * (X.kich[1] + u * 5) + f.z * s * 1.2, p.y + 0.4 + u * 1.6 - u * u * 1.4, p.z - f.z * (X.kich[1] + u * 5) - f.x * s * 1.2, 1.2 + u * 3, 0.5 * (1 - u)); } }

  // ================================================================== ĐÁM ĐÔNG theo hồi — mọi người đặt qua dd(); động tác chiến đấu ghi '!'
  const quanh8 = (c, r, n, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 6.2832; return V3(c.x + Math.sin(a) * r, 0, c.z + Math.cos(a) * r); });
  /* nhóm từ điểm tập kết chạy (tiến công) tới vị trí bắn rồi bắn */
  const xungPhong = (ten, A, B_, w0, w, n, j0, nhin, rong = 22) => { const yaw = Math.atan2(B_.x - A.x, B_.z - A.z), cx = Math.cos(yaw), cz = -Math.sin(yaw);
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * (rong / Math.max(1, n - 1)), a = V3(A.x + cx * o, 0, A.z + cz * o), b = V3(B_.x + cx * o * 0.8 + (bam(i, j0, 1) - 0.5) * 6, 0, B_.z + cz * o * 0.8 + (bam(i, j0, 2) - 0.5) * 6);
      const L = a.distanceTo(b), k = clamp((w - w0 - i * 0.15) * TOC_CHAY / L, 0, 1); if (w < w0) { diToi(ten, a, a, 0, w, j0 + i, TOC_DI, 'di', 'dung', B_); continue; }
      const x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k; if (!ganMay(x, z, 650)) continue; const den = k >= 1, yw = den && nhin ? Math.atan2(nhin.x - x, nhin.z - z) : yaw;
      dd(ten, den ? (i % 3 === 1 ? '!quy' : '!ban') : '!chay', w, ph(i + j0), x, hG(x, z), z, yw, 1, j0 + i); } };
  /* người lên trực thăng: đi từ chỗ đứng tới cửa rồi khuất (Hồi 7) */
  const lenMayBay = (X, w, w0, n, j0) => { if (!X || !X.o || !X.o.visible) return; const p = X.o.position, f = X.o.rotation.y; for (let i = 0; i < n; i++) { const t0 = w0 + i * 2.2; if (w > t0 + 14) continue;
      const A = diaPhuong(p, f, 14 + (i % 3) * 2, -8 + i * 1.5), B_ = diaPhuong(p, f, 1.6, 0.5); if (w < t0) { dd('my', 'dung', w, ph(i), A.x, hG(A.x, A.z), A.z, Math.atan2(B_.x - A.x, B_.z - A.z), 1, j0 + i); continue; } const den = diToi('my', A, B_, t0, w, j0 + i, TOC_DI, 'di', 'dung'); } };
  /* lính rời trực thăng vừa đáp: chạy ra 18–26 m, toả thành hàng ngang, quỳ / đứng cảnh giới, rồi đi theo hướng 'huong' */
  const roiMayBay = (ten, X, w, wDap, n, j0, huong, toc = TOC_DI, wDi = 1e9, giu = false) => { if (!X || !X.bai) return; const p = X.bai, f = X.yawBai; if (w < wDap + 1.5 || !ganMay(p.x, p.z, 700)) return;
    for (let i = 0; i < n; i++) { const a = f + Math.PI / 2 * (i % 2 ? 1 : -1) + (i / n - 0.5) * 0.9, r = 3 + clamp((w - wDap - 1.5 - i * 0.4) * TOC_CHAY, 0, 20 + (i % 3) * 3), ra = r >= 20;
      let x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (w < wDap + 1.5 + i * 0.4) continue;
      if (w > wDi) { const d = (w - wDi) * toc; x += Math.sin(huong) * d; z += Math.cos(huong) * d; dd(ten, 'di', w, ph(i + j0), x, hG(x, z), z, huong, 1, j0 + i); continue; }
      dd(ten, ra ? (giu ? '!quy' : 'dung') : '!chay', w, ph(i + j0), x, hG(x, z), z, ra ? huong : a, 1, j0 + i); } };
  const CHIEN = () => [[M('C04', 4), H('C04').t1], [M('C05', 3) - 0.5, H('C05').t1], [M('C06', 3) - 0.3, M('C06', 5)], [M('C07', 8), H('C07').t1], [M('C08', 5), M('C08', 8)]];
  const dangDanh = (w) => CHIEN().some(([a, b]) => w > a && w < b);
  /* bộ binh đối phương: hàng ngang dò tiến qua ruộng (đi đúng tốc độ bước), tới lúc bị bắn thì nằm rạp / quỳ bắn */
  const hangNgang = (ten, A, B_, w0, wDung, w, n, rong, j0, nhin) => { const yaw = Math.atan2(B_.x - A.x, B_.z - A.z), cx = Math.cos(yaw), cz = -Math.sin(yaw), L = A.distanceTo(B_);
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * rong / Math.max(1, n - 1), lui = (i % 3) * 4; const k = clamp(((Math.min(w, wDung) - w0) * TOC_DI - lui) / L, 0, 1);
      const x = A.x + (B_.x - A.x) * k + cx * o, z = A.z + (B_.z - A.z) * k + cz * o; if (!ganMay(x, z, 700)) continue;
      const clip = w < w0 ? 'dung' : w < wDung ? 'di' : (i % 3 === 0 ? '!quy' : i % 3 === 1 ? '!nam' : '!ban');
      dd(ten, clip, w, ph(i + j0), x, hG(x, z), z, w >= wDung && nhin ? Math.atan2(nhin.x - x, nhin.z - z) : yaw, 1, j0 + i); } };
  DAM.push((t) => { const w = TW(t), id = sceneAt(t).id, sh = shotAt(t).id, danh = dangDanh(w), so = ['C01', 'C02', 'C03', 'C04', 'C05', 'C06', 'C07', 'C08', 'C09', 'C10'].indexOf(id);
    // ---- quân ta trong công sự (Hồi 1 → 8): chờ (đứng, không bắn) — bắn khi có lệnh (cửa sổ giao tranh)
    if (so <= 7) { const nS = (w) => (danh ? ['!ban', '!ban', '!quy', '!ban'] : ['dung']);
      trongHao(HB.S, 0, 1, 24, w, nS(w), Pm(-150, -700), 9000); trongHao(HB.T, 0, 1, 10, w, nS(w), P.lz2, 9030); trongHao(HB.N, 0, 1, 8, w, nS(w), P.lz2, 9045);
      trongHao(HB.TN, 0, 1, 14, w, nS(w), Pm(-1000, 1800), 9060); trongHao(HB.TS, 0, 1, 8, w, nS(w), Pm(-1150, 250), 9080); }
    // ---- Hồi 3: bàn chỉ huy — năm người đứng quanh bàn (không ai đi xuyên bàn); liên lạc đi lại sau rặng cây; các tổ đào công sự
    if (id === 'C03' || sh.startsWith('C10-03')) { const c = CH.c, VQ = [[-0.6, -1.3], [0.6, -1.3], [-0.6, 1.3], [0.6, 1.3], [-1.85, 0.1]];
      nhom('qgp', c, VQ.map(([x, z]) => [x, z, 'dung', Math.atan2(-x, -z)]), w, 0, 0, 9100);
      quaLai(c.clone().add(V3(-8, 0, 6)), Pm(-300, -60).add(V3(0, 0, 6)), w, 9106); quaLai(c.clone().add(V3(8, 0, 6)), Pm(500, -30), w, 9107); }
    // ---- Hồi 1, 9: người dân trong xóm (sáng sớm, sau trận)
    if (id === 'C01' || id === 'C09' || id === 'C10') { const L = [Pm(300, -30), Pm(-300, -70), Pm(650, -10)];
      L.forEach((c, g) => nhom('dan', c.clone().add(V3(0, 0, 20)), [[0, 0, 'dung', 2.6], [1.5, 0.6, 'dung', 2.8], [-1.6, 1.0, 'dung', 2.4]], w, 0, 0, 9150 + g * 3)); }
    // ---- Hồi 2: bộ binh rời trực thăng, tản ra (minh hoạ chiến thuật)
    if (id === 'C02') for (const [i, X] of TR.c2.entries()) roiMayBay('my', X, w, X.wDat, 6, 9200 + i * 6, 0.9, TOC_DI, 1e9, true);
    // ---- Hồi 4: đổ quân Mỹ Thành; cánh quân phía bắc tiến về Tân Thới; Bảo an từ phía nam (lộ Tân Hội) tiến về Ấp Bắc; nổ súng → khựng lại, nằm rạp
    if (so >= 3 && so <= 8) { const wB = M('C04', 4) + 0.5;
      for (const [i, X] of TR.c4.entries()) roiMayBay('my', X, w, X.wDat, 6, 9300 + i * 6, Math.PI, TOC_DI, 1e9, false);
      hangNgang('my', Pm(-1050, 1900), Pm(-1050, 1470), wB - 320 / TOC_DI, wB, w, 22, 220, 9400, P.tanthoi);
      hangNgang('my', Pm(330, -1000), Pm(300, -460), wB - 520 / TOC_DI, wB + 0.4, w, 26, 300, 9430, P.apbac);
      hangNgang('my', Pm(-420, -1050), Pm(-380, -520), wB - 500 / TOC_DI, wB + 1.0, w, 18, 200, 9460, P.apbac); }
    // ---- Hồi 5 →: lính rời trực thăng ở bãi phía tây Ấp Bắc, toả ra nằm rạp sau bờ ruộng
    if (so >= 4 && so <= 8) for (const [i, X] of TR.c5.entries()) roiMayBay('my', X, w, X.wDat, 7, 9500 + i * 7, Math.atan2(P.apbac.x - P.lz2.x, P.apbac.z - P.lz2.z), TOC_DI, 1e9, true);
    // ---- Hồi 6: mũi bộ binh phía bắc tiến vào Tân Thới, lọt vào cự li gần, bị đánh bật (chạy lùi)
    if (id === 'C06') { const A = Pm(-1000, 1760), B_ = Pm(-1000, 1470), wT = M('C06', 2) + 1, wLui = M('C06', 4) + 0.5;
      for (let i = 0; i < 20; i++) { const o = (i - 9.5) * 11, a = A.clone().add(V3(o, 0, 0)), b = B_.clone().add(V3(o * 0.8, 0, 0)), L = a.distanceTo(b);
        let x, z, clip, yaw; if (w < wLui) { const k = clamp(((w - (wT - L / TOC_DI)) * TOC_DI) / L, 0, 1); x = a.x + (b.x - a.x) * k; z = a.z + (b.z - a.z) * k; clip = k < 1 ? 'di' : (i % 2 ? '!quy' : '!ban'); yaw = Math.atan2(b.x - a.x, b.z - a.z); }
        else { const s = clamp((w - wLui - i * 0.15) * TOC_CHAY, 0, 120); x = b.x; z = b.z - s; clip = s > 0 && s < 120 ? '!chay' : '!nam'; yaw = Math.PI; }
        if (ganMay(x, z, 700)) dd('my', clip, w, ph(i), x, hG(x, z), z, yaw, 1, 9600 + i); } }
    // ---- Hồi 7: bộ binh theo sau xe M113; xe hỏng thì lính quanh xe nằm rạp
    if (id === 'C07' || id === 'C08') for (const [i, X] of XT.X.entries()) if (i % 2 === 0) kemXe('my', X, 4, w, 'di', ['!quy', '!nam', '!ban', '!nam'], 9700 + i * 4);
    // ---- Hồi 8: lính dù tiếp đất ở phía tây Tân Thới, gom lại, đi về phía ấp
    if (id === 'C08' || id === 'C09') for (const n of DU.nguoi) { const r = duViTri(n, w); if (!r || !ganMay(r.x, r.z, 1500)) continue;
      if (!r.dat) { dd('my', 'dung', w, ph(n.j), r.x, r.y - 0.2, r.z, 0.6, 1, 9800 + n.j); continue; }
      const tc = r.t - (n.p0.y - 19.6) / DU_TOC - 2, A = V3(r.x, 0, r.z), B_ = P.tanthoi.clone().add(V3(-300 + (n.j % 8) * 30, 0, 260)); diToi('my', A, B_, n.te + 30, w, 9800 + n.j, TOC_DI, 'di', '!quy', P.tanthoi); }
    // ---- Hồi 9: đêm — các tổ rời công sự, dìu thương binh, khiêng cáng, mang vũ khí, đi theo bờ rạch về phía đông nam (MINH HOẠ hướng)
    if (id === 'C09' || (id === 'C08' && w > M('C08', 9))) { const Q = RUT.Q, s0 = (w - M('C09', 1) + 4) * TOC_DI; if (s0 > -40) theoQ('qgp', Q, s0 + 60, 34, 2.4, 'di', w, 9900, 0.9);
      const Q2 = RUT.Q2, s2 = (w - M('C09', 1) + 2) * TOC_DI; if (s2 > -40) theoQ('qgp', Q2, s2 + 40, 22, 2.4, 'di', w, 9950, 0.9);
      if (w < M('C09', 1) + 3) { trongHao(HB.S, 0, 1, 10, w, ['dung'], Pm(-150, -700), 9990); } }
    // ---- Hồi 10: sau trận, bộ đội và dân quân đứng ở trận địa (MINH HOẠ)
    if (id === 'C10') { const c = Pm(-300, -150); nhom('qgp', c, Array.from({ length: 10 }, (_, i) => [(i % 5 - 2) * 2.2, Math.floor(i / 5) * 2.6, 'dung', Math.PI + (i - 4.5) * 0.08]), w, 0, 0, 10000); } });
  /* đường rút quân (Hồi 9): dọc bờ rạch Ấp Bắc về phía đông, rẽ đông nam; từ Tân Thới theo rạch sang đông (MINH HOẠ) */
  const RUT = {}; { const L = DUOI([[-600, -60], [-200, -68], [220, -20], [560, 0], [960, 36], [1500, -150], [2200, -600], [2900, -900]]); chanDuong(L, 4, 5); RUT.Q = PATH(L);
    const L2 = DUOI([[-1500, 1185], [-950, 1255], [-500, 1300], [-150, 1330], [400, 1000], [1000, 300], [1500, -150]]); chanDuong(L2, 4, 5); RUT.Q2 = PATH(L2); }
  /* cáng thương binh (Hồi 9): khung cáng giữa hai người khiêng, đi theo hàng (MINH HOẠ, không đồ hoạ thương vong) */
  const CANG = Array.from({ length: 4 }, () => { const g = new THREE.Mesh(VT.gop([[VT.hop(0.62, 0.06, 2.1).translate(0, 0, 0), 0x6b6a4e], [VT.hop(0.05, 0.05, 2.7).translate(-0.33, 0.03, 0), 0x5a4630], [VT.hop(0.05, 0.05, 2.7).translate(0.33, 0.03, 0), 0x5a4630], [VT.hop(0.5, 0.22, 1.6).translate(0, 0.14, 0.05), 0x4f5a3a]]), VT.vc); g.visible = false; scene.add(g); return g; });
  const cangCap = (w) => { const on = trong(w, 'C09'); CANG.forEach((g, k) => { g.visible = false; if (!on) return; const s = (w - M('C09', 1) + 4) * TOC_DI + 60 - (6 + k * 7) * 2.4 - 1.2; if (s < 0) return;
      const q = diemS(RUT.Q, s); if (!ganMay(q.x, q.z, 600)) return; g.visible = true; g.position.set(q.x, hG(q.x, q.z) + 0.95, q.z); g.rotation.y = huongS(RUT.Q, s); }); };
  /* cháy nhà trong xóm (Hồi 6 cuối → 9): lửa, khói (không đồ hoạ thương vong) */
  const CHAY = [[-300, -40], [180, -70], [520, -30], [-1250, 1200], [-700, 1300]].map(([x, y]) => Pm(x, y));

  // ================================================================== CẬP NHẬT MỖI KHUNG
  KS.cap = (t, dt) => { try {
    const w = TW(t), scn = sceneAt(t), shot = shotAt(t), cp = camera.position; nDen = 0; for (const l of DEN) l.intensity = 0;
    for (const V of VUNG) { const d = Math.hypot(cp.x - V.cx, cp.z - V.cz), gan = d < 9000 + V.R; V.mesh.visible = gan; V.meshXa.visible = !gan; }
    xeCap(w); l19Cap(w); RUNG.cap(t); NHA.cap(); cangCap(w);
    /* vòm dù */
    { let n = 0; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); if (trong(w, 'C08') || trong(w, 'C09', 0, 0)) for (const nn of DU.nguoi) { const r = duViTri(nn, w); if (!r || !r.mo || r.dat) continue;
        DU.vom.setMatrixAt(n++, m4.compose(V3(r.x, r.y - 0.2, r.z), q.setFromAxisAngle(V3(0, 1, 0), nn.j), V3(1, 1, 1))); } DU.vom.count = n; DU.vom.instanceMatrix.needsUpdate = true; }
    tiaCap(w); noVe(w, cp);
    { const cao_ = cp.y - hG(cp.x, cp.z); for (const x of MT) { const on = appMode !== 'explore' && t >= x.t0 && t < x.t1 && cao_ > x.cao; muiTenLienDat(x.m, on, on ? sstep(x.t0, x.t0 + 2.2, t) : 0); } }
    /* rốc két trực thăng vũ trang, pháo: khói đọng trên rặng cây; nhà cháy */
    if (w > M('C06', 6) && w < H('C10').t0) for (const [k, p] of CHAY.entries()) { if (cp.distanceTo(p) > 5000) continue; const y = hG(p.x, p.z);
      for (let j = 0; j < 4; j++) { const u = (w * 0.12 + j / 4 + k * 0.17) % 1; dom(false, 0x3a3631, p.x + u * 20, y + 5 + u * 70, p.z - u * 8, 8 + u * 30, 0.42 * (1 - u)); }
      if (w > M('C08', 6)) dom(true, 0xff8a3a, p.x, y + 2.5, p.z, 6 + Math.sin(w * 7 + k) * 1.2, 0.55); }
    coBay(t); ovCap(t, shot); domXong();
  } catch (e) { if (!KS.loi) { KS.loi = 1; console.error('dàn cảnh Ấp Bắc', e); } } };
  /* rốc két UH-1 vũ trang bắn xuống rặng cây (Hồi 5 câu 1–3, Hồi 6 câu 5), loạt súng máy */
  for (let w = M('C05', 1) + 0.5; w < M('C05', 3); w += 1.3) { const L = bam(w * 3, 2, 1) < 0.7 ? XOM.apbac : XOM.tanthoi, j = Math.floor(bam(w * 3, 2, 2) * (L.length - 1)), u = bam(w * 3, 2, 3), [ax, ay] = L[j], [bx, by] = L[j + 1]; no(w, Pm(ax + (bx - ax) * u, ay + (by - ay) * u + (bam(w, 2, 4) - 0.5) * 120), 7); }
  for (let w = M('C06', 5) + 0.5; w < M('C06', 6); w += 1.6) no(w, Pm(-1300 + bam(w, 4, 1) * 800, 1200 + bam(w, 4, 2) * 160), 7);

  // ---------------------------------------------------------------- vệt đạn (ta xanh lục, đối phương đỏ cam)
  const diemHao = (Pp, n, dy = 1.0) => Array.from({ length: n }, (_, i) => { const q = haoDiem(Pp, (i + 0.5) / n); return V3(q.x, hG(q.x, q.z) + dy, q.z); });
  const dongRuong = (x0, y0, x1, y1, n) => Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n; return Pm(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u).add(V3(0, 0.6, 0)); });
  { const A_ = diemHao(HB.TN, 10), B_ = dongRuong(-1160, 1470, -940, 1470, 8); TIA.nguon.push((w) => (w > M('C04', 4) && w < H('C04').t1) || (w > M('C06', 3) - 0.3 && w < M('C06', 5)) ? [A_, B_, 0.55] : null); }
  { const A_ = diemHao(HB.S, 14), B_ = dongRuong(150, -460, 450, -460, 10).concat(dongRuong(-520, -520, -280, -520, 6)); TIA.nguon.push((w) => (w > M('C04', 4) && w < H('C04').t1) || (w > M('C05', 3) && w < H('C05').t1) ? [A_, B_, 0.6] : null); }
  { const A_ = diemHao(HB.T, 8).concat(diemHao(HB.N, 6)); TIA.nguon.push((w) => { if (!(w > M('C05', 3) - 0.5 && w < H('C05').t1 + 2)) return null; const B_ = TR.c5.filter((X) => X.o && X.o.visible).map((X) => X.o.position.clone().add(V3(0, 2, 0))); return B_.length ? [A_, B_, 0.62] : null; }); }
  { const A_ = diemHao(HB.T, 8).concat(diemHao(HB.N, 6), diemHao(HB.S, 4)); TIA.nguon.push((w) => { if (!(w > M('C07', 4) && w < H('C07').t1)) return null; const B_ = XT.X.filter((X) => X.o && X.o.visible).map((X) => X.o.position.clone().add(V3(0, 2.4, 0)));
    return B_.length ? (w > M('C07', 8) ? [A_, B_, 0.5] : [A_, B_, 0.08]) : null; }); }
  { const A_ = diemHao(HB.TN, 8).concat(diemHao(HB.TS, 6), diemHao(HB.S, 6)); TIA.nguon.push((w) => (w > M('C08', 5) && w < M('C08', 8) ? [A_, dongRuong(-1700, 1500, -1300, 1500, 6).concat(dongRuong(-200, -480, 300, -470, 6)), 0.55] : null)); }

  // ================================================================== MŨI TÊN TRÊN ĐỊA HÌNH (trắng 0,9 — hướng MINH HOẠ, một khối liền)
  { const CAO = 260, RR = 70, BC = 120, mtTB = (id, L, cao = CAO, r = RR, d = 0.3) => { const a = ST(id); L.forEach((pts, i) => mtDat(pts.map(([x, y]) => xy(x, y)), a.t0 + d + i * 0.35, a.t1, cao, r, BC)); };
    mtTB('C04-01', [[[5800, 1900], [2500, 2400], [-700, 2500]], [[-900, 2400], [-1000, 1520]], [[300, -2600], [310, -500]]], 300, 80);
    mtTB('C04-06', [[[-1000, 2100], [-1000, 1520]], [[330, -1400], [310, -520]], [[-420, -1400], [-380, -560]], [[-2400, 400], [-1250, 250]]], 200, 60);
    mtTB('C05-06', [[[5200, 2600], [1500, 900], [-1050, 300]]], 220, 60);
    mtTB('C06-01', [[[-1000, 2200], [-1000, 1480]]], 160, 46);
    mtTB('C07-06', [[[-2600, 120], [-1700, 100], [-1000, 60]], [[-2600, -300], [-1800, -220], [-1000, -180]], [[-2600, 500], [-1800, 450], [-1000, 320]]], 160, 46);
    mtTB('C08-01', [[[-5600, -600], [-2600, 1100], [-2050, 1480]]], 220, 60);
    mtTB('C09-05', [[[-300, -60], [960, 36], [2200, -600], [3000, -950]], [[-1300, 1220], [-150, 1330], [1000, 300]]], 220, 60);
    mtTB('C02-05', [[[5600, -200], [3000, -2300]], [[-3000, -2500], [-800, -2700]]], 300, 80); }

  // ================================================================== LỚP PHỦ CHỮ (tựa đề, đồng hồ giờ trận, thẻ số liệu — theo nguồn ghi rõ)
  const OV = document.createElement('div'); OV.id = 'abOv'; document.body.append(OV);
  const st = document.createElement('style'); st.textContent = `#abOv{position:fixed;inset:0;pointer-events:none;z-index:28}
#abOv .k{position:absolute;opacity:0;transition:opacity .6s;color:#f3ead6;font-family:'Be Vietnam Pro',system-ui,sans-serif;text-shadow:0 1px 4px rgba(0,0,0,.8)}
#abOv .k.on{opacity:1}
#abOv .dh{right:max(16px,2.5vw);top:16%;background:rgba(24,20,15,.88);border:1px solid #c9a24a;border-radius:12px;padding:10px 16px;text-align:right}
#abOv .dh b{display:block;font-size:clamp(30px,5vw,58px);font-weight:800;color:#ffe9a8;letter-spacing:.04em;font-variant-numeric:tabular-nums}
#abOv .dh i{display:block;font-style:normal;font-size:13px;color:#e8dcbf}
#abOv .tk{left:50%;transform:translateX(-50%);top:12%;width:min(560px,92vw);background:rgba(24,20,15,.9);border:1px solid #c9a24a;border-left:5px solid #c9a24a;border-radius:10px;padding:12px 16px}
#abOv .tk h4{margin:0 0 6px;font-size:clamp(15px,1.8vw,20px);color:#ffe9a8}#abOv .tk p{margin:3px 0;font-size:14px;color:#efe4c8}#abOv .tk small{display:block;margin-top:6px;color:#c9b88f;font-size:11.5px}
#abOv .tk b{color:#ffd877;font-size:1.15em}
#abOv .td{left:50%;top:40%;transform:translate(-50%,-50%);text-align:center;width:92vw}
#abOv .td b{display:block;font-size:clamp(26px,5.4vw,72px);font-weight:800;color:#ffe9a8;letter-spacing:.03em;line-height:1.1}
#abOv .td i{display:block;margin-top:10px;font-style:normal;font-size:clamp(15px,2vw,24px);color:#f3ead6}
@media (max-width:700px){#abOv .tk{top:14%}#abOv .dh{top:12%}}`;
  document.head.append(st);
  const the = (cls, html) => { const d = document.createElement('div'); d.className = 'k ' + cls; d.innerHTML = html; OV.append(d); return d; };
  const dh = the('dh', '<b>5:30</b><i>2/1/1963 · Ấp Bắc</i>');
  const tdMo = the('td', '<b>ẤP BẮC 1963</b><i>Mười bốn giờ đối đầu trực thăng và thiết giáp · Không gian lịch sử · Học Lịch Sử</i>');
  const tdKet = the('td', '<b>ẤP BẮC · 2/1/1963</b><i>Một ngày chiến đấu · Không gian lịch sử · Học Lịch Sử</i>');
  const tk9 = the('tk', '<h4>Theo Bảo tàng Lịch sử Quốc gia</h4><p>Phía ta: <b>12</b> chiến sĩ hy sinh, <b>13</b> người bị thương.</p><p><b>11</b> thường dân thiệt mạng, nhiều người bị thương.</p><small>Nguồn: SRC01 · Hình ảnh trên sa bàn là tái dựng mô phỏng, không đồ hoạ thương vong.</small>');
  const tk10 = the('tk', '<h4>Theo tổng kết của Báo Quân đội nhân dân</h4><p>Loại khỏi vòng chiến đấu khoảng <b>450</b> quân đối phương.</p><p>Bắn rơi <b>5</b> trực thăng, phá huỷ <b>3</b> xe M113.</p><p>Lực lượng ta khoảng <b>350</b> người — chỉ huy: đồng chí Nguyễn Văn Điều (Hai Hoàng).</p><small>Nguồn: SRC02 · Bảo tàng Lịch sử Quốc gia nêu số trực thăng theo phạm vi thống kê rộng hơn (SRC01).</small>');
  const GIO = [['C04', 0, '5:30', 'Sáng 2/1/1963 · máy bay L-19 xuất hiện'], ['C07', 0, '13:00', 'Đầu giờ chiều 2/1/1963'], ['C08', 7, '20:00', 'Tối 2/1/1963 · kết thúc 14 giờ chiến đấu']];
  const ovCap = (t, shot) => { const f = appMode === 'film'; let g = null; for (const x of GIO) if (f && t >= M(x[0], x[1]) - 0.3 && t < M(x[0], x[1]) + 4.5) g = x;
    dh.classList.toggle('on', !!g); if (g) { dh.querySelector('b').textContent = g[2]; dh.querySelector('i').textContent = g[3]; }
    tdMo.classList.toggle('on', f && t > 6.2 && t < 11.5); tdKet.classList.toggle('on', f && t > M('C10', 5) - 0.3);
    tk9.classList.toggle('on', f && t > M('C09', 5) - 0.2 && t < M('C09', 6) + 1); tk10.classList.toggle('on', f && t > M('C10', 1) - 0.3 && t < M('C10', 3)); };

  // ================================================================== GHIM tên khí tài, địa danh
  GHIM_SAU.push(() => { const gx = (ten, get, dy, xa, cls = 'hero ly') => { const L = addLabel(ten, 0, 0, cls, { grp: 'hero', maxDist: xa }); L.dyn = () => { try { return get(); } catch (e) { return null; } }; L.dy = dy; return L; };
    const kt = (L, ten, dich = false, xa = 1500) => gx(ten, () => { const X = L.find((X) => X.o && X.o.visible); return X ? X.o.position : null; }, 5, xa, dich ? 'hero ly dich' : 'hero ly');
    kt([...TR.c4, ...TR.c5, ...TR.c2], 'Trực thăng chở quân (mẫu H-34 dùng tạm — trận Ấp Bắc là H-21 "trực thăng chuối", chưa có mẫu)', true, 3000);
    kt([...TR.vt, ...TR.vt8], 'Trực thăng vũ trang UH-1 (quân đội Mỹ)', true, 3000); kt(XT.X, 'Xe bọc thép M113 (quân đội Sài Gòn)', true, 1600); kt(XC2, 'Xe bọc thép M113 (minh hoạ thiết xa vận)', true, 1200);
    kt(DU.X, 'Máy bay vận tải C-47 thả dù', true, 4000); kt(PB.X, 'Pháo 105 mm của đối phương (vị trí MINH HOẠ)', true, 1500);
    gx('Máy bay trinh sát L-19 (mẫu dựng tạm)', () => (L19.visible ? L19.position : null), 4, 3000, 'hero ly dich');
    for (const h of HAO) if (h.ten) { const q = haoDiem(h.pts, 0.5); const L = gx(h.ten, () => V3(q.x, hG(q.x, q.z), q.z), 3, 900); L.show = () => appMode !== 'film'; }
    const NHO = new Set(['lz2', 'dz', 'lzMT', 'phao']);
    for (const [k, A] of anchors) if (A.label) { A.label.maxDist = NHO.has(k) ? 7000 : 9e5; A.label.show = () => appMode !== 'film' || /Đại toàn|Toàn/.test(shotAt(T).size || ''); } });
  // ================================================================== BẦU TRỜI theo hồi (đồng bằng Mỹ Tho, đầu tháng Giêng — MINH HOẠ)
  Object.assign(SKY, {
    'Khô sáng': { top: '#4c84c4', hor: '#c4d2dc', low: '#a8a088', ground: '#6e6048', fog: 0.000055, el: 38, az: 120, sun: '#fff0d8', si: 1.9, hs: '#c0ccd8', hg: '#5c5038', hi: 0.95, cover: 0.25, cc: '#ffffff', cs: '#a8a8a8', exp: 0.86, size: 180, glow: 0.2 },
    'Khô trưa': { top: '#4a80c0', hor: '#ccd6de', low: '#b0a48c', ground: '#6e6048', fog: 0.00005, el: 62, az: 170, sun: '#fffaf0', si: 2.05, hs: '#c4d0dc', hg: '#5c5038', hi: 1.0, cover: 0.22, cc: '#ffffff', cs: '#a8a8a8', exp: 0.86, size: 170, glow: 0.18 },
    'Chiều': { top: '#4a78b4', hor: '#e0c8a4', low: '#a8947a', ground: '#5e5240', fog: 0.00006, el: 22, az: 245, sun: '#ffd9a8', si: 1.7, hs: '#b8c0cc', hg: '#55493a', hi: 0.9, cover: 0.35, cc: '#fff0dc', cs: '#9a948c', exp: 0.92, size: 420, glow: 0.6 },
    'Khói súng': { top: '#7c8088', hor: '#c8bca4', low: '#9c8c74', ground: '#5c5040', fog: 0.0001, el: 26, az: 230, sun: '#ffe0b4', si: 1.5, hs: '#b4b0a8', hg: '#4c4234', hi: 0.95, cover: 0.65, cc: '#d8ccb8', cs: '#8a8070', exp: 0.96, size: 500, glow: 0.55 },
  });
  SKYKEYS.length = 0;
  SKYKEYS.push([0, 'Rạng đông', 0.01], [M('C01', 4), 'Khô sáng', 8], [H('C02').t0, 'Khô sáng', 0.01], [H('C03').t0, 'Khô sáng', 0.01],
    [H('C04').t0, 'Rạng đông', 0.01], [M('C04', 2), 'Khô sáng', 6], [H('C05').t0, 'Khô sáng', 0.01], [M('C05', 3), 'Khói súng', 6],
    [H('C06').t0, 'Khô trưa', 0.01], [M('C06', 6), 'Khói súng', 5], [H('C07').t0, 'Khô trưa', 0.01], [M('C07', 9), 'Khói súng', 6],
    [H('C08').t0, 'Chiều', 0.01], [M('C08', 6), 'Hoàng hôn', 6], [M('C08', 8), 'Đêm', 6], [H('C09').t0, 'Đêm', 0.01], [H('C10').t0, 'Khô sáng', 0.01]);
  SKYKEYS.sort((a, b) => a[0] - b[0]);
  KS.dem = (t) => { let k = SKYKEYS[0]; for (const x of SKYKEYS) if (t >= x[0]) k = x; return k[1] === 'Đêm'; };

  // ================================================================== MÁY QUAY — mỗi cú có chủ thể, đúng cỡ cảnh; cú 'Cxx-yy.k' lấy kho trung – cận của hồi
  const C = {};
  const quanh = (c, r, h, a0, a1, fov = 42, h1) => (u) => { const [p, l, f] = orbit(c, r, h, a0, a1, fov, h1)(u); return [tren(p, 3), l, f]; };
  const vat = (lay, lx, ly, lz, tx, ty, tz, fov = 40, l2) => (u, t) => { const o = typeof lay === 'function' ? lay(t) : lay; const O = o && o.o !== undefined ? o.o : o; if (!O || !(O.visible || O.userData.xa)) return null; const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, O.rotation.y, 0));
    const off = l2 ? V3(lerp(lx, l2[0], ease(u)), lerp(ly, l2[1], ease(u)), lerp(lz, l2[2], ease(u))) : V3(lx, ly, lz); const p = off.applyQuaternion(q).add(O.position); const g = V3(tx, ty, tz).applyQuaternion(q).add(O.position); return [tren(p, 0.6), g, fov]; };
  const cao = (p, dy) => p.clone().setY(Math.max(hG(p.x, p.z), tideNow) + dy);
  const nhinDiem = (c, a, d, h, fov = 46, dy = 1.4) => (u) => { const aa = a + u * 0.25; return [cao(V3(c.x + Math.sin(aa) * d, 0, c.z + Math.cos(aa) * d), h), V3(c.x, hG(c.x, c.z) + dy, c.z), fov]; };
  const canXe = (lay, k) => { const kk = [[5.2, 1.0, 3.0, 0, 0.8, -2.0, 44, [5.0, 1.1, -1.0]], [5.5, 2.0, 9.5, 0, 1.4, 0, 46, [4.0, 1.8, 8.5]], [2.2, 3.0, -15, 0, 1.6, 4, 50, [1.6, 3.4, -12]],
      [-3.0, 4.2, -3.6, 0, 2.3, 5, 42, [-2.6, 4.4, -1.8]], [18, 10, 18, 0, 1.2, 0, 46, [20, 11, -6]]][k % 5]; return vat(lay, ...kk.slice(0, 6), kk[6], kk[7]); };
  const canTruc = (lay, k) => { const kk = [[-5.5, 4.2, 2.5, 0, 3.8, 0, 46, [-4.6, 4.6, -1.0]], [9, 1.6, 2, 0, 1.6, 0, 46, [8, 1.8, -4]], [3, 3.5, -16, 0, 2.5, 2, 50, [2, 3.2, -13]], [3.2, 2.2, 10, 0, 2, 0, 44, [1.8, 2.4, 9]], [-22, 3, 6, 0, 1.5, 2, 44, [-21, 4, -6]]][k % 5]; return vat(lay, ...kk.slice(0, 6), kk[6], kk[7]); };
  const canNguoi = (lay, a, d = 7, h = 1.7, fov = 46) => (u, t) => { const c = typeof lay === 'function' ? lay(t) : lay; if (!c) return null; const aa = a + u * 0.35; return [cao(V3(c.x + Math.sin(aa) * d, 0, c.z + Math.cos(aa) * d), h), V3(c.x, hG(c.x, c.z) + 1.3, c.z), fov]; };
  const hy = (X) => (X && X.o && X.r ? X.o.position : null);
  const theoHang = (Q, sF, lui, ngang, h, truoc = 6, fov = 48) => (u, t) => { const s = sF(TW(t)); if (s === null) return null; const q = diemS(Q, Math.max(0, s - lui)), y = huongS(Q, Math.max(0, s - lui)), f = V3(Math.sin(y), 0, Math.cos(y)), sd = V3(f.z, 0, -f.x);
    return [cao(V3(q.x + sd.x * ngang + f.x * truoc, 0, q.z + sd.z * ngang + f.z * truoc), h), V3(q.x - f.x * 4, hG(q.x, q.z) + 1.4, q.z - f.z * 4), fov]; };
  const HAO_N = new Map([[HB.S, 24], [HB.T, 10], [HB.N, 8], [HB.TN, 14], [HB.TS, 8]]);
  const SLOT = (Pp, k) => { const n = HAO_N.get(Pp) || 0; return n ? (clamp(Math.round(k * n - 0.5), 0, n - 1) + 0.5) / n : k; };
  const sauHao = (Pp, k, dich, lui = 2.6, h = 1.75, fov = 50) => (u) => { const q = haoDiem(Pp, SLOT(Pp, k)), d = typeof dich === 'function' ? dich() : dich; if (!d) return null; const v = V3(d.x - q.x, 0, d.z - q.z).normalize();
    const y0 = hG(q.x, q.z); lui = Math.min(lui, 2.4); const cx = q.x - v.x * lui + v.z * 0.8, cz = q.z - v.z * lui - v.x * 0.8, cy = Math.max(y0 + Math.min(h, 1.3), hG(cx, cz) + 0.5);
    const dau = y0 + 0.85, p = Math.atan2(dau - cy, Math.hypot(q.x - cx, q.z - cz)) - 0.1; return [V3(cx, cy, cz), V3(cx + v.x * Math.cos(p) * 40, cy + Math.sin(p) * 40, cz + v.z * Math.cos(p) * 40), fov]; };
  const truoc = (Pp, k, dich, d0 = 7, h = 1.5, fov = 46) => (u) => { const q = haoDiem(Pp, SLOT(Pp, k)), dd_ = typeof dich === 'function' ? dich() : dich; const v = V3(dd_.x - q.x, 0, dd_.z - q.z).normalize(); return [cao(V3(q.x + v.x * d0 + v.z * (2 - u), 0, q.z + v.z * d0 - v.x * (2 - u)), h), V3(q.x, hG(q.x, q.z) + 1.3, q.z), fov]; };
  const ab = P.apbac, tt = P.tanthoi, lz2 = P.lz2;
  const nam = () => Pm(300, -460), bac = () => Pm(-1050, 1480), xeGan = () => { const X = XT.X.find((X, i) => i === 6 && X.o && X.o.visible) || XT.X.find((X) => X.o && X.o.visible); return X ? X.o.position : Pm(-1000, 60); };
  const truc = (L, k) => () => L[k];
  const nhinTu = (p, q, h = 2, fov = 46, dy = 1.4) => (u) => [cao(p, h), q.clone().setY(hG(q.x, q.z) + dy), fov];
  const l19 = (k) => (u) => { if (!L19.visible) return null; const p = L19.position, f = V3(Math.sin(L19.rotation.y), 0, Math.cos(L19.rotation.y));
    return k ? [p.clone().add(V3(-f.x * 22 + f.z * 8, 4, -f.z * 22 - f.x * 8)), p.clone(), 40] : [cao(ab.clone().add(V3(-200, 0, 260)), 3), p.clone(), 30]; };
  // ---- Hồi 1
  C['C01-01'] = (u) => [cao(Pm(-2400 + u * 900, -800 + u * 300), 60 - u * 20), ab.clone().setY(ab.y + 10), 46];
  C['C01-02'] = sauHao(HB.S, 0.35, () => Pm(-150, -700), 2.2, 1.4, 44);
  C['C01-03'] = l19(0);
  C['C01-04'] = canTruc(() => TR.c2v[0], 4);
  C['C01-05'] = truoc(HB.S, 0.55, () => Pm(-150, -700), 6, 1.4, 44);
  C['C01-06'] = (u) => [cao(Pm(-420 + u * 60, -420), 3.5), Pm(-300, -190).setY(ab.y + 2), 46];
  // ---- Hồi 2
  C['C02-01'] = quanh(ab, 5200, 5800, 0.3, 0.15, 44);
  C['C02-02'] = vat(() => TR.c2v[1], -40, 8, 20, 0, 1, 4, 46, [-36, 6, -6]);
  C['C02-03'] = canXe(() => XC2[0], 0);
  C['C02-04'] = (u) => { const X = TR.c2[1]; if (!X.bai) return null; return [cao(X.bai.clone().add(V3(40 - u * 6, 0, -32)), 3.5), X.bai.clone().setY(X.bai.y + 1.6), 46]; };
  C['C02-05'] = quanh(Pm(1200, -1200), 5200, 4200, 2.0, 2.3, 44);
  C['C02-06'] = quanh(ab.clone().lerp(tt, 0.5), 2600, 1600, 0.6, 0.85, 44);
  // ---- Hồi 3
  C['C03-01'] = quanh(ab.clone().lerp(tt, 0.45), 2300, 1700, 2.6, 2.9, 44);
  C['C03-02'] = (u) => { const c = CH.c; return [cao(c.clone().add(V3(4.2 - u, 0, 4.0)), 3.4), c.clone().setY(c.y + 0.9), 44]; };
  C['C03-03'] = truoc(HB.T, 0.5, () => lz2, 6, 1.3, 46);
  C['C03-04'] = (u) => [cao(Pm(-500 + u * 120, -330), 9), Pm(-250, -185).setY(ab.y + 1.5), 46];
  C['C03-05'] = sauHao(HB.S, 0.6, nam, 2.2, 1.4, 42);
  C['C03-06'] = sauHao(HB.TN, 0.5, bac, 2.4, 1.6, 46);
  // ---- Hồi 4
  C['C04-01'] = quanh(Pm(1400, 900), 7800, 6200, 0.25, 0.4, 44);
  C['C04-02'] = vat(truc(TR.c4, 2), -46, 4, 34, 0, 0, 0, 46, [-38, 6, 6]);
  C['C04-03'] = (u) => { const X = TR.c4[4]; if (!X.bai) return null; return [cao(X.bai.clone().add(V3(26 - u * 4, 0, -18)), 2.2), X.bai.clone().setY(X.bai.y + 1.6), 48]; };
  C['C04-06'] = quanh(ab.clone().lerp(tt, 0.4), 3400, 2600, 3.6, 3.8, 44);
  C['C04-04'] = (u) => [cao(Pm(320 + u * 20, -560), 2.2), Pm(300, -150).setY(ab.y + 3), 48];
  C['C04-07'] = sauHao(HB.S, 0.75, nam, 2.2, 1.4, 46);
  C['C04-05'] = (u) => [cao(Pm(300, -900), 30 + u * 60), Pm(300, -420).setY(ab.y + 2), 46];
  C['C04-08'] = (u) => [cao(Pm(-1250 - u * 40, 1650), 5), bac(), 46];
  // ---- Hồi 5
  C['C05-01'] = (u) => [cao(lz2.clone().add(V3(-500, 0, 400)), 160 - u * 40), lz2.clone().setY(lz2.y + 30), 46];
  C['C05-07'] = canTruc(truc(TR.vt, 0), 4);
  C['C05-02'] = canTruc(truc(TR.c5, 3), 0);
  C['C05-03'] = sauHao(HB.T, 0.5, () => lz2, 2.2, 1.4, 46);
  C['C05-04'] = (u) => { const X = TR.c5[7]; if (!X.bai) return null; const c = X.bai.clone().add(V3(75, 0, -55)); return [cao(c.clone().add(V3(-160, 0, 140)), 22), c.clone().setY(c.y + 6), 44]; };
  C['C05-08'] = (u) => { const X = TR.c5[1]; if (!X.bai) return null; return [cao(X.bai.clone().add(V3(30, 0, 36)), 1.6), X.bai.clone().setY(X.bai.y + 1.2), 50]; };
  C['C05-05'] = canTruc(truc(TR.c5, 5), 1);
  C['C05-06'] = quanh(lz2.clone().lerp(ab, 0.4), 1800, 1300, 4.4, 4.6, 44);
  // ---- Hồi 6
  C['C06-01'] = quanh(tt, 2000, 1500, 0.1, 0.3, 44);
  C['C06-02'] = (u, t) => { const w = TW(t), k = clamp((w - (M('C06', 2) + 1 - 290 / TOC_DI)) * TOC_DI / 290, 0, 1), p = Pm(-990, 1760 - 290 * k); return [cao(p.clone().add(V3(14, 0, -10)), 2.2), p.setY(p.y + 1.3), 46]; };
  C['C06-03'] = sauHao(HB.TN, 0.55, bac, 2.2, 1.5, 46);
  C['C06-07'] = truoc(HB.TN, 0.4, bac, 6, 1.3, 44);
  C['C06-04'] = (u) => [cao(Pm(-1000, 1650), 26 + u * 10), Pm(-1000, 1380).setY(tt.y + 2), 46];
  C['C06-08'] = canTruc(truc(TR.vt8, 0), 4);
  C['C06-05'] = (u) => { const X = PB.X[1]; if (!X.o) return null; const p = X.o.position; return [cao(p.clone().add(V3(10, 0, 9)), 2.2), p.clone().setY(p.y + 1.2), 48]; };
  C['C06-09'] = quanh(ab.clone().lerp(tt, 0.5), 2600, 1100, 5.2, 5.4, 44);
  // ---- Hồi 7
  C['C07-01'] = (u) => [cao(Pm(-1900, -700), 160 - u * 40), Pm(-1200, 100).setY(ab.y + 2), 46];
  C['C07-07'] = (u) => { const X = XT.X[5]; if (!X.o || !X.o.visible) return null; const p = X.o.position; return [cao(p.clone().add(V3(60, 0, 90)), 12), p.clone().setY(p.y + 1.5), 46]; };
  C['C07-02'] = canXe(() => XT.X[4], 0);
  C['C07-03'] = canXe(() => XT.X[6], 3);
  C['C07-04'] = canXe(() => XT.X[8], 2);
  C['C07-08'] = sauHao(HB.T, 0.4, xeGan, 2.2, 1.4, 46);
  C['C07-09'] = truoc(HB.T, 0.6, xeGan, 6, 1.3, 42);
  C['C07-05'] = sauHao(HB.N, 0.3, xeGan, 2.2, 1.4, 48);
  C['C07-10'] = canXe(() => XT.X[11], 4);
  C['C07-06'] = (u) => [cao(Pm(-1500, 900), 260), Pm(-1000, 60).setY(ab.y + 2), 46];
  // ---- Hồi 8
  C['C08-01'] = quanh(P.dz.clone().lerp(tt, 0.5), 3200, 2400, 4.2, 4.4, 44);
  C['C08-02'] = vat(() => DU.X[0], -60, -14, -40, 0, 0, 10, 46, [-54, -12, 0]);
  C['C08-03'] = (u, t) => { const w = TW(t), n = DU.nguoi[6], r = duViTri(n, w); if (!r) return null; const c = V3(r.x, Math.max(r.y, hG(r.x, r.z)) + 1, r.z); return [cao(c.clone().add(V3(18, 0, 14)), Math.max(2, r.y - hG(r.x, r.z) - 6)), c, 46]; };
  C['C08-07'] = (u) => { const X = PB.X[2]; if (!X.o) return null; const p = X.o.position; return [cao(p.clone().add(V3(-12, 0, 8)), 2.4), p.clone().setY(p.y + 1.2), 50]; };
  C['C08-04'] = sauHao(HB.TS, 0.5, () => Pm(-1700, 1500), 2.2, 1.4, 46);
  C['C08-08'] = truoc(HB.S, 0.4, nam, 6, 1.3, 44);
  C['C08-05'] = (u) => [cao(Pm(-560, -320), 4), Pm(-150, -170).setY(ab.y + 3), 46];
  C['C08-06'] = quanh(ab.clone().lerp(tt, 0.5), 2600, 1200, 5.6, 5.9, 44);
  // ---- Hồi 9
  C['C09-01'] = (u) => [cao(Pm(-900, -900), 30 + u * 20), ab.clone().setY(ab.y + 8), 44];
  C['C09-02'] = theoHang(RUT.Q, (w) => (w - M('C09', 1) + 4) * TOC_DI + 60, 12, 5, 2.2, 5, 46);
  C['C09-03'] = theoHang(RUT.Q, (w) => (w - M('C09', 1) + 4) * TOC_DI + 60, 3, 2.0, 1.6, 3, 40);
  C['C09-04'] = (u) => [cao(Pm(300, 8), 2.0), Pm(180, -70).setY(ab.y + 3), 46];
  C['C09-05'] = quanh(ab.clone().lerp(Pm(1500, -400), 0.5), 3600, 2400, 3.2, 3.4, 44);
  // ---- Hồi 10
  C['C10-01'] = quanh(ab, 3000, 2000, 1.0, 1.2, 44, 5200);
  C['C10-02'] = canXe(() => XT.X[2], 1);
  C['C10-03'] = (u) => { const c = Pm(-300, -150); return [cao(c.clone().add(V3(9 - u * 2, 0, -9)), 2.0), c.clone().setY(c.y + 1.4), 46]; };
  C['C10-04'] = quanh(ab, 5600, 6200, 2.0, 2.2, 44);
  C['C10-05'] = quanh(ab.clone().lerp(tt, 0.4), 2400, 1500, 2.3, 2.9, 44);
  C['C10-06'] = quanh(ab, 1500, 700, 3.0, 3.2, 44);

  // ---- KHO CÚ trung – cận theo hồi (nhiều trung – cận khi bắn nhau)
  const cX = (L, n0 = 0) => L.flatMap((X, i) => [canXe(() => X, n0 + i), canXe(() => X, n0 + i + 2)]);
  const cT = (L, n0 = 0) => L.flatMap((X, i) => [canTruc(() => X, n0 + i), canTruc(() => X, n0 + i + 2)]);
  KHO_CU.C01 = [C['C01-02'], C['C01-05'], C['C01-06'], l19(1), sauHao(HB.T, 0.3, () => lz2, 2.2, 1.4, 46), (u) => [cao(Pm(250, 30), 2), Pm(300, -30).setY(ab.y + 2), 46]];
  KHO_CU.C02 = [canXe(() => XC2[1], 1), canXe(() => XC2[2], 2), ...cT(TR.c2.slice(0, 2), 0), canTruc(() => TR.c2v[0], 1)];
  KHO_CU.C03 = [C['C03-02'], (u) => [V3(CH.c.x - 3.4, CH.c.y + 1.9, CH.c.z + 3.0 - u), CH.c.clone().setY(CH.c.y + 1), 44], C['C03-03'], truoc(HB.S, 0.3, nam, 6, 1.3, 44), sauHao(HB.TS, 0.4, () => lz2, 2.2, 1.4, 46), C['C03-06']];
  KHO_CU.C04 = [...cT(TR.c4.slice(0, 2), 1), C['C04-04'], C['C04-07'], truoc(HB.TN, 0.5, bac, 6, 1.3, 44), sauHao(HB.TN, 0.35, bac, 2.2, 1.4, 46), (u) => [cao(Pm(400, -640), 2.4), Pm(330, -470).setY(ab.y + 1), 46]];
  KHO_CU.C05 = [...cT([TR.c5[0], TR.c5[4]], 0), C['C05-03'], truoc(HB.T, 0.4, () => lz2, 6, 1.3, 44), sauHao(HB.N, 0.5, () => lz2, 2.2, 1.4, 46), canTruc(truc(TR.vt, 1), 4), C['C05-08']];
  KHO_CU.C06 = [C['C06-03'], C['C06-07'], C['C06-02'], sauHao(HB.TN, 0.3, bac, 2.2, 1.4, 46), canTruc(truc(TR.vt8, 1), 4), C['C06-05']];
  KHO_CU.C07 = [...cX([XT.X[3], XT.X[6], XT.X[9]], 0), C['C07-08'], C['C07-09'], C['C07-05'], truoc(HB.N, 0.5, xeGan, 6, 1.3, 44)];
  KHO_CU.C08 = [C['C08-03'], C['C08-04'], C['C08-08'], canTruc(() => DU.X[1], 4), C['C08-07'], sauHao(HB.TN, 0.6, () => Pm(-1700, 1500), 2.2, 1.4, 46)];
  KHO_CU.C09 = [C['C09-02'], C['C09-03'], theoHang(RUT.Q2, (w) => (w - M('C09', 1) + 2) * TOC_DI + 40, 8, 4, 2.0, 4, 46), C['C09-04'], (u) => [cao(Pm(-280, 60), 3), Pm(-300, -40).setY(ab.y + 4), 46]];
  KHO_CU.C10 = [C['C10-02'], canXe(() => XT.X[7], 3), (u) => { const X = TR.c5[7]; if (!X.bai) return null; const c = X.bai.clone().add(V3(150, 0, -110)); return [cao(c.clone().add(V3(14, 0, 12)), 3), c.clone().setY(c.y + 1.5), 46]; }, C['C10-03'], C['C10-05']];
  { const dem = {}; for (const c of STORY.scenes) for (const s of c.shots) { if (!s.goc) continue; const L = KHO_CU[c.id] || []; if (!L.length) continue; dem[c.id] = dem[c.id] || 0; const i0 = dem[c.id]++;
      C[s.id] = (u, t) => { for (let k = 0; k < L.length; k++) { const r = L[(i0 + k) % L.length](u, t); if (r) return r; } return C[s.goc] ? C[s.goc](u, t) : null; }; } }
  for (const [id, fn] of Object.entries(C)) { const cu = SHOTS[id]; SHOTS[id] = (u, t) => { let r = null; try { r = fn(u, t); } catch (e) { r = null; } if (r) { const [p] = r; if (!trongR(p, 0.985)) { const k = R * 0.98 / Math.hypot(p.x, p.z); p.x *= k; p.z *= k; } tren(p, 0.5); KS.nhin = r; } return r || (cu ? cu(u, t) : [V3(0, R * 0.4, R * 0.6), V3(0, 0, 0), 45]); }; }

  // ================================================================== ÂM THANH (khí tài đi lại, bay đều có tiếng — theo khoảng cách máy quay)
  window.__bg = { hG, hS, ngonCay, P, TR, XT, DU, PB, HB, XE, TW, NO, BAN, H, M, ST, KS, VUNG, RUNG, NHA,
    kiemBay: (buoc = 0.1) => { const L = []; for (const X of XE) { if (!/^uh/.test(X.ma)) continue; let r0 = null, r1 = null;
      for (let w = 0; w < STORY.duration; w += buoc) { const r = X.lich(w); if (!r || !r.bay || r.hong) { r0 = r1 = null; continue; }
        if (!r.dat && !r.xuong && r.y - Math.max(hG(r.x, r.z), 0) < ngonCay(r.x, r.z) + 3) L.push([X.ma, +w.toFixed(1), 'thấp', +(r.y - hG(r.x, r.z)).toFixed(1)]);
        if (r0 && r1 && Math.abs(r.y - 2 * r0.y + r1.y) > 60 * buoc * buoc && Math.hypot(r.x - r0.x, r.z - r0.z) < 30) L.push([X.ma, +w.toFixed(1), 'giật', +((r.y - 2 * r0.y + r1.y) / buoc / buoc).toFixed(1)]);
        r1 = r0; r0 = r; } } return L.slice(0, 60); } };
  KS.amPlan = (id, t) => { const w = TW(t), sung = dangDanh(w) ? 0.34 : 0;
    if (id === 'C01') return { gio: 0.28 };
    if (id === 'C02' || id === 'C03' || id === 'C10') return { gio: 0.3 };
    if (id === 'C09') return { gio: 0.22, ak47: 0.02 };
    return { gio: 0.14, ak47: sung }; };
  KS.amThem = (p, cp) => { let uh = 0, uhG = 0, xe = 0, mb = 0;
    for (const X of XE) { if (!X.o || !X.o.visible) continue; const d = cp.distanceTo(X.o.position);
      if (X.ma === 'uh34d' || X.ma === 'uh1b') { if (X.r && (!X.r.dat || X.o.userData.quayCanh) && !X.r.hong) { uh = Math.max(uh, clamp(1.15 - d / 2600, 0, 1)); uhG = Math.max(uhG, clamp(1 - d / 600, 0, 1)); } }
      else if (X.ma === 'm113') { if (X.dang && !(X.r && X.r.hong)) xe = Math.max(xe, clamp(1 - d / 450, 0, 1)); }
      else if (X.ma === 'c47') mb = Math.max(mb, clamp(1.2 - d / 3000, 0, 1)); }
    if (L19.visible) mb = Math.max(mb, 0.6 * clamp(1.2 - cp.distanceTo(L19.position) / 2500, 0, 1));
    const song = (appMode === 'film' && playing) || appMode === 'explore', bay = performance.now() / 1000;
    for (const X of XE) { if (X.ma !== 'uh34d' && X.ma !== 'uh1b') continue; if (!X.o || !X.o.visible || !X.r || X.r.dat) { X._bg = false; X._d0 = undefined; continue; }
      const d = cp.distanceTo(X.o.position), v = X._d0 !== undefined && bay > X._t0 ? (X._d0 - d) / (bay - X._t0) : 0;
      if (song && !X._bg && d < 230 && v > 12 && v < 400) { X._bg = true; amShot('baygan', clamp(1.25 - d / 260, 0.3, 1) * 0.85); }
      if (d > 420) X._bg = false; X._d0 = d; X._t0 = bay; }
    p.trucan = Math.max(p.trucan || 0, 0.9 * uh * uhG); p.trucanxa = Math.max(p.trucanxa || 0, 0.85 * uh * (1 - uhG)); p.xetang = Math.max(p.xetang || 0, 0.75 * xe); p.maybaynb = Math.max(p.maybaynb || 0, 0.7 * mb); };
  KS.amMoc = () => { const L = [], cp = camera.position, vol = (p, r) => clamp(1.15 - cp.distanceTo(p) / r, 0, 1), w = TW(T), dw = w - T;
    for (const e of NO) { if (Math.abs(e.w - w) > 30) continue; const v = vol(e.p, 3500); if (v > 0.06 && L.length < 300) L.push([e.w + Math.min(2, cp.distanceTo(e.p) / 340) - dw, 'no', 0.6 * v]); }
    for (const b of BAN) { if (Math.abs(b.w - w) > 30) continue; const r = b.X.lich(b.w); if (!r) continue; const p = V3(r.x, hG(r.x, r.z), r.z), v = vol(p, 5000); if (v > 0.05 && L.length < 400) L.push([b.w + Math.min(3, cp.distanceTo(p) / 340) - dw, 'pao_' + (1 + (Math.floor(b.w * 7) % 4)), 0.7 * v]); }
    for (const [k, X] of [[2, TR.c5[2]], [5, TR.c5[5]], [7, TR.c5[7]]]) { const r = X.lich(H('C10').t0 - 1); if (r && r.hongW && Math.abs(r.hongW - w) < 30) L.push([r.hongW - dw, 'no', 0.45]); }
    for (const [i, wh] of Object.entries(W7.hong)) if (Math.abs(wh - w) < 30) L.push([wh - dw, 'no', 0.7]);
    return L; };
  const coCanh = () => { const c = STORY.scenes.find((c) => T >= c.t0 && T < c.t1), s = c && c.shots.find((s) => T >= s.t0 && T < s.t1), z = s ? s.size : '';
    return z === 'Cận' ? 1.3 : z === 'Trung' ? 1.12 : z === 'Đại toàn' ? 0.55 : 0.8; };
  const loat = () => (Math.random() < 0.45 ? 'tl_' + (1 + Math.floor(Math.random() * 3)) : 'dan_' + (1 + Math.floor(Math.random() * 4)));
  KS.amLap = () => { const f = coCanh(); return [[M('C05', 1), M('C05', 3), 'no', 0.16, 1.4, 2.2], [M('C06', 5), M('C06', 6), 'no', 0.14, 1.6, 2.6],
    ...CHIEN().flatMap(([a, b]) => [[a, b, loat(), 0.34 * f, 0.45, 1.3], [a, b, loat(), 0.15 * f, 0.3, 0.9], [a, b, 'trung', 0.2 * f, 1.4, 2.6], [a, b, 'nongan', 0.12, 4, 5]])]; };

  // ---------------------------------------------------------------- nút ⏻ Thoát dùng chung; chỗ bắt đầu đi bộ (bờ rạch đầu tây Ấp Bắc)
  KS.veTrang = () => { if (window.HLS_THOAT && window.HLS_THOAT.mo) return window.HLS_THOAT.mo(); const u = (PACK.ui && PACK.ui.trangChu) || '/'; if (/^https?:/.test(u)) window.open(u, '_blank', 'noopener'); else location.href = u; };
  KS.diBo = [Pm(-700, -60).x, Pm(-700, -60).z];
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
  return { all: [0, 0, R * 1.9, 180, 45], apbac: v('apbac', 2200, 200, 35), tanthoi: v('tanthoi', 1600, 200, 35), lz2: v('lz2', 1200, 230, 35) };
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
  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem (Ấp Bắc 1963)
      const L = [['Bờ ruộng trước mép tây Ấp Bắc', P('apbac').x - 1000, P('apbac').z - 80, 2, [P('apbac').x, P('apbac').z]], ['Bãi đổ quân phía tây Ấp Bắc', P('lz2').x, P('lz2').z, 2, [P('apbac').x, P('apbac').z]],
        ['Ruộng phía bắc Tân Thới', P('tanthoi').x, P('tanthoi').z - 500, 2, [P('tanthoi').x, P('tanthoi').z]], ['Trên cao, nhìn toàn vùng Ấp Bắc – Tân Thới', P('apbac').x, P('apbac').z + 2500, 300, [P('apbac').x, P('apbac').z]]];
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
const HCM_BED = ['xetang', 'gio', 'ak47', 'maybay', 'oto', 'trucan', 'trucanxa', 'lua', 'maybaynb'], HCM_ONE = ['no', 'daibac', 'lua', 'vut', 'coi', 'dang', 'bomroi', 'nongan', 'dan_1', 'dan_2', 'dan_3', 'dan_4', 'trung', 'pao_1', 'pao_2', 'pao_3', 'pao_4', 'baygan', 'cq', 'tl_1', 'tl_2', 'tl_3'];   // Khe Sanh: chỉ các tệp có trong gói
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
const NGAY_HOI = { C01: ['Rạng sáng', '2.1.1963', 'Ấp Bắc, Mỹ Tho'], C02: ['', '1962 – 1963', 'Đồng bằng sông Cửu Long'], C03: ['', 'Trước 2.1.1963', 'Ấp Bắc – Tân Thới'],
  C04: ['5 giờ 30', '2.1.1963', 'Ấp Bắc – Mỹ Thành'], C05: ['Sáng', '2.1.1963', 'Ấp Bắc'], C06: ['Trưa', '2.1.1963', 'Tân Thới'], C07: ['Đầu giờ chiều', '2.1.1963', 'Ấp Bắc'],
  C08: ['Chiều tối', '2.1.1963', 'Tân Thới – Ấp Bắc'], C09: ['Đêm', '2.1.1963', 'Ấp Bắc'], C10: ['', 'Sau trận đánh', 'Miền Nam'] };
const MOC_NGAY = { L: STORY.scenes.filter((c) => NGAY_HOI[c.id]).map((c) => { const [g, d, x] = NGAY_HOI[c.id]; return [c.t0 + 5.5, (g ? g + ' · ' : '') + d, x]; }),
  el: null, cur: -1,
  tick() { if (!this.el) { const st = document.createElement('style');
      st.textContent = '#mocNgay{position:fixed;right:max(16px,2.2vw);top:34%;transform:translateY(-50%);max-width:min(46vw,380px);text-align:right;pointer-events:none;z-index:30;opacity:0;transition:opacity .8s;color:#fff4dc;text-shadow:0 2px 10px rgba(0,0,0,.75),0 0 2px rgba(0,0,0,.9)}#mocNgay.on{opacity:1}#mocNgay u{display:block;text-decoration:none;font-size:clamp(15px,1.9vw,24px);font-weight:700;color:#f0c040;white-space:nowrap}#mocNgay b{display:block;font-size:clamp(22px,3.2vw,42px);font-weight:800;letter-spacing:.02em;line-height:1.1;white-space:nowrap}#mocNgay i{display:block;margin-top:6px;padding-top:6px;border-top:2px solid #f0c040;font-style:normal;font-size:clamp(12px,1.35vw,17px);line-height:1.3;color:#f6e7c4}@media (max-width:700px){#mocNgay{top:auto;bottom:44%;transform:none;max-width:72vw;background:rgba(24,19,14,.62);padding:8px 12px;border-radius:12px}}';
      document.head.append(st); this.el = document.createElement('div'); this.el.id = 'mocNgay'; this.el.innerHTML = '<u></u><b></b><i></i>'; document.body.append(this.el); }
    let k = -1; if (appMode === 'film') for (let i = 0; i < this.L.length; i++) if (T >= this.L[i][0] - 0.2 && T < this.L[i][0] + 6.5) k = i;
    if (k !== this.cur) { this.cur = k; if (k >= 0) { const [g, d] = this.L[k][1].includes(' · ') ? this.L[k][1].split(' · ') : ['', this.L[k][1]]; this.el.querySelector('u').textContent = g; this.el.querySelector('b').textContent = d; this.el.querySelector('i').textContent = this.L[k][2]; } this.el.classList.toggle('on', k >= 0); } } };
const NHAC_DUR = { 'hiep-si': 231.2, 'ke-thu': 130.2, 'thuc-day': 118.5, 'tro-ve': 105.1, 'giua-tran': 146.4, 'quyet-chien': 97, 'vi-thanh': 114.7 };
const NHAC_KS = { C01: ['vi-thanh', 0, 0.3], C02: ['thuc-day', 0, 0.3], C03: ['vi-thanh', 20, 0.3], C04: ['ke-thu', 0, 0.32], C05: ['giua-tran', 0, 0.34], C06: ['quyet-chien', 0, 0.32],
  C07: ['giua-tran', 30, 0.34], C08: ['ke-thu', 30, 0.32], C09: ['tro-ve', 0, 0.3], C10: ['hiep-si', 0, 0.4] };   // nhạc theo hồi (dùng lại nhạc gói Khe Sanh, MINH HOẠ, anh duyệt lại)   // nhạc theo hồi Khe Sanh (MINH HOẠ, anh duyệt lại)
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
