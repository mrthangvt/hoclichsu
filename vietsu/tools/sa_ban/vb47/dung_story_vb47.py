"""story.json + audio/voice.mp3 cho sa bàn Chiến dịch Việt Bắc Thu – Đông 1947 theo voice Vbee (06/12/2026, giọng "Trường Thắng Documentary", 774 s, đọc trọn 12 hồi).
python3 dung_story_vb47.py <voice gốc.mp3> <can.json> <thư mục gói>
- can.json: can_voice_vb47.py (asr_onnx.py ↔ lời dẫn KICH_BAN_VIET_BAC_1947_V1.md, khớp 98,5 % số từ).
- Voice đọc liền giữa các hồi → chèn 0,8 s lặng đầu phim và 1,2 s trước mỗi hồi 2…12 (thẻ hồi hiện lúc đó; voice không đọc tên hồi).
- Cú máy: 6 cú/hồi của kịch bản + cú thêm (Cxx-07…) cho câu chưa có cú; mỗi cú bắt đầu ở một câu đọc; cú dài chia thành cú ≤ 4,5 s
  (Đại toàn / Toàn ≤ 3,5 s — anh Thắng: không dừng lâu ở cảnh toàn; giao tranh nhiều trung – cận). 'Cxx-yy.k' lấy kho trung – cận của hồi.
- story.moc['C05.3'] = giây bắt đầu câu 3 của Hồi 5 (đồng hồ của mọi hoạt cảnh)."""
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
TEN = {c['id']: c['ten'] for c in CANH}
NOI = {'C01': 'Căn cứ địa Việt Bắc: Bắc Kạn – Chợ Đồn – Tuyên Quang', 'C02': 'Bắc Bộ; các trục tiến quân vào Việt Bắc', 'C03': 'Bắc Kạn; Đường số 4 Lạng Sơn – Cao Bằng; sông Lô',
       'C04': 'Thị xã Bắc Kạn, Chợ Mới, Chợ Đồn (bãi nhảy dù: ƯỚC LƯỢNG)', 'C05': 'Cao Bằng (vị trí khẩu đội: MINH HOẠ)', 'C06': 'Các mặt trận Việt Bắc: sông Lô – Đường số 2, Đường số 4, Đường số 3',
       'C07': 'Đường số 3 (đoạn Chợ Mới – Bắc Kạn, vị trí trận đánh MINH HOẠ)', 'C08': 'Sông Lô: Khoan Bộ (ƯỚC LƯỢNG), ngã ba Đoan Hùng', 'C09': 'Đèo Bông Lau, Đường số 4 (đoạn Thất Khê – Đông Khê, ƯỚC LƯỢNG)',
       'C10': 'Khe Lau: ngã ba sông Lô – sông Gâm (Tuyên Quang)', 'C11': 'Việt Bắc: Đèo Giàng, các trục rút quân', 'C12': 'Căn cứ địa Việt Bắc'}
NGAY = {'C01': 'đầu tháng 10/1947', 'C02': 'năm 1947', 'C03': 'rạng sáng 7/10/1947', 'C04': '7/10/1947', 'C05': '9 – 15/10/1947', 'C06': 'từ 15/10/1947', 'C07': 'tháng 10/1947',
        'C08': '23 – 24/10/1947', 'C09': '30/10/1947', 'C10': '10/11/1947', 'C11': '21/11 – 12/1947', 'C12': '20/12/1947'}
