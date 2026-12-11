// Chế độ "Hình đẹp" (THỬ NGHIỆM, 08/12/2026) — bật bằng ?dep=1 trên trang sa bàn (hiện chỉ gói Biên Giới 1950 gọi).
// Mục tiêu: gần hơn với hình phim dựng sẵn bằng ánh sáng và hậu kỳ, không đổi mẫu 3D:
//  1. Bóng đổ mềm của mặt trời, khung bóng bám theo chỗ máy quay đang nhìn (người, xe, cây, nhà đổ bóng xuống đất)
//  2. Ánh sáng môi trường lấy từ chính bầu trời của sa bàn (xe, khí tài kim loại có phản chiếu trời)
//  3. Che sáng khe hẹp GTAO (chân người, gầm xe, kẽ đá tối dần như ảnh thật), bớt ánh sáng phẳng
//  4. Bloom nhẹ (mặt trời, lửa, chớp nổ toả sáng), khử răng cưa MSAA 4×
//  5. Chỉnh màu kiểu phim: tương phản, độ bão hoà, sáng ấm tối lạnh, tối góc
//  (tone: giữ ACES như bản thường, chỉnh màu bằng lớp cuối)
// Phím B (hoặc nút góc dưới trái) bật/tắt để so trước/sau ngay trên cùng khung hình.
import { EffectComposer } from '../engine/2.2.0/vendor/three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from '../engine/2.2.0/vendor/three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from '../engine/2.2.0/vendor/three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from '../engine/2.2.0/vendor/three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../engine/2.2.0/vendor/three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from '../engine/2.2.0/vendor/three/addons/postprocessing/ShaderPass.js';

