"""story.json + audio/voice.mp3 cho sa bàn Trận Ấp Bắc 1963 theo bản voice Vbee (04/12/2026, 624 s, đọc đủ 10 hồi của KICH_BAN_AP_BAC_1963.md).
python3 dung_story.py <voice gốc.mp3> <can_ab63.json> <thư mục gói>
- can_ab63.json: can_voice.py (asr_onnx.py ↔ lời dẫn, khớp 96,6 % số từ).
- Voice đọc liền giữa các hồi → chèn 0,8 s lặng ở đầu và 1,2 s lặng trước mỗi hồi 2…10 (bài học các sa bàn trước: hồi mới có khoảng thở).
- Cú máy: theo danh sách CAMERA của kịch bản (Cxx-yy), cú thứ i bắt đầu ở câu đọc CU[id][i]; cú dài chia thành cú ≤ 3,5 s (toàn) / ≤ 4,5 s (trung, cận),
  cú tách 'Cxx-yy.k' lấy kho trung – cận của hồi (anh Thắng: không dừng lâu ở cảnh toàn; bắn nhau nhiều cảnh trung – cận).
- story.moc['C04.3'] = giây bắt đầu câu 3 của Hồi 4 (đồng hồ của mọi hoạt cảnh)."""
import json, math, re, sys, subprocess
from pathlib import Path
GOC, CAN, GOI = sys.argv[1], sys.argv[2], Path(sys.argv[3])
A = json.load(open(CAN)); CANH = A['canh']
DAU, LANG = 0.8, 1.2
CAT = [round((CANH[k - 1]['cau'][-1][1] + CANH[k]['cau'][0][0]) / 2, 3) for k in range(1, len(CANH))]
doi = lambda t: round(t + DAU + LANG * sum(1 for c in CAT if t >= c), 2)
mp3 = GOI / 'audio/voice.mp3'; mp3.parent.mkdir(parents=True, exist_ok=True)
seg = [0.0] + CAT + [A['dai']]
f = ''.join(f'[0]atrim={a}:{b},asetpts=PTS-STARTPTS[s{i}];' for i, (a, b) in enumerate(zip(seg, seg[1:])))
f += f'anullsrc=r=24000:cl=mono,atrim=0:{DAU}[l0];' + ''.join(f'anullsrc=r=24000:cl=mono,atrim=0:{LANG}[l{i + 1}];' for i in range(len(CAT)))
f += '[l0]' + ''.join(f'[s{i}][l{i + 1}]' for i in range(len(CAT))) + f'[s{len(CAT)}]concat=n={2 * len(CAT) + 2}:v=0:a=1,aresample=32000[o]'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', GOC, '-filter_complex', f, '-map', '[o]', '-ac', '1', '-b:a', '48k', str(mp3)], check=True)
DAI = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(mp3)], capture_output=True, text=True).stdout)
NOI = {'C01': 'Cánh đồng Ấp Bắc, xã Tân Phú, huyện Cai Lậy, tỉnh Mỹ Tho', 'C02': 'Đồng bằng sông Cửu Long – Mỹ Tho', 'C03': 'Ấp Bắc – Tân Thới (bố trí MINH HOẠ)',
       'C04': 'Ấp Bắc; bãi đổ quân Mỹ Thành (ƯỚC LƯỢNG)', 'C05': 'Đồng ruộng quanh Ấp Bắc – Tân Thới', 'C06': 'Ấp Tân Thới', 'C07': 'Cánh đồng phía tây Ấp Bắc (hướng xe M113 — MINH HOẠ)',
       'C08': 'Tân Thới – Ấp Bắc', 'C09': 'Ấp Bắc – Tân Thới', 'C10': 'Ấp Bắc – miền Nam'}
NGAY = {'C01': 'rạng sáng 2/1/1963', 'C02': '1962 – 1963', 'C03': 'trước 2/1/1963', 'C04': '5 giờ 30 – 2/1/1963', 'C05': 'sáng 2/1/1963', 'C06': 'trưa 2/1/1963',
        'C07': 'đầu giờ chiều 2/1/1963', 'C08': 'chiều tối 2/1/1963', 'C09': 'đêm 2/1/1963', 'C10': 'sau trận đánh'}
