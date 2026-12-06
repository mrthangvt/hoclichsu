#!/usr/bin/env python3
"""Đo và khớp nhịp bước của mẫu đám đông .nvz với tốc độ dời chỗ của bộ máy — người KHÔNG trượt chân / dính chân.

Bàn chân chạm đất trong động tác tại chỗ trôi ngược ra sau với tốc độ v = (độ trôi mỗi khung) × fps. Trong phim người dời
chỗ với tốc độ TOC (đi 1,0 m/s, chạy 3,3 m/s). v ≠ TOC → chân trượt (v < TOC) hoặc "dính" / giật lùi (v > TOC).
Công cụ này đo v của từng động tác có bước chân, và (với --sua) đổi fps của động tác cho v = TOC.

  python3 khop_nhip_nvz.py <mẫu.nvz> [...]                    # chỉ đo
  python3 khop_nhip_nvz.py --sua <mẫu.nvz> [...]              # đo + ghi fps mới (giữ nguyên lưới)
  python3 khop_nhip_nvz.py --sua --chen <mẫu.nvz> [...]       # + chèn 2 khung giữa mỗi cặp khung (×3), chân trụ không giật / dính
  NHIP="di=1.0,chay=3.3,xung=3.3" python3 khop_nhip_nvz.py …   # đổi bảng tốc độ (mặc định như dưới)

kiem_tra_goi.py gọi do_nvz() cho mọi mẫu trong units/: lệch > 8 % → báo LỖI (VB47 06/12/2026, anh Thắng: lính Pháp dính chân)."""
import gzip, json, struct, sys, os
import numpy as np

NHIP = {'di': 1.0, 'chay': 3.3, 'xung': 3.3, 'dibo': 1.0, 'hanhquan': 1.0}
if os.environ.get('NHIP'): NHIP = {k: float(v) for k, v in (x.split('=') for x in os.environ['NHIP'].split(','))}


def doc(path):
    raw = gzip.decompress(open(path, 'rb').read()); assert raw[:4] == b'NVZ1', path
    n = struct.unpack('<I', raw[4:8])[0]; H = json.loads(raw[8:8 + n].decode()); off = 8 + n; off += (-off) % 4
    return H, raw, off


def khung(H, raw, off, C):
    o, L = C['pos']; D = np.frombuffer(raw[off + o: off + o + L], np.int16).reshape(C['n'], -1, 3)
    P = np.cumsum(D.astype(np.int64), axis=0); P = ((P + 32768) % 65536) - 32768      # cộng dồn có tràn int16
    return P.astype(np.float64) * H['q']


def hai_chan(X):
    """Hai nhóm đỉnh bàn chân (đỉnh từng chạm đất), tách theo tương quan quỹ đạo trước–sau (hai chân ngược pha)."""
    y1 = X[:, :, 1].min(); feet = np.where(X[:, :, 1].min(0) < y1 + 0.03)[0]
    if len(feet) < 6: return None
    Z = X[:, feet, 2] - X[:, feet, 2].mean(0); s_ = Z.std(0); ok = s_ > 1e-4; feet, Z = feet[ok], Z[:, ok]
    if len(feet) < 6: return None
    c = np.corrcoef(Z.T); i0 = int(np.argmax(np.abs(Z).max(0))); a = c[i0] > 0
    return y1, feet[a], feet[~a]


def do_clip(H, raw, off, C):
    """Tốc độ chân trụ trôi ra sau (m mỗi khung): mỗi cặp khung liền nhau, lấy nhóm chân thấp hơn (đang trụ) còn sát đất."""
    X = khung(H, raw, off, C); n = len(X)
    if n < 3: return None
    r = hai_chan(X)
    if not r: return None
    y1, g1, g2 = r; vs = []
    for i in range(n):
        A, B = X[i], X[(i + 1) % n]
        g = min((g1, g2), key=lambda g: A[g, 1].mean())
        if A[g, 1].mean() - y1 < 0.07 and B[g, 1].mean() - y1 < 0.07: vs.append(-float((B[g, 2] - A[g, 2]).mean()))
    if len(vs) < 2: return None
    return float(np.median(vs))


def do_nvz(path):
    H, raw, off = doc(path); out = {}
    for ten, C in H.get('clips', {}).items():
        if ten not in NHIP or C.get('once'): continue
        d = do_clip(H, raw, off, C)
        if d is None or d < 0.002: continue
        out[ten] = {'fps': C['fps'], 'v': round(d * C['fps'], 3), 'can': NHIP[ten], 'fps_dung': round(NHIP[ten] / d, 3)}
    return out


