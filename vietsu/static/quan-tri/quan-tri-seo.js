/* Quản trị SEO trang chủ và các mục chính; bài viết có trình biên tập SEO riêng. */
(function(){
'use strict';
const QT=window.QT,{api,bao,esc,$}=QT;
const MUC=[
 ['trang-chu','Trang chủ','/'],
 ['dong-thoi-gian-su-viet','Dòng thời gian sử Việt','/dong-thoi-gian-su-viet/'],
 ['nhan-vat-lich-su','Nhân vật lịch sử','/nhan-vat-lich-su/'],
 ['su-kien','Sự kiện lịch sử','/su-kien/'],
 ['chu-tich-ho-chi-minh','Chủ tịch Hồ Chí Minh','/chu-tich-ho-chi-minh/'],
 ['khong-gian-lich-su','Không gian lịch sử 3D','/khong-gian-lich-su/'],
 ['bao-tang-quan-su','Bảo tàng quân sự','/bao-tang-quan-su/'],
 ['bai-viet-su','Bài viết sử','/bai-viet-su/'],
 ['sach-giao-khoa-lich-su','Sách giáo khoa','/sach-giao-khoa-lich-su/'],
 ['bo-de-on-su','Bộ đề ôn Sử','/bo-de-on-su/']
];
QT.tieuDe.seo='SEO website';
QT.trang.seo=async(v)=>{
 if(QT.toi().vai_tro!=='quan-tri'){v.textContent='Chỉ Quản trị được sửa SEO website.';return;}
 let daLuu=await api('/api/v6/seo');
 v.innerHTML='<div class="the bieu-mau" style="max-width:820px"><h3>SEO Title và Meta Description</h3>'+
 '<p class="goi-y">Cài đặt riêng cho từng URL chính. Để trống trường nào thì dùng giá trị mặc định của bộ dựng. Bài viết riêng chỉnh trong mục Bài viết.</p>'+
 '<label>Trang cần chỉnh<select id="seoMuc">'+MUC.map(([ma,ten,path])=>'<option value="'+esc(ma)+'">'+esc(ten+' · '+path)+'</option>').join('')+'</select></label>'+
 '<label>SEO Title<input id="seoTit" maxlength="200" placeholder="Tiêu đề SEO (tham khảo 50–60 ký tự)"><span id="seoDemTit" class="goi-y"></span></label>'+
 '<label>Meta Description<textarea id="seoMt" rows="4" maxlength="500" placeholder="Mô tả trang (tham khảo 120–160 ký tự)"></textarea><span id="seoDemMt" class="goi-y"></span></label>'+
 '<div class="the"><div class="phu-dong" id="seoUrl"></div><div id="seoXemTit" style="color:#1a0dab;font-weight:600;font-size:18px"></div><p id="seoXemMt" style="margin:6px 0"></p><span class="goi-y">Xem trước minh họa, Google có thể hiển thị khác.</span></div>'+
 '<p class="goi-y" id="seoTrangThai"></p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="nut chinh" id="seoLuu">Lưu SEO</button><button class="nut" id="seoMacDinh">Dùng mặc định</button><a class="nut" href="https://github.com/mrthangvt/hoclichsu/actions/workflows/pages.yml" target="_blank" rel="noopener">GitHub Actions</a></div>'+
 '<p class="goi-y">HTML và seo.json công khai cập nhật sau lần dựng website tiếp theo (lịch tự động 03:17 giờ Việt Nam hoặc Run workflow thủ công). Không cần sửa code mỗi lần đổi nội dung SEO.</p></div>';
 const muc=$('#seoMuc'),tit=$('#seoTit'),mt=$('#seoMt'),status=$('#seoTrangThai');
 let mac={title:'',description:''},seq=0,dirty=false;
 const path=()=>MUC.find(x=>x[0]===muc.value)[2];
 const ve=()=>{
  $('#seoDemTit').textContent=tit.value.length+' ký tự';
  $('#seoDemMt').textContent=mt.value.length+' ký tự';
  $('#seoUrl').textContent='https://hoclichsu.com'+path();
  $('#seoXemTit').textContent=tit.value.trim()||mac.title||'Tiêu đề mặc định';
  $('#seoXemMt').textContent=mt.value.trim()||mac.description||'Mô tả mặc định';
 };
 const chon=async()=>{
  const lan=++seq,ma=muc.value,c=daLuu[ma]||{};
  tit.value=c.title||'';mt.value=c.description||'';dirty=false;
  mac={title:'',description:''};ve();status.textContent='Đang đọc bản dựng công khai…';
  try{
   const r=await fetch(path()+'seo.json',{cache:'no-cache'});
   if(!r.ok)throw Error();
   const d=await r.json(),doc=new DOMParser().parseFromString(d.head,'text/html');
   if(lan!==seq||!v.isConnected||!v.contains(muc))return;
   mac={title:doc.title,description:doc.querySelector('meta[name="description"]')?.content||''};
   status.textContent='Đã đọc metadata của bản dựng hiện tại; trường trống sẽ dùng mặc định ở lần dựng tiếp theo.';
   ve();
  }catch(_){if(lan===seq&&v.contains(muc))status.textContent='Chưa đọc được bản dựng; vẫn có thể lưu cấu hình.';}
 };
 muc.onchange=()=>{if(dirty&&!confirm('Bỏ thay đổi chưa lưu của trang trước?')){muc.value=muc.dataset.truoc;return;}muc.dataset.truoc=muc.value;chon();};
 muc.dataset.truoc=muc.value;
 tit.oninput=mt.oninput=()=>{dirty=true;ve();};
 QT.chanRoi=()=>dirty;
 async function luu(du){
  const ma=muc.value,button=$('#seoLuu'),reset=$('#seoMacDinh');button.disabled=reset.disabled=muc.disabled=true;
  try{
   const r=await api('/api/v6/noi-dung/seo/'+ma,{method:'PUT',body:{du_lieu:du}});
   daLuu[ma]=r.du_lieu||{};tit.value=daLuu[ma].title||'';mt.value=daLuu[ma].description||'';
   dirty=false;ve();status.textContent='Đã lưu CMS. Chờ lần dựng website tiếp theo để cập nhật HTML công khai.';bao('Đã lưu SEO.');
  }catch(e){bao(e.message,true);}finally{button.disabled=reset.disabled=muc.disabled=false;}
 }
 $('#seoLuu').onclick=()=>luu({title:tit.value.trim(),description:mt.value.trim()});
 $('#seoMacDinh').onclick=()=>{if(confirm('Xóa cấu hình SEO riêng cho trang này?'))luu({});};
 await chon();
};
})();