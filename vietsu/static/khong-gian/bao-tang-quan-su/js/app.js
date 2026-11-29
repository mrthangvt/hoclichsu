// Bảo tàng Quân sự 3D · V1.0 (29/11/2026) · Không gian lịch sử · Học Lịch Sử
// Một người dân (lấy trong kho nhân vật, mẫu dùng chung với sa bàn Thành cổ Quảng Trị) đi bộ tham quan
// khí tài quân sự trong kho chung (_KHO-CHUNG/khi-tai). Mỗi hiện vật có thẻ giới thiệu + chiến dịch đã sử dụng.
// Toạ độ: x Đông, z Nam (m); cổng ở phía Nam (z dương). GLB khí tài: +Y lên, mũi xe +Z, gốc giữa thân chạm đất.
// Thêm khu mới (tàu thuyền chiến…) = thêm dữ liệu trong data/hien-vat.json, không phải sửa mã.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const $ = (s) => document.querySelector(s);
const V3 = THREE.Vector3, D2R = Math.PI / 180;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const R = (a, b) => a + Math.random() * (b - a);
const QS = new URLSearchParams(location.search);
const MOBILE = matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
const NHUNG = QS.get('nhung') === '1' || (() => { try { return window.top !== window.self; } catch (_) { return true; } })();
const DUNG_CHUNG = '../thanh-co-quang-tri/';           // mẫu người dân + động tác + vải áo dùng chung
const GIOI = { x0: -112, x1: 270, z0: -322, z1: 72 };   // khuôn viên bảo tàng + thao trường lái thử (phía Đông)
const TOC_DI = 1.4, TOC_NHANH = 3.1, TOC_GOC = 1.53;   // m/s; động tác DanDi gốc bước 1,53 m/s
const MAU_PHE = (p) => /nhân dân/i.test(p) ? 'ta' : 'ho';

/* ---------------- khung vẽ ---------------- */
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !MOBILE, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, MOBILE ? 1.5 : 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = !MOBILE; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 1600);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.12; controls.enablePan = false;
controls.minDistance = 2.2; controls.maxDistance = 70; controls.maxPolarAngle = 1.5; controls.minPolarAngle = 0.15;
controls.rotateSpeed = MOBILE ? 0.7 : 0.55;
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

// bầu trời: dải màu dọc + sương nhẹ ở xa
{
  const g = new THREE.SphereGeometry(1200, 24, 12);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: new THREE.Color(0x7fa9d1) }, b: { value: new THREE.Color(0xe9eef0) }, c: { value: new THREE.Color(0xcfc6b0) } },
    vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 a,b,c;varying float h;void main(){vec3 col=h>0.?mix(b,a,pow(clamp(h,0.,1.),.55)):mix(b,c,clamp(-h*4.,0.,1.));gl_FragColor=vec4(col,1.);}' });
  scene.add(new THREE.Mesh(g, m));
  // ánh phản chiếu môi trường (bầu trời + mặt đất) cho vỏ kim loại máy bay, xe tăng
  const env = new THREE.Scene(); env.add(new THREE.Mesh(g, m));
  const dat = new THREE.Mesh(new THREE.CircleGeometry(1100, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6f7a55 })); dat.position.y = -2; env.add(dat);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, 0.04).texture; pm.dispose();
}
scene.fog = new THREE.Fog(0xe3e6e2, 160, 620);
const hemi = new THREE.HemisphereLight(0xe8f0f7, 0x7b6a4f, 0.85); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d6, 2.4);
sun.castShadow = !MOBILE; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 1, far: 260 });
scene.add(sun, sun.target);
const SUN_OFF = new V3(70, 110, 45);

/* ---------------- ảnh bề mặt vẽ bằng canvas ---------------- */
function ctex(w, h, ve, lap = 1, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8; if (lap !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t;
}
function nhieu(k, w, h, mau, so, r0, r1, a) {
  for (let i = 0; i < so; i++) { k.fillStyle = mau[(Math.random() * mau.length) | 0]; k.globalAlpha = a; const r = R(r0, r1); k.fillRect(Math.random() * w, Math.random() * h, r, r); }
  k.globalAlpha = 1;
}
const TEX = {
  co: ctex(256, 256, (k, w, h) => { k.fillStyle = '#6f8a45'; k.fillRect(0, 0, w, h); nhieu(k, w, h, ['#5d7a3a', '#83a052', '#748f48', '#90a85c', '#5a6f36'], 5000, 1, 3, 0.55); }, 2),
  gach: ctex(256, 256, (k, w, h) => {
    k.fillStyle = '#7e3f2c'; k.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) {
      const ox = (y % 2) * 16; k.fillStyle = ['#a4523a', '#9a4b35', '#ad5b40', '#934632'][(x * 7 + y * 3) % 4];
      k.fillRect(x * 32 + ox + 1, y * 16 + 1, 30, 14); k.fillRect(x * 32 + ox + 1 - 256, y * 16 + 1, 30, 14);
    }
    nhieu(k, w, h, ['#5b2b1e', '#c06a4c'], 1400, 1, 2, 0.25);
  }, 2),
  be: ctex(256, 256, (k, w, h) => {
    k.fillStyle = '#b9b3a6'; k.fillRect(0, 0, w, h); nhieu(k, w, h, ['#a39d90', '#c8c2b5', '#8f897d'], 3000, 1, 3, 0.4);
    k.strokeStyle = 'rgba(80,74,64,.35)'; k.lineWidth = 2; for (let i = 0; i <= 4; i++) { k.beginPath(); k.moveTo(i * 64, 0); k.lineTo(i * 64, h); k.stroke(); k.beginPath(); k.moveTo(0, i * 64); k.lineTo(w, i * 64); k.stroke(); }
  }, 2),
  san: ctex(256, 256, (k, w, h) => { k.fillStyle = '#8d8a83'; k.fillRect(0, 0, w, h); nhieu(k, w, h, ['#7c7972', '#9e9b94', '#6d6a64'], 4000, 1, 3, 0.45); }, 2),
};
const MAT = {
  co: new THREE.MeshStandardMaterial({ map: TEX.co, roughness: 1 }),
  gach: new THREE.MeshStandardMaterial({ map: TEX.gach, roughness: 0.92 }),
  be: new THREE.MeshStandardMaterial({ map: TEX.be, roughness: 0.9 }),
  san: new THREE.MeshStandardMaterial({ map: TEX.san, roughness: 0.95 }),
  beTong: new THREE.MeshStandardMaterial({ color: 0xb4aea2, roughness: 0.85 }),
  cot: new THREE.MeshStandardMaterial({ color: 0xd9d2c2, roughness: 0.7 }),
  mai: new THREE.MeshStandardMaterial({ color: 0x5b7a70, roughness: 0.6, metalness: 0.05 }),
  maiDuoi: new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.85, side: THREE.BackSide }),
  go: new THREE.MeshStandardMaterial({ color: 0x5b4029, roughness: 0.8 }),
  tuong: new THREE.MeshStandardMaterial({ color: 0xeee2c4, roughness: 0.9 }),
  ngoi: new THREE.MeshStandardMaterial({ color: 0x9a4a32, roughness: 0.8, side: THREE.DoubleSide }),
  la: new THREE.MeshStandardMaterial({ color: 0x4d7034, roughness: 0.95, flatShading: true }),
  la2: new THREE.MeshStandardMaterial({ color: 0x5f8040, roughness: 0.95, flatShading: true }),
  than: new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 1 }),
  den: new THREE.MeshStandardMaterial({ color: 0x2b2a28, roughness: 0.6, metalness: 0.4 }),
};

function chuTex(dong, { w = 1024, h = 256, nen = '#1f2930', vien = '#c9a25a', chu = '#f6e3b4', co = [92, 44, 36] } = {}) {
  return ctex(w, h, (k) => {
    k.fillStyle = nen; k.fillRect(0, 0, w, h); k.strokeStyle = vien; k.lineWidth = Math.max(6, h * 0.035); k.strokeRect(k.lineWidth, k.lineWidth, w - 2 * k.lineWidth, h - 2 * k.lineWidth);
    const tong = dong.reduce((s, _, i) => s + co[i] * 1.25, 0); let y = (h - tong) / 2 + co[0] * 0.95;
    dong.forEach((t, i) => {
      let c = co[i]; k.font = `${i === 0 ? 800 : 600} ${c}px "Be Vietnam Pro", system-ui, sans-serif`;
      while (k.measureText(t).width > w * 0.9 && c > 10) { c -= 2; k.font = `${i === 0 ? 800 : 600} ${c}px "Be Vietnam Pro", system-ui, sans-serif`; }
      k.fillStyle = i === 0 ? chu : '#e9dcc0'; k.textAlign = 'center'; k.fillText(t, w / 2, y); y += co[i] * 1.25 + (co[i + 1] || 0) * 0.15;
    });
  });
}
const _m4 = new THREE.Matrix4();
function hop(w, h, d, x, y, z, mat, cha = scene, ry = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; cha.add(m); return m;
}

/* ---------------- dữ liệu ---------------- */
let DL, HV = [], KHU = {};
const VAT = [];            // vật cản: hộp xoay {x,z,c,s,cx,cz,hx,hz}
function vatCan(x, z, yaw, cx, cz, hx, hz, hv = -1) { VAT.push({ x, z, c: Math.cos(yaw), s: Math.sin(yaw), cx, cz, hx, hz, hv }); }
function veLocal(o, x, z) { const dx = x - o.x, dz = z - o.z; return [dx * o.c - dz * o.s - o.cx, dx * o.s + dz * o.c - o.cz]; }   // thế giới → hệ của vật (đã trừ tâm hộp)
function trongHop(o, x, z, r) { const [lx, lz] = veLocal(o, x, z); return Math.abs(lx) < o.hx + r && Math.abs(lz) < o.hz + r; }
function biChan(x, z, r = 0.35) {
  if (x < GIOI.x0 || x > GIOI.x1 || z < GIOI.z0 || z > GIOI.z1) return true;
  for (const o of VAT) if (trongHop(o, x, z, r)) return true;
  return false;
}
function kcHop(o, x, z) { const [lx, lz] = veLocal(o, x, z); const dx = Math.max(Math.abs(lx) - o.hx, 0), dz = Math.max(Math.abs(lz) - o.hz, 0); return Math.hypot(dx, dz); }

/* ---------------- lối đi bộ (gạch đỏ) + đường xe (nhựa) + đồ thị tìm đường ---------------- */
// Người đi bộ (khách tham quan) chỉ đi trên lối gạch; xe (Jeep, lái thử) chạy trên đường nhựa riêng.
// Hai mạng chỉ cắt nhau ở 2 vạch qua đường (QUA_DUONG): khách đứng chờ khi có xe tới, xe tự phanh khi có người phía trước.
const TRUC_Z = [64, 40, 28, 14, -1, -16, -31, -46, -61, -76, -92, -100, -110, -140, -168, -195, -222, -245];
const DUONG = [
  { w: 6, p: TRUC_Z.map((z) => [0, z]) },
  { w: 4.5, p: [[0, 40], [-24, 40], [-40, 40], [-46, 40]] },
  { w: 5, p: [[-82, -140], [-56, -140], [-28, -140], [0, -140], [28, -140], [56, -140], [84, -140]] },
];
const DUONG_XE = [
  { w: 7, p: [[40, 46], [70, 46], [100, 46]] }, { w: 7, p: [[-40, 46], [-70, 46], [-100, 46]] },
  { w: 7, p: [[40, 46], [40, 20], [40, -10], [40, -40], [40, -70], [40, -100]] },
  { w: 7, p: [[-40, 46], [-40, 40], [-40, 20], [-40, -10], [-40, -40], [-40, -70], [-40, -100]] },
  { w: 7, p: [[100, 46], [100, -100], [100, -150], [100, -195], [100, -314]] },
  { w: 7, p: [[-100, 46], [-100, -100], [-100, -195], [-100, -314]] },
  { w: 7, p: [[-100, -100], [-40, -100], [0, -100], [40, -100], [100, -100]] },
  { w: 7, p: [[-100, -195], [-50, -195], [0, -195], [50, -195], [100, -195]] },
  { w: 7, p: [[-100, -314], [-50, -314], [0, -314], [50, -314], [100, -314]] },
  { w: 7, p: [[100, -150], [128, -150], [140, -150]] },            // nhánh vào thao trường lái thử
];
const QUA_DUONG = [[0, -100], [-40, 40]];
// thao trường lái thử – bắn thử (phía Đông khuôn viên)
const SAN = { x0: 128, x1: 266, z0: -244, z1: -58, xp: 148, zp: -150 };
function taoDoThi(ds) {
  const N = [], K = [];
  const id = (x, z) => { for (let i = 0; i < N.length; i++) if (Math.abs(N[i].x - x) < 0.6 && Math.abs(N[i].z - z) < 0.6) return i; N.push({ x, z }); K.push([]); return N.length - 1; };
  for (const d of ds) for (let i = 0; i < d.p.length - 1; i++) {
    const [x0, z0] = d.p[i], [x1, z1] = d.p[i + 1]; const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 8));
    let truoc = id(x0, z0);
    for (let k = 1; k <= n; k++) { const j = id(lerp(x0, x1, k / n), lerp(z0, z1, k / n)); const w = Math.hypot(N[truoc].x - N[j].x, N[truoc].z - N[j].z); K[truoc].push([j, w]); K[j].push([truoc, w]); truoc = j; }
  }
  return { N, K };
}
const DT_BO = taoDoThi(DUONG), DT_XE = taoDoThi(DUONG_XE);
const NUT = DT_BO.N;
function nutGan(x, z, G = DT_BO) { let b = 0, bd = 1e9; G.N.forEach((n, i) => { const d = (n.x - x) ** 2 + (n.z - z) ** 2; if (d < bd) { bd = d; b = i; } }); return b; }
function timDuong(ax, az, bx, bz, G = DT_BO, cuoi = true) {
  const N = G.N, K = G.K; const s = nutGan(ax, az, G), t = nutGan(bx, bz, G);
  const dist = new Float64Array(N.length).fill(Infinity), truoc = new Int32Array(N.length).fill(-1), xong = new Uint8Array(N.length);
  dist[s] = 0;
  for (;;) {
    let u = -1, m = Infinity; for (let i = 0; i < N.length; i++) if (!xong[i] && dist[i] < m) { m = dist[i]; u = i; }
    if (u < 0 || u === t) break; xong[u] = 1;
    for (const [v, w] of K[u]) if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; truoc[v] = u; }
  }
  const ds = []; for (let u = t; u >= 0; u = truoc[u]) { ds.unshift(new V3(N[u].x, 0, N[u].z)); if (u === s) break; }
  // bỏ nút đầu nếu đang ở gần đó
  if (ds.length > 1 && Math.hypot(ds[1].x - ax, ds[1].z - az) < Math.hypot(ds[1].x - ds[0].x, ds[1].z - ds[0].z)) ds.shift();
  if (cuoi) ds.push(new V3(bx, 0, bz)); return ds;
}

