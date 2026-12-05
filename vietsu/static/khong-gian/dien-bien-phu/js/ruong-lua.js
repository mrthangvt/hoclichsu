// Bản sao từ mô-đun ruộng lúa dùng chung (ruong-lua/web/ruong-lua.js, v0 04/12/2026); chỉ thêm tuỳ chọn o.gltf.
// Ruộng lúa cho sa bàn (Three.js) — 4 mức chi tiết, vẽ bằng GPU instancing, lúa đung đưa trong shader.
//   LOD0 ~1.000 tam giác / cụm (ô 0,5 m × 0,5 m = 2×2 khóm cấy cách 25 cm)
//   LOD1 ~120–180 tam giác / cụm · LOD2 6 tam giác / cụm (2 thẻ đứng + 1 thẻ ngang, Alpha Mask)
//   LOD3 ảnh phủ mặt ruộng (luôn vẽ, là nền nhìn xuyên kẽ lá và là toàn bộ ruộng ở xa)
// Dùng:
//   const R = await RuongLua.tao(THREE, { glb, nen: { xanh: tex, chin: tex }, thua: [{ giong: 'chin', diem: [[x, z], ...] }], dat: (x, z) => y })
//   scene.add(R.nhom);  mỗi khung: R.capNhat(camera, giây)
// Không có object riêng cho từng cây: mỗi giống × mỗi LOD là MỘT InstancedMesh, đổ lại theo vùng 8 m × 8 m khi máy quay di chuyển.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const CUM = 0.5;          // cạnh ô cụm lúa (m)
const VUNG = 8;           // cạnh vùng quản lý LOD (m)
const SUC = { lod0: 4000, lod1: 14000, lod2: 70000 };   // sức chứa mỗi InstancedMesh