NGUON = {k: ['SRC01', 'SRC02', 'SRC03', 'SRC04'] for k in NOI}
# cú máy: [id, câu bắt đầu] (số lẻ: phần câu)
CU = {
 'C01': [['C01-01', 0], ['C01-02', 1.5], ['C01-03', 3], ['C01-04', 4], ['C01-05', 6], ['C01-06', 8]],
 'C02': [['C02-01', 0], ['C02-02', 2], ['C02-03', 3], ['C02-04', 3.6], ['C02-05', 4], ['C02-06', 6]],
 'C03': [['C03-01', 0], ['C03-02', 2], ['C03-03', 3], ['C03-04', 4], ['C03-05', 5], ['C03-06', 6]],
 'C04': [['C04-01', 0], ['C04-02', 1], ['C04-03', 2], ['C04-06', 3], ['C04-04', 4], ['C04-07', 5], ['C04-05', 6], ['C04-08', 8]],
 'C05': [['C05-01', 0], ['C05-07', 1], ['C05-02', 2.5], ['C05-03', 3], ['C05-04', 4.5], ['C05-08', 6], ['C05-05', 7], ['C05-06', 8]],
 'C06': [['C06-01', 0], ['C06-02', 1], ['C06-03', 2], ['C06-07', 3], ['C06-04', 4], ['C06-08', 5], ['C06-05', 6], ['C06-09', 7]],
 'C07': [['C07-01', 0], ['C07-07', 2], ['C07-02', 3], ['C07-03', 4], ['C07-04', 5], ['C07-08', 6], ['C07-09', 8], ['C07-05', 9], ['C07-10', 11], ['C07-06', 12]],
 'C08': [['C08-01', 0], ['C08-02', 2], ['C08-03', 3], ['C08-07', 4], ['C08-04', 5], ['C08-08', 6], ['C08-05', 7], ['C08-06', 9]],
 'C09': [['C09-01', 0], ['C09-02', 1], ['C09-03', 2.5], ['C09-04', 3], ['C09-05', 6]],
 'C10': [['C10-01', 0], ['C10-02', 1], ['C10-03', 2], ['C10-04', 3], ['C10-05', 4], ['C10-06', 5]],
}
THEM = {'C01-06': ('Toàn', 'Bộ đội trong công sự ven rặng cây nhìn ra cánh đồng trống', 'Bộ đội, công sự'),
        'C02-06': ('Đại toàn', 'Sa bàn: Ấp Bắc, Tân Thới giữa đồng ruộng, kênh rạch (tái dựng mô phỏng)', 'Địa hình'),
        'C03-06': ('Trung', 'Bộ đội trong hào dọc bờ mương, chờ địch (chưa nổ súng)', 'Bộ đội'),
        'C04-06': ('Đại toàn', 'Các mũi tiến công của đối phương khép vào Ấp Bắc (mũi tên MINH HOẠ)', 'Mũi tên'),
        'C04-07': ('Cận', 'Bộ đội nổ súng từ bờ mương', 'Bộ đội, súng'),
        'C04-08': ('Toàn', 'Đội hình đối phương nằm rạp giữa ruộng, khói súng trên rặng cây', 'Bộ binh'),
        'C05-07': ('Toàn', 'Trực thăng vũ trang lượn, bắn rốc-két xuống rặng cây', 'Trực thăng vũ trang'),
        'C05-08': ('Trung', 'Lính đổ bộ nằm rạp sau bờ ruộng giữa ruộng nước', 'Bộ binh'),
        'C06-07': ('Cận', 'Hỏa lực quân ta đồng loạt bắn trả từ hàng cây', 'Bộ đội'),
        'C06-08': ('Toàn', 'Trực thăng tiếp tục xuất hiện trên Tân Thới', 'Trực thăng'),
        'C06-09': ('Đại toàn', 'Khói pháo trên xóm ấp, bờ ruộng giữa trưa', 'Địa hình'),
        'C07-07': ('Toàn', 'Đoàn M113 lội qua ruộng nước, bùn bắn lên', 'M113'),
        'C07-08': ('Trung', 'Bộ đội trong hào dưới rặng cây, chờ xe tới gần', 'Bộ đội'),
        'C07-09': ('Cận', 'Loạt súng tập trung vào xạ thủ trên nóc xe', 'Bộ đội, M113'),
        'C07-10': ('Toàn', 'Xe M113 khựng lại, bốc khói giữa ruộng', 'M113'),
        'C08-07': ('Toàn', 'Pháo binh đối phương bắn phá, khói trên rặng cây', 'Pháo'),
        'C08-08': ('Trung', 'Bộ đội bám chắc vị trí, đánh trả', 'Bộ đội')}