/* ---------------- khuôn viên ---------------- */
function phang(w, d, x, y, z, mat, ry = 0, lap = 1) {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / (8 * lap), uv.getY(i) * d / (8 * lap));
  const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); return m;
}
function dungKhuonVien() {
  // cỏ
  { const g = new THREE.PlaneGeometry(900, 900); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 110, uv.getY(i) * 110);
    const m = new THREE.Mesh(g, MAT.co); m.position.set(0, 0, -120); m.receiveShadow = true; scene.add(m); }
  // quảng trường cổng + sân nền dưới hai nhà trưng bày + sân máy bay ném bom
  phang(70, 30, 0, 0.02, 42, MAT.be);
  phang(24, 112, -16, 0.02, -31, MAT.be); phang(24, 112, 16, 0.02, -31, MAT.be);
  phang(96, 74, 0, 0.02, -284, MAT.san);
  // lối đi gạch đỏ
  let lop = 0;
  for (const d of DUONG) for (let i = 0; i < d.p.length - 1; i++) {
    const [x0, z0] = d.p[i], [x1, z1] = d.p[i + 1]; const L = Math.hypot(x1 - x0, z1 - z0);
    phang(d.w, L + d.w * 0.5, (x0 + x1) / 2, 0.035 + (lop++ % 7) * 0.003, (z0 + z1) / 2, MAT.gach, Math.atan2(x1 - x0, z1 - z0), 0.5);
  }
  // cổng
  hop(2.2, 9, 2.2, -10, 4.5, 58, MAT.cot); hop(2.2, 9, 2.2, 10, 4.5, 58, MAT.cot);
  hop(24, 2.8, 1.4, 0, 9.4, 58, MAT.cot); hop(25, 0.4, 2, 0, 10.98, 58, MAT.mai);
  vatCan(-10, 58, 0, 0, 0, 1.1, 1.1); vatCan(10, 58, 0, 0, 0, 1.1, 1.1);
  const bangCong = chuTex(['BẢO TÀNG QUÂN SỰ', 'Khí tài quân sự các thời kỳ · Tái dựng mô phỏng'], { w: 1600, h: 220, co: [96, 40] });
  for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(21, 2.4), new THREE.MeshStandardMaterial({ map: bangCong, roughness: 0.6 })); m.position.set(0, 9.4, 58 + s * 0.72); if (s < 0) m.rotation.y = Math.PI; scene.add(m); }
  // hai nhà trưng bày mái tôn (khu 1 bên Tây, khu 2 bên Đông)
  nhaTrungBay(-27, -5, 25, -87); nhaTrungBay(5, 27, 25, -87);
  // biển các khu
  bienKhu(-8.5, 30, 'KHU 1 · XE TĂNG – THIẾT GIÁP', '1954 – 1975', -0.5);
  bienKhu(8.5, 30, 'KHU 2 · PHÁO BINH – XE VẬN TẢI', '1954 – 1975', 0.5);
  bienKhu(6, -110, 'KHU 3 · MÁY BAY – TRỰC THĂNG', 'Sân trưng bày ngoài trời', 0);
  dungDuongXe(); dungThaoTruong();
  // nhà khu 4 (sắp mở): tàu thuyền chiến các thời kỳ
  nhaKhu4(-62, 40);
  // cột đèn dọc trục chính
  const denM = new THREE.MeshStandardMaterial({ color: 0xfff3d0, emissive: 0xffe2a0, emissiveIntensity: 0.6 });
  for (let z = 52; z > -240; z -= 18) for (const s of [-1, 1]) {
    if (z < 26 && z > -88) continue;   // trong nhà trưng bày không cần
    const x = s * 4.2; hop(0.14, 4.2, 0.14, x, 2.1, z, MAT.den); const bd = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), denM); bd.position.set(x, 4.35, z); scene.add(bd);
  }
  trongCay();
}
const MAU_NHUA = ctex(64, 256, (k, w, h) => {
  k.fillStyle = '#4a4a48'; k.fillRect(0, 0, w, h); nhieu(k, w, h, ['#3e3e3c', '#575755', '#454543', '#62615d'], 1600, 1, 2, 0.55);
  k.fillStyle = 'rgba(235,225,190,.85)'; k.fillRect(w / 2 - 1.5, 0, 3, h * 0.45);                       // vạch giữa đứt
}, 2);
const MAT_NHUA = new THREE.MeshStandardMaterial({ map: MAU_NHUA, roughness: 0.95 });
function dungDuongXe() {
  let lop = 0;
  for (const d of DUONG_XE) for (let i = 0; i < d.p.length - 1; i++) {
    const [x0, z0] = d.p[i], [x1, z1] = d.p[i + 1]; const L = Math.hypot(x1 - x0, z1 - z0) + d.w;
    const g = new THREE.PlaneGeometry(d.w, L).rotateX(-Math.PI / 2); const uv = g.attributes.uv;
    for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j), uv.getY(j) * L / 12);
    const m = new THREE.Mesh(g, MAT_NHUA); m.position.set((x0 + x1) / 2, 0.05 + (lop++ % 5) * 0.002, (z0 + z1) / 2); m.rotation.y = Math.atan2(x1 - x0, z1 - z0); m.receiveShadow = true; scene.add(m);
  }
  // vạch qua đường cho người đi bộ
  const vM = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.8 });
  // trục chính cắt đường z = −100 (người đi theo trục Bắc–Nam, vạch kẻ ngang đường)
  for (let k = -2; k <= 2; k++) { const v = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 6).rotateX(-Math.PI / 2), vM); v.position.set(k * 1.15, 0.075, -100); scene.add(v); }
  // lối vào nhà khu 4 cắt đường x = −40
  for (let k = -2; k <= 2; k++) { const v = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.6).rotateX(-Math.PI / 2), vM); v.position.set(-40, 0.075, 40 + k * 1.15); scene.add(v); }
  // bãi đỗ xe Jeep cạnh cổng
  const bai = new THREE.Mesh(new THREE.PlaneGeometry(14, 10).rotateX(-Math.PI / 2), MAT_NHUA); bai.position.set(52, 0.045, 54); bai.receiveShadow = true; scene.add(bai);
  bienKhu(46, 60, 'BÃI XE THAM QUAN', 'Đường xe riêng · nhường đường người đi bộ', 0);
}
const MUC_TIEU = [];
function dungThaoTruong() {
  const { x0, x1, z0, z1 } = SAN;
  const dat = ctex(256, 256, (k, w, h) => { k.fillStyle = '#8a6f4c'; k.fillRect(0, 0, w, h); nhieu(k, w, h, ['#7a6142', '#977c57', '#6d5639', '#a18663', '#5f4c34'], 5000, 1, 4, 0.5); }, 2);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: dat, roughness: 1 }));
  m.geometry.attributes.uv.array.forEach((v, i, a) => (a[i] = v * ((i % 2 ? z1 - z0 : x1 - x0) / 10)));
  m.position.set((x0 + x1) / 2, 0.03, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m);
  // ụ đất chắn đạn ở cuối thao trường + rào cọc quanh sân
  const datM = new THREE.MeshStandardMaterial({ color: 0x7b6143, roughness: 1, flatShading: true });
  const u = new THREE.Mesh(new THREE.CylinderGeometry(3, 6, 5, 4, 1, false, Math.PI / 4).scale(1, 1, 1), datM); u.scale.set(1, 1, 30); u.position.set(x1 - 4, 2.2, (z0 + z1) / 2); u.castShadow = u.receiveShadow = true; scene.add(u);
  vatCan(x1 - 4, (z0 + z1) / 2, 0, 0, 0, 4.5, 90);
  const coc = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.1, 1.3, 5).translate(0, 0.65, 0), MAT.go, 200); let n = 0;
  for (let x = x0; x <= x1; x += 6) for (const z of [z0, z1]) { _m4.makeTranslation(x, 0, z); coc.setMatrixAt(n++, _m4); }
  for (let z = z0; z <= z1; z += 6) { if (Math.abs(z - SAN.zp) < 6) continue; _m4.makeTranslation(x0, 0, z); coc.setMatrixAt(n++, _m4); }
  coc.count = n; scene.add(coc);
  bienKhu(x0 - 3, SAN.zp + 8, 'THAO TRƯỜNG LÁI THỬ – BẮN THỬ', 'Chọn “Lái thử” trên thẻ hiện vật', Math.PI / 2);
  // mục tiêu: bia tròn trên cọc và xác xe cũ
  const bia = ctex(256, 256, (k) => { for (let r = 6; r >= 1; r--) { k.fillStyle = r % 2 ? '#c8362a' : '#f3ead6'; k.beginPath(); k.arc(128, 128, r * 20, 0, 7); k.fill(); } });
  const biaM = new THREE.MeshStandardMaterial({ map: bia, roughness: 0.7 }), xacM = new THREE.MeshStandardMaterial({ color: 0x4c4136, roughness: 0.9, metalness: 0.2 });
  const viTri = [[226, -86, 'bia'], [238, -118, 'xac'], [222, -138, 'bia'], [244, -160, 'bia'], [230, -184, 'xac'], [218, -210, 'bia'], [246, -224, 'bia'], [204, -100, 'bia']];
  for (const [x, z, loai] of viTri) {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const goc = new THREE.Group(); g.add(goc);
    if (loai === 'bia') {
      hop(0.15, 1.4, 0.15, -1.2, 0.7, 0, MAT.go, goc); hop(0.15, 1.4, 0.15, 1.2, 0.7, 0, MAT.go, goc);
      hop(3.3, 3.3, 0.1, 0, 2.6, -0.06, MAT.go, goc);
      const b = new THREE.Mesh(new THREE.CircleGeometry(1.5, 28), biaM); b.position.set(0, 2.6, 0.01); goc.add(b);
      g.rotation.y = -Math.PI / 2; MUC_TIEU.push({ g, goc, p: new V3(x, 2.4, z), r: 1.9, loai, ngaT: 0 });
    } else {
      hop(5.6, 1.6, 3, 0, 0.8, 0, xacM, goc); hop(2.6, 1, 2.4, -0.4, 2.1, 0, xacM, goc);
      g.rotation.y = R(-0.5, 0.5); MUC_TIEU.push({ g, goc, p: new V3(x, 1.4, z), r: 3.2, loai, ngaT: 0 }); vatCan(x, z, g.rotation.y, 0, 0, 2.9, 1.6);
    }
  }
}
function nhaTrungBay(x0, x1, z0, z1) {
  const H = 8.5, cx = (x0 + x1) / 2, rong = x1 - x0, dai = z0 - z1;
  for (let z = z0; z >= z1 - 0.1; z -= 12.4) for (const x of [x0 + 0.4, x1 - 0.4]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, H, 10), MAT.cot); c.position.set(x, H / 2, z); c.castShadow = true; scene.add(c); vatCan(x, z, 0, 0, 0, 0.32, 0.32);
  }
  // xà dọc hai bên
  for (const x of [x0 + 0.4, x1 - 0.4]) hop(0.5, 0.6, dai + 1, x, H - 0.1, (z0 + z1) / 2, MAT.cot);
  // mái hai dốc (nóc dọc theo trục Bắc–Nam)
  const doc = Math.atan2(1.8, rong / 2), lm = Math.hypot(rong / 2 + 1.2, 1.8);
  for (const s of [-1, 1]) {
    const g = new THREE.PlaneGeometry(lm, dai + 3).rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, MAT.mai);
    m.rotation.z = -s * doc;
    m.position.set(cx + s * (rong / 4 + 0.3), H + 0.9, (z0 + z1) / 2); m.castShadow = true; m.receiveShadow = true; scene.add(m);
    const duoi = new THREE.Mesh(g, MAT.maiDuoi); duoi.position.copy(m.position); duoi.position.y -= 0.06; duoi.rotation.z = m.rotation.z; scene.add(duoi);   // mặt trần sáng màu nhìn từ dưới lên
  }
}
function bienKhu(x, z, t1, t2, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  hop(0.12, 2.2, 0.12, -1.6, 1.1, 0, MAT.den, g); hop(0.12, 2.2, 0.12, 1.6, 1.1, 0, MAT.den, g);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 1.05), new THREE.MeshStandardMaterial({ map: chuTex([t1, t2], { w: 1024, h: 276, co: [70, 40] }), roughness: 0.6 }));
  m.position.set(0, 2.15, 0.07); g.add(m); hop(4, 1.15, 0.1, 0, 2.15, 0, MAT.den, g);
  vatCan(x, z, ry, 0, 0, 2.1, 0.3);
}
function nhaKhu4(cx, cz) {
  const W = 26, D = 22, H = 7.5;
  hop(D, H, W, cx, H / 2, cz, MAT.tuong);
  // mái ngói hai dốc
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(D / 2 + 1, 3.2), W + 2).rotateX(-Math.PI / 2), MAT.ngoi);
    m.rotation.z = -s * Math.atan2(3.2, D / 2 + 1);
    m.position.set(cx + s * (D / 4 + 0.5), H + 1.6, cz); m.castShadow = true; scene.add(m);
  }
  for (const s of [-1, 1]) { const tri = new THREE.Shape([new THREE.Vector2(-D / 2, 0), new THREE.Vector2(D / 2, 0), new THREE.Vector2(0, 3.2)]); const m = new THREE.Mesh(new THREE.ShapeGeometry(tri), MAT.tuong); m.position.set(cx, H, cz + s * W / 2); m.rotation.y = s > 0 ? 0 : Math.PI; scene.add(m); }
  // cửa đóng + biển
  hop(0.2, 4.2, 6, cx + D / 2 + 0.05, 2.1, cz, MAT.go);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.2), new THREE.MeshStandardMaterial({ map: chuTex(['KHU 4 · TÀU THUYỀN CHIẾN', 'Các thời kỳ phong kiến · SẮP MỞ CỬA'], { w: 1400, h: 300, co: [88, 48], nen: '#4a2418' }), roughness: 0.6 }));
  b.position.set(cx + D / 2 + 0.12, 5.6, cz); b.rotation.y = Math.PI / 2; scene.add(b);
  vatCan(cx, cz, 0, 0, 0, D / 2 + 0.2, W / 2 + 0.2);
}
const CAY = [];
function trongCay() {
  const nCay = MOBILE ? 140 : 260;
  const gThan = new THREE.CylinderGeometry(0.16, 0.24, 2.4, 6); gThan.translate(0, 1.2, 0);
  const gLa = new THREE.IcosahedronGeometry(1.9, 0); gLa.scale(1, 1.15, 1); gLa.translate(0, 3.6, 0);
  const iT = new THREE.InstancedMesh(gThan, MAT.than, nCay), iL = new THREE.InstancedMesh(gLa, MAT.la, nCay), iL2 = new THREE.InstancedMesh(gLa, MAT.la2, nCay);
  let n = 0; const q = new THREE.Quaternion(), s = new V3(), p = new V3();
  const gan = (x, z) => {
    if (x > -36 && x < 36 && z > 24 && z < 62) return true;             // quảng trường cổng
    if (x > -78 && x < -46 && z > 26 && z < 56) return true;           // nhà khu 4
    if (Math.abs(x) < 30 && z < 28 && z > -92) return true;            // hai nhà trưng bày
    if (Math.abs(x) < 50 && z < -244) return true;                     // sân B-52
    for (const d of DUONG) for (let i = 0; i < d.p.length - 1; i++) {
      const [x0, z0] = d.p[i], [x1, z1] = d.p[i + 1]; const vx = x1 - x0, vz = z1 - z0, L2 = vx * vx + vz * vz;
      const t = clamp(((x - x0) * vx + (z - z0) * vz) / L2, 0, 1); if (Math.hypot(x - x0 - vx * t, z - z0 - vz * t) < d.w / 2 + 3.5) return true;
    }
    for (const d of DUONG_XE) for (let i = 0; i < d.p.length - 1; i++) {
      const [x0, z0] = d.p[i], [x1, z1] = d.p[i + 1]; const vx = x1 - x0, vz = z1 - z0, L2 = vx * vx + vz * vz;
      const t = clamp(((x - x0) * vx + (z - z0) * vz) / L2, 0, 1); if (Math.hypot(x - x0 - vx * t, z - z0 - vz * t) < d.w / 2 + 4) return true;
    }
    if (x > SAN.x0 - 6 && z < SAN.z1 + 6 && z > SAN.z0 - 6) return true;   // thao trường
    for (const h of HV) if (Math.hypot(x - h.x, z - h.z) < h.banKinh + 4) return true;
    return false;
  };
  let thu = 0;
  while ((n < nCay) && thu++ < 20000) {
    // dày ở rìa khuôn viên, thưa ở giữa
    const vien = Math.random() < 0.55;
    let x, z;
    if (vien) { const k = Math.random() * 4 | 0; x = k < 2 ? (k ? R(-112, -104) : R(104, 112)) : R(-112, 112); z = k < 2 ? R(-320, 70) : (k === 2 ? R(-322, -308) : R(64, 72)); }
    else { x = R(-108, 108); z = R(-318, 66); }
    if (gan(x, z)) continue;
    const sc = R(0.8, 1.45); s.set(sc, sc * R(0.9, 1.15), sc); q.setFromAxisAngle(new V3(0, 1, 0), R(0, 6.28)); _m4.compose(p.set(x, 0, z), q, s);
    iT.setMatrixAt(n, _m4);
    CAY.push([x, z]); n++;
  }
  iT.count = n;
  // tán lá hai màu xen kẽ
  { let a = 0, b = 0; const m = new THREE.Matrix4(); for (let i = 0; i < n; i++) { iT.getMatrixAt(i, m); if (i % 2 === 0) iL.setMatrixAt(a++, m); else iL2.setMatrixAt(b++, m); } iL.count = a; iL2.count = b; }
  for (const im of [iT, iL, iL2]) { im.castShadow = true; im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; scene.add(im); }
  for (const [x, z] of CAY) vatCan(x, z, 0, 0, 0, 0.35, 0.35);
}

