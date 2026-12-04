"""story.json + audio/voice.mp3 cho sa bàn Chiến dịch Bình Giã 1964–1965 theo bản voice anh Thắng (03/12/2026, Vbee, 983 s, đọc từ Hồi 2 tới hết).
python3 dung_story.py <voice gốc.mp3> <can.json> <thư mục gói>
- can.json: can_voice.py (asr_onnx.py ↔ lời dẫn KICH_BAN_CLAUDE_CAMERA_14_CANH.md, khớp 97,4 % số từ).
- Hồi 1 (đoạn mở đầu 25 giây) KHÔNG có trong bản thu: dựng 25 s hình + tiếng động + nhạc, lời Hồi 1 hiện thành chữ trên hình (như trailer).
  Khi anh thu thêm đoạn Hồi 1, ghép vào đầu voice.mp3 rồi chạy lại công cụ này (đổi DAU1).
- Voice đọc liền giữa các hồi → chèn 1,2 s lặng trước mỗi hồi 3…14 và 0,8 s trước Hồi 2.
- Cú máy: theo bảng CAMERA của kịch bản (thêm Cxx-07… cho câu chưa có cú), mỗi cú bắt đầu ở một câu đọc; cú dài > ~5 s chia thành cú ≤ 4,5 s
  ('Cxx-yy.k' lấy góc trung – cận trong kho cú của hồi — anh Thắng: không dừng lâu ở cảnh toàn, khi bắn nhau nhiều cảnh trung – cận).
- story.moc['C04.3'] = giây bắt đầu câu 3 của Hồi 4 (đồng hồ của mọi hoạt cảnh)."""
import json, math, re, sys, subprocess
from pathlib import Path
GOC, CAN, GOI = sys.argv[1], sys.argv[2], Path(sys.argv[3])
A = json.load(open(CAN)); CANH = A['canh']; NC = len(CANH)
C01 = CANH[0]; CANH_V = CANH[1:]
BO = {c['id']: [] for c in CANH}
for c in CANH_V:
    BO[c['id']] = [j for j, x in enumerate(c['cau']) if x[3] < 0.2]
    c['cau'] = [x for x in c['cau'] if x[3] >= 0.2]
BO_HOI1 = True        # anh Thắng 04/12/2026: cắt bỏ đoạn mở đầu (Hồi 1 chưa có voice), phim bắt đầu từ Hồi 2 cũ — các hồi đánh số lại từ 1
DAU1, DAU, LANG = (0.0 if BO_HOI1 else 25.0), 0.8, 1.2
CAT = [round((CANH_V[k - 1]['cau'][-1][1] + CANH_V[k]['cau'][0][0]) / 2, 3) for k in range(1, len(CANH_V))]
doi = lambda t: round(t + DAU1 + DAU + LANG * sum(1 for c in CAT if t >= c), 2)
mp3 = GOI / 'audio/voice.mp3'; mp3.parent.mkdir(parents=True, exist_ok=True)
seg = [0.0] + CAT + [A['dai']]
f = ''.join(f'[0]atrim={a}:{b},asetpts=PTS-STARTPTS[s{i}];' for i, (a, b) in enumerate(zip(seg, seg[1:])))
f += f'anullsrc=r=24000:cl=mono,atrim=0:{DAU1 + DAU}[l0];' + ''.join(f'anullsrc=r=24000:cl=mono,atrim=0:{LANG}[l{i + 1}];' for i in range(len(CAT)))
f += '[l0]' + ''.join(f'[s{i}][l{i + 1}]' for i in range(len(CAT))) + f'[s{len(CAT)}]concat=n={2 * len(CAT) + 2}:v=0:a=1,aresample=32000[o]'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', GOC, '-filter_complex', f, '-map', '[o]', '-ac', '1', '-b:a', '48k', str(mp3)], check=True)
DAI = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(mp3)], capture_output=True, text=True).stdout)
TEN = {'C01': '25 giây giữa lằn đạn', 'C02': 'Miền Đông Nam Bộ trước giờ nổ súng', 'C03': 'Thế trận đánh điểm – diệt viện', 'C04': 'Ngày 2 tháng 12 – tiếng súng mở màn',
       'C05': 'Đường số Hai – những chiếc M113 tiến vào trận địa', 'C06': 'Những ngày chuẩn bị cho đợt hai', 'C07': 'Đêm 27 tháng 12 – Bình Giã bị tiến công',
       'C08': 'Ngày 28 tháng 12 – trực thăng vận dưới hỏa lực', 'C09': 'Ngày 30 tháng 12 – thủy quân lục chiến đổ bộ', 'C10': 'Ngày 31 tháng 12 – trận Quảng Giới',
       'C11': 'Đầu năm 1965 – cuộc hành quân giải tỏa', 'C12': 'Những con số sau một tháng chiến đấu', 'C13': 'Từ Bình Giã đến những chiến trường mới', 'C14': 'Dấu ấn Bình Giã'}
