/* Học Lịch Sử V8.3 (03/12/2026) — trang Nhân vật lịch sử theo dòng thời gian Việt Nam.
   Thay cách chia “Việt Nam / Trung Quốc / Nhân vật khác” bằng 12 thời kỳ + “Nhân vật thế giới và đối chiếu” + “Chưa phân loại”.
   Phân loại lấy từ static/v83/nhan-vat.json (tools/phan_loai_nhan_vat.py — chỉ dùng căn cứ có trong dữ liệu).
   Bộ lọc: thời kỳ, triều đại / chính thể, vai trò, phạm vi, loại hồ sơ (bật cùng lúc) + tìm kiếm + Xoá bộ lọc.
   Thẻ giữ nguyên lớp v25-char-card và onclick openItem('id') để các lớp ảnh (v45, v46, v49) và mở hồ sơ chạy như cũ.
   Hồ sơ không có trong tệp phân loại (thêm qua CMS sau) tự vào “Chưa phân loại” — không hồ sơ nào bị mất. */
(function () {
  'use strict';
  const PHIEN = 'v83-1';
  let NV = null, dangTai = false, loi = false;
  const loc = { tk: '', tr: '', vai: '', pv: '', loai: '' };
  const boDau = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

  function tai() {
    if (dangTai || NV || loi) return;
    dangTai = true;
    fetch('static/v83/nhan-vat.json?' + PHIEN, { cache: 'force-cache' })
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((j) => { NV = j; NV._tk = {}; j.thoi_ky.forEach((t, i) => { t.so = i; NV._tk[t.ma] = t; }); NV._vai = {}; j.vai_tro.forEach((v) => { NV._vai[v.ma] = v.ten; }); })
      .catch(() => { loi = true; })
      .finally(() => { dangTai = false; try { window.v25RenderCharacters(); } catch (_) {} });
  }

  // Phân loại của một hồ sơ (hồ sơ mới chưa có trong tệp → Chưa phân loại)
  function pl(id) {
    return NV.ho_so[id] || { tk: 'chua-phan-loai', tks: [], tr: [], vai: [], pv: 'vn', loai: ['lich-su'], tang: 6, moc: null, moi: true };
  }
  function chuoiTim(id, p, c) {
    const tk = c.tks.concat([c.tk]).map((m) => (NV._tk[m] || {}).ten || '').join(' ');
    return [p.name, p.period, p.role, c.tr.join(' '), tk, c.vai.map((v) => NV._vai[v] || '').join(' '),
      c.loai.map((l) => NV.loai[l] || '').join(' '), (p.battles || []).map((b) => b[0]).join(' '), (p.ties || []).map((t) => t[0]).join(' ')].join(' ');
  }
  function khop(id, p, c, q) {
    if (loc.tk && c.tk !== loc.tk && !c.tks.includes(loc.tk)) return false;
    if (loc.tr && !c.tr.includes(loc.tr)) return false;
    if (loc.vai && !c.vai.includes(loc.vai)) return false;
    if (loc.pv && c.pv !== loc.pv) return false;
    if (loc.loai && !c.loai.includes(loc.loai)) return false;
    if (q) { const s = chuoiTim(id, p, c); if (!s.toLocaleLowerCase('vi').includes(q) && !boDau(s).includes(boDau(q))) return false; }
    return true;
  }

  /* ---------- bộ lọc ---------- */
  function hop(grid) {
    let o = document.getElementById('v83Loc');
    if (o) return o;
    const tools = grid.parentElement.querySelector('.v25-char-tools');
    const ip = document.getElementById('v25CharacterSearch');
    if (ip) ip.placeholder = 'Tên, tên khác, triều đại, vai trò, sự kiện…';
    o = document.createElement('div');
    o.id = 'v83Loc'; o.className = 'v83-loc'; o.setAttribute('role', 'group'); o.setAttribute('aria-label', 'Bộ lọc nhân vật');
    const chon = (ma, nhan) => '<label class="v83-o"><span>' + nhan + '</span><select data-v83="' + ma + '"></select></label>';
    o.innerHTML = '<div class="v83-o-hang">' + chon('tk', 'Thời kỳ') + chon('tr', 'Triều đại, chính thể') + chon('vai', 'Vai trò')
      + chon('pv', 'Phạm vi lịch sử') + chon('loai', 'Loại hồ sơ') + '</div>'
      + '<div class="v83-kq"><span id="v83Dem" aria-live="polite"></span><button type="button" class="v83-xoa" data-v83-xoa hidden>✕ Xoá bộ lọc</button></div>';
    (tools || grid).insertAdjacentElement(tools ? 'afterend' : 'beforebegin', o);
    o.addEventListener('change', (e) => { const s = e.target.closest('select[data-v83]'); if (!s) return; loc[s.dataset.v83] = s.value; if (s.dataset.v83 === 'tk') loc.tr = ''; window.v25RenderCharacters(); });
    document.getElementById('charactersHistory')?.addEventListener('click', (e) => {
      if (e.target.closest('[data-v83-xoa]')) { xoaLoc(); return; }
      const n = e.target.closest('[data-v83-nhay]');
      if (n) { e.preventDefault(); document.getElementById('v83tk-' + n.dataset.v83Nhay)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
    return o;
  }
  function xoaLoc() {
    Object.keys(loc).forEach((k) => { loc[k] = ''; });
    const ip = document.getElementById('v25CharacterSearch'); if (ip) ip.value = '';
    window.v25RenderCharacters();
  }
  function veLoc(o, ds) {
    const tuyChon = (ma, muc, tatCa) => {
      const s = o.querySelector('select[data-v83="' + ma + '"]');
      s.innerHTML = '<option value="">' + tatCa + '</option>' + muc.map(([v, t]) => '<option value="' + esc(v) + '"' + (loc[ma] === v ? ' selected' : '') + '>' + esc(t) + '</option>').join('');
      if (loc[ma] && !muc.some(([v]) => v === loc[ma])) { loc[ma] = ''; s.value = ''; }
    };
    tuyChon('tk', NV.thoi_ky.map((t, i) => [t.ma, (i < 12 ? (i + 1) + '. ' : '') + t.ten]), 'Tất cả thời kỳ');
    // Triều đại theo thời kỳ đang chọn, xếp theo thứ tự thời kỳ
    const tr = new Map();
    for (const [id] of ds) {
      const c = pl(id);
      if (loc.tk && c.tk !== loc.tk && !c.tks.includes(loc.tk)) continue;
      c.tr.forEach((x) => { const so = (NV._tk[c.tk] || {}).so ?? 99; if (!tr.has(x) || tr.get(x) > so) tr.set(x, so); });
    }
    tuyChon('tr', [...tr.entries()].sort((a, b) => a[1] - b[1]).map(([x]) => [x, x]), 'Tất cả triều đại, chính thể');
    tuyChon('vai', NV.vai_tro.map((v) => [v.ma, v.ten]), 'Tất cả vai trò');
    tuyChon('pv', Object.entries(NV.pham_vi), 'Mọi phạm vi');
    tuyChon('loai', Object.entries(NV.loai), 'Mọi loại hồ sơ');
  }

  /* ---------- thẻ & nhóm ---------- */
  let esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function the(id, p, c, mark) {
    const nhan = [];
    const chu = (p.period || '') + ' ' + (p.role || '');
    if (c.tr[0] && !chu.toLowerCase().includes(c.tr[0].toLowerCase())) nhan.push('<i class="tr">' + esc(c.tr[0]) + '</i>');
    if (c.pv !== 'vn') nhan.push('<i class="pv">' + (c.pv === 'cn' ? 'Trung Quốc' : 'Nước ngoài') + '</i>');
    c.loai.filter((l) => l !== 'lich-su').forEach((l) => nhan.push('<i class="l-' + l + '">' + esc(NV.loai[l]) + '</i>'));
    if (c.ghi) nhan.push('<i class="ghi">' + esc(c.ghi) + '</i>');
    return '<button class="v25-char-card v83-the" onclick="openItem(\'' + esc(id) + '\')" title="Mở hồ sơ ' + esc(p.name) + '">' + mark(id, p)
      + '<span class="v25-char-info"><b>' + esc(p.name) + '</b><small>' + esc(p.period || 'Đang cập nhật niên đại') + '</small><em>' + esc(p.role || 'Nhân vật lịch sử') + '</em>'
      + (nhan.length ? '<span class="v83-nhan">' + nhan.join('') + '</span>' : '') + '</span></button>';
  }
  const ten = (a, b) => a[1].name.localeCompare(b[1].name, 'vi');
  function nhom(t, ds, mark, soThuTu) {
    const co = ds.filter(([, , c]) => c.moc != null), chua = ds.filter(([, , c]) => c.moc == null).sort(ten);
    const theoMoc = (a, b) => a[2].moc - b[2].moc || ten(a, b);
    let h = '<section class="v83-tk" id="v83tk-' + t.ma + '" aria-labelledby="v83h-' + t.ma + '"><header class="v83-tk-dau">'
      + (soThuTu ? '<span class="v83-so">' + soThuTu + '</span>' : '') + '<div><h2 id="v83h-' + t.ma + '">' + esc(t.ten) + '</h2>'
      + (t.moc ? '<small>' + esc(t.moc) + '</small>' : '') + '</div><b>' + ds.length + ' hồ sơ</b></header>'
      + (t.ghi ? '<p class="v83-ghi">' + esc(t.ghi) + '</p>' : '');
    const luoi = (x) => '<div class="v30-character-list v83-luoi">' + x.map(([id, p, c]) => the(id, p, c, mark)).join('') + '</div>';
    if (t.ma === 'chua-phan-loai' || t.ma === 'the-gioi') {
      h += luoi(co.sort(theoMoc).concat(chua));
    } else {
      for (let k = 1; k <= 6; k++) {
        const x = co.filter(([, , c]) => (c.tang || 6) === k).sort(theoMoc);
        if (x.length) h += '<h3 class="v83-tang">' + esc(NV.tang[k]) + ' <small>' + x.length + '</small></h3>' + luoi(x);
      }
      if (chua.length) h += '<h3 class="v83-tang v83-tang-chua">Chưa xác định rõ niên đại <small>' + chua.length + '</small></h3>' + luoi(chua);
    }
    return h + '</section>';
  }

  /* Gọi từ v45.js render(): trả về true nếu đã vẽ (không cần cách chia cũ). */
  function ve(grid, escCu, mark) {
    if (loi) return false;
    if (!NV) { tai(); grid.innerHTML = '<p class="v83-cho">Đang sắp xếp nhân vật theo dòng thời gian…</p>'; return true; }
    if (escCu) esc = escCu;
    const o = hop(grid);
    const q = (document.getElementById('v25CharacterSearch')?.value || '').trim().toLocaleLowerCase('vi');
    const tat = Object.entries(persons).filter(([, p]) => p && p.name);
    veLoc(o, tat);
    const kq = tat.map(([id, p]) => [id, p, pl(id)]).filter(([id, p, c]) => khop(id, p, c, q));
    const dangLoc = !!(q || Object.values(loc).some(Boolean));
    const dem = document.getElementById('v83Dem');
    if (dem) dem.innerHTML = dangLoc ? '<b>' + kq.length + '</b> / ' + tat.length + ' hồ sơ phù hợp' : '<b>' + tat.length + '</b> hồ sơ · xếp theo dòng thời gian Việt Nam';
    const cnt = document.getElementById('v25CharacterCount'); if (cnt) cnt.textContent = kq.length + ' hồ sơ';
    o.querySelector('[data-v83-xoa]').hidden = !dangLoc;
    if (!kq.length) {
      grid.innerHTML = '<div class="v83-rong"><p><b>Không có hồ sơ phù hợp.</b> Thử bỏ bớt bộ lọc hoặc tìm bằng tên khác của nhân vật.</p><button type="button" data-v83-xoa>✕ Xoá bộ lọc</button></div>';
      return true;
    }
    let h = '';
    const nhomTk = loc.tk ? NV.thoi_ky.filter((t) => t.ma === loc.tk) : NV.thoi_ky;
    if (!loc.tk) {
      h += '<nav class="v83-nhay" aria-label="Đến thời kỳ">' + NV.thoi_ky.map((t, i) => {
        const n = kq.filter(([, , c]) => c.tk === t.ma).length;
        return n ? '<a href="#v83tk-' + t.ma + '" data-v83-nhay="' + t.ma + '">' + (i < 12 ? '<span>' + (i + 1) + '</span>' : '') + esc(t.ten) + ' <small>' + n + '</small></a>' : '';
      }).join('') + '</nav>';
    }
    nhomTk.forEach((t) => {
      const i = NV._tk[t.ma].so;
      const ds = kq.filter(([, , c]) => (loc.tk ? true : c.tk === t.ma));
      if (ds.length) h += nhom(t, ds, mark, i < 12 ? String(i + 1).padStart(2, '0') : '');
    });
    grid.innerHTML = h;
    return true;
  }

  window.HLS_NV = { ve, tai, xoaLoc, loc };
  // Tải sẵn khi đang ở trang Nhân vật (đường dẫn trực tiếp)
  if (/nhan-vat-lich-su\/?$/.test(location.pathname) || document.querySelector('#charactersHistory.active, #charactersHistory:not([hidden])')) tai();
  try { if (typeof window.v25RenderCharacters === 'function' && document.getElementById('v25CharacterGrid')?.children.length) window.v25RenderCharacters(); } catch (_) {}
})();