NGUON = {c['id']: c['nguon'] for c in CANH}
# cú máy: [id, câu bắt đầu] — 6 cú của kịch bản ChatGPT + cú thêm Cxx-07… cho câu chưa có cú
CU = {
 'C01': [['C01-01', 0], ['C01-07', 1], ['C01-02', 1.5], ['C01-08', 2], ['C01-03', 3], ['C01-04', 3.5], ['C01-09', 4], ['C01-10', 5], ['C01-11', 6], ['C01-05', 7], ['C01-12', 8], ['C01-06', 8.5]],
 'C02': [['C02-07', 0], ['C02-01', 1], ['C02-02', 2], ['C02-04', 3], ['C02-05', 4], ['C02-03', 4.5], ['C02-08', 5], ['C02-09', 6], ['C02-06', 6.5], ['C02-10', 7], ['C02-11', 8]],
 'C03': [['C03-07', 0], ['C03-01', 1], ['C03-02', 2], ['C03-03', 2.5], ['C03-05', 3], ['C03-04', 4], ['C03-08', 4.5], ['C03-06', 5], ['C03-09', 6], ['C03-10', 7], ['C03-11', 8]],
 'C04': [['C04-01', 0], ['C04-02', 1], ['C04-03', 1.5], ['C04-04', 2], ['C04-07', 3], ['C04-08', 4], ['C04-09', 5], ['C04-05', 6], ['C04-06', 7], ['C04-10', 8], ['C04-11', 9]],
 'C05': [['C05-01', 0], ['C05-02', 0.4], ['C05-03', 0.7], ['C05-04', 1], ['C05-05', 2], ['C05-07', 3], ['C05-06', 4], ['C05-08', 5], ['C05-09', 6]],
 'C06': [['C06-07', 0], ['C06-01', 1], ['C06-08', 2], ['C06-02', 3], ['C06-03', 4], ['C06-09', 4.5], ['C06-04', 5], ['C06-05', 5.5], ['C06-10', 6], ['C06-11', 6.5], ['C06-06', 7], ['C06-12', 8]],
 'C07': [['C07-01', 0], ['C07-02', 0.5], ['C07-07', 1], ['C07-03', 2], ['C07-04', 2.5], ['C07-05', 3], ['C07-08', 3.5], ['C07-09', 4], ['C07-10', 4.6], ['C07-11', 5], ['C07-06', 6]],
 'C08': [['C08-01', 0], ['C08-02', 1], ['C08-07', 1.5], ['C08-08', 2], ['C08-03', 3], ['C08-04', 3.5], ['C08-09', 4], ['C08-05', 5], ['C08-10', 5.5], ['C08-11', 6], ['C08-12', 7], ['C08-06', 8], ['C08-13', 9]],
 'C09': [['C09-01', 0], ['C09-02', 0.5], ['C09-03', 1], ['C09-07', 2], ['C09-04', 3], ['C09-08', 4], ['C09-09', 4.5], ['C09-05', 5], ['C09-10', 6], ['C09-11', 6.5], ['C09-06', 7], ['C09-12', 8], ['C09-13', 9]],
 'C10': [['C10-07', 0], ['C10-08', 1], ['C10-01', 2], ['C10-03', 2.5], ['C10-02', 3], ['C10-04', 4], ['C10-05', 4.4], ['C10-09', 5], ['C10-10', 6], ['C10-11', 7], ['C10-12', 8], ['C10-06', 9]],
 'C11': [['C11-07', 0], ['C11-08', 1], ['C11-09', 2], ['C11-01', 3], ['C11-03', 4], ['C11-02', 4.5], ['C11-04', 5], ['C11-10', 6], ['C11-05', 7], ['C11-11', 7.5], ['C11-06', 8], ['C11-12', 9]],
 'C12': [['C12-01', 0], ['C12-07', 0.5], ['C12-02', 1], ['C12-05', 2], ['C12-08', 3], ['C12-09', 4], ['C12-10', 5], ['C12-04', 5.4], ['C12-03', 5.7], ['C12-11', 6], ['C12-12', 7], ['C12-06', 8]],
}
THEM = {'C01-07': ('Toàn', 'Con đường mòn xuyên rừng, khúc sông khuất sau vách núi', 'Địa hình'), 'C01-08': ('Đại toàn', 'Việt Bắc mùa thu 1947: thung lũng Bắc Kạn trong sương', 'Địa hình'),
        'C01-09': ('Đại toàn', 'Núi trùng điệp che chở căn cứ (ATK)', 'Địa hình'), 'C01-10': ('Trung', 'Bên kia chiến tuyến: đồn Pháp ở Cao Bằng, lính gác', 'Lính Pháp'),
        'C01-11': ('Đại toàn', 'Mũi tên tiến công của Pháp hướng vào Việt Bắc (MINH HOẠ)', 'Mũi tên'), 'C01-12': ('Trung', 'Du kích trong rừng', 'Du kích'),
        'C02-07': ('Đại toàn', 'Bắc Bộ năm 1947: vùng núi Việt Bắc', 'Địa hình'), 'C02-08': ('Đại toàn', 'Các trục tiến quân: Đường số 4, sông Lô, bãi dù Bắc Kạn', 'Mũi tên'),
        'C02-09': ('Trung', 'Bộ Tổng chỉ huy bên bàn bản đồ (MINH HOẠ hình dáng)', 'Sở chỉ huy'), 'C02-10': ('Toàn', 'Cơ quan, kho tàng phân tán vào rừng', 'Dân công'),
        'C02-11': ('Đại toàn', 'Không gian chiến dịch: núi rừng, sông, đường', 'Địa hình'),
        'C03-07': ('Đại toàn', 'Rạng sáng 7/10/1947: thung lũng Bắc Kạn', 'Địa hình'), 'C03-08': ('Toàn', 'Đoàn tàu ngược sông Lô', 'Tàu Pháp'),
        'C03-09': ('Đại toàn', 'Hai gọng kìm, một mũi dù (MINH HOẠ)', 'Mũi tên'), 'C03-10': ('Toàn', 'Đường rừng nhỏ hẹp, sông quanh co', 'Địa hình'), 'C03-11': ('Trung', 'Bộ Tổng chỉ huy theo dõi trên bản đồ', 'Sở chỉ huy'),
        'C04-07': ('Toàn', 'Lính dù Pháp tiến vào thị xã Bắc Kạn', 'Lính dù Pháp'), 'C04-08': ('Trung', 'Du kích, tự vệ nổ súng từ bìa rừng', 'Du kích'),
        'C04-09': ('Trung', 'Bộ đội đánh trả, yểm hộ cơ quan rút', 'Bộ đội'), 'C04-10': ('Trung', 'Bộ đội rút vào rừng, giữ lực lượng', 'Bộ đội'), 'C04-11': ('Trung', 'Liên lạc chạy tin về cơ quan chỉ huy', 'Bộ đội'),
        'C05-07': ('Đại toàn', 'Kế hoạch hợp vây: hai gọng kìm gặp nhau (MINH HOẠ)', 'Mũi tên'), 'C05-08': ('Toàn', 'Bộ đội phục kích trên đường hành quân của địch', 'Bộ đội'),
        'C05-09': ('Đại toàn', 'Không để địch hợp vây', 'Mũi tên'),
        'C06-07': ('Trung', 'Bộ Tổng chỉ huy nhận chỉ thị 15/10', 'Sở chỉ huy'), 'C06-08': ('Đại toàn', 'Ba mặt trận: sông Lô – Đường số 2, Đường số 4, Đường số 3', 'Mũi tên'),
        'C06-09': ('Trung', 'Phá cầu đường, cắt liên lạc', 'Du kích'), 'C06-10': ('Toàn', 'Tàu chiến Pháp trên sông Lô', 'Tàu Pháp'), 'C06-11': ('Trung', 'Bộ đội luồn lối nhỏ', 'Bộ đội'),
        'C06-12': ('Toàn', 'Bến đò, khúc sông tàu buộc phải đi qua', 'Sông Lô'),
        'C07-07': ('Toàn', 'Đơn vị Pháp rời điểm đóng quân, đi qua thung lũng', 'Lính Pháp'), 'C07-08': ('Trung', 'Đoàn quân Pháp dừng lại, bố trí bảo vệ', 'Lính Pháp'),
        'C07-09': ('Trung', 'Tập kích chớp nhoáng', 'Bộ đội'), 'C07-10': ('Toàn', 'Đường số 3 vắng xe, cầu đổ', 'Đường số 3'), 'C07-11': ('Đại toàn', 'Khoảng cách giữa các vị trí Pháp', 'Địa hình'),
        'C08-07': ('Toàn', 'Đội hình tàu ngược dòng', 'Tàu Pháp'), 'C08-08': ('Đại toàn', 'Khúc quanh sông Lô', 'Sông Lô'), 'C08-09': ('Trung', 'Ngã ba Đoan Hùng: sông Chảy gặp sông Lô', 'Sông Lô'),
        'C08-10': ('Trung', 'Bộ binh ta nổ súng từ bờ', 'Bộ đội'), 'C08-11': ('Toàn', 'Tiếng pháo, khói phủ mặt nước', 'Khói'), 'C08-12': ('Toàn', 'Tàu Pháp bắn trả', 'Tàu Pháp'),
        'C08-13': ('Đại toàn', 'Tuyến vận tải phía tây bị uy hiếp', 'Mũi tên'),
        'C09-07': ('Trung', 'Bộ đội nằm phục trên sườn núi', 'Bộ đội'), 'C09-08': ('Toàn', 'Hỏa lực từ trên cao đánh xuống', 'Bộ đội'), 'C09-09': ('Trung', 'Xe đi đầu trúng đạn, bốc cháy', 'Xe Pháp'),
        'C09-10': ('Trung', 'Bộ đội xung phong xuống đường', 'Bộ đội'), 'C09-11': ('Trung', 'Lính Pháp chống trả sau xe', 'Lính Pháp'), 'C09-12': ('Toàn', 'Đoạn đường núi ngắn, xe nằm dọc đèo', 'Đường số 4'),
        'C09-13': ('Đại toàn', 'Đường số 4: cắt đứt hỗ trợ giữa các cánh quân', 'Mũi tên'),
        'C10-07': ('Đại toàn', 'Đầu tháng 11: tiến công của Pháp gặp trở ngại', 'Địa hình'), 'C10-08': ('Toàn', 'Đường sông cũng không an toàn', 'Sông Lô'),
        'C10-09': ('Toàn', 'Khói thuốc súng cuộn lên từ hai bờ', 'Khói'), 'C10-10': ('Trung', 'Tàu Pháp trúng đạn, bốc cháy', 'Tàu Pháp'), 'C10-11': ('Trung', 'Kíp pháo nạp đạn (MINH HOẠ)', 'Sơn pháo'),
        'C10-12': ('Trung', 'Trinh sát, kéo pháo, dân quân', 'Bộ đội'),
        'C11-07': ('Đại toàn', 'Cuối tháng 11/1947: Việt Bắc', 'Địa hình'), 'C11-08': ('Trung', 'Cơ quan đầu não được bảo vệ (MINH HOẠ)', 'Sở chỉ huy'), 'C11-09': ('Toàn', 'Đoàn quân Pháp vất vả trên đường rừng', 'Lính Pháp'),
        'C11-10': ('Toàn', 'Đèo Giàng: đánh địch đang cơ động', 'Bộ đội'), 'C11-11': ('Trung', 'Bộ đội trở lại căn cứ', 'Bộ đội'), 'C11-12': ('Đại toàn', 'Gọng kìm rút khỏi Việt Bắc', 'Mũi tên'),
        'C12-07': ('Toàn', 'Căn cứ địa được bảo vệ', 'Địa hình'), 'C12-08': ('Trung', 'Bộ đội chủ lực trưởng thành', 'Bộ đội'), 'C12-09': ('Toàn', 'Sông Lô, núi rừng thành lợi thế', 'Sông Lô'),
        'C12-10': ('Toàn', 'Đường số 4 hôm nay', 'Đường số 4'), 'C12-11': ('Đại toàn', 'Núi rừng chìm trong mây', 'Địa hình'), 'C12-12': ('Đại toàn', 'Việt Bắc: căn cứ của niềm tin', 'Địa hình')}
