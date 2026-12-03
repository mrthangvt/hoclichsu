# -*- coding: utf-8 -*-
"""Soi nhân vật .nvz bằng three.js (Chrome không màn hình): chụp cận hai bàn tay + súng, nhiều góc, nhiều động tác.
Dùng để kiểm tra tay cầm súng trước khi đưa mẫu vào gói (anh Thắng 04/12/2026: tay phải nắm tay cầm có cò, tay trái đỡ ốp lót).

    python3 soi_nvz.py <mẫu.nvz> <ảnh.jpg> <ra.png> dung:0,di:3,ban:2 [--toan]
--toan: chụp cả người (mặc định chụp nửa trên, máy gần tay).
Cần: pip playwright + google-chrome; bộ máy three ở vietsu/static/khong-gian/engine/2.2.0/vendor/three/."""
import sys, gzip, json, struct, base64, asyncio, pathlib
import numpy as np
GOC = pathlib.Path(__file__).resolve().parents[3] / 'static' / 'khong-gian' / 'engine' / '2.2.0' / 'vendor' / 'three' / 'three.module.min.js'
def doc(p):
    b = gzip.open(p).read(); n = struct.unpack('<I', b[4:8])[0]; H = json.loads(b[8:8 + n]); o = 8 + n; o += (-o) % 4; D = b[o:]
    g = lambda r, dt: np.frombuffer(D[r[0]:r[0] + r[1]], dt)
    idx = g(H['idx'], np.uint32 if H.get('idx32') else np.uint16).astype(np.uint32); uv = g(H['uv'], np.float32)
    def khung(clip, k):
        C = H['clips'][clip]; d = g(C['pos'], np.int16).reshape(C['n'], -1); acc = np.cumsum(d.astype(np.int64), 0); acc = ((acc + 32768) % 65536) - 32768
        return (acc[min(k, C['n'] - 1)] * H['q']).astype(np.float32)
    return H, idx, uv, khung
HTML = """<!DOCTYPE html><html><body style="margin:0;background:#cfd3cc"><canvas id=c width=%d height=%d></canvas><script type=module>
import * as THREE from 'http://soi.local/three.js';
const D = %s, W = %d, H_ = %d, r = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true }); r.setClearColor(0xcfd3cc);
const tex = await new THREE.TextureLoader().loadAsync(D.tex); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = true;
const b64 = (s, T) => new T(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer);
const idx = b64(D.idx, Uint32Array), uv = b64(D.uv, Float32Array), n = D.khung.length, cot = D.goc.length;
for (let i = 0; i < n; i++) for (let j = 0; j < cot; j++) {
  const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xffffff, 0x556655, 1.6)); const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(2, 4, 3); sc.add(dl);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(b64(D.khung[i].p, Float32Array), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
  sc.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide })));
  const a = D.goc[j], cam = new THREE.PerspectiveCamera(D.toan ? 30 : 28, W / H_, 0.01, 50), t = new THREE.Vector3(...D.khung[i].t), R = D.toan ? 4.2 : 1.5;
  cam.position.set(t.x + Math.sin(a) * R, t.y + (D.toan ? 0.3 : 0.25), t.z + Math.cos(a) * R); cam.lookAt(t);
  r.setViewport(j * W, (n - 1 - i) * H_, W, H_); r.setScissor(j * W, (n - 1 - i) * H_, W, H_); r.setScissorTest(true); r.render(sc, cam); }
window.XONG = 1;</script></body></html>"""
async def chup(html, out, w, h):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        async def route(rq):
            u = rq.request.url
            if u.endswith('three.js'): await rq.fulfill(status=200, body=GOC.read_bytes(), headers={'content-type': 'text/javascript'})
            else: await rq.fulfill(status=200, body=html.encode(), headers={'content-type': 'text/html'})
        await pg.route('http://soi.local/**', route); await pg.goto('http://soi.local/'); await pg.wait_for_function('window.XONG', timeout=120000)
        await pg.screenshot(path=out); await b.close()
if __name__ == '__main__':
    nvz, jpg, out, ds = sys.argv[1:5]; toan = '--toan' in sys.argv
    H, idx, uv, khung = doc(nvz); KH = []
    for c in ds.split(','):
        ten, _, k = c.partition(':'); P = khung(ten, int(k or 0)).reshape(-1, 3)
        uvv = uv.reshape(-1, 2); sung = (np.abs(uvv[:, 0] - 264 / 512) < 2e-3) & (uvv[:, 1] < 64 / 576)   # đỉnh súng: dải màu phụ (nuong_nvz.py)
        t = P[sung].mean(0) if sung.any() and not toan else np.array([0, P[:, 1].max() * (0.55 if toan else 0.68), 0])
        KH.append({'p': base64.b64encode(P.astype(np.float32).tobytes()).decode(), 't': [float(x) for x in t], 'ten': c})
    goc = [0.0, 0.9, 1.75, -0.9] if not toan else [0.0, 1.57, -0.8]
    W, Hh = 300, 300 if not toan else 380
    D = {'tex': 'data:image/jpeg;base64,' + base64.b64encode(open(jpg, 'rb').read()).decode(), 'idx': base64.b64encode(idx.astype(np.uint32).tobytes()).decode(),
         'uv': base64.b64encode(uv.astype(np.float32).tobytes()).decode(), 'khung': KH, 'goc': goc, 'toan': toan}
    html = HTML % (W * len(goc), Hh * len(KH), json.dumps(D), W, Hh)
    asyncio.run(chup(html, out, W * len(goc), Hh * len(KH)))
    from PIL import Image, ImageDraw
    im = Image.open(out); d = ImageDraw.Draw(im)
    for i, k in enumerate(KH): d.text((4, i * Hh + 4), k['ten'], fill=(0, 0, 0))
    im.save(out); print('xong', out)