const GRADE = {
  uniforms: { tDiffuse: { value: null }, uContrast: { value: 1.1 }, uSat: { value: 1.15 }, uVig: { value: 0.28 }, uWarm: { value: 0.035 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uContrast,uSat,uVig,uWarm; varying vec2 vUv;
  void main(){ vec4 c=texture2D(tDiffuse,vUv); vec3 col=c.rgb;
    float l=dot(col,vec3(.2126,.7152,.0722));
    col=mix(vec3(l),col,uSat);                                   // độ bão hoà
    col=(col-.5)*uContrast+.5;                                   // tương phản quanh xám giữa
    col+=vec3(uWarm,uWarm*.4,-uWarm)*smoothstep(.45,1.,l);       // vùng sáng ấm
    col+=vec3(-uWarm*.5,0.,uWarm*.6)*(1.-smoothstep(0.,.35,l));  // vùng tối hơi lạnh
    vec2 d=vUv-.5; col*=1.-uVig*smoothstep(.2,.85,dot(d,d)*2.2); // tối góc
    gl_FragColor=vec4(clamp(col,0.,1.),c.a); }`,
};

export async function batDep(o) {
  const { THREE, renderer, scene, camera, sun, hemi, amb, camLook, sunDir, sky, cao } = o;
  const st = { on: true, frame: 0, envDir: new THREE.Vector3(9, 9, 9), envT: -1e9 };
  const ambGoc = amb.intensity, tmGoc = renderer.toneMapping, expGoc = renderer.toneMappingExposure;

  // ---------- bóng đổ
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const MS = cao ? 4096 : 2048;
  sun.shadow.mapSize.set(MS, MS);
  sun.shadow.radius = 2;
  const daDanh = new WeakSet();
  const coDen = (m) => m && (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial);
  function danhDau() {                       // vật mới tải (xe, người, khí tài xuất hiện giữa phim) cũng được đánh dấu
    scene.traverse((x) => {
      if (!x.isMesh || daDanh.has(x)) return; daDanh.add(x);
      const M = Array.isArray(x.material) ? x.material : [x.material];
      if (!M.every(coDen)) return;
      x.receiveShadow = true;
      x.castShadow = !M.some((m) => m.transparent && m.opacity < 0.9) && !(x.geometry && x.geometry.type === 'PlaneGeometry');
      for (const m of M) if (m.isMeshStandardMaterial) m.envMapIntensity = 0.7;
    });
  }
  danhDau();

  // ---------- ánh sáng môi trường từ bầu trời sa bàn
  const pm = new THREE.PMREMGenerator(renderer);
  const skyScene = new THREE.Scene(); skyScene.add(new THREE.Mesh(sky.geometry, sky.material));
  let envRT = null;
  function capNhatMoiTruong(now) {
    if (st.envDir.distanceTo(sunDir) < 0.03 && now - st.envT < 20000) return;
    st.envDir.copy(sunDir); st.envT = now;
    const cu = envRT; envRT = pm.fromScene(skyScene, 0.04, 1, 300000);
    scene.environment = envRT.texture; if (cu) cu.dispose();
  }

  // ---------- chuỗi hậu kỳ
  const W = () => innerWidth, H = () => innerHeight, pr = renderer.getPixelRatio();
  const rt = new THREE.WebGLRenderTarget(W() * pr, H() * pr, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(pr); composer.setSize(W(), H());
  composer.addPass(new RenderPass(scene, camera));
  const ao = new GTAOPass(scene, camera, W(), H());
  ao.output = GTAOPass.OUTPUT.Default; ao.blendIntensity = 0.75;
  ao.updateGtaoMaterial({ radius: 2.5, distanceExponent: 1.6, thickness: 2, scale: 1.2, samples: cao ? 16 : 12 });
  // AO chỉ cho cận cảnh: xa hơn ~150 m độ sâu không đủ chính xác → ô vuông đen trên rừng, hào tối đen (thử 08/12). Mờ dần theo khoảng cách.
  ao.gtaoMaterial.uniforms.uAoXa = { value: 150 };
  ao.gtaoMaterial.fragmentShader = ao.gtaoMaterial.fragmentShader.replace('uniform float radius;', 'uniform float radius; uniform float uAoXa;')
    .replace('ao = pow(ao, scale);', 'ao = pow(ao, scale); ao = mix(ao, 1., smoothstep(uAoXa * 0.4, uAoXa, -viewPos.z));');
  ao.gtaoMaterial.needsUpdate = true;
  ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: cao ? 16 : 8 });
  const anGoc = ao.overrideVisibility.bind(ao);
  ao.overrideVisibility = function () {     // trời, nước, khói, nhãn không tham gia che sáng
    anGoc();
    scene.traverse((x) => { const m = x.material; if (x.visible && m && !Array.isArray(m) && (m.isShaderMaterial || m.transparent)) x.visible = false; });   // khôi phục theo bảng đã lưu ở anGoc
  };
  composer.addPass(ao);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W(), H()), 0.22, 0.55, 0.88);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GRADE);
  composer.addPass(grade);
  addEventListener('resize', () => composer.setSize(W(), H()));

  // ---------- áp dụng / gỡ
  function apDung(on) {
    st.on = on;
    sun.castShadow = on;
    renderer.toneMapping = tmGoc;                         // giữ ACES (AgX thử 08/12 làm màu xám, nhạt)
    renderer.toneMappingExposure = on ? 1.05 : expGoc;
    if (!on) { scene.environment = null; amb.intensity = ambGoc; st.envT = -1e9; st.envDir.set(9, 9, 9); }
    scene.traverse((x) => { const M = x.material ? (Array.isArray(x.material) ? x.material : [x.material]) : []; for (const m of M) m.needsUpdate = true; });
    nut.textContent = on ? '✨ Hình đẹp: BẬT (B)' : 'Hình đẹp: TẮT (B)';
    nut.style.background = on ? 'rgba(184,134,42,.95)' : 'rgba(28,22,15,.9)';
    nut.style.color = on ? '#1a130b' : '#f1e2b8';
  }
  const nut = document.createElement('button');
  nut.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:90;border:1px solid #c9a24a;border-radius:99px;padding:6px 12px;font:600 12px system-ui,sans-serif;cursor:pointer';
  nut.onclick = () => apDung(!st.on);
  addEventListener('keydown', (e) => { if ((e.key === 'b' || e.key === 'B') && !/INPUT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName)) apDung(!st.on); });
  document.body.append(nut);

  // ---------- khung bóng bám theo chỗ máy quay nhìn (canh theo lưới điểm ảnh bóng để bóng không rung khi máy chạy)
  const _r = new THREE.Vector3(), _u = new THREE.Vector3(), _c = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
  function datBong() {
    const d = camera.position.distanceTo(camLook);
    const half = Math.min(600, Math.max(12, d * 0.8));   // khung bóng tối đa 1,2 km: xa hơn thì mỗi điểm ảnh bóng quá to, rừng xa lốm đốm ô vuông
    const sd = _c.copy(sunDir).normalize();
    if (sd.y < 0.04) { sun.castShadow = false; return; }
    sun.castShadow = true;
    _r.crossVectors(_up, sd).normalize(); _u.crossVectors(sd, _r).normalize();
    const texel = (2 * half) / MS, tam = camLook.clone();
    const a = Math.round(tam.dot(_r) / texel) * texel - tam.dot(_r), b = Math.round(tam.dot(_u) / texel) * texel - tam.dot(_u);
    tam.addScaledVector(_r, a).addScaledVector(_u, b);
    const L = half * 3 + 1500;
    sun.target.position.copy(tam); sun.position.copy(tam).addScaledVector(sd, L);
    sun.target.updateMatrixWorld();
    const sc = sun.shadow.camera;
    sc.left = sc.bottom = -half; sc.right = sc.top = half; sc.near = 1; sc.far = L * 2; sc.updateProjectionMatrix();
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = texel * 1.5;
  }

  apDung(true);
  return {
    get on() { return st.on; },
    toggle: (v) => apDung(v == null ? !st.on : !!v),
    get may() { return { composer, ao, bloom, grade, sun, st }; },        // để chỉnh thử thông số trong bảng điều khiển
    ve() {
      if (!st.on) { renderer.render(scene, camera); return; }
      if ((st.frame++ & 63) === 0) danhDau();
      datBong();
      amb.intensity = ambGoc * 0.6;                        // bớt ánh sáng phẳng: AO và bóng tạo khối
      if (sun.intensity !== st.sunDat) { st.sunDat = sun.intensity * 1.2; sun.intensity = st.sunDat; }   // nắng gắt hơn một chút (không nhân dồn nếu update() không đặt lại)
      capNhatMoiTruong(performance.now());
      const d = camera.position.distanceTo(camLook);
      ao.gtaoMaterial.uniforms.radius.value = Math.min(3, Math.max(0.8, d * 0.025));
      composer.render();
    },
  };
}
