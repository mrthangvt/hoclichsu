/* Điện Biên Phủ 1954 — động cơ sa bàn (three.js 0.160). Đọc docs/TOM_TAT.md và docs/dien-bien-phu/KICH_BAN_V1.md trước khi sửa.
   Một địa hình gốc, nhiều trạng thái lịch sử: trạng thái cứ điểm lấy từ data/events.json, không viết cứng trong camera/hiệu ứng.
   Toạ độ Blender (X Đông, Y Bắc, Z lên, mét) → three: B(x,y,z) = (x, z, -y). */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import {createAudio} from './audio.js';
import {startDirector} from './director.js?v=20261205f';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {dungHaoVaDuong} from './hao.js';
import {RuongLua} from './ruong-lua.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

const $=id=>document.getElementById(id);
const MOBILE=matchMedia('(pointer:coarse)').matches;
const B=(x,y,z=0)=>new THREE.Vector3(x,z,-y);
if(window.parent===window&&location.pathname.includes('/khong-gian/'))$('back').hidden=false;

/* ---------------- renderer ---------------- */
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,stencil:true,antialias:!MOBILE,powerPreference:'high-performance',logarithmicDepthBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,MOBILE?1.2:1.6));
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0xb9c4cc,0.00009);
const camera=new THREE.PerspectiveCamera(40,1,.3,80000);
const controls=new OrbitControls(camera,canvas);
controls.enableDamping=true;controls.maxPolarAngle=Math.PI*.49;controls.minDistance=3;controls.maxDistance=18000;

const sky=new THREE.Mesh(new THREE.SphereGeometry(60000,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{chieu:{value:0},dem:{value:0},sang:{value:0},may:{value:.3},flash:{value:0}},
  vertexShader:`varying vec3 vd;void main(){vd=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`,
  fragmentShader:`varying vec3 vd;uniform float chieu,dem,sang,may,flash;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.1;a*=.5;}return v;}
  void main(){float y=vd.y;
   vec3 c=mix(vec3(.80,.84,.86),vec3(.42,.58,.76),smoothstep(0.,.5,y));
   c=mix(c,mix(vec3(.98,.62,.34),vec3(.46,.42,.55),smoothstep(0.,.45,y)),chieu);
   c=mix(c,mix(vec3(.93,.78,.62),vec3(.55,.62,.72),smoothstep(0.,.4,y)),sang);
   float cl=fbm(vd.xz/(y+.2)*1.6);float cov=smoothstep(.7-may*.55,.95-may*.35,cl)*smoothstep(0.,.12,y);
   vec3 cc=mix(vec3(1.),vec3(.42,.44,.47),may);c=mix(c,cc,cov*(.5+may*.5));c=mix(c,vec3(.55,.57,.6)*(1.-chieu*.3),may*.55);
   vec3 nc=mix(vec3(.05,.05,.07),vec3(.01,.015,.03),smoothstep(0.,.4,y));nc+=step(.9988,h(floor(vd.xz/(y+.3)*300.)))*smoothstep(.1,.4,y)*.5*(1.-may);
   c=mix(c,nc,dem);c+=flash*vec3(.85,.85,1.)*(.3+.7*smoothstep(-.05,.4,y));
   if(y<0.)c=mix(c,c*.6,clamp(-y*6.,0.,1.));gl_FragColor=vec4(c,1.);}`}));
const SKY=sky.material.uniforms;sky.renderOrder=-1;scene.add(sky);
const hemi=new THREE.HemisphereLight(0xdfe8ff,0x4a4030,1.5);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff1dc,2.6);scene.add(sun,sun.target);
const flashLight=new THREE.PointLight(0xffa050,0,6000,1.1);scene.add(flashLight);

/* ---------------- tải tài nguyên ---------------- */
const ASSETS=Object.assign({static:'models/static.glb',mau:'models/mau.glb',nhanvat:'models/nhanvat.glb',linh:'models/linh_balo.glb',linhmoi:'models/linh_moi.glb',phap:'models/phap.glb',giap:'models/giap.glb',xucdat:'models/xucdat.glb',caymau:'models/cay_tan_rong_lod1.glb',caylod2:'models/cay_tan_rong_lod2.glb',cayimp:'tex/cay_tan_rong_impostor.webp',haotex:'tex/hao_atlas.webp',haon:'tex/hao_atlas_n.webp',duongtex:'tex/duong_atlas.webp',duongn:'tex/duong_atlas_n.webp',lua:'models/lua.glb',nvbodoi:'models/nv_bodoi_1954.glb?v=5',nvbodoimoi:'models/nv_bodoi_1954_khungmoi.glb?v=5',dongtacmoi:'models/dongtac_moi.glb?v=1',luaxanh:'tex/lua_xanh_nen.webp',luachin:'tex/lua_chin_nen.webp',hq:'models/hq.glb',khitai:'models/khitai.glb',k_m24:'models/kho/m24.glb',k_gmc:'models/kho/gmc_cckw.glb',k_jeep:'models/kho/jeep_mb.glb',k_c47:'models/kho/c47.glb',
  cay:'data/cay.bin',dat:'tex/dat.webp',datn:'tex/dat_n.webp',chim:'audio/chim-buoi-sang.mp3',xuan:'audio/nhac-xuan-ve-tren-ban-mong.mp3',gp:'audio/nhac-giai-phong-dien-bien.mp3',caymeta:'data/cay.json',matdat:MOBILE?'tex/matdat_2k.jpg':'tex/matdat_4k.jpg',draco:'vendor/three/addons/libs/draco/',dracoType:'wasm'},window.ASSETS||{});
const draco=new DRACOLoader();draco.setDecoderPath(ASSETS.draco);draco.setDecoderConfig({type:ASSETS.dracoType});
const loader=new GLTFLoader();loader.setDRACOLoader(draco);loader.setMeshoptDecoder(MeshoptDecoder);   /* mẫu kho khí tài: meshopt + ảnh webp */
const W8={static:.34,mau:.1,nhanvat:.1,linh:.08,linhmoi:.07,phap:.03,giap:.02,caymau:.02,caylod2:.01,cayimp:.01,haotex:.005,haon:.005,duongtex:.005,duongn:.005,lua:.01,nvbodoi:.02,nvbodoimoi:.02,dongtacmoi:.01,luaxanh:.003,luachin:.003,hq:.03,khitai:.03,k_m24:.01,k_gmc:.01,k_jeep:.01,k_c47:.01,matdat:.16,cay:.12};const prog={};
function setProg(k,v){prog[k]=v;let s=0;for(const q in W8)s+=(prog[q]||0)*W8[q];$('fill').style.width=(s*100).toFixed(0)+'%'}
function fetchBuf(url,key){return new Promise((res,rej)=>{const x=new XMLHttpRequest();const b64=url.endsWith('.txt');x.open('GET',url);x.responseType=b64?'text':'arraybuffer';
  x.onprogress=e=>{if(e.total)setProg(key,e.loaded/e.total)};x.onerror=()=>rej(new Error('Không tải được '+url));
  x.onload=()=>{if(x.status>=400)return rej(new Error('Không tải được '+url));setProg(key,1);if(!b64)return res(x.response);
    const bin=atob(x.responseText.trim());const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);res(u.buffer)};x.send()})}
const parse=buf=>new Promise((res,rej)=>loader.parse(buf,'',res,rej));
const json=u=>fetch(u).then(r=>r.json());
const imgTex=(buf,type='image/jpeg')=>new Promise((res,rej)=>{const url=URL.createObjectURL(new Blob([buf],{type}));new THREE.TextureLoader().load(url,t=>{URL.revokeObjectURL(url);res(t)},undefined,rej)});
const [gS,gM,gN,gL0,gP,gG,gX,gC,gH,TEX,TDAT,TDATN,CAY,CAYM,SC,PLACES,EVENTS,SCENES,SOURCES,gK,HAOJ,CLIPS_NGOI,gL,kM24,kGMC,kJEEP,kC47,gC2,TIMP,THAO,THAON,TDUONG,TDUONGN,gLUA,TLUAX,TLUAC,gNV1,gNV2,gDT]=await Promise.all([
  fetchBuf(ASSETS.static,'static').then(parse),fetchBuf(ASSETS.mau,'mau').then(parse),fetchBuf(ASSETS.nhanvat,'nhanvat').then(parse),fetchBuf(ASSETS.linh,'linh').then(parse),fetchBuf(ASSETS.phap,'phap').then(parse),fetchBuf(ASSETS.giap,'giap').then(parse),fetchBuf(ASSETS.xucdat,'xucdat').then(parse),fetchBuf(ASSETS.caymau,'caymau').then(parse),fetchBuf(ASSETS.hq,'hq').then(parse),
  fetchBuf(ASSETS.matdat,'matdat').then(imgTex),fetchBuf(ASSETS.dat,'dat').then(b=>imgTex(b,'image/webp')),fetchBuf(ASSETS.datn,'datn').then(b=>imgTex(b,'image/webp')),fetchBuf(ASSETS.cay,'cay').then(b=>new Int16Array(b)),json(ASSETS.caymeta),
  json('data/scene.json'),json('data/places.json'),json('data/events.json'),json('data/scenes.json?v=20261205b'),json('data/sources.json'),
  fetchBuf(ASSETS.khitai,'khitai').then(parse),json('data/hao.json'),json('data/clips_ngoi.json').catch(()=>[]),fetchBuf(ASSETS.linhmoi,'linhmoi').then(parse),
  ...['k_m24','k_gmc','k_jeep','k_c47'].map(k=>fetchBuf(ASSETS[k],k).then(parse).catch(e=>{console.warn('mẫu kho',k,e);return null})),
  fetchBuf(ASSETS.caylod2,'caylod2').then(parse),fetchBuf(ASSETS.cayimp,'cayimp').then(b=>imgTex(b,'image/webp')),
  ...['haotex','haon','duongtex','duongn'].map(k=>fetchBuf(ASSETS[k],k).then(b=>imgTex(b,'image/webp'))),
  fetchBuf(ASSETS.lua,'lua').then(parse).catch(e=>{console.warn('ruộng lúa',e);return null}),...['luaxanh','luachin'].map(k=>fetchBuf(ASSETS[k],k).then(b=>imgTex(b,'image/webp')).catch(()=>null)),
  ...['nvbodoi','nvbodoimoi'].map(k=>fetchBuf(ASSETS[k],k).then(parse).catch(e=>{console.warn('nhân vật MPFB',k,e);return null})),
  fetchBuf(ASSETS.dongtacmoi,'dongtacmoi').then(parse).catch(e=>{console.warn('động tác mới',e);return null})
]).catch(e=>{$('loadtxt').textContent=e.message;throw e});
$('loadtxt').textContent='Đang dựng sa bàn…';

/* ---------------- địa hình + lưới độ cao (camera an toàn) ---------------- */
const world=gS.scene;scene.add(world);
let ground=null;world.traverse(o=>{if(o.isMesh&&/^DiaHinh/.test(o.name))ground=o});
const HG=(()=>{const X0=-5500,Y0=-7360,S=20,NX=519,NY=636,h=new Float32Array(NX*NY).fill(-1e9);
  const p=ground.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const ix=Math.round((x-X0)/S),iy=Math.round((-z-Y0)/S);if(ix>=0&&iy>=0&&ix<NX&&iy<NY){const k=iy*NX+ix;if(y>h[k])h[k]=y}}
  let peak=-1e9;for(let i=0;i<h.length;i++){if(h[i]<-1e8)h[i]=0;if(h[i]>peak)peak=h[i]}
  return{X0,Y0,S,NX,NY,h,peak}})();
// độ cao địa hình tại (x,y) Blender
function hAt(x,y){const fx=Math.min(HG.NX-1.001,Math.max(0,(x-HG.X0)/HG.S)),fy=Math.min(HG.NY-1.001,Math.max(0,(y-HG.Y0)/HG.S));
  const i=Math.floor(fx),j=Math.floor(fy),u=fx-i,v=fy-j,H=HG.h,N=HG.NX;
  return H[j*N+i]*(1-u)*(1-v)+H[j*N+i+1]*u*(1-v)+H[(j+1)*N+i]*(1-u)*v+H[(j+1)*N+i+1]*u*v}
const hT=(x,z)=>hAt(x,-z);   // theo toạ độ three

