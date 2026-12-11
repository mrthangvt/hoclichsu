/* Học Lịch Sử V4.1 · Không gian lịch sử 3D
   Thêm nút "Vào sa bàn 3D" vào hồ sơ không gian (popup scene:<id>) khi có bản 3D.
   Danh sách sa bàn: thêm một dòng vào KHONG_GIAN_3D khi có không gian mới (thư mục static/khong-gian/<ten>/). */
(function(){
 'use strict';
 const KHONG_GIAN_3D={
  'rach-gam':{url:'khong-gian/rach-gam-xoai-mut/',ten:'Sa bàn 3D Rạch Gầm – Xoài Mút 1785',ghiChu:'Tái dựng mô phỏng: sông Tiền, đoàn chiến thuyền Xiêm, pháo lệnh khai chiến, thủy binh Tây Sơn từ các cửa rạch và cù lao Thới Sơn, thuyền Xiêm bốc cháy; phim tự động 11 phút 16 giây có lời dẫn thu âm. Cần đối chiếu tư liệu.'},
  'ngoc-hoi-dong-da':{url:'khong-gian/ngoc-hoi-dong-da/',ten:'Sa bàn 3D Ngọc Hồi – Đống Đa 1789',ghiChu:'Tái dựng mô phỏng: hành quân thần tốc, Hà Hồi, đồn Ngọc Hồi và đội mộc, voi chiến, Đầm Mực, Khương Thượng – Đống Đa, cầu phao sông Hồng; phim tự động 13 phút 45 giây có lời dẫn thu âm. Cần đối chiếu tư liệu.'},
  'tran-ap-bac-1963':{url:'khong-gian/engine/2.2.0/sa-ban.html?goi=tran-ap-bac-1963',ten:'Sa bàn 3D Trận Ấp Bắc 1963',ghiChu:'Tái dựng mô phỏng: Ấp Bắc – Tân Thới giữa ruộng nước Đồng Tháp Mười; trực thăng H-21 (mẫu thay thế), HU-1, xe M113, pháo 105 mm, C-47 thả dù, L-19 kho khí tài chung; phim tự động gần 11 phút có lời dẫn thu âm.'},
  'ham-tu-chuong-duong-1285':{url:'khong-gian/engine/2.2.0/sa-ban.html?goi=ham-tu-chuong-duong-1285',ten:'Sa bàn 3D Hàm Tử – Chương Dương 1285',ghiChu:'Tái dựng mô phỏng: sông Hồng, đồn quân Nguyên ở bến Hàm Tử và Chương Dương, chiến thuyền Trần, kỵ binh Nguyên, đổ bộ giáp chiến trên bến; phim tự động 13 phút có lời dẫn thu âm. Vị trí đồn, bến là minh họa.'},
  'chien-dich-viet-bac-1947':{url:'khong-gian/engine/2.2.0/sa-ban.html?goi=chien-dich-viet-bac-1947',ten:'Sa bàn 3D Chiến dịch Việt Bắc Thu – Đông 1947',ghiChu:'Tái dựng mô phỏng: quân dù Pháp xuống Bắc Kạn, tàu chiến trên sông Lô bị đánh ở Khe Lau, phục kích Bông Lau trên đường số 4, Đèo Giàng trên đường số 3; dân quân, dân công, sơn pháo; phim tự động 13 phút có lời dẫn thu âm.'},
  'chien-dich-bien-gioi-1950':{url:'khong-gian/engine/2.2.0/sa-ban.html?goi=chien-dich-bien-gioi-1950',ten:'Sa bàn 3D Chiến dịch Biên Giới Thu – Đông 1950',ghiChu:'Tái dựng mô phỏng: Đông Khê, đường số 4, Cốc Xá, điểm cao 477 giữa núi rừng Cao Bằng – Lạng Sơn; sơn pháo, dân công, hai binh đoàn Le Page, Charton; phim tự động 17 phút có lời dẫn thu âm.'},
  'chien-dich-binh-gia-1964':{url:'khong-gian/engine/2.2.0/sa-ban.html?goi=chien-dich-binh-gia-1964',ten:'Sa bàn 3D Chiến dịch Bình Giã 1964–1965',ghiChu:'Tái dựng mô phỏng: ấp Bình Giã, đường số 2, rừng cao su Quảng Giới; trực thăng, xe M113, thủy quân lục chiến kho khí tài chung; phim tự động gần 17 phút có lời dẫn thu âm.'},
  'chien-dich-tay-nguyen-1975':{url:'khong-gian/engine/2.2.0/sa-ban.html?goi=chien-dich-tay-nguyen-1975',ten:'Sa bàn 3D Chiến dịch Tây Nguyên 1975',ghiChu:'Tái dựng mô phỏng: Kon Tum, Pleiku, Buôn Ma Thuột, Phước An, đường số 7 trên một sa bàn liền; xe tăng, pháo, trực thăng kho khí tài chung; phim tự động 14 phút có lời dẫn thu âm.'},
  'ho-chi-minh-1975':{url:'khong-gian/engine/2.2.0/sa-ban.html?goi=ho-chi-minh-1975',ten:'Sa bàn 3D Chiến dịch Hồ Chí Minh 1975',ghiChu:'Tái dựng mô phỏng: năm cánh quân tiến về Sài Gòn, Phi đội Quyết Thắng, cầu Rạch Chiếc, cầu Sài Gòn, xe tăng 390 và 843 vào Dinh Độc Lập, cắm cờ 11 giờ 30 ngày 30/4/1975; phim tự động 16 phút có lời dẫn thu âm.'},
  'dien-bien-phu':{url:'khong-gian/dien-bien-phu/',ten:'Sa bàn 3D Điện Biên Phủ 1954',ghiChu:'Tái dựng mô phỏng: lòng chảo Mường Thanh, tập đoàn cứ điểm, kéo pháo, xe thồ, các đợt tiến công, đồi A1, lá cờ trên nóc hầm Đờ Cát; phim tự động 16 phút 45 giây có lời dẫn. Cần đối chiếu tư liệu.'},
  'khe-sanh-1968':{url:'khong-gian/engine/2.2.0/sa-ban.html?goi=khe-sanh-1968',ten:'Sa bàn 3D Chiến dịch Đường 9 – Khe Sanh 1968',ghiChu:'Tái dựng mô phỏng: cụm cứ điểm Tà Cơn, pháo binh Co Roc, Làng Vây, chiến hào vây lấn, tiếp tế đường không, cuộc hành quân Pegasus; bảo tàng khí tài hai bên ở cuối phim.'},
  'dien-bien-phu-tren-khong-1972':{url:'khong-gian/engine/2.2.0/sa-ban.html?goi=dien-bien-phu-tren-khong-1972',ten:'Sa bàn 3D Hà Nội – Điện Biên Phủ trên không 1972',ghiChu:'Tái dựng mô phỏng: ra-đa, tên lửa S-75, pháo cao xạ, MiG-21 bảo vệ bầu trời Hà Nội; B-52 rơi ở Phù Lỗ, phố Khâm Thiên, hồ Hữu Tiệp; phim tự động 14 phút 43 giây có lời dẫn thu âm, bảo tàng khí tài ở cuối phim.'},
  'bach-dang-938':{url:'khong-gian/engine/2.1.1/sa-ban.html?goi=bach-dang-938',ten:'Sa bàn 3D Chiến thắng Bạch Đằng 938',ghiChu:'Tái dựng mô phỏng: cửa sông Bạch Đằng, bãi cọc đầu bịt sắt, thủy triều lên xuống, thuyền nhẹ quân Ngô nhử địch, chiến thuyền Nam Hán mắc cọc; phim tự động 12 phút 51 giây có lời dẫn thu âm.'},
  'tran-da-nang-1858':{url:'khong-gian/tran-da-nang-1858/',ten:'Sa bàn 3D Đà Nẵng 1858',ghiChu:'Tái dựng mô phỏng: hạm đội liên quân trong vịnh Đà Nẵng, thành Điện Hải, An Hải, súng thần công, đồn lũy Nguyễn Tri Phương; phim tự động 9 phút 54 giây có lời dẫn thu âm, bảo tàng vật dụng, binh khí có chế độ đi bộ tham quan.'},
  'mau-than-1968':{url:'khong-gian/engine/2.2.0/sa-ban.html?goi=mau-than-1968',ten:'Sa bàn 3D Mậu Thân 1968 – Mùa xuân làm rung chuyển nước Mỹ',ghiChu:'Tái dựng mô phỏng: Khe Sanh, Sài Gòn, Huế và các đô thị miền Nam trong Tết Mậu Thân; phim tự động 12 phút có lời dẫn thu âm, khí tài kho chung chuyển động.'},
  'van-tuong-1965':{url:'khong-gian/engine/2.2.0/sa-ban.html?goi=van-tuong-1965',ten:'Sa bàn 3D Vạn Tường 1965',ghiChu:'Tái dựng mô phỏng: sân bay Chu Lai, bãi An Cường, các thôn quanh Vạn Tường, đổ bộ đường biển và trực thăng; phim tự động 15 phút có lời dẫn thu âm.'},
  'ban-pha-mien-bac-1965':{url:'khong-gian/engine/2.2.0/sa-ban.html?goi=ban-pha-mien-bac-1965',ten:'Sa bàn 3D Miền Bắc 1965–1968 – Bầu trời rực lửa',ghiChu:'Tái dựng mô phỏng: Quảng Bình, cầu Hàm Rồng, bầu trời Hà Nội; pháo cao xạ, tên lửa, không quân nhân dân; phim tự động 13 phút có lời dẫn thu âm.'},
  'quang-tri':{url:'khong-gian/thanh-co-quang-tri/',ten:'Sa bàn 3D Thành cổ Quảng Trị 1972',ghiChu:'Tái dựng mô phỏng: địa hình, tường thành đổ nát, bộ đội vượt sông Thạch Hãn, xe tăng, máy bay, âm thanh chiến trường. Cần đối chiếu tư liệu.'}
 };
 const css=document.createElement('style');
 css.textContent='.vs-space3d{margin:0 0 16px;padding:16px 18px;border:1px solid #c9a35b;border-radius:14px;background:linear-gradient(120deg,#3a2a17,#1d2b2f)}'
  +'.vs-space3d b{display:block;color:#f4d49a;font-size:16px;margin-bottom:6px}.vs-space3d p{margin:0 0 12px;color:#d8cdb6;font-size:13px;line-height:1.6}'
  +'.vs-space3d a{display:inline-flex;align-items:center;gap:8px;background:#e2b768;color:#23190d;font-weight:800;text-decoration:none;padding:10px 18px;border-radius:10px;min-height:44px}'
  +'.vs-space3d a b{display:inline-grid;place-items:center;min-width:30px;height:22px;padding:0 5px;border-radius:5px;background:#1e2a27;color:#ebc88b;font-size:12px;font-weight:800;line-height:1}'
  +'.vs-space3d a:hover{filter:brightness(1.08)}.vs-space3d small{display:block;margin-top:8px;color:#a99d86;font-size:11px}';
 document.head.appendChild(css);
 function sceneId(){try{return (typeof active==='string'&&active.startsWith('scene:'))?active.slice(6):null}catch(_){return null}}
 function inject(){
  const sp=KHONG_GIAN_3D[sceneId()];const body=document.getElementById('modalbody');
  if(!sp||!body||body.querySelector('.vs-space3d'))return;
  const box=document.createElement('div');box.className='vs-space3d';
  const online=/^https?:$/.test(location.protocol);
  box.innerHTML='<b>'+sp.ten+'</b><p>'+sp.ghiChu+'</p>'+(online
   ?'<a class="v46-3d-button" href="'+sp.url+'"><b class="v46-3d-badge">3D</b>Vào sa bàn 3D</a><small>Trong sa bàn, bấm ⏻ Thoát để về Không gian lịch sử hoặc Trang chủ · nên mở trên máy tính, lần đầu tải vài chục MB.</small>'
   :'<small>Sa bàn 3D chỉ mở được khi chạy website qua máy chủ (start_local.command hoặc VPS).</small>');
  body.prepend(box);
 }
 if(typeof window.renderModal==='function'){
  const base=window.renderModal;
  window.renderModal=function(){const r=base.apply(this,arguments);try{inject()}catch(_){}return r};
 }
})();
