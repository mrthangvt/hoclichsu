/* Quản trị – thông báo email. Không gửi hàng loạt nếu chưa chốt lịch. */
(function(){
'use strict';
const QT=window.QT,{api,bao,esc,$,$$}=QT,API='/api/v6/quan-tri-thu';
QT.tieuDe['thong-bao']='Thông báo email';
const TT={'nhap':'Bản nháp','da-len-lich':'Đã lên lịch / đang gửi','da-xong':'Đã xử lý','da-huy':'Đã hủy'};
const gio=s=>s?new Date(s).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):'—';
QT.trang['thong-bao']=async(v)=>{
 if(QT.toi()?.vai_tro!=='quan-tri'){v.textContent='Chỉ quản trị viên được sử dụng.';return;}
 const d=await api(API);if(location.hash!=='#thong-bao')return;
 let id=0;
 v.innerHTML='<div class="the"><b>Trạng thái gửi thư:</b> '+(d.bat?'Đã bật SMTP và hàng đợi':'Chưa bật gửi thông báo / thiếu SMTP')+
 '<p>Thành viên hoạt động: <b>'+d.thanh_vien+'</b> · Đã đồng ý và xác nhận email: <b>'+d.dong_y+'</b> · Giới hạn tối đa '+d.gioi_han+' lượt gửi chiến dịch/24 giờ.</p>'+
 '<p class="goi-y">Chỉ gửi cho thành viên đã xác nhận nhận tin; kiểm tra lại tại thời điểm gửi. Người dùng vào menu tài khoản → Nhận thông báo qua email để đăng ký hoặc hủy. Không tự bật cho tài khoản cũ.</p></div>'+
 '<form id="thuForm" class="the bieu-mau"><h3 id="thuTieu">Soạn chiến dịch mới</h3><label>Tiêu đề email<input name="tieu_de" required maxlength="180"></label>'+
 '<label>Nội dung (văn bản; dùng {ten} để chào theo tên)<textarea name="noi_dung" required maxlength="12000" rows="12"></textarea></label>'+
 '<p class="goi-y">Tự thêm liên kết Không gian lịch sử, Bảo tàng quân sự và hủy nhận tin. Chỉ gửi thư thử tới email quản trị đang đăng nhập.</p>'+
 '<div class="cong-cu"><button type="button" class="nut" id="thuMau">Mẫu 22/12</button><button type="button" class="nut" id="thuMoi">Tạo mới</button><button type="button" class="nut" id="thuXem">Xem trước</button><button type="button" class="nut" id="thuThu">Gửi thử</button><button type="submit" class="nut chinh">Lưu nháp</button></div>'+
 '<iframe id="thuPreview" title="Xem trước email" sandbox="" hidden style="width:100%;height:520px;border:1px solid #ddd;border-radius:8px"></iframe></form>'+
 '<div class="the"><h3>Đặt lịch gửi chiến dịch đã lưu</h3><p>Ngày giờ Việt Nam (GMT+7). Sau khi chốt, nội dung và danh sách người nhận được giữ cố định.</p>'+
 '<label>Chọn chiến dịch <select id="thuDot"><option value="">Chọn bản nháp</option>'+d.chien_dich.filter(x=>x.trang_thai==='nhap').map(x=>'<option value="'+x.id+'">#'+x.id+' '+esc(x.tieu_de)+'</option>').join('')+'</select></label> '+
 '<label>Giờ gửi <input type="datetime-local" id="thuLich" value="2026-12-22T07:30"></label> <button type="button" class="nut chinh" id="thuDat" '+(!d.bat||!d.dong_y?'disabled':'')+'>Xác nhận đặt lịch</button>'+
 '<p class="goi-y">Thư được gửi riêng từng người, không lộ danh sách email. Không tự gửi lại thư lỗi/không rõ kết quả. Nếu quá hạn 24 giờ, phần chưa gửi sẽ bỏ qua.</p></div>'+
 '<div class="the"><h3>Lịch sử chiến dịch</h3>'+(!d.chien_dich.length?'<p>Chưa có chiến dịch.</p>':'<div style="overflow:auto"><table class="bang"><tr><th>Tiêu đề</th><th>Giờ hẹn</th><th>Trạng thái</th><th>Kết quả</th><th>Thao tác</th></tr>'+
 d.chien_dich.map(x=>{const n=x.dem||{};return '<tr><td>#'+x.id+' '+esc(x.tieu_de)+'</td><td>'+esc(gio(x.gui_luc))+'</td><td>'+esc(TT[x.trang_thai]||x.trang_thai)+'</td><td>Chờ: '+(n.cho||0)+' · Đang gửi: '+(n['dang-gui']||0)+' · SMTP chấp nhận: '+(n['da-gui']||0)+' · Không rõ: '+(n['khong-ro']||0)+' · Bỏ qua: '+(n['bo-qua']||0)+'</td><td>'+(x.trang_thai==='nhap'?'<button type="button" class="nut" data-sua-thu="'+x.id+'">Sửa</button> ':'')+
 (['nhap','da-len-lich'].includes(x.trang_thai)?'<button type="button" class="nut" data-huy-thu="'+x.id+'">Hủy</button>':'')+'</td></tr>';}).join('')+'</table></div>')+
 '<p><button type="button" class="nut" id="thuTaiLai">Tải lại kết quả</button></p></div>';
 const f=$('#thuForm',v),p=$('#thuPreview',v),val=()=>({tieu_de:f.elements.tieu_de.value,noi_dung:f.elements.noi_dung.value});
 const fill=(x,n)=>{id=n||0;f.elements.tieu_de.value=x.tieu_de;f.elements.noi_dung.value=x.noi_dung;$('#thuTieu',v).textContent=id?'Sửa nháp #'+id:'Soạn chiến dịch mới';p.hidden=true;p.srcdoc='';};
 const act=async(b,fn)=>{b.disabled=true;try{await fn();}catch(e){bao(e.message,true);}finally{b.disabled=false;}};
 fill(d.mau,0);
 $('#thuMau',v).onclick=()=>fill(d.mau,0);
 $('#thuMoi',v).onclick=()=>fill({tieu_de:'',noi_dung:''},0);
 $('#thuXem',v).onclick=e=>act(e.currentTarget,async()=>{const r=await api(API+'/xem-truoc',{method:'POST',body:val()});p.srcdoc=r.html;p.hidden=false;});
 $('#thuThu',v).onclick=e=>{if(confirm('Gửi một thư thử tới '+QT.toi().email+'?'))act(e.currentTarget,async()=>{const r=await api(API+'/gui-thu',{method:'POST',body:val()});bao(r.thong_bao);});};
 f.onsubmit=e=>{e.preventDefault();act(f.querySelector('[type=submit]'),async()=>{const r=await api(API+(id?'/'+id:''),{method:id?'PUT':'POST',body:val()});bao('Đã lưu bản nháp.');await QT.trang['thong-bao'](v);$('#thuDot',v).value=String(r.id||id);});};
 $$('[data-sua-thu]',v).forEach(b=>b.onclick=()=>{const x=d.chien_dich.find(x=>x.id===+b.dataset.suaThu);if(x){fill(x,x.id);f.scrollIntoView();}});
 $$('[data-huy-thu]',v).forEach(b=>b.onclick=()=>{if(confirm('Hủy chiến dịch? Thư đã được SMTP chấp nhận không thể thu hồi.'))act(b,async()=>{await api(API+'/'+b.dataset.huyThu+'/huy',{method:'POST'});bao('Đã hủy các thư còn chờ.');await QT.trang['thong-bao'](v);});});
 $('#thuDat',v).onclick=e=>{const dot=$('#thuDot',v).value,luc=$('#thuLich',v).value;if(!dot||!luc){bao('Chọn bản nháp và giờ gửi.',true);return;}if(!confirm('Chốt gửi chiến dịch #'+dot+' cho '+d.dong_y+' thành viên đã xác nhận lúc '+luc.replace('T',' ')+' GMT+7?'))return;
 act(e.currentTarget,async()=>{await api(API+'/'+dot+'/dat-lich',{method:'POST',body:{gui_luc:luc+':00+07:00',so_nguoi:d.dong_y,xac_nhan:'DAT LICH'}});bao('Đã đặt lịch gửi.');await QT.trang['thong-bao'](v);});};
 $('#thuTaiLai',v).onclick=()=>QT.trang['thong-bao'](v);
};
})();
