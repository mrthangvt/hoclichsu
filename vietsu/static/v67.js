/* Học Lịch Sử V6.7 — theo yêu cầu chủ dự án (01/12/2026). Đi cùng v67.css.
   1) Tiêu đề lớn của các mục (Khám phá dòng lịch sử, Chủ tịch Hồ Chí Minh, Nhân vật lịch sử, Không gian lịch sử,
      Bảo tàng quân sự, Bộ đề ôn Sử, Sách giáo khoa Lịch sử) viết chữ thư pháp: chữ IN HOA đổi sang Chữ Hoa Đầu Từ,
      vì chữ thư pháp viết in hoa toàn bộ rất khó đọc. Tiêu đề sửa trong CMS cũng được đổi theo.
   2) Ghi chú trích dẫn chỉ ghi sách và trang: bỏ chữ “PDF” (“tr. PDF 47” → “tr. 47”), bỏ câu “Số trang ghi theo tệp PDF.”
      và “(bản điện tử … trang)”. Áp cho mọi nội dung hiện ra, kể cả bài mới đăng từ CMS (/admin). */
(function(){
'use strict';
const TIEU_DE='.hero h1,.hcm-intro>h2,.v25-characters-header h1,.v23-spaces-header h1,.v21-school-header h1,.vs52-exam-head h1,.vs65-head h1';

/* ---------- 1. Tiêu đề thư pháp ---------- */
function hoaDauTu(t){
 return t.toLocaleLowerCase('vi').replace(/(^|[\s\-–—·(“"'])(\p{L})/gu,(m,a,c)=>a+c.toLocaleUpperCase('vi'));
}
function doiTieuDe(){
 document.querySelectorAll(TIEU_DE).forEach(h=>{
  // Chỉ đổi tiêu đề chỉ có chữ (không chứa thẻ con), toàn chữ in hoa.
  if(!h.children.length){
   const t=h.textContent;
   if(/\p{Lu}/u.test(t)&&t===t.toLocaleUpperCase('vi')){const m=hoaDauTu(t);if(m!==t)h.textContent=m;}
  }
  if(!h.hasAttribute('data-hls-tp'))h.setAttribute('data-hls-tp','');
 });
}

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
 doiTieuDe();
 ds.forEach(n=>{if(n.isConnected)lamSach(n);});
}
function batDau(){
 doiTieuDe();
 document.documentElement.classList.remove('hls-tp-cho');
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
