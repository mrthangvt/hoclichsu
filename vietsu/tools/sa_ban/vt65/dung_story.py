"""story.json + audio/voice.mp3 cho sa bàn Vạn Tường 1965 theo bản voice anh Thắng (vantuong1965-voice.mp3, 882 s, Vbee).
python3 dung_story.py <voice gốc.mp3> <can.json> <thư mục gói>
- can.json: can_voice.py (nhận dạng asr_onnx.py ↔ lời dẫn KICH_BAN_CLAUDE_CAMERA_14_CANH.md, khớp 98,7 % số từ).
- Voice đọc liền giữa các cảnh → chèn 1,2 s lặng trước mỗi cảnh 2…14 và 0,8 s đầu phim (như Khe Sanh, Điện Biên Phủ trên không).
- Cú máy: 85 cú của CAMERA_SHOTLIST (thêm C01-07, C06-08 cho câu nói về quân ta); mỗi cú bắt đầu ở một câu đọc (CU: id → chỉ số câu, số lẻ = phần trong câu);
  thứ tự trong cảnh theo thời gian. Máy quay từng cú ở bien_dao_vt.js.
- story.moc['C04.3'] = giây bắt đầu câu 3 của cảnh C04 (đồng hồ của mọi hoạt cảnh).
- Tầng: 'vung' (Chu Lai – Vạn Tường – biển) cho C02, C04, C05; còn lại 'van-tuong' (bán đảo)."""
import json, sys, subprocess
from pathlib import Path
GOC, CAN, GOI = sys.argv[1], sys.argv[2], Path(sys.argv[3])
A = json.load(open(CAN)); CANH = A['canh']; NC = len(CANH)
DAU, LANG = 0.8, 1.2
CAT = [round((CANH[k - 1]['cau'][-1][1] + CANH[k]['cau'][0][0]) / 2, 3) for k in range(1, NC)]
doi = lambda t: round(t + DAU + LANG * sum(1 for c in CAT if t >= c), 2)
mp3 = GOI / 'audio/voice.mp3'; mp3.parent.mkdir(parents=True, exist_ok=True)
seg = [0.0] + CAT + [A['dai']]
f = ''.join(f'[0]atrim={a}:{b},asetpts=PTS-STARTPTS[s{i}];' for i, (a, b) in enumerate(zip(seg, seg[1:])))
f += f'anullsrc=r=24000:cl=mono,atrim=0:{DAU}[l0];' + ''.join(f'anullsrc=r=24000:cl=mono,atrim=0:{LANG}[l{i + 1}];' for i in range(len(CAT)))
f += '[l0]' + ''.join(f'[s{i}][l{i + 1}]' for i in range(len(CAT))) + f'[s{len(CAT)}]concat=n={2 * len(CAT) + 2}:v=0:a=1,aresample=32000[o]'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', GOC, '-filter_complex', f, '-map', '[o]', '-ac', '1', '-b:a', '48k', str(mp3)], check=True)
DAI = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(mp3)], capture_output=True, text=True).stdout)
TANG = {'C02': 'vung', 'C04': 'vung', 'C05': 'vung'}
TEN = {'C01': 'Vạn Tường trong lửa đạn', 'C02': 'Miền Nam năm 1965 – bước leo thang', 'C03': 'Trung đoàn Ba Gia ở Vạn Tường', 'C04': 'Kế hoạch Ánh sáng sao',
       'C05': 'Đêm 17 tháng Tám – vòng vây được dựng lên', 'C06': 'Rạng sáng 18/8 – từ biển, từ trời, từ đất liền', 'C07': 'Những trận đánh ở bãi đáp',
       'C08': 'Ngọc Hương – Nam Yên: trận đánh giữa gò đồi', 'C09': 'An Cường – chiến đấu sát bãi biển', 'C10': 'Lộc Tự – đòn đánh vào xe bọc thép',
       'C11': 'Chiến sự tiếp diễn suốt ngày 18/8', 'C12': 'Đêm 18 rạng 19/8 – mở đường ra khỏi vòng vây', 'C13': 'Kết quả trận đánh – những con số và mất mát',
       'C14': 'Từ Vạn Tường – niềm tin đánh Mỹ'}