function trongDaGiac(x, z, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, zi] = P[i], [xj, zj] = P[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c;
  }
  return c;
}
function khoangCachCanh(x, z, P) {          // khoảng cách tới bờ thửa gần nhất
  let d = 1e9;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, az] = P[j], [bx, bz] = P[i], ex = bx - ax, ez = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)));
    d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t));
  }
  return d;
}
function ngauNhien(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---- shader gió: uốn theo chiều cao (h²), sóng chạy theo hướng gió + cơn gió lớn chậm
const GIO_KHAI = /* glsl */`
uniform float uT; uniform vec2 uHuong; uniform float uManh; uniform float uCao;
vec2 gioTai(vec2 p, float t) {
  float d = dot(p, uHuong);
  float con = 0.55 + 0.45 * sin(d * 0.045 - t * 0.55) * sin(dot(p, vec2(-uHuong.y, uHuong.x)) * 0.03 + t * 0.21);
  float song = sin(d * 0.42 - t * 1.9) * 0.6 + sin(d * 1.1 - t * 3.3 + p.x * 0.3) * 0.25 + 0.55;
  return uHuong * song * con * uManh;
}
`;
function ganGio(THREE, mat, U, coLod3, mo) {
  mat.customProgramCacheKey = () => 'ruong-lua-' + (coLod3 ? 3 : 0) + (mo ? 'm' : '');
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = GIO_KHAI + (coLod3 ? 'varying vec3 vWp;\n' : '') + sh.vertexShader;
    if (!coLod3) {
      sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 goc = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float h = clamp(position.y / uCao, 0.0, 1.2); h *= h;
        vec2 g = gioTai(goc.xz, uT) * 0.22 * h;
        float s2 = dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz);
        vec3 lo = transpose(mat3(instanceMatrix)) * vec3(g.x, 0.0, g.y) / s2;
        transformed += lo; transformed.y -= length(g) * 0.35 * h * uCao;`);
    } else {
      sh.vertexShader = sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = GIO_KHAI + 'varying vec3 vWp;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        vec2 g = gioTai(vWp.xz, uT); diffuseColor.rgb *= 0.93 + 0.16 * dot(g, uHuong) / max(uManh, 0.001);`);
    }
    if (mo) {   // LOD2 mờ dần ở rìa ngoài bằng lưới điểm (không cần trong suốt) → ranh giới vùng không thành bậc thang
      sh.fragmentShader = 'uniform float uXa;\n' + sh.fragmentShader.replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
        { float dd = length(vViewPosition); float f = smoothstep(uXa - 14.0, uXa + 2.0, dd);
          float hs = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453); if (hs < f) discard; }`);
    }
    // lá mỏng hai mặt: giữ pháp tuyến hướng lên của lưới cho cả mặt sau (không lật → không đen)
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>',
      THREE.ShaderChunk.normal_fragment_begin.replace(/normal\s*(\*=|=\s*normal\s*\*)\s*faceDirection\s*;/g, ''));
  };
}

// chia đôi cạnh dài nhất tới khi mọi cạnh < L (m); trả lưới không chỉ số, có uv giả (được đặt lại sau)
function chiaNho(THREE, g, L) {
  const p = g.attributes.position, ix = g.index ? g.index.array : null, n = ix ? ix.length : p.count;
  let T = []; for (let i = 0; i < n; i += 3) { const t = []; for (let k = 0; k < 3; k++) { const j = ix ? ix[i + k] : i + k; t.push([p.getX(j), p.getY(j)]); } T.push(t); }
  const out = [];
  while (T.length) { const t = T.pop(); let mi = -1, md = L * L;
    for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2; if (d > md) { md = d; mi = k; } }
    if (mi < 0) { out.push(t); continue; }
    const a = t[mi], b = t[(mi + 1) % 3], c = t[(mi + 2) % 3], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    T.push([a, m, c], [m, b, c]); }
  const pos = [], uv = []; for (const t of out) for (const v of t) { pos.push(v[0], v[1], 0); uv.push(0, 0); }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); r.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  r.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); g.dispose(); return r;
}

export class RuongLua {
  static async tao(THREE, o) {
    const R = new RuongLua(); R.T = THREE; R.o = o;
    R.bk = Object.assign({ lod0: 7, lod1: 18, lod2: 55 }, o.banKinh || {});
    R.U = { uT: { value: 0 }, uHuong: { value: new THREE.Vector2(...(o.gio?.huong || [0.8, 0.6])).normalize() }, uManh: { value: o.gio?.manh ?? 1 }, uCao: { value: 1 } };
    R.nhom = new THREE.Group(); R.nhom.name = 'ruong-lua'; R.uXa = { value: R.bk.lod2 };
    const gltf = o.gltf || await new Promise((ok, loi) => new GLTFLoader().parse(o.glb, '', ok, loi));   // sa bàn ĐBP: truyền sẵn gltf đã nạp
    const luoi = {}; gltf.scene.traverse((n) => { if (n.isMesh) luoi[n.name] = n; });
    R.dat = o.dat || (() => 0);
    R.giong = {};
    for (const g of ['xanh', 'chin']) {
      const G = (R.giong[g] = { lod: [] });
      for (let l = 0; l < 3; l++) {
        const m = luoi[`${g}_LOD${l}`]; if (!m) continue;
        const geo = m.geometry; geo.computeBoundingBox();
        const U = Object.assign({}, R.U, { uCao: { value: geo.boundingBox.max.y } });
        const mat = l < 2
          ? new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })
          : new THREE.MeshLambertMaterial({ map: m.material.map, alphaTest: 0.45, side: THREE.DoubleSide });
        if (l === 2) U.uXa = R.uXa;
        ganGio(THREE, mat, U, false, l === 2);
        const cap = SUC['lod' + l];
        const im = new THREE.InstancedMesh(geo, mat, cap); im.count = 0; im.frustumCulled = false;
        im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.name = `${g}_LOD${l}`;
        R.nhom.add(im); G.lod.push(im);
      }
    }
    // ---- dựng thửa: lưới cụm theo hướng cạnh đầu (cấy thẳng hàng), gom theo vùng
    R.vung = new Map(); R.matRuong = {};
    for (const [k, tx] of Object.entries(o.nen || {})) {
      tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      const m = new THREE.MeshLambertMaterial({ map: tx, side: THREE.DoubleSide, color: o.mauNen ?? 0xffffff }); ganGio(THREE, m, R.U, true); R.matRuong[k] = m;
    }
    let tong = 0; R._mat = {};
    for (const [ti, th] of o.thua.entries()) {
      const P = th.diem, bo = th.bo ?? 0.35, rnd = ngauNhien(1234 + ti * 7919);
      const [ax, az] = P[0], [bx, bz] = P[1]; const L = Math.hypot(bx - ax, bz - az);
      const ux = (bx - ax) / L, uz = (bz - az) / L, vx = -uz, vz = ux; const goc = Math.atan2(-uz, ux);
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (const [x, z] of P) { const u = (x - ax) * ux + (z - az) * uz, v = (x - ax) * vx + (z - az) * vz; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
      for (let u = u0 + CUM / 2; u < u1; u += CUM) for (let v = v0 + CUM / 2; v < v1; v += CUM) {
        const x = ax + ux * u + vx * v, z = az + uz * u + vz * v;
        if (!trongDaGiac(x, z, P) || khoangCachCanh(x, z, P) < bo) continue;
        const key = Math.floor(x / VUNG) + ',' + Math.floor(z / VUNG) + ',' + th.giong;
        let V = R.vung.get(key);
        if (!V) R.vung.set(key, (V = { giong: th.giong, a: [], box: new THREE.Box3() }));
        const y = R.dat(x, z), s = 0.9 + rnd() * 0.2;
        V.a.push(x + (rnd() - 0.5) * 0.03, y, z + (rnd() - 0.5) * 0.03, goc + (rnd() < 0.5 ? 0 : Math.PI) + (rnd() - 0.5) * 0.25, s);
        V.box.expandByPoint(new THREE.Vector3(x, y, z)); V.box.expandByPoint(new THREE.Vector3(x, y + 1.1, z)); tong++;
      }
      // LOD3: mặt ruộng phủ ảnh, nâng 2 cm
      if (R.matRuong[th.giong]) {
        const sh = new THREE.Shape(P.map(([x, z]) => new THREE.Vector2(x, z)));
        let geo = new THREE.ShapeGeometry(sh);
        if (o.chiaNho) geo = chiaNho(THREE, geo, o.chiaNho);   // sa bàn ĐBP: chia nhỏ tam giác để mặt ruộng bám địa hình
        const pa = geo.attributes.position, uv = geo.attributes.uv;
        for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getY(i); pa.setXYZ(i, x, R.dat(x, z) + (o.nang ?? 0.02), z); uv.setXY(i, x / 4, -z / 4); }
        geo.computeVertexNormals(); const nn = geo.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0);
        (R._mat[th.giong] ||= []).push(geo);
      }
    }
    for (const [g, ds] of Object.entries(R._mat)) {
      const me = new THREE.Mesh(mergeGeometries(ds), R.matRuong[g]); me.name = 'mat-ruong-' + g; me.receiveShadow = true; R.nhom.add(me);
      ds.forEach((d) => d.dispose());
    }
    delete R._mat;
    for (const V of R.vung.values()) { V.a = new Float32Array(V.a); V.c = V.box.getCenter(new THREE.Vector3()); }
    R.tong = tong; R._fr = new THREE.Frustum(); R._pm = new THREE.Matrix4(); R._cu = null; R.dem = [0, 0, 0];
    return R;
  }
  capNhat(cam, t) {
    this.U.uT.value = t;
    const p = cam.position;
    if (this._cu && this._cu.distanceToSquared(p) < 0.36 && !this._ep) return;   // chỉ đổ lại khi máy quay đi > 0,6 m
    this._cu = p.clone(); this._ep = false;
    this._pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this._fr.setFromProjectionMatrix(this._pm);
    const bk = this.bk, n = {};
    for (const g of Object.keys(this.giong)) n[g] = [0, 0, 0];
    for (const V of this.vung.values()) {
      const d = V.c.distanceTo(p) - VUNG * 0.7;
      const l = d < bk.lod0 ? 0 : d < bk.lod1 ? 1 : d < bk.lod2 ? 2 : -1;
      if (l < 0 || !this._fr.intersectsBox(V.box)) continue;
      const im = this.giong[V.giong].lod[l], A = im.instanceMatrix.array, a = V.a;
      let k = n[V.giong][l]; const cap = im.instanceMatrix.count;
      for (let i = 0; i < a.length && k < cap; i += 5, k++) {
        const c = Math.cos(a[i + 3]) * a[i + 4], s = Math.sin(a[i + 3]) * a[i + 4], sc = a[i + 4], o = k * 16;
        A[o] = c; A[o + 1] = 0; A[o + 2] = -s; A[o + 3] = 0; A[o + 4] = 0; A[o + 5] = sc; A[o + 6] = 0; A[o + 7] = 0;
        A[o + 8] = s; A[o + 9] = 0; A[o + 10] = c; A[o + 11] = 0; A[o + 12] = a[i]; A[o + 13] = a[i + 1]; A[o + 14] = a[i + 2]; A[o + 15] = 1;
      }
      n[V.giong][l] = k;
    }
    this.dem = [0, 0, 0];
    for (const [g, G] of Object.entries(this.giong)) G.lod.forEach((im, l) => { im.count = n[g][l]; im.instanceMatrix.needsUpdate = true; this.dem[l] += n[g][l]; });
  }
  datBanKinh(bk) { Object.assign(this.bk, bk); this.uXa.value = this.bk.lod2; this._ep = true; }
  datGio(manh, huong) { this.U.uManh.value = manh; if (huong) this.U.uHuong.value.set(...huong).normalize(); }
}
