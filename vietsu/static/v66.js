/* Học Lịch Sử V6.6 — Bài chuyên đề đầy đủ cho các thời kỳ trên Dòng thời gian.
   Bấm một thời kỳ (ví dụ Nhà Lý) → tab Tổng quan, khối "CHUYÊN ĐỀ SỬ LIỆU" hiện bài khảo cứu đầy đủ
   (static/v66/chuyen-de/<mã>.html) thay cho đoạn tóm tắt ngắn. Không thêm khối, tab hay nút mới:
   bài nằm đúng chỗ của bài chuyên đề CMS (v60-cms.js), dùng cùng kiểu chữ .hls-bai (v64.css),
   cùng cách đánh số ghi chú nguồn và tự liên kết tên nhân vật (HLS_NOI_DUNG.trangTri).
   Thứ tự ưu tiên: bài chuyên đề đã sửa trong CMS (/admin) > bài V6.6 > đoạn tóm tắt cũ.
   Mục lục static/v66/chuyen-de/muc-luc.json do vietsu/tools/build_chuyen_de.py sinh ra. */
(function(){
'use strict';
const THU_MUC='static/v66/chuyen-de/';
let mucLuc=null;const bai=new Map();

function layMucLuc(){
 if(!mucLuc)mucLuc=fetch(THU_MUC+'muc-luc.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null)
  .then(j=>({bai:(j&&j.bai)||{},bi_danh:(j&&j.bi_danh)||{}})).catch(()=>({bai:{},bi_danh:{}}));
 return mucLuc;
}
// Mã hồ sơ → [mã tệp bài, thông tin] (mã có thể là bí danh, ví dụ le-so → leso).
function timBai(ml,ma){const goc=ml.bai[ma]?ma:ml.bi_danh[ma];return goc&&ml.bai[goc]?[goc,ml.bai[goc]]:null;}
function layBai(ma,v){
 if(!bai.has(ma))bai.set(ma,fetch(THU_MUC+encodeURIComponent(ma)+'.html?v='+encodeURIComponent(v||''))
  .then(r=>r.ok?r.text():'').catch(()=>''));
 return bai.get(ma);
}
// CMS đã có bài chuyên đề cho mục này thì để v60-cms.js hiển thị bài đó.
function cmsCoBai(ma){
 try{const va=window.HLS_CMS&&window.HLS_CMS.banVa();return !!(va&&va['trieu-dai']&&va['trieu-dai'][ma]&&va['trieu-dai'][ma].bai);}
 catch(_){return false;}
}
function dangMo(){
 const ov=document.getElementById('overlay');
 if(!ov||!ov.classList.contains('show'))return null;
 const ma=typeof active!=='undefined'?active:null;
 if(!ma||typeof modalType!=='function'||modalType()!=='dynasty')return null;
 if(typeof tab!=='undefined'&&tab!=='overview')return null;
 return ma;
}
function chen(ma,html){
 const body=document.getElementById('modalbody');
 if(!body||dangMo()!==ma||cmsCoBai(ma))return;
 if(body.querySelector('.hls-bai[data-hls-bo="'+CSS.escape(ma)+'"]'))return;
 let st=[...body.querySelectorAll('.v34-study')].find(x=>!x.querySelector('.v34-person-head'));
 if(!st){
  st=document.createElement('section');st.className='v34-study';
  st.innerHTML='<div class="v34-overline">CHUYÊN ĐỀ SỬ LIỆU</div><h2></h2>';
  st.querySelector('h2').textContent=(typeof details!=='undefined'&&details[ma]&&details[ma].name)||'';
  body.insertBefore(st,body.firstChild);
 }
 st.querySelectorAll(':scope > p:not(.v34-source)').forEach(p=>p.remove());   // bỏ đoạn tóm tắt cũ, giữ dòng nguồn
 const d=document.createElement('div');d.className='hls-bai hls-bai-v66';d.dataset.hlsBo=ma;d.innerHTML=html;
 st.insertBefore(d,st.querySelector(':scope > .v34-people-wrap, :scope > .v34-source'));
 try{window.HLS_NOI_DUNG&&window.HLS_NOI_DUNG.trangTri(d,ma);}catch(e){console.warn('V6.6 ghi chú',e);}
}
let hen=0;
function xem(){
 hen=0;const ma=dangMo();if(!ma)return;
 layMucLuc().then(ml=>{
  const t=timBai(ml,ma);if(!t)return;
  return Promise.resolve(window.HLS_CMS_SAN).then(()=>layBai(t[0],t[1].v)).then(h=>{if(h)chen(ma,h);});
 }).catch(e=>console.warn('V6.6 chuyên đề',e));
}
function batDau(){
 const body=document.getElementById('modalbody'),ov=document.getElementById('overlay');
 if(!body||!ov)return;
 const goi=()=>{if(!hen)hen=requestAnimationFrame(xem);};
 new MutationObserver(goi).observe(body,{childList:true});
 new MutationObserver(goi).observe(ov,{attributes:true,attributeFilter:['class']});
 goi();
}
// Cho CMS (/admin) đọc bài làm nội dung gốc để biên tập tiếp.
window.HLS_CHUYEN_DE_V66={
 cacMa:()=>layMucLuc().then(ml=>[...Object.keys(ml.bai),...Object.keys(ml.bi_danh)]),
 bai:(ma)=>layMucLuc().then(ml=>{const t=timBai(ml,ma);return t?layBai(t[0],t[1].v):'';})};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',batDau);else batDau();
})();
