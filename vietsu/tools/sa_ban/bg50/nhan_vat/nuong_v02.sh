#!/bin/bash
# nướng lại nhân vật Biên Giới 1950 V0.2 — súng cầm theo hai tay (như sa bàn ĐBP)
# dùng: nuong.sh <ten: bd|bdx|ph|phx> <thư mục ra> [XEM=tiền tố] [clip...]
set -e
NV=/home/claude/bg50/nv; B=/home/claude/hoclichsu/vietsu/tools/sa_ban/nhan_vat_lai/nuong_nvz.py; S=/home/claude/hoclichsu/vietsu/tools/sa_ban/bg50/nhan_vat
export SUNG_DANG="dung:mang,di:mang,chay:thap,xung:thap,nhay:thap,nup:mang,quansat:mang,ngoi:thang,nem:xuong,ngoighe:thang,lai:lung,keo:lung,day:lung,nga:xuong,nam:xuong,tubinh:an,ngoitb:an"
CL="dung=DiCamSung_TaiCho:1 ngam=DungNgam:6 ban=DungBan:6 quy=QuyBan:6 chay=ChayToi_TaiCho:10 xung=ChayToi_TaiCho:10 di=DiCamSung_TaiCho:12 khom=DiKhom_TaiCho:10 nup=NupQuanSat:8 namban=NamNapDan:6 truon=TruonToi_TaiCho:10 nap=DungNapDan:8 nga=NgaXuong_TaiCho:10 nam=NgaXuong_TaiCho:1:1 nhay=NhayTuongXuong_TaiCho:12 quansat=NupQuanSat:6 nem=NemLuuDanDung:6 ngoi=NgoiNghi:3 ngoighe=NgoiGhe:1 lai=LaiXe:1"
t=$1; R=$2; shift 2; [ $# -gt 0 ] && CL="$*"
case $t in
 bd)  SUNG_CAM=$S/sung_mat49.json SUNG_NGHIENG=0.7 python3 $B $NV/bd50b.plain.glb $R/linh-bd50.nvz $R/linh-bd50.jpg 4000 1.65 $CL keo=KeoVat:10 day=ANIM_Pushing:10 ;;
 bdx) SUNG_CAM=$S/sung_mat49.json SUNG_NGHIENG=0.7 python3 $B $NV/bd50b.plain.glb $R/linh-bd50-x.nvz $R/linh-bd50-x.jpg 1300 1.65 $CL keo=KeoVat:10 day=ANIM_Pushing:10 ;;
 ph)  SUNG_CAM=$S/sung_truong_phap.json SUNG_NGHIENG=0.35 python3 $B $NV/phap50c.plain.glb $R/linh-phap.nvz $R/linh-phap.jpg 4000 1.72 $CL tubinh=TuBinhDi:12 ngoitb=TuBinhNgoi:3 ;;
 dc)  SUNG_CAM=/home/claude/hoclichsu/vietsu/tools/sa_ban/bg50/nhan_vat/do_dan_cong.json SUNG_DANG="dung:an,di:an,di2:an,chay:an,keo:an,day:an,khieng:an,xedap:an,vac:vai,ganh:ganh" python3 $B $NV/dancong2.plain.glb $R/dan-cong.nvz $R/dan-cong.jpg 3000 1.62 ${DC_CL:-dung=di_bo:1 di=di_bo:12 di2=di_bo:12 chay=chay:9 keo=keo_nang:10 day=day:10 vac=vac:12 ganh=vac:12 khieng=khieng:12 xedap=day_xe:12} ;;
 phx) SUNG_CAM=$S/sung_truong_phap.json SUNG_NGHIENG=0.35 python3 $B $NV/phap50c.plain.glb $R/linh-phap-x.nvz $R/linh-phap-x.jpg 1400 1.72 $CL tubinh=TuBinhDi:12 ngoitb=TuBinhNgoi:3 ;;
esac
