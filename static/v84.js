/* Học Lịch Sử V8.4 — Báo sai sót (theo yêu cầu chủ dự án, 03/12/2026). Đi cùng v84.css, máy chủ: vs_bao_sai.py.
   - Nút "Báo sai sót" ở chân trang (build_v59.py CHAN_TRANG) và trong trang Nguồn & phương pháp: mọi phần tử [data-bao-sai].
   - KHÔNG đặt trong sa bàn (tránh bị báo rác). Biểu mẫu tự ghi đường dẫn + tiêu đề trang đang xem.
   - Chống rác phía trình duyệt: ô bẫy ẩn, đếm thời gian điền; máy chủ còn giới hạn theo IP, chặn trùng.
   - Bản không có máy chủ (GitHub Pages, tệp offline): gửi không được → mở thư điện tử soạn sẵn. */
(function(){
'use strict';
const EMAIL='truongthangadw@gmail.com';
const LOAI=[['nien-dai','Niên đại, ngày tháng'],['ten-goi','Tên người, địa danh'],['dien-bien','Diễn biến, số liệu'],
 ['vi-tri','Vị trí trên bản đồ, sa bàn'],['hinh-anh','Trang phục, vũ khí, hình ảnh'],['chinh-ta','Chính tả, câu chữ'],['khac','Khác']];
let hop=null,mo0=0,truoc=null;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function trangHienTai(){
 let t='';const ov=document.getElementById('overlay'),mt=document.getElementById('modtitle');
 if(ov&&ov.classList.contains('show')&&mt)t=mt.textContent.replace(/\s+/g,' ').trim();
 return {duong:location.pathname+location.search,ten:t||document.title.replace(/\s+–\s+Học Lịch Sử.*$/,'')};
}
function dung(){
 hop=document.createElement('div');hop.id='hlsBaoSai';hop.hidden=true;
 hop.innerHTML='<div class="bs-nen" data-dong></div><form class="bs-hop" role="dialog" aria-modal="true" aria-labelledby="bsTieuDe" novalidate>'+
  '<button type="button" class="bs-x" data-dong aria-label="Đóng">×</button>'+
  '<h2 id="bsTieuDe">Báo sai sót</h2>'+
  '<p class="bs-phu">Cảm ơn bạn giúp Học Lịch Sử chính xác hơn. Ban biên tập đọc mọi góp ý, đối chiếu nguồn rồi sửa.</p>'+
  '<div class="bs-trang"><span>Trang</span><b id="bsTrang"></b></div>'+
  '<label>Loại sai sót<select name="loai">'+LOAI.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select></label>'+
  '<label>Chỗ sai và nên sửa thế nào <i>*</i><textarea name="noi_dung" rows="5" maxlength="2000" required placeholder="Ví dụ: Bài ghi trận Ngọc Hồi ngày 5 Tết, nhưng SGK lớp 10 trang … ghi …"></textarea></label>'+
  '<label>Nguồn tham khảo <small>(sách, trang, đường dẫn — nếu có)</small><input name="nguon" maxlength="1000" autocomplete="off"></label>'+
  '<label>Email để chúng tôi báo lại <small>(không bắt buộc)</small><input name="lien_he" type="email" maxlength="200" autocomplete="email"></label>'+
  '<label class="bs-bay" aria-hidden="true">Trang web<input name="web" tabindex="-1" autocomplete="off"></label>'+
  '<p class="bs-loi" id="bsLoi" role="alert"></p>'+
  '<div class="bs-nut"><button type="button" class="bs-huy" data-dong>Đóng</button><button type="submit" class="bs-gui">Gửi góp ý</button></div>'+
  '<p class="bs-ghi">Không cần đăng nhập. Chúng tôi không công khai email của bạn. <a href="'+(window.HLS_GOC||'/')+'nguon-va-phuong-phap/">Nguồn &amp; phương pháp</a></p>'+
 '</form>';
 document.body.appendChild(hop);
 hop.addEventListener('click',e=>{if(e.target.closest('[data-dong]'))dong();});
 hop.addEventListener('keydown',e=>{if(e.key==='Escape')dong();});
 hop.querySelector('form').addEventListener('submit',gui);
}
function mo(){
 if(!hop)dung();
 const t=trangHienTai();hop.dataset.duong=t.duong;hop.dataset.ten=t.ten;
 hop.querySelector('#bsTrang').textContent=t.ten||t.duong;
 const f=hop.querySelector('form');f.reset();f.classList.remove('bs-xong');
 hop.querySelector('#bsLoi').textContent='';
 const g=hop.querySelector('.bs-gui');g.disabled=false;g.textContent='Gửi góp ý';
 truoc=document.activeElement;hop.hidden=false;document.documentElement.classList.add('hls-bs-mo');
 mo0=performance.now();setTimeout(()=>f.noi_dung.focus(),30);
}
function dong(){if(!hop)return;hop.hidden=true;document.documentElement.classList.remove('hls-bs-mo');if(truoc&&truoc.focus)try{truoc.focus();}catch(_){}}
function thu(d){
 const b='Trang: '+location.origin+d.trang+'\n('+d.tieu_de_trang+')\n\nLoại: '+(LOAI.find(x=>x[0]===d.loai)||[0,''])[1]+'\n\n'+d.noi_dung+'\n\nNguồn: '+(d.nguon||'—');
 return 'mailto:'+EMAIL+'?subject='+encodeURIComponent('[Báo sai sót] '+d.tieu_de_trang)+'&body='+encodeURIComponent(b);
}
async function gui(ev){
 ev.preventDefault();
 const f=ev.target,loi=hop.querySelector('#bsLoi'),g=hop.querySelector('.bs-gui');
 const d={trang:hop.dataset.duong||'',tieu_de_trang:hop.dataset.ten||'',loai:f.loai.value,noi_dung:f.noi_dung.value.trim(),
  nguon:f.nguon.value.trim(),lien_he:f.lien_he.value.trim(),web:f.web.value,giay:Math.round((performance.now()-mo0)/100)/10};
 if(d.noi_dung.length<15){loi.textContent='Bạn ghi rõ hơn chỗ sai giúp chúng tôi nhé (ít nhất 15 ký tự).';f.noi_dung.focus();return;}
 if(d.lien_he&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.lien_he)){loi.textContent='Email chưa đúng dạng.';f.lien_he.focus();return;}
 loi.textContent='';g.disabled=true;g.textContent='Đang gửi…';
 const WEB=/^https?:$/.test(location.protocol)&&!/github\.io$/.test(location.hostname);
 let r=null,j={};
 if(WEB){try{r=await fetch('/api/v8/bao-sai-sot',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});j=await r.json().catch(()=>({}));}catch(_){r=null;}}
 if(r&&r.ok){f.classList.add('bs-xong');f.querySelector('.bs-phu').textContent=j.thong_bao||'Đã nhận góp ý. Cảm ơn bạn!';g.textContent='Đã gửi';
  setTimeout(()=>{if(!hop.hidden)dong();},2600);return;}
 g.disabled=false;g.textContent='Gửi góp ý';
 if(r&&(r.status===429||r.status===400)){loi.textContent=j.detail||'Chưa gửi được, vui lòng thử lại.';return;}
 // không có máy chủ (bản tĩnh) hoặc lỗi mạng → thư điện tử soạn sẵn
 loi.innerHTML='Chưa gửi được qua trang. <a href="'+esc(thu(d))+'">Gửi bằng email</a> (nội dung đã soạn sẵn).';
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-bao-sai]');if(b){e.preventDefault();mo();}});
window.HLS_BAO_SAI={mo};
})();
