//#S6
// ------------------------------------------------------------------ V1.1 Tây Nguyên 1975: MỘT sa bàn liền (anh Thắng 02/12/2026: phim kể liền mạch, không tải lại trang giữa các hồi)
// Tầng nền 'chien-dich' (R 160 km) + ba MẢNH CHI TIẾT terrain/vung/<tên>/ (Buôn Ma Thuột, Phước An, đường số 7) đặt đúng chỗ trên nền.
// Ở đây (trước khi dựng lưới nền): tải mảnh, hạ địa hình nền dưới lòng mảnh 90 m để lưới nền không chọc lên mặt mảnh.
const VUNG = await Promise.all(['buon-ma-thuot', 'phuoc-an', 'duong-7'].map(async (ten) => {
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
  const r0 = V.R - 1300;
  for (let i = 0; i < NG; i++) for (let j = 0; j < NG; j++) { const x = -HALF + (j + 0.5) * PX, z = -HALF + (i + 0.5) * PX; if ((x - V.cx) ** 2 + (z - V.cz) ** 2 < r0 * r0) HG[i * NG + j] -= 90; }
  /* độ cao riêng của mảnh (song tuyến), dùng khi dựng lưới mảnh */
  V.hp = (x, z) => { const P = (2 * V.half) / V.N; let gx = (x - V.cx + V.half) / P - 0.5, gz = (z - V.cz + V.half) / P - 0.5; gx = Math.min(Math.max(gx, 0), V.N - 1.001); gz = Math.min(Math.max(gz, 0), V.N - 1.001);
    const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, a = V.H[j * V.N + i], b = V.H[j * V.N + i + 1], c = V.H[(j + 1) * V.N + i], e = V.H[(j + 1) * V.N + i + 1];
    return (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + e * fx) * fz; };
  /* mặt nạ đường: cây không mọc trên đường */
  V.duong = (x, z) => { const n = V.N, P = (2 * V.half) / n, j = Math.floor((x - V.cx + V.half) / P), i = Math.floor((z - V.cz + V.half) / P); return i >= 0 && j >= 0 && i < n && j < n && V.M[i * n + j] === 1; };
}
//#S7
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