/* ---------------- nền quanh sa bàn: dải đất + đồi núi kéo ra tới đường chân trời ---------------- */
// mép trong lấy đúng độ cao và màu ở rìa sa bàn để liền mạch; càng ra xa càng thành đồi núi, rồi tan vào sương ở chân trời
const HORIZON=(()=>{const X0=HG.X0,Y0=HG.Y0,X1=X0+(HG.NX-1)*HG.S,Y1=Y0+(HG.NY-1)*HG.S,cx=(X0+X1)/2,cy=(Y0+Y1)/2;
  const per=[],st=60;for(let x=X0;x<X1;x+=st)per.push([x,Y0]);for(let y=Y0;y<Y1;y+=st)per.push([X1,y]);for(let x=X1;x>X0;x-=st)per.push([x,Y1]);for(let y=Y1;y>Y0;y-=st)per.push([X0,y]);
  const R=[0,40,120,300,650,1200,2100,3500,5500,8500,13000,19000,27000,38000,52000,70000];
  // màu ở rìa: đọc ảnh nền địa hình theo toạ độ UV của lưới mặt đất
  let pick=()=>[.33,.42,.25];try{const g=ground.geometry,P=g.attributes.position,U=g.attributes.uv;if(U){let sx=0,sy=0,sxx=0,syy=0,su=0,sv=0,sxu=0,syv=0,n=0;
      for(let i=0;i<P.count;i+=Math.max(1,Math.floor(P.count/4000))){const x=P.getX(i),y=-P.getZ(i),u=U.getX(i),v=U.getY(i);sx+=x;sy+=y;sxx+=x*x;syy+=y*y;su+=u;sv+=v;sxu+=x*u;syv+=y*v;n++}
      const au=(n*sxu-sx*su)/(n*sxx-sx*sx),bu=(su-au*sx)/n,av=(n*syv-sy*sv)/(n*syy-sy*sy),bv=(sv-av*sy)/n;
      const im=TEX.image,W=256,H=256,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c2=cv.getContext('2d');c2.drawImage(im,0,0,W,H);const D=c2.getImageData(0,0,W,H).data;
      pick=(x,y)=>{const u=Math.min(.999,Math.max(0,au*x+bu)),v=Math.min(.999,Math.max(0,av*y+bv));const px=Math.min(W-1,Math.floor(u*W)),py=Math.min(H-1,Math.floor((TEX.flipY===false?v:1-v)*H));const k=(py*W+px)*4;const r=[D[k]/255,D[k+1]/255,D[k+2]/255].map(c=>Math.pow(c,2.2));return r.every(Number.isFinite)?r:[.05,.09,.04]}}}catch(e){}
  const hills=(x,y)=>Math.sin(x*.00031+1.3)*Math.cos(y*.00027)*.55+Math.sin(x*.00091+y*.00063)*.3+Math.sin(x*.0023-y*.0017+2)*.15;
  let base=0;for(const [x,y] of per)base+=hAt(x,y);base/=per.length;
  const H0=per.map(([x,y])=>hAt(x,y)),HS=H0.map((_,i)=>{let a=0;for(let k=-25;k<=25;k++)a+=H0[(i+k+H0.length)%H0.length];return a/51}),N=per.length,M=R.length,C0=per.map(([x,y])=>pick(x,y)),CS=C0.map((_,i)=>{const a=[0,0,0];for(let k=-40;k<=40;k++){const c=C0[(i+k+C0.length)%C0.length];a[0]+=c[0];a[1]+=c[1];a[2]+=c[2]}return a.map(v=>v/81)}),pos=new Float32Array(N*M*3),col=new Float32Array(N*M*3),forest=[.06,.11,.045];
  for(let i=0;i<N;i++){const [ex,ey]=per[i];let dx=ex-cx,dy=ey-cy;const dl=Math.hypot(dx,dy);dx/=dl;dy/=dl;const h0=H0[i],c0=CS[i];
    for(let k=0;k<M;k++){const d=R[k],x=ex+dx*d,y=ey+dy*d;const w=1-Math.exp(-d/2500);const f=Math.min(1,d/40000);const amp=60+f*f*1100;
      const hE=h0+(HS[i]-h0)*Math.min(1,d/400);const h=(1-w)*hE+w*(base+hills(x,y)*amp+f*f*500)-(k===0?.4:0);const o=(i*M+k)*3;pos[o]=x;pos[o+1]=h;pos[o+2]=-y;
      const cw=Math.min(1,Math.sqrt(d/1500)),n=1;for(let c=0;c<3;c++)col[o+c]=(c0[c]*(1-cw)+forest[c]*cw*n)}}
  const idx=[];for(let i=0;i<N;i++){const j=(i+1)%N;for(let k=0;k<M-1;k++){const a=i*M+k,b=j*M+k,c=j*M+k+1,d=i*M+k+1;idx.push(a,d,b,b,d,c)}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  mat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vHz;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvHz=(modelMatrix*vec4(transformed,1.)).xz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vHz;\nfloat hzN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453),b=fract(sin(dot(i+vec2(1,0),vec2(12.9898,78.233)))*43758.5453),c=fract(sin(dot(i+vec2(0,1),vec2(12.9898,78.233)))*43758.5453),e=fract(sin(dot(i+vec2(1,1),vec2(12.9898,78.233)))*43758.5453);return mix(mix(a,b,f.x),mix(c,e,f.x),f.y);}').replace('#include <color_fragment>','#include <color_fragment>\n{float q=hzN(vHz*.004)*.5+hzN(vHz*.017)*.3+hzN(vHz*.06)*.2;diffuseColor.rgb*=.72+.56*q;}').replace('#include <fog_fragment>','#include <fog_fragment>\n#ifdef USE_FOG\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(16000.,62000.,distance(vHz,vec2('+cx.toFixed(1)+','+(-cy).toFixed(1)+'))));\n#endif')};
  const m=new THREE.Mesh(geo,mat);m.name='NenChanTroi';m.frustumCulled=false;m.renderOrder=-1;scene.add(m);return m})();
const PEAK=HG.peak;          // đỉnh núi cao nhất trong sa bàn (đơn vị three)
const inValley=(x,z)=>x>HG.X0-200&&x<HG.X0+HG.S*HG.NX+200&&-z>HG.Y0-200&&-z<HG.Y0+HG.S*HG.NY+200;
/* camera an toàn: không chui vào núi, không bị núi che tầm nhìn; góc cao luôn trên đỉnh núi cao nhất */
const _p=new THREE.Vector3();
function safeEye(eye,tgt,high){if(!inValley(eye.x,eye.z))return eye;
  // 03/12/2026: vùng dò mặt đất co theo khoảng cách máy quay — cảnh cận trên sườn dốc không còn bị đẩy lên cao nhìn từ trên xuống
  const dist=eye.distanceTo(tgt),rr=Math.min(40,Math.max(1.5,dist*.6));let r=0;for(const [dx,dz] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])r=Math.max(r,hT(eye.x+dx*rr,eye.z+dz*rr));eye.y=Math.max(eye.y,r+Math.max(1.6,Math.min(60,dist*.04)));
  if(high)eye.y=Math.max(eye.y,PEAK+220);
  for(let it=0;it<3;it++){let need=0;for(let k=1;k<24;k++){const f=k/24;_p.lerpVectors(eye,tgt,f);const dT=dist*(1-f);if(dT<8)continue;const g=hT(_p.x,_p.z)+Math.min(6,dT*.08);if(g>_p.y)need=Math.max(need,(g-_p.y)/(1-f))}
    if(need<=0)break;eye.y+=need+2}
  return eye}

/* ---------------- lớp (layer) theo tên đối tượng xuất từ Blender ---------------- */
const CAT={fortifications:[],vn:[],supply:[],routes:[],villages:[],trench_vn:null,trench_fr:null,wire:null,coPhap:null};
const RX={fortifications:/^(Ham_|UngCoi_|Ung_|Phao_105|XeTang_|XeTai_|DoanhTrai_|U_BaoVe|MayBay_|DuongBang_|Cau_)/,vn:/^(TranDiaPhao|CaoXa_)/,supply:/^(DC_|XeDapTho_|PhaoDangKeo_)/,routes:/^Duong_(KeoPhao|XeTho)/,villages:/^Ban_/};
for(const o of [...world.children]){const n=o.name;
  if(n==='Hao_QDND_BaoVay')CAT.trench_vn=o;else if(/^Hao_Phap/.test(n))CAT.trench_fr=o;else if(/^DayThepGai/.test(n))CAT.wire=o;
  else if(/^Co_Phap/.test(n))CAT.coPhap=o;else if(/^Rung_Cay/.test(n))world.remove(o);
  else for(const k in RX)if(RX[k].test(n)){CAT[k].push(o);break}}