NOI = {'C01': 'Bình Giã – Đường số 2 (đoạn mở đầu ghép nhiều thời điểm)', 'C02': 'Bà Rịa – Đường số 2 – Đức Thạnh – Bình Giã', 'C03': 'Căn cứ rừng phía đông Bình Giã (vị trí MINH HOẠ)',
       'C04': 'Ấp chiến lược Bình Giã; chi khu Đức Thạnh', 'C05': 'Đường số 2, đoạn qua đồn điền cao su Bình Ba (ƯỚC LƯỢNG)', 'C06': 'Căn cứ rừng; trận địa phòng không (MINH HOẠ)',
       'C07': 'Ấp chiến lược Bình Giã', 'C08': 'Trảng Trống; đồng trũng đông nam ấp Bình Giã (ƯỚC LƯỢNG)', 'C09': 'Bãi đáp đông nam La Vân; Quảng Giới (ƯỚC LƯỢNG)',
       'C10': 'Quảng Giới (ƯỚC LƯỢNG)', 'C11': 'Đức Thạnh – Bình Giã', 'C12': 'Chiến trường Bình Giã', 'C13': 'Miền Đông Nam Bộ', 'C14': 'Bình Giã hôm nay (tái dựng tượng trưng)'}
NGAY = {'C01': '12/1964 – 1/1965', 'C02': 'cuối năm 1964', 'C03': 'tháng 11/1964', 'C04': 'rạng sáng 2/12/1964', 'C05': '9/12/1964', 'C06': '12/1964', 'C07': 'đêm 27/12/1964',
        'C08': '28/12/1964', 'C09': '30/12/1964', 'C10': '14 giờ 30 – 18 giờ ngày 31/12/1964', 'C11': '1 – 3/1/1965', 'C12': '2/12/1964 – 3/1/1965', 'C13': 'đầu năm 1965', 'C14': 'ngày nay'}
