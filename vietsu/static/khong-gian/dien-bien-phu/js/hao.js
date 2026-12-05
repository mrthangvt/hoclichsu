/* =====================================================================
   HẦM HÀO + ĐƯỜNG ĐẤT (26/11/2026)
   - Hào đào sâu xuống đất theo ảnh hiện vật đồi A1 / hầm Đờ Cát: vách đất dựng đứng, gờ đất ở miệng hào,
     bao cát xếp một hàng dọc hai mép (hào Pháp), đáy hào lát đá tảng; hào ta: vách đất, gờ đất đổ hai bên.
   - Hầm Pháp: mái tôn uốn vòm (lượn sóng) có bao cát chắn hai đầu, chân vòm và dải bao cát vắt qua vòm;
     cửa hầm có lối hào dẫn xuống.
   - Đường kéo pháo, đường xe thồ: dải đường đất nện bám địa hình, có vệt bánh/vệt chân, mép đất loang ra cỏ.
   Đường tim hào lấy từ data/hao.json (tách từ file Blender GD2). Toạ độ Blender: X Đông, Y Bắc, Z lên.
   Khoét mặt đất: mặt đất vẽ trước; miệng hào (1) đánh dấu stencil ở chỗ mặt đất nhìn thấy, (2) đặt lại độ sâu
   ở các điểm ảnh đó; vách/đáy hào vẽ sau nên lộ ra đúng lòng hào, đồi đứng chắn phía trước không bị thủng.
   ===================================================================== */