// 03/12/2026: nước sông Nậm Rốm theo màu nước sông Bạch Đằng (khung 2.2): xanh rêu ngả lam (pha màu nước sâu/nông), gợn sóng trôi,
// mặt nước phản chiếu trời (Fresnel) và lấp lánh nắng
const NUOC_TROI=new THREE.Color(0xa9bdc8);const NUOC_U={uT:{value:0},uDeep:{value:new THREE.Color(0x1d3a3c)},uShallow:{value:new THREE.Color(0x5d7a6c)},uSky:{value:new THREE.Color(0x9fb4c0)}};
const NUOC=(()=>{const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.14,metalness:0,transparent:true,opacity:.94});m.name='M_NuocSong_BachDang';
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,NUOC_U);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
uniform float uT;uniform vec3 uDeep,uShallow,uSky;varying vec3 vWp;
float hN(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hN(i),hN(i+vec2(1,0)),f.x),mix(hN(i+vec2(0,1)),hN(i+vec2(1,1)),f.x),f.y);}
float wav(vec2 q){return vN(q*.07+vec2(uT*.22,uT*.15))*.6+vN(q*.29-vec2(uT*.37,-uT*.28))*.3+vN(q*1.2+uT*.8)*.1;}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
diffuseColor.rgb=mix(uShallow,uDeep,.62+.25*(vN(vWp.xz*.02)-.5));`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float dist=length(cameraPosition-vWp);float amp=1.4/(1.+dist*.0015);vec2 p=vWp.xz;float hx=wav(p+vec2(.6,0.))-wav(p-vec2(.6,0.)),hz=wav(p+vec2(0.,.6))-wav(p-vec2(0.,.6));
 vec3 nW=normalize(vec3(-hx*amp,1.,-hz*amp));normal=normalize((viewMatrix*vec4(nW,0.)).xyz);}`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{vec3 V=normalize(cameraPosition-vWp);float fr=.02+.98*pow(1.-max(dot(normalize((inverse(viewMatrix)*vec4(normal,0.)).xyz),V),0.),5.);totalEmissiveRadiance+=uSky*min(fr,.6)*.4;}`)};return m})();
world.traverse(o=>{if(!o.isMesh)return;const ms=Array.isArray(o.material)?o.material:[o.material];
  for(const m of ms){if(!m)continue;if(m.name==='M_NuocSong'){o.material=NUOC;}else{m.roughness=Math.max(m.roughness??.9,.75);m.metalness=Math.min(m.metalness??0,.2)}}});
// đường băng sân bay Mường Thanh (toạ độ Blender): mở rộng 1,6 lần; hành lang đường băng không có hào/hầm
const RW={s:[-1376,-678],u:(()=>{const x=-566,y=2332,l=Math.hypot(x,y);return[x/l,y/l]})(),L:1150,half:80};
const inRunway=(x,y,pad=0)=>{const dx=x-RW.s[0],dy=y-RW.s[1];const a=dx*RW.u[0]+dy*RW.u[1],b=-dx*RW.u[1]+dy*RW.u[0];return a>-90-pad&&a<RW.L+90+pad&&Math.abs(b)<RW.half+pad};
for(const o of [...world.children]){const n=o.name;
  if(/^DuongBang_MuongThanh/.test(n))o.traverse(c=>{if(!c.isMesh)return;const p=c.geometry.attributes.position;const cx=RW.s[0]+RW.u[0]*RW.L/2,cy=RW.s[1]+RW.u[1]*RW.L/2;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=-p.getZ(i);const dx=x-cx,dy=y-cy;let a=dx*RW.u[0]+dy*RW.u[1],b=-dx*RW.u[1]+dy*RW.u[0];a*=1.15;b*=1.6;
      const nx=cx+a*RW.u[0]-b*RW.u[1],ny=cy+a*RW.u[1]+b*RW.u[0];p.setX(i,nx);p.setZ(i,-ny);p.setY(i,hAt(nx,ny)+.35)}p.needsUpdate=true;c.geometry.computeBoundingSphere()});
  if(/^Song_NamRom/.test(n))o.traverse(c=>{if(!c.isMesh)return;const p=c.geometry.attributes.position;for(let i=0;i+1<p.count;i+=2){const ax=p.getX(i),az=p.getZ(i),bx=p.getX(i+1),bz=p.getZ(i+1);const mx=(ax+bx)/2,mz=(az+bz)/2;
      p.setX(i,mx+(ax-mx)*1.9);p.setZ(i,mz+(az-mz)*1.9);p.setX(i+1,mx+(bx-mx)*1.9);p.setZ(i+1,mz+(bz-mz)*1.9)}p.needsUpdate=true;c.geometry.computeBoundingSphere()});
  if(/^(Ham_|UngCoi_|Ung_|DoanhTrai_|XeTai_)/.test(n)&&!/^Ham_ChiTiet|^Ham_ChiHuy/.test(n)){const b=new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());if(inRunway(b.x,-b.z,10)){world.remove(o);CAT.fortifications=CAT.fortifications.filter(x=>x!==o)}}
  if(/^MayBay_(F8F|C47)|^U_BaoVe/.test(n)){world.remove(o);CAT.fortifications=CAT.fortifications.filter(x=>x!==o)}}
for(const o of CAT.supply)world.remove(o);CAT.supply.length=0;
/* ---------- khí tài: thay mẫu khối thô bằng model Tripo trong kho chung (models/khitai.glb, 26/11/2026) ----------
   Mẫu trong khitai.glb: gốc ở tâm đáy, mũi/nòng hướng +X Blender giống mẫu cũ, kích thước thật (m).
   KT_Phao_M2A1_105 (lựu pháo 105 mm M2A1), KT_CaoXa_37 (pháo cao xạ 37 mm), KT_Jeep_Willys, KT_PhongKhong_12_7 (súng máy phòng không 12,7 mm) */
const KT={};gK.scene.traverse(o=>{if(o.isMesh&&/^KT_/.test(o.name)){KT[o.name]=o;o.material.roughness=Math.max(o.material.roughness??.8,.7);o.material.metalness=Math.min(o.material.metalness??.3,.3)}});
function ktSwap(node,name){const k=KT[name];if(!k)return false;
  if(node.isMesh){node.geometry=k.geometry;node.material=k.material;return true}
  for(const c of [...node.children])if(c.isMesh)node.remove(c);const m=new THREE.Mesh(k.geometry,k.material);m.name=name;node.add(m);return true}
const KT_DOI={french105:0,caoxa:0,jeep:0};
/* 01/12/2026 (anh Thắng: thay khí tài Tripo khối liền bằng mẫu Blender của kho chung _KHO-CHUNG/khi-tai, Project › kho-khi-tai-v0.md):
   models/kho/m24.glb (xe tăng M24 Chaffee), gmc_cckw.glb, jeep_mb.glb, c47.glb — mũi +Z three, gốc ở mặt đất giữa xe, mét.
   Mẫu cũ trong sa bàn mũi +X → quay mẫu kho +90° quanh trục đứng; bù tỉ lệ của nút cũ để giữ kích thước thật. */
function khoSwap(node,g){if(!g)return false;const s=node.userData.s0||node.scale;
  for(const c of [...node.children])if(c.isMesh)node.remove(c);if(node.isMesh){node.geometry=new THREE.BufferGeometry();}
  const k=g.scene.clone(true);k.rotation.y=Math.PI/2;k.scale.set(1/(s.x||1),1/(s.y||1),1/(s.z||1));
  k.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;if(/^mui_bat|^khung_mui/.test(m.name))m.visible=false}});node.add(k);node.userData.kho=true;return true}
{let gmc=0;for(const o of world.children){const n=o.name;
  if(/^Phao_105_/.test(n)){if(ktSwap(o,'KT_Phao_M2A1_105'))KT_DOI.french105++}
  else if(/^CaoXa_\d+_Phao37/.test(n)){if(ktSwap(o,'KT_CaoXa_37'))KT_DOI.caoxa++}
  // xe GMC trong doanh trại: kho chưa có model GMC → một nửa đổi thành xe jeep Willys (xe đầu tiên làm mẫu cho xe chạy tuần tra)
  // 01/12/2026: kho đã có GMC CCKW (Blender) → xe GMC dùng mẫu kho; một nửa vẫn là jeep (mẫu kho Willys MB) như đợt 11
  else if(/^XeTai_GMC/.test(n)){if(gmc++%2===0?khoSwap(o,kJEEP):khoSwap(o,kGMC))KT_DOI.jeep++}
  else if(/^XeTang_M24/.test(n)){if(khoSwap(o,kM24))KT_DOI.m24=(KT_DOI.m24||0)+1}}}
// súng máy phòng không 12,7 mm cạnh mỗi cụm cao xạ 37 mm (2 khẩu/cụm, hố bao cát nhỏ)
{const grp={};for(const o of world.children){const m=/^CaoXa_(\d+)_Phao37/.exec(o.name);if(m)(grp[m[1]]=grp[m[1]]||[]).push(o)}
  for(const k in grp){const L=grp[k];const c=new THREE.Vector3();for(const o of L)c.add(o.position);c.divideScalar(L.length);let far=0;for(const o of L)far=Math.max(far,o.position.distanceTo(c));
    for(let j=0;j<2&&KT.KT_PhongKhong_12_7;j++){const a=(+k*1.7+j*2.6),r=far+18;const x=c.x+Math.cos(a)*r,y=-(c.z+Math.sin(a)*r);
      const g=new THREE.Group();g.name='CaoXa_'+k+'_DShK_'+j;const m=new THREE.Mesh(KT.KT_PhongKhong_12_7.geometry,KT.KT_PhongKhong_12_7.material);m.rotation.y=a;g.add(m);
      g.position.copy(B(x,y,hAt(x,y)));world.add(g);CAT.vn.push(g)}}}
for(const t of[TDAT,TDATN]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8}TDAT.colorSpace=THREE.SRGBColorSpace;
const EARTH=/^(Bao_Cat|BaoCat|Hao_DayToi|Dat_|Van_DayHao|Go_CotHao|Go_MaiHam)/;
function earthify(m){if(m.userData.earth)return;m.userData.earth=true;const ob=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{if(ob)ob(sh,r);sh.uniforms.tDat={value:TDAT};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWq;varying vec3 vNq;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n{vec4 _wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n_wq=instanceMatrix*_wq;\n#endif\nvWq=(modelMatrix*_wq).xyz;}vNq=normalize(mat3(modelMatrix)*objectNormal);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWq;varying vec3 vNq;uniform sampler2D tDat;')
   .replace('#include <map_fragment>','#include <map_fragment>\n{vec3 n=abs(vNq);vec3 tx=texture2D(tDat,vWq.zy*.45).rgb*n.x+texture2D(tDat,vWq.xz*.45).rgb*n.y+texture2D(tDat,vWq.xy*.45).rgb*n.z;tx/=max(.001,n.x+n.y+n.z);diffuseColor.rgb*=tx*2.1;}')};
  const k=m.customProgramCacheKey?m.customProgramCacheKey():'';m.customProgramCacheKey=()=>k+'earth'}
world.traverse(o=>{if(!o.isMesh)return;const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(m&&EARTH.test(m.name))earthify(m)});
// đường mòn xe thồ/kéo pháo: đất nện tối màu, không phát sáng, dán sát mặt đất
for(const r of CAT.routes)r.traverse(c=>{if(!c.isMesh)return;const m=new THREE.MeshStandardMaterial({color:0x7d6246,roughness:1,metalness:0,polygonOffset:true,polygonOffsetFactor:-2});earthify(m);c.material=m;c.renderOrder=1});
// tâm của từng đối tượng công sự Pháp (để dựng dần trong cảnh 02)
const PCX=-720,PCY=-703;
for(const o of CAT.fortifications){const b=new THREE.Box3().setFromObject(o);const c=b.getCenter(new THREE.Vector3());o.userData.d=Math.hypot(c.x-PCX,-c.z-PCY);o.userData.s0=o.scale.clone()}

/* vật liệu có "dựng dần" (reveal theo bán kính) và "hào mọc dần" (theo khoảng cách tới cứ điểm) */
function patch(mat,kind){const m=mat.clone();const prev=mat.onBeforeCompile&&(mat.userData.earth||mat.userData.giuObc)?mat.onBeforeCompile:null;m.userData.u={uR:{value:1e9},uC:{value:new THREE.Vector2(PCX,-PCY)},uT:{value:1e9},uRw:{value:new THREE.Vector4(RW.s[0],-RW.s[1],RW.u[0],-RW.u[1])}};
  m.onBeforeCompile=(sh,r)=>{if(prev)prev(sh,r);Object.assign(sh.uniforms,m.userData.u);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;'+(kind==='kc'?'attribute float kc;varying float vKc;':''))
      .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n{vec4 _wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n_wq=instanceMatrix*_wq;\n#endif\nvWp=(modelMatrix*_wq).xyz;}'+(kind==='kc'?'vKc=kc;':''));
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;uniform float uR,uT;uniform vec2 uC;uniform vec4 uRw;'+(kind==='kc'?'varying float vKc;':''))
      .replace('void main() {','void main() {\n{vec2 d=vWp.xz-uRw.xy;float a=dot(d,uRw.zw),b=abs(d.x*uRw.w-d.y*uRw.z);if(a>-90.&&a<'+(RW.L+90).toFixed(1)+'&&b<'+RW.half.toFixed(1)+')discard;}\n'+(kind==='kc'?'if(vKc<uT)discard;':'if(distance(vWp.xz,uC)>uR)discard;'))};
  m.customProgramCacheKey=()=>'p'+kind+(prev?'e':'')+(mat.userData.khoa||'');return m}
function patchObj(o,kind){if(!o)return null;const U=[];o.traverse(c=>{if(c.isMesh){if(Array.isArray(c.material))c.material=c.material.map(x=>{const p=patch(x,kind);U.push(p.userData.u);return p});else{c.material=patch(c.material,kind);U.push(c.material.userData.u)}}});return U}
const REV_FR=[...(patchObj(CAT.wire,'r')||[])],REV_VN=[];
// dây thép gai: lưới là các dải tam giác dẹt — đứng gần trông như mảng đen; cho mảnh, xám kim loại và hơi trong để đọc như cuộn dây
if(CAT.wire)CAT.wire.traverse(o=>{if(o.isMesh&&o.material){o.material.color&&o.material.color.set(0x77706a);o.material.transparent=true;o.material.opacity=.45;o.material.depthWrite=false}});let KC_MAX=0;const SITES=SC.cu_diem;
// hào cũ xuất từ Blender (Hao_Phap: gờ bao cát nổi trên mặt đất; Hao_QDND_BaoVay) bỏ đi, dựng lại trong js/hao.js theo ảnh hiện vật
if(CAT.trench_fr)world.remove(CAT.trench_fr);if(CAT.trench_vn)world.remove(CAT.trench_vn);CAT.trench_fr=CAT.trench_vn=null;
// hầm hào chi tiết các cứ điểm: ẩn bao cát, cọc chống, ván lót cũ (đã thay), giữ biển báo bãi mìn
for(const o of world.children)if(/^Ham_ChiTiet_/.test(o.name)){const posts=[];o.traverse(c=>{if(!c.isMesh)return;const n=(c.material&&c.material.name)||'';
  if(/^(BaoCat_ChiTiet|Van_DayHao)/.test(n))c.visible=false;else if(/^Go_CotHao/.test(n))posts.push(c)});
  posts.sort((a,b)=>b.geometry.attributes.position.count-a.geometry.attributes.position.count);if(posts[0])posts[0].visible=false}

/* mặt đất: tô trạng thái cứ điểm và vùng kiểm soát thẳng lên địa hình (bám dốc) */
TEX.flipY=false;TEX.colorSpace=THREE.SRGBColorSpace;TEX.anisotropy=renderer.capabilities.getMaxAnisotropy();
const NR=24;
const GU={tDat:{value:TDAT},uPl:{value:Array.from({length:NR},()=>new THREE.Vector3(0,0,0))},uPc:{value:Array.from({length:NR},()=>new THREE.Vector4(0,0,0,0))},
  uCtrl:{value:new THREE.Vector4(0,0,0,0)},uCtrlC:{value:new THREE.Color(0x4f74b8)},uWet:{value:0}};
const groundMat=new THREE.MeshLambertMaterial({map:TEX,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,stencilFail:THREE.KeepStencilOp,stencilZFail:THREE.KeepStencilOp,stencilZPass:THREE.KeepStencilOp});
groundMat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,GU);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n{vec4 _wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n_wq=instanceMatrix*_wq;\n#endif\nvWp=(modelMatrix*_wq).xyz;}');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vWp;uniform sampler2D tDat;uniform vec3 uPl[${NR}];uniform vec4 uPc[${NR}];uniform vec4 uCtrl;uniform vec3 uCtrlC;uniform float uWet;`)
  .replace('#include <map_fragment>',`#include <map_fragment>
  {float dc=distance(vWp,cameraPosition);float k=1.-smoothstep(150.,700.,dc);vec3 d=texture2D(tDat,vWp.xz*.25).rgb;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*d*2.2,k*.75);}
  diffuseColor.rgb*=1.-uWet*.32;
  float camF=smoothstep(350.,1600.,distance(vWp,cameraPosition));// vòng trạng thái mờ dần khi xuống cận
  for(int i=0;i<${NR};i++){if(uPc[i].a<.001)continue;float d=distance(vWp.xz,uPl[i].xy);float r=uPl[i].z;
    float ring=smoothstep(min(r*.035+3.,16.),0.,abs(d-r));float fill=(1.-smoothstep(r*.85,r,d))*.1;
    diffuseColor.rgb=mix(diffuseColor.rgb,uPc[i].rgb,clamp((ring*.85+fill)*uPc[i].a*camF,0.,1.));}
  if(uCtrl.w>0.){float d=distance(vWp.xz,uCtrl.xy);float edge=smoothstep(16.,0.,abs(d-uCtrl.z));float inn=1.-smoothstep(uCtrl.z-10.,uCtrl.z,d);
    diffuseColor.rgb=mix(diffuseColor.rgb,uCtrlC,(edge*.8+inn*.16)*uCtrl.w*camF);}`)};
