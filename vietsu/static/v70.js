/* Học Lịch Sử V7.0 — giao diện tiến độ học tập (02/12/2026, theo yêu cầu anh Thắng: EXP + cấp bậc khoa cử).
   Dữ liệu, EXP, đồng bộ tài khoản: khong-gian/chung/tien-do.js (window.HLS_TIEN_DO). Tệp này lo phần hiển thị trên trang chủ:
   1. Huy hiệu cấp bậc trên thanh trên cùng (#v70Cap, cạnh nút giao diện sáng/tối) → bấm mở Hồ sơ học tập.
   2. Theo dõi đọc bài: cửa sổ hồ sơ (nhân vật, sự kiện, triều đại, mốc Hồ Chí Minh, bài SGK) đang mở đúng đường dẫn bài,
      người đọc cuộn tới cuối (≥ 90 %) và ở lại đủ lâu (số chữ / 12 giây, 8–240 giây) → +EXP. Thẻ nhỏ dưới tiêu đề cửa sổ
      cho biết “Đọc hết bài để nhận +10 EXP” / “✓ Đã học”.
   3. Dấu ✓ trên thẻ, nút mở bài đã học (mọi nơi có onclick openItem / v22OpenLesson).
   4. Hồ sơ học tập (cửa sổ hồ sơ của app): cấp bậc, thang 10 cấp, tiến độ theo loại và theo triều đại, cách nhận EXP,
      đăng ký / đăng nhập để lưu lâu dài. Mở bằng liên kết bất kỳ có data-v70-ho-so hoặc #ho-so-hoc-tap.
   5. V8.2 (03/12/2026): thẻ “Bảng xếp hạng” trong Hồ sơ học tập — top 50 người học (STT, tên, cấp bậc, EXP) từ
      /api/v6/tien-do/xep-hang, vị trí của mình, tự đặt biệt danh, tuỳ chọn ẩn tên. Ba hạng đầu mang huy hiệu Tam khôi
      (static/v70/hang/hang-1..3.svg, vẽ bằng tools/ve_huy_hieu_top.py). Mở thẳng bằng #bang-xep-hang hoặc data-v70-xep-hang. */
