// Hàm Tử – Chương Dương 1285 · phần riêng của trận, cắm vào bộ máy 2.2.0 tại các chỗ /*@@RIENG:sN@@*/.
// Tệp nguồn: HamTuChuongDuong1285/build/rieng_htcd.src.js, ghép bằng ghep_rieng.py (đoạn "//@@= sN" lấy nguyên từ nhu-nguyet-1077/rieng.js).
//@@ s1
// Sa bàn Hàm Tử – Chương Dương 1285 — three.js, khung Như Nguyệt 1077 V1.6.
// Các phần: sông Hồng (OSM), đồn quân Nguyên ở bến Hàm Tử (bờ Đông) và bến Chương Dương (bờ Tây), chiến thuyền Trần / Nguyên (kho chung, GLB),
// quân hai bên (nhân vật kho nướng .nvz, vũ khí gắn sẵn trong tay), ngựa đeo yếm màu cờ, tên bay, máy quay theo 72 góc máy của kịch bản.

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
const STAKE_TOP = 0.0;
const LOW = -1.0, HIGH = 2.0;      // mực nước sông Hồng mùa hè (mô phỏng)

//@@ s4
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 1, 160000);
camera.position.set(-2500, 3200, 7600);
//@@ s5
const SEC_X = 99999;            // trận này không có mặt cắt
const secPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), SEC_X);
//@@ s6
// sông Hồng kéo dài ngoài sa bàn: vẽ tại chỗ bằng canvas (đường giữa dòng OSM kéo thẳng thêm ±40 km theo hướng hai đầu)
const outerTex = (() => {
  const N = 2048, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d');
  c.fillStyle = '#000'; c.fillRect(0, 0, N, N);
  const P = INST.song, px = (x) => (x / 80000 + 0.5) * N, W = INST.song_w.filter((w) => w > 0), wm = W.reduce((a, b) => a + b, 0) / Math.max(1, W.length);
  const a = P[0], a2 = P[Math.min(20, P.length - 1)], b = P[P.length - 1], b2 = P[Math.max(0, P.length - 21)];
  const ext = (p, q) => { const dx = p[0] - q[0], dz = p[1] - q[1], L = Math.hypot(dx, dz) || 1; return [p[0] + dx / L * 40000, p[1] + dz / L * 40000]; };
  const pts = [ext(a, a2), ...P, ext(b, b2)];
  c.strokeStyle = '#fff'; c.lineCap = c.lineJoin = 'round'; c.lineWidth = Math.max(3, (wm * 2) / 80000 * N);
  c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(px(p[0]), px(p[1])) : c.moveTo(px(p[0]), px(p[1])))); c.stroke();
  const t = new THREE.CanvasTexture(cv); t.flipY = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t;
})();
const groundMat = fogShader({
  uniforms: { uGround: U.ground, uLight: U.light, uOuter: { value: outerTex }, uGrass: { value: new THREE.Color(0.198, 0.246, 0.058) }, uGk: { value: 0.3 }, uSk: { value: 2 }, uHk: { value: 1.3 }, uHw: { value: 1.6 }, uHc: { value: new THREE.Color(1, 1, 1) }, uSunCol: U.sunCol, uSunDir: U.sunDir },
  fpre: 'uniform vec3 uGround; uniform float uLight; uniform sampler2D uOuter; uniform vec3 uGrass; uniform float uGk, uSk, uHk, uHw; uniform vec3 uHc, uSunCol, uSunDir;',
  fbody: `float r=length(vW.xz); float n=noise(vW.xz*0.0016)*0.55+noise(vW.xz*0.013)*0.3+noise(vW.xz*0.09)*0.15;
    vec3 lit=(uSunCol*uSk*max(uSunDir.y,0.)+uHc*uHk*uHw)*uGk; vec3 g0=mix(uGrass,uGround*1.2,0.12)*lit;
    vec3 c=g0*(0.86+0.24*n); float rim=smoothstep(${(R + 900).toFixed(1)},${(R + 60).toFixed(1)},r); c*=1.0-0.05*rim; float rv=r>${R.toFixed(1)}?texture2D(uOuter,vW.xz/80000.+.5).r:0.; c=mix(c,vec3(0.085,0.1,0.105)*lit,rv*0.9); outc=vec4(c,1.);`,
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
// ------------------------------------------------------------------ sông Hồng: đường giữa dòng (OSM) + nửa bề rộng; tìm mép bờ bằng mặt nạ nước của địa hình
const tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), tmpM = new THREE.Matrix4(), tmpV = new THREE.Vector3(), tmpS = new THREE.Vector3(1, 1, 1);
const CH = INST.song, CHS = [0];
for (let i = 1; i < CH.length; i++) CHS.push(CHS[i - 1] + Math.hypot(CH[i][0] - CH[i - 1][0], CH[i][1] - CH[i - 1][1]));
const CHW = INST.song_w.slice();
{ let l = 0; for (let i = 0; i < CHW.length; i++) { if (CHW[i] > 0) l = CHW[i]; else CHW[i] = l; } l = 0; for (let i = CHW.length - 1; i >= 0; i--) { if (CHW[i] > 0) l = CHW[i]; else CHW[i] = l || 300; } }
function rv(s, off) {                       // điểm cách đường giữa dòng off mét (dương: bờ Tây — Chương Dương, âm: bờ Đông — Hàm Tử)
  s = Math.min(Math.max(s, 0), CHS[CHS.length - 1] - 0.01);
  let lo = 0, hi = CHS.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (CHS[m] <= s) lo = m; else hi = m; }
  const f = (s - CHS[lo]) / (CHS[hi] - CHS[lo]);
  const x = CH[lo][0] + (CH[hi][0] - CH[lo][0]) * f, z = CH[lo][1] + (CH[hi][1] - CH[lo][1]) * f;
  let dx = CH[hi][0] - CH[lo][0], dz = CH[hi][1] - CH[lo][1]; const L = Math.hypot(dx, dz); dx /= L; dz /= L;
  return { x: x - dz * off, z: z + dx * off, dx, dz, w: CHW[lo] * (1 - f) + CHW[hi] * f };
}
function chan(s, lat) { return rv(s, lat * rv(s, 0).w); }
function sNear(x, z) { let b = 0, bd = 1e18; for (let i = 0; i < CH.length; i++) { const d = (CH[i][0] - x) ** 2 + (CH[i][1] - z) ** 2; if (d < bd) { bd = d; b = i; } } return CHS[b]; }
// mặt nước thật theo độ cao địa hình (mặt nạ nước có chỗ lệch với địa hình đã nắn → thuyền lên cạn)
const nuoc = (x, z) => isWater(x, z) && hG(x, z) < 0.05;
function bo(s, lat) {                      // mép bờ thật (theo mặt nạ nước): số mét từ đường giữa dòng tới đất liền đầu tiên về phía lat
  let wet = 0; for (let d = 0; d < 2400; d += 4) { const p = rv(s, lat * d); if (nuoc(p.x, p.z)) wet = d; else if (d - wet > 30) return wet + 6; }
  return rv(s, 0).w;
}
// Hàm Tử: điểm giữa dòng gần làng Hàm Tử (bờ Đông). Chương Dương: làng nay cách dòng chính ~2,8 km về phía Tây (sông đã đổi dòng),
// nên đặt bến minh họa ở bờ Tây, ngang vĩ độ làng Chương Dương (điểm giữa dòng có z gần −718 nhất, phía thượng lưu Hàm Tử)
function sTheoZ(z, s0, s1) { let b = s0, bd = 1e9; for (let s = s0; s <= s1; s += 10) { const d = Math.abs(rv(s, 0).z - z); if (d < bd) { bd = d; b = s; } } return b; }
const S_HT = sNear(1843.7, 520.2), S_CD = sTheoZ(-860, S_HT - 2500, S_HT - 300);
const BO_HT = bo(S_HT, -1), BO_CD = bo(S_CD, 1);
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
// đồn quân Nguyên (giả định, chỉ để minh họa): rào gỗ chữ nhật, lều, chòi canh, cờ — mặt trước nhìn ra sông
function fortMake(s, lat, bw) {
  const B = rv(s, lat * (bw + 4)), C = rv(s, lat * (bw + 120)), yaw = Math.atan2(B.x - C.x, B.z - C.z);
  return { s, lat, B, C, x: C.x, z: C.z, yaw, w: 220, d: 150, cs: Math.cos(yaw), sn: Math.sin(yaw) };
}
const FHT = fortMake(S_HT, -1, BO_HT), FCD = fortMake(S_CD, 1, BO_CD);
const fl = (F, a, b) => ({ x: F.x + F.cs * a + F.sn * b, z: F.z - F.sn * a + F.cs * b });   // a: dọc sông (sang phải khi nhìn ra sông), b: về phía sông
const KEEP_CLEAR = [[FHT.x, FHT.z, 190], [FCD.x, FCD.z, 190]];
function clearOf(p) { for (const [x, z, r] of KEEP_CLEAR) if (Math.hypot(p[0] - x, p[1] - z) < r) return false; return true; }
// sở chỉ huy (đêm bàn kế hoạch, chương 4): lều, bàn bản đồ — vị trí minh họa ở bờ Tây, hạ lưu
const CPs = S_HT + 1700, CPB = bo(CPs, 1), CPv = rv(CPs, CPB + 260);
const CP = new THREE.Vector3(CPv.x, 0, CPv.z); CP.y = hAt(CP.x, CP.z);
KEEP_CLEAR.push([CP.x, CP.z, 50]);
const LAYER = { cay: [], nha: [], nv: [], co: [] };
LAYER.nha.push(scatter(INST.hut.filter(clearOf), hutGeo, 1, -0.1, [0.1, 0.02, 0.12]));
//@@ s9
const tableTop = new THREE.Vector3();
const cpLamp = new THREE.PointLight(0xffb060, 0, 40, 1.4);
const TOKENS = [];
{
  const g = new THREE.Group();
  const tent = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 8, 5.5, 4, 1, true).rotateY(Math.PI / 4), new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 1, side: THREE.DoubleSide })); tent.position.set(-10, 2.75, 7); g.add(tent);
  const tbl = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 2.2), new THREE.MeshStandardMaterial({ map: colorTex, roughness: 0.8 })); tbl.position.set(0, 0.82, 0); g.add(tbl);
  for (const lx of [-0.98, 0.98]) for (const lz of [-0.98, 0.98]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.78, 0.1), propMat); leg.position.set(lx, 0.39, lz); g.add(leg); }
  for (const [fx, fz] of [[-5, -4], [5, -5], [7, 6]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 8, 5), propMat); p.position.set(fx, 4, fz); g.add(p); }
  cpLamp.position.set(0.8, 2.1, 0.6); g.add(cpLamp);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc070 })); lamp.position.set(0.92, 0.96, 0.92); g.add(lamp);
  // thẻ quân trên bàn bản đồ (đỏ: quân Trần, xanh lam: quân Nguyên) — bàn trải ảnh địa hình cả vùng 8,8 km
  const tok = (x, z, col) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 10), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })); m.position.set((x / (2 * HALF)) * 2.2, 0.91, (z / (2 * HALF)) * 2.2); g.add(m); TOKENS.push(m); return m; };
  tok(FHT.x, FHT.z, 0x2a55b0); tok(FCD.x, FCD.z, 0x2a55b0);
  for (let k = 0; k < 4; k++) { const p = rv(S_HT + 900 + k * 120, -BO_HT * 0.3); tok(p.x, p.z, 0xc8281e); }
  g.position.copy(CP); g.scale.setScalar(1.6); scene.add(g); tableTop.set(CP.x, CP.y + 0.87 * 1.6, CP.z);
}
// đồn Nguyên: lều theo hàng, rào gỗ, chòi canh
const FORT_T = [], FORT_P = [], TOWERS = [];
for (const F of [FHT, FCD]) {
  for (let i = -4; i <= 4; i++) for (let j = -2; j <= 2; j++) { if (i === 0 || rnd(i * 31 + j, F.lat + 3) < 0.15) continue; const p = fl(F, i * 22 + (rnd(i, j) - 0.5) * 4, j * 24 - 10); FORT_T.push({ ...p, F }); }
  const hw = F.w / 2, hd = F.d / 2, per = 2 * (2 * hw + 2 * hd);
  for (let d = 0; d < per; d += 0.46) { let a, b, s = d; if (s < 2 * hw) { a = -hw + s; b = -hd; } else if ((s -= 2 * hw) < 2 * hd) { a = hw; b = -hd + s; } else if ((s -= 2 * hd) < 2 * hw) { a = hw - s; b = hd; } else { s -= 2 * hw; a = -hw; b = hd - s; } if (Math.abs(b) === hd && Math.abs(a) < 16) continue; FORT_P.push(fl(F, a, b)); }
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) TOWERS.push({ ...fl(F, a * (hw + 4), b * (hd + 4)), F });
}
const tentGeo = merge([colored(new THREE.CylinderGeometry(0.15, 4.2, 4.2, 4, 1).rotateY(Math.PI / 4).translate(0, 2.1, 0), 0xb8ad94), colored(new THREE.CylinderGeometry(0.06, 0.06, 5.4, 4).translate(0, 2.7, 0), 0x5a4630)]);
const tentMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }); clipList.push(tentMat);
const tents = new THREE.InstancedMesh(tentGeo, tentMat, FORT_T.length); tents.frustumCulled = false; scene.add(tents);
FORT_T.forEach((c, i) => { dummy.position.set(c.x, hG(c.x, c.z), c.z); dummy.rotation.set(0, c.F.yaw + Math.PI / 4, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); tents.setMatrixAt(i, dummy.matrix); });
const coc = merge([colored(new THREE.CylinderGeometry(0.21, 0.24, 4.4, 6).translate(0, 2.2, 0), 0x5b4530), colored(new THREE.ConeGeometry(0.21, 0.7, 6).translate(0, 4.75, 0), 0x6e5639)]);
const fortPal = new THREE.InstancedMesh(coc, tentMat, FORT_P.length); fortPal.frustumCulled = false; scene.add(fortPal);
FORT_P.forEach((p, i) => { dummy.position.set(p.x, hG(p.x, p.z) - 0.3, p.z); dummy.rotation.set((rnd(i, 6) - 0.5) * 0.05, rnd(i, 7) * 6, (rnd(i, 8) - 0.5) * 0.05); dummy.scale.set(1, 0.88 + 0.24 * rnd(i, 5), 1); dummy.updateMatrix(); fortPal.setMatrixAt(i, dummy.matrix); });
{ // thanh giằng ngang + ụ đất chân rào (theo từng cạnh), hàng chông cắm chéo ra ngoài cách rào 5 m
  const EDGE = []; for (const F of [FHT, FCD]) { const hw = F.w / 2, hd = F.d / 2; for (const [a0, b0, a1, b1] of [[-hw, -hd, -16, -hd], [16, -hd, hw, -hd], [hw, -hd, hw, hd], [-hw, -hd, -hw, hd], [-hw, hd, -16, hd], [16, hd, hw, hd]]) EDGE.push({ F, a0, b0, a1, b1 }); }
  const rail = new THREE.InstancedMesh(merge([colored(new THREE.BoxGeometry(1, 0.18, 0.16).translate(0, 1.3, 0.26), 0x4a3828), colored(new THREE.BoxGeometry(1, 0.18, 0.16).translate(0, 3.3, 0.26), 0x4a3828), colored(new THREE.BoxGeometry(1, 0.18, 0.16).translate(0, 1.3, -0.26), 0x4a3828), colored(new THREE.BoxGeometry(1, 0.18, 0.16).translate(0, 3.3, -0.26), 0x4a3828), colored(new THREE.BoxGeometry(1, 0.8, 2.6).translate(0, 0.1, 0), 0x6b5a40)]), tentMat, EDGE.length); rail.frustumCulled = false; scene.add(rail);
  const CH_ = []; EDGE.forEach((e, i) => { const p = fl(e.F, (e.a0 + e.a1) / 2, (e.b0 + e.b1) / 2), q = fl(e.F, e.a1, e.b1), r = fl(e.F, e.a0, e.b0), L = Math.hypot(q.x - r.x, q.z - r.z);
    dummy.position.set(p.x, hG(p.x, p.z), p.z); dummy.rotation.set(0, Math.atan2(q.z - r.z, q.x - r.x) * -1, 0); dummy.scale.set(L, 1, 1); dummy.updateMatrix(); rail.setMatrixAt(i, dummy.matrix);
    const nx = -(q.z - r.z) / L, nz = (q.x - r.x) / L, cx = p.x - e.F.x, cz = p.z - e.F.z, sg = nx * cx + nz * cz > 0 ? 1 : -1;
    for (let d = 1; d < L - 1; d += 1.3) { const x = r.x + (q.x - r.x) * d / L + nx * sg * 5, z = r.z + (q.z - r.z) * d / L + nz * sg * 5; CH_.push([x, z, Math.atan2(nx * sg, nz * sg), d]); } });
  const chong = new THREE.InstancedMesh(colored(new THREE.CylinderGeometry(0.02, 0.09, 2.2, 4).translate(0, 1.1, 0), 0x6e5639), tentMat, CH_.length * 2); chong.frustumCulled = false; scene.add(chong);
  CH_.forEach(([x, z, yw, d], i) => { for (const k of [0, 1]) { dummy.position.set(x, hG(x, z) - 0.2, z); dummy.rotation.set(0.75, yw + (k ? 0.5 : -0.5), 0, 'YXZ'); dummy.scale.setScalar(1); dummy.updateMatrix(); chong.setMatrixAt(i * 2 + k, dummy.matrix); } });
}
const towerGeo = merge([colored(new THREE.BoxGeometry(0.3, 9, 0.3).translate(-1.4, 4.5, -1.4), 0x5a4630), colored(new THREE.BoxGeometry(0.3, 9, 0.3).translate(1.4, 4.5, -1.4), 0x5a4630), colored(new THREE.BoxGeometry(0.3, 9, 0.3).translate(-1.4, 4.5, 1.4), 0x5a4630), colored(new THREE.BoxGeometry(0.3, 9, 0.3).translate(1.4, 4.5, 1.4), 0x5a4630), colored(new THREE.BoxGeometry(3.6, 0.3, 3.6).translate(0, 8.4, 0), 0x6a5238), colored(new THREE.CylinderGeometry(0.1, 2.8, 1.8, 4).rotateY(Math.PI / 4).translate(0, 10.4, 0), 0x6a5a44)]);
const towers = new THREE.InstancedMesh(towerGeo, tentMat, TOWERS.length); scene.add(towers);
TOWERS.forEach((p, i) => { dummy.position.set(p.x, hG(p.x, p.z), p.z); dummy.rotation.set(0, p.F.yaw, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); towers.setMatrixAt(i, dummy.matrix); });
// bến gỗ trước mỗi đồn (cầu tàu nhô ra sông)
const pierGeo = merge([colored(new THREE.BoxGeometry(5, 0.35, 46).translate(0, 1.1, 23), 0x6a5238)].concat([0, 1, 2, 3, 4, 5].flatMap((k) => [colored(new THREE.CylinderGeometry(0.18, 0.18, 4.5, 5).translate(-2.3, -1, 4 + k * 8), 0x4a3a28), colored(new THREE.CylinderGeometry(0.18, 0.18, 4.5, 5).translate(2.3, -1, 4 + k * 8), 0x4a3a28)])));
// chân bến bám mép đất: dò từ đồn ra sông tới chỗ đất xuống dưới mặt nước, lùi 4 m vào bờ
function benB(F, a) { for (let b = F.d / 2 + 10; b < F.d / 2 + 600; b += 1) { const q = fl(F, a, b); if (hG(q.x, q.z) < 0.4) return b - 4; } return F.d / 2 + 125; }
const PIERS = [];
for (const F of [FHT, FCD]) for (const a of [-60, 60]) { const p = fl(F, a, benB(F, a)); const m = new THREE.Mesh(pierGeo, tentMat); m.position.set(p.x, 0, p.z); m.rotation.y = F.yaw; scene.add(m); PIERS.push({ x: p.x, z: p.z, Y: F.yaw }); }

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
async function nvLoad(kind, cap) {
  const Z = await nvzRead('nhanvat/' + kind + '.nvz'), H = Z.H, q = H.q || 1;
  const map = await texLoader.loadAsync('nhanvat/' + kind + '.jpg'); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const mat = new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, emissiveMap: map, emissive: new THREE.Color(0.22, 0.22, 0.22) }); clipList.push(mat);   // V1.3: mặt khuất sáng không đen xì
  const index = new THREE.BufferAttribute(H.idx32 ? Z.arr(H.idx, Uint32Array) : Z.arr(H.idx, Uint16Array), 1);
  const uv = new THREE.BufferAttribute(Z.arr(H.uv, Float32Array), 2);
  const clips = {};
  for (const [name, c] of Object.entries(H.clips)) {
    const frames = nvzFrames(Z, c.pos, c.nor, c.n, q).map(([pos, nor]) => {
      const p = new Float32Array(pos.length); for (let i = 0; i < pos.length; i++) p[i] = pos[i] * q;
      const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('uv', uv);
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true));
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3); return g;
    });
    clips[name] = { fps: c.fps, once: !!c.once, frames, mg: Z.arr(c.mg, Float32Array), mt: c.mt ? Z.arr(c.mt, Float32Array) : null, ims: [], hip: c.hip };
  }
  const matM = new THREE.MeshLambertMaterial({ map, side: THREE.BackSide, emissiveMap: map, emissive: new THREE.Color(0.22, 0.22, 0.22) }); clipList.push(matM);
  matM.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <defaultnormal_vertex>', THREE.ShaderChunk.defaultnormal_vertex.replace(/transformedNormal = - transformedNormal;/g, '')); };
  NVK[kind] = { clips, mat, matM, cap, seat: H.seat || null, toc: H.toc || {} };
}
const NV_KINDS = [['linh-nguyen-giao', 700], ['linh-nguyen-giao2', 700], ['linh-nguyen-no', 500], ['thuy-binh-nguyen', 300], ['vo-quan-nguyen', 12], ['ky-binh-nguyen', 60],
  ['ngua-nguyen', 60], ['ngua-tran', 30], ['linh-tran-giao', 700], ['linh-tran-guom', 900], ['linh-ban-cung', 600], ['linh-cheo-thuyen', 800], ['tran-quoc-tuan', 4], ['tran-quang-khai', 4]];
