"""story.json + audio/voice.mp3 cho sa bàn Tết Mậu Thân 1968 theo bản voice anh Thắng (chien-dich-mau-than-1968.mp3, 684,9 s).
python3 dung_story.py <voice gốc.mp3> <can.json> <thư mục gói>
- can.json: can_voice.py (nhận dạng asr_onnx.py ↔ lời dẫn KICH_BAN_CLAUDE_12_CANH_60_SHOT.md, khớp 98,5 % số từ).
- Không cắt voice cho vừa 13 phút (README của kịch bản): chèn 0,8 s lặng đầu phim và 1,2 s trước mỗi hồi 2…12 → phim ~11 phút 40 giây.
- 60 cú máy = 5 cú mỗi hồi của kịch bản; mỗi cú bắt đầu ở một câu đọc (NEO), máy quay từng cú ở bien_dao_mt.js.
- story.moc['C05.2'] = giây bắt đầu câu 2 của hồi C05 (đồng hồ mọi hoạt cảnh).
- Tầng địa hình theo hồi: sai-gon (nội đô, dùng lại gói HCM 1975), vung-sai-gon (vùng ven, gói HCM 1975), hue, mien-nam."""
import json, sys, subprocess
from pathlib import Path
GOC, CAN, GOI = sys.argv[1], sys.argv[2], Path(sys.argv[3])
A = json.load(open(CAN)); CANH = A['canh']
DAU, LANG = 0.8, 1.2
CAT = [round((CANH[k - 1]['cau'][-1][1] + CANH[k]['cau'][0][0]) / 2, 3) for k in range(1, 12)]
doi = lambda t: round(t + DAU + LANG * sum(1 for c in CAT if t >= c), 2)
mp3 = GOI / 'audio/voice.mp3'
seg = [0.0] + CAT + [A['dai']]
f = ''.join(f'[0]atrim={a}:{b},asetpts=PTS-STARTPTS[s{i}];' for i, (a, b) in enumerate(zip(seg, seg[1:])))
f += f'anullsrc=r=24000:cl=mono,atrim=0:{DAU}[l0];' + ''.join(f'anullsrc=r=24000:cl=mono,atrim=0:{LANG}[l{i + 1}];' for i in range(len(CAT)))
f += '[l0]' + ''.join(f'[s{i}][l{i + 1}]' for i in range(len(CAT))) + f'[s{len(CAT)}]concat=n={2 * len(CAT) + 2}:v=0:a=1,aresample=32000[o]'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', GOC, '-filter_complex', f, '-map', '[o]', '-ac', '1', '-b:a', '64k', str(mp3)], check=True)
DAI = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(mp3)], capture_output=True, text=True).stdout)
TANG = {'C01': 'sai-gon', 'C02': 'vung-sai-gon', 'C03': 'sai-gon', 'C04': 'sai-gon', 'C05': 'sai-gon', 'C06': 'sai-gon', 'C07': 'hue', 'C08': 'hue',
        'C09': 'mien-nam', 'C10': 'sai-gon', 'C11': 'sai-gon', 'C12': 'sai-gon'}
NGUON = {'C01': ['S1', 'M1'], 'C02': ['S1', 'S2', 'S6'], 'C03': ['S1', 'S2', 'M1'], 'C04': ['S1', 'M1', 'M2'], 'C05': ['M1', 'M2', 'M3'], 'C06': ['S1', 'M1', 'M2'],
         'C07': ['S1', 'M1', 'M2'], 'C08': ['M1', 'M2', 'M3'], 'C09': ['S1', 'M1'], 'C10': ['M1', 'M2'], 'C11': ['M1', 'M3'], 'C12': ['S1', 'S2', 'M1']}
NEO = {'C01': [0, 3, 4, 6, 8], 'C02': [0, 2, 3, 4, 5], 'C03': [0, 3, 4, 5, 8], 'C04': [0, 3, 4, 5, 6], 'C05': [0, 2, 3, 4, 8], 'C06': [0, 1, 2, 3, 4],
       'C07': [0, 1, 2, 4, 6], 'C08': [0, 2, 4, 5, 7], 'C09': [0, 1, 2, 5, 6], 'C10': [0, 1, 4, 5, 9], 'C11': [0, 1, 2, 3, 4], 'C12': [0, 2, 5, 7, 9]}
