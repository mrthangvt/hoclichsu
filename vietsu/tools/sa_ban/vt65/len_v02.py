"""Nâng gói van-tuong-1965 lên V0.2 (12/12/2026, anh Thắng: "update khí tài mới và đẩy lên hoclichsu.com").

    python3 vietsu/tools/sa_ban/vt65/len_v02.py

rieng.js của gói Khe Sanh đã đổi nhiều sau V0.1 nên rieng_tu_ks.py không dựng lại được từ đầu; công cụ này sửa thẳng rieng.js đang có:
1. Thay khối Vạn Tường (từ dòng đầu mau_vt.js tới hết bien_dao_vt.js) bằng mau_vt.js + bien_dao_vt.js hiện tại.
2. Nhân vật: bỏ mẫu bị sổ nhan_vat_chuan.json ghi lỗi (bộ đội Thành cổ tay trái không cầm súng; dân Nam Bộ dáng thế võ) →
   mẫu đã duyệt của gói Bình Giã 1964: linh-qgp-a(-x).nvz + hai ảnh màu a/b, dan-nam-bo.nvz + ba màu áo (KHUNG_SA_BAN mục 58–59).
3. Ghép khối KHO KHÍ TÀI (ghep_kho.py) với đủ bảng mẫu: 9 mẫu mới + M48A3, UH-1B (thay UH-1H), M35A2.
4. Xoá tệp không còn dùng (props/xe, props/may-bay, nhân vật cũ), cập nhật pack.json (phiên bản, nhân vật, chú thích, taiSau).
Chạy lại được (mỗi bước kiểm tra trạng thái trước khi sửa)."""
import json, shutil, subprocess, sys
from pathlib import Path

D = Path(__file__).resolve().parent
GOC = D.parents[3]
PACKS = GOC / 'vietsu/static/khong-gian/packs'
G = PACKS / 'van-tuong-1965'
BG = PACKS / 'chien-dich-binh-gia-1964'
KHO = GOC / 'vietsu/static/khong-gian/bao-tang-quan-su/models'
rj = G / 'rieng.js'
s = rj.read_text(encoding='utf8')

# 1. khối Vạn Tường
DAU = '// ================================================================== VẠN TƯỜNG 1965 · mẫu'
CUOI = "KS.diBo = [CL.x + RW_R.x * 120, CL.z + RW_R.z * 120]; }\n}\n"
a = s.index(DAU); b = s.index(CUOI, a) + len(CUOI)
s = s[:a] + (D / 'mau_vt.js').read_text(encoding='utf8').rstrip() + '\n' + (D / 'bien_dao_vt.js').read_text(encoding='utf8').rstrip() + '\n' + s[b:]

# 2. nhân vật đã duyệt (như bg64/rieng_tu_tn.py)
R = [("dongNap('qgpB', 'linh-qgp-b', 'linh-qgp-b', 300);", "dongNap('qgpB', 'linh-qgp-a', 'linh-qgp-b', 300);"),
     ("dongNap('qgpBx', 'linh-qgp-b-x', 'linh-qgp-b', 700);", "dongNap('qgpBx', 'linh-qgp-a-x', 'linh-qgp-b', 700);"),
     ("dongNap('dan0', 'dan-nam-bo-1', 'dan-nam-bo-1', 200); dongNap('dan1', 'dan-nam-bo-2', 'dan-nam-bo-2', 200); dongNap('dan2', 'dan-nam-bo-3', 'dan-nam-bo-3', 200);",
      "dongNap('dan0', 'dan-nam-bo', 'dan-nam-bo-nau', 200); dongNap('dan1', 'dan-nam-bo', 'dan-nam-bo-den', 200); dongNap('dan2', 'dan-nam-bo', 'dan-nam-bo-trang', 200);")]
for x, y in R:
    if x in s:
        assert s.count(x) == 1, x[:60]; s = s.replace(x, y)
    else:
        assert y in s, ('không thấy', x[:60])
rj.write_text(s, encoding='utf8')

