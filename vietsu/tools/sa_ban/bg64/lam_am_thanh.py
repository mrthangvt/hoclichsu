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
  trucan    tiếng trực thăng 6 s vòng liền: cánh quạt đập ~14,7 lần/s (UH-34: 4 cánh × 220 vòng/phút), máy nổ
            (chất tiếng động cơ cánh quạt thật lấy từ đoạn 1,6–4,2 s tệp "máy bay ném bom" — đoạn chưa có bom rít / nổ), gió cánh quạt
  baygan    trực thăng lướt qua gần máy quay 10 s (to dần, đỉnh giây 3, Doppler) — phát khi trực thăng sắp bay ngang máy quay
Kho không có bản ghi trực thăng thật: tiếng cánh quạt là tổng hợp, ghi rõ trong pack.json.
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
        'mb': 'Am_thanh_tieng_may_bay_nem_bom-www_tiengdong_com (1).mp3'}.items()}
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

    # --- trực thăng (tệp "máy bay ném bom": 0–4,2 s chỉ có tiếng động cơ cánh quạt; 4,2–8,4 s tiếng bom rít, 8,7–11,5 s tiếng nổ → KHÔNG dùng đoạn đó)
    mb = doc(f['mb']); seg = mb[int(1.6 * SR):int(4.2 * SR)]
    def hat(dai):
        """tiếng động cơ liền mạch: chồng các mẩu 0,3 s (cửa sổ Hann, chồng 50%) lấy ngẫu nhiên trong đoạn sạch"""
        n = int(dai * SR); w = int(0.3 * SR); hop = w // 2; out = np.zeros(n + w); win = np.hanning(w + 1)[:-1]
        for i in range(0, n, hop):
            k = RNG.integers(0, len(seg) - w); out[i:i + w] += seg[k:k + w] * win
        out = loc(out[:n], lo=50, hi=2200); return out / (np.sqrt(np.mean(out ** 2)) + 1e-9)
    rms = lambda v: v / (np.sqrt(np.mean(v ** 2)) + 1e-9)
    fb = 88 / 6   # 88 nhịp đúng trong 6 s → vòng lặp không lệch nhịp cánh (UH-34: 4 cánh × 220 vòng/phút ≈ 14,7 nhịp/s)
    def truc(dai, dap_them=1.0):
        n = int(dai * SR); tt = np.arange(n) / SR; pha = (tt * fb) % 1.0
        dap = np.exp(-pha * 13) * (1 + 0.12 * np.sin(2 * np.pi * tt / 3))
        slap = loc(RNG.standard_normal(n), lo=180, hi=1400) * dap ** 1.5                        # tiếng "phạch" mút cánh
        thump = loc(RNG.standard_normal(n), hi=120) * (0.5 + dap)                               # gió cánh trầm, nén theo nhịp
        gio = loc(RNG.standard_normal(n), lo=1500, hi=6000)
        return dap_them * rms(slap) + 0.9 * rms(thump) + 0.45 * hat(dai) * (0.75 + 0.25 * dap) + 0.05 * rms(gio)
    tc = vong_lien(truc(6.8), 0.8)                                                              # 6,8 s → nối 0,8 s đuôi vào đầu = 6 s vòng liền
    ghi(tc / (np.sqrt(np.mean(tc ** 2)) + 1e-9) * 10 ** (-14 / 20), o('trucan'))

    # bay ngang gần máy quay 10 s: to dần – đỉnh ở giây 3 – nhỏ dần, hiệu ứng Doppler (cao → trầm khi lướt qua), cánh đập rõ nhất lúc gần
    D = 10.0; src = truc(D + 1.5, 1.4); m = int(D * SR); t2 = np.arange(m) / SR; tcn = 3.0
    toc = 1 + 0.09 * -np.tanh((t2 - tcn) / 0.8); phi = np.cumsum(toc) / SR * SR                # vị trí đọc (mẫu) theo Doppler
    y = np.interp(phi, np.arange(len(src)), src)
    bao = 1 / (1 + ((t2 - tcn) / 1.1) ** 2) ** 0.9; bao = np.maximum(bao, 0) * np.where(t2 < tcn, 1, 1)
    y = y * bao; y = loc(y, hi=5000)
    ghi(chuan(mo(y, 0.05, 2.0), 0.85), o('baygan'))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
