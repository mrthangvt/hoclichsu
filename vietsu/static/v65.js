/* Học Lịch Sử V6.5 — menu "Bảo tàng quân sự" (theo yêu cầu chủ dự án, 29/11/2026).
   Thêm một mục menu ngay sau "Không gian lịch sử" (thanh bên + menu dưới điện thoại), giữ nguyên các mục khác.
   Trang mục: khung 3D bảo tàng (khong-gian/bao-tang-quan-su/, nhân vật đi bộ tham quan, có nhạc nền)
   + danh mục hiện vật theo khu, đọc từ khong-gian/bao-tang-quan-su/data/hien-vat.json.
   Bấm thẻ hiện vật: khung 3D đưa nhân vật tới hiện vật đó (postMessage {btqs:'chon', ma}). */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const DUONG='khong-gian/bao-tang-quan-su/';
const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9.5 12 4l9 5.5"/><path d="M4.5 10v8M9 10v8M15 10v8M19.5 10v8"/><path d="M3 20.5h18M3.5 9.5h17"/></svg>';
const SECTIONS=['mainHistory','hcmHistory','schoolHistory','spacesHistory','charactersHistory','vs52ExamView'];
let view=null,dataP=null,frameReady=false;
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=p=>new URL(p,document.baseURI).href;

