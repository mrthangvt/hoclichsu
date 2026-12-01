#!/usr/bin/env python3
"""Dựng ảnh đại diện cho danh mục Bảo tàng Quân sự (thẻ khí tài trên trang chính).

Mỗi hiện vật ra 2 tệp trong khong-gian/bao-tang-quan-su/img/xoay/:
  <ma>.webp       ảnh tĩnh (khung đầu, góc 3/4) — tải ngay khi mở danh mục
  <ma>-360.webp   dải N khung xoay 360° — chỉ tải khi rê chuột / thẻ hiện trên màn hình
Cách chạy (cần playwright + chromium, Pillow):
  python3 vietsu/tools/sa_ban/bao_tang_quan_su/anh_xoay/chup_anh_xoay.py            # tất cả
  python3 .../chup_anh_xoay.py a4c uh1b                                              # vài mã
"""
import base64, io, json, sys, threading, functools, http.server
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

GOC = Path(__file__).resolve().parents[4]           # .../vietsu
BT = GOC / 'static/khong-gian/bao-tang-quan-su'
RA = BT / 'img/xoay'
N, W, H = 24, 400, 224

def phuc_vu():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(GOC))
    h.log_message = lambda *a: None
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s

def main():
    ds = json.loads((BT / 'data/hien-vat.json').read_text())['hien_vat']
    chon = set(sys.argv[1:])
    if chon: ds = [h for h in ds if h['ma'] in chon]
    RA.mkdir(parents=True, exist_ok=True)
    s = phuc_vu(); cong = s.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = b.new_page(viewport={'width': W, 'height': H})
        pg.goto(f'http://127.0.0.1:{cong}/tools/sa_ban/bao_tang_quan_su/anh_xoay/xoay.html')
        pg.wait_for_function('window.SAN_SANG === true')
        for h in ds:
            anh = pg.evaluate('(o) => window.chup(o)', {'ma': h['ma'], 'buom': h.get('buom'), 'n': N, 'w': W, 'h': H})
            khung = [Image.open(io.BytesIO(base64.b64decode(a.split(',', 1)[1]))).convert('RGBA') for a in anh]
            dai = Image.new('RGBA', (W * N, H))
            for i, k in enumerate(khung): dai.paste(k, (i * W, 0))
            khung[0].save(RA / f"{h['ma']}.webp", 'WEBP', quality=80, method=6)
            dai.save(RA / f"{h['ma']}-360.webp", 'WEBP', quality=68, method=6)
            print(h['ma'], (RA / f"{h['ma']}.webp").stat().st_size // 1024, 'KB +', (RA / f"{h['ma']}-360.webp").stat().st_size // 1024, 'KB')
        b.close()
    s.shutdown()

if __name__ == '__main__':
    main()
