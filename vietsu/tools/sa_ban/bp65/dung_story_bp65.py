"""story.json + audio/voice.mp3 cho sa bàn Miền Bắc 1965–1968 – Bầu trời rực lửa theo bản voice anh Thắng (banpha-mienbac-1965.mp3, 776 s).
python3 dung_story.py <voice gốc.mp3> <can.json> <thư mục gói>
- can.json: can_voice_bp65.py (nhận dạng asr_onnx.py ↔ lời dẫn KICH_BAN.md, khớp 98,6 % số từ).
- Voice đọc liền giữa các cảnh (~0,3 s) → chèn 1,2 s lặng trước mỗi cảnh 2…12 và 0,8 s đầu phim (như Khe Sanh).
- Cú máy: 5 cú mỗi cảnh (60 góc của kịch bản camera), mỗi cú bắt đầu ở một câu đọc (CU); máy quay từng cú ở bien_dao_bp65.js.
- story.moc['C04.13'] = giây bắt đầu câu 13 của cảnh C04 (đồng hồ của mọi hoạt cảnh)."""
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
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', GOC, '-filter_complex', f, '-map', '[o]', '-ac', '1', '-b:a', '48k', str(mp3)], check=True)
DAI = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(mp3)], capture_output=True, text=True).stdout)
# ---------------- cảnh: tầng, nơi, ngày, nguồn, cú máy [câu bắt đầu, cỡ, chủ thể, cách máy] — 5 cú / cảnh theo KICH_BAN.md (60 góc), điểm cắt theo câu đọc
TANG = {'C01': 'quang-binh', 'C02': 'ha-noi', 'C03': 'quang-binh', 'C04': 'quang-binh', 'C05': 'ham-rong', 'C06': 'ha-noi', 'C07': 'quang-binh', 'C08': 'quang-binh',
        'C09': 'ha-noi', 'C10': 'quang-binh', 'C11': 'quang-binh', 'C12': 'ham-rong'}
NOI = {'C01': 'Miền Bắc — cảnh Quảng Bình (minh hoạ)', 'C02': 'Hà Nội, sân bay Nội Bài', 'C03': 'Quảng Bình, Vĩnh Linh', 'C04': 'Sông Gianh, Quảng Bình', 'C05': 'Cầu Hàm Rồng, sông Mã — Thanh Hóa',
       'C06': 'Trận địa tên lửa (minh hoạ, ngoại thành Hà Nội)', 'C07': 'Đèo Mụ Giạ, Quảng Bình', 'C08': 'Tuyến vận tải Quảng Bình — hướng Trường Sơn', 'C09': 'Hà Nội',
       'C10': 'Vùng biển Quảng Bình, Vĩnh Linh', 'C11': 'Quân khu 4 — Quảng Bình', 'C12': 'Cầu Hàm Rồng, Thanh Hóa'}
NGAY = {'C01': 'năm 1965', 'C02': 'từ tháng 9/1964', 'C03': '7 – 11/2/1965', 'C04': 'từ 2/3/1965', 'C05': '3 – 4/4/1965', 'C06': '24 – 27/7/1965', 'C07': 'năm 1966',
        'C08': '1965 – 1968', 'C09': 'năm 1967 · 19/5/1967', 'C10': 'từ tháng 10/1966', 'C11': '31/3/1968', 'C12': '1/11/1968'}
NGUON = {'C01': ['S1'], 'C02': ['S1', 'S2'], 'C03': ['S1', 'S3'], 'C04': ['S1', 'S4'], 'C05': ['S1', 'S5'], 'C06': ['S1', 'S6'], 'C07': ['S1', 'S7'], 'C08': ['S1'],
         'C09': ['S1', 'S8'], 'C10': ['S1', 'S9'], 'C11': ['S1', 'M1'], 'C12': ['S1', 'S10']}