const NV_FIRST = { 'linh-cheo-thuyen': 20, 'ky-binh-nguyen': 70, 'ngua-nguyen': 70, 'linh-nguyen-giao': 120, 'linh-tran-giao': 130, 'linh-tran-guom': 130, 'linh-ban-cung': 130, 'linh-nguyen-giao2': 150, 'linh-nguyen-no': 150, 'tran-quoc-tuan': 190, 'tran-quang-khai': 190, 'thuy-binh-nguyen': 255, 'vo-quan-nguyen': 255, 'ngua-tran': 380 };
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
const coFlag = new THREE.InstancedMesh(flagGeo, coMat, 200); coFlag.frustumCulled = false; coFlag.count = 0; scene.add(coFlag);
const coFlagT = new THREE.InstancedMesh(flagGeo, coMatT, 200); coFlagT.frustumCulled = false; coFlagT.count = 0; scene.add(coFlagT);
const coFlagQT = new THREE.InstancedMesh(flagGeo, coMatQT, 4); coFlagQT.frustumCulled = false; coFlagQT.count = 0; scene.add(coFlagQT);
// cờ trên cột: chòi canh đồn Nguyên (đổi sang cờ Trần khi đồn bị hạ), cột cờ sở chỉ huy
const poleFlagGeo = new THREE.PlaneGeometry(1.0, 0.7, 10, 2).translate(0.5, -0.36, 0);
const towerFlag = { t: new THREE.InstancedMesh(poleFlagGeo, coMatT, TOWERS.length), n: new THREE.InstancedMesh(poleFlagGeo, coMat, TOWERS.length) };
for (const m of Object.values(towerFlag)) { m.frustumCulled = false; scene.add(m); }
TOWERS.forEach((p, i) => { dummy.position.set(p.x, hG(p.x, p.z) + 13.5, p.z); dummy.rotation.set(0, p.F.yaw + 1.2, 0); dummy.scale.setScalar(3.2); dummy.updateMatrix(); towerFlag.t.setMatrixAt(i, dummy.matrix); towerFlag.n.setMatrixAt(i, dummy.matrix); });
const towerPole = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.08, 4.5, 5).translate(0, 11.3, 0), propMat, TOWERS.length); scene.add(towerPole);
TOWERS.forEach((p, i) => { dummy.position.set(p.x, hG(p.x, p.z), p.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); towerPole.setMatrixAt(i, dummy.matrix); });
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
function tideAt(t) { return 0.3 + 0.08 * Math.sin(t / 60); }
// ---- lịch di chuyển không trượt chân: mỗi đoạn đi theo đúng tốc độ bước của động tác (đo khi nướng, × tỉ lệ EXAG)
const TOC = { di: 1.38, chay: 5.1, 'ngua:di': 0.56, 'ngua:kieu': 1.9, 'ngua:phi': 4.03 };
// steps: ['go', x, z, clip] | ['to', t, clip, yaw?, sàn?] (đứng tại chỗ tới giây t; sàn: độ cao tuyệt đối khi đứng trên thuyền) | ['jump', x, z, giây, độ cao đầu] (nhảy từ thuyền lên bờ) | ['face', yaw] | ['die', clip]
function lich(x, z, yaw, t0, steps, horse = false) {
  const S = []; let t = t0, cx = x, cz = z, cy = yaw;
  for (const st of steps) {
    if (st[0] === 'go') { const v = TOC[(horse ? 'ngua:' : '') + st[3]] * EXAG, L = Math.hypot(st[1] - cx, st[2] - cz); if (L < 0.01) continue; const yw = Math.atan2(st[1] - cx, st[2] - cz); S.push({ t0: t, t1: t + L / v, x0: cx, z0: cz, x1: st[1], z1: st[2], clip: st[3], yaw: yw }); t += L / v; cx = st[1]; cz = st[2]; cy = yw; }
    else if (st[0] === 'to') { if (st[3] !== undefined && st[3] !== null) cy = st[3]; if (st[1] > t) { S.push({ t0: t, t1: st[1], x0: cx, z0: cz, x1: cx, z1: cz, clip: st[2], yaw: cy, deck: st[4] }); t = st[1]; } }
    else if (st[0] === 'jump') { const yw = Math.atan2(st[1] - cx, st[2] - cz); S.push({ t0: t, t1: t + st[3], x0: cx, z0: cz, x1: st[1], z1: st[2], clip: 'chay', yaw: yw, jump: st[4] }); t += st[3]; cx = st[1]; cz = st[2]; cy = yw; }
    else if (st[0] === 'face') cy = st[1];
    else if (st[0] === 'die') { S.push({ t0: t, t1: 1e9, x0: cx, z0: cz, x1: cx, z1: cz, clip: st[1] || 'nga', yaw: cy, once: true }); t = 1e9; }
  }
  return { S, t0, tEnd: t, x: cx, z: cz };
}
const _lp = { x: 0, z: 0, yaw: 0, clip: 'dung', tSeg: 0, mv: false, deck: undefined, jy: 0 };
function lichAt(L, t) {
  const S = L.S; _lp.deck = undefined; _lp.jy = 0;
  if (!S.length || t < S[0].t0) { const a = S[0] || { x0: L.x, z0: L.z, yaw: 0, clip: 'dung' }; Object.assign(_lp, { x: a.x0, z: a.z0, yaw: a.yaw, clip: a.clip === 'chay' || a.clip === 'di' ? 'dung' : a.clip, tSeg: 0, mv: false, deck: a.deck }); return _lp; }
  for (const g of S) if (t < g.t1) {
    const u = (t - g.t0) / Math.max(1e-6, g.t1 - g.t0); Object.assign(_lp, { x: g.x0 + (g.x1 - g.x0) * u, z: g.z0 + (g.z1 - g.z0) * u, yaw: g.yaw, clip: g.clip, tSeg: t - g.t0, mv: g.x1 !== g.x0 || g.z1 !== g.z0, deck: g.deck });
    if (g.jump !== undefined) { _lp.deck = lerp(g.jump, hG(g.x1, g.z1), u); _lp.jy = Math.sin(u * Math.PI) * 1.3 * EXAG; }
    return _lp;
  }
  const g = S[S.length - 1]; Object.assign(_lp, { x: g.x1, z: g.z1, yaw: g.yaw, clip: g.clip === 'chay' || g.clip === 'di' ? 'dung' : g.clip, tSeg: t - g.t0, mv: false }); return _lp;
}
// ngựa có người cưỡi: ngựa (yếm màu cờ) + người ở yên (động tác 'cuoi'); hông người đặt đúng mặt yên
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
// ------------------------------------------------------------------ chiến thuyền (kho chung: vat-dung/ChienThuyenTran_02, _04, ChienThuyenNguyen — GLB, mũi +Z, gốc ngang mặt nước)
// V1.1: thu nhỏ thuyền cho cân với người (thuyền chiến ~32 m, đại thuyền ~38 m), sơn gỗ tối màu xỉn, lấp sàn giữa lòng thuyền, đủ hàng người chèo
const BOAT_S = EXAG * 0.75, BOAT_DECK = 0.6, BOAT_STERN = [0, 4.2, -9.5];
const NB = 40, AV_BOAT = NB;
const { mergeGeometries } = await import('@@ENGINE@@vendor/three/addons/utils/BufferGeometryUtils.js');
function goSam(m, k) {            // gỗ sơn đỏ tươi → gỗ tối, xỉn màu
  m.onBeforeCompile = (sh) => { sh.uniforms.uSam = { value: k }; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSam;').replace('#include <map_fragment>', '#include <map_fragment>\n{ float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l) * vec3(1.0, 0.8, 0.62), uSam) * (1.0 - 0.38 * uSam); }'); };
}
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
  return { parts, seats, box, s: sc, len: (L1 - L0) * sc, n: 0, cap, put(M) { if (this.n >= this.cap) return; for (const im of this.parts) im.setMatrixAt(this.n, M); this.n++; }, begin() { this.n = 0; }, end() { for (const im of this.parts) { im.count = this.n; im.instanceMatrix.needsUpdate = true; } } };
}
// mái chèo dài (vẽ riêng): cán từ tay người chèo qua cọc chèo trên mạn thuyền, bản chèo cắm xuống nước; đại thuyền: mái chèo thò ra từ lỗ chèo hai bên thân
const OAR_N = 1400, oarMat = new THREE.MeshLambertMaterial({ color: 0x5a4330 }); clipList.push(oarMat);
const oarCan = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.045, 1, 5).translate(0, 0.5, 0), oarMat, OAR_N), oarBan = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.95, 0.3).translate(0, -0.42, 0), oarMat, OAR_N);
for (const m of [oarCan, oarBan]) { m.frustumCulled = false; m.count = 0; scene.add(m); }
const _oq = new THREE.Quaternion(), _oy = new THREE.Vector3(0, 1, 0), _od = new THREE.Vector3(), _oe = new THREE.Vector3(), _om = new THREE.Matrix4(), _os = new THREE.Vector3();
const _oe2 = new THREE.Vector3();
function oarTo(H, E, S) {                         // cán từ tay H tới bản chèo E
  if (oarCan.count >= OAR_N) return;
  _od.subVectors(E, H); const L = _od.length(); if (L < 1e-3) return; _od.divideScalar(L); _oq.setFromUnitVectors(_oy, _od);
  _om.compose(H, _oq, _os.set(S, L, S)); oarCan.setMatrixAt(oarCan.count++, _om);
  _om.compose(E, _oq, _os.set(S, S, S)); oarBan.setMatrixAt(oarBan.count++, _om);
}
function oarPut(H, P, level, S) {                  // H: tay cầm, P: cọc chèo → bản chèo dưới mặt nước
  if (oarCan.count >= OAR_N) return;
  _od.subVectors(P, H); if (_od.lengthSq() < 1e-6) return; _od.normalize(); if (_od.y > -0.25) { _od.y = -0.25; _od.normalize(); }
  const Lo = clamp((P.y - (level - 0.45)) / -_od.y, 1.0 * S, 4.5 * S); _oe.copy(P).addScaledVector(_od, Lo);
  _oq.setFromUnitVectors(_oy, _od); const L = H.distanceTo(_oe);
  _om.compose(H, _oq, _os.set(S, L, S)); oarCan.setMatrixAt(oarCan.count++, _om);
  _om.compose(_oe, _oq, _os.set(S, S, S)); oarBan.setMatrixAt(oarBan.count++, _om);
}
const boatInst = { setMatrixAt() {}, instanceMatrix: {} };      // tương thích khung (người đi bộ ngồi thuyền: không dùng)
const boats = Array.from({ length: NB }, (_, j) => ({ j, x: 0, y: 0, z: 0, yaw: 0, vis: false }));
//@@ s19
const _bfm = new THREE.Matrix4();
function boatFlag(Mb, nguyen, h = 4.2, back = -9.5) { if (!coOn) return; _bfm.makeTranslation(0, h, back); _bf2.multiplyMatrices(Mb, _bfm); if (WP.co.count < WP.co.instanceMatrix.count) WP.co.setMatrixAt(WP.co.count++, _bf2); const fm = nguyen ? coFlagT : coFlag; if (fm.count < fm.instanceMatrix.count) fm.setMatrixAt(fm.count++, _bf2); }
const _bq = new THREE.Quaternion(), _bv = new THREE.Vector3(), _bs = new THREE.Vector3(), _cp = new THREE.Vector3(), _oh = new THREE.Vector3(), _op = new THREE.Vector3();
// vẽ một chiến thuyền + người trên thuyền. o: { row (đang chèo), crew (số hàng người chèo mỗi bên), dung: [[kind, clip, lx, lz, wpn], …] người đứng trên sàn, sink 0..1, nguyen }
function veThuyen(B, x, z, yaw, t, j, o = {}) {
  const level = tideNow, sk = o.sink || 0, S = B.s;
  const y = level - sk * 3.2 + Math.sin(t * 1.3 + j) * 0.05, roll = Math.sin(t * 1.1 + j) * 0.02 + sk * 0.25;
  tmpE.set(sk * 0.12, yaw, roll, 'YXZ'); _bq.setFromEuler(tmpE); _bv.set(x, y, z); _bs.setScalar(S);
  const M = tmpM.compose(_bv, _bq, _bs).clone(); B.put(M);
  if (sk > 0.85) return M;
  boatFlag(M, o.nguyen, B === TNG ? 13 : B === TT4 ? 5.5 : 3.6, B === TNG ? -11 : B === TT4 ? -14 : -9.5);
  if (o.crew && !o.nguyen && B === TT2) {            // thuyền chiến nhỏ: mỗi người ngồi một mạn, chèo một mái dài bên mạn mình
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
        // bản chèo: ra ngoài mạn ~2,4 m, dưới mặt nước; quét trước – sau ngược chiều tay (đòn bẩy qua cọc chèo)
        _oe.set(s.trai ? 1 : -1, 0, 0).applyQuaternion(_bq); _od.set(0, 0, 1).applyQuaternion(_bq);
        const sw = clamp(-(_oh.x - _op.x) * _od.x - (_oh.z - _op.z) * _od.z, -1.2 * S, 1.2 * S);
        _oe2.copy(_op).addScaledVector(_oe, 2.3 * S).addScaledVector(_od, sw * 1.1); _oe2.y = level - 0.25 - 0.25 * Math.max(0, Math.sin(tt * 3 + ph * 20));
        oarTo(_oh, _oe2, S);
      }
    }
  }
  if (o.crew && !o.nguyen && B === TT4) {            // đại thuyền: người chèo ngồi trong khoang, mái chèo lớn thò ra lỗ chèo hai bên thân thuyền
    const ph = o.row === false ? 0 : t * 2.1;
    for (const s of B.seats) {
      const sg = s.trai ? 1 : -1, ak = o.row === false ? 0 : Math.sin(ph) * 0.38, e = o.row === false ? 0.2 : 0.42 + 0.14 * Math.cos(ph);
      _op.set(sg * 3.12, 1.3, s.z).multiplyScalar(S)   /* V1.3: lỗ chèo ở thân thuyền dưới sàn boong (y 2,13), cán chèo nằm trong khoang */.applyQuaternion(_bq).add(_bv);
      _oh.set(sg * Math.cos(ak) * Math.cos(e), -Math.sin(e), Math.sin(ak) * Math.cos(e)).applyQuaternion(_bq); _oh.multiplyScalar(-1.4 * S).add(_op);
      oarPut(_oh, _op, level, S);
    }
  }
  if (o.dung) for (const [kind, clip, lx, lz, wpn, tSeg] of o.dung) {
    const dy = B === TNG ? (B.box.san_chinh ? B.box.san_chinh.max.y : 2.1) : B === TT4 ? (lz < -8 && B.box.san_dai ? B.box.san_dai.max.y : B.box.boong ? B.box.boong.max.y : 1.4) : (Math.abs(lz) > 8.6 && B.box.san_mui_lai ? B.box.san_mui_lai.max.y : Math.abs(lx) < 1 ? 1.13 : 0.12);
    const p = _cp.set(lx, dy, lz).multiplyScalar(S).applyQuaternion(_bq).add(_bv);
    nvPut(kind, clip, t, rnd(j * 13 + lz, 7), p, yaw + (o.quay || 0), EXAG, wpn || null, tSeg || 0, j + Math.round(lz * 3), roll);
    if (clip === 'ban' && o.dich) shoot(p.x, p.y + 2.2, p.z, o.dich.x, o.dich.z, o.dich.r || 30);
  }
  return M;
}
//@@ s20
// tướng (proxy để máy quay bám theo; hình vẽ qua nvPut)
const QT = proxy(), NDU = proxy(), QK = proxy(), QTO = proxy(), TUONG_NG = proxy();
//@@ s21