groundMat.customProgramCacheKey=()=>'ground';
ground.material=groundMat;ground.renderOrder=-3;   // mặt đất vẽ trước để miệng hào khoét đúng chỗ

/* ---------------- rừng cây (từ data/cay.bin) ---------------- */
// 03/12/2026: data/cay.bin đã lọc còn ≈44 nghìn cây (bỏ cây khuất sau núi, thưa dần ra xa lòng chảo, cây xa tán to hơn) — máy tính vẽ đủ, điện thoại 1/3
// 05/12/2026 (đợt 14): mọi cây dùng mẫu "Cây tán rộng" đã duyệt (_KHO-CHUNG/vat-dung/CayTanRong). Xa: ảnh cây (impostor) gồm
// 2 tấm đứng chéo + 1 tấm nhìn từ trên (tex/cay_tan_rong_impostor.webp, chụp từ chính mẫu); gần: lưới thật LOD1/LOD2 (treeLOD).
// Kích thước mỗi loại cây trong data/cay.json được giữ nguyên (co giãn mẫu 11,5 × 10,8 m theo rộng/cao của loại).
const CTR={W:11.52,H:10.85,S:11.75};
// 05/12/2026: tán cây trầm xuống cùng tông cỏ mặt đất (cỏ ≈ h75°, bão hoà 0,5) thay màu xanh tươi nổi bật (ảnh gốc h91°, bão hoà 0,78).
// Chỉ đổi điểm ảnh lá (xanh trội hơn đỏ); thân cây nâu giữ nguyên. Hệ số trong không gian tuyến tính.
function mauCo(mat,gan){const k=gan?'vec3(.62,.95,.42)':'vec3(1.6,.98,.5)',bh=gan?'.75':'.55';
  mat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+
  (gan?'{vec3 c=diffuseColor.rgb;vec3 d=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,'+bh+')*'+k+';diffuseColor.rgb=d;}'   // cây gần (lưới thật, có chiếu sáng): cả tán về xanh đậm như ảnh cây xa, bỏ vệt vàng nâu
   :'{vec3 c=diffuseColor.rgb;float w=clamp((c.g-max(c.r,c.b))*14.,0.,1.);vec3 d=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,'+bh+')*'+k+';diffuseColor.rgb=mix(c,d,w);}'))};
  mat.customProgramCacheKey=()=>'mauCo'+(gan?1:0);mat.needsUpdate=true;return mat}
const TREES=[],TPER=[];(function(){const step=MOBILE?4:2,N=CAY.length/5,types=CAYM.loai,dims=CAYM.kich_thuoc;
  const tints=[0xffffff,0xe8f0dc,0xd8e4c8,0xf4f0d8,0xdce8d0,0xeaf2e2,0xd4dcc0];const per=types.map(()=>[]);
  for(let i=0;i<N;i+=step){const t=Math.floor(CAY[i*5+4]/100);if(per[t])per[t].push(i)}
  TIMP.colorSpace=THREE.SRGBColorSpace;TIMP.anisotropy=4;
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),p=new THREE.Vector3(),sc=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
  // ảnh cây đã có sáng tối sẵn (chụp màu gốc + dải sáng) → vật liệu không chiếu sáng để mặt sau tấm không bị đen
  const impMat=mauCo(new THREE.MeshBasicMaterial({map:TIMP,alphaTest:.45,side:THREE.DoubleSide}));
  const noTrunk=new THREE.BufferGeometry();noTrunk.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0,0,0,0,0],3));
  function impGeo(W,H){const sx=W/CTR.W,sy=H/CTR.H,hw=CTR.S*sx/2,h=CTR.S*sy,tw=CTR.W*1.02*sx/2,ty=H*.8;const P=[],U=[],Nn=[],I=[];
    const quad=(a,b,c,d,ua,ub,nrm)=>{const k=P.length/3;P.push(...a,...b,...c,...d);U.push(ua[0],ua[1],ub[0],ua[1],ub[0],ub[1],ua[0],ub[1]);for(let i=0;i<4;i++)Nn.push(...nrm);I.push(k,k+1,k+2,k,k+2,k+3)};
    for(const a of[0,Math.PI/2]){const c=Math.cos(a)*hw,d=Math.sin(a)*hw;quad([-c,0,-d],[c,0,d],[c,h,d],[-c,h,-d],[0,0],[.5,1],[.35,.85,.35])}
    quad([-tw,ty,tw],[tw,ty,tw],[tw,ty,-tw],[-tw,ty,-tw],[.5,0],[1,1],[0,1,0]);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setIndex(I);g.computeBoundingSphere();return g}
  types.forEach((name,t)=>{const d=dims[name]||[7,7,12],H=d[2],W=(d[0]+d[1])/2;
    const mat=mauCo(impMat.clone());mat.color.setHex(tints[t%tints.length]).multiplyScalar(1.3);
    const mC=new THREE.InstancedMesh(impGeo(W,H),mat,per[t].length),mT=new THREE.InstancedMesh(noTrunk,impMat,per[t].length);mT.visible=false;
    per[t].forEach((i,k)=>{const o=i*5;p.copy(B(CAY[o]/4,CAY[o+1]/4,CAY[o+2]/10));q.setFromAxisAngle(up,CAY[o+3]/1000);const s=(CAY[o+4]%100)/30;sc.set(s,s,s);m4.compose(p,q,sc);mC.setMatrixAt(k,m4);mT.setMatrixAt(k,m4)});
    mC.userData.idx=per[t];mC.userData.kich=[W/CTR.W,H/CTR.H];scene.add(mC,mT);TREES.push(mC,mT);TPER.push({name,mC,mT})})})();
function clearTreesNear(polys,rad){const m4=new THREE.Matrix4(),p=new THREE.Vector3(),zero=new THREE.Matrix4().makeScale(0,0,0);
  for(let k=0;k<TREES.length;k+=2){const mC=TREES[k],mT=TREES[k+1];let ch=false;for(let i=0;i<mC.count;i++){mC.getMatrixAt(i,m4);p.setFromMatrixPosition(m4);const x=p.x,y=-p.z;
    for(const P of polys){let hit=false;for(let j=0;j<P.length-1;j++){const a=P[j],b=P[j+1];const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1;const u=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/L));
      if(Math.hypot(x-a[0]-u*dx,y-a[1]-u*dy)<rad){hit=true;break}}if(hit){mC.setMatrixAt(i,zero);mT.setMatrixAt(i,zero);ch=true;break}}}
    if(ch){mC.instanceMatrix.needsUpdate=mT.instanceMatrix.needsUpdate=true}}}

/* ---------------- hầm hào, hầm vòm tôn, đường đất (js/hao.js) ---------------- */
const HAO=dungHaoVaDuong({THREE,B,hAt,world,patch,earthify,SC,HAO:HAOJ,MOBILE,mergeGeometries,TEXHAO:[THAO,THAON],TEXDUONG:[TDUONG,TDUONGN]});
world.add(HAO.FR.grp,HAO.VN.grp);CAT.trench_fr=HAO.FR.grp;CAT.trench_vn=HAO.VN.grp;REV_FR.push(...HAO.FR.U);REV_VN.push(...HAO.VN.U);KC_MAX=HAO.KC_MAX;
for(const o of CAT.routes)world.remove(o);CAT.routes.length=0;for(const r of HAO.roads){world.add(r.mesh);CAT.routes.push(r.mesh)}
// dọn cây trên mặt đường đất (lưới ô 40 m để chạy nhanh)
{const CS=40,G=new Map();for(const r of HAO.roads){const P=r.poly,rad=r.W/2+3;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];
    for(const [x,y] of[a,b]){const k=Math.floor(x/CS)+':'+Math.floor(y/CS);if(!G.has(k))G.set(k,[]);G.get(k).push([a,b,rad])}}}
  const m4=new THREE.Matrix4(),p=new THREE.Vector3(),zero=new THREE.Matrix4().makeScale(0,0,0);let n=0;
  for(let t=0;t<TREES.length;t+=2){const mC=TREES[t],mT=TREES[t+1];let ch=false;for(let i=0;i<mC.count;i++){mC.getMatrixAt(i,m4);p.setFromMatrixPosition(m4);const x=p.x,y=-p.z;
      const gx=Math.floor(x/CS),gy=Math.floor(y/CS);let hit=false;
      for(let u=-1;u<=1&&!hit;u++)for(let v=-1;v<=1&&!hit;v++){const L=G.get((gx+u)+':'+(gy+v));if(!L)continue;for(const [a,b,rad] of L){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1;const f=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/l));if(Math.hypot(x-a[0]-f*dx,y-a[1]-f*dy)<rad){hit=true;break}}}
      if(hit){mC.setMatrixAt(i,zero);mT.setMatrixAt(i,zero);ch=true;n++}}if(ch)mC.instanceMatrix.needsUpdate=mT.instanceMatrix.needsUpdate=true}
  HAO.thongKe.cayDon=n}
console.info('[DBP] hầm hào/đường đất',HAO.thongKe,'khí tài đổi',KT_DOI);


/* ---------------- ruộng lúa quanh các bản trong lòng chảo (js/ruong-lua.js, mô-đun dùng chung) ----------------
   05/12/2026 (đợt 14). Thửa sinh theo quy tắc, không phải bản đồ địa chính 1954: lưới thửa ~30 × 20 m quanh mỗi bản ở đáy thung lũng,
   bỏ chỗ dốc, sông, hào, đường, cứ điểm và công trình. Tháng 3–5/1954 là vụ chiêm → phần lớn lúa xanh, ít thửa đã chín. */
let RUONG=null;
if(gLUA&&TLUAX&&TLUAC){(function(){
  const CS=20,BAN=new Map(),key=(x,y)=>Math.floor(x/CS)+':'+Math.floor(y/CS);
  const cam=(x,y,r)=>{for(let u=-r;u<=r;u+=CS)for(let v=-r;v<=r;v+=CS)BAN.set(key(x+u,y+v),1)};
  // sông (đỉnh lưới Song_*), hào, đường đất
  gS.scene.traverse(o=>{if(!o.isMesh||!/^Song_|NuocSong/.test(o.name+(o.parent?o.parent.name:'')))return;const p=o.geometry.attributes.position,v=new THREE.Vector3();o.updateWorldMatrix(true,false);
    for(let i=0;i<p.count;i+=3){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);cam(v.x,-v.z,CS)}});
  for(const k of['fr','vn'])for(const c of HAOJ[k])for(const p of c)cam(p[0],p[1],CS);
  for(const k in HAOJ.ct)for(const c of HAOJ.ct[k])for(const p of c)cam(p[0],p[1],CS);
  for(const r of HAO.roads)for(const p of r.poly)cam(p[0],p[1],CS);
  const hop=[];for(const o of CAT.fortifications){const b=new THREE.Box3().setFromObject(o);if(!b.isEmpty())hop.push([b.min.x-30,-b.max.z-30,b.max.x+30,-b.min.z+30])}
  const cam2=(x,y)=>{if(BAN.has(key(x,y)))return true;for(const s of SC.cu_diem)if(Math.hypot(x-s.x,y-s.y)<s.r+60)return true;
    for(const b of hop)if(x>b[0]&&x<b[2]&&y>b[1]&&y<b[3])return true;return false};
  let sd=97;const rnd=()=>((sd=(sd*1664525+1013904223)>>>0)/4294967296);
  const thua=[],TRAN=MOBILE?20000:60000;let dt=0;
  const bans=SC.ban.filter(v=>v.z<12).sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y));
  for(const v of bans){const dtB=dt+TRAN/bans.length;const a=rnd()*Math.PI,ca=Math.cos(a),sa=Math.sin(a),RB=230,LU=30,LV=20;
    for(let u=-RB;u<RB;u+=LU)for(let w=-RB;w<RB;w+=LV){if(dt>dtB)break;
      const cx=v.x+ca*(u+LU/2)-sa*(w+LV/2),cy=v.y+sa*(u+LU/2)+ca*(w+LV/2),dd=Math.hypot(cx-v.x,cy-v.y);if(dd<55||dd>RB||rnd()<.25)continue;
      const g=[[u,w],[u+LU,w],[u+LU,w+LV],[u,w+LV]].map(([p,q])=>{const j=()=>(rnd()-.5)*2.4;const x=v.x+ca*p-sa*q+j(),y=v.y+sa*p+ca*q+j();return[x,y]});
      const h0=hAt(cx,cy);let ok=!cam2(cx,cy);for(const [x,y] of g)if(ok&&(cam2(x,y)||Math.abs(hAt(x,y)-h0)>.9))ok=false;if(!ok)continue;
      // co 0,5 m mỗi phía → khe giữa hai thửa là bờ ruộng (đất nền)
      const P=g.map(([x,y])=>{const dx=cx-x,dy=cy-y,l=Math.hypot(dx,dy);return[x+dx/l*.5,-(y+dy/l*.5)]});
      thua.push({giong:rnd()<.25?'chin':'xanh',diem:P,bo:.3});dt+=LU*LV}}
  if(!thua.length)return;
  // dọn cây đứng trong ruộng
  const TB=new Set();for(const t of thua){const xs=t.diem.map(p=>p[0]),ys=t.diem.map(p=>-p[1]);for(let x=Math.min(...xs);x<=Math.max(...xs)+CS;x+=CS/2)for(let y=Math.min(...ys);y<=Math.max(...ys)+CS;y+=CS/2)TB.add(key(x,y))}
  const m4=new THREE.Matrix4(),p=new THREE.Vector3(),zero=new THREE.Matrix4().makeScale(0,0,0);
  for(let t=0;t<TREES.length;t+=2){const mC=TREES[t],mT=TREES[t+1];let ch=false;for(let i=0;i<mC.count;i++){mC.getMatrixAt(i,m4);p.setFromMatrixPosition(m4);
      if(TB.has(key(p.x,-p.z))){mC.setMatrixAt(i,zero);mT.setMatrixAt(i,zero);ch=true}}if(ch)mC.instanceMatrix.needsUpdate=mT.instanceMatrix.needsUpdate=true}
  RuongLua.tao(THREE,{gltf:gLUA,nen:{xanh:TLUAX,chin:TLUAC},thua,dat:(x,z)=>hAt(x,-z),chiaNho:4,nang:.12,mauNen:0x8a8a7c,banKinh:MOBILE?{lod0:5,lod1:12,lod2:35}:{lod0:7,lod1:18,lod2:55},gio:{huong:[.8,.6],manh:.8}})
    .then(R=>{R.nhom.name='RuongLua';for(const G of Object.values(R.giong))for(const im of G.lod)im.material.color.setScalar(.72);   // nắng mùa khô gắt: hạ sáng cây lúa cho khớp nền
      scene.add(R.nhom);RUONG=R;console.info('[DBP] ruộng lúa',{thua:thua.length,ha:(dt/1e4).toFixed(1),cum:R.tong})}).catch(e=>console.warn('ruộng lúa',e))})()}

