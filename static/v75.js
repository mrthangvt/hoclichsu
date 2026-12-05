/* Học Lịch Sử V7.5 — cột menu trái: kéo mép cột để đổi độ rộng, kéo hẹp (hoặc bấm nút ‹ ›) để thu gọn chỉ còn logo
   và biểu tượng menu (02/12/2026, chủ dự án). Lưu localStorage hls_cot (số px; 128 = thu gọn). Kiểu: static/v75.css. */
(function(){
 'use strict';
 const GON=128,MIN_RONG=200,MAX=340,MAC_DINH=250,K='hls_cot';
 const h=document.documentElement;
 const laMay=()=>matchMedia('(min-width:761px)').matches;
 let rong=MAC_DINH,truocGon=MAC_DINH;
 try{const v=+localStorage.getItem(K);if(v)rong=v;const t=+localStorage.getItem(K+'_mo');if(t)truocGon=t;}catch(_){}
 function ap(w,luu){
  rong=Math.round(w);h.style.setProperty('--hls-cot',rong+'px');h.classList.add('hls-cot');h.classList.toggle('hls-cot-gon',rong<=GON+4);
  if(nut){nut.textContent=rong<=GON+4?'›':'‹';const t=rong<=GON+4?'Mở rộng cột menu':'Thu gọn cột menu';nut.title=t;nut.setAttribute('aria-label',t);}
  if(luu)try{localStorage.setItem(K,String(rong));if(rong>GON+4)localStorage.setItem(K+'_mo',String(rong));}catch(_){}
  window.dispatchEvent(new Event('resize'));   // bản đồ, dòng thời gian tự đo lại
 }
 let nut=null,keo=null;
 function cai(){
  const aside=document.querySelector('.app>aside');if(!aside)return;
  // Tên mục hiện khi di chuột lúc thu gọn
  aside.querySelectorAll('.nav').forEach(b=>{if(!b.title){const s=[...b.children].find(x=>!x.classList.contains('nav-icon'));if(s)b.title=s.textContent.trim();}});
  keo=document.createElement('div');keo.className='v75-keo';keo.setAttribute('aria-hidden','true');keo.title='Kéo để đổi độ rộng cột menu';
  nut=document.createElement('button');nut.type='button';nut.className='v75-nut';
  document.body.append(keo,nut);
  nut.addEventListener('click',()=>{if(rong<=GON+4)ap(Math.max(MIN_RONG,truocGon||MAC_DINH),true);else{truocGon=rong;ap(GON,true);}});
  keo.addEventListener('dblclick',()=>ap(MAC_DINH,true));
  keo.addEventListener('pointerdown',e=>{
   if(!laMay())return;e.preventDefault();keo.setPointerCapture(e.pointerId);keo.classList.add('dang');h.classList.add('v75-dang-keo');
   const x0=e.clientX,w0=rong;let hen=0;
   const di=ev=>{const w=Math.max(GON,Math.min(MAX,w0+ev.clientX-x0));cancelAnimationFrame(hen);hen=requestAnimationFrame(()=>{h.style.setProperty('--hls-cot',Math.round(w)+'px');h.classList.add('hls-cot');h.classList.toggle('hls-cot-gon',w<170);rong=w;});};
   const tha=()=>{keo.removeEventListener('pointermove',di);keo.classList.remove('dang');h.classList.remove('v75-dang-keo');
    ap(rong<170?GON:Math.max(MIN_RONG,rong),true);};   // hẹp hơn 170 px → gọn hẳn (128 px, logo nguyên vẹn); còn lại tối thiểu 200 px
   keo.addEventListener('pointermove',di);keo.addEventListener('pointerup',tha,{once:true});keo.addEventListener('pointercancel',tha,{once:true});
  });
  let daLuu=false;try{daLuu=!!localStorage.getItem(K);}catch(_){}
  if(daLuu)ap(rong,false);
  else{   // chưa chỉnh: giữ bố cục gốc, chỉ đặt vị trí tay kéo theo độ rộng cột thật
   const dat=()=>{if(h.classList.contains('hls-cot'))return;const w=aside.getBoundingClientRect().width||MAC_DINH;rong=w;h.style.setProperty('--hls-cot',Math.round(w)+'px');nut.textContent='‹';nut.title='Thu gọn cột menu';nut.setAttribute('aria-label',nut.title);};
   dat();window.addEventListener('resize',dat);
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',cai);else cai();
})();