NGUON = {k: ['S1', 'S2', 'S3'] for k in TEN}; NGUON['C05'] = ['S1', 'S2', 'S5']; NGUON['C08'] = ['S1', 'S2', 'S4']; NGUON['C10'] = ['S1', 'S2', 'S4']; NGUON['C12'] = ['S1', 'S2', 'S3', 'S4']
# cú máy: [id, câu bắt đầu] (Hồi 1: giây)
CU = {
 'C01': [['C01-01', 0], ['C01-02', 4.5], ['C01-03', 9], ['C01-04', 14], ['C01-05', 19.5]],
 'C02': [['C02-01', 0], ['C02-05', 2], ['C02-03', 3], ['C02-04', 3.5], ['C02-02', 5], ['C02-07', 7], ['C02-06', 9]],
 'C03': [['C03-01', 0], ['C03-02', 3], ['C03-03', 4], ['C03-07', 5], ['C03-04', 6], ['C03-05', 7], ['C03-06', 9]],
 'C04': [['C04-01', 0], ['C04-02', 1], ['C04-03', 2], ['C04-04', 3], ['C04-07', 6], ['C04-05', 7], ['C04-08', 9], ['C04-06', 10]],
 'C05': [['C05-01', 0], ['C05-02', 2], ['C05-03', 3], ['C05-07', 4], ['C05-04', 5], ['C05-05', 6], ['C05-08', 8], ['C05-09', 9], ['C05-06', 10]],
 'C06': [['C06-01', 0], ['C06-02', 1], ['C06-04', 2], ['C06-07', 3], ['C06-03', 4], ['C06-05', 5], ['C06-08', 7], ['C06-06', 9]],
 'C07': [['C07-01', 0], ['C07-02', 1], ['C07-03', 2], ['C07-04', 3], ['C07-08', 4], ['C07-05', 5], ['C07-09', 7], ['C07-10', 9], ['C07-06', 11]],
 'C08': [['C08-01', 0], ['C08-02', 1], ['C08-03', 2], ['C08-07', 3], ['C08-08', 4], ['C08-04', 5], ['C08-09', 6], ['C08-05', 7], ['C08-10', 8], ['C08-06', 9], ['C08-11', 11], ['C08-12', 13]],
 'C09': [['C09-01', 0], ['C09-02', 2], ['C09-03', 4], ['C09-07', 5], ['C09-04', 6], ['C09-05', 7], ['C09-08', 8], ['C09-06', 9]],
 'C10': [['C10-01', 0], ['C10-07', 1], ['C10-02', 2], ['C10-03', 3], ['C10-04', 4], ['C10-05', 5], ['C10-08', 7], ['C10-09', 9], ['C10-10', 10], ['C10-11', 12], ['C10-06', 13]],
 'C11': [['C11-01', 0], ['C11-04', 2], ['C11-03', 2.5], ['C11-02', 3], ['C11-05', 4], ['C11-07', 7], ['C11-06', 8]],
 'C12': [['C12-01', 0], ['C12-05', 1], ['C12-02', 3], ['C12-04', 4], ['C12-03', 7], ['C12-06', 8]],
 'C13': [['C13-01', 0], ['C13-02', 2], ['C13-03', 4], ['C13-07', 5], ['C13-04', 6], ['C13-08', 7], ['C13-05', 8], ['C13-06', 10]],
 'C14': [['C14-01', 0], ['C14-03', 1], ['C14-02', 2], ['C14-04', 3], ['C14-05', 4]],
}
THEM = {'C02-07': ('Toàn', 'Ấp chiến lược Bình Giã: rào tre, hào, chòi canh, nhà dân hai bên đường liên tỉnh (khung ấp ƯỚC LƯỢNG)', 'Ấp, hàng rào, chòi canh'),
        'C03-07': ('Trung', 'Bộ đội chọn vị trí phục kích ven rừng cao su, quan sát đường', 'Bộ đội 761, 762'),
        'C04-07': ('Trung', 'Gần sáng, các tổ tiến công rút ra khỏi ấp theo hàng đi', 'Bộ đội Đại đội 445'),
        'C04-08': ('Trung', 'Biệt động quân rời bãi đáp gần Đức Thạnh, dò tìm theo hàng ngang', 'Biệt động quân, UH-34'),
        'C05-07': ('Toàn', 'Trực thăng vũ trang UH-1B bay yểm trợ trên đội hình xe', 'UH-1B'),
        'C05-08': ('Trung', 'Xe M113 rẽ khỏi đường, tìm lối thoát giữa hàng cao su', 'M113'),
        'C05-09': ('Cận', 'Tổ chặn đầu nổ súng, xe đầu bốc cháy', 'Bộ đội, M113'),
        'C06-07': ('Trung', 'Bộ đội luyện tập phối hợp tiến công ở bãi tập trong rừng', 'Bộ đội'),
        'C06-08': ('Đại toàn', 'Bản đồ: tuyến vận tải bí mật trên biển vào bờ biển Bà Rịa (hướng MINH HOẠ)', 'Mũi tên trên sa bàn'),
        'C07-08': ('Trung', 'Cờ quân Giải phóng trên đồn bảo an trong ấp', 'Cờ, bộ đội'),
        'C07-09': ('Trung', 'Tổ súng máy phòng không vào vị trí ngoài ấp', 'Súng máy 12,7 mm'),
        'C07-10': ('Toàn', 'Sân bay: trực thăng H-34 nổ máy, lính lên máy bay (MINH HOẠ)', 'UH-34D'),
        'C08-07': ('Trung', 'Tổ chặn đánh ven trảng nổ súng', 'Bộ đội'),
        'C08-08': ('Toàn', 'Biệt động quân 30 rút về hướng La Vân', 'Biệt động quân'),
        'C08-09': ('Cận', 'Trực thăng vũ trang UH-1B bắn rốc-két, súng máy yểm trợ bãi đáp', 'UH-1B'),
        'C08-10': ('Toàn', 'Đội hình trực thăng chuyển hướng, hạ xuống đồng trũng đông nam ấp', 'UH-34D, UH-1B'),
        'C08-11': ('Trung', 'Giao tranh giữa đồng trũng: bộ đội áp sát, biệt động quân chống trả', 'Bộ đội, biệt động quân'),
        'C08-12': ('Toàn', 'Khói bốc trên đồng trũng sau trận đánh; thẻ số liệu theo phía Việt Nam', 'Đồng trũng'),
        'C09-07': ('Cận', 'Trinh sát Trung đoàn 761 theo dõi từ bìa rừng cao su', 'Bộ đội'),
        'C09-08': ('Trung', 'Đội hình thủy quân lục chiến đi dọc đường lô cao su về hướng xác trực thăng', 'TQLC'),
        'C10-07': ('Trung', 'Thủy quân lục chiến đi hàng dọc giữa hàng cao su', 'TQLC'),
        'C10-08': ('Trung', 'Tổ bộ binh quân ta vượt khoảng trống, bắn vào vị trí đối phương', 'Bộ đội'),
        'C10-09': ('Toàn', 'Máy bay, trực thăng vũ trang lượn yểm trợ trên khói', 'UH-1B'),
        'C10-10': ('Cận', 'Bộ đội áp sát, chặn đường cơ động', 'Bộ đội'),
        'C10-11': ('Toàn', 'Chiều tối: quân ta làm chủ trận địa, cờ tung bay', 'Bộ đội, cờ'),
        'C11-07': ('Toàn', 'Bình minh trên Bình Giã, ngày 3/1/1965 chiến dịch kết thúc', 'Ấp, đường'),
        'C13-07': ('Trung', 'Trinh sát bám đường, bám địch', 'Bộ đội'),
        'C13-08': ('Trung', 'Người dân địa phương giúp đỡ bộ đội', 'Dân, bộ đội')}
