// Bạch Đằng 1288 · phần riêng của trận, cắm vào bộ máy 2.2.0 tại các chỗ /*@@RIENG:sN@@*/.
// Nguồn: BachDang1288/build (nền HTCD + bd_over_*.js), ghép bằng ghep_rieng.py. Tái dựng mô phỏng — cần đối chiếu tư liệu.

//@@ s1
// Sa bàn Bạch Đằng 1288 — three.js, bộ máy 2.2.0, phần riêng tách từ Hàm Tử – Chương Dương 1285 (V1.3) + bãi cọc, thủy triều của Bạch Đằng 938.
// Địa hình: sa bàn Bạch Đằng 938 (OSM + AWS Terrarium, tâm 20,9651 B · 106,7640 Đ, R 4 180 m). Quân Trần / Nguyên, ngựa, chiến thuyền:
// kho chung đã nướng cho Hàm Tử – Chương Dương (cung thủ đứng thẳng, giáo giữ yên khi hành quân, khiên mộc, mái chèo thò từ thân đại thuyền).
// Mọi mốc diễn biến tính theo tiến độ chương CT(i, u) để co giãn theo giọng đọc thật.

//@@ s2
const progress = (f, m) => { lp.style.width = (f * 100).toFixed(0) + '%'; if (m) lm.textContent = m; };
// ------------------------------------------------------------------ helpers
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
function keys(K, t) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const u = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return lerp(K[i - 1][1], K[i][1], ease(u)); } return K[K.length - 1][1]; }
function angLerp(a, b, t) { let d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; return a + d * t; }
function rnd(i, k = 0) { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }

//@@ s3
// V2.1 (anh Thắng: mở rộng sa bàn, bãi cọc vào giữa): địa hình dựng lại, tâm sa bàn dời tới giữa bãi cọc. Toạ độ mới = toạ độ sa bàn 938 − (OX, OZ);
// các mốc viết theo toạ độ cũ đi qua OV()/− OX, − OZ để giữ đúng chỗ.
const OX = 700, OZ = 2990, OV = (x, y, z) => new THREE.Vector3(x - OX, y, z - OZ);
const STAKE_TOP = -1.0;              // đỉnh cọc (m, so với mực nước trung bình) — giả định
const LOW = -2.6, HIGH = 2.2;        // triều rút / triều lên (mô phỏng khái niệm, không phải số đo năm 1288)
// "thời gian thế giới": diễn biến trên sa bàn chạy theo một trục riêng (13 chặng, giữ từ bản dựng V1 + chặng 12 chuẩn bị cọc);
// phim V2 chiếu từng góc máy bằng cách trỏ vào một khoảnh khắc trên trục này (xem V2MAP ở s34)
const W1 = [[0, 67.84], [67.84, 143.69], [143.69, 222.01], [222.01, 297.54], [297.54, 369.04], [369.04, 447.63], [447.63, 525.35], [525.35, 601.53], [601.53, 681.49], [681.49, 752.58], [752.58, 824.85], [824.85, 912.5], [912.5, 972.5]];
const CT = (i, u) => { const s = W1[Math.min(i, W1.length - 1)]; return s[0] + u * (s[1] - s[0]); };
const CV = (i, u) => { const s = STORY.scenes[Math.min(i, STORY.scenes.length - 1)]; return s.t0 + u * (s.t1 - s.t0); };

//@@ s4
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 1, 160000);
camera.position.set(-2500, 3600, 9000);

//@@ s5
const SEC_X = 99999;            // trận này không có mặt cắt
const secPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), SEC_X);
//@@ s6
// V2.1b: vành ngoài sa bàn Bạch Đằng — sông kéo dài uốn nhẹ, thuôn dần ở thượng nguồn; hạ nguồn loe ra cửa sông rồi ra biển (hướng gần đúng, chỉ để định hướng).
// Màu nền vành ngoài lấy theo màu đất ven mép sa bàn (vàng ô-liu, có mảng sẫm) thay cho màu cỏ xanh phẳng trước đây.
const outerTex = (() => {
  const N = 2048, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d');
  c.fillStyle = '#000'; c.fillRect(0, 0, N, N);
  const P = INST.song, px = (x) => (x / 80000 + 0.5) * N, W = INST.song_w.filter((w) => w > 0), wm = W.reduce((a, b) => a + b, 0) / Math.max(1, W.length);
  const lw = (w) => Math.max(2, (w * 2) / 80000 * N);
  c.strokeStyle = c.fillStyle = '#fff'; c.lineCap = c.lineJoin = 'round';
  c.lineWidth = lw(wm); c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(px(p[0]), px(p[1])) : c.moveTo(px(p[0]), px(p[1])))); c.stroke();
  // kéo dài một đầu: đi theo hướng cuối dòng, uốn nhẹ (sin), bề rộng đổi dần từ w0 tới w1
  const ext = (p, q, len, w0, w1, bend) => {
    const dx = p[0] - q[0], dz = p[1] - q[1], L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, nx = -uz, nz = ux;
    let prev = p;
    for (let i = 1; i <= 60; i++) {
      const s = (i / 60) * len, o = Math.sin(s / 5200) * bend * Math.min(1, s / 4000), cur = [p[0] + ux * s + nx * o, p[1] + uz * s + nz * o];
      c.lineWidth = lw(w0 + (w1 - w0) * i / 60); c.beginPath(); c.moveTo(px(prev[0]), px(prev[1])); c.lineTo(px(cur[0]), px(cur[1])); c.stroke(); prev = cur;
    }
    return [ux, uz];
  };
  const a = P[0], a2 = P[Math.min(20, P.length - 1)], b = P[P.length - 1], b2 = P[Math.max(0, P.length - 21)];
  ext(a, a2, 40000, wm, wm * 0.45, 700);                   // thượng nguồn (về phía sông Kinh Thầy – Vạn Kiếp)
  const [ux, uz] = ext(b, b2, 9000, wm * 1.2, wm * 4, 400);  // hạ nguồn: loe dần ra cửa Nam Triệu
  c.beginPath(); c.arc(px(b[0] + ux * 52000), px(b[1] + uz * 52000), (43000 / 80000) * N, 0, Math.PI * 2); c.fill();   // biển (mép gần ≈ 9 km ngoài sa bàn)
  const t = new THREE.CanvasTexture(cv); t.flipY = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t;
})();
const groundMat = fogShader({
  uniforms: { uGround: U.ground, uLight: U.light, uOuter: { value: outerTex }, uGrass: { value: new THREE.Color(0.215, 0.205, 0.118) }, uDark: { value: new THREE.Color(0.105, 0.118, 0.066) }, uGk: { value: 0.3 }, uSk: { value: 2 }, uHk: { value: 1.3 }, uHw: { value: 1.6 }, uHc: { value: new THREE.Color(1, 1, 1) }, uSunCol: U.sunCol, uSunDir: U.sunDir },
  fpre: 'uniform vec3 uGround; uniform float uLight; uniform sampler2D uOuter; uniform vec3 uGrass, uDark; uniform float uGk, uSk, uHk, uHw; uniform vec3 uHc, uSunCol, uSunDir;',
  fbody: `float r=length(vW.xz); float n=noise(vW.xz*0.0016)*0.55+noise(vW.xz*0.013)*0.3+noise(vW.xz*0.09)*0.15;
    float pa=smoothstep(0.52,0.68,noise(vW.xz*0.0009+3.1)*0.7+noise(vW.xz*0.006)*0.3);
    vec3 lit=(uSunCol*uSk*max(uSunDir.y,0.)+uHc*uHk*uHw)*uGk; vec3 g0=mix(mix(uGrass,uGround*0.9,0.15),uDark,pa*0.75)*lit;
    vec3 c=g0*(0.84+0.26*n); float rim=smoothstep(${(R + 1400).toFixed(1)},${(R + 40).toFixed(1)},r); c*=1.0-0.18*rim;
    float rv=r>${R.toFixed(1)}?texture2D(uOuter,vW.xz/80000.+.5).r:0.; c=mix(c,vec3(0.16,0.2,0.215)*lit,rv*0.92); outc=vec4(c,1.);`,
});
//@@ s7
const water = new THREE.Mesh(new THREE.CircleGeometry(R - 0.3, 360), waterMat);
water.rotation.x = -Math.PI / 2; water.renderOrder = 2; scene.add(water);

// section panel (mặt cắt ngang phòng tuyến tại x = SEC_X)
const sectionMesh = new THREE.Mesh(new THREE.PlaneGeometry(420, 46, 1, 1).rotateY(Math.PI / 2), fogShader({
  transparent: true, side: THREE.DoubleSide,
  uniforms: { uH: { value: hTex }, uHalf: { value: HALF }, uLevel: U.level, uDeep: U.deep, uX: { value: SEC_X } },
  fpre: 'uniform sampler2D uH; uniform float uHalf,uLevel,uX; uniform vec3 uDeep;',
  fbody: `vec2 uv=(vec2(uX,vW.z)+uHalf)/(2.*uHalf); float hb=texture2D(uH,uv).r;
    if(vW.y<hb){ float y=vW.y; float l=noise(vec2(vW.z*0.08,y*3.))*0.5+0.5; vec3 c=mix(vec3(0.16,0.11,0.07),vec3(0.27,0.19,0.12),l); c*=0.85+0.15*sin(y*3.1+noise(vec2(vW.z*0.05,y))*4.); c=mix(c,vec3(0.07,0.05,0.03),smoothstep(hb-3.,hb-14.,y)); if(hb-y<0.25) c=vec3(0.36,0.29,0.19); outc=vec4(c,1.); }
    else if(vW.y<uLevel){ float d=uLevel-vW.y; outc=vec4(mix(vec3(0.2,0.34,0.32),vec3(0.08,0.16,0.18),clamp(d/7.,0.,1.)),0.5); }
    else { discard; }
    if(abs(vW.y-uLevel)<0.06) outc=vec4(0.8,0.9,0.95,1.);`,
}));
sectionMesh.position.set(SEC_X + 0.2, -14, 40);
sectionMesh.visible = false; scene.add(sectionMesh);

progress(0.35, 'Đang trồng cây, dựng làng…');
//@@ s8
const hutGeo = merge([
  colored(new THREE.BoxGeometry(7, 2.6, 4.6).translate(0, 1.3, 0), 0x7a6247),
  colored(new THREE.CylinderGeometry(0.01, 4.3, 3.4, 4, 1).rotateY(Math.PI / 4).scale(1.25, 1, 0.92).translate(0, 4.2, 0), 0x9b8456),
]);
// ------------------------------------------------------------------ sông Bạch Đằng: đường giữa dòng (OSM, từ thượng lưu xuống cửa biển); off dương: bờ Tây, âm: bờ Đông
const tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), tmpM = new THREE.Matrix4(), tmpV = new THREE.Vector3(), tmpS = new THREE.Vector3(1, 1, 1);
const CH = INST.song, CHS = [0];
for (let i = 1; i < CH.length; i++) CHS.push(CHS[i - 1] + Math.hypot(CH[i][0] - CH[i - 1][0], CH[i][1] - CH[i - 1][1]));
const CHW = INST.song_w.slice();
const CHTG = CH.map((_, i) => { let x = 0, z = 0; for (let j = Math.max(1, i - 3); j <= Math.min(CH.length - 1, i + 4); j++) { const a = CH[j - 1], b = CH[j], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; x += (b[0] - a[0]) / l; z += (b[1] - a[1]) / l; } const l = Math.hypot(x, z) || 1; return [x / l, z / l]; });
function rv(s, off) {
  s = Math.min(Math.max(s, 0), CHS[CHS.length - 1] - 0.01);
  let lo = 0, hi = CHS.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (CHS[m] <= s) lo = m; else hi = m; }
  const f = (s - CHS[lo]) / (CHS[hi] - CHS[lo]);
  const x = CH[lo][0] + (CH[hi][0] - CH[lo][0]) * f, z = CH[lo][1] + (CH[hi][1] - CH[lo][1]) * f;
  let dx = CHTG[lo][0] * (1 - f) + CHTG[hi][0] * f, dz = CHTG[lo][1] * (1 - f) + CHTG[hi][1] * f; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;   // V2.1: hướng nội suy mượt (trước: đổi hướng đột ngột ở mỗi đỉnh → thuyền giật)
  return { x: x - dz * off, z: z + dx * off, dx, dz, w: CHW[lo] * (1 - f) + CHW[hi] * f };
}
const S_END = CHS[CHS.length - 1];
function sNear(x, z) { let b = 0, bd = 1e18; for (let i = 0; i < CH.length; i++) { const d = (CH[i][0] - x) ** 2 + (CH[i][1] - z) ** 2; if (d < bd) { bd = d; b = i; } } return CHS[b]; }
function sAtZ(z) { let b = 0, bd = 1e9; for (let s = 0; s < S_END; s += 10) { const d = Math.abs(rv(s, 0).z - z); if (d < bd) { bd = d; b = s; } } return b; }
const nuoc = (x, z) => isWater(x, z) && hG(x, z) < -0.3;
function bo(s, lat) {                      // mép bờ: số mét từ đường giữa dòng tới đất liền đầu tiên về phía lat
  let wet = 0; for (let d = 0; d < 2400; d += 4) { const p = rv(s, lat * d); if (nuoc(p.x, p.z)) wet = d; else if (d - wet > 30) return wet + 6; }
  return 400;
}
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const CR = INST.creeks;                       // lạch nhánh (OSM): gia, chanh, thai, uong, lieu — điểm 0 ở chỗ nhập dòng chính
function polyPt(P, d) { let a = 0; for (let i = 1; i < P.length; i++) { const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (a + L >= d) { const f = (d - a) / L; return { x: lerp(P[i - 1][0], P[i][0], f), z: lerp(P[i - 1][1], P[i][1], f), yaw: Math.atan2(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) }; } a += L; } const n = P.length - 1; return { x: P[n][0], z: P[n][1], yaw: Math.atan2(P[n][0] - P[n - 1][0], P[n][1] - P[n - 1][1]) }; }
// mốc dọc sông: bãi cọc (giả định, z 2 760 – 3 220), ngã ba sông Giá (bờ Tây), sông Chanh (bờ Đông), cửa sông
const S_STK0 = sAtZ(2760 - OZ), S_STK1 = sAtZ(3220 - OZ), S_GIA = sNear(686.5 - OX, 2594.6 - OZ), S_CHANH = sNear(699.5 - OX, 3224.2 - OZ), S_MOUTH = S_END - 60;
// sở chỉ huy Hưng Đạo Vương (giả định, minh họa): gò đất bờ Tây nhìn xuống bãi cọc; hố khai quật mô phỏng ở bờ Đông (phía Yên Giang, Quảng Yên)
const CP = OV(-640, 0, 2930); CP.y = hAt(CP.x, CP.z);
const PIT = OV(1600, 0, 2800); PIT.y = hAt(PIT.x, PIT.z);
const KHO = OV(-1560, 0, -170); KHO.y = hAt(KHO.x, KHO.z);        // làng, kho lương (C03)
const KEEP_CLEAR = [[CP.x, CP.z, 70], [PIT.x, PIT.z, 60], [KHO.x, KHO.z, 45]];
const MARCH0 = [[-2514, -133], [-2350, -142], [-2187, -133], [-2024, -107], [-1869, -56], [-1714, -116], [-1551, -116], [-1422, -219], [-1259, -262], [-1096, -296], [-932, -296], [-795, -391], [-780, -300], [-720, -180]].map(([x, z]) => [x - OX, z - OZ]);   // đường đất bờ Tây (A* trên bản đồ cao độ, sa bàn 938)
function clearOf(p) { for (const [x, z, r] of KEEP_CLEAR) if (Math.hypot(p[0] - x, p[1] - z) < r) return false; for (let i = 1; i < MARCH0.length; i++) { const [ax, az] = MARCH0[i - 1], [bx, bz] = MARCH0[i]; const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz, u = clamp(((p[0] - ax) * dx + (p[1] - az) * dz) / L2, 0, 1); if (Math.hypot(p[0] - ax - dx * u, p[1] - az - dz * u) < 26) return false; } return true; }
const LAYER = { cay: [], nha: [], coc: [], nv: [], co: [] };
LAYER.nha.push(scatter(INST.hut.filter(clearOf), hutGeo, 1, -0.1, [0.1, 0.02, 0.12]));
// ------------------------------------------------------------------ bãi cọc (giả định, không theo sơ đồ khai quật): lưới so le, cọc nghiêng chĩa mũi về thượng lưu, đỉnh cọc ~ −1 m
const stakeMat = new THREE.MeshStandardMaterial({ color: 0x5e4630, roughness: 0.92 }); clipList.push(stakeMat);
const STAKES = [];
{
  const step = 5.7;
  for (let z = 2740, r = 0; z <= 3240; z += step * 0.87, r++) for (let x = -300 + (r % 2) * step * 0.5; x <= 1700; x += step) {
    const jx = x + (rnd(x * 0.37 + z, 90) - 0.5) * step * 0.7 - OX, jz = z + (rnd(x + z * 0.53, 91) - 0.5) * step * 0.7 - OZ;
    if (!isWater(jx, jz)) continue; const b = hAt(jx, jz); if (b > -1.7) continue;
    const tilt = 0.3 + rnd(jx, jz) * 0.16, a = Math.atan2(-0.367, -0.93) + (rnd(jz, jx) - 0.5) * 0.35;
    const top = STAKE_TOP + (rnd(jx + 3, 92) - 0.5) * 0.5, L = (top - b) / Math.cos(tilt);
    STAKES.push([jx, jz, b, L, Math.sin(a), Math.cos(a), tilt]);
  }
}
const stakeGeo = merge([colored(new THREE.CylinderGeometry(0.15, 0.2, 1, 6).translate(0, 0.5, 0), 0xffffff)]);
const stakeTip = new THREE.ConeGeometry(0.15, 0.7, 6).translate(0, 0.35, 0);
const stakeMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.15, 0.2, 1, 6).translate(0, 0.5, 0), stakeMat, STAKES.length);
const tipMesh = new THREE.InstancedMesh(stakeTip, stakeMat, STAKES.length);
{
  const up = new THREE.Vector3(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  STAKES.forEach(([x, z, b, L, dx, dz, tilt], i) => {
    up.set(dx * Math.sin(tilt), Math.cos(tilt), dz * Math.sin(tilt)).normalize(); q.setFromUnitVectors(Y, up);
    dummy.position.set(x, b, z); dummy.quaternion.copy(q); dummy.scale.set(1, L, 1); dummy.updateMatrix(); stakeMesh.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x + up.x * L, b + up.y * L, z + up.z * L); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); tipMesh.setMatrixAt(i, dummy.matrix);
  });
  stakeMesh.frustumCulled = tipMesh.frustumCulled = false; scene.add(stakeMesh, tipMesh); LAYER.coc.push(stakeMesh, tipMesh);
}
// đường đi của thuyền Nguyên khi mắc cọc: ô lưới các cọc cho nhanh
const STK_GRID = new Map(); STAKES.forEach((s, i) => { const k = Math.floor(s[0] / 20) + ',' + Math.floor(s[1] / 20); if (!STK_GRID.has(k)) STK_GRID.set(k, []); STK_GRID.get(k).push(i); });
function coCoc(x, z, r) { let n = 0; for (let a = Math.floor((x - r) / 20); a <= Math.floor((x + r) / 20); a++) for (let b = Math.floor((z - r) / 20); b <= Math.floor((z + r) / 20); b++) { const L = STK_GRID.get(a + ',' + b); if (L) for (const i of L) if (Math.hypot(STAKES[i][0] - x, STAKES[i][1] - z) < r) n++; } return n; }
//@@ s9
const tableTop = new THREE.Vector3();
const cpLamp = new THREE.PointLight(0xffb060, 0, 40, 1.4);
const TOKENS = [];
{ // sở chỉ huy trên gò bờ Tây: lều, bàn bản đồ (thấp ngang hông), cột cờ
  const g = new THREE.Group();
  const tent = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 8, 5.5, 4, 1, true).rotateY(Math.PI / 4), new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 1, side: THREE.DoubleSide })); tent.position.set(-10, 2.75, 7); g.add(tent);
  const tbl = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 2.2), new THREE.MeshStandardMaterial({ map: colorTex, roughness: 0.8 })); tbl.position.set(0, 0.62, 0); g.add(tbl);
  for (const lx of [-0.98, 0.98]) for (const lz of [-0.98, 0.98]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.58, 0.1), propMat); leg.position.set(lx, 0.29, lz); g.add(leg); }
  for (const [fx, fz] of [[-5, -4], [5, -5], [7, 6]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 8, 5), propMat); p.position.set(fx, 4, fz); g.add(p); }
  cpLamp.position.set(0.8, 1.9, 0.6); g.add(cpLamp);
  const tok = (x, z, col) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 10), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })); m.position.set((x / (2 * HALF)) * 2.2, 0.71, (z / (2 * HALF)) * 2.2); g.add(m); TOKENS.push(m); return m; };
  for (let k = 0; k < 5; k++) { const p = rv(S_STK0 - 1800 - k * 160, ((k % 2) - 0.5) * 300); tok(p.x, p.z, 0x2a55b0); }
  for (const [x, z] of [[-480, 2200], [-900, 1900], [1500, 3400], [2000, 3470], [700, 3900]]) tok(x - OX, z - OZ, 0xc8281e);
  g.position.copy(CP); g.scale.setScalar(1.6); scene.add(g); tableTop.set(CP.x, CP.y + 0.67 * 1.6, CP.z);
}
// hố khai quật mô phỏng (C07, C12): hố đất, vài cọc lộ trên đáy hố, thước gỗ không số; bên cạnh một cọc dựng lại để đặc tả (bản sao số)
const STK_P = new THREE.Vector3(PIT.x - 9, PIT.y, PIT.z - 2);
const SACKS = [];
{
  const g = new THREE.Group();
  const pitMat = new THREE.MeshStandardMaterial({ color: 0x4a3524, roughness: 1 }), wallMat = new THREE.MeshStandardMaterial({ color: 0x6b4f36, roughness: 1, side: THREE.DoubleSide });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(14, 0.2, 9), pitMat); floor.position.set(0, -1.6, 0); g.add(floor);
  for (const [w, d, x, z] of [[14, 0.3, 0, -4.5], [14, 0.3, 0, 4.5], [0.3, 9, -7, 0], [0.3, 9, 7, 0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.8, d), wallMat); m.position.set(x, -0.75, z); g.add(m); }
  const rim = new THREE.Mesh(new THREE.BoxGeometry(17, 0.25, 12), new THREE.MeshStandardMaterial({ color: 0x80654a, roughness: 1 })); rim.position.set(0, 0.05, 0); rim.scale.set(1, 1, 1); g.add(rim);
  const hole = new THREE.Mesh(new THREE.BoxGeometry(14, 0.3, 9), pitMat); hole.position.set(0, 0.08, 0); g.add(hole);
  const sMat = new THREE.MeshStandardMaterial({ color: 0x3d2a1a, roughness: 0.85 });
  for (let k = 0; k < 11; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 1.4, 7), sMat); m.position.set(-5 + (k % 4) * 3.1 + rnd(k, 1) * 0.8, -1.0, -3 + Math.floor(k / 4) * 2.8 + rnd(k, 2)); m.rotation.set(-0.35 - rnd(k, 3) * 0.2, 0, (rnd(k, 4) - 0.5) * 0.3); g.add(m); }
  const rod = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 3), new THREE.MeshStandardMaterial({ color: 0xd8c9a0 })); rod.position.set(1, -1.45, 2.6); g.add(rod);
  for (const [x, z] of [[-8.5, -6], [8.5, -6], [-8.5, 6], [8.5, 6]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 5), propMat); p.position.set(x, 0.6, z); g.add(p); }
  g.position.copy(PIT); scene.add(g);
  // cọc đặc tả: thân gỗ lim sẫm, vân dọc, mũi vạt nhọn, chân còn bám bùn — vẽ vân bằng canvas
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 512; const c = cv.getContext('2d');
  c.fillStyle = '#4a3220'; c.fillRect(0, 0, 64, 512);
  for (let k = 0; k < 90; k++) { c.strokeStyle = `rgba(${20 + Math.random() * 40},${12 + Math.random() * 25},${6 + Math.random() * 15},${0.35 + Math.random() * 0.4})`; c.lineWidth = 0.6 + Math.random() * 1.8; const x0 = Math.random() * 64; c.beginPath(); c.moveTo(x0, 0); c.bezierCurveTo(x0 + (Math.random() - 0.5) * 12, 170, x0 + (Math.random() - 0.5) * 12, 340, x0 + (Math.random() - 0.5) * 8, 512); c.stroke(); }
  const gr = c.createLinearGradient(0, 380, 0, 512); gr.addColorStop(0, 'rgba(60,48,36,0)'); gr.addColorStop(1, 'rgba(78,66,52,0.95)'); c.fillStyle = gr; c.fillRect(0, 380, 64, 132);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping;
  const big = new THREE.Group(), bm = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 2.6, 18, 8), bm); body.position.y = 1.3; big.add(body);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.75, 18, 3), bm); tip.position.y = 2.97; big.add(tip);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.35, 16), new THREE.MeshStandardMaterial({ color: 0x5c5248, roughness: 0.95 })); base.position.y = 0.17; big.add(base);
  big.position.copy(STK_P); big.rotation.z = 0.16; big.scale.setScalar(1.25); scene.add(big);
}
// làng ven sông, kho lương (C03): ba kho sàn, đống bao lương, xe gỗ
{
  const g = new THREE.Group(), wm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true });
  const kho = merge([colored(new THREE.BoxGeometry(8, 3.2, 5.5).translate(0, 2.6, 0), 0x7a5e40), colored(new THREE.CylinderGeometry(0.01, 5.6, 3.6, 4, 1).rotateY(Math.PI / 4).scale(1.25, 1, 0.9).translate(0, 5.9, 0), 0xa38c5a)]
    .concat([[-3.5, -2.3], [3.5, -2.3], [-3.5, 2.3], [3.5, 2.3]].map(([x, z]) => colored(new THREE.CylinderGeometry(0.16, 0.16, 1.2, 5).translate(x, 0.6, z), 0x4a3a28))));
  for (const [x, z, r] of [[0, 0, 0.2], [13, 3, -0.3], [-11, 6, 0.5]]) { const m = new THREE.Mesh(kho, wm); m.position.set(x, 0, z); m.rotation.y = r; g.add(m); }
  const bao = colored(new THREE.SphereGeometry(0.45, 7, 5).scale(1.3, 0.75, 0.9), 0xc8b48a);
  for (let k = 0; k < 26; k++) { const m = new THREE.Mesh(bao, wm); m.position.set(4 + (k % 5) * 0.95, 0.35 + Math.floor(k / 10) * 0.6, -6 + Math.floor((k % 10) / 5) * 0.8); g.add(m); SACKS.push(m); }
  const xe = merge([colored(new THREE.BoxGeometry(1.6, 0.3, 2.8).translate(0, 0.9, 0), 0x6a5034), colored(new THREE.CylinderGeometry(0.75, 0.75, 0.12, 12).rotateZ(Math.PI / 2).translate(-0.9, 0.75, 0), 0x4a3a28), colored(new THREE.CylinderGeometry(0.75, 0.75, 0.12, 12).rotateZ(Math.PI / 2).translate(0.9, 0.75, 0), 0x4a3a28)]);
  for (const [x, z] of [[-4, -8], [-7, -7]]) { const m = new THREE.Mesh(xe, wm); m.position.set(x, 0, z); m.rotation.y = 0.4; g.add(m); }
  g.position.copy(KHO); g.scale.setScalar(1.36); scene.add(g); LAYER.nha.push(g);
}

//@@ s10
async function loadModel(name) {
  const d = await getJSON('models/' + name + '.mesh.json');
  const pq = new Uint16Array(b64(d.p)), uq = new Uint16Array(b64(d.uv));
  const pos = new Float32Array(d.n * 3), uv = new Float32Array(d.n * 2);
  for (let i = 0; i < d.n; i++) { for (let k = 0; k < 3; k++) pos[i * 3 + k] = d.lo[k] + pq[i * 3 + k] * d.sc[k]; uv[i * 2] = uq[i * 2] / 65535; uv[i * 2 + 1] = uq[i * 2 + 1] / 65535; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(new THREE.BufferAttribute(d.i32 ? new Uint32Array(b64(d.idx)) : new Uint16Array(b64(d.idx)), 1));
  if (d.nrm) { const nq = new Int8Array(b64(d.nrm)); const nrm = new Float32Array(d.n * 3); for (let i = 0; i < nrm.length; i++) nrm[i] = nq[i] / 127; geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); }
  else geo.computeVertexNormals();
  geo.computeBoundingSphere();
  const map = await texLoader.loadAsync('models/' + d.tex);
  map.flipY = false; map.colorSpace = THREE.SRGBColorSpace; map.needsUpdate = true;
  return { geo, mat: new THREE.MeshStandardMaterial({ map, roughness: 0.85, metalness: 0 }) };
}