# 3. khối kho + mẫu
BANG = {f'data/khi-tai/{m}.glb': m for m in ['uh34d', 'lvtp5', 'lcvp', 'a4c', 'dd886', 'apa33', 'ontos', 'coi60', 'coi82']}
BANG.update({'data/xe/m48a3.glb': 'm48a3', 'data/may-bay/uh1h.glb': 'uh1b', 'data/xe/xe-tai.glb': 'm35a2'})
subprocess.run([sys.executable, str(D.parent / 'kho_khi_tai/ghep_kho.py'), 'van-tuong-1965', str(KHO)] + [f'{k}={v}' for k, v in BANG.items()], check=True)
sys.path.insert(0, str(D.parent / 'kho_khi_tai')); from va_canh_quat import va
rj.write_text(va(rj.read_text(encoding='utf8')), encoding='utf8')

# 4. nhân vật, tệp cũ
U = G / 'units'
for f in ['linh-qgp-a.nvz', 'linh-qgp-a-x.nvz', 'linh-qgp-a.jpg', 'linh-qgp-b.jpg', 'dan-nam-bo.nvz', 'dan-nam-bo-nau.jpg', 'dan-nam-bo-den.jpg', 'dan-nam-bo-trang.jpg']:
    shutil.copyfile(BG / 'units' / f, U / f)
for f in ['linh-qgp-b.nvz', 'linh-qgp-b-x.nvz'] + [f'dan-nam-bo-{i}.{e}' for i in (1, 2, 3) for e in ('nvz', 'jpg')] + ['../props/xe/m48a3.glb', '../props/xe/xe-tai.glb', '../props/may-bay/uh1h.glb']:
    p = (U / f).resolve()
    if p.exists(): p.unlink()
for d in [G / 'props/xe', G / 'props/may-bay']:
    if d.exists() and not any(d.iterdir()): d.rmdir()

P = json.loads((G / 'pack.json').read_text(encoding='utf8'))
P['version'] = '0.2.0'
P['units']['linh-qgp-a']['note'] = 'mẫu đã duyệt (gói Bình Giã 1964: tay phải ở tay cầm có cò, tay trái đỡ ốp lót) — mũ tai bèo; lưới thưa units/linh-qgp-a-x.nvz'
P['units']['linh-qgp-b'] = {'file': 'units/linh-qgp-a.nvz', 'image': 'units/linh-qgp-b.jpg', 'side': 0, 'note': 'cùng mẫu đã duyệt, ảnh màu b (đầu trần) — dùng cả cho du kích'}
P['units']['dan-nam-bo'] = {'file': 'units/dan-nam-bo.nvz', 'image': 'units/dan-nam-bo-nau.jpg', 'side': 0,
                            'note': 'mẫu dân đứng thẳng đã duyệt (gói Bình Giã 1964), ba màu áo nâu / đen / trắng — tạm cho nông dân Quảng Ngãi 1965'}
P['ui']['legendNote'] = P['ui']['legendNote'].replace(
    'Tàu chiến, tàu đổ bộ, xe lội nước LVTP-5, trực thăng UH-34D, máy bay A-4 hiện là mẫu dựng bằng mã (chờ mẫu kho).',
    'Khí tài dùng mẫu kho chung dựng theo bản vẽ (UH-34D, UH-1B, LVTP-5, LCVP, A-4C, M48A3, M50A1 Ontos, tàu Orleck DD-886, Bayfield APA-33, cối 60/82 mm); tàu đổ bộ LST-1161 và súng máy của ta còn là mẫu dựng bằng mã.')
P['taiSau'] = [g for g in P['taiSau'] if g not in ('props/xe/*.glb', 'props/may-bay/*.glb')]
for g in ['props/khi-tai/m48a3.glb', 'props/khi-tai/uh1b.glb', 'props/khi-tai/m35a2.glb']:
    if g not in P['taiSau']: P['taiSau'].insert(0, g)
(G / 'pack.json').write_text(json.dumps(P, ensure_ascii=False, indent=1), encoding='utf8')
print('V0.2 ok:', sorted(p.name for p in (G / 'props/khi-tai').iterdir()))
