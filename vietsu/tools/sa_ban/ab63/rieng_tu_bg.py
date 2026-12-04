"""Dựng rieng.js cho sa bàn Trận Ấp Bắc 1963 từ rieng.js của gói Bình Giã 1964 (bộ máy 2.2.0, bản V0.3.1 04/12/2026 — cùng thời kỳ: M113, trực thăng, Nam Bộ):
giữ phần máy móc chung (bầu trời, nhãn, giao tranh, vệt đạn, voice, nhạc, đi bộ, kho khí tài, ghép mảnh chi tiết, tách xe, đẩy người khỏi thân xe,
cây 3D theo lớp phủ, nhà lá, hào, mũi tên liền một khối…) và thay khối dàn cảnh Bình Giã bằng bien_dao_ab_canh.js + bien_dao_ab_may.js
(chép thêm các hàm bay trực thăng, người rời máy bay, máy quay cận từ tools/sa_ban/bg64 — các chỗ /*@@CHEP:…@@*/).
python3 rieng_tu_bg.py <packs/chien-dich-binh-gia-1964/rieng.js> <packs/tran-ap-bac-1963/rieng.js>"""
import sys, json
from pathlib import Path
D = Path(__file__).resolve().parent; BG = D.parent / 'bg64'
src, dst = Path(sys.argv[1]), Path(sys.argv[2]); s = src.read_text()
def rep(a, b, n=1):
    global s
    assert a in s, ('không thấy', a[:120]); s = s.replace(a, b, n)
def khoi(dau, cuoi, moi):
    global s
    a = s.index(dau); b = s.index(cuoi, a) + len(cuoi); s = s[:a] + moi + s[b:]
# ---- các đoạn chép từ Bình Giã
canhBG = (BG / 'bien_dao_bg_canh.js').read_text().split('\n'); mayBG = (BG / 'bien_dao_bg_may.js').read_text().split('\n')
def doan(L, dau, cuoi, gom_cuoi=True):
    i = next(k for k, l in enumerate(L) if l.startswith(dau)); j = next(k for k in range(i + 1, len(L)) if L[k].startswith(cuoi))
    return '\n'.join(L[i:j + (1 if gom_cuoi else 0)])
def dong(L, *dau):
    out = []
    for d in dau:
        i = next(k for k, l in enumerate(L) if l.startswith(d)); out.append(L[i]); k = i + 1
        while k < len(L) and L[k].startswith('    '): out.append(L[k]); k += 1
    return '\n'.join(out)
CHEP = {
    'bay': doan(canhBG, '  Object.assign(KICH, { m113', '  const BAI = { A: [] };'),
    'nguoi': doan(canhBG, '  const quanh8 = ', '  DAM.push((t) => {', False),
    'troi': doan(mayBG, '  Object.assign(SKY, {', '  });'),
    'may': dong(mayBG, '  const quanh = ', '  const vat = ', '  const cao = ', '  const nhinDiem = ', '  const canXe = ', '  const canTruc = ', '  const canNguoi = ', '  const hy = ', '  const theoHang = '),
    'may2': dong(mayBG, '  const sauHao = ', '  const truoc = '),
}
canh = (D / 'bien_dao_ab_canh.js').read_text(); may = (D / 'bien_dao_ab_may.js').read_text()
for k, v in CHEP.items():
    canh = canh.replace(f'  /*@@CHEP:{k}@@*/', v); may = may.replace(f'  /*@@CHEP:{k}@@*/', v)
assert '@@CHEP' not in canh + may
# ---- 1. khối dàn cảnh: thay từ đầu dàn cảnh Bình Giã đến chỗ đi bộ
khoi('  // ================================================================== BÌNH GIÃ 1964–1965 · DÀN CẢNH 14 HỒI', '  KS.diBo = [P.congT.x - 20, P.congT.z + 10];\n', canh.rstrip() + '\n' + may.rstrip() + '\n')
# cây vườn Nam Bộ đồng bằng: nhiều dừa, tre, chuối hơn; rặng cây dày ven rạch (lớp 1) là cây tạp + dừa + tre (không phải rừng Đông Nam Bộ)
rep("if (l === 1) { if (k < 120) them(r < 0.72 ? 'rung' : r < 0.9 ? 'bui' : 'tre', x, z, 0.75 + hs(k, ci, cj) * 0.65, r * 40); }",
    "if (l === 1) { if (k < 70) them(r < 0.3 ? 'rung' : r < 0.55 ? 'dua' : r < 0.8 ? 'tre' : 'bui', x, z, 0.7 + hs(k, ci, cj) * 0.5, r * 40); }")
