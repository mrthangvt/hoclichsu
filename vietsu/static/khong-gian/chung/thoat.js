/* Học Lịch Sử — nút "⏻ Thoát" dùng chung cho mọi sa bàn và Bảo tàng Quân sự (01/12/2026, yêu cầu anh Thắng).
   Bấm Thoát → hộp hai lựa chọn: về trang Không gian lịch sử, hoặc về Trang chủ Học Lịch Sử.

   Cách gắn (một dòng, đặt cuối <body> hoặc trong <head>):
     <script src="<đường tới>/khong-gian/chung/thoat.js" defer></script>
   Tuỳ chọn trên thẻ script:
     data-cho="<bộ chọn CSS>"   chỗ đặt nút khi đang xem (mặc định: cuối thẻ tên .card.title, hoặc đầu .nut-hang của Bảo tàng)
     data-an="<bộ chọn CSS>"    các nút về trang cũ cần ẩn (mặc định: #back, #veTrang, #veTrangChu, #btTrangChu, #btLui)
     data-nut="<bộ chọn CSS>"   trang đã có sẵn nút Thoát riêng (Bảo tàng: #nutThoat) → dùng nút đó mở hộp, không thêm nút
   Sự kiện trên window: 'hls-thoat-mo' khi hộp mở (trang tạm dừng tiếng, hình), 'hls-thoat-dong' khi bấm "Ở lại".
   Khi chưa có chỗ đặt (màn tải, màn chọn nhân vật) nút nổi ở góc trên bên trái.
   Mã sa bàn gọi được: window.HLS_THOAT.mo() mở hộp, window.HLS_THOAT.di('khong-gian'|'trang-chu') đi thẳng.

   Địa chỉ: gốc website = phần đường dẫn trước "/khong-gian/" (hoclichsu.com/, GitHub Pages /hoclichsu/, máy anh :8000/).
   Không gian lịch sử mở bằng /khong-gian-lich-su/ (trang dựng sẵn; v59-duong-dan.js mở đúng mục).
   Nếu sa bàn nằm trong khung trên trang chủ (Bảo tàng, v65.js) thì gọi window.HLS_DONG_KHUNG(dich) của trang ngoài: đóng khung,
   mở đúng mục, không tải lại trang. Khung khác (bản chuyển tầng 2.2) thì đổi địa chỉ trang ngoài cùng cùng nguồn. */
