#!/usr/bin/env python3
"""Học Lịch Sử V6.9 — xuất NỘI DUNG từng đường dẫn (hồ sơ nhân vật, triều đại, sự kiện, bài SGK, mốc Hồ Chí Minh,
không gian lịch sử) ra JSON để tools/build_seo.py dựng trang tĩnh cho công cụ tìm kiếm và trợ lý AI.

    python3 vietsu/tools/xuat_noi_dung.py <thư mục site> <tệp ra .json> [--cms https://hoclichsu.com]

<thư mục site>: thư mục có index.html (bản V5.9) và static/ — như _site/ trong pages.yml.
Công cụ mở trang trong Chrome ẩn, đi lần lượt mọi đường dẫn bằng HLS_DUONG_DAN.dinhTuyen() — đúng như người dùng bấm —
rồi đọc nội dung cửa sổ hồ sơ (#modalbody): tiêu đề, đoạn văn, danh sách, bảng, ghi chú nguồn, liên kết liên quan.
Như vậy trang tĩnh luôn khớp với nội dung người dùng thấy, kể cả bài chuyên đề v66 và (với --cms) nội dung sửa trong /admin.
Cần Playwright (pip install playwright). Dùng Chrome có sẵn (/usr/bin/google-chrome) nếu có.
"""
import asyncio, functools, http.server, json, os, pathlib, sys, threading, time, urllib.request

