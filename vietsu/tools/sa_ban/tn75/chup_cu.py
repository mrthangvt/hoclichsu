"""Chụp tờ liên ảnh các cú máy của một tầng (soát dàn cảnh trước khi gửi): mỗi cú chụp ở phần u (mặc định 0,5) thời lượng cú.
python3 chup_cu.py <gói> <tầng> <thư mục ra> [u=0.5] [lọc id, vd C06]
Cần http.server 8765 trong vietsu/static, playwright + google-chrome (SwiftShader)."""
import asyncio, json, sys, os
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
GOI, TANG, RA = sys.argv[1:4]; U = float(sys.argv[4]) if len(sys.argv) > 4 else 0.5; LOC = sys.argv[5] if len(sys.argv) > 5 else ''
os.makedirs(RA, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': 960, 'height': 540}); log = []
        pg.on('console', lambda m: log.append(f'[{m.type}] {m.text}') if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: log.append(f'[pageerror] {e}'))
        await pg.goto(f'http://127.0.0.1:8765/khong-gian/engine/2.2.0/sa-ban.html?goi={GOI}&tang={TANG}#still')
        await pg.wait_for_function('window.__sa !== undefined', timeout=300000); await pg.wait_for_timeout(35000)
        
        sh = await pg.evaluate(f"""(async () => {{ const st = await (await fetch('/khong-gian/packs/{GOI}/story.json')).json(); return st.scenes.filter((c) => (c.tang || 'chien-dich') === '{TANG}').flatMap((c) => c.shots.map((s) => [s.id, s.t0, s.t1, s.size, s.desc])); }})()""")
        import re; sh = [s for s in sh if re.search(LOC, s[0])]
        s = pg; await pg.evaluate("window.__sa.setPlaying(false)")
        for id_, t0, t1, size, desc in sh:
            t = t0 + (t1 - t0) * U
            await pg.evaluate(f"(() => {{ const s = window.__sa; s.seek({t - 0.6}); s.buoc(0.3); s.buoc(0.3); }})()")
            await pg.wait_for_timeout(150)
            await pg.screenshot(path=f'{RA}/{id_}.jpg', quality=70, type='jpeg')
        await b.close()
    print('\n'.join(log[-30:]))
    # tờ liên ảnh
    W, Hh, cot = 480, 270, 4; hang = (len(sh) + cot - 1) // cot
    tờ = Image.new('RGB', (W * cot, (Hh + 22) * hang), (20, 20, 20)); d = ImageDraw.Draw(tờ)
    for i, (id_, t0, t1, size, desc) in enumerate(sh):
        im = Image.open(f'{RA}/{id_}.jpg').resize((W, Hh)); x, y = (i % cot) * W, (i // cot) * (Hh + 22); tờ.paste(im, (x, y + 22))
        d.text((x + 4, y + 4), f'{id_} {size} · {desc[:60]}', fill=(255, 230, 160))
    tờ.save(f'{RA}/_to.jpg', quality=80); print('xong', len(sh))
asyncio.run(main())
