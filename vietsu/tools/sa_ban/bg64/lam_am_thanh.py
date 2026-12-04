#!/usr/bin/env python3
"""Làm bộ tiếng cho sa bàn Bình Giã 1964 từ kho _KHO-CHUNG/nhac-nen (tiengdong.com) — V0.3 (anh Thắng 04/12:
"dùng âm thanh trong folder nhạc ... làm cho tiếng máy bay, tiếng súng đạn giao tranh bắn nhau, tiếng nổ thật hơn").

    python3 lam_am_thanh.py <thư mục nhac-nen> <thư mục audio của gói>

Ra (mono 44,1 kHz, mp3 96 kb/s):
  ak47      nền giao tranh 24 s vòng liền: nhiều loạt AK gần / vừa / xa đan xen (cắt từ tiếng AK-47 thật) + tiếng vọng
  dan_1..4  từng loạt AK (0,5–1,6 s) có đuôi vọng — bắn ngẫu nhiên trong lúc giao tranh, to hơn ở cảnh cận / trung
  trung     tiếng đạn trúng mục tiêu
  pao_1..4  từng phát đại bác (cắt từ tiếng súng đại bác thật), daibac = pao_1 (giữ tên cũ)
  no        nổ ngắn vang dội (tệp gốc), nongan = cùng tiếng nhưng xa (lọc trầm + vọng)
  bomroi    bom rơi và nổ
  xetang    tiếng xe xích chạy 24 s vòng liền
  trucan    tiếng trực thăng gần, 12 s vòng liền — BẢN GHI THẬT (tieng_may_bay_truc_thang_keu, anh Thắng thêm 04/12), cắt khớp nhịp cánh
  trucanxa  trực thăng ở xa: cùng bản ghi, lọc còn tiếng đập trầm + vọng
  baygan    trực thăng lướt qua gần máy quay 10 s (bản ghi thật, to dần, đỉnh giây 3, Doppler)
  cq        máy bay cánh quạt yểm trợ bay qua (ngoài khung hình), bản ghi thật
  tl_1..3   từng loạt tiểu liên (bản ghi thật) — trộn với loạt AK khi giao tranh
  oto       xe tải / jeep nổ máy 8 s vòng liền (bản ghi thật) — thay tiếng xe tổng hợp
"""
import subprocess, sys, os, tempfile
import numpy as np

SR = 44100
RNG = np.random.default_rng(1964)


def doc(p):
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.int16).astype(np.float64) / 32768


def ghi(x, p, kbps=96):
    x = np.clip(x, -1, 1)
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
        tmp = f.name
    import wave
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp, '-codec:a', 'libmp3lame', '-b:a', f'{kbps}k', p], check=True)
    os.unlink(tmp)
    print(f'  {os.path.basename(p):12s} {len(x) / SR:5.2f} s  {os.path.getsize(p) // 1024} KB')


def loc(x, lo=None, hi=None):
    """lọc dải bằng FFT (sườn mềm)"""
    n = len(x); X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR); m = np.ones_like(f)
    if hi: m *= 1 / np.sqrt(1 + (f / hi) ** 4)
    if lo: m *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** 4)
    return np.fft.irfft(X * m, n)


def cuon(x, h):
    n = len(x) + len(h); N = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(h, N), N)[:n]


def vong(dai=0.9, sang=2500):
    """đáp ứng xung tiếng vọng ngoài trời (nhiễu tắt dần, vài lần dội từ rừng / đồi)"""
    n = int(dai * SR); t = np.arange(n) / SR
    h = loc(RNG.standard_normal(n), hi=sang) * np.exp(-t * 5.5); h[:int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))
    for d, g in [(0.11, 0.5), (0.23, 0.32), (0.41, 0.2)]:
        k = int(d * SR); h[k:k + 400] += g * np.hanning(400) * np.sign(RNG.standard_normal())
    return h / np.abs(h).sum() * 6