//@@ s11
// nhân vật kho chung nướng sẵn (HamTuChuongDuong1285/build/nv/nuong_htcd.py): vũ khí đã gắn trong tay; mặt nhìn +Z; khung hình lưu số nguyên × q
// V2.1 (anh Thắng: Artifact trên điện thoại chỉ phát được đoạn đầu): trước đây mỗi loại người giải nén MỌI khung hình của MỌI động tác ra Float32
// (≈275 MB trên CPU + bản sao trên GPU, cộng bộ đệm nvz giữ sống ≈150 MB) → điện thoại hết bộ nhớ, trang bị tắt rồi mở lại từ đầu.
// Nay: chỉ giải nén một động tác khi lần đầu cần tới; dựng hình từng khung lúc cần; tải lên GPU xong thì bỏ bản trên CPU.
const nvCopy = (Z, ref, T) => ref ? Z.arr(ref, T).slice() : null;
const NV_REMAP = { 'linh-ban-cung': { ban: [20, 31] } };
const nvFree = (a) => a.onUpload(function () { this.array = null; });
async function nvLoad(kind, cap) {
  const Z = await nvzRead('nhanvat/' + kind + '.nvz'), H = Z.H, q = H.q || 1;
  const map = await texLoader.loadAsync('nhanvat/' + kind + '.jpg'); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const mat = new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, emissiveMap: map, emissive: new THREE.Color(0.22, 0.22, 0.22) }); clipList.push(mat);   // V1.3: mặt khuất sáng không đen xì
  const index = new THREE.BufferAttribute(H.idx32 ? nvCopy(Z, H.idx, Uint32Array) : nvCopy(Z, H.idx, Uint16Array), 1);
  const uv = new THREE.BufferAttribute(nvCopy(Z, H.uv, Float32Array), 2);
  const clips = {};
  for (const [name, c] of Object.entries(H.clips)) {
    // chép riêng phần dữ liệu của động tác này (để bộ đệm nvz lớn được giải phóng); giải nén khi lần đầu có người dùng động tác
    let D = { arr: (ref, T) => new T(Z0[ref === c.pos ? 0 : 1].buffer) }; const Z0 = [Z.arr(c.pos, Int16Array).slice(), Z.arr(c.nor, Int8Array).slice()];
    let raw = null; const built = new Array(c.n);
    const make = (f) => {
      if (!raw) { raw = nvzFrames(D, c.pos, c.nor, c.n, q); D = null; Z0.length = 0; }
      const [pos, nor] = raw[f]; raw[f] = null;
      const p = new Float32Array(pos.length); for (let i = 0; i < pos.length; i++) p[i] = pos[i] * q;
      const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('uv', uv);
      const pa = new THREE.BufferAttribute(p, 3), na = new THREE.BufferAttribute(nor, 3, true); nvFree(pa); nvFree(na);
      g.setAttribute('position', pa); g.setAttribute('normal', na);
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3); return g;
    };
    // V2.1 (anh Thắng: lính bắn cung bị gập người): động tác 'ban' gốc ngồi khom → chỉ dùng các khung đứng thẳng (20..31), chạy đi chạy lại
    const RM = (NV_REMAP[kind] || {})[name], M = RM ? (() => { const a = []; for (let i = RM[0]; i <= RM[1]; i++) a.push(i); for (let i = RM[1] - 1; i > RM[0]; i--) a.push(i); return a; })() : null;
    const remapA = (A) => { if (!A || !M) return A; const B = new Float32Array(M.length * 9); M.forEach((f, i) => B.set(A.subarray(f * 9, f * 9 + 9), i * 9)); return B; };
    const tgt = M ? new Array(M.length) : built, mk = M ? (f) => built[M[f]] || (built[M[f]] = make(M[f])) : make;
    const frames = new Proxy(tgt, { get: (o, k) => { if (typeof k === 'string' && k.length && k.charCodeAt(0) <= 57 && k.charCodeAt(0) >= 48) { const f = +k; return o[f] || (o[f] = mk(f)); } return o[k]; } });
    clips[name] = { fps: c.fps, once: !!c.once, frames, mg: remapA(nvCopy(Z, c.mg, Float32Array)), mt: remapA(nvCopy(Z, c.mt, Float32Array)), ims: [], hip: c.hip };
  }
  const matM = new THREE.MeshLambertMaterial({ map, side: THREE.BackSide, emissiveMap: map, emissive: new THREE.Color(0.22, 0.22, 0.22) }); clipList.push(matM);
  matM.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <defaultnormal_vertex>', THREE.ShaderChunk.defaultnormal_vertex.replace(/transformedNormal = - transformedNormal;/g, '')); };
  NVK[kind] = { clips, mat, matM, cap, seat: H.seat || null, toc: H.toc || {} };
}
const NV_KINDS = [['linh-nguyen-giao', 700], ['linh-nguyen-giao2', 700], ['linh-nguyen-no', 500], ['thuy-binh-nguyen', 300], ['vo-quan-nguyen', 12], ['ky-binh-nguyen', 60],
  ['ngua-nguyen', 60], ['ngua-tran', 30], ['linh-tran-giao', 700], ['linh-tran-guom', 900], ['linh-ban-cung', 600], ['linh-cheo-thuyen', 800], ['tran-quoc-tuan', 4], ['tran-quang-khai', 4], ['vua-tran', 4], ['dan-binh', 140]];
const NV_FIRST = { 'linh-cheo-thuyen': 20, 'ky-binh-nguyen': 70, 'ngua-nguyen': 70, 'linh-nguyen-giao': 120, 'linh-tran-giao': 130, 'linh-tran-guom': 130, 'linh-ban-cung': 130, 'linh-nguyen-giao2': 150, 'linh-nguyen-no': 150, 'tran-quoc-tuan': 190, 'tran-quang-khai': 190, 'vua-tran': 190, 'dan-binh': 160, 'thuy-binh-nguyen': 255, 'vo-quan-nguyen': 255, 'ngua-tran': 380 };
const NV_CAP = Object.fromEntries(NV_KINDS), NV_DANG = {};
function nvNeed(kind) {
  if (NVK[kind] || NV_DANG[kind] || !(kind in NV_CAP)) return NV_DANG[kind];
  return (NV_DANG[kind] = nvLoad(kind, NV_CAP[kind]).catch((e) => console.warn('nhân vật', kind, e)));
}
const nvNen = async () => { for (const k of Object.keys(NV_FIRST).sort((a, b) => NV_FIRST[a] - NV_FIRST[b])) await nvNeed(k); };
const NGUYEN_KIND = new Set(['linh-nguyen-giao', 'linh-nguyen-giao2', 'linh-nguyen-no', 'thuy-binh-nguyen', 'vo-quan-nguyen', 'ky-binh-nguyen', 'ngua-nguyen']);
//@@ s12
const WPGEO = {
  co: merge([colored(new THREE.CylinderGeometry(0.022, 0.022, 3.6, 5).translate(0, 1.0, 0), WOOD), colored(new THREE.ConeGeometry(0.05, 0.16, 6).translate(0, 2.88, 0), 0xc9a24a)]),
};
//@@ s13
const wpMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); clipList.push(wpMat);
for (const [k, cap] of [['co', 200]]) { const im = new THREE.InstancedMesh(WPGEO[k], wpMat, cap); im.frustumCulled = false; im.count = 0; scene.add(im); WP[k] = im; }
// cờ hiệu (tái dựng giản lược, chưa thẩm định): quân Trần nền đỏ viền vàng chữ 陳; quân Nguyên nền xanh lam viền trắng chữ 元;
// cờ Hoài Văn hầu Trần Quốc Toản "Phá cường địch, báo hoàng ân" (破強敵報皇恩). Vẽ tại chỗ bằng canvas.
function coVe(nen, vien, chu, mau, doc) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 180; const c = cv.getContext('2d');
  c.fillStyle = nen; c.fillRect(0, 0, 256, 180); c.strokeStyle = vien; c.lineWidth = 14; c.strokeRect(7, 7, 242, 166);
  c.fillStyle = mau; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (doc) { c.font = 'bold 44px "Noto Serif CJK SC","Songti SC","SimSun",serif'; const s = [...chu]; s.slice(0, 3).forEach((ch, i) => c.fillText(ch, 160, 40 + i * 50)); s.slice(3).forEach((ch, i) => c.fillText(ch, 96, 40 + i * 50)); }
  else { c.font = 'bold 120px "Noto Serif CJK SC","Songti SC","SimSun",serif'; c.fillText(chu, 128, 96); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function flagMat(tex) { const m = new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }); m.onBeforeCompile = (sh) => { sh.uniforms.uTime = U.time; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.23; transformed.z += sin(uv.x * 5.5 - uTime * 5.0 + ph) * 0.1 * uv.x;'); }; clipList.push(m); return m; }
const coMat = flagMat(coVe('#b3261e', '#e0b54a', '陳', '#f3d98a')), coMatT = flagMat(coVe('#1d3f94', '#d8d4c8', '元', '#efe9da')), coMatQT = flagMat(coVe('#b3261e', '#e0b54a', '破強敵報皇恩', '#f3d98a', true));
//@@ s14
const flagGeo = new THREE.PlaneGeometry(1.0, 0.7, 10, 2).translate(0.52, 2.45, 0);
const coFlag = new THREE.InstancedMesh(flagGeo, coMat, 300); coFlag.frustumCulled = false; coFlag.count = 0; scene.add(coFlag);
const coFlagT = new THREE.InstancedMesh(flagGeo, coMatT, 200); coFlagT.frustumCulled = false; coFlagT.count = 0; scene.add(coFlagT);
const coFlagQT = new THREE.InstancedMesh(flagGeo, coMatQT, 4); coFlagQT.frustumCulled = false; coFlagQT.count = 0; scene.add(coFlagQT);
const poleFlagGeo = new THREE.PlaneGeometry(1.0, 0.7, 10, 2).translate(0.5, -0.36, 0);
const cpFlag = new THREE.InstancedMesh(poleFlagGeo, coMat, 3); cpFlag.frustumCulled = false; scene.add(cpFlag);
[[-5, -4], [5, -5], [7, 6]].forEach(([fx, fz], i) => { dummy.position.set(CP.x + fx * EXAG, CP.y + 7.95 * EXAG, CP.z + fz * EXAG); dummy.rotation.set(0, 0.5 + i * 0.12, 0); dummy.scale.setScalar(2.6); dummy.updateMatrix(); cpFlag.setMatrixAt(i, dummy.matrix); });
//@@ s15
function wpPut(type, C, f, Mc, clip, side = 1, nguyen = false, qt = false) {
  if (type === 'co' && !coOn) return;
  const im = WP[type]; if (!im || im.count >= im.instanceMatrix.count) return;
  _wb.copy(nvGrip(C, f, false, 1));
  _wm2.multiplyMatrices(Mc, _wb); im.setMatrixAt(im.count++, _wm2);
  if (type === 'co') { const fm = qt ? coFlagQT : nguyen ? coFlagT : coFlag; if (fm.count < fm.instanceMatrix.count) fm.setMatrixAt(fm.count++, _wm2); }
}
const NV_TINT = { 'linh-tran-giao': [0xffffff, 0xeee2d0, 0xe0d4c2].map((c) => new THREE.Color(c)), 'linh-tran-guom': [0xffffff, 0xeee2d0, 0xe0d4c2].map((c) => new THREE.Color(c)), 'linh-cheo-thuyen': [0xffffff, 0xe8dccb, 0xd9cdb8].map((c) => new THREE.Color(c)), 'linh-nguyen-giao': [0xffffff, 0xe6e6ea, 0xd6d6dc].map((c) => new THREE.Color(c)) };
//@@ s16
const NV_ALIAS = { di: 'chay', ban: 'dung', dam: 'chem', chem: 'dam', chem2: 'chem', chem3: 'chem2', thu: 'dung', nga: 'chet', chet: 'nga', chihuy: 'dung', cheo: 'dung', cuoi: 'dung', kieu: 'di', phi: 'kieu' };
function nvPut(kind, clip, t, ph, pos, yaw, scale, wpn, tSeg = 0, vi = 0, roll = 0, pitch = 0, side = 1, mir = false) {
  const K = NVK[kind]; if (!K) { nvNeed(kind); return; }
  if (!K.clips[clip] && NV_ALIAS[clip]) clip = NV_ALIAS[clip];
  if (!K.clips[clip] && NV_ALIAS[clip]) clip = NV_ALIAS[clip];
  const C = K.clips[clip] || K.clips.dung;
  nvDraw(K, kind, clip, C, t, ph, pos, yaw, scale, wpn, tSeg, vi, roll, pitch, side, mir);
}
function nvDraw(K, kind, clip, C, t, ph, pos, yaw, scale, wpn, tSeg, vi, roll, pitch, side, mir) {
  const f = nvFrame(C, t, ph, tSeg); const im = nvIM(K, C, f, mir);
  if (im.count >= im.instanceMatrix.count) return;
  tmpE.set(pitch, yaw, roll, 'YXZ'); tmpQ.setFromEuler(tmpE); tmpS.set(mir ? -scale : scale, scale, scale);
  const Mc = tmpM.compose(pos, tmpQ, tmpS);
  im.setMatrixAt(im.count, Mc); const tints = NV_TINT[kind]; im.setColorAt(im.count, tints ? tints[Math.abs(Math.round(vi)) % tints.length] : WHITE); im.count++;
  if (wpn) wpPut(wpn, C, f, Mc, clip, side, NGUYEN_KIND.has(kind), wpn === 'co' && vi === 777);
}
const XL = { on: false, load: async () => {}, flush() {} };
function nvBegin() { for (const im of NV_IMS) im.count = 0; for (const k in WP) WP[k].count = 0; coFlag.count = coFlagT.count = coFlagQT.count = 0; }
function nvEnd() {
  for (const im of NV_IMS) { im.visible = im.count > 0; if (im.count) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; } }
  for (const k in WP) WP[k].instanceMatrix.needsUpdate = true; coFlag.instanceMatrix.needsUpdate = coFlagT.instanceMatrix.needsUpdate = coFlagQT.instanceMatrix.needsUpdate = true;
}
// người trên bờ: phóng to dần khi máy quay ở xa để vẫn đọc được trên sa bàn
const farScale = (x, y, z) => EXAG * clamp(Math.hypot(camera.position.x - x, camera.position.y - y, camera.position.z - z) / 700, 1, 1.8);
//@@ s17
function polyLen(pts) { let a = 0; for (let i = 1; i < pts.length; i++) a += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return a; }
// thủy triều khái niệm theo chương (không phải giờ triều thật năm 1288): C06 lên – rút – lên, C07 rút, C08 lên cao, C09 rút dần làm thuyền Nguyên mắc cọc
const TIDE = [[CT(0, 0), -1.7], [CT(0, 0.35), -1.6], [CT(0, 0.8), 0.9], [CT(1, 0), 0.9], [CT(5, 0.12), 0.9], [CT(5, 0.3), 2.2], [CT(5, 0.42), 2.2], [CT(5, 0.66), -2.5], [CT(5, 0.8), -2.5], [CT(5, 1), 1.2],
  [CT(6, 0.12), -2.3], [CT(6, 0.95), -2.3], [CT(7, 0.08), 2.2], [CT(8, 0.06), 2.2], [CT(8, 0.42), -2.4], [CT(9, 0.6), -2.4], [CT(9, 1), -1.4], [CT(10, 0.2), 0.6], [CT(10, 1), 0.6], [CT(11, 0.12), -1.5], [CT(11, 0.6), -1.4], [CT(11, 1), 0.4], [CT(12, 0.05), -2.2], [CT(12, 1), -2.2]];
function tideAt(t) { return keys(TIDE, t); }
const TOC = { di: 1.38, chay: 5.1, 'ngua:di': 0.56, 'ngua:kieu': 1.9, 'ngua:phi': 4.03 };
function lich(x, z, yaw, t0, steps, horse = false) {
  const S = []; let t = t0, cx = x, cz = z, cy = yaw;
  for (const st of steps) {
    if (st[0] === 'go') { const v = TOC[(horse ? 'ngua:' : '') + st[3]] * EXAG, L = Math.hypot(st[1] - cx, st[2] - cz); if (L < 0.01) continue; const yw = Math.atan2(st[1] - cx, st[2] - cz); S.push({ t0: t, t1: t + L / v, x0: cx, z0: cz, x1: st[1], z1: st[2], clip: st[3], yaw: yw }); t += L / v; cx = st[1]; cz = st[2]; cy = yw; }
    else if (st[0] === 'to') { if (st[3] !== undefined && st[3] !== null) cy = st[3]; if (st[1] > t) { S.push({ t0: t, t1: st[1], x0: cx, z0: cz, x1: cx, z1: cz, clip: st[2], yaw: cy, deck: st[4] }); t = st[1]; } }
    else if (st[0] === 'face') cy = st[1];
    else if (st[0] === 'die') { S.push({ t0: t, t1: 1e9, x0: cx, z0: cz, x1: cx, z1: cz, clip: st[1] || 'nga', yaw: cy, once: true }); t = 1e9; }
  }
  return { S, t0, tEnd: t, x: cx, z: cz };
}
const _lp = { x: 0, z: 0, yaw: 0, clip: 'dung', tSeg: 0, mv: false, deck: undefined, jy: 0 };
function lichAt(L, t) {
  const S = L.S; _lp.deck = undefined; _lp.jy = 0;
  if (!S.length || t < S[0].t0) { const a = S[0] || { x0: L.x, z0: L.z, yaw: 0, clip: 'dung' }; Object.assign(_lp, { x: a.x0, z: a.z0, yaw: a.yaw, clip: a.clip === 'chay' || a.clip === 'di' ? 'dung' : a.clip, tSeg: 0, mv: false, deck: a.deck }); return _lp; }
  for (const g of S) if (t < g.t1) { const u = (t - g.t0) / Math.max(1e-6, g.t1 - g.t0); Object.assign(_lp, { x: g.x0 + (g.x1 - g.x0) * u, z: g.z0 + (g.z1 - g.z0) * u, yaw: g.yaw, clip: g.clip, tSeg: t - g.t0, mv: g.x1 !== g.x0 || g.z1 !== g.z0, deck: g.deck }); return _lp; }
  const g = S[S.length - 1]; Object.assign(_lp, { x: g.x1, z: g.z1, yaw: g.yaw, clip: g.clip === 'chay' || g.clip === 'di' ? 'dung' : g.clip, tSeg: t - g.t0, mv: false }); return _lp;
}
const _rq = new THREE.Vector3(), _hp = new THREE.Vector3();
function cuoiNgua(horse, rider, x, z, yaw, clip, t, vi, wpn = null, sc = EXAG) {
  const H = NVK[horse], Rk = NVK[rider]; if (!H || !Rk) { nvNeed(horse); nvNeed(rider); return; }
  const y = hG(x, z); _hp.set(x, y, z);
  nvPut(horse, clip, t, vi * 0.37, _hp, yaw, sc, null, 0, vi);
  const S = H.seat || [0, 1.42, 0.02], C = Rk.clips.cuoi, hip = C && C.hip ? C.hip : 0.96;
  const bob = clip === 'dung' ? 0 : (clip === 'phi' ? 0.06 : 0.03) * Math.sin(t * (clip === 'phi' ? 22 : 12) + vi);
  _rq.set(x + Math.sin(yaw) * S[2] * sc, y + (S[1] + bob - hip + 0.04) * sc, z + Math.cos(yaw) * S[2] * sc);
  nvPut(rider, C ? 'cuoi' : 'dung', t, vi * 0.2, _rq, yaw, sc, wpn, 0, vi);
}
//@@ s18
// chiến thuyền (kho chung: ChienThuyenTran_02, _04, ChienThuyenNguyen — GLB, mũi +Z, gốc ngang mặt nước); cỡ, màu gỗ, mái chèo như Hàm Tử – Chương Dương V1.3
const BOAT_S = EXAG * 0.75, BOAT_DECK = 0.6, BOAT_STERN = [0, 4.2, -9.5];
const NB = 48, AV_BOAT = NB;
const { mergeGeometries } = await import('@@ENGINE@@vendor/three/addons/utils/BufferGeometryUtils.js');
function goSam(m, k) {
  m.onBeforeCompile = (sh) => { sh.uniforms.uSam = { value: k }; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSam;').replace('#include <map_fragment>', '#include <map_fragment>\n{ float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l) * vec3(1.0, 0.8, 0.62), uSam) * (1.0 - 0.38 * uSam); }'); };
}
const _chC = new THREE.Color(), _chD = new THREE.Color(0.13, 0.11, 0.1);   // V2.1: thuyền cháy sạm đen dần
async function thuyenTai(file, cap, sc, sam, bo = /^mai_cheo/, them = null) {
  const g = await glbLoad(PU(file)); const root = g.scene; root.updateMatrixWorld(true);
  const by = new Map(), seats = [], box = {}, coc = {};
  root.traverse((o) => {
    if (/^coc_cheo_(trai|phai)_\d+/.test(o.name)) coc[o.name.slice(4)] = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
    if (/^cho_cheo_(trai|phai)_\d+/.test(o.name)) { const p = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); seats.push({ x: p.x, y: p.y, z: p.z, trai: o.name.includes('trai'), k: +o.name.slice(-2) }); }
    if (!o.isMesh || bo.test(o.name) || (o.parent && bo.test(o.parent.name))) return;
    const geo = o.geometry.clone(); for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
    if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
    geo.applyMatrix4(o.matrixWorld); const ng = geo.index ? geo.toNonIndexed() : geo;
    if (/^(san|boong)/.test(o.name)) { ng.computeBoundingBox(); box[o.name] = ng.boundingBox; }
    const k = o.material.uuid; if (!by.has(k)) by.set(k, { mat: o.material, list: [] }); by.get(k).list.push(ng);
  });
  const parts = [];
  for (const { mat, list } of by.values()) {
    const m2 = mat.clone(); m2.side = THREE.DoubleSide; if (!/vai_buom|day_thung/.test(mat.name)) goSam(m2, m2.map ? sam : sam * 0.5); clipList.push(m2);
    const im = new THREE.InstancedMesh(mergeGeometries(list, false), m2, cap); im.frustumCulled = false; im.count = 0; scene.add(im); parts.push(im);
  }
  if (them) { const im = new THREE.InstancedMesh(them, propMat, cap); im.frustumCulled = false; im.count = 0; scene.add(im); parts.push(im); }
  for (const s_ of seats) s_.coc = coc['cheo_' + (s_.trai ? 'trai' : 'phai') + '_' + String(s_.k).padStart(2, '0')] || null;
  seats.sort((a, b) => b.z - a.z);
  let L0 = 1e9, L1 = -1e9; for (const im of parts) { im.geometry.computeBoundingBox(); L0 = Math.min(L0, im.geometry.boundingBox.min.z); L1 = Math.max(L1, im.geometry.boundingBox.max.z); }
  return { parts, seats, box, s: sc, len: (L1 - L0) * sc, n: 0, cap, put(M, ch = 0) { if (this.n >= this.cap) return; _chC.setRGB(1, 1, 1).lerp(_chD, ch); for (const im of this.parts) { im.setMatrixAt(this.n, M); im.setColorAt(this.n, _chC); } this.n++; }, begin() { this.n = 0; }, end() { for (const im of this.parts) { im.count = this.n; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; } } };
}
const OAR_N = 1800, oarMat = new THREE.MeshLambertMaterial({ color: 0x5a4330 }); clipList.push(oarMat);
const oarCan = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.045, 1, 5).translate(0, 0.5, 0), oarMat, OAR_N), oarBan = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.95, 0.3).translate(0, -0.42, 0), oarMat, OAR_N);
for (const m of [oarCan, oarBan]) { m.frustumCulled = false; m.count = 0; scene.add(m); }
const _oq = new THREE.Quaternion(), _oy = new THREE.Vector3(0, 1, 0), _od = new THREE.Vector3(), _oe = new THREE.Vector3(), _om = new THREE.Matrix4(), _os = new THREE.Vector3();
const _oe2 = new THREE.Vector3();
function oarTo(H, E, S) {
  if (oarCan.count >= OAR_N) return;
  _od.subVectors(E, H); const L = _od.length(); if (L < 1e-3) return; _od.divideScalar(L); _oq.setFromUnitVectors(_oy, _od);
  _om.compose(H, _oq, _os.set(S, L, S)); oarCan.setMatrixAt(oarCan.count++, _om);
  _om.compose(E, _oq, _os.set(S, S, S)); oarBan.setMatrixAt(oarBan.count++, _om);
}
function oarPut(H, P, level, S) {
  if (oarCan.count >= OAR_N) return;
  _od.subVectors(P, H); if (_od.lengthSq() < 1e-6) return; _od.normalize(); if (_od.y > -0.25) { _od.y = -0.25; _od.normalize(); }
  const Lo = clamp((P.y - (level - 0.45)) / -_od.y, 1.0 * S, 4.5 * S); _oe.copy(P).addScaledVector(_od, Lo);
  _oq.setFromUnitVectors(_oy, _od); const L = H.distanceTo(_oe);
  _om.compose(H, _oq, _os.set(S, L, S)); oarCan.setMatrixAt(oarCan.count++, _om);
  _om.compose(_oe, _oq, _os.set(S, S, S)); oarBan.setMatrixAt(oarBan.count++, _om);
}
const boatInst = { setMatrixAt() {}, instanceMatrix: {} };
const boats = Array.from({ length: NB }, (_, j) => ({ j, x: 0, y: 0, z: 0, yaw: 0, vis: false }));
//@@ s19
const _bfm = new THREE.Matrix4();
function boatFlag(Mb, nguyen, h = 4.2, back = -9.5) { if (!coOn) return; _bfm.makeTranslation(0, h, back); _bf2.multiplyMatrices(Mb, _bfm); if (WP.co.count < WP.co.instanceMatrix.count) WP.co.setMatrixAt(WP.co.count++, _bf2); const fm = nguyen ? coFlagT : coFlag; if (fm.count < fm.instanceMatrix.count) fm.setMatrixAt(fm.count++, _bf2); }
const _bq = new THREE.Quaternion(), _bv = new THREE.Vector3(), _bs = new THREE.Vector3(), _cp = new THREE.Vector3(), _oh = new THREE.Vector3(), _op = new THREE.Vector3();
// vẽ một chiến thuyền + người trên thuyền. o: { row, crew, dung: [[kind, clip, lx, lz, wpn, tSeg], …], sink 0..1, nguyen, y (độ cao ép khi mắc cọc), roll, pitch, dich }
function veThuyen(B, x, z, yaw, t, j, o = {}) {
  const level = tideNow, sk = o.sink || 0, S = B.s;
  const y = (o.y !== undefined ? o.y : level + Math.sin(t * 1.3 + j) * 0.05) - sk * 3.4, roll = (o.roll || 0) + (o.y !== undefined ? 0 : Math.sin(t * 1.1 + j) * 0.02) + sk * 0.25 * (j % 2 ? 1 : -1), pitch = (o.pitch || 0) + sk * 0.12;
  tmpE.set(pitch, yaw, roll, 'YXZ'); _bq.setFromEuler(tmpE); _bv.set(x, y, z); _bs.setScalar(S);
  const M = tmpM.compose(_bv, _bq, _bs).clone(); B.put(M, o.char || 0);
  if (o.hang && B === TT2) for (let i = 0; i < 10; i++) cpPutM('bao', M, (i % 2 ? 0.42 : -0.42), 1.3 + (i % 4 > 1 ? 0.3 : 0), -5 + Math.floor(i / 2) * 2.4, 1, 1, 1, Math.PI / 2);
  if (sk > 0.85) return M;
  if (!o.khongCo) boatFlag(M, o.nguyen, B === TNG ? 13 : B === TT4 ? 5.5 : 3.6, B === TNG ? -11 : B === TT4 ? -14 : -9.5);
  if (o.crew && !o.nguyen && B === TT2) {
    let c = 0; const K = NVK['linh-cheo-thuyen'], Cc = K && (K.clips.cheo || K.clips.dung);
    for (const s of B.seats) {
      if (s.k % 3 === 0 || c >= o.crew * 2) continue; c++;
      if (o.an === s) continue;
      const p = _cp.set(s.x * 0.92, s.y - 0.4, s.z).multiplyScalar(S).applyQuaternion(_bq).add(_bv);
      const tt = o.row === false ? 0.4 : t, ph = rnd(j * 40 + s.k, s.trai ? 1 : 2) * 0.12;
      nvPut('linh-cheo-thuyen', 'cheo', tt, ph, p, yaw, EXAG, null, 0, j + s.k, roll, 0, 1, s.trai);
      if (Cc && s.coc) {
        const f = nvFrame(Cc, tt, ph, 0), g = nvGrip(Cc, f, false, 0); _oh.setFromMatrixPosition(g);
        tmpE.set(0, yaw, roll, 'YXZ'); tmpQ.setFromEuler(tmpE); _om.compose(p, tmpQ, _os.set(s.trai ? -EXAG : EXAG, EXAG, EXAG)); _oh.applyMatrix4(_om);
        _op.copy(s.coc).multiplyScalar(S).applyQuaternion(_bq).add(_bv);
        _oe.set(s.trai ? 1 : -1, 0, 0).applyQuaternion(_bq); _od.set(0, 0, 1).applyQuaternion(_bq);
        const sw = clamp(-(_oh.x - _op.x) * _od.x - (_oh.z - _op.z) * _od.z, -1.2 * S, 1.2 * S);
        _oe2.copy(_op).addScaledVector(_oe, 2.3 * S).addScaledVector(_od, sw * 1.1); _oe2.y = level - 0.25 - 0.25 * Math.max(0, Math.sin(tt * 3 + ph * 20));
        oarTo(_oh, _oe2, S);
      }
    }
  }
  if (o.crew && !o.nguyen && B === TT4) {
    const ph = o.row === false ? 0 : t * 2.1;
    for (const s of B.seats) {
      const sg = s.trai ? 1 : -1, ak = o.row === false ? 0 : Math.sin(ph) * 0.38, e = o.row === false ? 0.2 : 0.42 + 0.14 * Math.cos(ph);
      _op.set(sg * 3.12, 1.3, s.z).multiplyScalar(S).applyQuaternion(_bq).add(_bv);
      _oh.set(sg * Math.cos(ak) * Math.cos(e), -Math.sin(e), Math.sin(ak) * Math.cos(e)).applyQuaternion(_bq); _oh.multiplyScalar(-1.4 * S).add(_op);
      oarPut(_oh, _op, level, S);
    }
  }
  if (o.dung) for (const [kind, clip, lx, lz, wpn, tSeg] of o.dung) {
    const dy = B === TNG ? (B.box.san_chinh ? B.box.san_chinh.max.y : 2.1) : B === TT4 ? (lz < -8 && B.box.san_dai ? B.box.san_dai.max.y : B.box.boong ? B.box.boong.max.y : 1.4) : (Math.abs(lz) > 8.6 && B.box.san_mui_lai ? B.box.san_mui_lai.max.y : Math.abs(lx) < 1 ? 1.13 : 0.12);
    const p = _cp.set(lx, dy, lz).multiplyScalar(S).applyQuaternion(_bq).add(_bv);
    nvPut(kind, clip, t, rnd(j * 13 + lz, 7), p, yaw + (o.quay || 0), EXAG, wpn || null, tSeg || 0, j + Math.round(lz * 3), roll, pitch);
    if (clip === 'ban' && o.dich) shoot(p.x, p.y + 2.2, p.z, o.dich.x, o.dich.z, o.dich.r || 30);
  }
  return M;
}
//@@ s20
// nhân vật có tên (proxy để máy quay, nhãn bám theo; hình vẽ qua nvPut). Mẫu tạm: hai vua, Trần Khánh Dư dùng mẫu tướng Trần (Trần Quang Khải);
// Thoát Hoan, Ô Mã Nhi, Phàn Tiếp dùng mẫu võ quan Nguyên (chưa có mẫu riêng)
const QT = proxy(), VUA1 = proxy(), VUA2 = proxy(), TKD = proxy(), THH = proxy(), OMN = proxy(), PTI = proxy();
//@@ s21

