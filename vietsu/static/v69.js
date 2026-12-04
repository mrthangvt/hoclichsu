/* Học Lịch Sử V6.9 — chân trang trong trang ứng dụng (theo yêu cầu chủ dự án, 01/12/2026). Đi cùng v69.css.
   Khối <footer class="hls-chan"> nằm sẵn trong HTML (build_v59.py) để công cụ tìm kiếm đọc được các liên kết;
   tệp này chuyển nó vào cuối cột nội dung (.main) và cho các liên kết tới mục của ứng dụng mở ngay trong trang. */
(function(){
'use strict';
function dat(){
 const chan=document.querySelector('footer.hls-chan'),main=document.querySelector('.main');
 if(!chan)return;
 if(main&&chan.parentElement!==main)main.appendChild(chan);
 chan.addEventListener('click',e=>{
  const a=e.target.closest('a[data-app]');
  if(a&&window.HLS_DUONG_DAN&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
   e.preventDefault();
   const d=a.getAttribute('data-app');
   try{history.pushState({hls:d},'',(window.HLS_GOC||'/')+d);}catch(_){}
   window.HLS_DUONG_DAN.dinhTuyen(d);window.scrollTo({top:0,behavior:'smooth'});
   return;
  }
  if(e.target.closest('[data-cookie]')){e.preventDefault();window.HLS_DONG_Y&&window.HLS_DONG_Y.mo();}
 });
 // Ẩn chân trang khi Bảo tàng 3D chiếm toàn bộ cột (mục này không cuộn).
 // Chỉ gán khi đổi: gán hidden=true lần nữa vẫn sinh bản ghi thay đổi thuộc tính → bộ theo dõi tự gọi lại mãi, treo trang
 // (lỗi 02/12/2026: vào Bảo tàng là treo, vì khi đó chân trang luôn bị gán ẩn).
 const xem=()=>{const bt=document.getElementById('vs65Museum');const an=!!(bt&&!bt.hidden&&bt.offsetParent);if(chan.hidden!==an)chan.hidden=an;};
 new MutationObserver(xem).observe(document.body,{attributes:true,subtree:true,attributeFilter:['hidden']});xem();
}
/* Tiêu đề tab theo nội dung đang xem. Trang /nhan-vat-lich-su/…/ (tools/build_seo.py) có og:title riêng — giữ đúng tiêu đề đó
   (mã cũ của trang đặt lại document.title chung cho mọi trang khi tải); bấm sang mục khác thì tiêu đề đổi theo. */
const TEN='Học Lịch Sử',DUONG0=location.pathname;
const OG=(document.querySelector('meta[property="og:title"]')||{}).content||'';
const TEN_MUC={'dong-thoi-gian-su-viet':'Dòng thời gian sử Việt','nhan-vat-lich-su':'Nhân vật lịch sử','su-kien':'Sự kiện lịch sử',
 'chu-tich-ho-chi-minh':'Chủ tịch Hồ Chí Minh','khong-gian-lich-su':'Không gian lịch sử 3D','bao-tang-quan-su':'Bảo tàng quân sự',
 'sach-giao-khoa-lich-su':'Sách giáo khoa Lịch sử','bo-de-on-su':'Bộ đề ôn Sử','bai-viet-su':'Bài viết sử'};
let hen=0;
function datTieuDe(){
 hen=0;
 const goc=(window.HLS_GOC||'/'),p=decodeURIComponent(location.pathname);
 if(location.pathname===DUONG0&&OG&&p!==goc){if(document.title!==OG)document.title=OG;return;}
 const ov=document.getElementById('overlay'),t=document.getElementById('modtitle');
 let ten='';
 if(ov&&ov.classList.contains('show')&&t){const n=t.querySelector('.v31-modal-name');ten=(n||t).textContent.replace(/\s+/g,' ').trim();}
 // V8.6: đang đọc một bài trong mục Bài viết sử (v85.js) → tiêu đề bài
 if(!ten){const h=document.querySelector('#vs85Articles.vs85-dang-doc:not([hidden]) .vs85-doc-dau h1');if(h)ten=h.textContent.trim();}
 if(!ten){const m=p.slice(goc.length).split('/')[0];ten=TEN_MUC[m]||'';}
 const moi=ten?ten+' – '+TEN:TEN+' – Dòng thời gian lịch sử Việt Nam và thế giới';
 if(document.title!==moi)document.title=moi;
}
function theoDoi(){
 const goi=()=>{if(!hen)hen=setTimeout(datTieuDe,60);};
 const ov=document.getElementById('overlay'),t=document.getElementById('modtitle');
 if(ov)new MutationObserver(goi).observe(ov,{attributes:true,attributeFilter:['class']});
 if(t)new MutationObserver(goi).observe(t,{childList:true,subtree:true,characterData:true});
 new MutationObserver(goi).observe(document.querySelector('title')||document.head,{childList:true,characterData:true,subtree:true});
 window.addEventListener('popstate',goi);
 const ps=history.pushState;history.pushState=function(){const r=ps.apply(this,arguments);goi();return r;};
 const rs=history.replaceState;history.replaceState=function(){const r=rs.apply(this,arguments);goi();return r;};
 goi();
}
function batDau(){dat();theoDoi();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',batDau);else batDau();
})();
