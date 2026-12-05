/* Học Lịch Sử — khoá Không gian 3D tới ngày ra mắt (anh Thắng, 03/12/2026).
   Mọi trang 3D (Bảo tàng Quân sự, các sa bàn) hiện đồng hồ đếm ngược tới MO_CUA; các mục khác của website (học, tính điểm,
   danh sách khí tài, thẻ địa điểm…) vẫn dùng bình thường — chỉ chặn ở bước vào trang 3D.
   Tài khoản Quản trị (đăng nhập ở /admin) xem trước được, có dải "Xem trước" ở đầu trang.

   Gắn: <script src="<đường tới>/khong-gian/chung/ra-mat.js"></script> — script THƯỜNG (không defer/async), đặt ngay sau <title>,
   trước mọi script khác, để chặn trước khi trang tải mô hình 3D (hàng chục MB).
   Cách chặn: window.stop() dừng tải trang, rồi thay toàn bộ trang bằng đồng hồ. Kiểm tra Quản trị bằng một yêu cầu đồng bộ
   tới /api/v6/toi, chỉ khi trình duyệt có cờ đăng nhập biên tập (cookie hls_bt). Đây là khoá giao diện, không phải bảo mật:
   tệp 3D vẫn nằm công khai trên máy chủ.
   Chỉ khoá trên website thật (hoclichsu.com, bản GitHub Pages); máy anh/127.0.0.1 và bản xem trước Artifact không khoá.
   Đổi giờ mở: sửa MO_CUA dưới đây (giờ Việt Nam). Sau giờ mở có thể gỡ script khỏi các trang. */