CU = {
 'C01': [[0, 'Đại toàn', 'Bản đồ Việt Nam năm 1965: giới tuyến quân sự tạm thời ở vĩ tuyến 17', 'Thẻ bản đồ trên nền sa bàn, máy bay cao'],
         [4, 'Toàn', 'Miền Bắc xây dựng: đồng ruộng, đường sắt, Quốc lộ 1, đoàn xe', 'Vòng nghiêng qua đồng bằng ven biển'],
         [5, 'Trung', 'Nhà máy đỏ lửa; đoàn tàu vượt sông', 'Lướt thấp qua nhà máy, đoàn tàu phía sau'],
         [7, 'Cận', 'Bánh xe tải lăn, hàng hoá trên xe tiến về phương Nam', 'Sát bánh xe, bám đoàn xe'],
         [8, 'Đại toàn', 'Từ đất liền ra Biển Đông: hạm đội tàu sân bay Mỹ', 'Bay ra biển, hạ xuống đội hình tàu']],
 'C02': [[0, 'Đại toàn', 'Mạng lưới phòng không quanh Hà Nội: ra-đa, sân bay, cao xạ', 'Rất cao, ghim khí tài'],
         [3, 'Trung', 'Kíp ra-đa quan sát, màn hiện sóng (mô phỏng); MiG-17 trên sân Nội Bài', 'Quanh xe ra-đa, rồi dọc sân đỗ'],
         [5, 'Toàn', 'Người dân đào hầm trú ẩn; đoàn người sơ tán', 'Ngang mái nhà, theo đoàn người'],
         [7, 'Trung', 'Dân quân tự vệ bên súng máy phòng không', 'Thấp, qua nòng súng'],
         [8, 'Đại toàn', 'Chiến tuyến trên mái nhà, bên dòng sông, trên cây cầu: Hà Nội, cầu Long Biên', 'Kéo lên qua cầu']],
 'C03': [[0, 'Đại toàn', 'Tàu sân bay Hạm đội 7 ngoài khơi, các tốp máy bay cất cánh', 'Bên mạn tàu, kéo lên'],
         [3, 'Toàn', 'Địa hình Quảng Bình – Vĩnh Linh, máy bay tiến vào từ biển, bom nổ', 'Cao phía biển nhìn vào đất liền'],
         [7, 'Trung', 'Khẩu đội cao xạ xoay nòng, khai hỏa', 'Qua bệ pháo'],
         [9, 'Cận', 'Pháo thủ, dân quân bám trận địa', 'Sát kíp pháo'],
         [11, 'Đại toàn', 'Trận địa đánh trả nhìn từ trên cao, khói bom, luồng đạn', 'Rất cao, vòng chậm']],
 'C04': [[0, 'Đại toàn', 'Bản đồ miền Bắc: các hướng tập kích Sấm Rền', 'Thẻ bản đồ trên nền sa bàn'],
         [2, 'Toàn', 'Máy bay Mỹ qua sông Gianh, căn cứ hải quân Quảng Khê (minh hoạ)', 'Theo đội hình'],
         [4, 'Trung', 'Trận địa phòng không khai hỏa bảo vệ căn cứ', 'Thấp, nhìn lên'],
         [10, 'Cận', 'Cầu bị đánh sập, công binh kiểm tra, người dân chuyển vật liệu', 'Sát mố cầu'],
         [14, 'Đại toàn', 'Đường được khôi phục, đoàn xe lại lên đường', 'Kéo lên theo đoàn xe']],
 'C05': [[0, 'Đại toàn', 'Sông Mã, cầu Hàm Rồng, núi Rồng, núi Ngọc, trận địa cao xạ', 'Vòng cao quanh cầu'],
         [5, 'Toàn', 'Các tốp máy bay Mỹ tiến về Hàm Rồng, Đò Lèn; cao xạ bắn lên', 'Theo tốp máy bay'],
         [7, 'Cận', 'MiG-17 xuất kích: buồng lái, động cơ (biên đội Phạm Ngọc Lan)', 'Bay cạnh chiếc dẫn đầu'],
         [10, 'Toàn', 'MiG-17 tiếp cận F-8U, nghiêng cánh đổi hướng', 'Bám đuôi rồi mở toàn'],
         [13, 'Đại toàn', 'Bầu trời Hàm Rồng – Đò Lèn, cầu và trận địa bên dưới', 'Rất cao']],
 'C06': [[0, 'Đại toàn', 'Trận địa tên lửa S-75 ngụy trang (minh hoạ)', 'Cao, hạ dần'],
         [4, 'Trung', 'Bệ phóng ngụy trang; kíp chiến đấu bên xe điều khiển và ra-đa', 'Vòng thấp'],
         [6, 'Cận', 'Màn điều khiển (mô phỏng), lệnh phóng', 'Thẻ màn hình'],
         [9, 'Toàn', 'Tên lửa rời bệ phóng, máy quay bám luồng lửa tới mục tiêu', 'Theo tên lửa'],
         [11, 'Đại toàn', 'Máy bay Mỹ vào vùng phòng thủ: tên lửa và cao xạ phối hợp', 'Cao']],
 'C07': [[0, 'Đại toàn', 'Bản đồ các trọng điểm bị đánh phá năm 1966', 'Thẻ bản đồ trên nền sa bàn'],
         [10, 'Toàn', 'B-52 ném bom vùng đèo Mụ Giạ, nhìn từ xa', 'Xa, cao ngang đội hình'],
         [15, 'Trung', 'Công binh, thanh niên xung phong ra mặt đường sau trận bom', 'Ngang người'],
         [16, 'Cận', 'Cuốc, xẻng, đá, gỗ — san lấp hố bom dưới đèn che', 'Sát mặt đất'],
         [17, 'Toàn', 'Đoàn xe vượt đường tránh trong đêm, xa xa ánh lửa', 'Theo đoàn xe']],
 'C08': [[0, 'Toàn', 'Đồng ruộng, đường sắt, nhà máy nhỏ — sản xuất giữa bom đạn', 'Vòng nghiêng'],
         [2, 'Trung', 'Nông dân bám ruộng; đoàn xe tải, đoàn tàu chở hàng', 'Ngang đồng'],
         [4, 'Toàn', 'Bến phà sông Gianh, đường tránh, đoàn xe đi đêm', 'Theo phà, rồi đoàn xe'],
         [7, 'Đại toàn', 'Tuyến vận tải chiến lược hướng Trường Sơn', 'Rất cao, mũi tên Nam tiến'],
         [8, 'Cận', 'Thùng đạn, bao gạo chuyển lên xe tải; đoàn xe lên đường', 'Sát thùng xe']],
 'C09': [[0, 'Đại toàn', 'Bản đồ Hà Nội – Hải Phòng 1967, hướng tiếp cận', 'Thẻ bản đồ trên nền sa bàn'],
         [3, 'Trung', 'Đội hình máy bay Mỹ trên Thủ đô; ra-đa, tên lửa, cao xạ đánh trả', 'Từ trận địa nhìn lên'],
         [5, 'Toàn', 'MiG-21 ở Nội Bài cất cánh đánh chặn', 'Dọc đường băng'],
         [7, 'Toàn', '19/5/1967: tên lửa, cao xạ, MiG phối hợp', 'Bên đội hình'],
         [10, 'Đại toàn', 'Từ bầu trời hạ xuống mạng lưới phòng không thành phố', 'Hạ dần']],
 'C10': [[0, 'Đại toàn', 'Bờ biển Quảng Bình – Vĩnh Linh, tàu chiến Mỹ ngoài khơi', 'Cao trên biển'],
         [1, 'Toàn', 'Tàu khu trục Mỹ khai hỏa pháo hạm vào bờ', 'Ngang mạn tàu'],
         [3, 'Trung', 'Tàu tuần tiễu Việt Nam cơ động', 'Bám tàu'],
         [5, 'Cận', 'Pháo ven bờ đánh trả; dân quân bảo vệ cửa sông', 'Qua nòng pháo'],
         [7, 'Đại toàn', 'Phòng thủ ven biển, cao xạ và tuyến giao thông phía trong', 'Từ biển vào đất liền, kéo lên']],
 'C11': [[0, 'Đại toàn', 'Bản đồ: Xuân Mậu Thân ở miền Nam, sức ép lên Washington', 'Thẻ bản đồ trên nền sa bàn'],
         [4, 'Trung', '31/3/1968: Tổng thống Johnson tuyên bố hạn chế ném bom (thẻ chữ, không dùng ảnh)', 'Thẻ chữ'],
         [6, 'Đại toàn', 'Vĩ tuyến 20: phía Nam vẫn bị đánh phá dữ dội', 'Thẻ bản đồ'],
         [8, 'Toàn', 'Bộ đội phòng không Quân khu 4 bảo vệ tuyến vận tải', 'Qua trận địa'],
         [11, 'Toàn', 'Đoàn xe qua cầu tạm ban đêm, máy quay nâng theo đường Nam tiến', 'Trung → Toàn, kéo lên']],
 'C12': [[0, 'Đại toàn', 'Bình minh miền Bắc sau khi các cuộc ném bom chấm dứt', 'Vòng chậm, mặt trời lên'],
         [3, 'Trung', 'Cầu Hàm Rồng đứng vững; công binh, người dân khôi phục, sản xuất', 'Ngang cầu'],
         [4, 'Cận', 'Người lính, người lao động, hố bom bên đường', 'Sát người'],
         [6, 'Đại toàn', 'Số liệu theo tổng kết phía Việt Nam (1965–1968)', 'Thẻ số liệu, rất cao'],
         [9, 'Đại toàn', 'Đoàn xe hướng về Trường Sơn, tên phim', 'Kéo lên, tựa đề']],
}
scenes, moc, subs_all = [], {}, []
for k, c in enumerate(CANH):
    t0 = 0.0 if k == 0 else round(doi(c['cau'][0][0]) - 0.5, 2)
    cau = [[doi(a), doi(b), tx] for a, b, tx, _ in c['cau']]
    for j, (a, b, tx) in enumerate(cau): moc[f"{c['id']}.{j}"] = a
    scenes.append({'id': c['id'], 'hoi': f'Cảnh {k + 1}', 'ten': c['ten'], 'title': f"Cảnh {k + 1} · {c['ten']}", 'tang': TANG[c['id']],
                   'place': NOI[c['id']], 'date': NGAY[c['id']], 't0': t0, 'nguon': NGUON[c['id']], 'vo': [x[2] for x in cau], '_cau': cau})
