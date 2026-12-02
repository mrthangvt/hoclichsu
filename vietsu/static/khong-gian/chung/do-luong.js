/* Học Lịch Sử V6.8 — mã đo lường truy cập (Google Analytics 4 + Google Tag Manager) cho mọi trang:
   trang chủ, sa bàn, Bảo tàng, trang bài viết. Mã nhập/đổi trong /admin › Đo lường (vs_do_luong.py), đọc qua /api/v6/do-luong.
   Không gọi được máy chủ (GitHub Pages, mở tệp trực tiếp): chỉ dùng mã mặc định khi đang ở hoclichsu.com.
   Trang nằm trong khung của trang cùng nguồn đã có đo lường (Bảo tàng nhúng trên trang chủ) thì không đếm lần nữa.
   Trang đổi địa chỉ bằng history.pushState (v59-duong-dan.js): GA4 tự ghi lượt xem theo "thay đổi lịch sử trình duyệt"
   (Đo lường nâng cao, bật sẵn trong luồng dữ liệu web).
   V6.9 (01/12/2026): chỉ nạp GA4/GTM khi người xem bấm “Đồng ý” (Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15, hiệu lực
   1/1/2026). Lựa chọn lưu ở localStorage 'hls_dong_y' = 'co' | 'khong'; chân trang có nút “Cài đặt cookie”
   (window.HLS_DONG_Y.mo()) để đổi ý. Hộp hỏi nhỏ ở góc dưới trái, không che nội dung. */
