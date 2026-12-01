"""Chụp ảnh soát từng cú máy (một ảnh ở phần u của mỗi cú) cho một tầng — dùng khi dựng sa bàn Miền Bắc 1965–1968.
Cần: python3 -m http.server 8765 trong vietsu/static; playwright + google-chrome (SwiftShader).

python3 chup_cu_may.py <gói> <tầng> <thư mục ảnh> [u=0.5] [lọc mã cú, vd C05]   → <thư mục>/<mã cú>.jpg + bảng ghép <tầng>.jpg"""
import asyncio, json, sys, os
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw

goi, tang, ra = sys.argv[1:4]; U = float(sys.argv[4]) if len(sys.argv) > 4 else 0.5; LOC = sys.argv[5] if len(sys.argv) > 5 else ''
os.makedirs(ra, exist_ok=True)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:300]))
        pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
        await pg.goto(f'http://localhost:8765/khong-gian/engine/2.2.0/sa-ban.html?goi={goi}&tang={tang}')
        await pg.wait_for_function('window.__sa !== undefined', timeout=300000); await pg.wait_for_timeout(1500)
        await pg.evaluate("(() => { const b = document.getElementById('bstart'); if (b) b.click(); window.__sa.setPlaying(false); })()")
        await pg.wait_for_timeout(14000)
        st = json.load(open(f'vietsu/static/khong-gian/packs/{goi}/story.json'))
        shots = [(s['id'], s['t0'] + (s['t1'] - s['t0']) * U, s['size'], s['desc']) for c in st['scenes'] if c['tang'] == tang for s in c['shots'] if s['id'].startswith(LOC)]
        anh = []
        for sid, t, size, desc in shots:
            await pg.evaluate(f"(() => {{ const s = window.__sa; s.seek({t - 0.6}); for (let i = 0; i < 6; i++) s.buoc(0.1); }})()")
            await pg.wait_for_timeout(400); await pg.evaluate("window.__sa.buoc(0.02)")
            f = f'{ra}/{sid}.jpg'; await pg.screenshot(path=f, type='jpeg', quality=80); anh.append((f, sid, f'{t:.1f}s {size} · {desc}'[:90]))
        print('\n'.join(errs[:15]))
        await b.close()
    if anh:
        W, Hh = 480, 270; cot = 3; hang = (len(anh) + cot - 1) // cot; bang = Image.new('RGB', (W * cot, (Hh + 18) * hang), (20, 20, 20)); d = ImageDraw.Draw(bang)
        for i, (f, sid, chu) in enumerate(anh):
            x, y = (i % cot) * W, (i // cot) * (Hh + 18); bang.paste(Image.open(f).resize((W, Hh)), (x, y + 18)); d.text((x + 4, y + 3), f'{sid} {chu}', fill=(255, 230, 150))
        bang.save(f'{ra}/{tang}{LOC}.jpg', quality=82); print('bảng', f'{ra}/{tang}{LOC}.jpg', len(anh))
asyncio.run(main())