//@@ s22
const [TT2, TT4, TNG] = await Promise.all([thuyenTai('units/thuyen-tran.glb', NB + 4, EXAG * 0.75, 0.85), thuyenTai('units/thuyen-tran-lon.glb', 4, EXAG * 0.65, 0.85), thuyenTai('units/thuyen-nguyen.glb', 32, EXAG * 0.7, 0.55, /^$/)]);
for (const B of [TT2, TT4, TNG]) LAYER.nv.push(...B.parts);
LAYER.nv.push(oarCan, oarBan);
// cây (kho chung CayTanRong, CayDua), rừng ngập mặn ven sông (sa bàn 938), cỏ bụi quanh gò chỉ huy, bờ sông, đường đất
async function cayTai(file) { const g = await glbLoad(PU(file)); const L = []; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isMesh) { const geo = o.geometry.clone(); geo.applyMatrix4(o.matrixWorld); L.push({ geo, mat: o.material }); } }); return L; }
function cayRai(parts, list, sc) {
  if (!list.length) return;
  for (const { geo, mat } of parts) {
    const m2 = mat.clone(); m2.alphaTest = 0.5; m2.transparent = false; m2.side = THREE.DoubleSide; clipList.push(m2);
    const im = new THREE.InstancedMesh(geo, m2, list.length), col = new THREE.Color();
    list.forEach(([x, z, s_, r], i) => { dummy.position.set(x, hG(x, z) - 0.15, z); dummy.rotation.set(0, r, 0); dummy.scale.setScalar(s_ * sc); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); const v = 0.8 + 0.2 * Math.abs(Math.sin(i * 7.1)); im.setColorAt(i, col.setRGB(v * (0.96 + 0.04 * Math.sin(i * 2.3)), v, v * 0.88)); });
    im.instanceMatrix.needsUpdate = true; scene.add(im); LAYER.cay.push(im);
  }
}
try {
  const [CAY_TR, CAY_DUA] = await Promise.all([cayTai('props/cay-tan-rong.glb'), cayTai('props/cay-dua.glb')]);
  const GR = INST.grove.filter(clearOf);
  cayRai(CAY_TR, INST.tree.filter(clearOf), 1.05);
  cayRai(CAY_TR, GR.filter((p, i) => i % 4 !== 0), 0.72);
  cayRai(CAY_DUA, GR.filter((p, i) => i % 4 === 0), 0.95);
  cayRai(CAY_TR, INST.mangrove.filter((p, i) => i % 9 === 0 && clearOf(p)), 0.5);   // V2.1: bỏ cây không tán (đước que), thay bằng ít cây tán Blender nhỏ ven bờ
} catch (e) { console.warn('cây', e); }
const _boC = new Map(), boC = (s, lat) => { const s8 = Math.round(s / 8) * 8, k = s8 * 10 + lat; if (!_boC.has(k)) _boC.set(k, bo(s8, lat)); return _boC.get(k); };
{
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const c = cv.getContext('2d');
  for (let k = 0; k < 46; k++) { const x0 = 10 + Math.random() * 108, h = 50 + Math.random() * 70, bend = (Math.random() - 0.5) * 40; c.strokeStyle = `hsl(${55 + Math.random() * 25},${22 + Math.random() * 18}%,${20 + Math.random() * 18}%)`; c.lineWidth = 1.2 + Math.random() * 1.6; c.beginPath(); c.moveTo(x0, 128); c.quadraticCurveTo(x0 + bend * 0.3, 128 - h * 0.6, x0 + bend, 128 - h); c.stroke(); }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const gm = new THREE.MeshLambertMaterial({ map: tx, alphaTest: 0.4, side: THREE.DoubleSide }); clipList.push(gm);
  const gg = mergeGeometries([0, 1, 2].map((k) => new THREE.PlaneGeometry(1.8, 1.1).translate(0, 0.5, 0).rotateY(k * Math.PI / 3)), false);
  const P = [], tryAdd = (x, z) => { if (!isWater(x, z) && hG(x, z) > 0.4 && Math.hypot(x, z) < R - 20 && clearOf([x, z])) P.push([x, z]); };
  let sd = 7; const r = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
  for (let k = 0; k < 3000; k++) { const s_ = lerp(6400, 8600, r()), lat = r() < 0.5 ? 1 : -1, p = rv(s_, lat * (boC(s_, lat) + 4 + r() * 200)); tryAdd(p.x, p.z); }
  for (let k = 0; k < 700; k++) tryAdd(CP.x + (r() - 0.5) * 200, CP.z + (r() - 0.5) * 200);
  for (let k = 0; k < 400; k++) tryAdd(PIT.x + (r() - 0.5) * 160, PIT.z + (r() - 0.5) * 160);
  const RL = polyLen(MARCH0);
  for (let k = 0; k < 1600; k++) { const p = polyPt(MARCH0, r() * RL), o = (r() < 0.5 ? -1 : 1) * (9 + r() * 30); tryAdd(p.x + Math.cos(p.yaw) * o, p.z - Math.sin(p.yaw) * o); }
  const co = new THREE.InstancedMesh(gg, gm, P.length), col = new THREE.Color();
  P.forEach(([x, z], i) => { dummy.position.set(x, hG(x, z) - 0.05, z); dummy.rotation.set(0, r() * 6.28, 0); dummy.scale.set(0.6 + r() * 0.7, 0.5 + r() * 0.6, 0.6 + r() * 0.7); dummy.updateMatrix(); co.setMatrixAt(i, dummy.matrix); const v = 0.6 + r() * 0.3; co.setColorAt(i, col.setRGB(v, v * 0.95, v * 0.75)); });
  co.instanceMatrix.needsUpdate = true; scene.add(co); LAYER.cay.push(co);
}
// ================================================================== DIỄN BIẾN — mọi mốc theo tiến độ chương (CT), co giãn theo giọng đọc
const CHT = W1;
const inC = (i, t) => t >= CHT[i][0] && t < CHT[i][1];
const uC = (i, t) => clamp((t - CHT[i][0]) / (CHT[i][1] - CHT[i][0]), 0, 1);
const SHOOT = { n: 0, a: new Float32Array(900 * 3), tg: new Float32Array(900 * 3) };
function shoot(x, y, z, tx, tz, r) { if (SHOOT.n >= 900) return; const k = SHOOT.n++ * 3; SHOOT.a[k] = x; SHOOT.a[k + 1] = y; SHOOT.a[k + 2] = z; SHOOT.tg[k] = tx; SHOOT.tg[k + 1] = r; SHOOT.tg[k + 2] = tz; }
// ---- đạo thủy quân Nguyên: 24 chiến thuyền, 6 hàng × 4 luồng (số mô hình không phải số liệu lịch sử)
const LANE = [-210, -70, 70, 210], ROWD = 130;
const NGF = Array.from({ length: 24 }, (_, k) => ({ k, r: Math.floor(k / 4), c: k % 4, off: LANE[k % 4] + (Math.floor(k / 4) % 2 ? 22 : -22) }));
const STUCK = NGF.map((f) => ({ s: 7800 - f.r * 85 + (f.c % 2 ? 16 : -16), tS: CT(8, 0.16 + f.r * 0.045), roll: (f.k % 2 ? 1 : -1) * (0.06 + rnd(f.k, 5) * 0.07), pitch: (rnd(f.k, 6) - 0.5) * 0.12 }));
const BURN = new Set([1, 9, 11, 14, 19, 22]);           // thuyền bốc khói (không cảnh thương vong)
const K_OMN = 5, K_PTI = 6;                                // thuyền chỉ huy của Ô Mã Nhi, Phàn Tiếp
const SF_C08 = (t) => lerp(5000, 7300, ease(sstep(CT(7, 0), CT(7, 0.9), t)));
function ngShip(f, t) {
  if (inC(1, t)) { const u = uC(1, t); if (u < 0.3) return null; const s = lerp(8550, 3600, ease(sstep(0.3, 1, u))) + f.r * ROWD; if (s > S_END - 40) return null; return { s, off: -f.off, dir: -1, mv: u < 1 }; }
  if (inC(4, t)) { const u = uC(4, t); return { s: lerp(2700, 3100, ease(sstep(0.78, 1, u))) - f.r * ROWD, off: f.off, dir: 1, mv: u > 0.78 }; }
  if (inC(7, t)) return { s: SF_C08(t) - f.r * ROWD, off: f.off, dir: 1, mv: uC(7, t) < 0.9 };
  if (inC(8, t)) { const st = STUCK[f.k], w = ease(sstep(CT(8, 0), st.tS, t)); return { s: lerp(7300 - f.r * ROWD, st.s, w), off: f.off, dir: 1, mv: t < st.tS, stuck: t >= st.tS ? t - st.tS : -1 }; }
  if (inC(9, t)) return { s: STUCK[f.k].s, off: f.off, dir: 1, mv: false, stuck: 1e3 };
  return null;
}
const NGPOS = NGF.map(() => ({ x: 0, y: 0, z: 0, yaw: 0, vis: false }));
// ---- đoàn thuyền lương (minh họa Vân Đồn, C04): 8 thuyền vận tải ngược vào, thuyền Trần do Trần Khánh Dư chỉ huy đánh chặn
const VD = Array.from({ length: 8 }, (_, k) => ({ k, s0: 8600 - Math.floor(k / 2) * 95, off: (k % 2 ? 1 : -1) * (120 + (k % 4 > 1 ? 120 : 0)), sinkT: k === 1 ? CT(3, 0.56) : k === 4 ? CT(3, 0.6) : k === 6 ? CT(3, 0.64) : 1e9 }));
const VDPOS = VD.map(() => ({ x: 0, y: 0, z: 0, vis: false }));
// ---- thuyền Trần: 0..5 nhử địch (C08), 6..17 phục ở sông Giá (bờ Tây), 18..29 phục ở sông Chanh (bờ Đông), 30–31 thuyền lớn của hai vua; 40.. thuyền lẻ
const CRG = CR.gia, CRC = CR.chanh;
const crLen = (P) => polyLen(P);
function crPath(P, dFrom, dTo, end) {             // đường đi dọc lạch từ dFrom về dTo (gần chỗ nhập dòng chính) rồi tới điểm đích
  const pts = [], n = Math.max(2, Math.ceil(Math.abs(dFrom - dTo) / 25));
  for (let i = 0; i <= n; i++) { const p = polyPt(P, lerp(dFrom, dTo, i / n)); pts.push([p.x, p.z]); }
  pts.push([end.x, end.z]); return pts;
}
const lineN = (q, sA, sB) => { const row = Math.floor(q / 6), c = q % 6; const p = rv(row ? sB : sA, -300 + c * 120 + (row ? 60 : 0)); return p; };
const GIA = Array.from({ length: 12 }, (_, q) => { const d = 520 + q * 35, end = lineN(q, 7230, 7180); return { q, d, path: crPath(CRG, d, 0, end), end, t0: CT(8, 0.26), t1: CT(8, 0.55 + q * 0.006) }; });
const CHA = Array.from({ length: 12 }, (_, q) => { const d = 560 + q * 35, end = lineN(q, 7935, 7990); return { q, d, path: crPath(CRC, d, 300, end), end, t0: CT(8, 0.26), t1: CT(8, 0.55 + q * 0.006) }; });
for (const A of [...GIA, ...CHA]) A.len = polyLen(A.path);
function viTri(A, t) {                             // vị trí trên đường lạch theo thời gian
  const w = ease(sstep(A.t0, A.t1, t)), p = polyPt(A.path, w * A.len);
  if (w >= 1) { return { x: A.end.x, z: A.end.z, yaw: null, mv: false }; }
  return { x: p.x, z: p.z, yaw: p.yaw, mv: w > 0 };
}
const LURE = Array.from({ length: 6 }, (_, q) => ({ q, off: -150 + (q % 3) * 150, ds: Math.floor(q / 3) * 60 }));
function lureS(L, t) {
  const u = uC(7, t), sf = SF_C08(t); let s;
  if (u < 0.42) s = lerp(8350, 6150, ease(sstep(0.12, 0.42, u)));
  else if (u < 0.55) s = 6150;
  else s = lerp(Math.max(6150, SF_C08(CT(7, 0.55)) + 170), 8380, ease(sstep(0.55, 0.92, u)));
  return Math.max(s + L.ds, sf + 160 + L.ds);
}
// đích bắn: thuyền Nguyên gần nhất
function ngGan(x, z) { let b = null, bd = 1e12; for (const P of NGPOS) if (P.vis) { const d = (P.x - x) ** 2 + (P.z - z) ** 2; if (d < bd) { bd = d; b = P; } } return b; }
const _wet = (x, z) => hG(x, z) < tideNow - 0.35;
function giaiCho(Q, NGS) {
  for (let it = 0; it < 4; it++) {
    for (let a = 0; a < Q.length; a++) {
      const A = Q[a], ra = A.B.len * 0.36, fa = A.o.beached;
      for (let b = a + 1; b < Q.length; b++) { const Bq = Q[b], fb = Bq.o.beached; if (fa && fb) continue; const rb = Bq.B.len * 0.36, dx = Bq.x - A.x, dz = Bq.z - A.z, d = Math.hypot(dx, dz) || 0.01, o = ra + rb - d; if (o > 0) { const ka = fa ? 0 : fb ? 1 : 0.5, kb = 1 - ka; A.x -= dx / d * o * ka; A.z -= dz / d * o * ka; Bq.x += dx / d * o * kb; Bq.z += dz / d * o * kb; } }
      if (!fa) for (const N of NGS) { const dx = A.x - N.x, dz = A.z - N.z, d = Math.hypot(dx, dz) || 0.01, o = ra + TNG.len * 0.42 - d; if (o > 0) { A.x += dx / d * o; A.z += dz / d * o; } }
    }
  }
  for (const A of Q) {
    const h = A.B.len * 0.46, hb = A.o.beached ? h * 0.55 : h, ww = A.B === TT4 ? 0.12 : 0.1;
    for (let k = 0; k < 60; k++) {
      const sx = Math.sin(A.yaw) * h, sz = Math.cos(A.yaw) * h, bx = Math.sin(A.yaw) * hb, bz = Math.cos(A.yaw) * hb, wx = Math.cos(A.yaw) * A.B.len * ww, wz = -Math.sin(A.yaw) * A.B.len * ww;
      if (_wet(A.x + bx, A.z + bz) && _wet(A.x - sx, A.z - sz) && _wet(A.x, A.z) && _wet(A.x + wx, A.z + wz) && _wet(A.x - wx, A.z - wz)) break;
      const c = rv(sNear(A.x, A.z), 0), dx = c.x - A.x, dz = c.z - A.z, d = Math.hypot(dx, dz) || 1; A.x += dx / d * 3; A.z += dz / d * 3;
    }
  }
}
// lính trên boong đại thuyền: cung thủ và lính giáo; người chèo ngồi trong khoang
const BOONG = (ban, co) => [['linh-ban-cung', ban, 2.2, 12], ['linh-ban-cung', ban, -2.2, 12], ['linh-ban-cung', ban, 2.3, 6], ['linh-ban-cung', ban, -2.3, 6], ['linh-ban-cung', ban, 2.3, 0], ['linh-ban-cung', ban, -2.3, 0],
  ['linh-tran-giao', 'dung', 1.0, 14.5], ['linh-tran-giao', 'dung', -1.0, 14.5], ['linh-tran-giao', 'dung', 1.1, 9], ['linh-tran-giao', 'dung', -1.1, 3], ['linh-tran-giao', 'dung', 1.1, -2.5], ['linh-tran-giao', 'dung', -1.6, -3.5, co ? 'co' : null]];
const ARCH = (clip, lz = 9.8) => [['linh-ban-cung', clip, 0.7, lz], ['linh-ban-cung', clip, -0.7, -lz], ['linh-ban-cung', clip, 0.9, -lz + 1.2]];
// nhân vật có tên đứng trên boong (proxy + mẫu): [proxy, kind, lx, lz, clip]
function deckPut(B, yaw, list, t) {
  for (const [G, kind, lx, lz, clip, sc] of list) {
    const dy = B === TNG ? (B.box.san_chinh ? B.box.san_chinh.max.y : 2.1) : B === TT4 ? (B.box.boong ? B.box.boong.max.y - 0.02 : 1.4) : 1.13;
    _cp.set(lx, dy, lz).multiplyScalar(B.s).applyQuaternion(_bq).add(_bv);
    G.position.copy(_cp); G.rotation.set(0, yaw, 0); G.visible = true; G.userData.boat = true;
    nvPut(kind, clip || 'dung', t, 0.3, G.position, yaw, EXAG * (sc || 1), null, 0, 5);
  }
}
const OMN_B = proxy(), PTI_B = proxy();         // C10: Ô Mã Nhi, Phàn Tiếp bị bắt
const OARS = Array.from({ length: 14 }, (_, i) => { const s = 7480 + rnd(i, 1) * 360, p = rv(s, (rnd(i, 2) - 0.5) * 560); return { x: p.x, z: p.z, a: rnd(i, 3) * 6.28 }; });
const _oA = new THREE.Vector3(), _oB = new THREE.Vector3();
function updateRiver(t, level) {
  TT2.begin(); TT4.begin(); TNG.begin(); oarCan.count = oarBan.count = 0; for (const b of boats) b.vis = false;
  for (const P of NGPOS) P.vis = false; for (const P of VDPOS) P.vis = false;
  for (const G of [VUA1, VUA2, TKD, OMN, PTI, OMN_B, PTI_B]) G.userData.boat = false;
  const Q = [], NGS = [];
  const put = (j, x, z, yaw, B = TT2, o = {}) => { Q.push({ j, x, z, yaw, B, o }); };
  const yawS = (p, dir) => (dir > 0 ? Math.atan2(p.dx, p.dz) : Math.atan2(-p.dx, -p.dz));
  // C01: một thuyền chiến nhỏ ngược dòng buổi sớm; C03: thuyền Trần chở lương xuôi sông; C12: thuyền neo bên bờ Tây, không cờ
  if (inC(0, t) && uC(0, t) > 0.45) { const s = 7950 - (t - CT(0, 0.45)) * 4, p = rv(s, 120); put(40, p.x, p.z, yawS(p, -1), TT2, { crew: 8 }); }
  if (inC(2, t) && uC(2, t) > 0.55) for (let j = 0; j < 4; j++) { const s = 4800 + (t - CT(2, 0.55)) * 5 + j * 70, p = rv(s, 140 - (j % 2) * 110); put(40 + j, p.x, p.z, yawS(p, 1), TT2, { crew: 8 }); }
  thuyenLuong(t, put);
  if (inC(11, t) || inC(12, t)) for (let j = 0; j < 3; j++) { const s = 6880 + j * 55, p = rv(s, boC(s, 1) - 26); put(40 + j, p.x, p.z, yawS(p, -1), TT2, { crew: 8, row: false, khongCo: true }); }
  // ---- đạo thủy quân Nguyên
  for (const f of NGF) {
    const p = ngShip(f, t); if (!p) continue;
    const c = rv(p.s, p.off), yaw = yawS(c, p.dir); let o = { nguyen: true }, y;
    const st = p.stuck === undefined ? -1 : p.stuck;
    if (st >= 0) {
      const k = sstep(0, 10, st), S_ = STUCK[f.k]; y = Math.max(level + Math.sin(t * 1.3 + f.k) * 0.04, STAKE_TOP + 1.4);
      let roll = S_.roll * k, pitch = S_.pitch * k;
      const burn = BURN.has(f.k) ? sstep(CT(8, 0.55), CT(8, 0.75), t) : 0; roll += burn * 0.16 * Math.sign(S_.roll || 1); pitch += burn * 0.05;
      Object.assign(o, { y: y - burn * 0.6, roll, pitch, char: burn * 0.92 });
      if (t >= CT(9, 0.45) && !BURN.has(f.k)) o.nguyen = false;     // C10: thuyền bị thu, cắm cờ Trần
    }
    const u8 = inC(8, t) ? uC(8, t) : -1, u7 = inC(7, t) ? uC(7, t) : -1, u9 = inC(9, t) ? uC(9, t) : -1;
    const fight = (u7 > 0.38 && u7 < 0.6 && f.r <= 1) || (u8 > 0.22 && u8 < 0.85) || (u9 >= 0 && u9 < 0.3 && !BURN.has(f.k));   // V2.1: quân Nguyên trên thuyền bắn trả cả khi mắc cọc
    let dich = null;
    if (fight) { const tg = u7 >= 0 ? rv(lureS(LURE[1], t), 0) : rv(f.r < 3 ? 7960 : 7205, f.off * 0.8); dich = { x: tg.x, z: tg.z, r: 40 }; }
    // V2.1 (anh Thắng: trên boong phải có quân đứng, đầu, giữa, cuối trận): mỗi thuyền 7 người; khi giao chiến 4 nỏ thủ bắn trả
    o.dung = fight ? [['linh-nguyen-no', 'ban', 1.8, 2], ['linh-nguyen-no', 'ban', -1.8, -2], ['linh-nguyen-no', 'ban', 1.5, 8], ['linh-nguyen-no', 'ban', -1.6, 7], ['linh-nguyen-giao', 'dung', 1.4, -6], ['linh-nguyen-giao2', 'dung', -1.4, -7], ['thuy-binh-nguyen', 'dung', 0, 5]]
      : [['thuy-binh-nguyen', 'dung', 0, 5], ['linh-nguyen-no', 'dung', 1.6, -2], ['linh-nguyen-giao', 'dung', -1.6, -2], ['linh-nguyen-giao2', 'dung', 1.5, 8], ['linh-nguyen-giao', 'dung', -1.5, 9], ['linh-nguyen-no', 'dung', 1.3, -7], ['thuy-binh-nguyen', 'dung', -1.2, -8]];
    o.dich = dich; if (p.mv) o.row = true;
    veThuyen(TNG, c.x, c.z, yaw, t, 60 + f.k, o);
    if ((f.k === K_OMN || f.k === K_PTI) && (inC(7, t) || inC(8, t)) && t < CT(8, 0.8)) deckPut(TNG, yaw, [[f.k === K_OMN ? OMN : PTI, 'vo-quan-nguyen', 0, -5.5, 'dung', 1.04]], t);
    Object.assign(NGPOS[f.k], { x: c.x, y: o.y !== undefined ? o.y : level, z: c.z, yaw, vis: true });
    NGS.push({ x: c.x, z: c.z });
  }
  // ---- C04: minh họa trận Vân Đồn (đặt tạm ở cửa sông, không phải vị trí thật)
  if (inC(3, t)) {
    const u = uC(3, t);
    for (const v of VD) {
      const s = v.s0 - 260 * ease(sstep(0.05, 0.5, u)), p = rv(s, v.off), sk = sstep(v.sinkT, v.sinkT + 14, t);
      veThuyen(TNG, p.x, p.z, yawS(p, -1), t, 90 + v.k, { nguyen: true, sink: sk, dung: [['thuy-binh-nguyen', 'dung', 0, 5], ['linh-nguyen-giao', 'dung', 1.5, -3], ['linh-nguyen-no', 'dung', -1.5, 2], ['linh-nguyen-giao2', 'dung', 1.4, 8]] });
      Object.assign(VDPOS[v.k], { x: p.x, y: level, z: p.z, vis: true }); if (sk < 0.5) NGS.push({ x: p.x, z: p.z });
    }
    if (u > 0.28) for (let j = 0; j < 10; j++) {
      const tg = VD[j % 8], tp = VDPOS[tg.k], a = (j % 2 ? 1 : -1) * (1.1 + j * 0.31) + (t - CT(3, 0.4)) * 0.03, rr = 90 + (j % 3) * 18;
      const st = rv(7900 + (j % 5) * 40, -240 + (j % 5) * 120), w = ease(sstep(CT(3, 0.28), CT(3, 0.45), t)), x = tp.x + Math.cos(a) * rr, z = tp.z + Math.sin(a) * rr;
      const q = { x: lerp(st.x, x, w), z: lerp(st.z, z, w) }, yaw = w < 1 ? Math.atan2(x - st.x, z - st.z) : Math.atan2(tp.x - x, tp.z - z) + Math.PI / 2;
      const ban = u > 0.38 && u < 0.66;
      put(j, q.x, q.z, yaw, TT2, { crew: 10, row: w < 1 || ban, dung: ARCH(ban ? 'ban' : 'dung'), dich: ban ? { x: tp.x, z: tp.z, r: 14 } : null });
    }
    // V2.1b: thuyền chỉ huy của Trần Khánh Dư neo sẵn từ đầu chặng (C05-S02/S03 quay ông trên boong), tới 0,3 mới nhổ neo
    if (u > 0.05) { const tp = VDPOS[2], st = rv(8000, 0), w = ease(sstep(CT(3, 0.3), CT(3, 0.5), t)), x = tp.x - 150, z = tp.z - 110; const q = { x: lerp(st.x, x, w), z: lerp(st.z, z, w) };
      put(30, q.x, q.z, w < 1 ? Math.atan2(x - st.x, z - st.z) : Math.atan2(tp.x - x, tp.z - z), TT4, { crew: 10, row: w > 0 && w < 1, dung: BOONG(u > 0.4 && u < 0.62 ? 'ban' : 'dung', true), dich: { x: tp.x, z: tp.z, r: 20 }, tuong: [[TKD, 'tran-quang-khai', 0, -6.2, u > 0.4 && u < 0.62 ? 'chihuy' : 'dung']] }); }
  }
  // ---- C08: thuyền Trần ra khiêu chiến rồi giả thua, lui về hạ lưu qua bãi cọc (nước lớn che kín cọc)
  if (inC(7, t) && uC(7, t) > 0.12) for (const L of LURE) {
    const u = uC(7, t), s = lureS(L, t), p = rv(s, L.off), down = u > 0.55, ban = u > 0.38 && u < 0.58;
    const tg = rv(SF_C08(t), L.off);
    put(L.q, p.x, p.z, yawS(p, down ? 1 : -1), TT2, { crew: 10, row: true, dung: ARCH(ban ? 'ban' : 'dung'), dich: ban ? { x: tg.x, z: tg.z, r: 30 } : null });
  }
  // ---- C09: phục binh từ sông Giá, sông Chanh; thuyền nhử quay lại; thuyền lớn của hai vua vào trận. Cung thủ bắn khi thuyền giặc đã mắc cọc
  const u8 = inC(8, t) ? uC(8, t) : -1, c910 = u8 >= 0 || inC(9, t);
  if (c910) {
    const ban = u8 > 0.45 && u8 < 0.82;
    for (const [LST, j0] of [[GIA, 6], [CHA, 18]]) for (const A of LST) {
      const p = u8 >= 0 ? viTri(A, t) : { x: A.end.x, z: A.end.z, yaw: null, mv: false };
      const tg = ngGan(p.x, p.z), yaw = p.yaw !== null ? p.yaw : tg ? Math.atan2(tg.x - p.x, tg.z - p.z) : 0;
      put(j0 + A.q, p.x, p.z, yaw, TT2, { crew: 10, row: p.mv, dung: ARCH(ban && !p.mv ? 'ban' : 'dung'), dich: ban && tg ? { x: tg.x, z: tg.z, r: 12 } : null });
    }
    for (const L of LURE) {
      const w = u8 >= 0 ? ease(sstep(CT(8, 0.3), CT(8, 0.55), t)) : 1, a = rv(8380 + L.ds, L.off), b = rv(8065 + (L.q % 2) * 30, -250 + L.q * 100), x = lerp(a.x, b.x, w), z = lerp(a.z, b.z, w);
      const tg = ngGan(x, z), yaw = w < 1 ? Math.atan2(b.x - a.x, b.z - a.z) : tg ? Math.atan2(tg.x - x, tg.z - z) : 0;
      put(L.q, x, z, yaw, TT2, { crew: 10, row: w > 0 && w < 1, dung: ARCH(ban && w >= 1 ? 'ban' : 'dung'), dich: ban && tg ? { x: tg.x, z: tg.z, r: 14 } : null });
    }
    for (const [j, off, V] of [[30, 170, VUA1], [31, -170, VUA2]]) {
      if (u8 >= 0 && u8 < 0.3) continue;
      const w = u8 >= 0 ? ease(sstep(CT(8, 0.3), CT(8, 0.58), t)) : 1, a = rv(8600, off), b = rv(8180, off), x = lerp(a.x, b.x, w), z = lerp(a.z, b.z, w);
      if (inC(9, t) && j === 30) continue;                         // C10: thuyền 30 chở tướng Nguyên bị bắt (bên dưới)
      put(j, x, z, Math.atan2(b.x - a.x, b.z - a.z), TT4, { crew: 10, row: w < 1, dung: BOONG(ban && w >= 1 ? 'ban' : 'dung', true), dich: ban ? (() => { const tg = ngGan(x, z); return tg ? { x: tg.x, z: tg.z, r: 18 } : null; })() : null, tuong: [[V, V === VUA2 ? 'vua-tran' : 'tran-quang-khai', 0, -6.2, ban ? 'chihuy' : 'dung']] });
    }
    // C10: Ô Mã Nhi, Phàn Tiếp bị giải trên thuyền lớn về bờ Tây (gần gò chỉ huy)
    if (inC(9, t)) {
      const u = uC(9, t), a = rv(8180, 170), s = 7600, b = rv(s, boC(s, 1) - 34), w = ease(sstep(0.08, 0.4, u)), x = lerp(a.x, b.x, w), z = lerp(a.z, b.z, w);
      put(30, x, z, Math.atan2(b.x - a.x, b.z - a.z), TT4, { crew: 10, row: w > 0 && w < 1, beached: w >= 1,
        dung: [['linh-tran-giao', 'dung', 1.4, 5.5], ['linh-tran-giao', 'dung', -1.4, 5.5], ['linh-tran-giao', 'dung', 1.4, -9], ['linh-tran-giao', 'dung', -1.4, -9, 'co'], ['linh-ban-cung', 'dung', 2.2, 1], ['linh-ban-cung', 'dung', -2.2, 1]],
        tuong: [[OMN_B, 'vo-quan-nguyen', -0.9, -5.2, 'dung'], [PTI_B, 'vo-quan-nguyen', 0.9, -5.6, 'dung']] });
      // mái chèo trôi trên mặt nước
      for (const O of OARS) { const L = 4.2 * BOAT_S, dx = Math.sin(O.a + t * 0.02) * L / 2, dz = Math.cos(O.a + t * 0.02) * L / 2; _oA.set(O.x - dx, level + 0.05, O.z - dz); _oB.set(O.x + dx, level + 0.02, O.z + dz); oarTo(_oA, _oB, BOAT_S); }
    }
  }
  giaiCho(Q, NGS);
  for (const q of Q) {
    if (q.j < NB) Object.assign(boats[q.j], { x: q.x, y: level, z: q.z, yaw: q.yaw, vis: true });
    veThuyen(q.B, q.x, q.z, q.yaw, t, q.j, q.o);
    if (q.o.tuong) deckPut(q.B, q.yaw, q.o.tuong, t);
  }
  TT2.end(); TT4.end(); TNG.end(); oarCan.instanceMatrix.needsUpdate = oarBan.instanceMatrix.needsUpdate = true;
}
// ================================================================== quân trên bộ
// đường đất bờ Tây (MARCH0, từ Tây sang Đông). Đội hình đi dọc đường, lệch ngang ≤ 12 m: không xuyên nhà, kho, cây (đã dọn 26 m hai bên đường)
const ROAD_L = polyLen(MARCH0);
function roadPt(d, off) { const p = polyPt(MARCH0, clamp(d, 0, ROAD_L)); return { x: p.x + Math.cos(p.yaw) * off, z: p.z - Math.sin(p.yaw) * off }; }
function doc(d0, d1, off, t0, clip, horse = false) { const n = Math.max(2, Math.ceil(Math.abs(d1 - d0) / 18)), P = []; for (let i = 0; i <= n; i++) P.push(roadPt(lerp(d0, d1, i / n), off)); return lich(P[0].x, P[0].z, 0, t0, P.slice(1).map((q) => ['go', q.x, q.z, clip]), horse); }
// một đoàn: kỵ binh đi đầu (cols × hàng), bộ binh theo sau. dir +1: Tây → Đông, −1: Đông → Tây
function doanQuan(dFront, dir, dist, t0, nKy, nBo, kindsBo, cols = 5) {
  const KY = [], BO = [], kc = 3, dr = 7, dcK = 5, dcB = 3;
  for (let i = 0; i < nKy; i++) { const r = Math.floor(i / kc), c = i % kc, d = dFront - dir * r * dr, off = (c - (kc - 1) / 2) * dcK; KY.push({ i, L: doc(d, d + dir * dist, off, t0, 'kieu', true) }); }
  const back = dFront - dir * (Math.ceil(nKy / kc) * dr + 10), distB = dist * TOC.di / TOC['ngua:kieu'];
  for (let i = 0; i < nBo; i++) { const r = Math.floor(i / cols), c = i % cols, d = back - dir * r * 4.2, off = (c - (cols - 1) / 2) * dcB; BO.push({ i, kind: kindsBo(r, c, i), co: i % 37 === 7, L: doc(d, d + dir * distB, off, t0, 'di') }); }
  return { KY, BO };
}
const nguyenBo = (r) => (r % 4 === 3 ? 'linh-nguyen-no' : r % 2 ? 'linh-nguyen-giao' : 'linh-nguyen-giao2');
const tranBo = (r) => (r % 4 === 0 ? 'linh-tran-giao' : r % 4 === 3 ? 'linh-ban-cung' : 'linh-tran-guom');
const D02 = doanQuan(520, 1, 250, CT(1, 0.08), 15, 150, nguyenBo);         // C02: quân Nguyên tiến vào (Thoát Hoan đi giữa hàng đầu)
const D03 = doanQuan(1700, -1, 230, CT(2, 0.04), 9, 100, tranBo);           // C03: quân Trần lui, bảo toàn lực lượng
const D11 = doanQuan(1650, -1, 260, CT(10, 0.04), 12, 120, nguyenBo);       // C11: quân Nguyên rút theo đường bộ
const D11T = doanQuan(1650 + 230, -1, 230, CT(10, 0.12), 9, 40, tranBo);    // quân Trần truy kích phía sau
function veLich(Lc, t, kind, vi, wpn) { const p = lichAt(Lc, t); _hp.set(p.x, hG(p.x, p.z), p.z); nvPut(kind, p.clip, t, rnd(vi, 3), _hp, p.yaw, farScale(_hp.x, _hp.y, _hp.z), wpn || null, p.tSeg, vi); return p; }
function veDoan(D, t, horse, rider, side) {
  D.KY.forEach((u) => { const p = lichAt(u.L, t); cuoiNgua(horse, u.i === 1 && horse === 'ngua-nguyen' ? 'vo-quan-nguyen' : rider, p.x, p.z, p.yaw, p.mv ? 'kieu' : 'dung', t, side * 100 + u.i, u.i === 0 ? 'co' : null); });
  D.BO.forEach((u) => veLich(u.L, t, u.kind, side * 1000 + u.i, u.co ? 'co' : null));
}
// lính canh quanh gò chỉ huy, cung thủ hai bờ (C09), tướng Nguyên trên bờ (C05), dân trở lại làng (C11)
const GUARD = Array.from({ length: 8 }, (_, k) => { const a = k * 0.785 + 0.3; return { x: CP.x + Math.sin(a) * 15, z: CP.z + Math.cos(a) * 15, yaw: a + Math.PI * 0 , kind: k % 2 ? 'linh-tran-giao' : 'linh-tran-guom' }; });
const BANK = [];
for (const lat of [1, -1]) for (let i = 0; i < 30; i++) { const s = 7360 + (i % 15) * 33, row = Math.floor(i / 15), p = rv(s, lat * (boC(s, lat) + 10 + row * 5)); BANK.push({ i, lat, x: p.x, z: p.z, kind: 'linh-ban-cung', s }); }
for (const lat of [1, -1]) for (let i = 0; i < 20; i++) { const s = 7380 + (i % 10) * 48, row = Math.floor(i / 10), p = rv(s, lat * (boC(s, lat) + 26 + row * 5)); BANK.push({ i: 40 + i, lat, x: p.x, z: p.z, kind: i % 2 ? 'linh-tran-giao' : 'linh-tran-guom', s }); }
// V2.1b: chỗ Thoát Hoan dời lên gò cao bờ bên kia (trước +34 m sát mép nước, bãi ngập ≈1,1 m bị nước triều phủ)
const BK5 = (() => { const s = 2100, p = rv(s, -495); return { x: p.x, z: p.z, yaw: Math.atan2(-(p.x - rv(s, 0).x), -(p.z - rv(s, 0).z)) }; })();   // gò đất cao ≈3 m (đo bằng hG), không ngập khi triều lên
// chặng chuẩn bị (thế giới 12): quân dân lội nước dựng cọc ở mép bờ Tây lúc triều thấp, gỗ chất trên bờ
const WORK = Array.from({ length: 14 }, (_, k) => { const s = 7380 + k * 17 + rnd(k, 61) * 8, wet = k % 3 !== 2, p = rv(s, boC(s, 1) + (wet ? -6 - rnd(k, 62) * 10 : 8 + rnd(k, 63) * 10)); return { x: p.x, z: p.z, s, wet, yaw: Math.atan2(-(p.x - rv(s, 0).x), -(p.z - rv(s, 0).z)) + Math.PI + (rnd(k, 64) - 0.5), kind: k % 2 ? 'linh-tran-guom' : 'linh-tran-giao' }; });
{ const L = []; for (let k = 0; k < 4; k++) { const s = 7420 + k * 45, p = rv(s, boC(s, 1) + 22); for (let j = 0; j < 7; j++) L.push(colored(new THREE.CylinderGeometry(0.22, 0.26, 7, 6).rotateZ(Math.PI / 2).rotateY(rnd(k, 70) * 0.3).translate(p.x + (j % 4 - 1.5) * 0.5, hG(p.x, p.z) + 0.25 + Math.floor(j / 4) * 0.45, p.z + (j % 4 - 1.5) * 0.15), 0x6b4a2e)); }
  const m = new THREE.Mesh(merge(L), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); scene.add(m); LAYER.coc.push(m); }
