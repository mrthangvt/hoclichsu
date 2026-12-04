/* Học Lịch Sử V8.5 — menu "Bài viết sử" + menu điện thoại gọn (theo yêu cầu chủ dự án, 04/12/2026).
   1) Mục menu "Bài viết sử" ngay sau "Bảo tàng quân sự" (thanh bên + menu dưới điện thoại), đường dẫn /bai-viet-su/.
      Trang mục chứa các bài viết CMS (/admin › Bài viết) nằm ngoài dòng thời gian và hồ sơ nhân vật,
      chia tab theo chuyên mục đã tạo trong CMS. Dữ liệu: GET /api/v6/bai-viet-su (vs_baiviet.py). Nền trống đồng chung (v67.css).
      Ba phương án bố trí để chủ dự án chọn: A "Tạp chí" (bài nổi bật + lưới), B "Lưới thẻ", C "Dòng tin" (danh sách + cột bên).
      Xem thử phương án: thêm ?bo-cuc=a|b|c vào địa chỉ — hiện thanh chọn phương án (chỉ trong phiên đó).
   2) Điện thoại (≤ 560 px): thanh dưới giữ 5 mục chính (Dòng thời gian, Hồ Chí Minh, Nhân vật, Không gian, Bảo tàng)
      + nút "Thêm" mở ngăn kéo các mục còn lại (Bài viết sử, Bộ đề ôn Sử, Sách giáo khoa…). Đang ở một mục trong ngăn kéo
      thì nút "Thêm" đổi thành biểu tượng + tên mục đó. Mục bị ẩn trong CMS không hiện trong ngăn kéo. Các nút gốc vẫn nằm
      trong thanh (chỉ ẩn bằng CSS) nên mọi mô-đun cũ vẫn tìm và bấm được chúng. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const WEB=['http:','https:'].includes(location.protocol);
const API='/api/v6/bai-viet-su';
const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h9.5L19 7v13.5H6z"/><path d="M15.5 3.5V7H19"/><path d="M9 10.5h7M9 13.5h7M9 16.5h4.5"/></svg>';
const ICON_THEM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><circle cx="16.75" cy="16.75" r="3.3"/></svg>';
const SECTIONS=['mainHistory','hcmHistory','schoolHistory','spacesHistory','charactersHistory','vs52ExamView','vs65Museum'];
const MAC_DINH='a';   // phương án bố trí mặc định — đổi khi chủ dự án chọn
const PHUONG_AN={a:'A · Tạp chí',b:'B · Lưới thẻ',c:'C · Dòng tin'};
let view=null,duLieu=null,tab='tat-ca',boCuc=MAC_DINH;
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Phương án bố trí (xem thử) ---------- */
function docBoCuc(){
 let q=null;try{q=new URLSearchParams(location.search).get('bo-cuc');}catch(_){}
 if(q&&PHUONG_AN[q.toLowerCase()]){try{sessionStorage.setItem('vs85_bo_cuc',q.toLowerCase());}catch(_){}}
 let s=null;try{s=sessionStorage.getItem('vs85_bo_cuc');}catch(_){}
 return s&&PHUONG_AN[s]?{bc:s,xem:true}:{bc:MAC_DINH,xem:false};
}

