/* Học Lịch Sử V6.8 — mã đo lường truy cập (Google Analytics 4 + Google Tag Manager) cho mọi trang:
   trang chủ, sa bàn, Bảo tàng, trang bài viết. Mã nhập/đổi trong /admin › Đo lường (vs_do_luong.py), đọc qua /api/v6/do-luong.
   Không gọi được máy chủ (GitHub Pages, mở tệp trực tiếp): chỉ dùng mã mặc định khi đang ở hoclichsu.com.
   Trang nằm trong khung của trang cùng nguồn đã có đo lường (Bảo tàng nhúng trên trang chủ) thì không đếm lần nữa.
   Trang đổi địa chỉ bằng history.pushState (v59-duong-dan.js): GA4 tự ghi lượt xem theo "thay đổi lịch sử trình duyệt"
   (Đo lường nâng cao, bật sẵn trong luồng dữ liệu web). */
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
  if (!/^https?:$/.test(location.protocol)) return;
  fetch(goc + 'api/v6/do-luong', { cache: 'default' })
    .then((r) => (r.ok && /json/.test(r.headers.get('content-type') || '') ? r.json() : Promise.reject()))
    .then(nap)
    .catch(() => { if (laTrangChinh) nap(MAC_DINH); });
})();
