"""story.json + audio/voice.mp3 cho sa bàn Chiến dịch Tây Nguyên 1975 theo bản voice anh Thắng (voice-chiendichtaynguyen.mp3, 839 s, Vbee).
python3 dung_story.py <voice gốc.mp3> <can.json> <thư mục gói>
- can.json: can_voice.py (nhận dạng asr_onnx.py ↔ lời dẫn KICH_BAN_CLAUDE_CAMERA_13_CANH_78_SHOT.md, khớp 98,4 % số từ). Câu khớp < 20 % (voice không đọc) bỏ khỏi phụ đề.
- Voice đọc liền giữa các cảnh → chèn 1,2 s lặng trước mỗi cảnh 2…13 và 0,8 s đầu phim (như Khe Sanh, Điện Biên Phủ trên không).
- Cú máy: 85 cú của CAMERA_SHOTLIST (thêm C01-07, C06-08 cho câu nói về quân ta); mỗi cú bắt đầu ở một câu đọc (CU: id → chỉ số câu, số lẻ = phần trong câu);
  thứ tự trong cảnh theo thời gian. Máy quay từng cú ở bien_dao_vt.js.
- story.moc['C04.3'] = giây bắt đầu câu 3 của cảnh C04 (đồng hồ của mọi hoạt cảnh).
- Tầng: 'vung' (Chu Lai – Vạn Tường – biển) cho C02, C04, C05; còn lại 'van-tuong' (bán đảo)."""
import json, math, sys, subprocess
from pathlib import Path
GOC, CAN, GOI = sys.argv[1], sys.argv[2], Path(sys.argv[3])
A = json.load(open(CAN)); CANH = A['canh']; NC = len(CANH)
BO = {}
for c in CANH:
    BO[c['id']] = [j for j, x in enumerate(c['cau']) if x[3] < 0.2]
    c['cau'] = [x for x in c['cau'] if x[3] >= 0.2]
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
TANG = {'C01': 'buon-ma-thuot', 'C06': 'buon-ma-thuot', 'C07': 'buon-ma-thuot', 'C08': 'buon-ma-thuot', 'C09': 'phuoc-an', 'C10': 'duong-7', 'C11': 'duong-7'}
TEN = {'C01': 'Cơn bão thép', 'C02': 'Tây Nguyên – chìa khóa chiến lược', 'C03': 'Quyết tâm chọn Buôn Ma Thuột', 'C04': 'Nghi binh – buộc đối phương nhìn về Pleiku',
       'C05': '4 – 9 tháng Ba – khóa các con đường', 'C06': 'Đêm 9 rạng 10 tháng Ba – đặc công mở cửa', 'C07': '10 tháng Ba – xe tăng tiến vào Buôn Ma Thuột',
       'C08': '11 tháng Ba – đập tan sở chỉ huy phòng ngự', 'C09': '12 – 18 tháng Ba – đánh bại cuộc phản kích', 'C10': 'Quyết định rút bỏ bắc Tây Nguyên',
       'C11': 'Đường số 7 – Cheo Reo, Củng Sơn', 'C12': '24 tháng Ba – Tây Nguyên đổi chủ', 'C13': 'Từ Tây Nguyên đến mùa Xuân toàn thắng'}
NOI = {'C01': 'Tây Nguyên', 'C02': 'Kon Tum – Pleiku – Buôn Ma Thuột – duyên hải', 'C03': 'Bộ Tư lệnh chiến dịch (vị trí MINH HOẠ)', 'C04': 'Bắc Tây Nguyên; rừng phía bắc Buôn Ma Thuột',
       'C05': 'Đường 19, 21, 14; Thuần Mẫn; Đức Lập', 'C06': 'Thị xã Buôn Ma Thuột', 'C07': 'Thị xã Buôn Ma Thuột', 'C08': 'Sở chỉ huy Sư đoàn 23, Buôn Ma Thuột',
       'C09': 'Phước An – Nông Trại – Chư Cúc', 'C10': 'Cam Ranh; Pleiku; đường số 7', 'C11': 'Đường số 7 – Cheo Reo – Củng Sơn', 'C12': 'Tây Nguyên', 'C13': 'Tây Nguyên – duyên hải miền Trung'}