export function dungHaoVaDuong(C){
  const {THREE,B,hAt,world,patch,earthify,SC,HAO,MOBILE,mergeGeometries,TEXHAO,TEXDUONG}=C;
  // 05/12/2026 (đợt 14): bề mặt hào và đường đất dùng ảnh đã duyệt trong kho (_KHO-CHUNG/vat-dung/HaoCongSu, DuongDat).
  // Mỗi bộ ảnh ghép thành một tấm atlas theo dải dọc: hào = [bờ | thành | đáy], đường = [đất khô (kéo pháo) | đường mòn].
  // u ngang mặt cắt nằm gọn trong một dải, v chạy dọc theo chiều dài (lặp lại).
  const texSan=(t,srgb)=>{if(!t)return null;t.wrapS=THREE.ClampToEdgeWrapping;t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
  const [HAO_MAP,HAO_NOR]=[texSan(TEXHAO&&TEXHAO[0],1),MOBILE?null:texSan(TEXHAO&&TEXHAO[1])];
  const [DUONG_MAP,DUONG_NOR]=[texSan(TEXDUONG&&TEXDUONG[0],1),MOBILE?null:texSan(TEXDUONG&&TEXDUONG[1])];
  const dai=(k,n,f)=>{const a=k/n+.006,b=(k+1)/n-.006;return a+(b-a)*f};
  const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const SITES=SC.cu_diem;
  const kcOf=(x,y)=>{let d=1e9;for(const s of SITES)d=Math.min(d,Math.hypot(x-s.x,y-s.y)-s.r);return d};

  // ---------- tiện ích đường gấp khúc (toạ độ Blender x,y) ----------
  function resample(P,step){const out=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);const n=Math.max(1,Math.ceil(L/step));
      for(let k=0;k<n;k++){const f=k/n;out.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}}out.push([P[P.length-1][0],P[P.length-1][1]]);return out}
  function frames(P,closed){const N=P.length,T=[];for(let i=0;i<N;i++){const a=P[i>0?i-1:(closed?N-2:0)],b=P[i<N-1?i+1:(closed?1:N-1)];const tx=b[0]-a[0],ty=b[1]-a[1];const l=Math.hypot(tx,ty)||1;T.push([tx/l,ty/l])}return T}
  // làm mượt (Chaikin một lần) cho hào khỏi gãy khúc
  function smooth(P,closed){if(P.length<3)return P;const o=[];if(!closed)o.push(P[0]);
    for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}
    if(closed)o.push([o[0][0],o[0][1]]);else o.push(P[P.length-1]);return o}

  // ---------- bao cát: gối dẹt bo tròn (dài 0,62 m, rộng 0,42 m, dày 0,2 m) ----------
  const pillow=(ws,hs)=>{const g=new THREE.SphereGeometry(1,ws,hs);const p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const r2=x*x+z*z;p.setXYZ(i,x*.31,Math.sign(y)*Math.min(Math.abs(y)*1.4,1)*.1*(1-.3*r2),z*.21)}
    g.computeVertexNormals();return g};
  const bagGeo=pillow(8,5),bagGeoLo=pillow(5,3);
  const bagBase=new THREE.MeshLambertMaterial({color:0xb3a68c});bagBase.name='BaoCat_Moi';earthify(bagBase);
  const slabBase=new THREE.MeshLambertMaterial({color:0x8c877c});slabBase.name='Da_Lat';
  const slabGeo=new THREE.BoxGeometry(.5,.07,.36);

  // ---------- dựng một hệ hào từ danh sách đường tim ----------
  // opt: Wt rộng miệng, Wb rộng đáy, D sâu, lipW bề ngang gờ đất, lipH cao gờ, kind 'r' (hào Pháp: dựng dần theo bán kính) | 'kc' (hào ta: mọc dần từ chân núi vào)
  // mỗi mặt (gờ trái, vách trái, đáy, vách phải, gờ phải) có cặp đỉnh riêng ở mỗi điểm tim → cạnh gấp sắc, mặt dọc theo hào mượt
  function makeTrenches(chains,opt){
    const pos=[],col=[],uv=[],kc=[],idx=[],mpos=[],mkc=[],midx=[],bags=[],slabs=[];const R=rng(opt.seed||7);const K=opt.kind==='kc';
    // màu đỉnh giờ chỉ là hệ số sáng/tối (bóng chân thành, đáy hào khuất sáng); màu đất lấy từ ảnh
    const C_LIP=[.8,.8,.78],C_TOP=[.9,.9,.88],C_BOT=[.62,.6,.58],C_FL=[.58,.56,.54];
    const vtx=(v,c,u=0,w=0)=>{pos.push(v[0],v[2],-v[1]);col.push(c[0],c[1],c[2]);uv.push(u,w);if(K)kc.push(kcOf(v[0],v[1]));return pos.length/3-1};
    const quad=(a,b,c,d)=>idx.push(a,b,c,a,c,d);
    for(const ch of chains){if(ch.length<2)continue;let P=ch.map(p=>[p[0],p[1]]);const closed=P.length>3&&Math.hypot(P[0][0]-P[P.length-1][0],P[0][1]-P[P.length-1][1])<3.5;
      if(closed)P[P.length-1]=[P[0][0],P[0][1]];P=resample(smooth(P,closed),opt.step);if(P.length<2)continue;const T=frames(P,closed);
      const S=P.map(([x,y],i)=>{const [tx,ty]=T[i];const nx=-ty,ny=tx;const w=opt.Wt/2,wb=opt.Wb/2,lw=w+opt.lipW;
        const hL=hAt(x+nx*w,y+ny*w),hR=hAt(x-nx*w,y-ny*w),hc=hAt(x,y);const zf=Math.min(hL,hR,hc)-opt.D;
        return{OL:[x+nx*lw,y+ny*lw,hAt(x+nx*lw,y+ny*lw)-.12],TL:[x+nx*w,y+ny*w,Math.max(hL,hc)+opt.lipH],BL:[x+nx*wb,y+ny*wb,zf],
          BR:[x-nx*wb,y-ny*wb,zf],TR:[x-nx*w,y-ny*w,Math.max(hR,hc)+opt.lipH],OR:[x-nx*lw,y-ny*lw,hAt(x-nx*lw,y-ny*lw)-.12],x,y,nx,ny,tx,ty,zf}});
      let L=0;S.forEach((s,i)=>{if(i)L+=Math.hypot(s.x-S[i-1].x,s.y-S[i-1].y);s.v=L/1.8});
      // dải 0 bờ hào (mép ngoài → miệng), dải 1 thành hào (cạnh tối của ảnh = mép trên), dải 2 đáy hào
      const rows=S.map(s=>{const j=.88+R()*.24,m=c=>c.map(v=>v*j),v=s.v;
        return[vtx(s.OL,m(C_LIP),dai(0,3,0),v),vtx(s.TL,m(C_LIP),dai(0,3,1),v), vtx(s.TL,m(C_TOP),dai(1,3,1),v),vtx(s.BL,m(C_BOT),dai(1,3,0),v),
          vtx(s.BL,m(C_FL),dai(2,3,0),v),vtx(s.BR,m(C_FL),dai(2,3,1),v), vtx(s.BR,m(C_BOT),dai(1,3,0),v),vtx(s.TR,m(C_TOP),dai(1,3,1),v), vtx(s.TR,m(C_LIP),dai(0,3,1),v),vtx(s.OR,m(C_LIP),dai(0,3,0),v)]});
      for(let i=0;i<S.length-1;i++){const a=rows[i],b=rows[i+1];for(let k=0;k<10;k+=2)quad(a[k],b[k],b[k+1],a[k+1])}
      // miệng hào
      const mrow=S.map(s=>{const L=mpos.length/3;for(const v of[s.TL,s.TR]){mpos.push(v[0],v[2]+.01,-v[1]);if(K)mkc.push(kcOf(v[0],v[1]))}return L});
      for(let i=0;i<S.length-1;i++){const a=mrow[i],b=mrow[i+1];midx.push(a,b,b+1,a,b+1,a+1)}
      if(!closed)for(const [e,s] of [[S[0],1],[S[S.length-1],-1]]){// vách chắn hai đầu hào
        const tl=vtx(e.TL,C_TOP,dai(1,3,1),0),tr=vtx(e.TR,C_TOP,dai(1,3,1),opt.Wt/1.8),bl=vtx(e.BL,C_BOT,dai(1,3,0),0),br=vtx(e.BR,C_BOT,dai(1,3,0),opt.Wb/1.8);if(s>0)quad(tr,tl,bl,br);else quad(tl,tr,br,bl)}
      // bao cát dọc hai mép: một hàng, cách nhau ~1 m, thỉnh thoảng chồng lớp thứ hai (theo ảnh hào đồi A1)
      if(opt.bags){let acc=R()*.8;for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1];const L=Math.hypot(b.x-a.x,b.y-a.y);
          while(acc<L){const f=acc/L;const x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f,yaw=Math.atan2(a.ty,a.tx);
            for(const sd of[1,-1]){if(R()<.05)continue;const off=opt.Wt/2+.34+R()*.08;const bx=x+sd*a.nx*off,by=y+sd*a.ny*off;
              const z=Math.max(hAt(bx,by),(sd>0?a.TL[2]:a.TR[2])-opt.lipH*.45);
              bags.push(bx,by,z+.08,yaw+(R()-.5)*.22,.9+R()*.2);if(R()<.16)bags.push(bx+(R()-.5)*.2,by+(R()-.5)*.2,z+.27,yaw+(R()-.5)*.4,.85+R()*.2)}
            acc+=opt.bagStep*(.9+R()*.25)}acc-=L}}
      // đá tảng lát đáy hào
      if(opt.slabs){let acc=R();for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1];const L=Math.hypot(b.x-a.x,b.y-a.y);
          while(acc<L){const f=acc/L;const x=a.x+(b.x-a.x)*f+(R()-.5)*.14,y=a.y+(b.y-a.y)*f+(R()-.5)*.14;slabs.push(x,y,a.zf+(b.zf-a.zf)*f+.035,Math.atan2(a.ty,a.tx)+(R()-.5)*.5,.85+R()*.35);acc+=1.1+R()*.45}acc-=L}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if(K)g.setAttribute('kc',new THREE.Float32BufferAttribute(kc,1));g.setIndex(idx);g.computeVertexNormals();
    const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.Float32BufferAttribute(mpos,3));if(K)mg.setAttribute('kc',new THREE.Float32BufferAttribute(mkc,1));mg.setIndex(midx);
    const U=[];const grp=new THREE.Group();grp.name=opt.name;
    const earth=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map:HAO_MAP,normalMap:HAO_NOR});earth.name='Hao_VachDat';if(!HAO_MAP)earthify(earth);const em=patch(earth,opt.kind);U.push(em.userData.u);
    const body=new THREE.Mesh(g,em);body.name=opt.name+'_Vach';body.frustumCulled=false;grp.add(body);
    // miệng hào bước 1: đánh dấu stencil ở chỗ mặt đất đang thấy được
    const m1=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
      stencilWrite:true,stencilRef:1,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp,stencilZFail:THREE.KeepStencilOp,stencilFail:THREE.KeepStencilOp});
    m1.userData.khoa='mieng1';const pm1=patch(m1,opt.kind);U.push(pm1.userData.u);
    // bước 2: đặt độ sâu về xa nhất trong vùng đã đánh dấu để vách/đáy hào vẽ đè lên mặt đất
    const m2=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:true,depthFunc:THREE.AlwaysDepth,side:THREE.DoubleSide,
      stencilWrite:true,stencilRef:1,stencilFunc:THREE.EqualStencilFunc,stencilZPass:THREE.KeepStencilOp,stencilZFail:THREE.KeepStencilOp,stencilFail:THREE.KeepStencilOp});
    m2.userData.giuObc=1;m2.userData.khoa='mieng2';m2.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n\tgl_FragDepth=1.0;')};
    const pm2=patch(m2,opt.kind);U.push(pm2.userData.u);
    const mo1=new THREE.Mesh(mg,pm1),mo2=new THREE.Mesh(mg,pm2);mo1.renderOrder=-.6;mo2.renderOrder=-.5;mo1.name=mo2.name=opt.name+'_Mieng';mo1.frustumCulled=mo2.frustumCulled=false;grp.add(mo1,mo2);
    let KC=0;if(K)for(const v of kc)if(v>KC)KC=v;
    return{grp,U,bags,slabs,KC,nv:pos.length/3}}

  // ---------- bỏ đoạn hào Pháp trùng với hào chi tiết (cách < 5 m) ----------
  const ctChains=[];for(const k in HAO.ct)for(const c of HAO.ct[k])ctChains.push(c);
  const grid=new Map(),GK=(x,y)=>Math.floor(x/6)+':'+Math.floor(y/6);for(const c of ctChains)for(const p of c){const k=GK(p[0],p[1]);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(p)}
  const nearCt=(x,y)=>{const gx=Math.floor(x/6),gy=Math.floor(y/6);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=grid.get((gx+i)+':'+(gy+j));if(L)for(const p of L)if(Math.hypot(p[0]-x,p[1]-y)<5)return true}return false};
  const frChains=[];for(const c of HAO.fr){let cur=[];for(const p of c){if(nearCt(p[0],p[1])){if(cur.length>1)frChains.push(cur);cur=[]}else cur.push(p)}if(cur.length>1)frChains.push(cur)}

  // ---------- hầm Pháp: mái tôn uốn vòm ----------
  const bagMatLo=new THREE.MeshLambertMaterial({vertexColors:true});bagMatLo.name='BaoCat_Ham';earthify(bagMatLo);
  const metal=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.3,roughness:.62});metal.name='Ton_Vom';
  const doorMat=new THREE.MeshBasicMaterial({color:0x070605}),DOOR_G=new THREE.PlaneGeometry(1,1);
  const ARCH={};
  function archGeo(L,R,lift,big){const key=[L,R,lift].map(v=>v.toFixed(1)).join('_');if(ARCH[key])return ARCH[key];
    // nửa trụ; sóng tôn chạy vòng theo vòm, lặp dọc chiều dài (bước sóng 0,42 m, phóng đại cho sa bàn)
    const lam=big?.36:.42,nx=Math.max(8,Math.round(L/lam*(big?4:3))),na=big?18:11,a0=Math.asin(Math.min(.95,Math.max(-.95,-lift/R)));
    const pos=[],col=[],idx=[];const r=rng(Math.round(L*10+R*100));
    for(let i=0;i<=nx;i++){const x=-L/2+L*i/nx;const wav=Math.cos(x/lam*2*Math.PI)*.055;const rust=.85+r()*.2;
      for(let k=0;k<=na;k++){const a=a0+(Math.PI-2*a0)*k/na;const rr=R+wav;pos.push(x,lift+Math.sin(a)*rr,Math.cos(a)*rr);
        const c=(.15+.07*Math.sin(a))*rust*(1+wav*2.2);col.push(c*1.12,c,c*.86)}}
    for(let i=0;i<nx;i++)for(let k=0;k<na;k++){const a=i*(na+1)+k,b=a+na+1;idx.push(a,b,a+1,b,b+1,a+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
    return ARCH[key]=g}
  // bao cát của một hầm (gộp một lưới): chân vòm, hai đầu (kín theo vòm, chừa cửa), dải vắt qua vòm ở hai đầu
  function bunkerBags(L,R,lift,seed,door,big){
    const r=rng(seed);const M=[];const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),s=new THREE.Vector3(),p=new THREE.Vector3();
    const put=(x,y,z,yaw,roll=0,sc=1)=>{e.set(roll,yaw,0,'YXZ');q.setFromEuler(e);s.set(sc,1,sc);p.set(x,y,z);M.push(m4.clone().compose(p,q,s))};
    const top=lift+R,base=Math.sqrt(Math.max(0,R*R-lift*lift));
    for(const sd of[-1,1])for(let l=0;l<(big?3:1);l++)for(let x=-L/2+.3+l*.3;x<L/2-.2;x+=.64)put(x,.1+l*.19,sd*(base+.24+l*.02),(r()-.5)*.2);
    for(const ex of[-1,1]){const dy=big?.19:.21,dz=big?.44:.5;
      for(let y=.1;y<top-.05;y+=dy){const hy=y-lift;const half=Math.sqrt(Math.max(0,R*R-hy*hy))-.05;const row=Math.round(y/dy);
        for(let z=-half+.22+(row%2)*.2;z<half-.12;z+=dz){if(ex===door&&Math.abs(z)<.6&&y<Math.min(1.5,top-.35))continue;put(ex*(L/2+.1),y,z,Math.PI/2+(r()-.5)*.15,0,.95+r()*.1)}}
      const nb=big?16:10;for(let k=0;k<=nb;k++){const a=Math.PI*k/nb;const yy=lift+Math.sin(a)*(R+.13),zz=Math.cos(a)*(R+.13);if(yy<.05)continue;
        for(let dx=0;dx<(big?3:1);dx++)put(ex*(L/2-.22-dx*.44),yy,zz,0,(Math.PI/2-a),1)}}
    const gs=[];for(const mm of M){const g=bagGeoLo.clone();g.applyMatrix4(mm);const n=g.attributes.position.count;const c=new Float32Array(n*3);const v=.6+r()*.25;for(let i=0;i<n;i++){c[i*3]=v*1.03;c[i*3+1]=v*.97;c[i*3+2]=v*.86}g.setAttribute('color',new THREE.BufferAttribute(c,3));gs.push(g)}
    return mergeGeometries(gs,false)}
  const BAGS={};const bunkers=[];const doorTr=[];
  for(const o of world.children){const n=o.name;if(!/^Ham_/.test(n)||/^Ham_ChiTiet/.test(n))continue;const big=/^Ham_ChiHuy/.test(n);
    o.updateMatrixWorld(true);const inv=o.matrixWorld.clone().invert();const bb=new THREE.Box3();
    o.traverse(c=>{if(c.isMesh&&c.geometry.attributes.position){c.geometry.computeBoundingBox();bb.union(c.geometry.boundingBox.clone().applyMatrix4(c.matrixWorld).applyMatrix4(inv))}});
    if(bb.isEmpty())continue;const sz=bb.getSize(new THREE.Vector3()),ct=bb.getCenter(new THREE.Vector3());const along=sz.x>=sz.z;
    for(const c of [...o.children])if(c.isMesh)o.remove(c);if(o.isMesh)o.visible=true,o.geometry=new THREE.BufferGeometry();
    const Lm=Math.max(sz.x,sz.z),Wm=Math.min(sz.x,sz.z);
    const L=big?Lm*.8:Math.max(5,Lm*.88),R=big?3.1:Math.min(2.3,Wm*.42),lift=big?-.6:-.75;
    const inner=new THREE.Group();inner.name=n+'_Vom';inner.position.set(ct.x,0,ct.z);if(!along)inner.rotation.y=Math.PI/2;
    const wp=new THREE.Vector3(ct.x,0,ct.z).applyMatrix4(o.matrixWorld);inner.position.y=hAt(wp.x,-wp.z)-wp.y;   // chân vòm đúng mặt đất
    inner.add(new THREE.Mesh(archGeo(L,R,lift,big),metal));
    const door=(n.charCodeAt(n.length-1)%2)?1:-1;const k=[L,R,lift,door,big?1:0].map(v=>(+v).toFixed(1)).join('_');if(!BAGS[k])BAGS[k]=bunkerBags(L,R,lift,n.length*7+3,door,big);
    inner.add(new THREE.Mesh(BAGS[k],bagMatLo));
    const dm=new THREE.Mesh(DOOR_G,doorMat);dm.scale.set(.95,3.1,1);dm.position.set(door*(L/2+.03),-.15,0);dm.rotation.y=door*Math.PI/2;inner.add(dm);
    o.add(inner);bunkers.push(o);
    // lối hào xuống cửa hầm (như cửa hầm Đờ Cát)
    inner.updateMatrixWorld(true);const d0=new THREE.Vector3(door*(L/2+.2),0,0).applyMatrix4(inner.matrixWorld),d1=new THREE.Vector3(door*(L/2+(big?7:3.6)),0,0).applyMatrix4(inner.matrixWorld);
    doorTr.push([[d0.x,-d0.z],[d1.x,-d1.z]])}

  const FR=makeTrenches([...frChains,...ctChains,...doorTr],{name:'HaoPhap_Moi',kind:'r',Wt:1.9,Wb:1.35,D:1.9,lipW:.75,lipH:.22,step:2.2,bags:true,bagStep:.98,slabs:true,seed:11});
  const VN=makeTrenches(HAO.vn,{name:'HaoTa_Moi',kind:'kc',Wt:1.7,Wb:1.15,D:1.7,lipW:1.1,lipH:.32,step:MOBILE?3.2:2.6,bags:false,slabs:false,seed:23});

  // ---------- bao cát + đá lát: InstancedMesh chỉ quanh camera (LOD) ----------
  function pool(data,stride,geo,mat,cap,rad,name){const bm=patch(mat,'r');const im=new THREE.InstancedMesh(geo,bm,cap);im.count=0;im.frustumCulled=false;im.name=name;
    const N=data.length/stride;const cells=new Map(),CS=60;for(let i=0;i<N;i++){const k=Math.floor(data[i*stride]/CS)+':'+Math.floor(data[i*stride+1]/CS);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(i)}
    const col=new THREE.Color(),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),s=new THREE.Vector3(),p=new THREE.Vector3();
    im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);
    let lx=1e9,ly=1e9,wasFar=false;
    function upd(cx,cy,far){if(far){if(!wasFar){im.count=0;wasFar=true;lx=1e9}return}wasFar=false;if(Math.hypot(cx-lx,cy-ly)<15)return;lx=cx;ly=cy;
      const Rn=Math.ceil(rad/CS),gx=Math.floor(cx/CS),gy=Math.floor(cy/CS);const cand=[];
      for(let i=-Rn;i<=Rn;i++)for(let j=-Rn;j<=Rn;j++){const L=cells.get((gx+i)+':'+(gy+j));if(L)for(const id of L){const dx=data[id*stride]-cx,dy=data[id*stride+1]-cy;const d=dx*dx+dy*dy;if(d<rad*rad)cand.push([d,id])}}
      if(cand.length>cap)cand.sort((a,b)=>a[0]-b[0]);let k=0;
      for(const [,id] of cand){if(k>=cap)break;const b=id*stride;p.copy(B(data[b],data[b+1],data[b+2]));e.set(0,data[b+3],0);q.setFromEuler(e);const sc=data[b+4];s.set(sc,1,sc);m4.compose(p,q,s);im.setMatrixAt(k,m4);
        const v=.8+((id*2654435761)>>>0)%1000/1000*.35;col.setRGB(v,v*.97,v*.9);im.setColorAt(k,col);k++}
      im.count=k;im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true}
    return{im,upd,U:bm.userData.u,n:N}}
  const P_BAG=pool(FR.bags,5,bagGeo,bagBase,MOBILE?2500:9000,MOBILE?220:420,'BaoCat_MiengHao');
  const P_SLAB=pool(FR.slabs,5,slabGeo,slabBase,MOBILE?800:3500,MOBILE?140:260,'Da_LatDayHao');
  FR.grp.add(P_BAG.im,P_SLAB.im);FR.U.push(P_BAG.U,P_SLAB.U);

  // ---------- đường đất: đường kéo pháo, đường xe thồ ----------
  const roads=[];
  {const mat=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,map:DUONG_MAP,normalMap:DUONG_NOR});mat.name='Duong_Dat_Moi';if(!DUONG_MAP)earthify(mat);
    for(const k in SC.duong){const keo=/KeoPhao/.test(k);const W=keo?4.2:2.9,E=keo?1.7:1.2;const P=resample(SC.duong[k].map(p=>[p[0],p[1]]),2);const T=frames(P,false);const r=rng(k.length*977);
      // mặt cắt ngang: mép loang (trong suốt dần ra cỏ) – lề – vệt bánh/vệt chân – lòng đường – vệt – lề – mép loang
      const X=keo?[-W/2-E,-W/2,-1.3,-.95,-.6,0,.6,.95,1.3,W/2,W/2+E]:[-W/2-E,-W/2,-.55,-.22,0,.22,.55,W/2,W/2+E];
      const RUT=keo?[0,0,0,1,0,0,0,1,0,0,0]:[0,0,0,1,1,1,0,0,0];
      const pos=[],col=[],uv=[],idx=[];const NX=X.length;const dk=keo?0:1,x0=X[0],xw=X[NX-1]-X[0];let L=0;
      P.forEach(([x,y],i)=>{if(i)L+=Math.hypot(x-P[i-1][0],y-P[i-1][1]);const [tx,ty]=T[i];const nx=-ty,ny=tx;let hmax=-1e9;for(const o of[-W/2,0,W/2])hmax=Math.max(hmax,hAt(x+nx*o,y+ny*o));
        const tone=(.9+r()*.16)*(.88+.24*(.5+.5*Math.sin(i*.37+k.length)*Math.sin(i*.113)));
        for(let j=0;j<NX;j++){const o=X[j];const px=x+nx*o,py=y+ny*o;const edge=Math.abs(o)>W/2+.01;const h=edge?hAt(px,py)+.07:Math.max(hAt(px,py),hmax-.35)+.1;
          pos.push(px,h,-py);uv.push(dai(dk,2,(o-x0)/xw),L/(W+2*E));const rut=RUT[j]?.82:1;const c=DUONG_MAP?[.6,.57,.53]:[.58,.44,.3];col.push(c[0]*tone*rut,c[1]*tone*rut,c[2]*tone*rut,edge?0:.97)}});
      for(let i=0;i<P.length-1;i++)for(let j=0;j<NX-1;j++){const a=i*NX+j,b=a+NX;idx.push(a,b,a+1,b,b+1,a+1)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,4));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
      const m=new THREE.Mesh(g,mat);m.name='DuongDat_'+k;m.renderOrder=1;m.frustumCulled=false;roads.push({mesh:m,poly:P,W})}}

  let last=0;
  function tick(cam){const now=performance.now();if(now-last<300)return;last=now;const x=cam.x,y=-cam.z;const hg=cam.y-hAt(x,y);
    const vis=FR.grp.visible&&FR.grp.parent&&FR.grp.parent.visible!==false;P_BAG.upd(x,y,!vis||hg>700);P_SLAB.upd(x,y,!vis||hg>260)}
  return{FR,VN,KC_MAX:VN.KC,bunkers,roads,tick,bagGeo,bagBase,
    thongKe:{haoPhap_dinh:FR.nv,haoTa_dinh:VN.nv,baoCat:P_BAG.n,daLat:P_SLAB.n,ham:bunkers.length,duong:roads.length}}}