NOI = {'C01': 'Vạn Tường, Bình Sơn, Quảng Ngãi', 'C02': 'Đà Nẵng – Chu Lai – Quảng Ngãi', 'C03': 'Vạn Tường, các xã Bình Hải, Bình Hòa, Bình Phú, Bình Trị',
       'C04': 'Căn cứ Chu Lai', 'C05': 'Biển phía đông Quảng Ngãi; Chu Lai; Vạn Tường', 'C06': 'Bãi biển An Cường; các bãi đáp phía trong', 'C07': 'Bãi đáp, cánh đồng Lộc An',
       'C08': 'Đồi Ngọc Hương, Nam Yên', 'C09': 'An Cường', 'C10': 'Lộc Tự', 'C11': 'Vạn Tường', 'C12': 'Vạn Tường', 'C13': 'Vạn Tường', 'C14': 'Vạn Tường hôm nay'}
NGAY = {'C01': '18/8/1965', 'C02': '1965', 'C03': 'mùa hè 1965', 'C04': 'tháng 8/1965', 'C05': 'đêm 17/8/1965', 'C06': 'rạng sáng 18/8/1965', 'C07': 'sáng 18/8/1965',
        'C08': 'khoảng 9 giờ 30, 18/8/1965', 'C09': 'ngày 18/8/1965', 'C10': 'ngày 18/8/1965', 'C11': 'trưa, chiều 18/8/1965', 'C12': 'đêm 18 rạng 19/8/1965',
        'C13': 'sau trận đánh', 'C14': '1965 – hôm nay'}
NGUON = {'C01': ['S3'], 'C02': ['S5', 'S6'], 'C03': ['S1', 'S4'], 'C04': ['S1', 'S6', 'S8'], 'C05': ['S6', 'S8'], 'C06': ['S3', 'S6', 'S8'], 'C07': ['S2', 'S8'],
         'C08': ['S3', 'S8'], 'C09': ['S6', 'S8'], 'C10': ['S3'], 'C11': ['S1', 'S6'], 'C12': ['S4'], 'C13': ['S3', 'S7'], 'C14': ['S1', 'S3']}
# cú máy: [id, câu bắt đầu]  (thứ tự thời gian; id theo CAMERA_SHOTLIST)
CU = {
 'C01': [['C01-02', 0], ['C01-01', 1], ['C01-04', 2], ['C01-03', 3], ['C01-07', 4], ['C01-05', 5], ['C01-06', 6]],
 'C02': [['C02-01', 0], ['C02-02', 2], ['C02-03', 3], ['C02-04', 6], ['C02-05', 7], ['C02-06', 9]],
 'C03': [['C03-02', 0], ['C03-01', 1], ['C03-03', 3], ['C03-04', 4], ['C03-05', 6], ['C03-06', 9]],
 'C04': [['C04-01', 0], ['C04-03', 2], ['C04-02', 5], ['C04-04', 6], ['C04-05', 7], ['C04-06', 8]],
 'C05': [['C05-01', 0], ['C05-02', 2], ['C05-03', 4], ['C05-04', 5], ['C05-05', 6], ['C05-06', 9]],
 'C06': [['C06-01', 0], ['C06-02', 2], ['C06-03', 5], ['C06-04', 7], ['C06-05', 8], ['C06-06', 10], ['C06-07', 11], ['C06-08', 14]],
 'C07': [['C07-01', 0], ['C07-04', 3], ['C07-05', 4], ['C07-02', 5], ['C07-03', 5.55], ['C07-06', 7]],
 'C08': [['C08-01', 0], ['C08-02', 1], ['C08-04', 3], ['C08-03', 4], ['C08-06', 6], ['C08-05', 8]],
 'C09': [['C09-01', 0], ['C09-02', 1], ['C09-03', 2], ['C09-04', 3], ['C09-05', 5], ['C09-06', 9]],
 'C10': [['C10-01', 0], ['C10-02', 1], ['C10-04', 2], ['C10-03', 4], ['C10-06', 5], ['C10-05', 7]],
 'C11': [['C11-01', 0], ['C11-03', 2], ['C11-02', 4], ['C11-04', 6], ['C11-05', 7], ['C11-06', 9]],
 'C12': [['C12-01', 0], ['C12-02', 4], ['C12-05', 6], ['C12-03', 8], ['C12-04', 9], ['C12-06', 11]],
 'C13': [['C13-01', 0], ['C13-04', 1], ['C13-05', 2], ['C13-06', 4], ['C13-03', 5], ['C13-02', 6]],
 'C14': [['C14-01', 0], ['C14-02', 2], ['C14-03', 6], ['C14-04', 7], ['C14-05', 8], ['C14-06', 11]],
}
THEM = {'C01-07': {'co': 'Trung cận', 'dien': 'Bộ đội ta trong giao thông hào bám trận địa (câu "không khuất phục được quân và dân ta")', 'moc': 'QUÂN VÀ DÂN TA', 'kt': 'QGP, hào'},
        'C06-08': {'co': 'Trung', 'dien': 'Sau bờ đất, lũy tre: quân Giải phóng sẵn sàng đánh trả', 'moc': 'SẴN SÀNG ĐÁNH TRẢ', 'kt': 'QGP, hào, tre'}}
