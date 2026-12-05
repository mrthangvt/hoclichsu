/* Học Lịch Sử V6 — áp nội dung sửa trong CMS (/admin) lên trang chính.
   Tải /api/v6/noi-dung (bản vá theo loại + mã) rồi ghép vào dữ liệu gốc của trang:
   nhân vật (persons), triều đại (details), sự kiện (battles, VS59_DATA.su_kien), mốc Hồ Chí Minh (hcmEvents),
   bài SGK (VS58_SGK), thanh menu. v59-duong-dan.js đợi window.HLS_CMS_SAN trước khi mở trang,
   nên trang hiện ngay bản đã sửa. Không có máy chủ (GitHub Pages, bản offline) thì bỏ qua.
   Người biên tập đã đăng nhập thấy nút “✎ Sửa” trong cửa sổ hồ sơ/bài. */
(function(){
'use strict';
const WEB=['http:','https:'].includes(location.protocol);
const GOC_DU_LIEU=/[?&]goc=1/.test(location.search);   // CMS đọc dữ liệu gốc qua khung ẩn
const MENU={main:['navMain','mobileMain'],hcm:['navHCM','mobileHCM'],characters:['navCharacters','mobileCharacters'],
 spaces:['navSpaces','mobileSpaces'],museum:['navMuseum','mobileMuseum'],articles:['navArticles','mobileArticles'],exam:['[data-vs-exam-new]'],school:['navSchool','mobileSchool']};
let BAN_VA={};

const escH=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tron(dich,va){for(const [k,v] of Object.entries(va)){if(k==='moi')continue;dich[k]=Array.isArray(v)?v.slice():v;}return dich;}
function doiNhanEras(ma,nhan){
 if(typeof eras==='undefined'||!nhan)return;
 const sua=a=>{if(Array.isArray(a)&&a.length>=2&&a[a.length-1]===ma&&typeof a[0]==='string'){const m=a[0].match(/^([^\p{L}\p{N}]+\s)/u);a[0]=(m?m[1]:'')+nhan;}};
 for(const e of eras)for(const k of Object.keys(e))if(Array.isArray(e[k]))e[k].forEach(sua);
}
function apDung(nd){
 const L=nd||{};
 // Đường dẫn tính theo tên GỐC để liên kết đã chia sẻ không đổi khi sửa tên trong CMS.
 try{window.HLS_DUONG_DAN&&window.HLS_DUONG_DAN.bang();}catch(_){}
 if(typeof persons!=='undefined')for(const [ma,va] of Object.entries(L['nhan-vat']||{})){
  if(persons[ma])tron(persons[ma],va);
  else if(va.moi)persons[ma]=tron({name:'',period:'',role:'',desc:'',ties:[],stories:[],battles:[],country:'vn',classification:'biên soạn'},va);
 }
 if(typeof details!=='undefined')for(const [ma,va] of Object.entries(L['trieu-dai']||{}))if(details[ma]){tron(details[ma],va);doiNhanEras(ma,va.name);}
 const sk=(window.VS59_DATA&&window.VS59_DATA.su_kien)||[];
 for(const [ma,va] of Object.entries(L['su-kien']||{})){
  if(typeof battles!=='undefined'&&battles[ma]){tron(battles[ma],va);doiNhanEras(ma,va.name);}
  const e=sk.find(x=>x.id===ma);if(e){tron(e,va);doiNhanEras(ma,va.ten);}
 }
 if(typeof hcmEvents!=='undefined')for(const [ma,va] of Object.entries(L.hcm||{})){const y=+String(ma).replace('hcm:','');const e=hcmEvents.find(x=>x.year===y);if(!e)continue;
   const v2={...va};
   if(typeof v2.detail==='string'){
    if(/<[a-z]/i.test(v2.detail))v2.detail='</p><div class="hls-bai" data-hls-bo="'+escH(ma)+'">'+v2.detail+'</div><p>';   // bài viết định dạng từ CMS
    else v2.detail=v2.detail.split(/\n\s*\n/).map(t=>t.trim()).filter(Boolean).map(escH).join('</p><p>');}
   tron(e,v2);}
 const sgk=window.VS58_SGK&&window.VS58_SGK.lop;
 if(sgk)for(const [ma,va] of Object.entries(L['bai-sgk']||{})){const m=ma.match(/^g(\d+)-sgk-(.+)$/);if(!m||!sgk[m[1]])continue;
  const b=sgk[m[1]].bai.find(x=>String(x.so).toLowerCase().replace('cđ','cd')===m[2]);if(b)tron(b,va);}
 apMenu((L.menu||{}).chinh);
 apTroLy((L['cai-dat']||{})['tro-ly']);
 apTrangChu((L['cai-dat']||{})['trang-chu']);
 apMangXaHoi((L['cai-dat']||{})['mang-xa-hoi']);
 try{window.HLS_DUONG_DAN&&window.HLS_DUONG_DAN.boSung();}catch(_){}
 // Vẽ lại các phần đã dựng sẵn lúc tải trang.
 try{if(L.hcm&&typeof buildHCM==='function')buildHCM();}catch(e){console.warn(e);}
 try{if((L['trieu-dai']||L['su-kien'])&&typeof timelineRender==='function')timelineRender();}catch(e){console.warn(e);}
}
function apMenu(cfg){
 if(!cfg||!Array.isArray(cfg.muc))return;
 const nhom={};
 cfg.muc.forEach((m,i)=>{for(const sel of MENU[m.id]||[]){
  const el=sel.startsWith('[')?document.querySelector('.nav'+sel)||document.querySelector(sel):document.getElementById(sel);
  if(!el)continue;
  if(m.nhan){const sp=[...el.querySelectorAll(':scope > span')].find(s=>!s.classList.contains('nav-icon'));
   if(sp){const ch=sp.querySelector('.v21-chevron');sp.textContent=m.nhan+(ch?' ':'');if(ch)sp.appendChild(ch);}
   else el.setAttribute('aria-label',m.nhan);
   el.title=m.nhan;}
  el.style.display=m.an?'none':'';
  el.style.order=String(i);
  const cha=el.parentElement;if(cha){(nhom[cha.dataset.hlsNhom||(cha.dataset.hlsNhom=Math.random().toString(36).slice(2))]=cha);}
 }});
 // Sắp thứ tự: di chuyển nút trong cùng khung theo thứ tự cấu hình (giữ nguyên các phần tử khác).
 for(const cha of Object.values(nhom)){
  const nut=[...cha.children].filter(c=>c.style.order!=='');
  const theo=nut.slice().sort((a,b)=>+a.style.order-+b.style.order);
  const moc=nut.length?nut[0]:null;if(!moc)continue;
  const truoc=moc.previousSibling;let sau=truoc?truoc.nextSibling:cha.firstChild;
  for(const n of theo){cha.insertBefore(n,sau);sau=n.nextSibling;}
  // Khung chọn lớp SGK luôn theo ngay sau nút SGK.
  const lop=document.getElementById('v21Grades'),sgk=document.getElementById('navSchool');
  if(lop&&sgk&&lop.parentElement===cha)cha.insertBefore(lop,sgk.nextSibling);
 }
}

/* ---------- Trợ lý Học Lịch Sử: bật/tắt, tên, biểu tượng, lời chào (CMS → Trợ lý AI) ---------- */
function apTroLy(c){
 if(!c)return;
 let css='';
 if(c.bat===false)css+='#aiOpen,#historyAI{display:none!important}';
 if(c.bieu_tuong&&/^(\/static\/|https:\/\/)[^"'()\s]+$/.test(c.bieu_tuong))
  css+='html body #aiOpen .ai-mascot,html body #historyAI .ai-header-mascot,html body .ai-mascot{animation:none!important;background-image:url("'+c.bieu_tuong+'")!important;background-size:contain!important;background-position:center!important;background-repeat:no-repeat!important}';
 if(css){const st=document.createElement('style');st.id='hlsTroLy';st.textContent=css;document.head.appendChild(st);}
 if(c.ten){const t=document.querySelector('#aiOpen .ai-open-text');if(t)t.textContent=c.ten;}
 if(c.loi_chao){const p=document.querySelector('#aiMessages .ai-bubble p');if(p)p.textContent=c.loi_chao;}
}

/* ---------- Câu trích dẫn cột trái + khung “Học Lịch Sử trên điện thoại” (CMS → Menu & trang chủ) ---------- */
function apTrangChu(c){
 // V6.7: nhớ cài đặt lên máy để lần tải sau ẩn/hiện ngay từ đầu (đầu trang đọc 'hls_trang_chu'), không nháy.
 const goc=document.documentElement;
 goc.classList.toggle('hls-an-quote',!!c&&c.quote_bat===false);
 goc.classList.toggle('hls-an-app',!!c&&c.app_bat===false);
 try{localStorage.setItem('hls_trang_chu',JSON.stringify({quote_bat:!(c&&c.quote_bat===false),app_bat:!(c&&c.app_bat===false)}));}catch(_){}
 if(!c)return;
 const q=document.querySelector('.sidebar-foot .aside-note');
 if(q){if(c.quote_bat===false)q.style.display='none';else if(c.quote)q.textContent=c.quote;}
 const a=document.querySelector('.v25-app-banner');
 if(a){if(c.app_bat===false)a.style.display='none';
  else{if(c.app_tieu_de){const t=a.querySelector('.v25-app-copy strong');if(t)t.textContent=c.app_tieu_de;}
   if(c.app_mo_ta){const t=a.querySelector('.v25-app-copy span');if(t)t.textContent=c.app_mo_ta;}}}
}

/* Mạng xã hội: chỉ hiển thị liên kết được quản trị cấu hình, không nhúng tracker bên thứ ba. */
const MXH=[
 ['fanpage','Fanpage',['facebook.com','www.facebook.com','m.facebook.com','fb.com','www.fb.com'],'<path d="M14 21v-8h2.7l.4-3H14V8.2c0-.9.3-1.5 1.6-1.5h1.6V4a21 21 0 0 0-2.4-.1C12.4 3.9 11 5.4 11 8v2H8v3h3v8z" fill="currentColor"/>'],
 ['group','Group',['facebook.com','www.facebook.com','m.facebook.com','fb.com','www.fb.com'],'<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="7" r="3"/><path d="M6 20v-1a6 6 0 0 1 12 0v1M3 19v-1a4 4 0 0 1 3-4m15 5v-1a4 4 0 0 0-3-4"/><path d="M6 10a2.5 2.5 0 1 1 0-5m12 5a2.5 2.5 0 1 0 0-5"/></g>'],
 ['tiktok','TikTok',['tiktok.com','www.tiktok.com','m.tiktok.com','vm.tiktok.com','vt.tiktok.com'],'<path d="M14 3h3c.4 2.4 1.9 3.9 4 4v3a8 8 0 0 1-4-1.3V16a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3z" fill="currentColor"/>'],
 ['youtube','YouTube',['youtube.com','www.youtube.com','m.youtube.com','youtu.be'],'<rect x="2" y="5" width="20" height="14" rx="4" fill="#c52222"/><path d="m10 9 5 3-5 3z" fill="#fff"/>']
];
function urlMangXaHoi(v,hosts){
 if(typeof v!=='string'||v.length>1000||/[\s\\<>"\u0000-\u001f]/.test(v))return null;
 const m=/^https:\/\/([a-z0-9.-]+)(?::443)?(\/[^?#]*)(?:[?#].*)?$/i.exec(v);
 return m&&hosts.includes(m[1].toLowerCase())&&m[2].replace(/\//g,'')?v:null;
}
function apMangXaHoi(cfg){
 document.querySelectorAll('.hls-mxh').forEach(n=>n.remove());
 const tools=document.querySelector('.v24-toptools'),mobile=document.querySelector('.mobile-sections');
 if(!tools||!cfg)return;
 const ds=MXH.map(([k,ten,hosts,svg])=>({k,ten,svg,url:urlMangXaHoi(cfg[k],hosts)})).filter(x=>x.url);
 if(!ds.length)return;
 if(!document.getElementById('hls-mxh-css')){
  const st=document.createElement('style');st.id='hls-mxh-css';
  st.textContent='.hls-mxh{display:flex;align-items:center;gap:4px;flex:0 0 auto}.hls-mxh a{color:inherit;display:inline-flex;align-items:center;justify-content:center;gap:3px;min-width:34px;min-height:36px;padding:4px 6px;border:1px solid currentColor;border-color:color-mix(in srgb,currentColor 24%,transparent);border-radius:7px;text-decoration:none;font-size:11px;font-weight:600;line-height:1.2;white-space:nowrap}.hls-mxh a:hover{background:color-mix(in srgb,currentColor 10%,transparent)}.hls-mxh a:focus-visible{outline:2px solid currentColor;outline-offset:2px}.hls-mxh svg{width:20px;height:20px;flex:none}.hls-mxh-mobile{display:none}.hls-mxh .hls-mxh-label{font-size:11px;font-weight:600}@media(max-width:1250px){.hls-mxh-desktop .hls-mxh-label{display:none}}@media(max-width:760px){.hls-mxh-desktop{display:none}.hls-mxh-mobile{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin:6px 8px 10px}.hls-mxh-mobile a{min-height:44px;padding:5px 8px}}';
  document.head.appendChild(st);
 }
 const tao=loai=>{
  const nav=document.createElement('nav');nav.className='hls-mxh hls-mxh-'+loai;nav.setAttribute('aria-label','Kết nối Học Lịch Sử trên mạng xã hội');
  for(const {k,ten,svg,url} of ds){
   const a=document.createElement('a');a.className='hls-mxh-'+k;a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.title=ten+' Học Lịch Sử (mở tab mới)';a.setAttribute('aria-label',a.title);
   // SVG và nhãn lấy từ hằng số; URL đặt bằng thuộc tính DOM đã kiểm tra.
   a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+svg+'</svg><span class="hls-mxh-label">'+ten+'</span>';
   nav.appendChild(a);
  }
  return nav;
 };
 tools.prepend(tao('desktop'));
 if(mobile)mobile.after(tao('mobile'));
}

/* ---------- Nút “✎ Sửa” cho người biên tập ---------- */
const LOAI_CMS={'nhan-vat':'nhan-vat','trieu-dai':'trieu-dai','su-kien':'su-kien','hcm':'hcm','bai-hoc':'bai-sgk'};
function nutSua(){
 if(!/(?:^|;\s*)hls_bt=1/.test(document.cookie))return;
 fetch('/api/v6/toi',{credentials:'same-origin',cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{
  if(!j||!j.tai_khoan||!['quan-tri','bien-tap'].includes(j.tai_khoan.vai_tro))return;
  const st=document.createElement('style');
  st.textContent='.hls-nut-sua{margin-left:8px}.hls-thanh-bt{position:fixed;left:12px;bottom:12px;z-index:9999;background:#1f2930;color:#f6f0e4;border:1px solid #d6ac5c;border-radius:999px;padding:6px 14px;font:13px "Be Vietnam Pro",system-ui;text-decoration:none}';
  document.head.appendChild(st);
  const a=document.createElement('a');a.className='hls-thanh-bt';a.href='/admin';a.textContent='✎ Quản trị · '+j.tai_khoan.ten;document.body.appendChild(a);
  const gan=()=>{
   const row=document.querySelector('#overlay.show .v31-share-row');if(!row)return;
   let b=row.querySelector('.hls-nut-sua');
   const H=window.HLS_DUONG_DAN;if(!H)return;
   const p=decodeURIComponent(location.pathname).slice((window.HLS_GOC||'/').length);
   const m=H.bang().theoDuong[p.endsWith('/')?p:p+'/'];
   const loai=m&&LOAI_CMS[m.loai];
   if(!loai){if(b)b.remove();return;}
   const ma=loai==='bai-sgk'?m.bai:m.ma;
   if(!b){b=document.createElement('a');b.className='v24-share-button hls-nut-sua';b.textContent='✎ Sửa';row.appendChild(b);}
   b.href='/admin#sua/'+loai+'/'+encodeURIComponent(ma);b.target='_blank';
  };
  const ov=document.getElementById('overlay');
  if(ov)new MutationObserver(()=>setTimeout(gan,50)).observe(ov,{attributes:true,attributeFilter:['class'],childList:true,subtree:false});
  window.addEventListener('popstate',()=>setTimeout(gan,80));
  const ps=history.pushState;history.pushState=function(){const r=ps.apply(this,arguments);setTimeout(gan,80);return r;};
 }).catch(()=>{});
}

/* ---------- Bài viết định dạng (CMS: Triều đại → Bài chuyên đề, Nhân vật → Tiểu sử) trong cửa sổ hồ sơ ---------- */
function moiPhan(h){const d=document.createElement('div');d.className='hls-bai';d.innerHTML=h;return d;}
function apBaiHoSo(){
 const body=document.getElementById('modalbody');if(!body)return;
 const id=typeof active!=='undefined'?active:null;if(!id)return;
 const kieu=typeof modalType==='function'?modalType():'';
 const vaNV=(BAN_VA['nhan-vat']||{})[id],vaTD=(BAN_VA['trieu-dai']||{})[id];
 if(kieu==='dynasty'&&vaTD&&vaTD.bai){
  if(body.querySelector('.hls-bai[data-hls-bo="'+CSS.escape(id)+'"]'))return;
  let st=[...body.querySelectorAll('.v34-study')].find(x=>!x.querySelector('.v34-person-head'));
  if(!st){st=document.createElement('section');st.className='v34-study';
   st.innerHTML='<div class="v34-overline">CHUYÊN ĐỀ SỬ LIỆU</div><h2></h2>';st.querySelector('h2').textContent=vaTD.name||(details[id]&&details[id].name)||'';
   body.insertBefore(st,body.firstChild);}
  st.querySelectorAll(':scope > p:not(.v34-source)').forEach(p=>p.remove());
  const bai=moiPhan(vaTD.bai);bai.dataset.hlsBo=id;
  st.insertBefore(bai,st.querySelector(':scope > .v34-people-wrap, :scope > .v34-source'));
  trangTri(bai,id);return;
 }
 if(kieu!=='dynasty'&&vaNV){
  const st=[...body.querySelectorAll('.v34-study')].find(x=>x.querySelector('.v34-person-head'));
  if(st){
   const h=st.querySelector('.v34-person-head h2');if(vaNV.name&&h&&h.textContent!==vaNV.name)h.textContent=vaNV.name;
   const r=st.querySelector('.v34-person-head span');if(vaNV.role&&r&&r.textContent!==vaNV.role)r.textContent=vaNV.role;
  }
  if(vaNV.bai){
   if(body.querySelector('.hls-bai[data-hls-bo="'+CSS.escape(id)+'"]'))return;
   const tieuSu=body.querySelector('#v24-bio');
   const bai=moiPhan(vaNV.bai);bai.dataset.hlsBo=id;
   if(tieuSu){tieuSu.querySelectorAll(':scope > p').forEach(p=>p.remove());tieuSu.appendChild(bai);
    if(st)st.querySelectorAll(':scope > p:not(.v34-source)').forEach(p=>p.remove());}   // bài đầy đủ ở mục Tiểu sử, bỏ đoạn trùng
   else if(st)st.insertBefore(bai,st.querySelector(':scope > .v34-source'));
   else body.insertBefore(bai,body.firstChild);
   trangTri(bai,id);
  }else if(vaNV.bioParagraphs&&st&&!st.dataset.hlsDaSua){   // bản sửa cũ (chữ thường)
   st.dataset.hlsDaSua='1';
   st.querySelectorAll(':scope > p:not(.v34-source)').forEach(p=>p.remove());
   const nguon=st.querySelector('.v34-source');
   vaNV.bioParagraphs.slice(0,5).forEach(t=>{const p=document.createElement('p');p.textContent=t;st.insertBefore(p,nguon);});
  }
 }
}
function theoDoiHoSo(){
 const body=document.getElementById('modalbody');if(!body)return;
 let hen=0;
 const chay=()=>{hen=0;try{apBaiHoSo();}catch(e){console.warn('HLS bài viết',e);}
  // Bài viết HCM và mọi khối .hls-bai khác chưa trang trí
  body.querySelectorAll('.hls-bai:not([data-hls-tt])').forEach(b=>{
   trangTri(b,b.dataset.hlsBo||'');
   [b.previousElementSibling,b.nextElementSibling].forEach(p=>{if(p&&p.tagName==='P'&&!p.textContent.trim()&&!p.children.length)p.remove();});});};
 new MutationObserver(()=>{if(!hen)hen=requestAnimationFrame(chay);}).observe(body,{childList:true,subtree:true});
}

/* ---------- Ghi chú + tự liên kết từ khóa (cùng quy tắc với vs_trang_tri.py của trang bài viết) ---------- */
let TU_KHOA=null;
function bienThe(ten){
 ten=String(ten||'').replace(/\s*\([^)]*\)/g,'').trim();
 const phan=ten.split(/\s+[–—-]\s+/).map(x=>x.trim());
 // V6.6: "Thánh Tông – Trần Hoảng" → "Trần Thánh Tông" thay cho "Thánh Tông" trơn: miếu hiệu trơn
 // (Thái Tông, Thánh Tông, Nhân Tông…) lặp lại ở nhiều triều nên dễ nối nhầm người.
 if(phan.length===2&&/\s/.test(phan[1])&&/^\S+\s+(Tông|Tổ)$/u.test(phan[0]))phan[0]=phan[1].split(/\s+/)[0]+' '+phan[0];
 // Phần tách ra chỉ dùng khi mọi chữ đều viết hoa như tên riêng (bỏ "Bắc triều", "Tiết độ sứ", "thời Hùng Vương"…).
 const ra=[ten,...phan.filter(x=>x.split(/\s+/).every(c=>/^\p{Lu}/u.test(c)))];
 return ra.filter((x,i)=>x.length>=5&&/\s/.test(x)&&ra.indexOf(x)===i);
}
function bangTuKhoa(){
 if(TU_KHOA)return TU_KHOA;
 const H=window.HLS_DUONG_DAN;let theoMa={};try{theoMa=H?H.bang().theoMa:{};}catch(_){}
 const bang=new Map(),cho=new Map(),tenDu=new Map();
 // V6.6: tên rút gọn trùng nhau giữa nhiều mục (vd. "Thánh Tông" của nhà Lý, Trần, Lê) thì không tự liên kết,
 // trừ khi đó là tên đầy đủ của một mục; tránh nối nhầm sang người khác.
 const them=(ma,ten)=>{if(!theoMa[ma])return;bienThe(ten).forEach((t,i)=>{if(!cho.has(t))cho.set(t,new Set());cho.get(t).add(ma);if(i===0&&!tenDu.has(t))tenDu.set(t,ma);});};
 if(typeof persons!=='undefined')for(const [ma,p] of Object.entries(persons))them(ma,p&&p.name);
 if(typeof details!=='undefined')for(const [ma,d] of Object.entries(details))them(ma,d&&d.name);
 if(typeof battles!=='undefined')for(const [ma,b] of Object.entries(battles))them(ma,b&&b.name);
 for(const [t,ds] of cho){if(ds.size===1)bang.set(t,[...ds][0]);else if(tenDu.has(t))bang.set(t,tenDu.get(t));}
 const ten=[...bang.keys()].sort((a,b)=>b.length-a.length).map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
 TU_KHOA={bang,theoMa,re:ten.length?new RegExp('(?<![\\p{L}\\p{N}])('+ten.join('|')+')(?![\\p{L}\\p{N}])','u'):null};
 return TU_KHOA;
}
function trangTri(el,boMa){
 if(!el||el.dataset.hlsTt)return;el.dataset.hlsTt='1';
 el.querySelectorAll('p').forEach(p=>{if(!p.textContent.trim()&&!p.querySelector('img'))p.remove();});   // đoạn trống sau ảnh
 // 1) Ghi chú → số [n] + danh sách cuối bài
 const gc=[...el.querySelectorAll('span.ghi-chu[title]')];
 if(gc.length){
  const ds=document.createElement('div');ds.className='hls-gc-ds';ds.innerHTML='<h4>Ghi chú</h4><ol></ol>';
  gc.forEach((s,i)=>{const n=i+1,nd=s.getAttribute('title');
   const sup=document.createElement('sup');sup.className='hls-gc-so';
   const a=document.createElement('a');a.href='#';a.textContent=n;a.title=nd;sup.appendChild(a);s.after(sup);
   const li=document.createElement('li');li.textContent=nd+' ';const ve=document.createElement('a');ve.href='#';ve.textContent='↩';ve.setAttribute('aria-label','Quay lại');li.appendChild(ve);
   ds.querySelector('ol').appendChild(li);
   a.onclick=e=>{e.preventDefault();li.scrollIntoView({behavior:'smooth',block:'center'});li.classList.add('dang');setTimeout(()=>li.classList.remove('dang'),1600);};
   ve.onclick=e=>{e.preventDefault();sup.scrollIntoView({behavior:'smooth',block:'center'});};});
  el.appendChild(ds);
 }
 // 2) Tự liên kết lần xuất hiện đầu tiên của tên nhân vật / triều đại / sự kiện
 const T=bangTuKhoa();if(!T.re)return;
 const da=new Set(boMa?[boMa]:[]);if(/^hcm:/.test(boMa||''))da.add('hochiminh');
 el.querySelectorAll('a[data-ma]').forEach(a=>da.add(a.dataset.ma));
 const di=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const c=n.parentElement;if(c.closest('a,h1,h2,h3,h4,sup,code,pre,figcaption,.hls-gc-ds'))return NodeFilter.FILTER_REJECT;
  const k=c.closest('p,li');return k&&/^\s*Nguồn\s*:/i.test(k.textContent)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}});
 const nut=[];while(di.nextNode())nut.push(di.currentNode);
 const goc=window.HLS_GOC||'/';
 for(let n of nut){
  let m;
  while(n&&(m=T.re.exec(n.data))){
   const ma=T.bang.get(m[1]);
   if(!ma||da.has(ma)){   // đã nối hoặc chính mục này: bỏ qua lần khớp này, tìm tiếp phía sau
    const sau=n.splitText(m.index+m[0].length);n=sau;continue;}
   da.add(ma);
   const giua=n.splitText(m.index),sau=giua.splitText(m[0].length);
   const a=document.createElement('a');a.className='hls-lk';a.dataset.ma=ma;a.href=goc+T.theoMa[ma];a.textContent=giua.data;
   a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||typeof openItem!=='function')return;e.preventDefault();openItem(ma);};
   giua.replaceWith(a);n=sau;
  }
 }
}
window.HLS_NOI_DUNG={trangTri,bangTuKhoa};

/* Dữ liệu chuyên đề v34 (bài triều đại, đoạn hồ sơ nhân vật) nằm trong khối script đóng → đọc lại cho CMS. */
function layChuyenDe(){
 try{const el=document.getElementById('v34-studies');let t=el.textContent;
  if(!t.trim()&&el.src){const x=new XMLHttpRequest();x.open('GET',el.src,false);x.send();t=x.responseText;}   // V6.9: mã đã tách ra tệp riêng
  const i=t.indexOf('const S=');if(i<0)return null;
  const m=/;\s*const esc=/.exec(t.slice(i));const S=JSON.parse(t.slice(i+8,m?i+m.index:undefined).trim().replace(/;$/,''));
  return {topics:S.topics||{},figures:Object.fromEntries(Object.entries(S.figures||{}).map(([k,f])=>[k,{paragraphs:f.paragraphs||[]}])),aliases:S.aliases||{}};}
 catch(e){console.warn('HLS chuyên đề',e);return null;}
}

let xong;
window.HLS_CMS_SAN=new Promise(r=>xong=r);
// V6.7: câu trích dẫn + khung ứng dụng ẩn (lớp hls-cho-cms, đặt ở đầu trang) cho tới khi biết cài đặt CMS.
function hienTrangChu(){document.documentElement.classList.remove('hls-cho-cms');}
function batDau(){
 if(!WEB||GOC_DU_LIEU){xong();hienTrangChu();return;}
 const hen=setTimeout(xong,2500);
 fetch('/api/v6/noi-dung',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{
  if(j&&j.noi_dung){BAN_VA=j.noi_dung;try{apDung(BAN_VA);theoDoiHoSo();}catch(e){console.warn('HLS CMS',e);}}
 }).catch(()=>{}).finally(()=>{clearTimeout(hen);xong();hienTrangChu();});
 nutSua();
}
window.HLS_CMS={apDung,apMenu,banVa:()=>BAN_VA};
// CMS (/admin) đọc dữ liệu gốc qua khung ẩn: các biến const/let của trang không nằm trên window nên đưa ra qua hàm này.
window.HLS_LAY_GOC=()=>({persons:typeof persons!=='undefined'?persons:null,details:typeof details!=='undefined'?details:null,
 battles:typeof battles!=='undefined'?battles:{},hcmEvents:typeof hcmEvents!=='undefined'?hcmEvents:null,
 su_kien:(window.VS59_DATA&&window.VS59_DATA.su_kien)||[],sgk:window.VS58_SGK?window.VS58_SGK.lop:null,chuyen_de:layChuyenDe()});
if(document.readyState==='complete')batDau();else window.addEventListener('load',batDau);
})();