def co_canh(u):   # cỡ cảnh thật: bảng kịch bản có chỗ lệch cột — ưu tiên chữ đầu mô tả
    m = re.match(r'(Đại toàn|Toàn|Trung|Cận|Đặc tả)', u['dien'])
    return m.group(1) if m else u['co']
scenes, moc = [], {}
# ---- Hồi 1 (không có voice): chữ trên hình theo lời Hồi 1
c1 = {'id': 'C01', 'hoi': 'Hồi 1', 'ten': TEN['C01'], 'title': f"Hồi 1 · {TEN['C01']}", 'place': NOI['C01'], 'date': NGAY['C01'], 't0': 0.0, 't1': DAU1 + DAU - 0.5,
      'nguon': NGUON['C01'], 'vo': [x[2] if isinstance(x, list) else x for x in C01['cau']], 'khongVoice': True}
mocs = [0.6, 4.2, 7.8, 11.2, 12.6, 14.4, 19.6]
for j, x in enumerate(mocs): moc[f'C01.{j}'] = x
bang = {u['id']: u for u in C01['cu']}; sh = []
for i, (id_, t) in enumerate(CU['C01']):
    u = bang[id_]; sh.append({'id': id_, 't0': float(t), 'size': co_canh(u), 'desc': u['dien'], 'kt': u.get('kt', '')})
for i, x in enumerate(sh): x['t1'] = sh[i + 1]['t0'] if i + 1 < len(sh) else c1['t1']
c1['shots'] = sh
c1['subs'] = [[mocs[j], (mocs[j + 1] if j + 1 < len(mocs) else c1['t1']) - 0.2, tx] for j, tx in enumerate(c1['vo'])]
for k, c in enumerate(CANH_V):
    t0 = (0.0 if BO_HOI1 else round(c1['t1'], 2)) if k == 0 else round(doi(c['cau'][0][0]) - 0.5, 2)
    so = k + 1 if BO_HOI1 else k + 2
    cau = [[doi(a), doi(b), tx] for a, b, tx, _ in c['cau']]
    for j, (a, b, tx) in enumerate(cau): moc[f"{c['id']}.{j}"] = a
    scenes.append({'id': c['id'], 'hoi': f'Hồi {so}', 'ten': TEN[c['id']], 'title': f"Hồi {so} · {TEN[c['id']]}",
                   'place': NOI[c['id']], 'date': NGAY[c['id']], 't0': t0, 'nguon': NGUON[c['id']], 'vo': [x[2] for x in cau], '_cau': cau, '_cu': {u['id']: u for u in c['cu']}})
