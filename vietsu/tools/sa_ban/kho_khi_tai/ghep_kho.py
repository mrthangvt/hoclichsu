#!/usr/bin/env python3
"""Ghép khối KHO KHÍ TÀI dùng chung (kho_kt_khoi.js) vào rieng.js của một gói 2.2 và chép mẫu kho vào props/khi-tai/.

    python3 vietsu/tools/sa_ban/kho_khi_tai/ghep_kho.py <id-gói> <thư mục mẫu kho .glb> tep_cu=ma [tep_cu=ma ...]

Ví dụ (Khe Sanh):
    ghep_kho.py khe-sanh-1968 vietsu/static/khong-gian/bao-tang-quan-su/models \
        data/may-bay/b-52d.glb=b52d data/xe/xe-tang-m48.glb=m48a3 ...

- tep_cu: đường dẫn mà mã gói đang gọi qua glbLoad (mẫu Tripo cũ). Mã cảnh giữ nguyên, glbLoad tự trả mẫu kho.
- Chèn khối ngay sau định nghĩa `const buiXe` (hoặc trước `//@@ s23` nếu không có), và gọi KHO.capNhat trong vòng vẽ
  (sau `updateLabels(); amTick(dt);`). Chạy lại được: khối cũ (giữa hai dấu KHO-KT) bị thay.
- Mẫu Tripo cũ không bị xoá ở đây (gói khác có thể còn dùng); xoá bằng tay khi chắc chắn.
"""
import json, re, shutil, sys
from pathlib import Path

GOC = Path(__file__).resolve().parents[4]
PACKS = GOC / 'vietsu/static/khong-gian/packs'
DAU, CUOI = '/* <<KHO-KT */', '/* KHO-KT>> */'


def main():
    if len(sys.argv) < 4:
        print(__doc__); sys.exit(1)
    goi, kho = sys.argv[1], Path(sys.argv[2])
    bang = dict(a.split('=', 1) for a in sys.argv[3:])
    thu = PACKS / goi
    rj = thu / 'rieng.js'
    s = rj.read_text(encoding='utf8')
    khoi = (Path(__file__).with_name('kho_kt_khoi.js')).read_text(encoding='utf8')
    khoi = DAU + '\nconst KHO_KT = ' + json.dumps(bang, ensure_ascii=False) + ';\n' + khoi.rstrip() + '\n' + CUOI
    if DAU in s:
        s = re.sub(re.escape(DAU) + r'.*?' + re.escape(CUOI), lambda m: khoi, s, flags=re.S)
    else:
        m = re.search(r'^const buiXe = .*?\n(?=\S)', s, flags=re.M | re.S)
        if m:
            s = s[:m.end()] + khoi + '\n' + s[m.end():]
        else:
            i = s.index('//@@ s23')
            s = s[:i] + khoi + '\n' + s[i:]
    goi_cn = "try { KHO.capNhat(performance.now() / 1000); } catch (e) { if (!KHO.loi) { KHO.loi = 1; console.error('Lỗi khí tài', e); } }"
    if 'KHO.capNhat(performance.now()' not in s:
        m = re.search(r'updateLabels\(\); amTick\(dt\);[^\n]*', s)
        assert m, 'không thấy vòng vẽ (updateLabels(); amTick(dt);)'
        s = s[:m.end()] + ' ' + goi_cn + s[m.end():]
    rj.write_text(s, encoding='utf8')
    ra = thu / 'props/khi-tai'; ra.mkdir(parents=True, exist_ok=True)
    for ma in sorted(set(bang.values())):
        shutil.copy2(kho / f'{ma}.glb', ra / f'{ma}.glb')
    print(goi, ': ghép khối kho,', len(bang), 'tệp →', ', '.join(sorted(set(bang.values()))))


if __name__ == '__main__':
    main()