(function () {
  'use strict';
  if (window.HLS_DO_LUONG) return;
  window.HLS_DO_LUONG = { da: false };
  try { if (window.parent !== window && window.parent.HLS_DO_LUONG) return; } catch (_) { /* khung khác nguồn */ }
  if (/^\/(admin|quan-tri)/.test(location.pathname)) return;
  const MAC_DINH = { bat: true, ga4: 'G-ZR9PJ58ZK5', gtm: 'GTM-TBDR4C2G' };
  const goc = (() => { const p = location.pathname, i = p.indexOf('/khong-gian/'); return i >= 0 ? p.slice(0, i) + '/' : (window.HLS_GOC || '/').replace(/\/?$/, '/'); })();
  const laTrangChinh = /(^|\.)hoclichsu\.com$/.test(location.hostname);

  function nap(c) {
    if (!c || !c.bat || window.HLS_DO_LUONG.da) return;
    const ga4 = /^G-[A-Z0-9]{4,16}$/.test(c.ga4 || '') ? c.ga4 : '', gtm = /^GTM-[A-Z0-9]{4,12}$/.test(c.gtm || '') ? c.gtm : '';
    if (!ga4 && !gtm) return;
    window.HLS_DO_LUONG.da = true; window.HLS_DO_LUONG.ga4 = ga4; window.HLS_DO_LUONG.gtm = gtm;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    const s = (src) => { const e = document.createElement('script'); e.async = true; e.src = src; document.head.appendChild(e); };
    if (gtm) { window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' }); s('https://www.googletagmanager.com/gtm.js?id=' + gtm); }
    if (ga4) { window.gtag('js', new Date()); window.gtag('config', ga4); s('https://www.googletagmanager.com/gtag/js?id=' + ga4); }
  }
  /* ---------- Hỏi đồng ý ---------- */
  const KHOA = 'hls_dong_y';
  const doc = () => { try { return localStorage.getItem(KHOA); } catch (_) { return null; } };
  const ghi = (v) => { try { localStorage.setItem(KHOA, v); } catch (_) { /* trình duyệt chặn lưu */ } };
  let cauHinh = null;
  // V7.3: trang chủ có sẵn hộp trong HTML (#hlsDongY[data-san], CSS ở v69.css, hiện khi <html> có lớp hls-hoi-cookie) —
  // ở đây chỉ gắn nút. Trang khác (sa bàn, Bảo tàng) vẫn tự dựng hộp như cũ.
  const LOP = 'hls-hoi-cookie';
  function anSan() { const s = document.querySelector('#hlsDongY[data-san]'); if (s) s.remove(); document.documentElement.classList.remove(LOP); }
  function hop() {
    const san = document.querySelector('#hlsDongY[data-san]');
    if (san) {
      if (san.dataset.gan) return;
      san.dataset.gan = '1'; document.documentElement.classList.add(LOP);
      const xong = (v) => { const cu = doc(); ghi(v); anSan();
        if (v === 'co') { if (cauHinh) nap(cauHinh); else layCauHinh(); } else if (cu === 'co') location.reload(); };
      san.querySelector('.c').onclick = () => xong('co');
      san.querySelector('.k').onclick = () => xong('khong');
      return;
    }
    if (document.getElementById('hlsDongY')) return;
    document.documentElement.classList.add(LOP);
    const css = document.createElement('style');
    css.textContent = '#hlsDongY{display:block;position:fixed;left:16px;bottom:16px;z-index:2147483000;max-width:440px;background:#17232a;color:#efe6d4;'
      + 'border:1px solid rgba(214,172,92,.55);border-radius:14px;padding:14px 16px;box-shadow:0 12px 40px rgba(0,0,0,.45);'
      + 'font:14px/1.55 "Be Vietnam Pro",system-ui,sans-serif}#hlsDongY p{margin:0 0 10px}#hlsDongY a{color:#e8bf6f}'
      + '#hlsDongY .n{display:flex;gap:8px;justify-content:flex-end}#hlsDongY button{font:inherit;font-weight:600;border-radius:9px;'
      + 'padding:7px 14px;cursor:pointer;border:1px solid rgba(214,172,92,.6);background:transparent;color:#efe6d4}'
      + '#hlsDongY button.c{background:#c99a4a;color:#1b1408;border-color:#c99a4a}'
      + '@media (max-width:760px){#hlsDongY{left:10px;right:10px;max-width:none;bottom:calc(76px + env(safe-area-inset-bottom))}}';
    const h = document.createElement('div');
    h.id = 'hlsDongY'; h.setAttribute('role', 'dialog'); h.setAttribute('aria-label', 'Đồng ý cookie đo lường');
    h.innerHTML = '<p>Học Lịch Sử dùng cookie của Google Analytics để đếm lượt xem và cải thiện nội dung. Bạn có đồng ý không? '
      + '<a href="' + goc + 'chinh-sach-bao-mat/">Chính sách bảo mật</a></p>'
      + '<div class="n"><button type="button" class="k">Không</button><button type="button" class="c">Đồng ý</button></div>';
    const xong = (v) => { const cu = doc(); ghi(v); h.remove(); css.remove(); document.documentElement.classList.remove(LOP);
      if (v === 'co') { if (cauHinh) nap(cauHinh); else layCauHinh(); }
      else if (cu === 'co') location.reload();   // đã nạp đo lường trước đó: tải lại để dừng hẳn
    };
    h.querySelector('.c').onclick = () => xong('co');
    h.querySelector('.k').onclick = () => xong('khong');
    document.head.appendChild(css);
    (document.body || document.documentElement).appendChild(h);
  }
  window.HLS_DONG_Y = { mo: hop, trangThai: doc };
  function layCauHinh() {
    fetch(goc + 'api/v6/do-luong', { cache: 'default' })
      .then((r) => (r.ok && /json/.test(r.headers.get('content-type') || '') ? r.json() : Promise.reject()))
      .then((c) => { cauHinh = c; if (doc() === 'co') nap(c); else if (c && c.bat && doc() === null) hienHop(); else anSan(); })
      .catch(() => { if (!laTrangChinh) { anSan(); return; } cauHinh = MAC_DINH; if (doc() === 'co') nap(MAC_DINH); else if (doc() === null) hienHop(); else anSan(); });
  }
  function hienHop() { if (document.body) hop(); else document.addEventListener('DOMContentLoaded', hop); }
  if (!/^https?:$/.test(location.protocol)) return;
  if (doc() === 'khong') { anSan(); return; }
  if (doc() === null && document.documentElement.classList.contains(LOP)) hienHop();   // hộp dựng sẵn: gắn nút ngay, không đợi API
  layCauHinh();
})();