scenes, moc = [], {}
for k, c in enumerate(CANH):
    t0 = 0.0 if k == 0 else round(doi(c['cau'][0][0]) - LANG + 0.05, 2)
    cau = [[doi(a), doi(b), tx] for a, b, tx, _ in c['cau']]
    for j, (a, b, tx) in enumerate(cau): moc[f"{c['id']}.{j}"] = a
    scenes.append({'id': c['id'], 'hoi': f'Hồi {k + 1}', 'ten': TEN[c['id']], 'title': f"Hồi {k + 1} · {TEN[c['id']]}",
                   'place': NOI[c['id']], 'date': NGAY[c['id']], 't0': t0, 'nguon': NGUON[c['id']], 'vo': [x[2] for x in cau], '_cau': cau, '_cu': {u['id']: u for u in c['cu']}})
for k, s in enumerate(scenes):
    s['t1'] = scenes[k + 1]['t0'] if k < len(scenes) - 1 else round(max(s['_cau'][-1][1] + 7.0, DAI + 1.0), 2)
    cau = s.pop('_cau'); bang = s.pop('_cu'); sh = []
    for i, (id_, ci) in enumerate(CU[s['id']]):
        j = int(ci); fr = ci - j
        a = s['t0'] if i == 0 else round(cau[j][0] + fr * (cau[j][1] - cau[j][0]) - 0.25, 2)
        if id_ in bang: u = bang[id_]; co = u['co']; dien = u['dien']; kt = ''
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
        if d <= dau + 1.0: sh2.append(x); continue
        p0 = dict(x); p0['t1'] = round(x['t0'] + dau, 2); sh2.append(p0); rest = d - dau; n = math.ceil(rest / MAXD - 0.15)
        for k in range(n):
            sh2.append({'id': f"{x['id']}.{k + 2}", 't0': round(x['t0'] + dau + rest * k / n, 2), 't1': round(x['t0'] + dau + rest * (k + 1) / n, 2),
                        'size': 'Cận' if k % 2 else 'Trung', 'desc': x['desc'], 'kt': x['kt'], 'goc': x['id']})
    s['shots'] = sh2