//@@ s22
const [TT2, TT4, TNG] = await Promise.all([thuyenTai('units/thuyen-tran.glb', NB + 2, EXAG * 0.75, 0.85), thuyenTai('units/thuyen-tran-lon.glb', 4, EXAG * 0.65, 0.85), thuyenTai('units/thuyen-nguyen.glb', 24, EXAG * 0.7, 0.55, /^$/)]);
for (const B of [TT2, TT4, TNG]) LAYER.nv.push(...B.parts);
LAYER.nv.push(oarCan, oarBan);
// cây dựng bằng Blender (kho chung vat-dung/CayTanRong, CayDua — bản LOD2 ~420 tam giác) thay cây khối; cỏ bụi quanh bãi bồi, bến, đồn, đường hành quân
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
} catch (e) { console.warn('cây', e); }
{
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const c = cv.getContext('2d');
  for (let k = 0; k < 46; k++) { const x0 = 10 + Math.random() * 108, h = 50 + Math.random() * 70, bend = (Math.random() - 0.5) * 40; c.strokeStyle = `hsl(${55 + Math.random() * 25},${22 + Math.random() * 18}%,${20 + Math.random() * 18}%)`; c.lineWidth = 1.2 + Math.random() * 1.6; c.beginPath(); c.moveTo(x0, 128); c.quadraticCurveTo(x0 + bend * 0.3, 128 - h * 0.6, x0 + bend, 128 - h); c.stroke(); }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const gm = new THREE.MeshLambertMaterial({ map: tx, alphaTest: 0.4, side: THREE.DoubleSide }); clipList.push(gm);
  const gg = mergeGeometries([0, 1, 2].map((k) => new THREE.PlaneGeometry(1.8, 1.1).translate(0, 0.5, 0).rotateY(k * Math.PI / 3)), false);
  const P = [], tryAdd = (x, z) => { if (!isWater(x, z) && Math.hypot(x, z) < R - 20) P.push([x, z]); };
  let sd = 7; const r = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
  for (const F of [FHT, FCD]) for (let k = 0; k < 2600; k++) { const a = (r() - 0.5) * 900, b = (r() - 0.5) * 700 + 80; const p = fl(F, a, b); if (Math.abs(a) < F.w / 2 + 4 && Math.abs(b) < F.d / 2 + 4 && r() < 0.8) continue; tryAdd(p.x, p.z); }
  for (const [s0, s1, lat] of [[S_CD - 1800, S_CD + 600, 1], [S_HT - 400, S_HT + 400, 1], [S_HT - 500, S_HT + 500, -1]]) for (let k = 0; k < 1500; k++) { const s_ = lerp(s0, s1, r()), p = rv(s_, lat * (bo(s_, lat) + r() * 160)); tryAdd(p.x, p.z); }
  for (let k = 0; k < 500; k++) tryAdd(CP.x + (r() - 0.5) * 160, CP.z + (r() - 0.5) * 160);
  const co = new THREE.InstancedMesh(gg, gm, P.length), col = new THREE.Color();
  P.forEach(([x, z], i) => { dummy.position.set(x, hG(x, z) - 0.05, z); dummy.rotation.set(0, r() * 6.28, 0); dummy.scale.set(0.6 + r() * 0.7, 0.5 + r() * 0.6, 0.6 + r() * 0.7); dummy.updateMatrix(); co.setMatrixAt(i, dummy.matrix); const v = 0.6 + r() * 0.3; co.setColorAt(i, col.setRGB(v, v * 0.95, v * 0.75)); });
  co.instanceMatrix.needsUpdate = true; scene.add(co); LAYER.cay.push(co);
}
// ================================================================== DIỄN BIẾN (giây phim)
// C01 0 · C02 54.8 · C03 116 · C04 186.5 · C05 254.8 · C06 311 · C07 386.8 · C08 436 · C09 496 · C10 574.6 · C11 641.3 · C12 715.7 · hết 792
const SHOOT = { n: 0, a: new Float32Array(600 * 3), tg: new Float32Array(600 * 3) };   // người đang bắn trong khung hình: vị trí + đích
function shoot(x, y, z, tx, tz, r) { if (SHOOT.n >= 600) return; const k = SHOOT.n++ * 3; SHOOT.a[k] = x; SHOOT.a[k + 1] = y; SHOOT.a[k + 2] = z; SHOOT.tg[k] = tx; SHOOT.tg[k + 1] = r; SHOOT.tg[k + 2] = tz; }
// ---- hạm đội Trần đánh Hàm Tử (từ hạ lưu ngược lên; thuyền 0..15 + soái thuyền Trần Nhật Duật) và Chương Dương (thuyền 16..33 + soái thuyền Trần Quang Khải)
function doiHinh(S0, bw, lat, k, cot = 4) { const r = Math.floor(k / cot), c = k % cot; return { ds: r * 70 + (c % 2) * 22, off: lat * bw * (0.12 + 0.17 * c) }; }
const HT_F = Array.from({ length: 16 }, (_, k) => ({ k, ...doiHinh(S_HT, BO_HT, -1, k), beach: k < 6 }));
const CD_F = Array.from({ length: 18 }, (_, k) => ({ k, ...doiHinh(S_CD, BO_CD, 1, k), beach: k < 7 }));
// điểm đổ bộ: tâm thuyền dừng cách mép đất ~16 m để mũi thuyền vừa chạm bờ (không chạy thuyền lên đất)
const beachPt = (F, bw, k, n) => { let o = (k - (n - 1) / 2) * 44; for (const a of [-60, 60]) if (Math.abs(o - a) < 26) o = a + (o < a ? -26 : 26);   // V1.3: tránh hai bến gỗ (a = ±60) để thuyền không xuyên cầu
  const s = F.s + o; return { s, p: rv(s, F.lat * (bo(s, F.lat) - 25)) }; };
HT_F.forEach((b) => { if (b.beach) b.bp = beachPt(FHT, BO_HT, b.k, 6); });
CD_F.forEach((b) => { if (b.beach) b.bp = beachPt(FCD, BO_CD, b.k, 7); });
// thuyền Nguyên neo trước đồn
const NG_BOAT = [];
for (const [F, bw, n] of [[FHT, BO_HT, 5], [FCD, BO_CD, 6]]) for (let k = 0; k < n; k++) { let o = (k - (n - 1) / 2) * 62; for (const a of [-60, 60]) if (Math.abs(o - a) < 26) o = a + (o < a ? -26 : 26); const s = F.s + o, p = rv(s, F.lat * (bo(s, F.lat) - 40)); NG_BOAT.push({ F, k, x: p.x, z: p.z, yaw: Math.atan2(p.dx, p.dz) + (k % 2 ? Math.PI : 0), sinkT: F === FHT ? (k === 1 ? 352 : k === 3 ? 360 : 1e9) : (k === 2 ? 530 : k === 4 ? 541 : 1e9) }); }
function fleetPos(F0, f, t, sA, sB, tA, tB) {             // thuyền tiến từ sA tới sB trong [tA, tB] (s tính tới đồn)
  const u = sstep(tA, tB, t), s = F0.s + lerp(sA, sB, u) + f.ds, p = rv(s, f.off); return { x: p.x, z: p.z, yaw: Math.atan2(-p.dx, -p.dz), mv: u > 0 && u < 1 };
}
// điểm mặt sông trước đồn (đích tên của thuyền Nguyên bắn ra)
const songTruoc = (F, d) => rv(F.s, F.lat * (bo(F.s, F.lat) - d));
// xếp chỗ thuyền: đẩy các thuyền chạm nhau ra xa (thuyền Nguyên neo cố định), rồi kéo thuyền về phía giữa dòng nếu mũi / lái chạm đất
const _wet = (x, z) => hG(x, z) < tideNow - 0.35;
// V1.3: không cho thuyền xuyên bến gỗ: đẩy ra ngoài đầu cầu (mềm, thuyền vòng qua); thuyền đã cập bờ thì đẩy ngang
function tranhBen(A) {
  for (const P of PIERS) { const dx = A.x - P.x, dz = A.z - P.z, cY = Math.cos(P.Y), sY = Math.sin(P.Y), lx = dx * cY - dz * sY, lz = dx * sY + dz * cY, r = A.yaw - P.Y, h = A.B.len * 0.46, w = A.B.len * 0.11;
        const ex = Math.abs(Math.sin(r)) * h + Math.abs(Math.cos(r)) * w, ez = Math.abs(Math.cos(r)) * h + Math.abs(Math.sin(r)) * w, lim = 3.3 + ex;
        if (lz + ez < 0 || lz - ez > 53) continue;
        if (A.o.beached) { if (Math.abs(lx) < lim) { const nx = (lx < 0 ? -lim : lim) - lx; A.x += nx * cY; A.z -= nx * sY; } continue; }
        const need = (53 + ez) * Math.min(1, Math.max(0, (lim + 30 - Math.abs(lx)) / 30));
        if (lz < need) { const nz = need - lz; A.x += nz * sY; A.z += nz * cY; } }
}
function giaiCho(Q, NGS) {
  for (let it = 0; it < 4; it++) {
    for (let a = 0; a < Q.length; a++) {
      const A = Q[a], ra = A.B.len * 0.36, fa = A.o.beached;
      for (let b = a + 1; b < Q.length; b++) { const Bq = Q[b], fb = Bq.o.beached; if (fa && fb) continue; const rb = Bq.B.len * 0.36, dx = Bq.x - A.x, dz = Bq.z - A.z, d = Math.hypot(dx, dz) || 0.01, o = ra + rb - d; if (o > 0) { const ka = fa ? 0 : fb ? 1 : 0.5, kb = 1 - ka; A.x -= dx / d * o * ka; A.z -= dz / d * o * ka; Bq.x += dx / d * o * kb; Bq.z += dz / d * o * kb; } }
      tranhBen(A);
      if (!fa) for (const N of NGS) { const dx = A.x - N.x, dz = A.z - N.z, d = Math.hypot(dx, dz) || 0.01, o = ra + TNG.len * 0.4 - d; if (o > 0) { A.x += dx / d * o; A.z += dz / d * o; } }
    }
  }
  for (const A of Q) {
    const h = A.B.len * 0.46, hb = A.o.beached ? h * 0.55 : h, ww = A.B === TT4 ? 0.12 : 0.1;
    for (let k = 0; k < 60; k++) {
      const sx = Math.sin(A.yaw) * h, sz = Math.cos(A.yaw) * h, bx = Math.sin(A.yaw) * hb, bz = Math.cos(A.yaw) * hb, wx = Math.cos(A.yaw) * A.B.len * ww, wz = -Math.sin(A.yaw) * A.B.len * ww;
      if (_wet(A.x + bx, A.z + bz) && _wet(A.x - sx, A.z - sz) && _wet(A.x, A.z) && _wet(A.x + wx, A.z + wz) && _wet(A.x - wx, A.z - wz)) break;
      const c = rv(sNear(A.x, A.z), 0), dx = c.x - A.x, dz = c.z - A.z, d = Math.hypot(dx, dz) || 1; A.x += dx / d * 3; A.z += dz / d * 3;
    }
    tranhBen(A);
  }
}
// lính trên boong đại thuyền: chỉ cung thủ và lính giáo (người chèo ở trong khoang)
const BOONG = (ban, co) => [['linh-ban-cung', ban, 2.2, 12], ['linh-ban-cung', ban, -2.2, 12], ['linh-ban-cung', ban, 2.3, 6], ['linh-ban-cung', ban, -2.3, 6], ['linh-ban-cung', ban, 2.3, 0], ['linh-ban-cung', ban, -2.3, 0],
  ['linh-tran-giao', 'dung', 1.0, 14.5], ['linh-tran-giao', 'dung', -1.0, 14.5], ['linh-tran-giao', 'dung', 1.1, 9], ['linh-tran-giao', 'dung', -1.1, 3], ['linh-tran-giao', 'dung', 1.1, -2.5], ['linh-tran-giao', co ? 'dung' : 'dung', -1.6, -3.5, co ? 'co' : null]];
const ARCH = (clip, lz = 9.8) => [['linh-ban-cung', clip, 0.7, lz], ['linh-ban-cung', clip, -0.7, -lz], ['linh-ban-cung', clip, 0.9, -lz + 1.2]];
function updateRiver(t, level) {
  TT2.begin(); TT4.begin(); TNG.begin(); oarCan.count = oarBan.count = 0; for (const b of boats) b.vis = false;
  const Q = [], NGS = [];
  const put = (j, x, z, yaw, B = TT2, o = {}) => { Q.push({ j, x, z, yaw, B, o }); };
  // C01: một chiến thuyền lướt trên sông buổi sớm (0–54); C03: thuyền Trần lui về hạ lưu (116–186)
  if (t < 56) { const s = S_HT - 900 + t * 5, p = rv(s, 60); put(36, p.x, p.z, Math.atan2(p.dx, p.dz), TT2, { crew: 10, dung: ARCH('dung') }); }
  if (t >= 116 && t < 187) for (let j = 0; j < 4; j++) { const s = S_CD - 300 + (t - 116) * 4.5 + j * 80, p = rv(s, 120 - (j % 2) * 90); put(36 + j, p.x, p.z, Math.atan2(p.dx, p.dz), TT2, { crew: 10 }); }
  // C02–C03: thuyền vận tải quân Nguyên ngược sông
  if (t >= 90 && t < 186) for (let j = 0; j < 3; j++) { const s = S_HT + 600 - (t - 90) * 3.2 + j * 90, p = rv(s, -150 + j * 60); veThuyen(TNG, p.x, p.z, Math.atan2(-p.dx, -p.dz), t, 50 + j, { nguyen: true }); }
  // ---- Hàm Tử
  const htOn = t >= 254 && t < 400, cdOn = t >= 386 && t < 650;
  for (const b of NG_BOAT) {
    const on = (b.F === FHT && t >= 186 && t < 400) || (b.F === FCD && ((t >= 116 && t < 186) || (t >= 400 && t < 600)));
    if (!on) continue; const sk = sstep(b.sinkT, b.sinkT + 12, t); if (sk < 0.5) NGS.push(b);
    const fight = (b.F === FHT && t > 320 && t < 372) || (b.F === FCD && t > 500 && t < 556), d = songTruoc(b.F, 200);
    veThuyen(TNG, b.x, b.z, b.yaw, t, 60 + b.k + (b.F === FCD ? 10 : 0), { nguyen: true, sink: sk, dich: sk < 0.3 ? { x: d.x, z: d.z, r: 70 } : null, dung: fight ? [['linh-nguyen-no', 'ban', 1.8, 2], ['linh-nguyen-no', 'ban', -1.8, -2], ['linh-nguyen-no', 'ban', 1.5, 8], ['thuy-binh-nguyen', 'dam', 0, 6]] : [['thuy-binh-nguyen', 'dung', 0, 5]] });
  }
  const tranBoat = (F, f, j0, tA, tLand, tWin, NGi, pre) => {
    let q, row = true, crew = 10, dung = ARCH('dung'), dich = null, beached = false;
    q = pre(t);
    if (t >= tA - 13 && t < tA + 9) { dung = ARCH('ban'); dich = { x: F.B.x, z: F.B.z, r: 60 }; }
    if (t >= tA) {
      const st = pre(tA);
      if (f.beach) { const u = sstep(tA, tLand, t), e = f.bp.p; q = { x: lerp(st.x, e.x, u), z: lerp(st.z, e.z, u), yaw: Math.atan2(e.x - st.x, e.z - st.z) }; if (u >= 1) { row = false; crew = 0; dung = null; beached = true; } }
      else {   // vây đánh thuyền Nguyên: cung thủ bắn sang thuyền giặc
        const ng = NG_BOAT[NGi(f.k)], a = (f.k % 2 ? 1 : -1) * (1.2 + f.k * 0.37) + (t - tA) * 0.025, r = 70 + (f.k % 3) * 14, x = ng.x + Math.cos(a) * r, z = ng.z + Math.sin(a) * r, w = sstep(tA, tA + 16, t);
        q = { x: lerp(st.x, x, w), z: lerp(st.z, z, w), yaw: Math.atan2(ng.x - x, ng.z - z) + Math.PI / 2 };
        if (t < tWin) { dung = ARCH('ban'); dich = { x: ng.x, z: ng.z, r: 10 }; } else dung = ARCH('dung'); row = t < tWin;
      }
    }
    put(j0 + f.k, q.x, q.z, q.yaw, TT2, { crew, row, dung, dich, beached });
  };
  if (htOn) HT_F.forEach((f) => tranBoat(FHT, f, 0, 336, 350, 372, (k) => k % 5, (tt) => (tt < 306 ? fleetPos(FHT, f, tt, 620, 380, 256, 306) : fleetPos(FHT, f, tt, 380, 120, 306, 336))));
  if (t >= 254 && t < 400) {                                   // soái thuyền Trần Nhật Duật
    const st = { ds: -90, off: -BO_HT * 0.55 }, q = t < 336 ? fleetPos(FHT, st, t, 760, 260, 256, 336) : fleetPos(FHT, st, 336, 760, 260, 256, 336);
    put(34, q.x, q.z, q.yaw, TT4, { crew: 10, row: t < 336, dung: BOONG(t > 323 && t < 345 ? 'ban' : 'dung', true), dich: { x: FHT.B.x, z: FHT.B.z, r: 60 }, tuong: NDU });
  } else NDU.visible = false;
  // ---- Chương Dương: hạm đội Trần tập kết ở hạ lưu (C07–C08), đánh bến (C09)
  if (cdOn) CD_F.forEach((f) => tranBoat(FCD, f, 16, 516, 526, 556, (k) => 5 + (k % 6), (tt) => (tt < 498 ? (tt < 436 ? fleetPos(FCD, f, tt, 2200, 900, 388, 436) : fleetPos(FCD, f, tt, 900, 760, 436, 496)) : fleetPos(FCD, f, tt, 760, 120, 498, 516))));
  if (t >= 386 && t < 650) {                                   // soái thuyền Trần Quang Khải
    const st = { ds: -120, off: BO_CD * 0.5 };
    const q = t < 498 ? (t < 436 ? fleetPos(FCD, st, t, 2300, 1000, 388, 436) : fleetPos(FCD, st, t, 1000, 880, 436, 496)) : fleetPos(FCD, st, t, 880, 330, 498, 520);
    put(35, q.x, q.z, q.yaw, TT4, { crew: 10, row: t < 520 && !(t > 440 && t < 496), dung: BOONG(t > 505 && t < 522 ? 'ban' : 'dung', true), dich: { x: FCD.B.x, z: FCD.B.z, r: 60 }, tuong: QK });
  } else QK.userData.boat = false;
  // C12: thuyền neo yên bên bến Chương Dương, cờ Trần
  if (t >= 716) for (let j = 0; j < 6; j++) { const s = S_CD + (j - 2.5) * 70, p = rv(s, bo(s, 1) - 30); put(j, p.x, p.z, Math.atan2(p.dx, p.dz), TT2, { crew: 10, row: false }); }
  giaiCho(Q, NGS);
  for (const q of Q) {
    if (q.j < NB) Object.assign(boats[q.j], { x: q.x, y: level, z: q.z, yaw: q.yaw, vis: true });
    veThuyen(q.B, q.x, q.z, q.yaw, t, q.j, q.o);
    if (q.o.tuong) {                                           // tướng đứng hiên ngang giữa boong soái thuyền, trước lầu lái
      const G = q.o.tuong, B = q.B; _cp.set(0, B.box.boong ? B.box.boong.max.y - 0.02 : 1.4, -6.2).multiplyScalar(B.s).applyQuaternion(_bq).add(_bv);
      G.position.copy(_cp); G.rotation.set(0, q.yaw, 0); G.visible = G === NDU ? true : t < 520 || t > 570; if (G === QK) G.userData.boat = true;
    }
  }
  TT2.end(); TT4.end(); TNG.end(); oarCan.instanceMatrix.needsUpdate = oarBan.instanceMatrix.needsUpdate = true;
}
// ---- quân trên bộ: đồn Nguyên, đổ bộ, giáp chiến, tháo chạy; đoàn kỵ binh Nguyên; quân Trần hành quân
// ---- quân trên bộ (V1.2): ra vào đồn qua CỔNG (cổng trước nhìn ra sông, cổng sau để rút chạy), không đi xuyên rào / chông / lều.
// Giáp lá cà: lính giáo, kiếm hai bên đứng ĐỐI MẶT theo từng cột; quân Trần dồn 2–3 người vào một lính Nguyên, hạ xong tiến lên hàng sau; cung thủ đứng xa ở hai cánh.
const DANH = ['dam', 'chem', 'chem2', 'chem3'], DANH_GIAO = ['dam', 'dam', 'chem', 'dam'],   // V1.3: lính giáo đâm là chính
  DANH_NG = ['do', 'chem', 'trung', 'dam', 'chem3', 'do'];