for k, s in enumerate(scenes):
    s['t1'] = scenes[k + 1]['t0'] if k < len(scenes) - 1 else round(max(s['_cau'][-1][1] + 6.0, DAI + 1.0), 2)
    cau = s.pop('_cau'); bang = s.pop('_cu'); sh = []
    for i, (id_, ci) in enumerate(CU[s['id']]):
        j = int(ci); fr = ci - j; j -= sum(1 for b in BO[s['id']] if b < j)
        a = s['t0'] if i == 0 else round(cau[j][0] + fr * (cau[j][1] - cau[j][0]) - 0.25, 2)
        if id_ in bang: u = bang[id_]; co = co_canh(u); dien = u['dien']; kt = u.get('kt', '')
        else: co, dien, kt = THEM[id_]
        sh.append({'id': id_, 't0': a, 'size': co, 'desc': dien, 'kt': kt})
    for i, x in enumerate(sh): x['t1'] = sh[i + 1]['t0'] if i + 1 < len(sh) else s['t1']
    s['shots'] = sh
    subs = []
    for a, b, tx in cau:
        if len(tx) <= 88: subs.append([a, b, tx]); continue
        parts, cur = [], ''
        for w in re.split(r'(?<=[,;:])\s+', tx):
            if cur and len(cur) + len(w) + 1 > 88: parts.append(cur); cur = w
            else: cur = (cur + ' ' + w) if cur else w
        parts.append(cur); L = sum(len(p) for p in parts); x = a
        for p in parts: y = x + (b - a) * len(p) / L; subs.append([round(x, 2), round(y, 2), p]); x = y
    s['subs'] = subs
scenes = scenes if BO_HOI1 else [c1] + scenes
if BO_HOI1: moc = {k: v for k, v in moc.items() if not k.startswith('C01.')}
# cú dài → nhiều cú ngắn (Đại toàn / Toàn ≤ 3,5 s; còn lại ≤ 4,5 s); cú sau lấy kho trung – cận của hồi
MAXD = 4.5
for s in scenes:
    sh2 = []
    for x in s['shots']:
        d = x['t1'] - x['t0']; dau = 3.5 if x['size'] in ('Đại toàn', 'Toàn') else MAXD
        if s['id'] == 'C01': dau = 5.0
        if d <= dau + 1.2: sh2.append(x); continue
        p0 = dict(x); p0['t1'] = round(x['t0'] + dau, 2); sh2.append(p0); rest = d - dau; n = math.ceil(rest / MAXD - 0.15)
        for k in range(n):
            sh2.append({'id': f"{x['id']}.{k + 2}", 't0': round(x['t0'] + dau + rest * k / n, 2), 't1': round(x['t0'] + dau + rest * (k + 1) / n, 2),
                        'size': 'Cận' if k % 2 else 'Trung', 'desc': x['desc'], 'kt': x['kt'], 'goc': x['id']})
    s['shots'] = sh2
DUR = scenes[-1]['t1']
the = [[round(s['t0'] + 0.3, 2), round(s['t0'] + 5.0, 2), s['hoi'].upper(), s['ten'].upper()] for s in scenes[1:]]
story = {'note': 'KỊCH BẢN 14 HỒI THEO VOICE (giây voice). Dựng bằng tools/sa_ban/bg64/dung_story.py từ can_bg.json (nhận dạng voice ↔ lời dẫn KICH_BAN_CLAUDE_CAMERA_14_CANH.md, khớp '
         + f"{A['khop'] * 100:.1f} % số từ). Hồi 1 (25 s) chưa có trong bản thu: chữ trên hình. moc['Cxx.n']: giây bắt đầu câu n của hồi Cxx.",
         'duration': DUR, 'scenes': scenes, 'arrows': {}, 'states': {'none': []}, 'legend': {}, 'refs': [], 'danY': [], 'moc': moc,
         'voice': {'file': 'audio/voice.mp3', 'nguon': f"Bản voice anh Thắng làm (cuoi_nam_mot_nghin_chin_tram_sau_muoi_tu_tren….mp3, {A['dai']:.0f} s, Vbee; đọc từ Hồi 2; chèn {DAU1} s đầu cho Hồi 1 chưa thu, {DAU} s trước Hồi 2, {LANG} s trước mỗi hồi 3–14); mốc từng từ nhận dạng bằng tools/sa_ban/voice/asr_onnx.py, khớp {A['khop'] * 100:.1f} % số từ lời dẫn"},
         'the': the}
json.dump(story, open(GOI / 'story.json', 'w'), ensure_ascii=False, indent=1)
print('voice', round(DAI, 2), 's · phim', DUR, 's ·', sum(len(s['shots']) for s in scenes), 'cú máy')
for s in scenes: print(s['id'], s['t0'], s['t1'], len(s['shots']), [round(x['t1'] - x['t0'], 1) for x in s['shots']])
