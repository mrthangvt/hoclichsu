/* Học Lịch Sử V7.0 — tiến độ học tập, EXP và cấp bậc khoa cử (02/12/2026, theo yêu cầu anh Thắng). Mã dùng chung.

   Nạp ở: trang chủ (build_v59.py), mọi sa bàn và Bảo tàng (qua thoat.js), Bộ đề ôn Sử (on-thi/index.html).
   Mỗi việc học xong là một khóa, chỉ tính một lần:
     b:<đường dẫn bài>  đọc hết một bài (static/v70.js theo dõi)   s:<mã sa bàn>  xem ≥ 70 % phim sa bàn (tệp này)
     k:<mã khí tài>     xem thẻ một khí tài ≥ 10 giây (tệp này)     c:<mã câu>     trả lời đúng lần đầu (tệp này)
     t:<triều đại>      thưởng khi đọc hết triều đại + nhân vật, sự kiện của nó (tự cộng)
     v:<đường dẫn bài>  V8.7: đọc hết một Bài viết sử (bài CMS; EXP theo độ dài do máy chủ tính, /api/v6/bai-viet-su-exp)
   Bảng EXP + cấp bậc: static/v70/bang-exp.json (vietsu/tools/xuat_bang_exp.py). Máy chủ: vietsu/vs_tien_do.py.
   Khách: lưu ở localStorage 'hls_tien_do'. Thành viên: gửi lên /api/v6/tien-do; khi đăng nhập, tiến độ khách gộp vào tài khoản.
   Trong khung (Bảo tàng nhúng trang chủ, Bộ đề ôn Sử) dùng chung bộ tiến độ của trang cha.
   V8.2: EXP của khóa đã lưu luôn tính lại theo bảng EXP hiện hành (đổi bảng không để lệch số); chỉ nhận khóa có trong bảng;
   máy chủ giới hạn EXP mỗi ngày — khóa bị hoãn ("hoan") giữ lại trong hàng chờ, gửi lại lần sau.

   window.HLS_TIEN_DO: san (Promise) · co(khoa) · xong(khoa|[khoa], nhãn) · tong() · cap() · bang() · ds() · khoa(loai, mã)
                       · nghe(fn) · dongBo() · dangNhap() · goc
   Sự kiện vào (window): 'hls:hien-vat' {detail: mã|null} (Bảo tàng), 'hls:bai-thi' {detail: {dung:[mã câu]}} (Bộ đề),
                         'hls:tai-khoan' (v61.js, sau khi đăng nhập/đăng ký). */
