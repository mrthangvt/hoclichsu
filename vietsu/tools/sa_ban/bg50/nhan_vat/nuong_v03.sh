#!/bin/bash
# Biên Giới 1950 V0.3 (anh Thắng 05/12): bộ đội mới — nhân vật anh gắn xương Mixamo (áo trấn thủ, mũ nan, dép cao su; mẫu ĐBP PR 129),
# bàn tay hai dáng (tay_mixamo.py cam|nam): tay nắm súng → dáng cầm, tay không → nắm kín; súng nằm trong lỗ nắm tay phải (mốc cầm),
# tay trái IK nắm băng đạn MAT-49; động tác Shooter Pack (dien-bien-phu/models/dongtac_moi.glb) cho đi khom, nhảy qua hào.
# dùng: nuong_v03.sh <bd|bdx> <thư mục ra> <thư mục làm việc (bd_cam.glb, bd_nam.glb, dt2.glb)>
#   chuẩn bị: tay_mixamo.py bodoidienbien.fbx cam|nam mx_*.glb → TAY_CUNG=1 khop_rig.py linh_balo_raw.glb Rig_QDND_V2 QDND_V2_Nguoi mx_*.glb bd_*.glb
#             node ghep_anim.mjs linh_balo_raw.glb dongtac_moi_raw.glb dt1.glb → tao_ngoi.py dt1.glb dt2.glb
set -e
D=$(cd "$(dirname "$0")" && pwd); B=$D/../../nhan_vat_lai/nuong_nvz.py; PY=${PY:-python3}
t=$1; R=$2; W=$3; shift 3
export DONG_TAC=$W/dt2.glb TAY_B=$W/bd_nam.glb SUNG_CAM=$D/sung_mat49_bang.json SUNG_NGHIENG=0.7 TAY_TRAI_IK=1
# súng: chạy, xung phong, nhảy qua hào → súng theo hai bàn tay (không ghi trong SUNG_DANG): tay phải nắm báng, tay trái nắm băng đạn, súng ngang hông
# nhịp bước khớp tốc độ dời chỗ trong rieng.js (TOC_DI 1,0 m/s, TOC_CHAY 3,3 m/s)
export SUNG_LUNG=0.12   # khoác sau lưng: áp lưng áo trấn thủ (mẫu cũ có ba lô nên cách 0,2 m)
export NHIP="di:1.0,chay:3.3,xung:3.3,keo:0.45"   # V0.4: kéo pháo đi khom tiến lên theo dây (TOC_KEO 0,45 m/s), không quỳ trượt
# V0.4 (anh Thắng, ảnh mẫu): ngắm, bắn đứng, bắn quỳ → thế tì vai (báng vào hõm vai, má áp báng, tay trái đỡ ống bọc nòng); V0.5: chạy, xung phong → báng kẹp nách, mũi súng hướng trước (hong)
export SUNG_DANG="ngam:tivai,ban:tivai,quy:tivai,chay:hong,xung:hong,dung:mang,di:mang,nup:mang,quansat:mang,ngoi:lung,nem:lung,ngoighe:lung,lai:lung,keo:lung,day:lung,nga:xuong,nam:xuong"
# bàn tay <phải><trái>: c dáng cầm (nắm báng, băng đạn), n nắm kín (tay không) — TAY_DANG=ten:cn,... chỉ để ép tay một động tác
export TAY_DANG=""   # để trống: tay nắm súng ở khung nào thì dáng cầm, còn lại nắm kín (tự động theo SUNG_DANG + IK tay trái)
CL="dung=DiCamSung_TaiCho:1 ngam=DungNgam:6 ban=DungBan:6 quy=QuyBan:6 chay=ChayToi_TaiCho:10 xung=ChayToi_TaiCho:10 di=DiCamSung_TaiCho:12 khom=KhomDiMoi:10 nup=NupQuanSat:8 namban=NamNapDan:6 truon=TruonToi_TaiCho:10 nap=DungNapDan:8 nga=NgaXuong_TaiCho:10 nam=NgaXuong_TaiCho:1:1 nhay=NhayQuaHao:14 quansat=NupQuanSat:6 nem=NemLuuDanDung:6 ngoi=NgoiNghi:3 ngoighe=NgoiGhe:1 lai=LaiXe:1 keo=DiKhom_TaiCho:12 day=ANIM_Pushing:10"
[ $# -gt 0 ] && CL="$*"
case $t in
 bd)  $PY -I $B $W/bd_cam.glb $R/linh-bd50.nvz $R/linh-bd50.jpg 4000 1.65 $CL ;;
 bdx) GIU_TAY=0 $PY -I $B $W/bd_cam.glb $R/linh-bd50-x.nvz $R/linh-bd50-x.jpg 1300 1.65 $CL ;;
 # V0.4 lính Pháp: mẫu lính Pháp ĐBP 1954 (LinhPhap_DBP1954.glb anh vẽ) → chuan_bi_phap.py → tay_mixamo.py cam|nam → khop_rig.py (ph_cam.glb, ph_nam.glb trong $W/phap)
 #   súng như sa bàn ĐBP: MAT-49 báng kéo (cùng thế tì vai); tù binh: hai tay đặt trên đầu (TAY_DAU, IK) trên động tác đi / quỳ
 #   lưới MPFB nhiều lớp (thân trần dưới áo, bàn tay ~6300 mặt): AN_DA bỏ da bị áo che, TAY_TRI giảm riêng bàn tay — không thì giảm lưới làm thân thành gai
 ph|phx) n=4500; o=linh-phap; [ $t = phx ] && n=1600 && o=linh-phap-x && export GIU_TAY=0
    AN_DA=0,0.5,0.5,1 TAY_TRI=1200 TAY_B=$W/phap/ph_nam.glb TAY_DAU=tubinh,ngoitb SUNG_DANG="$SUNG_DANG,tubinh:an,ngoitb:an" $PY -I $B $W/phap/ph_cam.glb $R/$o.nvz $R/$o.jpg $n 1.72 $CL tubinh=DiCamSung_TaiCho:12 ngoitb=QuyNghi:3 ;;
esac
