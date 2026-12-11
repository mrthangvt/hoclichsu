/* Học Lịch Sử V6.1 — 27/11/2026 (theo yêu cầu chủ dự án)
   1. Bản đồ Không gian lịch sử:
      - Điện thoại: 1 ngón tay cuộn trang; 2 ngón tay phóng to/thu nhỏ và kéo bản đồ.
      - Máy tính: Ctrl (⌘) + cuộn chuột / chụm bàn rê để phóng; cuộn thường thì cuộn trang; kéo chuột để di chuyển.
      - Phóng mượt (gom các lần cuộn theo khung hình, chuyển động dần), nút + / − / về giữa cũng mượt.
   2. Bộ lọc Di tích / Chiến dịch gọn trên dòng tiêu đề danh sách.
   3. Menu điện thoại: biểu tượng Bộ đề bằng hình vẽ cùng kiểu.
   4. Đăng ký | Đăng nhập: hai liên kết riêng, nối tài khoản thành viên (/api/v6/…).
   5. Mã QR thật tới hoclichsu.com; hướng dẫn cài lên điện thoại mới (sửa được trong CMS). */
(function(){
'use strict';
const WEB=['http:','https:'].includes(location.protocol);
const $=s=>document.querySelector(s);
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ================= 1. Bản đồ ================= */
function caiBanDo(){
 const el=document.getElementById('v23MapViewport'),svg=document.getElementById('v23AtlasSVG');
 if(!el||!svg||typeof v23Map==='undefined'||typeof v23ApplyMap!=='function')return;
 const W0=760,H0=970,RATIO=H0/W0,MIN=110,MAX=1250;
 const cur=v23Map;                    // trạng thái đang vẽ (dùng chung với mã cũ)
 const dich={x:cur.x,y:cur.y,w:cur.w}; // trạng thái đích, cur tiến dần tới
 let raf=0;
 const kep=w=>Math.max(MIN,Math.min(MAX,w));
 const ve=()=>{cur.h=cur.w*RATIO;v23ApplyMap();};
 const buoc=()=>{
  raf=0;const k=0.28;
  cur.x+=(dich.x-cur.x)*k;cur.y+=(dich.y-cur.y)*k;cur.w+=(dich.w-cur.w)*k;
  if(Math.abs(dich.w-cur.w)<0.3&&Math.abs(dich.x-cur.x)<0.3&&Math.abs(dich.y-cur.y)<0.3){cur.x=dich.x;cur.y=dich.y;cur.w=dich.w;ve();return;}
  ve();raf=requestAnimationFrame(buoc);
 };
 const chay=()=>{if(!raf)raf=requestAnimationFrame(buoc);};
 const dongBo=()=>{dich.x=cur.x;dich.y=cur.y;dich.w=cur.w;};
 // Điểm màn hình → toạ độ bản đồ, theo đúng phép biến đổi SVG hiện tại.
 const sangBanDo=(cx,cy)=>{const m=svg.getScreenCTM();if(!m)return null;const p=svg.createSVGPoint();p.x=cx;p.y=cy;return p.matrixTransform(m.inverse());};
 const phongTai=(cx,cy,he)=>{ // he > 1: phóng to
  const P=cx==null?{x:dich.x+dich.w/2,y:dich.y+dich.w*RATIO/2}:sangBanDo(cx,cy);if(!P)return;
  // Toạ độ P theo trạng thái đích (bù phần đang chạy dở) để điểm dưới con trỏ đứng yên.
  const tx=P.x+(dich.x-cur.x)+(P.x-cur.x)*(dich.w/cur.w-1), ty=P.y+(dich.y-cur.y)+(P.y-cur.y)*(dich.w/cur.w-1);
  const w2=kep(dich.w/he),r=w2/dich.w;
  dich.x=tx-(tx-dich.x)*r;dich.y=ty-(ty-dich.y)*r;dich.w=w2;chay();
 };
 const toi=(x,y,w)=>{dich.w=kep(w);dich.x=x;dich.y=y;chay();};
 // Thay các hàm cũ (nút + − ⌖ và “bay tới” khi chọn thẻ) bằng bản mượt.
 window.v23Zoom=f=>phongTai(null,null,f);
 window.v23ResetMap=()=>toi(0,0,W0);
 window.v23FlyTo=p=>{if(!p)return;const w=340;toi(p.x-w/2,p.y-w*RATIO/2,w);};

 // Gợi ý thao tác
 const goiY=document.createElement('div');goiY.className='v61-goi-y';el.appendChild(goiY);
 let hGoiY=0;const nhac=t=>{goiY.textContent=t;goiY.classList.add('hien');clearTimeout(hGoiY);hGoiY=setTimeout(()=>goiY.classList.remove('hien'),1300);};
 const laMac=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent);

 // Chặn bộ xử lý cũ (kéo bằng pointer + cuộn để phóng) ở pha bắt sự kiện của phần tử cha.
 const cha=el.parentElement;
 cha.addEventListener('wheel',e=>{
  if(!el.contains(e.target)||el.classList.contains('v62-co-map'))return;   // bản đồ MapLibre (v62) tự xử lý
  e.stopPropagation();
  if(e.ctrlKey||e.metaKey){ // Ctrl/⌘ + cuộn, hoặc chụm 2 ngón trên bàn rê (trình duyệt gửi kèm ctrlKey)
   e.preventDefault();
   const d=e.deltaMode===1?e.deltaY*16:e.deltaY;
   phongTai(e.clientX,e.clientY,Math.exp(-Math.max(-120,Math.min(120,d))*0.0022));
  }else nhac(laMac?'Giữ ⌘ và cuộn để phóng to bản đồ':'Giữ Ctrl và cuộn để phóng to bản đồ');
 },{capture:true,passive:false});

 let keo=null;
 cha.addEventListener('pointerdown',e=>{
  if(!el.contains(e.target)||el.classList.contains('v62-co-map'))return;
  if(e.target.closest('.v23-map-pin'))return;        // để bấm pin như cũ
  e.stopPropagation();                                // không cho bộ xử lý cũ chạy
  if(e.pointerType==='touch')return;                  // cảm ứng: xử lý bằng touch bên dưới
  if(e.button!==0)return;
  dongBo();keo={x:e.clientX,y:e.clientY,sx:cur.x,sy:cur.y,id:e.pointerId,di:false};
 },true);
 window.addEventListener('pointermove',e=>{
  if(!keo||e.pointerId!==keo.id)return;
  const m=svg.getScreenCTM();if(!m)return;
  const dx=e.clientX-keo.x,dy=e.clientY-keo.y;
  if(!keo.di&&Math.hypot(dx,dy)<3)return;
  if(!keo.di){keo.di=true;el.classList.add('dragging');}
  cur.x=keo.sx-dx/m.a;cur.y=keo.sy-dy/m.d;dongBo();ve();
 });
 const thaKeo=()=>{if(keo){if(keo.di){el.classList.add('v61-vua-keo');setTimeout(()=>el.classList.remove('v61-vua-keo'),60);}keo=null;el.classList.remove('dragging');}};
 window.addEventListener('pointerup',thaKeo);window.addEventListener('pointercancel',thaKeo);
 // Sau khi kéo không coi là bấm (tránh mở nhầm pin).
 el.addEventListener('click',e=>{if(el.classList.contains('v61-vua-keo')){e.stopPropagation();e.preventDefault();}},true);

 // Cảm ứng: 2 ngón = phóng + kéo; 1 ngón để trình duyệt cuộn trang.
 let chum=null;
 const giua=t=>({x:(t[0].clientX+t[1].clientX)/2,y:(t[0].clientY+t[1].clientY)/2});
 const kc=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 el.addEventListener('touchstart',e=>{
  if(el.classList.contains('v62-co-map'))return;
  if(e.touches.length===2){e.preventDefault();cancelAnimationFrame(raf);raf=0;dongBo();
   const g=giua(e.touches);chum={d:kc(e.touches),g,P:sangBanDo(g.x,g.y),w:cur.w};}
 },{passive:false});
 el.addEventListener('touchmove',e=>{
  if(e.touches.length!==2||!chum||el.classList.contains('v62-co-map'))return;
  e.preventDefault();
  const g=giua(e.touches),w=kep(chum.w*chum.d/Math.max(10,kc(e.touches)));
  const r=el.getBoundingClientRect(),m=svg.getScreenCTM();if(!m||!chum.P)return;
  // Giữ điểm bản đồ dưới tâm hai ngón đi theo tâm hai ngón.
  cur.w=w;cur.h=w*RATIO;v23ApplyMap();
  const m2=svg.getScreenCTM();const p=svg.createSVGPoint();p.x=g.x;p.y=g.y;const q=p.matrixTransform(m2.inverse());
  cur.x+=chum.P.x-q.x;cur.y+=chum.P.y-q.y;ve();dongBo();
 },{passive:false});
 el.addEventListener('touchend',e=>{if(e.touches.length<2)chum=null;});
 // Gợi ý cho người dùng điện thoại một lần.
 if(matchMedia('(pointer:coarse)').matches){let da=false;el.addEventListener('touchstart',e=>{if(!da&&e.touches.length===1&&!el.classList.contains('v62-co-map')){da=true;nhac('Dùng hai ngón tay để phóng to bản đồ');}},{passive:true});}
}

/* ================= 2. Bộ lọc gọn ================= */
function gonBoLoc(){
 const dau=$('.v23-list-heading'),loc=document.getElementById('v42FilterButtons');
 if(!dau||!loc||loc.classList.contains('v61-loc'))return;
 dau.classList.add('v61-dau');loc.classList.add('v61-loc');dau.appendChild(loc);
}

/* ================= 3. Biểu tượng Bộ đề ================= */
const SVG_DE='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3.5h6v2.5H9z"/><path d="m8.5 11 1.5 1.5 3-3"/><path d="M14.5 11.5H16"/><path d="m8.5 16.5 1.5 1.5 3-3"/><path d="M14.5 17H16"/></svg>';
function bieuTuongDe(){
 document.querySelectorAll('[data-vs-exam-new] .nav-icon').forEach(s=>{if(!s.querySelector('svg'))s.innerHTML=SVG_DE;});
}

/* ================= 4. Tài khoản ================= */
let TOI=null;
async function goi(url,body){
 const r=await fetch(url,{method:body?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:{'x-hls':'1',...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
 let j=null;try{j=await r.json();}catch(_){}
 if(!r.ok){let d=j&&j.detail;if(Array.isArray(d))d=d.map(x=>x.msg).join('; ');throw new Error(d||'Lỗi '+r.status);}
 return j;
}
function veNutTk(){
 let khung=document.getElementById('v61Tk');
 const cu=document.getElementById('v26AuthButton');
 if(!khung&&!cu)return;
 if(!khung){khung=document.createElement('span');khung.id='v61Tk';khung.className='v61-tk';khung.style.position='relative';cu.replaceWith(khung);}
 if(TOI){
  khung.innerHTML='<button type="button" id="v61TkTen" aria-haspopup="true">👤 '+esc(TOI.ten.split(' ').slice(-2).join(' '))+' ▾</button>';
  khung.querySelector('#v61TkTen').onclick=e=>{e.stopPropagation();const m=khung.querySelector('.v61-tk-menu');if(m){m.remove();return;}
   const d=document.createElement('div');d.className='v61-tk-menu';
   d.innerHTML='<small>'+esc(TOI.ten)+'<br>'+esc(TOI.email)+'</small>'+'<a href="#ho-so-hoc-tap" data-v70-ho-so>🎓 Hồ sơ học tập</a>'+(['quan-tri','bien-tap'].includes(TOI.vai_tro)?'<a href="/admin">✎ Trang quản trị</a>':'')+'<a href="/bai-viet/">Bài viết</a><a href="/api/v6/thu-thanh-vien/tuy-chon">Nhận thông báo qua email</a><button type="button" id="v61Ra">Đăng xuất</button>';
   khung.appendChild(d);d.querySelector('#v61Ra').onclick=async()=>{try{await goi('/api/v6/dang-xuat',{});}catch(_){}TOI=null;location.reload();};
   setTimeout(()=>document.addEventListener('click',function t(ev){if(!khung.contains(ev.target)){d.remove();document.removeEventListener('click',t);}}),0);};
 }else{
  khung.innerHTML='<a href="#dang-ky" id="v61DangKy">Đăng ký</a><span class="ngan">|</span><a href="#dang-nhap" id="v61DangNhap">Đăng nhập</a>';
  khung.querySelector('#v61DangKy').onclick=e=>{e.preventDefault();moHop('dang-ky');};
  khung.querySelector('#v61DangNhap').onclick=e=>{e.preventDefault();moHop('dang-nhap');};
 }
 // Nút tài khoản trên thanh điện thoại (biểu tượng người) dùng chung.
 window.v26AuthNote=()=>{if(!TOI){moHop('dang-nhap');return;}
  const h=document.createElement('div');h.className='v61-hop';
  h.innerHTML='<form><button type="button" class="dong" aria-label="Đóng">✕</button><h3>'+esc(TOI.ten)+'</h3><p class="phu">'+esc(TOI.email)+'</p>'+
   (['quan-tri','bien-tap'].includes(TOI.vai_tro)?'<a class="gui" style="text-align:center;text-decoration:none" href="/admin">✎ Trang quản trị</a>':'')+
   '<a class="gui" style="text-align:center;text-decoration:none" href="#ho-so-hoc-tap" data-v70-ho-so>🎓 Hồ sơ học tập</a>'+'<a class="gui" style="text-align:center;text-decoration:none;background:#efe5d3;color:#2b241c" href="/bai-viet/">Bài viết</a><a class="gui" style="text-align:center;text-decoration:none;background:#efe5d3;color:#2b241c" href="/api/v6/thu-thanh-vien/tuy-chon">Nhận thông báo qua email</a><button type="button" class="gui" id="v61Ra2" style="background:#b3412e">Đăng xuất</button></form>';
  document.body.appendChild(h);h.querySelector('.dong').onclick=()=>h.remove();h.onclick=e=>{if(e.target===h)h.remove();};
  h.querySelector('#v61Ra2').onclick=async()=>{try{await goi('/api/v6/dang-xuat',{});}catch(_){}location.reload();};};
}
// V7.2: thêm Quên mật khẩu (thư đặt lại), Đặt mật khẩu mới (liên kết #dat-lai=…), Tiếp tục với Google.
// Nút Google và liên kết Quên mật khẩu chỉ hiện khi máy chủ đã cấu hình (GET /api/v6/tk-cau-hinh, vs_dang_nhap_them.py).
let CH=null;
async function cauHinh(){if(CH)return CH;try{CH=await goi('/api/v6/tk-cau-hinh');}catch(_){CH={};}return CH;}
const LOI_GG={huy:'Bạn đã hủy đăng nhập bằng Google.',phien:'Phiên đăng nhập Google đã hết hạn — hãy thử lại.',email:'Tài khoản Google này chưa xác minh email.',
 khoa:'Tài khoản đang bị khóa.',nhieu:'Đăng ký quá nhiều lần — thử lại sau một giờ.',google:'Không đăng nhập được bằng Google — hãy thử lại.'};
const G_SVG='<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';
function chao(ten,moi){const t=document.createElement('div');t.className='v61-goi-y hien';t.style.cssText='position:fixed;top:20px;left:50%;transform:translateX(-50%);z-index:130';
 t.textContent=(moi?'Chào mừng ':'Xin chào ')+ten+'!';document.body.appendChild(t);setTimeout(()=>t.remove(),2500);}
function boHash(){try{history.replaceState(history.state,'',location.pathname+location.search);}catch(_){}}
function moHop(che,maDatLai,loiDau){
 if(!WEB){alert('Đăng ký và đăng nhập dùng trên hoclichsu.com.');return;}
 document.querySelector('.v61-hop')?.remove();
 const h=document.createElement('div');h.className='v61-hop';h.setAttribute('role','dialog');h.setAttribute('aria-modal','true');
 h.innerHTML='<form novalidate><button type="button" class="dong" aria-label="Đóng">✕</button><h3>Tài khoản Học Lịch Sử</h3>'+
  '<div class="tab" data-o="dang-nhap dang-ky"><button type="button" data-c="dang-nhap">Đăng nhập</button><button type="button" data-c="dang-ky">Đăng ký</button></div>'+
  '<p class="gt" data-o="quen">Nhập email đã đăng ký. Chúng tôi sẽ gửi liên kết để bạn đặt mật khẩu mới.</p>'+
  '<p class="gt" data-o="dat-lai">Đặt mật khẩu mới cho tài khoản của bạn. Sau khi đổi, các thiết bị khác sẽ được đăng xuất.</p>'+
  '<div class="o-gg" data-o="dang-nhap dang-ky" data-can="google"><button type="button" class="gg">'+G_SVG+'<span>Tiếp tục với Google</span></button><div class="hoac"><span>hoặc dùng email</span></div></div>'+
  '<label data-o="dang-ky">Họ tên<input name="ten" autocomplete="name"></label>'+
  '<label data-o="dang-nhap dang-ky quen">Email<input name="email" type="email" autocomplete="email" required></label>'+
  '<label data-o="dang-nhap dang-ky dat-lai"><span class="nhan-mk">Mật khẩu</span><input name="mat_khau" type="password" required></label>'+
  '<p class="o-quen" data-o="dang-nhap" data-can="quen_mat_khau"><a href="#" class="quen">Quên mật khẩu?</a></p>'+
  '<label data-o="dang-ky dat-lai">Nhập lại mật khẩu<input name="mat_khau_2" type="password" autocomplete="new-password"></label>'+
  '<p class="phu" data-o="dang-ky dat-lai">Mật khẩu ít nhất 10 ký tự, có chữ hoa, chữ thường và số.</p>'+
  '<input class="bay" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">'+
  '<p class="loi" role="alert"></p><p class="ok" role="status"></p><button class="gui" type="submit"></button>'+
  '<p class="o-quen" data-o="quen"><a href="#" class="ve">← Quay lại đăng nhập</a></p>'+
  '<p class="phu" data-o="dang-nhap dang-ky" style="text-align:center">Thành viên được lưu EXP, cấp bậc và tiến độ học trên mọi thiết bị.</p></form>';
 document.body.appendChild(h);
 const f=h.querySelector('form'),loi=f.querySelector('.loi'),ok=f.querySelector('.ok'),gui=f.querySelector('.gui');
 const NUT={'dang-nhap':'Đăng nhập','dang-ky':'Tạo tài khoản','quen':'Gửi thư đặt lại mật khẩu','dat-lai':'Đổi mật khẩu và đăng nhập'};
 const dat=c=>{che=c;h.querySelectorAll('.tab button').forEach(b=>b.classList.toggle('dang',b.dataset.c===c));
  h.querySelectorAll('[data-o]').forEach(x=>{x.hidden=!x.dataset.o.split(' ').includes(c)||!!(x.dataset.can&&!(CH&&CH[x.dataset.can]));});
  f.mat_khau.autocomplete=c==='dang-nhap'?'current-password':'new-password';
  f.querySelector('.nhan-mk').textContent=c==='dat-lai'?'Mật khẩu mới':'Mật khẩu';
  gui.textContent=NUT[c];gui.disabled=false;loi.textContent='';ok.textContent='';
  const o=c==='dang-ky'?f.ten:c==='dat-lai'?f.mat_khau:f.email;try{o.focus();}catch(_){}};
 h.querySelectorAll('.tab button').forEach(b=>b.onclick=()=>dat(b.dataset.c));
 f.querySelector('.quen').onclick=e=>{e.preventDefault();dat('quen');};
 f.querySelector('.ve').onclick=e=>{e.preventDefault();dat('dang-nhap');};
 f.querySelector('.gg').onclick=()=>{location.href=(window.HLS_GOC||'/')+'api/v6/google?ve='+encodeURIComponent(location.pathname);};
 const dong=()=>{h.remove();document.removeEventListener('keydown',phim);};
 const phim=e=>{if(e.key==='Escape')dong();};document.addEventListener('keydown',phim);
 h.querySelector('.dong').onclick=dong;h.onclick=e=>{if(e.target===h)dong();};
 const vao=(tk,moi)=>{TOI=tk;dong();veNutTk();
  try{window.dispatchEvent(new CustomEvent('hls:tai-khoan',{detail:TOI}));}catch(_){}   // V7.0: gộp tiến độ học tập khách vào tài khoản
  chao(TOI.ten,moi);};
 f.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));loi.textContent='';ok.textContent='';
  try{
   if(che==='dang-ky'){
    if(!d.ten.trim())throw new Error('Nhập họ tên.');
    if(d.mat_khau!==d.mat_khau_2)throw new Error('Hai lần nhập mật khẩu không khớp.');
    vao((await goi('/api/v6/dang-ky',{ten:d.ten,email:d.email,mat_khau:d.mat_khau,web:d.web})).tai_khoan,true);
   }else if(che==='quen'){
    if(!d.email.trim())throw new Error('Nhập email đã đăng ký.');
    gui.disabled=true;const j=await goi('/api/v6/quen-mat-khau',{email:d.email});ok.textContent=j.thong_bao||'Đã gửi thư.';gui.textContent='Đã gửi';
   }else if(che==='dat-lai'){
    if(d.mat_khau!==d.mat_khau_2)throw new Error('Hai lần nhập mật khẩu không khớp.');
    const j=await goi('/api/v6/dat-lai-mat-khau',{ma:maDatLai,mat_khau:d.mat_khau});boHash();vao(j.tai_khoan,false);
   }else vao((await goi('/api/v6/dang-nhap',{email:d.email,mat_khau:d.mat_khau})).tai_khoan,false);
  }catch(err){gui.disabled=false;loi.textContent=err.message;}};
 dat(che);
 if(loiDau)loi.textContent=loiDau;
 cauHinh().then(()=>{if(document.body.contains(h)){const l=loi.textContent;dat(che);loi.textContent=l;}});
}
// V7.0: mã khác (static/v70.js) mở hộp đăng nhập / đăng ký, biết ai đang đăng nhập.
window.HLS_TK={toi:()=>TOI,mo:c=>moHop(c||'dang-nhap')};
async function caiTaiKhoan(){
 veNutTk();
 if(!WEB)return;
 try{const j=await goi('/api/v6/toi');if(j&&j.tai_khoan){TOI=j.tai_khoan;veNutTk();}}catch(_){}
 const hs=location.hash||window.HLS_HASH0||'';
 if(hs==='#dang-ky'||hs==='#dang-nhap')moHop(hs.slice(1));
 else if(hs.startsWith('#dat-lai=')){const ma=hs.slice(9);boHash();moHop('dat-lai',ma);}            // liên kết trong thư quên mật khẩu
 else if(hs.startsWith('#dang-nhap-loi=')){const m=hs.slice(15);boHash();moHop('dang-nhap',null,LOI_GG[m]||LOI_GG.google);}
 else if((hs==='#chao'||hs==='#chao-moi')&&TOI){boHash();chao(TOI.ten,hs==='#chao-moi');}   // vừa đăng nhập bằng Google
}

/* ================= 5. QR + hướng dẫn cài đặt ================= */
const HD_MAC_DINH=['Mở hoclichsu.com trên điện thoại (quét mã QR bên cạnh).',
 'iPhone, iPad: dùng Safari → bấm nút Chia sẻ (ô vuông có mũi tên) → “Thêm vào MH chính” → Thêm.',
 'Android: dùng Chrome → bấm ⋮ ở góc trên → “Cài đặt ứng dụng” hoặc “Thêm vào màn hình chính”.',
 'Biểu tượng Học Lịch Sử sẽ nằm trên màn hình chính, mở ra như một ứng dụng.'];
function caiQr(){
 const q=$('.v25-qr-placeholder');if(!q||q.classList.contains('v61-qr'))return;
 q.classList.add('v61-qr');q.title='Quét để mở hoclichsu.com';q.setAttribute('aria-label','Mã QR mở hoclichsu.com');
 q.innerHTML='<img src="static/v61/qr-hoclichsu.png" alt="Mã QR hoclichsu.com" width="116" height="116">';
 window.v25InstallHelp=function(){
  const c=((window.HLS_CMS&&window.HLS_CMS.banVa()['cai-dat'])||{})['trang-chu']||{};
  const ds=c.app_huong_dan?c.app_huong_dan.split(/\n+/).map(s=>s.trim()).filter(Boolean):HD_MAC_DINH;
  const b='<div class="panel" style="display:grid;grid-template-columns:1fr auto;gap:18px;align-items:start"><ol style="margin:0;padding-left:1.2em;display:grid;gap:8px">'+ds.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>'+
   '<img src="static/v61/qr-hoclichsu.png" alt="Mã QR hoclichsu.com" width="140" height="140" style="border-radius:8px;background:#fff;padding:6px"></div>';
  if(typeof v21OpenCustomModal==='function')v21OpenCustomModal('ỨNG DỤNG DI ĐỘNG',c.app_tieu_de||'Cài Học Lịch Sử lên điện thoại',b);
 };
}

function chay(){
 try{caiBanDo();}catch(e){console.warn('v61 bản đồ',e);}
 try{gonBoLoc();}catch(e){console.warn(e);}
 try{bieuTuongDe();}catch(e){console.warn(e);}
 try{caiQr();}catch(e){console.warn(e);}
 try{caiTaiKhoan();}catch(e){console.warn(e);}
}
if(document.readyState==='complete')setTimeout(chay,0);else window.addEventListener('load',()=>setTimeout(chay,0));
})();