function makeButton(src,id,nhan){
 // dựng nút theo đúng khuôn nút đã hoàn thiện của menu (biểu tượng .nav-icon + nhãn), không chép nút gốc
 // vì các mô-đun khác vẽ lại biểu tượng theo id sau khi trang tải.
 const b=document.createElement('button');b.type='button';
 b.className=String(src.className||'').replace(/\b(active|v21-nav)\b/g,'').trim();
 b.id=id;b.setAttribute('data-vs-museum','1');b.setAttribute('aria-label','Bảo tàng quân sự');b.title='Bảo tàng quân sự';
 b.innerHTML='<span class="nav-icon" aria-hidden="true">'+ICON+'</span><span>'+nhan+'</span>';
 b.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();open();},true);
 return b;
}
function addButtons(){
 const nav=$('navSpaces');if(nav&&!$('navMuseum'))nav.insertAdjacentElement('afterend',makeButton(nav,'navMuseum','Bảo tàng quân sự'));
 const mob=$('mobileSpaces');if(mob&&!$('mobileMuseum'))mob.insertAdjacentElement('afterend',makeButton(mob,'mobileMuseum','Bảo tàng'));
 return !!(nav||mob);
}
function markNav(on){
 document.querySelectorAll('[data-vs-museum]').forEach(el=>{el.classList.toggle('active',on);if(on)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
 if(on)document.querySelectorAll('.nav,.mobile-sections button').forEach(el=>{if(!el.hasAttribute('data-vs-museum')){el.classList.remove('active');el.removeAttribute('aria-current');}});
}
function prepare(){
 if(view)return;
 const host=$('spacesHistory')||$('schoolHistory');if(!host)return;
 view=document.createElement('section');view.id='vs65Museum';view.hidden=true;
 view.innerHTML='<div class="vs65-head"><div class="eyebrow">KHÔNG GIAN LỊCH SỬ · BẢO TÀNG 3D</div><h1>BẢO TÀNG QUÂN SỰ</h1>'
  +'<p>Hóa thân thành một người dân đi bộ tham quan khí tài quân sự các thời kỳ: xe tăng, pháo binh, xe vận tải, máy bay, trực thăng, tàu thuyền chiến (có lái thử, bay thử, thủy chiến). Mỗi hiện vật có thẻ giới thiệu và các chiến dịch đã sử dụng, kèm đường vào sa bàn 3D.</p></div>'
  +'<div class="vs65-shell" id="vs65Shell"><iframe id="vs65Frame" title="Bảo tàng Quân sự 3D" allow="fullscreen; autoplay"></iframe></div>'
  +'<div class="vs65-bar"><p class="vs65-note">Mô hình tái dựng mô phỏng, đang hoàn thiện; thông tin cần đối chiếu tư liệu. Máy tính: W A S D hoặc phím mũi tên để đi, kéo chuột để nhìn quanh. Điện thoại: cần gạt bên trái.</p>'
  +'<div class="vs65-tools"><button type="button" id="vs65Full">⛶ Toàn màn hình</button><a id="vs65Open" target="_blank" rel="noopener">↗ Mở trang riêng</a></div></div>'
  +'<div class="vs65-catalog" id="vs65Catalog"><div class="vs65-loading">Đang tải danh mục hiện vật…</div></div>';
 host.insertAdjacentElement('afterend',view);
 $('vs65Open').href=url(DUONG);
 $('vs65Full').onclick=()=>{const s=$('vs65Shell');(s.requestFullscreen||s.webkitRequestFullscreen||function(){}).call(s);};
 $('vs65Frame').addEventListener('load',()=>{frameReady=true;});
}
function loadFrame(){const f=$('vs65Frame');if(f&&!f.getAttribute('src')){frameReady=false;f.src=url(DUONG+'?nhung=1');}}
function catalog(){
 if(dataP)return dataP;
 dataP=fetch(url(DUONG+'data/hien-vat.json?v='+PB)).then(r=>r.json()).then(d=>{
  const box=$('vs65Catalog');let html='';
  for(const k of d.khu){
   html+='<div class="vs65-zone"><h2><span>Khu '+k.so+'</span> '+esc(k.ten)+'</h2><p>'+esc(k.mo_ta)+'</p>';
   if(k.sap_mo){html+='<div class="vs65-soon">Sắp mở cửa — khu trưng bày đang được chuẩn bị.</div></div>';continue;}
   html+='<div class="vs65-grid">';
   for(const h of d.hien_vat.filter(x=>x.khu===k.id)){
    const ta=/nhân dân|giải phóng|Tây Sơn|Đại Việt|nhà Nguyễn/i.test(h.phe);
    const cds=(h.chien_dich||[]).map(id=>d.chien_dich[id]).filter(Boolean).map(c=>'<span>'+esc(c.ten)+'</span>').join('');
    html+='<button type="button" class="vs65-card" data-ma="'+esc(h.ma)+'"><span class="vs65-anh" aria-hidden="true"><span style="background-image:url(\''+anh(h.ma,'')+'\')"></span></span><b>'+esc(h.ten)+'</b><i class="'+(ta?'ta':'ho')+'">'+esc(h.phe)+'</i><small>'+esc(h.loai)+' · '+esc(h.nguon_goc)+'</small><div class="vs65-cd">'+cds+'</div><em>Đến xem trong bảo tàng 3D ›</em></button>';
   }
   html+='</div></div>';
  }
  box.innerHTML=html;
  box.querySelectorAll('.vs65-card').forEach(b=>b.onclick=()=>goTo(b.dataset.ma));
  ganXoay(box);
 }).catch(()=>{$('vs65Catalog').innerHTML='<div class="vs65-loading">Chưa tải được danh mục hiện vật.</div>';dataP=null;});
 return dataP;
}
// 01/12/2026: ảnh đại diện khí tài (img/xoay/<ma>.webp, dựng bằng tools/sa_ban/bao_tang_quan_su/anh_xoay).
// Ảnh tĩnh tải ngay; dải 24 khung xoay 360° (<ma>-360.webp, ~40–110 KB) chỉ tải khi rê chuột vào thẻ (máy tính)
// hoặc khi thẻ hiện trên màn hình (điện thoại, iPad). Người dùng bật "giảm chuyển động" thì đứng yên.
const PB='2.0';
const anh=(ma,duoi)=>url(DUONG+'img/xoay/'+ma+duoi+'.webp?v='+PB);
function batXoay(a){
 const ma=a.closest('.vs65-card').dataset.ma,u=anh(ma,'-360');a._chay=true;
 const bat=()=>{if(!a._chay)return;a.firstChild.style.backgroundImage="url('"+u+"')";a.classList.add('xoay');};
 if(a._co)return bat();
 const im=new Image();im.onload=()=>{a._co=true;bat();};im.src=u;
}
function dungXoay(a){
 a._chay=false;if(!a.classList.contains('xoay'))return;
 a.classList.remove('xoay');a.firstChild.style.backgroundImage="url('"+anh(a.closest('.vs65-card').dataset.ma,'')+"')";
}
function ganXoay(box){
 const ds=[...box.querySelectorAll('.vs65-anh')];
 if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 if(window.matchMedia&&matchMedia('(hover: hover) and (pointer: fine)').matches){
  ds.forEach(a=>{const c=a.closest('.vs65-card');c.addEventListener('mouseenter',()=>batXoay(a));c.addEventListener('mouseleave',()=>dungXoay(a));
   c.addEventListener('focus',()=>batXoay(a));c.addEventListener('blur',()=>dungXoay(a));});
 }else if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?batXoay(e.target):dungXoay(e.target)),{threshold:.6});
  ds.forEach(a=>io.observe(a));
 }
}
function goTo(ma){
 const f=$('vs65Frame');if(!f)return;loadFrame();
 $('vs65Shell').scrollIntoView({behavior:'smooth',block:'start'});
 const send=()=>{try{f.contentWindow.postMessage({btqs:'chon',ma},location.origin==='null'?'*':location.origin);}catch(_){}};
 if(frameReady)send();else f.addEventListener('load',send,{once:true});
}
function open(){
 prepare();if(!view)return;
 for(const id of SECTIONS){const e=$(id);if(e)e.hidden=true;}
 view.hidden=false;markNav(true);
 const crumb=document.querySelector('.crumb');if(crumb)crumb.innerHTML='HỌC LỊCH SỬ <b>/</b> Bảo tàng quân sự';
 loadFrame();catalog();
 window.scrollTo({top:0,behavior:'smooth'});
 try{window.dispatchEvent(new CustomEvent('hls:bao-tang'));}catch(_){}
}
function hide(){if(view&&!view.hidden){view.hidden=true;markNav(false);}}
function wrap(){
 for(const name of ['showSection','showSchool','showSpaces','showCharacters']){
  const original=window[name];if(typeof original!=='function'||original.__vs65)continue;
  const w=function(){hide();return original.apply(this,arguments);};w.__vs65=true;window[name]=w;
 }
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-vs-exam-new]'))hide();},true);
}
function init(){
 prepare();
 if(!addButtons()){const mo=new MutationObserver(()=>{if(addButtons())mo.disconnect();});mo.observe(document.body,{childList:true,subtree:true});}
 // menu có thể được vẽ lại (CMS đổi tên/thứ tự): gắn lại nút nếu mất
 new MutationObserver(()=>{if(!$('navMuseum')||!$('mobileMuseum'))addButtons();}).observe(document.body,{childList:true,subtree:true});
 wrap();
 window.hlsMoBaoTang=open;
 // V1.8: nút "⏻ Thoát" trong bảo tàng 3D → đóng khung bảo tàng (dừng hẳn), về trang chính
 window.addEventListener('message',e=>{
  const f=$('vs65Frame');if(!f||e.source!==f.contentWindow||!e.data||e.data.btqs!=='thoat')return;
  try{if(document.fullscreenElement)document.exitFullscreen();}catch(_){}
  setTimeout(()=>{f.removeAttribute('src');try{f.contentWindow.location.replace('about:blank');}catch(_){}frameReady=false;
   if(typeof window.showSection==='function')window.showSection('main');else hide();},900);
 });
 // 01/12/2026: hộp ⏻ Thoát dùng chung (khong-gian/chung/thoat.js) gọi hàm này khi bảo tàng nằm trong khung:
 // đóng khung (dừng hẳn 3D, âm thanh) rồi mở đúng mục người xem chọn, không tải lại trang.
 window.HLS_DONG_KHUNG=(dich,w)=>{
  const f=$('vs65Frame');if(!f||w!==f.contentWindow)return false;
  try{if(document.fullscreenElement)document.exitFullscreen();}catch(_){}
  setTimeout(()=>{f.removeAttribute('src');try{f.contentWindow.location.replace('about:blank');}catch(_){}frameReady=false;
   if(dich==='khong-gian'&&typeof window.showSpaces==='function')window.showSpaces();
   else if(typeof window.showSection==='function')window.showSection('main');else hide();
   window.scrollTo({top:0,behavior:'smooth'});},60);
  return true;
 };
 if(window.hlsMoBaoTangCho){window.hlsMoBaoTangCho=false;open();}
 document.documentElement.dataset.vietsuRelease='6.5';
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
