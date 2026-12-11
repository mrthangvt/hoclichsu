/* HỌC LỊCH SỬ V4.1: trải nghiệm offline, truy cập bàn phím, bài học đã duyệt */
(function(){
 'use strict';
 const offline = location.protocol === 'file:';
 const $ = (sel,scope=document)=>scope.querySelector(sel);
 const esc = v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const lessons=window.VS39_OFFLINE_LESSONS||{};
 function list(){try{return Object.values(window.V21_LESSONS||V21_LESSONS).flat()}catch(_){return []}}
 function initOfflineLessons(){
  if(!offline||!Object.keys(lessons).length)return;
  const byId=new Map(list().map(x=>[x.id,x]));
  for(const [id,entry] of Object.entries(lessons)){
   const l=byId.get(id); if(!l)continue;
   l.has_content=true; l.status='Đã có bài học'; l.summary=entry.summary||l.summary;
  }
  const prev=window.v22OpenLesson;
  if(typeof prev!=='function')return;
  window.v22OpenLesson=function(id){
   const l=lessons[id];if(!l)return prev(id);
   const ov=$('#overlay');if(!ov)return prev(id);
   $('#modtype').textContent='SÁCH GIÁO KHOA LỊCH SỬ · LỚP '+l.grade;
   $('#modtitle').textContent=l.title||'Bài học';
   $('#moddesc').textContent=l.chapter||'';
   const tabs=$('#tabs');if(tabs)tabs.innerHTML='';
   let body='<div class="panel"><h3>'+esc(l.title)+'</h3><p>'+esc(l.summary||'')+'</p></div>';
   if(l.key_points?.length)body+='<div class="panel"><h3>Ý chính cần nhớ</h3><ul>'+l.key_points.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>';
   body+='<div class="panel vs-lesson-body">'+(l.content_html||'')+'</div>';
   if(l.review_questions?.length)body+='<div class="panel"><h3>Tự ôn tập</h3><ol>'+l.review_questions.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></div>';
   if(l.sources?.length)body+='<div class="panel"><h3>Nguồn tham khảo</h3><ul>'+l.sources.map(x=>'<li>'+esc(x.title||x.url||'')+'</li>').join('')+'</ul></div>';
   $('#modalbody').innerHTML=body;
   ov.classList.add('show');document.body.style.overflow='hidden';
   try{setModalView('full')}catch(_){ };
   const bodyEl=$('#modalbody');if(bodyEl)bodyEl.scrollTop=0;
  };
 }
 function initSearchKeyboard(){
  const input=$('#v31SearchInput');
  if(input){input.setAttribute('aria-keyshortcuts','Control+K Meta+K')}
  document.addEventListener('keydown',e=>{
    const key=e.key.toLowerCase();
    if((e.ctrlKey||e.metaKey)&&key==='k'&&input){e.preventDefault();
      try{window.showSection?.('main')}catch(_){};input.focus();input.select();return;
    }
    if(e.key==='Escape'&&input&&document.activeElement===input){
      const panel=$('#v31SearchResults');if(panel)panel.hidden=true;
      input.blur();
    }
  });
 }
 function initOfflineNotice(){
   if(!offline)return;
   const hero=$('#mainHistory header.hero');if(!hero||$('#vs39OfflineNote'))return;
   const p=document.createElement('p');p.id='vs39OfflineNote';p.className='vs39-offline-note';
   p.textContent='Bản lưu ngoại tuyến · Dữ liệu được lưu tại thời điểm xuất bản V4.2; bản đồ nền trực tuyến và chức năng tài khoản cần kết nối Internet.';
   hero.append(p);
 }
 function initOfflineLinks(){
  if(!offline)return;
  document.addEventListener('click',e=>{
   const a=e.target.closest?.('a[href]');if(!a)return;
   const href=a.getAttribute('href')||'';
   if(!href.startsWith('/')||href.startsWith('//'))return;
   if(/^\/(?:nhan-vat|sach-giao-khoa|bai-viet)(?:\/|$)/.test(href)){
    e.preventDefault();
    const s=href.split('/').filter(Boolean);
    if(s[0]==='nhan-vat'&&s[1]){
      try{const found=Object.entries(window.persons||persons).find(([id,p])=>String(p.slug||'')===s[1]);if(found){window.openItem?.(found[0]);return}}catch(_){ }
    }
    if(s[0]==='sach-giao-khoa'){
      const g=Number((s[1]||'').replace('lop-',''))||undefined;
      if(typeof window.showSchool==='function'){showSchool(g);return}
    }
    alert('Trang này có đường dẫn SEO khi sử dụng website trực tuyến. Bản offline chưa có trang riêng; hãy mở bài học hoặc hồ sơ từ menu trong ứng dụng.');
   }
  });
 }
 function init(){initOfflineLessons();initSearchKeyboard();initOfflineNotice();initOfflineLinks()}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
