#!/usr/bin/env python3
"""Ghép tiếng cho teaser nhiều sa bàn (teaser.html): nhạc nền + tiếng nổ nhấn ở mỗi lần chuyển cảnh, chuẩn hoá −14 LUFS,
rồi ghép với hình H.264 thô thành MP4 (hai bước: thô → mp4 chỉ hình có mốc thời gian, rồi thêm tiếng).

Chạy:  python3 vietsu/tools/xuat_phim/ghep_teaser.py teaser_ra_mat \
          --nhac "/Volumes/.../ES_Final Battle - Max Anson.mp3" --nhac_tu 3 \
          --no "/Volumes/.../tieng_no_ngan_vang_doi-www_tiengdong_com.mp3" --ra ~/Desktop/teaser.mp4
Đọc từ KET_QUA (mặc định tools/xuat_phim/ket_qua): <ten>.h264, <ten>_xuat.json (mốc bắt đầu từng cảnh).
"""
import argparse, json, os, subprocess

GOC = os.path.dirname(os.path.abspath(__file__))
KQ = os.path.expanduser(os.environ.get('KET_QUA', os.path.join(GOC, 'ket_qua')))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('ten'); ap.add_argument('--nhac', required=True); ap.add_argument('--nhac_tu', type=float, default=0)
    ap.add_argument('--nhac_am', type=float, default=0.9); ap.add_argument('--no'); ap.add_argument('--no_am', type=float, default=0.55)
    ap.add_argument('--ra')
    a = ap.parse_args()
    bao = json.load(open(os.path.join(KQ, a.ten + '_xuat.json'), encoding='utf-8'))
    fps = bao['khung'][2]; tong = bao['khung_tong'] / fps
    hinh = os.path.join(KQ, a.ten + '.h264'); ra = os.path.abspath(os.path.expanduser(a.ra or os.path.join(KQ, a.ten + '.mp4')))
    am = os.path.join(KQ, a.ten + '_am.m4a')
    vao = ['-ss', str(a.nhac_tu), '-t', f'{tong:.3f}', '-i', os.path.abspath(a.nhac)]
    loc = [f'[0:a]aresample=48000,aformat=channel_layouts=stereo,volume={a.nhac_am},afade=t=in:d=0.4,afade=t=out:st={tong-3.2:.3f}:d=3.2[nhac]']
    ten_mix = ['[nhac]']
    if a.no:
        moc = [c['bat_dau'] for c in bao['canh'] if c.get('bat_dau') is not None]
        for j, m in enumerate(moc):
            vao += ['-i', os.path.abspath(a.no)]
            ms = int(max(0, m) * 1000)
            loc.append(f'[{j+1}:a]aresample=48000,aformat=channel_layouts=stereo,volume={a.no_am},adelay={ms}|{ms}[n{j}]')
            ten_mix.append(f'[n{j}]')
    loc.append(''.join(ten_mix) + f'amix=inputs={len(ten_mix)}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,atrim=0:{tong:.3f}[am]')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', *vao, '-filter_complex', ';'.join(loc), '-map', '[am]', '-c:a', 'aac', '-b:a', '192k', am], check=True)
    chi_hinh = ra + '.hinh.mp4'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-r', str(fps), '-i', hinh, '-map', '0:v', '-c:v', 'copy', chi_hinh], check=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', chi_hinh, '-i', am, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-shortest',
                    '-movflags', '+faststart', '-metadata', 'title=Học Lịch Sử – Sa bàn 3D các trận đánh lịch sử Việt Nam', ra], check=True)
    os.remove(chi_hinh)
    print('phim:', ra)
    subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,nb_frames,duration', '-of', 'compact', ra])


if __name__ == '__main__':
    main()
