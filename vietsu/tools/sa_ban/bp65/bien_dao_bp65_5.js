
  // ---------------------------------------------------------------- lớp phủ: thẻ bản đồ (nền địa hình miền Bắc từ DEM), màn hình ra-đa (mô phỏng), thẻ số liệu có nguồn, thẻ chữ 31/3/1968, tựa đề cuối
  const OV = document.createElement('div'); OV.id = 'dbOv'; document.body.append(OV);
  const st = document.createElement('style'); st.textContent = `#dbOv{position:fixed;inset:0;pointer-events:none;z-index:28}
#dbOv .k{position:absolute;opacity:0;transition:opacity .7s;color:#f3ead6;font-family:'Be Vietnam Pro',system-ui,sans-serif;text-shadow:0 1px 4px rgba(0,0,0,.8)}
#dbOv .k.on{opacity:1}
#dbOv .ra{left:50%;top:46%;transform:translate(-50%,-50%);width:min(60vh,72vw);background:rgba(6,14,10,.88);border:1px solid #3e6b4a;border-radius:14px;padding:10px 10px 8px;box-shadow:0 10px 40px rgba(0,0,0,.6)}
#dbOv .ra canvas{width:100%;aspect-ratio:1;display:block;border-radius:50%}
#dbOv .ra p{margin:6px 4px 0;font-size:12px;color:#9fcfa9;text-align:center}
#dbOv .bd{left:50%;top:45%;transform:translate(-50%,-50%);width:min(720px,86vw);background:rgba(24,20,15,.92);border:1px solid #c9a24a;border-radius:14px;padding:12px 14px}
#dbOv .bd svg{width:100%;height:auto;max-height:64vh;display:block;border-radius:8px;margin:0 auto}
#dbOv .bd{width:auto;max-width:min(720px,86vw)}
#dbOv .bd p,#dbOv .sl p{margin:6px 2px 0;font-size:12px;color:#c9b88f}
#dbOv .bd .dd{opacity:0;transition:opacity .6s}#dbOv .bd .dd.on{opacity:1}
#dbOv .sl{left:50%;transform:translateX(-50%);top:14%;max-width:min(560px,90vw);background:rgba(24,20,15,.9);border:1px solid #c9a24a;border-left:5px solid #c9a24a;border-radius:10px;padding:10px 14px}
#dbOv .sl h4{margin:0 0 4px;font-size:clamp(15px,1.8vw,20px);color:#ffe9a8}
#dbOv .sl .so{font-size:clamp(26px,4vw,46px);font-weight:800;color:#fff;line-height:1.1}
#dbOv .sl .ba{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}#dbOv .sl .ba>div{background:rgba(255,255,255,.05);border-radius:8px;padding:8px;text-align:center}
#dbOv .sl .ba .so{font-size:clamp(22px,3.4vw,40px)}
#dbOv .tc{left:50%;top:42%;transform:translate(-50%,-50%);width:min(620px,88vw);background:rgba(14,14,18,.93);border:1px solid #9db8e8;border-radius:12px;padding:16px 20px;text-align:left}
#dbOv .tc h4{margin:0 0 6px;font-size:clamp(16px,2vw,22px);color:#eef3ff}#dbOv .tc .ng{font-size:clamp(20px,2.8vw,32px);font-weight:800;color:#fff;margin:2px 0 8px}#dbOv .tc p{margin:6px 0 0;font-size:13px;color:#c7d3ea}
#dbOv .td{left:50%;top:40%;transform:translate(-50%,-50%);text-align:center;width:92vw}
#dbOv .td b{display:block;font-size:clamp(26px,5.4vw,72px);font-weight:800;color:#ffe9a8;letter-spacing:.03em;line-height:1.1}
#dbOv .td i{display:block;margin-top:10px;font-style:normal;font-size:clamp(15px,2vw,24px);color:#f3ead6}
@media (max-width:700px){#dbOv .sl{top:16%}}`;
  document.head.append(st);
  const the = (cls, html) => { const d = document.createElement('div'); d.className = 'k ' + cls; d.innerHTML = html; OV.append(d); return d; };
  const raEl = the('ra', '<canvas width="520" height="520"></canvas><p></p>'), raCv = raEl.querySelector('canvas'), raCx = raCv.getContext('2d');
  const RA = { 'C02-02': ['Màn hiện sóng ra-đa cảnh giới — MÔ PHỎNG (không phải thông số thật)', 0, 4], 'C06-03': ['Màn hình điều khiển tên lửa: bám mục tiêu, lệnh phóng — MÔ PHỎNG', 0, 4], 'C09-02': ['Ra-đa phát hiện nhiều tốp mục tiêu — MÔ PHỎNG', 0, 8] };
  const raVe = (t, nh, nt) => { const W = 520, c = raCx, r = W / 2; c.fillStyle = '#031208'; c.fillRect(0, 0, W, W);
    c.strokeStyle = 'rgba(80,200,120,.35)'; c.lineWidth = 1; for (let k = 1; k <= 4; k++) { c.beginPath(); c.arc(r, r, r * k / 4.2, 0, 7); c.stroke(); }
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; c.beginPath(); c.moveTo(r, r); c.lineTo(r + Math.cos(a) * r, r + Math.sin(a) * r); c.stroke(); }
    const sw = (t * 1.6) % (Math.PI * 2);
    for (let k = 0; k < 40; k++) { const a = sw - k * 0.02; c.strokeStyle = `rgba(90,255,140,${0.5 * (1 - k / 40)})`; c.beginPath(); c.moveTo(r, r); c.lineTo(r + Math.cos(a) * r, r + Math.sin(a) * r); c.stroke(); }
    for (let j = 0; j < nt; j++) { const d = r * (0.85 - ((t * 0.02 + j * 0.07) % 0.6)), a = -0.9 + j * 0.23 + Math.sin(j) * 0.1; const sang = Math.max(0, Math.cos(sw - a)) ** 30; c.fillStyle = `rgba(200,255,210,${0.35 + 0.65 * sang})`; c.beginPath(); c.arc(r + Math.cos(a) * d, r + Math.sin(a) * d, 4, 0, 7); c.fill(); } };
  /* thẻ bản đồ: nền là ảnh địa hình miền Bắc dựng từ DEM (props/ban-do-mien-bac.jpg, khung ảnh IMG); toàn Việt Nam dùng đường bờ biển giản lược (MINH HOẠ) */
  const IMG = { s: 14.9495, n: 23.4505, w: 101.4293, e: 110.3707, src: PU('props/ban-do-mien-bac.jpg') };
  const IMG_VN = { s: 8.0, n: 24.0, w: 100.5, e: 116.5, src: PU('props/ban-do-viet-nam.jpg') };
  const BO = [[23.0, 106.8], [21.6, 108.0], [21.0, 107.3], [20.7, 106.8], [20.3, 106.6], [19.9, 106.1], [19.5, 105.8], [18.9, 105.7], [18.2, 106.4], [17.5, 106.6], [16.7, 107.3], [16.1, 108.2], [15.3, 108.9], [14.0, 109.2], [12.7, 109.4], [11.6, 109.1], [10.7, 107.9], [10.4, 106.8], [9.5, 106.5], [8.6, 104.8], [10.0, 104.8], [10.5, 104.0], [11.6, 103.0], [12.6, 101.4], [13.4, 100.9], [12.9, 100.0], [11.0, 99.5]];
  const svgMap = (lat0, lat1, lon0, lon1, o = {}) => { const W = 820, Hh = Math.round(820 * (lat1 - lat0) / (lon1 - lon0) * 1.06), X = (lo) => (lo - lon0) / (lon1 - lon0) * W, Y = (la) => (lat1 - la) / (lat1 - lat0) * Hh;
    let s = `<svg viewBox="0 0 ${W} ${Hh}"><defs><marker id="mt" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#fff"/></marker></defs><rect width="${W}" height="${Hh}" fill="#25343d"/>`;
    const I = o.anh === 'vn' ? IMG_VN : IMG;
    if (o.anh) s += `<image href="${I.src}" x="${X(I.w)}" y="${Y(I.n)}" width="${X(I.e) - X(I.w)}" height="${Y(I.s) - Y(I.n)}" preserveAspectRatio="none"/>`;
    if (o.anh === 'vn') s += `<text x="${X(111.9)}" y="${Y(17.4)}" fill="#e8dcbf" font-size="15" text-anchor="middle">Quần đảo Hoàng Sa</text><text x="${X(114.3)}" y="${Y(11.9)}" fill="#e8dcbf" font-size="15" text-anchor="middle">Quần đảo Trường Sa</text>`;
    else s += `<path d="M${BO.map(([la, lo]) => X(lo).toFixed(1) + ',' + Y(la).toFixed(1)).join(' L')} L${X(lon0 - 1)},${Y(lat0 - 2)} L${X(lon0 - 1)},${Y(lat1 + 1)} L${X(106.8)},${Y(lat1 + 1)} Z" fill="#6f6b52" stroke="#c9b88f" stroke-width="1.5"/>`;
    for (const [la, ten, mau = '#ffe9a8', net = '8 6'] of o.vt || []) s += `<line x1="0" y1="${Y(la)}" x2="${W}" y2="${Y(la)}" stroke="${mau}" stroke-width="2.5" stroke-dasharray="${net}"/><text x="${W - 8}" y="${ten.length > 20 ? Y(la) + 24 : Y(la) - 8}" fill="${mau}" font-size="18" font-weight="700" text-anchor="end">${ten}</text>`;
    for (const [la0_, la1_, mau] of o.vung || []) s += `<rect x="0" y="${Y(la1_)}" width="${W}" height="${Y(la0_) - Y(la1_)}" fill="${mau}"/>`;
    for (const [la, lo, la2, lo2, cls = ''] of o.mui || []) s += `<line class="${cls}" x1="${X(lo)}" y1="${Y(la)}" x2="${X(lo2)}" y2="${Y(la2)}" stroke="#fff" stroke-width="4" stroke-dasharray="14 8" opacity=".9" marker-end="url(#mt)"/>`;
    for (const [pts, cls = ''] of o.duong || []) s += `<polyline class="${cls}" points="${pts.map(([la, lo]) => X(lo).toFixed(1) + ',' + Y(la).toFixed(1)).join(' ')}" fill="none" stroke="#ffcf6a" stroke-width="5" stroke-dasharray="12 6" marker-end="url(#mt)"/>`;
    for (const [la, lo, ten, mau, dx = 10, cls = ''] of o.diem || []) s += `<g class="${cls}"><circle cx="${X(lo)}" cy="${Y(la)}" r="8" fill="${mau}" stroke="#fff" stroke-width="2"/><text x="${X(lo) + dx}" y="${Y(la) - 10}" fill="#fff" font-size="20" font-weight="700" ${dx < 0 ? 'text-anchor="end"' : ''} style="paint-order:stroke;stroke:#000;stroke-width:3px">${ten}</text></g>`;
    for (const [la, lo, mau] of o.loang || []) s += [0, 1, 2].map((k) => `<circle cx="${X(lo)}" cy="${Y(la)}" r="8" fill="none" stroke="${mau}" stroke-width="3"><animate attributeName="r" values="8;54" dur="2.4s" begin="${k * 0.8}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.95;0" dur="2.4s" begin="${k * 0.8}s" repeatCount="indefinite"/></circle>`).join('');
    return s + (o.chu ? `<text x="12" y="${Hh - 12}" fill="#e8dcbf" font-size="15" style="paint-order:stroke;stroke:#000;stroke-width:3px">${o.chu}</text>` : '') + '</svg>'; };
  const DO = '#c0392b', XA = '#3b6fb6';
  const BD = {
    'C01-01': the('bd', svgMap(8.0, 24.0, 100.5, 116.5, { anh: 'vn', vt: [[17.0, 'Vĩ tuyến 17 — giới tuyến quân sự tạm thời']], diem: [[21.03, 105.85, 'Hà Nội', DO], [10.78, 106.70, 'Sài Gòn', XA], [17.0, 107.05, 'Cầu Hiền Lương', '#ffe9a8']],
      chu: 'Sơ đồ giản lược — không theo tỉ lệ chính xác' }) + '<p>Năm 1965: miền Bắc xã hội chủ nghĩa và miền Nam ngăn cách ở vĩ tuyến 17 theo Hiệp định Genève (1954).</p>'),
    'C04-01': the('bd', svgMap(16.4, 22.8, 102.0, 109.6, { anh: true, vt: [[17.0, 'Vĩ tuyến 17']], diem: [[21.03, 105.85, 'Hà Nội', DO], [17.70, 106.47, 'Sông Gianh', DO, 10], [19.86, 105.80, 'Hàm Rồng', DO], [18.68, 105.68, 'Vinh', DO, -12], [17.47, 106.62, 'Đồng Hới', DO, 12]],
      mui: [[18.3, 108.6, 17.75, 106.6], [19.4, 108.8, 18.75, 105.8, 'dd d2'], [20.2, 108.9, 19.9, 105.9, 'dd d3'], [16.6, 104.2, 18.6, 105.5, 'dd d4'], [17.3, 103.0, 20.5, 105.2, 'dd d5']],
      chu: 'Hướng tập kích MINH HOẠ: không quân hải quân từ vịnh Bắc Bộ, không quân từ Thái Lan qua Lào — không phải tuyến bay thật' }) + '<p>Chiến dịch Sấm Rền (Rolling Thunder) từ 2/3/1965 — các đợt không kích mở rộng dần về phía Bắc.</p>'),
    'C07-01': the('bd', svgMap(16.4, 22.8, 102.0, 109.6, { anh: true, diem: [[21.03, 105.85, 'Hà Nội', DO, 10, 'dd p1'], [20.86, 106.68, 'Hải Phòng', DO, 10, 'dd p2'], [21.59, 105.85, 'Thái Nguyên', DO, 10, 'dd p3'], [19.81, 105.78, 'Thanh Hóa', DO, -12, 'dd p4'], [18.68, 105.68, 'Nghệ An', DO, -12, 'dd p5'], [17.66, 105.78, 'Đèo Mụ Giạ', '#ffe9a8', -12, 'dd p6']],
      chu: 'Một số trọng điểm bị đánh phá năm 1966 — sơ đồ giản lược' }) + '<p>Năm 1966: khu công nghiệp, nhà máy điện, mỏ than, đường sắt, kho xăng dầu, tuyến giao thông trở thành trọng điểm không kích.</p>'),
    'C08-04': the('bd', svgMap(14.6, 22.0, 101.8, 109.4, { anh: true, diem: [[21.03, 105.85, 'Hà Nội', DO], [17.66, 105.78, 'Đèo Mụ Giạ', '#ffe9a8', -12], [17.47, 106.62, 'Quảng Bình', DO, 12]],
      duong: [[[[21.0, 105.85], [19.8, 105.78], [18.7, 105.7], [17.75, 106.3], [17.66, 105.78], [16.8, 106.2], [15.6, 106.8], [14.9, 107.6]]]], vt: [[17.0, 'Vĩ tuyến 17', '#ffe9a8']],
      chu: 'Tuyến vận tải chiến lược Trường Sơn — hướng chung MINH HOẠ, không phải tuyến đường thật' }) + '<p>Hàng hoá từ hậu phương miền Bắc qua Quân khu 4, vượt Trường Sơn vào chiến trường miền Nam.</p>'),
    'C09-01': the('bd', svgMap(19.8, 22.4, 104.2, 107.6, { anh: true, diem: [[21.03, 105.85, 'Hà Nội', DO], [20.86, 106.68, 'Hải Phòng', DO]], loang: [[21.03, 105.85, '#ff5a3c'], [20.86, 106.68, '#ff5a3c']],
      mui: [[21.9, 104.4, 21.15, 105.6], [20.0, 107.5, 20.85, 106.55], [20.3, 104.4, 20.95, 105.7], [21.9, 107.4, 21.1, 106.0]], chu: 'Hướng tiếp cận MINH HOẠ — sơ đồ giản lược' }) + '<p>Năm 1967: Mỹ tăng cường tiến công các trung tâm công nghiệp, giao thông quanh Hà Nội, Hải Phòng.</p>'),
    'C10-01': null,
    'C11-01': the('bd', svgMap(8.0, 24.0, 100.5, 116.5, { anh: 'vn', diem: [[10.78, 106.70, 'Sài Gòn', '#ff5a3c', 10, 'dd m1'], [16.46, 107.59, 'Huế', '#ff5a3c', 10, 'dd m2'], [16.05, 108.21, 'Đà Nẵng', '#ff5a3c', 10, 'dd m3'], [21.03, 105.85, 'Hà Nội', DO, 10, 'dd m4']],
      loang: [[10.78, 106.70, '#ff5a3c'], [16.46, 107.59, '#ff5a3c']], vt: [[17.0, 'Vĩ tuyến 17', '#ffe9a8']], chu: 'Một số đô thị bị tiến công Tết Mậu Thân 1968 — sơ đồ giản lược' }) + '<p>Xuân Mậu Thân 1968: cuộc Tổng tiến công và nổi dậy ở miền Nam làm rung chuyển chính trường nước Mỹ.</p>'),
    'C11-03': the('bd', svgMap(16.4, 22.8, 102.0, 109.6, { anh: true, vung: [[17.0, 20.0, 'rgba(200,40,30,.22)']], vt: [[20.0, 'Vĩ tuyến 20: Mỹ tuyên bố ngừng ném bom từ đây trở ra (31/3/1968)', '#fff', '10 6'], [17.0, 'Vĩ tuyến 17', '#ffe9a8']],
      diem: [[21.03, 105.85, 'Hà Nội', DO], [19.81, 105.78, 'Thanh Hóa', DO, -12], [18.68, 105.68, 'Vinh', DO, -12], [17.47, 106.62, 'Đồng Hới', DO, 12]], chu: 'Vùng tô đỏ: Quân khu 4 — các đợt không kích, đánh phá của hải quân Mỹ tiếp tục dữ dội' }) + '<p>Sau 31/3/1968, đánh phá tập trung vào địa bàn từ vĩ tuyến 20 trở vào, nhất là các tuyến giao thông chi viện miền Nam.</p>'),
    'C12-04': the('bd', svgMap(16.4, 22.8, 102.0, 109.6, { anh: true, diem: [[21.03, 105.85, 'Hà Nội', DO], [20.86, 106.68, 'Hải Phòng', DO], [19.86, 105.80, 'Hàm Rồng', DO, -12], [17.47, 106.62, 'Quảng Bình', DO, 12], [17.06, 107.0, 'Vĩnh Linh', DO, 12]],
      chu: 'Miền Bắc 1965 – 1968' }) + '<p>Ngày 1/11/1968, Mỹ chấm dứt ném bom miền Bắc.</p>'),
  };
  const tcEl = the('tc', '<h4>Washington, ngày 31 tháng 3 năm 1968</h4><div class="ng">Tổng thống Lyndon B. Johnson tuyên bố hạn chế ném bom miền Bắc</div><p>Ngừng đánh phá từ vĩ tuyến 20 trở ra; đánh phá vẫn tiếp diễn ở phía Nam vĩ tuyến 20.</p><p style="color:#9fb2d6">Thẻ chữ thay cho hình ảnh tư liệu — không dựng lại người thật, không trích lời phát biểu.</p>');
  const sl = (h) => the('sl', h);
  const SL = [
    [M('C03', 12), M('C03', 13) + 3, sl('<h4>Chiến dịch Mũi Lao Lửa · 7 – 11/2/1965</h4><div class="so">4 máy bay Mỹ bị bắn rơi</div><p>Quân và dân Quảng Bình, Vĩnh Linh — theo tổng kết của phía Việt Nam (lời dẫn). Phía Mỹ gọi là Flaming Dart I, II.</p>')],
    [M('C04', 2), M('C04', 3) + 1, sl('<h4>Ngày 2/3/1965 — ngày đầu Chiến dịch Sấm Rền</h4><div class="so">160 lượt máy bay</div><p>tiến công căn cứ hải quân khu vực sông Gianh — theo tài liệu lịch sử quân sự Việt Nam (lời dẫn).</p>')],
    [M('C05', 13), M('C05', 14), sl('<h4>Ngày 3/4/1965 — trận đầu của Không quân nhân dân Việt Nam</h4><div class="so">2 máy bay F-8U bị bắn rơi</div><p>Biên đội MiG-17 Phạm Ngọc Lan, Phan Văn Túc, Hồ Văn Quỳ, Trần Minh Phương — theo tổng kết của phía Việt Nam. Hồ sơ phía Mỹ ghi khác (chiếc F-8 của trung tá Spence Thomas về được tàu) — xem nguồn.</p>')],
    [M('C06', 11), M('C06', 12), sl('<h4>24 – 27/7/1965 — những trận đầu của bộ đội tên lửa</h4><div class="so">10 máy bay Mỹ bị bắn rơi</div><p>Bộ đội tên lửa phối hợp pháo phòng không — theo tổng kết của Báo Quân đội nhân dân (lời dẫn). Trận đầu 24/7/1965 ở vùng trời tây bắc Thủ đô; trận địa trên sa bàn là MINH HOẠ.</p>')],
    [M('C09', 7), M('C09', 8) + 2, sl('<h4>Ngày 19/5/1967 — bảo vệ Hà Nội</h4><div class="so">10 máy bay Mỹ bị bắn rơi</div><p>Theo tổng kết của phía Việt Nam (lời dẫn). Đường bay, điểm rơi trên sa bàn là MINH HOẠ.</p>')],
    [M('C12', 6) + 0.5, M('C12', 9) - 0.3, sl('<h4>Miền Bắc 1965 – 1968 · theo tổng kết của phía Việt Nam</h4><div class="ba"><div><div class="so">3.243</div>máy bay Mỹ bị bắn rơi</div><div><div class="so">363</div>phi công bị bắt</div><div><div class="so">143</div>tàu chiến bị bắn cháy, bắn chìm</div></div><p>Số liệu phía Việt Nam; phía Mỹ công bố số máy bay mất thấp hơn nhiều — xem nguồn.</p>')],
  ];
  const tdEl = the('td', '<b>MIỀN BẮC 1965 – 1968</b><i>Bầu trời rực lửa · Tái dựng mô phỏng · Học Lịch Sử</i>');
  const ovCap = (t, shot) => { const film = appMode === 'film', r = RA[shot.id], on = film && !!r && (shot.id !== 'C02-02' || t < M('C02', 4) - 0.3);
    raEl.classList.toggle('on', on); if (on) { raVe(t, r[1], r[2]); raEl.querySelector('p').textContent = r[0]; }
    for (const [id, el] of Object.entries(BD)) { if (!el) continue; let o = film && shot.id === id; if (id === 'C11-01') o = o && t < M('C11', 4) - 0.2; if (id === 'C12-04') o = o && t < M('C12', 6) + 0.4; el.classList.toggle('on', o);
      if (o) el.querySelectorAll('.dd').forEach((d) => { const m = /\b([dpm])(\d)\b/.exec(d.getAttribute('class')) || []; const k = +m[2];
        const tt = m[1] === 'p' ? M('C07', 3 + k) : m[1] === 'm' ? M('C11', 2) + (k - 1) * 1.6 : M('C04', 3) + (k - 2) * 1.2; d.classList.toggle('on', t >= tt); }); }
    tcEl.classList.toggle('on', film && shot.id === 'C11-02');
    for (const [a, b, el] of SL) el.classList.toggle('on', film && t >= a && t < b);
    tdEl.classList.toggle('on', film && t >= M('C12', 9) && t < H('C12').t1); };