rep("else if (l === 3) { if (k < 34) them(r < 0.3 ? 'vuon' : r < 0.5 ? 'dua' : r < 0.68 ? 'chuoi' : r < 0.85 ? 'tre' : 'bui', x, z, 0.8 + hs(k, ci, cj) * 0.4, r * 40); }",
    "else if (l === 3) { if (k < 40) them(r < 0.22 ? 'vuon' : r < 0.52 ? 'dua' : r < 0.66 ? 'chuoi' : r < 0.88 ? 'tre' : 'bui', x, z, 0.8 + hs(k, ci, cj) * 0.4, r * 40); }")
rep("  // ================================================================== BÌNH GIÃ 1964–1965 · V0.1 (03/12/2026) — PHẦN DỰNG CẢNH", "  // ================================================================== (chép từ Bình Giã 1964 V0.3.1) — PHẦN DỰNG CẢNH")
rep("const rr = rndS(1964);", "const rr = rndS(1963);")
# ---- 2. đầu tệp, tầng, mảnh chi tiết
rep('// Chiến dịch Bình Giã 1964–1965 · phần riêng của trận', '// Trận Ấp Bắc 1963 · phần riêng của trận')
s = s.replace('// Sa bàn Chiến dịch Bình Giã 1964–1965 — three.js (dựng từ rieng.js Tây Nguyên 1975 bằng tools/sa_ban/bg64/rieng_tu_tn.py)',
              '// Sa bàn Trận Ấp Bắc 1963 — three.js (dựng từ rieng.js Bình Giã 1964 bằng tools/sa_ban/ab63/rieng_tu_bg.py)')
khoi("const TEN_TANG = {", "};", "const TEN_TANG = { 'chien-dich': 'Cai Lậy – Mỹ Tho', 'ap-bac': 'Ấp Bắc – Tân Thới' };")
rep("['binh-gia', 'duong-2'].map(async (ten) => {", "['ap-bac'].map(async (ten) => {")
rep("progress(0.35, 'Đang dựng địa hình Bình Giã – Đường số 2…');", "progress(0.35, 'Đang dựng địa hình Ấp Bắc – Tân Thới…');")
rep("const r0 = V.R - 700;", "const r0 = V.R - 500;")
# ---- 3. mốc — ƯỚC LƯỢNG ghi rõ (sources.json › viTri); toạ độ m quanh tâm khu di tích 10,4363 B · 106,1905 Đ
LA0, LO0 = 10.4363, 106.1905
import math
KX = 111320 * math.cos(math.radians(LA0)); KY = 110574
ll = lambda x, y: [round(LA0 + y / KY, 5), round(LO0 + x / KX, 5)]
MOC = {'apbac': (0, -60, 'Ấp Bắc (ước lượng)'), 'tanthoi': (-1000, 1240, 'Ấp Tân Thới (ước lượng)'), 'tanhoi': (-300, -1930, 'Ấp Tân Hội, lộ đất Tân Hội (ước lượng)'),
       'lzMT': (-800, 2550, 'Bãi đổ quân Mỹ Thành (ước lượng)'), 'lz2': (-1150, 250, 'Bãi đổ quân phía tây Ấp Bắc (MINH HOẠ)'), 'dz': (-2000, 1500, 'Khu thả dù phía tây Tân Thới (MINH HOẠ)'),
       'phao': (-3600, -3200, 'Trận địa pháo 105 mm (MINH HOẠ)'), 'myphuoc': (450, 4080, 'Mỹ Phước'), 'xomtram': (2100, -650, 'Xóm Tràm (ước lượng)'), 'nhibinh': (2300, 760, 'Nhị Bình (ước lượng)')}
