import * as THREE from 'three'; import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'; import fs from 'fs';
const document={createElement:()=>({getContext:()=>new Proxy({},{get:(t,k)=>k==='fillStyle'||k==='strokeStyle'||k==='lineWidth'?undefined:()=>{},set:()=>true})})}; const CT=function(){return {}};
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
  const tj=new CT();tj.colorSpace=THREE.SRGBColorSpace;
  const geoJ=cyl(182,328,97.5,15,16);
  const mat=null;
  const matJ=null;
  return{geo,geoJ,mat,matJ,MAG:new THREE.Vector3(.150,.03,0)}})();
const out=[];for(const [g,ten] of [[MAT49.geo,'than'],[MAT49.geoJ,'ong']]){const q=g.index?g.toNonIndexed():g;out.push({ten,p:Array.from(q.attributes.position.array).map(v=>+v.toFixed(5))})}
fs.writeFileSync('/tmp/mat/mat49.json',JSON.stringify(out));console.log(out.map(o=>o.ten+' '+o.p.length/9));
