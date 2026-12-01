/* Học Lịch Sử V6.7 — theo yêu cầu chủ dự án (01/12/2026). Đi cùng v67.css (chữ thư pháp tiêu đề, nền trống đồng…).
   Ghi chú trích dẫn chỉ ghi sách và trang: bỏ chữ “PDF” (“tr. PDF 47” → “tr. 47”), bỏ câu “Số trang ghi theo tệp PDF.”
      và “(bản điện tử … trang)”. Áp cho mọi nội dung hiện ra, kể cả bài mới đăng từ CMS (/admin). */
(function(){
'use strict';

/* ---------- 2. Ghi chú trích dẫn: chỉ sách + trang ---------- */
const CO_PDF=/PDF|bản điện tử/;
function sachNguon(t){
 if(!t||!CO_PDF.test(t))return t;
 return t
  .replace(/\s*Số trang (?:ghi theo|là trang của) (?:tệp|bản) PDF[^.;<]*\.?/g,'')
  .replace(/\s*\(bản điện tử \d+ trang\)/g,'')
  .replace(/\b(tr\.|trang)\s*PDF\s+/gi,'$1 ')
  .replace(/\bPDF\s+(?=\d)/g,'');
}
window.HLS_SACH_NGUON=sachNguon;
function lamSach(goc){
 if(!goc)return;
 if(goc.nodeType===3){const m=sachNguon(goc.data);if(m!==goc.data)goc.data=m;return;}
 if(goc.nodeType!==1||goc.closest&&goc.closest('script,style,textarea,input,[contenteditable="true"]'))return;
 if(!CO_PDF.test(goc.textContent)&&!goc.querySelector('[title*="PDF"]')&&!(goc.title&&CO_PDF.test(goc.title)))return;
 const di=document.createTreeWalker(goc,NodeFilter.SHOW_TEXT,{acceptNode:n=>CO_PDF.test(n.data)&&!n.parentElement.closest('script,style,textarea,[contenteditable="true"]')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
 const ds=[];while(di.nextNode())ds.push(di.currentNode);
 ds.forEach(n=>{const m=sachNguon(n.data);if(m!==n.data)n.data=m;});
 [goc,...goc.querySelectorAll('[title]')].forEach(e=>{const t=e.getAttribute&&e.getAttribute('title');if(t&&CO_PDF.test(t))e.setAttribute('title',sachNguon(t));});
}

/* ---------- Theo dõi thay đổi (gộp theo khung hình) ---------- */
let cho=new Set(),hen=0;
function xuLy(){
 hen=0;const ds=[...cho];cho.clear();
 ds.forEach(n=>{if(n.isConnected)lamSach(n);});
}
function batDau(){
 lamSach(document.body);
 new MutationObserver(rs=>{
  for(const r of rs){
   if(r.type==='characterData')cho.add(r.target);
   else if(r.type==='attributes')cho.add(r.target);
   else r.addedNodes.forEach(n=>cho.add(n));
  }
  if(!hen)hen=requestAnimationFrame(xuLy);
 }).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['title']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',batDau);else batDau();
})();