/* ---------------- nạp mô hình ---------------- */
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const napGLB = (u) => new Promise((ok, loi) => loader.load(u, ok, undefined, loi));
const CLIPS = {};
const MAU_NV = [{ f: 'dan_nam', sc: 1.0, vai: [null] }, { f: 'dan_nu', sc: 0.93, vai: [null, 'vay_xanh', 'vay_do', 'vay_vang'] }, { f: 'dan_aodai', sc: 0.94, vai: [null, 'aodai_hong', 'aodai_xanh', 'aodai_tim', 'aodai_cam'] }];
const NV_SRC = {};
const VAI = {}; const texL = new THREE.TextureLoader();
function vai(ten) { if (!VAI[ten]) { const t = texL.load(DUNG_CHUNG + 'tex/' + ten + '.webp'); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; VAI[ten] = t; } return VAI[ten]; }
async function napNguoi(i) { const k = MAU_NV[i].f; if (!NV_SRC[k]) NV_SRC[k] = napGLB(DUNG_CHUNG + 'models/' + k + '.glb'); return NV_SRC[k]; }
const MIXERS = [];
function taoNguoi(src, mau, vaiTen) {
  const inst = SkeletonUtils.clone(src.scene); const g = new THREE.Group(); g.add(inst); g.scale.setScalar(mau.sc);
  inst.traverse((o) => { if (o.isMesh) { o.castShadow = !MOBILE; o.frustumCulled = false; if (vaiTen && o.material && o.material.map) { o.material = o.material.clone(); o.material.map = vai(vaiTen); } } if (/^Sung_/.test(o.name)) o.visible = false; });
  const mixer = new THREE.AnimationMixer(inst); MIXERS.push(mixer); const acts = {};
  for (const ten of ['DanDi', 'DanDung', 'DanChi', 'DanVui', 'DanNgoi']) { const c = CLIPS[ten]; if (!c) continue; const a = mixer.clipAction(c); a.play(); a.time = Math.random() * c.duration; a.setEffectiveWeight(ten === 'DanDung' ? 1 : 0); acts[ten] = a; }
  scene.add(g); return { g, mixer, acts, w: { DanDi: 0, DanDung: 1, DanChi: 0, DanVui: 0, DanNgoi: 0 } };
}
// trộn động tác mượt theo trọng số đích
function tronDongTac(n, dich, dt, toc) {
  const k = 1 - Math.pow(0.0015, dt);
  for (const ten in n.acts) { n.w[ten] = lerp(n.w[ten], dich[ten] || 0, k); n.acts[ten].setEffectiveWeight(n.w[ten]); }
  if (n.acts.DanDi) n.acts.DanDi.timeScale = clamp(toc / TOC_GOC, 0.35, 2.3);
}

/* ---------------- hiện vật ---------------- */
const HV_MESH = [];
function chuyenHe(h, lx, lz) { const c = Math.cos(h.yaw), s = Math.sin(h.yaw); return [h.x + lx * c + lz * s, h.z - lx * s + lz * c]; }   // hệ vật → thế giới (quay quanh Y)
function bienTen(h) {
  return ctex(640, 300, (k, w, hh) => {
    k.fillStyle = '#26201a'; k.fillRect(0, 0, w, hh); k.fillStyle = h.lop === 'ta' ? '#b4452f' : '#4f6b8c'; k.fillRect(0, 0, w, 16);
    k.fillStyle = '#f6e3b4'; k.textAlign = 'left'; let c = 46; k.font = `800 ${c}px "Be Vietnam Pro", system-ui, sans-serif`;
    while (k.measureText(h.ten).width > w - 50 && c > 24) { c -= 2; k.font = `800 ${c}px "Be Vietnam Pro", system-ui, sans-serif`; }
    k.fillText(h.ten, 26, 84); k.font = '600 26px "Be Vietnam Pro", system-ui, sans-serif'; k.fillStyle = '#d9c9a6'; k.fillText(h.phe, 26, 134);
    k.fillStyle = '#b8a888'; k.font = '500 24px "Be Vietnam Pro", system-ui, sans-serif'; k.fillText(h.loai + ' · ' + h.nguon_goc, 26, 178);
    k.fillStyle = '#e2b768'; k.font = '700 24px "Be Vietnam Pro", system-ui, sans-serif'; k.fillText('Bấm vào hiện vật để đọc thêm ›', 26, 256);
  });
}
async function bayHienVat(h) {
  let gl; try { gl = await napGLB('models/' + h.ma + '.glb'); } catch (e) { console.warn('Không nạp được', h.ma, e); return; }
  const md = gl.scene; md.traverse((o) => { if (o.isMesh) { o.castShadow = !MOBILE; o.receiveShadow = true; o.userData.hv = h.i; HV_MESH.push(o); } });
  const bb = new THREE.Box3().setFromObject(md), sz = bb.getSize(new V3()), tam = bb.getCenter(new V3());
  const be = h.be === false ? 0 : 0.35;
  const g = new THREE.Group(); g.position.set(h.x, 0, h.z); g.rotation.y = h.yaw; scene.add(g);
  md.position.y = be - bb.min.y; g.add(md); h.md = md; h.day = -bb.min.y;
  if (be) { const m = hop(sz.x + 1.6, be, sz.z + 1.6, tam.x, be / 2, tam.z, MAT.beTong, g); m.userData.hv = h.i; HV_MESH.push(m); }
  else { const m = new THREE.Mesh(new THREE.PlaneGeometry(sz.x + 4, sz.z + 4).rotateX(-Math.PI / 2), MAT.san); m.position.set(tam.x, 0.028, tam.z); m.receiveShadow = true; g.add(m); }
  h.g = g; h.cx = tam.x; h.cz = tam.z; h.hx = sz.x / 2 + (be ? 0.8 : 0.2); h.hz = sz.z / 2 + (be ? 0.8 : 0.2); h.cao = sz.y + be;
  const [wx, wz] = chuyenHe(h, tam.x, tam.z); h.wx = wx; h.wz = wz;
  vatCan(h.x, h.z, h.yaw, tam.x, tam.z, h.hx, h.hz, h.i); h.vat = VAT[VAT.length - 1];
  // chỗ đứng xem: ra khỏi hộp về phía nút lối đi gần nhất
  const n = NUT[nutGan(wx, wz)]; const o = VAT[VAT.length - 1];
  let [lx, lz] = veLocal(o, n.x, n.z); const L = Math.hypot(lx, lz) || 1; lx /= L; lz /= L;
  const ra = 2.4; const t = Math.min((o.hx + ra) / (Math.abs(lx) || 1e-6), (o.hz + ra) / (Math.abs(lz) || 1e-6));
  const vx = tam.x + lx * t, vz = tam.z + lz * t; let [sx, sz2] = chuyenHe(h, vx, vz);
  if (Math.hypot(n.x - wx, n.z - wz) < Math.hypot(sx - wx, sz2 - wz)) { sx = n.x; sz2 = n.z; }
  h.xem = new V3(sx, 0, sz2);
  // biển tên đặt giữa hộp và chỗ đứng xem
  const tb = Math.min((o.hx + 0.9) / (Math.abs(lx) || 1e-6), (o.hz + 0.9) / (Math.abs(lz) || 1e-6));
  const bx = tam.x + lx * tb, bz = tam.z + lz * tb;
  const bien = new THREE.Group(); bien.position.set(bx, 0, bz); bien.rotation.y = Math.atan2(lx, lz); g.add(bien);
  hop(0.08, 0.9, 0.08, 0, 0.45, 0, MAT.den, bien);
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.59), new THREE.MeshStandardMaterial({ map: bienTen(h), roughness: 0.55 }));
  bm.position.set(0, 1.0, 0.02); bm.rotation.x = -0.5; bien.add(bm); bm.userData.hv = h.i; HV_MESH.push(bm);
  h.san = true; taoNhan(h); veBanDoNen(); apChoChon();
}