const DAN = Array.from({ length: 16 }, (_, k) => { const p = roadPt(900 + k * 13, (k % 2 ? 1 : -1) * (10 + (k % 3) * 2)); return { x: p.x, z: p.z, yaw: rnd(k, 8) * 6.28 }; });   // dân trở lại làng (đứng, trò chuyện)
// tướng quanh bàn sa bàn: Hưng Đạo Vương ở đầu bàn, hai vua hai bên (đứng thẳng, nhìn vào bàn)
function quanhBan(t, clipQT) {
  const sc = 1.6; place(QT, CP.x, CP.z - 2.4 * sc, 0); place(VUA1, CP.x - 2.3 * sc, CP.z + 0.9 * sc, 1.95); place(VUA2, CP.x + 2.3 * sc, CP.z + 0.9 * sc, -1.95);
  nvPut('tran-quoc-tuan', clipQT, t, 0, QT.position, QT.rotation.y, EXAG, null);
  nvPut('tran-quang-khai', 'dung', t, 0.4, VUA1.position, VUA1.rotation.y, EXAG, null, 0, 1);
  nvPut('vua-tran', 'dung', t, 0.8, VUA2.position, VUA2.rotation.y, EXAG, null, 0, 2);   // V2.1: mẫu Vua Trần Nhân Tông dựng riêng (kho chung TranNhanTong)
}
function updateLand(t) {
  for (const G of [QT, THH]) G.visible = false;
  for (const G of [VUA1, VUA2, TKD, OMN, PTI, OMN_B, PTI_B]) if (!G.userData.boat) G.visible = false;
  // C02: quân Nguyên tràn vào (kỵ binh đi đầu, bộ binh theo sau); Thoát Hoan cưỡi ngựa giữa hàng đầu
  if (inC(1, t)) { veDoan(D02, t, 'ngua-nguyen', 'ky-binh-nguyen', 1); const p = lichAt(D02.KY[1].L, t); place(THH, p.x, p.z, p.yaw); THH.position.y += 1.5 * EXAG; }
  if (inC(2, t)) veDoan(D03, t, 'ngua-tran', 'linh-tran-giao', 2);
  if (inC(10, t)) { veDoan(D11, t, 'ngua-nguyen', 'ky-binh-nguyen', 3); veDoan(D11T, t, 'ngua-tran', 'linh-tran-giao', 4); const p = lichAt(D11.KY[1].L, t); place(THH, p.x, p.z, p.yaw); THH.position.y += 1.5 * EXAG;
    if (uC(10, t) > 0.45) DAN.forEach((d, k) => { _hp.set(d.x, hG(d.x, d.z), d.z); nvPut(k % 4 === 3 ? 'linh-cheo-thuyen' : 'dan-binh', 'dung', t, k * 0.3, _hp, d.yaw, EXAG, null, 0, 500 + k); }); }   // V2.1: dân làng (mẫu dân binh) đón quân trở về
  // gò chỉ huy: C02 (cuối), C08, C09 (Hưng Đạo Vương), C11 (chân dung nhóm cuối chương)
  const cpOn = (inC(1, t) && uC(1, t) > 0.55) || inC(7, t) || inC(8, t) || (inC(10, t) && uC(10, t) > 0.7) || inC(12, t);
  if (inC(12, t)) WORK.forEach((w, k) => { _hp.set(w.x, Math.max(hG(w.x, w.z), tideNow - 0.7), w.z); nvPut(k % 3 === 0 ? w.kind : 'dan-binh', w.wet ? (k % 2 ? 'day' : 'keo') : 'dung', t, k * 0.37, _hp, w.yaw, EXAG, null, 0, 600 + k); });
  if (cpOn) {
    if (inC(8, t)) { place(QT, CP.x, CP.z - 2.4 * 1.6, 0); nvPut('tran-quoc-tuan', uC(8, t) > 0.3 && uC(8, t) < 0.8 ? 'chihuy' : 'dung', t, 0, QT.position, QT.rotation.y, EXAG, null); }
    else if (inC(10, t) || inC(12, t)) {           // Hưng Đạo Vương và hai vua đứng thành hàng trên gò, nhìn ra sông (không có Trần Khánh Dư: ông không ở Bạch Đằng)
      const yw = Math.PI / 2 - 0.15, ax = Math.cos(yw), az = -Math.sin(yw), b = (k) => [CP.x + 9 + ax * k * 3.2, CP.z - 4 + az * k * 3.2];
      const P0 = b(0), P1 = b(-1), P2 = b(1), P3 = b(2);
      place(QT, P0[0], P0[1], yw); place(VUA1, P1[0], P1[1], yw); place(VUA2, P2[0], P2[1], yw);
      nvPut('tran-quoc-tuan', 'dung', t, 0, QT.position, yw, EXAG, null); for (const [G, k] of [[VUA1, 1], [VUA2, 2]]) nvPut(k === 2 ? 'vua-tran' : 'tran-quang-khai', 'dung', t, k * 0.3, G.position, yw, EXAG, null, 0, k);
    } else quanhBan(t, inC(1, t) ? 'chiban' : (uC(7, t) > 0.15 && uC(7, t) < 0.45 ? 'chiban' : 'dung'));
    GUARD.forEach((g, k) => { _hp.set(g.x, hG(g.x, g.z), g.z); nvPut(g.kind, 'dung', t, k * 0.2, _hp, g.yaw, EXAG, k === 2 ? 'co' : null, 0, k); });
  }
  cpLamp.intensity = 0;
  // C05: Thoát Hoan, Ô Mã Nhi, Phàn Tiếp trên bờ Tây cạnh nơi đoàn thuyền tập kết; lính hộ vệ
  if (inC(4, t)) {
    const yw = BK5.yaw, sx = Math.cos(yw), sz = -Math.sin(yw);
    place(THH, BK5.x, BK5.z, yw); place(OMN, BK5.x + sx * 3.4, BK5.z + sz * 3.4, yw - 0.25); place(PTI, BK5.x - sx * 3.4, BK5.z - sz * 3.4, yw + 0.25);
    nvPut('vo-quan-nguyen', 'dung', t, 0, THH.position, yw, EXAG * 1.06, null); nvPut('vo-quan-nguyen', 'dung', t, 0.4, OMN.position, OMN.rotation.y, EXAG, null, 0, 1); nvPut('vo-quan-nguyen', 'dung', t, 0.8, PTI.position, PTI.rotation.y, EXAG, null, 0, 2);
    for (let k = 0; k < 10; k++) { const lx = (k - 4.5) * 2.6, bk = 7 + (k % 2) * 2.4; _hp.set(BK5.x + sx * lx - Math.sin(yw) * bk, 0, BK5.z + sz * lx - Math.cos(yw) * bk); _hp.y = hG(_hp.x, _hp.z); nvPut(k % 3 ? 'linh-nguyen-giao' : 'linh-nguyen-no', 'dung', t, k * 0.3, _hp, yw, EXAG, k === 4 ? 'co' : null, 0, k); }
  }
  // C09: cung thủ hai bờ bắn vào thuyền đã mắc cọc; bộ binh đứng sau, không giáp lá cà
  if (inC(8, t) || inC(9, t)) {
    const u8 = inC(8, t) ? uC(8, t) : 2;
    for (const b of BANK) {
      const tg = ngGan(b.x, b.z), yw = tg ? Math.atan2(tg.x - b.x, tg.z - b.z) : 0, arch = b.kind === 'linh-ban-cung', ban = arch && u8 > 0.42 && u8 < 0.82 && tg;
      _hp.set(b.x, hG(b.x, b.z), b.z); nvPut(b.kind, ban ? 'ban' : 'dung', t, rnd(b.i, 9), _hp, yw, farScale(b.x, _hp.y, b.z), !arch && b.i % 9 === 1 ? 'co' : null, 0, b.i);
      if (ban) shoot(b.x, _hp.y + 2.2, b.z, tg.x, tg.z, 14);
    }
  }
}
function isNight() { return false; }