for k, s in enumerate(scenes):
    s['t1'] = scenes[k + 1]['t0'] if k < 11 else round(max(s['_cau'][-1][1] + 4.0, DAI), 2)
    cau = s.pop('_cau'); sh = []
    for i, (ci, size, desc, may) in enumerate(CU[s['id']]):
        a = s['t0'] if i == 0 else round(cau[ci][0] - 0.25, 2)
        sh.append({'id': f"{s['id']}-{i + 1:02d}", 't0': a, 'size': size, 'desc': desc, 'may': may})
    for i, x in enumerate(sh): x['t1'] = sh[i + 1]['t0'] if i + 1 < len(sh) else s['t1']
    s['shots'] = sh
    # phụ đề: câu dài tách ở dấu phẩy (≤ 88 ký tự)
    subs = []
    for a, b, tx in cau:
        if len(tx) <= 88: subs.append([a, b, tx]); continue
        parts, cur = [], ''
        for w in tx.split(', '):
            if cur and len(cur) + len(w) + 2 > 88: parts.append(cur + ','); cur = w
            else: cur = (cur + ', ' + w) if cur else w
        parts.append(cur); L = sum(len(p) for p in parts); x = a
        for p in parts: y = x + (b - a) * len(p) / L; subs.append([round(x, 2), round(y, 2), p]); x = y
    s['subs'] = subs