(function () {
  'use strict';
  if (window.HLS_TIEN_DO) return;
  // Trong khung cùng nguồn: dùng bộ tiến độ của trang cha (một kho, một lần gửi máy chủ, thông báo hiện ở trang cha).
  try {
    if (window.parent !== window && window.parent.HLS_TIEN_DO) { window.HLS_TIEN_DO = window.parent.HLS_TIEN_DO; ganSuKien(window.HLS_TIEN_DO); return; }
  } catch (_) {}

  const tag = document.currentScript;
  const src = (tag && tag.src) || '';
  const GOC = src.includes('/khong-gian/') ? src.slice(0, src.indexOf('/khong-gian/') + 1) : (window.HLS_GOC || '/');
  const WEB = /^https?:$/.test(location.protocol);
  const KHO = 'hls_tien_do', KHO_XEM = 'hls_tien_do_xem';
  let B = null, may = null;                  // bảng EXP; may: {dang_nhap:bool} khi đã hỏi máy chủ
  const nguoiNghe = [];

  /* ---------- kho trên máy ---------- */
  function doc() {
    try { const d = JSON.parse(localStorage.getItem(KHO) || 'null'); if (d && d.khoa) return d; } catch (_) {}
    return { v: 1, chu: null, khoa: {}, cho: [] };
  }
  function ghi(d) { try { localStorage.setItem(KHO, JSON.stringify(d)); } catch (_) {} }
  let KHOA = doc();
  window.addEventListener('storage', (e) => { if (e.key === KHO) { KHOA = doc(); baoDoi(); } });

  /* ---------- bảng EXP ---------- */
  const san = fetch(GOC + 'static/v70/bang-exp.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null)).catch(() => null)
    .then((j) => { B = j || { bai: {}, trung: {}, trieu_dai: {}, sa_ban: {}, khi_tai: {}, cau_hoi: [], cap: [], quy_tac: {} }; B._cau = new Set(B.cau_hoi || []); return B; })
    // V8.7: EXP Bài viết sử (bài đăng trong /admin) — máy chủ tính theo độ dài, bài mới tự có
    .then(() => (WEB ? fetch(GOC + 'api/v6/bai-viet-su-exp', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null) : null))
    .then((j) => { B.bai_viet = (j && j.bai) || {}; tinhLai(); return B; })
    .then(() => hoiMayChu()).then(() => { baoDoi(); return api; });

  function chuan(khoa) {
    if (!B || typeof khoa !== 'string') return null;
    const i = khoa.indexOf(':'); if (i < 1) return null;
    const loai = khoa.slice(0, i); let ma = khoa.slice(i + 1);
    const q = B.quy_tac || {};
    if (loai === 'b') {
      ma = (B.trung || {})[ma] || ma;
      if (B.bai[ma]) return ['b:' + ma, B.bai[ma]];
      return null;
    }
    if (loai === 's' && B.sa_ban[ma]) return [khoa, B.sa_ban[ma].exp || q.sa_ban || 50];
    if (loai === 'k' && B.khi_tai[ma]) return [khoa, B.khi_tai[ma].exp || q.khi_tai || 5];
    if (loai === 'c' && B._cau.has(ma)) return [khoa, q.cau || 2];
    if (loai === 'v' && (B.bai_viet || {})[ma]) return [khoa, B.bai_viet[ma]];
    return null;
  }
  // EXP đã lưu trên máy theo bảng hiện hành (bảng đổi ở V8.2: bài dài nhiều EXP hơn, sa bàn 30, thông thạo triều đại 100).
  function giaTri(k) {
    if (k.startsWith('t:')) return (B.trieu_dai || {})[k.slice(2)] ? ((B.quy_tac || {}).thuong_trieu_dai || 50) : null;
    const r = chuan(k); return r && r[0] === k ? r[1] : null;
  }
  function tinhLai() {
    let doi = false;
    for (const [k, v] of Object.entries(KHOA.khoa)) { const g = giaTri(k); if (g != null && g !== v) { KHOA.khoa[k] = g; doi = true; } }
    if (doi) ghi(KHOA);
  }
  const tong = () => Object.values(KHOA.khoa).reduce((a, b) => a + b, 0);
  function cap(t) {
    if (t == null) t = tong();
    const ds = (B && B.cap) || []; let i = 0;
    ds.forEach((c, j) => { if (t >= c.exp) i = j; });
    return { bac: i + 1, ...(ds[i] || { ten: '', exp: 0 }), tiep: ds[i + 1] || null, tong: t, ds };
  }
  // Thưởng triều đại (trên máy; máy chủ tính lại khi đăng nhập).
  function thuongTrieuDai(moi) {
    const them = {}, td = (B && B.trieu_dai) || {}, thuong = (B.quy_tac || {}).thuong_trieu_dai || 50;
    for (const [d, ds] of Object.entries(td)) {
      const k = 't:' + d;
      if (KHOA.khoa[k] || them[k]) continue;
      if (!moi.some((x) => x === 'b:' + d || ds.includes(x.slice(2)))) continue;
      if (KHOA.khoa['b:' + d] && ds.every((x) => KHOA.khoa['b:' + x])) them[k] = thuong;
    }
    return them;
  }

  /* ---------- máy chủ ---------- */
  async function goi(body) {
    const r = await fetch(GOC + 'api/v6/tien-do', {
      method: body ? 'POST' : 'GET', credentials: 'same-origin', cache: 'no-store',
      headers: { 'x-hls': '1', ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined,
    });
    if (!r.ok) throw new Error('tien-do ' + r.status);
    return r.json();
  }
  async function hoiMayChu() {
    if (!WEB) { may = { dang_nhap: false }; return; }
    try {
      const j = await goi();
      if (!j || !j.khoa) {                                   // khách
        if (KHOA.chu) { KHOA = { v: 1, chu: null, khoa: {}, cho: [] }; ghi(KHOA); }   // vừa đăng xuất: không để tiến độ của tài khoản lại máy
        may = { dang_nhap: false }; return;
      }
      may = { dang_nhap: true };
      if (KHOA.chu == null && Object.keys(KHOA.khoa).length) {   // tiến độ khách → gộp vào tài khoản
        KHOA.cho = [...new Set([...(KHOA.cho || []), ...Object.keys(KHOA.khoa)])];
      }
      const giu = {}; for (const k of KHOA.cho || []) { const g = giaTri(k); if (g != null && !j.khoa[k]) giu[k] = g; }
      KHOA.chu = 1; KHOA.khoa = { ...giu, ...j.khoa }; ghi(KHOA);
      if ((KHOA.cho || []).length) await dongBo();
    } catch (_) { may = { dang_nhap: false }; }
  }
  let dangGui = null;
  function dongBo() {
    if (!may || !may.dang_nhap || !(KHOA.cho || []).length) return Promise.resolve();
    if (dangGui) return dangGui;
    const gui = KHOA.cho.slice(0, 1000);
    let conGui = false;
    dangGui = goi({ khoa: gui }).then((j) => {
      // "hoan": quá mức EXP trong ngày của máy chủ — giữ trong hàng chờ (và vẫn hiện trên máy), gửi lại lần sau.
      const hoan = new Set(j.hoan || []);
      KHOA = doc(); KHOA.cho = (KHOA.cho || []).filter((k) => !gui.includes(k) || hoan.has(k));
      conGui = KHOA.cho.some((k) => !hoan.has(k));
      const giu = {}; for (const k of hoan) { const g = giaTri(k); if (g != null) giu[k] = g; }
      const truoc = tong(); KHOA.khoa = { ...giu, ...j.khoa }; ghi(KHOA);
      if (tong() !== truoc) baoDoi();
    }).catch(() => {}).finally(() => { dangGui = null; if (conGui && may.dang_nhap) setTimeout(dongBo, 4000); });
    return dangGui;
  }

  /* ---------- ghi nhận ---------- */
  function xong(khoa, nhan) {
    if (!B) { san.then(() => xong(khoa, nhan)); return 0; }
    KHOA = doc();
    const truoc = cap();
    let cong = 0; const moi = [];
    for (const k of [].concat(khoa)) {
      const r = chuan(k); if (!r || KHOA.khoa[r[0]]) continue;
      KHOA.khoa[r[0]] = r[1]; cong += r[1]; moi.push(r[0]);
    }
    if (!moi.length) return 0;
    const th = thuongTrieuDai(moi);
    for (const [k, e] of Object.entries(th)) { KHOA.khoa[k] = e; cong += e; }
    if (may && may.dang_nhap) KHOA.cho = [...new Set([...(KHOA.cho || []), ...moi])];
    ghi(KHOA);
    thongBao('+' + cong + ' EXP', nhan || '');
    for (const k of Object.keys(th)) thongBao('+' + th[k] + ' EXP', 'Thông thạo ' + tenTrieuDai(k.slice(2)), 'thuong');
    const sau = cap();
    if (sau.bac > truoc.bac) setTimeout(() => thongBao('🎓 Đỗ ' + sau.ten + '!', sau.mo_ta || 'Chúc mừng bạn lên cấp mới.', 'cap', sau.anh), 900);
    baoDoi(); dongBo();
    return cong;
  }
  let tenTd = null;
  function tenTrieuDai(d) {
    try { if (!tenTd && window.HLS_DUONG_DAN) tenTd = Object.fromEntries(HLS_DUONG_DAN.tatCa().map((m) => [m.duong, m.ten])); } catch (_) {}
    return (tenTd && tenTd[d]) || 'một triều đại';
  }
  function baoDoi() { for (const f of nguoiNghe) { try { f(api); } catch (e) { console.warn(e); } } }

  /* ---------- thông báo +EXP ---------- */
  function thongBao(lon, nho, kieu, anh) {
    if (!document.body) return;
    let hop = document.getElementById('hlsExpHop');
    if (!hop) {
      const css = document.createElement('style');
      css.textContent = '#hlsExpHop{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(24px + env(safe-area-inset-bottom));z-index:2147482000;display:grid;gap:8px;pointer-events:none;width:max-content;max-width:calc(100vw - 24px)}'
        + '#hlsExpHop .t{display:flex;align-items:center;gap:10px;background:#17232a;color:#f1e6cf;border:1px solid rgba(217,180,110,.6);border-radius:12px;padding:9px 16px 9px 12px;'
        + 'font:600 14px/1.35 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 10px 28px rgba(0,0,0,.35);animation:hlsExpVao .35s ease-out both}'
        + '#hlsExpHop .t b{color:#e8bf6f;font-size:16px;white-space:nowrap}#hlsExpHop .t span{font-weight:500;opacity:.9;max-width:52vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
        + '#hlsExpHop .t.cap{background:linear-gradient(135deg,#5b3d12,#2a1d0b);border-color:#e8bf6f;padding:12px 20px 12px 12px;gap:14px}#hlsExpHop .t.cap b{font-size:20px}#hlsExpHop .t.cap span{white-space:normal;max-width:72vw}'
        + '#hlsExpHop .t.thuong{border-color:#7fbf8a}#hlsExpHop .t.di{animation:hlsExpRa .4s ease-in both}'
        + '@keyframes hlsExpVao{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes hlsExpRa{to{opacity:0;transform:translateY(10px)}}'
        + '@media (max-width:760px){#hlsExpHop{bottom:calc(84px + env(safe-area-inset-bottom))}}'
        + 'body.theme-light #hlsExpHop .t:not(.cap){background:#fffaf1;color:#3d3125;border-color:#c99a4a}body.theme-light #hlsExpHop .t:not(.cap) b{color:#8a5a12}'
        + '@media (prefers-reduced-motion:reduce){#hlsExpHop .t,#hlsExpHop .t.di{animation:none}}';
      document.head.appendChild(css);
      hop = document.createElement('div'); hop.id = 'hlsExpHop'; hop.setAttribute('role', 'status'); hop.setAttribute('aria-live', 'polite');
      document.body.appendChild(hop);
    }
    const t = document.createElement('div'); t.className = 't' + (kieu ? ' ' + kieu : '');
    let o = t;
    if (anh) {   // V7.4: thông báo lên cấp kèm ảnh cấp bậc
      const i = document.createElement('img'); i.src = GOC + anh; i.alt = ''; i.width = 64; i.height = 64;
      i.style.cssText = 'width:64px;height:64px;border-radius:50%;object-fit:cover;flex:0 0 auto;border:2px solid #e8bf6f';
      t.appendChild(i); o = document.createElement('div'); o.style.cssText = 'display:grid;gap:2px'; t.appendChild(o);
    }
    const b = document.createElement('b'); b.textContent = lon; o.appendChild(b);
    if (nho) { const s = document.createElement('span'); s.textContent = nho; o.appendChild(s); }
    hop.appendChild(t);
    while (hop.children.length > 3) hop.firstChild.remove();
    setTimeout(() => { t.classList.add('di'); setTimeout(() => t.remove(), 420); }, kieu === 'cap' ? 5200 : 3200);
  }

  /* ---------- sa bàn: thời gian xem thật ---------- */
  function saBanHienTai() {
    if (!location.pathname.includes('/khong-gian/') || !B) return null;
    const goi = new URLSearchParams(location.search).get('goi');
    const thuMuc = (location.pathname.split('/khong-gian/')[1] || '').split('/')[0];
    for (const [ma, s] of Object.entries(B.sa_ban || {})) {
      const h = s.href || '';
      if (goi ? h.includes('goi=' + goi) : (thuMuc && thuMuc !== 'engine' && h.replace(/^khong-gian\//, '').split('/')[0] === thuMuc)) return ma;
    }
    return null;
  }
  function theoDoiSaBan() {
    const ma = saBanHienTai(); if (!ma) return;
    const k = 's:' + ma, can = Math.round((B.sa_ban[ma].phut || 5) * 60);
    if (KHOA.khoa[k]) return;
    let xem = {}; try { xem = JSON.parse(localStorage.getItem(KHO_XEM) || '{}'); } catch (_) {}
    let giay = xem[ma] || 0, dem = 0;
    const id = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      giay++; dem++;
      if (dem % 15 === 0) { try { xem = JSON.parse(localStorage.getItem(KHO_XEM) || '{}'); xem[ma] = giay; localStorage.setItem(KHO_XEM, JSON.stringify(xem)); } catch (_) {} }
      if (giay >= can) { clearInterval(id); xong(k, 'Đã xem sa bàn ' + B.sa_ban[ma].ten); }
    }, 1000);
  }

  /* ---------- Bảo tàng + Bộ đề (sự kiện từ trang) ---------- */
  function ganSuKien(T) {
    let hv = null, hen = null;
    window.addEventListener('hls:hien-vat', (e) => {
      clearTimeout(hen); hv = e.detail || null;
      if (!hv) return;
      const ma = hv;
      hen = setTimeout(() => T.san.then(() => { const b = T.bang(); if (hv === ma) T.xong('k:' + ma, 'Khí tài: ' + ((b.khi_tai[ma] || {}).ten || ma)); }), 10000);
    });
    window.addEventListener('hls:bai-thi', (e) => {
      const ds = ((e.detail && e.detail.dung) || []).map((x) => 'c:' + x);
      T.san.then(() => T.xong(ds, 'Bộ đề ôn Sử · ' + ds.filter((k) => T.exp(k) && !T.co(k)).length + ' câu đúng mới'));
    });
  }

  const api = {
    san, goc: GOC,
    co: (k) => { const r = chuan(k); return !!(r && KHOA.khoa[r[0]]); },
    khoa: (loai, ma) => { const r = chuan(loai + ':' + ma); return r ? r[0] : null; },
    exp: (k) => { const r = chuan(k); return r ? r[1] : 0; },
    xong, tong, cap, ds: () => ({ ...KHOA.khoa }), bang: () => B,
    dangNhap: () => !!(may && may.dang_nhap), dongBo,
    nghe: (f) => { nguoiNghe.push(f); if (B) try { f(api); } catch (_) {} },
    thongBao,
  };
  window.HLS_TIEN_DO = api;
  ganSuKien(api);
  window.addEventListener('hls:tai-khoan', () => { hoiMayChu().then(baoDoi); });
  san.then(theoDoiSaBan);
})();