// ================================================================== V2.1 — CẢNH PHỤ (anh Thắng, 08/12/2026)
// xưởng hậu cần bờ Tây: đẽo gỗ bằng rìu, vác cây, lò rèn đầu sắt bịt cọc (tiếng leng keng), dân và quân cùng đóng thuyền, thuyền chở lương;
// sơ tán làng (quang gánh, cáng lương thực — vườn không nhà trống); hỗn chiến tốp nhỏ trên đường đất, quân Trần vừa đánh vừa rút.
// Nhân vật dân dùng mẫu dan-binh của sa bàn Bạch Đằng 938 (rìu, búa là vật cầm tay rời). Bố cục minh họa, không phải vị trí lịch sử.
WPGEO.bua = merge([colored(new THREE.CylinderGeometry(0.02, 0.022, 0.62, 5).translate(0, 0.18, 0), WOOD), colored(new THREE.BoxGeometry(0.2, 0.1, 0.1).translate(0, 0.48, 0), DARK)]);
WPGEO.riu = merge([colored(new THREE.CylinderGeometry(0.022, 0.024, 0.85, 5).translate(0, 0.28, 0), WOOD), colored(new THREE.BoxGeometry(0.2, 0.15, 0.025).translate(-0.09, 0.62, 0), IRON)]);
for (const [k, cap] of [['bua', 40], ['riu', 40]]) { const im = new THREE.InstancedMesh(WPGEO[k], wpMat, cap); im.frustumCulled = false; im.count = 0; scene.add(im); WP[k] = im; }
const _tM = new THREE.Matrix4(), _tQ = new THREE.Quaternion(), _tS = new THREE.Vector3(), _tE = new THREE.Euler(), _tV = new THREE.Vector3();
function nvTool(kind, clip, t, ph, pos, yaw, type) {          // vật cầm tay theo đúng hướng bàn tay (không dựng thẳng cán)
  const K = NVK[kind], C = K && (K.clips[clip] || K.clips.dung), im = WP[type]; if (!C || !C.mg || !im || im.count >= im.instanceMatrix.count) return;
  const f = nvFrame(C, t, ph, 0); _tE.set(0, yaw, 0, 'YXZ'); _tQ.setFromEuler(_tE); _tM.compose(pos, _tQ, _tS.setScalar(EXAG));
  _wm2.multiplyMatrices(_tM, nvGrip(C, f, false, 0)); im.setMatrixAt(im.count++, _wm2);
}
function nvTay(kind, clip, t, ph, pos, yaw) {                 // vị trí bàn tay phải trong không gian
  const K = NVK[kind], C = K && (K.clips[clip] || K.clips.dung); if (!C || !C.mg) return _tV.set(pos.x, pos.y + 1.4 * EXAG, pos.z);
  const f = nvFrame(C, t, ph, 0), o = f * 9; _tE.set(0, yaw, 0, 'YXZ'); _tQ.setFromEuler(_tE); _tM.compose(pos, _tQ, _tS.setScalar(EXAG));
  return _tV.set(C.mg[o + 6], C.mg[o + 7], C.mg[o + 8]).applyMatrix4(_tM);
}
// ---- vật dụng rời (bao lương, gióng, thúng, gỗ, ván, sườn thuyền, đầu sắt) — một lần vẽ mỗi khung
const CPM = new THREE.MeshLambertMaterial({ vertexColors: true }); clipList.push(CPM);
const cpIM = (geo, cap) => { const im = new THREE.InstancedMesh(geo, CPM, cap); im.frustumCulled = false; im.count = 0; scene.add(im); LAYER.nha.push(im); return im; };
const CP_ = {
  bao: cpIM(colored(new THREE.BoxGeometry(0.62, 0.34, 0.42), 0xc4ad80), 1400),                         // bao lương
  thung: cpIM(colored(new THREE.CylinderGeometry(0.33, 0.24, 0.42, 9), 0x8a6a3c), 200),               // thúng quang gánh
  gong: cpIM(colored(new THREE.CylinderGeometry(0.028, 0.028, 1, 5).rotateZ(Math.PI / 2), 0x7a5a36), 600),   // gióng, đòn gánh, đòn cáng (dài 1 m theo trục X)
  go: cpIM(colored(new THREE.CylinderGeometry(0.2, 0.25, 1, 8).rotateZ(Math.PI / 2), 0x6b4a2e), 160),       // thân gỗ (dài 1 m theo X)
  van: cpIM(colored(new THREE.BoxGeometry(1, 0.06, 0.28), 0x8a6a44), 400),                             // ván, mặt cáng
  suon: cpIM(colored(new THREE.BoxGeometry(0.16, 1, 0.16), 0x6e4e30), 200),                            // sườn thuyền, cột
  sat: cpIM(colored(new THREE.ConeGeometry(0.16, 0.6, 7), 0x2c2a28), 120),                             // đầu sắt bịt cọc
};
function cpBegin() { for (const k in CP_) CP_[k].count = 0; }
function cpEnd() { for (const k in CP_) CP_[k].instanceMatrix.needsUpdate = true; }
const _cpE = new THREE.Euler(), _cpQ = new THREE.Quaternion(), _cpP = new THREE.Vector3(), _cpS = new THREE.Vector3(), _cpM = new THREE.Matrix4();
function cpPut(k, x, y, z, yaw, sx = 1, sy = 1, sz = 1, pitch = 0, roll = 0) {
  const im = CP_[k]; if (im.count >= im.instanceMatrix.count) return;
  _cpE.set(pitch, yaw, roll, 'YXZ'); _cpQ.setFromEuler(_cpE); _cpM.compose(_cpP.set(x, y, z), _cpQ, _cpS.set(sx, sy, sz)); im.setMatrixAt(im.count++, _cpM);
}
function cpPutM(k, M, lx, ly, lz, sx = 1, sy = 1, sz = 1, yaw = 0) {   // theo ma trận thuyền
  const im = CP_[k]; if (im.count >= im.instanceMatrix.count) return;
  _cpE.set(0, yaw, 0); _cpQ.setFromEuler(_cpE); _cpM.compose(_cpP.set(lx, ly, lz), _cpQ, _cpS.set(sx, sy, sz)); _cpM.premultiply(M); im.setMatrixAt(im.count++, _cpM);
}
// gỗ nối hai điểm (đòn gánh, đòn cáng, cây gỗ trên vai)
const _ga = new THREE.Vector3(), _gb = new THREE.Vector3(), _gx1 = new THREE.Vector3(1, 0, 0);
function cpLine(k, a, b, thick = 1) {
  const im = CP_[k]; if (im.count >= im.instanceMatrix.count) return;
  _ga.subVectors(b, a); const L = _ga.length(); if (L < 1e-3) return; _ga.divideScalar(L); _cpQ.setFromUnitVectors(_gx1, _ga);
  _cpM.compose(_gb.addVectors(a, b).multiplyScalar(0.5), _cpQ, _cpS.set(L, thick, thick)); im.setMatrixAt(im.count++, _cpM);
}
// ---- cửa sổ thời gian theo shot phim (cảnh phụ gắn với lời bình); ở chế độ khám phá: theo chặng thế giới
const shIn = (...ids) => { for (const id of ids) { const h = SH[id]; if (h && T >= h.t0 && T < h.t1) return true; } return false; };
const shRel = (id) => T - SH[id].t0;
// ---- khung toạ độ xưởng: gốc ở mép bờ Tây, trục al dọc sông (xuôi), trục inl vào đất liền
const XS = 6800, XB = (() => { const c = rv(XS, 0); let b = 0; for (let o = 0; o < 2000; o += 4) { const q = rv(XS, o); if (hG(q.x, q.z) > 1.0) { b = o - 4; break; } } return { x: c.x - c.dz * b, z: c.z + c.dx * b, ax: c.dx, az: c.dz, nx: -c.dz, nz: c.dx, yaw: Math.atan2(c.dx, c.dz) }; })();
const XP = (al, inl) => ({ x: XB.x + XB.ax * al + XB.nx * inl, z: XB.z + XB.az * al + XB.nz * inl });
const XG = (al, inl) => { const p = XP(al, inl); return _hp.set(p.x, Math.max(hG(p.x, p.z), tideNow - 0.6), p.z); };
const XY = (a) => XB.yaw + a;                                  // hướng theo khung xưởng (0: xuôi dòng, π/2: vào bờ... theo quy ước yaw = atan2(dx, dz))
const yawTo2 = (ax, az, bx, bz) => Math.atan2(bx - ax, bz - az);
const HEW = [[-34, 30], [-27, 34], [-20, 30], [-13, 34]];
const BOATB = { al: 8, inl: 20, L: 15 };
const FORGE_P = [34, 36];
const PILE = [52, 22];
const forgeG = new THREE.Group(); {
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 1.0, 10), new THREE.MeshLambertMaterial({ color: 0x5c4f45 })); base.position.y = 0.5; forgeG.add(base);
  const coal = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.14, 10), new THREE.MeshStandardMaterial({ color: 0x220a02, emissive: 0xff5a12, emissiveIntensity: 2.6 })); coal.position.y = 1.04; forgeG.add(coal);
  const anvil = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.62, 0.45), new THREE.MeshStandardMaterial({ color: 0x2f2f30, metalness: 0.7, roughness: 0.45 })); anvil.position.set(2.2, 0.31, 0.2); forgeG.add(anvil);
  const roof = new THREE.Mesh(colored(new THREE.CylinderGeometry(0.01, 3.6, 1.6, 4, 1).rotateY(Math.PI / 4).translate(0, 4.2, 0), 0x9b8456), new THREE.MeshLambertMaterial({ vertexColors: true })); forgeG.add(roof);
  for (const [x, z] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.5, 5), propMat); p.position.set(x, 1.75, z); forgeG.add(p); }
  const glow = new THREE.PointLight(0xff7a2a, 30, 16, 2); glow.position.y = 1.9; forgeG.add(glow); forgeG.userData.glow = glow;
  forgeG.scale.setScalar(EXAG * 0.85); const p = XP(FORGE_P[0], FORGE_P[1]); forgeG.position.set(p.x, hG(p.x, p.z), p.z); forgeG.rotation.y = XB.yaw; forgeG.visible = false; scene.add(forgeG); LAYER.nha.push(forgeG);
}
const ANVIL_W = (() => { const v = new THREE.Vector3(2.2, 0, 0.2).multiplyScalar(EXAG * 0.85).applyAxisAngle(new THREE.Vector3(0, 1, 0), XB.yaw); return { x: forgeG.position.x + v.x, z: forgeG.position.z + v.z }; })();
// tiếng gõ đúng lúc lưỡi rìu, búa bổ xuống (khung 7 của động tác dam)
const STRIKE2 = new Map();
function strikeAt(id, ph, t, pos, kind) {
  const K = NVK['dan-binh']; if (!K) return; const C = K.clips.dam, f = nvFrame(C, t, ph, 0), prev = STRIKE2.get(id); STRIKE2.set(id, f);
  if (prev === undefined || prev === f || f !== 7 || !(playing || appMode === 'explore')) return;
  const d = camera.position.distanceTo(pos); if (d < 220 && typeof sfxStrike === 'function') sfxStrike(kind, clamp(1 - d / 220, 0, 1));
}
const xuongOn = () => shIn('C03-S05', 'C07-S03', 'C07-S04', 'C07-S05') || (appMode === 'explore' && (inC(2, WT) || inC(12, WT)));
function xuong(t) {
  const on = xuongOn(); forgeG.visible = on; if (!on) return;
  forgeG.userData.glow.intensity = 26 + 8 * Math.sin(t * 9) * Math.sin(t * 5.3);
  // 1) đẽo gỗ: mỗi thân gỗ ba người bổ rìu
  HEW.forEach(([al, inl], g) => {
    const c = XP(al, inl), a0 = XB.yaw + Math.PI / 2 + 0.3 * (g % 2 ? 1 : -1), ca = Math.sin(a0), cz = Math.cos(a0);
    cpPut('go', c.x, hG(c.x, c.z) + 0.3, c.z, a0 - Math.PI / 2, 5.6, 1, 1);
    for (let k = 0; k < 3; k++) {
      const along = (k - 1) * 1.7, sd = k === 1 ? -1 : 1, x = c.x + ca * along + cz * 1.3 * sd, z = c.z + cz * along - ca * 1.3 * sd, yaw = yawTo2(x, z, c.x + ca * along, c.z + cz * along);
      _hp.set(x, hG(x, z), z); const ph = rnd(g * 3 + k, 61);
      nvPut('dan-binh', 'dam', t, ph, _hp, yaw, EXAG, null, 0, 30 + g * 3 + k); nvTool('dan-binh', 'dam', t, ph, _hp, yaw, 'riu'); strikeAt('go' + g + k, ph, t, _hp, 'go');
    }
  });
  // đống gỗ đã đẽo nhọn
  for (let i = 0; i < 9; i++) { const p = XP(-46 + (i % 3) * 0.1, 26 + (i % 3) * 0.55); cpPut('go', p.x, hG(p.x, p.z) + 0.28 + Math.floor(i / 3) * 0.45, p.z + 0, XB.yaw + Math.PI / 2, 6, 1, 1); }
  // 2) vác cây: hai người một cây, từ bãi gỗ xuống mép nước rồi quay về
  for (let g = 0; g < 3; g++) {
    const A = XP(-40 + g * 4, 24), B = XP(-30 + g * 9, 1.5), L = Math.hypot(B.x - A.x, B.z - A.z), v = 1.25 * EXAG, per = 2 * L / v, ph = (((t + g * per * 0.37) % per) + per) % per / per;
    const fwd = ph < 0.5, u = fwd ? ph * 2 : 2 - ph * 2, dx = (B.x - A.x) / L, dz = (B.z - A.z) / L, yaw = Math.atan2(dx, dz) + (fwd ? 0 : Math.PI), dir = fwd ? 1 : -1, ps = [];
    for (let k = 0; k < 2; k++) {
      const off = (k ? -1.4 : 1.4) * dir * EXAG, x = A.x + dx * (u * L + off), z = A.z + dz * (u * L + off); _hp.set(x, Math.max(hG(x, z), tideNow - 0.7), z);
      const clip = fwd ? 'vac' : 'di'; nvPut('dan-binh', clip, t, k * 0.5, _hp, yaw, EXAG, null, 0, 50 + g * 2 + k);
      if (fwd) ps.push(nvTay('dan-binh', 'vac', t, k * 0.5, _hp, yaw).clone());
    }
    if (fwd) { const m = ps[0].clone().add(ps[1]).multiplyScalar(0.5); m.y -= 0.12 * EXAG; const d = ps[0].clone().sub(ps[1]).normalize(); cpLine('go', m.clone().addScaledVector(d, 3), m.clone().addScaledVector(d, -3), 0.8); }
  }
  // 3) lò rèn: ba người đập búa quanh đe (rèn đầu sắt bịt cọc), một người giữ lửa
  for (let k = 0; k < 4; k++) {
    const a = XB.yaw - 0.9 + k * 1.25, r = 1.35 * EXAG * 0.85; let x = ANVIL_W.x + Math.sin(a) * r, z = ANVIL_W.z + Math.cos(a) * r, yaw = a + Math.PI;
    if (k === 3) { const p = XP(FORGE_P[0] - 2.6, FORGE_P[1] + 0.8); x = p.x; z = p.z; yaw = yawTo2(x, z, forgeG.position.x, forgeG.position.z); }
    _hp.set(x, hG(x, z), z); const ph = k * 0.31;
    nvPut('dan-binh', k === 3 ? 'dung' : 'dam', t, ph, _hp, yaw, EXAG, null, 0, 44 + k); if (k < 3) { nvTool('dan-binh', 'dam', t, ph, _hp, yaw, 'bua'); strikeAt('sat' + k, ph, t, _hp, 'sat'); }
  }
  for (let i = 0; i < 14; i++) { const p = XP(FORGE_P[0] + 4.5 + (i % 7) * 0.45, FORGE_P[1] - 1.5 + Math.floor(i / 7) * 0.6); cpPut('sat', p.x, hG(p.x, p.z) + 0.3, p.z, 0); }
  // 4) dân và quân cùng đóng thuyền: sống thuyền, sườn, ván; thợ dân đóng đinh, lính chèo thuyền đỡ ván
  { const { al, inl, L } = BOATB, c = XP(al, inl), y0 = hG(c.x, c.z);
    cpPut('van', c.x, y0 + 0.35, c.z, XB.yaw + Math.PI / 2, L, 3, 1.4);       // sống thuyền
    for (let i = 0; i < 9; i++) { const q = XP(al - L / 2 + 1 + i * (L - 2) / 8, inl), w = 1.6 * Math.sin(Math.PI * (0.12 + 0.76 * i / 8)) + 0.4;
      for (const s of [-1, 1]) { const x = q.x + XB.ax * 0 + XB.nx * w * s * 0.5, z = q.z + XB.nz * w * s * 0.5; cpPut('suon', x, y0 + 1.0, z, XB.yaw, 1, 1.5, 1, 0, s * 0.35); } }
    for (let j = 0; j < 3; j++) for (const s of [-1, 1]) { const q = XP(al, inl), w = 0.75 + j * 0.28; cpPut('van', q.x + XB.nx * w * s, y0 + 0.55 + j * 0.32, q.z + XB.nz * w * s, XB.yaw + Math.PI / 2, L * (0.92 - j * 0.12), 1, 1); }
    const W2 = [[-4, 1], [1, 1], [5, -1], [-2, -1]];
    W2.forEach(([da, s], k) => { const p = XP(al + da, inl + s * 2.1), yaw = XB.yaw + (s > 0 ? Math.PI : 0) * 1 + Math.PI / 2 * (s > 0 ? -1 : 1) * 0 ; _hp.set(p.x, hG(p.x, p.z), p.z); const yw = yawTo2(p.x, p.z, XP(al + da, inl).x, XP(al + da, inl).z);
      nvPut('dan-binh', 'dam', t, 0.2 + k * 0.27, _hp, yw, EXAG, null, 0, 70 + k); nvTool('dan-binh', 'dam', t, 0.2 + k * 0.27, _hp, yw, 'bua'); strikeAt('th' + k, 0.2 + k * 0.27, t, _hp, 'go'); });
    for (let k = 0; k < 3; k++) { const p = XP(al - 3 + k * 4, inl + (k % 2 ? 3.4 : -3.4)); _hp.set(p.x, hG(p.x, p.z), p.z); nvPut('linh-cheo-thuyen', 'dung', t, k * 0.4, _hp, yawTo2(p.x, p.z, c.x, c.z), EXAG, null, 0, 80 + k);
      const h = nvTay('linh-cheo-thuyen', 'dung', t, k * 0.4, _hp, yawTo2(p.x, p.z, c.x, c.z)); cpPut('van', h.x, h.y + 0.05, h.z, XB.yaw + Math.PI / 2, 3.2, 1, 1); }
  }
  // 5) lương thực: đống bao trên bờ, dân vác bao từ thuyền lên
  for (let i = 0; i < 30; i++) { const p = XP(PILE[0] + (i % 6) * 0.66, PILE[1] + Math.floor(i / 6) % 3 * 0.46); cpPut('bao', p.x, hG(p.x, p.z) + 0.17 + Math.floor(i / 18) * 0.34, p.z, XB.yaw); }
  for (let g = 0; g < 4; g++) {
    const A = XP(PILE[0] - 2, PILE[1] - 1), B = XP(PILE[0] - 6 + g * 3, -2), L = Math.hypot(B.x - A.x, B.z - A.z), v = 1.25 * EXAG, per = 2 * L / v, ph = (((t + g * per * 0.29) % per) + per) % per / per;
    const up = ph < 0.5, u = up ? ph * 2 : 2 - ph * 2, x = lerp(B.x, A.x, u), z = lerp(B.z, A.z, u), yaw = up ? yawTo2(B.x, B.z, A.x, A.z) : yawTo2(A.x, A.z, B.x, B.z);
    _hp.set(x, Math.max(hG(x, z), tideNow - 0.7), z); nvPut('dan-binh', up ? 'vac' : 'di', t, g * 0.3, _hp, yaw, EXAG, null, 0, 90 + g);
    if (up) { const h = nvTay('dan-binh', 'vac', t, g * 0.3, _hp, yaw); cpPut('bao', h.x, h.y - 0.08, h.z, yaw + Math.PI / 2, 1.3, 1.3, 1.3); }
  }
}
// thuyền chở lương của lính chèo thuyền ghé bến xưởng (gọi trong updateRiver)
function thuyenLuong(t, put) {
  if (!xuongOn()) return;
  for (let j = 0; j < 4; j++) {
    const moored = j < 2, al = moored ? PILE[0] - 8 + j * 16 : -200 + ((t * 3.2 + j * 110) % 420), p = XP(al, moored ? -11 : -55 - (j % 2) * 35);
    put(44 + j, p.x, p.z, XB.yaw, TT2, { crew: 8, row: !moored, hang: true, khongCo: moored });
  }
}
// ---- sơ tán: dân gánh lương, khiêng cáng rời làng theo đường đất về phía Tây (vườn không nhà trống)
const evacOn = () => shIn('C04-S02') || (appMode === 'explore' && inC(3, WT));
function soTan(t) {
  if (!evacOn()) return;
  const v = 1.25 * EXAG, tt = (SH["C04-S02"] ? T - SH["C04-S02"].t0 : t) + 40, N = 30, span = 150;
  for (let k = 0; k < N; k++) {
    const d = 1000 - ((tt * v + k * (span / N)) % span), lat = (k % 2 ? 1 : -1) * (2.2 + (k % 3) * 0.6), p = roadPt(d, lat), yaw = polyPt(MARCH0, d).yaw + Math.PI;
    const sx = Math.sin(yaw), cz = Math.cos(yaw), y = hG(p.x, p.z), kind = k % 3;
    if (kind === 0) {                                          // quang gánh: đòn trên vai, hai thúng lương trước sau
      _hp.set(p.x, y, p.z); nvPut('dan-binh', 'di', t, k * 0.17, _hp, yaw, EXAG, null, 0, 120 + k);
      const sh = new THREE.Vector3(p.x + cz * 0.18 * EXAG, y + 1.42 * EXAG, p.z - sx * 0.18 * EXAG), a = sh.clone().add(new THREE.Vector3(sx, 0, cz).multiplyScalar(0.95 * EXAG)), b = sh.clone().add(new THREE.Vector3(sx, 0, cz).multiplyScalar(-0.95 * EXAG));
      const bob = Math.sin(t * 6.3 + k) * 0.04 * EXAG; a.y += bob; b.y -= bob; cpLine('gong', a, b, 1.2);
      for (const e of [a, b]) { cpPut('thung', e.x, e.y - 0.78 * EXAG, e.z, yaw, EXAG * 0.9, EXAG * 0.9, EXAG * 0.9); cpPut('bao', e.x, e.y - 0.55 * EXAG, e.z, yaw, EXAG * 0.8, EXAG * 0.8, EXAG * 0.8); cpLine('gong', e, new THREE.Vector3(e.x, e.y - 0.6 * EXAG, e.z), 0.4); }
    } else if (kind === 1) {                                   // cáng lương: hai người khiêng một cáng có bao lương
      const ps = [];
      for (const s of [1, -1]) { const x = p.x + sx * s * 1.15 * EXAG, z = p.z + cz * s * 1.15 * EXAG; _hp.set(x, hG(x, z), z); nvPut('dan-binh', 'di', t, k * 0.17 + (s > 0 ? 0 : 0.5), _hp, yaw, EXAG, null, 0, 140 + k * 2 + (s > 0 ? 0 : 1)); ps.push(_hp.clone()); }
      const hy = 0.82 * EXAG, mid = ps[0].clone().add(ps[1]).multiplyScalar(0.5);
      for (const sd of [-1, 1]) { const o = new THREE.Vector3(cz * sd * 0.32 * EXAG, hy, -sx * sd * 0.32 * EXAG); cpLine('gong', ps[0].clone().add(o).addScaledVector(new THREE.Vector3(sx, 0, cz), 0.25 * EXAG), ps[1].clone().add(o).addScaledVector(new THREE.Vector3(sx, 0, cz), -0.25 * EXAG), 1.3); }
      cpPut('van', mid.x, mid.y + hy, mid.z, yaw + Math.PI / 2, 1.5 * EXAG, 1, 2.3 * EXAG * 0.9);
      for (let i = 0; i < 3; i++) { const o = (i - 1) * 0.5 * EXAG; cpPut('bao', mid.x + sx * o, mid.y + hy + 0.22 * EXAG, mid.z + cz * o, yaw + Math.PI / 2, EXAG * 0.9, EXAG * 0.9, EXAG * 0.9); }
    } else {                                                   // vác bao lương trên vai
      _hp.set(p.x, y, p.z); nvPut('dan-binh', 'vac', t, k * 0.17, _hp, yaw, EXAG, null, 0, 160 + k);
      const h = nvTay('dan-binh', 'vac', t, k * 0.17, _hp, yaw); cpPut('bao', h.x, h.y - 0.08, h.z, yaw + Math.PI / 2, 1.3, 1.3, 1.3);
    }
  }
}
// ---- hỗn chiến tốp nhỏ trên đường đất (C04-S01: tốp nhỏ hai bên lao vào nhau; từ 3:36 quân Trần vừa đánh vừa rút, giữ đội hình)
const MELEE_D = 330;
const meleeOn = () => shIn('C04-S01') || (SH['C04-S05'] && T >= SH['C04-S05'].t0 && T < lerp(SH['C04-S05'].t0, SH['C04-S05'].t1, 0.3));
const MELEE_SPLIT = 216;                                       // 3:36 phim
function hoanChien(t) {
  if (!meleeOn()) return;
  const inS1 = shIn('C04-S01'), r = inS1 ? T - SH['C04-S01'].t0 : T - SH['C04-S05'].t0 + 1.5, rs = inS1 ? MELEE_SPLIT - SH['C04-S01'].t0 : 1e9;
  const c = polyPt(MARCH0, MELEE_D), ax = Math.sin(c.yaw), az = Math.cos(c.yaw), nx = az, nz = -ax;
  // mặt trận: tiến dần về phía quân Trần khi họ rút (mỗi nhịp 4 giây lùi 5 m)
  const cyc = Math.max(0, r - rs), ncyc = Math.floor(cyc / 4), fc = cyc % 4, back = r > rs ? (ncyc * 5 + (fc < 1.6 ? sstep(0, 1.6, fc) * 5 : 5)) * EXAG * 0.6 : 0, retreating = r > rs && fc < 1.6;
  for (let g = 0; g < 5; g++) for (let k = 0; k < 3; k++) {
    const lat = (g - 2) * 9 + (k - 1) * 2.4 + rnd(g * 3 + k, 7) * 1.2, j = g * 3 + k, gap = 1.05 * EXAG;
    const charge = clamp(r / 4.2, 0, 1), e = ease(charge), stag = rnd(j, 9) * 3;
    const tranA = lerp(28 + stag, gap, e) + back, ngA = -lerp(28 + stag, gap, e) + back;
    const P = (a) => ({ x: c.x + ax * a + nx * lat, z: c.z + az * a + nz * lat });
    const pt = P(tranA), pn = P(ngA), ytn = Math.atan2(pn.x - pt.x, pn.z - pt.z), ynt = ytn + Math.PI;
    let ct, cn, yt = ytn;
    if (charge < 1) { ct = 'chay'; cn = 'chay'; }
    else if (retreating) { ct = 'chay'; cn = 'chay'; yt = ytn + Math.PI; }
    else { ct = ['chem', 'chem2', 'dam'][j % 3]; cn = ['dam', 'chem', 'do'][(j + 1) % 3]; }
    _hp.set(pt.x, hG(pt.x, pt.z), pt.z); nvPut(j % 2 ? 'linh-tran-giao' : 'linh-tran-guom', ct, t, rnd(j, 11), _hp, yt, EXAG, j === 4 ? 'co' : null, 0, 200 + j);
    _hp.set(pn.x, hG(pn.x, pn.z), pn.z); nvPut(j % 2 ? 'linh-nguyen-giao' : 'linh-nguyen-giao2', cn, t, rnd(j, 12), _hp, ynt, EXAG, j === 10 ? 'co' : null, 0, 230 + j);
  }
}
const MELEE_C = () => { const c = polyPt(MARCH0, MELEE_D); return { x: c.x, z: c.z, yaw: c.yaw }; };
function canhPhu(t) { xuong(t); soTan(t); hoanChien(t); }
//@@ s23
function updateSmoke(t) {
  // khói: thuyền Nguyên bốc khói khi mắc cọc (C09–C10), thuyền lương chìm (C04), khói bếp mỏng trong làng (C02, C03, C11)
  const burnOn = t >= CT(8, 0.55) && t < CT(9, 0.7), vdOn = inC(3, t) && uC(3, t) > 0.5;
  const BL = [...BURN];
  for (let i = 0; i < SMOKE_N; i++) {
    smokeA[i] = 0;
    let x = 0, y = 0, z = 0, on = 0, life = 24 + rnd(i, 30) * 14;
    if (i < 600) { const P = NGPOS[BL[i % BL.length]]; if (burnOn && P.vis) { x = P.x; y = P.y + 4; z = P.z; on = 0.55 * sstep(CT(8, 0.55), CT(8, 0.6), t) * (1 - sstep(CT(9, 0.4), CT(9, 0.7), t)); } }
    else if (i < 800) { const k = [1, 4, 6][i % 3], P = VDPOS[k]; if (vdOn && P.vis) { x = P.x; y = P.y + 2; z = P.z; on = 0.45 * (1 - uC(3, t) * 0.6); } }
    else if (i < 900) { const v = INST.villages[i % INST.villages.length]; if (inC(1, t) || inC(2, t) || inC(10, t) || inC(5, t)) { x = v[0]; z = v[1]; y = hG(x, z) + 3; on = 0.12; } }
    if (!on) continue;
    const age = ((t + rnd(i, 31) * life) % life), wind = age * 2.4;
    smokePos[i * 3] = x + (rnd(i, 33) - 0.5) * 10 + wind; smokePos[i * 3 + 1] = y + age * (2.4 + rnd(i, 34)); smokePos[i * 3 + 2] = z + (rnd(i, 35) - 0.5) * 10 + wind * 0.5;
    smokeA[i] = on * 0.35 * sstep(0, 3, age) * (1 - age / life); smokeS[i] = 14 + age * 2.6;
  }
  smokeGeo.attributes.position.needsUpdate = smokeGeo.attributes.aA.needsUpdate = smokeGeo.attributes.aS.needsUpdate = true;
}
const ARROW_N = 700;
//@@ s24
const NOBR = new THREE.Matrix4().makeScale(0, 0, 0);
function updateArrows(t) {
  // tên bay từ người đang bắn (ghi trong khung hình này) tới vùng đích; mỗi mũi một nhịp riêng
  const n = SHOOT.n;
  for (let i = 0; i < ARROW_N; i++) {
    if (!n || i >= n * 4) { arrows.setMatrixAt(i, NOBR); continue; }
    const k = (i % n) * 3, fx = SHOOT.a[k], fy = SHOOT.a[k + 1], fz = SHOOT.a[k + 2], r = SHOOT.tg[k + 1];
    const tx = SHOOT.tg[k] + (rnd(i, 3) - 0.5) * 2 * r, tz = SHOOT.tg[k + 2] + (rnd(i, 4) - 0.5) * 2 * r, ty = Math.max(hG(tx, tz), tideNow) + 1.2;
    const dist = Math.hypot(tx - fx, tz - fz); if (dist < 8 || dist > 650) { arrows.setMatrixAt(i, NOBR); continue; }
    const per = 1.2 + dist / 70 + rnd(i, 42) * 1.2, u = ((t + rnd(i, 43) * per) % per) / per, arc = dist * 0.16;
    const x = lerp(fx, tx, u), z = lerp(fz, tz, u), y = lerp(fy, ty, u) + Math.sin(u * Math.PI) * arc, dy = (ty - fy) + Math.cos(u * Math.PI) * Math.PI * arc;
    dummy.position.set(x, y, z); dummy.lookAt(x + (tx - fx), y + dy, z + (tz - fz)); dummy.scale.set(1, 1, Math.max(1, dist / 90)); dummy.updateMatrix();
    arrows.setMatrixAt(i, dummy.matrix);
  }
  arrows.instanceMatrix.needsUpdate = true;
}
//@@ s25
const FIRE_N = 900;   // V2.1: lửa cháy trên thuyền Nguyên mắc cọc + tên lửa từ hai bờ (anh Thắng: hoả công, thuyền cháy đen, khói bốc)
//@@ s26
function updateFire(t) {
  const on = sstep(CT(8, 0.5), CT(8, 0.58), t) * (1 - sstep(CT(9, 0.45), CT(9, 0.75), t)), arrOn = t >= CT(8, 0.47) && t < CT(8, 0.68);
  const BL = [...BURN]; let lx = 0, lz = 0, ln = 0;
  for (let i = 0; i < FIRE_N; i++) {
    fireA[i] = 0;
    if (i < 720) {                                   // ngọn lửa trên boong, mạn, buồm các thuyền trúng tên lửa
      if (!on) continue; const P = NGPOS[BL[i % BL.length]]; if (!P.vis) continue;
      const k = Math.floor(i / BL.length), lz0 = (rnd(k, 71) - 0.5) * 22, lx0 = (rnd(k, 72) - 0.5) * 4.6, life = 0.7 + rnd(k, 73) * 0.9, age = ((t + rnd(k, 74) * life) % life) / life;
      const sx = Math.sin(P.yaw), cz = Math.cos(P.yaw), sc = EXAG * 0.7;
      firePos[i * 3] = P.x + (sx * lz0 + cz * lx0) * sc; firePos[i * 3 + 1] = P.y + (2 + rnd(k, 75) * 5 + age * 3.5) * sc; firePos[i * 3 + 2] = P.z + (cz * lz0 - sx * lx0) * sc;
      fireA[i] = on * (1 - age) * (0.55 + 0.45 * rnd(k, 76)); fireS[i] = (7 + rnd(k, 77) * 7) * (1 - age * 0.45); fireH[i] = 0.35 + age * 0.65;
      if ((i & 31) === 0) { lx += P.x; lz += P.z; ln++; }
    } else if (arrOn) {                              // tên lửa: đốm lửa bay theo đường cung từ cung thủ hai bờ tới thuyền
      const j = i - 720, b = BANK[j % 30 + (j % 2) * 30], P = NGPOS[BL[j % BL.length]]; if (!b || !P.vis) continue;
      const tx = P.x + (rnd(j, 81) - 0.5) * 14, tz = P.z + (rnd(j, 82) - 0.5) * 14, dist = Math.hypot(tx - b.x, tz - b.z), per = 1.4 + dist / 70, u = ((t + rnd(j, 83) * per) % per) / per;
      const y0 = hG(b.x, b.z) + 2.4, y1 = P.y + 3, arc = dist * 0.16;
      firePos[i * 3] = lerp(b.x, tx, u); firePos[i * 3 + 1] = lerp(y0, y1, u) + Math.sin(u * Math.PI) * arc; firePos[i * 3 + 2] = lerp(b.z, tz, u);
      fireA[i] = 1; fireS[i] = 3.2; fireH[i] = 0.15;
    }
  }
  fireGeo.attributes.position.needsUpdate = fireGeo.attributes.aA.needsUpdate = fireGeo.attributes.aS.needsUpdate = fireGeo.attributes.aH.needsUpdate = true;
  if (ln) { fireLight.position.set(lx / ln, tideNow + 14, lz / ln); fireLight.intensity = 900 * on * (0.85 + 0.15 * Math.sin(t * 7)); } else fireLight.intensity = 0;
}
//@@ s27
// mốc hướng ở chân trời (chỉ hướng, không theo tỉ lệ; vị trí các di tích ngoài sa bàn là gần đúng)
const bp2 = (deg, d) => bearingPt(deg, Math.max(d + 1800, R + 1500));   // V2.1: sa bàn rộng hơn → mốc hướng lùi ra ngoài mép
const MARK = {
  thanglong: { p: bp2(272, 12500), t: 'Kinh thành Thăng Long (hướng Tây, ~95 km)' },
  vankiep: { p: bp2(293, 11000), t: 'Vạn Kiếp (hướng Tây Bắc, ~40 km)' },
  vandon: { p: bp2(78, 12000), t: 'Vân Đồn – Cửa Lục (hướng Đông Bắc · ngoài sa bàn)' },
  trangkenh: { p: bp2(318, 5600), t: 'Tràng Kênh (hướng gần đúng)' },
  caoquy: { p: bp2(276, 7600), t: 'Bãi cọc Cao Quỳ, Hải Phòng (hướng gần đúng)' },
  bac: { p: bp2(340, 15000), t: 'Hướng biên giới phía Bắc' },
  bien: { p: bp2(165, 9000), t: 'Hướng ra biển' },
};
const markMat = new THREE.MeshStandardMaterial({ color: 0xc9a46a, emissive: 0x6b4c1c, emissiveIntensity: 0.6, roughness: 0.6 });
function roofGeo(w, d, h, col) { return colored(new THREE.CylinderGeometry(0.01, 1, h, 4, 1).rotateY(Math.PI / 4).scale(w * 0.72, 1, d * 0.72), col); }
function cityGeo(o) {
  const L = [], S = o.size, W = o.wall, T = o.thick, half = S / 2, wc = o.wallCol, rc = o.roofCol;
  const box = (w, h, d, x, y, z, c, ry = 0) => L.push(colored(new THREE.BoxGeometry(w, h, d).rotateY(ry).translate(x, y, z), c));
  L.push(colored(new THREE.BoxGeometry(S + 200, 4, S + 200).translate(0, 0, 0), 0x3a5658));
  L.push(colored(new THREE.BoxGeometry(S + 60, 6, S + 60).translate(0, 2, 0), o.groundCol));
  for (const [x, z, ry] of [[0, -half, 0], [0, half, 0], [-half, 0, Math.PI / 2], [half, 0, Math.PI / 2]]) {
    for (const s of [-1, 1]) { const len = half - 70; const cx = ry ? x : s * (70 + len / 2), cz = ry ? s * (70 + len / 2) : z; box(ry ? T : len, W, ry ? len : T, cx, W / 2, cz, wc); }
    const gx = x, gz = z; box(ry ? T + 30 : 150, W + 12, ry ? 150 : T + 30, gx, (W + 12) / 2, gz, wc);
    box(ry ? 50 : 120, 30, ry ? 120 : 50, gx, W + 27, gz, o.hallCol);
    L.push(roofGeo(ry ? 80 : 170, ry ? 170 : 80, 34, rc).translate(gx, W + 58, gz));
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { box(80, W + 40, 80, sx * half, (W + 40) / 2, sz * half, wc); L.push(roofGeo(110, 110, 40, rc).translate(sx * half, W + 60, sz * half)); }
  let seed = o.seed; const r = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let i = 0; i < o.houses; i++) { const x = (r() - 0.5) * (S - 160), z = (r() - 0.5) * (S - 160); if (Math.abs(x) < o.core && Math.abs(z) < o.core) continue; const w = 40 + r() * 50, d = 30 + r() * 30, ry = r() < 0.5 ? 0 : Math.PI / 2; box(w, 18, d, x, 9, z, o.houseCol, ry); L.push(roofGeo(ry ? d + 14 : w + 14, ry ? w + 14 : d + 14, 20, rc).translate(x, 28, z)); }
  box(o.core * 1.3, 14, o.core * 1.0, 0, 7, 0, 0x9a917e); box(o.core * 0.9, 34, o.core * 0.55, 0, 31, 0, o.hallCol);
  L.push(roofGeo(o.core * 1.1, o.core * 0.75, 40, rc).translate(0, 68, 0)); L.push(roofGeo(o.core * 0.8, o.core * 0.5, 30, rc).translate(0, 98, 0));
  return merge(L);
}
const cityMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true });
const TL = new THREE.Mesh(cityGeo({ size: 1300, wall: 55, thick: 34, wallCol: 0x8e5a3e, roofCol: 0x6b2a1c, hallCol: 0xa8322a, houseCol: 0xc0a882, groundCol: 0x6a6a4c, houses: 70, core: 170, seed: 5 }), cityMat);
TL.rotation.y = Math.atan2(-MARK.thanglong.p.x, -MARK.thanglong.p.z); TL.scale.setScalar(1.8); TL.position.copy(MARK.thanglong.p); scene.add(TL);
for (const k in MARK) { if (k !== 'thanglong') { const m = new THREE.Mesh(new THREE.CylinderGeometry(18, 40, 420, 6).translate(0, 210, 0), markMat); m.position.copy(MARK[k].p); m.scale.setScalar(MARK[k].p.length() < 8000 ? 0.6 : 1); scene.add(m); MARK[k].m = m; } MARK[k].top = MARK[k].p.clone().add(new THREE.Vector3(0, k === 'thanglong' ? 620 : MARK[k].p.length() < 8000 ? 290 : 470, 0)); }
const tlFlag = {};
for (const [k, mat] of [['nguyen', coMatT], ['tran', coMat]]) { const f = new THREE.InstancedMesh(poleFlagGeo, mat, 1); f.frustumCulled = false; dummy.position.set(MARK.thanglong.p.x, MARK.thanglong.p.y + 500, MARK.thanglong.p.z); dummy.rotation.set(0, 0.6, 0); dummy.scale.setScalar(260); dummy.updateMatrix(); f.setMatrixAt(0, dummy.matrix); scene.add(f); tlFlag[k] = f; }
{ const pole = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 260, 6).translate(0, 130, 0), propMat); pole.position.set(MARK.thanglong.p.x, MARK.thanglong.p.y + 240, MARK.thanglong.p.z); scene.add(pole); }
function updateCities(t) {
  for (const k in MARK) if (MARK[k].m) MARK[k].m.visible = camera.position.y > 450;   // cột mốc hướng chỉ hiện khi nhìn từ cao
  const tran = t < CT(2, 0) || t >= CT(5, 0); tlFlag.tran.visible = tran && coOn; tlFlag.nguyen.visible = !tran && coOn;
  // kho lương vơi dần (C05: lương thực cạn, biểu tượng — không phải số liệu)
  const n = inC(4, t) ? Math.round(SACKS.length * (1 - 0.75 * uC(4, t))) : t >= CT(5, 0) && t < CT(10, 0) ? Math.round(SACKS.length * 0.25) : SACKS.length;
  SACKS.forEach((m, i) => { m.visible = i < n; });
}
//@@ s28

