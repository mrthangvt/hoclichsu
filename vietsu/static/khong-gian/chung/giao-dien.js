/* Học Lịch Sử — giao diện chung các sa bàn 3D, V8.4 (03/12/2026). Đi cùng giao-dien.css.
   1) Gắn lớp html.hls-gd (bản cũ: thêm ?gd=cu vào địa chỉ để so sánh).
   2) Nhãn "Tái dựng mô phỏng" viết thường như câu (chữ tiêu đề có chân: font/ trong giao-dien.css).
   3) Bỏ emoji đứng đầu nhãn nút (🎬 Phim tự động → Phim tự động) — kể cả nhãn do mã đổi về sau. Nút chỉ có biểu tượng thì giữ.
   4) Bảng "Tư liệu" của sa bàn: thêm đường dẫn tới trang Nguồn & phương pháp và Báo sai sót (báo ở chân trang website,
      KHÔNG đặt biểu mẫu trong sa bàn — chủ dự án, 03/12/2026).
   5) Nút "Chất lượng cao" (bộ máy có window.HLS_3D): lưu lựa chọn, tải lại sa bàn tại đúng thời điểm đang xem. */
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  if (q.get('gd') === 'cu') return;
  const H = document.documentElement;
  H.classList.add('hls-gd');

  // ---- 2. nhãn "Tái dựng mô phỏng": bộ máy cũ viết IN HOA bằng mã → viết thường như câu
  function nhan() {
    document.querySelectorAll('.title .tag, .tag').forEach((t) => {
      const s = t.textContent.trim();
      if (s.length > 8 && s === s.toLocaleUpperCase('vi') && /[A-ZÀ-Ỹ]/.test(s)) {
        const goc = window.__SB && window.__SB.pack && window.__SB.pack.label;
        t.textContent = goc && goc.toLocaleUpperCase('vi') === s ? goc : s.charAt(0) + s.slice(1).toLocaleLowerCase('vi');
      }
    });
  }

  // ---- 3. bỏ emoji đầu nhãn
  const EMO = /^\s*(?:[\p{Extended_Pictographic}←-⇿⌀-⏿■-◿☀-➿⬀-⯿][︎️‍]?)+\s*/u;
  const CHON = '#btVao, .chip, .modes button, .views button, .acts button, .tabs button, #ldgo button, .sb-chip, .sb-btn, .row button, #pad .wide, .picker h3';
  function sach(el) {
    if (!el || el.dataset.gdGiu) return;
    for (const n of el.childNodes) {
      if (n.nodeType !== 3) { if (n.nodeType === 1 && /^(I|SPAN)$/.test(n.tagName) && EMO.test(n.textContent) && !n.textContent.replace(EMO, '').trim() && el.textContent.replace(n.textContent, '').trim()) n.style.display = 'none'; continue; }
      if (!n.textContent.trim()) continue;
      if (EMO.test(n.textContent)) {
        const moi = n.textContent.replace(EMO, '');
        if (moi.trim() || el.textContent.replace(n.textContent, '').trim()) n.textContent = moi;   // còn chữ → bỏ biểu tượng
      }
      break;   // chỉ xét đoạn chữ đầu tiên
    }
  }
  const quet = (goc) => { try { (goc.querySelectorAll ? goc : document).querySelectorAll(CHON).forEach(sach); if (goc.matches && goc.matches(CHON)) sach(goc); } catch (e) { /* bỏ qua */ } };
  let cho = 0;
  const mo = new MutationObserver((ds) => {
    for (const d of ds) {
      if (d.type === 'characterData') { const el = d.target.parentElement; if (el && el.matches && el.matches(CHON)) sach(el); }
      else d.addedNodes.forEach((n) => { if (n.nodeType === 1) quet(n); else if (n.nodeType === 3 && n.parentElement && n.parentElement.matches(CHON)) sach(n.parentElement); });
    }
    if (!cho) cho = requestAnimationFrame(() => { cho = 0; themNguon(); nhan(); });
  });
  function batDau() {
    quet(document);
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    themNguon(); nhan(); themNutChatLuong();
  }

  // ---- 4. bảng Tư liệu → Nguồn & phương pháp
  const TREN_WEB = /^https?:$/.test(location.protocol) && location.pathname.includes('/khong-gian/') && !/claude/.test(location.hostname);
  const TRANG_NGUON = (TREN_WEB ? location.pathname.split('/khong-gian/')[0] + '/' : 'https://hoclichsu.com/') + 'nguon-va-phuong-phap/';
  function themNguon() {
    document.querySelectorAll('.docs, #docs, #tulieu, .tu-lieu').forEach((d) => {
      if (d.hidden || d.querySelector('.gd-nguon') || !d.textContent.trim()) return;
      const p = document.createElement('p'); p.className = 'gd-nguon';
      p.innerHTML = 'Sa bàn là <b>tái dựng mô phỏng</b> để minh họa. Danh mục nguồn đầy đủ và cách dựng: <a target="_blank" rel="noopener" href="' +
        TRANG_NGUON + '">Nguồn &amp; phương pháp</a>. Thấy chỗ chưa đúng? Bấm <a target="_blank" rel="noopener" href="' + TRANG_NGUON + '#bao-sai-sot">Báo sai sót</a> trên trang đó.';
      (d.querySelector('#docsbody') || d).appendChild(p);
    });
  }

  // ---- 5. nút Chất lượng cao
  function themNutChatLuong() {
    const gan = () => {
      const D = window.HLS_3D; if (!D || document.getElementById('gdChatLuong')) return;
      const hang = document.querySelector('.tools') || document.querySelector('.top .right'); if (!hang) return;
      const b = document.createElement('button'); b.className = 'chip'; b.id = 'gdChatLuong'; b.type = 'button';
      b.setAttribute('aria-pressed', D.cao ? 'true' : 'false');
      b.title = D.cao ? 'Đang ở chất lượng cao (khử răng cưa, độ phân giải 2×, ảnh địa hình gốc). Bấm để về chất lượng thường, nhẹ máy.'
        : 'Chất lượng cao: hình mịn hơn, sắc nét hơn — dành cho máy khoẻ. Sa bàn tải lại tại đúng chỗ đang xem.';
      b.innerHTML = '<span class="gd-dai">Chất lượng cao</span><span class="gd-ngan">HD</span>'; b.dataset.gdGiu = '1';
      b.onclick = () => {
        try { localStorage.setItem('hls_chat_luong', D.cao ? 'thuong' : 'cao'); } catch (e) { /* không lưu được thì thôi */ }
        const u = new URL(location.href);
        try { const t = window.__SB_T ? window.__SB_T() : null; if (t != null) u.searchParams.set('t', (+t).toFixed(2)); } catch (e) { /* không có mốc thời gian */ }
        location.replace(u.toString());
      };
      hang.insertBefore(b, hang.querySelector('#bhide') || null);
      if (D.cao) theoDoiFps(D);
    };
    if (window.HLS_3D) gan(); else addEventListener('hls-3d', () => setTimeout(gan, 0), { once: true });
  }
  // Chất lượng cao mà máy không kham nổi (dưới 22 khung hình/giây suốt 8 giây) → gợi ý về chất lượng thường
  function theoDoiFps(D) {
    let n = 0, t0 = performance.now(), kem = 0, da = false;
    const vong = (t) => {
      n++;
      if (t - t0 >= 2000) { const fps = (n * 1000) / (t - t0); kem = fps < 22 && !document.hidden ? kem + 1 : 0; n = 0; t0 = t;
        if (kem >= 4 && !da) { da = true; const b = document.getElementById('gdChatLuong');
          if (b) { b.title = 'Máy đang chạy chậm ở chất lượng cao — bấm để về chất lượng thường.'; b.style.boxShadow = 'inset 0 -2px 0 #c9705a'; } } }
      if (!da) requestAnimationFrame(vong);
    };
    requestAnimationFrame(vong);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', batDau); else batDau();
})();