def co_canh(u):
    m = re.match(r'(Đại toàn|Toàn|Trung|Cận|Đặc tả)', u['co'])
    return m.group(1) if m else u['co']
scenes, moc = [], {}
for k, c in enumerate(CANH):
    t0 = 0.0 if k == 0 else round(doi(c['cau'][0][0]) - 0.5, 2)
    cau = [[doi(a), doi(b), tx] for a, b, tx, _ in c['cau']]
    for j, (a, b, tx) in enumerate(cau): moc[f"{c['id']}.{j}"] = a
    scenes.append({'id': c['id'], 'hoi': f'Hồi {k + 1}', 'ten': c['ten'], 'title': f"Hồi {k + 1} · {c['ten']}", 'place': NOI[c['id']], 'date': NGAY[c['id']], 't0': t0,
                   'nguon': NGUON[c['id']], 'vo': [x[2] for x in cau], '_cau': cau, '_cu': {u['id']: u for u in c['cu']}})
for k, s in enumerate(scenes):
    s['t1'] = scenes[k + 1]['t0'] if k < len(scenes) - 1 else round(max(s['_cau'][-1][1] + 6.0, DAI + 1.0), 2)
    cau = s.pop('_cau'); bang = s.pop('_cu'); sh = []
    for i, (id_, ci) in enumerate(CU[s['id']]):
        j = int(ci); fr = ci - j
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
MAXD = 4.5
for s in scenes:
    sh2 = []
    for x in s['shots']:
        d = x['t1'] - x['t0']; dau = 3.5 if x['size'] in ('Đại toàn', 'Toàn') else MAXD
        if d <= dau + 1.2: sh2.append(x); continue
        p0 = dict(x); p0['t1'] = round(x['t0'] + dau, 2); sh2.append(p0); rest = d - dau; n = math.ceil(rest / MAXD - 0.15)
        for k in range(n):
            sh2.append({'id': f"{x['id']}.{k + 2}", 't0': round(x['t0'] + dau + rest * k / n, 2), 't1': round(x['t0'] + dau + rest * (k + 1) / n, 2),
                        'size': 'Cận' if k % 2 else 'Trung', 'desc': x['desc'], 'kt': x['kt'], 'goc': x['id']})
    s['shots'] = sh2
DUR = scenes[-1]['t1']
the = [[round(s['t0'] + 0.3, 2), round(s['t0'] + 5.0, 2), s['hoi'].upper(), s['ten'].upper()] for s in scenes]
story = {'note': 'KỊCH BẢN 10 HỒI THEO VOICE (giây voice). Dựng bằng tools/sa_ban/ab63/dung_story.py từ can_ab63.json (nhận dạng voice ↔ lời dẫn KICH_BAN_AP_BAC_1963.md, khớp '
         + f"{A['khop'] * 100:.1f} % số từ). moc['Cxx.n']: giây bắt đầu câu n của hồi Cxx.",
         'duration': DUR, 'scenes': scenes, 'arrows': {}, 'states': {'none': []}, 'legend': {}, 'refs': [], 'danY': [], 'moc': moc,
         'voice': {'file': 'audio/voice.mp3', 'nguon': f"Bản voice Vbee theo kịch bản ChatGPT của anh Thắng ({A['dai']:.0f} s); chèn {DAU} s đầu, {LANG} s trước mỗi hồi 2–10; mốc câu bằng nhận dạng giọng nói (zipformer tiếng Việt)."},
         'the': the}
json.dump(story, open(GOI / 'story.json', 'w'), ensure_ascii=False, indent=1)
print('voice', round(DAI, 2), 's · phim', DUR, 's ·', sum(len(s['shots']) for s in scenes), 'cú máy')
for s in scenes: print(s['id'], s['t0'], s['t1'], len(s['shots']), [round(x['t1'] - x['t0'], 1) for x in s['shots']])