/* ---------------- nhân vật người chơi ---------------- */
const NV = { n: null, pos: new V3(0, 0, 66), yaw: Math.PI, toc: 0, duong: [], sau: null, nhanh: false, chiT: 0, ket: 0, cu: new V3() };
const PHIM = {};
addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input,textarea')) return;
  const k = e.key.toLowerCase(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  PHIM[k] = true; if (e.shiftKey) PHIM.shift = true; if (/^(w|a|s|d|arrow)/.test(k)) dungTuDong(); if (k === 'escape') { if (LT.on) ketThucLT(); else dongThe(); }
});
addEventListener('keyup', (e) => { PHIM[e.key.toLowerCase()] = false; if (!e.shiftKey) PHIM.shift = false; });
addEventListener('blur', () => { for (const k in PHIM) PHIM[k] = false; });
const JOY = { x: 0, y: 0, id: null };
{
  const j = $('#joy'), nub = j.querySelector('span');
  const dat = (e) => { const r = j.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } JOY.x = x; JOY.y = y; nub.style.transform = `translate(${x * 34}px,${y * 34}px)`; };
  j.addEventListener('pointerdown', (e) => { JOY.id = e.pointerId; j.setPointerCapture(e.pointerId); dat(e); dungTuDong(); e.stopPropagation(); });
  j.addEventListener('pointermove', (e) => { if (e.pointerId === JOY.id) dat(e); });
  const tha = () => { JOY.id = null; JOY.x = JOY.y = 0; nub.style.transform = ''; };
  j.addEventListener('pointerup', tha); j.addEventListener('pointercancel', tha);
}
const _f = new V3(), _r = new V3(), _d = new V3();
function diChuyenNV(dt) {
  const N = NV; if (!N.n) return;
  if (LT.on) { laiThu(dt); return; }
  if (XE.on) { laiXe(dt); return; }
  // hướng muốn đi: bàn phím / cần gạt (theo hướng nhìn của máy quay) hoặc đường đi tự động
  camera.getWorldDirection(_f); _f.y = 0; _f.normalize(); _r.set(-_f.z, 0, _f.x);
  let mx = 0, mz = 0;
  if (PHIM.w || PHIM.arrowup) mz += 1; if (PHIM.s || PHIM.arrowdown) mz -= 1; if (PHIM.d || PHIM.arrowright) mx += 1; if (PHIM.a || PHIM.arrowleft) mx -= 1;
  mx += JOY.x; mz -= JOY.y;
  let muonToc = 0; _d.set(0, 0, 0);
  const nhanh = N.nhanh || PHIM.shift || Math.hypot(JOY.x, JOY.y) > 0.92;
  if (Math.hypot(mx, mz) > 0.12) { _d.copy(_f).multiplyScalar(mz).addScaledVector(_r, mx); const l = Math.min(1, _d.length()); _d.normalize(); muonToc = (nhanh ? TOC_NHANH : TOC_DI) * l; N.duong.length = 0; }
  else if (N.duong.length) {
    const t = N.duong[0]; _d.set(t.x - N.pos.x, 0, t.z - N.pos.z); const L = _d.length();
    if (L < (N.duong.length > 1 ? 1.2 : 0.25)) { N.duong.shift(); if (!N.duong.length && N.sau) { const f = N.sau; N.sau = null; f(); } }
    else { _d.divideScalar(L); muonToc = (nhanh || TOUR.on ? TOC_NHANH * (TOUR.on ? 0.75 : 1) : TOC_DI); if (N.duong.length === 1) muonToc = Math.min(muonToc, 0.6 + L * 0.9); }
  }
  N.toc = lerp(N.toc, muonToc, 1 - Math.pow(0.002, dt));
  if (N.toc > 0.05 && _d.lengthSq() > 0) {
    const muonYaw = Math.atan2(_d.x, _d.z); let dy = muonYaw - N.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); N.yaw += dy * (1 - Math.pow(0.0004, dt));
    const bx = N.pos.x + _d.x * N.toc * dt, bz = N.pos.z + _d.z * N.toc * dt; const truoc = N.pos.clone();
    if (!biChan(bx, bz)) N.pos.set(bx, 0, bz); else if (!biChan(bx, N.pos.z)) N.pos.x = bx; else if (!biChan(N.pos.x, bz)) N.pos.z = bz;
    // kẹt khi đi tự động: bỏ đường
    if (N.duong.length && truoc.distanceTo(N.pos) < N.toc * dt * 0.2) { N.ket += dt; if (N.ket > 0.8) { N.duong.length = 0; N.sau = null; N.ket = 0; } } else N.ket = 0;
  } else if (N.nhin) { let dy = N.nhin - N.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); N.yaw += dy * (1 - Math.pow(0.01, dt)); }
  if (N.toc > 0.3) N.nhin = null;
  N.chiT = Math.max(0, N.chiT - dt);
  const di = clamp(N.toc / 0.9, 0, 1);
  tronDongTac(N.n, N.chiT > 0 ? { DanChi: 1 } : { DanDi: di, DanDung: 1 - di }, dt, Math.max(N.toc, 0.5));
  N.n.g.position.copy(N.pos); N.n.g.rotation.y = N.yaw;
}
function diToi(diem, sau, xaThiDichChuyen = true) {
  const ds = XE.on ? timDuong(NV.pos.x, NV.pos.z, diem.x, diem.z, DT_XE, false) : timDuong(NV.pos.x, NV.pos.z, diem.x, diem.z);
  if (!ds.length) ds.push(new V3(diem.x, 0, diem.z));
  let L = 0; for (let i = 0, p = NV.pos; i < ds.length; p = ds[i++]) L += Math.hypot(ds[i].x - p.x, ds[i].z - p.z);
  const xong = () => { NV.duong = ds; NV.sau = sau || null; };
  // xa quá (> 90 m) thì chuyển cảnh tới gần rồi đi bộ nốt đoạn cuối
  if (xaThiDichChuyen && L > 90) {
    let du = 14, k = ds.length - 1; while (k > 0 && du > 0) { du -= Math.hypot(ds[k].x - ds[k - 1].x, ds[k].z - ds[k - 1].z); k--; }
    const p = ds[Math.max(0, k)]; chuyenCanh(() => { datViTri(p.x, p.z, Math.atan2(ds[k + 1] ? ds[k + 1].x - p.x : 0, ds[k + 1] ? ds[k + 1].z - p.z : -1)); NV.duong = ds.slice(k + 1); NV.sau = sau || null; });
  } else xong();
}
function datViTri(x, z, yaw) {
  const d = new V3(x - NV.pos.x, 0, z - NV.pos.z); NV.pos.set(x, 0, z); NV.yaw = yaw; camera.position.add(d); controls.target.add(d);
  // máy quay ra sau lưng nhân vật
  const sau = new V3(-Math.sin(yaw), 0, -Math.cos(yaw)); const kc = Math.min(9, camera.position.distanceTo(controls.target));
  camera.position.set(x + sau.x * kc, 1.55 + kc * 0.38, z + sau.z * kc); controls.target.set(x, 1.55, z); NV.cu.copy(NV.pos);
}
function chuyenCanh(f) { const m = $('#man'); m.hidden = false; requestAnimationFrame(() => m.classList.add('toi')); setTimeout(() => { f(); m.classList.remove('toi'); setTimeout(() => (m.hidden = true), 380); }, 380); }

/* ---------------- máy quay ---------------- */
const NGAM = { on: false, h: null };
const _t = new V3();
function mayQuay(dt) {
  if (NGAM.tuDo) { controls.update(); return; }   // gỡ lỗi: máy quay tự do
  if (NGAM.on && NGAM.h) {
    _t.set(NGAM.h.wx, NGAM.h.cao * 0.45, NGAM.h.wz); controls.target.lerp(_t, 1 - Math.pow(0.02, dt));
  } else {
    const d = new V3().subVectors(NV.pos, NV.cu); camera.position.add(d); NV.cu.copy(NV.pos);
    _t.set(NV.pos.x, LT.on ? 2.2 : XE.on ? 1.8 : 1.55, NV.pos.z); controls.target.lerp(_t, NGAM.ve ? 1 - Math.pow(0.02, dt) : 1);
    if (NGAM.ve && controls.target.distanceTo(_t) < 0.05) NGAM.ve = false;
  }
  controls.update();
  if (camera.position.y < 0.6) camera.position.y = 0.6;
  if (LT.rung > 0) { LT.rung = Math.max(0, LT.rung - dt * 1.4); camera.position.x += R(-1, 1) * LT.rung * 0.4; camera.position.y += R(-1, 1) * LT.rung * 0.3; }
  sun.position.copy(NV.pos).add(SUN_OFF); sun.target.position.copy(NV.pos);
}
function batNgam(h) { NGAM.on = true; NGAM.h = h; controls.autoRotate = true; controls.autoRotateSpeed = 0.8; controls.maxDistance = 110; const r = Math.max(h.hx, h.hz) * 2.2 + 6; const v = new V3().subVectors(camera.position, controls.target).setLength(r); camera.position.set(h.wx + v.x, Math.max(h.cao * 0.9, 3) + r * 0.25, h.wz + v.z); $('#hvNgam').classList.add('on');
  // điện thoại: ẩn thẻ để xem được hình, thay bằng dải nút nhỏ
  if (HEP()) { $('#theHv').hidden = true; document.body.classList.remove('co-the'); $('#ngamTen').textContent = '⟳ ' + h.ten; $('#ngamChip').hidden = false; } }
const HEP = () => innerWidth <= 760;
function tatNgam() { if (!NGAM.on) return; NGAM.on = false; NGAM.ve = true; controls.autoRotate = false; controls.maxDistance = 70; NV.cu.copy(NV.pos); const v = new V3().subVectors(camera.position, controls.target).setLength(9); camera.position.set(NV.pos.x + v.x, 1.55 + 4, NV.pos.z + v.z); $('#hvNgam').classList.remove('on'); $('#ngamChip').hidden = true; }

/* ---------------- chọn bằng chuột / chạm ---------------- */
const ray = new THREE.Raycaster(), _p2 = new THREE.Vector2(), matDat = new THREE.Plane(new V3(0, 1, 0), 0);
let bam = null;
canvas.addEventListener('pointerdown', (e) => { bam = { x: e.clientX, y: e.clientY, t: performance.now() }; if (DA_VAO && NHAC.on && NHAC.el.paused) nhacPhat(); if (DA_VAO) amKhoi(); });
canvas.addEventListener('pointerup', (e) => {
  if (LT.on) { if (bam && Math.hypot(e.clientX - bam.x, e.clientY - bam.y) < 7 && performance.now() - bam.t < 400) LT.banCho = true; bam = null; return; }
  if (!bam || !NV.n) return; const keo = Math.hypot(e.clientX - bam.x, e.clientY - bam.y), lau = performance.now() - bam.t; bam = null;
  if (keo > 7 || lau > 450) return;
  _p2.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(_p2, camera);
  const tr = ray.intersectObjects(HV_MESH, false)[0];
  if (tr && tr.object.userData.hv != null) { dungTuDong(); chonHV(HV[tr.object.userData.hv], true); return; }
  const p = ray.ray.intersectPlane(matDat, new V3()); if (!p || p.distanceTo(NV.pos) > 160) return;
  dungTuDong(); tatNgam(); NV.duong = [p]; NV.sau = null; dauBam(p);
});
const VONG = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.5, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.9, depthWrite: false }));
VONG.visible = false; scene.add(VONG); let vongT = 0;
function dauBam(p) { VONG.position.set(p.x, 0.08, p.z); VONG.visible = true; vongT = 1; }

/* ---------------- giao diện ---------------- */
let hvMo = null;
function chonHV(h, diToiXem) {
  if (!h) return; hvMo = h; tatNgam();
  $('#hvKhu').textContent = 'Khu ' + KHU[h.khu].so + ' · ' + KHU[h.khu].ten;
  $('#hvTen').textContent = h.ten; const phe = $('#hvPhe'); phe.textContent = h.phe; phe.className = 'phe ' + h.lop;
  $('#hvLoai').textContent = h.loai; $('#hvGoc').textContent = h.nguon_goc; $('#hvKt').textContent = h.kich_thuoc + ' (theo mô hình)';
  $('#hvMoTa').textContent = h.mo_ta; $('#hvDen').textContent = XE.on ? '🚙 Lái tới' : '🚶 Đến xem';
  { const b = $('#hvLaiThu'); b.hidden = !LAI_THU(h); b.textContent = h.ma === 'm46' ? '🎯 Bắn thử' : /^(t54b|pt76|m48a3|m41a3|m24|k63|m113)$/.test(h.ma) ? '🎮 Lái thử · bắn thử' : '🎮 Lái thử'; }
  const cd = $('#hvCd'); cd.innerHTML = '';
  for (const id of h.chien_dich) {
    const c = DL.chien_dich[id]; if (!c) continue; const el = document.createElement(c.url ? 'a' : 'span'); el.textContent = c.ten;
    if (c.url) { el.href = c.url; el.target = NHUNG || /^https?:/.test(c.url) ? '_blank' : '_self'; el.rel = 'noopener'; }
    cd.appendChild(el);
  }
  $('#theHv').hidden = false; $('#ganDay').hidden = true; document.body.classList.add('co-the');
  document.querySelectorAll('.dm-hv').forEach((b) => b.classList.toggle('on', +b.dataset.i === h.i));
  if (diToiXem && h.xem) diXem(h);
}
function diXem(h, sau) {
  diToi(h.xem, () => { if (!XE.on) { NV.nhin = Math.atan2(h.wx - NV.pos.x, h.wz - NV.pos.z); NV.chiT = 2.4; } if (sau) sau(); });
}
function dongThe() { $('#theHv').hidden = true; document.body.classList.remove('co-the'); hvMo = null; tatNgam(); document.querySelectorAll('.dm-hv.on').forEach((b) => b.classList.remove('on')); }
$('#dongThe').onclick = dongThe;
$('#hvDen').onclick = () => { if (hvMo) { dungTuDong(); diXem(hvMo); } };
$('#hvNgam').onclick = () => { if (!hvMo || !hvMo.san) return; if (NGAM.on) tatNgam(); else batNgam(hvMo); };
$('#ganDoc').onclick = () => { if (ganHV) chonHV(ganHV, false); };
function dungDanhMuc() {
  const noi = $('#dmNoi'); noi.innerHTML = '';
  for (const k of DL.khu) {
    const d = document.createElement('div'); d.className = 'dm-khu'; d.innerHTML = `Khu ${k.so} · ${k.ten}<small>${k.mo_ta}</small>`; noi.appendChild(d);
    if (k.sap_mo) { const s = document.createElement('div'); s.className = 'dm-sap'; s.textContent = 'Đang chuẩn bị, sẽ mở cửa trong thời gian tới.'; noi.appendChild(s); continue; }
    for (const h of HV.filter((x) => x.khu === k.id)) {
      const b = document.createElement('button'); b.className = 'dm-hv'; b.dataset.i = h.i;
      b.innerHTML = `<i class="cham" style="background:${h.lop === 'ta' ? '#d8705a' : '#82a0c8'}"></i><span><b></b><small></small></span>`;
      b.querySelector('b').textContent = h.ten; b.querySelector('small').textContent = h.phe;
      b.onclick = () => { dungTuDong(); chonHV(h, true); if (MOBILE) moDanhMuc(false); };
      noi.appendChild(b);
    }
  }
}
function moDanhMuc(on) { $('#danhMuc').hidden = !on; $('#nutDanhMuc').setAttribute('aria-expanded', on); $('#nutDanhMuc').classList.toggle('on', on); }
$('#nutDanhMuc').onclick = () => moDanhMuc($('#danhMuc').hidden); $('#dongDm').onclick = () => moDanhMuc(false);
$('#nutNhanh').onclick = () => { NV.nhanh = !NV.nhanh; $('#nutNhanh').classList.toggle('on', NV.nhanh); $('#nutNhanh').setAttribute('aria-pressed', NV.nhanh); };