const locF = (F, x, z) => { const dx = x - F.x, dz = z - F.z; return { a: F.cs * dx - F.sn * dz, b: F.sn * dx + F.cs * dz }; };
const GA = 9;                                        // nửa bề rộng lối đi qua cổng (cổng rộng 32 m)
// đi trong đồn theo lối trống: ra lối ngang gần nhất (giữa hai hàng lều), theo lối dọc giữa đồn (không có lều), rồi tới đích
const LOI = [-46, -22, 2, 26, 50, 62], loiGan = (b) => LOI.reduce((x, y) => (Math.abs(y - b) < Math.abs(x - b) ? y : x));
const trongDon = (F, a0, b0, a1, b1, clip) => { const P = [[a0, loiGan(b0)], [clamp(a0, -4, 4), loiGan(b0)], [clamp(a1, -4, 4), loiGan(b1)], [a1, loiGan(b1)], [a1, b1]]; return P.map(([a, b]) => { const q = fl(F, a, b); return ['go', q.x, q.z, clip]; }); };
// các bước đi từ (a, b) qua cổng trước (b > 0) hoặc cổng sau (b < 0) — trong ↔ ngoài
const quaCong = (F, a, front, clip, ra = true) => { const hd = F.d / 2, ag = clamp(a, -GA, GA), sg = front ? 1 : -1, p = [fl(F, ag, sg * (hd - 7)), fl(F, ag, sg * (hd + 9))]; if (!ra) p.reverse(); return p.map((q) => ['go', q.x, q.z, clip]); };
// tháo chạy: từ trước đồn vào cổng trước, theo lối giữa (không lều), ra cổng sau rồi chạy xa
const thaoChay = (F, a, b, i, seed, fromFront) => { const hd = F.d / 2, ag = clamp(a, -GA, GA), run = fl(F, a * 1.3 + (rnd(i, seed + 4) - 0.5) * 60, -hd - 380 - rnd(i, seed + 5) * 200), st = [];
  if (fromFront) st.push(...quaCong(F, a, true, 'chay', false), ...trongDon(F, ag, hd - 7, ag, -hd + 7, 'chay')); else st.push(...trongDon(F, a, b, ag, -hd + 7, 'chay'));
  st.push(...quaCong(F, ag, false, 'chay', true), ['go', run.x, run.z, 'chay'], ['to', 1e6, 'dung']); return st; };