/* ---------------- Sở Chỉ huy Mường Phăng (bối cảnh riêng, đặt ngoài khung sa bàn ở x=30000) ---------------- */
const hq=gH.scene;scene.add(hq);hq.visible=false;
{const L=new THREE.PointLight(0xffb060,45,40,1.6);L.position.copy(B(30000.9,.2,1.6));hq.add(L);const L2=new THREE.PointLight(0xffc080,18,50,1.4);L2.position.copy(B(29998,-3,2.6));hq.add(L2);const moon=new THREE.DirectionalLight(0x8090c0,1.4);moon.position.copy(B(30020,-30,40));moon.target.position.copy(B(30000,0,0));hq.add(moon,moon.target)}
const miniS=.00013;const mini=new THREE.Mesh(ground.geometry,groundMat);mini.scale.set(miniS,miniS*1.6,miniS);mini.rotation.y=Math.PI/2;
mini.position.copy(B(30000-1035*miniS,-.4+320*miniS,.86));hq.add(mini);
const mapCard=(()=>{const cv=document.createElement('canvas');cv.width=1024;cv.height=256;const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.4),new THREE.MeshBasicMaterial({map:t,transparent:true}));m.rotation.x=-Math.PI/2;m.position.copy(B(30000,-1.12,.9));hq.add(m);
  function draw(k){const x=cv.getContext('2d');x.clearRect(0,0,1024,256);x.fillStyle='rgba(240,228,200,.95)';x.fillRect(0,0,1024,256);x.textAlign='center';
    x.font='bold 64px "Be Vietnam Pro",sans-serif';x.fillStyle='#5a1a10';x.fillText('ĐÁNH NHANH, GIẢI QUYẾT NHANH',512,100);
    if(k>0){x.strokeStyle='rgba(180,20,20,'+Math.min(1,k*2)+')';x.lineWidth=10;x.beginPath();x.moveTo(60,80);x.lineTo(60+904*Math.min(1,k*2),80);x.stroke();
      x.globalAlpha=Math.max(0,Math.min(1,k*2-1));x.fillStyle='#b01010';x.fillText('ĐÁNH CHẮC, TIẾN CHẮC',512,200);x.globalAlpha=1}t.needsUpdate=true}
  draw(0);return{draw,k:-1}})();

/* ---------------- mô hình mẫu + nhân vật có hoạt hình ---------------- */
const MAU={};for(const o of gM.scene.children)MAU[o.name]=o;
// pháo kéo lên dốc: dùng model M2A1 mới (cùng quy ước hướng) thay mẫu M101 cũ; thêm các mẫu khí tài vào thư viện mẫu
for(const n in KT)MAU[n]=KT[n];if(kGMC){const w=new THREE.Group();w.name='XeGMC_Kho';w.add(kGMC.scene.clone(true));MAU.XeGMC_Kho=w}   /* GMC kho mũi +Z: dùng cho đoàn quân trở về (C10) */
if(kJEEP){const w=new THREE.Group();w.name='XeJeep_Kho';w.add(kJEEP.scene.clone(true));MAU.XeJeep_Kho=w}   /* jeep Willys kho: mũi +Z, bánh xe là các nút banh_* quay được */
if(kC47){const c=kC47.scene;c.name='MayBay_C47_Kho';c.rotation.set(0,Math.PI/2,0);const w=new THREE.Group();w.name='MayBay_C47_Kho';w.add(c);MAU.MayBay_C47_Kho=w;}   /* C-47 kho: mũi +X như mẫu máy bay cũ */
if(KT.KT_Phao_M2A1_105)MAU.Phao_M101_105=KT.KT_Phao_M2A1_105;
function mau(name){const o=MAU[name];if(!o)return new THREE.Group();const c=o.clone(true);c.position.set(0,0,0);c.rotation.set(0,0,0);c.scale.set(1,1,1);return c}
// 05/12/2026 (đợt 14): lưới người của bộ đội và lính Pháp thay bằng nhân vật MPFB mặc trang phục ĐBP 1954 (nhan-vat-mpfb/trang-phuc-1954-v2).
// Lưới đã khớp sẵn vào tư thế nghỉ của khung xương cũ trong Blender (/opt/tp/khop_rig.py: trùng khớp, kéo dài xương tay chân,
// ngón giữa/áp út/út gộp vào ngón trỏ, ngón cái vào bàn tay) → ở đây chỉ gắn lại vào xương cũ theo tên; động tác, súng (GUNFIX) giữ nguyên.
function thayLuoi(gC,gM,ten,rig,haiMat){if(!gC||!gM)return;const cu=gC.scene.getObjectByName(ten),moi=gM.scene.getObjectByName(ten),rC=gC.scene.getObjectByName(rig),rM=gM.scene.getObjectByName(rig);
  if(!cu||!moi||!rC||!rM){console.warn('thayLuoi: thiếu',ten,!!cu,!!moi,!!rC,!!rM);return}
  gC.scene.updateMatrixWorld(true);gM.scene.updateMatrixWorld(true);
  const L=rM.matrixWorld.clone().invert().multiply(moi.matrixWorld);cu.parent.remove(cu);rC.add(moi);L.decompose(moi.position,moi.quaternion,moi.scale);gC.scene.updateMatrixWorld(true);
  let thieu=0;moi.traverse(m=>{if(!m.isSkinnedMesh)return;const bones=m.skeleton.bones.map(b=>{const x=gC.scene.getObjectByName(b.name);if(!x)thieu++;return x||rC});
    m.bind(new THREE.Skeleton(bones),new THREE.Matrix4());m.castShadow=true;   // đỉnh glTF da đã ở không gian gắn xương (bỏ qua biến đổi nút lưới) → gắn với ma trận đơn vị như GLTFLoader
    const ms=Array.isArray(m.material)?m.material:[m.material];for(const q of ms){q.transparent=false;q.depthWrite=true;q.alphaTest=.5;q.side=haiMat?THREE.DoubleSide:THREE.FrontSide;q.needsUpdate=true}});   // một ảnh ghép cho cả nhân vật: ô da/quần áo alpha 1, ô tóc/lông mày/lông mi cắt theo alpha
  if(thieu)console.warn('thayLuoi: xương thiếu',ten,thieu)}
// 05/12/2026 (đợt 16): bộ đội bản 3 — áo trấn thủ, mũ nan mẫu 7, dép cao su; vải một lớp → vẽ hai mặt (nhìn vào ống tay, dưới vành mũ không bị thủng)
thayLuoi(gL0,gNV1,'QDND_V2_Nguoi','Rig_QDND_V2',true);thayLuoi(gL,gNV2,'QDND_V2_Nguoi','Rig_QDND_V2',true);   // lính Pháp giữ nhân vật cũ (phap.glb) — bản MPFB sai trang phục, mũ (anh Thắng 05/12/2026)
const CLIPS={};for(const c of gN.animations)CLIPS[c.name]=c;
const CLIPS_L={};for(const c of gL.animations)CLIPS_L[c.name]=c;
// 02/12/2026: bộ đội mới (Tripo, hình tượng ĐBP 1954) gắn vào khung xương Thành cổ đã khớp lại theo người mới — hông thấp hơn khung cũ
// (0,923 lần): động tác lấy từ nguồn khung cũ (đào đất, ngồi kiểu Thành cổ) phải hạ độ cao hông theo tỉ lệ này
const HIP_K=0.923;function hipScale(c,k=HIP_K){for(const tr of c.tracks)if(/Hips\.position$/.test(tr.name))for(let i=0;i<tr.values.length;i++)tr.values[i]*=k;return c}
// 03/12/2026: bộ đội đeo ba lô (mẫu cũ, khung xương gốc) — dùng cho cảnh chiến đấu, đi hành quân, trải nghiệm; mẫu mới (không ba lô) chỉ cho đào hầm, kéo pháo, họp lán
const CLIPS_L0={};for(const c of gL0.animations)CLIPS_L0[c.name]=c;
for(const j of (CLIPS_NGOI||[])){CLIPS_L0[j.name]=THREE.AnimationClip.parse(j);CLIPS_L[j.name]=hipScale(THREE.AnimationClip.parse(j))}
const CLIPS_P={};for(const c of gP.animations)CLIPS_P[c.name]=c;
for(const j of (CLIPS_NGOI||[]))if(j.name==='NgoiGheSung')CLIPS_P.P_NgoiLai=THREE.AnimationClip.parse(j);   // lính Pháp ngồi lái xe jeep (dáng ngồi ghế kiểu Thành cổ)
// Đại tướng (model mới) + động tác chỉ sa bàn / đứng nghe; dùng chung khung xương với bộ đội
for(const c of gX.animations){CLIPS_L0[c.name]=c.clone();CLIPS_L[c.name]=hipScale(c)}
// 05/12/2026 (anh Thắng): động tác Mixamo mới (nhảy qua hào, bật lên nóc hầm, chạy cầm súng, bắn, nạp đạn, ném lựu đạn…) — tools/nhan_vat_mpfb/dong_tac_dbp.py
if(gDT)for(const c of gDT.animations){CLIPS_L0[c.name]=c.clone();CLIPS_L[c.name]=hipScale(c)}   // động tác xúc đất (Mixamo → khung xương bộ đội)
const CLIPS_G={};for(const c of gG.animations){CLIPS_G[c.name]=c;if(!CLIPS_L[c.name])CLIPS_L[c.name]=c;if(!CLIPS_L0[c.name])CLIPS_L0[c.name]=hipScale(c.clone(),1/HIP_K)}
// súng trường mới (model anh gửi) thay cho súng cũ của bộ đội: cùng hệ trục (nòng -Y), dùng chung lưới với súng lính Pháp
(()=>{let gp=null;gP.scene.traverse(o=>{if(!gp&&o.isMesh&&/Sung/.test(o.name+(o.parent?o.parent.name:'')))gp=o});const gb=gL.scene.getObjectByName('SungTruong_1954');if(!gp||!gb)return;
  if(gb.isMesh){gb.geometry=gp.geometry;gb.material=gp.material}else{for(const c of [...gb.children])if(c.isMesh)gb.remove(c);const m=new THREE.Mesh(gp.geometry,gp.material);m.name='SungTruong_1954_moi';gb.add(m)}})();
// tên động tác chung → động tác rig Thành cổ (bộ đội, lính Pháp)
// lính Pháp: rig riêng (người lính Thành cổ), chỉ dùng động tác của chính rig này
const MAPP={ngoi:'P_NgoiNghi',gac:'NupQuanSat',tu_binh:'DiKhom_TaiCho',chay:'P_ChayToi',ChayToi_TaiCho:'P_ChayToi',di_bo:'P_DiCamSung',DiCamSung_TaiCho:'P_DiCamSung',dung:'P_DungNgam',NgoiNghi:'QuyNghi',VuonLay:'DungNgam',KeoVat:'DiKhom_TaiCho',DungNapDan:'DungNgam',NamNapDan:'NupQuanSat',keo_nang:'DiKhom_TaiCho',day:'DiKhom_TaiCho'};
const MAPL={chay:'ChayToi_TaiCho',di_bo:'DiCamSung_TaiCho',dung:'DungNgam',keo_nang:'KeoVat',day:'DiKhom_TaiCho',keo_day:'KeoVat',day_xe:'DiCamSung_TaiCho'};
const SRC={dancong:{g:gN,clips:CLIPS,show:['DanCong_Mesh'],s:1.66/1.81},daituong:{g:gG,clips:CLIPS_G,show:['DaiTuong_V2'],s:1.64/1.70,map:{dung:'ChiTaySaBan',VuonLay:'ChiTaySaBan'},own:true},
  bodoi:{g:gL0,clips:CLIPS_L0,show:['QDND_V2_Nguoi','SungTruong_1954'],s:1.64/1.70,map:MAPL},bodoimoi:{g:gL,clips:CLIPS_L,show:['QDND_V2_Nguoi','SungTruong_1954'],s:1.64/1.70,map:MAPL},linhphap:{g:gP,clips:CLIPS_P,show:['VNCH_V2_Nguoi','Sung_M16_Phap'],s:1.72/1.74,map:MAPP,own:true}};
