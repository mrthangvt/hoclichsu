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
 const xem=()=>{const bt=document.getElementById('vs65Museum');chan.hidden=!!(bt&&!bt.hidden&&bt.offsetParent);};
 new MutationObserver(xem).observe(document.body,{attributes:true,subtree:true,attributeFilter:['hidden']});xem();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',dat);else dat();
})();