const NCOL = 22, NROW = 4;
const slotAB = (F, c, r) => ({ a: (c - (NCOL - 1) / 2) * 7.6, b: F.d / 2 + 31 - r * 3.6 });
const danhLuan = (steps, list, t0, t1, yaw, k) => { let t = t0; for (let n = 0; t < t1 - 0.01; n++) { const d = 2.4 + ((k * 7 + n * 3) % 5) * 0.6; t = Math.min(t1, t + d); steps.push(['to', t, list[(k + n) % list.length], yaw]); } };
function tranDia(F, FL, tAlarm, tLand, tRout, tWin, seed, st0, n) {
  const hd = F.d / 2, NG = [], TR = [];
  // quân Nguyên trong đồn
  const ng = Array.from({ length: n }, (_, i) => { const kind = i % 5 === 0 ? 'linh-nguyen-no' : i % 2 ? 'linh-nguyen-giao' : 'linh-nguyen-giao2';
    const a = ((Math.floor(i / 5) % 28) - 13.5) * 7 + (rnd(i, seed) - 0.5) * 2, b = [-46, -22, 2, 26, 50][i % 5] + (rnd(i, seed + 9) - 0.5) * 2; return { i, kind, a, b }; });   // đứng trên các lối giữa hai hàng lều
  const melee = ng.filter((u) => u.kind !== 'linh-nguyen-no'), no = ng.filter((u) => u.kind === 'linh-nguyen-no');
  // quân Trần đổ bộ (giáo / cung) — điểm nhảy lên bờ
  const tr = []; FL.filter((f) => f.beach).forEach((f) => { const e = f.bp.p, st = st0(f), yb = Math.atan2(e.x - st.x, e.z - st.z), sx = Math.sin(yb), cz = Math.cos(yb), deckY = tideAt(tLand) + 1.13 * BOAT_S;
    for (let i = 0; i < 12; i++) { const r3 = Math.floor(i / 3), kind = r3 === 3 ? 'linh-ban-cung' : r3 === 0 ? 'linh-tran-giao' : 'linh-tran-guom',   // V1.3: hàng đầu giáo, hai hàng gươm, hàng cuối cung
      lat = ((i % 3) - 1) * 1.1, fw = TT2.len * 0.5 - 2.5 - Math.floor(i / 3) * 1.6;
      const p0 = { x: e.x + sx * fw + cz * lat, z: e.z + cz * fw - sx * lat }, s0 = rv(f.bp.s + ((i % 6) - 2.5) * 2.4, F.lat * (bo(f.bp.s, F.lat) - 3 + Math.floor(i / 6) * 2));
      tr.push({ f, i, id: f.k * 12 + i, kind, p0, s0, yb, deckY, tJ: tLand + 0.3 + i * 0.32, a: locF(F, s0.x, s0.z).a }); } });
  const trM = tr.filter((u) => u.kind !== 'linh-ban-cung').sort((x, y) => x.a - y.a), trB = tr.filter((u) => u.kind === 'linh-ban-cung');
  // cột c: ai đánh cột này, tới lúc nào
  const col = Array.from({ length: NCOL }, () => ({ who: [], arr: 1e9 }));
  trM.forEach((u, j) => { const c = Math.min(NCOL - 1, Math.floor(j * NCOL / trM.length)); u.c = c; u.m = col[c].who.length; col[c].who.push(u); });
  for (const u of trM) {                             // đường tới chỗ đánh hàng đầu: tính giờ tới
    const S = slotAB(F, u.c, 0), cnt = col[u.c].who.length, q = fl(F, S.a + (u.m - (cnt - 1) / 2) * 1.4, S.b + 1.9 + (u.m % 2) * 0.5);
    u.L0 = lich(u.p0.x, u.p0.z, u.yb, 0, [['to', u.tJ, 'dung', u.yb, u.deckY], ['jump', u.s0.x, u.s0.z, 0.75, u.deckY], ['go', q.x, q.z, 'chay']]); col[u.c].arr = Math.min(col[u.c].arr, u.L0.tEnd);
  }
  // giờ ngã của lính Nguyên theo cột: hàng trước ngã trước, cột chưa ai tới thì đứng đánh tới lúc vỡ trận
  const slotOf = new Map(); let k = 0;
  for (let r = 0; r < NROW; r++) for (let c = 0; c < NCOL; c++) { const u = melee[k++]; if (!u) break; slotOf.set(c + ',' + r, u); u.c = c; u.r = r; }
  for (let c = 0; c < NCOL; c++) { let t = col[c].arr, alive = true; for (let r = 0; r < NROW; r++) { const u = slotOf.get(c + ',' + r); if (!u) continue; u.tHit = 1e9;
    if (alive && col[c].who.length && rnd(u.i, seed + 2) < 0.72) { t += 2.5 + rnd(u.i, seed + 3) * 4.5; if (t < tRout - 0.5) u.tHit = t; else alive = false; } else alive = false; } }
  // lính Nguyên: ra cổng trước, vào chỗ đứng, đánh, ngã hoặc tháo chạy qua cổng sau
  for (const u of melee) { if (u.c === undefined) { u.c = u.i % NCOL; u.r = NROW; u.tHit = 1e9; }
    const S = slotAB(F, u.c, u.r), q = fl(F, S.a, S.b), yawR = F.yaw, tA = tAlarm + rnd(u.i, seed + 6) * 4;
    const st = [['to', tA, 'dung', F.yaw + Math.PI], ...trongDon(F, u.a, u.b, clamp(u.a, -GA, GA), F.d / 2 - 12, 'chay'), ...quaCong(F, u.a, true, 'chay', true), ['go', q.x, q.z, 'chay'], ['to', tLand + 4, 'dung', yawR]];
    const tEnd = u.tHit < 1e8 ? u.tHit : tRout + rnd(u.i, seed + 7) * 3; danhLuan(st, DANH_NG, tLand + 4, tEnd, yawR, u.i);
    if (u.tHit < 1e8) st.push(['die', u.i % 2 ? 'nga' : 'chet']); else st.push(...thaoChay(F, S.a, S.b, u.i, seed, true));
    NG.push({ kind: u.kind, L: lich(fl(F, u.a, u.b).x, fl(F, u.a, u.b).z, F.yaw + Math.PI, 0, st), i: u.i, F }); }
  // nỏ thủ Nguyên: đứng sau rào, bắn qua rào ra sông
  no.forEach((u, j) => { const a = (j - (no.length - 1) / 2) * (F.w - 30) / Math.max(1, no.length - 1), q = fl(F, a, hd - 5);
    const st = [['to', tAlarm + rnd(u.i, seed + 6) * 4, 'dung', F.yaw + Math.PI], ...trongDon(F, u.a, u.b, a, hd - 5, 'chay'), ['to', tRout - 1 + rnd(u.i, seed + 7) * 2, 'ban', F.yaw]];
    if (rnd(u.i, seed + 8) < 0.35) st.push(['die', 'nga']); else st.push(...thaoChay(F, a, hd - 5, u.i, seed, false));
    NG.push({ kind: u.kind, L: lich(fl(F, u.a, u.b).x, fl(F, u.a, u.b).z, F.yaw + Math.PI, 0, st), i: u.i, F, shootT: 1 }); });
  // quân Trần giáo: đánh lính hàng đầu của cột, hạ xong tiến lên đánh hàng sau; vỡ trận thì vào đồn qua cổng trước
  for (const u of trM) {
    const st = [['to', u.tJ, 'dung', u.yb, u.deckY], ['jump', u.s0.x, u.s0.z, 0.75, u.deckY]], cnt = col[u.c].who.length, dead = rnd(u.id, seed + 3) < 0.06, tDie = u.L0.tEnd + 6 + rnd(u.id, seed + 9) * 14;
    let t = u.L0.tEnd, done = false;
    for (let r = 0; r < NROW && !done; r++) { const v = slotOf.get(u.c + ',' + r); if (!v) break; const S = slotAB(F, u.c, r), q = fl(F, S.a + (u.m - (cnt - 1) / 2) * 1.4, S.b + 1.9 + (u.m % 2) * 0.5), vq = fl(F, S.a, S.b);
      st.push(['go', q.x, q.z, 'chay']); const yw = Math.atan2(vq.x - q.x, vq.z - q.z), tE = Math.min(v.tHit < 1e8 ? v.tHit + 0.6 : tRout + 1, dead ? tDie : 1e9);
      danhLuan(st, u.kind === 'linh-tran-giao' ? DANH_GIAO : DANH, Math.max(t, 0), tE, yw, u.id + r); t = tE; if (dead && t >= tDie - 0.01) done = 'chet'; else if (!(v.tHit < 1e8)) done = true; }
    if (done === 'chet') st.push(['die', 'nga']);
    else { const ag = clamp(locF(F, u.s0.x, u.s0.z).a, -GA, GA), ia = (((u.id * 7) % 48) - 23.5) * 4, ib = [-46, -22, 2, 26][u.id % 4] + (rnd(u.id, seed + 1) - 0.5) * 2; st.push(['to', tWin, 'dung'], ...quaCong(F, ag, true, 'di', false), ...trongDon(F, ag, F.d / 2 - 7, ia, ib, 'di'), ['to', 1e6, 'dung']); }
    TR.push({ kind: u.kind, L: lich(u.p0.x, u.p0.z, u.yb, 0, st), i: u.id, F, cờ: u.i === 0 && u.f.k % 3 === 0 });
  }
  // cung thủ Trần: đứng xa ở hai cánh trên bãi, bắn vào đồn
  trB.forEach((u, j) => { const sg = locF(F, u.s0.x, u.s0.z).a < 0 ? -1 : 1, q = fl(F, sg * (F.w / 2 + 18 + (j % 4) * 5 + rnd(u.id, seed) * 4), hd + 18 + Math.floor(j / 4) % 4 * 5);
    const st = [['to', u.tJ, 'dung', u.yb, u.deckY], ['jump', u.s0.x, u.s0.z, 0.75, u.deckY], ['go', q.x, q.z, 'chay'], ['to', tWin, 'ban', Math.atan2(F.x - q.x, F.z - q.z)], ['to', 1e6, 'dung']];
    TR.push({ kind: u.kind, L: lich(u.p0.x, u.p0.z, u.yb, 0, st), i: u.id, F }); });
  return { NG, TR };
}
const _ht = tranDia(FHT, HT_F, 318, 350, 366, 372, 11, (f) => fleetPos(FHT, f, 336, 380, 120, 306, 336), 110), _cd = tranDia(FCD, CD_F, 500, 526, 552, 557, 23, (f) => fleetPos(FCD, f, 516, 760, 120, 498, 516), 140);
const NGQ_HT = _ht.NG, NGQ_CD = _cd.NG, TQ_HT = _ht.TR, TQ_CD = _cd.TR;
// kỵ binh Nguyên: đoàn ngựa hành quân (C02), ngựa trong đồn tháo chạy qua cổng sau (C06, C09), rút về Bắc (C10)
const KB_C02 = Array.from({ length: 24 }, (_, i) => { const s = S_CD - 1600 + Math.floor(i / 3) * 12, o = 66 + (i % 3) * 5, p = rv(s, bo(s, 1) + o), q = rv(s + 1300, bo(s + 1300, 1) + o); return lich(p.x, p.z, 0, 62, [['go', q.x, q.z, 'kieu']], true); });
// bộ binh Nguyên đi sau đoàn kỵ (C02): hàng 5 người, đông và dài
const BB_C02 = Array.from({ length: 200 }, (_, i) => { const r = Math.floor(i / 5), c = i % 5, sA = S_CD - 1600 - 24 - r * 3.4, o = 60 + c * 3.2, a = rv(sA, bo(sA, 1) + o), b = rv(sA + 1300, bo(sA + 1300, 1) + o); return { kind: c === 4 || c === 0 ? 'linh-nguyen-no' : i % 2 ? 'linh-nguyen-giao' : 'linh-nguyen-giao2', co: i % 35 === 7, L: lich(a.x, a.z, 0, 62, [['go', b.x, b.z, 'di']]), i }; });
const KB_FORT = [];
for (const [F, tR] of [[FHT, 366], [FCD, 552]]) for (let i = 0; i < 6; i++) { const p0 = fl(F, -80 + i * 7, -46), m = fl(F, (i - 2.5) * 2.5, -46), p1 = fl(F, -100 + i * 9, -F.d / 2 - 900); KB_FORT.push({ F, i, L: lich(p0.x, p0.z, F.yaw, 0, [['to', tR + i * 0.6, 'dung', F.yaw + Math.PI / 2], ['go', m.x, m.z, 'kieu'], ...quaCong(F, (i - 2.5) * 2.5, false, 'phi', true), ['go', p1.x, p1.z, 'phi']], true) }); }
// đường đi men theo bờ sông (mỗi 40 m một điểm), tránh khỏi khu đồn: điểm nào rơi vào đồn thì đẩy ra trước cổng (giữa đồn và sông) hoặc ra sau đồn
const _boC = new Map(), boC = (s, lat) => { const s8 = Math.round(s / 8) * 8, k = s8 * 10 + lat; if (!_boC.has(k)) _boC.set(k, bo(s8, lat)); return _boC.get(k); };
function ngoaiDon(p, k, dc) { for (const F of [FHT, FCD]) { const { a, b } = locF(F, p.x, p.z); if (Math.abs(a) < F.w / 2 + 16 && b > -F.d / 2 - 18 && b < F.d / 2 + 12) return fl(F, a, b > 0 ? F.d / 2 + 12 + k * dc : -F.d / 2 - 18 - k * dc); } return p; }
const duongBo = (sA, sB, lat, off, k, dc) => { const n = Math.max(2, Math.ceil(Math.abs(sB - sA) / 40)), P = []; for (let i = 0; i <= n; i++) { const s = lerp(sA, sB, i / n); P.push(ngoaiDon(rv(s, lat * (boC(s, lat) + off)), k, dc)); } return P; };
const diTheo = (P, t0, clip, horse = false) => lich(P[0].x, P[0].z, 0, t0, P.slice(1).map((q) => ['go', q.x, q.z, clip]), horse);
// bộ binh Trần hành quân (C03 lui về Nam, C07 tiến lên Bắc, C11 về Thăng Long) — men bờ Tây; đội hình giãn: 5 hàng dọc cách 3,6 m, hàng ngang cách 4,2 m
const cot = (sA, sB, t0, n, off, clip, wpnEvery, cols = 5, dc = 3.6, dr = 4.2) => Array.from({ length: n }, (_, i) => { const r = Math.floor(i / cols), c = i % cols, sg = Math.sign(sB - sA); return { kind: r % 4 === 3 ? 'linh-ban-cung' : r % 4 === 0 ? 'linh-tran-giao' : 'linh-tran-guom', co: i % wpnEvery === 1 && r % 4 !== 3, L: diTheo(duongBo(sA - sg * r * dr, sB - sg * r * dr, 1, off + c * dc, cols - 1 - c, dc), t0, clip), i }; });
// kỵ binh Trần đi đầu đoàn quân (ngựa yếm đỏ)
const kyDau = (sA, sB, t0, n, off, cols = 3, dc = 6, dr = 7) => Array.from({ length: n }, (_, i) => { const r = Math.floor(i / cols), c = i % cols, sg = Math.sign(sB - sA); return { i, co: i === 1, L: diTheo(duongBo(sA + sg * (14 + 4 * dr) - sg * r * dr, sB + sg * (14 + 4 * dr) - sg * r * dr, 1, off + 1.8 + c * dc, cols - 1 - c, dc * 0.7), t0, 'kieu', true) }; });
const MARCH_C03 = cot(S_CD - 200, S_CD + 400, 118, 60, 12, 'di', 15);
const MARCH_C07 = cot(S_HT + 300, S_HT - 250, 390, 100, 40, 'di', 15), KY_C07 = kyDau(S_HT + 300, S_HT - 700, 390, 9, 40);
const MARCH_C11 = cot(S_CD + 100, S_CD - 700, 645, 100, 12, 'di', 12), KY_C11 = kyDau(S_CD + 100, S_CD - 1600, 645, 6, 12);
// rút quân Nguyên về Bắc (C10): ra cổng sau đồn Chương Dương, đi phía sau đồn (không xuyên rào, lều)
const RUT_C10 = Array.from({ length: 90 }, (_, i) => { const r = Math.floor(i / 4), c = i % 4, s0 = S_CD + 150 + r * 3.2; return { kind: i % 4 === 0 ? 'linh-nguyen-no' : 'linh-nguyen-giao', L: diTheo(duongBo(s0, s0 - 1500, 1, 245 + c * 3, c, 3), 576, 'di'), i }; });
const KB_C10 = Array.from({ length: 10 }, (_, i) => { const s = S_CD - 300 + Math.floor(i / 2) * 16; return diTheo(duongBo(s, s - 2400, 1, 262 + (i % 2) * 5, i % 2, 5), 578, 'kieu', true); });
function veLich(U, t, kind, vi, wpn) { const p = lichAt(U, t); _hp.set(p.x, (p.deck !== undefined ? p.deck : hG(p.x, p.z)) + p.jy, p.z); nvPut(kind, p.clip, t, rnd(vi, 3), _hp, p.yaw, farScale(_hp.x, _hp.y, _hp.z), wpn || null, p.tSeg, vi); return p; }
function updateLand(t) {
  // C02: đoàn kỵ binh Nguyên hành quân (ngựa đeo yếm chàm)
  if (t >= 56 && t < 116) { KB_C02.forEach((L, i) => { const p = lichAt(L, t); cuoiNgua('ngua-nguyen', 'ky-binh-nguyen', p.x, p.z, p.yaw, p.mv ? 'kieu' : 'dung', t, i, i === 1 || i === 23 ? 'co' : null); }); BB_C02.forEach((u) => veLich(u.L, t, u.kind, u.i, u.co ? 'co' : null)); }
  // C03: quân Trần lui về hạ lưu; C07: tiến lên Bắc; C11: về Thăng Long
  for (const [M, a, b] of [[MARCH_C03, 116, 187], [MARCH_C07, 387, 436], [MARCH_C11, 641, 716]]) if (t >= a && t < b) M.forEach((u) => veLich(u.L, t, u.kind, u.i, u.co ? 'co' : null));
  for (const [K, a, b] of [[KY_C07, 387, 436], [KY_C11, 641, 716]]) if (t >= a && t < b) K.forEach((u) => { const p = lichAt(u.L, t); cuoiNgua('ngua-tran', 'linh-tran-giao', p.x, p.z, p.yaw, p.mv ? 'kieu' : 'dung', t, 20 + u.i, u.co ? 'co' : null); });
  // C04: đêm bàn kế hoạch tại sở chỉ huy
  const c4 = t >= 186 && t < 255;
  QT.visible = c4 || (t >= 641 && t < 716); NDU.visible = NDU.visible || c4;
  if (c4) {
    place(QT, CP.x, CP.z - 2.7, 0); place(NDU, CP.x - 2.6, CP.z + 1.2, 2.1); if (!QK.userData.boat) place(QK, CP.x + 2.6, CP.z + 1.2, -2.1);
    nvPut('tran-quoc-tuan', t < 236 ? 'chiban' : 'dung', t, 0, QT.position, QT.rotation.y, EXAG, null);   // V1.3: cầm gươm chỉ lên sa bàn
    nvPut('tran-quoc-tuan', 'dung', t, 0.3, NDU.position, NDU.rotation.y, EXAG * 0.97, null, 0, 1);
    nvPut('tran-quang-khai', 'dung', t, 0.6, QK.position, QK.rotation.y, EXAG, null);
    for (let k = 0; k < 6; k++) { const a = k * 1.05, p = V3(CP.x + Math.sin(a) * 9, 0, CP.z + Math.cos(a) * 9); p.y = hG(p.x, p.z); nvPut(k % 2 ? 'linh-tran-giao' : 'linh-ban-cung', 'dung', t, k * 0.2, p, a + Math.PI, EXAG, null, 0, k); }
    // sứ giả lên thuyền (C04-S05)
    for (let k = 0; k < 8; k++) { const s = CPs - 40 + k * 4, a = rv(s, CPB + 60), b = rv(s, CPB - 4); const L = lich(a.x, a.z, 0, 232 + k * 1.2, [['go', b.x, b.z, 'di']]); veLich(L, t, k % 2 ? 'linh-tran-guom' : 'linh-tran-giao', k); }
  }
  cpLamp.intensity = c4 ? 30 : 0;
  // Trần Nhật Duật / Trần Quang Khải đứng chỉ huy trên soái thuyền
  if (NDU.visible && !c4) nvPut('tran-quoc-tuan', t > 312 && t < 372 ? 'chihuy' : 'dung', t, 0.3, NDU.position, NDU.rotation.y, EXAG * 0.97, null, 0, 1);
  if (QK.userData.boat && QK.visible) nvPut('tran-quang-khai', (t > 496 && t < 520) || (t > 456 && t < 470) ? 'chihuy' : 'dung', t, 0.6, QK.position, QK.rotation.y, EXAG, null);
  // Trần Quang Khải lên bến chỉ huy đòn quyết định (C09, 520–575) — đứng sau tuyến giáp chiến
  if (t >= 520 && t < 575) { const p = fl(FCD, 30, FCD.d / 2 + 70); place(QK, p.x, p.z, FCD.yaw + Math.PI); QK.visible = true; nvPut('tran-quang-khai', t > 543 && t < 552 ? 'chihuy' : 'dung', t, 0.6, QK.position, QK.rotation.y, EXAG, null); }
  // Hoài Văn hầu Trần Quốc Toản cầm cờ "Phá cường địch, báo hoàng ân" (C08 trên thuyền, C09 dẫn cánh quân lên bến)
  QTO.visible = false;
  if (t >= 520 && t < 575) { const L = (TQ_CD.find((u) => u.cờ) || TQ_CD[0]).L, p = lichAt(L, t); place(QTO, p.x + 3, p.z + 3, p.yaw); nvPut('linh-tran-giao', DANH.includes(p.clip) ? 'dung' : p.clip, t, 0.1, QTO.position, p.yaw, EXAG * 1.04, 'co', p.tSeg, 777); }
  // đồn Hàm Tử, đồn Chương Dương
  for (const [Q, tA, tB] of [[NGQ_HT, 186, 400], [NGQ_CD, 400, 600]]) if (t >= tA && t < tB) Q.forEach((u) => { const p = veLich(u.L, t, u.kind, u.i); if (p.clip === 'ban') shoot(p.x, hG(p.x, p.z) + 2.4, p.z, u.F.B.x + Math.sin(u.F.yaw) * 160, u.F.B.z + Math.cos(u.F.yaw) * 160, 90); });
  for (const [Q, tA, tB, F] of [[TQ_HT, 350, 400, FHT], [TQ_CD, 526, 600, FCD]]) if (t >= tA && t < tB) Q.forEach((u) => { const p = veLich(u.L, t, u.kind, u.i, u.cờ ? 'co' : null); if (p.clip === 'ban') shoot(p.x, hG(p.x, p.z) + 2.2, p.z, F.x, F.z, 60); });
  for (const u of KB_FORT) { const on = u.F === FHT ? t >= 186 && t < 400 : t >= 400 && t < 600; if (!on) continue; const p = lichAt(u.L, t); if (p.mv && Math.hypot(p.x - u.F.x, p.z - u.F.z) > 700) continue; cuoiNgua('ngua-nguyen', 'ky-binh-nguyen', p.x, p.z, p.yaw, p.mv ? p.clip : 'dung', t, u.i + (u.F === FCD ? 6 : 0)); }
  // võ quan Nguyên giữ đồn
  for (const [F, tA, tB, tR] of [[FHT, 186, 400, 366], [FCD, 400, 600, 552]]) if (t >= tA && t < tB) { const p0 = fl(F, 0, -20), p1 = fl(F, 40, -F.d / 2 - 700); const L = lich(p0.x, p0.z, F.yaw, 0, [['to', tR + 2, 'chihuy', F.yaw], ...trongDon(F, 0, -20, 0, -F.d / 2 + 7, 'chay'), ...quaCong(F, 0, false, 'chay', true), ['go', p1.x, p1.z, 'chay']]); const p = veLich(L, t, 'vo-quan-nguyen', 3); if (F === FCD) place(TUONG_NG, p.x, p.z, p.yaw); }
  // C10: Nguyên rút về Bắc
  if (t >= 575 && t < 642) { RUT_C10.forEach((u) => veLich(u.L, t, u.kind, u.i)); KB_C10.forEach((L, i) => { const p = lichAt(L, t); cuoiNgua('ngua-nguyen', 'ky-binh-nguyen', p.x, p.z, p.yaw, p.mv ? 'kieu' : 'dung', t, i); }); }
  // C07–C08: Trần Quang Khải cưỡi ngựa (yếm đỏ) dọc bờ, C11: Hưng Đạo Vương cưỡi ngựa dẫn đoàn quân về kinh
  if (t >= 641 && t < 716) { const L = lichAt(MARCH_C11[0].L, t + 12), p = { x: L.x, z: L.z }; place(QT, p.x, p.z, L.yaw); cuoiNgua('ngua-tran', 'tran-quoc-tuan', p.x, p.z, L.yaw, L.mv ? 'di' : 'dung', t, 1); for (let k = 0; k < 2; k++) { const L2 = lichAt(MARCH_C11[0].L, t + 6 - k * 2); const ox = Math.cos(L2.yaw) * (k ? 3 : -3), oz = -Math.sin(L2.yaw) * (k ? 3 : -3); cuoiNgua('ngua-tran', k ? 'tran-quang-khai' : 'tran-quoc-tuan', L2.x + ox, L2.z + oz, L2.yaw, L2.mv ? 'di' : 'dung', t, 3 + k); } }
}
function isNight(t) { return t >= 186 && t < 255; }
//@@ s23
function updateSmoke(t) {
  // khói bếp mỏng trong hai đồn trước trận; khói nhẹ sau khi đồn bị hạ (không lửa lớn)
  for (let i = 0; i < SMOKE_N; i++) {
    if (i >= 160) { smokeA[i] = 0; continue; }
    const c = FORT_T[(i * 13) % FORT_T.length], F = c.F, life = 26 + rnd(i, 30) * 14, age = ((t + rnd(i, 31) * life) % life);
    const tR = F === FHT ? 366 : 552, on = (F === FHT ? t >= 186 && t < 400 : t >= 400 && t < 600) ? (i % 9 === 0 ? 0.22 : 0) + (t > tR ? 0.3 * sstep(tR, tR + 6, t) * (i % 3 === 0 ? 1 : 0) : 0) : 0;
    const wind = age * 2.2;
    smokePos[i * 3] = c.x + (rnd(i, 33) - 0.5) * 8 + wind; smokePos[i * 3 + 1] = hG(c.x, c.z) + 4 + age * (2.4 + rnd(i, 34)); smokePos[i * 3 + 2] = c.z + (rnd(i, 35) - 0.5) * 8 + wind * 0.5;
    smokeA[i] = on * 0.3 * sstep(0, 3, age) * (1 - age / life); smokeS[i] = 14 + age * 2.6;
  }
  smokeGeo.attributes.position.needsUpdate = smokeGeo.attributes.aA.needsUpdate = smokeGeo.attributes.aS.needsUpdate = true;
}
const ARROW_N = 360;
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
const FIRE_N = 8;
//@@ s26
function updateFire(t) { for (let i = 0; i < FIRE_N; i++) fireA[i] = 0; fireGeo.attributes.aA.needsUpdate = true; fireLight.intensity = 0; }
//@@ s27
// mốc hướng ở chân trời (chỉ hướng, không theo tỉ lệ)
const MARK = {
  thanglong: { p: bearingPt(337, 12000), t: 'Kinh thành Thăng Long (hướng Bắc, ~20 km)' },
  bac: { p: bearingPt(18, 15000), t: 'Hướng biên giới phía Bắc · đạo quân Thoát Hoan' },
  nam: { p: bearingPt(192, 15000), t: 'Hướng phía Nam · đạo quân Toa Đô từ Chiêm Thành' },
  hadu: { p: bearingPt(150, 11000), t: 'Hạ lưu sông Hồng · Tây Kết, A Lỗ (hướng, phỏng định)' },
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
for (const k in MARK) { if (k !== 'thanglong') { const m = new THREE.Mesh(new THREE.CylinderGeometry(18, 40, 420, 6).translate(0, 210, 0), markMat); m.position.copy(MARK[k].p); scene.add(m); } MARK[k].top = MARK[k].p.clone().add(new THREE.Vector3(0, k === 'thanglong' ? 620 : 470, 0)); }
const tlFlag = {};
for (const [k, mat] of [['nguyen', coMatT], ['tran', coMat]]) { const f = new THREE.InstancedMesh(poleFlagGeo, mat, 1); f.frustumCulled = false; dummy.position.set(MARK.thanglong.p.x, MARK.thanglong.p.y + 500, MARK.thanglong.p.z); dummy.rotation.set(0, 0.6, 0); dummy.scale.setScalar(260); dummy.updateMatrix(); f.setMatrixAt(0, dummy.matrix); scene.add(f); tlFlag[k] = f; }
{ const pole = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 260, 6).translate(0, 130, 0), propMat); pole.position.set(MARK.thanglong.p.x, MARK.thanglong.p.y + 240, MARK.thanglong.p.z); scene.add(pole); }
function updateCities(t) {
  const tran = t < 116 || t >= 642; tlFlag.tran.visible = tran && coOn; tlFlag.nguyen.visible = !tran && coOn;
  // chòi canh đồn Nguyên: cờ Nguyên → cờ Trần khi đồn bị hạ
  const n = TOWERS.length / 2; for (let i = 0; i < TOWERS.length; i++) { const tR = i < n ? 372 : 558; }
  towerFlag.t.count = coOn ? TOWERS.length : 0; towerFlag.n.count = 0;
  if (t >= 372) { towerFlag.n.count = coOn ? (t >= 558 ? TOWERS.length : n) : 0; }
  // dùng thứ tự: n chòi đầu là Hàm Tử — đã hạ thì ẩn cờ Nguyên bằng cách dồn cờ Trần lên trước
  if (t >= 372 && t < 558) { towerFlag.t.count = 0; for (let i = 0; i < n; i++) { towerFlag.t.getMatrixAt(n + i, tmpM); towerFlag.t.setMatrixAt(i + 0 * n, tmpM); } towerFlag.t.count = coOn ? n : 0; }
  if (t >= 558) towerFlag.t.count = 0;
}
//@@ s28