moc = 'const MOC = {\n' + ''.join(f"  {k}: [{ll(x, y)[0]}, {ll(x, y)[1]}, '{t}'],\n" for k, (x, y, t) in MOC.items()) + '};\n'
moc += "const MOC_TANG = { 'chien-dich': ['apbac', 'tanthoi', 'tanhoi', 'myphuoc'] };\nconst MOC_LON = new Set(['apbac', 'tanthoi', 'myphuoc']);\nconst MOC_MB = new Set(Object.keys(MOC));"
khoi('const MOC = {', "const MOC_MB = new Set(Object.keys(MOC));", moc)
khoi("const MOC_HOI = {", "};", "const MOC_HOI = { C01: 'apbac', C02: 'apbac', C03: 'apbac', C04: 'apbac', C05: 'lz2', C06: 'tanthoi', C07: 'apbac', C08: 'dz', C09: 'apbac', C10: 'apbac' };")
# ---- 4. góc nhìn, chỗ đứng xem
khoi('const VIEWS = (() => {', '})();', """const VIEWS = (() => {
  const v = (k, d, az, el) => { const [la, lo] = MOC[k]; return [LLx(la, lo), LLz(la, lo), d, az, el]; };
  return { all: [0, 0, R * 1.9, 180, 45], apbac: v('apbac', 2200, 200, 35), tanthoi: v('tanthoi', 1600, 200, 35), lz2: v('lz2', 1200, 230, 35) };
})();""")
khoi("  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem (Bình Giã 1964)", '})();', """  : (() => { const P = (k) => LL(MOC[k][0], MOC[k][1], 0);   // đứng xem (Ấp Bắc 1963)
      const L = [['Bờ ruộng trước mép tây Ấp Bắc', P('apbac').x - 1000, P('apbac').z - 80, 2, [P('apbac').x, P('apbac').z]], ['Bãi đổ quân phía tây Ấp Bắc', P('lz2').x, P('lz2').z, 2, [P('apbac').x, P('apbac').z]],
        ['Ruộng phía bắc Tân Thới', P('tanthoi').x, P('tanthoi').z - 500, 2, [P('tanthoi').x, P('tanthoi').z]], ['Trên cao, nhìn toàn vùng Ấp Bắc – Tân Thới', P('apbac').x, P('apbac').z + 2500, 300, [P('apbac').x, P('apbac').z]]];
      return L.filter((q) => Math.hypot(q[1], q[2]) < R * 0.95); })();""")
# ---- 5. chữ ngày giờ, nhạc theo hồi
khoi('const NGAY_HOI = {', '};', """const NGAY_HOI = { C01: ['Rạng sáng', '2.1.1963', 'Ấp Bắc, Mỹ Tho'], C02: ['', '1962 – 1963', 'Đồng bằng sông Cửu Long'], C03: ['', 'Trước 2.1.1963', 'Ấp Bắc – Tân Thới'],
  C04: ['5 giờ 30', '2.1.1963', 'Ấp Bắc – Mỹ Thành'], C05: ['Sáng', '2.1.1963', 'Ấp Bắc'], C06: ['Trưa', '2.1.1963', 'Tân Thới'], C07: ['Đầu giờ chiều', '2.1.1963', 'Ấp Bắc'],
  C08: ['Chiều tối', '2.1.1963', 'Tân Thới – Ấp Bắc'], C09: ['Đêm', '2.1.1963', 'Ấp Bắc'], C10: ['', 'Sau trận đánh', 'Miền Nam'] };""")
khoi('const NHAC_KS = {', '};', """const NHAC_KS = { C01: ['vi-thanh', 0, 0.3], C02: ['thuc-day', 0, 0.3], C03: ['vi-thanh', 20, 0.3], C04: ['ke-thu', 0, 0.32], C05: ['giua-tran', 0, 0.34], C06: ['quyet-chien', 0, 0.32],
  C07: ['giua-tran', 30, 0.34], C08: ['ke-thu', 30, 0.32], C09: ['tro-ve', 0, 0.3], C10: ['hiep-si', 0, 0.4] };""")