JS_DOC = r"""
(() => {
 const ov = document.getElementById('overlay'), body = document.getElementById('modalbody');
 if (!ov || !ov.classList.contains('show') || !body) return null;
 const B = HLS_DUONG_DAN.bang();
 const duongTheoMa = (ma) => B.theoMa[ma] || null;
 const BO_KHOI = '.actions,.modal-tools,.v35-costume-gallery,.v21-crosswalk,script,style,button,input,select,textarea,'
   + '[class*="quiz"],[class*="trac-nghiem"],.v31-share-row,.hls-nut-sua,.v34-person-image,.v24-tabs,[role="tablist"],'
   + '.dynasty-cover,svg,canvas,iframe,video,audio,.vs-space3d,.v42-scene-btn';
 const CAU_THUA = [/^Chân dung đại diện là minh họa/, /^Nhấn vào các thuật ngữ/, /^Biểu tượng hiện vật mang tính trang trí/,
   /^Hồ sơ do Ban biên tập Học Lịch Sử biên soạn/, /^Một số nhân vật dùng hình minh họa/, /^↗ Xem hồ sơ độc lập/,
   /^Ảnh minh họa/, /^Minh họa AI/];
 const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();
 // Đổi nút mở hồ sơ (onclick="openItem('…')") thành liên kết thật.
 const goc = body.cloneNode(true);
 goc.querySelectorAll('[onclick]').forEach((e) => {
   const m = /(?:openItem|v22OpenLesson|v21OpenLesson)\(\s*['"]([^'"]+)['"]/.exec(e.getAttribute('onclick') || '');
   let d = null;
   if (m) d = duongTheoMa(m[1]) || duongTheoMa('bai:' + m[1]);
   if (d) { const a = document.createElement('a'); a.setAttribute('href', '/' + d); a.textContent = norm(e.textContent); e.replaceWith(a); }
 });
 goc.querySelectorAll('a[data-ma]').forEach((a) => { const d = duongTheoMa(a.dataset.ma); if (d) a.setAttribute('href', '/' + d); });
 goc.querySelectorAll(BO_KHOI).forEach((e) => e.remove());
 const daCo = new Set(), khoi = [], lienQuan = new Set();
 let tong = 0;
 const sach = (el) => {   // giữ thẻ nội dòng an toàn
   const c = el.cloneNode(true);
   c.querySelectorAll('*').forEach((x) => {
     const t = x.tagName.toLowerCase();
     if (!['a', 'strong', 'b', 'em', 'i', 'sup', 'sub', 'br', 'span', 'abbr', 'small', 'mark', 'cite', 'q', 'code'].includes(t)) { x.replaceWith(...x.childNodes); return; }
     const href = t === 'a' ? x.getAttribute('href') : null;
     [...x.attributes].forEach((at) => x.removeAttribute(at.name));
     if (t === 'a') {
       if (href && /^(\/[a-z0-9-]+\/|https:\/\/)/.test(href)) { x.setAttribute('href', href); if (href.startsWith('/')) lienQuan.add(href.slice(1)); }
       else x.replaceWith(...x.childNodes);
     }
     if (t === 'span') x.replaceWith(...x.childNodes);
   });
   return c.innerHTML.replace(/\s+/g, ' ').trim();
 };
 const thuaHoacTrung = (txt) => {
   if (!txt) return true;
   if (CAU_THUA.some((r) => r.test(txt))) return true;
   const k = txt.toLowerCase();
   if (daCo.has(k)) return true;
   for (const x of daCo) if (x.length > 60 && x.includes(k) && k.length > 40) return true;
   daCo.add(k); return false;
 };
 const di = (el) => {
   for (const n of el.children) {
     const t = n.tagName.toLowerCase();
     if (/^h[1-6]$/.test(t)) { const x = norm(n.textContent); if (x && x.length < 160) khoi.push({ k: 'h', c: x, lv: +t[1] }); continue; }
     if (t === 'p' || t === 'blockquote' || t === 'dd') {
       const x = norm(n.textContent); if (thuaHoacTrung(x)) continue;
       tong += x.length; khoi.push({ k: t === 'blockquote' ? 'q' : 'p', c: sach(n) }); continue;
     }
     if (t === 'dt') { const x = norm(n.textContent); if (x) khoi.push({ k: 'dt', c: x }); continue; }
     if (t === 'ul' || t === 'ol') {
       if (n.closest('.hls-gc-ds')) {   // ghi chú nguồn cuối bài
         const ds = [...n.children].map((li) => norm(li.textContent.replace(/↩\s*$/, ''))).filter(Boolean);
         if (ds.length) khoi.push({ k: 'gc', c: ds });
         continue;
       }
       const ds = [...n.children].filter((li) => li.tagName === 'LI').map((li) => ({ t: norm(li.textContent), h: sach(li) }))
         .filter((x) => x.t && !thuaHoacTrung(x.t));
       if (ds.length) { tong += ds.reduce((a, x) => a + x.t.length, 0); khoi.push({ k: t, c: ds.map((x) => x.h) }); }
       continue;
     }
     if (t === 'table') {
       const hang = [...n.querySelectorAll('tr')].map((tr) => [...tr.children].map((td) => ({ th: td.tagName === 'TH', c: sach(td) })));
       const x = norm(n.textContent); if (!hang.length || thuaHoacTrung(x)) continue;
       tong += x.length; khoi.push({ k: 'table', c: hang }); continue;
     }
     if (t === 'figure' || t === 'img') {
       const img = t === 'img' ? n : n.querySelector('img');
       const src = img && img.getAttribute('src') || '';
       if (src && !/^data:/.test(src)) khoi.push({ k: 'img', src: src.replace(/^\.?\//, ''), alt: img.getAttribute('alt') || '', cap: norm((n.querySelector('figcaption') || {}).textContent || '') });
       continue;
     }
     if (n.children.length) di(n);
     else { const x = norm(n.textContent); if (x.length > 80 && !thuaHoacTrung(x)) { tong += x.length; khoi.push({ k: 'p', c: sach(n) }); } }
   }
 };
 di(goc);
 const tieuDe = document.getElementById('modtitle');
 const ten = tieuDe ? norm((tieuDe.querySelector('.v31-modal-name') || tieuDe).textContent) : '';
 const han = tieuDe && tieuDe.querySelector('.v31-modal-han') ? norm(tieuDe.querySelector('.v31-modal-han').textContent) : '';
 const anhEl = body.querySelector('img.v34-person-image');
 const anh = anhEl && !/^data:/.test(anhEl.getAttribute('src') || '') ? anhEl.getAttribute('src') : '';
 return { nhan: norm((document.getElementById('modtype') || {}).textContent), ten, han,
          phu: norm((document.getElementById('moddesc') || {}).textContent), anh, khoi, so_chu: tong, lien_quan: [...lienQuan] };
})()
"""

THEM = r"""
(ma) => {
 try {
  if (typeof persons !== 'undefined' && persons[ma]) { const p = persons[ma];
    return { loai_goc: 'nhan-vat', nien_dai: p.period || '', vai_tro: p.role || '', phan_loai: p.classification || '',
             nuoc: p.country || '', nguon: [p.sourceBook, p.sourcePage].filter(Boolean).join(', ') }; }
  if (typeof details !== 'undefined' && details[ma]) { const d = details[ma]; return { loai_goc: 'trieu-dai', nien_dai: d.period || '' }; }
 } catch (e) {}
 return {};
}
"""


