"""Cắt câu khỏi voice theo yêu cầu anh Thắng (27/11/2026) và dời mốc can.json tương ứng (không cần nhận dạng lại).
python3 cat_cau.py <voice gốc.mp3> <can.json> <voice ra.mp3> <can ra.json>
Đoạn cắt (giây voice gốc, ranh giới ở chỗ lặng đo theo năng lượng 10 ms):
  1) C09 câu 6 "Tuy nhiên, chiến dịch này có tiến trình riêng và không nên gộp tất cả diễn biến vào một trận đánh duy nhất." — [478.85, 485.20)
  2) C12 câu 0 cụm "của chiến tranh Việt Nam" → "…đã trở thành một dấu mốc lớn." — [620.40, 621.55)"""
import sys, json, subprocess, numpy as np
GOC, CAN, RA, CANRA = sys.argv[1:5]
CAT = [(478.85, 485.20), (620.40, 621.55)]
SR = 44100
w = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', GOC, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16).astype(np.float32)
phan, a = [], 0
for c0, c1 in CAT: phan.append(w[int(a * SR):int(c0 * SR)]); a = c1
phan.append(w[int(a * SR):])
F = int(0.012 * SR); ra = phan[0]
for p in phan[1:]:                                   # nối mềm 12 ms (không lộ tiếng tách)
    ra = np.concatenate([ra[:-F], ra[-F:] * np.linspace(1, 0, F) + p[:F] * np.linspace(0, 1, F), p[F:]])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '128k', RA], input=np.clip(ra, -32768, 32767).astype(np.int16).tobytes(), check=True)
def doi(t):
    s = 0.0
    for c0, c1 in CAT:
        if t >= c1: s += c1 - c0
        elif t > c0: return round(c0 - s, 2)
    return round(t - s, 2)
A = json.load(open(CAN))
for c in A['canh']:
    if c['id'] == 'C09': c['cau'] = [x for x in c['cau'] if not x[2].startswith('Tuy nhiên, chiến dịch này')]
    if c['id'] == 'C12': c['cau'][0][2] = c['cau'][0][2].replace(' của chiến tranh Việt Nam.', '.')
    for x in c['cau']: x[0], x[1] = doi(x[0]), doi(x[1])
A['dai'] = round(len(ra) / SR, 3); A['cat'] = [list(x) for x in CAT]
json.dump(A, open(CANRA, 'w'), ensure_ascii=False, indent=1)
print('voice mới', A['dai'], 's; C09', len(A['canh'][8]['cau']), 'câu; C12.0:', A['canh'][11]['cau'][0][2])