//@@ s29
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const P3 = (p, y = 30) => V3(p.x, y, p.z);
const TLp = MARK.thanglong.p.clone().setY(80);
const HTp = V3(FHT.x, 40, FHT.z), CDp = V3(FCD.x, 40, FCD.z), CPp = V3(CP.x, 40, CP.z);
// C02: hai gọng kìm (xanh lam: quân Nguyên): Thoát Hoan từ Bắc xuống Thăng Long; Toa Đô từ Nam ngược lên
const rBac = muiTen([MARK.bac.p.clone().setY(120), V3(4500, 160, -9000), TLp.clone().add(V3(700, 0, 900))], 0x2f6ee0, 120);
const rNam = muiTen([MARK.nam.p.clone().setY(120), V3(-1800, 140, 7000), HTp.clone().setY(60), V3(800, 80, -4000), TLp.clone().add(V3(500, 0, 1400))], 0x2f6ee0, 110);
// C03: triều Trần lui khỏi Thăng Long (đỏ: quân Trần)
const rLui = muiTen([TLp.clone().add(V3(600, 0, 1200)), V3(-2500, 120, -3000), V3(-2900, 90, 3000), V3(-2000, 80, 9000)], 0xd8352a, 100);
// C04, C07: các mũi phản công của quân Trần (đỏ): từ hạ lưu lên Hàm Tử, Chương Dương, Thăng Long
const rHT = muiTen([MARK.hadu.p.clone().setY(60), V3(rv(S_HT + 1800, 0).x, 50, rv(S_HT + 1800, 0).z), V3(rv(S_HT + 250, -BO_HT * 0.4).x, 40, rv(S_HT + 250, -BO_HT * 0.4).z)], 0xd8352a, 40);
const rCD = muiTen([V3(rv(S_HT - 100, 60).x, 40, rv(S_HT - 100, 60).z), V3(rv((S_HT + S_CD) / 2, 100).x, 50, rv((S_HT + S_CD) / 2, 100).z), V3(rv(S_CD + 250, BO_CD * 0.4).x, 40, rv(S_CD + 250, BO_CD * 0.4).z)], 0xd8352a, 40);
const rTL = muiTen([CDp.clone().setY(60), V3(-1800, 100, -5000), TLp.clone().add(V3(300, 0, 1300))], 0xd8352a, 90);
// C10: quân Nguyên rút về Bắc (xanh lam)
const rRut = muiTen([TLp.clone().add(V3(-200, 0, -900)), V3(3000, 160, -14000), MARK.bac.p.clone().setY(120)], 0x2f6ee0, 110);
// đổ bộ (gần): từ mặt sông lên đồn
const rDoHT = muiTen([V3(rv(S_HT + 200, -BO_HT * 0.5).x, 14, rv(S_HT + 200, -BO_HT * 0.5).z), V3(FHT.B.x, 18, FHT.B.z), V3(FHT.x, 14, FHT.z)], 0xd8352a, 6);
const rDoCD = muiTen([V3(rv(S_CD + 200, BO_CD * 0.5).x, 14, rv(S_CD + 200, BO_CD * 0.5).z), V3(FCD.B.x, 18, FCD.B.z), V3(FCD.x, 14, FCD.z)], 0xd8352a, 6);
// C10: Nguyên tháo chạy khỏi đồn (xanh lam)
const rChayHT = muiTen([V3(FHT.x, 14, FHT.z), V3(fl(FHT, 0, -500).x, 16, fl(FHT, 0, -500).z)], 0x2f6ee0, 6);
const rChayCD = muiTen([V3(FCD.x, 14, FCD.z), V3(fl(FCD, 0, -500).x, 16, fl(FCD, 0, -500).z)], 0x2f6ee0, 6);
//@@ s30
const SKY = {
  'Sương sông buổi sớm': { top: '#8796a3', hor: '#d6d3c9', low: '#9a978a', ground: '#7a7663', fog: 0.00011, el: 6, az: 115, sun: '#ffe0b8', si: 1.2, hs: '#c8cfd2', hg: '#625b4b', hi: 1.1, cover: 0.35, cc: '#efe9de', cs: '#9fa3a6', exp: 0.98, size: 600, glow: 1.4 },
  'Trời u ám': { top: '#5d6b78', hor: '#a3a69f', low: '#6c6a60', ground: '#5c5a4e', fog: 0.000055, el: 24, az: 160, sun: '#d9dde0', si: 0.9, hs: '#a9b2b8', hg: '#4e4a40', hi: 1.15, cover: 0.78, cc: '#b8bcbd', cs: '#5b6168', exp: 1.0, size: 400, glow: 0.4 },
  'Sáng trong': { top: '#3f78b0', hor: '#c7d8e0', low: '#8d9a8a', ground: '#77765a', fog: 0.00003, el: 32, az: 135, sun: '#fff1d8', si: 2.6, hs: '#bcd3e6', hg: '#5f5a44', hi: 0.9, cover: 0.3, cc: '#ffffff', cs: '#a3b0bd', exp: 0.92, size: 900, glow: 1 },
  'Ngày nhiều mây': { top: '#56789a', hor: '#c3c9c6', low: '#7d8072', ground: '#6f6d55', fog: 0.00004, el: 38, az: 170, sun: '#fff4e4', si: 2.0, hs: '#b9c6cf', hg: '#575343', hi: 1.0, cover: 0.58, cc: '#f2f1ec', cs: '#7f8892', exp: 0.95, size: 800, glow: 0.8 },
  'Chiều nắng ấm': { top: '#4b74a0', hor: '#e2c99a', low: '#8a7b5c', ground: '#80724f', fog: 0.000035, el: 18, az: 230, sun: '#ffd49a', si: 2.4, hs: '#c4c8c4', hg: '#5f5440', hi: 0.8, cover: 0.38, cc: '#fff0d8', cs: '#9a8f86', exp: 0.95, size: 800, glow: 1.4 },
  'Chiều ngả hổ phách': { top: '#4d5f7a', hor: '#d9a76a', low: '#7d6448', ground: '#76603f', fog: 0.00004, el: 12, az: 238, sun: '#ffb86a', si: 2.2, hs: '#b5aa9a', hg: '#5a4a36', hi: 0.75, cover: 0.45, cc: '#f2c58e', cs: '#6d5f5c', exp: 0.95, size: 700, glow: 1.8 },
  'Khói trận': { top: '#4a4540', hor: '#b08a66', low: '#4a3a2e', ground: '#5e4e3c', fog: 0.00006, el: 22, az: 150, sun: '#ffd09e', si: 2.0, hs: '#9f9187', hg: '#3c3229', hi: 0.9, cover: 0.6, cc: '#c8a080', cs: '#4a4240', exp: 1.0, size: 600, glow: 1.2 },
  'Đêm đèn dầu': { top: '#0a1020', hor: '#2c3850', low: '#151a22', ground: '#1e2228', fog: 0.00005, el: 38, az: 150, sun: '#a9bde6', si: 0.75, hs: '#55668a', hg: '#1c1c20', hi: 0.7, cover: 0.32, cc: '#4c566c', cs: '#141a26', exp: 1.35, size: 1600, glow: 0.25 },
  'Bình minh hồng': { top: '#5a7aa8', hor: '#f0b9a0', low: '#8f7a6a', ground: '#7a6c58', fog: 0.000045, el: 7, az: 112, sun: '#ffc79a', si: 1.9, hs: '#c9c2c8', hg: '#5a5044', hi: 0.9, cover: 0.3, cc: '#ffe1cc', cs: '#9c8a96', exp: 0.95, size: 700, glow: 2.0 },
  'Hoàng hôn vàng lặng': { top: '#456189', hor: '#efc27c', low: '#8a6a45', ground: '#83693f', fog: 0.000035, el: 6, az: 246, sun: '#ffc070', si: 2.1, hs: '#c0b4a2', hg: '#5a4831', hi: 0.8, cover: 0.32, cc: '#ffd8a0', cs: '#8a7068', exp: 0.95, size: 650, glow: 2.0 },
};
const SKYKEYS = [[0, 'Sương sông buổi sớm'], [54.8, 'Trời u ám'], [116, 'Ngày nhiều mây'], [186.5, 'Đêm đèn dầu'], [254.8, 'Sương sông buổi sớm'], [311, 'Sáng trong'], [330, 'Khói trận'], [386.8, 'Chiều nắng ấm'], [436, 'Chiều ngả hổ phách'], [496, 'Khói trận'], [574.6, 'Ngày nhiều mây'], [641.3, 'Bình minh hồng'], [690, 'Sáng trong'], [715.7, 'Hoàng hôn vàng lặng']];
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
let tideNow = 0.3;
//@@ s33

//@@ s34
// góc máy theo 72 shot của kịch bản (thời gian mỗi shot co giãn theo giọng đọc thật)
const fv = (p, y) => V3(p.x, y, p.z);
const htB = FHT.B, cdB = FCD.B;
const riv = (s, off, y) => { const p = rv(s, off); return V3(p.x, y, p.z); };
const behind = (o, back, up, side = 0, fwd = 18, ly = 1.6) => (u) => { const p = o.position, y = o.rotation.y, sx = Math.sin(y), cz = Math.cos(y); return [V3(p.x - sx * back + cz * side, p.y + up, p.z - cz * back - sx * side), V3(p.x + sx * fwd, p.y + ly, p.z + cz * fwd), 40]; };
const front = (o, d, up, side = 0, ly = 1.6, fov = 36) => (u) => { const p = o.position, y = o.rotation.y, sx = Math.sin(y), cz = Math.cos(y); return [V3(p.x + sx * d + cz * side, p.y + up, p.z + cz * d - sx * side), V3(p.x, p.y + ly * EXAG, p.z), fov]; };
const lichCam = (L, back, up, side, fwd, ly = 2) => (u, t) => { const p = lichAt(L, t), sx = Math.sin(p.yaw), cz = Math.cos(p.yaw), y = hG(p.x, p.z); return [V3(p.x - sx * back + cz * side, y + up, p.z - cz * back - sx * side), V3(p.x + sx * fwd, y + ly, p.z + cz * fwd), 40]; };
const SHOTS = {
  'C01-S01': fly(riv(S_HT - 1200, 0, 900), riv(S_HT - 1000, 0, 420), riv(S_HT - 400, 0, 0), riv(S_HT - 300, 0, 0), 40),
  'C01-S02': fly(riv(S_HT - 1600, 900, 380), riv(S_HT - 900, 700, 260), riv(S_HT - 400, -200, 0), riv(S_HT - 200, -300, 0), 45),
  'C01-S03': boatCam(36, 4.5, 2.6, 2, 0, 1.2, 24, 50),
  'C01-S04': fly(riv(S_CD, BO_CD + 70, 22), riv(S_CD + 140, BO_CD + 60, 18), riv(S_CD + 60, BO_CD - 120, 0), riv(S_CD + 200, BO_CD - 140, 0), 42),
  'C01-S05': orbit(V3((FHT.x + FCD.x) / 2, 0, (FHT.z + FCD.z) / 2), 5200, 4200, 0.2, -0.25, 45),
  'C01-S06': fly(riv(S_HT + 200, -BO_HT - 60, 30), riv(S_HT + 300, -BO_HT - 40, 24), riv(S_HT + 600, 0, 0), riv(S_HT + 900, 0, 0), 44),
  'C02-S01': fly(V3(-6000, 17000, 16000), V3(-4000, 15000, 14000), V3(1500, 0, -4000), V3(1800, 0, -3000), 50),
  'C02-S02': lichCam(KB_C02[6], 34, 9, 26, 10),
  'C02-S03': lichCam(KB_C02[4], -46, 16, 34, -4, 2),
  'C02-S04': fly(riv(S_HT + 1000, -700, 520), riv(S_HT + 300, -600, 380), riv(S_HT + 600, 0, 0), riv(S_HT, 0, 0), 45),
  'C02-S05': fly(V3(0, 9000, 9000), V3(-600, 7000, 6000), TLp.clone().setY(0).lerp(V3(0, 0, 0), 0.4), TLp.clone().setY(0).lerp(V3(0, 0, 0), 0.25), 45),
  'C02-S06': fly(MARK.thanglong.p.clone().add(V3(3200, 2400, 2800)), MARK.thanglong.p.clone().add(V3(2200, 1700, 1900)), MARK.thanglong.p.clone().setY(150), MARK.thanglong.p.clone().setY(60), 42),
  'C03-S01': fly(V3(-3000, 13000, 14000), V3(-2000, 11000, 12000), V3(-500, 0, -3000), V3(-800, 0, -1000), 48),
  'C03-S02': lichCam(MARCH_C03[3].L, 18, 7, 12, 14),
  'C03-S03': lichCam(MARCH_C03[24].L, -34, 11, 24, -2, 1.5),
  'C03-S04': fly(riv(S_CD - 600, BO_CD + 500, 420), riv(S_CD, BO_CD + 420, 300), riv(S_CD - 200, 0, 0), riv(S_CD + 300, 0, 0), 45),
  'C03-S05': fly(fv(fl(FCD, 0, FCD.d / 2 + 160), 26), fv(fl(FCD, 60, FCD.d / 2 + 120), 18), fv(FCD, 0), fv(fl(FCD, 40, 0), 0), 42),
  'C03-S06': fly(V3(2500, 9500, 9000), V3(1200, 8000, 7500), V3(0, 0, -800), V3(0, 0, 0), 48),
  'C04-S01': (u) => [V3(CP.x + 8.5 - u * 1.8, CP.y + 5.6, CP.z + 8 - u * 1.5), V3(CP.x, CP.y + 1.6, CP.z - 1), 40],
  'C04-S02': (u) => [V3(CP.x + 0.5, CP.y + 4.8 - u * 0.6, CP.z + 2.0), V3(CP.x, CP.y + 1.4, CP.z - 0.2), 40],
  'C04-S03': fly(V3(CP.x - 2500, 3200, CP.z + 2500), V3(CP.x - 1200, 2400, CP.z + 800), V3((FHT.x + FCD.x) / 2, 0, (FHT.z + FCD.z) / 2), V3(FCD.x, 0, FCD.z), 46),
  'C04-S04': orbit(V3(CP.x, CP.y + 1.5, CP.z), 7.5, 1.4, 0.6, 2.0, 38),
  'C04-S05': fly(riv(CPs - 10, CPB + 30, 8), riv(CPs + 20, CPB + 22, 6), riv(CPs, CPB - 10, 1), riv(CPs + 10, CPB - 30, 1), 40),
  'C04-S06': fly(V3(CP.x, 7000, CP.z + 6000), V3(0, 9000, 6000), V3(0, 0, 0), V3(-400, 0, -1500), 48),
  'C05-S01': fly(riv(S_HT - 400, -BO_HT - 900, 900), riv(S_HT - 100, -BO_HT - 700, 620), fv(FHT, 0), fv(FHT.B, 0), 45),
  'C05-S02': fly(fv(fl(FHT, -220, FHT.d / 2 + 260), 160), fv(fl(FHT, -120, FHT.d / 2 + 200), 60), fv(FHT, 0), fv(FHT.B, 0), 42),
  'C05-S03': boatCam(2, 4.0, 3.4, 30, 0, 1.0, -10, 40),
  'C05-S04': front(NDU, 24, 9, 12, 1.7, 40),
  'C05-S05': boatCam(5, 2.4, 3.2, 14, 0, 2.2, -2, 38),
  'C05-S06': (u, t) => { const b = boats[5]; return [V3(b.x + 160 - u * 40, 90 - u * 30, b.z + 220), V3(b.x, 0, b.z - 120), 44]; },
  'C06-S01': (u) => [riv(S_HT + 600 - u * 120, -BO_HT * 0.1, 140 - u * 40), riv(S_HT + 120, -BO_HT * 0.7, 0), 44],
  'C06-S02': boatCam(4, 2.6, 3.4, 12, 0, 2.6, 30, 36),
  'C06-S03': boatCam(7, -6, 3.2, -6, 0, 1.5, 40, 42),
  'C06-S04': (u, t) => { const b = boats[9]; return [V3(b.x + Math.cos(t * 0.3) * 46, b.y + 16, b.z + Math.sin(t * 0.3) * 46), V3(b.x, b.y + 2, b.z), 40]; },
  'C06-S05': orbit(fv(fl(FHT, 0, FHT.d / 2 + 40), 2), 240, 90, -0.6, 0.6, 42),
  'C06-S06': (u) => { const c = fv(FHT, hG(FHT.x, FHT.z)); return [V3(c.x + Math.sin(FHT.yaw + 0.6) * (200 + u * 500), c.y + 70 + u * 420, c.z + Math.cos(FHT.yaw + 0.6) * (200 + u * 500)), c, 44]; },
  'C07-S01': (u) => [V3(NDU.position.x + 10, NDU.position.y + 6, NDU.position.z + 14), NDU.position.clone().add(V3(0, 2.4, 0)), 38],
  'C07-S02': lichCam(MARCH_C07[9].L, 14, 6, 10, 12),
  'C07-S03': fly(V3(-1000, 9000, 8000), V3(-500, 7500, 6000), V3((FHT.x + FCD.x) / 2, 0, (FHT.z + FCD.z) / 2), V3(FCD.x, 0, FCD.z), 46),
  'C07-S04': fly(riv(S_CD + 1500, -400, 420), riv(S_CD + 900, -300, 300), riv(S_CD + 1200, 0, 0), riv(S_CD + 600, 0, 0), 45),
  'C07-S05': boatCam(20, 3, 3.6, 16, 0, 2, 0, 38),
  'C07-S06': fly(riv(S_CD + 1600, -BO_CD * 0.2, 60), riv(S_CD + 1200, -BO_CD * 0.1, 50), fv(FCD, 0), fv(FCD, 0), 40),
  'C08-S01': fly(V3(-6000, 11000, 9000), V3(-4000, 9000, 7500), V3(FCD.x, 0, FCD.z - 2000), V3(FCD.x, 0, FCD.z - 1000), 48),
  'C08-S02': orbit(fv(FCD, hG(FCD.x, FCD.z)), 380, 160, FCD.yaw - 0.9, FCD.yaw + 0.2, 42),
  'C08-S03': fly(fv(fl(FCD, -60, FCD.d / 2 + 150), 9), fv(fl(FCD, -40, FCD.d / 2 + 140), 7), fv(fl(FCD, -60, FCD.d / 2 + 200), 2), fv(fl(FCD, -30, FCD.d / 2 + 200), 2), 36),
  'C08-S04': behind(QK, 7, 4, -3, 40, 2.5),
  'C08-S05': boatCam(35, 3, 6, -4, -1.5, 6, 5, 36),
  'C08-S06': (u, t) => { const b = boats[30]; return [V3(b.x + 220, 160, b.z + 160), V3(b.x, 0, b.z - 260 * u), 45]; },
  'C09-S01': boatCam(22, -4, 6, -28, 0, 2, 60, 44),
  'C09-S02': boatCam(18, 2.4, 3.6, 12, 0, 2.8, 30, 36),
  'C09-S03': (u) => { const e = CD_F[2].bp.p; return [V3(e.x - Math.sin(FCD.yaw) * (60 - u * 30) + 20, 14 - u * 6, e.z - Math.cos(FCD.yaw) * (60 - u * 30)), V3(e.x + Math.sin(FCD.yaw + Math.PI) * 30, 2, e.z + Math.cos(FCD.yaw + Math.PI) * 30), 40]; },
  'C09-S04': (u, t) => { const p = fl(FCD, 10, FCD.d / 2 + 34); const y = hG(p.x, p.z); return [V3(p.x + Math.cos(FCD.yaw) * (34 - u * 8), y + 9, p.z - Math.sin(FCD.yaw) * (34 - u * 8)), V3(p.x, y + 1.8, p.z), 40]; },
  'C09-S05': (u, t) => { const p = QTO.position, y = QTO.rotation.y; return [V3(p.x - Math.sin(y) * 18 + Math.cos(y) * 9, p.y + 7, p.z - Math.cos(y) * 18 - Math.sin(y) * 9), V3(p.x + Math.sin(y) * 20, p.y + 2.5, p.z + Math.cos(y) * 20), 40]; },
  'C09-S06': (u) => { const c = fv(FCD, hG(FCD.x, FCD.z)); return [V3(c.x + Math.sin(FCD.yaw - 0.5) * (220 + u * 600), c.y + 90 + u * 520, c.z + Math.cos(FCD.yaw - 0.5) * (220 + u * 600)), c, 44]; },
  'C10-S01': fly(V3(-5000, 9000, 6000), V3(-3500, 8000, 3000), V3(-1000, 0, -6000), V3(-1500, 0, -8000), 50),
  'C10-S02': lichCam(RUT_C10[20].L, -70, 4, 95, 30, 2.2),            // V1.2: máy thấp, đứng xa nhìn đoàn quân đi ngang
  'C10-S03': fly(V3(0, 16000, 8000), V3(0, 18000, 6000), V3(-1000, 0, -4500), V3(-1000, 0, -5000), 50),
  'C10-S04': lichCam(KB_C10[3], -60, 3.5, 85, 20, 2.4),
  'C10-S05': lichCam(RUT_C10[30].L, -120, 5, 150, 40, 2.2),
  'C10-S06': fly(fv(fl(FCD, 0, FCD.d / 2 + 30), 4), fv(fl(FCD, 0, FCD.d / 2 - 20), 4), fv(fl(FCD, 0, -40), 1), fv(fl(FCD, 0, -120), 1), 38),
  'C11-S01': fly(MARK.thanglong.p.clone().add(V3(3800, 3000, 3600)), MARK.thanglong.p.clone().add(V3(2600, 2000, 2400)), MARK.thanglong.p.clone().setY(150), MARK.thanglong.p.clone().setY(60), 42),
  'C11-S02': behind(QT, 22, 9, 8, 30, 2.5),
  'C11-S03': lichCam(MARCH_C11[30].L, -32, 11, 20, -2, 1.8),
  'C11-S04': fly(V3(0, 15000, 10000), V3(0, 17000, 8000), V3(0, 0, -6000), V3(0, 0, -7000), 50),
  'C11-S05': front(QT, 30, 9, 12, 1.9, 38),
  'C11-S06': fly(riv(S_CD - 200, 300, 160), riv(S_CD - 900, 600, 700), riv(S_CD - 2000, 0, 0), MARK.thanglong.p.clone().setY(100), 45),
  'C12-S01': fly(riv(S_CD, BO_CD * 0.5, 600), riv(S_CD, BO_CD * 0.4, 420), riv(S_CD, 0, 0), riv(S_CD + 100, 0, 0), 40),
  'C12-S02': (u) => { const b = boats[2]; return [V3(b.x + 30 - u * 8, 9, b.z + 24), V3(b.x, 2, b.z), 40]; },
  'C12-S03': fly(riv(S_CD + 200, BO_CD + 400, 500), riv(S_HT - 200, -BO_HT - 400, 500), fv(FCD, 0), fv(FHT, 0), 45),
  'C12-S04': (u) => { const b = boats[0]; return [V3(b.x + 34, 12, b.z + 26 - u * 8), V3(b.x, 1, b.z), 38]; },
  'C12-S05': fly(riv(S_HT + 1500, -600, 700), riv(S_HT + 600, -900, 900), riv(S_HT, 0, 0), riv(S_CD, 0, 0), 46),
  'C12-S06': orbit(V3((FHT.x + FCD.x) / 2, 0, (FHT.z + FCD.z) / 2), 6500, 5200, -0.25, 0.25, 45),
};
//@@ s35
function sceneAt(t) { for (const s of STORY.scenes) if (t >= s.t0 && t < s.t1) return s; return STORY.scenes[STORY.scenes.length - 1]; }
//@@ s36
const LABEL_SHOTS = { 'C01-S05': ['key', 'river'], 'C01-S06': ['key'], 'C02-S01': ['far'], 'C02-S05': ['far'], 'C02-S06': ['thanglong'], 'C03-S01': ['far'], 'C03-S06': ['far', 'key'], 'C04-S03': ['key'], 'C04-S06': ['far', 'key'],
  'C05-S01': ['key'], 'C06-S06': ['key'], 'C07-S03': ['key', 'far'], 'C08-S01': ['key', 'far'], 'C08-S02': ['key'], 'C09-S06': ['key'], 'C10-S01': ['far'], 'C10-S03': ['far', 'key'], 'C11-S01': ['thanglong'], 'C11-S04': ['far'], 'C12-S03': ['key', 'river'], 'C12-S06': ['key', 'river', 'far'] };