NGAY = {'C01': 'tháng 3/1975', 'C02': 'cuối năm 1974', 'C03': 'đầu năm 1975', 'C04': 'cuối tháng 2/1975', 'C05': '4 – 10/3/1975', 'C06': 'đêm 9 rạng 10/3/1975',
        'C07': '10/3/1975', 'C08': 'sáng 11/3/1975', 'C09': '12 – 18/3/1975', 'C10': '14 – 16/3/1975', 'C11': '17 – 24/3/1975', 'C12': '24/3/1975', 'C13': 'cuối tháng 3 – đầu tháng 4/1975'}
NGUON = {'C01': ['S1', 'S2'], 'C02': ['S1', 'S5'], 'C03': ['S1', 'S5', 'S8'], 'C04': ['S1', 'S8', 'S17'], 'C05': ['S2', 'S8', 'S14'], 'C06': ['S3', 'S8', 'S13'],
         'C07': ['S6', 'S8', 'S9', 'S13'], 'C08': ['S1', 'S6', 'S7', 'S16'], 'C09': ['S5', 'S10', 'S18'], 'C10': ['S11', 'S12'], 'C11': ['S4', 'S12', 'S19'], 'C12': ['S2'], 'C13': ['S2', 'S5']}
# cú máy: [id, câu bắt đầu]  (thứ tự thời gian; id theo CAMERA_SHOTLIST_78_SHOT, thêm Cxx-07…09 cho câu chưa có cú)
CU = {
 'C01': [['C01-01', 0], ['C01-02', 2], ['C01-03', 3], ['C01-04', 4], ['C01-07', 5], ['C01-05', 6], ['C01-06', 7]],
 'C02': [['C02-01', 0], ['C02-02', 1], ['C02-03', 3], ['C02-04', 7], ['C02-05', 9], ['C02-06', 10]],
 'C03': [['C03-01', 0], ['C03-02', 5], ['C03-03', 7], ['C03-04', 8], ['C03-05', 8.5], ['C03-06', 9]],
 'C04': [['C04-01', 0], ['C04-02', 3], ['C04-03', 4], ['C04-05', 7], ['C04-04', 9], ['C04-06', 11]],
 'C05': [['C05-01', 0], ['C05-02', 5], ['C05-03', 7], ['C05-04', 8], ['C05-05', 9], ['C05-06', 10]],
 'C06': [['C06-07', 0], ['C06-01', 2], ['C06-03', 3], ['C06-02', 4], ['C06-04', 5], ['C06-08', 7], ['C06-09', 8], ['C06-05', 9], ['C06-06', 11]],
 'C07': [['C07-01', 0], ['C07-07', 1], ['C07-05', 2], ['C07-02', 3], ['C07-03', 4], ['C07-04', 6], ['C07-08', 7], ['C07-09', 9], ['C07-06', 12]],
 'C08': [['C08-05', 0], ['C08-01', 2], ['C08-02', 4], ['C08-07', 6], ['C08-03', 7], ['C08-04', 8], ['C08-06', 10]],
 'C09': [['C09-03', 0], ['C09-01', 2], ['C09-02', 2.6], ['C09-04', 4], ['C09-05', 6], ['C09-07', 7], ['C09-06', 9]],
 'C10': [['C10-07', 0], ['C10-01', 3], ['C10-02', 4], ['C10-03', 7], ['C10-04', 8], ['C10-05', 9], ['C10-06', 11]],
 'C11': [['C11-01', 0], ['C11-07', 2], ['C11-03', 4], ['C11-04', 5], ['C11-02', 6], ['C11-05', 7], ['C11-06', 9]],
 'C12': [['C12-01', 0], ['C12-02', 2], ['C12-06', 4], ['C12-03', 5], ['C12-04', 6], ['C12-05', 8]],
 'C13': [['C13-01', 0], ['C13-02', 3], ['C13-07', 4], ['C13-03', 7], ['C13-04', 9], ['C13-05', 10], ['C13-06', 11]],
}
THEM = {'C01-07': {'co': 'Toàn', 'dien': 'Thị xã Buôn Ma Thuột trong khói lửa, xe tăng qua phố (câu "Buôn Ma Thuột rung chuyển")', 'kt': 'T-54B, nhà phố'},
        'C06-07': {'co': 'Đại toàn', 'dien': 'Thị xã Buôn Ma Thuột chìm trong bóng tối trước giờ nổ súng', 'kt': 'Địa hình thị xã'},
        'C06-08': {'co': 'Toàn', 'dien': 'Khu kho Mai Hắc Đế (vị trí ước lượng) bùng cháy, mũi tiến công đánh chiếm kho', 'kt': 'Kho, hàng rào, bộ binh'},
        'C06-09': {'co': 'Toàn', 'dien': 'Sân bay Hòa Bình (Phụng Dực) — các đơn vị luồn sâu đánh vào hệ thống phòng thủ', 'kt': 'Đường băng, trực thăng đỗ, công sự'},
        'C07-07': {'co': 'Trung', 'dien': 'Pháo binh quân ta khai hỏa (pháo 130 mm, 122 mm — MINH HOẠ chủng loại)', 'kt': 'M-46, kíp pháo'},
        'C07-08': {'co': 'Toàn', 'dien': 'Đội hình xe tăng, xe bọc thép K-63 cùng bộ binh tiến dọc đường phố vào trung tâm', 'kt': 'T-54B, K-63, bộ binh'},
        'C07-09': {'co': 'Toàn', 'dien': 'Máy bay cường kích A-37 của không quân Sài Gòn bổ nhào vào đội hình tiến quân', 'kt': 'A-37'},
        'C08-07': {'co': 'Cận', 'dien': 'Xe tăng húc đổ cổng sở chỉ huy Sư đoàn 23 (theo hồi ức: xe 980, Đại đội 9, Trung đoàn 273)', 'kt': 'T-54B, cổng sắt'},
        'C09-07': {'co': 'Toàn', 'dien': 'Trực thăng quần trên đồi thấp, dưới mặt đất đội hình phản kích bị chặn đánh', 'kt': 'UH-1, CH-47'},
        'C10-07': {'co': 'Đại toàn', 'dien': 'Đường số 7 qua Cheo Reo, sông Ba — tuyến đường sắp đón cuộc rút quân', 'kt': 'Địa hình đường 7'},
        'C11-07': {'co': 'Trung', 'dien': 'Đoàn xe kẹt ở đầu cầu, xe thiết giáp và xe tải chen nhau (MINH HOẠ)', 'kt': 'M113, M35, cầu'},
        'C13-07': {'co': 'Đại toàn', 'dien': 'Bản đồ: Quy Nhơn 31/3, Tuy Hòa, Nha Trang, Cam Ranh đầu tháng 4', 'kt': 'Map'}}