def ghi(path, fpsmoi, chen=1):
    """Ghi fps mới; chen > 1: chèn khung giữa (nội suy đỉnh, pháp tuyến, khung tay) cho các động tác bước — chân trụ đứng yên
    mượt trên đất thay vì giật theo từng khung 1/9 s (bộ máy chọn khung rời, không nội suy)."""
    H, raw, off = doc(path); body = bytearray(raw[off:])
    def them(arr):
        b = np.ascontiguousarray(arr).tobytes(); pad = (-len(b)) % 4; o = len(body); body.extend(b + b'\0' * pad); return [o, len(b)]
    for k, fps in fpsmoi.items():
        C = H['clips'][k]; n = C['n']
        if chen > 1 and not C.get('once') and n >= 3 and C.get('nc', 1) == 1:
            o, L = C['pos']; P = np.cumsum(np.frombuffer(raw[off + o: off + o + L], np.int16).reshape(n, -1, 3).astype(np.int64), axis=0); P = ((P + 32768) % 65536) - 32768
            o, L = C['nor']; N = np.cumsum(np.frombuffer(raw[off + o: off + o + L], np.int8).reshape(n, -1, 2).astype(np.int64), axis=0); N = ((N + 128) % 256) - 128
            P2, N2 = [], []
            for a in range(n):
                b = (a + 1) % n
                for t in range(chen):
                    u = t / chen; P2.append(np.round(P[a] * (1 - u) + P[b] * u)); N2.append(np.round(N[a] * (1 - u) + N[b] * u))
            P2 = np.array(P2, np.int64); N2 = np.array(N2, np.int64)
            C['pos'] = them(np.diff(P2, axis=0, prepend=0).astype(np.int16)); C['nor'] = them(np.diff(N2, axis=0, prepend=0).astype(np.int8))
            o, L = C['mg']; M = np.frombuffer(raw[off + o: off + o + L], np.float32)
            if M.size == n * 9:
                M = M.reshape(n, 9); C['mg'] = them(np.array([M[a] * (1 - t / chen) + M[(a + 1) % n] * (t / chen) for a in range(n) for t in range(chen)], np.float32))
            if C.get('mt'):
                o, L = C['mt']; M = np.frombuffer(raw[off + o: off + o + L], np.float32)
                if M.size == n * 9: M = M.reshape(n, 9); C['mt'] = them(np.array([M[a] * (1 - t / chen) + M[(a + 1) % n] * (t / chen) for a in range(n) for t in range(chen)], np.float32))
            C['n'] = n * chen; C['nc'] = chen; fps = fps * chen
        C['fps'] = round(fps, 3)
    nb = bytearray()                                                                  # gom lại: bỏ dữ liệu khung cũ không còn ai trỏ tới
    def chep(r):
        o, L = r; d = bytes(body[o:o + L]); pad = (-len(d)) % 4; o2 = len(nb); nb.extend(d + b'\0' * pad); return [o2, L]
    for f in ('idx', 'uv'):
        if isinstance(H.get(f), list): H[f] = chep(H[f])
    for C in H['clips'].values():
        for f in ('pos', 'nor', 'mg', 'mt'):
            if isinstance(C.get(f), list) and len(C[f]) == 2: C[f] = chep(C[f])
    hj = json.dumps(H, ensure_ascii=False, separators=(',', ':')).encode(); hj += b' ' * ((-(8 + len(hj))) % 4)
    open(path, 'wb').write(gzip.compress(b'NVZ1' + struct.pack('<I', len(hj)) + hj + bytes(nb), 9))


if __name__ == '__main__':
    a = sys.argv[1:]; sua = '--sua' in a; chen = 3 if '--chen' in a else 1; a = [x for x in a if x not in ('--sua', '--chen')]
    for p in a:
        r = do_nvz(p); fx = {}
        for ten, v in r.items():
            lech = v['v'] / v['can'] - 1
            print(f"{os.path.basename(p)} {ten}: fps {v['fps']} → chân trôi {v['v']} m/s, cần {v['can']} ({lech:+.0%}){'' if abs(lech) <= 0.08 else '  ← SAI, fps đúng ' + str(v['fps_dung'])}")
            if abs(lech) > 0.02: fx[ten] = v['fps_dung']
        if sua and chen > 1: fx = {ten: v['fps_dung'] for ten, v in r.items()}        # chèn khung cho mọi động tác bước (kể cả đã đúng nhịp)
        if sua and fx: ghi(p, fx, chen); print('  đã ghi fps', fx, '(chèn ×%d khung)' % chen if chen > 1 else '')
