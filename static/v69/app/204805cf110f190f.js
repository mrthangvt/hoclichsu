
(function(){
  const EXTRA_HAN = {tan:'秦朝',tayhan:'西漢',donghan:'東漢',dongngo:'東吳',tuy:'隋朝',duong:'唐朝',lieu:'遼朝',tayha:'西夏',namviet:'南越',bactong:'北宋',song:'宋朝',han:'漢朝',tuyen:'隋朝',tong:'宋朝'};
  const HAN = Object.assign({}, (typeof DYNASTY_SEALS==='object'?DYNASTY_SEALS:{}), EXTRA_HAN);
  const htmlEscape = s => String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const originalRender = window.renderModal;
  window.renderModal = function(){
    originalRender.apply(this,arguments);
    if(typeof modalType !== 'function'||modalType()!=='dynasty'||!HAN[active])return;
    const heading=document.getElementById('modtitle');if(!heading)return;
    const label=heading.textContent;
    heading.innerHTML='<span class="v31-modal-han" aria-label="Tên Hán">'+htmlEscape(HAN[active])+'</span><span class="v31-modal-name">'+htmlEscape(label)+'</span>';
  };
  function clearSchoolSelection(){
    document.querySelectorAll('#v21Grades button').forEach(b=>b.classList.remove('active'));
  }
  const originalShowSection=window.showSection;
  window.showSection=function(section){if(section!=='school')clearSchoolSelection();return originalShowSection.apply(this,arguments)};
  const originalShowCharacters=window.showCharacters;
  if(typeof originalShowCharacters==='function')window.showCharacters=function(){clearSchoolSelection();return originalShowCharacters.apply(this,arguments)};
  const originalShowSpaces=window.showSpaces;
  if(typeof originalShowSpaces==='function')window.showSpaces=function(){clearSchoolSelection();return originalShowSpaces.apply(this,arguments)};
  // Don't clear the selected class during same-section grade selection.
  function syncMobileBrand(){
    const pairs=[['siteBrandHan','v31MobileHan'],['siteBrandName','v31MobileName'],['siteBrandSlogan','v31MobileSlogan']];
    for(const [from,to] of pairs){const src=document.getElementById(from),dst=document.getElementById(to);if(src&&dst)dst.textContent=src.textContent;}
  }
  syncMobileBrand();
  if(window.MutationObserver){
    const monitor=new MutationObserver(syncMobileBrand);
    for(const id of ['siteBrandHan','siteBrandName','siteBrandSlogan']){const n=document.getElementById(id);if(n)monitor.observe(n,{subtree:true,childList:true,characterData:true});}
  }
  function normalize(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();}
  const kindLabels={dynasty:'Triều đại / thời kỳ',person:'Nhân vật lịch sử',battle:'Trận chiến',lesson:'Bài học lịch sử',year:'Mốc thời gian'};
  let resultRows=[];
  function buildIndex(){
    const rows=[];
    if(typeof details==='object')for(const [id,d] of Object.entries(details))if(d&&d.name)rows.push({id,title:d.name,sub:d.period||d.desc||'',kind:'dynasty'});
    if(typeof persons==='object')for(const [id,p] of Object.entries(persons))if(p&&p.name)rows.push({id,title:p.name,sub:p.period||p.role||'',kind:'person'});
    if(typeof battles==='object')for(const [id,b] of Object.entries(battles))if(b&&b.name)rows.push({id,title:b.name,sub:b.period||'',kind:'battle'});
    if(typeof V21_LESSONS==='object')for(const [grade,lessons] of Object.entries(V21_LESSONS))for(const l of (lessons||[]))rows.push({id:l.id,title:l.title,sub:'Sách lịch sử lớp '+grade,kind:'lesson'});
    if(typeof eras==='object')for(const e of eras)for(const el of [...(e.v||[]),...(e.c||[])])rows.push({id:String(e.y),title:el[0],sub:'Năm '+(e.y<0?Math.abs(e.y)+' TCN':e.y),kind:'year',year:e.y});
    return rows;
  }
  let index=[];
  function selectResult(r){
    const input=document.getElementById('v31SearchInput'),list=document.getElementById('v31SearchResults');
    if(list)list.hidden=true;if(input)input.blur();
    if(r.kind==='lesson'&&typeof v21OpenLesson==='function'){v21OpenLesson(r.id);return;}
    if(r.kind==='year'){
      if(typeof showSection==='function')showSection('main');
      if(typeof goYear==='function')window.setTimeout(()=>goYear(r.year),70);
      return;
    }
    if(typeof openItem==='function')openItem(r.id);
  }
  window.v31SearchChanged=function(){
    const input=document.getElementById('v31SearchInput'),list=document.getElementById('v31SearchResults');if(!input||!list)return;
    const query=normalize(input.value.trim());if(query.length<2){list.hidden=true;resultRows=[];return;}
    if(!index.length)index=buildIndex();
    const ranked=index.map(r=>{const name=normalize(r.title),sub=normalize(r.sub);let score=name===query?0:name.startsWith(query)?1:name.includes(query)?2:sub.includes(query)?4:100;return {r,score};}).filter(x=>x.score<100);
    ranked.sort((a,b)=>a.score-b.score||a.r.title.length-b.r.title.length);
    const used=new Set();resultRows=[];
    for(const {r} of ranked){const key=r.kind+':'+r.id;if(used.has(key))continue;used.add(key);resultRows.push(r);if(resultRows.length>=10)break;}
    list.replaceChildren();list.hidden=false;
    if(!resultRows.length){const empty=document.createElement('div');empty.className='v31-search-empty';empty.textContent='Chưa tìm thấy kết quả. Thử tìm theo tên triều đại, nhân vật hoặc sự kiện.';list.append(empty);return;}
    resultRows.forEach((r,i)=>{
      const btn=document.createElement('button');btn.type='button';btn.className='v31-search-item';
      const content=document.createElement('span'),name=document.createElement('strong'),desc=document.createElement('small');name.textContent=r.title;desc.textContent=kindLabels[r.kind]+' · '+(r.sub||'Xem nội dung');content.append(name,desc);btn.append(content);
      const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';btn.append(arrow);btn.onclick=()=>selectResult(r);list.append(btn);
    });
  };
  window.v31SubmitSearch=function(event){if(event)event.preventDefault();window.v31SearchChanged();if(resultRows.length)selectResult(resultRows[0]);return false};
  const input=document.getElementById('v31SearchInput');if(input){input.addEventListener('keydown',e=>{if(e.key==='Escape'){document.getElementById('v31SearchResults').hidden=true;input.blur();}});}
  document.addEventListener('pointerdown',e=>{const root=document.getElementById('v31SearchRoot');const list=document.getElementById('v31SearchResults');if(root&&list&&!root.contains(e.target))list.hidden=true;});
  // Popup defaults to Full on new open; manual sizing remains available.
  try{setModalView('full')}catch(_){ }
})();
