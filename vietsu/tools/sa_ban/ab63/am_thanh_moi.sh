#!/bin/bash
# Âm thanh anh Thắng gửi 04/12/2026 (_KHO-CHUNG/nhac-nen, tiengdong.com) → audio/ của gói Ấp Bắc. Chạy SAU dung_goi.py (dung_goi chép âm thanh Bình Giã, đè trucan*).
#   bash am_thanh_moi.sh <thư mục nhac-nen> <thư mục gói>
# trucan / trucanxa: trực thăng gần / xa (lọc thấp) · canhquat: L-19 · c47: C-47 (tiếng máy bay cánh quạt lớn) · tieulien: súng nhỏ (thay ak47) · xedung: M113 đứng nổ máy
N="$1"; A="$2/audio"; E="-vn -ac 1 -ar 44100 -b:a 80k -map_metadata -1"; F="afade=t=in:d=0.08,areverse,afade=t=in:d=0.08,areverse"
ffmpeg -v error -y -ss 90 -t 20 -i "$N/tieng_may_bay_truc_thang_keu-www_tiengdong_com.mp3" -af "loudnorm=I=-18,$F" $E "$A/trucan.mp3"
ffmpeg -v error -y -ss 150 -t 20 -i "$N/tieng_may_bay_truc_thang_keu-www_tiengdong_com.mp3" -af "lowpass=f=700,loudnorm=I=-20,$F" $E "$A/trucanxa.mp3"
ffmpeg -v error -y -i "$N/tieng_may_bay_canh_quat_bay_tren_bau_troi-www_tiengdong_com.mp3" -af "loudnorm=I=-18,$F" $E "$A/canhquat.mp3"
ffmpeg -v error -y -i "$N/Am_thanh_tieng_may_bay_nem_bom-www_tiengdong_com.mp3" -af "loudnorm=I=-18,$F" $E "$A/c47.mp3"
ffmpeg -v error -y -i "$N/tieng_sung_tieu_lien-www_tiengdong_com.mp3" -af "loudnorm=I=-18,$F" $E "$A/tieulien.mp3"
ffmpeg -v error -y -i "$N/tieng_Dong_co_xe_tai_chay_khong_tai-www_tiengdong_com.mp3" -af "loudnorm=I=-18,$F" $E "$A/xedung.mp3"