const XCLIP={};function xclip(n){if(XCLIP[n])return XCLIP[n];const c=CLIPS_L[n]||CLIPS[n];if(!c)return null;const k=c.clone();k.tracks=k.tracks.filter(t=>!/\.position$/.test(t.name));XCLIP[n]=k;return k}
// hiệu chỉnh súng theo từng động tác (tính trong Blender): nòng hướng về tay trái khi cầm 2 tay, áp vai khi quỳ/đứng bắn,
// không lật nghiêng; xoay và thu nhỏ quanh điểm tay cầm. GUN_S: tỷ lệ súng so với model gốc (0,5 = bằng một nửa)
const GUN_S=.5;
const GUNFIX={bodoi:{node:'SungTruong_1954',grip:[-0.025, 0.051, -0.492],q:{"ChayToi_TaiCho":[0.1847,0.207,-0.6927,0.6657],"DiCamSung_TaiCho":[0.0762,-0.0486,-0.8849,0.457],"QuyBan":[-0.411,0.1537,-0.7864,0.4348],"DungBan":[0.0348,-0.0828,-0.8128,0.5756],"DungNapDan":[0.7445,-0.3002,-0.4364,0.4065],"NamNapDan":[0.3414,-0.1014,-0.8926,0.2764],"QuyNghi":[0.1685,-0.0451,-0.7307,0.66],"NgoiNghi":[0.0575,0.8653,-0.3436,0.3603],"DungNgam":[0.0311,-0.0871,-0.8134,0.5743],"KeoVat":[0.2579,-0.1335,-0.8901,0.3513],"NgaXuong_TaiCho":[-0.754,-0.008,-0.6565,0.0221],"VuonLay":[0.1533,-0.405,-0.1942,0.8802],"NhatDo":[-0.0943,0.5989,-0.442,0.6611],"DiKhom_TaiCho":[0.2726,-0.1555,-0.7549,0.5758],"ChayLonNhao_TaiCho":[0.6728,0.1682,0.6833,0.2285],"ChayBan_TaiCho":[-0.4913,-0.0766,-0.7521,0.4326],"DiNgamBan_TaiCho":[-0.5298,-0.0232,-0.7499,0.3955],"BoThap_TaiCho":[-0.003,-0.0004,-0.3111,0.9504],"TruonToi_TaiCho":[0.0804,-0.002,-0.5732,0.8155],"NhaoRaTruoc_TaiCho":[-0.4365,0.8281,-0.1604,0.3129],"DiNgangBan_TaiCho":[-0.4599,-0.0377,-0.7723,0.4365],"TrungDan_TaiCho":[-0.5388,0.0721,-0.7132,0.4425],"TrungDanNhe":[-0.0114,-0.0748,-0.8243,0.5611]}},
  // lính Pháp (M16 của lính VNCH Thành cổ): chỉnh hướng súng cho các động tác chuyển từ bộ đội; giữ cỡ súng gốc
  linhphap:{node:'Sung_M16_Phap',s:1,grip:[-0.001,-0.015,-0.456],q:{"P_DungNgam":[0.7175,0.6441,0.2101,0.1617],"P_DiCamSung":[0.1312,0.9336,0.3274,0.0634],"P_ChayToi":[-0.5475,-0.5553,-0.6138,0.123],"P_NgoiNghi":[0.2857,0.5419,-0.3876,0.6888]}}};
GUNFIX.bodoimoi=GUNFIX.bodoi;for(const k in GUNFIX){const F=GUNFIX[k];F.Q={};for(const c in F.q)F.Q[c]=new THREE.Quaternion(...F.q[c]).normalize();F.g=new THREE.Vector3(...F.grip)}
// 03/12/2026: tiểu liên MAT-49 bộ đội cải tiến (ảnh hiện vật BTQĐ anh Thắng gửi): nòng dài thò khỏi ốp tản nhiệt đục lỗ, hộp khoá nòng vuông,
// hộp tiếp đạn dựng đứng có rãnh dọc, tay cầm chéo ra sau, báng dây thép thu gọn ôm hai bên thân. Hệ trục súng: +X mũi súng, +Y nóc súng,
// gốc ở giữa tay cầm (chỗ tay phải nắm); đơn vị mét, đo theo ảnh (≈ 0,5 mm/điểm ảnh, dài toàn súng ≈ 0,58 m).
const MAT49=(()=>{const mm=v=>v/1000,parts=[];
  const box=(x0,x1,y0,y1,z0,z1,rz=0)=>{const b=new THREE.BoxGeometry(mm(x1-x0),mm(y1-y0),mm(z1-z0));if(rz)b.rotateZ(rz);b.translate(mm(x0+x1)/2,mm(y0+y1)/2,mm(z0+z1)/2);parts.push(b)};
  const cyl=(x0,x1,y,r,seg=10)=>{const c=new THREE.CylinderGeometry(mm(r),mm(r),mm(x1-x0),seg);c.rotateZ(-Math.PI/2);c.translate(mm(x0+x1)/2,mm(y),0);return c};
  box(-25,182,60,112,-15,15);                       // hộp khoá nòng
  box(-25,4,60,104,-15.5,15.5);                     // nắp sau
  box(182,192,68,110,-12,12);                       // khối đầu thân
  box(70,110,86,95,15,19);                          // tay kéo khoá nòng
  {const sh=new THREE.Shape();sh.moveTo(mm(-25),mm(19));sh.lineTo(mm(128),mm(19));sh.lineTo(mm(128),mm(60));sh.lineTo(mm(-25),mm(60));sh.closePath();   // khung cò + vòng cò
   const h=new THREE.Path();h.moveTo(mm(40),mm(24));h.lineTo(mm(94),mm(24));h.quadraticCurveTo(mm(100),mm(24),mm(100),mm(32));h.lineTo(mm(100),mm(50));h.lineTo(mm(40),mm(50));h.closePath();sh.holes.push(h);
   const e=new THREE.ExtrudeGeometry(sh,{depth:mm(22),bevelEnabled:false});e.translate(0,0,mm(-11));parts.push(e)}
  box(64,70,30,50,-2.5,2.5,.25);                    // cò súng
  box(124,176,-72,60,-15,15);                       // hộp tiếp đạn
  for(const x of[134,150,166])for(const z of[-1,1])box(x-1.5,x+1.5,-62,44,z*15,z*16.4);   // rãnh dọc hộp tiếp đạn
  box(121,179,-80,-70,-16,16);                      // đế hộp tiếp đạn
  box(-15,15,-40,36,-14,14,-.245);                  // tay cầm chéo ra sau
  box(-28,6,-44,-36,-14.5,14.5,-.245);              // đế tay cầm
  parts.push(cyl(327,420,99,7.5,12));               // nòng thò khỏi ốp
  parts.push(cyl(412,420,99,8.6,12));               // miệng nòng
  for(const z of[-17,17]){const r=cyl(-148,236,62,2.3,6);r.translate(0,0,mm(z));parts.push(r);   // hai cần báng thép
    const pts=[[-147,62],[-158,42],[-127,-39],[-108,-35],[-106,-15],[-140,40],[-147,62]].map(([x,y])=>new THREE.Vector3(mm(x),mm(y),mm(z)));
    parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'catmullrom',.05),40,mm(2.3),5,false))}
  {const c=new THREE.CylinderGeometry(mm(2.6),mm(2.6),mm(36),6);c.rotateX(Math.PI/2);c.translate(mm(-118),mm(-37),0);parts.push(c);const c2=c.clone();c2.translate(mm(-36),mm(78),0);parts.push(c2)}  // thanh ngang đế báng
  const geo=mergeGeometries(parts.map(p=>{const q=p.index?p.toNonIndexed():p;for(const k of Object.keys(q.attributes))if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);return q}));
  // ốp tản nhiệt đục lỗ: ống thép có lỗ tròn (vẽ lên vân), hai hàng lỗ so le
  const cv=document.createElement('canvas');cv.width=256;cv.height=128;const x=cv.getContext('2d');x.fillStyle='#7a7a72';x.fillRect(0,0,256,128);
  for(let r=0;r<8;r++)for(let k=0;k<6;k++){const u=(r+.5)*32,v=(k+.5+(r%2?.5:0))*(128/6.5);x.fillStyle='#060606';x.beginPath();x.arc(u,v,8.5,0,6.283);x.fill();x.strokeStyle='#b0b0a6';x.lineWidth=1.2;x.stroke()}
  const tj=new THREE.CanvasTexture(cv);tj.colorSpace=THREE.SRGBColorSpace;
  const geoJ=cyl(182,328,97.5,15,16);
  const mat=new THREE.MeshStandardMaterial({color:0x4a4b46,metalness:.35,roughness:.48});
  const matJ=new THREE.MeshStandardMaterial({map:tj,color:0xa8a8a0,metalness:.35,roughness:.5});
  return{geo,geoJ,mat,matJ,MAG:new THREE.Vector3(.150,.03,0)}})();
function sungMAT(){const g=new THREE.Group();g.name='TieuLien_MAT49';const a=new THREE.Mesh(MAT49.geo,MAT49.mat),b=new THREE.Mesh(MAT49.geoJ,MAT49.matJ);a.frustumCulled=b.frustumCulled=false;a.castShadow=b.castShadow=true;g.add(a,b);return g}
// cầm súng: tay phải nắm tay cầm, nòng hướng về tay trái (theo động tác gốc); tay trái kéo về ôm hộp tiếp đạn (IK hai đoạn tay)
const _H={r:new THREE.Vector3(),ri:new THREE.Vector3(),l:new THREE.Vector3(),li:new THREE.Vector3(),g:new THREE.Vector3(),f:new THREE.Vector3(),u:new THREE.Vector3(),z:new THREE.Vector3(),
  m:new THREE.Matrix4(),gi:new THREE.Matrix4(),qw:new THREE.Quaternion(),qg:new THREE.Quaternion(),p0:new THREE.Vector3(),s0:new THREE.Vector3(),t:new THREE.Vector3(),
  a:new THREE.Vector3(),b:new THREE.Vector3(),c:new THREE.Vector3(),d:new THREE.Vector3(),pp:new THREE.Vector3(),nb:new THREE.Vector3(),v1:new THREE.Vector3(),v2:new THREE.Vector3(),
  dq:new THREE.Quaternion(),wq:new THREE.Quaternion(),pq:new THREE.Quaternion()};
function rotBone(bone,from,to){_H.dq.setFromUnitVectors(from,to);bone.getWorldQuaternion(_H.wq);_H.wq.premultiply(_H.dq);bone.parent.getWorldQuaternion(_H.pq);bone.quaternion.copy(_H.pq.invert().multiply(_H.wq))}
function ik2(UA,FA,HA,T){const H=_H;const A=H.a.setFromMatrixPosition(UA.matrixWorld),Bv=H.b.setFromMatrixPosition(FA.matrixWorld),C=H.c.setFromMatrixPosition(HA.matrixWorld);
  const a=A.distanceTo(Bv),b=Bv.distanceTo(C);H.d.subVectors(T,A);let d=H.d.length();if(d<1e-4)return;d=Math.min(a+b-1e-3,Math.max(Math.abs(a-b)+1e-3,d));H.d.normalize();
  const ca=(a*a+d*d-b*b)/(2*a*d),sa=Math.sqrt(Math.max(0,1-ca*ca));H.pp.subVectors(Bv,A);H.pp.addScaledVector(H.d,-H.pp.dot(H.d));if(H.pp.lengthSq()<1e-8)H.pp.set(0,-1,0);H.pp.normalize();
  H.nb.copy(A).addScaledVector(H.d,a*ca).addScaledVector(H.pp,a*sa);
  rotBone(UA,H.v1.subVectors(Bv,A).normalize(),H.v2.subVectors(H.nb,A).normalize());UA.updateMatrixWorld(true);
  const B2=H.b.setFromMatrixPosition(FA.matrixWorld),C2=H.c.setFromMatrixPosition(HA.matrixWorld);rotBone(FA,H.v1.subVectors(C2,B2).normalize(),H.v2.subVectors(T,B2).normalize());FA.updateMatrixWorld(true)}
