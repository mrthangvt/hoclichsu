

'use strict';
// V2.6: refined light/dark theming, menu polish and editorial source prep.
const V25_ALIASES={
  tran:['nhà trần','trần','mông','nguyên','bạch đằng 1288'],
  ly:['nhà lý','lý thường kiệt','đại việt thời lý','tống – đại việt'],
  tayson:['tây sơn','quang trung','nguyễn huệ','rạch gầm','ngọc hồi','xiêm'],
  ngo:['nhà ngô','ngô quyền','bạch đằng 938','buổi đầu độc lập'],
  dinh:['đinh bộ lĩnh','nhà đinh','đinh – tiền lê'],
  tienle:['tiền lê','lê hoàn','đinh – tiền lê'],
  vanlang:['văn lang','hùng vương','dựng nước'],
  aulac:['âu lạc','an dương vương','cổ loa'],
  leso:['lê sơ','lê thánh tông','khởi nghĩa lam sơn'],
  mac:['nhà mạc','mạc đăng dung'],
  letrung:['lê trung hưng','trịnh – nguyễn','trịnh nguyễn'],
  nguyenvn:['nhà nguyễn','triều nguyễn','minh mạng','tự đức','pháp xâm lược'],
  vnmodern:['kháng chiến chống pháp','chống mỹ','điện biên phủ','hiệp định paris','cách mạng tháng tám']
};
const V25_CHARACTER_SLUGS={quangtrung:'quang-trung-nguyen-hue',hungdao:'tran-hung-dao',nhantong:'tran-nhan-tong',hotatliet:'hot-tat-liet',ngothisi:'ngo-thi-si',lythuongkiet:'ly-thuong-kiet',baochung:'bao-chung'};
function v25Slug(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')}
function v25PersonSlug(id){return V25_CHARACTER_SLUGS[id]||v25Slug(persons[id]?.name||id)}
function v25PersonUrl(id){return ['http:','https:'].includes(location.protocol)?'/nhan-vat/'+encodeURIComponent(v25PersonSlug(id)):'#ho-so='+encodeURIComponent(id)}
function v25RenderCharacters(){
 const term=(document.getElementById('v25CharacterSearch')?.value||'').toLocaleLowerCase('vi');
 const rows=Object.entries(persons).filter(([id,p])=>p&&p.name&&([p.name,p.period||'',p.role||''].join(' ').toLocaleLowerCase('vi').includes(term))).sort((a,b)=>a[1].name.localeCompare(b[1].name,'vi'));
 const grid=document.getElementById('v25CharacterGrid'),count=document.getElementById('v25CharacterCount');if(!grid)return;
 if(count)count.textContent=rows.length+' nhân vật';
 grid.innerHTML=rows.map(([id,p])=>`<button class="v25-char-card" onclick="openItem('${id}')" title="Xem hồ sơ ${safe(p.name)}"><span class="v25-char-avatar">${safe(p.name.trim().charAt(0))}</span><span class="v25-char-info"><b>${safe(p.name)}</b><small>${safe(p.period||'Đang cập nhật niên đại')}</small><em>${safe(p.role||'Nhân vật lịch sử')}</em></span></button>`).join('')||'<p>Không có nhân vật phù hợp. Thử từ khóa khác.</p>';
}
function v25RelatedLessons(id){
 const all=Object.values(V21_LESSONS).flat();const words=V25_ALIASES[id]||[];
 return all.map(l=>{let score=0;const title=(l.toc_title||l.title||'').toLocaleLowerCase('vi');if(l.entity_id===id)score+=50;for(const w of words){if(title.includes(w.toLocaleLowerCase('vi')))score+=w.length>=9?20:8}return {lesson:l,score}}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.lesson.grade-b.lesson.grade).slice(0,12).map(x=>x.lesson);
}
function v25OpenLessonFromPopup(id){const lesson=Object.values(V21_LESSONS).flat().find(l=>l.id===id);if(!lesson)return;showSchool(Number(lesson.grade));v22OpenLesson(id)}
function v25RelatedPanel(id){let lessons=v25RelatedLessons(id);const panel=document.createElement('div');panel.className='panel v25-related';
 const title=document.createElement('h3');title.textContent='Học liệu liên quan trong Sách giáo khoa';panel.append(title);
 const intro=document.createElement('p');intro.textContent='Các bài có liên quan về nhân vật, triều đại hoặc sự kiện. Đây là mục lục học liệu tham khảo; nội dung chuyên sâu tiếp tục được biên tập.';panel.append(intro);
 if(!lessons.length){const p=document.createElement('p');p.textContent='Chưa có bài học được đối chiếu trực tiếp với triều đại này.';panel.append(p);return panel;}
 lessons.slice(0,8).forEach(l=>{const row=document.createElement('div');row.className='v25-related-row';const content=document.createElement('div');const name=document.createElement('strong');name.textContent=l.toc_title||l.title;const meta=document.createElement('small');meta.textContent='Lớp '+l.grade+' · '+(l.chapter||l.part||'Lịch sử');content.append(name,meta);const btn=document.createElement('button');btn.textContent='Đọc bài ↗';btn.onclick=()=>v25OpenLessonFromPopup(l.id);row.append(content,btn);panel.append(row)});
 return panel;
}
function showCharacters(){
 ['mainHistory','hcmHistory','schoolHistory','spacesHistory'].forEach(id=>{const el=document.getElementById(id);if(el)el.hidden=true});
 document.getElementById('charactersHistory').hidden=false;
 v23MarkNav('characters');document.querySelector('.crumb').innerHTML='HỌC LỊCH SỬ <b>/</b> Nhân vật lịch sử';v24UpdateHeader('characters');v25RenderCharacters();window.scrollTo({top:0,behavior:'smooth'});
}
const v25ShowSectionPrev=showSection;
showSection=function(section){document.getElementById('charactersHistory').hidden=true;if(section==='characters')return showCharacters();return v25ShowSectionPrev(section)};
const v25ShowSpacesPrev=showSpaces;
showSpaces=function(){document.getElementById('charactersHistory').hidden=true;const output=v25ShowSpacesPrev();const choice=document.getElementById('v24MapMode');if(choice?.value==='osm'||choice?.value==='carto'||choice?.value==='esri'){v24SetMapMode(choice.value)}return output};
const v25ShowSchoolPrev=showSchool;
showSchool=function(grade){document.getElementById('charactersHistory').hidden=true;return v25ShowSchoolPrev(grade)};
const v25RenderModalPrev=renderModal;
renderModal=function(){v25RenderModalPrev();const kind=modalType(),body=document.getElementById('modalbody');if(!body)return;
 if(kind==='dynasty')body.append(v25RelatedPanel(active));
 if(kind==='person'&&tab==='overview'){
  const id=active,link=document.createElement('a');
  link.className='v25-profile-link';link.href=v25PersonUrl(id);
  link.textContent='↗ Xem hồ sơ độc lập · /nhan-vat/'+v25PersonSlug(id);
  if(!['http:','https:'].includes(location.protocol)){
    link.href='#ho-so='+encodeURIComponent(id);
    link.onclick=e=>{e.preventDefault();v24WriteHash('ho-so',id)};
  }else{link.target='_blank';link.rel='noopener'}
  const holder=body.querySelector('.v24-article-header .panel')||body;
  holder.append(link);
 }
};
const v25PriorShare=v24CurrentShareLink;
v24CurrentShareLink=function(){if(active&&persons[active]&&['http:','https:'].includes(location.protocol))return new URL(v25PersonUrl(active),location.origin).href;return v25PriorShare()};
function v25InstallHelp(){
 const b=`<div class="panel"><h3>Ứng dụng Học Lịch Sử trên điện thoại</h3><p><b>Hiện tại:</b> Đây là bản chạy offline để thử giao diện V2.9. Chưa phát hành trên Google Play hoặc App Store, nên không có mã QR tải thật.</p><p><b>Khi triển khai website:</b> Trên iPhone mở Safari → Chia sẻ → Thêm vào Màn hình chính. Trên Android mở Chrome → menu → Cài đặt ứng dụng (nếu trình duyệt hỗ trợ). Khi đó có thể tạo mã QR trỏ đến tên miền thực.</p><p>Tài khoản cửa hàng ứng dụng và gói cài đặt Android/iOS là bước phát triển tiếp theo.</p></div>`;
 v21OpenCustomModal('ỨNG DỤNG DI ĐỘNG','Học Lịch Sử trên điện thoại',b);
}
// Default OSM online; local file and no-network usage retain the embedded vector preview.
const v25MapDefault=document.getElementById('v24MapMode');if(v25MapDefault)v25MapDefault.value='osm';
try{v25RenderCharacters()}catch(e){console.warn('Danh sách nhân vật chưa sẵn sàng:',e)}


/* V2.6 helpers */
function v26AuthNote(){alert('Chức năng Đăng ký/Đăng nhập là khung giao diện chờ triển khai ở bản online. Khi lên tên miền, nút này có thể kết nối tài khoản người dùng, lưu tiến trình học và đồng bộ học liệu.')}
(function(){
  try{
    const note='Nguồn tham khảo biên tập tương lai: zhonghua.5000yan.com (Trung Quốc).';
    window.V26_EDITORIAL_SOURCE = note;
  }catch(_){ }
})();
