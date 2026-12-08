// Bảo tàng Quân sự 3D · V2.0 (01/12/2026: 10 khí tài Vạn Tường 1965, ảnh đại diện) · V1.9 (30/11/2026: khu 5 phòng không – tên lửa, ZiS-150) · V1.8 một lớp nền, đường đồng cấp · V1.7 hồ tàu thuyền + thủy chiến · V1.0 (29/11/2026)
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
const GIOI = { x0: -520, x1: 270, z0: -338, z1: 72 };   // khuôn viên bảo tàng + thao trường lái thử (phía Đông) + hồ tàu thuyền (phía Tây)
const TOC_DI = 1.4, TOC_NHANH = 3.1, TOC_GOC = 1.53;   // m/s; động tác đi gốc bước 1,53 m/s
const CHE_DO_DI = [{ ten: '🐢 Đi chậm', v: 1.4 }, { ten: '🚶 Đi nhanh', v: 2.5 }, { ten: '🏃 Chạy', v: 4.4 }];   // mặc định: đi nhanh
const MAU_PHE = (p) => /nhân dân|giải phóng|Tây Sơn|Đại Việt|nhà Nguyễn/i.test(p) ? 'ta' : 'ho';

/* ---------------- khung vẽ ---------------- */
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !MOBILE, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, MOBILE ? 1.25 : 2));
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
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); const t = document.getElementById('thongBao'); if (t) { t.textContent = '⚠ Thiết bị hết bộ nhớ đồ hoạ — hãy đóng bớt tab rồi tải lại trang'; t.hidden = false; } });