const CARDS = [
  [0.6, 6, 'Hè năm 1285', 'Hàm Tử – Chương Dương', 'Bước ngoặt cuộc kháng chiến chống quân Nguyên lần thứ hai'],
  [10.4, 15.6, 'Trần Quang Khải', '“Chương Dương cướp giáo giặc, Hàm Tử bắt quân thù”', ''],
  [55.2, 61, 'Chương 2', 'Hai gọng kìm hướng về Đại Việt', 'Đầu năm 1285'],
  [116.4, 122, 'Chương 3', 'Lui một bước để giữ thế trận', ''],
  [186.9, 192.5, 'Chương 4', 'Tấm bản đồ thay đổi cuộc chiến', 'Hình ảnh minh họa'],
  [255.2, 261, 'Chương 5', 'Cửa Hàm Tử trên dòng sông lớn', 'Vị trí đồn, bến là giả định'],
  [311.4, 317, 'Chương 6', 'Hàm Tử – đòn phản công trên sông', ''],
  [387.2, 393, 'Chương 7', 'Sau Hàm Tử – thời cơ mở rộng', ''],
  [436.4, 442, 'Chương 8', 'Chương Dương – tấm lá chắn của Thăng Long', 'Vị trí đồn, bến là giả định'],
  [496.4, 502, 'Chương 9', 'Chương Dương – đoạt giáo giặc', ''],
  [575, 581, 'Chương 10', 'Thế trận quân Nguyên đổ vỡ', ''],
  [641.7, 647, 'Chương 11', 'Trở lại kinh thành', ''],
  [716.1, 721, 'Chương 12', 'Thái bình nên gắng sức', ''],
  [783, 792, 'Hàm Tử – Chương Dương 1285', 'Đoạt sáo Chương Dương độ · Cầm Hồ Hàm Tử quan', 'Sa bàn tái dựng mô phỏng · Học Lịch Sử'],
];
//@@ s37

//@@ s38
const ANCH = [
  ['HamTu', 'Bến Hàm Tử · đồn quân Nguyên (giả định)', FHT.x, FHT.z, 'Hàm Tử (Hàm Tử quan) ở bờ Đông sông Hồng, nay thuộc vùng Khoái Châu, Hưng Yên. Trên sa bàn, đồn quân Nguyên và bến gỗ dựng minh họa cạnh làng Hàm Tử theo bản đồ OSM; vị trí, bố cục đồn chưa thẩm định.', true],
  ['ChuongDuong', 'Bến Chương Dương · đồn quân Nguyên (giả định)', FCD.x, FCD.z, 'Chương Dương (Chương Dương độ) ở bờ Tây sông Hồng, nay thuộc huyện Thường Tín, Hà Nội, phía nam Thăng Long. Dòng chảy sông Hồng đã đổi nhiều lần; bến và đồn trên sa bàn đặt minh họa ở mép sông hiện nay.', true],
  ['SoChiHuy', 'Nơi bàn kế hoạch phản công (minh họa)', CP.x, CP.z, 'Cảnh Trần Quốc Tuấn cùng các tướng bàn kế hoạch (chương 4) là minh họa; sử không ghi địa điểm này.', false],
  ['LangHamTu', 'Làng Hàm Tử (OSM)', 1843.7, 520.2, 'Tên làng theo OpenStreetMap hiện nay.', false],
  ['LangChuongDuong', 'Chương Dương (OSM)', -1612.4, -718.7, 'Tên địa phương theo OpenStreetMap hiện nay.', false],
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
{ const a = rv(S_HT + 1200, 0), b = rv(S_CD - 1300, 0); for (const [t, p] of [['Sông Hồng', a], ['Sông Hồng', b]]) addLabel(t, p.x, p.z, 'river', { grp: 'river', yFn: () => tideNow + 4 }); }
for (const k in MARK) addLabel(MARK[k].t, MARK[k].p.x, MARK[k].p.z, '', { grp: k, yFn: () => MARK[k].top.y, show: () => appMode === 'explore' || ['C02', 'C03', 'C04', 'C07', 'C08', 'C10', 'C11', 'C12'].includes(SC[sceneIdx(T)].id) });
const HERO_PINS = [
  ['Hưng Đạo Vương Trần Quốc Tuấn', 'ly', () => (QT.visible ? QT.position : null), () => (T >= 641 ? 4.4 : 2.4)],
  ['Chiêu Văn vương Trần Nhật Duật', 'ly', () => (NDU.visible ? NDU.position : null), 2.4],
  ['Chiêu Minh vương Trần Quang Khải', 'ly', () => (QK.visible ? QK.position : null), 2.4],
  ['Hoài Văn hầu Trần Quốc Toản', 'ly', () => (QTO.visible ? QTO.position : null), 3.2],
];
// tướng nhà Nguyên trong đoàn quân Thoát Hoan (C02): pin xanh lam
const _kbp = (k) => () => { if (T < 56 || T >= 116) return null; const p = lichAt(KB_C02[k], T); return V3(p.x, hG(p.x, p.z), p.z); };
HERO_PINS.push(['Trấn Nam vương Thoát Hoan', 'ng', _kbp(22), 3.6], ['Bình chương A Lý Hải Nha', 'ng', _kbp(12), 3.6], ['Lý Hằng', 'ng', _kbp(5), 3.6]);
for (const [text, side, get, dy] of HERO_PINS) { const L = addLabel(text, 0, 0, 'hero ' + side, { grp: 'hero', maxDist: 700 }); L.dyn = get; L.dy = dy; }
// màu pin: đồn, tướng quân Nguyên xanh lam · tướng quân Trần đỏ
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
const VIEWS = { all: [0, 0, 9000, 180, 38], hamtu: [FHT.x, FHT.z, 700, (FHT.yaw * 180) / Math.PI + 180, 24], chuongduong: [FCD.x, FCD.z, 700, (FCD.yaw * 180) / Math.PI + 180, 24], song: [rv((S_HT + S_CD) / 2, 0).x, rv((S_HT + S_CD) / 2, 0).z, 2600, 160, 30], chihuy: [CP.x, CP.z, 60, 160, 28] };
//@@ s42
function drawMinimap() {
  if ($('minimap').hidden || getComputedStyle($('minimap')).display === 'none') return;
  const w = 300, iw = mmImg.width, ih = mmImg.height, s0 = ((HALF - R) / (2 * HALF)), s1 = (2 * R) / (2 * HALF);
  mmx.clearRect(0, 0, w, w); mmx.save(); mmx.beginPath(); mmx.arc(w / 2, w / 2, w / 2 - 1, 0, 7); mmx.clip();
  mmx.drawImage(mmImg, s0 * iw, s0 * ih, s1 * iw, s1 * ih, 0, 0, w, w);
  for (const A of anchors.values()) { const [px, py] = mmPx(A.x, A.z); mmx.fillStyle = A.big ? '#3f74e0' : 'rgba(226,183,104,.9)'; mmx.fillRect(px - 2.5, py - 2.5, 5, 5); }
  for (const P of pins.values()) { const [px, py] = mmPx(P.x, P.z); mmx.fillStyle = '#d8705a'; mmx.beginPath(); mmx.arc(px, py, 3.5, 0, 7); mmx.fill(); }
  for (const [F, tR] of [[FHT, 372], [FCD, 558]]) { const [px, py] = mmPx(F.x, F.z); mmx.strokeStyle = T < tR ? '#3f74e0' : '#e0402e'; mmx.lineWidth = 2; mmx.strokeRect(px - 8, py - 8, 16, 16); }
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
$('mmLeg').textContent = 'Bấm để bay tới · ô xanh lam: đồn quân Nguyên (đỏ: đã bị quân Trần hạ) · chấm đỏ: thuyền quân Trần';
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
    if (camera.position.distanceTo(controls.target) > 3000 || Math.hypot(x, z) > R - 30) { const p = fl(FCD, 0, FCD.d / 2 + 60); x = p.x; z = p.z; }
    W.boat = false;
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
  ['Trần Nhật Duật trên soái thuyền (Hàm Tử)', () => (NDU.visible && T >= 254 && T < 400 ? eyeOf(NDU, 1.62) : null)],
  ['Trần Quang Khải (Chương Dương)', () => (QK.visible && T >= 386 ? eyeOf(QK, 1.62) : null)],
  ['Lính chèo thuyền quân Trần', () => (boats[3].vis ? { p: V3(boats[3].x, tideNow + 2.6, boats[3].z), yaw: boats[3].yaw } : null)],
  ['Hưng Đạo Vương (chương 4, 11)', () => (QT.visible ? eyeOf(QT, 1.66) : null)],
  ['Võ quan Nguyên giữ đồn Chương Dương', () => (T >= 400 && T < 600 ? eyeOf(TUONG_NG, 1.66) : null)],
];
const POV_DD = [['Trên bến gỗ Hàm Tử', fl(FHT, -60, benB(FHT, -60) + 30).x, fl(FHT, -60, benB(FHT, -60) + 30).z, 3.2], ['Trên bến gỗ Chương Dương', fl(FCD, 60, benB(FCD, 60) + 30).x, fl(FCD, 60, benB(FCD, 60) + 30).z, 3.2], ['Giữa dòng sông Hồng', rv((S_HT + S_CD) / 2, 0).x, rv((S_HT + S_CD) / 2, 0).z, -1], ['Trong đồn Chương Dương', FCD.x, FCD.z, 2.0]];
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
  ['Thời gian', 'Khoảng tháng 5 – 6 năm 1285 (tháng 4 – 5 năm Ất Dậu), trong cuộc kháng chiến chống quân Nguyên lần thứ hai'],
  ['Địa điểm', 'Hàm Tử (bờ Đông sông Hồng, vùng Khoái Châu, Hưng Yên) và bến Chương Dương (bờ Tây, Thường Tín, Hà Nội)'],
  ['Chỉ huy Đại Việt', 'Hưng Đạo Vương Trần Quốc Tuấn tổ chức, chỉ đạo; Chiêu Văn vương Trần Nhật Duật đánh Hàm Tử; Chiêu Minh vương Trần Quang Khải đánh Chương Dương, cùng Hoài Văn hầu Trần Quốc Toản, Nguyễn Khoái…'],
  ['Phía quân Nguyên', 'Đạo quân Thoát Hoan chiếm Thăng Long, giữ các vị trí dọc sông Hồng; đạo quân Toa Đô từ Chiêm Thành đánh ra'],
  ['Kết quả', 'Quân Trần thắng ở Hàm Tử rồi Chương Dương, tiến về giải phóng Thăng Long; quân Nguyên phải rút khỏi Đại Việt'],
  ['Ý nghĩa', 'Bước ngoặt chuyển từ phòng ngự, rút lui sang phản công; được ghi lại trong bài thơ “Tụng giá hoàn kinh sư” của Trần Quang Khải'],
];
const SCENE_FACTS = [
  ['“Đoạt sáo Chương Dương độ, Cầm Hồ Hàm Tử quan” — hai câu thơ của Trần Quang Khải ghi lại hai chiến thắng trên sông Hồng năm 1285.'],
  ['Đầu năm 1285, quân Nguyên xâm lược Đại Việt lần thứ hai: Thoát Hoan đánh từ phía Bắc, Toa Đô từ Chiêm Thành đánh ra phía Nam.'],
  ['Triều Trần tạm rời Thăng Long để bảo toàn lực lượng; dân chúng cất giấu lương thực, quân Nguyên phải chia quân giữ bến, kho, đường.'],
  ['Mùa hè 1285, quân Nguyên trải dài, hậu cần khó khăn; Trần Quốc Tuấn cùng các tướng chọn thời cơ phản công trên tuyến sông Hồng.'],
  ['Trần Nhật Duật chỉ huy cánh quân đánh Hàm Tử; trong hàng ngũ có những người phương Bắc chạy sang, không chịu sự thống trị của nhà Nguyên.'],
  ['Thuyền chiến quân Trần tiến vào Hàm Tử, phối hợp với lực lượng ven bờ; quân ta thắng, đánh bật một vị trí quan trọng phía nam Thăng Long.'],
  ['Tin thắng Hàm Tử mở đường cho những cuộc tiến công tiếp theo; mục tiêu kế tiếp là Chương Dương, gần Thăng Long hơn.'],
  ['Chương Dương là vị trí phòng thủ của quân Nguyên trên sông Hồng, che chắn phía nam Thăng Long. Trần Quang Khải được giao chỉ huy, có Trần Quốc Toản tham chiến.'],
  ['Quân Trần đánh từ mặt sông, đổ bộ lên bến, phối hợp với cánh quân trên bờ; căn cứ Chương Dương không giữ được.'],
  ['Hệ thống phòng thủ của quân Nguyên quanh Thăng Long bị đánh nặng; các cánh quân Trần tiếp tục tiến công từ nhiều hướng.'],
  ['Thăng Long được giải phóng; đạo quân Thoát Hoan phải tìm đường rút khỏi Đại Việt.'],
  ['Trên đường hộ giá hai vua về kinh, Trần Quang Khải làm bài “Tụng giá hoàn kinh sư”: Đoạt sáo Chương Dương độ, Cầm Hồ Hàm Tử quan, Thái bình tu trí lực, Vạn cổ thử giang san.'],
];
function fillDocs() {
  const i = appMode === 'explore' ? exploreI : sceneIdx(T), sc = SC[i], el = $('docsbody'); el.replaceChildren();
  const add = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; el.append(e); return e; };
  add('div', `Chương ${i + 1}/${NSC}`, 'eyebrow'); add('h2', sc.title);
  add('h4', 'Sự kiện chính'); const ul = add('ul'); for (const f of SCENE_FACTS[i] || []) { const li = document.createElement('li'); li.textContent = f; ul.append(li); }
  add('h4', 'Diễn biến'); const paras = []; let cur = ''; for (const s of sc.subs) { cur += (cur ? ' ' : '') + s[2]; if (/[.!?…:”]$/.test(s[2])) { paras.push(cur); cur = ''; } } if (cur) paras.push(cur);
  for (const p of paras) add('p', p);
  add('h4', 'Số liệu trận Hàm Tử – Chương Dương 1285'); const dl = add('dl', undefined, 'facts');
  for (const [k, v] of BATTLE) { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; dl.append(dt, dd); }
}
$('bdocs').onclick = () => { const open = $('docs').hidden; if (open) fillDocs(); $('docs').hidden = !open; $('bdocs').classList.toggle('on', open); if (open) $('info').hidden = true; };
$('docsx').onclick = () => { $('docs').hidden = true; $('bdocs').classList.remove('on'); };
$('barr').onclick = () => { const c = $('ly-arr'); c.checked = !c.checked; $('barr').classList.toggle('on', c.checked); };
$('ly-arr').onchange = () => $('barr').classList.toggle('on', $('ly-arr').checked);
$('ly-mm').onchange = (e) => { $('minimap').hidden = !e.target.checked; };
$('ly-co').onchange = (e) => { coOn = e.target.checked; };
for (const [id, key] of [['ly-cay', 'cay'], ['ly-nha', 'nha']]) $(id).onchange = (e) => { for (const m of LAYER[key]) m.visible = e.target.checked; };
//@@ s49
const AM_BED2 = [...AM_BED, 'cheo'];
AM_ONE.push('ngua', 'nga', 'hoxung', 'tansat');
function amPlan(i, u) {           // mức âm nền theo chương i (0..11) và tiến độ u (0..1)
  switch (i) {
    case 0: return { song: 0.45, chim: 0.3, cheo: 0.25 };
    case 1: return { hanhquan: 0.1, buoc: 0.06, trong: u > 0.5 ? 0.2 : 0.08 };
    case 2: return { buoc: 0.07, hanhquan: 0.08, song: 0.2 };
    case 3: return { song: 0.12 };
    case 4: return { song: 0.45, cheo: 0.35, trong: u > 0.75 ? 0.3 : 0.06 };
    case 5: return { song: 0.35, cheo: 0.3, trong: 0.45, hetxung: u > 0.3 && u < 0.8 ? 0.75 : 0.1, danhkiem: u > 0.35 && u < 0.8 ? 0.55 : 0, chientruong: u > 0.2 && u < 0.85 ? 0.4 : 0, noido: u > 0.8 ? 0.3 : 0 };
    case 6: return { song: 0.35, hanhquan: 0.12, buoc: 0.07, cheo: 0.25, trong: 0.15 };
    case 7: return { song: 0.4, cheo: 0.3, trong: u > 0.6 ? 0.35 : 0.12 };
    case 8: return { song: 0.3, cheo: 0.25, trong: u < 0.3 ? 0.6 : 0.35, hetxung: u > 0.2 && u < 0.8 ? 0.8 : 0.1, danhkiem: u > 0.3 && u < 0.8 ? 0.6 : 0, chientruong: u > 0.2 && u < 0.85 ? 0.45 : 0, noido: u > 0.75 ? 0.35 : 0 };
    case 9: return { hanhquan: 0.1, buoc: 0.07, thaochay: u < 0.3 ? 0.25 : 0 };
    case 10: return { buoc: 0.07, hanhquan: 0.1, chim: 0.3, noido: u > 0.15 && u < 0.3 ? 0.3 : 0 };
    case 11: return { song: 0.4, chim: 0.35 };
  }
  return {};
}
// [chương, u0, u1, âm, mức, khoảng ngắn nhất, dài nhất]
const AM_LAP = [[1, 0.1, 0.5, 'ngua', 0.25, 4, 9], [5, 0.15, 0.45, 'cung', 0.4, 0.2, 0.8], [5, 0.15, 0.5, 'muiten', 0.35, 0.25, 0.9], [5, 0.4, 0.8, 'chem', 0.4, 0.5, 1.6], [5, 0.45, 0.8, 'nga', 0.3, 2, 5], [5, 0.7, 0.9, 'ngua', 0.35, 2, 4], [5, 0.33, 0.78, 'hoxung', 0.6, 4, 8], [5, 0.45, 0.8, 'tansat', 0.45, 6, 11],
  [8, 0.1, 0.4, 'cung', 0.45, 0.18, 0.7], [8, 0.1, 0.45, 'muiten', 0.4, 0.25, 0.8], [8, 0.35, 0.8, 'chem', 0.45, 0.4, 1.4], [8, 0.4, 0.8, 'nga', 0.3, 2, 5], [8, 0.7, 0.85, 'ngua', 0.35, 2, 4], [8, 0.25, 0.78, 'hoxung', 0.65, 4, 8], [8, 0.35, 0.8, 'tansat', 0.5, 6, 11], [9, 0.0, 0.6, 'ngua', 0.25, 4, 8], [10, 0.1, 0.9, 'ngua', 0.2, 5, 10]];