scenes, moc = [], {}
for k, c in enumerate(CANH):
    t0 = 0.0 if k == 0 else round(doi(c['cau'][0][0]) - 0.5, 2)
    cau = [[doi(a), doi(b), tx] for a, b, tx, _ in c['cau']]
    for j, (a, b, tx) in enumerate(cau): moc[f"{c['id']}.{j}"] = a
    scenes.append({'id': c['id'], 'hoi': f'Hồi {k + 1}', 'ten': TEN[c['id']], 'title': f"Hồi {k + 1} · {TEN[c['id']]}", 'tang': TANG.get(c['id'], 'van-tuong'),
                   'place': NOI[c['id']], 'date': NGAY[c['id']], 't0': t0, 'nguon': NGUON[c['id']], 'vo': [x[2] for x in cau], '_cau': cau, '_cu': {u['id']: u for u in c['cu']}})
for k, s in enumerate(scenes):
    s['t1'] = scenes[k + 1]['t0'] if k < NC - 1 else round(max(s['_cau'][-1][1] + 5.0, DAI + 1.0), 2)
    cau = s.pop('_cau'); bang = s.pop('_cu'); sh = []
    for i, (id_, ci) in enumerate(CU[s['id']]):
        j = int(ci); fr = ci - j
        a = s['t0'] if i == 0 else round(cau[j][0] + fr * (cau[j][1] - cau[j][0]) - 0.25, 2)
        u = bang.get(id_) or THEM[id_]
        sh.append({'id': id_, 't0': a, 'size': u['co'], 'desc': u['dien'], 'moc': u['moc'], 'kt': u['kt']})
    for i, x in enumerate(sh): x['t1'] = sh[i + 1]['t0'] if i + 1 < len(sh) else s['t1']
    s['shots'] = sh
    subs = []
    for a, b, tx in cau:
        if len(tx) <= 88: subs.append([a, b, tx]); continue
        parts, cur = [], ''
        for w in tx.replace('; ', ', ').split(', '):
            if cur and len(cur) + len(w) + 2 > 88: parts.append(cur + ','); cur = w
            else: cur = (cur + ', ' + w) if cur else w
        parts.append(cur); L = sum(len(p) for p in parts); x = a
        for p in parts: y = x + (b - a) * len(p) / L; subs.append([round(x, 2), round(y, 2), p]); x = y
    s['subs'] = subs
DUR = scenes[-1]['t1']
the = [[round(s['t0'] + 0.3, 2), round(s['t0'] + 5.0, 2), s['hoi'].upper(), s['ten'].upper()] for s in scenes[1:]]
story = {'note': 'KỊCH BẢN 14 CẢNH THEO VOICE (giây voice). Dựng bằng tools/sa_ban/vt65/dung_story.py từ can.json (nhận dạng voice ↔ lời dẫn KICH_BAN_CLAUDE_CAMERA_14_CANH.md, khớp '
         + f"{A['khop'] * 100:.1f} % số từ). Phụ đề: câu chữ lời dẫn, mốc theo voice. moc['Cxx.n']: giây bắt đầu câu n của cảnh Cxx.",
         'duration': DUR, 'scenes': scenes, 'arrows': {}, 'states': {'none': []}, 'legend': {}, 'refs': [], 'danY': [], 'moc': moc,
         'voice': {'file': 'audio/voice.mp3', 'nguon': f"Bản voice anh Thắng làm (vantuong1965-voice.mp3, {A['dai']:.0f} s, Vbee; chèn {LANG} s lặng trước mỗi cảnh 2–14, {DAU} s đầu phim); mốc từng từ nhận dạng bằng tools/sa_ban/voice/asr_onnx.py, khớp {A['khop'] * 100:.1f} % số từ lời dẫn"},
         'the': the}
json.dump(story, open(GOI / 'story.json', 'w'), ensure_ascii=False, indent=1)
print('voice', round(DAI, 2), 's · phim', DUR, 's ·', sum(len(s['shots']) for s in scenes), 'cú máy')
for s in scenes: print(s['id'], s['tang'], s['t0'], s['t1'], len(s['shots']), [round(x['t1'] - x['t0'], 1) for x in s['shots']])