scenes, moc = [], {}
for k, c in enumerate(CANH):
    t0 = 0.0 if k == 0 else round(doi(c['cau'][0][0]) - 0.5, 2)
    cau = [[doi(a), doi(b), tx] for a, b, tx, _ in c['cau']]
    for j, (a, b, tx) in enumerate(cau): moc[f"{c['id']}.{j}"] = a
    scenes.append({'id': c['id'], 'hoi': f'Hồi {k + 1}', 'ten': TEN[c['id']], 'title': f"Hồi {k + 1} · {TEN[c['id']]}", 
                   'place': NOI[c['id']], 'date': NGAY[c['id']], 't0': t0, 'nguon': NGUON[c['id']], 'vo': [x[2] for x in cau], '_cau': cau, '_cu': {u['id']: u for u in c['cu']}})
for k, s in enumerate(scenes):
    s['t1'] = scenes[k + 1]['t0'] if k < NC - 1 else round(max(s['_cau'][-1][1] + 5.0, DAI + 1.0), 2)
    cau = s.pop('_cau'); bang = s.pop('_cu'); sh = []
    for i, (id_, ci) in enumerate(CU[s['id']]):
        j = int(ci); fr = ci - j; j -= sum(1 for b in BO[s['id']] if b < j)
        a = s['t0'] if i == 0 else round(cau[j][0] + fr * (cau[j][1] - cau[j][0]) - 0.25, 2)
        u = bang.get(id_) or THEM[id_]
        sh.append({'id': id_, 't0': a, 'size': u['co'], 'desc': u['dien'], 'kt': u['kt']})
    for i, x in enumerate(sh): x['t1'] = sh[i + 1]['t0'] if i + 1 < len(sh) else s['t1']
    # V1.1 (anh Thắng 02/12: đổi cảnh nhanh hơn, dùng trung – cận, không dừng lâu ở cảnh nào): cú dài hơn ~5 s chia thành nhiều cú ≤ 4,5 s;
    # cú đầu giữ góc máy kịch bản (Đại toàn / Toàn chỉ còn ≤ 3,5 s), các cú sau 'Cxx-yy.k' lấy góc trung – cận trong kho cú của hồi (bien_dao_tn_than.js › KHO_CU)
    MAXD = 4.5; sh2 = []
    for x in sh:
        d = x['t1'] - x['t0']; dau = 3.5 if x['size'] in ('Đại toàn', 'Toàn') else MAXD
        if d <= dau + 1.2: sh2.append(x); continue
        p0 = dict(x); p0['t1'] = round(x['t0'] + dau, 2); sh2.append(p0); rest = d - dau; n = math.ceil(rest / MAXD - 0.15)
        for k in range(n):
            sh2.append({'id': f"{x['id']}.{k + 2}", 't0': round(x['t0'] + dau + rest * k / n, 2), 't1': round(x['t0'] + dau + rest * (k + 1) / n, 2),
                        'size': 'Cận' if k % 2 else 'Trung', 'desc': x['desc'], 'kt': x['kt'], 'goc': x['id']})
    sh = sh2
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
story = {'note': 'KỊCH BẢN 13 HỒI THEO VOICE (giây voice). Dựng bằng tools/sa_ban/tn75/dung_story.py từ can_tn.json (nhận dạng voice ↔ lời dẫn KICH_BAN_CLAUDE_CAMERA_13_CANH_78_SHOT.md, khớp '
         + f"{A['khop'] * 100:.1f} % số từ). Phụ đề: câu chữ lời dẫn, mốc theo voice. moc['Cxx.n']: giây bắt đầu câu n của cảnh Cxx.",
         'duration': DUR, 'scenes': scenes, 'arrows': {}, 'states': {'none': []}, 'legend': {}, 'refs': [], 'danY': [], 'moc': moc,
         'voice': {'file': 'audio/voice.mp3', 'nguon': f"Bản voice anh Thắng làm (voice-chiendichtaynguyen.mp3, {A['dai']:.0f} s, Vbee; chèn {LANG} s lặng trước mỗi hồi 2–13, {DAU} s đầu phim; câu 'Nhưng bom đạn không thể chặn bước quân ta!' của Hồi 1 không có trong bản thu); mốc từng từ nhận dạng bằng tools/sa_ban/voice/asr_onnx.py, khớp {A['khop'] * 100:.1f} % số từ lời dẫn"},
         'the': the}
json.dump(story, open(GOI / 'story.json', 'w'), ensure_ascii=False, indent=1)
print('voice', round(DAI, 2), 's · phim', DUR, 's ·', sum(len(s['shots']) for s in scenes), 'cú máy')
for s in scenes: print(s['id'], s['t0'], s['t1'], len(s['shots']), [round(x['t1'] - x['t0'], 1) for x in s['shots']])