// nhãn nổi
const NHAN = [];
function taoNhan(h) { const el = document.createElement('div'); el.className = 'nhan ' + h.lop; el.textContent = h.ten_ngan || h.ten.replace(/^(Xe tăng hạng nhẹ|Xe tăng lội nước|Xe tăng|Xe bọc thép chở quân|Tiêm kích-bom|Tiêm kích|Cường kích|Trực thăng|Máy bay vận tải|Máy bay ném bom chiến lược|Pháo hạm|Pháo dã chiến|Xe kéo pháo|Xe tải|Xe) /, ''); el.onclick = () => { dungTuDong(); chonHV(h, true); }; $('#nhan').appendChild(el); NHAN.push({ h, el }); }
const _v = new V3();
function capNhatNhan() {
  const w = innerWidth, hh = innerHeight;
  for (const { h, el } of NHAN) {
    _v.set(h.wx, h.cao + 1.0, h.wz); const kc = _v.distanceTo(camera.position);
    const hien = kc < (h.khu === 'may-bay' ? 120 : 60) && hvMo !== h;
    if (!hien) { el.style.display = 'none'; continue; }
    _v.project(camera); if (_v.z > 1 || _v.z < -1) { el.style.display = 'none'; continue; }
    el.style.display = ''; el.style.left = ((_v.x + 1) / 2 * w) + 'px'; el.style.top = ((1 - _v.y) / 2 * hh) + 'px'; el.style.opacity = clamp(1.6 - kc / 70, 0.35, 1);
  }
}
// gần hiện vật
let ganHV = null;
function capNhatGan() {
  let b = null, bd = 1e9;
  for (const h of HV) { if (!h.san) continue; const d = kcHop(h.vat, NV.pos.x, NV.pos.z); if (d < bd) { bd = d; b = h; } }
  const nguong = b && b.khu === 'may-bay' ? 6 : 3.5;
  ganHV = b && bd < nguong ? b : null;
  const el = $('#ganDay');
  if (ganHV && hvMo !== ganHV && NV.toc < 0.6 && !LT.on) { $('#ganTen').textContent = 'Đang xem: ' + ganHV.ten; el.hidden = false; } else el.hidden = true;
  // khu đang đứng (theo vị trí)
  const z = NV.pos.z, x = NV.pos.x; const kh = x > SAN.x0 - 12 ? 'san' : z > 27 ? null : z < -95 ? 'may-bay' : x < -4 ? 'thiet-giap' : x > 4 ? 'phao-xe' : 'giua';
  const chu = kh === 'san' ? 'Thao trường lái thử – bắn thử' : kh === 'giua' ? 'Khu 1 · Xe tăng – thiết giáp | Khu 2 · Pháo binh – xe vận tải' : kh ? 'Khu ' + KHU[kh].so + ' · ' + KHU[kh].ten : 'Cổng – quảng trường · tái dựng mô phỏng';
  if ($('#khuHien').textContent !== chu) $('#khuHien').textContent = chu;
}

// sơ đồ
const BD = $('#banDo'), bdk = BD.getContext('2d'); let bdNen = null;
const bdS = Math.min(BD.width / (GIOI.x1 - GIOI.x0), BD.height / (GIOI.z1 - GIOI.z0));
const bdX = (x) => BD.width / 2 + x * bdS, bdZ = (z) => BD.height / 2 + (z - (GIOI.z0 + GIOI.z1) / 2) * bdS;
function veBanDoNen() {
  bdNen = document.createElement('canvas'); bdNen.width = BD.width; bdNen.height = BD.height; const k = bdNen.getContext('2d');
  k.fillStyle = '#3c4a2a'; k.fillRect(0, 0, BD.width, BD.height);
  k.fillStyle = '#8d877a'; k.fillRect(bdX(-35), bdZ(27), 70 * bdS, 30 * bdS); k.fillRect(bdX(-28), bdZ(-87), 56 * bdS, 112 * bdS); k.fillRect(bdX(-48), bdZ(-247), 96 * bdS, 74 * bdS);
  k.fillStyle = '#d9cdb0'; k.fillRect(bdX(-73), bdZ(29), 22 * bdS, 26 * bdS);
  k.strokeStyle = '#b55a3e'; k.lineCap = 'round';
  k.fillStyle = '#8a6f4c'; k.fillRect(bdX(SAN.x0), bdZ(SAN.z1), (SAN.x1 - SAN.x0) * bdS, (SAN.z1 - SAN.z0) * bdS);
  k.strokeStyle = '#5c5c5a'; k.lineCap = 'round';
  for (const d of DUONG_XE) { k.lineWidth = Math.max(2, d.w * bdS); k.beginPath(); d.p.forEach(([x, z], i) => (i ? k.lineTo(bdX(x), bdZ(z)) : k.moveTo(bdX(x), bdZ(z)))); k.stroke(); }
  k.strokeStyle = '#b55a3e';
  for (const d of DUONG) { k.lineWidth = Math.max(2, d.w * bdS); k.beginPath(); d.p.forEach(([x, z], i) => (i ? k.lineTo(bdX(x), bdZ(z)) : k.moveTo(bdX(x), bdZ(z)))); k.stroke(); }
  for (const h of HV) { if (!h.san) continue; k.fillStyle = h.lop === 'ta' ? '#e07a5f' : '#8fb0d8'; const r = h.khu === 'may-bay' ? 3.2 : 2.4; k.beginPath(); k.arc(bdX(h.wx), bdZ(h.wz), r, 0, 7); k.fill(); }
}
function veBanDo() {
  if (!bdNen) return; bdk.drawImage(bdNen, 0, 0);
  bdk.fillStyle = 'rgba(255,255,255,.55)'; for (const n of KHACH) { bdk.fillRect(bdX(n.pos.x) - 1, bdZ(n.pos.z) - 1, 2, 2); }
  const x = bdX(NV.pos.x), y = bdZ(NV.pos.z); bdk.save(); bdk.translate(x, y); bdk.rotate(-NV.yaw + Math.PI);
  bdk.fillStyle = '#ffd36b'; bdk.strokeStyle = '#2a1d0c'; bdk.lineWidth = 1.5; bdk.beginPath(); bdk.moveTo(0, -7); bdk.lineTo(5, 5); bdk.lineTo(0, 2.5); bdk.lineTo(-5, 5); bdk.closePath(); bdk.fill(); bdk.stroke(); bdk.restore();
}
BD.addEventListener('click', (e) => {
  const r = BD.getBoundingClientRect(); const x = ((e.clientX - r.left) / r.width * BD.width - BD.width / 2) / bdS, z = ((e.clientY - r.top) / r.height * BD.height - BD.height / 2) / bdS + (GIOI.z0 + GIOI.z1) / 2;
  let b = null, bd = 14; for (const h of HV) if (h.san) { const d = Math.hypot(h.wx - x, h.wz - z); if (d < bd + Math.max(h.hx, h.hz) * 0.5) { bd = d; b = h; } }
  dungTuDong();
  if (b) { chonHV(b, true); return; }
  const n = NUT[nutGan(x, z)]; diToi(new V3(n.x, 0, n.z));
});

/* ---------------- tự tham quan ---------------- */
const TOUR = { on: false, i: 0, tg: null };
function batTour() {
  if (LT.on) return;
  TOUR.on = true; $('#nutTour').textContent = '⏸ Dừng tham quan'; $('#nutTour').classList.add('on');
  // bắt đầu từ hiện vật gần nhất
  let b = 0, bd = 1e9; HV.forEach((h, i) => { if (!h.san) return; const d = Math.hypot(h.wx - NV.pos.x, h.wz - NV.pos.z); if (d < bd) { bd = d; b = i; } }); TOUR.i = b; tourTiep();
}
function tourTiep() {
  if (!TOUR.on) return; let k = 0; while (k++ < HV.length && !HV[TOUR.i].san) TOUR.i = (TOUR.i + 1) % HV.length;
  const h = HV[TOUR.i]; chonHV(h, false);
  diXem(h, () => { if (!TOUR.on) return; TOUR.tg = setTimeout(() => { TOUR.i = (TOUR.i + 1) % HV.length; tourTiep(); }, 6500 + h.mo_ta.length * 28); });
}
function dungTuDong() { if (!TOUR.on) return; TOUR.on = false; clearTimeout(TOUR.tg); $('#nutTour').textContent = '▶ Tự tham quan'; $('#nutTour').classList.remove('on'); }
$('#nutTour').onclick = () => (TOUR.on ? dungTuDong() : batTour());

/* ---------------- nhạc nền ---------------- */
const NHAC = { ds: [1, 2, 3, 4, 5, 6].map((i) => 'audio/nhac-' + i + '.mp3').sort(() => Math.random() - 0.5), i: 0, on: true, el: new Audio() };
NHAC.el.volume = 0.45; NHAC.el.preload = 'auto';
try { NHAC.on = localStorage.getItem('btqs-nhac') !== '0'; } catch (_) {}
function nhacPhat() { if (!NHAC.on) return; if (!NHAC.el.src) NHAC.el.src = NHAC.ds[NHAC.i]; NHAC.el.play().catch(() => {}); }
NHAC.el.addEventListener('ended', () => { NHAC.i = (NHAC.i + 1) % NHAC.ds.length; NHAC.el.src = NHAC.ds[NHAC.i]; nhacPhat(); });
NHAC.el.addEventListener('error', () => { NHAC.i = (NHAC.i + 1) % NHAC.ds.length; if (NHAC.loi = (NHAC.loi || 0) + 1, NHAC.loi < NHAC.ds.length) { NHAC.el.src = NHAC.ds[NHAC.i]; nhacPhat(); } });
function nutNhac() { const b = $('#nutNhac'); b.classList.toggle('on', NHAC.on); b.setAttribute('aria-pressed', NHAC.on); b.textContent = NHAC.on ? '🎵 Nhạc' : '🔇 Nhạc'; }
$('#nutNhac').onclick = () => { NHAC.on = !NHAC.on; try { localStorage.setItem('btqs-nhac', NHAC.on ? '1' : '0'); } catch (_) {} if (NHAC.on) nhacPhat(); else NHAC.el.pause(); nutNhac(); };
$('#ngamThongTin').onclick = () => { const h = NGAM.h; tatNgam(); if (h) chonHV(h, false); };
$('#ngamThoi').onclick = () => tatNgam();
// ghi chú về mô hình
$('#nutGhiChu').onclick = () => { $('#ghiChu').hidden = false; };
$('#dongGhiChu').onclick = () => { $('#ghiChu').hidden = true; };
$('#ghiChu').addEventListener('click', (e) => { if (e.target.id === 'ghiChu') $('#ghiChu').hidden = true; });
$('#nutBaiKhac').onclick = () => { NHAC.i = (NHAC.i + 1) % NHAC.ds.length; NHAC.el.src = NHAC.ds[NHAC.i]; NHAC.on = true; nutNhac(); nhacPhat(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) NHAC.el.pause(); else if (DA_VAO) nhacPhat(); });
nutNhac();