/* ---------- Nút menu ---------- */
function makeButton(src,id,nhan){
 const b=document.createElement('button');b.type='button';
 b.className=String(src.className||'').replace(/\b(active|v21-nav)\b/g,'').trim();
 b.id=id;b.setAttribute('data-vs-articles','1');b.setAttribute('aria-label','Bài viết sử');b.title='Bài viết sử';
 b.innerHTML='<span class="nav-icon" aria-hidden="true">'+ICON+'</span><span>'+nhan+'</span>';
 b.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();open();},true);
 return b;
}
function addButtons(){
 const nav=$('navMuseum')||$('navSpaces');if(nav&&!$('navArticles'))nav.insertAdjacentElement('afterend',makeButton(nav,'navArticles','Bài viết sử'));
 const mob=$('mobileMuseum')||$('mobileSpaces');if(mob&&!$('mobileArticles'))mob.insertAdjacentElement('afterend',makeButton(mob,'mobileArticles','Bài viết'));
 return !!($('navArticles')||$('mobileArticles'));
}
function markNav(on){
 document.querySelectorAll('[data-vs-articles]').forEach(el=>{el.classList.toggle('active',on);if(on)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
 if(on)document.querySelectorAll('.nav,.mobile-sections button').forEach(el=>{if(!el.hasAttribute('data-vs-articles')){el.classList.remove('active');el.removeAttribute('aria-current');}});
 capNhatThem();
}

/* ---------- Trang mục ---------- */
function prepare(){
 if(view)return;
 const host=$('vs65Museum')||$('spacesHistory')||$('schoolHistory');if(!host)return;
 view=document.createElement('section');view.id='vs85Articles';view.hidden=true;
 view.innerHTML='<div class="vs85-head"><div class="eyebrow">HỌC LỊCH SỬ · CHUYÊN KHẢO · GÓC NHÌN</div><h1>Bài viết sử</h1>'
  +'<p>Những bài viết ngoài khuôn khổ dòng thời gian và hồ sơ nhân vật: chuyên khảo, góc nhìn, di tích – di sản, kinh nghiệm học sử và tin tức của Học Lịch Sử.</p></div>'
  +'<div class="vs85-chon" id="vs85Chon" hidden></div>'
  +'<div class="vs85-tabs" id="vs85Tabs" role="tablist" aria-label="Chuyên mục bài viết"></div>'
  +'<div class="vs85-ds" id="vs85Ds" aria-live="polite"><div class="vs85-cho">Đang tải bài viết…</div></div>';
 host.insertAdjacentElement('afterend',view);
}
function taiDuLieu(){
 if(duLieu)return duLieu;
 if(!WEB){duLieu=Promise.resolve(null);return duLieu;}
 duLieu=fetch(API,{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null).then(d=>{if(!d)duLieu=null;return d;});
 return duLieu;
}
function veChon(xem){
 const box=$('vs85Chon');if(!box)return;box.hidden=!xem;if(!xem)return;
 box.innerHTML='<span>Bản xem thử — chọn phương án bố trí:</span>'+Object.entries(PHUONG_AN).map(([k,t])=>
  '<button type="button" data-bc="'+k+'"'+(k===boCuc?' class="on" aria-pressed="true"':' aria-pressed="false"')+'>'+esc(t)+'</button>').join('');
 box.querySelectorAll('button').forEach(b=>b.onclick=()=>{boCuc=b.dataset.bc;try{sessionStorage.setItem('vs85_bo_cuc',boCuc);}catch(_){}veChon(true);veDs();});
}
function veTabs(d){
 const box=$('vs85Tabs');
 const cms=(d&&d.chuyen_muc)||[];
 const tong=(d&&d.bai||[]).length;
 const ds=[{duong_dan:'tat-ca',ten:'Tất cả',so_bai:tong}].concat(cms);
 if(!ds.some(c=>c.duong_dan===tab))tab='tat-ca';
 box.innerHTML=ds.map(c=>'<button type="button" role="tab" data-tab="'+esc(c.duong_dan)+'" aria-selected="'+(c.duong_dan===tab)+'"'
  +(c.duong_dan===tab?' class="on"':'')+'>'+esc(c.ten)+'<small>'+(+c.so_bai||0)+'</small></button>').join('');
 box.querySelectorAll('button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;veTabs(d);veDs();
  const on=box.querySelector('.on');if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});});
}
const lienKet=b=>location.origin+'/bai-viet/'+encodeURIComponent(b.duong_dan);
function tenCm(dd){const c=((duLieu&&duLieu.__d&&duLieu.__d.chuyen_muc)||[]).find(x=>x.duong_dan===dd);return c?c.ten:'';}
function anh(b,lon){
 const u=lon?(b.anh||b.anh_nho):(b.anh_nho||b.anh);
 return u?'<span class="vs85-anh"><img src="'+esc(u)+'" alt="" loading="lazy" decoding="async"></span>'
  :'<span class="vs85-anh vs85-anh-trong" aria-hidden="true"><span>'+ICON+'</span></span>';
}
function meta(b,dayDu){
 const cm=(b.chuyen_muc||[]).map(tenCm).filter(Boolean)[0];
 return '<span class="vs85-meta">'+(cm?'<b>'+esc(cm)+'</b>':'')+'<span>'+esc(b.ngay)+'</span><span>'+(+b.phut_doc||1)+' phút đọc</span>'
  +(dayDu&&b.tac_gia?'<span>'+esc(b.tac_gia)+'</span>':'')+'</span>';
}
const tom=(b,n)=>{const t=String(b.tom_tat||'');return t.length>n?t.slice(0,n).replace(/\s+\S*$/,'')+'…':t;};
function the(b,kieu){
 // kieu: noi (nổi bật), phu (bên cạnh nổi bật), thuong (ô trong lưới), dong (hàng danh sách), gon (hàng nhỏ cột bên)
 const lon=kieu==='noi';
 return '<a class="vs85-the vs85-'+kieu+'" href="'+esc(lienKet(b))+'">'+(kieu==='gon'?'':anh(b,lon))
  +'<span class="vs85-chu">'+(kieu==='gon'?'':meta(b,lon))+'<b class="vs85-td">'+esc(b.tieu_de)+'</b>'
  +(kieu==='gon'?'<span class="vs85-meta"><span>'+esc(b.ngay)+'</span></span>':'<span class="vs85-tom">'+esc(tom(b,lon?260:kieu==='dong'?200:140))+'</span>')
  +(lon?'<em>Đọc bài ›</em>':'')+'</span></a>';
}
function veDs(){
 const box=$('vs85Ds');if(!box)return;
 taiDuLieu().then(d=>{
  if(!d){
   box.innerHTML='<div class="vs85-trong"><span>'+ICON+'</span><p>'+(WEB?'Chưa tải được bài viết, vui lòng tải lại trang sau ít phút.'
    :'Bài viết sử cần kết nối máy chủ Học Lịch Sử.')+'</p><a href="https://hoclichsu.com/bai-viet-su/">Mở trên hoclichsu.com ›</a></div>';
   return;
  }
  duLieu.__d=d;
  if(!$('vs85Tabs').children.length)veTabs(d);
  const ds=(d.bai||[]).filter(b=>tab==='tat-ca'||(b.chuyen_muc||[]).includes(tab));
  box.className='vs85-ds vs85-bc-'+boCuc;
  if(!ds.length){
   box.innerHTML='<div class="vs85-trong"><span>'+ICON+'</span><p>Chuyên mục này chưa có bài viết. Bài mới sẽ xuất hiện ở đây ngay khi ban biên tập đăng.</p></div>';
   return;
  }
  if(boCuc==='a'){
   const [dau,...sau]=ds;const phu=sau.slice(0,2),con=sau.slice(2);
   box.innerHTML='<div class="vs85-a-tren">'+the(dau,'noi')+(phu.length?'<div class="vs85-a-phu">'+phu.map(b=>the(b,'phu')).join('')+'</div>':'')+'</div>'
    +(con.length?'<h2 class="vs85-nhom">Bài viết khác</h2><div class="vs85-luoi">'+con.map(b=>the(b,'thuong')).join('')+'</div>':'');
  }else if(boCuc==='b'){
   box.innerHTML='<div class="vs85-luoi">'+ds.map(b=>the(b,'thuong')).join('')+'</div>';
  }else{
   const cms=(d.chuyen_muc||[]).filter(c=>c.so_bai>0);
   box.innerHTML='<div class="vs85-c"><div class="vs85-c-ds">'+ds.map(b=>the(b,'dong')).join('')+'</div>'
    +'<aside class="vs85-c-ben"><h2 class="vs85-nhom">Mới đăng</h2>'+(d.bai||[]).slice(0,5).map(b=>the(b,'gon')).join('')
    +(cms.length?'<h2 class="vs85-nhom">Chuyên mục</h2><div class="vs85-c-cm">'+cms.map(c=>'<button type="button" data-tab="'+esc(c.duong_dan)+'">'+esc(c.ten)+' <small>'+c.so_bai+'</small></button>').join('')+'</div>':'')
    +'</aside></div>';
   box.querySelectorAll('.vs85-c-cm button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;veTabs(d);veDs();$('vs85Tabs').scrollIntoView({behavior:'smooth',block:'start'});});
  }
 });
}
function open(){
 prepare();if(!view)return;
 for(const id of SECTIONS){const e=$(id);if(e)e.hidden=true;}
 view.hidden=false;markNav(true);
 const crumb=document.querySelector('.crumb');if(crumb)crumb.innerHTML='HỌC LỊCH SỬ <b>/</b> Bài viết sử';
 const x=docBoCuc();boCuc=x.bc;veChon(x.xem);
 taiDuLieu().then(d=>{if(d)veTabs(d);veDs();});
 window.scrollTo({top:0,behavior:'smooth'});
 try{window.dispatchEvent(new CustomEvent('hls:bai-viet-su'));}catch(_){}
}
function hide(){if(view&&!view.hidden){view.hidden=true;markNav(false);}}
function wrap(){
 for(const name of ['showSection','showSchool','showSpaces','showCharacters']){
  const original=window[name];if(typeof original!=='function'||original.__vs85)continue;
  const w=function(){hide();return original.apply(this,arguments);};w.__vs85=true;
  for(const k of Object.keys(original))w[k]=original[k];   // giữ dấu __vs65 để v65.js không bọc lại
  window[name]=w;
 }
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-vs-exam-new]'))hide();},true);
 window.addEventListener('hls:bao-tang',hide);
}