def may_chu(thu_muc):
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(thu_muc)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


async def chay(thu_muc, ra, cms):
    from playwright.async_api import async_playwright
    ban_va = None
    if cms:
        try:
            rq = urllib.request.Request(cms.rstrip("/") + "/api/v6/noi-dung", headers={"User-Agent": "Mozilla/5.0 (compatible; HocLichSu-build/1.0; +https://hoclichsu.com/gioi-thieu/)"})   # tường lửa chặn UA mặc định của Python
            with urllib.request.urlopen(rq, timeout=20) as r:
                ban_va = r.read()
            print("Đã lấy nội dung CMS:", len(ban_va), "byte")
        except Exception as e:
            print("Không lấy được nội dung CMS, dùng dữ liệu gốc:", e)
    s = may_chu(thu_muc)
    goc = f"http://127.0.0.1:{s.server_port}/"
    async with async_playwright() as p:
        kw = {"args": ["--no-sandbox"]}
        if os.path.exists("/usr/bin/google-chrome"):
            kw["executable_path"] = "/usr/bin/google-chrome"
        b = await p.chromium.launch(**kw)
        ctx = await b.new_context(viewport={"width": 1440, "height": 900})
        await ctx.add_init_script("try{localStorage.setItem('hls_dong_y','khong')}catch(e){}")
        async def chan(route):
            u = route.request.url
            if u.startswith(goc):
                if "/api/v6/noi-dung" in u and ban_va:
                    return await route.fulfill(status=200, content_type="application/json", body=ban_va)
                if "/api/" in u:
                    return await route.fulfill(status=404, body="")
                return await route.continue_()
            return await route.abort()      # không gọi ra ngoài (font, bản đồ, đo lường)
        await ctx.route("**/*", chan)
        pg = await ctx.new_page()
        await pg.goto(goc, wait_until="load")
        await pg.wait_for_function("window.HLS_DUONG_DAN && window.HLS_DUONG_DAN.bang", timeout=60000)
        await pg.wait_for_timeout(2500)
        ds = await pg.evaluate("HLS_DUONG_DAN.tatCa()")
        ma = await pg.evaluate("Object.fromEntries(Object.entries(HLS_DUONG_DAN.bang().theoDuong).map(([d,m])=>[d,m.ma]))")
        kq, t0 = {}, time.time()
        for i, muc in enumerate(ds):
            duong = muc["duong"]
            ban = {k: muc.get(k, "") for k in ("ten", "phu", "mo_ta", "loai", "nhan", "anh")}
            ban["the"] = dict(ban)      # trường gốc của HLS_DUONG_DAN.tatCa() (dùng cho ảnh chia sẻ, mô tả)
            if muc["loai"] in ("muc", "lop"):
                kq[duong] = ban
                continue
            await pg.evaluate(f"HLS_DUONG_DAN.dinhTuyen({json.dumps(duong)})")
            noi, truoc, on = None, -1, 0
            for _ in range(40):          # đợi nội dung ổn định (bài chuyên đề tải sau)
                await pg.wait_for_timeout(150)
                noi = await pg.evaluate(JS_DOC)
                n = noi["so_chu"] if noi else -1
                on = on + 1 if n == truoc and n > 0 else 0
                truoc = n
                if on >= 3:
                    break
            if noi:
                ban.update(noi)
                ban["ma"] = ma.get(duong, "")
                ban.update(await pg.evaluate(THEM, ban["ma"]))
            kq[duong] = ban
            await pg.evaluate("typeof closeModal==='function'&&document.getElementById('overlay').classList.contains('show')&&closeModal()")
            if i % 50 == 0:
                print(f"  {i}/{len(ds)} {duong} · {noi and noi['so_chu']} chữ · {time.time()-t0:.0f}s", flush=True)
        await b.close()
    s.shutdown()
    pathlib.Path(ra).write_text(json.dumps({"tao_luc": time.strftime("%Y-%m-%d"), "muc": kq}, ensure_ascii=False), encoding="utf-8")
    thieu = [d for d, v in kq.items() if v.get("loai") not in ("muc", "lop") and not v.get("khoi")]
    print(f"{ra}: {len(kq)} đường dẫn, {len(thieu)} mục không đọc được nội dung")
    return kq


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    cms = sys.argv[sys.argv.index("--cms") + 1] if "--cms" in sys.argv else None
    if cms in a: a.remove(cms)
    asyncio.run(chay(pathlib.Path(a[0]), a[1], cms))