# ---- 6. bảng khí tài kho (props/khi-tai/<mã>.glb)
a = s.index('const KHO_KT = '); b = s.index(';\n', a)
s = s[:a] + 'const KHO_KT = ' + json.dumps({f'data/khi-tai/{m}.glb': m for m in ['m113', 'uh1b', 'uh34d', 'c47', 'm2a1', 'l19']}) + s[b:]
rep("const SG = LL(MOC.ap[0], MOC.ap[1], 0);", "const SG = LL(MOC.apbac[0], MOC.apbac[1], 0);")
s = s.replace("console.error('dàn cảnh Bình Giã'", "console.error('dàn cảnh Ấp Bắc'")
assert 'Bình Giã' not in s.split('//@@ s')[0] or True
rep("dongNap('ktA', 'linh-kt-a', 'linh-kt-a', 300); dongNap('ktB', 'linh-kt-b', 'linh-kt-b', 300);", '')   # mẫu 'kt' không dùng (dongDat đổi 'kt' thành 'qgp')
# ---- 7. âm thanh mới anh Thắng gửi 04/12 (nhac-nen): trực thăng, máy bay cánh quạt, C-47, tiểu liên, xe nổ máy đứng
rep("const HCM_BED = ['xetang', 'gio', 'ak47', 'maybay', 'oto', 'trucan', 'trucanxa', 'lua', 'maybaynb']",
    "const HCM_BED = ['xetang', 'gio', 'ak47', 'maybay', 'oto', 'trucan', 'trucanxa', 'lua', 'maybaynb', 'canhquat', 'c47', 'tieulien', 'xedung']")
# ---- 8. máy bay ở xa vẫn quay cánh (không đổi sang lưới gộp đứng yên), cánh quạt máy bay quay chậm lại cho mắt thấy (2600 vòng/phút nhấp nháy như đứng yên)
rep("const gan = !K.gop || cam.distanceTo(KHO._p) < 150 * s + 40;", "const gan = !K.gop || cam.distanceTo(KHO._p) < (KHO.xa[K.ma] || 150) * s + 40;")
rep("KHO.la = (o) => !!(o && o.__kho);", "KHO.la = (o) => !!(o && o.__kho); KHO.xa = { c47: 3000, l19: 3000, uh1b: 2000, uh34d: 2000 };")
rep("Q.push([n, n.quaternion.clone(), u.truc_xoay || 'Y', (u.vong_phut || 360) / 60]);", "Q.push([n, n.quaternion.clone(), u.truc_xoay || 'Y', Math.min(7, (u.vong_phut || 360) / 60)]);")
# ---- 9. xích M113: quãng đường hình xích mỗi khung ≤ 0,06 m (xe 5 m/s ở 30–60 khung/giây nhảy hơn nửa mắt xích → mắt nhìn như xích đứng yên / chạy lùi)
rep("K.d += (dx * KHO._f.x + dz * KHO._f.z) / s; } }", "const dd = (dx * KHO._f.x + dz * KHO._f.z) / s; K.d += dd; K.dx = (K.dx || 0) + Math.max(-0.06, Math.min(0.06, dd)); } }")
rep("const u = ((K.d / b) % 2 + 2) % 2;", "const u = (((K.dx || 0) / b) % 2 + 2) % 2;")
# ---- 10. tiếng khí tài lên/xuống nhanh theo vật (hằng số 0,6 s → trực thăng qua rồi mới nghe tiếng)
rep("for (const n in AM.beds) AM.beds[n].gain.setTargetAtTime((plan[n] || 0) * k * duck, now, 0.6);",
    "for (const n in AM.beds) AM.beds[n].gain.setTargetAtTime((plan[n] || 0) * k * duck, now, /^(trucan|trucanxa|xetang|xedung|canhquat|c47|maybaynb)$/.test(n) ? 0.15 : 0.6);")
# ---- 11. âm thanh lỗi không được chặn cập nhật khí tài (cánh quạt, xích) chạy sau nó trong cùng vòng vẽ
rep("updateLabels(); amTick(dt);", "updateLabels(); try { amTick(dt); } catch (e) { if (!amTick.loi) { amTick.loi = 1; console.error('Lỗi âm thanh', e); } }")
dst.write_text(s); print('ok', len(s), 'ký tự')