// V1.8: bầu trời có mây trôi + mặt trời (đĩa sáng, quầng nắng) — shader trên mặt cầu, mây là nhiễu fbm chiếu lên vòm trời.
// Hướng mặt trời trùng hướng đèn nắng (SUN_OFF) để bóng đổ khớp với mặt trời nhìn thấy.
const SUN_OFF = new V3(70, 110, 45);
const BAU_TROI = { t: { value: 0 } };
{
  const g = new THREE.SphereGeometry(1200, 48, 24);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    defines: { OCT: MOBILE ? 4 : 5 },
    uniforms: { uT: BAU_TROI.t, uSun: { value: SUN_OFF.clone().normalize() }, a: { value: new THREE.Color(0x4f86c2) }, b: { value: new THREE.Color(0xdce8ef) }, c: { value: new THREE.Color(0xcfc6b0) } },
    vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 a,b,c,uSun;uniform float uT;varying vec3 vP;
      float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float v=0.,w=.5;for(int i=0;i<OCT;i++){v+=w*nz(p);p=p*2.03+vec2(1.7,9.2);w*=.5;}return v;}
      void main(){vec3 d=normalize(vP);float h=d.y;
        vec3 col=h>0.?mix(b,a,pow(clamp(h,0.,1.),.5)):mix(b,c,clamp(-h*4.,0.,1.));
        float s=max(dot(d,uSun),0.);
        col+=vec3(1.,.86,.62)*(pow(s,9.)*.22+pow(s,90.)*.35);                      // quầng nắng
        if(h>0.){
          vec2 uv=d.xz/(h+.18)*1.35+vec2(uT*.006,uT*.0025);
          float n=fbm(uv*1.6),n2=fbm(uv*1.6+uSun.xz*.05);
          float k=smoothstep(.48,.78,n)*smoothstep(0.,.22,h);                       // độ phủ mây, mỏng dần ở chân trời
          float sang=clamp(.6+(n-n2)*5.,.35,1.);                                    // mặt mây hướng nắng sáng hơn
          vec3 may=mix(vec3(.66,.69,.75),vec3(1.,.98,.95),sang)+vec3(1.,.9,.7)*pow(s,6.)*.35;
          col=mix(col,may,k*.92);
          col+=vec3(1.,.97,.9)*smoothstep(.9994,.9997,dot(d,uSun))*(1.-k*.85)*2.;   // đĩa mặt trời (mây che thì mờ)
        }
        gl_FragColor=vec4(col,1.);}` });
  { const troi = new THREE.Mesh(g, m); troi.userData.giu = true; troi.frustumCulled = false; troi.renderOrder = -10; scene.add(troi); BAU_TROI.m = troi; }
  // ánh phản chiếu môi trường (bầu trời + mặt đất) cho vỏ kim loại máy bay, xe tăng, mặt hồ
  const env = new THREE.Scene(); env.add(new THREE.Mesh(g, m));
  const dat = new THREE.Mesh(new THREE.CircleGeometry(1100, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6f7a55 })); dat.position.y = -2; env.add(dat);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, 0.04).texture; pm.dispose();
}
scene.fog = new THREE.Fog(0xdde6ea, 180, 680);
const hemi = new THREE.HemisphereLight(0xe8f0f7, 0x7b6a4f, 0.85); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d6, 2.5);
sun.castShadow = !MOBILE; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 1, far: 260 });
scene.add(sun, sun.target);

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
  lat: new THREE.MeshStandardMaterial({ map: TEX.be, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }),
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
  if (x < GIOI.x0 || x > (x > SAN.x0 ? SAN.x1 + 2 : GIOI.x1) || z < GIOI.z0 || z > GIOI.z1) return true;
  if (x < HO.x1 + r && trongHo(x, z, -r) && !trenBen(x, z, r)) return true;   // mặt hồ: chỉ đi trên cầu tàu
  for (const o of VAT) if (trongHop(o, x, z, r)) return true;
  return false;
}
function biChanBo(x, z) { return biChan(x, z) || (x > SAN.x0 + 0.5 && z > SAN.z0 && z < SAN.z1); }   // người đi bộ không vào thao trường
function kcHop(o, x, z) { const [lx, lz] = veLocal(o, x, z); const dx = Math.max(Math.abs(lx) - o.hx, 0), dz = Math.max(Math.abs(lz) - o.hz, 0); return Math.hypot(dx, dz); }

/* ---------------- lối đi bộ (gạch đỏ) + đường xe (nhựa) + đồ thị tìm đường ---------------- */
// Người đi bộ (khách tham quan) chỉ đi trên lối gạch; xe (Jeep, lái thử) chạy trên đường nhựa riêng.
// Hai mạng chỉ cắt nhau ở 2 vạch qua đường (QUA_DUONG): khách đứng chờ khi có xe tới, xe tự phanh khi có người phía trước.
const TRUC_Z = [59.1, 40, 28, 14, -1, -16, -31, -46, -61, -76, -92, -100, -110, -140, -168, -195, -222, -245];   // 59,1 = mép ngoài chân cổng
// V1.8: mọi tuyến đường cùng cấp — nhựa rộng 7 m, kẻ vạch mép + vạch tim + vạch qua đường ở ngã ba, ngã tư.
// Trục Đông – Tây z = −140 chạy thẳng từ cổng thao trường (x = 140) qua khuôn viên ra cầu tàu (x = −128).
// Khách đi bộ và xe dùng chung mạng đường: khách đi bên phải, xe tự nhường người.
const W_DUONG = 7;
const DUONG = [
  { w: W_DUONG, p: TRUC_Z.map((z) => [0, z]) },
  { w: W_DUONG, p: [[40, 46], [70, 46], [100, 46]] }, { w: W_DUONG, p: [[-40, 46], [-70, 46], [-100, 46]] },
  { w: W_DUONG, p: [[40, 46], [40, 20], [40, -10], [40, -40], [40, -70], [40, -100]] },
  { w: W_DUONG, p: [[-40, 46], [-40, 20], [-40, -10], [-40, -40], [-40, -70], [-40, -100]] },
  { w: W_DUONG, p: [[100, 46], [100, -100], [100, -140], [100, -195], [100, -314]] },
  { w: W_DUONG, p: [[-100, 46], [-100, -100], [-100, -140], [-100, -195], [-100, -314]] },
  { w: W_DUONG, p: [[-100, -100], [-40, -100], [0, -100], [40, -100], [100, -100]] },
  { w: W_DUONG, p: [[-128, -140], [-100, -140], [-70, -140], [-40, -140], [0, -140], [40, -140], [70, -140], [100, -140], [128, -140], [146, -140]] },
  { w: W_DUONG, p: [[-100, -195], [-50, -195], [0, -195], [50, -195], [100, -195]] },
  { w: W_DUONG, p: [[-100, -314], [-50, -314], [0, -314], [50, -314], [100, -314]] },
  { w: 6, ben: true, p: [[-128, -140], [-150, -140], [-175, -140], [-205, -140]] },        // cầu tàu (gỗ) trên mặt hồ
];
const DUONG_XE = DUONG.filter((d) => !d.ben);
const QUA_DUONG = [];   // V1.8: không còn chỗ lối đi bộ cắt đường xe riêng
// thao trường lái thử – bắn thử (phía Đông khuôn viên)
const SAN = { x0: 128, x1: 430, z0: -322, z1: 30, xp: 152, zp: -140 };   // V1.8: cổng thao trường nằm trên trục z = −140   // V1.4: mở rộng về phía Đông, có đồi gò
// V1.7: hồ tàu thuyền (Khu 4) phía Tây khuôn viên: bờ kè đá, mặt nước thấp hơn mặt đất 0,6 m, cầu tàu gỗ ở z = −140.
// Vùng thủy chiến = phần hồ phía Tây đầu cầu tàu (x < HO.xTran).
const MN = -0.6;                                           // cao độ mặt nước
const HO = { x0: -505, x1: -128, z0: -332, z1: 62, xTran: -214, ben: { x0: -205, x1: -118, z: -140, r: 3 } };
const HO_BIEN = (() => {   // đường bờ: chữ nhật bo góc lớn, mép hơi lượn
  const ds = [], cx = (HO.x0 + HO.x1) / 2, cz = (HO.z0 + HO.z1) / 2, ax = (HO.x1 - HO.x0) / 2, az = (HO.z1 - HO.z0) / 2;
  for (let i = 0; i < 96; i++) { const g = i / 96 * Math.PI * 2, c = Math.cos(g), s = Math.sin(g), n = 5;
    const r = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), -1 / n);
    const gon = 1 - 0.025 * (Math.sin(g * 5 + 1.3) + Math.sin(g * 9 + 0.4)) * (c > 0.9 ? 0 : 1);   // bờ Đông (cầu tàu) giữ thẳng
    ds.push([cx + ax * r * c * gon, cz + az * r * s * gon]); }
  return ds;
})();
function trongDaGiac(P, x, z) { let t = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) t = !t; } return t; }
function kcBien(x, z) { let m = 1e9; for (let i = 0, j = HO_BIEN.length - 1; i < HO_BIEN.length; j = i++) { const [ax, az] = HO_BIEN[j], [bx, bz] = HO_BIEN[i], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz), 0, 1); m = Math.min(m, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return m; }
// trongHo(x, z, le): điểm nằm trong hồ và cách bờ hơn le mét (le âm: tính cả dải ven bờ)
function trongHo(x, z, le = 0) { if (x < HO.x0 - 30 || x > HO.x1 + 30 || z < HO.z0 - 30 || z > HO.z1 + 30) return false; const t = trongDaGiac(HO_BIEN, x, z); if (!le) return t; const d = kcBien(x, z); return le > 0 ? t && d > le : t || d < -le; }
function trenBen(x, z, r = 0) { const b = HO.ben; return x > b.x0 + r && x < b.x1 && Math.abs(z - b.z) < b.r - r; }
// địa hình thao trường: các gò đất (hàm Gauss) — phẳng ở mép sân và quanh điểm xuất phát
const DOI = [];
{ let s = 20261129; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 34; i++) DOI.push({ x: SAN.x0 + 40 + rnd() * (SAN.x1 - SAN.x0 - 60), z: SAN.z0 + 20 + rnd() * (SAN.z1 - SAN.z0 - 40), r: 12 + rnd() * 26, h: 1.6 + rnd() * (rnd() < 0.3 ? 9 : 4.5) }); }
const smt = (t) => t * t * (3 - 2 * t);
function hDat(x, z) {
  if (x <= SAN.x0 || x >= SAN.x1 || z <= SAN.z0 || z >= SAN.z1) return 0;
  let h = 0; for (const d of DOI) { const q = ((x - d.x) ** 2 + (z - d.z) ** 2) / (d.r * d.r); if (q < 5) h += d.h * Math.exp(-q * 1.4); }
  const vien = Math.min(x - SAN.x0, SAN.x1 - x, z - SAN.z0, SAN.z1 - z), kv = Math.hypot(x - SAN.xp, z - SAN.zp);
  return Math.min(h, 11) * smt(Math.min(1, vien / 24)) * smt(Math.min(1, Math.max(0, (kv - 16) / 30)));
}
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
// V1.8: nền lát gạch — sân cổng + khu 1, 2 liền một khối giữa hai đường x = ±40; sân máy bay lát kín từ đường vành đai
// tới đường vành đai, chia băng theo các đường ngang. Một lưới duy nhất, toạ độ vân theo thế giới nên các ô gạch nối liền.
const NUA = W_DUONG / 2;
const LAT = [
  [-40 + NUA, 40 - NUA, -100 + NUA, 59.1],                         // sân cổng + khu 1, 2
  [-100 + NUA, 100 - NUA, -140 + NUA, -100 - NUA],                 // sân máy bay: băng 1
  [-100 + NUA, 100 - NUA, -195 + NUA, -140 - NUA],                 // băng 2
  [-100 + NUA, 100 - NUA, -314 + NUA, -195 - NUA],                 // băng 3 (C-130, AC-119, B-52)
  [-100 + NUA, -40 - NUA, -100 + NUA, 46 - NUA],                   // V1.9: khu 5 phòng không – tên lửa (khối phía Tây khu 1)
];
const trenLat = (x, z, le = 0) => LAT.some(([x0, x1, z0, z1]) => x > x0 - le && x < x1 + le && z > z0 - le && z < z1 + le);
function latNen() {
  const P = [], I = [], U = [];
  for (const [x0, x1, z0, z1] of LAT) { const n = P.length / 3; for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) { P.push(x, 0, z); U.push(x / 8, -z / 8); } I.push(n, n + 2, n + 1, n, n + 3, n + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.Mesh(g, MAT.lat); m.position.y = 0.004; m.receiveShadow = true; scene.add(m);
}
function dungKhuonVien() {
  // cỏ (V1.7: khoét lỗ hồ tàu thuyền phía Tây)
  { const sh = new THREE.Shape([[-760, 330], [450, 330], [450, -570], [-760, -570]].map(([x, z]) => new THREE.Vector2(x, -z)));
    sh.holes.push(new THREE.Path(HO_BIEN.map(([x, z]) => new THREE.Vector2(x, -z))));
    const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); const pa = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pa.getX(i) / 8.18, pa.getZ(i) / 8.18);
    const m = new THREE.Mesh(g, MAT.co); m.receiveShadow = true; m.userData.giu = true; scene.add(m); }
  // quảng trường cổng + sân nền dưới hai nhà trưng bày + sân máy bay ném bom
  latNen();   // V1.8: nền lát gạch liền một khối từ mép đường tới mép đường
  // cổng
  hop(2.2, 9, 2.2, -10, 4.5, 58, MAT.cot); hop(2.2, 9, 2.2, 10, 4.5, 58, MAT.cot);
  hop(24, 2.8, 1.4, 0, 9.4, 58, MAT.cot); hop(25, 0.4, 2, 0, 10.98, 58, MAT.mai);
  vatCan(-10, 58, 0, 0, 0, 1.1, 1.1); vatCan(10, 58, 0, 0, 0, 1.1, 1.1);
  const bangCong = chuTex(['BẢO TÀNG QUÂN SỰ', 'Khí tài quân sự các thời kỳ · Tái dựng mô phỏng'], { w: 1600, h: 220, co: [96, 40] });
  for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(21, 2.4), new THREE.MeshStandardMaterial({ map: bangCong, roughness: 0.6 })); m.position.set(0, 9.4, 58 + s * 0.72); if (s < 0) m.rotation.y = Math.PI; scene.add(m); }
  // V1.7: bỏ mái che hai khu trưng bày — khí tài bày ngoài trời trên sân bê tông
  // biển các khu
  bienKhu(-8.5, 30, 'KHU 1 · XE TĂNG – THIẾT GIÁP', '1954 – 1975', -0.5);
  bienKhu(8.5, 30, 'KHU 2 · PHÁO BINH – XE VẬN TẢI', '1954 – 1975', 0.5);
  bienKhu(6, -110, 'KHU 3 · MÁY BAY – TRỰC THĂNG', 'Sân trưng bày ngoài trời', 0);
  dungMangDuong(); { const n0 = scene.children.length; dungThaoTruong(); for (const o of scene.children.slice(n0)) o.userData.giu = true; }
  // khu 4: hồ tàu thuyền chiến + cầu tàu (phía Tây)
  dungHo();
  // V1.9: khu 5 — trận địa tên lửa S-75: ụ đất (công sự) hình vành khuyên quanh bệ phóng, cửa mở về phía đường x = −40
  { const cx = -70, cz = -6, gap = 1.25, mat = new THREE.MeshStandardMaterial({ color: 0x7d6a4c, roughness: 1, flatShading: true, side: THREE.DoubleSide });
    const g = new THREE.LatheGeometry([[9.6, 0], [10.4, 1.15], [11.6, 1.15], [12.8, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 40, Math.PI / 2 + gap / 2, Math.PI * 2 - gap);
    const m = new THREE.Mesh(g, mat); m.position.set(cx, 0, cz); m.castShadow = m.receiveShadow = true; scene.add(m);
    for (let a = Math.PI / 2 + gap / 2 + 0.12; a < Math.PI * 2.5 - gap / 2 - 0.05; a += 0.16) vatCan(cx + Math.sin(a) * 11.1, cz + Math.cos(a) * 11.1, 0, 0, 0, 1, 1); }
  bienKhu(-46.8, -22, 'KHU 5 · PHÒNG KHÔNG – TÊN LỬA', 'Trận địa tên lửa S-75 · ra-đa P-15', Math.PI / 2);
  // cột đèn dọc trục chính
  const denM = new THREE.MeshStandardMaterial({ color: 0xfff3d0, emissive: 0xffe2a0, emissiveIntensity: 0.6 });
  for (let z = 52; z > -240; z -= 18) for (const s of [-1, 1]) {
    // V1.7: không còn mái che — đèn chạy suốt trục chính, đặt ngoài mép đường
    const x = s * 4.4; hop(0.14, 4.2, 0.14, x, 2.1, z, MAT.den); const bd = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), denM); bd.position.set(x, 4.35, z); scene.add(bd);
  }
  trongCay();
}
// V1.6: toàn bộ lối đi + đường xe đổ nhựa. Dựng mạng đường thành một khối: góc cua bo cong (vành khuyên đồng tâm),
// ngã ba/ngã tư có cung lượn ở góc, vạch mép liền + vạch tim đứt (đường xe), vạch qua đường + vạch dừng ở chỗ lối đi bộ cắt đường xe.
const MAU_NHUA = ctex(256, 256, (k, w, h) => { k.fillStyle = '#4b4b49'; k.fillRect(0, 0, w, h); nhieu(k, w, h, ['#3f3f3d', '#575755', '#454543', '#62615d', '#383836'], 9000, 1, 2, 0.5); }, 2);
const MAT_NHUA = new THREE.MeshStandardMaterial({ map: MAU_NHUA, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
const MAT_SON = new THREE.MeshStandardMaterial({ color: 0xf1eee4, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
function dungMangDuong() {
  const NUT_D = [], CANH = [];
  const id = (x, z) => { for (let i = 0; i < NUT_D.length; i++) if (Math.abs(NUT_D[i].x - x) < 0.6 && Math.abs(NUT_D[i].z - z) < 0.6) return i; NUT_D.push({ x, z, tay: [] }); return NUT_D.length - 1; };
  const them = (ds, xe) => { for (const d of ds) for (let i = 0; i < d.p.length - 1; i++) {
    const a = id(...d.p[i]), b = id(...d.p[i + 1]); if (a === b || CANH.some((c) => (c.a === a && c.b === b) || (c.a === b && c.b === a))) continue;
    const A = NUT_D[a], B = NUT_D[b], L = Math.hypot(B.x - A.x, B.z - A.z), ux = (B.x - A.x) / L, uz = (B.z - A.z) / L;
    const c = { a, b, L, ux, uz, h: d.w / 2, xe, son: !!d.son, ben: !!d.ben }; CANH.push(c);
    A.tay.push({ c, dau: 'a', ux, uz, h: c.h, xe, g: Math.atan2(uz, ux), cat: 0, tL: 0, tR: 0, tC: 0 });
    B.tay.push({ c, dau: 'b', ux: -ux, uz: -uz, h: c.h, xe, g: Math.atan2(-uz, -ux), cat: 0, tL: 0, tR: 0, tC: 0 });
  } };
  them(DUONG_XE, true);
  const P = [], I = [], LP = [], LI = [];          // mặt đường / vạch sơn
  const tamGiac = (A, a, b, c) => { const n = A === P ? P.length / 3 : LP.length / 3; for (const [x, z] of [a, b, c]) (A === P ? P : LP).push(x, 0, z); (A === P ? I : LI).push(n, n + 1, n + 2); };
  const tuGiac = (A, a, b, c, d) => { tamGiac(A, a, b, c); tamGiac(A, a, c, d); };
  // dải sơn theo đường gấp khúc (đứt: [liền, hở] mét)
  function dai(pts, w, dut) {
    const h = w / 2; let s = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0); if (L < 1e-4) continue;
      const ux = (x1 - x0) / L, uz = (z1 - z0) / L, nx = -uz * h, nz = ux * h;
      const buoc = dut ? 0.5 : L;
      for (let t = 0; t < L - 1e-6; t += buoc) { const t1 = Math.min(L, t + buoc);
        if (dut && ((s + t + buoc / 2) % (dut[0] + dut[1])) > dut[0]) continue;
        const ax = x0 + ux * t, az = z0 + uz * t, bx = x0 + ux * t1, bz = z0 + uz * t1;
        tuGiac(LP, [ax - nx, az - nz], [bx - nx, bz - nz], [bx + nx, bz + nz], [ax + nx, az + nz]); }
      s += L;
    }
  }
  const cung = (O, R, g0, g1, n = 14) => { let d = g1 - g0; d = Math.atan2(Math.sin(d), Math.cos(d)); const ds = []; for (let i = 0; i <= n; i++) { const g = g0 + d * i / n; ds.push([O[0] + Math.cos(g) * R, O[1] + Math.sin(g) * R]); } return ds; };
  const KHO = (t) => ((t % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const CUA = [], LUON = [], QUA = [];
  // cung lượn ở mỗi góc < 180° giữa hai nhánh liền kề quanh một nút
  for (const N of NUT_D) {
    const T = N.tay.sort((p, q) => p.g - q.g), n = T.length;
    if (n >= 3) QUA.push(N);
    if (n < 2) { if (n === 1) T[0].tC = 0.6; continue; }
    for (let i = 0; i < n; i++) {
      const A = T[i], B = T[(i + 1) % n], th = n === 2 && i === 1 ? KHO(T[0].g - T[1].g) : KHO(B.g - A.g);
      if (th > Math.PI - 0.05) continue;
      const r = A.xe && B.xe ? (n === 2 ? 6 : 4.5) : 2.2;
      const nLx = -A.uz, nLz = A.ux, nRx = B.uz, nRz = -B.ux;               // mép trái của A, mép phải của B
      const px = N.x + nLx * A.h, pz = N.z + nLz * A.h, qx = N.x + nRx * B.h, qz = N.z + nRz * B.h;
      const det = A.ux * -B.uz - A.uz * -B.ux; if (Math.abs(det) < 1e-6) continue;
      const t = ((qx - px) * -B.uz - (qz - pz) * -B.ux) / det;               // giao hai mép
      const C = [px + A.ux * t, pz + A.uz * t], d = r / Math.tan(th / 2);
      const Ta = [C[0] + A.ux * d, C[1] + A.uz * d], Tb = [C[0] + B.ux * d, C[1] + B.uz * d];
      let bx = A.ux + B.ux, bz = A.uz + B.uz; const bl = Math.hypot(bx, bz); bx /= bl; bz /= bl;
      const O = [C[0] + bx * r / Math.sin(th / 2), C[1] + bz * r / Math.sin(th / 2)];
      const tA = (Ta[0] - N.x) * A.ux + (Ta[1] - N.z) * A.uz, tB = (Tb[0] - N.x) * B.ux + (Tb[1] - N.z) * B.uz;
      A.tL = Math.max(A.tL, tA); B.tR = Math.max(B.tR, tB);
      const g0 = Math.atan2(Ta[1] - O[1], Ta[0] - O[0]), g1 = Math.atan2(Tb[1] - O[1], Tb[0] - O[0]);
      if (n === 2) { A.cat = B.cat = Math.max(tA, tB); CUA.push({ O, r, g0, g1, h: A.h, xe: A.xe && B.xe }); A.tR = A.tL; B.tL = B.tR; A.tC = B.tC = A.cat; }
      else LUON.push({ C, O, r, g0, g1, Ta, Tb, xe: A.xe && B.xe });
    }
    if (n >= 3) for (const t of T) { t.tZ = Math.max(t.tL, t.tR) + 1.0; t.tC = t.tZ + 4.0; }   // vạch qua đường dài 3 m sau cung lượn, vạch tim bắt đầu sau đó
  }
  // mặt đường: thân các đoạn + vành khuyên ở góc cua + cung lượn ở ngã ba/ngã tư
  for (const c of CANH) {
    const A = NUT_D[c.a], ta = NUT_D[c.a].tay.find((t) => t.c === c && t.dau === 'a'), tb = NUT_D[c.b].tay.find((t) => t.c === c && t.dau === 'b');
    const s0 = ta.cat, s1 = c.L - tb.cat, nx = -c.uz * c.h, nz = c.ux * c.h;
    const ax = A.x + c.ux * s0, az = A.z + c.uz * s0, bx = A.x + c.ux * s1, bz = A.z + c.uz * s1;
    if (c.ben) continue;                                   // cầu tàu: dựng riêng bằng gỗ (dungHo)
    tuGiac(P, [ax - nx, az - nz], [bx - nx, bz - nz], [bx + nx, bz + nz], [ax + nx, az + nz]);
    if (!c.xe && !c.son) continue;
    // vạch mép (cách mép 0,35 m) + vạch tim đứt 3 m / 3 m
    const m = c.h - 0.35, ex = -c.uz, ez = c.ux;
    const doan = (o, t0, t1, dut) => { if (t1 - t0 > 0.3) dai([[A.x + c.ux * t0 + ex * o, A.z + c.uz * t0 + ez * o], [A.x + c.ux * t1 + ex * o, A.z + c.uz * t1 + ez * o]], dut ? 0.15 : 0.12, dut); };
    doan(m, ta.tL, c.L - tb.tR, null); doan(-m, ta.tR, c.L - tb.tL, null);   // mép trái theo chiều a→b = mép trái của nhánh a, mép phải của nhánh b
    doan(0, ta.tC, c.L - tb.tC, [3, 3]);
  }
  for (const k of CUA) {
    const trong = cung(k.O, k.r, k.g0, k.g1, 18), ngoai = cung(k.O, k.r + 2 * k.h, k.g0, k.g1, 18);
    for (let i = 0; i < trong.length - 1; i++) tuGiac(P, trong[i], trong[i + 1], ngoai[i + 1], ngoai[i]);
    if (k.xe) { dai(cung(k.O, k.r + 0.35, k.g0, k.g1, 18), 0.12); dai(cung(k.O, k.r + 2 * k.h - 0.35, k.g0, k.g1, 22), 0.12); dai(cung(k.O, k.r + k.h, k.g0, k.g1, 20), 0.15, [3, 3]); }
  }
  for (const l of LUON) {
    const ds = cung(l.O, l.r, l.g0, l.g1, 12); for (let i = 0; i < ds.length - 1; i++) tamGiac(P, l.C, ds[i], ds[i + 1]);
    if (l.xe) dai(cung(l.O, l.r + 0.35, l.g0, l.g1, 12), 0.12);
  }
  // vạch qua đường ở mọi nhánh của ngã ba, ngã tư: các vạch trắng song song chiều xe chạy, dài 3 m, cách nhau 1 m
  for (const N of QUA) for (const t of N.tay) {
    const ux = t.ux, uz = t.uz, nx = -uz, nz = ux;
    for (let k = -t.h + 0.7; k <= t.h - 0.6; k += 1.0) { const a0 = t.tZ, a1 = t.tZ + 3;
      const p = (d, o) => [N.x + ux * d + nx * o, N.z + uz * d + nz * o];
      tuGiac(LP, p(a0, k - 0.25), p(a1, k - 0.25), p(a1, k + 0.25), p(a0, k + 0.25)); }
    const rx = t.uz, rz = -t.ux, d = t.tZ - 0.6;   // vạch dừng ở làn xe đi tới (bên phải theo chiều chạy về nút)
    dai([[N.x + t.ux * d, N.z + t.uz * d], [N.x + t.ux * d + rx * (t.h - 0.3), N.z + t.uz * d + rz * (t.h - 0.3)]], 0.4);
  }
  // bãi đỗ xe Jeep cạnh cổng: nền nhựa + vạch ô đỗ
  { const x0 = 45, x1 = 59, z0 = 49, z1 = 59; tuGiac(P, [x0, z0], [x1, z0], [x1, z1], [x0, z1]); for (let x = x0 + 0.4; x <= x1; x += 3.4) dai([[x, z0 + 0.4], [x, z0 + 5.4]], 0.12); }
  const mk = (pp, ii, y, mat, uv) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); g.setIndex(ii);
    if (uv) { const u = []; for (let i = 0; i < pp.length; i += 3) u.push(pp[i] / 7, pp[i + 2] / 7); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); }
    const nn = []; for (let i = 0; i < pp.length; i += 3) nn.push(0, 1, 0); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3));
    // tam giác quấn ngược chiều thì lật lại để mặt hướng lên
    for (let i = 0; i < ii.length; i += 3) { const a = ii[i] * 3, b = ii[i + 1] * 3, c = ii[i + 2] * 3; const cr = (pp[b] - pp[a]) * (pp[c + 2] - pp[a + 2]) - (pp[b + 2] - pp[a + 2]) * (pp[c] - pp[a]); if (cr > 0) { const t = ii[i + 1]; ii[i + 1] = ii[i + 2]; ii[i + 2] = t; } }
    g.setIndex(ii); const m = new THREE.Mesh(g, mat); m.position.y = y; m.receiveShadow = true; scene.add(m); return m; };
  mk(P, I, 0.008, MAT_NHUA, true); mk(LP, LI, 0.012, MAT_SON, false);   // V1.8: sát mặt đất (lệch độ sâu thay cho nâng cao) — bánh xe, chân người không bị lấp
  bienKhu(46, 60, 'BÃI XE THAM QUAN', 'Đường xe riêng · nhường đường người đi bộ', 0);
}
// V1.7: hồ tàu thuyền — mặt nước phản chiếu trời (vân sóng động), bờ kè đá, cầu tàu gỗ, phao tiêu ranh giới vùng thủy chiến
const TEX_SONG = ctex(256, 256, (k, w, h) => {   // ảnh pháp tuyến sóng lăn tăn (lặp liền mạch)
  const H = new Float32Array(w * h), sg = [];
  for (let i = 0; i < 26; i++) sg.push([((Math.random() * 7) | 0) + 1, ((Math.random() * 7) | 0) - 3, Math.random() * 6.28, 0.6 / (1 + i * 0.25)]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (const [a, b, p, A] of sg) v += A * Math.sin((a * x + b * y) / w * 6.2832 + p); H[y * w + x] = v; }
  const im = k.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = H[y * w + (x + 1) % w] - H[y * w + (x + w - 1) % w], dy = H[((y + 1) % h) * w + x] - H[((y + h - 1) % h) * w + x];
    const nx = -dx * 2.2, ny = -dy * 2.2, l = Math.hypot(nx, ny, 1), i = (y * w + x) * 4;
    im.data[i] = (nx / l * 0.5 + 0.5) * 255; im.data[i + 1] = (ny / l * 0.5 + 0.5) * 255; im.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; im.data[i + 3] = 255; }
  k.putImageData(im, 0, 0);
}, 2, false);
const MAT_NUOC = new THREE.MeshStandardMaterial({ color: 0x3b6470, roughness: 0.1, metalness: 0.15, normalMap: TEX_SONG, normalScale: new THREE.Vector2(0.28, 0.28), envMapIntensity: 1.15 });
const TEX_GO = ctex(256, 256, (k, w, h) => {   // ván sàn cầu tàu — V1.8: ván lát NGANG cầu (mỗi tấm dài suốt bề rộng cầu, rộng 25 cm)
  for (let x = 0; x < w; x += 32) {
    k.fillStyle = ['#7b5a3c', '#73543a', '#82603f', '#6c4e34', '#785739', '#6f5136', '#86643f', '#715238'][(x / 32) % 8]; k.fillRect(x, 0, 30, h);
    k.globalAlpha = 0.22; for (let i = 0; i < 6; i++) { k.fillStyle = Math.random() < 0.5 ? '#4f3824' : '#9a7650'; k.fillRect(x + 2 + Math.random() * 26, 0, 1, h); } k.globalAlpha = 1;   // thớ gỗ dọc tấm
    k.fillStyle = '#2e2116'; k.fillRect(x + 30, 0, 2, h);                     // khe giữa hai tấm
    k.fillStyle = '#2a2a28'; for (const y of [10, 128, 246]) { k.fillRect(x + 8, y, 3, 3); k.fillRect(x + 20, y, 3, 3); }   // đinh trên dầm
  }
  nhieu(k, w, h, ['#5d432c', '#8d6a48', '#6a4d33'], 1800, 1, 3, 0.3);
}, 2);
const TEX_DA = ctex(256, 128, (k, w, h) => {   // kè đá hộc
  k.fillStyle = '#6f6a60'; k.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 22) for (let x = -(y % 44 ? 18 : 0); x < w; x += 36) { k.fillStyle = ['#8a8478', '#7d776c', '#948e82', '#736d62'][((x + y) / 2 | 0) % 4]; k.fillRect(x + 2, y + 2, 32, 18); }
  nhieu(k, w, h, ['#5a554c', '#a39d90'], 1600, 1, 2, 0.3);
}, 2);
const HO_NOI = [];        // hiện vật nổi trên mặt hồ (dập dềnh)
function dungHo() {
  const n0 = scene.children.length;
  // mặt nước
  { const sh = new THREE.Shape(HO_BIEN.map(([x, z]) => new THREE.Vector2(x, -z))); const g = new THREE.ShapeGeometry(sh, 4); g.rotateX(-Math.PI / 2);
    const pa = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, pa.getX(i) / 19, pa.getZ(i) / 19);
    const m = new THREE.Mesh(g, MAT_NUOC); m.position.y = MN; m.receiveShadow = true; scene.add(m); }
  // bờ kè: tường đá thẳng đứng từ mặt đất xuống dưới nước + gờ bê tông trên mép
  { const P = [], I = [], U = [], G = [], GI = []; const n = HO_BIEN.length; let s = 0;
    for (let i = 0; i <= n; i++) { const [x, z] = HO_BIEN[i % n], [px, pz] = HO_BIEN[(i + n - 1) % n]; if (i) s += Math.hypot(x - px, z - pz);
      P.push(x, 0.004, z, x, MN - 1.4, z); U.push(s / 6, 1, s / 6, 0); if (i) { const a = (i - 1) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: TEX_DA, roughness: 0.95, side: THREE.DoubleSide })); m.receiveShadow = true; scene.add(m);
    // gờ: dải rộng 0,9 m chạy quanh mép, phía ngoài hồ
    const cx = (HO.x0 + HO.x1) / 2, cz = (HO.z0 + HO.z1) / 2;
    for (let i = 0; i <= n; i++) { const [x, z] = HO_BIEN[i % n]; const l = Math.hypot(x - cx, z - cz); G.push(x, 0.006, z, x + (x - cx) / l * 0.9, 0.006, z + (z - cz) / l * 0.9); if (i) { const a = (i - 1) * 2; GI.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(G, 3)); g2.setIndex(GI); g2.computeVertexNormals();
    const m2 = new THREE.Mesh(g2, new THREE.MeshStandardMaterial({ color: 0xbdb6a8, roughness: 0.85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); m2.receiveShadow = true; scene.add(m2); }
  // cầu tàu gỗ: sàn, cột chống, cọc buộc thuyền, lan can cuối cầu
  { const b = HO.ben, dai = -126.5 - b.x0, cx = (b.x0 - 126.5) / 2;
    const tex = TEX_GO.clone(); tex.needsUpdate = true; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(dai / 2, 1);
    const san = hop(dai, 0.3, 2 * b.r, cx, -0.15, b.z, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));   // mặt sàn đúng cao độ 0 như mặt đất
    const coc = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.22, 2.2, 8).translate(0, -1.1, 0), MAT.than, 80); let k = 0;
    for (let x = b.x0 + 0.4; x < -127; x += 5) for (const s of [-1, 1]) { _m4.makeTranslation(x, -0.2, b.z + s * (b.r - 0.25)); coc.setMatrixAt(k++, _m4); }
    coc.count = k; coc.castShadow = !MOBILE; scene.add(coc);
    const bu = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.2, 0.55, 10).translate(0, 0.27, 0), MAT.den, 40); k = 0;
    for (let x = b.x0 + 3; x < -130; x += 9) for (const s of [-1, 1]) { _m4.makeTranslation(x, 0, b.z + s * (b.r - 0.3)); bu.setMatrixAt(k++, _m4); }
    bu.count = k; scene.add(bu);
    for (const s of [-1, 0, 1]) hop(0.1, 1.0, 0.1, b.x0 + 0.15, 0.6, b.z + s * (b.r - 0.1), MAT.go);
    hop(0.08, 0.08, 2 * b.r, b.x0 + 0.15, 1.05, b.z, MAT.go);
    const denM = new THREE.MeshStandardMaterial({ color: 0xfff3d0, emissive: 0xffe2a0, emissiveIntensity: 0.6 });
    for (let x = -140; x > b.x0; x -= 22) for (const s of [-1, 1]) { hop(0.12, 3.6, 0.12, x, 1.9, b.z + s * (b.r - 0.15), MAT.den); const bd = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), denM); bd.position.set(x, 3.8, b.z + s * (b.r - 0.15)); scene.add(bd); }
  }
  // phao tiêu đỏ – trắng: ranh giới vùng tập trận thủy chiến (phía Tây đầu cầu tàu)
  { const pg = new THREE.CylinderGeometry(0.45, 0.6, 1.2, 10).translate(0, 0.35, 0), m1 = new THREE.MeshStandardMaterial({ color: 0xc8402e, roughness: 0.6 }), m2 = new THREE.MeshStandardMaterial({ color: 0xeeeeea, roughness: 0.6 });
    let i = 0; for (let z = HO.z1 - 14; z > HO.z0 + 10; z -= 18) { if (!trongHo(HO.xTran, z, 4)) continue; const m = new THREE.Mesh(pg, i++ % 2 ? m1 : m2); m.position.set(HO.xTran, MN, z); m.castShadow = !MOBILE; scene.add(m); HO_NOI.push({ o: m, y0: MN, ph: z * 0.37 }); } }
  bienKhu(-114, -133, 'KHU 4 · TÀU THUYỀN CHIẾN', 'Bến tàu · lái thử, tập trận thủy chiến', Math.PI / 2);
  bienKhu(-201, -137.4, 'VÙNG TẬP TRẬN THỦY CHIẾN', 'Phía Tây hàng phao tiêu đỏ – trắng', Math.PI / 2);
  for (const o of scene.children.slice(n0)) o.userData.giu = true;   // khi lái thử ở thao trường vẫn giữ hồ (một vài lưới)
}
const MUC_TIEU = [];
function dungThaoTruong() {
  const { x0, x1, z0, z1 } = SAN;
  const dat = ctex(256, 256, (k, w, h) => { k.fillStyle = '#8a6f4c'; k.fillRect(0, 0, w, h); nhieu(k, w, h, ['#7a6142', '#977c57', '#6d5639', '#a18663', '#5f4c34'], 5000, 1, 4, 0.5); }, 2);
  // mặt đất có đồi gò: lưới ~2,5 m, độ cao theo hDat, đỉnh gò ngả màu cỏ úa
  const nx = Math.round((x1 - x0) / 2.5), nz = Math.round((z1 - z0) / 2.5);
  const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-Math.PI / 2); geo.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const pa = geo.attributes.position, mau = new Float32Array(pa.count * 3);
  for (let i = 0; i < pa.count; i++) { const h = hDat(pa.getX(i), pa.getZ(i)); pa.setY(i, h); /* V1.8: đúng cao độ mặt đất (xe bám hDat) */ const k = Math.min(1, h / 6);
    mau[i * 3] = 1 - k * 0.3; mau[i * 3 + 1] = 1 - k * 0.08; mau[i * 3 + 2] = 1 - k * 0.45; }
  geo.setAttribute('color', new THREE.BufferAttribute(mau, 3));
  geo.attributes.uv.array.forEach((v, i, a) => (a[i] = v * ((i % 2 ? z1 - z0 : x1 - x0) / 10))); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: dat, roughness: 1, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); m.receiveShadow = true; scene.add(m); SAN.mat = m;
  // ụ đất chắn đạn ở cuối thao trường + rào cọc quanh sân
  const datM = new THREE.MeshStandardMaterial({ color: 0x7b6143, roughness: 1, flatShading: true });
  const u = new THREE.Mesh(new THREE.CylinderGeometry(3, 6, 5, 4, 1, false, Math.PI / 4).scale(1, 1, 1), datM); u.scale.set(1, 1, (z1 - z0) / 8.3); u.position.set(x1 - 4, 2.2, (z0 + z1) / 2); u.castShadow = u.receiveShadow = true; scene.add(u);
  vatCan(x1 - 4, (z0 + z1) / 2, 0, 0, 0, 4.5, (z1 - z0) / 2);
  const coc = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.1, 1.3, 5).translate(0, 0.65, 0), MAT.go, 320); let n = 0;
  for (let x = x0; x <= x1; x += 6) for (const z of [z0, z1]) { _m4.makeTranslation(x, 0, z); coc.setMatrixAt(n++, _m4); }
  for (let z = z0; z <= z1; z += 6) { if (Math.abs(z - SAN.zp) < 6) continue; _m4.makeTranslation(x0, 0, z); coc.setMatrixAt(n++, _m4); }
  coc.count = n; scene.add(coc);
  // V1.8: cổng thao trường trên trục z = −140 (đường thẳng ra cầu tàu)
  { const zc = SAN.zp, x = x0; for (const s of [-1, 1]) { hop(1.2, 6, 1.2, x, 3, zc + s * 5.4, MAT.cot); vatCan(x, zc + s * 5.4, 0, 0, 0, 0.6, 0.6); }
    hop(1.4, 1.6, 12.4, x, 6.6, zc, MAT.cot);
    const t = chuTex(['THAO TRƯỜNG', 'Lái thử – bắn thử'], { w: 1200, h: 240, co: [96, 46] });
    for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(10.8, 1.3), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); m.position.set(x - s * 0.72, 6.6, zc); m.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; scene.add(m); } }
  // mục tiêu: bia tròn trên cọc và xác xe cũ
  const bia = ctex(256, 256, (k) => { for (let r = 6; r >= 1; r--) { k.fillStyle = r % 2 ? '#c8362a' : '#f3ead6'; k.beginPath(); k.arc(128, 128, r * 20, 0, 7); k.fill(); } });
  const biaM = new THREE.MeshStandardMaterial({ map: bia, roughness: 0.7 }), xacM = new THREE.MeshStandardMaterial({ color: 0x4c4136, roughness: 0.9, metalness: 0.2 });
  const viTri = [[226, -86, 'bia'], [238, -118, 'xac'], [222, -138, 'bia'], [244, -160, 'bia'], [230, -184, 'xac'], [218, -210, 'bia'], [246, -224, 'bia'], [204, -100, 'bia']];
  for (const [x, z, loai] of viTri) {
    const g = new THREE.Group(); g.position.set(x, hDat(x, z), z); scene.add(g); const goc = new THREE.Group(); g.add(goc);
    if (loai === 'bia') {
      hop(0.15, 1.4, 0.15, -1.2, 0.7, 0, MAT.go, goc); hop(0.15, 1.4, 0.15, 1.2, 0.7, 0, MAT.go, goc);
      hop(3.3, 3.3, 0.1, 0, 2.6, -0.06, MAT.go, goc);
      const b = new THREE.Mesh(new THREE.CircleGeometry(1.5, 28), biaM); b.position.set(0, 2.6, 0.01); goc.add(b);
      g.rotation.y = -Math.PI / 2; MUC_TIEU.push({ g, goc, p: new V3(x, 2.4 + hDat(x, z), z), r: 1.9, loai, ngaT: 0 });
    } else {
      hop(5.6, 1.6, 3, 0, 0.8, 0, xacM, goc); hop(2.6, 1, 2.4, -0.4, 2.1, 0, xacM, goc);
      g.rotation.y = R(-0.5, 0.5); MUC_TIEU.push({ g, goc, p: new V3(x, 1.4 + hDat(x, z), z), r: 3.2, loai, ngaT: 0 }); vatCan(x, z, g.rotation.y, 0, 0, 2.9, 1.6);
    }
  }
}
function bienKhu(x, z, t1, t2, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  hop(0.12, 2.2, 0.12, -1.6, 1.1, 0, MAT.den, g); hop(0.12, 2.2, 0.12, 1.6, 1.1, 0, MAT.den, g);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 1.05), new THREE.MeshStandardMaterial({ map: chuTex([t1, t2], { w: 1024, h: 276, co: [70, 40] }), roughness: 0.6 }));
  m.position.set(0, 2.15, 0.07); g.add(m); hop(4, 1.15, 0.1, 0, 2.15, 0, MAT.den, g);
  vatCan(x, z, ry, 0, 0, 2.1, 0.3);
}
const CAY = [];
function trongCay() {
  // V1.6: bớt một nửa số cây, thay bằng 7 mẫu cây 3D của sa bàn Điện Biên Phủ (cay_mau.glb, ~3 nghìn tam giác/cây)
  const nCay = MOBILE ? 60 : 130;
  const gan = (x, z) => {
    if (x > -42 && x < 42 && z > 20) return true;                     // quảng trường cổng + hai bên cổng (đứng ở cổng không bị cây che)
    if (trenLat(x, z, 4)) return true;                                  // nền lát gạch
    if (x > 42 && x < 62 && z > 46 && z < 62) return true;             // bãi xe
    for (const d of DUONG) for (let i = 0; i < d.p.length - 1; i++) {
      const [x0, z0] = d.p[i], [x1, z1] = d.p[i + 1]; const vx = x1 - x0, vz = z1 - z0, L2 = vx * vx + vz * vz;
      const t = clamp(((x - x0) * vx + (z - z0) * vz) / L2, 0, 1); if (Math.hypot(x - x0 - vx * t, z - z0 - vz * t) < d.w / 2 + 5.5) return true;
    }
    for (const d of DUONG_XE) for (let i = 0; i < d.p.length - 1; i++) {
      const [x0, z0] = d.p[i], [x1, z1] = d.p[i + 1]; const vx = x1 - x0, vz = z1 - z0, L2 = vx * vx + vz * vz;
      const t = clamp(((x - x0) * vx + (z - z0) * vz) / L2, 0, 1); if (Math.hypot(x - x0 - vx * t, z - z0 - vz * t) < d.w / 2 + 6) return true;
    }
    if (x > SAN.x0 - 6 && z < SAN.z1 + 6 && z > SAN.z0 - 6) return true;   // thao trường
    for (const h of HV) if (Math.hypot(x - h.x, z - h.z) < h.banKinh + 5) return true;
    for (const [cx, cz] of CAY) if (Math.hypot(x - cx, z - cz) < 7) return true;   // tán rộng: không trồng sát nhau
    return false;
  };
  const ds = []; let thu = 0;
  while (ds.length < nCay && thu++ < 30000) {
    const vien = Math.random() < 0.6; let x, z;   // dày ở rìa khuôn viên, thưa ở giữa
    if (vien) { const k = Math.random() * 4 | 0; x = k < 2 ? (k ? R(-112, -104) : R(104, 112)) : R(-112, 112); z = k < 2 ? R(-320, 70) : (k === 2 ? R(-322, -308) : R(64, 72)); }
    else { x = R(-108, 108); z = R(-318, 66); }
    if (gan(x, z)) continue;
    CAY.push([x, z]); ds.push([x, z, R(0, 6.28), R(0.62, 0.95)]);
  }
  // V1.7: hàng cây ven hồ tàu thuyền (ngoài bờ kè 8–34 m)
  const cx = (HO.x0 + HO.x1) / 2, cz = (HO.z0 + HO.z1) / 2; let them = 0; thu = 0;
  while (them < (MOBILE ? 22 : 48) && thu++ < 6000) {
    const [bx, bz] = HO_BIEN[(Math.random() * HO_BIEN.length) | 0], l = Math.hypot(bx - cx, bz - cz), d = R(8, 34);
    const x = bx + (bx - cx) / l * d, z = bz + (bz - cz) / l * d;
    if (x > -112 || z > 70 || z < -336 || x < -515 || trongHo(x, z, -6) || gan(x, z)) continue;
    CAY.push([x, z]); ds.push([x, z, R(0, 6.28), R(0.62, 0.95)]); them++;
  }
  for (const [x, z] of CAY) vatCan(x, z, 0, 0, 0, 0.45, 0.45);
  napGLB('models/cay.glb').then((gl) => dungCay(gl, ds)).catch((e) => console.warn('Không nạp được cây', e));
}
// tán lá: pháp tuyến hướng ra từ tâm tán (ánh sáng mềm như một khối lá), màu xanh biến thiên theo độ cao, lay theo gió
const MAU_LA = [0x5c8c37, 0x4f7d30, 0x6b9840, 0x587f2e, 0x66903a];
function matLa() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uGio = GIO;
    sh.vertexShader = 'uniform float uGio;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 goc = vec3(instanceMatrix[3][0], 0.0, instanceMatrix[3][2]);
      float cao = max(0.0, position.y - 2.0);
      float pha = uGio * 1.2 + goc.x * 0.21 + goc.z * 0.17;
      transformed.x += (sin(pha) * 0.012 + sin(pha * 2.7 + position.y * 0.4) * 0.006) * cao;
      transformed.z += (cos(pha * 0.8) * 0.009 + sin(pha * 3.1 + position.x * 0.4) * 0.005) * cao;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace(/normal \*= faceDirection;/g, ''));   // hai mặt lá cùng sáng
  };
  return m;
}
function dungCay(gl, ds) {
  const MAT_THAN = new THREE.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 0.95 }), mLa = matLa(), mau = [];
  gl.scene.updateMatrixWorld(true);
  gl.scene.traverse((o) => {
    if (!o.isMesh) return; const la = /La/.test(o.material.name), geo = new THREE.BufferGeometry();
    for (const k of ['position', 'normal']) { const A = o.geometry.attributes[k], f = new Float32Array(A.count * 3); for (let i = 0; i < A.count; i++) { f[i * 3] = A.getX(i); f[i * 3 + 1] = A.getY(i); f[i * 3 + 2] = A.getZ(i); } geo.setAttribute(k, new THREE.BufferAttribute(f, 3)); }   // giải lượng tử (int16 chuẩn hoá) trước khi đổi toạ độ
    if (o.geometry.index) geo.setIndex(o.geometry.index.clone()); geo.applyMatrix4(o.matrixWorld);
    if (la) {
      geo.computeBoundingBox(); const bb = geo.boundingBox, c = new V3(); bb.getCenter(c); c.y = bb.min.y + (bb.max.y - bb.min.y) * 0.42;
      const Pp = geo.attributes.position, N = geo.attributes.normal, col = new Float32Array(Pp.count * 3), v = new V3(), base = new THREE.Color(MAU_LA[(parseInt(o.material.name.slice(-1)) || 0) % MAU_LA.length]);
      const sy = (bb.max.y - bb.min.y) / 2, sx = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2;
      for (let i = 0; i < Pp.count; i++) { v.fromBufferAttribute(Pp, i).sub(c); v.x /= sx; v.z /= sx; v.y /= sy; const L = v.length(); v.normalize(); N.setXYZ(i, v.x, v.y, v.z);
        const k = 0.55 + 0.45 * Math.min(1, L) + 0.25 * v.y + (Math.random() - 0.5) * 0.16; col[i * 3] = base.r * k; col[i * 3 + 1] = base.g * k; col[i * 3 + 2] = base.b * k; }
      N.needsUpdate = true; geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    }
    const ten = o.parent && o.parent !== gl.scene ? o.parent.name : o.name; let m = mau.find((q) => q.ten === ten); if (!m) { m = { ten, phan: [] }; mau.push(m); } m.phan.push({ geo, la });
  });
  if (!mau.length) return;
  // chia vị trí cho từng mẫu cây, mỗi mẫu một InstancedMesh thân + lá
  // tỉ lệ các mẫu: ưu tiên cây tán rộng, dày; bỏ mẫu thân mảnh lá thưa (Bark___0)
  const TL = { Bark___1: 3, Bottom_T: 2, Mossy_Tr: 3, Bark___S: 1, Sonnerat: 1, Walnut_L: 1 };
  const w = mau.map((m) => { const k = Object.keys(TL).find((t) => m.ten.includes(t)); return k ? TL[k] : 0; }), tong = w.reduce((a, b) => a + b, 0) || 1;
  const theo = mau.map(() => []); ds.forEach((d) => { let r = Math.random() * tong, k = 0; while (k < w.length - 1 && (r -= w[k]) > 0) k++; while (!w[k]) k = (k + 1) % w.length; theo[k].push(d); });
  const q = new THREE.Quaternion(), s = new V3(), p = new V3();
  mau.forEach((m, k) => { const vt = theo[k]; if (!vt.length) return;
    for (const ph of m.phan) {
      const im = new THREE.InstancedMesh(ph.geo, ph.la ? mLa : MAT_THAN, vt.length);
      vt.forEach(([x, z, r, sc], i) => { q.setFromAxisAngle(Y_UP, r); s.set(sc, sc * R(0.92, 1.08), sc); _m4.compose(p.set(x, 0, z), q, s); im.setMatrixAt(i, _m4); });
      im.castShadow = !MOBILE; im.receiveShadow = !MOBILE; im.instanceMatrix.needsUpdate = true; scene.add(im);
    } });
}

/* ---------------- nạp mô hình ---------------- */
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const napGLB0 = (u) => new Promise((ok, loi) => loader.load(u, ok, undefined, loi));
// Thu nhỏ ảnh vân sau khi nạp: điện thoại 512 px (ảnh phụ: pháp tuyến, nhám 256 px), máy tính tối đa 1024 px.
// 24 khí tài + 10 nhân vật để nguyên ảnh 1024–2048 px cần ~600 MB bộ nhớ đồ hoạ → điện thoại tràn bộ nhớ, trang tự tải lại, mô hình đen.
const VAN_DA = new WeakSet();
function thuNhoVan(t, lim) {
  if (!t || VAN_DA.has(t) || !t.image || !t.image.width) return; VAN_DA.add(t);
  const im = t.image; if (im.width <= lim && im.height <= lim) return;
  const k = lim / Math.max(im.width, im.height), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); if (im.close) im.close(); t.image = c; t.needsUpdate = true;
}
function thuNho(gl) {
  const L = MOBILE ? 512 : 1024, L2 = MOBILE ? 256 : 1024;
  gl.scene.traverse((o) => { if (!o.isMesh) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
    thuNhoVan(m.map, L); thuNhoVan(m.emissiveMap, L2); for (const k of ['normalMap', 'roughnessMap', 'metalnessMap', 'aoMap']) thuNhoVan(m[k], L2); } });
  return gl;
}
const napGLB = async (u) => thuNho(await napGLB0(u));
const CLIPS = {};
// Nhân vật tham quan (nv/*.glb — nướng bằng vietsu/tools/sa_ban/bao_tang_quan_su/bake_khach.py, mỗi tệp có 4 động tác:
// dung, di, chi (chỉ tay), ngoi (ngồi ghế xe; mông ở gốc toạ độ)). "nguoi_choi": có trong danh sách chọn; còn lại chỉ làm khách.
const MAU_NV = [
  { f: 'khach-nam', ten: 'Anh Nam', mo: 'áo sơ mi hoa', sc: 1, vai: [null], ao: 0x2f6b4f, da: 0xc89a7a },
  { f: 'nam-sg', ten: 'Anh Tư', mo: 'sơ mi sơ vin Sài Gòn', sc: 1, vai: [null], ao: 0x5d7890, da: 0xc99c7e },
  { f: 'linh-qdvn-b', ten: 'Anh bộ đội', mo: 'Quân đội nhân dân VN', sc: 1, vai: [null], ao: 0x4f5c34, da: 0xbf8f6c },
  { f: 'dan-nam-bo', ten: 'Chú Sáu', mo: 'áo bà ba Nam Bộ', sc: 1, vai: [null], ao: 0x4a3426, da: 0xb98763 },
  { f: 'khach-nu', ten: 'Chị Lan', mo: 'áo váy', sc: 1, vai: [null, 'vay_xanh', 'vay_do', 'vay_vang'], ao: 0x6c8fb0, da: 0xe0b394 },
  { f: 'khach-aodai', ten: 'Cô Mai', mo: 'áo dài trắng', sc: 1, vai: [null, 'aodai_hong', 'aodai_xanh', 'aodai_tim', 'aodai_cam'], ao: 0xeeeeee, da: 0xe3b799 },
  { f: 'nu-sg', ten: 'Chị Hoa', mo: 'áo dài Sài Gòn', sc: 1, vai: [null], ao: 0xd8641f, da: 0xe0b394 },
  { f: 'linh-qdvn-a', ten: 'Anh lính trẻ', mo: 'quân phục, đầu trần', sc: 1, vai: [null], ao: 0x4f5c34, da: 0xbf8f6c, khach: true },
];
// khách tham quan: ưu tiên người dân Nam Bộ, người Sài Gòn
const KHACH_MAU = [3, 1, 6, 0, 4, 5, 3, 1, 6, 2, 5, 7, 4, 3];
// nút chọn nhân vật (màn chờ + trong bảo tàng) dựng từ danh sách
for (const id of ['chonNv', 'chonNv2']) {
  const box = document.getElementById(id); box.innerHTML = '';
  MAU_NV.forEach((m, i) => { if (m.khach) return; const b = document.createElement('button'); b.dataset.nv = i; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', i === 0);
    if (i === 0 && id === 'chonNv') b.className = 'on'; b.innerHTML = '<b></b><small></small>'; b.querySelector('b').textContent = m.ten; b.querySelector('small').textContent = m.mo; box.appendChild(b); });
}
const NV_SRC = {};
const VAI = {}; const texL = new THREE.TextureLoader();
function vai(ten) { if (!VAI[ten]) { const t = texL.load(DUNG_CHUNG + 'tex/' + ten + '.webp'); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; VAI[ten] = t; } return VAI[ten]; }
async function napNguoi(i) { const k = MAU_NV[i].f; if (!NV_SRC[k]) NV_SRC[k] = napGLB('nv/' + k + '.glb'); return NV_SRC[k]; }
const MIXERS = [];
function taoNguoi(src, mau, vaiTen) {
  const inst = SkeletonUtils.clone(src.scene); const g = new THREE.Group(); g.add(inst); g.scale.setScalar(mau.sc);
  inst.traverse((o) => { if (o.isMesh) { o.castShadow = !MOBILE; o.frustumCulled = false; if (vaiTen && o.material && o.material.map) { o.material = o.material.clone(); o.material.map = vai(vaiTen); } } if (/^Sung_/.test(o.name)) o.visible = false; });
  const mixer = new THREE.AnimationMixer(inst); MIXERS.push(mixer); const acts = {};
  for (const ten of ['di', 'dung', 'chi', 'ngoi', 'lai', 'coi']) { const c = src.animations.find((a) => a.name === ten); if (!c) continue; const a = mixer.clipAction(c); a.play(); a.time = Math.random() * c.duration; a.setEffectiveWeight(ten === 'dung' ? 1 : 0); acts[ten] = a; }
  scene.add(g); return { g, mixer, acts, w: { di: 0, dung: 1, chi: 0, ngoi: 0, lai: 0, coi: 0 } };
}
// trộn động tác mượt theo trọng số đích
function tronDongTac(n, dich, dt, toc) {
  const k = 1 - Math.pow(0.0015, dt);
  for (const ten in n.acts) { n.w[ten] = lerp(n.w[ten], dich[ten] || 0, k); n.acts[ten].setEffectiveWeight(n.w[ten]); }
  if (n.acts.di) n.acts.di.timeScale = clamp(toc / TOC_GOC, 0.35, 2.9);
}

/* ---------------- hiện vật ---------------- */
const HV_MESH = [], QUAY_HV = [];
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
  const md = gl.scene;
  if (h.buom) { try { const gb = await napGLB('models/' + h.buom + '.glb'); gb.scene.name = 'buom'; md.add(gb.scene); } catch (e) { console.warn('Không nạp được buồm', h.buom, e); } }   // buồm rời (thuyền Rạch Gầm)
  md.traverse((o) => { if (o.isMesh) { o.castShadow = !MOBILE; o.receiveShadow = true; o.userData.hv = h.i; HV_MESH.push(o); } });
  // hộp bao chính xác theo đỉnh: hộp bao nhanh của three.js cộng cả biên độ khoá hình (morph) của xích → xe tăng bị nâng ~0,35 m, trông như bay
  const bb = new THREE.Box3().setFromObject(md, true), sz = bb.getSize(new V3()), tam = bb.getCenter(new V3());
  const be = h.be === false ? 0 : 0.35;
  const g = new THREE.Group(); g.position.set(h.x, h.nuoc ? MN : 0, h.z); g.rotation.y = h.yaw; scene.add(g);
  md.position.y = h.nuoc ? -(h.moc || 0) : be - bb.min.y; g.add(md); h.md = md; h.day = md.position.y;   // tàu thuyền: đường nước của mẫu nằm đúng mặt hồ
  if (h.nuoc) HO_NOI.push({ o: md, y0: md.position.y, ph: h.i * 1.7, lac: Math.min(1, 12 / (sz.z || 12)) });
  else if (be) { const m = hop(sz.x + 1.6, be, sz.z + 1.6, tam.x, be / 2, tam.z, MAT.beTong, g); m.userData.hv = h.i; HV_MESH.push(m); }
  // V1.8: máy bay đặt thẳng trên sân lát gạch chung (không còn ô sân riêng nổi trên cỏ)
  h.g = g; h.cx = tam.x; h.cz = tam.z; h.hx = sz.x / 2 + (be ? 0.8 : 0.2); h.hz = sz.z / 2 + (be ? 0.8 : 0.2); h.cao = h.nuoc ? bb.max.y - (h.moc || 0) + MN : sz.y + be;
  const [wx, wz] = chuyenHe(h, tam.x, tam.z); h.wx = wx; h.wz = wz;
  vatCan(h.x, h.z, h.yaw, tam.x, tam.z, h.hx, h.hz, h.i); h.vat = VAT[VAT.length - 1];
  // chỗ đứng xem: ra khỏi hộp về phía nút lối đi gần nhất
  const n = NUT[nutGan(wx, wz)]; const o = VAT[VAT.length - 1];
  let [lx, lz] = veLocal(o, n.x, n.z); const L = Math.hypot(lx, lz) || 1; lx /= L; lz /= L;
  const ra = 2.4; const t = Math.min((o.hx + ra) / (Math.abs(lx) || 1e-6), (o.hz + ra) / (Math.abs(lz) || 1e-6));
  const vx = tam.x + lx * t, vz = tam.z + lz * t; let [sx, sz2] = chuyenHe(h, vx, vz);
  if (Math.hypot(n.x - wx, n.z - wz) < Math.hypot(sx - wx, sz2 - wz)) { sx = n.x; sz2 = n.z; }
  h.xem = h.dung_xem ? new V3(h.dung_xem[0], 0, h.dung_xem[1]) : new V3(sx, 0, sz2);
  // biển tên đặt giữa hộp và chỗ đứng xem
  const tb = Math.min((o.hx + 0.9) / (Math.abs(lx) || 1e-6), (o.hz + 0.9) / (Math.abs(lz) || 1e-6));
  const bx = tam.x + lx * tb, bz = tam.z + lz * tb;
  const bien = new THREE.Group(); bien.position.set(bx, h.nuoc ? -MN : 0, bz); bien.rotation.y = Math.atan2(lx, lz); g.add(bien);
  hop(0.08, 0.9, 0.08, 0, 0.45, 0, MAT.den, bien);
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.59), new THREE.MeshStandardMaterial({ map: bienTen(h), roughness: 0.55 }));
  bm.position.set(0, 1.0, 0.02); bm.rotation.x = -0.5; bien.add(bm); bm.userData.hv = h.i; HV_MESH.push(bm);
  md.traverse((o) => { if (o.name === 'an_ten') QUAY_HV.push(o); });   // V1.9: ăng-ten ra-đa P-15 quét tròn ~6 vòng/phút
  h.san = true; taoNhan(h); veBanDoNen(); apChoChon();
}

/* ---------------- nhân vật người chơi ---------------- */
const NV = { n: null, pos: new V3(0, 0, 56.5), yaw: Math.PI, toc: 0, duong: [], sau: null, nhanh: false, cheDo: 1, chiT: 0, ket: 0, cu: new V3() };
const PHIM = {};
addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input,textarea')) return;
  const k = e.key.toLowerCase(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  PHIM[k] = true; if (e.shiftKey) PHIM.shift = true; if (/^(w|a|s|d|arrow)/.test(k)) dungTuDong(); if (k === 'g' && BAY.on && !e.repeat) doiCang(); if (k === 'escape') { if (BAY.on) ketThucBay(); else if (THUY.on) ketThucThuy(); else if (LT.on) ketThucLT(); else dongThe(); }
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
  if (BAY.on) { bayCapNhat(dt); return; }
  if (THUY.on) { thuyCapNhat(dt); return; }
  if (LT.on) { laiThu(dt); return; }
  if (XE.on) { laiXe(dt); return; }
  // hướng muốn đi: bàn phím / cần gạt (theo hướng nhìn của máy quay) hoặc đường đi tự động
  camera.getWorldDirection(_f); _f.y = 0; _f.normalize(); _r.set(-_f.z, 0, _f.x);
  let mx = 0, mz = 0;
  if (PHIM.w || PHIM.arrowup) mz += 1; if (PHIM.s || PHIM.arrowdown) mz -= 1; if (PHIM.d || PHIM.arrowright) mx += 1; if (PHIM.a || PHIM.arrowleft) mx -= 1;
  mx += JOY.x; mz -= JOY.y;
  let muonToc = 0; _d.set(0, 0, 0);
  const vDi = CHE_DO_DI[Math.min(2, N.cheDo + (PHIM.shift ? 1 : 0))].v;   // Shift: nhanh thêm một bậc
  if (Math.hypot(mx, mz) > 0.12) { _d.copy(_f).multiplyScalar(mz).addScaledVector(_r, mx); const l = Math.min(1, _d.length()); _d.normalize(); muonToc = vDi * l; N.duong.length = 0; }
  else if (N.duong.length) {
    const t = N.duong[0]; _d.set(t.x - N.pos.x, 0, t.z - N.pos.z); const L = _d.length();
    if (L < (N.duong.length > 1 ? 1.2 : 0.25)) { N.duong.shift(); if (!N.duong.length && N.sau) { const f = N.sau; N.sau = null; f(); } }
    else { _d.divideScalar(L); muonToc = TOUR.on ? Math.min(vDi, 2.5) : vDi; if (N.duong.length === 1) muonToc = Math.min(muonToc, 0.6 + L * 0.9); }
  }
  N.toc = lerp(N.toc, muonToc, 1 - Math.pow(0.002, dt));
  if (N.toc > 0.05 && _d.lengthSq() > 0) {
    // góc nhìn thứ nhất: thân quay theo hướng nhìn (kéo chuột), đi ngang được; chỉ đi tự động mới quay theo đường
    if (!CAM.mot || N.duong.length) { const muonYaw = Math.atan2(_d.x, _d.z); let dy = muonYaw - N.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); N.yaw += dy * (1 - Math.pow(0.0004, dt)); }
    const bx = N.pos.x + _d.x * N.toc * dt, bz = N.pos.z + _d.z * N.toc * dt; const truoc = N.pos.clone();
    if (!biChanBo(bx, bz)) N.pos.set(bx, 0, bz); else if (!biChanBo(bx, N.pos.z)) N.pos.x = bx; else if (!biChanBo(N.pos.x, bz)) N.pos.z = bz;
    // kẹt khi đi tự động: bỏ đường
    if (N.duong.length && truoc.distanceTo(N.pos) < N.toc * dt * 0.2) { N.ket += dt; if (N.ket > 0.8) { N.duong.length = 0; N.sau = null; N.ket = 0; } } else N.ket = 0;
  } else if (N.nhin) { let dy = N.nhin - N.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); N.yaw += dy * (1 - Math.pow(0.01, dt)); }
  if (N.toc > 0.3) N.nhin = null;
  N.chiT = Math.max(0, N.chiT - dt);
  // đứng đọc thẻ cạnh hiện vật: quay về hiện vật, chỉ tay vào hiện vật / biển
  const docThe = hvMo && hvMo.vat && N.toc < 0.3 && !N.duong.length && kcHop(hvMo.vat, N.pos.x, N.pos.z) < (hvMo.khu === 'may-bay' || hvMo.khu === 'tau-thuyen' ? 9 : 5);
  if (docThe && !CAM.mot) N.nhin = Math.atan2(hvMo.wx - N.pos.x, hvMo.wz - N.pos.z);
  const di = clamp(N.toc / 0.9, 0, 1);
  tronDongTac(N.n, N.chiT > 0 || docThe ? { chi: 1 } : { di: di, dung: 1 - di }, dt, Math.max(N.toc, 0.5));
  { const b0 = Math.floor((N.buoc || 0) * 2.2 / Math.PI); N.buoc = (N.buoc || 0) + N.toc * dt; if (Math.floor(N.buoc * 2.2 / Math.PI) !== b0 && N.toc > 0.3) buocChan(N.toc); }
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
  if (NGAM.tuDo) { controls.update(); return; }
  mayQuay0(dt);
  if (RUNG.v > 0.003) { RUNG.v *= Math.pow(0.02, dt); camera.position.x += R(-1, 1) * RUNG.v * 0.35; camera.position.y += R(-1, 1) * RUNG.v * 0.3; camera.position.z += R(-1, 1) * RUNG.v * 0.35; }
}
function mayQuay0(dt) {   // gỡ lỗi: máy quay tự do
  TAY.visible = false; veTayAnh(dt);
  if (CAM.mot && DA_VAO) { mayQuayMot(dt); if (!BAY.on) veBuongLai(); sun.position.copy(NV.pos).add(SUN_OFF); sun.target.position.copy(NV.pos); return; }
  if (BAY.g) {   // máy quay bám đuôi máy bay
    const B = BAY; _fw.set(0, 0, 1).applyQuaternion(B.q); const kc = Math.max(16, (B.dai || 6) * 3.4) * (B.truc ? 0.8 : 1);
    _cp.copy(B.pos).addScaledVector(_fw, -kc); _cp.y += (B.cao || 4) * 0.9 + kc * 0.18;
    _e.set(CAM.pitch * 0.6, CAM.yaw, 0); _cp.sub(B.pos).applyEuler(new THREE.Euler(0, CAM.yaw, 0)).add(B.pos);
    camera.position.lerp(_cp, 1 - Math.pow(0.004, dt)); if (camera.position.y < 1.5) camera.position.y = 1.5;
    camera.lookAt(_t.copy(B.pos).addScaledVector(_fw, 12));
    sun.position.copy(B.pos).add(SUN_OFF); sun.target.position.copy(B.pos); veBuongLai(); return;
  }
  if (NGAM.on && NGAM.h) {
    _t.set(NGAM.h.wx, NGAM.h.cao * 0.45, NGAM.h.wz); controls.target.lerp(_t, 1 - Math.pow(0.02, dt));
  } else {
    const d = new V3().subVectors(NV.pos, NV.cu); camera.position.add(d); NV.cu.copy(NV.pos);
    _t.set(NV.pos.x, THUY.on ? MN + THUY.camY : LT.on ? 2.2 + (LT.g ? LT.g.position.y : 0) : XE.on ? 1.8 + (XE.g ? XE.g.position.y : 0) : 1.55, NV.pos.z); controls.target.lerp(_t, NGAM.ve ? 1 - Math.pow(0.02, dt) : 1);
    if (NGAM.ve && controls.target.distanceTo(_t) < 0.05) NGAM.ve = false;
  }
  controls.update();
  if (camera.position.y < 0.6) camera.position.y = 0.6;
  if (LT.rung > 0) { LT.rung = Math.max(0, LT.rung - dt * 1.4); camera.position.x += R(-1, 1) * LT.rung * 0.4; camera.position.y += R(-1, 1) * LT.rung * 0.3; }
  sun.position.copy(NV.pos).add(SUN_OFF); sun.target.position.copy(NV.pos);
}
function batNgam(h) { NGAM.on = true; NGAM.h = h; controls.autoRotate = true; controls.autoRotateSpeed = 0.8; controls.maxDistance = 110; const r = Math.max(h.hx, h.hz) * 2.2 + 6; const v = new V3().subVectors(camera.position, controls.target).setLength(r); camera.position.set(h.wx + v.x, Math.max(h.cao * 0.9, 3) + r * 0.25, h.wz + v.z); $('#hvNgam').classList.add('on');
  // thẻ hiện ở giữa màn hình: khi ngắm quanh thì ẩn thẻ để xem được hình, thay bằng dải nút nhỏ
  { $('#theHv').hidden = true; document.body.classList.remove('co-the'); $('#ngamTen').textContent = '⟳ ' + h.ten; $('#ngamChip').hidden = false; } }
const HEP = () => innerWidth <= 760;
function tatNgam() { if (!NGAM.on) return; NGAM.on = false; NGAM.ve = true; controls.autoRotate = false; controls.maxDistance = 70; NV.cu.copy(NV.pos); const v = new V3().subVectors(camera.position, controls.target).setLength(9); camera.position.set(NV.pos.x + v.x, 1.55 + 4, NV.pos.z + v.z); $('#hvNgam').classList.remove('on'); $('#ngamChip').hidden = true; }

/* ---------------- chọn bằng chuột / chạm ---------------- */
const ray = new THREE.Raycaster(), _p2 = new THREE.Vector2(), matDat = new THREE.Plane(new V3(0, 1, 0), 0);
let bam = null;
canvas.addEventListener('pointerdown', (e) => { bam = { x: e.clientX, y: e.clientY, t: performance.now() }; if (DA_VAO && NHAC.on && NHAC.el.paused && !LT.on && !BAY.g) nhacPhat(); if (DA_VAO) amKhoi(); });
canvas.addEventListener('pointerup', (e) => {
  if (BAY.g) { bam = null; return; }
  if (LT.on || THUY.on) { if (bam && Math.hypot(e.clientX - bam.x, e.clientY - bam.y) < 7 && performance.now() - bam.t < 400) LT.banCho = true; bam = null; return; }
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

/* ---------------- giọng đọc giới thiệu khí tài ---------------- */
// Ưu tiên tệp audio/gioi-thieu/<mã>.mp3 (giọng chủ dự án tạo trên Vbee — xem vietsu/tools/sa_ban/bao_tang_quan_su/tao_voice_vbee.py);
// chưa có tệp thì đọc tạm bằng giọng tiếng Việt có sẵn của trình duyệt (nếu máy có).
const DOC = { el: new Audio(), h: null, may: false };
DOC.el.preload = 'none';
function vanBanDoc(h) {
  const cd = (h.chien_dich || []).map((i) => DL && DL.chien_dich[i] ? DL.chien_dich[i].ten : '').filter(Boolean);
  return `${h.ten}. ${h.loai}, nguồn gốc ${h.nguon_goc}. ${h.mo_ta}` + (cd.length ? ` Được sử dụng trong: ${cd.join(', ')}.` : '');
}
function nutDoc(on) { const b = $('#hvDoc'); if (!b) return; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.textContent = on ? '⏸ Dừng đọc' : '🔊 Nghe giới thiệu'; }
function dungDoc() { DOC.el.pause(); if (DOC.may && window.speechSynthesis) speechSynthesis.cancel(); DOC.may = false; DOC.h = null; nutDoc(false); }
function docGioiThieu(h) {
  dungDoc(); if (!h) return; DOC.h = h; nutDoc(true);
  const mayDoc = () => {
    const ss = window.speechSynthesis; if (!ss || DOC.h !== h) { nutDoc(false); return; }
    const gi = ss.getVoices().find((v) => /^vi/i.test(v.lang)); if (!gi) { nutDoc(false); return; }
    const u = new SpeechSynthesisUtterance(vanBanDoc(h)); u.voice = gi; u.lang = gi.lang; u.rate = 1; u.volume = AM_CAI.tat ? 0 : AM_CAI.doc; u.onend = () => { if (DOC.h === h) { DOC.h = null; nutDoc(false); } };
    DOC.may = true; ss.speak(u);
  };
  DOC.el.onended = () => { if (DOC.h === h) { DOC.h = null; nutDoc(false); } };
  DOC.el.onerror = () => { if (DOC.h === h) mayDoc(); };
  DOC.el.src = 'audio/gioi-thieu/' + h.ma + '.mp3'; DOC.el.volume = AM_CAI.tat ? 0 : AM_CAI.doc; DOC.el.play().catch(() => { if (DOC.h === h && !DOC.el.error) nutDoc(false); });
}
$('#hvDoc').onclick = () => { if (DOC.h) dungDoc(); else if (hvMo) docGioiThieu(hvMo); };

/* ---------------- giao diện ---------------- */
let hvMo = null;
function chonHV(h, diToiXem) {
  if (!h) return; hvMo = h; tatNgam();
  $('#hvKhu').textContent = 'Khu ' + KHU[h.khu].so + ' · ' + KHU[h.khu].ten;
  $('#hvTen').textContent = h.ten; const phe = $('#hvPhe'); phe.textContent = h.phe; phe.className = 'phe ' + h.lop;
  $('#hvLoai').textContent = h.loai; $('#hvGoc').textContent = h.nguon_goc; $('#hvKt').textContent = h.kich_thuoc + ' (theo mô hình)';
  $('#hvMoTa').textContent = h.mo_ta; $('#hvDen').textContent = XE.on ? '🚙 Lái tới' : '🚶 Đến xem';
  $('#hvBay').hidden = h.khu !== 'may-bay'; $('#hvBay').textContent = BAY_TS[h.ma] && BAY_TS[h.ma].truc ? '🚁 Bay thử' : '✈ Bay thử' + (BAY_TS[h.ma] && BAY_TS[h.ma].bom ? ' · thả bom' : '');
  { const b = $('#hvLaiThu'); b.hidden = !LAI_THU(h) && !THUY_TS[h.ma]; b.textContent = THUY_TS[h.ma] ? '⚓ Lái thử · thủy chiến' : h.ma === 'm46' ? '🎯 Bắn thử' : /^(t54b|pt76|m48a3|m41a3|m24|k63|m113)$/.test(h.ma) ? '🎮 Lái thử · bắn thử' : '🎮 Lái thử'; }
  const cd = $('#hvCd'); cd.innerHTML = '';
  for (const id of h.chien_dich) {
    const c = DL.chien_dich[id]; if (!c) continue; const el = document.createElement(c.url ? 'a' : 'span'); el.textContent = c.ten;
    if (c.url) { el.href = c.url; el.target = NHUNG || /^https?:/.test(c.url) ? '_blank' : '_self'; el.rel = 'noopener'; }
    cd.appendChild(el);
  }
  $('#theHv').hidden = false; $('#ganDay').hidden = true; document.body.classList.add('co-the'); if (DOC.h !== h) docGioiThieu(h);
  try { window.dispatchEvent(new CustomEvent('hls:hien-vat', { detail: h.ma })); } catch (_) {}   // V7.0: EXP khí tài (khong-gian/chung/tien-do.js)
  document.querySelectorAll('.dm-hv').forEach((b) => b.classList.toggle('on', +b.dataset.i === h.i));
  if (diToiXem && h.xem) diXem(h);
}
function diXem(h, sau) {
  diToi(h.xem, () => { if (!XE.on) { NV.nhin = Math.atan2(h.wx - NV.pos.x, h.wz - NV.pos.z); NV.chiT = 2.4; } if (sau) sau(); });
}
function dongThe() { try { window.dispatchEvent(new CustomEvent('hls:hien-vat', { detail: null })); } catch (_) {} dungDoc(); $('#theHv').hidden = true; document.body.classList.remove('co-the'); hvMo = null; tatNgam(); document.querySelectorAll('.dm-hv.on').forEach((b) => b.classList.remove('on')); }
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
function nutDi() { const b = $('#nutNhanh'); NV.nhanh = NV.cheDo === 2; b.textContent = XE.on ? (NV.nhanh ? '⏩ Xe chạy nhanh' : '🚙 Xe chạy vừa') : CHE_DO_DI[NV.cheDo].ten; b.classList.toggle('on', NV.cheDo === 2); b.title = 'Đổi tốc độ: đi chậm → đi nhanh → chạy'; }
$('#nutNhanh').onclick = () => { NV.cheDo = XE.on ? (NV.cheDo === 2 ? 1 : 2) : (NV.cheDo + 1) % 3; nutDi(); };

// nhãn nổi
const NHAN = [];
function taoNhan(h) { const el = document.createElement('div'); el.className = 'nhan ' + h.lop; el.textContent = h.ten_ngan || h.ten.replace(/^(Xe tăng hạng nhẹ|Xe tăng lội nước|Xe tăng|Xe bọc thép chở quân|Tiêm kích-bom|Tiêm kích|Cường kích|Trực thăng|Máy bay vận tải|Máy bay ném bom chiến lược|Pháo hạm|Pháo dã chiến|Xe kéo pháo|Xe tải|Xe) /, ''); el.onclick = () => { dungTuDong(); chonHV(h, true); }; $('#nhan').appendChild(el); NHAN.push({ h, el }); }
const _v = new V3();
function capNhatNhan() {
  const w = innerWidth, hh = innerHeight;
  for (const { h, el } of NHAN) {
    _v.set(h.wx, h.cao + 1.0, h.wz); const kc = _v.distanceTo(camera.position);
    const hien = kc < (h.khu === 'may-bay' || h.khu === 'tau-thuyen' ? 120 : 60) && hvMo !== h && !THUY.on;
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
  const nguong = b && (b.khu === 'may-bay' || b.khu === 'tau-thuyen') ? 6 : 3.5;
  ganHV = b && bd < nguong ? b : null;
  const el = $('#ganDay');
  if (ganHV && hvMo !== ganHV && NV.toc < 0.6 && !LT.on && !BAY.g && !THUY.on) { $('#ganTen').textContent = 'Đang xem: ' + ganHV.ten; el.hidden = false; } else el.hidden = true;
  // khu đang đứng (theo vị trí)
  const z = NV.pos.z, x = NV.pos.x; const kh = THUY.on ? 'thuy' : x > SAN.x0 - 12 ? 'san' : x < -106 ? 'tau-thuyen' : x < -42 && x > -100 && z > -100 && z < 46 ? 'phong-khong' : z > 27 ? null : z < -95 ? 'may-bay' : x < -4 ? 'thiet-giap' : x > 4 ? 'phao-xe' : 'giua';
  const chu = kh === 'thuy' ? 'Vùng tập trận thủy chiến · hồ Khu 4' : kh === 'san' ? 'Thao trường lái thử – bắn thử' : kh === 'giua' ? 'Khu 1 · Xe tăng – thiết giáp | Khu 2 · Pháo binh – xe vận tải' : kh ? 'Khu ' + KHU[kh].so + ' · ' + KHU[kh].ten : 'Cổng – quảng trường · tái dựng mô phỏng';
  if ($('#khuHien').textContent !== chu) $('#khuHien').textContent = chu;
}

// sơ đồ
const BD = $('#banDo'), bdk = BD.getContext('2d'); let bdNen = null;
const bdS = Math.min(BD.width / (GIOI.x1 - GIOI.x0), BD.height / (GIOI.z1 - GIOI.z0));
const bdX = (x) => BD.width / 2 + (x - (GIOI.x0 + GIOI.x1) / 2) * bdS, bdZ = (z) => BD.height / 2 + (z - (GIOI.z0 + GIOI.z1) / 2) * bdS;
function veBanDoNen() {
  bdNen = document.createElement('canvas'); bdNen.width = BD.width; bdNen.height = BD.height; const k = bdNen.getContext('2d');
  k.fillStyle = '#3c4a2a'; k.fillRect(0, 0, BD.width, BD.height);
  k.fillStyle = '#8d877a'; for (const [x0, x1, z0, z1] of LAT) k.fillRect(bdX(x0), bdZ(z0), (x1 - x0) * bdS, (z1 - z0) * bdS);
  k.strokeStyle = '#b55a3e'; k.lineCap = 'round';
  k.fillStyle = '#8a6f4c'; k.fillRect(bdX(SAN.x0), bdZ(SAN.z1), (SAN.x1 - SAN.x0) * bdS, (SAN.z1 - SAN.z0) * bdS);
  k.fillStyle = '#3f6f7c'; k.beginPath(); HO_BIEN.forEach(([x, z], i) => (i ? k.lineTo(bdX(x), bdZ(z)) : k.moveTo(bdX(x), bdZ(z)))); k.closePath(); k.fill();
  k.fillStyle = '#9b7a55'; k.fillRect(bdX(HO.ben.x0), bdZ(HO.ben.z - HO.ben.r), (-126 - HO.ben.x0) * bdS, Math.max(2, 2 * HO.ben.r * bdS));
  k.strokeStyle = '#5c5c5a'; k.lineCap = 'round';
  for (const d of DUONG_XE) { k.lineWidth = Math.max(2, d.w * bdS); k.beginPath(); d.p.forEach(([x, z], i) => (i ? k.lineTo(bdX(x), bdZ(z)) : k.moveTo(bdX(x), bdZ(z)))); k.stroke(); }
  k.strokeStyle = '#5c5c5a';
  for (const d of DUONG) { if (d.ben) continue; k.lineWidth = Math.max(2, d.w * bdS); k.beginPath(); d.p.forEach(([x, z], i) => (i ? k.lineTo(bdX(x), bdZ(z)) : k.moveTo(bdX(x), bdZ(z)))); k.stroke(); }
  for (const h of HV) { if (!h.san) continue; k.fillStyle = h.lop === 'ta' ? '#e07a5f' : '#8fb0d8'; const r = h.khu === 'may-bay' ? 3.2 : 2.4; k.beginPath(); k.arc(bdX(h.wx), bdZ(h.wz), r, 0, 7); k.fill(); }
}
// bản đồ nhỏ trận đánh: cả thao trường, đồi gò, xe địch (đỏ), Jeep địch (cam), xe ta (vàng)
let bdSan = null; const rdS = () => Math.min(BD.width / (SAN.x1 - SAN.x0), BD.height / (SAN.z1 - SAN.z0));
const rdX = (x) => (BD.width - (SAN.x1 - SAN.x0) * rdS()) / 2 + (x - SAN.x0) * rdS(), rdZ = (z) => (BD.height - (SAN.z1 - SAN.z0) * rdS()) / 2 + (z - SAN.z0) * rdS();
function veRadar() {
  if (!bdSan) { bdSan = document.createElement('canvas'); bdSan.width = BD.width; bdSan.height = BD.height; const k = bdSan.getContext('2d'); k.fillStyle = '#2b2418'; k.fillRect(0, 0, BD.width, BD.height);
    const S = rdS(); for (let x = SAN.x0; x < SAN.x1; x += 4) for (let z = SAN.z0; z < SAN.z1; z += 4) { const h = hDat(x + 2, z + 2); k.fillStyle = `rgb(${138 - h * 7},${111 + h * 2},${76 - h * 3})`; k.fillRect(rdX(x), rdZ(z), 4 * S + 0.6, 4 * S + 0.6); }
    k.strokeStyle = 'rgba(255,255,255,.35)'; k.strokeRect(rdX(SAN.x0), rdZ(SAN.z0), (SAN.x1 - SAN.x0) * S, (SAN.z1 - SAN.z0) * S); }
  bdk.drawImage(bdSan, 0, 0);
  const tamGiac = (x, z, yaw, mau, to) => { bdk.save(); bdk.translate(rdX(x), rdZ(z)); bdk.rotate(-yaw + Math.PI); bdk.fillStyle = mau; bdk.strokeStyle = '#140d06'; bdk.lineWidth = 1.2; bdk.beginPath(); bdk.moveTo(0, -to); bdk.lineTo(to * 0.75, to * 0.75); bdk.lineTo(-to * 0.75, to * 0.75); bdk.closePath(); bdk.fill(); bdk.stroke(); bdk.restore(); };
  for (const d of XE_DICH) { if (d.an) continue; if (!d.song) { bdk.fillStyle = '#555'; bdk.fillRect(rdX(d.pos.x) - 2, rdZ(d.pos.z) - 2, 4, 4); continue; } tamGiac(d.pos.x, d.pos.z, d.yaw, d.loai === 'jeep' ? '#ffa24a' : '#ff4a3a', d.loai === 'jeep' ? 4 : 5.5); }
  tamGiac(NV.pos.x, NV.pos.z, NV.yaw, '#ffd36b', 7);
  if (TRAN.on) { bdk.fillStyle = 'rgba(0,0,0,.55)'; bdk.fillRect(0, BD.height - 17, BD.width, 17); bdk.fillStyle = '#f2e6cc'; bdk.font = '600 11px system-ui'; bdk.fillText(`Địch: ${TRAN.tong - TRAN.diet} xe tăng`, 6, BD.height - 5); }
}
function veBanDo() {
  if (LT.on) { veRadar(); return; }
  if (THUY.on) {   // bản đồ vùng thủy chiến: tàu ta (vàng), tàu địch (đỏ)
    if (!bdNen) return; bdk.drawImage(bdNen, 0, 0);
    for (const t of [THUY.tau, ...THUY.dich]) { if (!t || !t.g.visible) continue; bdk.save(); bdk.translate(bdX(t.pos.x), bdZ(t.pos.z)); bdk.rotate(-t.yaw + Math.PI); bdk.fillStyle = !t.song ? '#555' : t === THUY.tau ? '#ffd36b' : '#ff4a3a'; bdk.strokeStyle = '#140d06'; bdk.lineWidth = 1.2;
      const to = t === THUY.tau ? 7 : 5.5; bdk.beginPath(); bdk.moveTo(0, -to); bdk.lineTo(to * 0.6, to * 0.75); bdk.lineTo(-to * 0.6, to * 0.75); bdk.closePath(); bdk.fill(); bdk.stroke(); bdk.restore(); }
    return;
  }
  if (!bdNen) return; bdk.drawImage(bdNen, 0, 0);
  bdk.fillStyle = 'rgba(255,255,255,.55)'; for (const n of KHACH) { bdk.fillRect(bdX(n.pos.x) - 1, bdZ(n.pos.z) - 1, 2, 2); }
  const x = bdX(NV.pos.x), y = bdZ(NV.pos.z); bdk.save(); bdk.translate(x, y); bdk.rotate(-NV.yaw + Math.PI);
  bdk.fillStyle = '#ffd36b'; bdk.strokeStyle = '#2a1d0c'; bdk.lineWidth = 1.5; bdk.beginPath(); bdk.moveTo(0, -7); bdk.lineTo(5, 5); bdk.lineTo(0, 2.5); bdk.lineTo(-5, 5); bdk.closePath(); bdk.fill(); bdk.stroke(); bdk.restore();
}
BD.addEventListener('click', (e) => {
  const r = BD.getBoundingClientRect(); const x = ((e.clientX - r.left) / r.width * BD.width - BD.width / 2) / bdS + (GIOI.x0 + GIOI.x1) / 2, z = ((e.clientY - r.top) / r.height * BD.height - BD.height / 2) / bdS + (GIOI.z0 + GIOI.z1) / 2;
  let b = null, bd = 14; for (const h of HV) if (h.san) { const d = Math.hypot(h.wx - x, h.wz - z); if (d < bd + Math.max(h.hx, h.hz) * 0.5) { bd = d; b = h; } }
  dungTuDong();
  if (b) { chonHV(b, true); return; }
  const n = NUT[nutGan(x, z)]; diToi(new V3(n.x, 0, n.z));
});

/* ---------------- tự tham quan ---------------- */
const TOUR = { on: false, i: 0, tg: null };
function batTour() {
  if (LT.on || BAY.g) return;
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
// V1.6: bỏ nhạc nền theo yêu cầu — chỉ còn âm thanh hiệu ứng (bước chân, động cơ, súng, nổ)
const NHAC = { on: false, el: { pause() {}, play() { return Promise.resolve(); }, paused: true, volume: 0 } };
function nhacPhat() {}
$('#ngamThongTin').onclick = () => { const h = NGAM.h; tatNgam(); if (h) chonHV(h, false); };
$('#ngamThoi').onclick = () => tatNgam();
// ghi chú về mô hình
$('#nutGhiChu').onclick = () => { $('#ghiChu').hidden = false; };
$('#dongGhiChu').onclick = () => { $('#ghiChu').hidden = true; };
$('#ghiChu').addEventListener('click', (e) => { if (e.target.id === 'ghiChu') $('#ghiChu').hidden = true; });
$('#nutNhanh').textContent = CHE_DO_DI[NV.cheDo].ten;

/* ---------------- ngồi xe Jeep tham quan ---------------- */
// Xe Jeep Willys MB (mẫu kho, mũi +Z, trái +X): người tham quan ngồi ghế lái bên trái, động tác ngoi.
const XE = { on: false, g: null, banh: [], v: 0, lai: 0, ket: 0, dang: false };
const GHE = new V3(0.32, 0.74, -0.32);     // khớp hông người lái (hệ xe); động tác lai (Driving) tay đặt lên vô lăng
const MAT_LAI = new V3(0.32, 1.45, -0.55);   // mắt người lái (hệ xe)
const VO_LANG = { c: new V3(0.32, 1.12, -0.02), r: 0.2 };   // vô lăng Jeep (hệ xe): tâm, bán kính vành
const SAN_XE = new THREE.Plane(new V3(0, 1, 0), -0.52);   // sàn xe Jeep (y = 0,52): phần chân thò xuống dưới sàn được cắt đi
renderer.localClippingEnabled = true;
function catChan(n, on) {   // vật liệu riêng cho người lái để cắt chân dưới sàn mà không ảnh hưởng khách cùng mẫu
  n.g.traverse((o) => { if (!o.isMesh) return; if (on) { if (!o.userData.matGoc) { o.userData.matGoc = o.material; o.material = o.material.clone(); o.material.clippingPlanes = [SAN_XE]; } }
    else if (o.userData.matGoc) { o.material.dispose(); o.material = o.userData.matGoc; delete o.userData.matGoc; } });
}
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
  if (BAY.g) { ketThucBay(); return; }
  if (XE.on || XE.dang || !NV.n) return; XE.dang = true; $('#nutXe').textContent = '🚙 Đang gọi xe…';
  try { await taoXe(); } catch (e) { console.warn(e); XE.dang = false; nutXe(); return; }
  if (LT.on) { XE.dang = false; nutXe(); return; }
  // V1.8: xe đỗ ngay chỗ đang đứng, cùng hướng — ghế lái (bên trái xe) trùng chỗ người đứng; chật thì dịch dần ra quanh đó
  const yaw = NV.yaw, c = Math.cos(yaw), s = Math.sin(yaw); let cho = null;
  for (const [dl, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1.5], [0, -1.5], [2, 0], [-2, 0], [1.5, 1.5], [-1.5, 1.5], [1.5, -1.5], [-1.5, -1.5], [3, 0], [-3, 0], [0, 3], [0, -3], [4, 0], [-4, 0]]) {
    const lx = -GHE.x + dl, x = NV.pos.x + lx * c + dz * s, z = NV.pos.z - lx * s + dz * c; if (!xeChan(x, z, yaw)) { cho = [x, z]; break; } }
  if (!cho) { XE.dang = false; nutXe(); thongBao('Chỗ này chật quá — ra chỗ rộng hơn rồi gọi xe'); return; }
  NV.pos.set(cho[0], 0, cho[1]);
  NV.duong.length = 0; NV.toc = 0; XE.v = 0; XE.lai = 0; XE.st = {};
  datTrenDat(XE.g, XE.st, NV.pos.x, NV.pos.z, NV.yaw, 1.6, 0.8); scene.add(XE.g);
  XE.g.add(NV.n.g); NV.n.g.position.copy(GHE); NV.n.g.rotation.set(0, 0, 0); NV.n.g.visible = !CAM.mot; catChan(NV.n, true);
  for (const k of ['lai', 'ngoi']) if (NV.n.acts[k]) { NV.n.w[k] = 1; NV.n.w.dung = NV.n.w.di = NV.n.w.chi = 0; for (const t in NV.n.acts) NV.n.acts[t].setEffectiveWeight(NV.n.w[t]); break; }
  XE.on = true; XE.dang = false; nutXe(); tatNgam(); if (CAM.mot) { CAM.pitch = -0.24; CAM.yaw = 0; } $('#nutCoi').hidden = false; thongBao(MOBILE ? 'Lên xe — cần gạt để lái, 📯 bấm còi' : 'Lên xe — W/A/S/D lái · H bấm còi · V ghế lái');
  const v = new V3().subVectors(camera.position, controls.target); if (v.length() < 11) { v.setLength(11); camera.position.copy(controls.target).add(v); }
}
function xuongXe() {
  if (!XE.on) return;
  if (NV.pos.x > SAN.x0 - 1) { thongBao('Đang trong thao trường — lái xe ra khỏi cổng thao trường rồi mới xuống xe'); return; }
  const c = Math.cos(NV.yaw), s = Math.sin(NV.yaw); let x = NV.pos.x, z = NV.pos.z;
  for (const d of [1.7, -1.7, 2.6, -2.6]) { const px = NV.pos.x + c * d, pz = NV.pos.z - s * d; if (!biChan(px, pz)) { x = px; z = pz; break; } }
  $('#nutCoi').hidden = true; catChan(NV.n, false); scene.add(NV.n.g); scene.remove(XE.g); XE.on = false; XE.v = 0; dongCo(false); NV.n.w.lai = NV.n.w.coi = NV.n.w.ngoi = 0;
  const d = new V3(x - NV.pos.x, 0, z - NV.pos.z); NV.pos.set(x, 0, z); camera.position.add(d); NV.cu.copy(NV.pos);
  NV.n.g.rotation.set(0, NV.yaw, 0); nutXe();
}
function nutXe() { const b = $('#nutXe'); b.textContent = XE.on ? '🚶 Xuống xe' : '🚙 Đi xe Jeep'; b.classList.toggle('on', XE.on); b.setAttribute('aria-pressed', XE.on); nutDi(); }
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
  datTrenDat(XE.g, XE.st || (XE.st = {}), N.pos.x, N.pos.z, N.yaw, 1.6, 0.8, dt);   // V1.8: bám mặt đất (đồi gò thao trường), nghiêng theo dốc
  N.toc = Math.abs(XE.v);
  if (PHIM.h && !XE.coiT) biCoi(); XE.coiT = Math.max(0, (XE.coiT || 0) - dt);
  tronDongTac(N.n, N.n.acts.lai ? (XE.coiT > 0 && N.n.acts.coi ? { coi: 1 } : { lai: 1 }) : { ngoi: 1 }, dt, 0.5);
  dongCo(true, Math.abs(XE.v) / XE_NHANH, Math.abs(vMuon) > 0.1 ? 1 : 0, true);
}
$('#nutCoi').onclick = () => { if (THUY.on) { if (!THUY.coiT) { THUY.coiT = 3; amPhat('coitau', 0.55); } } else if (XE.on && !XE.coiT) biCoi(); };
// còi xe: hai âm vuông (kiểu còi Jeep cũ) + động tác bấm còi
function biCoi() {
  XE.coiT = 1.6; if (NV.n.acts.coi) NV.n.acts.coi.time = 0; amKhoi(); const c = AM.ctx; if (!c) return; const t = c.currentTime;
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.13, t + 0.03); g.gain.setValueAtTime(0.13, t + 0.55); g.gain.linearRampToValueAtTime(0, t + 0.65);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; lp.connect(g); g.connect(AM.tron);
  for (const f of [392, 494]) { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(lp); o.start(t); o.stop(t + 0.7); }
}
// đổi nhân vật ngay trong bảo tàng
async function doiNV(i) {
  if (!NV.n || i === NV_CHON && NV.n) { moChonNV(false); return; }
  NV_CHON = i; try { localStorage.setItem('btqs-nv', i); } catch (_) {}
  const src = await napNguoi(i); const cu = NV.n; const moi = taoNguoi(src, MAU_NV[i], null);
  const cha = cu.g.parent || scene; cha.add(moi.g); moi.g.position.copy(cu.g.position); moi.g.rotation.copy(cu.g.rotation);
  if (XE.on) { catChan(moi, true); moi.w.lai = 1; moi.w.dung = 0; for (const t in moi.acts) moi.acts[t].setEffectiveWeight(moi.w[t]); moi.g.visible = !CAM.mot; }
  cha.remove(cu.g); const k = MIXERS.indexOf(cu.mixer); if (k >= 0) MIXERS.splice(k, 1); cu.mixer.stopAllAction();
  NV.n = moi; moChonNV(false); veChonNV();
}
function veChonNV() { document.querySelectorAll('#chonNv2 button').forEach((b) => { const on = +b.dataset.nv === NV_CHON; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); }
function moChonNV(on) { if (on) { $('#amLuong').hidden = true; $('#nutAm').classList.remove('on'); } $('#chonNvTrong').hidden = !on; $('#nutNv').classList.toggle('on', on); if (on) veChonNV(); }
$('#nutNv').onclick = () => moChonNV($('#chonNvTrong').hidden);
document.querySelectorAll('#chonNv2 button').forEach((b) => (b.onclick = () => doiNV(+b.dataset.nv)));

/* ---------------- âm thanh hiệu ứng (WebAudio): động cơ, pháo, súng máy, nổ ---------------- */
// Âm thanh lấy từ kho chung _KHO-CHUNG/nhac-nen (tiengdong.com), cắt + nén ở audio/sfx/.
const AM = { ctx: null, buf: {}, dc: null, tron: null };
function amKhoi() {
  if (AM.ctx) { if (AM.ctx.state === 'suspended') AM.ctx.resume().catch(() => {}); return; }
  try { AM.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return; }
  AM.tron = AM.ctx.createGain(); AM.tron.gain.value = 0.9; AM.tron.connect(AM.ctx.destination); apAm();
  // máy bay: qua bộ lọc thấp — ở buồng lái (góc nhìn thứ nhất) tiếng máy trầm, đục như nghe qua vỏ
  AM.may = AM.ctx.createBiquadFilter(); AM.may.type = 'lowpass'; AM.may.frequency.value = 16000; AM.may.connect(AM.tron);
  // V1.7: trước đây chỉ nạp 5 tệp nên tiếng máy bay, bom rơi, bom nổ không bao giờ phát — nạp đủ
  for (const k of ['dongco', 'phao', 'sungmay', 'no', 'trung', 'maybay', 'bomno', 'bomlon', 'phanluc', 'canhquat', 'tructhang', 'tructhang2', 'toenuoc', 'daibac', 'coitau', 'songnuoc'])
    fetch('audio/sfx/' + k + '.mp3').then((r) => r.arrayBuffer()).then((b) => AM.ctx.decodeAudioData(b)).then((b) => (AM.buf[k] = b)).catch(() => {});
}
// vòng lặp tổng hợp (phanluc, canhquat, tructhang…) lặp trọn tệp để nhịp cánh quạt không bị lệch ở chỗ nối
const LAP_TRON = new Set(['phanluc', 'canhquat', 'tructhang', 'tructhang2']);
function amPhat(k, vol = 1, toc = 1, lap = false, dich = null, tre = 0) {
  const c = AM.ctx, b = AM.buf[k]; if (!c || !b || document.hidden) return null;
  const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = toc; if (lap) { s.loop = true; if (!LAP_TRON.has(k)) { s.loopStart = 0.06; s.loopEnd = b.duration - 0.06; } }
  const g = c.createGain(); g.gain.value = vol; s.connect(g); g.connect(dich || AM.tron); s.start(c.currentTime + tre, lap ? Math.random() * b.duration * 0.9 : 0); return { s, g };
}
// tiếng nổ theo khoảng cách: âm tới trễ (340 m/s), xa thì nhỏ và đục (lọc thấp); gần thì rung máy quay
function amNo(p, k = 'no', to = 1) {
  const c = AM.ctx; if (!c || !AM.buf[k] || document.hidden) return;
  const kc = p.distanceTo(camera.position), tre = Math.min(2.2, kc / 340);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = clamp(18000 * Math.exp(-kc / 220), 520, 18000); lp.connect(AM.tron);
  const n = amPhat(k, clamp((1.35 - kc / 650) * to, 0.12, 1), R(0.9, 1.06), false, lp, tre);
  if (n) n.s.onended = () => lp.disconnect();
  const rung = clamp((1 - kc / (k === 'bomlon' ? 260 : 140)) * to, 0, 1) * (k === 'bomlon' ? 0.9 : 0.4);
  if (rung > 0.02) setTimeout(() => (RUNG.v = Math.max(RUNG.v, rung)), tre * 1000);
}
const RUNG = { v: 0 };   // rung máy quay (bom, đạn pháo nổ gần)
// tiếng bom rơi: còi rít trầm dần đúng bằng thời gian rơi dự tính (không dùng một tệp dài cố định)
let RIT = 0;
function amRit(tRoi, p) {
  const c = AM.ctx; if (!c || document.hidden || RIT >= 3 || p.distanceTo(camera.position) > 650) return null; RIT++;
  const t = c.currentTime, o = c.createOscillator(), g = c.createGain(), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 6;
  o.type = 'sine'; o.frequency.setValueAtTime(1650, t); o.frequency.exponentialRampToValueAtTime(380, t + tRoi);
  bp.frequency.setValueAtTime(1650, t); bp.frequency.exponentialRampToValueAtTime(380, t + tRoi);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + Math.min(0.6, tRoi * 0.3)); g.gain.linearRampToValueAtTime(0.16, t + tRoi * 0.95); g.gain.linearRampToValueAtTime(0, t + tRoi);
  o.connect(bp); bp.connect(g); g.connect(AM.tron); o.start(t); o.stop(t + tRoi + 0.05); o.onended = () => { RIT--; g.disconnect(); };
  return { s: o, g };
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
// tiếng bước chân (tổng hợp bằng WebAudio, không cần tệp): tiếng giẫm trầm + tiếng sột nhẹ trên mặt nhựa
let NHIEU = null;
function buocChan(toc) {
  const c = AM.ctx; if (!c || document.hidden) return; const t = c.currentTime, chay = toc > 3.3;
  if (!NHIEU) { NHIEU = c.createBuffer(1, c.sampleRate * 0.3, c.sampleRate); const d = NHIEU.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2); }
  const s = c.createBufferSource(); s.buffer = NHIEU; s.playbackRate.value = R(0.85, 1.15);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = chay ? 900 : R(520, 700); const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 70;
  const g = c.createGain(), v = (chay ? 0.55 : 0.36) * R(0.85, 1.1); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + (chay ? 0.13 : 0.17));
  s.connect(lp); lp.connect(hp); hp.connect(g); g.connect(AM.tron); s.start(t); s.stop(t + 0.25);
  const s2 = c.createBufferSource(); s2.buffer = NHIEU; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = R(2200, 3200); bp.Q.value = 0.8;
  const g2 = c.createGain(); g2.gain.setValueAtTime(0, t + 0.01); g2.gain.linearRampToValueAtTime(v * 0.16, t + 0.02); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  s2.connect(bp); bp.connect(g2); g2.connect(AM.tron); s2.start(t + 0.01); s2.stop(t + 0.15);
}
// V1.8: âm lượng (hiệu ứng / lời giới thiệu / tắt hết), nhớ trên máy
const AM_CAI = { hu: 0.9, doc: 1, tat: false };
try { Object.assign(AM_CAI, JSON.parse(localStorage.getItem('btqs-am') || '{}')); } catch (_) {}
function apAm(luu) {
  if (AM.tron) AM.tron.gain.setTargetAtTime(AM_CAI.tat ? 0 : AM_CAI.hu, AM.ctx.currentTime, 0.05);
  DOC.el.volume = AM_CAI.tat ? 0 : AM_CAI.doc; if (AM_CAI.tat && DOC.may && window.speechSynthesis) speechSynthesis.cancel();
  $('#amHu').value = Math.round(AM_CAI.hu / 0.9 * 100); $('#amDoc').value = Math.round(AM_CAI.doc * 100); $('#amTat').checked = AM_CAI.tat;
  $('#amHuSo').textContent = $('#amHu').value + '%'; $('#amDocSo').textContent = $('#amDoc').value + '%';
  const im = AM_CAI.tat || (AM_CAI.hu === 0 && AM_CAI.doc === 0); $('#nutAm').textContent = im ? '🔇' : '🔊'; $('#nutAm').classList.toggle('on', !$('#amLuong').hidden);
  if (luu) try { localStorage.setItem('btqs-am', JSON.stringify(AM_CAI)); } catch (_) {}
}
$('#amHu').oninput = (e) => { AM_CAI.hu = +e.target.value / 100 * 0.9; if (+e.target.value > 0) AM_CAI.tat = false; apAm(true); };
$('#amDoc').oninput = (e) => { AM_CAI.doc = +e.target.value / 100; if (+e.target.value > 0) AM_CAI.tat = false; apAm(true); };
$('#amTat').onchange = (e) => { AM_CAI.tat = e.target.checked; apAm(true); };
$('#nutAm').onclick = () => { const mo = $('#amLuong').hidden; $('#amLuong').hidden = !mo; $('#nutAm').setAttribute('aria-expanded', mo); if (mo) moChonNV(false); amKhoi(); apAm(); };
apAm();
// V1.8: thoát khỏi bảo tàng — dừng âm thanh, dừng vẽ 3D; khi nhúng trong Học Lịch Sử thì trang ngoài đóng khung bảo tàng
const TRANG_CHU = /\/khong-gian\//.test(location.pathname) ? '../../' : 'https://hoclichsu.com/';
let DA_THOAT = false;
function thoatBaoTang() {
  if (DA_THOAT) return; DA_THOAT = true; dungDoc(); dungTuDong(); $('#amLuong').hidden = true;
  if (AM.ctx) AM.ctx.suspend().catch(() => {});
  $('#veTrang').href = TRANG_CHU; $('#daThoat').hidden = false;
  if (NHUNG) try { window.parent.postMessage({ btqs: 'thoat' }, '*'); } catch (_) {}
}
$('#nutThoat').onclick = thoatBaoTang;
// 01/12/2026: nút ⏻ Thoát mở hộp hai lựa chọn dùng chung của mọi sa bàn (khong-gian/chung/thoat.js) — Không gian lịch sử / Trang chủ.
// Hộp mở: dừng giọng đọc, tự tham quan, âm thanh; bấm "Ở lại": chạy tiếp. thoatBaoTang() ở trên chỉ còn dùng khi không tải được thoat.js.
addEventListener('hls-thoat-mo', () => { dungDoc(); dungTuDong(); $('#amLuong').hidden = true; if (AM.ctx) AM.ctx.suspend().catch(() => {}); });
addEventListener('hls-thoat-dong', () => { if (AM.ctx) AM.ctx.resume().catch(() => {}); dongHo.getDelta(); });
$('#vaoLai').onclick = () => { DA_THOAT = false; $('#daThoat').hidden = true; if (AM.ctx) AM.ctx.resume().catch(() => {}); dongHo.getDelta(); };
let tbHen = 0;
function thongBao(t) { const el = $('#thongBao'); el.textContent = t; el.hidden = false; clearTimeout(tbHen); tbHen = setTimeout(() => (el.hidden = true), 2600); }

/* ---------------- lái thử – bắn thử ở thao trường ---------------- */
// Bản sao mẫu hiện vật đưa ra thao trường: xe xích quay tại chỗ, xích chạy (khoá hình chay1/chay2), bánh quay;
// xe bánh lốp đánh lái bánh trước; pháo kéo M-46 chỉ xoay hướng bắn. Tháp pháo, nòng ngắm theo hướng nhìn của máy quay.
const LT = { on: false, h: null, g: null, v: 0, w: 0, lai: 0, thapYaw: 0, nang: 0, napT: 0, smT: 0, smAm: null, giuSm: false, diem: 0, giat: 0, rung: 0, tro: null };
const LAI_THU = (h) => !/^(s75|coi60|coi82)$/.test(h.ma) && (h.khu === 'thiet-giap' || h.khu === 'phao-xe' || h.khu === 'phong-khong');
function kieuLT(h) { return h.ma === 'm46' ? 'keo' : /^(t54b|pt76|k63|m48a3|m41a3|m113|m24|ats59|lvtp5|ontos)$/.test(h.ma) ? 'xich' : 'banh'; }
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
  if (h && !h.md) { thongBao('Đang tải mô hình ' + h.ten + '… bấm lại sau giây lát'); return; }
  if (!h || LT.on) return;
  if (XE.on) xuongXe(); dungTuDong(); tatNgam(); dongThe(); amKhoi();
  LT.tro = { x: NV.pos.x, z: NV.pos.z, yaw: NV.yaw };
  chuyenCanh(() => {
    anBaoTang(true); nhacTamDung(true);
    const { g, B } = chuanBiLT(h); LT.g = g; LT.B = B; LT.h = h; LT.kieu = kieuLT(h);
    LT.v = 0; LT.w = 0; LT.lai = 0; LT.thapYaw = 0; LT.nang = 0; LT.napT = 0; LT.xd = [0, 0]; LT.giat = 0;
    LT.dai = (h.hz - (h.be === false ? 0.2 : 0.8)); LT.rong = (h.hx - (h.be === false ? 0.2 : 0.8));
    NV.n.g.visible = false; NV.duong.length = 0; NV.sau = null;
    datViTri(SAN.xp, SAN.zp, Math.PI / 2); LT.st = {}; datTrenDat(g, LT.st, NV.pos.x, NV.pos.z, NV.yaw, LT.dai, LT.rong); scene.add(g);
    const v = new V3().subVectors(camera.position, controls.target).setLength(Math.max(12, LT.dai * 2.4)); camera.position.copy(controls.target).add(v); camera.position.y = 4 + LT.dai * 0.6;
    controls.maxDistance = 60; LT.on = true; batXeDich(true);
    const sung = B.dau ? (B.sm ? 'pháo + súng máy' : 'pháo') : B.sm ? 'súng máy' : '';
    $('#ltTen').textContent = (LT.kieu === 'keo' ? 'Bắn thử: ' : 'Lái thử: ') + h.ten; $('#ltDiem').textContent = 'Trúng: 0'; LT.diem = 0; veHudTran();
    $('#ltGoiY').textContent = (MOBILE ? (LT.kieu === 'keo' ? 'Cần gạt: xoay pháo' : 'Cần gạt: lái xe') + ' · kéo màn hình để ngắm' : (LT.kieu === 'keo' ? 'A/D xoay pháo' : 'W/S tiến – lùi · A/D quay xe') + (B.thap ? ' · kéo chuột để ngắm, tháp pháo xoay theo' : ' · kéo chuột để ngắm'))
      + (B.dau ? (MOBILE ? '' : ' · Space / bấm chuột: bắn pháo') : '') + (B.sm ? (MOBILE ? '' : ' · giữ E: súng máy') : '') + (sung ? '' : ' · xe này không có vũ khí');
    $('#ltBan').hidden = !B.dau; $('#ltSm').hidden = !B.sm; $('#ltNut').hidden = !(B.dau || B.sm);
    $('#ltHud').hidden = false; document.body.classList.add('lai-thu'); NGAM_MUC.visible = !!(B.dau || B.sm);
    thongBao(TRAN.on ? 'Chọn độ khó để bắt đầu trận đánh' : LT.kieu === 'keo' ? 'Kéo để ngắm, bấm 🔥 Bắn' : 'Thao trường lái thử: chạy thử trên đồi gò');
  });
}
function ketThucLT() {
  if (!LT.on) return; giuSungMay(false);
  chuyenCanh(() => {
    scene.remove(LT.g); LT.g = null; LT.on = false; anBaoTang(false); nhacTamDung(false); NV.n.g.visible = !CAM.mot; batXeDich(false); dongCo(false); controls.maxDistance = 70;
    const t = LT.tro || { x: 0, z: 50, yaw: Math.PI }; datViTri(t.x, t.z, t.yaw); NV.n.g.position.copy(NV.pos); NV.n.g.rotation.y = NV.yaw;
    $('#ltHud').hidden = true; $('#ltNut').hidden = true; document.body.classList.remove('lai-thu'); NGAM_MUC.visible = false;
  });
}
function trongSan(x, z, r) { return x - r > SAN.x0 + 1 && x + r < SAN.x1 - 1 && z - r > SAN.z0 + 1 && z + r < SAN.z1 - 1; }
function ltChan(x, z, yaw) {
  const fx = Math.sin(yaw), fz = Math.cos(yaw), d = Math.max(0.5, LT.dai - LT.rong * 0.6), r = LT.rong * 0.95;
  for (const k of [-1, 0, 1]) { const px = x + fx * d * k, pz = z + fz * d * k; if (!trongSan(px, pz, r) || biChan(px, pz, r)) return true; }
  return vaChamXe(x, z, yaw, LT.dai, LT.rong, 'lt');
}
const _q = new THREE.Quaternion(), _w1 = new V3(), _w2 = new V3();
function laiThu(dt) {
  const N = NV, B = LT.B;
  let ga = 0, lai = 0;
  if (PHIM.w || PHIM.arrowup) ga += 1; if (PHIM.s || PHIM.arrowdown) ga -= 1; if (PHIM.a || PHIM.arrowleft) lai += 1; if (PHIM.d || PHIM.arrowright) lai -= 1;
  ga = clamp(ga - JOY.y, -1, 1); lai = clamp(lai - JOY.x, -1, 1); if (TRAN.ketThuc) { ga = 0; lai = 0; }
  { const doc = (hDat(N.pos.x + Math.sin(N.yaw) * 3, N.pos.z + Math.cos(N.yaw) * 3) - hDat(N.pos.x, N.pos.z)) / 3; ga *= clamp(1 - doc * Math.sign(ga || 1) * 1.4, 0.4, 1.2); }   // lên dốc chậm, xuống dốc nhanh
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
  datTrenDat(LT.g, LT.st || (LT.st = {}), N.pos.x, N.pos.z, N.yaw, LT.dai, LT.rong, dt); N.toc = Math.abs(LT.v);
  if (LT.kieu !== 'keo') dongCo(true, Math.abs(LT.v) / (LT.kieu === 'xich' ? 13 : 16), Math.abs(ga) > 0.1 || Math.abs(lai) > 0.1 ? 1 : 0, LT.kieu === 'banh');
  // bắn
  LT.napT = Math.max(0, LT.napT - dt);
  if (TRAN.ketThuc) { LT.banCho = false; LT.giuSm = false; }
  if ((PHIM[' '] || LT.banCho) && B.dau && LT.napT <= 0 && !TRAN.ketThuc) { LT.banCho = false; banPhao(); }
  LT.banCho = false;
  const giu = (PHIM.e || LT.giuSm) && !!B.sm && !TRAN.ketThuc; giuSungMay(giu);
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
    for (const t of MUC_TIEU) { if (t.ngaT > 0 || !t.g.visible) continue; const c = t.p; const ab = d.p.clone().sub(a), ac = c.clone().sub(a); const k = clamp(ac.dot(ab) / ab.lengthSq(), 0, 1); if (a.clone().addScaledVector(ab, k).distanceTo(c) < t.r) { trung = a.clone().addScaledVector(ab, k); mt = t; break; } }
    if (!trung) for (const xd of XE_DICH) { if (!xd.song || xd.an) continue; const c = _w2.copy(xd.g.position).setY(xd.g.position.y + (xd.loai === 'jeep' ? 1 : 1.4)); const ab = d.p.clone().sub(a), ac = c.clone().sub(a); const k = clamp(ac.dot(ab) / ab.lengthSq(), 0, 1); if (a.clone().addScaledVector(ab, k).distanceTo(c) < xd.r) { trung = a.clone().addScaledVector(ab, k); trungXeDich(xd, d.lon, trung); break; } }
    if (!trung) { const hd = hDat(d.p.x, d.p.z); if (d.p.y <= hd + 0.05) trung = d.p.clone().setY(hd + 0.1); }
    if (!trung && d.p.x > SAN.x1 - 6 && d.p.y < 4.5 && d.p.z < SAN.z1 && d.p.z > SAN.z0) trung = d.p.clone();   // ụ đất
    if (trung || d.t > 4) {
      scene.remove(d.m); DAN.splice(i, 1);
      if (!trung) continue;
      if (d.lon) { no(trung, 1); amNo(trung, 'no', 1);
        for (const xd of XE_DICH) if (xd.loai === 'jeep' && xd.song && !xd.an && xd.g.position.distanceTo(trung) < 5) noXeDich(xd); }
      else { khoi(trung, 1, 0.5, 0x8a7458); if (Math.random() < 0.3) amPhat('trung', 0.25, R(0.9, 1.3)); }
      if (mt && mt.g.visible && (d.lon || Math.random() < 0.12)) { mt.ngaT = 6; LT.diem++; $('#ltDiem').textContent = 'Trúng: ' + LT.diem; if (!d.lon) no(mt.p, 0.4); }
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
// cột nước khi đạn / bom rơi xuống hồ: bọt trắng bốc cao rồi đổ xuống + vòng sóng loang
function cotNuoc(p, to = 1) {
  const q = p.clone().setY(MN + 0.1);
  for (let i = 0; i < 3 + Math.round(to * 2); i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_MEM, color: 0xeef4f6, depthWrite: false, transparent: true, opacity: 0.9 }));
    s.position.copy(q).add(new V3(R(-0.6, 0.6) * to, 0, R(-0.6, 0.6) * to)); s.scale.set(1.6 * to, 6 * to, 1); scene.add(s); HU.push({ s, t: 0, het: R(1.1, 1.6), to: to * R(0.8, 1.2), loai: 'nuoc' }); }
  khoi(q, 2 + Math.round(to), 1.8 * to, 0xdfe8ea); songXung(q, to * 0.7, 0xdff0f2);
}
// sóng xung kích: vòng dẹt loang nhanh trên mặt đất / mặt nước
const VONG_G = new THREE.RingGeometry(0.75, 1, 40).rotateX(-Math.PI / 2);
function songXung(p, to = 1, mau = 0xb89a72) {
  const m = new THREE.Mesh(VONG_G, new THREE.MeshBasicMaterial({ color: mau, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }));
  m.position.copy(p).setY(p.y + 0.15); scene.add(m); HU.push({ s: m, t: 0, het: 0.9, to, loai: 'vong' });
}
function capNhatHieuUng(dt) {
  for (let i = HU.length - 1; i >= 0; i--) {
    const h = HU[i]; h.t += dt; const k = h.t / h.het;
    if (h.loai === 'chop') { h.s.material.opacity = 1 - k; h.s.scale.setScalar(h.to * (1 + k)); }
    else if (h.loai === 'khoi') { h.s.position.y += h.vy * dt; h.s.scale.setScalar(h.to * (1 + k * 2.2)); h.s.material.opacity = 0.7 * (1 - k); }
    else if (h.loai === 'nuoc') { const u = Math.sin(Math.min(1, k * 1.15) * Math.PI); h.s.scale.set(h.to * (1.6 + k * 1.4), h.to * (1 + u * 9), 1); h.s.position.y = MN + h.s.scale.y * 0.45; h.s.material.opacity = 0.9 * (1 - k * k); }
    else if (h.loai === 'vong') { h.s.scale.setScalar(h.to * (1 + k * 14)); h.s.material.opacity = 0.55 * (1 - k); }
    else { h.s.position.y += dt * 4 * (1 - k); h.s.scale.y = h.to * 6 * (1 + k); h.s.material.opacity = 0.85 * (1 - k); }
    if (k >= 1) { scene.remove(h.s); h.s.material.dispose(); HU.splice(i, 1); }
  }
  denNo.intensity *= Math.pow(0.0005, dt);
}
// điểm rơi dự kiến của phát bắn (vòng ngắm trên mặt đất)
const NGAM_MUC = new THREE.Mesh(new THREE.RingGeometry(0.7, 1.0, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff5a3a, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
NGAM_MUC.visible = false; NGAM_MUC.userData.giu = true; scene.add(NGAM_MUC);
function capNhatNgam() {
  const B = LT.B; if (!(B.dau || B.sm)) return; const h = new V3(); const p = B.dau ? nongTheGioi(B, h) : huongSungMay(B, h); if (!p) return;
  const v = h.multiplyScalar(B.dau ? 240 : 420), g = 9.8 * (B.dau ? 0.35 : 0.5), q = p.clone();
  for (let i = 0; i < 160; i++) { const a = q.clone(); v.y -= g * 0.02; q.addScaledVector(v, 0.02);
    for (const t of MUC_TIEU) if (t.ngaT <= 0 && t.g.visible && q.distanceTo(t.p) < t.r) { NGAM_MUC.position.set(t.p.x, hDat(t.p.x, t.p.z) + 0.12, t.p.z); NGAM_MUC.material.color.set(0x4cff7a); return; }
    for (const xd of XE_DICH) if (xd.song && !xd.an && q.distanceTo(_w2.copy(xd.g.position).setY(xd.g.position.y + 1.3)) < xd.r) { NGAM_MUC.position.set(xd.g.position.x, xd.g.position.y + 0.15, xd.g.position.z); NGAM_MUC.material.color.set(0x4cff7a); return; }
    const hq = hDat(q.x, q.z); if (q.y <= hq || q.x > SAN.x1 - 6) { NGAM_MUC.position.set(q.x, hq + 0.15, q.z); NGAM_MUC.material.color.set(0xff5a3a); return; } }
  NGAM_MUC.position.copy(q).setY(0.12);
}
$('#ltThoat').onclick = () => (THUY.on ? ketThucThuy() : ketThucLT());
$('#ltChoiLai').onclick = () => (THUY.on ? choiLaiThuy() : choiLai()); $('#ltRa').onclick = () => { $('#ltKq').hidden = true; if (THUY.on) ketThucThuy(); else ketThucLT(); };
$('#ltBan').addEventListener('pointerdown', (e) => { e.preventDefault(); LT.banCho = true; });
$('#ltSm').addEventListener('pointerdown', (e) => { e.preventDefault(); LT.giuSm = true; });
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) $('#ltSm').addEventListener(ev, () => (LT.giuSm = false));
$('#hvLaiThu').onclick = () => { if (!hvMo) return; if (hvMo.khu === 'tau-thuyen') batThuy(hvMo); else batLaiThu(hvMo); };

/* ---------------- trận đánh xe tăng ở thao trường (V1.4) ---------------- */
// Lái thử khí tài có vũ khí → trận "Battle Tank": 10 xe tăng địch, mỗi lúc 3–4 chiếc, xe địch bắn trả;
// phe ta (lớp 'ta') còn có 1–2 xe Jeep địch chạy quanh: một lính lái, hai lính đứng sau bắn súng trường.
// Diệt đủ 10 xe tăng = hoàn thành trải nghiệm khí tài đó (lưu trên máy). Xe, người không đi xuyên qua nhau.
const XE_DICH = [];                 // xe tăng + Jeep địch đang có trên sân
// vào thao trường: ẩn toàn bộ khuôn viên bảo tàng (nhà, cây, hiện vật, khách) cho nhẹ máy; ra thì hiện lại
const AN_DS = [];
function anBaoTang(on) {
  if (on) { if (AN_DS.length) return; for (const o of scene.children) if (o.visible && !o.isLight && o !== sun.target && !o.userData.giu) { o.visible = false; AN_DS.push(o); } }
  else { for (const o of AN_DS) o.visible = true; AN_DS.length = 0; }
}
// nhạc nền tạm dừng khi lái thử / bay thử (chỉ còn tiếng động cơ, súng, nổ)
function nhacTamDung(on) { if (on) NHAC.el.pause(); else if (NHAC.on && DA_VAO) nhacPhat(); }
const THAN_CHAY = new THREE.MeshStandardMaterial({ color: 0x1d1a17, roughness: 1 });
const TRAN = { on: false, tong: 5, diet: 0, daRa: 0, hp: 100, cho: 0, ketThuc: false, jeepCho: 0, diem: 0, doT: 0, choChon: false, cheDo: 'tang', doKho: 'tb' };
// độ khó: lech = độ toả đạn địch, nap = thời gian nạp đạn, sat = sát thương lên xe ta, toc = tốc độ xe địch
const DO_KHO = { de: { ten: 'Dễ', lech: 2.2, nap: 1.7, sat: 0.5, toc: 0.75 }, tb: { ten: 'Trung bình', lech: 1, nap: 1, sat: 1, toc: 1 }, kho: { ten: 'Khó', lech: 0.55, nap: 0.7, sat: 1.3, toc: 1.15 } };
const DK = () => DO_KHO[TRAN.doKho] || DO_KHO.tb;
// nhãn tên nổi trên đầu xe địch (luôn thấy, kể cả sau gò đất)
function nhanTen(chu, mau) {
  const c = document.createElement('canvas'), k = c.getContext('2d'); k.font = '700 30px system-ui, sans-serif'; const w = Math.ceil(k.measureText(chu).width) + 34; c.width = w; c.height = 50;
  k.font = '700 30px system-ui, sans-serif'; k.fillStyle = mau; k.beginPath(); k.roundRect ? k.roundRect(0, 0, w, 42, 12) : k.rect(0, 0, w, 42); k.fill();
  k.beginPath(); k.moveTo(w / 2 - 8, 41); k.lineTo(w / 2 + 8, 41); k.lineTo(w / 2, 50); k.fill(); k.fillStyle = '#fff'; k.textBaseline = 'middle'; k.fillText(chu, 17, 22);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, fog: false, sizeAttenuation: false, transparent: true }));
  const h = MOBILE ? 0.05 : 0.036; sp.scale.set(h * w / 50, h, 1); sp.center.set(0.5, 0); sp.renderOrder = 20; return sp;
}
const UP = new V3(0, 1, 0), _n1 = new V3(), _n2 = new V3(), _n3 = new V3();
// đặt khối xe lên mặt đất đồi gò: cao trung bình 4 điểm, ngóc/nghiêng theo dốc (mượt dần)
function datTrenDat(g, st, x, z, yaw, dai, rong, dt = 1) {
  const fx = Math.sin(yaw), fz = Math.cos(yaw), c = Math.cos(yaw), s = Math.sin(yaw);
  const hF = hDat(x + fx * dai, z + fz * dai), hB = hDat(x - fx * dai, z - fz * dai), hL = hDat(x + c * rong, z - s * rong), hR = hDat(x - c * rong, z + s * rong);
  const y = Math.max((hF + hB + hL + hR) / 4, hDat(x, z) - 0.15), ngoc = -Math.atan2(hF - hB, 2 * dai), nghieng = Math.atan2(hL - hR, 2 * rong), k = 1 - Math.pow(0.002, dt);
  st.y = st.y == null ? y : lerp(st.y, y, k); st.p = st.p == null ? ngoc : lerp(st.p, ngoc, k); st.r = st.r == null ? nghieng : lerp(st.r, nghieng, k);
  g.rotation.order = 'YXZ'; g.position.set(x, st.y, z); g.rotation.set(st.p, yaw, st.r);
}
// va chạm giữa các xe (và người trên xe): mỗi xe = 3 vòng tròn dọc thân
function vongXe(x, z, yaw, dai, rong) { const fx = Math.sin(yaw), fz = Math.cos(yaw), d = Math.max(0, dai - rong); return [[x + fx * d, z + fz * d], [x, z], [x - fx * d, z - fz * d]]; }
function vaChamXe(x, z, yaw, dai, rong, boQua) {
  const A = vongXe(x, z, yaw, dai, rong);
  const ds = XE_DICH.filter((d) => d !== boQua && d.g.visible && !d.an).map((d) => [d.pos.x, d.pos.z, d.yaw, d.dai, d.rong]);
  if (LT.on && boQua !== 'lt' && LT.g) ds.push([NV.pos.x, NV.pos.z, NV.yaw, LT.dai, LT.rong]);
  for (const [ox, oz, oy, od, or] of ds) { if (Math.hypot(ox - x, oz - z) > dai + od + 2) continue;
    for (const [ax, az] of A) for (const [bx, bz] of vongXe(ox, oz, oy, od, or)) if (Math.hypot(ax - bx, az - bz) < rong + or) return true; }
  return false;
}
function phePhe(h) { return h.lop === 'ta' ? 'ta' : 'dich'; }
// mẫu xe tăng địch: phe đối lập với xe người chơi
function mauDich() {
  const ds = LT.h && phePhe(LT.h) === 'ta' ? ['m48a3', 'm41a3', 'm24'] : ['t54b', 'pt76'];
  return ds.map((m) => HV.find((h) => h.ma === m)).filter((h) => h && h.md);
}
function taoXeTang(h) {
  const { g, B } = chuanBiLT(h); scene.add(g);
  const d = { loai: 'tang', h, g, B, pos: new V3(), yaw: 0, v: 0, vMax: R(4, 6), xd: [0, 0], song: true, chayT: 0, lua: [], st: {}, thapYaw: 0, nang: 0,
    napT: R(3.5, 6), dich: null, dichT: 0, dai: h.hz - 0.8, rong: h.hx - 0.8, r: Math.max(h.hx, h.hz) * 0.85, hp: /^(m48a3|t54b)$/.test(h.ma) ? 2 : 1 };
  XE_DICH.push(d); return d;
}
// chỗ xuất hiện: phía Đông / hai đầu sân, cách xe người chơi ≥ 110 m, không đè lên xe khác
function choXuatHien(dai, rong) {
  for (let i = 0; i < 60; i++) {
    const x = R(SAN.x1 - 110, SAN.x1 - 16), z = R(SAN.z0 + 16, SAN.z1 - 16);
    if (Math.hypot(x - NV.pos.x, z - NV.pos.z) < 110 || biChan(x, z, rong + 1) || vaChamXe(x, z, 0, dai + 3, rong + 3, null)) continue;
    return [x, z];
  }
  return [SAN.x1 - 30, R(SAN.z0 + 30, SAN.z1 - 30)];
}
function raXeTang() {
  const mau = mauDich(); if (!mau.length) return;
  const h = mau[TRAN.daRa % mau.length]; let d = XE_DICH.find((x) => x.loai === 'tang' && x.an && x.h === h);
  if (!d) d = taoXeTang(h);
  const [x, z] = choXuatHien(d.dai, d.rong); d.pos.set(x, 0, z); d.yaw = Math.atan2(NV.pos.x - x, NV.pos.z - z); d.st = {}; d.hp = /^(m48a3|t54b)$/.test(h.ma) ? 2 : 1;
  d.song = true; d.an = false; d.g.visible = true; d.chayT = 0; d.napT = R(4, 7) * DK().nap; d.dich = null; d.thapYaw = 0; d.vMax = R(4, 6) * DK().toc; if (TRAN.doKho === 'de') d.hp = 1;
  if (!d.nhan) { d.nhan = nhanTen(h.ten.replace(/^Xe tăng (hạng nhẹ |chủ lực )?/, '').replace(/^Xe /, ''), 'rgba(176,40,28,.92)'); scene.add(d.nhan); } d.nhan.visible = true;
  d.g.traverse((o) => { if (o.isMesh && o.userData.matGoc) { o.material = o.userData.matGoc; delete o.userData.matGoc; } });
  if (d.B.thap) { d.B.thap.position.copy(d.B.thap.userData.p0); d.B.thap.rotation.copy(d.B.thap.userData.r0); }
  for (const l of d.lua) scene.remove(l); d.lua.length = 0;
  datTrenDat(d.g, d.st, x, z, d.yaw, d.dai, d.rong); khoi(d.pos.clone().setY(hDat(x, z) + 1), 4, 3, 0xbfb6a4);
  TRAN.daRa++;
}
// Jeep địch: lính lái (động tác lái xe) + 2 lính đứng thùng sau cầm M16 (động tác DungBan)
// kíp lính theo phe đối lập với xe người chơi: xe phe ta lái → lính VNCH (M16); xe Mỹ/VNCH lái → lính QĐND (AK)
let JEEP_SRC = null; const LINH = {};
async function napJeepDich(phe) {
  if (!JEEP_SRC) JEEP_SRC = napGLB('models/jeep_mb.glb');
  if (!LINH[phe]) LINH[phe] = Promise.all(phe === 'vnch' ? [napGLB('nv/linh-vnch.glb'), napGLB('nv/linh-vnch-ban.glb')] : [napNguoi(7), napGLB('nv/linh-qdnd-ban.glb')]);
  const [ll, lb] = await LINH[phe]; return [await JEEP_SRC, ll, lb];
}
async function taoJeepDich() {
  const phe = phePhe(LT.h) === 'ta' ? 'vnch' : 'qdnd'; const [j, ll, lb] = await napJeepDich(phe); if (!TRAN.on) return;
  const g = new THREE.Group(); const xe = j.scene.clone(true); g.add(xe); scene.add(g); g.visible = false;
  const banh = []; xe.traverse((o) => { if (o.isMesh) { o.castShadow = !MOBILE; } if (/^banh_(truoc|sau)/.test(o.name)) { o.rotation.order = 'YXZ'; banh.push({ o, r: +o.userData.ban_kinh || 0.37, truoc: /truoc/.test(o.name), y0: o.rotation.y }); } });
  const cat = new THREE.Plane(new V3(0, 1, 0), 0), mx = [];
  const linh = (src, clip, p, ry, cao) => { const o = SkeletonUtils.clone(src.scene); const bb = new THREE.Box3().setFromObject(o); const k = cao ? cao / (bb.max.y - bb.min.y) : 1;
    o.scale.setScalar(k); o.position.copy(p); o.rotation.y = ry; g.add(o); const m = new THREE.AnimationMixer(o); const c = src.animations.find((a) => a.name === clip); if (c) m.clipAction(c).play(); mx.push(m); MIXERS.push(m);
    o.traverse((q) => { if (q.isMesh) { q.castShadow = !MOBILE; q.frustumCulled = false; } }); return o; };
  const lai = linh(ll, 'lai', GHE, 0, 0);
  lai.traverse((q) => { if (q.isMesh) { q.material = q.material.clone(); q.material.clippingPlanes = [cat]; } });   // chân lính lái không thò xuống dưới sàn
  const ban = [linh(lb, 'DungBan', new V3(0.42, 0.55, -1.05), 0, 1.62), linh(lb, 'DungBan', new V3(-0.42, 0.55, -1.15), 0, 1.62)];
  const d = { loai: 'jeep', g, banh, cat, mx, ban, pos: new V3(), yaw: 0, v: 0, vMax: R(8.5, 11), song: false, an: true, chayT: 0, lua: [], st: {}, lai: 0,
    napT: R(1, 2), loatT: 0, dich: null, dichT: 0, dai: 1.65, rong: 0.85, r: 1.8, hp: 5 };
  d.nhan = nhanTen(phe === 'vnch' ? 'Jeep địch · lính VNCH' : 'Jeep địch · bộ đội', 'rgba(196,110,24,.92)'); d.nhan.visible = false; scene.add(d.nhan);
  XE_DICH.push(d); return d;
}
function raJeep(d) {
  const [x, z] = choXuatHien(d.dai, d.rong); d.pos.set(x, 0, z); d.yaw = R(0, 6.28); d.st = {}; d.hp = TRAN.doKho === 'de' ? 3 : 5; d.song = true; d.an = false; d.g.visible = true; d.chayT = 0; d.v = 0; d.vMax = R(8.5, 11) * DK().toc; d.nhan.visible = true;
  if (TRAN.cheDo === 'jeep') TRAN.daRa++;
  d.g.traverse((o) => { if (o.isMesh && o.userData.matGoc) { o.material = o.userData.matGoc; delete o.userData.matGoc; } });
  for (const b of d.ban) { b.visible = true; b.rotation.x = 0; b.position.y = 0.55; } for (const l of d.lua) scene.remove(l); d.lua.length = 0;
}
// xe bọc thép chở quân (M113, K-63) chỉ đấu với xe Jeep; xe tăng, pháo: 5 xe tăng (2 chiếc cùng lúc) + 1 Jeep
function batDauTran() {
  const B = LT.B; TRAN.on = !!(B.dau || B.sm); TRAN.diet = 0; TRAN.daRa = 0; TRAN.hp = 100; TRAN.cho = 2.5; TRAN.ketThuc = false; TRAN.diem = 0; TRAN.jeepCho = 3;
  TRAN.cheDo = /bọc thép/i.test(LT.h.loai) ? 'jeep' : 'tang'; TRAN.tong = 5;
  for (const t of MUC_TIEU) t.g.visible = !TRAN.on;   // trận đánh: cất bia tập
  veHudTran(); $('#ltMau').hidden = !TRAN.on; $('#ltKq').hidden = true;
  if (!TRAN.on) return;
  const coJeep = XE_DICH.filter((d) => d.loai === 'jeep').length, canJeep = TRAN.cheDo === 'jeep' ? 2 : 1;
  for (let i = coJeep; i < canJeep; i++) taoJeepDich();
  TRAN.choChon = true; $('#ltDoKhoMoTa').textContent = TRAN.cheDo === 'jeep' ? `${LT.h.ten}: tiêu diệt ${TRAN.tong} xe Jeep địch (mỗi lúc 2 chiếc).` : `${LT.h.ten}: tiêu diệt ${TRAN.tong} xe tăng địch (mỗi lúc 2 chiếc) và xe Jeep địch.`;
  document.querySelectorAll('#ltDoKho button').forEach((b) => b.classList.toggle('on', b.dataset.do === TRAN.doKho)); $('#ltDoKho').hidden = false;
}
document.querySelectorAll('#ltDoKho button').forEach((b) => (b.onclick = () => {
  TRAN.doKho = b.dataset.do; try { localStorage.setItem('btqs-dokho', TRAN.doKho); } catch (_) {}
  if (THUY.on) { $('#ltDoKho').hidden = true; THUY.choChon = false; THUY.cho = 1.5; amKhoi(); thongBao(`⚔ ${DK().ten}: đánh chìm ${THUY.tong} tàu thuyền địch — tàu địch sẽ quay mạn bắn trả!`); return; }
  $('#ltDoKho').hidden = true; TRAN.choChon = false; TRAN.cho = 1.5; TRAN.jeepCho = 2; amKhoi();
  thongBao(`⚔ ${DK().ten}: tiêu diệt ${TRAN.tong} ${TRAN.cheDo === 'jeep' ? 'xe Jeep' : 'xe tăng'} địch — xe địch sẽ bắn trả!`);
}));
try { const k = localStorage.getItem('btqs-dokho'); if (DO_KHO[k]) TRAN.doKho = k; } catch (_) {}
function donTran() {
  TRAN.on = false; TRAN.choChon = false; $('#ltDoKho').hidden = true; for (const d of XE_DICH) { scene.remove(d.g); if (d.nhan) scene.remove(d.nhan); for (const l of d.lua) scene.remove(l); if (d.mx) for (const m of d.mx) { const k = MIXERS.indexOf(m); if (k >= 0) MIXERS.splice(k, 1); } }
  XE_DICH.length = 0; for (const d of DAN_DICH) scene.remove(d.m); DAN_DICH.length = 0; for (const t of MUC_TIEU) t.g.visible = true;
  $('#ltKq').hidden = true; $('#ltMau').hidden = true; $('#ltDo').style.opacity = 0;
}
function veHudTran() {
  if (TRAN.on) $('#ltDiem').textContent = `Diệt ${TRAN.diet}/${TRAN.tong} ${TRAN.cheDo === 'jeep' ? 'Jeep' : 'xe tăng'}` + (TRAN.diem ? ` · ${TRAN.diem}đ` : '');
  const m = $('#ltMau i'); if (m) { m.style.width = Math.max(0, TRAN.hp) + '%'; m.style.background = TRAN.hp > 55 ? '#6ccf6a' : TRAN.hp > 25 ? '#e0b43a' : '#e0503a'; }
}
function noXeDich(d, diem = true) {
  if (!d.song) return; d.song = false; d.chayT = d.loai === 'jeep' ? 9 : 14;
  const p = d.g.position.clone().setY(d.g.position.y + 1.3); no(p, d.loai === 'jeep' ? 1.2 : 1.8); amNo(p, 'bomlon', 0.8);
  d.g.traverse((o) => { if (o.isMesh) { if (!o.userData.matGoc) o.userData.matGoc = o.material; o.material = THAN_CHAY; } });
  if (d.B && d.B.thap) { d.B.thap.position.y += 0.9; d.B.thap.rotation.z += R(-0.4, 0.4); d.B.thap.rotation.x += 0.25; }
  if (d.ban) for (const b of d.ban) b.visible = false; if (d.nhan) d.nhan.visible = false;
  for (let i = 0; i < (d.loai === 'jeep' ? 3 : 6); i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_MEM, color: 0xff8a2a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.userData = { ph: R(0, 6), o: new V3(R(-1.2, 1.2) * d.rong, R(1, 2.2), R(-1.4, 1.4) * d.dai * 0.6) }; scene.add(s); d.lua.push(s); }
  if (!diem) return;
  if (d.loai === 'tang') {
    TRAN.diet++; TRAN.diem += 100; thongBao(`💥 Tiêu diệt ${d.h.ten.replace(/^Xe tăng (hạng nhẹ )?/, '')}! (${TRAN.diet}/${TRAN.tong})`);
    if (TRAN.diet >= TRAN.tong) setTimeout(() => ketQuaTran(true), 2200);
  } else if (TRAN.cheDo === 'jeep' && TRAN.on) {
    TRAN.diet++; TRAN.diem += 100; thongBao(`💥 Tiêu diệt xe Jeep địch! (${TRAN.diet}/${TRAN.tong})`); if (TRAN.diet >= TRAN.tong) setTimeout(() => ketQuaTran(true), 2200);
  } else { TRAN.diem += 40; thongBao('💥 Tiêu diệt xe Jeep địch! (+40)'); }
  if (!TRAN.on) { LT.diem += 3; $('#ltDiem').textContent = 'Trúng: ' + LT.diem; }
  veHudTran();
}
function trungXeDich(d, lon, p) {   // đạn người chơi trúng xe địch
  if (!d.song) return;
  if (d.loai === 'jeep') { d.hp -= lon ? 5 : 1; if (d.hp <= 0) noXeDich(d); else chop(p, 0.6); return; }
  if (!lon) { chop(p, 0.5); if (Math.random() < 0.3) amPhat('trung', 0.3, R(1.2, 1.5)); return; }
  d.hp -= 1; if (d.hp <= 0) noXeDich(d); else { no(p, 0.8); khoi(p, 3, 1.5, 0x3a3430); thongBao('Trúng! Xe địch còn chạy — bắn tiếp'); }
}
// đạn xe địch
const DAN_DICH = []; const vetDichM = new THREE.MeshBasicMaterial({ color: 0xff9a5a, transparent: true, opacity: 0.95, fog: false });
function nongDich(d, dich) {
  d.g.updateMatrixWorld(true); const B = d.B;
  if (B && B.dau && B.nong) { const p = new V3(); B.dau.getWorldPosition(p); return p; }
  return d.g.position.clone().add(_n1.set(0, 2, 0));
}
function banDich(d, lon) {
  const p = lon ? nongDich(d) : d.ban[(Math.random() * 2) | 0].localToWorld(new V3(0, 1.35, 0.4));
  const muc = LT.g.position.clone().add(_n2.set(0, 1.2, 0)); const kc = p.distanceTo(muc), v = lon ? 170 : 300, g = 9.8 * (lon ? 0.35 : 0.5);
  muc.addScaledVector(_n3.set(Math.sin(NV.yaw), 0, Math.cos(NV.yaw)), LT.v * kc / v * R(0.3, 0.9));   // đón đầu một phần
  const h = muc.sub(p).normalize(); h.y += 0.5 * g * kc / (v * v);
  const lech = ((lon ? 0.006 : 0.02) + kc / 9000 + Math.abs(LT.v) * 0.0018) * DK().lech; h.x += R(-lech, lech); h.y += R(-lech, lech) * 0.6; h.z += R(-lech, lech); h.normalize();
  const m = new THREE.Mesh(vetG, vetDichM); m.scale.set(lon ? 2 : 0.6, lon ? 2 : 0.6, lon ? 6 : 3); scene.add(m);
  DAN_DICH.push({ m, p: p.clone(), v: h.multiplyScalar(v), lon, t: 0, g });
  const am = clamp(1 - p.distanceTo(camera.position) / 320, 0.12, 0.8);
  if (lon) { chop(p.clone().addScaledVector(h.clone().normalize(), 1), 2.2); khoi(p, 3, 1.8, 0xc9c2b4); amPhat('phao', am, R(0.9, 1.05)); }
  else if (Math.random() < 0.5) { const n = amPhat('sungmay', am * 0.45, R(1.3, 1.6)); if (n) setTimeout(() => amDung(n, 0.05), 160); }
}
function capNhatDanDich(dt) {
  if (!LT.g) return; const tam = LT.g.position.clone().add(_n1.set(0, 1.2, 0)), rr = (LT.dai + LT.rong) / 2 + 0.25;
  for (let i = DAN_DICH.length - 1; i >= 0; i--) {
    const d = DAN_DICH[i]; d.t += dt; const a = d.p.clone(); d.v.y -= d.g * dt; d.p.addScaledVector(d.v, dt);
    d.m.position.copy(d.p).lerp(a, 0.5); d.m.lookAt(_n2.copy(d.p).add(d.v));
    let trung = null, xe = false;
    const ab = _n2.copy(d.p).sub(a), k = clamp(_n3.copy(tam).sub(a).dot(ab) / ab.lengthSq(), 0, 1), q = a.clone().addScaledVector(ab, k);
    if (!TRAN.ketThuc && q.distanceTo(tam) < rr) { trung = q; xe = true; }
    else { const h = hDat(d.p.x, d.p.z); if (d.p.y <= h + 0.05) trung = d.p.clone().setY(h + 0.1); }
    if (!trung && d.p.x > SAN.x1 - 6 && d.p.y < 4.5) trung = d.p.clone();
    if (trung || d.t > 4) {
      scene.remove(d.m); DAN_DICH.splice(i, 1); if (!trung) continue;
      if (d.lon) { no(trung, xe ? 1.2 : 0.9); amNo(trung, 'no', 1); }
      else { khoi(trung, 1, 0.4, 0x8a7458); if (xe) { chop(trung, 0.4); if (Math.random() < 0.5) amPhat('trung', 0.35, R(1.3, 1.7)); } }
      const gan = !xe && d.lon && trung.distanceTo(tam) < 5;
      if (xe || gan) biTrung((d.lon ? (xe ? R(17, 25) : 6) : 1.2) * DK().sat);
    }
  }
}
function biTrung(sat) {
  if (!TRAN.on || TRAN.ketThuc) return; TRAN.hp -= sat; veHudTran(); LT.rung = Math.max(LT.rung, sat > 5 ? 0.6 : 0.12);
  const el = $('#ltDo'); el.style.transition = 'none'; el.style.opacity = sat > 5 ? 0.75 : 0.3; requestAnimationFrame(() => { el.style.transition = 'opacity .9s'; el.style.opacity = 0; });
  if (sat > 5) thongBao(TRAN.hp > 0 ? `⚠ Xe trúng đạn pháo! Giáp còn ${Math.max(0, Math.round(TRAN.hp))}%` : '🔥 Xe bị bắn cháy!');
  if (TRAN.hp <= 0) {
    TRAN.ketThuc = true; no(LT.g.position.clone().setY(LT.g.position.y + 1.5), 2); amPhat('bomno', 1, 0.95);
    LT.g.traverse((o) => { if (o.isMesh) { if (!o.userData.matGoc) o.userData.matGoc = o.material; o.material = THAN_CHAY; } }); giuSungMay(false);
    setTimeout(() => ketQuaTran(false), 1800);
  }
}
function ketQuaTran(thang) {
  if (!LT.on) return; TRAN.ketThuc = true; giuSungMay(false); dongCo(false);
  if (thang) { try { const ds = JSON.parse(localStorage.getItem('btqs-xong') || '[]'); if (!ds.includes(LT.h.ma)) ds.push(LT.h.ma); localStorage.setItem('btqs-xong', JSON.stringify(ds)); } catch (_) {} }
  $('#ltKqTieuDe').textContent = thang ? '🏆 Hoàn thành trải nghiệm' : '🔥 Xe đã bị bắn cháy';
  $('#ltKqNoiDung').textContent = thang ? `Bạn đã điều khiển ${LT.h.ten} tiêu diệt đủ ${TRAN.tong} ${TRAN.cheDo === 'jeep' ? 'xe Jeep' : 'xe tăng'} địch (${DK().ten}) · ${TRAN.diem} điểm · giáp còn ${Math.max(0, Math.round(TRAN.hp))}%.`
    : `${LT.h.ten} đã diệt ${TRAN.diet}/${TRAN.tong} ${TRAN.cheDo === 'jeep' ? 'xe Jeep' : 'xe tăng'} địch · ${TRAN.diem} điểm. Mẹo: vừa chạy vừa bắn, nấp sau gò đất khi đang nạp đạn.`;
  $('#ltKq').hidden = false;
}
function choiLai() {
  $('#ltKq').hidden = true; const h = LT.h;
  LT.g.traverse((o) => { if (o.isMesh && o.userData.matGoc) { o.material = o.userData.matGoc; delete o.userData.matGoc; } });
  for (const d of XE_DICH) { d.song = false; d.an = true; d.g.visible = false; if (d.nhan) d.nhan.visible = false; for (const l of d.lua) scene.remove(l); d.lua.length = 0; }
  for (const d of DAN_DICH) scene.remove(d.m); DAN_DICH.length = 0;
  NV.pos.set(SAN.xp, 0, SAN.zp); NV.yaw = Math.PI / 2; LT.v = 0; LT.st = {};
  batDauTran(); if (!h) return;
}
// AI xe địch: tìm điểm đến quanh xe người chơi, tránh xe khác, quay tháp pháo, bắn khi ngắm trúng hướng
function chonDich(d) {
  const kc = d.loai === 'jeep' ? R(35, 85) : R(60, 120), g = Math.atan2(d.pos.x - NV.pos.x, d.pos.z - NV.pos.z) + R(-1.1, 1.1);
  d.dich = [clamp(NV.pos.x + Math.sin(g) * kc, SAN.x0 + 18, SAN.x1 - 18), clamp(NV.pos.z + Math.cos(g) * kc, SAN.z0 + 18, SAN.z1 - 18)]; d.dichT = R(9, 16);
}
function capNhatXeDich(dt, t) {
  if (TRAN.on && !TRAN.ketThuc && !TRAN.choChon) {
    const song = XE_DICH.filter((d) => d.loai === 'tang' && d.song).length;
    TRAN.cho -= dt; if (TRAN.cheDo === 'tang' && song < 2 && TRAN.daRa < TRAN.tong && TRAN.cho <= 0) { raXeTang(); TRAN.cho = R(3, 6); }
    const jSong = XE_DICH.filter((d) => d.loai === 'jeep' && d.song).length, jMax = TRAN.cheDo === 'jeep' ? 2 : 1;
    TRAN.jeepCho -= dt; if (TRAN.jeepCho <= 0) { TRAN.jeepCho = TRAN.cheDo === 'jeep' ? 4 : 10; const j = XE_DICH.find((d) => d.loai === 'jeep' && d.an); if (j && jSong < jMax && (TRAN.cheDo !== 'jeep' || TRAN.daRa < TRAN.tong)) raJeep(j); }
  }
  for (const d of XE_DICH) {
    if (d.an) continue;
    if (d.song) {
      if (!d.dich || (d.dichT -= dt) <= 0 || Math.hypot(d.dich[0] - d.pos.x, d.dich[1] - d.pos.z) < 6) chonDich(d);
      const dx = d.dich[0] - d.pos.x, dz = d.dich[1] - d.pos.z; let dy = Math.atan2(dx, dz) - d.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      const quay = d.loai === 'jeep' ? 1.1 : 0.6, w = clamp(dy * 1.6, -quay, quay); const yawMoi = d.yaw + w * dt;
      const doc = (hDat(d.pos.x + Math.sin(d.yaw) * 4, d.pos.z + Math.cos(d.yaw) * 4) - hDat(d.pos.x, d.pos.z)) / 4;   // lên dốc chậm lại
      const vMuon = d.vMax * (1 - Math.min(0.75, Math.abs(dy) * 0.8)) * clamp(1 - doc * 1.5, 0.45, 1.15) * (TRAN.ketThuc ? 0.4 : 1);
      d.v = lerp(d.v, vMuon, 1 - Math.pow(0.2, dt));
      const bx = d.pos.x + Math.sin(yawMoi) * d.v * dt, bz = d.pos.z + Math.cos(yawMoi) * d.v * dt;
      if (!trongSan(bx, bz, d.rong + 1) || biChan(bx, bz, d.rong) || vaChamXe(bx, bz, yawMoi, d.dai, d.rong, d)) { d.v *= 0.2; d.yaw += (d.re || (d.re = Math.random() < 0.5 ? -1 : 1)) * 0.9 * dt; if ((d.ket = (d.ket || 0) + dt) > 1.2) { chonDich(d); d.ket = 0; } }
      else { d.pos.set(bx, 0, bz); d.yaw = yawMoi; d.ket = 0; d.re = 0; }
      const s = d.v * dt;
      if (d.loai === 'tang') {
        const dd = [s - w * dt * d.rong, s + w * dt * d.rong];
        for (let i = 0; i < 2; i++) { d.xd[i] += dd[i]; const sx = ((d.xd[i] / 0.14) % 2 + 2) % 2; for (const m of d.B.xich[i]) { m.morphTargetInfluences[0] = sx < 1 ? sx : 2 - sx; if (m.morphTargetInfluences.length > 1) m.morphTargetInfluences[1] = sx < 1 ? 0 : sx - 1; } }
        for (const b of d.B.banh) b.o.rotation.x += dd[b.ben] / b.r;
        // tháp pháo bám xe người chơi, bắn khi đã ngắm
        const huong = Math.atan2(NV.pos.x - d.pos.x, NV.pos.z - d.pos.z) - d.yaw; let dt2 = huong - d.thapYaw; dt2 = Math.atan2(Math.sin(dt2), Math.cos(dt2));
        if (d.B.thap) { d.thapYaw += clamp(dt2, -0.45 * dt, 0.45 * dt); d.B.thap.rotation.y = d.B.thap.userData.r0.y + d.thapYaw; } else dt2 = Math.atan2(Math.sin(huong), Math.cos(huong));
        const kc = Math.hypot(NV.pos.x - d.pos.x, NV.pos.z - d.pos.z);
        if (d.B.nong) { const muon = clamp(Math.atan2(hDat(NV.pos.x, NV.pos.z) - d.g.position.y, kc) + 0.01, d.B.nangMin, d.B.nangMax); d.nang = lerp(d.nang, muon, 1 - Math.pow(0.1, dt)); d.B.nong.rotation.x = d.B.nong.userData.r0.x - d.nang; }
        d.napT -= dt;
        if (TRAN.on && !TRAN.ketThuc && d.napT <= 0 && Math.abs(dt2) < 0.07 && kc < 240) { d.napT = R(5.5, 9) * DK().nap; if (d.B.dau || !d.B.thap) banDich(d, true); }
      } else {
        for (const b of d.banh) { b.o.rotation.x += s / b.r; if (b.truoc) b.o.rotation.y = b.y0 + clamp(w, -0.5, 0.5); }
        for (const b of d.ban) b.rotation.y = Math.atan2(NV.pos.x - d.pos.x, NV.pos.z - d.pos.z) - d.yaw;   // lính quay về phía xe ta
        const kc = Math.hypot(NV.pos.x - d.pos.x, NV.pos.z - d.pos.z); d.napT -= dt;
        if (TRAN.on && !TRAN.ketThuc && kc < 140 && d.napT <= 0) { if (d.loatT <= 0) d.loatT = R(4, 7); d.loatT--; banDich(d, false); d.napT = d.loatT > 0 ? R(0.18, 0.35) : R(2.5, 4.5) * DK().nap; }
      }
    } else {
      d.chayT -= dt; const k = clamp(d.chayT / 14, 0, 1);
      for (const s of d.lua) { const u = s.userData; s.position.copy(u.o).applyQuaternion(d.g.quaternion).add(d.g.position); s.position.y += Math.sin(t * 9 + u.ph) * 0.25; s.scale.setScalar((1.5 + Math.sin(t * 13 + u.ph) * 0.4) * (0.4 + k)); s.material.opacity = 0.9 * Math.min(1, k * 3); }
      if (Math.random() < dt * 5) khoi(d.g.position.clone().setY(d.g.position.y + 2.5), 1, 2.2, 0x2a2420);
      if (d.chayT <= 0) { d.an = true; d.g.visible = false; if (d.nhan) d.nhan.visible = false; for (const l of d.lua) scene.remove(l); d.lua.length = 0; if (!TRAN.on) raXeTang(); }
    }
    datTrenDat(d.g, d.st, d.pos.x, d.pos.z, d.yaw, d.dai, d.rong, dt);
    if (d.nhan) d.nhan.position.set(d.pos.x, d.g.position.y + (d.loai === 'jeep' ? 3.4 : (d.h.cao || 3) + 1.6), d.pos.z);
    if (d.cat) { d.g.updateMatrixWorld(true); _n1.set(0, 1, 0).applyQuaternion(d.g.quaternion); d.cat.setFromNormalAndCoplanarPoint(_n1, d.g.localToWorld(_n2.set(0, 0.52, 0))); }
  }
  if (TRAN.on) capNhatDanDich(dt);
}
// không có trận (xe không vũ khí): 3 xe tăng chạy làm cảnh
function batXeDich(on) {
  if (on) { batDauTran(); if (!TRAN.on) { TRAN.daRa = 0; for (let i = 0; i < 3; i++) raXeTang(); } }
  else donTran();
}

/* ---------------- bay thử: điều khiển máy bay, trực thăng trên không gian bảo tàng, thả bom ---------------- */
// Thông số trò chơi (không phải số liệu thật): tốc độ m/s nhỏ hơn thực tế cho vừa không gian bảo tàng.
const BAY_TS = {
  mig17: { cang: true, v: [45, 95], bom: 2, sung: 'mui', am: [['phanluc', 1.08, 0.5]] }, mig21: { cang: true, v: [55, 115], bom: 2, sung: 'mui', am: [['phanluc', 1.15, 0.55]] },
  f4e: { cang: true, v: [55, 115], bom: 6, sung: 'mui', am: [['phanluc', 0.92, 0.6]] }, a37b: { cang: true, v: [40, 80], bom: 4, sung: 'mui', am: [['phanluc', 1.22, 0.45]] },
  b52d: { v: [45, 80], bom: 30, loat: true, am: [['phanluc', 0.72, 0.6], ['maybay', 0.85, 0.35]] },
  c47: { v: [30, 55], bom: 0, am: [['canhquat', 1, 0.6]] }, c130a: { v: [35, 65], bom: 0, am: [['canhquat', 0.95, 0.5], ['phanluc', 1.45, 0.12]] },
  ac119k: { v: [30, 60], bom: 0, sung: 'man', am: [['canhquat', 0.9, 0.55], ['phanluc', 1.3, 0.14]] },
  uh1h: { truc: true, sung: 'man', am: [['tructhang', 1, 0.75]] }, uh1b: { truc: true, sung: 'man', am: [['tructhang', 1.04, 0.75]] }, uh34d: { truc: true, am: [['tructhang', 1.35, 0.7], ['canhquat', 1.2, 0.25]] },
  a4c: { cang: true, v: [45, 95], bom: 4, sung: 'mui', am: [['phanluc', 1.12, 0.5]] }, ch46: { truc: true, am: [['tructhang2', 1.08, 0.7]] }, ch47a: { truc: true, am: [['tructhang2', 0.96, 0.8]] },
};
// tiếng máy bay: mỗi lớp [tệp, tốc độ phát gốc, âm lượng]; phản lực/cánh quạt lên giọng theo ga, trực thăng đập mạnh hơn khi kéo cần chung (lên cao, tăng tốc)
function amMayBay(B, dt) {
  const c = AM.ctx; if (!c) return; const ts = B.ts, ds = ts.am || [['maybay', 1, 0.55]];
  if (!B.am) { B.am = ds.map(([k]) => amPhat(k, 0.001, 1, true, AM.may)); if (B.am.some((n) => !n)) { for (const n of B.am) amDung(n, 0.05); B.am = null; return; } }
  const t = c.currentTime, tai = B.truc ? clamp(0.55 + Math.abs(B.v) / 55 + Math.max(0, B.vy) / 14, 0, 1.25) : clamp(B.ga * 0.8 + (B.v - ts.v[0]) / (ts.v[1] - ts.v[0]) * 0.4, 0, 1.2);
  ds.forEach(([k, toc, vol], i) => { const n = B.am[i]; if (!n) return;
    const r = B.truc ? toc * (0.97 + tai * 0.05) : toc * (k === 'canhquat' ? 0.85 + tai * 0.3 : 0.78 + tai * 0.42);
    n.s.playbackRate.setTargetAtTime(r, t, 0.25); n.g.gain.setTargetAtTime(vol * (B.truc ? 0.7 + tai * 0.35 : 0.55 + tai * 0.5), t, 0.3); });
  AM.may.frequency.setTargetAtTime(CAM.mot ? 1400 : 16000, t, 0.2);
}
function amMayBayTat(B) { if (B.am) { for (const n of B.am) amDung(n, 0.4); B.am = null; } if (AM.may) AM.may.frequency.value = 16000; }
const BAY = { on: false, h: null, g: null, q: new THREE.Quaternion(), pos: new V3(), v: 0, ga: 0.55, vy: 0, w: 0, quat: [], bomCon: 0, loatT: 0, bomCho: false, smT: 0, rotT: 0, roi: false };
const BOM = [], HO_BOM = [];
const _fw = new V3(), _up = new V3(), _rt = new V3(), _qa = new THREE.Quaternion(), Y_UP = new V3(0, 1, 0);
const TRUC_QUAY = { X: new V3(1, 0, 0), Y: new V3(0, 0, -1), Z: new V3(0, 1, 0) };   // trục xoay kho (Blender) → GLB
// ---- càng đáp thu/thả (máy bay cánh cố định): tách thanh càng + nắp khỏi lưới thân theo mảnh liền, gom với bánh vào khớp quay ----
function tachCang(md) {
  md.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(md.matrixWorld).invert();
  const banh = []; md.traverse((o) => { if (/^banh_/.test(o.name) && !/du_phong/.test(o.name)) banh.push(o); });
  if (!banh.length) return null;
  const nhom = {}; const _p = new THREE.Vector3();
  for (const b of banh) {
    const k = /mui|truoc/.test(b.name) ? 'mui' : /trai/.test(b.name) ? 'trai' : /phai/.test(b.name) ? 'phai' : null; if (!k) continue;
    b.getWorldPosition(_p).applyMatrix4(inv); const r = +(b.userData.ban_kinh) || 0.3;
    (nhom[k] = nhom[k] || { k, banh: [], tam: new THREE.Vector3(), r, n: 0, manh: [] }).banh.push(b); nhom[k].tam.add(_p); nhom[k].n++;
  }
  const ds = Object.values(nhom); if (!ds.length) return null; for (const g of ds) g.tam.divideScalar(g.n);
  const luoi = []; md.traverse((o) => { if (o.isMesh && !banh.some((b) => b === o || b.children.includes(o)) && o.geometry.index) luoi.push(o); });
  for (const m of luoi) {
    const geo = m.geometry, pos = geo.attributes.position, idx = geo.index.array, nv = pos.count;
    const cha = new Int32Array(nv); for (let i = 0; i < nv; i++) cha[i] = i;
    const goc = (i) => { while (cha[i] !== i) { cha[i] = cha[cha[i]]; i = cha[i]; } return i; };
    const noi = (a, b) => { a = goc(a); b = goc(b); if (a !== b) cha[a] = b; };
    const trung = new Map(); for (let i = 0; i < nv; i++) { const key = pos.getX(i).toFixed(4) + ',' + pos.getY(i).toFixed(4) + ',' + pos.getZ(i).toFixed(4); const j = trung.get(key); if (j == null) trung.set(key, i); else noi(i, j); }
    for (let t = 0; t < idx.length; t += 3) { noi(idx[t], idx[t + 1]); noi(idx[t], idx[t + 2]); }
    const M = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld), bb = new Map();
    for (let i = 0; i < nv; i++) { const r = goc(i); let b = bb.get(r); if (!b) bb.set(r, (b = new THREE.Box3())); b.expandByPoint(_p.fromBufferAttribute(pos, i).applyMatrix4(M)); }
    const thuoc = new Map();   // gốc mảnh → nhóm càng
    for (const [r, b] of bb) {
      const s = b.getSize(new THREE.Vector3()); if (s.x > 0.6 || s.z > 1.6 || s.y > 2.6) continue;
      let tot = null, dmin = 1e9;
      for (const g of ds) {   // thanh càng: mảnh nhỏ, đứng sát bánh, chân xuống tới gần trục bánh
        const cx = clamp(g.tam.x, b.min.x, b.max.x) - g.tam.x, cz = clamp(g.tam.z, b.min.z, b.max.z) - g.tam.z, d = Math.hypot(cx, cz);
        if (d < 0.8 && b.min.y < g.tam.y + g.r + 0.35 && d < dmin) { dmin = d; tot = g; }
      }
      if (tot) thuoc.set(r, tot);
    }
    if (!thuoc.size) continue;
    const giu = [], rieng = new Map();
    for (let t = 0; t < idx.length; t += 3) { const g = thuoc.get(goc(idx[t])); if (g) { let a = rieng.get(g); if (!a) rieng.set(g, (a = [])); a.push(idx[t], idx[t + 1], idx[t + 2]); } else giu.push(idx[t], idx[t + 1], idx[t + 2]); }
    const lam = (arr) => { const g2 = new THREE.BufferGeometry(); for (const k in geo.attributes) g2.setAttribute(k, geo.attributes[k]); g2.setIndex(arr); return g2; };
    m.geometry = lam(giu);
    for (const [g, arr] of rieng) { const m2 = new THREE.Mesh(lam(arr), m.material); m2.name = 'cang_' + g.k; m2.castShadow = m.castShadow; m.add(m2); g.manh.push(m2); }
  }
  // khớp quay ở đỉnh thanh càng; càng chính gập vào trong (về thân), càng mũi gập về sau (vào bụng)
  const ra = [];
  for (const g of ds) {
    const b = new THREE.Box3(); for (const o of [...g.banh, ...g.manh]) b.expandByObject(o, true); b.applyMatrix4(inv);
    const kq = new THREE.Group(); kq.name = 'khop_cang_' + g.k; kq.position.set(g.tam.x, b.max.y, g.tam.z); md.add(kq); kq.updateMatrixWorld(true);
    for (const o of [...g.banh, ...g.manh]) kq.attach(o);
    const truc = g.k === 'mui' ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1), goc = g.k === 'mui' ? Math.PI / 2 : g.k === 'trai' ? -Math.PI / 2 : Math.PI / 2;
    ra.push({ o: kq, truc, goc });
  }
  return { ds: ra, thu: 0 };   // thu: 0 = thả hết, 1 = thu hết
}
function datCang(C, t) {
  C.thu = t;   // gập hết thì ẩn (mẫu kho không có hốc càng)
  for (const c of C.ds) { c.o.quaternion.setFromAxisAngle(c.truc, c.goc * t); c.o.visible = t < 0.97; }
}
// thu/thả càng: lên cao (> 55 m) tự thu, xuống thấp (< 40 m) tự thả; phím G / nút ⚙ Càng đổi tay
function doiCang() { const B = BAY; if (!B.on || !B.cang) return; B.cangMuon = B.cangMuon ? 0 : 1; thongBao(B.cangMuon ? 'Thu càng' : 'Thả càng'); }
function capNhatCang(B, dt) {
  const C = B.cang; if (!C) return;
  const vung = B.pos.y < 40 ? 'thap' : B.pos.y > 55 ? 'cao' : B.cangVung;
  if (vung !== B.cangVung) { B.cangVung = vung; const m = vung === 'cao' ? 1 : 0; if (m !== B.cangMuon) { B.cangMuon = m; thongBao(m ? 'Thu càng' : 'Thả càng — bay thấp'); } }
  if (C.thu !== B.cangMuon) datCang(C, B.cangMuon > C.thu ? Math.min(1, C.thu + dt / 2.4) : Math.max(0, C.thu - dt / 2.4));
}
function batBay(h) {
  if (h && !h.md) { thongBao('Đang tải mô hình ' + h.ten + '… bấm lại sau giây lát'); return; }
  if (!h || BAY.on) return;
  if (XE.on) xuongXe(); if (LT.on) return; dungTuDong(); tatNgam(); dongThe(); amKhoi();
  const ts = BAY_TS[h.ma] || { v: [40, 80] }; BAY.ts = ts; BAY.tro = { x: NV.pos.x, z: NV.pos.z, yaw: NV.yaw };
  chuyenCanh(() => {
    nhacTamDung(true);
    const md = h.md.clone(true); md.position.y = h.day; const g = new THREE.Group(); g.add(md); BAY.quat = [];
    md.traverse((o) => { if (o.isMesh) { o.castShadow = !MOBILE; delete o.userData.hv; } const e = o.userData; if (o.name === 'than' && e && e.goc_do_dat != null) o.rotation.x = 0;   /* máy bay càng đuôi (C-47): thân về tư thế bay */ if (e && e.quay_lien_tuc) BAY.quat.push({ o, ax: TRUC_QUAY[e.truc_xoay] || TRUC_QUAY.Z, w: Math.min(+e.vong_phut || 320, 420) * Math.PI / 30 * (/giảm|\(−\)/.test(e.ghi_chu || '') ? -1 : 1) }); });
    BAY.cang = ts.cang ? tachCang(md) : null; BAY.cangMuon = 1; BAY.cangVung = 'cao';   // vừa cất cánh: càng đang thả, cụp dần vào
    BAY.g = g; BAY.h = h; scene.add(g); BAY.truc = !!ts.truc; BAY.dai = h.hz; BAY.cao = h.cao;
    if (BAY.truc) { BAY.pos.set(0, 30, 20); BAY.v = 0; BAY.vy = 0; } else { BAY.pos.set(0, 150, 160); BAY.v = (ts.v[0] + ts.v[1]) / 2; BAY.ga = 0.55; }
    BAY.q.setFromAxisAngle(Y_UP, Math.PI); BAY.bomCon = ts.bom || 0; BAY.on = true; BAY.roi = false;
    NV.n.g.visible = false; controls.enabled = false; NV.pos.copy(BAY.pos).setY(0);
    camera.position.copy(BAY.pos).add(new V3(0, 8, 30)); camera.lookAt(BAY.pos);
    $('#bayTen').textContent = (BAY.truc ? 'Bay thử trực thăng: ' : 'Bay thử: ') + h.ten;
    $('#bayCang').hidden = !BAY.cang; $('#bayBom').hidden = !ts.bom; $('#baySung').hidden = !ts.sung; $('#bayLen').hidden = !BAY.truc; $('#bayXuong').hidden = !BAY.truc; $('#bayGaLen').hidden = BAY.truc || !MOBILE; $('#bayGaXuong').hidden = BAY.truc || !MOBILE;
    $('#bayGoiY').textContent = MOBILE ? (BAY.truc ? 'Cần gạt: tiến/lùi, quay · ▲▼ lên xuống' : 'Cần gạt: nghiêng cánh, ngóc/chúc đầu · ＋/− ga') :
      (BAY.truc ? 'W/S tiến – lùi · A/D quay · R/F hoặc ↑/↓ lên – xuống' : 'W/S tăng – giảm ga · A/D nghiêng cánh · ↑/↓ ngóc – chúc đầu') + (ts.bom ? ' · B: thả bom' : '') + (ts.sung ? ' · giữ E: bắn súng' : '') + (BAY.cang ? ' · G: thu/thả càng' : '') + ' · V: buồng lái';
    $('#bayHud').hidden = false; document.body.classList.add('dang-bay');
    thongBao(BAY.truc ? 'Trực thăng đang bay treo trên quảng trường' : 'Đang bay trên khuôn viên bảo tàng');
  });
}
function ketThucBay() {
  if (!BAY.on) return; giuSungBay(false);
  chuyenCanh(() => {
    scene.remove(BAY.g); BAY.g = null; BAY.on = false; dongCo(false); nhacTamDung(false); amMayBayTat(BAY);
    NV.n.g.visible = !CAM.mot; controls.enabled = !CAM.mot; const t = BAY.tro; NV.pos.set(t.x, 0, t.z); datViTri(t.x, t.z, t.yaw); NV.n.g.position.copy(NV.pos);
    $('#bayHud').hidden = true; document.body.classList.remove('dang-bay');
  });
}
function bayCapNhat(dt) {
  const B = BAY, ts = B.ts;
  let ga = 0, lai = 0, ngoc = 0, len = 0;
  if (PHIM.w) ga += 1; if (PHIM.s) ga -= 1; if (PHIM.a || PHIM.arrowleft) lai += 1; if (PHIM.d || PHIM.arrowright) lai -= 1;
  if (PHIM.arrowup) ngoc += 1; if (PHIM.arrowdown) ngoc -= 1; if (PHIM.r) len += 1; if (PHIM.f) len -= 1;
  lai -= JOY.x; ngoc -= JOY.y; if (B.nutLen) len += 1; if (B.nutXuong) len -= 1; if (B.nutGa) ga += B.nutGa;
  lai = clamp(lai, -1, 1); ngoc = clamp(ngoc, -1, 1);
  _fw.set(0, 0, 1).applyQuaternion(B.q); _up.set(0, 1, 0).applyQuaternion(B.q); _rt.set(-1, 0, 0).applyQuaternion(B.q);
  if (B.truc) {
    // trực thăng: thân luôn gần thẳng đứng, quay quanh trục đứng, nghiêng nhẹ theo chiều chạy
    if (ngoc && !len) len = ngoc;   // ↑/↓ cũng là lên – xuống
    B.yaw = (B.yaw ?? Math.PI) + lai * 0.9 * dt;
    B.v = lerp(B.v, (ga - (MOBILE ? 0 : 0)) * 30 + (MOBILE ? -JOY.y * 0 : 0), 1 - Math.pow(0.3, dt));
    if (MOBILE && !ga) B.v = lerp(B.v, -JOY.y * 30, 1 - Math.pow(0.3, dt));
    B.vy = lerp(B.vy, len * 7, 1 - Math.pow(0.05, dt));
    B.pos.x += Math.sin(B.yaw) * B.v * dt; B.pos.z += Math.cos(B.yaw) * B.v * dt; B.pos.y = clamp(B.pos.y + B.vy * dt, 0, 400);
    B.q.setFromEuler(new THREE.Euler(clamp(B.v / 30, -1, 1) * 0.22, B.yaw, -lai * 0.18 * Math.min(1, Math.abs(B.v) / 10 + 0.3), 'YXZ'));
    B.tocQuat = lerp(B.tocQuat || 1, B.pos.y < 0.5 && Math.abs(B.vy) < 0.2 ? 0.6 : 1, 1 - Math.pow(0.3, dt));
  } else {
    B.ga = clamp(B.ga + ga * 0.45 * dt, 0, 1);
    const vMuc = lerp(ts.v[0], ts.v[1], B.ga); B.v = lerp(B.v, vMuc, 1 - Math.pow(0.6, dt)) - _fw.y * 9.8 * 0.45 * dt;
    const thatToc = B.v < ts.v[0] * 0.75;
    const lon = BAY.h.ma === 'b52d' || /c47|c130a|ac119k/.test(BAY.h.ma) ? 0.55 : 1;
    _qa.setFromAxisAngle(_rt, -(ngoc * 0.85 * lon - (thatToc ? 0.5 : 0)) * dt); B.q.premultiply(_qa);   // ngóc/chúc quanh trục cánh
    _qa.setFromAxisAngle(_fw, -lai * 1.8 * lon * dt); B.q.premultiply(_qa);                              // nghiêng cánh quanh trục thân
    const nghieng = _rt.y; _qa.setFromAxisAngle(Y_UP, nghieng * 0.9 * dt); B.q.premultiply(_qa);          // nghiêng cánh → lượn vòng
    if (!lai) { const bank = Math.asin(clamp(_rt.y, -1, 1)); _qa.setFromAxisAngle(_fw, bank * 0.8 * dt); B.q.premultiply(_qa); }   // tự cân cánh
    B.q.normalize(); _fw.set(0, 0, 1).applyQuaternion(B.q);
    B.pos.addScaledVector(_fw, B.v * dt);
    // ra xa quá: tự quay về
    const xa = Math.hypot(B.pos.x - 60, B.pos.z + 120); if (xa > 1100) { const muon = Math.atan2(60 - B.pos.x, -120 - B.pos.z), cur = Math.atan2(_fw.x, _fw.z); let d = muon - cur; d = Math.atan2(Math.sin(d), Math.cos(d)); _qa.setFromAxisAngle(Y_UP, clamp(d, -0.6, 0.6) * dt); B.q.premultiply(_qa); if (!B.baoXa) { B.baoXa = true; thongBao('Ra ngoài vùng bay — tự quay về bảo tàng'); } } else B.baoXa = false;
    if (B.pos.y > 1400) B.pos.y = 1400;
    if (B.pos.y < Math.max(2, B.cao * 0.4)) { roiMayBay(); return; }
    capNhatCang(B, dt);
  }
  for (const qt of B.quat) qt.o.rotateOnAxis(qt.ax, qt.w * dt * (B.truc ? B.tocQuat : 1));
  B.g.position.copy(B.pos); B.g.quaternion.copy(B.q);
  NV.pos.set(B.pos.x, 0, B.pos.z); NV.toc = Math.abs(B.v); NV.yaw = Math.atan2(_fw.x, _fw.z);
  // tiếng máy (V1.7: phản lực / cánh quạt / trực thăng riêng)
  amMayBay(B, dt);
  // vũ khí
  if ((PHIM.b || B.bomCho) && BAY.bomCon > 0 && B.loatT <= 0) { B.bomCho = false; if (ts.loat) B.loat = Math.min(BAY.bomCon, 10); else thaBom(); }
  B.bomCho = false; B.loatT -= dt;
  if (B.loat > 0 && B.loatT <= 0) { thaBom(); B.loat--; B.loatT = B.loat > 0 ? 0.16 : 0.6; }
  const giu = (PHIM.e || B.giuSung) && !!ts.sung; giuSungBay(giu);
  if (giu) { B.smT -= dt; while (B.smT <= 0) { B.smT += 0.07; banSungBay(); } }
  // đồng hồ
  B.hudT = (B.hudT || 0) - dt; if (B.hudT <= 0) { B.hudT = 0.15; $('#bayTocDo').textContent = Math.round(Math.abs(B.v) * 3.6) + ' km/h'; $('#bayDoCao').textContent = Math.round(B.pos.y) + ' m'; $('#bayGa').textContent = B.truc ? '' : 'Ga ' + Math.round(B.ga * 100) + '%'; $('#bayCangTT').textContent = B.cang ? (B.cang.thu >= 1 ? 'Càng: thu' : B.cang.thu <= 0 ? 'Càng: thả' : B.cangMuon ? 'Đang thu càng…' : 'Đang thả càng…') : ''; $('#bayBomCon').textContent = ts.bom ? '💣 ' + BAY.bomCon : ''; }
  veBuongLai();
}
function roiMayBay() {
  const B = BAY; no(B.pos.clone(), 2.6); amNo(B.pos.clone(), 'bomlon', 1.2); amMayBayTat(B); thongBao('💥 Máy bay chạm đất! Bay lại từ trên cao'); B.g.visible = false; B.on = false;
  setTimeout(() => { if (!B.g) return; B.pos.set(0, 160, 160); B.q.setFromAxisAngle(Y_UP, Math.PI); B.v = (B.ts.v[0] + B.ts.v[1]) / 2; if (B.cang) { B.cangMuon = 1; B.cangVung = 'cao'; datCang(B.cang, 1); } B.g.visible = true; B.on = true; }, 1800);
}
const bomG = new THREE.CapsuleGeometry(0.18, 0.9, 3, 8).rotateX(Math.PI / 2), bomM = new THREE.MeshStandardMaterial({ color: 0x3b3f38, roughness: 0.6, metalness: 0.4 });
function thaBom() {
  const B = BAY; if (B.bomCon <= 0) return; B.bomCon--;
  const m = new THREE.Mesh(bomG, bomM); const p = B.pos.clone().addScaledVector(_up.set(0, 1, 0).applyQuaternion(B.q), -Math.max(1, B.cao * 0.25)); p.x += R(-1, 1) * (B.ts.loat ? 4 : 0.5);
  m.position.copy(p); scene.add(m); const v = _fw.set(0, 0, 1).applyQuaternion(B.q).multiplyScalar(B.v); v.y = Math.min(v.y, 0);
  const day = trongHo(p.x, p.z) ? MN : hDat(p.x, p.z), tRoi = (Math.max(0, -v.y) + Math.sqrt(v.y * v.y + 2 * 9.8 * Math.max(1, p.y - day))) / 9.8;
  BOM.push({ m, p, v: v.clone(), t: 0, keu: amRit(tRoi, p) });
}
const hoM = new THREE.MeshBasicMaterial({ map: TEX_MEM, color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false });
function capNhatBom(dt) {
  for (let i = BOM.length - 1; i >= 0; i--) {
    const b = BOM[i]; b.t += dt; b.v.y -= 9.8 * dt; b.p.addScaledVector(b.v, dt); b.m.position.copy(b.p); b.m.lookAt(b.p.clone().add(b.v));
    const nuoc = trongHo(b.p.x, b.p.z), hb = nuoc ? MN : hDat(b.p.x, b.p.z); if (b.p.y <= hb + 0.3) {
      scene.remove(b.m); BOM.splice(i, 1);
      const p = b.p.clone().setY(hb + 0.2); amNo(p, 'bomlon', 1);
      if (nuoc) { cotNuoc(p, 2.4); continue; }
      no(p, 2.2); songXung(p, 2.2);
      const ho = new THREE.Mesh(new THREE.CircleGeometry(R(3, 4.5), 20).rotateX(-Math.PI / 2), hoM); ho.position.set(p.x, hb + 0.09 + HO_BOM.length * 0.0005, p.z); if (hb > 0.05) ho.visible = false; scene.add(ho); HO_BOM.push(ho); if (HO_BOM.length > 50) scene.remove(HO_BOM.shift());
      for (const d of XE_DICH) if (d.song && _w2.set(d.pos.x, p.y, d.pos.z).distanceTo(p) < 7) noXeDich(d);
      for (const t of MUC_TIEU) if (t.ngaT <= 0 && t.p.distanceTo(p) < 8) t.ngaT = 6;
    }
  }
}
function banSungBay() {
  const B = BAY, ts = B.ts; const h = new V3(); let p;
  if (ts.sung === 'man') { const ben = (B.benSung = -(B.benSung || 1)); p = B.pos.clone().addScaledVector(_rt.set(-1, 0, 0).applyQuaternion(B.q), ben * Math.max(1.2, B.cao * 0.15)); h.copy(_rt).multiplyScalar(ben).addScaledVector(_up.set(0, 1, 0).applyQuaternion(B.q), -0.55).normalize(); }
  else { p = B.pos.clone().addScaledVector(_fw.set(0, 0, 1).applyQuaternion(B.q), B.dai * 0.9); h.copy(_fw); }
  h.x += R(-0.01, 0.01); h.z += R(-0.01, 0.01); h.normalize();
  const m = new THREE.Mesh(vetG, vetM); m.scale.set(0.9, 0.9, 6); scene.add(m);
  DAN.push({ m, p, v: h.multiplyScalar(520).addScaledVector(_fw, ts.sung === 'mui' ? B.v : 0), lon: false, t: 0 });
}
function giuSungBay(on) { if (on && !BAY.smAm) BAY.smAm = amPhat('sungmay', 0.5, 1.15, true); else if (!on && BAY.smAm) { amDung(BAY.smAm, 0.08); BAY.smAm = null; } }
$('#bayThoat').onclick = ketThucBay;
$('#bayCang').addEventListener('pointerdown', (e) => { e.preventDefault(); doiCang(); });
$('#bayBom').addEventListener('pointerdown', (e) => { e.preventDefault(); BAY.bomCho = true; });
$('#baySung').addEventListener('pointerdown', (e) => { e.preventDefault(); BAY.giuSung = true; });
for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) $('#baySung').addEventListener(ev, () => (BAY.giuSung = false));
for (const [id, k, v] of [['bayLen', 'nutLen', 1], ['bayXuong', 'nutXuong', 1], ['bayGaLen', 'nutGa', 1], ['bayGaXuong', 'nutGa', -1]]) {
  $('#' + id).addEventListener('pointerdown', (e) => { e.preventDefault(); BAY[k] = v; });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) $('#' + id).addEventListener(ev, () => (BAY[k] = 0));
}
$('#hvBay').onclick = () => { if (hvMo) batBay(hvMo); };

/* ---------------- thủy chiến (V1.7): lái tàu thuyền trên hồ, bắn loạt pháo mạn, tàu thuyền địch bắn trả ---------------- */
// Tập trận giả định cho trải nghiệm, không tái hiện một trận cụ thể. Thông số trò chơi (không phải số liệu thật):
// v m/s, quay rad/s, rong / dai = nửa bề rộng / nửa chiều dài thân, boong = cao boong trên mặt nước, sung = số pháo mỗi mạn, mui = pháo mũi.
const THUY_TS = {
  tau_lien_quan: { v: 6.5, quay: 0.13, hp: 120, rong: 4.6, dai: 26, boong: 2.5, sung: 6, nap: 4.5, may: true },
  dai_thuyen_ts: { v: 5.2, quay: 0.2, hp: 70, rong: 3.8, dai: 8.6, boong: 1.5, sung: 3, nap: 5 },
  thuyen_xiem: { v: 4.8, quay: 0.17, hp: 80, rong: 3.9, dai: 10.6, boong: 1.3, sung: 3, nap: 5.5 },
  thuyen_ts: { v: 7.8, quay: 0.55, hp: 26, rong: 0.75, dai: 3.4, boong: 0.45, sung: 0, mui: 1, nap: 3 },
};
// đối thủ: Tây Sơn ↔ Xiêm (đúng trận Rạch Gầm – Xoài Mút); tàu liên quân tập trận với thuyền chiến (giả định)
const doiThuThuy = (h) => h.ma === 'thuyen_xiem' ? ['dai_thuyen_ts', 'thuyen_ts', 'dai_thuyen_ts', 'thuyen_ts'] : h.ma === 'tau_lien_quan' ? ['dai_thuyen_ts', 'thuyen_xiem', 'thuyen_ts', 'dai_thuyen_ts'] : ['thuyen_xiem'];
const THUY = { on: false, h: null, tau: null, dich: [], bi: [], hen: [], tong: 4, diet: 0, daRa: 0, cho: 0, ketThuc: false, choChon: false, ga: 0, camY: 6, hudT: 0, nuocT: 0 };
const TAU_TAT = { am: null, may: null };
const biG = new THREE.SphereGeometry(0.16, 8, 6), biM = new THREE.MeshStandardMaterial({ color: 0x1b1a18, roughness: 0.5, metalness: 0.6 });
function taoTau(h, ta) {
  const ts = THUY_TS[h.ma]; const md = h.md.clone(true); md.position.set(0, h.day, 0); md.rotation.set(0, 0, 0);
  const g = new THREE.Group(); g.add(md); g.rotation.order = 'YXZ'; scene.add(g);
  const B = { guong: [], lai: null, pv: [], khoi: null };
  md.traverse((o) => { if (o.isMesh) { o.castShadow = !MOBILE; o.receiveShadow = true; delete o.userData.hv; }
    const n = o.name || ''; if (/^guong_/.test(n)) B.guong.push(o); else if (n === 'banh_lai') B.lai = o; else if (/^phao_(mui|lai)$/.test(n)) B.pv.push({ o, y0: o.rotation.y, goc: 0 }); else if (n === 'khoi_ong_khoi') B.khoi = o; });
  for (const p of B.pv) p.o.traverse((q) => { if (/^dau_nong/.test(q.name)) p.dau = q; });
  return { h, ts, g, md, B, ta, pos: new V3(), yaw: 0, v: 0, lai: 0, hp: ts.hp, song: true, chimT: 0, napL: R(1, 2), napR: R(1, 2), napM: 1, lac: 0, giat: 0, ph: R(0, 9), huong: Math.random() < 0.5 ? 1 : -1, lua: [], botT: 0, khoiT: 0 };
}
function thuyNgoai(x, z, r) { return x > HO.xTran - r || !trongHo(x, z, r + 4); }
function vongTau(t, x = t.pos.x, z = t.pos.z, yaw = t.yaw) { const fx = Math.sin(yaw), fz = Math.cos(yaw), d = Math.max(0, t.ts.dai - t.ts.rong - 1); return [[x + fx * d, z + fz * d], [x, z], [x - fx * d, z - fz * d]]; }
function tauChan(t, x, z, yaw) {
  for (const [px, pz] of vongTau(t, x, z, yaw)) if (thuyNgoai(px, pz, t.ts.rong + 1)) return true;
  for (const o of [THUY.tau, ...THUY.dich]) { if (!o || o === t || !o.song || !o.g.visible) continue; if (Math.hypot(o.pos.x - x, o.pos.z - z) > t.ts.dai + o.ts.dai + 4) continue;
    for (const [ax, az] of vongTau(t, x, z, yaw)) for (const [bx, bz] of vongTau(o)) if (Math.hypot(ax - bx, az - bz) < t.ts.rong + o.ts.rong + 2.2) return true; }
  return false;
}
function chayTau(t, ga, lai, dt) {
  const ts = t.ts; t.v = lerp(t.v, ga * ts.v, 1 - Math.pow(ga ? 0.55 : 0.7, dt));        // tàu nặng: tăng giảm tốc chậm
  t.lai = lerp(t.lai, lai, 1 - Math.pow(0.08, dt));
  const w = t.lai * ts.quay * clamp(Math.abs(t.v) / ts.v * 1.1 + 0.12, 0, 1) * (t.v < -0.2 ? -1 : 1);
  const yawMoi = t.yaw + w * dt, bx = t.pos.x + Math.sin(yawMoi) * t.v * dt, bz = t.pos.z + Math.cos(yawMoi) * t.v * dt;
  if (!tauChan(t, bx, bz, yawMoi)) { t.pos.set(bx, 0, bz); t.yaw = yawMoi; t.ket = 0; }
  else { t.v *= Math.pow(0.08, dt); if (!tauChan(t, t.pos.x, t.pos.z, yawMoi)) t.yaw = yawMoi; t.ket = (t.ket || 0) + dt; }
  t.w = w;
}
// cập nhật hình: dập dềnh, nghiêng khi bẻ lái, giật khi bắn loạt mạn, chìm dần khi bị bắn hỏng
function veTau(t, dt, T) {
  const ts = t.ts; t.giat *= Math.pow(0.15, dt);
  t.lac = lerp(t.lac, -(t.w || 0) * Math.abs(t.v) * 0.05, 1 - Math.pow(0.2, dt));
  let y = MN + Math.sin(T * 0.9 + t.ph) * 0.06 * (8 / (8 + ts.dai)), p = Math.sin(T * 0.6 + t.ph) * 0.012, r = t.lac + t.giat + Math.sin(T * 0.75 + t.ph * 1.3) * 0.018;
  if (!t.song) { t.chimT += dt; const k = clamp((t.chimT - 1.5) / 11, 0, 1); y -= k * k * (ts.boong + 7); r += k * 0.45 * t.huong; p += k * 0.18;
    for (const s of t.lua) { const u = s.userData; s.position.copy(u.o).applyQuaternion(t.g.quaternion).add(t.g.position); s.position.y += Math.sin(T * 9 + u.ph) * 0.2; s.scale.setScalar((1.4 + Math.sin(T * 13 + u.ph) * 0.4) * (1 - k * 0.7) * u.to); }
    if (Math.random() < dt * 4) khoi(t.g.position.clone().setY(Math.max(MN + 1, t.g.position.y + ts.boong + 1)), 1, 2.4, 0x2a2420);
    if (t.chimT > 14 && t.g.visible) { t.g.visible = false; for (const s of t.lua) scene.remove(s); t.lua.length = 0; if (t.nhan) t.nhan.visible = false; } }
  t.g.position.set(t.pos.x, y, t.pos.z); t.g.rotation.set(p, t.yaw, r);
  for (const o of t.B.guong) o.rotation.x -= t.v * dt / 3.5;
  if (t.B.lai) t.B.lai.rotation.y = -t.lai * 0.5;
  if (t.song && t.B.khoi && (t.khoiT -= dt) <= 0) { t.khoiT = 0.16 / (0.4 + Math.abs(t.v) / ts.v); t.g.updateMatrixWorld(true); khoi(t.B.khoi.getWorldPosition(new V3()), 1, 1.6, 0x34302c); }
  if (t.song && Math.abs(t.v) > 0.8 && (t.botT -= dt) <= 0) {   // bọt sóng ở mũi và sau đuôi
    t.botT = 0.12; const fx = Math.sin(t.yaw), fz = Math.cos(t.yaw), c = Math.cos(t.yaw), s = Math.sin(t.yaw), k = Math.abs(t.v) / ts.v;
    for (const [d, n] of [[ts.dai * 0.95, 0.5], [-ts.dai, 0], [ts.dai * 0.7, ts.rong + 0.2], [ts.dai * 0.7, -ts.rong - 0.2]]) khoi(new V3(t.pos.x + fx * d * Math.sign(t.v) + c * n, MN + 0.12, t.pos.z + fz * d * Math.sign(t.v) - s * n), 1, 0.7 + k * (ts.rong * 0.3), 0xf0f4f4);
  }
  if (t.nhan) t.nhan.position.set(t.pos.x, y + Math.max(6, t.h.cao - MN) * 0.62 + 3, t.pos.z);
}
// góc nâng để đạn (95 m/s, trọng lực trò chơi 4,9 m/s²) rơi đúng khoảng cách kc
const V_BI = 95, G_BI = 4.9;
const elTheoKc = (kc, h0) => 0.5 * Math.asin(clamp(G_BI * kc / (V_BI * V_BI), -1, 1)) - h0 / Math.max(kc, 20) * 0.5;
function banBi(t, p, h) {
  const m = new THREE.Mesh(biG, biM); m.position.copy(p); scene.add(m);
  THUY.bi.push({ m, p: p.clone(), v: h.clone().multiplyScalar(V_BI).add(new V3(Math.sin(t.yaw) * t.v, 0, Math.cos(t.yaw) * t.v)), tau: t, t: 0 });
  chop(p.clone().addScaledVector(h, 0.8), 1.8); khoi(p.clone().addScaledVector(h, 1.4), 3, 1.7, 0xd9d3c6);
}
// loạt pháo mạn: ben +1 = mạn trái (+X của tàu), −1 = mạn phải; các khẩu nổ lần lượt cách nhau ~0,1 s
function banMan(t, ben, el, lech) {
  const n = t.ts.sung; t.giat -= ben * 0.05 * Math.min(1, 8 / t.ts.dai * 2);
  for (let i = 0; i < n; i++) THUY.hen.push({ tre: i * 0.1 + R(0, 0.06), f: () => {
    if (!t.song) return; const c = Math.cos(t.yaw), s = Math.sin(t.yaw), fx = Math.sin(t.yaw), fz = Math.cos(t.yaw), nx = c * ben, nz = -s * ben;
    const lz = n > 1 ? lerp(-t.ts.dai * 0.55, t.ts.dai * 0.55, i / (n - 1)) : 0;
    const p = new V3(t.pos.x + nx * (t.ts.rong + 0.35) + fx * lz, MN + t.ts.boong * 0.8, t.pos.z + nz * (t.ts.rong + 0.35) + fz * lz);
    const h = new V3(nx + R(-lech, lech), Math.tan(el) + R(-lech, lech) * 0.5, nz + R(-lech, lech)).normalize(); banBi(t, p, h);
    if (i % 2 === 0) amNo(p, 'daibac', t.ta ? 0.75 : 0.6); } });
  // pháo xoay trên boong (tàu liên quân) bắn cùng loạt nếu đã quay được về phía ngắm
  for (const q of t.B.pv) if (q.dau && Math.abs(Math.abs(q.goc) - Math.PI / 2) < 0.9 && Math.sign(q.goc) === ben) THUY.hen.push({ tre: R(0.15, 0.4), f: () => {
    if (!t.song) return; t.g.updateMatrixWorld(true); const p = q.dau.getWorldPosition(new V3()), o = q.o.getWorldPosition(new V3());
    const h = p.clone().sub(o).setY(0).normalize(); h.y = Math.tan(el); h.normalize(); banBi(t, p, h); amNo(p, 'daibac', 0.6); } });
}
function banMui(t, el, lech) {   // pháo mũi (thuyền nhẹ)
  const fx = Math.sin(t.yaw), fz = Math.cos(t.yaw), p = new V3(t.pos.x + fx * (t.ts.dai + 0.3), MN + t.ts.boong + 0.5, t.pos.z + fz * (t.ts.dai + 0.3));
  banBi(t, p, new V3(fx + R(-lech, lech), Math.tan(el), fz + R(-lech, lech)).normalize()); amNo(p, 'daibac', 0.55); t.giat += R(-0.02, 0.02);
}
function chimTau(t) {
  if (!t.song) return; t.song = false; t.chimT = 0; t.v *= 0.3;
  const p = t.g.position.clone().setY(MN + t.ts.boong + 1); no(p, 1.4); amNo(p, 'bomlon', 0.6); if (t.nhan) t.nhan.visible = false;
  for (let i = 0; i < Math.min(7, 2 + Math.round(t.ts.dai / 4)); i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_MEM, color: 0xff8a2a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    s.userData = { ph: R(0, 6), to: R(0.8, 1.4) * Math.min(2, 0.6 + t.ts.rong * 0.35), o: new V3(R(-0.8, 0.8) * t.ts.rong, t.ts.boong + R(0.6, 1.8), R(-0.8, 0.8) * t.ts.dai) }; scene.add(s); t.lua.push(s); }
  if (t === THUY.tau) { THUY.ketThuc = true; setTimeout(() => ketQuaThuy(false), 2600); return; }
  THUY.diet++; thongBao(`💥 Đánh chìm ${t.h.ten_ngan || t.h.ten}! (${THUY.diet}/${THUY.tong})`); if (THUY.diet >= THUY.tong) { THUY.ketThuc = true; setTimeout(() => ketQuaThuy(true), 2600); }
}
function trungTau(t, p, ta) {
  const sat = (ta ? 1 : DK().sat) * R(7, 11); t.hp -= sat; t.giat += R(-0.05, 0.05);
  no(p, 0.55); khoi(p, 3, 1, 0x6b4a2e); amNo(p, 'no', 0.55);
  if (t === THUY.tau) { veHudThuy(); LT.rung = 0; RUNG.v = Math.max(RUNG.v, 0.35); const el = $('#ltDo'); el.style.transition = 'none'; el.style.opacity = 0.5; requestAnimationFrame(() => { el.style.transition = 'opacity .9s'; el.style.opacity = 0; }); }
  if (t.hp <= 0) chimTau(t);
}
function capNhatBi(dt) {
  for (let i = THUY.bi.length - 1; i >= 0; i--) {
    const b = THUY.bi[i]; b.t += dt; const a = b.p.clone(); b.v.y -= G_BI * dt; b.p.addScaledVector(b.v, dt); b.m.position.copy(b.p);
    let xong = false;
    for (let k = 1; k <= 3 && !xong; k++) { const q = a.clone().lerp(b.p, k / 3);
      for (const t of [THUY.tau, ...THUY.dich]) { if (!t || t === b.tau || !t.song || !t.g.visible) continue; const c = Math.cos(t.yaw), s = Math.sin(t.yaw), dx = q.x - t.pos.x, dz = q.z - t.pos.z;
        const lx = dx * c - dz * s, lz = dx * s + dz * c; if (Math.abs(lx) < t.ts.rong + 0.3 && Math.abs(lz) < t.ts.dai + 0.3 && q.y < MN + t.ts.boong + 2.2 && q.y > MN - 0.8) { trungTau(t, q, b.tau === THUY.tau); xong = true; break; } } }
    if (!xong && b.p.y <= MN) { if (trongHo(b.p.x, b.p.z)) { cotNuoc(b.p, 0.75); amNo(b.p, 'toenuoc', 0.8); } else { no(b.p.clone().setY(0.1), 0.45); } xong = true; }
    if (!xong && b.p.y <= 0.1 && !trongHo(b.p.x, b.p.z)) { no(b.p.clone().setY(0.1), 0.45); xong = true; }
    if (xong || b.t > 7) { scene.remove(b.m); THUY.bi.splice(i, 1); }
  }
}
function raTauDich() {
  const ds = doiThuThuy(THUY.h), h = HV.find((x) => x.ma === ds[THUY.daRa % ds.length]); if (!h || !h.md) return;
  const t = taoTau(h, false); let x = 0, z = 0;
  for (let k = 0; k < 80; k++) { x = R(HO.x0 + 50, HO.xTran - 60); z = R(HO.z0 + 50, HO.z1 - 50); if (Math.hypot(x - THUY.tau.pos.x, z - THUY.tau.pos.z) > 140 && !tauChan(t, x, z, 0)) break; }
  t.pos.set(x, 0, z); t.yaw = Math.atan2(THUY.tau.pos.x - x, THUY.tau.pos.z - z) + t.huong * 1.2;
  t.nhan = nhanTen((h.ten_ngan || h.ten) + (THUY.h.ma === 'tau_lien_quan' ? ' (giả định)' : '') + ' · địch', 'rgba(176,40,28,.92)'); scene.add(t.nhan);
  THUY.dich.push(t); THUY.daRa++;
}
function aiTau(t, dt) {
  const P = THUY.tau, dx = P.pos.x - t.pos.x, dz = P.pos.z - t.pos.z, kc = Math.hypot(dx, dz), phi = Math.atan2(dx, dz), Rm = t.ts.mui ? 45 : 85;
  let hd = t.ts.mui ? phi + t.huong * clamp((60 - kc) / 60, 0, 1) * 1.2 : phi + t.huong * (Math.PI / 2 - clamp((kc - Rm) / Rm, -0.7, 0.9));   // tàu lớn vòng quanh giữ mạn hướng về tàu ta; thuyền nhẹ lao thẳng tới
  const ax = t.pos.x + Math.sin(t.yaw) * (t.ts.dai + 30), az = t.pos.z + Math.cos(t.yaw) * (t.ts.dai + 30);
  if (thuyNgoai(ax, az, t.ts.rong + 3)) { hd = Math.atan2((HO.x0 + HO.xTran) / 2 - t.pos.x, (HO.z0 + HO.z1) / 2 - t.pos.z); if ((t.doiT = (t.doiT || 0) + dt) > 5) { t.huong *= -1; t.doiT = 0; } }
  if ((t.ket || 0) > 1.5) { t.huong *= -1; t.ket = 0; }
  let dy = hd - t.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  chayTau(t, (THUY.ketThuc ? 0.3 : 0.78) * DK().toc * (1 - Math.min(0.45, Math.abs(dy) * 0.35)), clamp(dy * 2.2, -1, 1), dt);
  let rel = phi - t.yaw; rel = Math.atan2(Math.sin(rel), Math.cos(rel)); t.napL -= dt; t.napR -= dt; t.napM -= dt;
  for (const q of t.B.pv) { const muon = clamp(rel, -2.4, 2.4); q.goc += clamp(muon - q.goc, -0.6 * dt, 0.6 * dt); q.o.rotation.y = q.y0 + q.goc; }
  if (THUY.ketThuc || THUY.choChon || kc > 260 || !P.song) return;
  const lech = (0.012 + kc / 14000) * DK().lech, el = elTheoKc(kc, t.ts.boong);
  if (t.ts.sung && Math.abs(Math.abs(rel) - Math.PI / 2) < 0.45) { const ben = rel > 0 ? 1 : -1, k = ben > 0 ? 'napL' : 'napR'; if (t[k] <= 0) { t[k] = t.ts.nap * R(1.3, 1.9) * DK().nap; banMan(t, ben, el, lech); } }
  if (t.ts.mui && Math.abs(rel) < 0.22 && t.napM <= 0) { t.napM = t.ts.nap * R(1.2, 1.6) * DK().nap; banMui(t, el, lech); }
}
// ngắm của người chơi: hướng nhìn máy quay so với mũi tàu → mạn trái / mạn phải / mũi; góc nâng theo độ ngẩng máy quay
function ngamThuy() {
  const t = THUY.tau; camera.getWorldDirection(_f); const huong = Math.atan2(_f.x, _f.z), ngoc = Math.asin(clamp(_f.y, -1, 1));
  let rel = huong - t.yaw; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
  const el = clamp((ngoc + 0.2) * 0.5, -0.03, 0.17);
  const ben = t.ts.sung && Math.abs(rel) > 0.55 && Math.abs(rel) < 2.6 ? (rel > 0 ? 1 : -1) : 0, mui = t.ts.mui && Math.abs(rel) < 0.6;
  return { rel, el, ben, mui };
}
function veNgamThuy(n) {
  const t = THUY.tau; if (!n.ben && !n.mui) { NGAM_MUC.visible = false; return; } NGAM_MUC.visible = true;
  const c = Math.cos(t.yaw), s = Math.sin(t.yaw), fx = Math.sin(t.yaw), fz = Math.cos(t.yaw);
  const p = n.mui ? new V3(t.pos.x + fx * t.ts.dai, MN + t.ts.boong + 0.5, t.pos.z + fz * t.ts.dai) : new V3(t.pos.x + c * n.ben * (t.ts.rong + 0.35), MN + t.ts.boong * 0.8, t.pos.z - s * n.ben * (t.ts.rong + 0.35));
  const h = n.mui ? new V3(fx, Math.tan(n.el), fz).normalize() : new V3(c * n.ben, Math.tan(n.el), -s * n.ben).normalize(), v = h.multiplyScalar(V_BI);
  for (let i = 0; i < 200; i++) { v.y -= G_BI * 0.03; p.addScaledVector(v, 0.03);
    for (const d of THUY.dich) if (d.song && d.g.visible && Math.hypot(p.x - d.pos.x, p.z - d.pos.z) < d.ts.dai * 0.8 + d.ts.rong && p.y < MN + d.ts.boong + 2) { NGAM_MUC.position.set(p.x, MN + 0.15, p.z); NGAM_MUC.material.color.set(0x4cff7a); NGAM_MUC.scale.setScalar(2); return; }
    if (p.y <= MN) break; }
  NGAM_MUC.position.set(p.x, MN + 0.15, p.z); NGAM_MUC.material.color.set(0xff5a3a); NGAM_MUC.scale.setScalar(2);
}
function veHudThuy() {
  const t = THUY.tau; if (!t) return; const m = $('#ltMau i'); const k = Math.max(0, t.hp / t.ts.hp * 100); if (m) { m.style.width = k + '%'; m.style.background = k > 55 ? '#6ccf6a' : k > 25 ? '#e0b43a' : '#e0503a'; }
  $('#ltDiem').textContent = `Đánh chìm ${THUY.diet}/${THUY.tong} · ${Math.round(Math.abs(t.v) * 1.944)} hải lý/giờ · ga ${Math.round(THUY.ga * 100)}%`;
}
function batThuy(h) {
  if (h && !h.md) { thongBao('Đang tải mô hình ' + h.ten + '… bấm lại sau giây lát'); return; }
  if (!h || THUY.on || LT.on || BAY.on || !THUY_TS[h.ma]) return;
  if (XE.on) xuongXe(); dungTuDong(); tatNgam(); dongThe(); amKhoi();
  THUY.tro = { x: NV.pos.x, z: NV.pos.z, yaw: NV.yaw };
  chuyenCanh(() => {
    anBaoTang(true);
    THUY.h = h; THUY.tau = taoTau(h, true); THUY.tau.pos.set(HO.xTran - 70, 0, HO.ben.z); THUY.tau.yaw = -Math.PI / 2; THUY.ga = 0; THUY.dich.length = 0; THUY.diet = 0; THUY.daRa = 0; THUY.ketThuc = false; THUY.cho = 2.5;
    THUY.camY = Math.max(3, THUY.tau.ts.boong + Math.min(10, THUY.tau.ts.dai * 0.25)); THUY.on = true;
    NV.n.g.visible = false; NV.duong.length = 0; NV.sau = null; datViTri(THUY.tau.pos.x, THUY.tau.pos.z, THUY.tau.yaw); veTau(THUY.tau, 0.016, 0);
    const v = new V3().subVectors(camera.position, controls.target).setLength(Math.max(26, THUY.tau.ts.dai * 2.6)); camera.position.copy(controls.target).add(v); camera.position.y = MN + THUY.camY + THUY.tau.ts.dai * 0.5 + 6;
    controls.maxDistance = 220; controls.minDistance = Math.max(6, THUY.tau.ts.dai * 0.8);
    $('#ltTen').textContent = 'Thủy chiến: ' + (h.ten_ngan || h.ten); $('#ltMau').hidden = false; veHudThuy();
    $('#ltGoiY').textContent = (MOBILE ? 'Cần gạt: ga – bánh lái · kéo màn hình quay sang một bên mạn để ngắm · 🔥 bắn' : 'W/S tăng – giảm ga · A/D bẻ lái · kéo chuột quay sang mạn trái / phải để ngắm, ngẩng lên để bắn xa · Space / bấm chuột: bắn loạt pháo')
      + (THUY.tau.ts.mui ? ' · nhìn về mũi: pháo mũi' : '') + (THUY.tau.ts.may && !MOBILE ? ' · H: còi tàu' : '') + ' · Tập trận giả định, không tái hiện một trận cụ thể';
    $('#ltBan').hidden = false; $('#ltBan').textContent = '🔥 Bắn'; $('#ltSm').hidden = true; $('#ltNut').hidden = false; $('#ltHud').hidden = false; document.body.classList.add('lai-thu');
    THUY.choChon = true; $('#ltDoKhoMoTa').textContent = `${h.ten_ngan || h.ten}: đánh chìm ${THUY.tong} tàu thuyền địch (mỗi lúc 2 chiếc). Ngắm về một bên mạn rồi bắn loạt pháo; tàu địch sẽ quay mạn bắn trả.`;
    document.querySelectorAll('#ltDoKho button').forEach((b) => b.classList.toggle('on', b.dataset.do === TRAN.doKho)); $('#ltDoKho').hidden = false;
    $('#nutCoi').hidden = !THUY.tau.ts.may;
    if (THUY.tau.ts.may) { amPhat('coitau', 0.6); TAU_TAT.may = amPhat('dongco', 0.001, 0.5, true); }
    TAU_TAT.am = amPhat('songnuoc', 0.001, 1, true);
  });
}
function donThuy() {
  for (const t of [THUY.tau, ...THUY.dich]) { if (!t) continue; scene.remove(t.g); if (t.nhan) scene.remove(t.nhan); for (const s of t.lua) scene.remove(s); }
  for (const b of THUY.bi) scene.remove(b.m); THUY.bi.length = 0; THUY.hen.length = 0; THUY.dich.length = 0; NGAM_MUC.visible = false; NGAM_MUC.scale.setScalar(1);
}
function ketThucThuy() {
  if (!THUY.on) return;
  chuyenCanh(() => {
    donThuy(); THUY.tau = null; THUY.on = false; anBaoTang(false); NV.n.g.visible = !CAM.mot; controls.maxDistance = 70; controls.minDistance = 2.2;
    amDung(TAU_TAT.may, 0.4); amDung(TAU_TAT.am, 0.4); TAU_TAT.may = TAU_TAT.am = null;
    const t = THUY.tro || { x: -140, z: -140, yaw: -Math.PI / 2 }; datViTri(t.x, t.z, t.yaw); NV.n.g.position.copy(NV.pos); NV.n.g.rotation.y = NV.yaw;
    $('#ltHud').hidden = true; $('#ltNut').hidden = true; $('#ltKq').hidden = true; $('#ltDoKho').hidden = true; $('#ltMau').hidden = true; $('#nutCoi').hidden = true; document.body.classList.remove('lai-thu');
  });
}
function ketQuaThuy(thang) {
  if (!THUY.on) return; const h = THUY.h;
  if (thang) { try { const ds = JSON.parse(localStorage.getItem('btqs-xong') || '[]'); if (!ds.includes(h.ma)) ds.push(h.ma); localStorage.setItem('btqs-xong', JSON.stringify(ds)); } catch (_) {} }
  $('#ltKqTieuDe').textContent = thang ? '🏆 Hoàn thành tập trận thủy chiến' : '🔥 Tàu đã bị đánh chìm';
  $('#ltKqNoiDung').textContent = thang ? `${h.ten} đã đánh chìm đủ ${THUY.tong} tàu thuyền địch (${DK().ten}) · thân tàu còn ${Math.max(0, Math.round(THUY.tau.hp / THUY.tau.ts.hp * 100))}%.`
    : `${h.ten} đã đánh chìm ${THUY.diet}/${THUY.tong} tàu thuyền địch. Mẹo: đừng để hai tàu địch cùng kẹp mạn; quay mạn đủ pháo về phía địch rồi mới bắn loạt.`;
  $('#ltKq').hidden = false;
}
function choiLaiThuy() {
  $('#ltKq').hidden = true; const h = THUY.h; donThuy(); THUY.on = false; scene.remove(THUY.tau && THUY.tau.g);
  THUY.tau = taoTau(h, true); THUY.tau.pos.set(HO.xTran - 70, 0, HO.ben.z); THUY.tau.yaw = -Math.PI / 2; THUY.ga = 0; THUY.diet = 0; THUY.daRa = 0; THUY.ketThuc = false; THUY.cho = 2.5; THUY.on = true; THUY.choChon = false;
  datViTri(THUY.tau.pos.x, THUY.tau.pos.z, THUY.tau.yaw); veHudThuy(); thongBao(`⚔ ${DK().ten}: đánh chìm ${THUY.tong} tàu thuyền địch`);
}
function thuyCapNhat(dt) {
  const t = THUY.tau, T = dongHo.elapsedTime; if (!t) return;
  // điều khiển: W/S chỉnh ga từ từ (như tay chuông máy), cần gạt đặt ga trực tiếp
  let lai = 0; if (PHIM.a || PHIM.arrowleft) lai += 1; if (PHIM.d || PHIM.arrowright) lai -= 1; lai = clamp(lai - JOY.x, -1, 1);
  let g = 0; if (PHIM.w || PHIM.arrowup) g += 1; if (PHIM.s || PHIM.arrowdown) g -= 1;
  if (t.song && !THUY.ketThuc) { THUY.ga = clamp(THUY.ga + g * 0.45 * dt, -0.35, 1); if (Math.abs(JOY.y) > 0.15) THUY.ga = lerp(THUY.ga, clamp(-JOY.y, -0.35, 1), 1 - Math.pow(0.05, dt)); }
  else { THUY.ga = 0; lai = 0; }
  if (t.song) chayTau(t, THUY.ga, lai, dt); else t.v *= Math.pow(0.3, dt);
  veTau(t, dt, T); NV.pos.set(t.pos.x, 0, t.pos.z); NV.yaw = t.yaw; NV.toc = Math.abs(t.v);
  // ngắm + bắn
  const n = ngamThuy();
  for (const q of t.B.pv) { const muon = clamp(n.rel, -2.4, 2.4); q.goc += clamp(muon - q.goc, -0.7 * dt, 0.7 * dt); q.o.rotation.y = q.y0 + q.goc; }
  t.napL -= dt; t.napR -= dt; t.napM -= dt; veNgamThuy(n);
  if ((PHIM[' '] || LT.banCho) && t.song && !THUY.ketThuc) {
    PHIM[' '] = false;
    if (n.ben) { const k = n.ben > 0 ? 'napL' : 'napR'; if (t[k] <= 0) { t[k] = t.ts.nap; banMan(t, n.ben, n.el, 0.008); RUNG.v = Math.max(RUNG.v, 0.12); } else thongBao(`Mạn ${n.ben > 0 ? 'trái' : 'phải'} đang nạp đạn… (${t[k].toFixed(1)} s)`); }
    else if (n.mui) { if (t.napM <= 0) { t.napM = t.ts.nap; banMui(t, n.el, 0.006); } else thongBao('Pháo mũi đang nạp đạn…'); }
    else thongBao(t.ts.sung ? 'Quay máy quay sang mạn trái hoặc mạn phải để ngắm pháo mạn' : 'Nhìn về phía mũi thuyền để ngắm pháo mũi');
  }
  LT.banCho = false;
  if (PHIM.h && t.ts.may && !THUY.coiT) { THUY.coiT = 3; amPhat('coitau', 0.55); } THUY.coiT = Math.max(0, (THUY.coiT || 0) - dt);
  for (let i = THUY.hen.length - 1; i >= 0; i--) { const e = THUY.hen[i]; if ((e.tre -= dt) <= 0) { THUY.hen.splice(i, 1); e.f(); } }
  // tàu địch
  if (!THUY.choChon && !THUY.ketThuc) { const song = THUY.dich.filter((d) => d.song).length; THUY.cho -= dt; if (song < 2 && THUY.daRa < THUY.tong && THUY.cho <= 0) { raTauDich(); THUY.cho = R(4, 8); } }
  for (const d of THUY.dich) { if (!d.g.visible) continue; if (d.song) aiTau(d, dt); else d.v *= Math.pow(0.3, dt); veTau(d, dt, T); }
  capNhatBi(dt);
  // âm thanh: máy hơi nước (tàu liên quân) + nước rẽ mạn theo tốc độ
  const c = AM.ctx; if (c) { const k = Math.abs(t.v) / t.ts.v;
    if (TAU_TAT.may) { TAU_TAT.may.s.playbackRate.setTargetAtTime(0.42 + k * 0.3, c.currentTime, 0.3); TAU_TAT.may.g.gain.setTargetAtTime(t.song ? 0.16 + Math.abs(THUY.ga) * 0.14 : 0, c.currentTime, 0.4); }
    if (TAU_TAT.am) TAU_TAT.am.g.gain.setTargetAtTime(0.15 + k * 0.55, c.currentTime, 0.4); }
  if ((THUY.hudT -= dt) <= 0) { THUY.hudT = 0.2; veHudThuy(); }
}

/* ---------------- góc nhìn thứ nhất: đi bộ (hai bàn tay), ghế lái Jeep, buồng lái xe tăng/xe tải, buồng lái máy bay ---------------- */
const CAM = { mot: false, yaw: 0, pitch: 0, keo: null };
scene.add(camera);
const TAY = new THREE.Group(); camera.add(TAY); TAY.visible = false;
const tayM = { ao: new THREE.MeshStandardMaterial({ color: 0x2f6b4f, roughness: 0.85 }), da: new THREE.MeshStandardMaterial({ color: 0xc89a7a, roughness: 0.7 }) };
const TAY2 = [];
for (const ben of [-1, 1]) {
  const canh = new THREE.Group(); canh.position.set(ben * 0.24, -0.27, -0.42); TAY.add(canh);
  const tay = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.42, 10).rotateX(Math.PI / 2), tayM.ao); tay.position.z = 0.02; canh.add(tay);
  const ban = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.045, 0.13), tayM.da); ban.position.set(0, -0.005, -0.25); canh.add(ban);
  const ngon = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 0.07), tayM.da); ngon.position.set(-ben * 0.05, 0.005, -0.22); ngon.rotation.y = ben * 0.5; canh.add(ngon);
  canh.rotation.set(0.12, -ben * 0.12, 0); TAY2.push(canh);
}
function doiGocNhin(on) {
  CAM.mot = on ?? !CAM.mot; const b = $('#nutGocNhin'); b.classList.toggle('on', CAM.mot); b.textContent = CAM.mot ? '👁 Góc nhìn thứ ba' : '👁 Góc nhìn thứ nhất';
  CAM.yaw = 0; CAM.pitch = CAM.mot ? (XE.on ? -0.24 : -0.05) : 0;
  if (!BAY.on) controls.enabled = !CAM.mot;
  if (NV.n) NV.n.g.visible = !CAM.mot && !LT.on && !BAY.on && !THUY.on;
  document.body.classList.toggle('goc-mot', CAM.mot);
  if (!CAM.mot) { const s = new V3(-Math.sin(NV.yaw), 0, -Math.cos(NV.yaw)); camera.position.set(NV.pos.x + s.x * 8, 4.5, NV.pos.z + s.z * 8); controls.target.set(NV.pos.x, 1.55, NV.pos.z); camera.up.set(0, 1, 0); NV.cu.copy(NV.pos); }
  else { const m = MAU_NV[NV_CHON]; tayM.ao.color.set(m.ao); tayM.da.color.set(m.da); }
  thongBao(CAM.mot ? (BAY.on ? 'Buồng lái — nhìn qua kính chắn gió' : LT.on ? 'Ngồi trong xe — kéo để nhìn, tháp pháo xoay theo' : XE.on ? 'Ghế lái xe Jeep' : 'Góc nhìn thứ nhất — kéo chuột / màn hình để nhìn quanh') : 'Góc nhìn thứ ba');
}
$('#nutGocNhin').onclick = () => doiGocNhin();
addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'v' && DA_VAO && !(e.target.closest && e.target.closest('input,textarea'))) doiGocNhin(); });
canvas.addEventListener('pointerdown', (e) => { if (CAM.mot || BAY.on) CAM.keo = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
addEventListener('pointermove', (e) => {
  if (!CAM.keo || e.pointerId !== CAM.keo.id) return; const dx = e.clientX - CAM.keo.x, dy = e.clientY - CAM.keo.y; CAM.keo.x = e.clientX; CAM.keo.y = e.clientY;
  const k = MOBILE ? 0.006 : 0.0042;
  if (CAM.mot && !XE.on && !LT.on && !BAY.on) NV.yaw -= dx * k; else CAM.yaw -= dx * k;
  CAM.pitch = clamp(CAM.pitch - dy * k, -1.2, 1.1);
});
addEventListener('pointerup', (e) => { if (CAM.keo && e.pointerId === CAM.keo.id) CAM.keo = null; });
const _e = new THREE.Euler(0, 0, 0, 'YXZ'), _cq = new THREE.Quaternion(), _cp = new V3();
function mayQuayMot(dt) {
  if (BAY.on || BAY.g) {
    // buồng lái máy bay
    const B = BAY, dai = B.dai || 5, cao = B.cao || 3;
    _cp.set(0, B.h.day + cao * (B.truc ? 0.42 : 0.5), dai * (B.truc ? 0.62 : /b52d|c47|c130a|ac119k/.test(B.h.ma) ? 0.78 : 0.58)).applyQuaternion(B.q).add(B.pos);
    camera.position.copy(_cp); _e.set(CAM.pitch, CAM.yaw + Math.PI, 0); _cq.setFromEuler(_e); camera.quaternion.copy(B.q).multiply(_cq);
    camera.up.set(0, 1, 0); return;
  }
  if (THUY.on && THUY.tau) {   // đứng trên boong sau đài chỉ huy, nhìn về mũi
    const t = THUY.tau; _cp.set(0, t.ts.boong + 2.3, -t.ts.dai * 0.45).applyAxisAngle(Y_UP, t.yaw); _cp.x += t.pos.x; _cp.z += t.pos.z; _cp.y += t.g.position.y;
    camera.position.copy(_cp); _e.set(CAM.pitch, t.yaw + CAM.yaw + Math.PI, 0); camera.quaternion.setFromEuler(_e); return;
  }
  if (LT.on) {
    const B = LT.B, g = LT.g; g.updateMatrixWorld(true);
    if (B.thap) { B.thap.getWorldPosition(_cp); _cp.y += 1.15; } else { _cp.set(LT.kieu === 'banh' ? 0.42 : 0, LT.h.cao * 0.72 - (LT.h.be === false ? 0 : 0.35), LT.dai * 0.55).applyAxisAngle(Y_UP, NV.yaw).add(NV.pos); _cp.y += g.position.y; }
    camera.position.copy(_cp); _e.set(CAM.pitch, NV.yaw + CAM.yaw + Math.PI, 0); camera.quaternion.setFromEuler(_e); return;
  }
  if (XE.on) {
    XE.g.updateMatrixWorld(true); _cp.copy(MAT_LAI); XE.g.localToWorld(_cp); camera.position.copy(_cp);
    _e.set(CAM.pitch, NV.yaw + CAM.yaw + Math.PI, 0); camera.quaternion.setFromEuler(_e); return;
  }
  // đi bộ: mắt ở tầm đầu, hai tay đánh theo bước chân
  const cao = 1.6 * (MAU_NV[NV_CHON].sc || 1), buoc = NV.buoc || 0, lac = Math.min(1, NV.toc / 1.4);
  camera.position.set(NV.pos.x, cao + Math.abs(Math.sin(buoc * 2.2)) * 0.035 * lac, NV.pos.z);
  _e.set(CAM.pitch, NV.yaw + Math.PI, 0); camera.quaternion.setFromEuler(_e);
  TAY2.forEach((c, i) => { const ph = Math.sin(buoc * 2.2 + (i ? Math.PI : 0)) * lac; c.position.z = -0.42 + ph * 0.09; c.position.y = -0.27 + Math.abs(ph) * 0.03 - (1 - lac) * 0.06; c.rotation.x = 0.12 + ph * 0.25; });
}
// hai bàn tay thật (ảnh tách nền) ở góc nhìn thứ nhất: đánh theo bước khi đi bộ, nắm vô lăng khi lái Jeep
const TAY_ANH = $('#tayAnh'), TA = [$('#tayTrai'), $('#tayPhai')], _ta = [new V3(), new V3()]; let tayLai = 0;
function veTayAnh(dt) {
  const hien = CAM.mot && DA_VAO && !LT.on && !BAY.on && !BAY.g && !THUY.on; if (TAY_ANH.hidden !== !hien) TAY_ANH.hidden = !hien; if (!hien) return;
  TAY_ANH.classList.toggle('xe', XE.on);
  if (XE.on) {   // hai tay nắm hai bên vành vô lăng (chiếu vị trí vô lăng 3D lên màn hình), xoay theo góc lái
    tayLai = lerp(tayLai, XE.lai, 1 - Math.pow(0.002, dt)); XE.g.updateMatrixWorld(true);
    const c = XE.g.localToWorld(_ta[0].copy(VO_LANG.c)).project(camera), r = XE.g.localToWorld(_ta[1].copy(VO_LANG.c).setX(VO_LANG.c.x + VO_LANG.r)).project(camera);
    const W = innerWidth, H = innerHeight, cx = (c.x + 1) / 2 * W, cy = (1 - c.y) / 2 * H, rx = (r.x + 1) / 2 * W - cx, ry = (1 - r.y) / 2 * H - cy;
    const R0 = Math.hypot(rx, ry), g0 = Math.atan2(ry, rx), quay = -tayLai * 0.9, cao = R0 * 1.55;
    TA.forEach((el, i) => {   // i = 0: tay trái (vành bên trái màn hình), 1: tay phải
      const g = (i ? 0 : Math.PI) + (i ? -0.5 : 0.5) + quay, px = cx + Math.cos(g) * R0, py = cy + Math.sin(g) * R0;   // tư thế 10 giờ – 2 giờ
      el.style.left = (px - cao * (i ? 0.34 : 0.25)).toFixed(1) + 'px'; el.style.top = (py - cao * 0.1).toFixed(1) + 'px'; el.style.height = cao.toFixed(1) + 'px';
      el.style.transform = `rotate(${((i ? 1 : -1) * 6 + quay * 57).toFixed(1)}deg)`;
    });
    return;
  }
  TA.forEach((el) => { el.style.left = el.style.top = el.style.height = ''; });
  const buoc = NV.buoc || 0, lac = Math.min(1, NV.toc / 1.4);
  TA.forEach((el, i) => { const ph = Math.sin(buoc * 2.2 + (i ? Math.PI : 0)) * lac;
    el.style.transform = `translate(${(i ? -1 : 1) * ph * 1.2}vw, ${(ph * 6 + (1 - lac) * 5).toFixed(2)}vh) rotate(${((i ? 1 : -1) * ph * 6).toFixed(1)}deg)`; });
}
// bảng đồng hồ buồng lái (vẽ bằng canvas 2D trên màn hình)
const BL = $('#buongLai'), blk = BL.getContext('2d');
function veBuongLai() {
  const hien = CAM.mot && (BAY.on || LT.on || XE.on); BL.hidden = !hien; if (!hien) return;
  const w = BL.width = innerWidth, h = BL.height = innerHeight, k = blk; k.clearRect(0, 0, w, h);
  if (BAY.on) {
    // đường chân trời nhân tạo + thang độ ngóc kiểu HUD
    _fw.set(0, 0, 1).applyQuaternion(BAY.q); _rt.set(-1, 0, 0).applyQuaternion(BAY.q);
    const ngoc = Math.asin(clamp(_fw.y, -1, 1)), bank = Math.asin(clamp(_rt.y, -1, 1)), px = h / 1.2;
    k.save(); k.translate(w / 2, h / 2); k.rotate(bank); k.strokeStyle = 'rgba(120,255,140,.85)'; k.fillStyle = 'rgba(120,255,140,.9)'; k.lineWidth = 2; k.font = '12px system-ui';
    for (let d = -60; d <= 60; d += 10) { const y = (ngoc * 180 / Math.PI - d) * px / 60 * 0.9; if (Math.abs(y) > h * 0.35) continue; const L = d === 0 ? w * 0.3 : 70; k.beginPath(); k.moveTo(-L, y); k.lineTo(-L * 0.25, y); k.moveTo(L * 0.25, y); k.lineTo(L, y); k.stroke(); if (d) { k.fillText(d, L + 6, y + 4); } }
    k.restore(); k.strokeStyle = 'rgba(120,255,140,.95)'; k.lineWidth = 2; k.beginPath(); k.moveTo(w / 2 - 22, h / 2); k.lineTo(w / 2 - 6, h / 2); k.lineTo(w / 2, h / 2 + 6); k.lineTo(w / 2 + 6, h / 2); k.lineTo(w / 2 + 22, h / 2); k.stroke();
    // khung buồng lái
    k.fillStyle = 'rgba(28,30,26,.92)'; k.beginPath(); k.moveTo(0, h); k.lineTo(0, h * 0.8); k.quadraticCurveTo(w / 2, h * 0.7, w, h * 0.8); k.lineTo(w, h); k.fill();
    k.strokeStyle = 'rgba(28,30,26,.95)'; k.lineWidth = Math.max(10, w * 0.012); k.beginPath(); k.moveTo(w * 0.18, h * 0.78); k.lineTo(w * 0.3, 0); k.moveTo(w * 0.82, h * 0.78); k.lineTo(w * 0.7, 0); k.stroke();
    matDongHo(k, w * 0.32, h * 0.9, Math.min(46, h * 0.06), Math.abs(BAY.v) * 3.6, 0, 500, 'km/h'); matDongHo(k, w * 0.5, h * 0.9, Math.min(46, h * 0.06), BAY.pos.y, 0, 1500, 'm');
    matDongHo(k, w * 0.68, h * 0.9, Math.min(46, h * 0.06), ((Math.atan2(_fw.x, _fw.z) * 180 / Math.PI) + 540) % 360, 0, 360, 'hướng');
  } else if (LT.on && LT.B.thap) {
    // kính ngắm xe tăng: vòng tối + thước ngắm
    const g = k.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.32, w / 2, h / 2, Math.min(w, h) * 0.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.94)');
    k.fillStyle = g; k.fillRect(0, 0, w, h); k.strokeStyle = 'rgba(30,20,10,.9)'; k.lineWidth = 2; k.beginPath(); k.moveTo(w / 2 - 120, h / 2); k.lineTo(w / 2 - 14, h / 2); k.moveTo(w / 2 + 14, h / 2); k.lineTo(w / 2 + 120, h / 2); k.moveTo(w / 2, h / 2 + 14); k.lineTo(w / 2, h / 2 + 110); k.stroke();
    for (let i = 1; i <= 4; i++) { k.beginPath(); k.moveTo(w / 2 - 10, h / 2 + i * 24); k.lineTo(w / 2 + 10, h / 2 + i * 24); k.stroke(); }
    k.fillStyle = 'rgba(255,210,120,.9)'; k.font = '13px system-ui'; k.fillText(LT.napT > 0 ? 'NẠP ĐẠN…' : 'SẴN SÀNG', w / 2 - 30, h / 2 - 22);
  } else {
    // bảng táp-lô xe (Jeep: táp-lô 3D thật, chỉ thêm đồng hồ nhỏ)
    if (!XE.on) k.fillStyle = 'rgba(24,22,18,.92)'; k.beginPath(); k.moveTo(0, h); k.lineTo(0, h * 0.84); k.quadraticCurveTo(w / 2, h * 0.77, w, h * 0.84); k.lineTo(w, h); if (!XE.on) k.fill();
    const v = Math.abs(XE.on ? XE.v : LT.v) * 3.6; matDongHo(k, XE.on ? w - 70 : w * 0.5, XE.on ? h - 150 : h * 0.92, Math.min(44, h * 0.055), v, 0, XE.on ? 100 : 80, 'km/h');
  }
}
function matDongHo(k, x, y, r, gt, a, b, nhan) {
  k.save(); k.fillStyle = '#111'; k.strokeStyle = '#c9b27a'; k.lineWidth = 2; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill(); k.stroke();
  const t = clamp((gt - a) / (b - a), 0, 1), g = Math.PI * 0.75 + t * Math.PI * 1.5; k.strokeStyle = '#ffcf6b'; k.lineWidth = 3; k.beginPath(); k.moveTo(x, y); k.lineTo(x + Math.cos(g) * r * 0.82, y + Math.sin(g) * r * 0.82); k.stroke();
  k.fillStyle = '#f1e6d2'; k.font = '600 11px system-ui'; k.textAlign = 'center'; k.fillText(Math.round(gt) + ' ' + nhan, x, y + r * 0.55); k.restore();
}

/* ---------------- cây đong đưa trong gió (đổ bóng giữ nguyên, chỉ tán lá lay) ---------------- */
const GIO = { value: 0 };
for (const m of [MAT.la, MAT.la2]) m.onBeforeCompile = (sh) => {
  sh.uniforms.uGio = GIO;
  sh.vertexShader = 'uniform float uGio;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
      vec3 goc = vec3(instanceMatrix[3][0], 0.0, instanceMatrix[3][2]);
    #else
      vec3 goc = vec3(0.0);
    #endif
    float cao = max(0.0, position.y - 2.2);
    float pha = uGio * 1.3 + goc.x * 0.21 + goc.z * 0.17;
    transformed.x += (sin(pha) * 0.10 + sin(pha * 2.7 + position.y) * 0.035) * cao;
    transformed.z += (cos(pha * 0.8) * 0.07 + sin(pha * 3.1 + position.x) * 0.03) * cao;`);
};

