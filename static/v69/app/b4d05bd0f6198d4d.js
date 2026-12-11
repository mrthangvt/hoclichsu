
(function(){
  const VN_IDS=new Set(['hungdao','nhantong','quangtrung','leloi','gialong','hochiminh','vonguyengiap']);
  const CN_IDS=new Set(['hotatliet','bao','qinthuyhoang','sohan','tamquoc','thoduong','genghis','hongwu','thanhdrama']);
  const safeV30 = (val)=>typeof safe==='function'?safe(String(val)):String(val).replaceAll('<','&lt;').replaceAll('>','&gt;');
  function avatar(id,p){
    let src=p.avatar||'';
    if(!src && typeof V30_IMAGE_LOOKUP==='object') src=V30_IMAGE_LOOKUP[id]||'';
    return src?`<span class="v25-char-avatar"><img src="${src}" alt="Hình minh họa ${safeV30(p.name||id)}" loading="lazy" onerror="this.parentNode.textContent='${safeV30((p.name||id).slice(0,1))}'"></span>`:`<span class="v25-char-avatar">${safeV30((p.name||id).trim().slice(0,1)||'?')}</span>`;
  }
  function renderCard([id,p]){return `<button class="v25-char-card" onclick="openItem('${id}')" title="Mở hồ sơ ${safeV30(p.name)}">${avatar(id,p)}<span class="v25-char-info"><b>${safeV30(p.name)}</b><small>${safeV30(p.period||'Đang cập nhật niên đại')}</small><em>${safeV30(p.role||'Nhân vật lịch sử')}</em></span></button>`}
  function column(title,arr){return `<section class="v30-character-column"><h2 class="v30-character-title">${title}<small>${arr.length} hồ sơ</small></h2><div class="v30-character-list">${arr.length?arr.map(renderCard).join(''):'<p class="v30-empty">Không tìm thấy nhân vật phù hợp.</p>'}</div></section>`}
  window.v25RenderCharacters=function(){
    const grid=document.getElementById('v25CharacterGrid');if(!grid||typeof persons==='undefined')return;
    const term=(document.getElementById('v25CharacterSearch')?.value||'').toLocaleLowerCase('vi');
    const results=Object.entries(persons).filter(([id,p])=>p&&p.name&&[p.name,p.period||'',p.role||''].join(' ').toLocaleLowerCase('vi').includes(term)).sort((a,b)=>a[1].name.localeCompare(b[1].name,'vi'));
    const vn=results.filter(([id])=>VN_IDS.has(id));
    const cn=results.filter(([id])=>CN_IDS.has(id));
    const other=results.filter(([id])=>!VN_IDS.has(id)&&!CN_IDS.has(id));
    const counter=document.getElementById('v25CharacterCount');if(counter)counter.textContent=results.length+' nhân vật';
    grid.innerHTML=`<div class="v30-character-layout">${column('🇻🇳 Việt Nam',vn)}${column('🇨🇳 Trung Quốc',cn)}</div>`+
      (other.length?`<section class="v30-character-other"><h2 class="v30-character-title">🌍 Nhân vật, văn hóa thế giới khác<small>${other.length} hồ sơ</small></h2><div class="v30-character-list">${other.map(renderCard).join('')}</div></section>`:'');
  };
  // The original theme dispatcher already sets the active color class; only button text changes.
  const themeBtn=document.getElementById('v24ThemeToggle');
  if(themeBtn)themeBtn.textContent=themeBtn.textContent.replace('Chế độ','Giao diện');
  // V2.9 inserted a hidden placeholder image that CSS accidentally laid out as a square.
  const logo=document.getElementById('siteBrandLogo');
  if(logo && (!logo.getAttribute('src')||logo.hidden)){logo.hidden=true;logo.removeAttribute('src')}
  try{v25RenderCharacters()}catch(err){console.warn('V3.0: danh mục nhân vật',err)}
})();