//@@ s29
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const P3 = (p, y = 30) => V3(p.x, y, p.z);
const riv = (s, off, y) => { const p = rv(s, off); return V3(p.x, y, p.z); };
const TLp = MARK.thanglong.p.clone().setY(80), my = (k, y = 120) => MARK[k].p.clone().setY(y);
const XANH = 0x2f6ee0, DO = 0xd8352a;
// C02: quân Nguyên tràn vào từ phía Bắc (bộ) và theo đường biển, ngược sông (thủy)
const rNgBo = muiTen([my('bac'), OV(-7000, 160, -9000), TLp.clone().add(V3(1400, 0, 500))], XANH, 110);
const rNgThuy = muiTen([my('bien'), riv(S_END, 0, 70), riv(6000, 0, 60), riv(2500, 0, 60), riv(0, 0, 60), my('vankiep')], XANH, 60);
// C04: thủy quân Trần (Trần Khánh Dư) chặn đánh đoàn thuyền lương ở Vân Đồn — mũi chỉ hướng, ngoài sa bàn
const rVD = muiTen([riv(7900, 0, 80), OV(4000, 130, 4800), my('vandon')], DO, 70);
// C05, C11: quân Nguyên rút — đường bộ (Thoát Hoan) về phía Bắc; đường thủy (Ô Mã Nhi) xuôi sông ra biển
const rRutBo = muiTen([my('vankiep'), OV(-9000, 160, -8000), my('bac')], XANH, 100);
const rRutThuy = muiTen([my('vankiep'), riv(0, 0, 60), riv(3000, 0, 50), riv(6500, 0, 45), riv(7700, 0, 40)], XANH, 55);
// C08: thuyền Trần ra khiêu chiến, giả thua lui về hạ lưu; thuyền Nguyên đuổi theo vào bãi cọc
const rNhu = muiTen([riv(8250, 150, 14), riv(6300, 150, 14)], DO, 9), rNhuLui = muiTen([riv(6250, -150, 14), riv(8350, -150, 14)], DO, 9);
const rNgVao = muiTen([riv(5400, 0, 16), riv(7650, 0, 16)], XANH, 12);
// C09: phục binh từ sông Giá (bờ Tây) và sông Chanh (bờ Đông)
const pp = (P, d, y) => { const p = polyPt(P, d); return V3(p.x, y, p.z); };
const rGia = muiTen([pp(CRG, 1000, 14), pp(CRG, 400, 14), riv(7230, 120, 14)], DO, 9);
const rChanh = muiTen([pp(CRC, 1000, 14), pp(CRC, 350, 14), riv(7960, -60, 14)], DO, 9);
//@@ s30
const SKY = {
  'Sương sông buổi sớm': { top: '#8796a3', hor: '#d6d3c9', low: '#9a978a', ground: '#7a7663', fog: 0.00011, el: 6, az: 115, sun: '#ffe0b8', si: 1.2, hs: '#c8cfd2', hg: '#625b4b', hi: 1.1, cover: 0.35, cc: '#efe9de', cs: '#9fa3a6', exp: 0.98, size: 600, glow: 1.4 },
  'Trời u ám': { top: '#5d6b78', hor: '#a3a69f', low: '#6c6a60', ground: '#5c5a4e', fog: 0.000055, el: 24, az: 160, sun: '#d9dde0', si: 0.9, hs: '#a9b2b8', hg: '#4e4a40', hi: 1.15, cover: 0.78, cc: '#b8bcbd', cs: '#5b6168', exp: 1.0, size: 400, glow: 0.4 },
  'Sáng trong': { top: '#3f78b0', hor: '#c7d8e0', low: '#8d9a8a', ground: '#77765a', fog: 0.00003, el: 32, az: 135, sun: '#fff1d8', si: 2.6, hs: '#bcd3e6', hg: '#5f5a44', hi: 0.9, cover: 0.3, cc: '#ffffff', cs: '#a3b0bd', exp: 0.92, size: 900, glow: 1 },
  'Ngày nhiều mây': { top: '#56789a', hor: '#c3c9c6', low: '#7d8072', ground: '#6f6d55', fog: 0.00004, el: 38, az: 170, sun: '#fff4e4', si: 2.0, hs: '#b9c6cf', hg: '#575343', hi: 1.0, cover: 0.58, cc: '#f2f1ec', cs: '#7f8892', exp: 0.95, size: 800, glow: 0.8 },
  'Chiều nắng ấm': { top: '#4b74a0', hor: '#e2c99a', low: '#8a7b5c', ground: '#80724f', fog: 0.000035, el: 18, az: 230, sun: '#ffd49a', si: 2.4, hs: '#c4c8c4', hg: '#5f5440', hi: 0.8, cover: 0.38, cc: '#fff0d8', cs: '#9a8f86', exp: 0.95, size: 800, glow: 1.4 },
  'Chiều ngả hổ phách': { top: '#4d5f7a', hor: '#d9a76a', low: '#7d6448', ground: '#76603f', fog: 0.00004, el: 12, az: 238, sun: '#ffb86a', si: 2.2, hs: '#b5aa9a', hg: '#5a4a36', hi: 0.75, cover: 0.45, cc: '#f2c58e', cs: '#6d5f5c', exp: 0.95, size: 700, glow: 1.8 },
  'Khói trận': { top: '#4a4540', hor: '#b08a66', low: '#4a3a2e', ground: '#5e4e3c', fog: 0.00006, el: 22, az: 150, sun: '#ffd09e', si: 2.0, hs: '#9f9187', hg: '#3c3229', hi: 0.9, cover: 0.6, cc: '#c8a080', cs: '#4a4240', exp: 1.0, size: 600, glow: 1.2 },
  'Bình minh hồng': { top: '#5a7aa8', hor: '#f0b9a0', low: '#8f7a6a', ground: '#7a6c58', fog: 0.000045, el: 7, az: 112, sun: '#ffc79a', si: 1.9, hs: '#c9c2c8', hg: '#5a5044', hi: 0.9, cover: 0.3, cc: '#ffe1cc', cs: '#9c8a96', exp: 0.95, size: 700, glow: 2.0 },
  'Hoàng hôn vàng lặng': { top: '#456189', hor: '#efc27c', low: '#8a6a45', ground: '#83693f', fog: 0.000035, el: 6, az: 246, sun: '#ffc070', si: 2.1, hs: '#c0b4a2', hg: '#5a4831', hi: 0.8, cover: 0.32, cc: '#ffd8a0', cs: '#8a7068', exp: 0.95, size: 650, glow: 2.0 },
};
const SKYKEYS = [[0, 'Khói trận'], [CV(1, 0), 'Trời u ám'], [CV(2, 0), 'Ngày nhiều mây'], [CV(3, 0), 'Trời u ám'], [CV(4, 0), 'Ngày nhiều mây'], [CV(4, 0.55), 'Khói trận'], [CV(5, 0), 'Trời u ám'],
  [CV(6, 0), 'Sương sông buổi sớm'], [CV(6, 0.3), 'Ngày nhiều mây'], [CV(7, 0), 'Bình minh hồng'], [CV(7, 0.3), 'Sáng trong'], [CV(8, 0), 'Khói trận'], [CV(9, 0.75), 'Chiều ngả hổ phách'], [CV(10, 0), 'Chiều ngả hổ phách'],
  [CV(11, 0), 'Ngày nhiều mây'], [CV(11, 0.3), 'Chiều nắng ấm'], [CV(11, 0.62), 'Hoàng hôn vàng lặng']];
//@@ s31
function applySky(t, forced) {
  let A, B, u;
  if (forced) { A = B = SKY[forced]; u = 0; }
  else {
    let i = 0; while (i < SKYKEYS.length - 1 && t >= SKYKEYS[i + 1][0]) i++;
    A = SKY[SKYKEYS[i][1]];
    if (i > 0 && t - SKYKEYS[i][0] < 7) { B = A; A = SKY[SKYKEYS[i - 1][1]]; u = sstep(0, 7, t - SKYKEYS[i][0]); }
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
  scene.fog.color.copy(U.hor.value); scene.fog.density = lerp(A.fog, B.fog, u);
  renderer.toneMappingExposure = lerp(A.exp, B.exp, u);
  U.light.value = 0.45 + 0.55 * Math.min(1, sun.intensity / 2.2) * 0.8 + hemi.intensity * 0.12;
  U.deep.value.copy(U.hor.value).multiplyScalar(0.25).lerp(new THREE.Color(0x2e3a2c), 0.6);
  U.shallow.value.copy(U.hor.value).multiplyScalar(0.45).lerp(new THREE.Color(0x6a6a4a), 0.55);
}

// ------------------------------------------------------------------ CameraDirector
//@@ s32
let tideNow = 0.9;
//@@ s33

//@@ s34
// góc máy theo 72 shot của kịch bản (thời gian mỗi shot co giãn theo giọng đọc thật)
const fv = (p, y) => V3(p.x, y, p.z);
const TLM = MARK.thanglong.p;
const kloc = (x, y, z) => V3(KHO.x + x * 1.36, KHO.y + y * 1.36, KHO.z + z * 1.36);
const front = (o, d, up, side = 0, ly = 1.6, fov = 36) => (u) => { const p = o.position, y = o.rotation.y, sx = Math.sin(y), cz = Math.cos(y); return [V3(p.x + sx * d + cz * side, p.y + up, p.z + cz * d - sx * side), V3(p.x, p.y + ly * EXAG, p.z), fov]; };
const lichCam = (L, back, up, side, fwd, ly = 2) => (u, t) => { const p = lichAt(L, t), sx = Math.sin(p.yaw), cz = Math.cos(p.yaw), y = hG(p.x, p.z); return [V3(p.x - sx * back + cz * side, y + up, p.z - cz * back - sx * side), V3(p.x + sx * fwd, y + ly, p.z + cz * fwd), 40]; };
const ngCam = (k, side, up, fw0, fw1, fov = 40) => (u) => { const P = NGPOS[k], sx = Math.sin(P.yaw), cz = Math.cos(P.yaw), fw = lerp(fw0, fw1, u); return [V3(P.x + cz * side + sx * fw, tideNow + up, P.z - sx * side + cz * fw), V3(P.x + sx * fw * 0.5, P.y + 2, P.z + cz * fw * 0.5), fov]; };
const CAM = {
  'C01-S01': (u) => [V3(STK_P.x + 3.2 - u * 1.4, STK_P.y + 2.7 - u * 0.3, STK_P.z + 3.6 - u * 1.6), V3(STK_P.x, STK_P.y + 2.4, STK_P.z), 34],
  'C01-S02': fly(V3(STK_P.x + 1.6, STK_P.y + 4.6, STK_P.z + 1.9), V3(STK_P.x - 90, STK_P.y + 170, STK_P.z + 260), V3(STK_P.x, STK_P.y + 3.6, STK_P.z), riv(7600, 0, 0), 36),
  'C01-S03': fly(OV(-2600, 2300, 5600), OV(-1700, 1900, 4800), riv(7300, 0, 0), riv(6900, 0, 0), 46),
  'C01-S04': fly(riv(7000, 700, 140), riv(7400, 700, 110), riv(7300, 0, 0), riv(7600, 0, 0), 42),
  'C01-S05': orbit(V3(0, 0, -400), 9400, 7600, 0.35, -0.2, 45),
  'C01-S06': fly(riv(8350, 0, 46), riv(8100, 0, 30), riv(7400, 0, 2), riv(7300, 0, 2), 42),
  'C02-S01': fly(OV(-1500, 5000, 3500), OV(-3500, 9500, 9500), OV(-1000, 0, 0), OV(-2800, 0, -2200), 48),
  'C02-S02': fly(TLM.clone().add(V3(3200, 2400, 2800)), TLM.clone().add(V3(2200, 1700, 1900)), TLM.clone().setY(150), TLM.clone().setY(60), 42),
  'C02-S03': fly(OV(3000, 10000, 9000), OV(2000, 8000, 7000), OV(-1000, 0, 0), OV(-1500, 0, -500), 48),
  'C02-S04': lichCam(D02.KY[4].L, 4, 7, 30, 6, 2),
  'C02-S05': (u, t) => { const sf = lerp(8550, 3600, ease(sstep(0.3, 1, uC(1, t)))); return [riv(sf + 260, -420, 55), riv(sf + 120, 0, 4), 44]; },
  'C02-S06': orbit(V3(CP.x, CP.y + 2.4, CP.z), 10, 3.2, 0.3, 1.3, 38),
  'C03-S01': fly(TLM.clone().add(V3(4500, 3600, 4300)), TLM.clone().add(V3(3000, 2400, 3000)), TLM.clone().setY(150), TLM.clone().setY(60), 42),
  'C03-S02': (u) => [kloc(9 - u * 1.5, 3.2, 7), kloc(4.5, 0.8, -4), 40],
  'C03-S03': (u, t) => { const p = lichAt(D03.BO[22].L, t), sx = Math.sin(p.yaw), cz = Math.cos(p.yaw), y = hG(p.x, p.z), d = 10 + u * 26; return [V3(p.x + sx * d + cz * 6, y + 5 + u * 7, p.z + cz * d - sx * 6), V3(p.x, y + 1.8, p.z), 40]; },
  'C03-S04': fly(OV(-6000, 10000, 4000), OV(-3000, 9000, 6000), OV(-3000, 0, -1500), OV(1000, 0, 2000), 48),
  'C03-S05': (u) => [kloc(-1 - u * 7, 1.9, -14), kloc(-6, 0.8, -8), 38],
  'C03-S06': fly(riv(4800, 300, 320), riv(7600, 200, 380), riv(6000, 0, 0), OV(900, 0, 6500), 46),
  'C04-S01': fly(OV(6000, 14000, 9000), OV(2600, 5200, 7600), OV(1500, 0, 3000), OV(800, 0, 3700), 48),
  'C04-S02': (u) => { const P = VDPOS[0]; return [V3(P.x - 70 + u * 30, tideNow + 5, P.z + 55), V3(P.x, tideNow + 3, P.z), 40]; },
  'C04-S03': (u) => [kloc(5 + u * 1.2, 1.9, -2.8), kloc(5.8, 0.6, -5.6), 34],
  'C04-S04': front(TKD, 16, 5, 6, 1.7, 36),
  'C04-S05': fly(riv(8200, -500, 70), riv(8400, -480, 60), riv(8350, 0, 0), riv(8450, 0, 0), 42),
  'C04-S06': fly(OV(2600, 5200, 7600), OV(4800, 9500, 9000), OV(800, 0, 3700), OV(1800, 0, 1600), 48),
  'C05-S01': fly(OV(-2500, 9000, 6000), OV(-5000, 9500, 3000), OV(-2000, 0, -1500), OV(-5000, 0, -2500), 48),
  'C05-S02': (u) => { const p = THH.position, a = THH.rotation.y + 0.5 + u * 0.9; return [V3(p.x + Math.sin(a) * 10, p.y + 3.2, p.z + Math.cos(a) * 10), V3(p.x, p.y + 2.5, p.z), 38]; },
  'C05-S03': (u) => { const A = u < 0.5 ? OMN : PTI, B = u < 0.5 ? PTI : OMN, w = sstep(0.35, 0.65, u), p = A.position.clone().lerp(B.position, w), y = THH.rotation.y; return [V3(p.x + Math.sin(y) * 11, p.y + 3, p.z + Math.cos(y) * 11), V3(p.x, p.y + 2.4, p.z), 36]; },
  'C05-S04': (u) => [kloc(7 - u * 0.6, 2.2, -1.8), kloc(5.6, 0.5, -5.6), 34],
  'C05-S05': fly(OV(1500, 11000, 8000), OV(0, 12000, 6000), OV(-1000, 0, -1000), OV(-1500, 0, -1500), 50),
  'C05-S06': fly(riv(2500, 0, 500), riv(6500, 0, 650), riv(4000, 0, 0), riv(8600, 0, 0), 46),
  'C06-S01': orbit(riv(7300, 0, 0), 4000, 3200, -0.5, 0.3, 46),
  'C06-S02': fly(OV(-1100, 300, 2400), OV(-300, 40, 2750), OV(400, 0, 2900), OV(600, 0, 2950), 42),
  'C06-S03': (u) => { const s = lerp(6950, 7250, u), p = rv(s, boC(s, 1) - 28), q = rv(s + 80, boC(s, 1) + 10); return [V3(p.x, tideNow + 1.4, p.z), V3(q.x, tideNow + 1.2, q.z), 44]; },
  'C06-S04': () => [OV(280, 14, 2660), OV(640, -1.5, 2960), 44],
  'C06-S05': fly(OV(650, 7400, 3400), OV(650, 6200, 3300), OV(650, 0, 2950), OV(650, 0, 2950), 40),
  'C06-S06': orbit(V3(PIT.x, PIT.y - 0.5, PIT.z), 20, 9, 0.4, 1.8, 40),
  'C07-S01': orbit(V3(STK_P.x, STK_P.y + 2.3, STK_P.z), 4.8, 0.5, 0, 1.7, 34),
  'C07-S02': fly(V3(PIT.x - 13, PIT.y + 6, PIT.z - 9), V3(PIT.x + 12, PIT.y + 6, PIT.z - 10), V3(PIT.x - 3, PIT.y - 1.4, PIT.z), V3(PIT.x + 3, PIT.y - 1.4, PIT.z), 40),
  'C07-S03': fly(OV(2700, 1900, 5500), OV(2400, 1500, 4700), OV(2100, 0, 2600), OV(2100, 0, 2500), 46),
  'C07-S04': fly(OV(800, 2400, 5600), OV(200, 2200, 5200), OV(-2000, 0, 1000), OV(-4000, 0, 500), 48),
  'C07-S05': (u) => [V3(PIT.x + 4 - u, PIT.y + 2.2, PIT.z + 5 - u), V3(PIT.x - 1, PIT.y - 1.3, PIT.z - 1), 36],
  'C07-S06': fly(V3(PIT.x + 10, PIT.y + 22, PIT.z + 28), V3(PIT.x - 500, 900, PIT.z + 1500), V3(PIT.x, PIT.y, PIT.z), riv(7600, 0, 0), 44),
  'C08-S01': fly(riv(6950, -150, 28), riv(7100, -150, 22), riv(7700, 0, 2), riv(7750, 0, 2), 42),
  'C08-S02': (u) => { const p = QT.position, y = QT.rotation.y, d = 14 - u * 6; return [V3(p.x + Math.sin(y) * d + Math.cos(y) * 3, p.y + 3.4, p.z + Math.cos(y) * d - Math.sin(y) * 3), V3(p.x, p.y + 2.6, p.z), 36]; },
  'C08-S03': (u) => [V3(CP.x + u * 3 - 1.5, CP.y + 4, CP.z + 12), V3(CP.x, CP.y + 2.2, CP.z + 1), 38],
  'C08-S04': (u) => { const p = OMN.position, a = OMN.rotation.y + 0.4 + u * 1.0; return [V3(p.x + Math.sin(a) * 42, p.y + 13, p.z + Math.cos(a) * 42), V3(p.x, p.y + 5, p.z), 40]; },
  'C08-S05': (u, t) => { const sf = SF_C08(t); return [riv(sf + 300, 650, 380), riv(sf + 180, 0, 0), 46]; },
  'C08-S06': () => { const p = rv(7640, -40), q = rv(7700, -60); return [V3(p.x, tideNow + 2.4, p.z), V3(q.x, tideNow + 0.2, q.z), 40]; },
  'C09-S01': orbit(riv(7600, 0, 0), 950, 520, -0.6, 0.2, 46),
  'C09-S02': ngCam(2, 75, 4, -40, 40, 44),
  'C09-S03': (u) => { const p = rv(7290, lerp(-250, 250, u)), q = rv(7420, lerp(-200, 200, u)); return [V3(p.x, 26, p.z), V3(q.x, 3, q.z), 42]; },
  'C09-S04': () => { const S = STUCK[10], p = rv(S.s + 70, NGF[10].off + 90), q = rv(S.s, NGF[10].off); return [V3(p.x, 9, p.z), V3(q.x, 0, q.z), 40]; },
  'C09-S05': ngCam(3, 20, 1.2, 10, 18, 38),
  'C09-S06': (u) => { const c = riv(7600, 0, 0); return [V3(c.x - 300 - u * 900, 120 + u * 900, c.z - 200 - u * 700), c, 46]; },
  'C10-S01': fly(riv(7300, -480, 60), riv(7700, -480, 50), riv(7500, 0, 0), riv(7700, 0, 0), 42),
  'C10-S02': (u) => { const O = OARS[0]; return [V3(O.x + 12 - u * 3, tideNow + 5, O.z + 10), V3(O.x, tideNow, O.z), 38]; },
  'C10-S03': (u) => { const p = OMN_B.position, y = OMN_B.rotation.y, sx = Math.sin(y), cz = Math.cos(y), f = -4 + u * 8; return [V3(p.x + cz * 12 + sx * f, p.y + 4, p.z - sx * 12 + cz * f), V3(p.x, p.y + 2.2, p.z), 38]; },
  'C10-S04': fly(riv(7900, 420, 140), riv(7500, 450, 120), riv(7650, 0, 0), riv(7450, 0, 0), 44),
  'C10-S05': fly(riv(7600, 300, 600), OV(-1000, 12000, 9000), riv(7600, 0, 0), OV(-2000, 0, -1000), 48),
  'C10-S06': fly(OV(-1000, 6000, 3000), OV(-2500, 8000, 2500), OV(-2000, 0, -2000), OV(-3000, 0, -6500), 48),
  'C11-S01': fly(OV(0, 12000, 10000), OV(-2000, 13000, 8000), OV(-1500, 0, -1500), OV(-2500, 0, -2500), 50),
  'C11-S02': lichCam(D11.BO[30].L, -40, 5, 60, 20, 2.2),
  'C11-S03': fly(OV(-4000, 5000, 8000), OV(-3000, 4200, 6500), OV(0, 0, 1500), OV(300, 0, 2000), 46),
  'C11-S04': (u) => { const d = DAN[4], y = hG(d.x, d.z); return [V3(d.x + 16 - u * 4, y + 5, d.z + 14), V3(d.x, y + 1.6, d.z), 40]; },
  'C11-S05': fly(riv(6200, 500, 260), riv(7200, 500, 220), riv(6800, 0, 0), riv(7700, 0, 0), 44),
  'C11-S06': (u) => { const p = QT.position.clone().lerp(VUA2.position, 0.5), y = QT.rotation.y + lerp(-0.5, 0.4, u); return [V3(p.x + Math.sin(y) * 16, p.y + 4, p.z + Math.cos(y) * 16), V3(p.x, p.y + 2.4, p.z), 36]; },
  'C12-S01': orbit(V3(0, 0, -600), 9600, 7900, -0.3, 0.2, 46),
  'C12-S02': (u) => [V3(STK_P.x - 2.4 + u * 2.6, STK_P.y + 2.8, STK_P.z + 3), V3(STK_P.x, STK_P.y + 2.2, STK_P.z), 34],
  'C12-S03': fly(V3(PIT.x - 60, 30, PIT.z + 60), V3(PIT.x - 20, 18, PIT.z + 40), V3(PIT.x, PIT.y, PIT.z), V3(STK_P.x, STK_P.y + 2, STK_P.z), 42),
  'C12-S04': () => [riv(7900, 420, 90), riv(7400, 0, 0), 44],
  'C12-S05': fly(riv(7800, 300, 300), riv(7000, 600, 1400), riv(7500, 0, 0), riv(6500, 0, 0), 46),
  'C12-S06': orbit(V3(0, 0, -300), 10400, 8500, 0.2, -0.15, 45),
};
// góc máy bổ sung cho kịch bản V2 (cận cảnh giao chiến, thuyền nhử, Vân Đồn, chuẩn bị cọc)
const bankCam = (i, back, up, side, fov = 38) => (u, t) => { const b = BANK[i], tg = ngGan(b.x, b.z) || rv(b.s, 0), y = hG(b.x, b.z), a = Math.atan2(tg.x - b.x, tg.z - b.z), sx = Math.sin(a), cz = Math.cos(a), sd = side + u * 1.5;
  return [V3(b.x - sx * back + cz * sd, y + up, b.z - cz * back - sx * sd), V3(b.x + sx * 40, y + 2, b.z + cz * 40), fov]; };
const lureCam = (k, back, up, side, fov = 40) => (u, t) => { const L = LURE[k], sv = lureS(L, t), p = rv(sv, L.off), q = rv(sv - 60, L.off); const a = Math.atan2(q.x - p.x, q.z - p.z), sx = Math.sin(a), cz = Math.cos(a);
  return [V3(p.x - sx * back + cz * side, tideNow + up, p.z - cz * back - sx * side), V3(p.x + sx * 30, tideNow + 2, p.z + cz * 30), fov]; };
const vdCam = (k, d, up, a0, a1, fov = 40) => (u) => { const P = VDPOS[k], a = lerp(a0, a1, u); return [V3(P.x + Math.sin(a) * d, tideNow + up, P.z + Math.cos(a) * d), V3(P.x, tideNow + 3, P.z), fov]; };
const workCam = (k, d, up, a0, a1, fov = 38) => (u) => { const w = WORK[k], y = Math.max(hG(w.x, w.z), tideNow), a = w.yaw + lerp(a0, a1, u); return [V3(w.x + Math.sin(a) * d, y + up, w.z + Math.cos(a) * d), V3(w.x, y + 1.6, w.z), fov]; };
const ngShipCam = (k, d, up, a0, a1, fov = 40) => (u) => { const P = NGPOS[k], a = P.yaw + lerp(a0, a1, u); return [V3(P.x + Math.sin(a) * d, tideNow + up, P.z + Math.cos(a) * d), V3(P.x, P.y + 4, P.z), fov]; };
const fixed = (p0, p1, l0, l1, fov) => fly(p0, p1, l0, l1, fov);
// V2.1: góc máy cảnh phụ — xưởng hậu cần (khung xưởng XB), hỗn chiến tốp nhỏ, đoàn sơ tán
const xCam = (al, inl, d, up, a0, a1, fov = 38, ly = 1.6) => (u) => { const p = XP(al, inl), y = Math.max(hG(p.x, p.z), tideNow), a = lerp(a0, a1, u), dx = -XB.nx * Math.cos(a) + XB.ax * Math.sin(a), dz = -XB.nz * Math.cos(a) + XB.az * Math.sin(a);
  return [V3(p.x + dx * d, y + up, p.z + dz * d), V3(p.x, y + ly * EXAG, p.z), fov]; };
const meleeCam = (d, up, al0, al1, side = 1, fov = 40) => (u) => { const c = MELEE_C(), ax = Math.sin(c.yaw), az = Math.cos(c.yaw), nx = az * side, nz = -ax * side, a = lerp(al0, al1, u), y = hG(c.x, c.z);
  return [V3(c.x + ax * a + nx * d, y + up, c.z + az * a + nz * d), V3(c.x + ax * a * 0.6, y + 1.8, c.z + az * a * 0.6), fov]; };
const evacCam = (d0, d1, side, up, fov = 40) => (u) => { const dd = lerp(d0, d1, u), p = roadPt(dd, 0), q = roadPt(dd, side), y = hG(p.x, p.z);
  return [V3(q.x, y + up, q.z), V3(p.x, y + 1.6, p.z), fov]; };
// V2.1b: góc máy cho các cảnh còn trống/sát mạn
// đoàn thuyền Nguyên nhìn từ xa phía trước (ống tele: cánh buồm hiện ở xa)
const fleetCam = (ahead, up, side, fov = 28) => (u) => { let x = 0, z = 0, n = 0; for (const P of NGPOS) if (P.vis) { x += P.x; z += P.z; n++; } if (!n) { const c = rv(5600, 0); x = c.x; z = c.z; n = 1; } else { x /= n; z /= n; }
  const yw = NGPOS[0].yaw, sx = Math.sin(yw), cz = Math.cos(yw), a = ahead - u * 60; return [V3(x + sx * a + cz * side, tideNow + up, z + cz * a - sx * side), V3(x, tideNow + 9, z), fov]; };
// cọc dưới mặt nước lúc triều lên: chọn cọc gần giữa dòng quanh s = 7640
const STK_SEE = (() => { const c = rv(7640, -40); let b = STAKES[0], bd = 1e18; for (const k of STAKES) { const d = (k[0] - c.x) ** 2 + (k[1] - c.z) ** 2; if (d < bd) { bd = d; b = k; } } return V3(b[0], 0, b[1]); })();
const stakeCam = (u) => { const a = 0.6 + u * 0.4; return [V3(STK_SEE.x + Math.sin(a) * 26, tideNow + 3.2, STK_SEE.z + Math.cos(a) * 26), V3(STK_SEE.x, tideNow - 0.3, STK_SEE.z), 40]; };
// lá cờ Đại Việt cắm trên đất cao bờ sông cạnh bãi cọc, sau chiến thắng (C11-S05)
const FLAG_V = (() => { const s = 7560, c = rv(s, 0); for (let k = 16; k <= 520; k += 8) for (const lat of [1, -1]) { const q = rv(s, lat * (boC(s, lat) + k)); if (hG(q.x, q.z) > 2.2 && hG(q.x + 8, q.z) > 2 && hG(q.x - 8, q.z) > 2 && hG(q.x, q.z + 8) > 2 && hG(q.x, q.z - 8) > 2) return { x: q.x, z: q.z, y: hG(q.x, q.z), a: Math.atan2(c.x - q.x, c.z - q.z) }; }
  const q = rv(s, 320); return { x: q.x, z: q.z, y: hG(q.x, q.z), a: 0 }; })();
const FLAG_H = 6.5 * EXAG;
const flagVPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * EXAG, 0.08 * EXAG, FLAG_H, 6).translate(0, FLAG_H / 2, 0), propMat); flagVPole.position.set(FLAG_V.x, FLAG_V.y - 0.2, FLAG_V.z); scene.add(flagVPole);
const flagV = new THREE.InstancedMesh(poleFlagGeo, coMat, 1); flagV.frustumCulled = false; dummy.position.set(FLAG_V.x, FLAG_V.y + FLAG_H - 0.1, FLAG_V.z); dummy.rotation.set(0, FLAG_V.a + Math.PI / 2 + 0.5, 0); dummy.scale.setScalar(2.6 * EXAG); dummy.updateMatrix(); flagV.setMatrixAt(0, dummy.matrix); scene.add(flagV);
function coViet(t) { const on = t >= CT(9, 0.4); flagV.visible = flagVPole.visible = on; U.analysis.value = appMode !== 'explore' && shIn('C08-S07') ? 1 : 0; }   // C08-S07: nước trong hơn để thấy bóng cọc dưới mặt nước (minh hoạ)
const flagCam = (back, up0, up1, side, fov = 44) => (u) => { const F = FLAG_V, sx = Math.sin(F.a), cz = Math.cos(F.a), h = lerp(up0, up1, ease(u)), sd = side - u * 3;
  return [V3(F.x - sx * back + cz * sd, F.y + h, F.z - cz * back - sx * sd), V3(F.x + sx * 90, F.y + FLAG_H * 0.55, F.z + cz * 90), fov]; };
