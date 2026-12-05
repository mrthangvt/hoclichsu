/* Học Lịch Sử — CMS V6.8: Đo lường truy cập (Google Analytics 4 + Google Tag Manager).
   - Bảng số liệu: người dùng, phiên, lượt xem, biểu đồ theo ngày, trang xem nhiều, nguồn truy cập, thiết bị, nơi truy cập, sự kiện
     (đọc qua /api/v6/do-luong/bao-cao — máy chủ gọi Google Analytics Data API bằng tài khoản dịch vụ, lưu đệm 10 phút).
   - Cài đặt (chỉ vai trò Quản trị): bật/tắt mã đo lường trên website, mã GA4 (G-…), mã GTM (GTM-…),
     mã tài sản GA4 (Property ID, chữ số) và khóa JSON của tài khoản dịch vụ để hiện bảng số liệu. */
(function(){
'use strict';
const QT=window.QT;const {api,bao,esc,$,$$}=QT;
QT.tieuDe['do-luong']='Đo lường truy cập';
const so=n=>n==null||isNaN(n)?'—':Math.round(n).toLocaleString('vi-VN');
const phut=s=>{s=Math.round(s||0);const m=Math.floor(s/60);return (m?m+' phút ':'')+(s%60)+' giây';};
const pt=x=>x==null?'—':(x*100).toLocaleString('vi-VN',{maximumFractionDigits:1})+'%';
const KENH={'Direct':'Truy cập trực tiếp','Organic Search':'Tìm kiếm tự nhiên','Organic Social':'Mạng xã hội','Referral':'Trang giới thiệu','Paid Search':'Tìm kiếm trả phí',
  'Email':'Email','Unassigned':'Chưa phân loại','Organic Video':'Video','Display':'Hiển thị','Paid Social':'Mạng xã hội trả phí','Cross-network':'Nhiều mạng'};
const TB={'desktop':'Máy tính','mobile':'Điện thoại','tablet':'Máy tính bảng','smart tv':'TV'};
let KHOANG=28;

QT.trang['do-luong']=async(v)=>{
  const laQT=QT.toi().vai_tro==='quan-tri';
  v.innerHTML='<div id="dlSo"></div>'+(laQT?'<div id="dlCaiDat"></div>':'');
  if(laQT)await veCaiDat();
  await veSo();
};

/* ---------------- bảng số liệu ---------------- */
async function veSo(){
  const k=$('#dlSo');if(!k)return;
  const nut=[[1,'Hôm nay'],[7,'7 ngày'],[28,'28 ngày'],[90,'90 ngày'],[365,'12 tháng']].map(([n,t])=>'<button class="nut nho'+(n===KHOANG?' chinh':'')+'" data-ngay="'+n+'">'+t+'</button>').join('');
  k.innerHTML='<div class="cong-cu">'+nut+'<span class="phu-dong" id="dlLuc" style="margin-left:auto"></span></div><div id="dlNoi"><p class="dang-tai">Đang lấy số liệu từ Google Analytics…</p></div>';
  $$('[data-ngay]',k).forEach(b=>b.onclick=()=>{KHOANG=+b.dataset.ngay;veSo();});
  let d;
  try{d=await api('/api/v6/do-luong/bao-cao?ngay='+KHOANG);}
  catch(e){$('#dlNoi').innerHTML='<div class="the"><h3>Chưa hiện được bảng số liệu</h3><p style="margin:0">'+esc(e.message)+'</p>'+
    '<p class="phu-dong" style="margin:8px 0 0">Mã đo lường vẫn ghi nhận lượt truy cập trên website; bảng số liệu chỉ cần thêm phần “Kết nối bảng số liệu” bên dưới (làm một lần).</p></div>';return;}
  const t=d.tong||{};
  $('#dlLuc').textContent=(d.dang_truy_cap!=null?'● '+d.dang_truy_cap+' người đang truy cập · ':'')+'cập nhật '+new Date(d.luc).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});
  const the=(gt,nhan)=>'<div class="the"><div class="so">'+gt+'</div><div class="so-nhan">'+nhan+'</div></div>';
  const bang=(tieu,cot,hang,trong)=>'<div class="the"><h3>'+tieu+'</h3>'+(hang.length?'<table class="bang"><tr>'+cot.map(c=>'<th'+(c[1]?' style="text-align:right"':'')+'>'+c[0]+'</th>').join('')+'</tr>'+hang.join('')+'</table>':'<p class="phu-dong" style="margin:0">'+(trong||'Chưa có số liệu.')+'</p>')+'</div>';
  const o=(x,phai)=>'<td'+(phai?' style="text-align:right;white-space:nowrap"':'')+'>'+x+'</td>';
  const tongND=d.thiet_bi.reduce((a,r)=>a+r.activeUsers,0)||1;
  $('#dlNoi').innerHTML=
    '<div class="luoi">'+the(so(t.activeUsers),'Người dùng')+the(so(t.newUsers),'Người dùng mới')+the(so(t.sessions),'Phiên truy cập')+the(so(t.screenPageViews),'Lượt xem trang')+
      the(phut(t.averageSessionDuration),'Thời lượng phiên trung bình')+the(pt(t.engagementRate),'Tỷ lệ tương tác')+'</div>'+
    '<div class="the"><h3>Theo ngày</h3>'+bieuDo(d.theo_ngay)+'</div>'+
    bang('Trang xem nhiều nhất',[['Trang'],['Lượt xem',1],['Người dùng',1],['Tương tác TB / người',1]],
      d.trang.map(r=>'<tr>'+o('<b>'+esc(r.pageTitle||'(không tiêu đề)')+'</b><div class="phu-dong" style="word-break:break-all">'+esc(r.pagePath)+'</div>')+o(so(r.screenPageViews),1)+o(so(r.activeUsers),1)+o(phut(r.activeUsers?r.userEngagementDuration/r.activeUsers:0),1)+'</tr>'))+
    '<div class="hai-cot">'+
      bang('Nguồn truy cập',[['Kênh'],['Phiên',1],['Người dùng',1]],d.nguon.map(r=>'<tr>'+o(esc(KENH[r.sessionDefaultChannelGroup]||r.sessionDefaultChannelGroup))+o(so(r.sessions),1)+o(so(r.activeUsers),1)+'</tr>'))+
      bang('Nơi giới thiệu',[['Nguồn'],['Phiên',1]],d.noi_gioi_thieu.map(r=>'<tr>'+o(esc(r.sessionSource==='(direct)'?'(trực tiếp)':r.sessionSource))+o(so(r.sessions),1)+'</tr>'))+
      bang('Thiết bị',[['Loại'],['Người dùng',1],['Tỷ lệ',1]],d.thiet_bi.map(r=>'<tr>'+o(esc(TB[r.deviceCategory]||r.deviceCategory))+o(so(r.activeUsers),1)+o(pt(r.activeUsers/tongND),1)+'</tr>'))+
      bang('Nơi truy cập',[['Quốc gia · tỉnh/thành'],['Người dùng',1]],d.tinh_thanh.map(r=>'<tr>'+o(esc(r.country)+(r.region&&r.region!=='(not set)'?' · '+esc(r.region):''))+o(so(r.activeUsers),1)+'</tr>'))+
    '</div>'+
    bang('Sự kiện',[['Tên sự kiện'],['Số lần',1]],d.su_kien.map(r=>'<tr>'+o(esc(r.eventName))+o(so(r.eventCount),1)+'</tr>'))+
    '<p class="phu-dong">Số liệu Google Analytics 4, có thể trễ vài giờ so với thực tế (riêng “đang truy cập” là 30 phút gần nhất). Máy chủ lưu đệm 10 phút.</p>';
}
function bieuDo(rows){
  if(!rows||!rows.length)return '<p class="phu-dong" style="margin:0">Chưa có số liệu.</p>';
  const W=1000,H=220,P=34,n=rows.length,mx=Math.max(1,...rows.map(r=>Math.max(r.activeUsers,r.screenPageViews)));
  const x=i=>P+(n<2?0:i*(W-P*2)/(n-1)),y=vv=>H-24-(vv/mx)*(H-44);
  const duong=k=>rows.map((r,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(r[k]).toFixed(1)).join(' ');
  const ngay=s=>s.slice(6,8)+'/'+s.slice(4,6);
  const buoc=Math.max(1,Math.ceil(n/10));
  let s='<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto" role="img" aria-label="Người dùng và lượt xem theo ngày">';
  for(let k=0;k<=4;k++){const vv=mx*k/4;s+='<line x1="'+P+'" x2="'+(W-P)+'" y1="'+y(vv)+'" y2="'+y(vv)+'" stroke="#efebe3"/><text x="'+(P-6)+'" y="'+(y(vv)+4)+'" font-size="11" fill="#66727a" text-anchor="end">'+so(vv)+'</text>';}
  rows.forEach((r,i)=>{if(i%buoc===0||i===n-1)s+='<text x="'+x(i)+'" y="'+(H-6)+'" font-size="11" fill="#66727a" text-anchor="middle">'+ngay(r.date)+'</text>';});
  s+='<path d="'+duong('screenPageViews')+'" fill="none" stroke="#d6ac5c" stroke-width="2.5"/><path d="'+duong('activeUsers')+'" fill="none" stroke="#1f2930" stroke-width="2.5"/>';
  rows.forEach((r,i)=>{s+='<circle cx="'+x(i)+'" cy="'+y(r.screenPageViews)+'" r="2.5" fill="#d6ac5c"><title>'+ngay(r.date)+': '+so(r.screenPageViews)+' lượt xem</title></circle><circle cx="'+x(i)+'" cy="'+y(r.activeUsers)+'" r="2.5" fill="#1f2930"><title>'+ngay(r.date)+': '+so(r.activeUsers)+' người dùng</title></circle>';});
  return s+'</svg><div class="phu-dong" style="display:flex;gap:16px"><span><b style="color:#1f2930">━</b> Người dùng</span><span><b style="color:#d6ac5c">━</b> Lượt xem trang</span></div>';
}

/* ---------------- cài đặt (Quản trị) ---------------- */
async function veCaiDat(){
  const k=$('#dlCaiDat');if(!k)return;
  let c;try{c=await api('/api/v6/do-luong/cai-dat');}catch(e){k.innerHTML='<div class="the">'+esc(e.message)+'</div>';return;}
  k.innerHTML=
   '<div class="the bieu-mau" style="max-width:820px"><h3 style="margin:0">Mã đo lường trên website</h3>'+
    '<label style="display:flex;gap:10px;align-items:center;font-size:15px"><input type="checkbox" id="dlBat" style="width:auto;transform:scale(1.3)"'+(c.bat?' checked':'')+'> Bật mã đo lường trên mọi trang (trang chủ, sa bàn, Bảo tàng, bài viết)</label>'+
    '<div class="hai-cot"><label>Mã đo lường Google Analytics 4<input id="dlGa4" value="'+esc(c.ga4)+'" placeholder="G-XXXXXXXXXX" maxlength="20"></label>'+
    '<label>Mã vùng chứa Google Tag Manager<input id="dlGtm" value="'+esc(c.gtm)+'" placeholder="GTM-XXXXXXX" maxlength="20"></label></div>'+
    '<p class="goi-y" style="margin:0">Để trống ô nào thì không nạp mã đó. Nếu trong Tag Manager cũng đã đặt thẻ Google Analytics cùng mã G-… thì để trống một trong hai ô, tránh đếm lượt xem hai lần.</p>'+
   '<h3 style="margin:8px 0 0">Kết nối bảng số liệu</h3>'+
    '<label>Mã tài sản GA4 (Property ID)<input id="dlProp" value="'+esc(c.property_id)+'" placeholder="ví dụ 412345678" inputmode="numeric" maxlength="15">'+
      '<span class="goi-y"><a href="https://analytics.google.com/analytics/web/" target="_blank" rel="noopener">Mở Google Analytics</a> › Quản trị › Chi tiết về tài sản: sao chép dãy số của tài sản hoclichsu.com (không phải mã G-…).</span></label>'+
    '<div><div style="font-weight:600;font-size:13px;color:#3b464d;margin-bottom:4px">Khóa tài khoản dịch vụ (tệp .json)</div>'+
      (c.co_khoa?'<p style="margin:0 0 8px"><span class="nhan moi">Đã có khóa</span> '+esc(c.email_dich_vu)+(c.project?' <span class="phu-dong">· dự án '+esc(c.project)+'</span>':'')+'</p>':'<p class="phu-dong" style="margin:0 0 8px">Chưa có khóa.</p>')+
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><label class="nut" style="display:inline-flex;font-weight:500">Chọn tệp .json…<input type="file" id="dlTep" accept=".json,application/json" hidden></label>'+
      (c.co_khoa?'<button class="nut nguy" type="button" id="dlGo">Gỡ khóa</button>':'')+'<span class="phu-dong" id="dlTenTep" style="align-self:center"></span></div>'+
      '<textarea id="dlKhoa" rows="3" placeholder="…hoặc dán nội dung tệp JSON vào đây" style="margin-top:8px;font-family:monospace;font-size:12px"></textarea>'+
      '<p class="goi-y">Khóa chỉ lưu trên máy chủ hoclichsu.com, không hiện lại trên trình duyệt và không đưa lên GitHub.</p></div>'+
    '<details><summary style="cursor:pointer;font-weight:600">Cách tạo khóa (làm một lần, khoảng 5 phút)</summary><ol style="margin:8px 0 0;padding-left:20px;line-height:1.7">'+
      '<li>Vào <b>console.cloud.google.com</b>, tạo (hoặc chọn) một dự án.</li>'+
      '<li>Mục <b>APIs &amp; Services › Library</b>: tìm <b>Google Analytics Data API</b>, bấm <b>Enable</b>.</li>'+
      '<li>Mục <b>IAM &amp; Admin › Service Accounts</b>: <b>Create service account</b> (đặt tên ví dụ hoclichsu-analytics, bỏ qua phần cấp vai trò).</li>'+
      '<li>Mở tài khoản vừa tạo › thẻ <b>Keys</b> › <b>Add key › Create new key › JSON</b>: trình duyệt tải về một tệp .json — chọn tệp đó ở trên.</li>'+
      '<li>Trong <b>Google Analytics</b> › Quản trị › <b>Quản lý quyền truy cập tài sản</b> › thêm email của tài khoản dịch vụ (dạng …@….iam.gserviceaccount.com) với vai trò <b>Người xem</b>.</li>'+
      '<li>Nhập <b>Property ID</b> ở trên, bấm Lưu. Bảng số liệu hiện ngay ở đầu trang này.</li></ol></details>'+
   '<div style="display:flex;gap:10px;padding-top:4px"><button class="nut chinh" id="dlLuu">Lưu cài đặt</button><button class="nut" id="dlTest" type="button">Kiểm tra kết nối đã lưu</button></div><p id="dlKetNoi" class="goi-y" role="status"></p></div>';
  $('#dlTest').onclick=async()=>{
    const b=$('#dlTest'),k=$('#dlKetNoi');b.disabled=true;k.textContent='Đang kiểm tra Google Analytics Data API…';
    try{const d=await api('/api/v6/do-luong/kiem-tra');k.textContent='Kết nối thành công · Property ID '+d.property_id+' · '+d.active_users_today+' người dùng hoạt động hôm nay.';}
    catch(e){k.textContent='Chưa kết nối: '+e.message;}
    finally{b.disabled=false;}
  };
  let tep=null;
  $('#dlTep').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>20000){bao('Tệp quá lớn — không phải khóa tài khoản dịch vụ.',true);return;}tep=await f.text();$('#dlTenTep').textContent=f.name;};
  if($('#dlGo'))$('#dlGo').onclick=async()=>{if(!confirm('Gỡ khóa tài khoản dịch vụ? Bảng số liệu sẽ không hiện cho tới khi nhập khóa mới.'))return;
    try{await api('/api/v6/do-luong/cai-dat',{method:'PUT',body:{...docForm(),khoa_json:'xoa'}});bao('Đã gỡ khóa.');veCaiDat();veSo();}catch(e){bao(e.message,true);}};
  $('#dlLuu').onclick=async()=>{
    const khoa=(tep||$('#dlKhoa').value||'').trim();
    try{await api('/api/v6/do-luong/cai-dat',{method:'PUT',body:{...docForm(),khoa_json:khoa||null}});bao('Đã lưu — website áp dụng trong vài phút.');await veCaiDat();veSo();}catch(e){bao(e.message,true);}
  };
}
function docForm(){return {bat:$('#dlBat').checked,ga4:$('#dlGa4').value.trim(),gtm:$('#dlGtm').value.trim(),property_id:$('#dlProp').value.trim()};}
})();