/* ---------------- ngồi xe Jeep tham quan ---------------- */
// Xe Jeep Willys MB (mẫu kho, mũi +Z, trái +X): người tham quan ngồi ghế lái bên trái, động tác DanNgoi.
const XE = { on: false, g: null, banh: [], v: 0, lai: 0, ket: 0, dang: false };
const GHE = new V3(0.3, 0.42, -0.28);      // ghế lái (hệ xe)
const XE_MAX = 6.5, XE_NHANH = 10, XE_LUI = 3;
async function taoXe() {
  if (XE.g) return;
  const gl = await napGLB('models/jeep_mb.glb'); const g = new THREE.Group(); g.add(gl.scene);
  gl.scene.traverse((o) => {
    if (o.isMesh) { o.castShadow = !MOBILE; o.receiveShadow = true; }
    if (/^banh_(truoc|sau)/.test(o.name)) { o.rotation.order = 'YXZ'; XE.banh.push({ o, truoc: /truoc/.test(o.name), r: +o.userData.ban_kinh || 0.37, y0: o.rotation.y }); }
  });
  XE.g = g;
}
function xeChan(x, z, yaw) {   // thân xe ~3,3 × 1,6 m: kiểm tra 3 điểm dọc thân
  const fx = Math.sin(yaw), fz = Math.cos(yaw);
  return biChan(x, z, 1.0) || biChan(x + fx * 1.25, z + fz * 1.25, 0.8) || biChan(x - fx * 1.25, z - fz * 1.25, 0.8);
}
async function lenXe() {
  if (LT.on) { ketThucLT(); return; }
  if (XE.on || XE.dang || !NV.n) return; XE.dang = true; $('#nutXe').textContent = '🚙 Đang gọi xe…';
  try { await taoXe(); } catch (e) { console.warn(e); XE.dang = false; nutXe(); return; }
  if (LT.on) { XE.dang = false; nutXe(); return; }
  // xe đón ở điểm đường nhựa gần nhất (xe không chạy trên lối đi bộ)
  const ni = nutGan(NV.pos.x, NV.pos.z, DT_XE), n = DT_XE.N[ni], ke = DT_XE.N[DT_XE.K[ni][0][0]];
  const yaw = Math.atan2(ke.x - n.x, ke.z - n.z);
  const dat = () => { NV.pos.set(n.x, 0, n.z); NV.yaw = yaw; };
  if (Math.hypot(n.x - NV.pos.x, n.z - NV.pos.z) > 8) await new Promise((ok) => chuyenCanh(() => { datViTri(n.x, n.z, yaw); dat(); ok(); }));
  else dat();
  NV.duong.length = 0; NV.toc = 0; XE.v = 0; XE.lai = 0;
  XE.g.position.copy(NV.pos); XE.g.rotation.y = NV.yaw; scene.add(XE.g);
  XE.g.add(NV.n.g); NV.n.g.position.copy(GHE); NV.n.g.rotation.set(0, 0, 0);
  XE.on = true; XE.dang = false; nutXe(); tatNgam();
  const v = new V3().subVectors(camera.position, controls.target); if (v.length() < 11) { v.setLength(11); camera.position.copy(controls.target).add(v); }
}
function xuongXe() {
  if (!XE.on) return;
  const c = Math.cos(NV.yaw), s = Math.sin(NV.yaw); let x = NV.pos.x, z = NV.pos.z;
  for (const d of [1.7, -1.7, 2.6, -2.6]) { const px = NV.pos.x + c * d, pz = NV.pos.z - s * d; if (!biChan(px, pz)) { x = px; z = pz; break; } }
  scene.add(NV.n.g); scene.remove(XE.g); XE.on = false; XE.v = 0; dongCo(false);
  const d = new V3(x - NV.pos.x, 0, z - NV.pos.z); NV.pos.set(x, 0, z); camera.position.add(d); NV.cu.copy(NV.pos);
  NV.n.g.rotation.set(0, NV.yaw, 0); nutXe();
}
function nutXe() { const b = $('#nutXe'); b.textContent = XE.on ? '🚶 Xuống xe' : '🚙 Đi xe Jeep'; b.classList.toggle('on', XE.on); b.setAttribute('aria-pressed', XE.on); $('#nutNhanh').textContent = XE.on ? '⏩ Chạy nhanh' : '🏃 Đi nhanh'; }
$('#nutXe').onclick = () => (XE.on ? xuongXe() : lenXe());
function laiXe(dt) {
  const N = NV;
  let ga = 0, lai = 0;
  if (PHIM.w || PHIM.arrowup) ga += 1; if (PHIM.s || PHIM.arrowdown) ga -= 1; if (PHIM.a || PHIM.arrowleft) lai += 1; if (PHIM.d || PHIM.arrowright) lai -= 1;
  ga -= JOY.y; lai -= JOY.x;
  const tay = Math.abs(ga) > 0.12 || Math.abs(lai) > 0.12;
  const nhanh = N.nhanh || PHIM.shift;
  let vMuon = 0;
  if (tay) { N.duong.length = 0; vMuon = ga > 0 ? ga * (nhanh ? XE_NHANH : XE_MAX) : ga * XE_LUI; }
  else if (N.duong.length) {
    const t = N.duong[0]; const dx = t.x - N.pos.x, dz = t.z - N.pos.z, L = Math.hypot(dx, dz); const cuoi = N.duong.length === 1;
    if (L < (cuoi ? 3.2 : 3.5)) { N.duong.shift(); if (!N.duong.length) { XE.v *= 0.3; if (N.sau) { const f = N.sau; N.sau = null; f(); } } }
    else {
      let dy = Math.atan2(dx, dz) - N.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); lai = clamp(dy * 2.2, -1, 1);
      vMuon = Math.min(nhanh || TOUR.on ? XE_MAX * 1.2 : XE_MAX, cuoi ? 1 + L * 0.8 : 99) * (1 - Math.min(0.7, Math.abs(dy) * 0.6));
    }
  }
  // nhường đường: có khách đi bộ trong vùng phía trước (theo chiều chạy) thì phanh
  { const fx = Math.sin(N.yaw), fz = Math.cos(N.yaw), xa = 3.2 + Math.abs(XE.v) * 0.9; let chan = false;
    for (const k of KHACH) { const dx = k.pos.x - N.pos.x, dz = k.pos.z - N.pos.z; const doc = (dx * fx + dz * fz) * Math.sign(vMuon || XE.v || 1), ngang = Math.abs(dx * fz - dz * fx); if (doc > 0 && doc < xa && ngang < 1.9) { chan = true; break; } }
    if (chan) { vMuon = 0; XE.v *= Math.pow(0.02, dt); if (!XE.nhuong) { XE.nhuong = true; thongBao('⚠ Xe dừng nhường đường cho người đi bộ'); } } else XE.nhuong = false; }
  XE.v = lerp(XE.v, vMuon, 1 - Math.pow(vMuon === 0 ? 0.05 : 0.25, dt));
  XE.lai = lerp(XE.lai, lai, 1 - Math.pow(0.004, dt));
  const yawMoi = N.yaw + XE.v * Math.tan(XE.lai * 0.55) / 2.05 * dt;
  const bx = N.pos.x + Math.sin(yawMoi) * XE.v * dt, bz = N.pos.z + Math.cos(yawMoi) * XE.v * dt;
  if (!xeChan(bx, bz, yawMoi)) { N.pos.set(bx, 0, bz); N.yaw = yawMoi; XE.ket = 0; }
  else if (!xeChan(N.pos.x, N.pos.z, yawMoi)) { N.yaw = yawMoi; XE.v *= 0.5; }
  else { XE.v = 0; if (N.duong.length) { XE.ket += dt; if (XE.ket > 0.8) { N.duong.length = 0; N.sau = null; XE.ket = 0; } } }
  for (const b of XE.banh) { b.o.rotation.x += XE.v * dt / b.r; if (b.truoc) b.o.rotation.y = b.y0 + XE.lai * 0.5; }
  XE.g.position.copy(N.pos); XE.g.rotation.y = N.yaw;
  N.toc = Math.abs(XE.v);
  tronDongTac(N.n, { DanNgoi: 1 }, dt, 0.5);
  dongCo(true, Math.abs(XE.v) / XE_NHANH, Math.abs(vMuon) > 0.1 ? 1 : 0, true);
}
// đổi nhân vật ngay trong bảo tàng
async function doiNV(i) {
  if (!NV.n || i === NV_CHON && NV.n) { moChonNV(false); return; }
  NV_CHON = i; try { localStorage.setItem('btqs-nv', i); } catch (_) {}
  const src = await napNguoi(i); const cu = NV.n; const moi = taoNguoi(src, MAU_NV[i], null);
  const cha = cu.g.parent || scene; cha.add(moi.g); moi.g.position.copy(cu.g.position); moi.g.rotation.copy(cu.g.rotation);
  cha.remove(cu.g); const k = MIXERS.indexOf(cu.mixer); if (k >= 0) MIXERS.splice(k, 1); cu.mixer.stopAllAction();
  NV.n = moi; moChonNV(false); veChonNV();
}
function veChonNV() { document.querySelectorAll('#chonNv2 button').forEach((b) => { const on = +b.dataset.nv === NV_CHON; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); }
function moChonNV(on) { $('#chonNvTrong').hidden = !on; $('#nutNv').classList.toggle('on', on); if (on) veChonNV(); }
$('#nutNv').onclick = () => moChonNV($('#chonNvTrong').hidden);
document.querySelectorAll('#chonNv2 button').forEach((b) => (b.onclick = () => doiNV(+b.dataset.nv)));

/* ---------------- âm thanh hiệu ứng (WebAudio): động cơ, pháo, súng máy, nổ ---------------- */
// Âm thanh lấy từ kho chung _KHO-CHUNG/nhac-nen (tiengdong.com), cắt + nén ở audio/sfx/.
const AM = { ctx: null, buf: {}, dc: null, tron: null };
function amKhoi() {
  if (AM.ctx) { if (AM.ctx.state === 'suspended') AM.ctx.resume().catch(() => {}); return; }
  try { AM.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return; }
  AM.tron = AM.ctx.createGain(); AM.tron.gain.value = 0.9; AM.tron.connect(AM.ctx.destination);
  for (const k of ['dongco', 'phao', 'sungmay', 'no', 'trung'])
    fetch('audio/sfx/' + k + '.mp3').then((r) => r.arrayBuffer()).then((b) => AM.ctx.decodeAudioData(b)).then((b) => (AM.buf[k] = b)).catch(() => {});
}
function amPhat(k, vol = 1, toc = 1, lap = false) {
  const c = AM.ctx, b = AM.buf[k]; if (!c || !b || document.hidden) return null;
  const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = toc; if (lap) { s.loop = true; s.loopStart = 0.06; s.loopEnd = b.duration - 0.06; }
  const g = c.createGain(); g.gain.value = vol; s.connect(g); g.connect(AM.tron); s.start(); return { s, g };
}
function amDung(n, mo = 0.12) { if (!n || !AM.ctx) return; const t = AM.ctx.currentTime; n.g.gain.setTargetAtTime(0, t, mo / 3); try { n.s.stop(t + mo); } catch (_) {} }
// tiếng máy: cao độ theo tốc độ + chân ga; xe bánh lốp tiếng cao và nhẹ hơn xe xích
function dongCo(bat, ti = 0, ga = 0, banh = false) {
  if (!bat) { if (AM.dc) { amDung(AM.dc, 0.5); AM.dc = null; } NHAC.el.volume = 0.45; return; }
  if (!AM.dc) { AM.dc = amPhat('dongco', 0.001, 1, true); if (!AM.dc) return; }
  const t = AM.ctx.currentTime;
  AM.dc.s.playbackRate.setTargetAtTime((banh ? 1.15 : 0.78) + ti * (banh ? 0.75 : 0.5) + ga * 0.12, t, 0.15);
  AM.dc.g.gain.setTargetAtTime((banh ? 0.22 : 0.38) + ti * 0.3 + ga * 0.12, t, 0.15);
  NHAC.el.volume = 0.16;   // nhạc nền nhỏ lại khi máy nổ
}
let tbHen = 0;
function thongBao(t) { const el = $('#thongBao'); el.textContent = t; el.hidden = false; clearTimeout(tbHen); tbHen = setTimeout(() => (el.hidden = true), 2600); }

/* ---------------- lái thử – bắn thử ở thao trường ---------------- */
// Bản sao mẫu hiện vật đưa ra thao trường: xe xích quay tại chỗ, xích chạy (khoá hình chay1/chay2), bánh quay;
// xe bánh lốp đánh lái bánh trước; pháo kéo M-46 chỉ xoay hướng bắn. Tháp pháo, nòng ngắm theo hướng nhìn của máy quay.
const LT = { on: false, h: null, g: null, v: 0, w: 0, lai: 0, thapYaw: 0, nang: 0, napT: 0, smT: 0, smAm: null, giuSm: false, diem: 0, giat: 0, rung: 0, tro: null };
const LAI_THU = (h) => h.khu === 'thiet-giap' || h.khu === 'phao-xe';
function kieuLT(h) { return h.ma === 'm46' ? 'keo' : /^(t54b|pt76|k63|m48a3|m41a3|m113|m24|ats59)$/.test(h.ma) ? 'xich' : 'banh'; }
function chuanBiLT(h) {
  const md = h.md.clone(true); md.position.y = h.day; const g = new THREE.Group(); g.add(md);
  const B = { thap: null, nong: null, dau: null, sm: null, xich: [[], []], banh: [] };
  md.traverse((o) => {
    o.userData.r0 = o.rotation.clone(); o.userData.p0 = o.position.clone();
    if (o.isMesh) { o.castShadow = !MOBILE; o.receiveShadow = true; delete o.userData.hv; }
    const n = o.name || '';
    if (n === 'thap') B.thap = o; else if (n === 'nong') B.nong = o; else if (n === 'dau_nong') B.dau = o;
    else if (!B.sm && /^sung_(may|m60_trai|trai)$/.test(n)) B.sm = o;
    if (/^xich_(trai|phai)$/.test(n)) o.traverse((m) => { if (m.morphTargetInfluences) B.xich[n.endsWith('trai') ? 0 : 1].push(m); });
    if (/^banh_/.test(n) && !/du_phong/.test(n)) { o.rotation.order = 'YXZ'; B.banh.push({ o, r: +o.userData.ban_kinh || +(o.userData.extras || {}).ban_kinh || 0.35, ben: /trai/.test(n) ? 0 : 1, truoc: /truoc/.test(n) }); }
  });
  // giới hạn nâng nòng (độ) theo thuộc tính kho nếu có
  const gn = B.nong && B.nong.userData; B.nangMin = -6 * D2R; B.nangMax = 18 * D2R;
  if (gn && gn.goc_min != null && gn.goc_max != null) { B.nangMin = -Math.abs(+gn.goc_max) * D2R; B.nangMax = Math.abs(+gn.goc_min) * D2R; if (B.nangMax < 0.05) B.nangMax = 18 * D2R; }
  return { g, B };
}
function batLaiThu(h) {
  if (!h || !h.md || LT.on) return;
  if (XE.on) xuongXe(); dungTuDong(); tatNgam(); dongThe(); amKhoi();
  LT.tro = { x: NV.pos.x, z: NV.pos.z, yaw: NV.yaw };
  chuyenCanh(() => {
    const { g, B } = chuanBiLT(h); LT.g = g; LT.B = B; LT.h = h; LT.kieu = kieuLT(h);
    LT.v = 0; LT.w = 0; LT.lai = 0; LT.thapYaw = 0; LT.nang = 0; LT.napT = 0; LT.xd = [0, 0]; LT.giat = 0;
    LT.dai = (h.hz - (h.be === false ? 0.2 : 0.8)); LT.rong = (h.hx - (h.be === false ? 0.2 : 0.8));
    NV.n.g.visible = false; NV.duong.length = 0; NV.sau = null;
    datViTri(SAN.xp, SAN.zp, Math.PI / 2); g.position.copy(NV.pos); g.rotation.y = NV.yaw; scene.add(g);
    const v = new V3().subVectors(camera.position, controls.target).setLength(Math.max(12, LT.dai * 2.4)); camera.position.copy(controls.target).add(v); camera.position.y = 4 + LT.dai * 0.6;
    controls.maxDistance = 60; LT.on = true;
    const sung = B.dau ? (B.sm ? 'pháo + súng máy' : 'pháo') : B.sm ? 'súng máy' : '';
    $('#ltTen').textContent = (LT.kieu === 'keo' ? 'Bắn thử: ' : 'Lái thử: ') + h.ten; $('#ltDiem').textContent = 'Trúng: 0'; LT.diem = 0;
    $('#ltGoiY').textContent = (MOBILE ? (LT.kieu === 'keo' ? 'Cần gạt: xoay pháo' : 'Cần gạt: lái xe') + ' · kéo màn hình để ngắm' : (LT.kieu === 'keo' ? 'A/D xoay pháo' : 'W/S tiến – lùi · A/D quay xe') + (B.thap ? ' · kéo chuột để ngắm, tháp pháo xoay theo' : ' · kéo chuột để ngắm'))
      + (B.dau ? (MOBILE ? '' : ' · Space / bấm chuột: bắn pháo') : '') + (B.sm ? (MOBILE ? '' : ' · giữ E: súng máy') : '') + (sung ? '' : ' · xe này không có vũ khí');
    $('#ltBan').hidden = !B.dau; $('#ltSm').hidden = !B.sm; $('#ltNut').hidden = !(B.dau || B.sm);
    $('#ltHud').hidden = false; document.body.classList.add('lai-thu'); NGAM_MUC.visible = !!(B.dau || B.sm);
    thongBao(LT.kieu === 'keo' ? 'Kéo để ngắm, bấm 🔥 Bắn' : 'Thao trường lái thử: chạy thử, ngắm bắn các bia phía Đông');
  });
}
function ketThucLT() {
  if (!LT.on) return; giuSungMay(false);
  chuyenCanh(() => {
    scene.remove(LT.g); LT.g = null; LT.on = false; NV.n.g.visible = true; dongCo(false); controls.maxDistance = 70;
    const t = LT.tro || { x: 0, z: 50, yaw: Math.PI }; datViTri(t.x, t.z, t.yaw); NV.n.g.position.copy(NV.pos); NV.n.g.rotation.y = NV.yaw;
    $('#ltHud').hidden = true; $('#ltNut').hidden = true; document.body.classList.remove('lai-thu'); NGAM_MUC.visible = false;
  });
}
function trongSan(x, z, r) { return x - r > SAN.x0 + 1 && x + r < SAN.x1 - 1 && z - r > SAN.z0 + 1 && z + r < SAN.z1 - 1; }
function ltChan(x, z, yaw) {
  const fx = Math.sin(yaw), fz = Math.cos(yaw), d = Math.max(0.5, LT.dai - LT.rong * 0.6), r = LT.rong * 0.95;
  for (const k of [-1, 0, 1]) { const px = x + fx * d * k, pz = z + fz * d * k; if (!trongSan(px, pz, r) || biChan(px, pz, r)) return true; }
  return false;
}
const _q = new THREE.Quaternion(), _w1 = new V3(), _w2 = new V3();
function laiThu(dt) {
  const N = NV, B = LT.B;
  let ga = 0, lai = 0;
  if (PHIM.w || PHIM.arrowup) ga += 1; if (PHIM.s || PHIM.arrowdown) ga -= 1; if (PHIM.a || PHIM.arrowleft) lai += 1; if (PHIM.d || PHIM.arrowright) lai -= 1;
  ga = clamp(ga - JOY.y, -1, 1); lai = clamp(lai - JOY.x, -1, 1);
  const nhanh = N.nhanh || PHIM.shift;
  let w = 0;
  if (LT.kieu === 'xich') {
    const vMax = nhanh ? 13 : 8; LT.v = lerp(LT.v, ga > 0 ? ga * vMax : ga * 3.5, 1 - Math.pow(ga ? 0.3 : 0.08, dt));
    w = lai * (0.85 - 0.35 * Math.min(1, Math.abs(LT.v) / 13)) * (LT.v < -0.3 ? -1 : 1);
  } else if (LT.kieu === 'banh') {
    const vMax = nhanh ? 16 : 10; LT.v = lerp(LT.v, ga > 0 ? ga * vMax : ga * 4, 1 - Math.pow(ga ? 0.3 : 0.1, dt));
    LT.lai = lerp(LT.lai, lai, 1 - Math.pow(0.004, dt)); w = LT.v * Math.tan(LT.lai * 0.55) / Math.max(1.8, LT.dai * 1.1);
  } else { LT.v = 0; w = lai * 0.3; }
  const yawMoi = N.yaw + w * dt;
  const bx = N.pos.x + Math.sin(yawMoi) * LT.v * dt, bz = N.pos.z + Math.cos(yawMoi) * LT.v * dt;
  if (!ltChan(bx, bz, yawMoi)) { N.pos.set(bx, 0, bz); N.yaw = yawMoi; } else if (!ltChan(N.pos.x, N.pos.z, yawMoi)) { N.yaw = yawMoi; LT.v *= 0.3; } else LT.v = 0;
  // xích, bánh
  const dTB = LT.v * dt, dXoay = w * dt * LT.rong;
  const dd = [dTB - dXoay, dTB + dXoay];   // [trái, phải]
  for (let i = 0; i < 2; i++) { LT.xd[i] += dd[i]; const sx = ((LT.xd[i] / 0.14) % 2 + 2) % 2; for (const m of B.xich[i]) { m.morphTargetInfluences[0] = sx < 1 ? sx : 2 - sx; if (m.morphTargetInfluences.length > 1) m.morphTargetInfluences[1] = sx < 1 ? 0 : sx - 1; } }
  for (const b of B.banh) { b.o.rotation.x += (LT.kieu === 'xich' ? dd[b.ben] : dTB) / b.r; if (b.truoc && LT.kieu === 'banh') b.o.rotation.y = b.o.userData.r0.y + LT.lai * 0.5; }
  // ngắm: tháp pháo xoay về hướng nhìn của máy quay, nòng nâng theo góc nhìn
  camera.getWorldDirection(_f); const huong = Math.atan2(_f.x, _f.z); const ngoc = Math.asin(clamp(_f.y, -1, 1));
  if (B.thap) { let d = huong - N.yaw - LT.thapYaw; d = Math.atan2(Math.sin(d), Math.cos(d)); LT.thapYaw += clamp(d, -0.6 * dt, 0.6 * dt); B.thap.rotation.y = B.thap.userData.r0.y + LT.thapYaw; }
  if (B.nong) { const muon = clamp((ngoc + 0.24) * 0.6, B.nangMin, B.nangMax); LT.nang += clamp(muon - LT.nang, -0.35 * dt, 0.35 * dt); B.nong.rotation.x = B.nong.userData.r0.x - LT.nang;
    LT.giat = Math.max(0, LT.giat - dt * 2.2); B.nong.position.copy(B.nong.userData.p0); if (LT.giat > 0) { B.nong.getWorldDirection(_w1); /* lùi nòng khi bắn */ B.nong.position.z -= LT.giat * 0.35; } }
  LT.g.position.copy(N.pos); LT.g.rotation.y = N.yaw; N.toc = Math.abs(LT.v);
  if (LT.kieu !== 'keo') dongCo(true, Math.abs(LT.v) / (LT.kieu === 'xich' ? 13 : 16), Math.abs(ga) > 0.1 || Math.abs(lai) > 0.1 ? 1 : 0, LT.kieu === 'banh');
  // bắn
  LT.napT = Math.max(0, LT.napT - dt);
  if ((PHIM[' '] || LT.banCho) && B.dau && LT.napT <= 0) { LT.banCho = false; banPhao(); }
  LT.banCho = false;
  const giu = (PHIM.e || LT.giuSm) && !!B.sm; giuSungMay(giu);
  if (giu) { LT.smT -= dt; while (LT.smT <= 0) { LT.smT += 0.085; banSungMay(); } }
  capNhatNgam();
}
function nongTheGioi(B, dich) {   // vị trí đầu nòng + hướng bắn (thế giới)
  LT.g.updateMatrixWorld(true);
  if (B.dau && B.nong) { B.dau.getWorldPosition(_w1); B.nong.getWorldPosition(_w2); dich.copy(_w1).sub(_w2).normalize(); return _w1.clone(); }
  return null;
}
function huongSungMay(B, dich) {
  LT.g.updateMatrixWorld(true); const p = new V3(); (B.sm || LT.g).getWorldPosition(p); p.y += 0.15;
  if (B.thap && B.nong && B.dau) { nongTheGioi(B, dich); } else { camera.getWorldDirection(dich); dich.y = clamp((dich.y + 0.24) * 0.6, -0.15, 0.3); dich.normalize(); }
  return p;
}
const DAN = [];
const vetM = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.95, fog: false });
const vetG = new THREE.CylinderGeometry(0.05, 0.05, 1, 4).rotateX(Math.PI / 2);
function banPhao() {
  const B = LT.B, h = new V3(), p = nongTheGioi(B, h); if (!p) return;
  LT.napT = 2.2; LT.giat = 1; LT.rung = 0.45;
  const m = new THREE.Mesh(vetG, vetM); m.scale.set(2.2, 2.2, 6); scene.add(m);
  DAN.push({ m, p: p.clone(), v: h.clone().multiplyScalar(240), lon: true, t: 0 });
  chop(p.clone().addScaledVector(h, 0.6), 2.4); khoi(p.clone().addScaledVector(h, 1.2), 6, 2.2, 0xc9c2b4);
  amPhat('phao', 0.9, R(0.95, 1.05));
  LT.v -= LT.kieu === 'xich' ? 0.6 : 0;
}
function banSungMay() {
  const B = LT.B, h = new V3(), p = huongSungMay(B, h);
  h.x += R(-0.012, 0.012); h.y += R(-0.01, 0.012); h.z += R(-0.012, 0.012); h.normalize();
  const m = new THREE.Mesh(vetG, vetM); m.scale.set(0.7, 0.7, 4); scene.add(m);
  DAN.push({ m, p: p.clone().addScaledVector(h, 0.8), v: h.multiplyScalar(420), lon: false, t: 0 });
  if (Math.random() < 0.35) chop(p.clone().addScaledVector(h, 0.9), 0.5);
}
function giuSungMay(on) {
  if (on && !LT.smAm) { LT.smAm = amPhat('sungmay', 0.55, 1, true); LT.smT = 0; }
  else if (!on && LT.smAm) { amDung(LT.smAm, 0.08); LT.smAm = null; }
}
function capNhatDan(dt) {
  for (let i = DAN.length - 1; i >= 0; i--) {
    const d = DAN[i]; d.t += dt; const a = d.p.clone(); d.v.y -= 9.8 * (d.lon ? 0.35 : 0.5) * dt; d.p.addScaledVector(d.v, dt);
    d.m.position.copy(d.p).lerp(a, 0.5); d.m.lookAt(d.p.clone().add(d.v)); 
    let trung = null, mt = null;
    for (const t of MUC_TIEU) { if (t.ngaT > 0) continue; const c = t.p; const ab = d.p.clone().sub(a), ac = c.clone().sub(a); const k = clamp(ac.dot(ab) / ab.lengthSq(), 0, 1); if (a.clone().addScaledVector(ab, k).distanceTo(c) < t.r) { trung = a.clone().addScaledVector(ab, k); mt = t; break; } }
    if (!trung && d.p.y <= 0.05) { const k = a.y / Math.max(1e-3, a.y - d.p.y); trung = a.clone().lerp(d.p, clamp(k, 0, 1)); trung.y = 0.1; }
    if (!trung && d.p.x > SAN.x1 - 6 && d.p.y < 4.5 && d.p.z < SAN.z1 && d.p.z > SAN.z0) trung = d.p.clone();   // ụ đất
    if (trung || d.t > 4) {
      scene.remove(d.m); DAN.splice(i, 1);
      if (!trung) continue;
      if (d.lon) { no(trung, 1); const kc = trung.distanceTo(camera.position); amPhat('no', clamp(1.2 - kc / 260, 0.25, 1), R(0.9, 1.1)); }
      else { khoi(trung, 1, 0.5, 0x8a7458); if (Math.random() < 0.3) amPhat('trung', 0.25, R(0.9, 1.3)); }
      if (mt && (d.lon || Math.random() < 0.12)) { mt.ngaT = 6; LT.diem++; $('#ltDiem').textContent = 'Trúng: ' + LT.diem; if (!d.lon) no(mt.p, 0.4); }
    }
  }
  for (const t of MUC_TIEU) {   // mục tiêu trúng: đổ xuống rồi dựng lại
    if (t.ngaT > 0) { t.ngaT -= dt; t.goc.rotation.z = lerp(t.goc.rotation.z, t.loai === 'bia' ? -Math.PI / 2.1 : 0, 1 - Math.pow(0.01, dt)); if (t.loai === 'xac') t.goc.position.y = Math.max(-0.4, t.goc.position.y - dt * 0.2); }
    else { t.goc.rotation.z = lerp(t.goc.rotation.z, 0, 1 - Math.pow(0.05, dt)); t.goc.position.y = lerp(t.goc.position.y, 0, 1 - Math.pow(0.05, dt)); }
  }
}
// hiệu ứng: chớp lửa, khói, nổ
const TEX_MEM = ctex(64, 64, (k) => { const g = k.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = g; k.fillRect(0, 0, 64, 64); });
const HU = []; const denNo = new THREE.PointLight(0xffb060, 0, 60, 1.6); scene.add(denNo);
function chop(p, to) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_MEM, color: 0xffc46a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  s.position.copy(p); s.scale.setScalar(to); scene.add(s); HU.push({ s, t: 0, het: 0.09, to, loai: 'chop' });
  denNo.position.copy(p); denNo.intensity = Math.max(denNo.intensity, to * 1200);
}
function khoi(p, so, to, mau) {
  for (let i = 0; i < so; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_MEM, color: mau, depthWrite: false, transparent: true, opacity: 0.7 }));
    s.position.copy(p).add(new V3(R(-0.5, 0.5) * to, R(0, 0.5) * to, R(-0.5, 0.5) * to)); scene.add(s); HU.push({ s, t: 0, het: R(1.6, 3), to: to * R(0.8, 1.3), loai: 'khoi', vy: R(0.6, 1.4) }); }
}
function no(p, to) {
  chop(p.clone().setY(p.y + 0.8 * to), 7 * to); khoi(p, Math.round(6 * to) + 2, 3.2 * to, 0x5b4a38); khoi(p, 3, 2 * to, 0x9a8d7a);
  const tia = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_MEM, color: 0x7b5f3e, depthWrite: false, transparent: true, opacity: 0.85 }));
  tia.position.copy(p); tia.scale.set(3 * to, 6 * to, 1); scene.add(tia); HU.push({ s: tia, t: 0, het: 0.9, to, loai: 'dat' });
  if (LT.on) LT.rung = Math.max(LT.rung, clamp(0.6 - p.distanceTo(NV.pos) / 150, 0, 0.3));
}
function capNhatHieuUng(dt) {
  for (let i = HU.length - 1; i >= 0; i--) {
    const h = HU[i]; h.t += dt; const k = h.t / h.het;
    if (h.loai === 'chop') { h.s.material.opacity = 1 - k; h.s.scale.setScalar(h.to * (1 + k)); }
    else if (h.loai === 'khoi') { h.s.position.y += h.vy * dt; h.s.scale.setScalar(h.to * (1 + k * 2.2)); h.s.material.opacity = 0.7 * (1 - k); }
    else { h.s.position.y += dt * 4 * (1 - k); h.s.scale.y = h.to * 6 * (1 + k); h.s.material.opacity = 0.85 * (1 - k); }
    if (k >= 1) { scene.remove(h.s); h.s.material.dispose(); HU.splice(i, 1); }
  }
  denNo.intensity *= Math.pow(0.0005, dt);
}
// điểm rơi dự kiến của phát bắn (vòng ngắm trên mặt đất)
const NGAM_MUC = new THREE.Mesh(new THREE.RingGeometry(0.7, 1.0, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff5a3a, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
NGAM_MUC.visible = false; scene.add(NGAM_MUC);
function capNhatNgam() {
  const B = LT.B; if (!(B.dau || B.sm)) return; const h = new V3(); const p = B.dau ? nongTheGioi(B, h) : huongSungMay(B, h); if (!p) return;
  const v = h.multiplyScalar(B.dau ? 240 : 420), g = 9.8 * (B.dau ? 0.35 : 0.5), q = p.clone();
  for (let i = 0; i < 160; i++) { const a = q.clone(); v.y -= g * 0.02; q.addScaledVector(v, 0.02);
    for (const t of MUC_TIEU) if (t.ngaT <= 0 && q.distanceTo(t.p) < t.r) { NGAM_MUC.position.set(t.p.x, 0.12, t.p.z); NGAM_MUC.material.color.set(0x4cff7a); return; }
    if (q.y <= 0 || q.x > SAN.x1 - 6) { NGAM_MUC.position.set(lerp(a.x, q.x, 0.5), 0.12, lerp(a.z, q.z, 0.5)); NGAM_MUC.material.color.set(0xff5a3a); return; } }
  NGAM_MUC.position.copy(q).setY(0.12);
}
$('#ltThoat').onclick = ketThucLT;
$('#ltBan').addEventListener('pointerdown', (e) => { e.preventDefault(); LT.banCho = true; });
$('#ltSm').addEventListener('pointerdown', (e) => { e.preventDefault(); LT.giuSm = true; });
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) $('#ltSm').addEventListener(ev, () => (LT.giuSm = false));
$('#hvLaiThu').onclick = () => { if (hvMo) batLaiThu(hvMo); };

/* ---------------- khách tham quan khác ---------------- */
const KHACH = [];
async function moiKhach() {
  const so = MOBILE ? 5 : 10;
  for (let i = 0; i < so; i++) {
    const mi = (i + 1) % 3, mau = MAU_NV[mi]; let src; try { src = await napNguoi(mi); } catch (_) { continue; }
    const n = taoNguoi(src, mau, mau.vai[(i >> 1) % mau.vai.length]);
    const nut = NUT[(Math.random() * NUT.length) | 0];
    const k = { n, pos: new V3(nut.x + R(-1, 1), 0, nut.z + R(-1, 1)), yaw: R(0, 6.28), duong: [], cho: R(0, 4), toc: 0, v: R(1.0, 1.3), chi: false, nhin: null };
    k.n.g.position.copy(k.pos); KHACH.push(k);
  }
}
function capNhatKhach(dt) {
  for (const k of KHACH) {
    if (k.cho > 0) { k.cho -= dt; k.toc = lerp(k.toc, 0, 1 - Math.pow(0.002, dt)); if (k.nhin != null) { let dy = k.nhin - k.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); k.yaw += dy * (1 - Math.pow(0.02, dt)); } }
    else if (!k.duong.length) {
      const ds = HV.filter((h) => h.san); if (!ds.length) { k.cho = 2; continue; }
      const h = ds[(Math.random() * ds.length) | 0]; const lech = new V3(R(-2, 2), 0, R(-2, 2)); const d = h.xem.clone().add(lech);
      if (biChan(d.x, d.z, 0.2)) d.copy(h.xem);
      k.duong = timDuong(k.pos.x, k.pos.z, d.x, d.z); k.dich = h;
    } else {
      const t = k.duong[0]; const dx = t.x - k.pos.x, dz = t.z - k.pos.z, L = Math.hypot(dx, dz);
      // sắp qua đường mà xe đang chạy gần vạch → đứng chờ trên lề
      let cho = false;
      if (XE.on && Math.abs(XE.v) > 0.8) for (const [cx, cz] of QUA_DUONG) { const dk = Math.hypot(k.pos.x - cx, k.pos.z - cz); if (dk < 7.5 && dk > 4.2 && Math.hypot(t.x - cx, t.z - cz) < dk && Math.hypot(NV.pos.x - cx, NV.pos.z - cz) < 22) cho = true; }
      if (cho) { k.toc = lerp(k.toc, 0, 1 - Math.pow(0.001, dt)); }
      else
      if (L < 0.6) { k.duong.shift(); if (!k.duong.length) { k.cho = R(5, 14); k.chi = Math.random() < 0.35; k.nhin = Math.atan2(k.dich.wx - k.pos.x, k.dich.wz - k.pos.z); } }
      else { k.toc = lerp(k.toc, k.v, 1 - Math.pow(0.01, dt)); const my = Math.atan2(dx, dz); let dy = my - k.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); k.yaw += dy * (1 - Math.pow(0.002, dt)); k.pos.x += dx / L * k.toc * dt; k.pos.z += dz / L * k.toc * dt; }
    }
    const di = clamp(k.toc / 0.8, 0, 1);
    tronDongTac(k.n, k.cho > 0 && k.chi && k.cho > 2 ? { DanChi: 1 } : { DanDi: di, DanDung: 1 - di }, dt, Math.max(k.toc, 0.5));
    k.n.g.position.copy(k.pos); k.n.g.rotation.y = k.yaw;
  }
}