def mo(x, a=0.006, b=0.03):
    x = x.copy(); na, nb = int(a * SR), int(b * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x


def chuan(x, dinh=0.9):
    return x / (np.abs(x).max() + 1e-9) * dinh


def cat_dep(x, t0, t1, env):
    """cắt ở chỗ lặng nhất (giữa hai phát) gần t0, t1"""
    def gan(t):
        i = int(t * SR); a, b = max(0, i - int(0.06 * SR)), min(len(env) - 1, i + int(0.06 * SR))
        return a + int(np.argmin(env[a:b]))
    return x[gan(t0):gan(t1)]


def vong_lien(x, tron=1.5):
    """nối đuôi vào đầu cho vòng lặp liền"""
    k = int(tron * SR); y = x[:-k].copy(); r = np.linspace(0, 1, k)
    y[:k] = x[:k] * np.sqrt(r) + x[-k:] * np.sqrt(1 - r)
    return y


def main(nguon, ra):
    f = {k: os.path.join(nguon, v) for k, v in {
        'ak': 'tieng_sung_ak_47-www_tiengdong_com.mp3', 'trung': 'tieng_sung_no_khi_trung_vao_muc_tieu-www_tiengdong_com.mp3',
        'phao': 'tieng_sung_Dai_bac-www_tiengdong_com.mp3', 'no': 'tieng_no_ngan_vang_doi-www_tiengdong_com.mp3',
        'bom': 'tieng_bom_roi_va_no-www_tiengdong_com.mp3', 'xt': 'tieng_xe_tang_chay-www_tiengdong_com.mp3',
        'mb': 'Am_thanh_tieng_may_bay_nem_bom-www_tiengdong_com (1).mp3',
        'tt': 'tieng_may_bay_truc_thang_keu-www_tiengdong_com.mp3', 'cq': 'tieng_may_bay_canh_quat_bay_tren_bau_troi-www_tiengdong_com.mp3',
        'tl': 'tieng_sung_tieu_lien-www_tiengdong_com.mp3', 'oto': 'tieng_Dong_co_xe_tai_chay_khong_tai-www_tiengdong_com.mp3'}.items()}
    for v in f.values():
        assert os.path.exists(v), v
    os.makedirs(ra, exist_ok=True); o = lambda n: os.path.join(ra, n + '.mp3')

    # --- súng bộ binh
    ak = doc(f['ak']); env = np.convolve(np.abs(ak), np.ones(220) / 220, 'same'); V = vong()
    loat = []
    for t0, d in [(0.3, 0.55), (3.1, 1.1), (7.4, 0.8), (10.2, 1.6), (1.5, 0.35), (5.0, 0.7), (8.6, 1.3), (11.6, 0.5), (2.2, 0.9), (9.4, 0.45)]:
        loat.append(mo(cat_dep(ak, t0, t0 + d, env)))
    for k in range(4):
        x = loat[k]; y = np.concatenate([x, np.zeros(int(0.9 * SR))]); y = y + 0.55 * cuon(x, V)[:len(y)]
        ghi(chuan(mo(y, 0.002, 0.25), 0.85), o(f'dan_{k + 1}'))
    # nền giao tranh 24 s: hai bên bắn qua lại, gần / vừa / xa
    n = 24 * SR; nen = np.zeros(n); t = 0.0
    while t < 24:
        x = loat[RNG.integers(len(loat))]; xa = RNG.choice([0, 1, 1, 2, 2, 2])
        g, hi, vv = [(0.85, None, 0.45), (0.5, 3200, 0.8), (0.28, 1500, 1.2)][xa]
        y = loc(x, hi=hi) if hi else x.copy(); y = np.concatenate([y, np.zeros(int(0.9 * SR))]); y = g * (y + vv * cuon(y, V)[:len(y)])
        i = int(t * SR); idx = (np.arange(len(y)) + i) % n; np.add.at(nen, idx, y)
        t += RNG.uniform(0.15, 1.1)
    ghi(nen / (np.sqrt(np.mean(nen ** 2)) + 1e-9) * 10 ** (-15 / 20), o('ak47'))

    tr = doc(f['trung']); ghi(chuan(mo(tr, 0.001, 0.15), 0.85), o('trung'))

    # --- đại bác: 5 phát trong tệp gốc
    ph = doc(f['phao']); env = np.convolve(np.abs(ph), np.ones(441) / 441, 'same')
    dinh = [0.25, 6.75, 12.25, 18.75, 25.0]; pao = []
    for c in dinh:
        a = int(max(0, c - 0.5) * SR); b = a + int(1.2 * SR); i = a + int(np.argmax(env[a:b])); s = max(0, i - int(0.03 * SR))
        pao.append(chuan(mo(ph[s:s + int(5.5 * SR)], 0.004, 1.6), 0.9))
    for k in range(4):
        ghi(pao[k + 1 if k else 0], o(f'pao_{k + 1}'))
    ghi(pao[0], o('daibac'))

    # --- nổ
    no = doc(f['no']); ghi(chuan(mo(no, 0.001, 0.3)), o('no'))
    xa = loc(no, hi=900); xa = np.concatenate([xa, np.zeros(int(1.0 * SR))]); xa = xa + 0.9 * cuon(xa, vong(1.4, 900))[:len(xa)]
    ghi(chuan(mo(xa, 0.01, 0.6), 0.8), o('nongan'))
    ghi(chuan(mo(doc(f['bom']), 0.01, 0.5)), o('bomroi'))

    # --- xe xích
    xt = doc(f['xt']); ghi(chuan(vong_lien(xt[int(1 * SR):int(26.5 * SR)], 1.5), 0.8), o('xetang'))

    # --- trực thăng: BẢN GHI THẬT (anh Thắng bổ sung 04/12 chiều: tieng_may_bay_truc_thang_keu, 372 s, cánh đập đều 11,9 nhịp/s)
    tt = doc(f['tt']); fb = 11.95
    def vong_nhip(x, t0, dai, tron=0.6):
        """vòng lặp liền từ bản ghi: cắt ở điểm cuối sao cho nhịp cánh khớp (tương quan bao hình quanh độ dài mong muốn), nối 0,6 s"""
        a = int(t0 * SR); n = int(dai * SR); k = int(tron * SR)
        e = np.convolve(np.abs(loc(x[a:a + n + 2 * SR], lo=150, hi=2000)), np.ones(220) / 220, 'same')
        mau = e[:k]; tot = None
        for d in range(-int(SR / fb), int(SR / fb), 20):
            c = np.dot(mau - mau.mean(), e[n + d:n + d + k] - e[n + d:n + d + k].mean())
            if tot is None or c > tot[0]: tot = (c, d)
        n2 = n + tot[1]; seg = x[a:a + n2 + k]
        return vong_lien(seg, tron)
    tc = vong_nhip(tt, 20, 12)
    ghi(tc / (np.sqrt(np.mean(tc ** 2)) + 1e-9) * 10 ** (-14 / 20), o('trucan'))
    # trực thăng ở xa: chỉ còn tiếng đập trầm (lọc < 700 Hz) + vọng nhẹ
    xa = loc(vong_nhip(tt, 180, 12), hi=700); xa = xa + 0.35 * cuon(xa, vong(0.8, 700))[:len(xa)]
    ghi(xa / (np.sqrt(np.mean(xa ** 2)) + 1e-9) * 10 ** (-15 / 20), o('trucanxa'))
    # lướt qua gần máy quay 10 s: đoạn thật 60–71 s, to dần – đỉnh giây 3 – nhỏ dần, Doppler, xa thì mất tần cao
    D = 10.0; src = tt[int(60 * SR):int(72 * SR)]; m = int(D * SR); t2 = np.arange(m) / SR; tcn = 3.0
    toc = 1 + 0.08 * -np.tanh((t2 - tcn) / 0.8); phi = np.cumsum(toc)
    y = np.interp(phi, np.arange(len(src)), src); bao = 1 / (1 + ((t2 - tcn) / 1.1) ** 2) ** 0.9
    gan = loc(y, hi=6000) * bao; xa_ = loc(y, hi=900) * (1 - bao) * 0.25
    ghi(chuan(mo(gan + xa_, 0.05, 2.0), 0.85), o('baygan'))

    # --- máy bay cánh quạt yểm trợ (ngoài khung hình): bản ghi thật 8,6 s, mở / tắt mềm
    cq = doc(f['cq']); ghi(chuan(mo(cq, 1.2, 2.5), 0.8), o('cq'))
    # --- tiểu liên (thêm vào các loạt bắn): cắt từng loạt ở chỗ lặng
    tl = doc(f['tl']); env = np.convolve(np.abs(tl), np.ones(441) / 441, 'same'); thr = 0.02; on = env > thr; loat_tl = []; i = 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j:j + int(0.15 * SR)].any(): j += int(0.05 * SR)
            if (j - i) / SR > 0.3: loat_tl.append(tl[max(0, i - 200):min(len(tl), j)])
            i = j
        i += 220
    loat_tl = sorted(loat_tl, key=len, reverse=True)[:3]
    for k, x in enumerate(loat_tl):
        x = x[:int(1.8 * SR)]; y = np.concatenate([mo(x, 0.002, 0.05), np.zeros(int(0.9 * SR))]); y = y + 0.55 * cuon(y, V)[:len(y)]
        ghi(chuan(mo(y, 0.002, 0.25), 0.85), o(f'tl_{k + 1}'))
    print('  tiểu liên:', len(loat_tl), 'loạt', [round(len(x) / SR, 2) for x in loat_tl])
    # --- xe tải / jeep nổ máy (bản ghi thật, 8 s vòng liền) — thay tiếng xe tổng hợp
    ot = doc(f['oto']); ghi(chuan(vong_lien(ot[int(0.3 * SR):int(8.9 * SR)], 0.6), 0.8), o('oto'))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