DUR = scenes[-1]['t1']
the = [[round(s['t0'] + 0.3, 2), round(s['t0'] + 5.0, 2), s['hoi'].upper(), s['ten'].upper()] for s in scenes]
story = {'note': 'KỊCH BẢN 12 CẢNH THEO VOICE (giây voice). Dựng bằng tools/sa_ban/bp65/dung_story_bp65.py từ can_bp65.json (nhận dạng voice ↔ lời dẫn KICH_BAN.md, khớp '
         + f"{A['khop'] * 100:.1f} % số từ). Phụ đề: câu chữ lời dẫn, mốc theo voice. moc['Cxx.n']: giây bắt đầu câu n của cảnh Cxx.",
         'duration': DUR, 'scenes': scenes, 'arrows': {}, 'states': {'none': []}, 'legend': {}, 'refs': [], 'danY': [], 'moc': moc,
         'voice': {'file': 'audio/voice.mp3', 'nguon': f"Bản voice anh Thắng làm (banpha-mienbac-1965.mp3, {A['dai']:.0f} s; chèn {LANG} s lặng trước mỗi cảnh 2–12, {DAU} s đầu phim); mốc từng từ nhận dạng bằng tools/sa_ban/voice/asr_onnx.py, khớp {A['khop'] * 100:.1f} % số từ lời dẫn"},
         'the': the}
json.dump(story, open(GOI / 'story.json', 'w'), ensure_ascii=False, indent=1)
print('voice', round(DAI, 2), 's · phim', DUR, 's ·', sum(len(s['shots']) for s in scenes), 'cú máy')
for s in scenes: print(s['id'], s['tang'], s['t0'], s['t1'], len(s['shots']))