function holdMAT(g,HD){const H=_H;g.updateMatrixWorld(true);
  H.r.setFromMatrixPosition(HD.R.matrixWorld);H.ri.setFromMatrixPosition(HD.RI.matrixWorld);H.l.setFromMatrixPosition(HD.L.matrixWorld);H.li.setFromMatrixPosition(HD.LI.matrixWorld);
  g.matrixWorld.decompose(H.p0,H.qg,H.s0);
  H.g.copy(H.r).lerp(H.ri,.6);H.f.subVectors(H.l,H.g);const dl=H.f.length();const two=dl>.1&&dl<.78;
  // hướng nòng: theo tay trái của động tác gốc, nghiêng thêm về phía trước người (tiểu liên ngắn: cầm trước ngực/hông, không vắt ngang như súng trường)
  H.z.set(0,0,1).applyQuaternion(H.qg);H.z.y=0;H.z.normalize();
  if(two){H.f.divideScalar(dl).addScaledVector(H.z,.7).normalize()}else if(dl<=.1)H.f.copy(H.z).setY(-.12).normalize();else H.f.copy(H.z).setY(-.6).normalize();
  H.u.set(0,1,0).addScaledVector(H.f,-H.f.y);if(H.u.lengthSq()<.03)H.u.set(0,0,1).applyQuaternion(H.qg).addScaledVector(H.f,-H.f.dot(H.u));H.u.normalize();H.z.crossVectors(H.f,H.u);
  H.m.makeBasis(H.f,H.u,H.z);H.qw.setFromRotationMatrix(H.m);
  H.gi.copy(g.matrixWorld).invert();HD.gun.position.copy(H.g).applyMatrix4(H.gi);HD.gun.quaternion.copy(H.qg).invert().multiply(H.qw);
  if(!two)return;HD.qa.copy(HD.LA.quaternion);HD.qf.copy(HD.LF.quaternion);HD.ik=true;H.t.copy(MAT49.MAG).applyQuaternion(H.qw).add(H.g);H.t.addScaledVector(H.v1.subVectors(H.li,H.l),-.55);ik2(HD.LA,HD.LF,HD.L,H.t)}
function makeChar(kind,clip,opt={}){const S=SRC[kind];const root=SkeletonUtils.clone(S.g.scene);root.traverse(o=>{if(o.isMesh){o.visible=(S.show.includes(o.name)||S.show.includes(o.parent&&o.parent.name))&&!(opt.noGun&&/Sung/i.test(o.name+(o.parent?o.parent.name:'')));o.frustumCulled=false}});
  const GF=GUNFIX[kind];const gunN=GF?root.getObjectByName(GF.node):null;const g0=gunN?{p:gunN.position.clone(),q:gunN.quaternion.clone(),s:gunN.scale.clone()}:null;const _v=new THREE.Vector3(),_w=new THREE.Vector3();
  const fixGun=c=>{if(!gunN)return;const C=GF.Q[c]||(kind==='bodoi'?GF.Q.DungBan:null);gunN.quaternion.copy(g0.q);if(C)gunN.quaternion.multiply(C);gunN.scale.copy(g0.s).multiplyScalar(GF.s??GUN_S);
    _v.copy(GF.g).multiply(g0.s).applyQuaternion(g0.q);_w.copy(GF.g).multiply(gunN.scale).applyQuaternion(gunN.quaternion);gunN.position.copy(g0.p).add(_v).sub(_w)};
  const g=new THREE.Group();g.userData.kind=kind;g.add(root);root.scale.setScalar(S.s);
  // 05/12/2026 (anh Thắng): lính Pháp cũng cầm tiểu liên MAT-49 (thay M16 sai niên đại) — cùng cách cầm hai tay như bộ đội
  let HD=null;if(/^(bodoi|linhphap)/.test(kind)&&!opt.noGun){const bn=n=>root.getObjectByName('mixamorig'+n);HD={R:bn('RightHand'),RI:bn('RightHandIndex1'),L:bn('LeftHand'),LI:bn('LeftHandIndex1'),LA:bn('LeftArm'),LF:bn('LeftForeArm'),gun:sungMAT()};
    if(Object.values(HD).some(v=>!v))HD=null;else{g.add(HD.gun);if(gunN)gunN.traverse(o=>{if(o.isMesh)o.visible=false})}}
  if(HD){HD.qa=new THREE.Quaternion();HD.qf=new THREE.Quaternion();HD.ik=false}
  // mixer chỉ ghi lại xương khi giá trị động tác đổi → trả tay trái về dáng gốc trước khi tính động tác, tránh IK cộng dồn qua các khung hình
  const pre=()=>{if(HD&&HD.ik){HD.LA.quaternion.copy(HD.qa);HD.LF.quaternion.copy(HD.qf);HD.ik=false}};
  const post=()=>{if(HD)holdMAT(g,HD)};const mixer=new THREE.AnimationMixer(root);const nm=n=>S.clips[n]?n:(S.map&&S.map[n])||n;
  let cur=mixer.clipAction(S.clips[nm(clip)]||Object.values(S.clips)[0]);cur.play();fixGun(nm(clip));
  const act=n=>{const c=S.clips[nm(n)]||(S.own?S.clips[S.map.dung]:xclip(n));return c?mixer.clipAction(c):null};
  return{obj:g,mixer,set(t){pre();mixer.setTime(t);post()},pose(n,tt,once){const a=act(n);if(!a)return;if(a!==cur){cur.stop();a.play();cur=a;fixGun(a.getClip().name)}const d=a.getClip().duration;a.time=once?Math.min(Math.max(0,tt),d-.01):((tt%d)+d)%d;pre();mixer.update(0);post()},play(n){const c=S.clips[nm(n)];if(!c)return;const a=mixer.clipAction(c);if(a===cur)return;a.reset().play();cur.crossFadeTo(a,.25,false);cur=a;fixGun(c.name)},post,has:n=>!!S.clips[nm(n)]}}

/* ---------------- hiệu ứng: nổ, khói, chớp, mưa ---------------- */
function spriteTex(stops){const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);for(const[a,c]of stops)g.addColorStop(a,c);x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(cv)}
function noiseTex(col,dark){const N=128,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d');
  for(let k=0;k<26;k++){const r=12+Math.random()*30,a=Math.random()*6.28,d=Math.random()*26;const cx=64+Math.cos(a)*d,cy=64+Math.sin(a)*d;const g=x.createRadialGradient(cx,cy,0,cx,cy,r);
    const c=col(k);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);x.fillStyle=g;x.fillRect(0,0,N,N)}
  const im=x.getImageData(0,0,N,N);for(let i=0;i<N*N;i++){const dx=(i%N)-64,dy=Math.floor(i/N)-64;const f=Math.max(0,1-Math.hypot(dx,dy)/64);im.data[i*4+3]*=f*f*(.75+.5*Math.random())}x.putImageData(im,0,0);return new THREE.CanvasTexture(cv)}
const T_FIRE=noiseTex(k=>k%3?['rgba(255,190,90,.5)','rgba(255,90,10,0)']:['rgba(255,245,200,.7)','rgba(255,140,30,0)']);
const T_SMOKE=noiseTex(k=>[`rgba(${60+k%4*8},${56+k%4*7},${52+k%4*6},.45)`,'rgba(70,66,60,0)']);
const T_FIRE0=spriteTex([[0,'rgba(255,245,210,1)'],[.3,'rgba(255,160,50,.95)'],[1,'rgba(255,60,0,0)']]);

const T_DOT=spriteTex([[0,'rgba(255,255,255,1)'],[1,'rgba(255,255,255,0)']]);
class FXPool{constructor(mat,n){this.s=[];for(let i=0;i<n;i++){const s=new THREE.Sprite(mat.clone());s.visible=false;scene.add(s);this.s.push(s)}this.i=0}
  begin(){this.i=0}take(){const s=this.s[this.i++];return s}end(){for(let k=this.i;k<this.s.length;k++)this.s[k].visible=false}}
const FIRE=new FXPool(new THREE.SpriteMaterial({map:T_FIRE,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}),700);
const SMOKE=new FXPool(new THREE.SpriteMaterial({map:T_SMOKE,depthWrite:false,transparent:true}),900);
// mây: các đám mây trôi chậm, lảng vảng quanh sườn và đỉnh núi
const CLOUDS=(()=>{const tex=noiseTex(k=>['rgba(255,255,255,.55)','rgba(255,255,255,0)']);const list=[];let tries=0;
  while(list.length<(MOBILE?28:56)&&tries<5000){tries++;const x=HG.X0+Math.random()*HG.S*HG.NX,y=HG.Y0+Math.random()*HG.S*HG.NY;const h=hAt(x,y);if(h<240)continue;
    const m=new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,opacity:.0,color:0xf2f2f2});const sp=new THREE.Sprite(m);const sz=260+Math.random()*520;sp.scale.set(sz*1.8,sz*.6,1);
    sp.position.copy(B(x,y,h+40+Math.random()*160));sp.userData={x,y,base:sp.position.y,sz,ph:Math.random()*6,a:.35+Math.random()*.35};scene.add(sp);list.push(sp)}
  return{list,tick(t,wind,cam,dark){for(const c of list){const u=c.userData;let x=u.x+t*(4+wind*10),y=u.y+Math.sin(t*.02+u.ph)*60;const W=HG.S*HG.NX;x=HG.X0+((x-HG.X0)%W+W)%W;
    c.position.x=x;c.position.z=-y;c.position.y=Math.max(u.base,hAt(x,y)+30)+Math.sin(t*.05+u.ph)*15;const d=c.position.distanceTo(cam);
    c.material.opacity=u.a*Math.min(1,Math.max(0,(d-u.sz*.6)/u.sz))*(1-dark*.6);c.material.color.setScalar(1-dark*.75)}}}})();