// kịch bản V2: mỗi góc máy = [phần bắt đầu (0..1 trong góc), góc máy, chặng thế giới, u0, u1?]
// không có u1: thế giới chạy đúng nhịp thời gian thật từ CT(chặng, u0); có u1: tua nhanh/chậm từ u0 tới u1 trong phần đó
const V2MAP = {
  'C01-S01': [[0, 'C09-S01', 8, 0.6]], 'C01-S02': [[0, ngShipCam(9, 55, 3, -0.9, -0.5, 42), 8, 0.62]], 'C01-S03': [[0, bankCam(4, 6, 2.6, 2.2), 8, 0.55]],
  'C01-S04': [[0, 'C08-S02', 8, 0.5]], 'C01-S05': [[0, 'C09-S06', 8, 0.7]],
  'C02-S01': [[0, 'C02-S01', 1, 0.02]], 'C02-S02': [[0, 'C02-S04', 1, 0.3]], 'C02-S03': [[0, 'C10-S06', 1, 0.1]], 'C02-S04': [[0, 'C02-S03', 1, 0.2]],
  'C02-S05': [[0, 'C02-S05', 1, 0.55], [0.6, lichCam(D02.KY[1].L, 10, 4, 7, 4, 2.4), 1, 0.45]],
  'C03-S01': [[0, lichCam(D02.BO[22].L, -30, 9, 26, 12, 2), 1, 0.62], [0.55, 'C02-S05', 1, 0.75]], 'C03-S02': [[0, 'C04-S02', 3, 0.08]],
  'C03-S03': [[0, 'C08-S03', 7, 0.18]], 'C03-S04': [[0, (u) => { const p = VUA2.position; return [V3(p.x - 3.5, p.y + 3.2, p.z + 5), V3(p.x, p.y + 2.5, p.z), 34]; }, 7, 0.2], [0.45, 'C08-S02', 7, 0.25]],
  'C03-S05': [[0, lichCam(D03.BO[45].L, 34, 16, 24, 10, 2), 2, 0.6], [0.26, xCam(FORGE_P[0] + 1, FORGE_P[1], 11, 4.5, -0.5, -0.2, 36), 2, 0.64], [0.5, xCam(BOATB.al, BOATB.inl, 18, 7, 0.35, 0.1, 38), 2, 0.66], [0.75, xCam(PILE[0], -6, 28, 7, 2.75, 3.1, 40), 2, 0.7]],
  'C04-S01': [[0, meleeCam(34, 11, -6, 0, 1, 42), 3, 0.03], [0.55, meleeCam(22, 6, 4, 12, -1, 40), 3, 0.06]], 'C04-S02': [[0, evacCam(935, 895, 30, 11, 42), 3, 0.1]], 'C04-S03': [[0, 'C03-S01', 2, 0.1]], 'C04-S04': [[0, 'C05-S02', 4, 0.55]],
  'C04-S05': [[0, meleeCam(16, 4, -3, 3, 1, 38), 3, 0.08], [0.3, lichCam(D11T.BO[10].L, 30, 10, 22, 10, 2), 10, 0.3], [0.55, 'C04-S01', 3, 0.0, 0.08]],
  'C05-S01': [[0, 'C04-S06', 3, 0.3, 0.36]], 'C05-S02': [[0, front(TKD, 14, 4, 5, 1.7, 36), 3, 0.12]], 'C05-S03': [[0, front(TKD, -5.5, 1.5, 1.6, 1.5, 34), 3, 0.2], [0.5, 'C04-S02', 3, 0.26]],
  'C05-S04': [[0, vdCam(2, 60, 6, 0.6, 1.1), 3, 0.3]], 'C05-S05': [[0, vdCam(4, 90, 10, 2.2, 2.6, 44), 3, 0.42]], 'C05-S06': [[0, front(TKD, 11, 3.5, -4, 1.6, 40), 3, 0.48], [0.5, vdCam(1, 40, 4, -0.4, 0.2), 3, 0.56]],
  'C05-S07': [[0, 'C04-S05', 3, 0.72], [0.6, 'C05-S04', 4, 0.5]],
  'C06-S01': [[0, 'C05-S04', 4, 0.45], [0.5, 'C05-S03', 4, 0.4]], 'C06-S02': [[0, 'C05-S01', 4, 0.6]], 'C06-S03': [[0, 'C05-S02', 4, 0.3], [0.5, 'C08-S04', 7, 0.08]],
  'C06-S04': [[0, 'C11-S06', 12, 0.1], [0.45, 'C06-S01', 5, 0.05]],
  'C07-S01': [[0, 'C06-S01', 12, 0.2]], 'C07-S02': [[0, 'C11-S06', 12, 0.25]], 'C07-S03': [[0, xCam(-32, 14, 20, 6, -0.6, -0.3, 40), 12, 0.3], [0.5, xCam(-24, 32, 26, 9, 0.2, 0.45, 40), 12, 0.4]],
  'C07-S04': [[0, xCam(HEW[1][0], HEW[1][1], 5.5, 2.6, 0.5, 0.75, 34, 0.6), 12, 0.45]], 'C07-S05': [[0, xCam(BOATB.al, BOATB.inl, 14, 5, -0.3, -0.05, 38), 12, 0.5], [0.5, xCam(FORGE_P[0] + 1, FORGE_P[1], 9, 3.8, 0.3, 0.55, 36), 12, 0.55]],
  'C07-S06': [[0, fleetCam(1300, 7, 160, 24), 7, 0.02]],
  'C08-S01': [[0, 'C08-S05', 7, 0.06]], 'C08-S02': [[0, 'C08-S04', 7, 0.18]], 'C08-S03': [[0, ngShipCam(5, 50, 9, 1.1, 1.45, 40), 7, 0.24]], 'C08-S04': [[0, lureCam(0, 60, 16, 30, 44), 7, 0.36]],
  'C08-S05': [[0, lureCam(1, 14, 3.2, 4, 38), 7, 0.44]], 'C08-S06': [[0, lureCam(2, 90, 24, -60, 46), 7, 0.56]], 'C08-S07': [[0, stakeCam, 8, 0.1, 0.16]],
  'C09-S01': [[0, 'C08-S06', 8, 0.08, 0.24]], 'C09-S02': [[0, ngCam(3, 44, 9, 0, 30, 42), 8, 0.24]], 'C09-S03': [[0, 'C09-S01', 8, 0.28]], 'C09-S04': [[0, 'C08-S02', 8, 0.33]],
  'C09-S05': [[0, 'C09-S03', 8, 0.44]], 'C09-S06': [[0, 'C09-S02', 8, 0.58]], 'C09-S07': [[0, bankCam(10, 5, 2.4, -2), 8, 0.6]], 'C09-S08': [[0, 'C09-S04', 8, 0.64]], 'C09-S09': [[0, 'C09-S06', 8, 0.68]],
  'C10-S01': [[0, 'C09-S01', 8, 0.74]], 'C10-S02': [[0, bankCam(44, 7, 2.6, 3), 8, 0.72]], 'C10-S03': [[0, 'C08-S04', 8, 0.62]], 'C10-S04': [[0, 'C09-S03', 8, 0.76]],
  'C10-S05': [[0, front(VUA2, 12, 4, 4, 1.6, 36), 8, 0.6]], 'C10-S06': [[0, 'C08-S02', 8, 0.7]], 'C10-S07': [[0, ngShipCam(9, 45, 4, 0.4, 0.9, 42), 8, 0.85]],
  'C10-S08': [[0, bankCam(2, 4, 2.2, 1.5, 34), 8, 0.8], [0.35, 'C08-S02', 8, 0.78], [0.7, 'C09-S04', 8, 0.88]], 'C10-S09': [[0, 'C09-S06', 8, 0.88]],
  'C11-S01': [[0, 'C10-S01', 9, 0.1]], 'C11-S02': [[0, 'C10-S03', 9, 0.5]], 'C11-S03': [[0, (u) => { const O = OARS[0]; return [V3(O.x + 34 - u * 6, tideNow + 11, O.z + 26), V3(O.x, tideNow + 1, O.z), 42]; }, 9, 0.3], [0.5, 'C10-S04', 9, 0.65]], 'C11-S04': [[0, 'C11-S02', 10, 0.2]],
  'C11-S05': [[0, flagCam(20, 3.2, 5, 7, 46), 9, 0.8], [0.5, flagCam(26, 6, 24, 8, 50), 11, 0.1]],
  'C12-S01': [[0, 'C11-S04', 10, 0.6]], 'C12-S02': [[0, 'C11-S05', 11, 0.2], [0.5, 'C03-S01', 11, 0.5]], 'C12-S03': [[0, 'C11-S06', 10, 0.84]], 'C12-S04': [[0, 'C12-S01', 11, 0.3]],
  'C12-S05': [[0, 'C11-S06', 12, 0.7], [0.3, 'C12-S06', 11, 0.6]],
};
function v2At(t) {
  const sh = shotAt(t), P = V2MAP[sh.id];
  if (!P) return { wt: t, fn: null, u: 0, key: sh.id };
  const d = Math.max(0.01, sh.t1 - sh.t0), u = clamp((t - sh.t0) / d, 0, 1); let k = 0;
  while (k < P.length - 1 && u >= P[k + 1][0]) k++;
  const p = P[k], f0 = p[0], f1 = k + 1 < P.length ? P[k + 1][0] : 1, uu = clamp((u - f0) / (f1 - f0), 0, 1);
  const wt = p[4] != null ? CT(p[2], lerp(p[3], p[4], uu)) : CT(p[2], p[3]) + (t - (sh.t0 + f0 * d));
  return { wt, fn: typeof p[1] === 'string' ? CAM[p[1]] : p[1], u: uu, key: sh.id + ':' + k };
}
//@@ s35
function sceneAt(t) { for (const s of STORY.scenes) if (t >= s.t0 && t < s.t1) return s; return STORY.scenes[STORY.scenes.length - 1]; }
//@@ s36
const LABEL_SHOTS = { 'C01-S05': ['river'], 'C02-S01': ['far'], 'C02-S03': ['bac'], 'C02-S04': ['far'], 'C03-S01': ['far'], 'C04-S03': ['thanglong'], 'C04-S05': ['vandon'],
  'C05-S01': ['vandon'], 'C06-S02': ['far', 'vankiep'], 'C06-S04': ['river'], 'C07-S01': ['river', 'trangkenh'], 'C08-S01': ['river'], 'C09-S03': ['river'], 'C09-S09': ['river'],
  'C10-S09': ['river'], 'C11-S05': ['river'], 'C12-S02': ['thanglong'], 'C12-S04': ['river'] };
const SH = Object.fromEntries(STORY.scenes.flatMap((s) => s.shots.map((h) => [h.id, h])));
const shT = (id, a = 0.6, d = 6) => [SH[id].t0 + a, SH[id].t0 + a + d];
const chT = (i) => [CV(i, 0) + 0.5, CV(i, 0) + 5.5];
const CHC = (i, sub = '') => [...chT(i), 'Chương ' + (i + 1), STORY.scenes[i].title, sub];
const CARDS = [
  [0.3, 4.2, '', 'Ngày 9 tháng 4 năm 1288', ''],
  [SH['C01-S05'].t0 + 3.2, SH['C01-S05'].t1 + 0.2, 'Học Lịch Sử', 'BẠCH ĐẰNG – 1288', 'Trận quyết chiến giữ non sông'],
  CHC(1),
  [...shT('C02-S03', 1, 6.5), 'Năm 1279', 'Nhà Nguyên diệt Nam Tống', 'Hốt Tất Liệt thống nhất Trung Quốc'],
  [...shT('C02-S04', 7, 7), '1258 · 1285', 'Hai lần Đại Việt đánh bại quân Mông – Nguyên', ''],
  CHC(2, 'Cuối năm 1287 – đầu năm 1288'),
  CHC(3), CHC(4, 'Trận Vân Đồn diễn ra ở vùng biển Vân Đồn: phim minh họa ở cửa sông, ngoài phạm vi sa bàn'), CHC(5),
  [...shT('C06-S04', 12, 7), 'Năm 938', 'Ngô Quyền đánh bại quân Nam Hán trên sông Bạch Đằng', ''],
  CHC(6, 'Trận địa cọc trên sa bàn là phục dựng giả định'),
  [...chT(7), 'Chương 8 · ' + STORY.scenes[7].title, 'Ngày 8 tháng 3 năm Mậu Tý', 'Tức ngày 9 tháng 4 năm 1288'],
  CHC(8), CHC(9), CHC(10, 'Số thuyền, quân trên sa bàn là minh họa, không phải số liệu lịch sử'), CHC(11),
  [...shT('C12-S04', 1, 21), 'Ba lần trên sông Bạch Đằng', '938 · 981 · 1288', ''],
  [STORY.duration - 10, STORY.duration, 'HỌC LỊCH SỬ', 'Dân ta phải biết sử ta', 'Bạch Đằng 1288 · tái dựng mô phỏng — cần đối chiếu tư liệu'],
];
//@@ s37

//@@ s38
const ANCH = [
  ['BaiCoc', 'Bãi cọc (giả định)', 690 - OX, 2990 - OZ, 'Bãi cọc trên sa bàn là giả định để minh họa: lưới cọc nghiêng chĩa về thượng lưu, đỉnh cọc thấp hơn mặt nước trung bình. Hình dạng, phạm vi bãi cọc năm 1288 chưa được xác định chắc chắn.', true],
  ['SoChiHuy', 'Gò chỉ huy (minh họa)', CP.x, CP.z, 'Nơi Hưng Đạo Vương và hai vua Trần đứng chỉ huy trên sa bàn là minh họa; sử không ghi rõ vị trí này.', false],
  ['HoKhaiQuat', 'Hố khai quật mô phỏng', PIT.x, PIT.z, 'Hố khai quật, thước và chiếc cọc dựng bên cạnh là mô hình số minh họa, không phải hiện vật thật.', false],
  ['QuangYen', 'Bãi cọc Quảng Yên (gần đúng)', 2150 - OX, 2520 - OZ, 'Các bãi cọc Yên Giang, Đồng Vạn Muối, Đồng Má Ngựa (thị xã Quảng Yên, Quảng Ninh) đã được phát hiện và nghiên cứu. Nhãn đặt ở vị trí gần đúng, chưa theo tọa độ khai quật.', false],
  ['KhoLuong', 'Làng, kho lương (minh họa)', KHO.x, KHO.z, 'Kho lương, xe vận chuyển minh họa vai trò hậu cần; không mô phỏng chính xác từng làng.', false],
  ['TapKet', 'Nơi đoàn thuyền Nguyên tập kết (minh họa)', rv(2350, 0).x, rv(2350, 0).z, 'Đoạn sông thượng lưu dùng để minh họa đạo thủy quân Nguyên tập kết trước khi rút; vị trí thật không được ghi chép đầy đủ.', false],
];
//@@ s39
function addLabel(text, x, z, cls, opts = {}) {
  const el = document.createElement('div'); el.className = 'lbl ' + (cls || '');
  const b = document.createElement('b'); b.textContent = text; const i = document.createElement('i'); el.append(b, i); $('labels').appendChild(el);
  const L = { el, b, x, z, cls, grp: opts.grp || 'anc', maxDist: opts.maxDist || Infinity, yFn: opts.yFn || null, show: opts.show || null };
  if (opts.onClick) b.addEventListener('click', (e) => { e.stopPropagation(); if (!dragging) opts.onClick(); });
  if (opts.drag) b.addEventListener('pointerdown', (e) => { if (uiMode === 'drag' && canWrite !== false) { e.preventDefault(); e.stopPropagation(); startDrag(opts.drag, e); } });
  labels.push(L); return L;
}
for (const [name, text, x, z, desc, big] of ANCH) {
  const A = { name, text, x0: x, z0: z, x, z, desc, big };
  A.label = addLabel(text, x, z, big ? 'big' : '', { grp: 'key', maxDist: big ? Infinity : 7000, onClick: () => { showCard(name); flyTo(A.x, A.z, 700); }, drag: { kind: 'anchor', name } });
  anchors.set(name, A);
}
for (const [t, p] of [['Sông Bạch Đằng', rv(8150, 0)], ['Sông Đá Bạc (thượng lưu)', rv(3800, 0)], ['Sông Giá', polyPt(CRG, 1500)], ['Sông Chanh', polyPt(CRC, 950)]]) addLabel(t, p.x, p.z, 'river', { grp: 'river', yFn: () => tideNow + 4 });
for (const k in MARK) addLabel(MARK[k].t, MARK[k].p.x, MARK[k].p.z, '', { grp: k, yFn: () => MARK[k].top.y, show: () => appMode === 'explore' || ['C02', 'C03', 'C04', 'C05', 'C06', 'C12'].includes(SC[sceneIdx(T)].id) });
// pin tướng: quân Trần đỏ, quân Nguyên xanh lam. Mẫu tạm: hai vua, Trần Khánh Dư dùng mẫu tướng Trần; Thoát Hoan, Ô Mã Nhi, Phàn Tiếp dùng mẫu võ quan Nguyên
const pv = (G) => () => (G.visible ? G.position : null);
const HERO_PINS = [
  ['Hưng Đạo Vương Trần Quốc Tuấn', 'ly', pv(QT), 2.6], ['Thượng hoàng Trần Thánh Tông', 'ly', pv(VUA1), 2.6], ['Vua Trần Nhân Tông', 'ly', pv(VUA2), 2.6], ['Nhân Huệ vương Trần Khánh Dư', 'ly', pv(TKD), 2.6],
  ['Thoát Hoan', 'ng', pv(THH), 2.8], ['Ô Mã Nhi', 'ng', pv(OMN), 2.6], ['Phàn Tiếp', 'ng', pv(PTI), 2.6], ['Ô Mã Nhi (bị bắt)', 'ng', pv(OMN_B), 2.6], ['Phàn Tiếp (bị bắt)', 'ng', pv(PTI_B), 2.6],
];
for (const [text, side, get, dy] of HERO_PINS) { const L = addLabel(text, 0, 0, 'hero ' + side, { grp: 'hero', maxDist: 900 }); L.dyn = get; L.dy = dy; }
{ const st = document.createElement('style'); st.textContent = `.lbl.big b{border-color:#7fa8f0;background:rgba(24,52,120,.9);color:#eef4ff}.lbl.big i{background:linear-gradient(#7fa8f0,transparent)}
.lbl.hero.ly b{border-color:#ffd27a;background:rgba(196,28,22,.93);color:#fff3cf}.lbl.hero.ly i{background:linear-gradient(#ff8a70,transparent)}
.lbl.hero.ng b{border-color:#a9c6ff;background:rgba(30,66,156,.93);color:#eef4ff}.lbl.hero.ng i{background:linear-gradient(#a9c6ff,transparent)}`; document.head.appendChild(st); }
//@@ s40
const FAR_GRP = new Set(Object.keys(MARK));
function updateLabels() {
  const filmAuto = appMode === 'film' && !userCam && !povOn;
  const w = innerWidth, h = innerHeight, showA = $('ly-lbl').checked, showP = $('ly-pin').checked;
  for (const L of labels) {
    let on = L.cls === 'pin' || L.cls === 'pin done' ? showP : showA;
    if (on && L.show && !L.show()) on = false;
    if (on && L.dyn) { const p = L.dyn(); if (!p) on = false; else { L.x = p.x; L.z = p.z; L.hy = p.y + (typeof L.dy === 'function' ? L.dy() : L.dy) * EXAG * 0.62; } }
    if (on && filmAuto && L.grp !== 'pin' && L.grp !== 'hero') { const g = LABEL_SHOTS[lastShot] || []; on = g.includes(L.grp) || (g.includes('far') && FAR_GRP.has(L.grp)) || (L.grp === 'key' && g.includes('key')); }
    if (on) {
      const y = L.dyn ? L.hy : L.yFn ? L.yFn() : Math.max(hG(L.x, L.z), tideNow) + 2;
      v3.set(L.x, y, L.z);
      if (v3.distanceTo(camera.position) > (camera.position.y < 80 && L.grp !== 'pin' ? Math.min(L.maxDist, 1600) : L.maxDist)) on = false;
      v3.project(camera);
      if (v3.z > 1 || Math.abs(v3.x) > 1.1 || Math.abs(v3.y) > 1.1) on = false;
      if (on) { L.el.style.left = ((v3.x + 1) / 2) * w + 'px'; L.el.style.top = ((1 - v3.y) / 2) * h - 2 + 'px'; }
    }
    L.el.style.display = on ? '' : 'none';
  }
}
//@@ s41
const VIEWS = { all: [0, 0, 13000, 180, 38], coc: [690 - OX, 2990 - OZ, 1500, 200, 28], chihuy: [CP.x, CP.z, 70, 110, 24], khaiquat: [PIT.x, PIT.z, 90, 200, 30], cuasong: [rv(8300, 0).x, rv(8300, 0).z, 2200, 200, 30] };
//@@ s42
function drawMinimap() {
  if ($('minimap').hidden || getComputedStyle($('minimap')).display === 'none') return;
  const w = 300, iw = mmImg.width, ih = mmImg.height, s0 = ((HALF - R) / (2 * HALF)), s1 = (2 * R) / (2 * HALF);
  mmx.clearRect(0, 0, w, w); mmx.save(); mmx.beginPath(); mmx.arc(w / 2, w / 2, w / 2 - 1, 0, 7); mmx.clip();
  mmx.drawImage(mmImg, s0 * iw, s0 * ih, s1 * iw, s1 * ih, 0, 0, w, w);
  { const [ax, ay] = mmPx(-300, 2740), [bx, by] = mmPx(1700, 3240); mmx.strokeStyle = 'rgba(120,80,40,.9)'; mmx.setLineDash([3, 3]); mmx.lineWidth = 1.5; mmx.strokeRect(ax, ay, bx - ax, by - ay); mmx.setLineDash([]); }
  for (const A of anchors.values()) { const [px, py] = mmPx(A.x, A.z); mmx.fillStyle = A.big ? '#8a5a2a' : 'rgba(226,183,104,.9)'; mmx.fillRect(px - 2.5, py - 2.5, 5, 5); }
  for (const P of pins.values()) { const [px, py] = mmPx(P.x, P.z); mmx.fillStyle = '#d8705a'; mmx.beginPath(); mmx.arc(px, py, 3.5, 0, 7); mmx.fill(); }
  for (const P of [...NGPOS, ...VDPOS]) if (P.vis) { const [px, py] = mmPx(P.x, P.z); mmx.fillStyle = '#3f74e0'; mmx.fillRect(px - 2, py - 2, 4, 4); }
  for (const b of boats) if (b.vis) { const [px, py] = mmPx(b.x, b.z); mmx.fillStyle = '#e0402e'; mmx.fillRect(px - 1.5, py - 1.5, 3, 3); }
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
  if (W.on) { placeAvatarAt(x, z); return; }
  flyTo(x, z, clamp(camera.position.distanceTo(controls.target), 300, 6000));
});
$('mmLeg').textContent = 'Bấm để bay tới · khung nâu đứt: bãi cọc (giả định) · ô xanh lam: thuyền quân Nguyên · chấm đỏ: thuyền quân Trần';
//@@ s43
function renderList() {
  $('n-pins').textContent = pins.size; $('n-moves').textContent = moves.size; $('n-all').textContent = pins.size + moves.size;
  const list = $('list'); list.replaceChildren(); const who = (id) => (id && id === myId ? 'Anh' : names[id] || 'Ai đó');
  if (tab === 'pins') {
    const arr = [...pins.entries()].sort((a, b) => (a[1].doc.status === 'xong') - (b[1].doc.status === 'xong') || String(b[1].doc.created).localeCompare(String(a[1].doc.created)));
    if (!arr.length) { const e = document.createElement('div'); e.className = 'empty'; e.textContent = 'Chưa có ghi chú. Chọn “＋ Ghi chú” rồi bấm lên sa bàn tại chỗ cần góp ý: vị trí lũy, doanh trại, cầu phao, hình dạng bờ sông, sai lệch sử liệu…'; list.append(e); }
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
  const out = { du_an: 'Sa bàn Như Nguyệt 1077', xuat_luc: nowIso(), goc_toa_do: [META.lat0, META.lon0],
    ghi_chu: [...pins.values()].map((P) => ({ loai: CAT[P.doc.cat], tieu_de: P.doc.title, noi_dung: P.doc.text, trang_thai: P.doc.status, canh: P.doc.canh, lat: P.doc.lat, lon: P.doc.lon, x: P.doc.x, z: P.doc.z })),
    moc_da_doi: [...moves.values()].map((d) => ({ moc: d.name, ten: d.label, tu: [d.from_lat, d.from_lon], den: [d.lat, d.lon], do_dich_m: Math.round(Math.hypot(d.x - d.from_x, d.z - d.from_z)) })) };
  const txt = JSON.stringify(out, null, 1);
  try { await navigator.clipboard.writeText(txt); $('export').textContent = 'Đã sao chép ✓'; setTimeout(() => ($('export').textContent = 'Sao chép dữ liệu review (JSON)'), 2000); }
  catch (e) { const ta = document.createElement('textarea'); ta.id = 'copybox'; ta.value = txt; ta.readOnly = true; $('list').prepend(ta); ta.focus(); ta.select(); }
};
$('revbtn').onclick = () => { const open = $('review').hidden; $('review').hidden = !open; $('revbtn').setAttribute('aria-pressed', open); if (open) $('info').hidden = true; };
$('revx').onclick = () => { $('review').hidden = true; $('revbtn').setAttribute('aria-pressed', 'false'); };

//@@ s44
function setWalk(on) {
  W.on = on; document.body.classList.toggle('walking', on);
  $('bwalk').classList.toggle('on', on); $('bwalk').textContent = on ? '🚶 Đang đi bộ · thoát' : '🚶 Xuống đi bộ';
  $('joy').hidden = !on; $('runbtn').hidden = !on; $('walkhelp').hidden = !on; document.querySelector('#explorebar .help').hidden = on;
  if (on) {
    setUiMode('view'); flyA = null; setAuto(false); controls.enablePan = false;
    let x = controls.target.x, z = controls.target.z;
    if (camera.position.distanceTo(controls.target) > 3000 || Math.hypot(x, z) > R - 30) { x = CP.x + 40; z = CP.z; }
    W.boat = WET(x, z);
    const dx = camera.position.x - controls.target.x, dz = camera.position.z - controls.target.z; W.yaw = Math.atan2(-dx, -dz);
    placeAvatarAt(x, z); controls.target.copy(W.pos).add(V3(0, 2.4, 0));
    camera.position.copy(controls.target).add(V3(-Math.sin(W.yaw) * 9, 2.2, -Math.cos(W.yaw) * 9)); setPovWalk();
  } else { W.keys = {}; W.joy.x = W.joy.y = 0; controls.enablePan = true; controls.minDistance = 4; controls.maxDistance = 40000; controls.minPolarAngle = 0; controls.maxPolarAngle = Math.PI * 0.47; flyTo(W.pos.x, W.pos.z, 500); }
}
//@@ s45
// Khám phá: xuống nước sâu thì người đi bộ ngồi vào chỗ chèo đầu tiên của một thuyền chiến nhỏ (cùng ba bạn chèo), thuyền đi theo mình
const _avB = new THREE.Vector3(), _avBq = new THREE.Quaternion();
function drawAvatar() {
  if (!W.on) return;
  const kind = $('role').value, now = performance.now() / 1000;
  if (W.boat) {
    const sAv = TT2.seats.find((s) => s.k % 3 !== 0); if (!sAv) return;
    _avBq.setFromAxisAngle(_dY, W.yaw); _avB.set(sAv.x * 0.92, 0, sAv.z).multiplyScalar(TT2.s).applyQuaternion(_avBq);
    veThuyen(TT2, W.pos.x - _avB.x, W.pos.z - _avB.z, W.yaw, now, 77, { crew: 2, row: W.moving, an: W.fp ? sAv : null });
    TT2.end(); oarCan.instanceMatrix.needsUpdate = oarBan.instanceMatrix.needsUpdate = true; return;
  }
  if (W.fp) return;
  const clip = W.moving ? (W.runNow ? 'chay' : 'di') : 'dung';
  nvPut(kind, clip, now, 0, W.pos, W.yaw, EXAG, null, 0, 0);
}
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
const POV_VAI = [
  ['Hưng Đạo Vương trên gò chỉ huy', () => (QT.visible ? eyeOf(QT, 1.66) : null)],
  ['Vua Trần Nhân Tông trên thuyền lớn (chương 9)', () => (VUA2.visible && VUA2.userData.boat ? eyeOf(VUA2, 1.62) : null)],
  ['Lính chèo thuyền phục binh sông Giá', () => (boats[8].vis ? { p: V3(boats[8].x, tideNow + 2.6, boats[8].z), yaw: boats[8].yaw } : null)],
  ['Ô Mã Nhi trên chiến thuyền Nguyên', () => (OMN.visible && OMN.userData.boat ? eyeOf(OMN, 1.66) : null)],
];
const POV_DD = [['Trên gò chỉ huy', CP.x + 6, CP.z, 2.2], ['Giữa bãi cọc', rv(7600, 0).x, rv(7600, 0).z, -1], ['Bên hố khai quật', PIT.x + 9, PIT.z + 6, 1.8], ['Cửa sông', rv(8450, 0).x, rv(8450, 0).z, -1]];
//@@ s47
function povTick() {
  let E = null;
  if (POV.dd >= 0) { const [, x, z, h] = POV_DD[POV.dd]; const y = h < 0 ? tideNow + 1.6 : Math.max(hG(x, z), tideNow) + h; E = { p: V3(x, y, z), yaw: Math.atan2(300 - x, -40 - z) }; if (Math.hypot(300 - x, -40 - z) < 60) E.yaw = Math.PI; }
  else E = POV_VAI[POV.sel][1]();
  $('povmsg').textContent = E ? 'Kéo màn hình để quay đầu nhìn quanh · phim vẫn chạy theo lời bình' : 'Nhân vật này không có trong cảnh hiện tại · đang xem góc máy của phim';
  if (!E) { POV.has = false; return false; }
  if (POV.has) POV.eye.lerp(E.p, 0.35); else POV.eye.copy(E.p); POV.has = true;
  const yw = E.yaw + POV.yaw, cp = Math.cos(POV.pitch);
  camera.position.copy(POV.eye); camLook.set(POV.eye.x + Math.sin(yw) * cp * 5, POV.eye.y + Math.sin(POV.pitch) * 5, POV.eye.z + Math.cos(yw) * cp * 5);
  camera.lookAt(camLook); if (camera.fov !== 60) { camera.fov = 60; camera.updateProjectionMatrix(); }
  return true;
}

//@@ s48
const BATTLE = [
  ['Thời gian', 'Ngày 8 tháng 3 năm Mậu Tý, thường quy đổi là ngày 9/4/1288 — trận quyết chiến kết thúc cuộc kháng chiến chống quân Nguyên lần thứ ba'],
  ['Địa điểm', 'Vùng cửa sông Bạch Đằng (Quảng Ninh – Hải Phòng ngày nay); các bãi cọc Yên Giang, Đồng Vạn Muối, Đồng Má Ngựa (Quảng Yên), Cao Quỳ (Hải Phòng) là di tích khảo cổ liên quan'],
  ['Chỉ huy Đại Việt', 'Hưng Đạo Vương Trần Quốc Tuấn; Thượng hoàng Trần Thánh Tông và vua Trần Nhân Tông cùng tham gia trận quyết chiến. Trước đó Trần Khánh Dư đánh đoàn thuyền lương ở Vân Đồn'],
  ['Phía quân Nguyên', 'Thoát Hoan chỉ huy cuộc xâm lược và cánh quân bộ; thủy quân rút theo đường sông do Ô Mã Nhi chỉ huy, có Phàn Tiếp'],
  ['Kết quả', 'Thủy quân Nguyên thất bại nặng; Ô Mã Nhi, Phàn Tiếp bị bắt; quân Trần thu nhiều chiến thuyền. Thoát Hoan rút về phía Bắc. Số liệu khác nhau giữa các tài liệu'],
  ['Lưu ý', 'Sa bàn là tái dựng mô phỏng — cần đối chiếu tư liệu. Bãi cọc, đội hình, số mô hình thuyền, mực triều là giả định để minh họa'],
];
const SCENE_FACTS = [
  ['Ngày 9/4/1288 (8/3 Mậu Tý), quân dân Đại Việt quyết chiến với thủy quân nhà Nguyên trên sông Bạch Đằng.'],
  ['Năm 1279 nhà Nguyên diệt Nam Tống. Đại Việt đã đánh bại quân Mông – Nguyên năm 1258 và 1285; Hốt Tất Liệt vẫn chuẩn bị cuộc xâm lược thứ ba, Thoát Hoan thống lĩnh.'],
  ['Cuối năm 1287 quân Nguyên vượt biên giới: bộ binh Thoát Hoan, thủy quân Ô Mã Nhi, Phàn Tiếp, đoàn thuyền lương Trương Văn Hổ. Hưng Đạo Vương nhận định: “Năm nay đánh giặc nhàn.”'],
  ['Quân Trần vừa đánh vừa bảo toàn lực lượng, thực hiện vườn không nhà trống. Thoát Hoan chiếm Thăng Long nhưng không diệt được quân chủ lực, không bắt được vua Trần.'],
  ['Trần Khánh Dư đánh tan đoàn thuyền lương Trương Văn Hổ ở vùng biển Vân Đồn — trận riêng, trước Bạch Đằng.'],
  ['Thiếu lương, quân Nguyên lui về Vạn Kiếp rồi rút: Thoát Hoan theo đường bộ, Ô Mã Nhi, Phàn Tiếp theo đường thủy. Hưng Đạo Vương chọn Bạch Đằng làm nơi quyết chiến.'],
  ['Quân dân chuẩn bị trận địa cọc, sửa thuyền, bố trí lực lượng; vua Trần Nhân Tông và Thượng hoàng Trần Thánh Tông cùng chỉ huy.'],
  ['Ngày 9/4/1288 thủy quân Nguyên vào sông Bạch Đằng; thủy quân Trần vừa đánh vừa cơ động, đưa địch vào thế bất lợi.'],
  ['Nước triều rút, cọc gỗ lộ ra, thuyền Nguyên mắc lại, đội hình rối loạn; quân Trần tiến công.'],
  ['Thủy quân và bộ binh Đại Việt phối hợp; hai vua Trần đưa đại quân vào trận. Hào khí Đông A.'],
  ['Thủy quân Nguyên thất bại nặng; Ô Mã Nhi, Phàn Tiếp bị bắt. Thoát Hoan rút đường bộ cũng bị chặn đánh. Cuộc xâm lược lần thứ ba thất bại.'],
  ['Mùa xuân 1288, dân trở về làng, Thăng Long trở lại thanh bình. Bạch Đằng: 938, 981, 1288.'],
];
function fillDocs() {
  const i = appMode === 'explore' ? exploreI : sceneIdx(T), sc = SC[i], el = $('docsbody'); el.replaceChildren();
  const add = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; el.append(e); return e; };
  add('div', `Chương ${i + 1}/${NSC}`, 'eyebrow'); add('h2', sc.title);
  add('h4', 'Sự kiện chính'); const ul = add('ul'); for (const f of SCENE_FACTS[i] || []) { const li = document.createElement('li'); li.textContent = f; ul.append(li); }
  add('h4', 'Diễn biến'); const paras = []; let cur = ''; for (const s of sc.subs) { cur += (cur ? ' ' : '') + s[2]; if (/[.!?…:”]$/.test(s[2])) { paras.push(cur); cur = ''; } } if (cur) paras.push(cur);
  for (const p of paras) add('p', p);
  add('h4', 'Số liệu trận Bạch Đằng 1288'); const dl = add('dl', undefined, 'facts');
  for (const [k, v] of BATTLE) { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; dl.append(dt, dd); }
}
$('bdocs').onclick = () => { const open = $('docs').hidden; if (open) fillDocs(); $('docs').hidden = !open; $('bdocs').classList.toggle('on', open); if (open) $('info').hidden = true; };
$('docsx').onclick = () => { $('docs').hidden = true; $('bdocs').classList.remove('on'); };
$('barr').onclick = () => { const c = $('ly-arr'); c.checked = !c.checked; $('barr').classList.toggle('on', c.checked); };
$('ly-arr').onchange = () => $('barr').classList.toggle('on', $('ly-arr').checked);
$('ly-mm').onchange = (e) => { $('minimap').hidden = !e.target.checked; };
$('ly-co').onchange = (e) => { coOn = e.target.checked; };
for (const [id, key] of [['ly-cay', 'cay'], ['ly-nha', 'nha'], ['ly-coc', 'coc']]) if ($(id)) $(id).onchange = (e) => { for (const m of LAYER[key]) m.visible = e.target.checked; };
//@@ s49
const AM_BED2 = [...AM_BED, 'cheo', 'trongxk', 'luachay'];   // V2.1: trống xung kích, lửa cháy thuyền (tệp anh Thắng gửi, tiengdong.com)
AM_ONE.push('ngua', 'nga', 'hoxung', 'tansat');
function amPlan(i, u) {           // mức âm nền theo chương phim V2 (0..11) và tiến độ u; tiếng bước chân để nhỏ
  switch (i) {
    case 0: return { trongxk: u < 0.7 ? 0.55 : 0.15, luachay: 0.4, song: 0.35, cheo: 0.25, trong: 0.6, hetxung: u < 0.75 ? 0.7 : 0.2, chientruong: u < 0.8 ? 0.45 : 0.1, danhkiem: u > 0.15 && u < 0.55 ? 0.25 : 0, noido: 0.25 };
    case 1: return { hanhquan: 0.14, buoc: 0.04, chim: 0.08, song: 0.1 };
    case 2: return { hanhquan: 0.12, buoc: 0.04, song: 0.2, cheo: u < 0.3 ? 0.2 : 0, trong: u > 0.25 && u < 0.6 ? 0.12 : 0, chim: u > 0.6 ? 0.25 : 0 };
    case 3: return { hanhquan: 0.1, buoc: 0.04, chientruong: u < 0.2 ? 0.2 : 0, thaochay: u > 0.15 && u < 0.35 ? 0.15 : 0, chim: 0.12, song: u > 0.7 ? 0.3 : 0 };
    case 4: return { trongxk: u > 0.48 && u < 0.8 ? 0.5 : 0, luachay: u > 0.6 && u < 0.9 ? 0.3 : 0, song: 0.45, cheo: u > 0.2 ? 0.3 : 0.1, trong: u > 0.5 && u < 0.8 ? 0.5 : 0.08, hetxung: u > 0.52 && u < 0.82 ? 0.6 : 0, chientruong: u > 0.52 && u < 0.85 ? 0.35 : 0 };
    case 5: return { hanhquan: 0.08, chim: 0.15, song: 0.3 };
    case 6: return { song: 0.4, chim: 0.3, chem: 0 };
    case 7: return { trongxk: u > 0.35 ? 0.45 : 0, song: 0.45, cheo: 0.35, trong: u > 0.2 ? 0.45 : 0.15, hetxung: u > 0.38 && u < 0.85 ? 0.5 : 0, chientruong: u > 0.4 && u < 0.85 ? 0.25 : 0 };
    case 8: return { trongxk: u < 0.65 ? 0.6 : 0.2, luachay: u > 0.4 ? 0.55 : 0, song: 0.35, cheo: 0.3, trong: 0.6, hetxung: u > 0.2 ? 0.8 : 0.2, chientruong: u > 0.2 ? 0.5 : 0.1, danhkiem: u > 0.4 ? 0.2 : 0, noido: u > 0.5 ? 0.3 : 0 };
    case 9: return { trongxk: u < 0.5 ? 0.35 : 0, luachay: u < 0.7 ? 0.45 : 0.15, song: 0.35, cheo: 0.25, trong: 0.6, hetxung: 0.75, chientruong: 0.5, danhkiem: 0.15, noido: 0.35 };
    case 10: return { song: 0.4, chim: u > 0.4 ? 0.2 : 0.05, noido: u < 0.35 ? 0.25 : 0, hanhquan: u > 0.55 && u < 0.75 ? 0.1 : 0 };
    case 11: return { song: 0.4, chim: 0.35 };
  }
  return {};
}
// [chương, u0, u1, âm, mức, khoảng ngắn nhất, dài nhất] — tên bắn: nhiều người bắn, tiếng chồng lớp; hò reo, la hét
const AM_LAP = [[0, 0.05, 0.75, 'cung', 0.4, 0.2, 0.8], [0, 0.05, 0.75, 'muiten', 0.35, 0.25, 0.9], [0, 0.1, 0.8, 'hoxung', 0.55, 3, 6], [1, 0.1, 0.9, 'ngua', 0.2, 4, 9], [2, 0.0, 0.3, 'ngua', 0.18, 5, 10],
  [4, 0.55, 0.82, 'cung', 0.35, 0.3, 1], [4, 0.55, 0.82, 'muiten', 0.3, 0.3, 1], [4, 0.55, 0.82, 'hoxung', 0.5, 4, 8], [7, 0.4, 0.8, 'cung', 0.35, 0.3, 1], [7, 0.4, 0.8, 'muiten', 0.3, 0.3, 1], [7, 0.4, 0.8, 'hoxung', 0.45, 4, 8],
  [8, 0.25, 1, 'cung', 0.45, 0.18, 0.7], [8, 0.25, 1, 'muiten', 0.4, 0.25, 0.8], [8, 0.25, 1, 'hoxung', 0.6, 4, 8], [8, 0.45, 1, 'tansat', 0.4, 6, 11],
  [9, 0, 0.95, 'cung', 0.45, 0.18, 0.7], [9, 0, 0.95, 'muiten', 0.4, 0.25, 0.8], [9, 0, 0.95, 'hoxung', 0.65, 3, 7], [9, 0.2, 0.9, 'tansat', 0.45, 6, 11], [10, 0.55, 0.75, 'ngua', 0.25, 4, 8]];
