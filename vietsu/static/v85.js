/* Học Lịch Sử V8.5 — menu "Bài viết sử" + menu điện thoại gọn (theo yêu cầu chủ dự án, 04/12/2026).
   1) Mục menu "Bài viết sử" ngay sau "Bảo tàng quân sự" (thanh bên + menu dưới điện thoại), đường dẫn /bai-viet-su/.
      Trang mục chứa các bài viết CMS (/admin › Bài viết) nằm ngoài dòng thời gian và hồ sơ nhân vật,
      chia tab theo chuyên mục đã tạo trong CMS. Dữ liệu: GET /api/v6/bai-viet-su (vs_baiviet.py). Nền trống đồng chung (v67.css).
      Bố trí "Tạp chí" (anh Thắng chọn 04/12/2026 trong 3 phương án A Tạp chí / B Lưới thẻ / C Dòng tin):
      bài mới nhất nổi bật ảnh lớn + 2 bài bên + lưới "Bài viết khác"; điện thoại: bài nổi bật + hàng gọn ảnh nhỏ.
      V8.6: bấm một bài → đọc trong cửa sổ (popup) ngay trên trang; nút "Đọc toàn trang" hoặc mở thẳng đường dẫn
      /bai-viet-su/<đường dẫn bài>/ → đọc trong khung nội dung (cột menu trái giữ nguyên),
      dữ liệu GET /api/v6/bai-viet-su/<đường dẫn bài>; ghi chú + tự liên kết nhân vật/triều đại bằng HLS_NOI_DUNG.trangTri.
   2) Điện thoại (≤ 560 px): thanh dưới giữ 5 mục chính (Dòng thời gian, Hồ Chí Minh, Nhân vật, Không gian, Bảo tàng)
      + nút "Thêm" mở ngăn kéo các mục còn lại (Bài viết sử, Bộ đề ôn Sử, Sách giáo khoa…). Đang ở một mục trong ngăn kéo
      thì nút "Thêm" đổi thành biểu tượng + tên mục đó. Mục bị ẩn trong CMS không hiện trong ngăn kéo. Các nút gốc vẫn nằm
      trong thanh (chỉ ẩn bằng CSS) nên mọi mô-đun cũ vẫn tìm và bấm được chúng. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const WEB=['http:','https:'].includes(location.protocol);
const API='/api/v6/bai-viet-su';
// Chỉ đọc yêu cầu mở bài từ trang Bài viết sử lúc tải. Router có thể bỏ hash sau khởi tạo.
const hashBai=(location.hash||window.HLS_HASH0||'');
let choXem=/\/bai-viet-su\/?$/.test(location.pathname)?(/^#xem-truoc=([1-9]\d{0,14})$/.exec(hashBai)||[])[1]:null;
let choBai=/\/bai-viet-su\/?$/.test(location.pathname)?(/^#mo-bai=([a-z0-9-]{1,120})$/.exec(hashBai)||[])[1]:null;
const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h9.5L19 7v13.5H6z"/><path d="M15.5 3.5V7H19"/><path d="M9 10.5h7M9 13.5h7M9 16.5h4.5"/></svg>';
const ICON_THEM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><circle cx="16.75" cy="16.75" r="3.3"/></svg>';
const SECTIONS=['mainHistory','hcmHistory','schoolHistory','spacesHistory','charactersHistory','vs52ExamView','vs65Museum'];
let view=null,duLieu=null,tab='tat-ca',q='',trang=0,so=0,lanDs=0,henTim=0;
const SO_TRANG=[10,15,19,20,30,50];
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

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
  +'<div class="vs85-tim-wrap"><label class="vs85-tim"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input id="vs85Tim" type="search" maxlength="200" aria-label="Tìm kiếm bài viết sử" placeholder="Tìm bài viết, sự kiện, nhân vật…"></label><label class="vs85-so">Hiển thị <select id="vs85So" aria-label="Số bài mỗi trang">'+SO_TRANG.map(n=>'<option value="'+n+'">'+n+' bài</option>').join('')+'</select></label></div>'
  +'<div class="vs85-tabs" id="vs85Tabs" role="tablist" aria-label="Chuyên mục bài viết"></div>'
  +'<div class="vs85-ds" id="vs85Ds" aria-live="polite"><div class="vs85-cho">Đang tải bài viết…</div></div>'
  +'<nav id="vs85Trang" class="vs85-trang" aria-label="Phân trang bài viết" hidden></nav>'
  +'<article class="vs85-doc" id="vs85Doc" hidden></article>';
 host.insertAdjacentElement('afterend',view);
 $('vs85Tim').oninput=e=>{q=e.target.value;trang=0;clearTimeout(henTim);henTim=setTimeout(veDs,250);};
 $('vs85So').onchange=e=>{so=+e.target.value;trang=0;clearTimeout(henTim);veDs();};
 // bấm thẻ bài (trong danh sách hoặc "Bài liên quan") → đọc trong khung; Ctrl/⌘/chuột giữa vẫn mở thẻ mới
 view.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('a[data-bai]');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  // V8.6: bấm thẻ ở danh sách → đọc dạng cửa sổ (popup) ngay trên trang; trong trang đọc đầy đủ ("Bài liên quan") → mở tại chỗ
  if(view.classList.contains('vs85-dang-doc')||typeof window.v21OpenCustomModal!=='function')moBai(a.dataset.bai);else moPopup(a.dataset.bai);
 });
}
function taiDuLieu(){
 if(!WEB)return Promise.resolve(null);
 const p=new URLSearchParams({phan_trang:'true',q,cm:tab,trang:String(trang),so:String(so)});
 return fetch(API+'?'+p.toString(),{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
}
function veTabs(d){
 const box=$('vs85Tabs');
 const cms=(d&&d.chuyen_muc)||[];
 const tong=Number(d&&d.tong_tat_ca)||0;
 const ds=[{duong_dan:'tat-ca',ten:'Tất cả',so_bai:tong}].concat(cms);
 if(!ds.some(c=>c.duong_dan===tab))tab='tat-ca';
 box.innerHTML=ds.map(c=>'<button type="button" role="tab" data-tab="'+esc(c.duong_dan)+'" aria-selected="'+(c.duong_dan===tab)+'"'
  +(c.duong_dan===tab?' class="on"':'')+'>'+esc(c.ten)+'<small>'+(+c.so_bai||0)+'</small></button>').join('');
 box.querySelectorAll('button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;trang=0;veTabs(d);veDs();
  const on=box.querySelector('.on');if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});});
}
const GOC=()=>(window.HLS_GOC||'/').replace(/\/?$/,'/');
const lienKet=b=>GOC()+'bai-viet-su/'+encodeURIComponent(b.duong_dan)+'/';
function tenCm(dd){const c=((duLieu&&duLieu.chuyen_muc)||[]).find(x=>x.duong_dan===dd);return c?c.ten:'';}
function anh(b,lon){
 const u=lon?(b.anh||b.anh_nho):(b.anh_nho||b.anh);
 return u?'<span class="vs85-anh"><img src="'+esc(u)+'" alt="" loading="lazy" decoding="async"></span>'
  :'<span class="vs85-anh vs85-anh-trong" aria-hidden="true"><span>'+ICON+'</span></span>';
}
function meta(b,dayDu){
 const cm=(b.chuyen_muc||[]).map(tenCm).filter(Boolean)[0];
 return '<span class="vs85-meta">'+(cm?'<b>'+esc(cm)+'</b>':'')+'<span>'+esc(b.ngay)+'</span>'+(b.phut_doc===0?'':'<span>'+(+b.phut_doc||1)+' phút đọc</span>')
  +(dayDu&&b.tac_gia?'<span>'+esc(b.tac_gia)+'</span>':'')+'</span>';
}
const tom=(b,n)=>{const t=String(b.tom_tat||'');return t.length>n?t.slice(0,n).replace(/\s+\S*$/,'')+'…':t;};
function the(b,kieu){
 // kieu: noi (nổi bật), phu (bên cạnh nổi bật), thuong (ô trong lưới)
 const lon=kieu==='noi';
 return '<a class="vs85-the vs85-'+kieu+'" href="'+esc(lienKet(b))+'" data-bai="'+esc(b.duong_dan)+'">'+anh(b,lon)
  +'<span class="vs85-chu">'+meta(b,lon)+'<b class="vs85-td">'+esc(b.tieu_de)+'</b>'
  +'<span class="vs85-tom">'+esc(tom(b,lon?260:140))+'</span>'
  +(lon?'<em>Đọc bài ›</em>':'')+'</span></a>';
}
function veDs(){
 const box=$('vs85Ds'),pg=$('vs85Trang');if(!box||!pg)return;
 const lan=++lanDs;
 pg.hidden=true;box.innerHTML='<div class="vs85-cho">Đang tải bài viết…</div>';
 taiDuLieu().then(d=>{
  if(lan!==lanDs)return;
  if(!d){
   box.innerHTML='<div class="vs85-trong"><span>'+ICON+'</span><p>'+(WEB?'Chưa tải được bài viết, vui lòng tải lại trang sau ít phút.':'Bài viết sử cần kết nối máy chủ Học Lịch Sử.')+'</p><a href="https://hoclichsu.com/bai-viet-su/">Mở trên hoclichsu.com ›</a></div>';
   return;
  }
  duLieu=d;veTabs(d);trang=Number(d.trang)||0;
  $('vs85So').value=SO_TRANG.includes(d.so)?d.so:15;
  const ds=d.bai||[],bc=(d.cau_hinh||{}).bo_cuc||'tap-chi';
  box.className='vs85-ds '+(bc==='dong-tin'?'vs85-bc-c':bc==='luoi'?'vs85-bc-b':'vs85-bc-a');
  if(!ds.length){
   box.innerHTML='<div class="vs85-trong"><span>'+ICON+'</span><p>'+(q.trim()?'Không tìm thấy bài viết phù hợp.':'Chuyên mục này chưa có bài viết.')+'</p></div>';
   return;
  }
  if(bc==='tap-chi'&&trang===0&&!q.trim()){
   const [dau,...sau]=ds,phu=sau.slice(0,2),con=sau.slice(2);
   box.innerHTML='<div class="vs85-a-tren">'+the(dau,'noi')+(phu.length?'<div class="vs85-a-phu">'+phu.map(b=>the(b,'phu')).join('')+'</div>':'')+'</div>'+
    (con.length?'<h2 class="vs85-nhom">Bài viết khác</h2><div class="vs85-luoi">'+con.map(b=>the(b,'thuong')).join('')+'</div>':'');
  }else box.innerHTML='<div class="vs85-luoi">'+ds.map(b=>the(b,'thuong')).join('')+'</div>';
  const tong=Number(d.tong)||0,n=Number(d.so_trang)||1;
  pg.innerHTML='<span>'+tong.toLocaleString('vi-VN')+' bài · Trang '+(trang+1)+'/'+n+'</span><div><button type="button" data-trang="'+(trang-1)+'"'+(!trang?' disabled':'')+'>‹ Trước</button>'+
    '<select aria-label="Chọn trang">'+Array.from({length:n},(_,i)=>'<option value="'+i+'"'+(i===trang?' selected':'')+'>'+(i+1)+'</option>').join('')+'</select>'+
    '<button type="button" data-trang="'+(trang+1)+'"'+(trang>=n-1?' disabled':'')+'>Sau ›</button></div>';
  pg.hidden=false;
  const chuyen=t=>{trang=t;veDs();$('vs85Tim').scrollIntoView({block:'nearest',behavior:'smooth'});};
  pg.querySelectorAll('button').forEach(b=>b.onclick=()=>chuyen(+b.dataset.trang));
  pg.querySelector('select').onchange=e=>chuyen(+e.target.value);
  danhDauDaHoc();
 });
}
// V8.7: dấu “✓ Đã học” trên thẻ bài đã đọc hết (EXP Bài viết sử, khóa v:<bài> — khong-gian/chung/tien-do.js)
function danhDauDaHoc(){
 const t=window.HLS_TIEN_DO;if(!t||!t.bang()||!view)return;
 view.querySelectorAll('a.vs85-the[data-bai]').forEach(a=>a.classList.toggle('vs85-da',t.co('v:'+a.dataset.bai)));
}
function hienMuc(){
 prepare();if(!view)return false;
 for(const id of SECTIONS){const e=$(id);if(e)e.hidden=true;}
 view.hidden=false;markNav(true);
 return true;
}
function datCrumb(ten){
 const crumb=document.querySelector('.crumb');if(!crumb)return;
 crumb.innerHTML='HỌC LỊCH SỬ <b>/</b> '+(ten?'<a href="'+esc(GOC()+'bai-viet-su/')+'" data-vs85-ds>Bài viết sử</a> <b>/</b> '+esc(ten):'Bài viết sử');
 const a=crumb.querySelector('[data-vs85-ds]');if(a)a.onclick=e=>{e.preventDefault();open();};
}
function open(dd){
 if(dd)return moBai(dd);
 if(!hienMuc())return;
 view.classList.remove('vs85-dang-doc');$('vs85Doc').hidden=true;
 datCrumb('');
 veDs();
 window.scrollTo({top:0,behavior:'smooth'});
 try{window.dispatchEvent(new CustomEvent('hls:bai-viet-su',{detail:{}}));}catch(_){}
 // Chờ router hoàn tất mở mục để không ghi địa chỉ riêng tư thành URL bài công khai.
 const id=choXem,ddMo=choBai;choXem=null;choBai=null;
 if(id||ddMo)setTimeout(()=>{if(!view||view.hidden)return;if(id)moXemTruoc(id);else if(typeof window.v21OpenCustomModal==='function')moPopup(ddMo);else moBai(ddMo);},0);
}
/* ---------- Đọc bài trong khung ---------- */
let soLan=0;const boNho=new Map();
function layBai(dd){
 if(!boNho.has(dd))boNho.set(dd,fetch(API+'/'+encodeURIComponent(dd),{cache:'no-cache'})
  .then(r=>r.status===404?{khong:1}:r.ok?r.json():null).catch(()=>null).then(b=>{if(!b)boNho.delete(dd);return b;}));
 return boNho.get(dd);
}
function moBai(dd){
 dd=String(dd||'').replace(/^\/+|\/+$/g,'');if(!dd)return open();
 if(!hienMuc())return;
 const doc=$('vs85Doc'),lan=++soLan;
 view.classList.add('vs85-dang-doc');doc.hidden=false;
 doc.innerHTML='<div class="vs85-cho">Đang tải bài viết…</div>';
 window.scrollTo({top:0,behavior:'auto'});
 try{window.dispatchEvent(new CustomEvent('hls:bai-viet-su',{detail:{bai:dd}}));}catch(_){}
 const loi=t=>{doc.innerHTML='<div class="vs85-trong"><span>'+ICON+'</span><p>'+t+'</p><a href="'+esc(GOC()+'bai-viet-su/')+'" data-vs85-ve>‹ Tất cả bài viết sử</a></div>';
  doc.querySelector('[data-vs85-ve]').onclick=e=>{e.preventDefault();open();};};
 if(!WEB)return loi('Bài viết sử cần kết nối máy chủ Học Lịch Sử.');
 layBai(dd).then(b=>{
  if(lan!==soLan)return;   // đã bấm sang bài khác
  if(!b)return loi('Chưa tải được bài viết, vui lòng tải lại trang sau ít phút.');
  if(b.khong)return loi('Không tìm thấy bài viết này. Có thể bài đã được đổi đường dẫn hoặc gỡ xuống.');
  const cm=(b.chuyen_muc||[])[0];
  doc.innerHTML='<a class="vs85-ve" href="'+esc(GOC()+'bai-viet-su/')+'" data-vs85-ve>‹ Bài viết sử</a>'
   +'<header class="vs85-doc-dau">'+(cm?'<button type="button" class="vs85-doc-cm" data-cm="'+esc(cm.duong_dan)+'">'+esc(cm.ten)+'</button>':'')
   +'<h1>'+esc(b.tieu_de)+'</h1><div class="vs85-meta"><span>'+esc(b.ngay)+'</span><span>'+(+b.phut_doc||1)+' phút đọc</span>'+(b.tac_gia?'<span>'+esc(b.tac_gia)+'</span>':'')+'</div></header>'
   +(b.anh?'<img class="vs85-doc-anh" src="'+esc(b.anh)+'" alt="'+esc(b.tieu_de)+'">':'')
   +(b.tom_tat?'<p class="vs85-doc-lede">'+esc(b.tom_tat)+'</p>':'')
   +'<div class="hls-bai vs85-doc-bai"></div>'
   +((b.the||[]).length?'<div class="vs85-doc-the">'+b.the.map(t=>'<span>#'+esc(t)+'</span>').join('')+'</div>':'')
   +'<div class="vs85-doc-cuoi"><a class="vs85-ve" href="'+esc(GOC()+'bai-viet-su/')+'" data-vs85-ve>‹ Tất cả bài viết sử</a>'
   +'<button type="button" class="vs85-chia" data-vs85-chia>Chia sẻ bài</button></div>'
   +((b.lien_quan||[]).length?'<h2 class="vs85-nhom">Bài liên quan</h2><div class="vs85-luoi vs85-lq">'+b.lien_quan.map(x=>the({...x,tom_tat:'',chuyen_muc:[],phut_doc:0},'thuong')).join('')+'</div>':'');
  const than=doc.querySelector('.vs85-doc-bai');than.innerHTML=b.noi_dung||'';   // đã làm sạch phía máy chủ (vs_lamsach.py)
  try{window.HLS_NOI_DUNG&&window.HLS_NOI_DUNG.trangTri(than,'');}catch(e){console.warn(e);}
  doc.querySelectorAll('[data-vs85-ve]').forEach(a=>a.onclick=e=>{e.preventDefault();open();});
  const nc=doc.querySelector('.vs85-doc-cm');if(nc)nc.onclick=()=>{tab=nc.dataset.cm;trang=0;open();};
  const ch=doc.querySelector('[data-vs85-chia]');if(ch)ch.onclick=()=>{if(typeof window.v24ShareCurrent==='function')window.v24ShareCurrent();};
  document.title=b.tieu_de+' – Học Lịch Sử';   // v69.js giữ đúng tiêu đề này theo h1 của bài
  datCrumb(b.tieu_de);
 });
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

/* ---------- Đọc bài dạng cửa sổ (popup) — cùng khung cửa sổ với hồ sơ nhân vật, triều đại (v21OpenCustomModal) ---------- */
function thanBai(b,popup){
 const cm=(b.chuyen_muc||[])[0];
 return '<div class="vs85-pop">'
  +'<div class="vs85-meta">'+(popup&&cm?'<b>'+esc(cm.ten)+'</b>':'')+'<span>'+esc(b.ngay)+'</span><span>'+(+b.phut_doc||1)+' phút đọc</span>'+(b.tac_gia?'<span>'+esc(b.tac_gia)+'</span>':'')+'</div>'
  +(b.anh?'<img class="vs85-doc-anh" src="'+esc(b.anh)+'" alt="'+esc(b.tieu_de)+'">':'')
  +(b.tom_tat?'<p class="vs85-doc-lede">'+esc(b.tom_tat)+'</p>':'')
  +'<div class="hls-bai vs85-doc-bai"></div>'
  +((b.the||[]).length?'<div class="vs85-doc-the">'+b.the.map(t=>'<span>#'+esc(t)+'</span>').join('')+'</div>':'')
  +'</div>';
}
function moPopup(dd){
 const lan=++soLan;
 const mo=(tieu,than)=>{window.v21OpenCustomModal('BÀI VIẾT SỬ',tieu,than);};
 if(!WEB)return moBai(dd);
 mo('Đang tải bài viết…','<div class="vs85-cho">Đang tải bài viết…</div>');
 // địa chỉ trỏ tới bài (chia sẻ được); đóng cửa sổ → v59-duong-dan.js đặt lại về /bai-viet-su/
 try{const u=GOC()+'bai-viet-su/'+encodeURIComponent(dd)+'/';if(location.pathname!==u)history.pushState({hls:'bai-viet-su/'+dd+'/'},'',u);}catch(_){}
 layBai(dd).then(b=>{
  if(lan!==soLan)return;
  const ov=$('overlay');if(!ov||!ov.classList.contains('show'))return;   // đã đóng trước khi tải xong
  if(!b||b.khong){mo('Bài viết sử','<div class="vs85-trong"><span>'+ICON+'</span><p>'+(b?'Không tìm thấy bài viết này.':'Chưa tải được bài viết, vui lòng thử lại sau ít phút.')+'</p></div>');return;}
  const cm=(b.chuyen_muc||[])[0];
  mo(b.tieu_de,thanBai(b,true)
   +'<div class="vs85-doc-cuoi"><button type="button" class="vs85-ve" data-vs85-toan>Đọc toàn trang ›</button>'
   +(cm?'<button type="button" class="vs85-chia" data-vs85-cm="'+esc(cm.duong_dan)+'">Bài cùng chuyên mục: '+esc(cm.ten)+'</button>':'')+'</div>'
   +((b.lien_quan||[]).length?'<h2 class="vs85-nhom">Bài liên quan</h2><div class="vs85-pop-lq">'+b.lien_quan.map(x=>'<button type="button" data-vs85-bai="'+esc(x.duong_dan)+'">'+esc(x.tieu_de)+'<small>'+esc(x.ngay)+'</small></button>').join('')+'</div>':''));
  const mt=$('modtype');if(mt&&cm)mt.textContent='BÀI VIẾT SỬ · '+cm.ten.toUpperCase();
  const body=$('modalbody'),than=body&&body.querySelector('.vs85-doc-bai');
  if(than){than.innerHTML=b.noi_dung||'';try{window.HLS_NOI_DUNG&&window.HLS_NOI_DUNG.trangTri(than,'');}catch(e){console.warn(e);}}
  if(body){
   body.scrollTop=0;
   const dong=()=>{if(typeof window.closeModal==='function')window.closeModal();};
   const t=body.querySelector('[data-vs85-toan]');if(t)t.onclick=()=>{dong();moBai(dd);};
   const c=body.querySelector('[data-vs85-cm]');if(c)c.onclick=()=>{dong();tab=c.dataset.vs85Cm;trang=0;open();};
   body.querySelectorAll('[data-vs85-bai]').forEach(x=>x.onclick=()=>moPopup(x.dataset.vs85Bai));
  }
 });
}

/* ---------- Xem trước CMS trong cùng khung Bài viết sử ---------- */
function moXemTruoc(id){
 const lan=++soLan;
 const popup=typeof window.v21OpenCustomModal==='function';
 const nhan='XEM TRƯỚC · CHỈ QUẢN TRỊ / BIÊN TẬP';
 const canhBao='<p class="vs85-doc-lede" role="status"><strong>Bản xem trước</strong> — chỉ người có quyền biên tập mới xem được. Giờ xuất bản không thay đổi.</p>';
 const ve=(tieu,html)=>{
  if(popup){window.v21OpenCustomModal(nhan,tieu,html);return $('modalbody');}
  if(!hienMuc())return null;
  view.classList.add('vs85-dang-doc');const d=$('vs85Doc');d.hidden=false;
  d.innerHTML='<header class="vs85-doc-dau"><h1>'+esc(tieu)+'</h1></header>'+html;
  return d;
 };
 ve('Đang tải bản xem trước…','<div class="vs85-cho">Đang tải bài viết…</div>');
 // ID nằm ở fragment, không đổi URL/canonical sang slug nháp, không lưu vào bộ nhớ bài công khai.
 fetch('/api/v6/bai-viet-xem-truoc/'+encodeURIComponent(id),{cache:'no-store',credentials:'same-origin'})
 .then(async r=>({status:r.status,b:r.ok?await r.json():null})).catch(()=>({status:0,b:null})).then(({status,b})=>{
  if(lan!==soLan||!view||view.hidden)return;
  if(popup&&!$('overlay')?.classList.contains('show'))return;
  if(!b){ve('Không xem được bài viết',canhBao+'<p>'+(status===401||status===403?'Phiên quản trị đã hết hạn hoặc tài khoản không có quyền xem trước. Hãy đăng nhập lại.':status===404?'Không tìm thấy bài viết.':'Chưa tải được bản xem trước. Vui lòng thử lại.')+'</p>');return;}
  const body=ve(b.tieu_de,canhBao+thanBai(b,true));
  const than=body&&body.querySelector('.vs85-doc-bai');
  if(than){than.innerHTML=b.noi_dung||'';try{window.HLS_NOI_DUNG&&window.HLS_NOI_DUNG.trangTri(than,'');}catch(e){console.warn(e);}}
  // Không có nút chia sẻ/EXP hoặc chuyển địa chỉ sang slug chưa công bố.
  if(body)body.scrollTop=0;
 });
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
 (function nghe(){const t=window.HLS_TIEN_DO;if(t)t.nghe(danhDauDaHoc);else setTimeout(nghe,500);})();
 window.hlsMoBaiVietSu=open;
 if(window.hlsMoBaiVietSuCho){const c=window.hlsMoBaiVietSuCho;window.hlsMoBaiVietSuCho=false;open(typeof c==='string'?c:'');}
 document.documentElement.dataset.vietsuRelease='8.5';
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
