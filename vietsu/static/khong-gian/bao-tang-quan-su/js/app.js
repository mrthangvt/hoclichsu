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
const GIOI = { x0: -112, x1: 112, z0: -322, z1: 72 };   // khuôn viên bảo tàng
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

/* ---------------- lối đi + đồ thị tìm đường ---------------- */
// trục chính Bắc–Nam, đường ngang khu máy bay, đường vào nhà trưng bày khu 4
const TRUC_Z = [64, 40, 28, 14, -1, -16, -31, -46, -61, -76, -92, -110, -140, -168, -195, -222, -245];
const DUONG = [
  { w: 6, p: TRUC_Z.map((z) => [0, z]) },
  { w: 4.5, p: [[0, 40], [-24, 40], [-46, 40]] },
  { w: 5, p: [[-82, -140], [-56, -140], [-28, -140], [0, -140], [28, -140], [56, -140], [84, -140]] },
  { w: 5, p: [[-90, -195], [-60, -195], [-30, -195], [0, -195], [30, -195], [60, -195], [90, -195]] },
  { w: 4, p: [[-82, -140], [-86, -168], [-90, -195]] },
  { w: 4, p: [[84, -140], [87, -168], [90, -195]] },
];
const NUT = [], KE = [];
function nutId(x, z) {
  for (let i = 0; i < NUT.length; i++) if (Math.abs(NUT[i].x - x) < 0.6 && Math.abs(NUT[i].z - z) < 0.6) return i;
  NUT.push({ x, z }); KE.push([]); return NUT.length - 1;
}
function noi(a, b) { const d = Math.hypot(NUT[a].x - NUT[b].x, NUT[a].z - NUT[b].z); KE[a].push([b, d]); KE[b].push([a, d]); }
for (const d of DUONG) for (let i = 0; i < d.p.length - 1; i++) {
  const [x0, z0] = d.p[i], [x1, z1] = d.p[i + 1]; const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 8));
  let truoc = nutId(x0, z0);
  for (let k = 1; k <= n; k++) { const id = nutId(lerp(x0, x1, k / n), lerp(z0, z1, k / n)); noi(truoc, id); truoc = id; }
}
function nutGan(x, z) { let b = 0, bd = 1e9; NUT.forEach((n, i) => { const d = (n.x - x) ** 2 + (n.z - z) ** 2; if (d < bd) { bd = d; b = i; } }); return b; }
function timDuong(ax, az, bx, bz) {
  const s = nutGan(ax, az), t = nutGan(bx, bz);
  const dist = new Float64Array(NUT.length).fill(Infinity), truoc = new Int32Array(NUT.length).fill(-1), xong = new Uint8Array(NUT.length);
  dist[s] = 0;
  for (;;) {
    let u = -1, m = Infinity; for (let i = 0; i < NUT.length; i++) if (!xong[i] && dist[i] < m) { m = dist[i]; u = i; }
    if (u < 0 || u === t) break; xong[u] = 1;
    for (const [v, w] of KE[u]) if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; truoc[v] = u; }
  }
  const ds = []; for (let u = t; u >= 0; u = truoc[u]) { ds.unshift(new V3(NUT[u].x, 0, NUT[u].z)); if (u === s) break; }
  // bỏ nút đầu nếu đang ở gần đó / nút cuối nếu điểm đến ở ngay cạnh
  if (ds.length > 1 && Math.hypot(ds[1].x - ax, ds[1].z - az) < Math.hypot(ds[1].x - ds[0].x, ds[1].z - ds[0].z)) ds.shift();
  ds.push(new V3(bx, 0, bz)); return ds;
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
  bienKhu(5.5, -100, 'KHU 3 · MÁY BAY – TRỰC THĂNG', 'Sân trưng bày ngoài trời', 0);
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
    for (const h of HV) if (Math.hypot(x - h.x, z - h.z) < h.banKinh + 4) return true;
    return false;
  };
  let thu = 0;
  while ((n < nCay) && thu++ < 20000) {
    // dày ở rìa khuôn viên, thưa ở giữa
    const vien = Math.random() < 0.55;
    let x, z;
    if (vien) { const k = Math.random() * 4 | 0; x = k < 2 ? (k ? R(-112, -100) : R(100, 112)) : R(-112, 112); z = k < 2 ? R(-320, 70) : (k === 2 ? R(-322, -308) : R(64, 72)); }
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
  md.position.y = be - bb.min.y; g.add(md);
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
  PHIM[k] = true; if (e.shiftKey) PHIM.shift = true; if (/^(w|a|s|d|arrow)/.test(k)) dungTuDong(); if (k === 'escape') dongThe();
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
  const ds = timDuong(NV.pos.x, NV.pos.z, diem.x, diem.z);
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
    _t.set(NV.pos.x, 1.55, NV.pos.z); controls.target.lerp(_t, NGAM.ve ? 1 - Math.pow(0.02, dt) : 1);
    if (NGAM.ve && controls.target.distanceTo(_t) < 0.05) NGAM.ve = false;
  }
  controls.update();
  if (camera.position.y < 0.6) camera.position.y = 0.6;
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
canvas.addEventListener('pointerdown', (e) => { bam = { x: e.clientX, y: e.clientY, t: performance.now() }; if (DA_VAO && NHAC.on && NHAC.el.paused) nhacPhat(); });
canvas.addEventListener('pointerup', (e) => {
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
  if (ganHV && hvMo !== ganHV && NV.toc < 0.6) { $('#ganTen').textContent = 'Đang xem: ' + ganHV.ten; el.hidden = false; } else el.hidden = true;
  // khu đang đứng (theo vị trí)
  const z = NV.pos.z, x = NV.pos.x; const kh = z > 27 ? null : z < -95 ? 'may-bay' : x < -4 ? 'thiet-giap' : x > 4 ? 'phao-xe' : 'giua';
  const chu = kh === 'giua' ? 'Khu 1 · Xe tăng – thiết giáp | Khu 2 · Pháo binh – xe vận tải' : kh ? 'Khu ' + KHU[kh].so + ' · ' + KHU[kh].ten : 'Cổng – quảng trường · tái dựng mô phỏng';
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
  if (XE.on || XE.dang || !NV.n) return; XE.dang = true; $('#nutXe').textContent = '🚙 Đang gọi xe…';
  try { await taoXe(); } catch (e) { console.warn(e); XE.dang = false; nutXe(); return; }
  // chỗ đỗ: tại chỗ đứng, chật thì ra lối đi gần nhất
  if (xeChan(NV.pos.x, NV.pos.z, NV.yaw)) { const n = NUT[nutGan(NV.pos.x, NV.pos.z)]; NV.pos.set(n.x, 0, n.z); }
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
  scene.add(NV.n.g); scene.remove(XE.g); XE.on = false; XE.v = 0;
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
  $('#cho').hidden = true; DA_VAO = true; nhacPhat();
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
  if (DA_VAO) { diChuyenNV(dt); capNhatKhach(dt); }
  for (const m of MIXERS) m.update(dt);
  mayQuay(dt);
  if (VONG.visible) { vongT -= dt * 1.4; VONG.material.opacity = Math.max(0, vongT); VONG.scale.setScalar(1 + (1 - vongT) * 0.8); if (vongT <= 0) VONG.visible = false; }
  if (DA_VAO) { capNhatNhan(); if ((tGan += dt) > 0.15) { tGan = 0; capNhatGan(); } if ((tBD += dt) > 0.1) { tBD = 0; veBanDo(); } }
  renderer.render(scene, camera);
}
vong();
khoiDong().catch((e) => { console.error(e); tien(0, 'Không tải được bảo tàng: ' + e.message); });
window.__BTQS = { NGAM, NV, get HV() { return HV; }, KHACH, camera, controls, scene, renderer, chonHV, batTour, datViTri };
