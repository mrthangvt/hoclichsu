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

/* SEO theo địa chỉ thật. Trang tĩnh đã có head riêng từ build_seo.py; khi đổi URL bằng
   History API chỉ lấy seo.json nhỏ, giữ nguyên giao diện/cửa sổ/EXP. Với bài CMS, URL
   /bai-viet-su/<slug>/ là lối đọc trong ứng dụng; canonical giữ URL HTML công khai
   /bai-viet/<slug> hiện có (không tạo hai bản SEO cạnh tranh). */
const SEO_SELECTOR='title,link[rel="canonical"],meta[name="description"],meta[name="robots"],meta[property^="og:"],meta[name^="twitter:"],script[type="application/ld+json"]';
const SEO_WEB=/^https?:$/.test(location.protocol);
const SEO_GOC=(window.HLS_GOC||'/').replace(/\/?$/,'/');
const SEO_CACHE=new Map();
let seoPath=location.pathname,seoTitle='',seoSeq=0;
function seoRoute(path){
 if(!path.startsWith(SEO_GOC))return null;
 const d=path.slice(SEO_GOC.length);
 if(d.includes('.')||d.includes('//'))return null;
 return d?d.replace(/\/?$/,'/'):'';
}
function seoHead(doc){
 return [...doc.head.querySelectorAll(SEO_SELECTOR)].map(n=>n.outerHTML).join('');
}
function seoValid(doc){
 return !!(doc.head.querySelector('link[rel="canonical"][href]')&&doc.head.querySelector('title'));
}
function seoParse(head){
 return new DOMParser().parseFromString('<!doctype html><html><head>'+head+'</head><body></body></html>','text/html');
}
function seoApply(doc){
 if(!seoValid(doc))return false;
 const tags=[...doc.head.querySelectorAll(SEO_SELECTOR)];
 document.head.querySelectorAll(SEO_SELECTOR).forEach(n=>{if(n.tagName!=='TITLE')n.remove();});
 for(const n of tags){
  if(n.tagName==='TITLE'){seoTitle=n.textContent;document.title=seoTitle;}
  else document.head.appendChild(document.importNode(n,true));
 }
 return true;
}
function seoClear(){
 // Không giữ canonical/schema/ảnh của route cũ trong lúc lấy route mới.
 // Giữ robots của môi trường cho tới khi có metadata đáng tin cậy (Pages là noindex).
 document.head.querySelectorAll(SEO_SELECTOR).forEach(n=>{
  if(n.tagName!=='TITLE'&&!n.matches('meta[name="robots"]'))n.remove();
 });
 seoTitle='';
}
async function seoLoad(path){
 const d=seoRoute(path);if(d===null)return null;
 const bai=d.match(/^bai-viet-su\/([^/]+)\/$/);
 if(bai&&SEO_GOC==='/'){
  const r=await fetch('/bai-viet/'+bai[1],{cache:'no-cache',credentials:'same-origin'});
  if(r.status===404)return {missing:true};
  if(!r.ok)return null;
  const doc=new DOMParser().parseFromString(await r.text(),'text/html');
  if(!seoValid(doc))return null;
  const canonical=new URL(doc.head.querySelector('link[rel="canonical"]').href,location.origin);
  if(canonical.pathname.replace(/\/$/,'')!=='/bai-viet/'+bai[1])return null;
  return {head:seoHead(doc)};
 }
 const r=await fetch(SEO_GOC+d+'seo.json',{cache:'no-cache',credentials:'same-origin'});
 if(!r.ok)return null;
 const data=await r.json();
 if(data.route!==d||typeof data.head!=='string')return null;
 return {head:data.head};
}
function seoKhoiDong(){
 if(!SEO_WEB)return;
 if(seoValid(document)){
  SEO_CACHE.set(seoPath,seoHead(document));
  seoTitle=document.title;
 }
}
function capNhatSEO(){
 if(!SEO_WEB||location.pathname===seoPath)return;
 const path=location.pathname,lan=++seoSeq;
 seoPath=path;seoClear();
 const cached=SEO_CACHE.get(path);
 if(cached&&seoApply(seoParse(cached)))return;
 seoLoad(path).then(data=>{
  if(lan!==seoSeq||location.pathname!==path||!data)return;
  if(data.missing){
   document.head.querySelectorAll('meta[name="robots"]').forEach(n=>n.remove());
   const m=document.createElement('meta');m.name='robots';m.content='noindex,follow';document.head.appendChild(m);
   return;
  }
  const doc=seoParse(data.head);
  if(seoApply(doc))SEO_CACHE.set(path,data.head);
 }).catch(()=>{/* lỗi mạng: không tái sử dụng metadata sai của mục trước */});
}

let hen=0;
function datTieuDe(){
 hen=0;
 if(SEO_WEB&&seoTitle&&seoPath===location.pathname){if(document.title!==seoTitle)document.title=seoTitle;return;}
 const goc=(window.HLS_GOC||'/'),p=decodeURIComponent(location.pathname);
 if(!SEO_WEB&&location.pathname===DUONG0&&OG&&p!==goc){if(document.title!==OG)document.title=OG;return;}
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
 seoKhoiDong();
 window.addEventListener('popstate',()=>{capNhatSEO();goi();});
 const ps=history.pushState;history.pushState=function(){const r=ps.apply(this,arguments);capNhatSEO();goi();return r;};
 const rs=history.replaceState;history.replaceState=function(){const r=rs.apply(this,arguments);capNhatSEO();goi();return r;};
 goi();
}
function batDau(){dat();theoDoi();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',batDau);else batDau();
})();