/* ---------------- khách tham quan khác ---------------- */
const KHACH = [];
async function moiKhach() {
  const so = MOBILE ? 6 : 13;
  for (let i = 0; i < so; i++) {
    const mi = KHACH_MAU[i % KHACH_MAU.length], mau = MAU_NV[mi]; let src; try { src = await napNguoi(mi); } catch (_) { continue; }
    const n = taoNguoi(src, mau, mau.vai[(i >> 1) % mau.vai.length]); n.mixer._khach = true;
    const nut = NUT[(Math.random() * NUT.length) | 0];
    const k = { n, pos: new V3(nut.x + R(-1, 1), 0, nut.z + R(-1, 1)), yaw: R(0, 6.28), duong: [], cho: R(0, 4), toc: 0, v: R(1.0, 1.3), chi: false, nhin: null };
    k.n.g.position.copy(k.pos); KHACH.push(k);
  }
}
// V1.7: đường đi của khách lệch sang bên phải theo chiều đi (trừ điểm cuối là chỗ đứng xem), góc cua tính theo phân giác
function lechPhai(ds, d) {
  const n = ds.length; if (n < 2) return ds; const out = ds.map((p) => p.clone());
  for (let i = 0; i < n - 1; i++) {
    const a = ds[Math.max(0, i - 1)], b = ds[i], c = ds[i + 1];
    let ux = c.x - b.x, uz = c.z - b.z; const l2 = Math.hypot(ux, uz) || 1; ux /= l2; uz /= l2;
    let mx = ux, mz = uz;
    if (i > 0) { let vx = b.x - a.x, vz = b.z - a.z; const l1 = Math.hypot(vx, vz); if (l1 > 0.01) { vx /= l1; vz /= l1; mx = ux + vx; mz = uz + vz; const lm = Math.hypot(mx, mz) || 1; mx /= lm; mz /= lm; } }
    const k = d / Math.max(0.55, mx * ux + mz * uz);
    out[i].x = b.x - mz * k; out[i].z = b.z + mx * k;            // bên phải của hướng (mx, mz) là (−mz, mx)
  }
  return out;
}
function capNhatKhach(dt) {
  for (const k of KHACH) {
    if (k.cho > 0) { k.cho -= dt; k.toc = lerp(k.toc, 0, 1 - Math.pow(0.002, dt)); if (k.nhin != null) { let dy = k.nhin - k.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); k.yaw += dy * (1 - Math.pow(0.02, dt)); } }
    else if (!k.duong.length) {
      const ds = HV.filter((h) => h.san); if (!ds.length) { k.cho = 2; continue; }
      const h = ds[(Math.random() * ds.length) | 0]; const lech = new V3(R(-2, 2), 0, R(-2, 2)); const d = h.xem.clone().add(lech);
      if (biChan(d.x, d.z, 0.2)) d.copy(h.xem);
      k.duong = lechPhai(timDuong(k.pos.x, k.pos.z, d.x, d.z), 1.45); k.dich = h;   // V1.7: đi bên phải lối, chừa nửa trái cho xe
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
    tronDongTac(k.n, k.cho > 0 && k.chi && k.cho > 2 ? { chi: 1 } : { di: di, dung: 1 - di }, dt, Math.max(k.toc, 0.5));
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
try { const c = +localStorage.getItem('btqs-nv'); if (c >= 0 && c < 7) document.querySelector(`#chonNv button[data-nv="${c}"]`).click(); } catch (_) {}
if (!NHUNG && /\/khong-gian\//.test(location.pathname)) $('#veTrangChu').hidden = false;
if (NHUNG) document.body.classList.add('nhung');
if (MOBILE) document.body.classList.add('dt');   // V1.8: điện thoại, máy tính bảng: bỏ ô tiêu đề / báo vị trí

async function khoiDong() {
  tien(0.05, 'Đang đọc danh mục hiện vật…');
  DL = await (await fetch('data/hien-vat.json?v=2.0')).json();
  for (const k of DL.khu) KHU[k.id] = k;
  HV = DL.hien_vat.map((h, i) => ({ ...h, i, yaw: (h.yaw || 0) * D2R, lop: MAU_PHE(h.phe), banKinh: h.khu === 'may-bay' ? 18 : 7, wx: h.x, wz: h.z, cao: 3 }));
  // máy bay lớn: bán kính tránh trồng cây theo kích thước
  for (const h of HV) { const m = /(?:Sải cánh|Rộng|Dài cả cánh quạt) ([\d,]+)/.exec(h.kich_thuoc); if (m) h.banKinh = parseFloat(m[1].replace(',', '.')) / 2 + 4; if (h.nuoc) h.banKinh = 12; }
  try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]); } catch (_) {}
  tien(0.15, 'Đang dựng khuôn viên bảo tàng…'); dungKhuonVien(); dungDanhMuc(); veBanDoNen();
  tien(0.3, 'Đang nạp động tác của khách tham quan…');
  tien(0.5, 'Đang mời khách tham quan vào bảo tàng…');
  await napNguoi(NV_CHON).catch(() => null);
  // máy quay ban đầu: sau lưng nhân vật, nhìn về phía Bắc (vào bảo tàng)
  camera.position.set(0, 3.1, 69.5); controls.target.set(0, 1.55, 56.5); NV.cu.copy(NV.pos);   // V1.7: đứng ngay trong cổng (đường nhựa dừng ở mép cổng)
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

// mặt hồ: vân sóng trôi, hiện vật nổi dập dềnh; tiếng sóng vỗ khi đứng gần hồ
const AM_HO = { n: null, t: 0 };
function capNhatHo(dt) {
  const T = dongHo.elapsedTime; TEX_SONG.offset.set(T * 0.011, T * 0.007);
  for (const q of HO_NOI) { if (!q.o.visible) continue; q.o.position.y = q.y0 + Math.sin(T * 0.85 + q.ph) * 0.07 * (q.lac ?? 1);
    if (q.lac != null) { q.o.rotation.z = Math.sin(T * 0.62 + q.ph) * 0.014 * q.lac; q.o.rotation.x = Math.sin(T * 0.48 + q.ph * 1.3) * 0.005; } else q.o.rotation.z = Math.sin(T * 1.1 + q.ph) * 0.08; }
  if ((AM_HO.t -= dt) > 0 || !AM.ctx) return; AM_HO.t = 0.3;
  const gan = THUY.on || BAY.on || LT.on ? 0 : NV.pos.x > HO.x1 + 70 ? 0 : clamp(1 - kcBien(NV.pos.x, NV.pos.z) / 55, 0, 1);
  if (gan > 0.02 && !AM_HO.n) AM_HO.n = amPhat('songnuoc', 0.001, 1, true);
  if (AM_HO.n) { AM_HO.n.g.gain.setTargetAtTime(gan * 0.32, AM.ctx.currentTime, 0.5); if (gan <= 0.02) { const n = AM_HO.n; AM_HO.n = null; amDung(n, 0.6); } }
}
/* ---------------- vòng lặp ---------------- */
const dongHo = new THREE.Clock(); let tBD = 0, tGan = 0;
function vong() {
  requestAnimationFrame(vong);
  if (DA_THOAT) return;   // đã thoát: không vẽ, không tính (đỡ tốn pin)
  const dt = Math.min(dongHo.getDelta(), 0.05);
  if (DA_VAO) { diChuyenNV(dt); if (!LT.on && !THUY.on) capNhatKhach(dt); capNhatHo(dt); capNhatDan(dt); capNhatHieuUng(dt); capNhatBom(dt); if (LT.on) capNhatXeDich(dt, dongHo.elapsedTime); }
  for (const o of QUAY_HV) o.rotation.y += dt * 0.63;
  GIO.value = dongHo.elapsedTime; BAU_TROI.t.value = dongHo.elapsedTime; BAU_TROI.m.position.copy(camera.position);
  for (const m of MIXERS) { if ((LT.on || THUY.on) && (m._khach || (NV.n && m === NV.n.mixer))) continue; m.update(dt); }
  mayQuay(dt);
  if (VONG.visible) { vongT -= dt * 1.4; VONG.material.opacity = Math.max(0, vongT); VONG.scale.setScalar(1 + (1 - vongT) * 0.8); if (vongT <= 0) VONG.visible = false; }
  if (DA_VAO) { capNhatNhan(); if ((tGan += dt) > 0.15) { tGan = 0; capNhatGan(); } if ((tBD += dt) > 0.1) { tBD = 0; veBanDo(); } }
  renderer.render(scene, camera);
}
vong();
khoiDong().catch((e) => { console.error(e); tien(0, 'Không tải được bảo tàng: ' + e.message); });
window.__BTQS = { THUY, batThuy, thuyCapNhat, capNhatHieuUng, BAY, batBay, HO, NGAM, NV, get HV() { return HV; }, KHACH, camera, controls, scene, renderer, chonHV, batTour, datViTri, XE_DICH, LT, batLaiThu, THREE, TRAN, hDat };
