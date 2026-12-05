/* Học Lịch Sử V7.1 — Bài SGK đầy đủ (02/12/2026, theo yêu cầu chủ dự án: menu Sách giáo khoa mới chủ yếu là đầu mục).
   Bấm một bài trong Sách giáo khoa Lịch sử → cửa sổ bài (v58.js) mở như cũ; nếu bài đã có bài viết đầy đủ
   (static/v71/sgk/lop<g>/bai-<so>.html, 2.500–4.000 chữ, có ghi chú nguồn) thì bài viết thay cho khối gạch đầu dòng.
   Giữ nguyên: tóm tắt, Ghi nhớ, Câu hỏi ôn tập, nút Bài trước / Bài tiếp theo, nút timeline, sa bàn.
   Ghi chú nguồn đánh số và tự liên kết tên nhân vật bằng HLS_NOI_DUNG.trangTri (giống bài chuyên đề V6.6).
   Mục lục static/v71/sgk/muc-luc.json do vietsu/tools/build_sgk_bai.py sinh ra. */
(function(){
'use strict';
const THU_MUC='static/v71/sgk/';
let mucLuc=null;const bai=new Map();
function layMucLuc(){
 if(!mucLuc)mucLuc=fetch(THU_MUC+'muc-luc.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null)
  .then(j=>(j&&j.bai)||{}).catch(()=>({}));
 return mucLuc;
}
function layBai(tep,v){
 if(!bai.has(tep))bai.set(tep,fetch(THU_MUC+tep+'?v='+encodeURIComponent(v||'')).then(r=>r.ok?r.text():'').catch(()=>''));
 return bai.get(tep);
}
function chen(doc,ma,html){
 if(!doc.isConnected||doc.dataset.v71==='1')return;
 const d=document.createElement('div');d.className='hls-bai hls-bai-v71';d.dataset.hlsBo=ma;d.innerHTML=html;
 const muc=doc.querySelector('.vs58-muc');
 if(muc)muc.replaceWith(d);else doc.insertBefore(d,doc.querySelector('.vs58-nho,.vs58-cho,.vs58-nut,.vs58-chu'));
 const cho=doc.querySelector('.vs58-cho');if(cho)cho.remove();
 doc.dataset.v71='1';
 try{window.HLS_NOI_DUNG&&window.HLS_NOI_DUNG.trangTri(d,ma);}catch(e){console.warn('V7.1 ghi chú',e);}
 // Danh sách ghi chú nguồn đặt sau Ghi nhớ và Câu hỏi ôn tập, trước dòng hướng dẫn mở SGK.
 const gc=d.querySelector(':scope > .hls-gc-ds');
 if(gc){const chu=doc.querySelector(':scope > .vs58-chu');if(chu)doc.insertBefore(gc,chu);}
}
let hen=0;
function xem(){
 hen=0;
 const body=document.getElementById('modalbody');if(!body)return;
 const doc=body.querySelector('.vs58-doc[data-ma]:not([data-v71])');if(!doc)return;
 const ma=doc.dataset.ma;doc.dataset.v71='cho';
 layMucLuc().then(ml=>{
  const t=ml[ma];if(!t){doc.dataset.v71='khong';return;}
  return layBai(t.tep,t.v).then(h=>{if(h)chen(doc,ma,h);else doc.dataset.v71='khong';});
 }).catch(e=>{doc.dataset.v71='khong';console.warn('V7.1 bài SGK',e);});
}
function batDau(){
 const body=document.getElementById('modalbody');if(!body)return;
 new MutationObserver(()=>{if(!hen)hen=requestAnimationFrame(xem);}).observe(body,{childList:true});
 xem();
 // Mục lục lớp: bài có bài viết đầy đủ ghi "Bài đầy đủ" thay cho "Đã biên soạn".
 const toc=document.getElementById('v22Toc');
 if(toc){
  const nhan=()=>layMucLuc().then(ml=>{
   toc.querySelectorAll('.v22-lesson[data-v22-id]').forEach(nut=>{
    const x=ml[nut.dataset.v22Id];const s=nut.querySelector('.v22-lesson-content small');
    if(x&&s&&/^Đã biên soạn/.test(s.textContent))s.textContent=s.textContent.replace(/^Đã biên soạn/,'Bài đầy đủ · '+x.so_chu.toLocaleString('vi-VN')+' chữ');
   });});
  new MutationObserver(()=>setTimeout(nhan,0)).observe(toc,{childList:true});
  nhan();
 }
}
window.HLS_SGK_V71={mucLuc:layMucLuc,bai:(ma)=>layMucLuc().then(ml=>ml[ma]?layBai(ml[ma].tep,ml[ma].v):'')};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',batDau);else batDau();
})();