(function () {
  'use strict';
  var MO_CUA = new Date('2026-12-22T00:00:00+07:00');
  var host = location.hostname;
  if (!/(^|\.)hoclichsu\.com$|\.github\.io$/.test(host)) return;
  if (Date.now() >= MO_CUA.getTime()) return;

  var p = location.pathname, i = p.indexOf('/khong-gian/');
  var goc = i >= 0 ? p.slice(0, i) + '/' : '/';
  var xemTruoc = false;
  try { xemTruoc = sessionStorage.getItem('hls_xem_truoc') === '1'; } catch (e) {}
  if (!xemTruoc && /(?:^|;\s*)hls_bt=/.test(document.cookie)) {
    try {
      var x = new XMLHttpRequest(); x.open('GET', goc + 'api/v6/toi', false); x.send(null);
      var tk = x.status === 200 && JSON.parse(x.responseText).tai_khoan;
      if (tk && tk.vai_tro === 'quan-tri') { xemTruoc = true; try { sessionStorage.setItem('hls_xem_truoc', '1'); } catch (e) {} }
    } catch (e) {}
  }
  var gio = MO_CUA.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });

  if (xemTruoc) {   // Quản trị: xem như thường, có dải nhắc
    var dai = function () {
      if (document.getElementById('hlsXemTruoc')) return;
      var d = document.createElement('div'); d.id = 'hlsXemTruoc';
      d.style.cssText = 'position:fixed;left:50%;top:0;transform:translateX(-50%);z-index:2147483500;background:rgba(150,44,30,.92);color:#fff;font:600 12px/1.3 system-ui,sans-serif;padding:5px 12px;border-radius:0 0 10px 10px;pointer-events:auto;cursor:pointer';
      d.textContent = 'Xem trước (Quản trị) · mở cho mọi người lúc ' + gio + ' · bấm để ẩn';
      d.onclick = function () { d.remove(); };
      document.body.appendChild(d);
    };
    if (document.body) dai(); else document.addEventListener('DOMContentLoaded', dai);
    return;
  }

  // ------------------------------------------------ khoá: dừng tải, thay trang bằng đồng hồ
  try { window.stop(); } catch (e) {}
  var ten = (document.title || '').split(' · ')[0].replace(/\s*–\s*Sa bàn 3D$/, '');
  var goi = (location.search.match(/[?&]goi=([a-z0-9-]+)/) || [])[1];
  if (goi) {   // trang chung của bộ máy: lấy tên trận từ catalog
    ten = 'Sa bàn 3D';
    try { var c = new XMLHttpRequest(); c.open('GET', goc + 'khong-gian/catalog.json', false); c.send(null);
      var g = c.status === 200 && JSON.parse(c.responseText).packs.filter(function (x) { return x.id === goi; })[0]; if (g) ten = g.title; } catch (e) {}
  }
  if (!ten || /^Sa bàn$/i.test(ten)) ten = 'Sa bàn 3D';
  var nhung = window.parent !== window;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var html = '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>' + esc(ten) + ' · mở cửa ' + gio.split(' ').pop() + '</title>' +
    '<meta name="robots" content="noindex"><style>' +
    '*{box-sizing:border-box}html,body{margin:0;height:100%}body{font-family:"Be Vietnam Pro",system-ui,-apple-system,sans-serif;color:#f3e9d4;' +
    'background:radial-gradient(ellipse at 50% 35%,#3a2a17 0%,#1b140d 55%,#0e0a06 100%);display:flex;align-items:center;justify-content:center;padding:24px;overflow:hidden}' +
    '.vong{position:fixed;inset:-20vmax;background:url(' + goc + 'static/v67/trong-dong.webp) center/min(120vmin,900px) no-repeat;opacity:.09;animation:xoay 240s linear infinite;pointer-events:none}' +
    '@keyframes xoay{to{transform:rotate(360deg)}}' +
    '.k{position:relative;text-align:center;max-width:760px;width:100%}' +
    '.mat{font-size:12px;letter-spacing:.32em;text-transform:uppercase;color:#e2b866;font-weight:700}' +
    'h1{margin:12px 0 6px;font-size:clamp(26px,5.2vw,46px);line-height:1.15;font-weight:800}' +
    '.phu{margin:0 auto 26px;color:#cbbd9f;font-size:clamp(14px,2.2vw,17px);line-height:1.55;max-width:600px}' +
    '.dem{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(8px,2vw,16px);margin:0 auto 22px;max-width:620px}' +
    '.o{background:rgba(255,255,255,.05);border:1px solid rgba(226,184,102,.35);border-radius:16px;padding:clamp(12px,2.6vw,22px) 4px}' +
    '.o b{display:block;font-size:clamp(34px,8vw,64px);line-height:1;font-variant-numeric:tabular-nums;color:#f6d58f;font-weight:800}' +
    '.o span{display:block;margin-top:8px;font-size:clamp(11px,1.8vw,13px);letter-spacing:.14em;text-transform:uppercase;color:#bfb196}' +
    '.ngay{font-size:15px;color:#e8dcc2;margin:0 0 26px}.ngay strong{color:#f6d58f}' +
    '.nut{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}' +
    '.nut a{font-weight:700;font-size:15px;text-decoration:none;padding:12px 20px;border-radius:999px;border:1px solid rgba(226,184,102,.5);color:#f3e9d4;min-height:46px;display:inline-flex;align-items:center;gap:8px}' +
    '.nut a.chinh{background:#e2b866;color:#1d1711;border-color:#e2b866}.nut a:hover{filter:brightness(1.08)}' +
    '.qt{margin-top:26px;font-size:12px;color:#8f846f}.qt a{color:#bfb196}' +
    '</style></head><body><div class="vong" aria-hidden="true"></div><main class="k">' +
    '<div class="mat">Học Lịch Sử · Không gian 3D</div>' +
    '<h1>' + esc(ten) + '</h1>' +
    '<p class="phu">Bảo tàng Quân sự và các sa bàn 3D đang được hoàn thiện, sẽ mở cửa cho mọi người vào ngày 22/12 — Ngày thành lập Quân đội nhân dân Việt Nam. Trong lúc chờ, các mục học và ôn tập trên Học Lịch Sử vẫn dùng bình thường.</p>' +
    '<div class="dem" role="timer" aria-live="off"><div class="o"><b id="dN">--</b><span>Ngày</span></div><div class="o"><b id="dG">--</b><span>Giờ</span></div><div class="o"><b id="dP">--</b><span>Phút</span></div><div class="o"><b id="dS">--</b><span>Giây</span></div></div>' +
    '<p class="ngay">Mở cửa lúc <strong>' + esc(gio) + '</strong> (giờ Việt Nam)</p>' +
    '<div class="nut"><a class="chinh" href="' + goc + '?p=khong-gian-lich-su/" data-di="khong-gian">🗺 Không gian lịch sử</a><a href="' + goc + '" data-di="trang-chu">⌂ Trang chủ</a></div>' +
    '<p class="qt">Quản trị viên: <a href="' + goc + 'admin" target="_top">đăng nhập</a> rồi mở lại trang này để xem trước.</p>' +
    '</main></body>';
  function ve() {
    document.documentElement.innerHTML = html;
    var dat = function (id, v) { var e = document.getElementById(id); if (e) e.textContent = v < 10 ? '0' + v : String(v); };
    var chay = function () {
      var con = MO_CUA.getTime() - Date.now();
      if (con <= 0) { location.reload(); return; }
      var s = Math.floor(con / 1000);
      dat('dN', Math.floor(s / 86400)); dat('dG', Math.floor(s / 3600) % 24); dat('dP', Math.floor(s / 60) % 60); dat('dS', s % 60);
    };
    chay(); setInterval(chay, 1000);
    // trong khung trên trang chủ (Bảo tàng nhúng): đóng khung rồi mở đúng mục, không mở trang chủ bên trong khung
    var links = document.querySelectorAll('[data-di]');
    for (var k = 0; k < links.length; k++) links[k].addEventListener('click', function (e) {
      var di = this.getAttribute('data-di');
      try { if (nhung && typeof window.parent.HLS_DONG_KHUNG === 'function' && window.parent.HLS_DONG_KHUNG(di, window)) { e.preventDefault(); return; } } catch (_) {}
      if (nhung) { e.preventDefault(); try { window.top.location.href = this.href; } catch (_) { location.href = this.href; } }
    });
  }
  if (document.documentElement) ve();
  window.HLS_KHOA_3D = true;
})();