const AM_RAW = {};
const NHAC = ['binh', 'hung', 'dem', 'chien'];
const NHAC_CH = ['binh', 'dem', 'dem', 'dem', 'hung', 'chien', 'hung', 'dem', 'chien', 'hung', 'binh', 'binh'];   // bản nhạc theo từng chương — nhạc nền chạy suốt phim
const MUS = { g: {}, out: null };
async function amPrefetch() { await Promise.all([...AM_BED2, ...AM_ONE, ...NHAC.map((n) => 'nhac-' + n)].map(async (n) => { try { const r = await fetch('am/' + n + '.mp3'); if (r.ok) AM_RAW[n] = await r.arrayBuffer(); } catch (e) { console.warn('âm thanh', n, e); } })); }
async function amLoad() {
  await Promise.all([...AM_BED2, ...AM_ONE].map(async (n) => { try { const ab = AM_RAW[n] ? AM_RAW[n].slice(0) : await (await fetch('am/' + n + '.mp3')).arrayBuffer(); AM.buf[n] = await AM.ctx.decodeAudioData(ab); } catch (e) { console.warn('âm thanh', n, e); } }));
  for (const n of AM_BED2) { if (!AM.buf[n] || AM.beds[n]) continue; const s = AM.ctx.createBufferSource(); s.buffer = AM.buf[n]; s.loop = true; const g = AM.ctx.createGain(); g.gain.value = 0; s.connect(g).connect(AM.sfx); s.start(0, Math.random() * AM.buf[n].duration); AM.beds[n] = g; }
  MUS.out = AM.ctx.createGain(); MUS.out.gain.value = 0; MUS.out.connect(AM.out);
  await Promise.all(NHAC.map(async (n) => { try { const ab = AM_RAW['nhac-' + n] ? AM_RAW['nhac-' + n].slice(0) : await (await fetch('am/nhac-' + n + '.mp3')).arrayBuffer(); const b = await AM.ctx.decodeAudioData(ab);
    const s = AM.ctx.createBufferSource(); s.buffer = b; s.loop = true; const g = AM.ctx.createGain(); g.gain.value = 0; s.connect(g).connect(MUS.out); s.start(0); MUS.g[n] = g; } catch (e) { console.warn('nhạc nền', n, e); } }));
  AM.ready = true;
}
//@@ s50
function amLoat(n, vol, k) {                       // V1.3: loạt tên — nhiều tiếng bật dây / tên bay chồng lên nhau, lệch nhau vài phần mười giây
  const b = AM.buf[n]; if (!b || !AM.ready || !AM.on) return; const now = AM.ctx.currentTime;
  for (let i = 0; i < k; i++) { const s = AM.ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = 0.85 + Math.random() * 0.3; const g = AM.ctx.createGain(); g.gain.value = vol * (i ? 0.45 + Math.random() * 0.45 : 1);
    s.connect(g).connect(AM.sfx); s.start(now + (i ? Math.random() * 0.6 : 0)); }
}
function amTick(dt) {
  if (!AM.ready || !AM.on) { AM.prevT = T; return; }
  const live = (appMode === 'film' && playing) || appMode === 'explore', i = sceneIdx(T), sc = SC[i], u = clamp((T - sc.t0) / (sc.t1 - sc.t0), 0, 1);
  const plan = amPlan(i, u), k = live ? 1 : 0.2, now = AM.ctx.currentTime, voi = VOX.noi && VOX.el && !VOX.el.paused ? 0.7 : 1;
  for (const n in AM.beds) AM.beds[n].gain.setTargetAtTime((plan[n] || 0) * k * voi * (W.on ? 0.6 : 1), now, 0.8);
  if (live && T > AM.prevT && T - AM.prevT < 1) {
    for (const b of NG_BOAT) if (b.sinkT < 1e8 && AM.prevT < b.sinkT && T >= b.sinkT) amShot('tauchim', 0.6 * distVol(b.x, b.z));
    for (const tx of [336.5, 350.5, 516.5, 526.5]) if (AM.prevT < tx && T >= tx) amShot('hoxung', 0.9);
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
    MUS.out.gain.setTargetAtTime(live ? (W.on ? 0.22 : 0.32) * (VOX.noi && VOX.el && !VOX.el.paused ? 0.5 : 1) : 0, now, live ? (VOX.noi ? 0.4 : 1.2) : 0.5);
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
const ROUTES = [rBac, rNam, rLui, rHT, rCD, rTL, rRut, rDoHT, rDoCD, rChayHT, rChayCD];
const BIG_ROUTES = new Set([rBac, rNam, rLui, rTL, rRut]);
function update(dt) {
  if (appMode === 'film' && playing) { if (!VOX.sync()) T += dt * speed; if (T >= DUR) { T = DUR - 0.01; setPlaying(false); } } else VOX.sync();
  if (appMode === 'explore') { const sc = SC[exploreI]; T += dt; if (T >= sc.t1 || T < sc.t0) T = sc.t0 + 0.01; }
  const t = T;
  U.time.value += dt;
  const level = appMode === 'explore' && !tideAuto ? +$('tide').value : tideAt(t);
  tideNow = level; U.level.value = level; water.position.y = level;
  if (tideAuto) $('tide').value = level.toFixed(2);
  U.wetTop.value = level + 0.4;
  applySky(t, appMode === 'explore' ? forcedSky : '');
  scene.fog.density /= 1 + Math.max(0, camera.position.y - 600) / 900;
  if (W.on) walkTick(dt);
  SHOOT.n = 0;
  { const gu = groundMat.uniforms; gu.uSk.value = sun.intensity * renderer.toneMappingExposure; gu.uHk.value = hemi.intensity * renderer.toneMappingExposure; gu.uHc.value.copy(hemi.color); }
  nvBegin(); updateRiver(t, level); updateLand(t); drawAvatar(); nvEnd();
  const nvOn = $('ly-nv').checked;
  for (const m of NV_IMS) if (!nvOn) m.visible = false;
  for (const k in WP) WP[k].visible = nvOn || k === 'co'; for (const m of LAYER.nv) m.visible = nvOn; coFlag.visible = coFlagT.visible = coFlagQT.visible = cpFlag.visible = coOn;
  updateSmoke(t); updateArrows(t); updateFire(t); updateCities(t);
  const i = sceneIdx(t), scn = SC[i], shot = shotAt(t);
  // mũi tên hướng tiến
  const camH = camera.position.y - Math.max(hAt(camera.position.x, camera.position.z), level), arrOn = $('ly-arr').checked && !W.on && camH > 500, ex = appMode === 'explore', far = camH > 300;
  const on = (m, a, b, ci, p0, p1) => muiTenDat(m, arrOn && ((t >= a && t < b) || (ex && ci.includes(i))), ex ? 1 : sstep(p0, p1, t));
  on(rBac, 64, 116, [1], 66, 90); on(rNam, 68, 116, [1], 70, 96);
  on(rLui, 118, 186, [2], 120, 150);
  on(rHT, 208, 256, [3], 210, 232); on(rCD, 232, 256, [3], 234, 250); on(rTL, 238, 256, [3], 240, 254);
  if (t >= 400 && t < 436) { muiTenDat(rCD, arrOn, sstep(402, 420, t)); }
  on(rRut, 588, 642, [9], 590, 620); if (t >= 623 && t < 642) muiTenDat(rTL, arrOn, sstep(624, 638, t));
  if (t >= 668 && t < 690) { muiTenDat(rRut, arrOn, sstep(668, 684, t)); }
  muiTenDat(rDoHT, arrOn && far && ((t >= 336 && t < 360) || (ex && i === 5)), ex ? 1 : sstep(338, 352, t));
  muiTenDat(rDoCD, arrOn && far && ((t >= 514 && t < 540) || (ex && i === 8)), ex ? 1 : sstep(516, 530, t));
  muiTenDat(rChayHT, arrOn && far && t >= 366 && t < 386, sstep(366, 378, t)); muiTenDat(rChayCD, arrOn && far && t >= 552 && t < 574, sstep(552, 566, t));
  for (const m of BIG_ROUTES) if (m.visible && camH < 1400) muiTenDat(m, false);
  pulse.visible = false;
  const pk = t >= 296 && t < 312 ? FHT : t >= 476 && t < 497 ? FCD : null;
  if (pk && camera.position.y > 400) { pulse.visible = true; pulse.position.x = pk.x; pulse.position.z = pk.z; pulse.material.opacity = 0.6 * (0.5 + 0.5 * Math.sin(t * 3)); pulse.scale.setScalar(0.4 + ((t * 0.6) % 1) * 1.2); }
  // máy quay
  let povDone = false;
  if (appMode === 'film' && povOn) povDone = povTick();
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
  fill.intensity = isNight(t) ? 0.6 : 2.2;
  const under = camera.position.y < level - 0.05 && inR;
  $('underwater').style.opacity = under ? 1 : 0; if (under) { scene.fog.color.set(0x2c3a30); scene.fog.density = 0.02; }
  if (appMode === 'film' && playing && !userCam) { const ds = Math.min(t - scn.t0, scn.t1 - t); veil.style.opacity = ds < 0.45 ? 1 - ds / 0.45 : 0; } else veil.style.opacity = 0;
  const cc = appMode === 'film' && !userCam && camera.position.distanceTo(camLook) < 260; if (cc !== document.body.classList.contains('cancanh')) document.body.classList.toggle('cancanh', cc);
  if (scn.id !== lastScene) { lastScene = scn.id; $('stitle').textContent = `${scn.id} · ${scn.title}`; if (appMode === 'film') $('sdate').textContent = `Chương ${i + 1}/${NSC} · ${scn.title}`; $('slist').querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', k === i)); if (!$('docs').hidden) fillDocs(); }
  if (shot.id !== lastShot) { lastShot = shot.id; $('snote').textContent = `${shot.id} · ${shot.size} · ${shot.desc}`; $('snote').hidden = false; }
  $('stime').textContent = `${fmtT(t)} / ${fmtT(DUR)}`; if (!seeking) $('seek').value = Math.round((t / DUR) * 1000);
  updSub();
  const cd = appMode === 'film' ? CARDS.find((c) => t >= c[0] && t < c[1]) : null;
  if (cd) { $('cardK').textContent = cd[2]; $('cardT').textContent = cd[3]; $('cardS').textContent = cd[4]; card.style.opacity = sstep(cd[0], cd[0] + 0.8, t) * (1 - sstep(cd[1] - 1, cd[1], t)); } else card.style.opacity = 0;
  updatePoem(t);
  updateLabels(); amTick(dt); MU.tick();
  fpsN++; const nw = performance.now(); if (nw - fpsT > 1000) { $('fps').textContent = Math.round((fpsN * 1000) / (nw - fpsT)) + ' fps'; fpsN = 0; fpsT = nw; drawMinimap(); }
  else if ((fpsN & 7) === 0) drawMinimap();
}
// bài thơ "Tụng giá hoàn kinh sư" (Trần Quang Khải) hiện từng câu ở chương 12, theo giọng đọc
const POEM = [[716.7, 'Đoạt sáo Chương Dương độ,'], [724.98, 'Cầm Hồ Hàm Tử quan.'], [727.14, 'Thái bình tu trí lực,'], [729.26, 'Vạn cổ thử giang san.']];
function updatePoem(t) {
  const el = $('poem'); if (!el) return; const on = appMode === 'film' && t >= 716 && t < 741;
  el.hidden = !on; if (!on) return;
  el.style.opacity = sstep(716, 717.5, t) * (1 - sstep(739.4, 740.8, t));
  [...el.querySelectorAll('p')].forEach((p, k) => { p.style.opacity = sstep(POEM[k][0], POEM[k][0] + 1.2, t); });
  $('poemy').style.opacity = sstep(731, 732.5, t);
}
progress(0.92, 'Đang tải âm thanh…');
await amPrefetch();
progress(0.97, 'Đang chuẩn bị hình ảnh…');
//@@ s53
function frame() { const dt = Math.min(clock.getDelta(), 0.1); update(first ? 0 : dt); first = false; renderer.render(scene, camera); requestAnimationFrame(frame); }
setAppMode('film');
const QT0 = +(QS.get('t') || 0);
for (const tw of [5, 340, 530]) { T = tw; update(0); renderer.compile(scene, camera); renderer.render(scene, camera); }
T = clamp(QT0, 0, DUR - 0.01); update(0); renderer.render(scene, camera);
renderList(); connectStore();
const NV_XONG = nvNen();
const STILL = location.hash === '#still';
window.__sa = { NV_XONG, VOX, camera, controls, AM, MU, NVK, FHT, FCD, S_HT, S_CD, BO_HT, BO_CD, CP, boats, TT2, TT4, TNG, seek: (t) => { T = clamp(t, 0, DUR - 0.01); }, setPlaying, setAppMode, goView, get T() { return T; }, render: () => { update(0); renderer.render(scene, camera); }, ve: () => renderer.render(scene, camera), tinh: () => update(0), rv, bo, QT, NDU, QK, hG, lichAt, DV: { MARCH_C03, MARCH_C07, MARCH_C11, RUT_C10, NGQ_HT, NGQ_CD, TQ_HT, TQ_CD, BB_C02 }, KB: { KB_C10, KB_C02, KY_C07, KY_C11, KB_FORT }, FORT_T, groundMat };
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