(function () {
  'use strict';
  if (window.HLS_THOAT) return;
  const tag = document.currentScript;
  const CHO = (tag && tag.dataset.cho) || '.card.title, .nut-hang';
  const NUT_SAN = tag && tag.dataset.nut;
  const AN = (tag && tag.dataset.an) || '#back, #veTrang, #veTrangChu, #btTrangChu, #btLui';

  const goc = (() => {
    const p = location.pathname, i = p.indexOf('/khong-gian/');
    if (/^https?:$/.test(location.protocol) && i >= 0) return location.origin + p.slice(0, i) + '/';
    return 'https://hoclichsu.com/';   // bản Artifact / mở tệp trực tiếp
  })();
  // V7.5: dùng đường dẫn thật (trang dựng sẵn của mục) thay ?p= — đầu trang giấu trang chủ tới khi vào đúng mục, không nháy.
  const DICH = { 'khong-gian': goc + 'khong-gian-lich-su/', 'trang-chu': goc };

  const css = `
.hls-thoat{font:700 12.5px/1 "Be Vietnam Pro",system-ui,sans-serif;letter-spacing:.02em;color:#f6ecd6;background:rgba(150,44,30,.88);
 border:1px solid rgba(255,190,160,.55);border-radius:999px;padding:6px 12px 6px 10px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;
 box-shadow:0 2px 10px rgba(0,0,0,.35);white-space:nowrap;vertical-align:middle;pointer-events:auto;-webkit-tap-highlight-color:transparent}
.hls-thoat:hover,.hls-thoat:focus-visible{background:rgba(178,52,34,.96);outline:none;border-color:#ffd8c4}
.hls-thoat i{font-style:normal;font-size:13px;line-height:1}
.hls-thoat.noi{position:fixed;top:calc(12px + env(safe-area-inset-top,0px));left:calc(12px + env(safe-area-inset-left,0px));z-index:2147483000}
.hls-thoat.trong{margin-left:6px}
.nut-hang .hls-thoat.trong{margin-left:0}
#hlsThoatHop{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;background:rgba(10,8,6,.62);
 backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);font-family:"Be Vietnam Pro",system-ui,sans-serif;padding:16px}
#hlsThoatHop[hidden]{display:none}
#hlsThoatHop .hls-hop{width:min(380px,100%);background:#1d1711;color:#f3e9d4;border:1px solid rgba(226,184,102,.45);border-radius:18px;
 padding:20px 18px 14px;box-shadow:0 18px 50px rgba(0,0,0,.55);text-align:center}
#hlsThoatHop .hls-mat{font-size:10.5px;letter-spacing:.18em;text-transform:uppercase;color:#e2b866;font-weight:700}
#hlsThoatHop h2{margin:6px 0 4px;font-size:20px;line-height:1.25}
#hlsThoatHop p{margin:0 0 14px;font-size:13px;color:#cbbd9f;line-height:1.5}
#hlsThoatHop .hls-chon{display:grid!important;grid-template-columns:1fr!important;gap:8px;margin:0}
#hlsThoatHop .hls-chon button{font:700 14.5px/1.2 inherit;font-family:inherit;display:flex!important;flex-direction:row!important;width:100%;box-sizing:border-box;align-items:center;gap:10px;text-align:left;
 padding:12px 14px;border-radius:12px;cursor:pointer;border:1px solid rgba(226,184,102,.4);background:rgba(255,255,255,.04);color:#f3e9d4}
#hlsThoatHop .hls-chon button small{display:block;font-weight:500;font-size:12px;color:#bfb196;margin-top:3px}
#hlsThoatHop .hls-chon button b{display:block}
#hlsThoatHop .hls-chon button .hls-ic{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font-size:18px;background:rgba(226,184,102,.14)}
#hlsThoatHop .hls-chon button.hls-chinh{background:#e2b866;color:#1d1711;border-color:#e2b866}
#hlsThoatHop .hls-chon button.hls-chinh small{color:#4a3a22}
#hlsThoatHop .hls-chon button.hls-chinh .hls-ic{background:rgba(29,23,17,.14)}
#hlsThoatHop .hls-chon button:hover,#hlsThoatHop .hls-chon button:focus-visible{border-color:#f1d08e;outline:none;filter:brightness(1.06)}
#hlsThoatHop .hls-olai{margin-top:10px;font:600 13px inherit;font-family:inherit;color:#cbbd9f;background:none;border:0;cursor:pointer;padding:8px 14px}
#hlsThoatHop .hls-olai:hover{color:#f3e9d4}`;

  let nut = null, hop = null, cuoi = null;

  function di(dich) {
    const url = DICH[dich] || DICH['trang-chu'];
    try { if (window.parent !== window && typeof window.parent.HLS_DONG_KHUNG === 'function' && window.parent.HLS_DONG_KHUNG(dich, window)) return; } catch (_) { /* khác nguồn */ }
    let w = window;
    try { while (w.parent && w.parent !== w && w.parent.location.host === location.host) w = w.parent; } catch (_) { /* khung khác nguồn: đổi trang trong khung */ }
    try { w.location.href = url; } catch (_) { location.href = url; }
  }

  function dungHop() {
    hop = document.createElement('div');
    hop.id = 'hlsThoatHop'; hop.hidden = true;
    hop.setAttribute('role', 'dialog'); hop.setAttribute('aria-modal', 'true'); hop.setAttribute('aria-labelledby', 'hlsThoatTieuDe');
    hop.innerHTML = '<div class="hls-hop"><div class="hls-mat">Học Lịch Sử</div><h2 id="hlsThoatTieuDe">Thoát sa bàn?</h2>'
      + '<p>Chọn nơi muốn quay về.</p><div class="hls-chon">'
      + '<button type="button" class="hls-chinh" data-di="khong-gian"><span class="hls-ic" aria-hidden="true">🗺</span><span><b>Không gian lịch sử</b><small>Bản đồ các sa bàn, di tích 3D</small></span></button>'
      + '<button type="button" data-di="trang-chu"><span class="hls-ic" aria-hidden="true">⌂</span><span><b>Trang chủ</b><small>Dòng thời gian Học Lịch Sử</small></span></button>'
      + '</div><button type="button" class="hls-olai">Ở lại xem tiếp</button></div>';
    if (/bao-tang-quan-su/.test(location.pathname)) hop.querySelector('h2').textContent = 'Rời bảo tàng?';
    hop.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (e.target === hop || (b && b.classList.contains('hls-olai'))) return dong();
      if (b && b.dataset.di) di(b.dataset.di);
    });
    // phím trong hộp không lọt xuống sa bàn (W A S D, Space, mũi tên)
    for (const ev of ['keydown', 'keyup', 'keypress']) hop.addEventListener(ev, e => { e.stopPropagation(); if (ev === 'keydown' && e.key === 'Escape') dong(); });
    document.body.appendChild(hop);
  }
  function mo() {
    if (!hop) dungHop();
    cuoi = document.activeElement;
    hop.hidden = false;
    try { document.exitPointerLock && document.pointerLockElement && document.exitPointerLock(); } catch (_) {}
    hop.querySelector('.hls-chinh').focus();
    try { window.dispatchEvent(new CustomEvent('hls-thoat-mo')); } catch (_) {}
  }
  function dong() { if (!hop || hop.hidden) return; hop.hidden = true; try { cuoi && cuoi.focus && cuoi.focus(); } catch (_) {}
    try { window.dispatchEvent(new CustomEvent('hls-thoat-dong')); } catch (_) {} }

  function anCu() { try { document.querySelectorAll(AN).forEach(el => { el.hidden = true; el.style.display = 'none'; }); } catch (_) {} }
  // chỗ đặt phải đang thấy được, không bị màn tải / màn chọn nhân vật che
  function hien(el) {
    if (!el || !el.getClientRects().length || getComputedStyle(el).visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight) return false;
    const x = Math.min(innerWidth - 1, Math.max(0, r.left + Math.min(r.width / 2, 40))), y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
    const tren = document.elementFromPoint(x, y);
    return !!tren && (el.contains(tren) || (hop && hop.contains(tren)));
  }
  function datCho() {
    anCu();
    let cho = null;
    try { for (const el of document.querySelectorAll(CHO)) if (hien(el)) { cho = el; break; } } catch (_) {}
    if (cho) {
      // đầu hàng nút (Bảo tàng) hoặc cuối thẻ tên, cạnh nhãn "Tái dựng mô phỏng"
      if (cho.classList.contains('nut-hang')) { if (cho.firstChild !== nut) cho.insertBefore(nut, cho.firstChild); }
      else if (cho.lastElementChild !== nut) cho.appendChild(nut);
      nut.classList.add('trong'); nut.classList.remove('noi');
    } else {
      if (nut.parentNode !== document.body) document.body.appendChild(nut);
      nut.classList.add('noi'); nut.classList.remove('trong');
    }
  }

  function khoiDong() {
    const st = document.createElement('style'); st.id = 'hlsThoatCss'; st.textContent = css; document.head.appendChild(st);
    const san = NUT_SAN && document.querySelector(NUT_SAN);
    if (san) {   // trang có nút Thoát riêng: chỉ gắn hộp hai lựa chọn vào nút đó
      san.addEventListener('click', (e) => { e.preventDefault(); e.stopImmediatePropagation(); mo(); }, true);
      anCu(); setInterval(anCu, 1500); return;
    }
    nut = document.createElement('button');
    nut.type = 'button'; nut.className = 'hls-thoat noi'; nut.title = 'Thoát sa bàn'; nut.setAttribute('aria-label', 'Thoát sa bàn');
    nut.innerHTML = '<i aria-hidden="true">⏻</i><span>Thoát</span>';
    nut.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); mo(); });
    for (const ev of ['pointerdown', 'mousedown', 'touchstart']) nut.addEventListener(ev, e => e.stopPropagation(), { passive: true });
    document.body.appendChild(nut);
    datCho();
    setInterval(datCho, 800);   // thẻ tên hiện/ẩn theo chế độ (màn tải, phim, khám phá…)
  }

  // V7.0: tiến độ học tập + EXP (xem sa bàn, khí tài Bảo tàng) — cùng thư mục
  try { if (tag && tag.src && !window.HLS_TIEN_DO) { const d = document.createElement('script'); d.async = true; d.src = tag.src.replace(/thoat\.js(\?.*)?$/, 'tien-do.js'); document.head.appendChild(d); } } catch (_) {}
  // V6.8: mã đo lường dùng chung (cùng thư mục) — mọi trang sa bàn đều đã nạp thoat.js nên nạp đo lường tại đây
  try { if (tag && tag.src && !window.HLS_DO_LUONG) { const d = document.createElement('script'); d.async = true; d.src = tag.src.replace(/thoat\.js(\?.*)?$/, 'do-luong.js'); document.head.appendChild(d); } } catch (_) {}
  // 11/12/2026: dấu bản quyền hoclichsu.com (logo góc + chữ mờ trôi chậm) — cùng thư mục, mọi sa bàn đều có
  try { if (tag && tag.src && !window.HLS_DAU_CHIM) { const d = document.createElement('script'); d.async = true; d.src = tag.src.replace(/thoat\.js(\?.*)?$/, 'dau-chim.js'); document.head.appendChild(d); } } catch (_) {}
  window.HLS_THOAT = { mo, dong, di, DICH };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', khoiDong, { once: true }); else khoiDong();
})();
