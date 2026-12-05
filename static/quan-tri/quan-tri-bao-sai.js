/* Học Lịch Sử — CMS V8.4: Báo sai sót (góp ý từ nút ở chân trang, máy chủ vs_bao_sai.py).
   Lọc theo trạng thái; đổi trạng thái (Mới → Đang xem → Đã sửa / Không sửa / Rác), ghi chú nội bộ; quản trị xóa được.
   Sửa xong nên ghi một dòng vào vietsu/data/dinh_chinh.json để hiện ở "Nhật ký đính chính" trên trang Nguồn & phương pháp. */
(function(){
'use strict';
const QT=window.QT;const {api,bao,esc,$,$$}=QT;
QT.tieuDe['bao-sai-sot']='Báo sai sót';
const TT=[['moi','Mới'],['dang-xem','Đang xem'],['da-sua','Đã sửa'],['khong-sua','Không sửa'],['rac','Rác']];
const tenTT=v=>(TT.find(x=>x[0]===v)||[0,v])[1];
let LOC='moi';
QT.trang['bao-sai-sot']=async(v)=>{
  v.innerHTML='<div class="cong-cu" id="bsLoc"></div><div id="bsDs"><p class="dang-tai">Đang tải…</p></div>';
  await ve();
};
async function ve(){
  let d;try{d=await api('/api/v8/bao-sai-sot'+(LOC?'?trang_thai='+LOC:''));}
  catch(e){$('#bsDs').innerHTML='<div class="the"><p style="margin:0">'+esc(e.message)+'</p></div>';return;}
  const dem=d.dem||{},tong=Object.values(dem).reduce((a,b)=>a+b,0);
  $('#bsLoc').innerHTML=TT.map(([k,t])=>'<button class="nut nho'+(k===LOC?' chinh':'')+'" data-loc="'+k+'">'+t+' ('+(dem[k]||0)+')</button>').join('')+
    '<button class="nut nho'+(!LOC?' chinh':'')+'" data-loc="">Tất cả ('+tong+')</button>';
  $$('[data-loc]').forEach(b=>b.onclick=()=>{LOC=b.dataset.loc;ve();});
  if(!d.ds.length){$('#bsDs').innerHTML='<div class="the"><p class="phu-dong" style="margin:0">Không có góp ý nào ở mục này.</p></div>';return;}
  const laQT=QT.toi().vai_tro==='quan-tri';
  $('#bsDs').innerHTML=d.ds.map(r=>'<div class="the" data-id="'+r.id+'">'+
    '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:baseline;margin-bottom:6px"><b>#'+r.id+' · '+esc(d.loai[r.loai]||r.loai)+'</b>'+
    '<span class="phu-dong">'+new Date(r.luc).toLocaleString('vi-VN')+' · '+esc(tenTT(r.trang_thai))+'</span></div>'+
    '<div class="phu-dong" style="word-break:break-all;margin-bottom:8px">'+(r.trang?'<a href="'+esc(r.trang)+'" target="_blank" rel="noopener">'+esc(r.tieu_de_trang||r.trang)+'</a>':'(không rõ trang)')+'</div>'+
    '<div style="white-space:pre-wrap;margin-bottom:8px">'+esc(r.noi_dung)+'</div>'+
    (r.nguon?'<div style="white-space:pre-wrap;margin-bottom:6px"><b>Nguồn:</b> '+esc(r.nguon)+'</div>':'')+
    (r.lien_he?'<div style="margin-bottom:6px"><b>Liên hệ:</b> <a href="mailto:'+esc(r.lien_he)+'">'+esc(r.lien_he)+'</a></div>':'')+
    '<textarea rows="2" placeholder="Ghi chú nội bộ (đã đối chiếu nguồn nào, sửa ở đâu…)" data-gc>'+esc(r.ghi_chu)+'</textarea>'+
    '<div class="cong-cu" style="margin:8px 0 0">'+TT.filter(x=>x[0]!==r.trang_thai).map(([k,t])=>'<button class="nut nho" data-tt="'+k+'">'+t+'</button>').join('')+
    '<button class="nut nho" data-luu>Lưu ghi chú</button>'+(laQT?'<button class="nut nho nguy" data-xoa style="margin-left:auto">Xóa</button>':'')+'</div></div>').join('');
  $$('#bsDs [data-id]').forEach(k=>{
    const id=k.dataset.id;
    $$('[data-tt]',k).forEach(b=>b.onclick=async()=>{try{await api('/api/v8/bao-sai-sot/'+id,{method:'PATCH',body:{trang_thai:b.dataset.tt,ghi_chu:$('[data-gc]',k).value}});bao('Đã chuyển sang “'+tenTT(b.dataset.tt)+'”.');ve();}catch(e){bao(e.message,1);}});
    $('[data-luu]',k).onclick=async()=>{try{await api('/api/v8/bao-sai-sot/'+id,{method:'PATCH',body:{ghi_chu:$('[data-gc]',k).value}});bao('Đã lưu ghi chú.');}catch(e){bao(e.message,1);}};
    const x=$('[data-xoa]',k);if(x)x.onclick=async()=>{if(!confirm('Xóa hẳn góp ý #'+id+'?'))return;try{await api('/api/v8/bao-sai-sot/'+id,{method:'DELETE'});ve();}catch(e){bao(e.message,1);}};
  });
}
})();