const AM_RAW = {};
const NHAC = ['binh', 'hung', 'dem', 'chien'];
const NHAC_CH = ['chien', 'dem', 'binh', 'dem', 'hung', 'dem', 'binh', 'hung', 'chien', 'chien', 'binh', 'hung'];
const MUS = { g: {}, out: null };
async function amPrefetch() { await Promise.all([...AM_BED2, ...AM_ONE, ...NHAC.map((n) => 'nhac-' + n)].map(async (n) => { try { const r = await fetch('am/' + n + '.mp3'); if (r.ok) AM_RAW[n] = await r.arrayBuffer(); } catch (e) { console.warn('âm thanh', n, e); } })); }
async function amLoad() {
  if (AM.sfx) AM.sfx.gain.value = 0.72;                                                   // V2.1: tiếng động nhỏ lại để lời dẫn rõ
  // V2.1: trên điện thoại nhạc nền không giải mã hết ra bộ nhớ (4 bản ≈ 9 phút ≈ 200 MB PCM) mà phát luồng bằng thẻ audio qua bộ trộn;
  // tạo và bấm phát ngay trong cú chạm của người xem (trước mọi await) để iPhone cho phép phát.
  if (MAY_CAM_UNG && !MUS.out) { MUS.out = AM.ctx.createGain(); MUS.out.gain.value = 0; MUS.out.connect(AM.out); MUS.el = [];
    for (const n of NHAC) { const raw = AM_RAW['nhac-' + n]; if (!raw) continue;
      try { const el = new Audio(URL.createObjectURL(new Blob([raw], { type: 'audio/mpeg' }))); el.loop = true; el.preload = 'auto'; el.setAttribute('playsinline', '');
        const g = AM.ctx.createGain(); g.gain.value = 0; AM.ctx.createMediaElementSource(el).connect(g).connect(MUS.out); MUS.g[n] = g; MUS.el.push(el); el.play().catch(() => {}); delete AM_RAW['nhac-' + n];
      } catch (e) { console.warn('nhạc nền', n, e); } } }
  await Promise.all([...AM_BED2, ...AM_ONE].map(async (n) => { try { const ab = AM_RAW[n] ? AM_RAW[n].slice(0) : await (await fetch('am/' + n + '.mp3')).arrayBuffer(); AM.buf[n] = await AM.ctx.decodeAudioData(ab); } catch (e) { console.warn('âm thanh', n, e); } }));
  for (const n of AM_BED2) { if (!AM.buf[n] || AM.beds[n]) continue; const s = AM.ctx.createBufferSource(); s.buffer = AM.buf[n]; s.loop = true; const g = AM.ctx.createGain(); g.gain.value = 0; s.connect(g).connect(AM.sfx); s.start(0, Math.random() * AM.buf[n].duration); AM.beds[n] = g; }
  if (!MUS.out) { MUS.out = AM.ctx.createGain(); MUS.out.gain.value = 0; MUS.out.connect(AM.out); }
  if (!MUS.el) await Promise.all(NHAC.map(async (n) => { try { const ab = AM_RAW['nhac-' + n] ? AM_RAW['nhac-' + n].slice(0) : await (await fetch('am/nhac-' + n + '.mp3')).arrayBuffer(); const b = await AM.ctx.decodeAudioData(ab);
    const s = AM.ctx.createBufferSource(); s.buffer = b; s.loop = true; const g = AM.ctx.createGain(); g.gain.value = 0; s.connect(g).connect(MUS.out); s.start(0); MUS.g[n] = g; } catch (e) { console.warn('nhạc nền', n, e); } }));
  AM.ready = true;
}
//@@ s50
function amLoat(n, vol, k) {
  const b = AM.buf[n]; if (!b || !AM.ready || !AM.on) return; const now = AM.ctx.currentTime;
  for (let i = 0; i < k; i++) { const s = AM.ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = 0.85 + Math.random() * 0.3; const g = AM.ctx.createGain(); g.gain.value = vol * (i ? 0.45 + Math.random() * 0.45 : 1);
    s.connect(g).connect(AM.sfx); s.start(now + (i ? Math.random() * 0.6 : 0)); }
}
const AM_MOC = [CT(7, 0.4), CT(8, 0.3), CT(8, 0.45), CT(3, 0.36)];
let WT = 0, WT_PREV = 0;
function amTick(dt) {
  if (!AM.ready || !AM.on) { AM.prevT = T; return; }
  const live = (appMode === 'film' && playing) || appMode === 'explore', i = sceneIdx(T), sc = SC[i], u = clamp((T - sc.t0) / (sc.t1 - sc.t0), 0, 1);
  const plan = amPlan(i, u), k = live ? 1 : 0.2, now = AM.ctx.currentTime, voi = (VOX.noi && VOX.el && !VOX.el.paused ? 0.42 : 0.8)   /* V2.1: anh Thắng — nền to hơn lời dẫn */;
  for (const n in AM.beds) AM.beds[n].gain.setTargetAtTime((plan[n] || 0) * k * voi * (W.on ? 0.6 : 1), now, 0.8);
  if (live && T > AM.prevT && T - AM.prevT < 1) {
    if (WT > WT_PREV && WT - WT_PREV < 1) {
      for (const v of VD) if (v.sinkT < 1e8 && WT_PREV < v.sinkT && WT >= v.sinkT) amShot('tauchim', 0.5 * distVol(VDPOS[v.k].x, VDPOS[v.k].z));
      for (const S_ of STUCK) if (WT_PREV < S_.tS && WT >= S_.tS) amShot('daroi', 0.3);
      for (const tx of AM_MOC) if (WT_PREV < tx && WT >= tx) amShot('hoxung', 0.9);
    }
    const tt = performance.now() / 1000;
    AM_LAP.forEach(([si, u0, u1, n, v, a, b], j) => { if (si !== i || u < u0 || u > u1) return; if (!(j in AM.next)) AM.next[j] = tt + Math.random() * a; if (tt >= AM.next[j]) { if (n === 'cung' || n === 'muiten') amLoat(n, v * (0.7 + Math.random() * 0.3), 3 + Math.floor(Math.random() * 4)); else amShot(n, v * (0.7 + Math.random() * 0.3)); AM.next[j] = tt + a + Math.random() * (b - a); } });
  }
  AM.prevT = T;
}
const MU = {
  g: null, init() { const C = AM.ctx; this.g = C.createGain(); this.g.gain.value = 0; this.g.connect(AM.out); },
  tick() {
    if (!this.g || !MUS.out) return;
    const C = AM.ctx, now = C.currentTime, live = AM.on && (!$('ly-nhac') || $('ly-nhac').checked) && ((appMode === 'film' && playing) || appMode === 'explore');
    MUS.out.gain.setTargetAtTime(live ? (W.on ? 0.15 : 0.2) * (VOX.noi && VOX.el && !VOX.el.paused ? 0.35 : 1) : 0, now, live ? (VOX.noi ? 0.4 : 1.2) : 0.5);
    const want = NHAC_CH[sceneIdx(T)] || 'binh';
    for (const n in MUS.g) MUS.g[n].gain.setTargetAtTime(n === want ? 1 : 0, now, 2.5);
  },
};
//@@ s51
// ---- lời dẫn thu âm (25/11/2026): audio/voice.mp3 đã đặt sẵn từng câu đúng giây phim (tools/sa_ban/voice/dung_voice_nhu_nguyet.py).
// Khi đang phát phim, giọng đọc là đồng hồ: giây phim lấy theo currentTime. Không có tệp / bị chặn / tắt "Lời bình" thì phim tự đếm giờ
// như cũ. Tải bằng fetch → blob (artifact chỉ phát media từ blob:). Có giọng thu thì không dùng giọng máy.
const VOX = { el: null, ok: false, cau: (STORY.voice && STORY.voice.cau) || [], noi: false,
  async load() {
    if (!STORY.voice || !STORY.voice.file) return;
    try { const r = await fetch(STORY.voice.file); if (!r.ok) return; const u = URL.createObjectURL(await r.blob());
      const el = new Audio(); el.preload = 'auto'; el.src = u; el.volume = 1; this.el = el; this.ok = true; voStop(); } catch (e) { console.warn('lời dẫn', e); }
  },
  // gọi đầu mỗi khung: trả về true nếu giây phim đã lấy theo giọng đọc
  sync() {
    const el = this.el; if (!el) return false;
    const want = this.ok && VO.on && appMode === 'film' && playing && !seeking && speed <= 2 && T < el.duration - 0.05;
    let i = 0; while (i < this.cau.length && this.cau[i][1] < T) i++;
    this.noi = i < this.cau.length && this.cau[i][0] <= T;
    if (!want) { if (!el.paused) el.pause(); this.lastT = undefined; return false; }
    el.playbackRate = speed;
    if (el.paused) { if (Math.abs(el.currentTime - T) > 0.05) el.currentTime = T; const p = el.play(); if (p) p.catch(() => { this.ok = false; }); this.lastT = T; return false; }
    if (this.lastT !== undefined && Math.abs(T - this.lastT) > 0.3) { el.currentTime = T; this.lastT = T; return false; }      // người xem tua, đổi chương: đưa giọng tới đúng chỗ
    T = el.currentTime; this.lastT = T; return true;                                     // còn lại giọng đọc dẫn nhịp (máy chậm cũng không giật lùi)
  },
};
VOX.load();
function updSub(force) {
  const el = $('sub'), sc = SC[sceneIdx(T)]; let txt = '', key = '';
  if (appMode === 'film') sc.subs.forEach((s, k) => { if (T >= s[0] && T < s[1]) { txt = s[2]; key = sc.id + ':' + k; } });
  if (key && key !== lastLine) { lastLine = key; if (!VOX.ok) speak(txt); }
  const on = appMode === 'film' && $('ly-sub').checked && $('poem').hidden;      // khi bài thơ hiện giữa màn hình thì ẩn phụ đề để không chồng chữ
  if (!on) { el.hidden = true; return; }
  if (el.textContent !== txt || force) el.textContent = txt; el.hidden = !txt;
}

//@@ s52
const ROUTES = [rNgBo, rNgThuy, rVD, rRutBo, rRutThuy, rNhu, rNhuLui, rNgVao, rGia, rChanh];
const BIG_ROUTES = new Set([rNgBo, rNgThuy, rVD, rRutBo, rRutThuy]);
let lastPart = '';
function update(dt) {
  if (appMode === 'film' && playing) { if (!VOX.sync()) T += dt * speed; if (T >= DUR) { T = DUR - 0.01; setPlaying(false); } } else VOX.sync();
  if (appMode === 'explore') { const sc = SC[exploreI]; T += dt; if (T >= sc.t1 || T < sc.t0) T = sc.t0 + 0.01; }
  const V = v2At(T), t = V.wt; WT_PREV = WT; WT = t;
  U.time.value += dt;
  const level = appMode === 'explore' && !tideAuto ? +$('tide').value : tideAt(t);
  tideNow = level; U.level.value = level; water.position.y = level;
  if (tideAuto) $('tide').value = level.toFixed(2);
  U.wetTop.value = level + 0.4;
  applySky(T, appMode === 'explore' ? forcedSky : '');
  scene.fog.density /= 1 + Math.max(0, camera.position.y - 600) / 900;
  if (W.on) walkTick(dt);
  SHOOT.n = 0;
  { const gu = groundMat.uniforms; gu.uSk.value = sun.intensity * renderer.toneMappingExposure; gu.uHk.value = hemi.intensity * renderer.toneMappingExposure; gu.uHc.value.copy(hemi.color); }
  nvBegin(); cpBegin(); updateRiver(t, level); updateLand(t); canhPhu(t); coViet(t); drawAvatar(); cpEnd(); nvEnd();
  const nvOn = $('ly-nv').checked;
  for (const m of NV_IMS) if (!nvOn) m.visible = false;
  for (const k in WP) WP[k].visible = nvOn || k === 'co'; for (const m of LAYER.nv) m.visible = nvOn; coFlag.visible = coFlagT.visible = coFlagQT.visible = cpFlag.visible = coOn;
  updateSmoke(t); updateArrows(t); updateFire(t); updateCities(t);
  const i = sceneIdx(T), scn = SC[i], shot = shotAt(T), wi = W1.findIndex((w) => t >= w[0] && t < w[1]);
  // mũi tên hướng tiến: chỉ hiện khi nhìn từ xa (mũi lớn > 1 400 m, mũi nhỏ trên sông > 300 m)
  const camH = camera.position.y - Math.max(hAt(camera.position.x, camera.position.z), level), arrOn = $('ly-arr').checked && !W.on && camH > 500, ex = appMode === 'explore', far = camH > 300;
  const on = (m, a, b, ci, p0, p1) => muiTenDat(m, arrOn && ((t >= a && t < b) || (ex && ci.includes(wi))), ex ? 1 : sstep(p0, p1, t));
  on(rNgBo, CT(1, 0.05), CT(2, 0), [1], CT(1, 0.05), CT(1, 0.4)); on(rNgThuy, CT(1, 0.25), CT(2, 0), [1], CT(1, 0.3), CT(1, 0.7));
  on(rVD, CT(3, 0), CT(3, 0.25), [3], CT(3, 0.02), CT(3, 0.15)); if (t >= CT(3, 0.8) && t < CT(4, 0)) muiTenDat(rVD, arrOn, 1);
  on(rRutBo, CT(4, 0.55), CT(5, 0), [4, 10], CT(4, 0.6), CT(4, 0.85)); on(rRutThuy, CT(4, 0.6), CT(5, 0), [4], CT(4, 0.65), CT(4, 0.9));
  if (t >= CT(10, 0) && t < CT(10, 0.3)) muiTenDat(rRutBo, arrOn, sstep(CT(10, 0), CT(10, 0.2), t));
  const fa = arrOn && false;
  muiTenDat(rNhu, !W.on && $('ly-arr').checked && far && ((t >= CT(7, 0.12) && t < CT(7, 0.45)) || (ex && wi === 7)), ex ? 1 : sstep(CT(7, 0.12), CT(7, 0.42), t));
  muiTenDat(rNhuLui, !W.on && $('ly-arr').checked && far && ((t >= CT(7, 0.55) && t < CT(8, 0)) || (ex && wi === 7)), ex ? 1 : sstep(CT(7, 0.55), CT(7, 0.9), t));
  muiTenDat(rNgVao, !W.on && $('ly-arr').checked && far && ((t >= CT(7, 0.5) && t < CT(8, 0.3)) || (ex && wi === 8)), ex ? 1 : sstep(CT(7, 0.5), CT(8, 0.2), t));
  for (const [m, a] of [[rGia, 0], [rChanh, 0]]) muiTenDat(m, !W.on && $('ly-arr').checked && far && ((t >= CT(8, 0.26) && t < CT(8, 0.7)) || (ex && wi === 8)), ex ? 1 : sstep(CT(8, 0.26), CT(8, 0.5), t));
  for (const m of BIG_ROUTES) if (m.visible && camH < 1400) muiTenDat(m, false);
  pulse.visible = false;
  const pk = (t >= CT(5, 0.1) && t < CT(5, 0.3)) || (t >= CT(8, 0.12) && t < CT(8, 0.4)) ? { x: 690 - OX, z: 2990 - OZ } : null;
  if (pk && camera.position.y > 400 && !fa) { pulse.visible = true; pulse.position.x = pk.x; pulse.position.z = pk.z; pulse.material.opacity = 0.6 * (0.5 + 0.5 * Math.sin(t * 3)); pulse.scale.setScalar(0.4 + ((t * 0.6) % 1) * 1.2); }
  // máy quay
  let povDone = false;
  if (appMode === 'film' && povOn) povDone = povTick();
  if (appMode === 'film' && !userCam && !povDone) {
    const fn = V.fn, u = V.u;
    if (V.key !== lastPart) { lastPart = V.key; if (lastPart.endsWith(':0') === false) blend = null; }
    if (fn) {
      const [p, l, fov] = fn(u, t);
      if (blend) { const k = Math.min((performance.now() - blend.t0) / 1200, 1), e = k * k * (3 - 2 * k); p.lerpVectors(blend.p0, p, e); l.lerpVectors(blend.q0, l, e); if (k >= 1) blend = null; }
      camera.position.copy(p); camLook.copy(l); camera.lookAt(l); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
      controls.target.copy(l);
    }
  } else if (!povDone) {
    if (held) orbitCam(held[0], held[1], held[2]);
    if (flyA) { const k = Math.min((performance.now() - flyA.t0) / flyA.dur, 1), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; camera.position.lerpVectors(flyA.p0, flyA.p1, e); controls.target.lerpVectors(flyA.q0, flyA.q1, e); camera.position.y += flyA.arc * Math.sin(Math.PI * e); if (k >= 1) flyA = null; }
    controls.update(); camLook.copy(controls.target);
    if (camera.fov !== 45 && !W.on) { camera.fov = 45; camera.updateProjectionMatrix(); }
  }
  const gh = hAt(camera.position.x, camera.position.z), inR = Math.hypot(camera.position.x, camera.position.z) < R;
  const ghm = inR ? Math.max(gh, hG(camera.position.x, camera.position.z), level) : gh;
  if (inR && camera.position.y < ghm + (W.on && W.fp ? 0.3 : 1.2) && !povDone) { camera.position.y = ghm + 1.2; if (appMode === 'film' && !userCam) camera.lookAt(camLook); }
  const above = Math.max(1, camera.position.y - Math.max(gh, level));
  camera.near = povDone || (W.on && W.fp) ? 0.05 : clamp(above * 0.05, 0.15, 30); camera.far = 160000; camera.updateProjectionMatrix();
  sky.position.copy(camera.position); fill.position.copy(camera.position);
  fill.intensity = 2.2;
  const under = camera.position.y < level - 0.05 && inR;
  $('underwater').style.opacity = under ? 1 : 0; if (under) { scene.fog.color.set(0x2c3a30); scene.fog.density = 0.02; }
  if (appMode === 'film' && playing && !userCam) { const ds = Math.min(T - scn.t0, scn.t1 - T); veil.style.opacity = ds < 0.45 ? 1 - ds / 0.45 : 0; } else veil.style.opacity = 0;
  const cc = appMode === 'film' && !userCam && camera.position.distanceTo(camLook) < 260; if (cc !== document.body.classList.contains('cancanh')) document.body.classList.toggle('cancanh', cc);
  if (scn.id !== lastScene) { lastScene = scn.id; $('stitle').textContent = `${scn.id} · ${scn.title}`; if (appMode === 'film') $('sdate').textContent = `Chương ${i + 1}/${NSC} · ${scn.title}`; $('slist').querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', k === i)); if (!$('docs').hidden) fillDocs(); }
  if (shot.id !== lastShot) { lastShot = shot.id; $('snote').textContent = `${shot.id} · ${shot.size} · ${shot.desc}`; $('snote').hidden = false; }
  $('stime').textContent = `${fmtT(T)} / ${fmtT(DUR)}`; if (!seeking) $('seek').value = Math.round((T / DUR) * 1000);
  updSub();
  const cd = appMode === 'film' ? CARDS.find((c) => T >= c[0] && T < c[1]) : null;
  if (cd) { $('cardK').textContent = cd[2]; $('cardT').textContent = cd[3]; $('cardS').textContent = cd[4]; card.style.opacity = sstep(cd[0], cd[0] + 0.8, T) * (1 - sstep(cd[1] - 1, cd[1], T)); } else card.style.opacity = 0;
  updateLabels(); amTick(dt); MU.tick();
  fpsN++; const nw = performance.now(); if (nw - fpsT > 1000) { $('fps').textContent = Math.round((fpsN * 1000) / (nw - fpsT)) + ' fps'; fpsN = 0; fpsT = nw; drawMinimap(); }
  else if ((fpsN & 7) === 0) drawMinimap();
}
progress(0.92, 'Đang tải âm thanh…');
await amPrefetch();
progress(0.97, 'Đang chuẩn bị hình ảnh…');
//@@ s53
function frame() { const dt = Math.min(clock.getDelta(), 0.1); update(first ? 0 : dt); first = false; renderer.render(scene, camera); requestAnimationFrame(frame); }
setAppMode('film');
const QT0 = +(QS.get('t') || 0);
for (const tw of [5, CV(4, 0.6), CV(8, 0.6)]) { T = tw; update(0); renderer.compile(scene, camera); renderer.render(scene, camera); }
T = clamp(QT0, 0, DUR - 0.01); update(0); renderer.render(scene, camera);
renderList(); connectStore();
const NV_XONG = nvNen();
const STILL = location.hash === '#still';
window.__sa = { NV_XONG, VOX, camera, controls, AM, MU, NVK, CP, PIT, KHO, boats, TT2, TT4, TNG, NGPOS, VDPOS, STUCK, STAKES, seek: (t) => { T = clamp(t, 0, DUR - 0.01); }, setPlaying, setAppMode, goView, get T() { return T; }, render: () => { update(0); renderer.render(scene, camera); }, ve: () => renderer.render(scene, camera), tinh: () => update(0), rv, bo, sNear, QT, VUA1, VUA2, TKD, THH, OMN, PTI, OMN_B, PTI_B, hG, lichAt, CT, DV: { D02, D03, D11, D11T }, groundMat };
function closeLoad() { $('load').classList.add('done'); setTimeout(() => $('load').remove(), 700); }
if (STILL) { document.body.classList.add('ready'); closeLoad(); }
else {
  progress(1, 'Đã tải xong toàn bộ sa bàn');
  document.body.classList.add('ready');
  $('ldtrack').hidden = true; $('ldgo').hidden = false; $('bstart').focus();
  $('bstart').onclick = () => { voUnlock(); if (!AM.on) amEnable(true); closeLoad(); setPlaying(true); };
  $('bexplore').onclick = () => { voUnlock(); if (!AM.on) amEnable(true); closeLoad(); setAppMode('explore'); };
  requestAnimationFrame(frame);
}