scenes, moc = [], {}
for k, c in enumerate(CANH):
    t0 = 0.0 if k == 0 else round(doi(c['cau'][0][0]) - 0.5, 2)
    cau = [[doi(a), doi(b), tx] for a, b, tx, _ in c['cau']]
    for j, (a, b, tx) in enumerate(cau): moc[f"{c['id']}.{j}"] = a
    scenes.append({'id': c['id'], 'hoi': f'Hồi {k + 1}', 'ten': c['ten'], 'title': f"Hồi {k + 1} · {c['ten']}", 'tang': TANG[c['id']],
                   'place': c['dia'], 'date': c['ngay'], 't0': t0, 'nguon': NGUON[c['id']], 'vo': [x[2] for x in cau], '_cau': cau, '_shots': c['shots']})
for k, s in enumerate(scenes):
    s['t1'] = scenes[k + 1]['t0'] if k < 11 else round(max(s['_cau'][-1][1] + 5.0, DAI + 2), 2)
    cau = s.pop('_cau'); ks = s.pop('_shots'); sh = []
    for i, (ci, x) in enumerate(zip(NEO[s['id']], ks)):
        a = s['t0'] if i == 0 else round(cau[ci][0] - 0.25, 2)
        sh.append({'id': x['id'], 't0': a, 'size': x['size'], 'desc': x['desc'], 'may': x['may'], 'duKB': x['du']})
    for i, x in enumerate(sh): x['t1'] = sh[i + 1]['t0'] if i + 1 < len(sh) else s['t1']
    s['shots'] = sh
    subs = []
    for a, b, tx in cau:
        if len(tx) <= 88: subs.append([a, b, tx]); continue
        parts, cur = [], ''
        for w in tx.replace('; ', ';, ').split(', '):
            if cur and len(cur) + len(w) + 2 > 88: parts.append(cur + ('' if cur.endswith(';') else ',')); cur = w
            else: cur = (cur + ', ' + w) if cur else w
        parts.append(cur); L = sum(len(p) for p in parts); x = a
        for p in parts: y = x + (b - a) * len(p) / L; subs.append([round(x, 2), round(y, 2), p.replace(';,', ';')]); x = y
    s['subs'] = subs
DUR = scenes[-1]['t1']
the = [[round(s['t0'] + 0.3, 2), round(s['t0'] + 5.0, 2), s['hoi'].upper(), s['ten'].upper()] for s in scenes]
story = {'note': 'KỊCH BẢN 12 HỒI, 60 CÚ MÁY THEO VOICE (giây phim). Dựng bằng tools/sa_ban/mau_than/dung_story.py từ can.json (nhận dạng voice ↔ lời dẫn KICH_BAN_CLAUDE_12_CANH_60_SHOT.md, khớp '
         + f"{A['khop'] * 100:.1f} % số từ). Phụ đề: câu chữ lời dẫn, mốc theo voice. moc['Cxx.n']: giây bắt đầu câu n của hồi Cxx. duKB: giây dự kiến của cú máy trong kịch bản (thời lượng thật theo voice).",
         'duration': DUR, 'scenes': scenes, 'arrows': {}, 'states': {'none': []}, 'legend': {}, 'refs': [], 'danY': [], 'moc': moc,
         'voice': {'file': 'audio/voice.mp3', 'nguon': f"Bản voice anh Thắng (chien-dich-mau-than-1968.mp3; 27/11 cắt câu C09.6 và cụm 'của chiến tranh Việt Nam' ở C12.0 bằng cat_cau.py, còn {A['dai']:.0f} s; chèn {LANG} s lặng trước mỗi hồi 2–12, {DAU} s đầu phim); mốc từng từ nhận dạng bằng tools/sa_ban/voice/asr_onnx.py, khớp {A['khop'] * 100:.1f} % số từ lời dẫn"},
         'the': the}
json.dump(story, open(GOI / 'story.json', 'w'), ensure_ascii=False, indent=1)
print('voice', round(DAI, 2), 's · phim', DUR, 's ·', sum(len(s['shots']) for s in scenes), 'cú máy')
for s in scenes: print(s['id'], s['tang'], s['t0'], s['t1'], [(x['id'][-2:], round(x['t1'] - x['t0'], 1)) for x in s['shots']])