/* ---------- Menu điện thoại: 5 mục chính + "Thêm" ---------- */
const CHINH=['mobileMain','mobileHCM','mobileCharacters','mobileSpaces','mobileMuseum'];
const MO_TA={mobileArticles:'Chuyên khảo, góc nhìn, di sản và tin tức ngoài dòng thời gian',
 mobileSchool:'Bài học Lịch sử lớp 6–12 theo sách giáo khoa',exam:'Trắc nghiệm ôn tập lớp 10–12 có đáp án'};
const GON=window.matchMedia?matchMedia('(max-width:560px)'):{matches:false,addEventListener(){}};
let ngan=null;
const thanh=()=>document.querySelector('.mobile-sections');
const nutPhu=()=>{const t=thanh();return t?[...t.children].filter(b=>b.tagName==='BUTTON'&&b.id!=='mobileMore'&&!CHINH.includes(b.id)):[];};
const nhanNut=b=>{const sp=[...b.querySelectorAll(':scope > span')].find(s=>!s.classList.contains('nav-icon'));return ((sp&&sp.textContent)||b.title||'').trim();};
function datPhu(){
 const t=thanh();if(!t)return false;
 nutPhu().forEach(b=>b.classList.add('vs85-ngoai'));
 if(!$('mobileMore')){
  const b=document.createElement('button');b.type='button';b.id='mobileMore';
  const mau=$('mobileMuseum')||$('mobileSpaces')||t.querySelector('button');
  b.className=String((mau&&mau.className)||'').replace(/\b(active|vs85-ngoai)\b/g,'').trim();
  b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Mục khác');
  b.innerHTML='<span class="nav-icon" aria-hidden="true">'+ICON_THEM+'</span><span>Thêm</span>';b.dataset.vs85Dang='';
  b.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();ngan&&!ngan.hidden?dongNgan():moNgan();},true);
  t.appendChild(b);
  t.addEventListener('click',e=>{if(e.target.closest&&!e.target.closest('#mobileMore'))dongNgan(true);},true);
 }else if(t.lastElementChild!==$('mobileMore'))t.appendChild($('mobileMore'));   // CMS sắp lại thứ tự → giữ "Thêm" ở cuối
 capNhatThem();
 return true;
}
function capNhatThem(){
 const m=$('mobileMore');if(!m)return;
 const dang=nutPhu().find(b=>b.classList.contains('active'));
 const sp=m.querySelector(':scope > span:not(.nav-icon)'),ic=m.querySelector('.nav-icon');
 let moi=false;try{moi=!localStorage.getItem('vs85_da_xem_them');}catch(_){}
 m.classList.toggle('active',!!dang);m.classList.toggle('vs85-moi',moi&&!dang);
 // chỉ vẽ lại khi trạng thái đổi (tránh vòng lặp với MutationObserver)
 const khoa=dang?(dang.id||'exam'):'';if(m.dataset.vs85Dang===khoa)return;m.dataset.vs85Dang=khoa;
 if(dang){const i=dang.querySelector('.nav-icon');ic.innerHTML=i?i.innerHTML:ICON_THEM;sp.textContent=nhanNut(dang);m.setAttribute('aria-current','page');}
 else{ic.innerHTML=ICON_THEM;sp.textContent='Thêm';m.removeAttribute('aria-current');}
}
function moNgan(){
 if(!ngan){
  ngan=document.createElement('div');ngan.id='vs85Ngan';ngan.hidden=true;
  ngan.innerHTML='<div class="vs85-nen" data-dong></div><div class="vs85-hop" role="dialog" aria-modal="true" aria-label="Mục khác"><span class="vs85-keo" aria-hidden="true"></span>'
   +'<div class="vs85-hop-dau"><b>Mục khác</b><button type="button" data-dong aria-label="Đóng">✕</button></div><div class="vs85-o" id="vs85O"></div></div>';
  document.body.appendChild(ngan);
  ngan.addEventListener('click',e=>{if(e.target.closest('[data-dong]'))dongNgan();});
  let y0=null;const hop=ngan.querySelector('.vs85-hop');
  hop.addEventListener('touchstart',e=>{y0=e.touches[0].clientY;},{passive:true});
  hop.addEventListener('touchmove',e=>{if(y0==null)return;const dy=e.touches[0].clientY-y0;if(dy>0)hop.style.transform='translateY('+dy+'px)';},{passive:true});
  hop.addEventListener('touchend',e=>{const dy=y0==null?0:e.changedTouches[0].clientY-y0;y0=null;hop.style.transform='';if(dy>70)dongNgan();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ngan&&!ngan.hidden)dongNgan();});
 }
 const o=$('vs85O');
 const ds=nutPhu().filter(b=>b.style.display!=='none');
 o.innerHTML=ds.map((b,i)=>{const ma=b.id||(b.hasAttribute('data-vs-exam-new')?'exam':'');const i2=b.querySelector('.nav-icon');
  return '<button type="button" data-i="'+i+'"'+(b.classList.contains('active')?' class="on"':'')+'><span class="vs85-o-ic">'+(i2?i2.innerHTML:'')+'</span>'
   +'<span class="vs85-o-chu"><b>'+esc(b.title&&b.id==='mobileArticles'?'Bài viết sử':nhanNut(b))+'</b>'+(MO_TA[ma]?'<small>'+esc(MO_TA[ma])+'</small>':'')+'</span><span class="vs85-o-mui" aria-hidden="true">›</span></button>';}).join('');
 o.querySelectorAll('button').forEach(x=>x.onclick=()=>{const b=ds[+x.dataset.i];dongNgan(true);if(b)b.click();});
 const t=thanh();if(t)ngan.style.setProperty('--vs85-day',t.offsetHeight+'px');
 document.documentElement.classList.add('vs85-ngan-mo');
 ngan.hidden=false;requestAnimationFrame(()=>ngan.classList.add('mo'));
 const m=$('mobileMore');if(m)m.setAttribute('aria-expanded','true');
 try{localStorage.setItem('vs85_da_xem_them','1');}catch(_){}
 capNhatThem();
 const dau=o.querySelector('button');if(dau)dau.focus({preventScroll:true});
}
function dongNgan(ngay){
 if(!ngan||ngan.hidden)return;
 ngan.classList.remove('mo');document.documentElement.classList.remove('vs85-ngan-mo');const m=$('mobileMore');if(m)m.setAttribute('aria-expanded','false');
 if(ngay)ngan.hidden=true;else setTimeout(()=>{if(!ngan.classList.contains('mo'))ngan.hidden=true;},220);
}
function apGon(){document.documentElement.classList.toggle('vs85-gon',!!GON.matches);if(!GON.matches)dongNgan(true);}

function init(){
 docBoCuc();   // đọc ?bo-cuc= ngay khi tải (trước khi bộ định tuyến đổi địa chỉ)
 prepare();addButtons();datPhu();apGon();
 try{GON.addEventListener('change',apGon);}catch(_){}
 // Menu có thể được vẽ lại hoặc thêm nút muộn (Bộ đề, Bảo tàng, CMS đổi tên/thứ tự): gắn lại nút, đánh dấu mục phụ.
 let hen=0;
 new MutationObserver(()=>{if(hen)return;hen=requestAnimationFrame(()=>{hen=0;
  if(!$('navArticles')||!$('mobileArticles'))addButtons();
  prepare();datPhu();});}).observe(document.body,{childList:true,subtree:true});
 // Trạng thái "đang chọn" của các nút đổi qua lớp active → cập nhật nút "Thêm".
 const t=thanh();if(t)new MutationObserver(capNhatThem).observe(t,{subtree:true,attributes:true,attributeFilter:['class','style']});
 wrap();
 window.hlsMoBaiVietSu=open;
 if(window.hlsMoBaiVietSuCho){window.hlsMoBaiVietSuCho=false;open();}
 document.documentElement.dataset.vietsuRelease='8.5';
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