DUR = scenes[-1]['t1']
the = [[round(s['t0'] + 0.1, 2), round(s['t0'] + 4.6, 2), s['hoi'].upper(), s['ten'].upper()] for s in scenes]
story = {'note': 'KỊCH BẢN 12 HỒI THEO VOICE (giây voice). Dựng bằng tools/sa_ban/vb47/dung_story_vb47.py từ can_vb47.json (nhận dạng voice ↔ lời dẫn KICH_BAN_VIET_BAC_1947_V1.md, khớp '
         + f"{A['khop'] * 100:.1f} % số từ). moc['Cxx.n']: giây bắt đầu câu n của hồi Cxx.",
         'duration': DUR, 'scenes': scenes, 'arrows': {}, 'states': {'none': []}, 'legend': {}, 'refs': [], 'danY': [], 'moc': moc,
         'voice': {'file': 'audio/voice.mp3', 'nguon': f"Voice Vbee giọng Trường Thắng Documentary (bản ghi 'Có những chiến thắng được…', 06/12/2026, {A['dai']:.0f} s, đọc trọn 12 hồi); chèn {DAU} s đầu phim, {LANG} s trước mỗi hồi 2–12; mốc từng từ nhận dạng bằng tools/sa_ban/voice/asr_onnx.py, khớp {A['khop'] * 100:.1f} % số từ lời dẫn"},
         'the': the}
json.dump(story, open(GOI / 'story.json', 'w'), ensure_ascii=False, indent=1)
print('voice', round(DAI, 2), 's · phim', DUR, 's ·', sum(len(s['shots']) for s in scenes), 'cú máy')
for s in scenes: print(s['id'], s['t0'], s['t1'], len(s['shots']), [round(x['t1'] - x['t0'], 1) for x in s['shots']])
