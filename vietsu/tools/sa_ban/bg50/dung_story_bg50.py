"""story.json + audio/voice.mp3 cho sa bàn Chiến dịch Biên Giới Thu – Đông 1950 theo voice Vbee (04/12/2026, giọng "Trường Thắng Documentary", 1014 s, đọc trọn 12 hồi).
python3 dung_story_bg50.py <voice gốc.mp3> <can.json> <thư mục gói>
- can.json: can_voice.py (asr_onnx.py ↔ lời dẫn KICH_BAN_BIEN_GIOI_1950_V2.md, khớp 97,5 % số từ).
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
NOI = {'C01': 'Đường số 4: Cao Bằng – Đông Khê – Thất Khê', 'C02': 'Căn cứ địa Việt Bắc; tuyến biên giới Đông Bắc', 'C03': 'Đường tiếp tế lên mặt trận Đông Khê (tuyến, kho MINH HOẠ)',
       'C04': 'Sở chỉ huy chiến dịch (MINH HOẠ); đài quan sát Nà Lạn, xã Đức Long (ƯỚC LƯỢNG)', 'C05': 'Cứ điểm Đông Khê', 'C06': 'Đông Khê; Đường số 4',
       'C07': 'Đường số 4: Thất Khê – Đông Khê, Cao Bằng – Nậm Nàng; đường mòn Quang Liệt (ƯỚC LƯỢNG)', 'C08': 'Thung lũng Cốc Xá (ƯỚC LƯỢNG)',
       'C09': 'Khu vực điểm cao 477 (ƯỚC LƯỢNG)', 'C10': 'Đường số 4: Thất Khê – Na Sầm – Đồng Đăng – Lạng Sơn', 'C11': 'Chiến trường Biên giới', 'C12': 'Đường số 4 hôm nay (tái dựng tượng trưng)'}
NGAY = {'C01': 'tháng 9/1950', 'C02': 'năm 1950', 'C03': 'tháng 7 – 9/1950', 'C04': 'tháng 9/1950', 'C05': 'rạng sáng 16/9/1950', 'C06': '18/9/1950',
        'C07': '30/9 – 5/10/1950', 'C08': '3 – 7/10/1950', 'C09': '7 – 8/10/1950', 'C10': '10 – 14/10/1950', 'C11': '16/9 – 14/10/1950', 'C12': 'ngày nay'}
NGUON = {c['id']: c['nguon'] for c in CANH}
# cú máy: [id, câu bắt đầu]
CU = {
 'C01': [['C01-01', 0], ['C01-02', 2], ['C01-03', 3], ['C01-07', 5], ['C01-04', 6], ['C01-05', 8], ['C01-08', 9], ['C01-09', 10], ['C01-10', 11], ['C01-06', 12], ['C01-11', 13]],
 'C02': [['C02-01', 0], ['C02-02', 2], ['C02-03', 3], ['C02-07', 4], ['C02-04', 5], ['C02-05', 6], ['C02-06', 8]],
 'C03': [['C03-01', 0], ['C03-02', 1], ['C03-03', 2], ['C03-05', 3], ['C03-04', 4], ['C03-07', 5], ['C03-08', 6], ['C03-09', 7], ['C03-10', 8], ['C03-11', 9], ['C03-06', 10], ['C03-12', 12]],
 'C04': [['C04-01', 0], ['C04-02', 1], ['C04-03', 3], ['C04-07', 5], ['C04-08', 7], ['C04-06', 8], ['C04-04', 9], ['C04-05', 10], ['C04-09', 11], ['C04-10', 12]],
 'C05': [['C05-01', 0], ['C05-02', 1], ['C05-07', 2], ['C05-08', 3], ['C05-03', 4], ['C05-04', 6], ['C05-09', 7], ['C05-05', 8], ['C05-10', 9], ['C05-11', 10], ['C05-06', 11], ['C05-12', 13], ['C05-13', 14]],
 'C06': [['C06-01', 0], ['C06-07', 1], ['C06-02', 3], ['C06-03', 4], ['C06-08', 5], ['C06-09', 6], ['C06-04', 8], ['C06-05', 9], ['C06-06', 10], ['C06-10', 12]],
 'C07': [['C07-01', 0], ['C07-02', 1], ['C07-04', 2], ['C07-03', 3], ['C07-07', 4], ['C07-08', 5], ['C07-09', 6], ['C07-05', 7], ['C07-06', 8], ['C07-10', 9], ['C07-11', 10]],
 'C08': [['C08-01', 0], ['C08-07', 1], ['C08-02', 3], ['C08-03', 4], ['C08-04', 5], ['C08-08', 6], ['C08-09', 7], ['C08-10', 8], ['C08-06', 9], ['C08-05', 11], ['C08-11', 12], ['C08-12', 14]],
 'C09': [['C09-01', 0], ['C09-02', 1], ['C09-04', 2], ['C09-07', 3], ['C09-08', 4], ['C09-05', 5], ['C09-09', 6], ['C09-10', 7], ['C09-03', 8], ['C09-11', 10], ['C09-12', 11], ['C09-06', 12]],
 'C10': [['C10-01', 0], ['C10-02', 1], ['C10-03', 2], ['C10-07', 3], ['C10-04', 4], ['C10-05', 5], ['C10-06', 6], ['C10-08', 7], ['C10-09', 8], ['C10-10', 9], ['C10-11', 12]],
 'C11': [['C11-04', 0], ['C11-01', 0.45], ['C11-07', 1], ['C11-05', 3], ['C11-02', 4], ['C11-06', 5], ['C11-03', 6], ['C11-08', 7], ['C11-09', 8], ['C11-10', 9]],
 'C12': [['C12-01', 0], ['C12-02', 1], ['C12-07', 2], ['C12-04', 3], ['C12-03', 6], ['C12-05', 7], ['C12-08', 8], ['C12-09', 9], ['C12-06', 10]],
}
THEM = {'C01-07': ('Toàn', 'Cứ điểm Đông Khê giữa thung lũng, Đường số 4 chạy qua', 'Đồn Đông Khê'),
        'C01-08': ('Cận', 'Một con đường — mặt đường cấp phối, cột cây số', 'Đường số 4'), 'C01-09': ('Trung', 'Một cứ điểm — lô cốt, cờ Pháp trên đồn Đông Khê', 'Đồn Đông Khê'),
        'C01-10': ('Đại toàn', 'Hai binh đoàn — hai mũi tên từ Thất Khê và Cao Bằng (MINH HOẠ)', 'Mũi tên'), 'C01-11': ('Đại toàn', 'Bay lùi lên cao, sa bàn trở về mùa hè 1950', 'Địa hình'),
        'C02-07': ('Toàn', 'Căn cứ địa Việt Bắc: bộ đội hành quân trên đường mòn trong rừng', 'Bộ đội'),
        'C03-07': ('Trung', 'Bộ đội kéo sơn pháo lên dốc bằng dây (MINH HOẠ)', 'Sơn pháo 75 mm, bộ đội'), 'C03-08': ('Trung', 'Trạm cung cấp: cán bộ hậu cần bên bàn sổ sách, dân công nhận hàng', 'Dân công'),
        'C03-09': ('Trung', 'Trạm quân y dã chiến dưới tán rừng', 'Lán quân y'), 'C03-10': ('Trung', 'Bộ đội luyện tập công đồn ở bãi tập', 'Bộ đội'),
        'C03-11': ('Toàn', 'Dân công bám đường, nối nhau qua cầu tạm', 'Dân công'), 'C03-12': ('Cận', 'Bước chân dân công trên đường đất', 'Dân công'),
        'C04-07': ('Đại toàn', 'Hai khả năng: địch lên tái chiếm, hoặc rút từ Cao Bằng (mũi tên MINH HOẠ)', 'Mũi tên'), 'C04-08': ('Trung', 'Đại tướng Võ Nguyên Giáp bên bàn bản đồ (MINH HOẠ hình dáng)', 'Đại tướng'),
        'C04-09': ('Trung', 'Đêm trước trận đánh: bộ đội chuyển đạn, vào vị trí', 'Bộ đội'), 'C04-10': ('Toàn', 'Cứ điểm Đông Khê trong đêm', 'Đồn Đông Khê'),
        'C05-07': ('Toàn', 'Đạn pháo nổ trên các vị trí phòng thủ trong sương sớm', 'Đồn Đông Khê'), 'C05-08': ('Trung', 'Khói lửa bốc lên từ lô cốt', 'Lô cốt'),
        'C05-09': ('Trung', 'Tổ xung kích áp sát, phá vật cản', 'Bộ đội'), 'C05-10': ('Trung', 'Từ trong đồn: lính Pháp bắn chặn qua lỗ châu mai', 'Lính Pháp'),
        'C05-11': ('Toàn', 'Pháo trên sườn đồi tiếp tục bắn chi viện', 'Sơn pháo 75 mm'), 'C05-12': ('Toàn', 'Đêm: đạn vạch, ánh lửa trên các đồi quanh Đông Khê', 'Đồn Đông Khê'),
        'C05-13': ('Đại toàn', 'Đông Khê — chìa khoá của chiến dịch', 'Địa hình'),
        'C06-07': ('Trung', 'Cờ đỏ sao vàng trên cứ điểm Đông Khê', 'Cờ, bộ đội'), 'C06-08': ('Đại toàn', 'Phía bắc: Cao Bằng bị cô lập', 'Thị xã Cao Bằng'),
        'C06-09': ('Đại toàn', 'Phía nam: Thất Khê', 'Thất Khê'), 'C06-10': ('Đại toàn', 'Vùng núi giữa Đông Khê và Thất Khê', 'Địa hình'),
        'C07-07': ('Đại toàn', 'Núi rừng, khe suối, điểm cao giữa hai cánh quân', 'Địa hình'), 'C07-08': ('Trung', 'Quân ta cơ động chặn đường', 'Bộ đội'),
        'C07-09': ('Trung', 'Bộ đội đưa súng máy, đạn dược lên vị trí khống chế', 'Bộ đội'), 'C07-10': ('Trung', 'Đội hình Pháp rời đường lớn, vào đường mòn', 'Lính Pháp'),
        'C07-11': ('Đại toàn', 'Hai binh đoàn tìm nhau giữa núi rừng', 'Mũi tên'),
        'C08-07': ('Trung', 'Lính Pháp dồn trong thung lũng Cốc Xá', 'Lính Pháp'), 'C08-08': ('Trung', 'Xung phong cự ly gần', 'Bộ đội'), 'C08-09': ('Trung', 'Lính Pháp chống trả từ sau đá', 'Lính Pháp'),
        'C08-10': ('Trung', 'Lính Pháp tìm đường thoát lên khe núi', 'Lính Pháp'), 'C08-11': ('Trung', 'Chuyển đạn, đưa thương binh ra khỏi khu vực hỏa lực', 'Bộ đội'),
        'C08-12': ('Đại toàn', 'Hướng bắc: điểm cao 477', 'Địa hình'),
        'C09-07': ('Trung', 'Bộ đội đổi hướng tiến công', 'Bộ đội'), 'C09-08': ('Toàn', 'Giao tranh trên yên ngựa, điểm cao', 'Bộ đội, lính Pháp'),
        'C09-09': ('Trung', 'Bộ binh áp sát', 'Bộ đội'), 'C09-10': ('Cận', 'Súng trường, tiểu liên, lựu đạn — cự ly gần', 'Bộ đội'),
        'C09-11': ('Toàn', 'Quân Pháp hạ súng, tan rã', 'Lính Pháp'), 'C09-12': ('Trung', 'Tù binh được dẫn đi (MINH HOẠ)', 'Bộ đội, tù binh'),
        'C10-07': ('Đại toàn', 'Bản đồ: Thất Khê, Na Sầm, Đồng Đăng, Lạng Sơn (nhãn MINH HOẠ hướng)', 'Mũi tên'),
        'C10-08': ('Trung', 'Dân công, bộ đội đi trên Đường số 4', 'Dân công'), 'C10-09': ('Toàn', 'Bản làng ven đường, ruộng lúa chín', 'Bản làng'),
        'C10-10': ('Đại toàn', '14/10/1950: kết thúc chiến dịch', 'Địa hình'), 'C10-11': ('Trung', 'Chỉ huy, bộ đội, dân công, quân y', 'Bộ đội, dân công'),
        'C11-07': ('Đại toàn', 'Vùng giải phóng từ Cao Bằng xuống Lạng Sơn', 'Địa hình'), 'C11-08': ('Toàn', 'Dân công chuyển gạo', 'Dân công'),
        'C11-09': ('Đại toàn', 'Những mũi tên trên bản đồ', 'Mũi tên'), 'C11-10': ('Trung', 'Bộ đội hành quân', 'Bộ đội'),
        'C12-07': ('Đại toàn', 'Đông Khê – Cốc Xá – điểm cao 477: đánh điểm, diệt viện', 'Mũi tên'), 'C12-08': ('Đại toàn', 'Đường số 4 uốn quanh sườn đá', 'Đường số 4'),
        'C12-09': ('Toàn', 'Dấu tích: cứ điểm Đông Khê', 'Đồn Đông Khê')}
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
story = {'note': 'KỊCH BẢN 12 HỒI THEO VOICE (giây voice). Dựng bằng tools/sa_ban/bg50/dung_story_bg50.py từ can_bg50.json (nhận dạng voice ↔ lời dẫn KICH_BAN_BIEN_GIOI_1950_V2.md, khớp '
         + f"{A['khop'] * 100:.1f} % số từ). moc['Cxx.n']: giây bắt đầu câu n của hồi Cxx.",
         'duration': DUR, 'scenes': scenes, 'arrows': {}, 'states': {'none': []}, 'legend': {}, 'refs': [], 'danY': [], 'moc': moc,
         'voice': {'file': 'audio/voice.mp3', 'nguon': f"Voice Vbee giọng Trường Thắng Documentary (bien-gioi-1950-voice, 04/12/2026, {A['dai']:.0f} s, đọc trọn 12 hồi; tên Pháp đọc phiên âm Lơ Pa-giơ, Sác-tông); chèn {DAU} s đầu phim, {LANG} s trước mỗi hồi 2–12; mốc từng từ nhận dạng bằng tools/sa_ban/voice/asr_onnx.py, khớp {A['khop'] * 100:.1f} % số từ lời dẫn"},
         'the': the}
json.dump(story, open(GOI / 'story.json', 'w'), ensure_ascii=False, indent=1)
print('voice', round(DAI, 2), 's · phim', DUR, 's ·', sum(len(s['shots']) for s in scenes), 'cú máy')
for s in scenes: print(s['id'], s['t0'], s['t1'], len(s['shots']), [round(x['t1'] - x['t0'], 1) for x in s['shots']])