/* ---------------- khởi động ---------------- */
let DA_VAO = false, NV_CHON = 0;
const tien = (k, t) => { $('#day').style.width = (k * 100) + '%'; if (t) $('#taiChu').textContent = t; };
document.querySelectorAll('#chonNv button').forEach((b) => b.onclick = () => {
  document.querySelectorAll('#chonNv button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
  NV_CHON = +b.dataset.nv; try { localStorage.setItem('btqs-nv', NV_CHON); } catch (_) {}
});
try { const c = +localStorage.getItem('btqs-nv'); if (c >= 0 && c < 3) document.querySelector(`#chonNv button[data-nv="${c}"]`).click(); } catch (_) {}
if (!NHUNG && /\/khong-gian\//.test(location.pathname)) $('#veTrangChu').hidden = false;
if (NHUNG) document.body.classList.add('nhung');

async function khoiDong() {
  tien(0.05, 'Đang đọc danh mục hiện vật…');
  DL = await (await fetch('data/hien-vat.json')).json();
  for (const k of DL.khu) KHU[k.id] = k;
  HV = DL.hien_vat.map((h, i) => ({ ...h, i, yaw: (h.yaw || 0) * D2R, lop: MAU_PHE(h.phe), banKinh: h.khu === 'may-bay' ? 18 : 7, wx: h.x, wz: h.z, cao: 3 }));
  // máy bay lớn: bán kính tránh trồng cây theo kích thước
  for (const h of HV) { const m = /(?:Sải cánh|Rộng|Dài cả cánh quạt) ([\d,]+)/.exec(h.kich_thuoc); if (m) h.banKinh = parseFloat(m[1].replace(',', '.')) / 2 + 4; }
  try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]); } catch (_) {}
  tien(0.15, 'Đang dựng khuôn viên bảo tàng…'); dungKhuonVien(); dungDanhMuc(); veBanDoNen();
  tien(0.3, 'Đang nạp động tác của khách tham quan…');
  const cj = await (await fetch(DUNG_CHUNG + 'data/clips_dan.json')).json();
  for (const j of cj) { try { const c = THREE.AnimationClip.parse(j); CLIPS[c.name] = c; } catch (_) {} }
  tien(0.5, 'Đang mời khách tham quan vào bảo tàng…');
  await Promise.all([0, 1, 2].map((i) => napNguoi(i).catch(() => null)));
  // máy quay ban đầu: sau lưng nhân vật, nhìn về phía Bắc (vào bảo tàng)
  camera.position.set(0, 2.7, 79); controls.target.set(0, 1.55, 66); NV.cu.copy(NV.pos);
  // bày trước các hiện vật gần cổng (khu 1, 2) cho màn đầu có sẵn
  const thuTu = HV.slice().sort((a, b) => b.z - a.z);
  let xong = 0; const tong = thuTu.length;
  const bay = async (h) => { await bayHienVat(h); xong++; const el = $('#dangBay'); if (DA_VAO) { el.hidden = xong >= tong; el.textContent = `Đang bày hiện vật ${xong}/${tong}`; } };
  for (const h of thuTu.slice(0, 4)) { await bay(h); tien(0.5 + 0.4 * xong / 4, `Đang bày hiện vật ${xong}/${tong}…`); }
  tien(1, 'Sẵn sàng. Chọn nhân vật rồi vào tham quan.');
  const nut = $('#vao'); nut.disabled = false; nut.textContent = '🚶 Vào tham quan';
  nut.onclick = vao;
  if (CHO_CHON) vao();   // trang ngoài đã bấm chọn hiện vật trong lúc đang tải
  // bày tiếp phần còn lại (hai luồng)
  const con = thuTu.slice(4); const luong = async () => { while (con.length) await bay(con.shift()); };
  Promise.all([luong(), luong()]).then(() => { $('#dangBay').hidden = true; veBanDoNen(); moiThamSoUrl(); apChoChon(); moiKhach(); });
}
async function vao() {
  if (DA_VAO || NV.dangVao) return; NV.dangVao = true;
  const src = await napNguoi(NV_CHON); const mau = MAU_NV[NV_CHON];
  NV.n = taoNguoi(src, mau, null); NV.n.g.position.copy(NV.pos); NV.n.g.rotation.y = NV.yaw;
  $('#cho').hidden = true; DA_VAO = true; nhacPhat(); amKhoi();
  $('#dangBay').hidden = false; canvas.focus();
  if (MOBILE) $('#joy').hidden = false; else setTimeout(() => ($('#goiY').style.opacity = 0), 9000);
  if (MOBILE) $('#goiY').hidden = true;
  moiThamSoUrl(); apChoChon();
}
// trang Học Lịch Sử (khung nhúng) gửi lệnh chọn hiện vật: {btqs:'chon', ma:'t54b'}
let CHO_CHON = null;
addEventListener('message', (e) => {
  const d = e.data; if (!d || d.btqs !== 'chon' || typeof d.ma !== 'string') return;
  if (e.origin !== location.origin && e.origin !== 'null') return;
  CHO_CHON = d.ma; if (!DA_VAO && !$('#vao').disabled) vao(); else apChoChon();
});
function apChoChon() {
  if (!CHO_CHON || !DA_VAO) return; const h = HV.find((x) => x.ma === CHO_CHON); if (!h || !h.san) return;
  CHO_CHON = null; dungTuDong(); chonHV(h, true);
}
let daMoUrl = false;
function moiThamSoUrl() {
  if (daMoUrl || !DA_VAO) return; const ma = QS.get('hv'); if (!ma) { daMoUrl = true; return; }
  const h = HV.find((x) => x.ma === ma); if (!h || !h.san) return; daMoUrl = true; chonHV(h, true);
}

/* ---------------- vòng lặp ---------------- */
const dongHo = new THREE.Clock(); let tBD = 0, tGan = 0;
function vong() {
  requestAnimationFrame(vong);
  const dt = Math.min(dongHo.getDelta(), 0.05);
  if (DA_VAO) { diChuyenNV(dt); capNhatKhach(dt); capNhatDan(dt); capNhatHieuUng(dt); }
  for (const m of MIXERS) m.update(dt);
  mayQuay(dt);
  if (VONG.visible) { vongT -= dt * 1.4; VONG.material.opacity = Math.max(0, vongT); VONG.scale.setScalar(1 + (1 - vongT) * 0.8); if (vongT <= 0) VONG.visible = false; }
  if (DA_VAO) { capNhatNhan(); if ((tGan += dt) > 0.15) { tGan = 0; capNhatGan(); } if ((tBD += dt) > 0.1) { tBD = 0; veBanDo(); } }
  renderer.render(scene, camera);
}
vong();
khoiDong().catch((e) => { console.error(e); tien(0, 'Không tải được bảo tàng: ' + e.message); });
window.__BTQS = { NGAM, NV, get HV() { return HV; }, KHACH, camera, controls, scene, renderer, chonHV, batTour, datViTri };