(function () {
  'use strict';
  const T = () => window.HLS_TIEN_DO;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const so = (n) => Number(n || 0).toLocaleString('vi-VN');
  const LOAI = [
    ['trieu-dai', 'dong-thoi-gian-su-viet/', 'Triều đại, thời kỳ'],
    ['nhan-vat', 'nhan-vat-lich-su/', 'Nhân vật lịch sử'],
    ['su-kien', 'su-kien/', 'Sự kiện, trận đánh'],
    ['hcm', 'chu-tich-ho-chi-minh/', 'Cuộc đời Chủ tịch Hồ Chí Minh'],
    ['bai-hoc', 'sach-giao-khoa-lich-su/', 'Bài học Sách giáo khoa'],
  ];
  const DANH = ['', 'Đệ nhất danh', 'Đệ nhị danh', 'Đệ tam danh'];
  const anhCap = (c) => (c && c.anh ? '<img src="' + esc(c.anh) + '" alt="" loading="lazy">' : '<span class="v70-an">' + (c ? c.bac || '' : '') + '</span>');

  /* ---------- 1. Huy hiệu cấp bậc ---------- */
  function veHuyHieu() {
    const t = T(); if (!t || !t.bang()) return;
    const cho = document.querySelector('.v24-toptools'); if (!cho) return;
    let n = document.getElementById('v70Cap');
    if (!n) {
      n = document.createElement('button'); n.type = 'button'; n.id = 'v70Cap'; n.className = 'v70-cap';
      n.addEventListener('click', moHoSo);
      const sang = document.getElementById('v24ThemeToggle');
      cho.insertBefore(n, sang && sang.parentElement === cho ? sang : cho.firstChild);
    }
    const c = t.cap(), tiep = c.tiep;
    const pt = tiep ? Math.round(((c.tong - c.exp) / (tiep.exp - c.exp)) * 100) : 100;
    const cAnh = { ...c, bac: c.bac };
    dat(n, '<span class="v70-cap-anh">' + anhCap(cAnh) + '</span><span class="v70-cap-chu"><b>' + esc(c.ten) + '</b><small>' + so(c.tong) + ' EXP</small></span>'
      + '<span class="v70-cap-thanh" aria-hidden="true"><i style="width:' + Math.max(3, pt) + '%"></i></span>');
    n.title = 'Hồ sơ học tập · ' + c.ten + ' · ' + so(c.tong) + ' EXP' + (tiep ? ' · còn ' + so(tiep.exp - c.tong) + ' EXP để đỗ ' + tiep.ten : '');
    n.setAttribute('aria-label', n.title);
  }

  /* ---------- 2. Theo dõi đọc bài ---------- */
  let phien = null;
  function duongHienTai() {
    const g = window.HLS_GOC || '/'; let p = location.pathname;
    try { p = decodeURIComponent(p); } catch (_) {}
    return p.startsWith(g) ? p.slice(g.length) : '';
  }
  function khungCuon(ov) {
    for (const e of [ov.querySelector('.modal'), ov, document.getElementById('modalbody')]) {
      if (!e) continue;
      const oy = getComputedStyle(e).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && e.scrollHeight > e.clientHeight + 4) return e;
    }
    return null;
  }
  function tiLeCuon(ov) {
    const e = khungCuon(ov);
    return e ? Math.min(1, (e.scrollTop + e.clientHeight) / e.scrollHeight) : 1;
  }
  function demChu(el) { return el ? (el.innerText || '').split(/\s+/).filter(Boolean).length : 0; }
  // V8.7: Bài viết sử (v85.js) — đọc trong cửa sổ (overlay) hoặc toàn trang (#vs85Doc), đường dẫn bai-viet-su/<bài>/ → khóa v:<bài>
  function khoaBaiViet(t, d) { const m = /^bai-viet-su\/([^/]+)\/?$/.exec(d || ''); return m ? t.khoa('v', m[1]) : null; }
  function khungDoc() { const v = document.getElementById('vs85Articles'); return v && !v.hidden && v.classList.contains('vs85-dang-doc') ? document.getElementById('vs85Doc') : null; }
  function tiLeCuonTrang(el) { const r = el.getBoundingClientRect(); return r.height ? Math.max(0, Math.min(1, (innerHeight - r.top) / r.height)) : 1; }
  // Vùng đang đọc: cửa sổ hồ sơ / bài (overlay) hoặc bài viết sử toàn trang. Trả về {k, chu: phần tử đếm chữ, cuon(), ten}
  function vungDoc(t) {
    const ov = document.getElementById('overlay'), d = duongHienTai();
    if (ov && ov.classList.contains('show')) {
      const k = t.khoa('b', d) || khoaBaiViet(t, d);
      return k ? { k, el: document.getElementById('modalbody'), cuon: () => tiLeCuon(ov), ten: () => (document.getElementById('modtitle') || {}).textContent || '' } : null;
    }
    const doc = khungDoc(), k = doc && khoaBaiViet(t, d);
    return k ? { k, el: doc.querySelector('.vs85-doc-bai') || doc, cuon: () => tiLeCuonTrang(doc), ten: () => (doc.querySelector('h1') || {}).textContent || '', khung: doc } : null;
  }
  let vung = null;
  function nhip() {
    const t = T(); if (!t || !t.bang()) return;
    vung = vungDoc(t);
    const k = vung && vung.k;
    if (!k) { if (phien) { phien = null; veChip(); } return; }
    if (!phien || phien.k !== k) phien = { k, giay: 0, cuon: 0, chu: 0, nay: 0, lan: 0 };
    // Số chữ lấy lớn nhất đã thấy (bài nhiều thẻ: không thể chuyển sang thẻ ngắn để nhận EXP của cả bài);
    // chỉ tính cuộn khi đang xem phần chính (≥ 80 % số chữ đó).
    if (phien.lan++ % 4 === 0 || !phien.chu) { phien.nay = demChu(vung.el); phien.chu = Math.max(phien.chu, phien.nay); }
    if (document.visibilityState === 'visible' && phien.chu) phien.giay++;
    if (phien.nay >= phien.chu * 0.8) phien.cuon = Math.max(phien.cuon, vung.cuon());
    phien.can = Math.min(240, Math.max(8, Math.round(phien.chu / 12)));
    if (!t.co(k) && phien.chu && phien.giay >= phien.can && phien.cuon >= 0.9) {
      t.xong(k, 'Đã học: ' + vung.ten().trim());
    }
    veChip();
  }
  document.addEventListener('scroll', () => { if (phien && vung && phien.nay >= phien.chu * 0.8) phien.cuon = Math.max(phien.cuon, vung.cuon()); }, true);
  function dat(el, html) { if (el._h !== html) { el._h = html; el.innerHTML = html; el._dang = 0; } }
  function veChip() {
    const t = T();
    let c = document.getElementById('v70Chip');
    if (!phien || !t) { if (c) c.hidden = true; return; }
    // Chỗ đặt thẻ: dưới tiêu đề cửa sổ, hoặc dưới tiêu đề bài viết sử toàn trang (V8.7)
    const dau = vung && vung.khung ? vung.khung.querySelector('.vs85-doc-dau') : document.getElementById('moddesc');
    if (!dau) { if (c) c.hidden = true; return; }
    if (!c) { c = document.createElement('div'); c.id = 'v70Chip'; c.className = 'v70-chip'; }
    if (vung && vung.khung) { if (c.parentElement !== dau) dau.appendChild(c); }
    else if (c.previousElementSibling !== dau) dau.insertAdjacentElement('afterend', c);
    c.hidden = false;
    const e = t.exp(phien.k);
    if (t.co(phien.k)) { c.className = 'v70-chip xong'; dat(c, '<span>✓ Đã học</span><b>+' + e + ' EXP</b>'); return; }
    const pt = Math.round(Math.min(phien.giay / (phien.can || 8), phien.cuon / 0.9, 1) * 100);
    c.className = 'v70-chip';
    if (!c.querySelector('i u') || !c._dang) { dat(c, '<span>📖 Đọc hết bài để nhận</span><b>+' + e + ' EXP</b><i aria-hidden="true"><u></u></i>'); c._dang = 1; }
    c.querySelector('i u').style.width = pt + '%';     // chỉ đổi độ dài thanh, không dựng lại DOM mỗi giây
  }

  /* ---------- 3. Dấu ✓ trên thẻ đã học ---------- */
  let henQuet = null;
  function quet() {
    henQuet = null;
    const t = T(); if (!t || !t.bang() || !window.HLS_DUONG_DAN) return;
    const B = HLS_DUONG_DAN.bang();
    document.querySelectorAll('[onclick*="openItem("],[onclick*="OpenLesson("]').forEach((el) => {
      if (el.closest('#modalbody')) return;            // liên kết trong bài: không đánh dấu (đỡ rối chữ)
      const m = /(openItem|v22OpenLesson|v21OpenLesson)\(\s*['"]([^'"]+)['"]/.exec(el.getAttribute('onclick') || '');
      if (!m) return;
      let k = null;
      if (m[2].startsWith('scene:')) k = t.khoa('s', m[2].slice(6));
      else { const d = m[1] === 'openItem' ? B.theoMa[m[2]] : B.theoMa['bai:' + m[2]]; if (d) k = t.khoa('b', d); }
      const da = !!(k && t.co(k));
      if (da && !el.classList.contains('v70-da') && getComputedStyle(el).position === 'static') el.classList.add('v70-rel');
      el.classList.toggle('v70-da', da);
    });
  }
  const henLai = () => { if (!henQuet) henQuet = setTimeout(quet, 500); };

  /* ---------- 4. Hồ sơ học tập ---------- */
  // Năm để xếp triều đại theo thời gian: số năm đầu tiên hoặc "thế kỷ <số La Mã>"; có "TCN" → âm.
  function namCua(phu) {
    const s = phu || '', tcn = /TCN/.test(s);
    const la = (r) => { const v = { I: 1, V: 5, X: 10, L: 50 }; let n = 0; for (let i = 0; i < r.length; i++) { const a = v[r[i]], b = v[r[i + 1]] || 0; n += a < b ? -a : a; } return n; };
    const m = /(\d{1,4})|thế kỷ\s+([IVXL]+)/.exec(s);
    if (!m) return 9999;
    const n = m[1] ? +m[1] : la(m[2]) * 100 - 50;
    return tcn && (m[2] || /^\D*\d{1,4}\s*[–-]\s*\d{1,4}\s*TCN|^\D*\d{1,4}\s*TCN/.test(s)) ? -n : n;
  }
  const hoa = (s) => String(s || '').replace(/^\p{Ll}/u, (c) => c.toUpperCase());
  function moHoSo(e, the) {
    if (e && e.preventDefault) e.preventDefault();
    document.querySelectorAll('.v61-hop,.v61-tk-menu').forEach((x) => x.remove());
    const t = T(); if (!t) return;
    t.san.then(() => {
      if (typeof v21OpenCustomModal !== 'function') return;
      v21OpenCustomModal('HỒ SƠ HỌC TẬP', 'Bảng vàng của bạn', veHoSo());
      const goc = document.querySelector('#modalbody .v70-hs'); if (!goc) return;
      const k = document.querySelector('#overlay .modal'); if (k) k.scrollTop = 0;
      goc.addEventListener('click', (ev) => {
        const x = ev.target.closest('[data-v70-mo],[data-v70-tk],[data-v70-tab]'); if (!x) return;
        if (x.dataset.v70Mo) { try { HLS_DUONG_DAN.dinhTuyen(x.dataset.v70Mo); } catch (_) {} }
        else if (x.dataset.v70Tk) { if (window.HLS_TK) HLS_TK.mo(x.dataset.v70Tk); }
        else chonThe(goc, x.dataset.v70Tab);
      });
      goc.addEventListener('change', (ev) => { if (ev.target.matches('[data-v70-an]')) doiAn(goc, !ev.target.checked, ev.target); });
      goc.addEventListener('submit', (ev) => { if (ev.target.matches('[data-v70-bd]')) { ev.preventDefault(); luuBietDanh(goc, ev.target); } });
      if (the === 'xep-hang') chonThe(goc, 'xep-hang');
    });
  }
  function chonThe(goc, ten) {
    goc.querySelectorAll('[data-v70-tab]').forEach((b) => { const on = b.dataset.v70Tab === ten; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
    goc.querySelectorAll('[data-v70-the]').forEach((p) => { p.hidden = p.dataset.v70The !== ten; });
    if (ten === 'xep-hang') taiXepHang(goc.querySelector('[data-v70-the="xep-hang"]'));
  }

  /* ---------- 5. Bảng xếp hạng ---------- */
  async function taiXepHang(hop) {
    if (!hop) return;
    if (!/^https?:$/.test(location.protocol)) { hop.innerHTML = '<p class="v70-xh-chu">Bảng xếp hạng cần mở trang trên hoclichsu.com.</p>'; return; }
    if (!hop.dataset.da) hop.innerHTML = '<p class="v70-xh-chu">Đang tải bảng xếp hạng…</p>';
    let j;
    try {
      const r = await fetch(T().goc + 'api/v6/tien-do/xep-hang', { credentials: 'same-origin', cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      j = await r.json();
    } catch (_) { hop.innerHTML = '<p class="v70-xh-chu">Chưa tải được bảng xếp hạng. Bạn thử lại sau ít phút nhé.</p>'; return; }
    hop.dataset.da = '1';
    hop.innerHTML = veXepHang(j);
  }
  function veXepHang(j) {
    const top = j.top || [], toi = j.toi;
    let h = '<p class="v70-xh-dau">Top ' + (top.length || 50) + ' người học nhiều nhất · ' + so(j.so_nguoi || 0) + ' thành viên đang học. Cùng EXP thì ai đạt trước xếp trên.</p>';
    if (!top.length) h += '<p class="v70-xh-chu">Bảng vàng còn trống — hãy là người đầu tiên ghi danh!</p>';
    else h += '<div class="v70-xh-khung"><table class="v70-xh"><thead><tr><th scope="col">STT</th><th scope="col">Tên</th><th scope="col">Cấp bậc</th><th scope="col">EXP</th></tr></thead><tbody>'
      + top.map((x) => '<tr class="' + (x.hang <= 3 ? 'h' + x.hang : '') + (x.toi ? ' toi' : '') + '"><td class="stt">'
        + (x.hang <= 3 ? '<img class="v70-xh-khoi" src="static/v70/hang/hang-' + x.hang + '.svg" alt="Hạng ' + x.hang + ' · ' + DANH[x.hang] + '" title="' + DANH[x.hang] + '" width="44" height="55">' : '<span>' + x.hang + '</span>')
        + '</td><td class="ten">' + esc(x.ten) + (x.toi ? ' <small>(bạn)</small>' : '') + (x.hang <= 3 ? '<em>' + DANH[x.hang] + '</em>' : '') + '</td>'
        + '<td class="cap"><span class="v70-xh-c"><span class="v70-xh-anh">' + anhCap(x.cap) + '</span><span>' + esc(x.cap.ten) + '</span></span></td><td class="exp">' + so(x.exp) + '</td></tr>').join('')
      + '</tbody></table></div>';
    if (toi && toi.tinh) {
      if (toi.an) h += '<p class="v70-xh-toi">Tên bạn đang ẩn khỏi bảng xếp hạng · ' + so(toi.exp) + ' EXP.</p>';
      else if (!toi.hang) h += '<p class="v70-xh-toi">Bạn chưa có EXP — đọc một bài, xem một sa bàn để ghi danh lên bảng.</p>';
      else if (toi.hang > top.length) h += '<p class="v70-xh-toi">Bạn đang đứng thứ <b>' + so(toi.hang) + '</b> với <b>' + so(toi.exp) + ' EXP</b> — học thêm để vào top ' + top.length + '!</p>';
      h += '<form class="v70-xh-bd" data-v70-bd><label for="v70BietDanh">Biệt danh trên bảng xếp hạng</label>'
        + '<div><input id="v70BietDanh" name="bd" maxlength="24" autocomplete="nickname" value="' + esc(toi.biet_danh || '') + '" placeholder="' + esc(toi.ten || 'Tên tài khoản') + '">'
        + '<button type="submit">Lưu</button></div><small data-v70-bd-tb>' + (toi.biet_danh ? 'Bảng đang hiện biệt danh của bạn. Xoá trống rồi Lưu để dùng lại tên tài khoản.' : 'Chưa đặt: bảng hiện tên tài khoản. 2–24 ký tự, ví dụ “Sĩ tử Lam Sơn”.') + '</small></form>'
        + '<label class="v70-xh-an"><input type="checkbox" data-v70-an' + (toi.an ? '' : ' checked') + '> Hiện tên tôi trên bảng xếp hạng</label>';
    } else if (toi) h += '<p class="v70-xh-toi">Tài khoản quản trị, biên tập không tính vào bảng xếp hạng.</p>';
    else h += '<div class="v70-hs-tk khach"><p><b>Đăng ký thành viên</b> để ghi tên lên bảng vàng cùng mọi người.</p>'
      + (window.HLS_TK ? '<div><button type="button" data-v70-tk="dang-ky">Đăng ký</button><button type="button" data-v70-tk="dang-nhap" class="phu">Đăng nhập</button></div>' : '') + '</div>';
    return h;
  }
  async function luuBietDanh(goc, f) {
    const o = f.querySelector('input'), nut = f.querySelector('button'), tb = f.querySelector('[data-v70-bd-tb]');
    nut.disabled = true; tb.className = '';
    try {
      const r = await fetch(T().goc + 'api/v6/tien-do/xep-hang', { method: 'POST', credentials: 'same-origin', headers: { 'x-hls': '1', 'content-type': 'application/json' }, body: JSON.stringify({ biet_danh: o.value.trim() }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.detail || 'Chưa lưu được, bạn thử lại sau nhé.');
      taiXepHang(goc.querySelector('[data-v70-the="xep-hang"]'));
    } catch (e) { tb.textContent = e.message; tb.className = 'loi'; nut.disabled = false; }
  }
  async function doiAn(goc, an, o) {
    o.disabled = true;
    try {
      const r = await fetch(T().goc + 'api/v6/tien-do/xep-hang', { method: 'POST', credentials: 'same-origin', headers: { 'x-hls': '1', 'content-type': 'application/json' }, body: JSON.stringify({ an }) });
      if (!r.ok) throw new Error(r.status);
    } catch (_) { o.checked = an; o.disabled = false; return; }
    taiXepHang(goc.querySelector('[data-v70-the="xep-hang"]'));
  }

  function veHoSo() {
    const t = T(), B = t.bang(), c = t.cap(), ds = t.ds(), tiep = c.tiep;
    const tatCa = (window.HLS_DUONG_DAN && HLS_DUONG_DAN.tatCa()) || [];
    const ten = Object.fromEntries(tatCa.map((m) => [m.duong, m]));
    const pt = tiep ? Math.round(((c.tong - c.exp) / (tiep.exp - c.exp)) * 100) : 100;
    let h = '<div class="v70-hs"><div class="v70-tabs" role="tablist" aria-label="Hồ sơ học tập">'
      + '<button type="button" role="tab" data-v70-tab="ho-so" aria-selected="true">📜 Hồ sơ của tôi</button>'
      + '<button type="button" role="tab" data-v70-tab="xep-hang" aria-selected="false" tabindex="-1">🏆 Bảng xếp hạng</button></div>'
      + '<div class="v70-the" data-v70-the="xep-hang" role="tabpanel" hidden></div><div class="v70-the" data-v70-the="ho-so" role="tabpanel">';
    // Cấp hiện tại
    h += '<section class="v70-hs-dau"><div class="v70-hs-anh">' + anhCap({ ...c }) + '</div><div><div class="v70-hs-bac">Bậc ' + c.bac + ' / ' + c.ds.length + '</div>'
      + '<h3>' + esc(c.ten) + '</h3><p>' + esc(c.mo_ta || '') + '</p>'
      + '<div class="v70-hs-thanh"><i style="width:' + Math.max(2, pt) + '%"></i></div>'
      + '<p class="v70-hs-so"><b>' + so(c.tong) + ' EXP</b>' + (tiep ? ' · còn ' + so(tiep.exp - c.tong) + ' EXP để đỗ <b>' + esc(tiep.ten) + '</b>' : ' · đã đỗ đầu khoa thi!') + '</p></div></section>';
    // Tài khoản
    const tk = window.HLS_TK && HLS_TK.toi();
    if (t.dangNhap() && tk) h += '<p class="v70-hs-tk">✓ Tiến độ đã lưu vào tài khoản <b>' + esc(tk.ten) + '</b> — học tiếp trên mọi thiết bị.</p>';
    else h += '<div class="v70-hs-tk khach"><p>Tiến độ đang lưu trên trình duyệt này. <b>Đăng ký thành viên</b> để giữ EXP lâu dài và học tiếp trên điện thoại, máy tính khác.</p>'
      + (window.HLS_TK ? '<div><button type="button" data-v70-tk="dang-ky">Đăng ký</button><button type="button" data-v70-tk="dang-nhap" class="phu">Đăng nhập</button></div>' : '') + '</div>';
    // Thang cấp bậc
    h += '<h4>Thang khoa cử</h4><ol class="v70-thang">' + c.ds.map((x, i) => '<li class="' + (i + 1 < c.bac ? 'da' : i + 1 === c.bac ? 'nay' : '') + '"><span class="v70-thang-anh">' + anhCap({ ...x, bac: i + 1 }) + '</span><b>' + esc(x.ten) + '</b><small>' + so(x.exp) + ' EXP</small></li>').join('') + '</ol>';
    // Tiến độ theo loại
    const dem = (dau) => { let a = 0, n = 0; for (const d of Object.keys(B.bai)) if (d.startsWith(dau)) { n++; if (ds['b:' + d]) a++; } return [a, n]; };
    const dong = (nhan, a, n) => '<li><span>' + esc(nhan) + '</span><b>' + so(a) + ' / ' + so(n) + '</b><i><u style="width:' + (n ? Math.round(a / n * 100) : 0) + '%"></u></i></li>';
    h += '<h4>Đã học</h4><ul class="v70-loai">';
    for (const [, dau, nhan] of LOAI) { const [a, n] = dem(dau); h += dong(nhan, a, n); }
    const demKhoa = (tien, tap) => [Object.keys(tap).filter((m) => ds[tien + m]).length, Object.keys(tap).length];
    h += dong('Bài viết sử', ...demKhoa('v:', B.bai_viet || {}));   // V8.7
    h += dong('Sa bàn 3D (xem hết phim)', ...demKhoa('s:', B.sa_ban || {}));
    h += dong('Khí tài Bảo tàng quân sự', ...demKhoa('k:', B.khi_tai || {}));
    h += dong('Câu hỏi Bộ đề ôn Sử (trả lời đúng)', (B.cau_hoi || []).filter((m) => ds['c:' + m]).length, (B.cau_hoi || []).length);
    h += '</ul>';
    // Theo triều đại
    const td = Object.entries(B.trieu_dai || {}).map(([d, tp]) => {
      const m = ten[d] || {}; const a = (ds['b:' + d] ? 1 : 0) + tp.filter((x) => ds['b:' + x]).length;
      return { d, ten: hoa(m.ten || d), phu: m.phu || '', nam: namCua(m.phu), a, n: tp.length + 1, xong: !!ds['t:' + d] };
    }).sort((x, y) => x.nam - y.nam);
    h += '<h4>Thông thạo từng triều đại <small>đọc hồ sơ triều đại và mọi nhân vật, sự kiện của nó: +' + ((B.quy_tac || {}).thuong_trieu_dai || 50) + ' EXP</small></h4><ul class="v70-td">'
      + td.map((x) => '<li class="' + (x.xong ? 'xong' : '') + '"><button type="button" data-v70-mo="' + esc(x.d) + '"><span>' + esc(x.ten) + (x.phu ? '<small>' + esc(x.phu) + '</small>' : '') + '</span><b>' + (x.xong ? '✓ Thông thạo' : x.a + ' / ' + x.n) + '</b><i><u style="width:' + Math.round(x.a / x.n * 100) + '%"></u></i></button></li>').join('') + '</ul>';
    // Cách nhận EXP
    const q = B.quy_tac || {};
    h += '<h4>Cách nhận EXP</h4><ul class="v70-cach">'
      + '<li><b>5–' + (q.tran_bai || 60) + ' EXP</b> đọc hết một bài — cứ khoảng ' + so(q.chu_moi_5_exp || 300) + ' chữ được 5 EXP: hồ sơ nhân vật, sự kiện ngắn 5–15, mốc cuộc đời Bác Hồ 25, bài SGK đầy đủ 40–50</li>'
      + '<li><b>đến ' + (q.tran_trieu_dai || 100) + ' EXP</b> đọc hết hồ sơ một triều đại, thời kỳ (bài chuyên đề dài)</li>'
      + '<li><b>5–60 EXP</b> đọc hết một bài trong mục Bài viết sử — tính theo độ dài như trên, bài mới đăng tự có EXP</li>'
      + '<li><b>+' + (q.thuong_trieu_dai || 100) + ' EXP</b> thông thạo một triều đại: đọc hồ sơ triều đại và mọi nhân vật, sự kiện của nó</li>'
      + '<li><b>' + (q.sa_ban || 30) + ' EXP</b> xem hết phim một sa bàn 3D</li>'
      + '<li><b>' + (q.khi_tai || 5) + ' EXP</b> xem thông tin một khí tài trong Bảo tàng quân sự</li>'
      + '<li><b>' + (q.cau || 2) + ' EXP</b> mỗi câu trả lời đúng lần đầu trong Bộ đề ôn Sử</li>'
      + '</ul><p class="v70-hs-chu">Mỗi bài, sa bàn, khí tài, câu hỏi chỉ tính EXP một lần; số EXP của từng bài hiện ngay dưới tiêu đề bài. “Đọc hết” là cuộn tới cuối bài và dành đủ thời gian đọc. Muốn đỗ Trạng nguyên phải học gần hết nội dung của trang.</p>';
    return h + '</div></div>';
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('[data-v70-ho-so],[data-v70-xep-hang],a[href="#ho-so-hoc-tap"],a[href="#bang-xep-hang"]');
    if (a) moHoSo(e, a.matches('[data-v70-xep-hang],a[href="#bang-xep-hang"]') ? 'xep-hang' : '');
  });

  /* ---------- khởi động ---------- */
  function chay() {
    const t = T(); if (!t) { setTimeout(chay, 300); return; }
    t.nghe(() => { veHuyHieu(); henLai(); if (phien) veChip(); });
    t.san.then(() => {
      veHuyHieu(); quet();
      setInterval(nhip, 1000);
      new MutationObserver(henLai).observe(document.body, { childList: true, subtree: true });
      const hs = location.hash || window.HLS_HASH0 || '';     // định tuyến đường dẫn có thể đã xoá # khỏi địa chỉ
      if (hs === '#ho-so-hoc-tap') moHoSo();
      else if (hs === '#bang-xep-hang') moHoSo(null, 'xep-hang');
    });
  }
  if (document.readyState === 'complete') setTimeout(chay, 0); else window.addEventListener('load', () => setTimeout(chay, 0));
})();
