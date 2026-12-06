"""Chụp sa bàn (gói theo biến GOI, mặc định Việt Bắc 1947) tại các mốc t (giây phim) — đọc tệp thẳng từ đĩa qua page.route (không cần máy chủ).
python3 chup.py <thư mục ra> t1 t2 ... [--cao] [--js "<mã>"] [--may "<mã JS trả [[x,y,z],[x,y,z],fov]>"] — --may: đặt máy quay soi (đám đông đặt theo máy soi)"""
import asyncio, sys, os, mimetypes
from pathlib import Path
from playwright.async_api import async_playwright
GOC = Path(__file__).resolve().parents[3] / 'static'
RA = sys.argv[1]; args = sys.argv[2:]; JS = ''
if '--js' in args: i = args.index('--js'); JS = args[i + 1]; args = args[:i] + args[i + 2:]
MAY = ''
if '--may' in args: i = args.index('--may'); MAY = args[i + 1]; args = args[:i] + args[i + 2:]
TS = [a for a in args if not a.startswith('--')]; CAO = '--cao' in args
os.makedirs(RA, exist_ok=True)
mimetypes.add_type('text/javascript', '.js'); mimetypes.add_type('application/wasm', '.wasm'); mimetypes.add_type('image/webp', '.webp')
async def route(r):
    u = r.request.url.split('://', 1)[1].split('/', 1)[1].split('?')[0].split('#')[0]
    f = GOC / u
    if f.is_file(): await r.fulfill(status=200, body=f.read_bytes(), headers={'content-type': mimetypes.guess_type(str(f))[0] or 'application/octet-stream', 'access-control-allow-origin': '*'})
    else: await r.fulfill(status=404, body=b'')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        ctx = await b.new_context(viewport={'width': 800, 'height': 450}); await ctx.route('http://sb.local/**', route)
        pg = await ctx.new_page(); log = []
        pg.on('console', lambda m: log.append(f'[{m.type}] {m.text}') if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: log.append(f'[pageerror] {e}'))
        pg.on('response', lambda r: log.append(f'[{r.status}] {r.url}') if r.status >= 400 else None)
        await pg.goto('http://sb.local/khong-gian/engine/2.2.0/sa-ban.html?goi=' + os.environ.get('GOI', 'chien-dich-viet-bac-1947') + '' + ('&chatluong=cao' if CAO else '') + '#still')
        try: await pg.wait_for_function('window.__sa !== undefined', timeout=500000)
        except Exception as e: log.append('TIMEOUT'); print((await pg.evaluate("document.body.innerText"))[:800])
        await pg.wait_for_timeout(15000)
        try: await pg.evaluate("window.__sa.setPlaying(false)")
        except Exception as e: log.append('ERR ' + str(e)[:200])
        if os.environ.get('AN'):
            await pg.evaluate("document.querySelectorAll('body *').forEach(e => { if (e.tagName !== 'CANVAS' && !e.querySelector('canvas')) e.style.visibility = 'hidden'; })")
        for t in TS:
            t = float(t)
            try:
                await pg.evaluate(f"(() => {{ const s = window.__sa; s.seek({t - 0.6}); s.buoc(0.3); s.buoc(0.3); }})()")
                await pg.wait_for_timeout(300); await pg.evaluate("(() => { window.__sa.buoc(0.02); })()"); await pg.wait_for_timeout(200)
                if MAY: await pg.evaluate("(() => { const S = window.__sa, B = window.__bg50, V = (a) => new S.THREE.Vector3(...a); const dat = () => { const [p, l, f] = (" + MAY + "); S.camera.position.copy(V(p)); S.camera.lookAt(V(l)); if (f) { S.camera.fov = f; S.camera.updateProjectionMatrix(); } }; dat(); S.tinh(); dat(); S.ve(); })()")
            except Exception as e: log.append('ERR ' + str(e)[:300])
            try: await pg.screenshot(path=f'{RA}/t{t:07.1f}.jpg', quality=78, type='jpeg', timeout=180000)
            except Exception as e: log.append('SHOT ' + str(e)[:120])
        if JS:
            try: print('JS:', await pg.evaluate(JS))
            except Exception as e: print('JSERR', str(e)[:400])
        await b.close()
    print('\n'.join(log[-40:]))
asyncio.run(main())