// mưa: (1) mưa khu vực — hạt rơi đến đúng mặt đất (đọc bản đồ độ cao), chỉ trong sa bàn; (2) mưa sát camera như Thành cổ; (3) bọt nước bắn trên mặt đất
const HTEX=(()=>{const t=new THREE.DataTexture(HG.h,HG.NX,HG.NY,THREE.RedFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
const RAIN_U={uT:{value:0},uA:{value:0},uW:{value:.3},uC:{value:new THREE.Vector3()},uS:{value:200},uH:{value:HTEX},uB:{value:new THREE.Vector4(HG.X0,HG.Y0,HG.S*(HG.NX-1),HG.S*(HG.NY-1))},uCam:{value:new THREE.Vector3()}};
const RAIN_GLSL=`uniform sampler2D uH;uniform vec4 uB;float hgt(vec2 xz){vec2 uv=vec2((xz.x-uB.x)/uB.z,(-xz.y-uB.y)/uB.w);return texture2D(uH,uv).r;}
 bool inside(vec2 xz){vec2 uv=vec2((xz.x-uB.x)/uB.z,(-xz.y-uB.y)/uB.w);return uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.;}`;
const rain=(()=>{const N=MOBILE?6000:16000,g=new THREE.BufferGeometry(),p=new Float32Array(N*6),o=new Float32Array(N*2);
  for(let i=0;i<N;i++){const x=Math.random()*2-1,y=Math.random(),z=Math.random()*2-1;p.set([x,y,z,x,y,z],i*6);o[i*2]=0;o[i*2+1]=1}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('e',new THREE.BufferAttribute(o,1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:RAIN_U,
    vertexShader:RAIN_GLSL+`attribute float e;uniform float uT,uW,uS;uniform vec3 uC;varying float vA;void main(){vec2 xz=uC.xz+position.xz*uS;float g=hgt(xz);
      float H=max(uS*.9,40.);float y=mod(position.y*H-uT*max(uS*.6,18.),H);vec3 w=vec3(xz.x+uW*y*.12,g+y,xz.y);float L=clamp(uS*.035,.6,40.);
      w+=vec3(uW*L*.3,L,0.)*e;vA=(.25+.75*e)*(inside(xz)?1.:0.)*smoothstep(0.,L*2.,y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:`uniform float uA;varying float vA;void main(){if(vA<.01)discard;gl_FragColor=vec4(.8,.84,.9,uA*vA*.55);}`});
  const l=new THREE.LineSegments(g,m);l.frustumCulled=false;scene.add(l);
  // lớp sát camera (khối 90 m quanh camera như Thành cổ)
  const N2=MOBILE?2200:6000,g2=new THREE.BufferGeometry(),p2=new Float32Array(N2*6),o2=new Float32Array(N2*2);
  for(let i=0;i<N2;i++){const x=Math.random()*90-45,y=Math.random()*55,z=Math.random()*90-45;p2.set([x,y,z,x,y,z],i*6);o2[i*2]=0;o2[i*2+1]=1}
  g2.setAttribute('position',new THREE.BufferAttribute(p2,3));g2.setAttribute('e',new THREE.BufferAttribute(o2,1));
  const m2=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:RAIN_U,
    vertexShader:RAIN_GLSL+`attribute float e;uniform float uT,uW;uniform vec3 uCam;varying float vA;void main(){vec3 p=position;float y=mod(p.y-uT*24.,55.);
      vec3 w=vec3(uCam.x+p.x+uW*y*.3,uCam.y-25.+y,uCam.z+p.z);float g=hgt(w.xz);w+=vec3(uW*.4,1.3,0.)*e;vA=(.3+.7*e)*step(g,w.y);if(abs(w.x-30000.)<4.9&&abs(w.z)<3.5&&w.y<4.4)vA=0.;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:`uniform float uA;varying float vA;void main(){if(vA<.01)discard;gl_FragColor=vec4(.75,.8,.88,uA*vA*.45);}`});
  const l2=new THREE.LineSegments(g2,m2);l2.frustumCulled=false;scene.add(l2);
  // bọt nước bắn trên mặt đất
  const N3=MOBILE?1500:4000,g3=new THREE.BufferGeometry(),p3=new Float32Array(N3*3);for(let i=0;i<N3;i++)p3.set([Math.random()*2-1,Math.random(),Math.random()*2-1],i*3);
  g3.setAttribute('position',new THREE.BufferAttribute(p3,3));
  const m3=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:RAIN_U,
    vertexShader:RAIN_GLSL+`uniform float uT,uS;uniform vec3 uC;varying float vA;void main(){vec2 xz=uC.xz+position.xz*uS*.7;float ph=fract(uT*1.7+position.y);vec3 w=vec3(xz.x,hgt(xz)+.15,xz.y);
      vA=(1.-ph)*(inside(xz)?1.:0.);vec4 mv=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(ph*uS*2.2/-mv.z*60.,1.,14.);}`,
    fragmentShader:`uniform float uA;varying float vA;void main(){vec2 c=gl_PointCoord-.5;float r=length(c);float ring=smoothstep(.5,.4,r)*smoothstep(.2,.38,r);if(ring*vA<.02)discard;gl_FragColor=vec4(.85,.9,.95,uA*vA*ring*.6);}`});
  const pt=new THREE.Points(g3,m3);pt.frustumCulled=false;scene.add(pt);
  return RAIN_U})();

/* ---------------- trạng thái lịch sử ---------------- */
const STATE_COL={neutral:0x8c8c80,french:0x4f74b8,contested:0xd9a441,viet_minh:0xc8372d,historical_unknown:0x8a7f9e};
const STATE_VI={neutral:'Trung lập / chưa có công sự',french:'Quân Pháp kiểm soát',contested:'Đang giằng co',viet_minh:'Quân đội Việt Nam làm chủ',historical_unknown:'Chưa xác định'};
const ts=d=>new Date(d.length<=10?d+'T00:00':d).getTime();
const EV=EVENTS.events.map(e=>({...e,ms:ts(e.dateStart)})).sort((a,b)=>a.ms-b.ms);
const PL=PLACES.places.filter(p=>p.coordinates&&p.hotspot);
function stateAt(pid,ms){let s='neutral';for(const e of EV){if(e.ms>ms)break;if(e.placeIds.includes(pid))s=e.newState}return s}
const placeR=p=>{const ids=p.saBanIds.map(i=>SITES.find(s=>s.id===i)).filter(Boolean);if(!ids.length)return p.id==='AIRFIELD'?650:150;
  let r=0;for(const s of ids)r=Math.max(r,Math.hypot(s.x-p.coordinates[0],s.y-p.coordinates[1])+s.r);return Math.max(r,s0r(ids))};
const s0r=ids=>Math.max(...ids.map(s=>s.r))*1.4;
PL.forEach((p,i)=>{p.r=Math.min(900,placeR(p));p.slot=i;GU.uPl.value[i].set(p.coordinates[0],-p.coordinates[1],p.r)});
const _c=new THREE.Color();
function setPlaceVis(fn){for(const p of PL){const v=fn(p);_c.set(STATE_COL[v.state]||STATE_COL.historical_unknown);GU.uPc.value[p.slot].set(_c.r,_c.g,_c.b,v.a)}}

/* ---------------- nhãn / hotspot ---------------- */
const labels=[];
function addLabel(html,pos,cls,onclick,maxD=1e9){const el=document.createElement('div');el.className='lbl '+cls;el.innerHTML=html;$('labels').appendChild(el);
  const L={el,pos,cls,maxD,on:true,force:null};if(onclick)el.onclick=onclick;labels.push(L);return L}
for(const p of PL){const [x,y]=p.coordinates;p.lbl=addLabel(`<b><span class="dot"></span>${p.viName}${p.frName&&!/cần/.test(p.frName)?' · '+p.frName:''}</b><i></i>`,B(x,y,hAt(x,y)+30),'fr',()=>API.onHotspot(p),
  ['HIM_LAM','DOC_LAP','BAN_KEO','A1','HQ_DE_CASTRIES','SOUTH','AIRFIELD','C1','D1','E1'].includes(p.id)?1e9:6000)}
for(const v of SC.ban)addLabel(`<b>${v.ten}</b><i></i>`,B(v.x,v.y,v.z+18),'ban',null,4500);
const SECT=[{t:'PHÂN KHU BẮC',x:-1900,y:2700,r:1700},{t:'PHÂN KHU TRUNG TÂM',x:-650,y:-450,r:1500},{t:'PHÂN KHU NAM',x:-841,y:-5878,r:700}];
for(const s of SECT)s.lbl=addLabel(`<b>${s.t}</b>`,B(s.x,s.y,hAt(s.x,s.y)+380),'pk',null);
const LAY={labels:true,villages:false,sectors:false};
const v3=new THREE.Vector3();
function updLabels(cam){const W=innerWidth,H=innerHeight;
  for(const L of labels){let vis=L.force!=null?L.force:(LAY.labels&&(L.cls!=='ban'||LAY.villages)&&(L.cls!=='pk'||LAY.sectors));
    if(vis){const d=cam.position.distanceTo(L.pos);vis=d<L.maxD;if(vis){v3.copy(L.pos).project(cam);vis=v3.z<1&&Math.abs(v3.x)<1.05&&Math.abs(v3.y)<1.05;
      if(vis){L.el.style.left=((v3.x+1)/2*W).toFixed(1)+'px';L.el.style.top=((1-v3.y)/2*H).toFixed(1)+'px'}}}
    if(vis!==L.on){L.el.classList.toggle('hidden',!vis);L.on=vis}}}

/* ---------------- mưa sát ống kính: vệt mưa phủ cả khung hình khi trời mưa ---------------- */
const RAINSCR=(()=>{const u={uT:{value:0},uI:{value:0},uA:{value:1.7}};const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 vUv;uniform float uT,uI,uA;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){if(uI<.001)discard;float a=0.;for(int L=0;L<3;L++){float s=float(L);vec2 uv=vec2(vUv.x*uA,vUv.y);uv.x+=uv.y*.13;vec2 g=vec2(70.+s*45.,1.6+s*.8);float sp=1.6+s*.9;
    vec2 q=uv*g+vec2(0.,uT*sp*g.y);vec2 c=floor(q),f=fract(q);float r=h(c+s*7.3);if(r>.7){float x=abs(f.x-.2-.6*h(c+3.1));a+=smoothstep(.07,0.,x)*smoothstep(0.,.25,f.y)*smoothstep(1.,.55,f.y)*(.32-s*.08);}}
    gl_FragColor=vec4(.8,.84,.9,clamp(a*uI,0.,.55));}`});
  const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;q.renderOrder=9999;scene.add(q);return u})();
/* ---------------- vòng lặp ---------------- */
function resize(){const w=innerWidth,h=innerHeight;RAINSCR.uA.value=w/h;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
const audio=createAudio();audio.fileSrc={chim:ASSETS.chim,xuan:ASSETS.xuan,gp:ASSETS.gp,fetchBuf};
// nhạc nền các đoạn giữa (02/12/2026, nhạc anh Thắng đưa vào kho) + tiếng reo hò lúc cờ tung bay
for(const k of['c02_phao_dai','c03_quyet_dinh','c04_keo_phao','c05_mo_man','c06_cao_diem','c06b_dem_hao','c07_vong_vay','c08_duong_ham'])audio.fileSrc['m_'+k.split('_')[0]]=ASSETS['m_'+k.split('_')[0]]||('audio/nhac/'+k+'.mp3');
audio.fileSrc.reo=ASSETS.reo||'audio/nhac/reo_ho.mp3';
clearTreesNear(Object.values(SC.duong),26);
// cây thật (model CayTT_ từ Blender) thay khối cây trong bán kính gần camera
// 05/12/2026: lưới cây thật chỉ trong 60/150 m (trước 170/520 m) — xa hơn dùng ảnh cây cho cùng màu với rừng phía sau, nhẹ hơn
const treeLOD=(()=>{const GAN1=MOBILE?40:60,GAN2=MOBILE?100:150,CAP1=MOBILE?60:200,CAP2=MOBILE?200:700;
  const mk=(g,cap)=>{const L=[];g.scene.traverse(o=>{if(o.isMesh){const mat=mauCo(o.material.clone(),true);mat.side=THREE.DoubleSide;mat.alphaTest=Math.max(mat.alphaTest||0,.35);mat.transparent=false;
      const im=new THREE.InstancedMesh(o.geometry,mat,cap);im.count=0;im.frustumCulled=false;im.castShadow=false;scene.add(im);L.push(im)}});return L};
  const P1=mk(gC,CAP1),P2=mk(gC2,CAP2);
  const L=TPER.map(({mC,mT})=>{const n=mC.count;const orig=new Float32Array(n*16),xy=new Float32Array(n*2),ok=new Uint8Array(n);const m4=new THREE.Matrix4();
    for(let i=0;i<n;i++){mC.getMatrixAt(i,m4);m4.toArray(orig,i*16);xy[i*2]=orig[i*16+12];xy[i*2+1]=orig[i*16+14];ok[i]=Math.abs(orig[i*16])+Math.abs(orig[i*16+2])>1e-6?1:0}
    const [kx,ky]=mC.userData.kich;return{mC,mT,orig,xy,ok,K:new THREE.Matrix4().makeScale(kx,ky,kx),hid:[]}});
  const m4=new THREE.Matrix4(),zero=new THREE.Matrix4().makeScale(0,0,0);let lx=1e9,lz=1e9,last=0;
  return(cam,force)=>{const now=performance.now();if(!force&&now-last<350&&Math.hypot(cam.x-lx,cam.z-lz)<25)return;last=now;lx=cam.x;lz=cam.z;
    const far=cam.y-hAt(cam.x,-cam.z)>GAN2*1.6;let k1=0,k2=0,vis=true,ch=false;
    for(const T of L){for(const i of T.hid){m4.fromArray(T.orig,i*16);T.mC.setMatrixAt(i,m4)}const hadHid=T.hid.length>0;T.hid=[];vis=vis&&T.mC.visible;
      if(!far&&T.mC.visible){const n=T.xy.length/2;for(let i=0;i<n;i++){if(!T.ok[i])continue;const dx=T.xy[i*2]-cam.x,dz=T.xy[i*2+1]-cam.z,d2=dx*dx+dz*dz;if(d2>GAN2*GAN2)continue;
        const lv1=d2<GAN1*GAN1&&k1<CAP1;if(!lv1&&k2>=CAP2)continue;m4.fromArray(T.orig,i*16).multiply(T.K);
        if(lv1){for(const im of P1)im.setMatrixAt(k1,m4);k1++}else{for(const im of P2)im.setMatrixAt(k2,m4);k2++}
        T.mC.setMatrixAt(i,zero);T.hid.push(i)}}
      if(T.hid.length||hadHid){T.mC.instanceMatrix.needsUpdate=true}}
    for(const im of P1){im.count=k1;im.visible=vis;im.instanceMatrix.needsUpdate=true}for(const im of P2){im.count=k2;im.visible=vis;im.instanceMatrix.needsUpdate=true}}})();
const API={THREE,scene,camera,controls,renderer,B,hAt,hT,PEAK,safeEye,world,ground,groundMat,GU,CAT,REV_FR,REV_VN,KC_MAX,TREES,hq,mapCard,mini,HAO,KT,MAU,earthify,
  mau,makeChar,FIRE,SMOKE,T_DOT,rain,SKY,hemi,sun,flashLight,SC,PLACES,PL,EV,EVENTS,SCENES,SOURCES,STATE_COL,STATE_VI,stateAt,setPlaceVis,labels,LAY,SECT,
  updLabels,audio,MOBILE,ts,RAINSCR,ASSETS,CLOUDS,inRunway,RW,HAOJ,onHotspot:()=>{},tick:[]};
window.__DBP=API;
await startDirector(API);
const clock=new THREE.Clock();let fN=0,fT=0;
renderer.setAnimationLoop(()=>{const dt=Math.min(.1,clock.getDelta());NUOC_U.uT.value+=dt;if(scene.fog&&scene.fog.color)NUOC_U.uSky.value.copy(scene.fog.color).lerp(NUOC_TROI,.5);treeLOD(camera.position);HAO.tick(camera.position);if(RUONG)RUONG.capNhat(camera,clock.elapsedTime);for(const f of API.tick)f(dt);
  fN++;fT+=dt;if(fT>1){$('fps').textContent=fN+' fps';fN=0;fT=0}});
$('load').classList.add('done');
