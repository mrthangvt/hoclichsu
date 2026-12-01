
  // ---------------------------------------------------------------- ghim tên khí tài, địa danh sự kiện
  GHIM_SAU.push(() => { const gx = (ten, get, dy, xa, cls = 'hero ly') => { const L = addLabel(ten, 0, 0, cls, { grp: 'hero', maxDist: xa }); L.dyn = () => { try { return get(); } catch (e) { return null; } }; L.dy = dy; };
    const bay = (loai) => () => { const L = MBB[loai]; if (!L) return null; for (const m of L) if (m.visible) return m.position; return null; };
    if (!HN || true) { gx('MiG-17 (Không quân nhân dân Việt Nam)', bay('mig17'), 4 * SB, HR ? 9000 : 3000);
      gx('F-8U Crusader (Hải quân Mỹ)', bay('f8'), 4 * SB, HR ? 9000 : 40000, 'hero ly dich'); gx('F-105 Thunderchief (Không quân Mỹ)', bay('f105'), 4 * SB, HR ? 9000 : 40000, 'hero ly dich');
      gx('A-4 Skyhawk (Hải quân Mỹ)', bay('a4'), 4 * SB, HR ? 9000 : 40000, 'hero ly dich'); gx('F-4 Phantom II', bay('f4'), 4 * SB, HN ? 9000 : 40000, 'hero ly dich'); }
    if (HR && HRX.c05) gx('MiG-17 · biên đội Phạm Ngọc Lan', () => { const o = HRX.c05.MG[0]; return o._p && T >= o.t0 && T <= o.t1 ? o._p : null; }, 9, 4000);
    if (B52.length || QB) gx('B-52 (Không quân Mỹ)', () => (B52[0] && B52[0].visible ? B52[0].position : null), 60, 60000, 'hero ly dich');
    if (MIG21.length || HN) gx('MiG-21 (Không quân nhân dân Việt Nam)', () => (MIG21[0] && MIG21[0].visible ? MIG21[0].position : null), 6, 3000);
    if (QB) { gx('Tàu sân bay Mỹ (Hạm đội 7) — vị trí MINH HOẠ', () => (QBX.sb && QBX.sb[0] && QBX.sb[0].m.visible ? QBX.sb[0].m.position : null), 60, 60000, 'hero ly dich');
      gx('Tàu khu trục Mỹ', () => (QBX.kht && QBX.kht[0] && QBX.kht[0].m.visible ? QBX.kht[0].m.position : null), 40, 40000, 'hero ly dich');
      gx('Tàu tuần tiễu Hải quân nhân dân Việt Nam', () => (QBX.tt && QBX.tt[0] && QBX.tt[0].m.visible ? QBX.tt[0].m.position : null), 20, 12000);
      gx('Pháo ven bờ (MINH HOẠ vị trí)', () => (VB[0] ? VB[0].position : null), 6, 2500); gx('Bến phà Gianh (1965 chưa có cầu)', () => (QBX.pha && QBX.pha.m.visible ? QBX.pha.m.position : null), 12, 4000);
      gx('Cầu phao (MINH HOẠ)', () => (QBX.phao && QBX.phao.visible && QBX.phaoP ? QBX.phaoP[0].clone().lerp(QBX.phaoP[1], 0.5).setY(tideNow) : null), 6, 3000);
      gx('Đoàn xe vận tải', () => { for (const X of DOAN) for (const o of X.xe) if (o.visible) return o.position; return null; }, 5, 3000);
      gx('Kho xăng dầu (MINH HOẠ)', () => QBX.kxC || null, 20, 8000); gx('Doanh trại (MINH HOẠ vị trí)', () => QBX.dtC || null, 14, 8000); gx('Cầu trên Quốc lộ 1 (MINH HOẠ)', () => QBX.cauC || null, 10, 3000);
      gx('Đoàn tàu Bắc – Nam', () => { const X = TAUHOA[0] || TAUHOA[1]; return X && X.m[0].visible ? X.m[0].position : null; }, 7, 3000); }
    if (HR) { gx('Cầu Hàm Rồng (khánh thành 19/5/1964)', () => HRX.cauTam || null, 22, 9000); gx('Đoàn tàu', () => { const X = TAUHOA[0]; return X && X.m[0].visible ? X.m[0].position : null; }, 7, 3000); }
    gx('Pháo cao xạ 37 mm', () => (CX[0] ? CX[0].position : null), 5, 2500); gx('Súng máy phòng không 12,7 mm (dân quân, tự vệ)', () => (DS[0] ? DS[0].position : null), 3, 1200);
    for (const [k, T_] of Object.entries(TD)) if (T_.ten) gx(T_.ten, () => T_.c.clone().setY(T_.c.y + 12), 0, 9000);
    if (RADA[0]) gx('Xe ra-đa (mẫu MINH HOẠ)', () => RADA[0].position, 12, 3000);
    if (HN && HNX.mig17) gx('MiG-17 · sân bay Nội Bài (Trung đoàn 921)', () => (trong(T, 'C02') ? HNX.migNB : null), 6, 1500);
    if (HRX.nm) gx('Nhà máy (MINH HOẠ)', () => HRX.nm, 30, 6000);
  });
  /* film: ghim địa danh chỉ hiện ở cú đại toàn (đỡ rối hình) */
  GHIM_SAU.push(() => { for (const L of labels) if (L.grp === 'key' && !L.show) L.show = () => appMode !== 'film' || shotAt(T).size === 'Đại toàn'; });

  // ---------------------------------------------------------------- âm thanh: nền theo cảnh, tiếng nổ theo sự kiện, tiếng tên lửa phóng, còi báo động, sóng biển
  window.__ks = { TL, TOP, BOM, viTri, MIGP, TAU, DOAN, TAUHOA, HRX, QBX, HNX, TD, RADA, CX, DS, VB, hG, tide: () => tideNow, KS };
  KS.amPlan = (id, t, u) => {
    if (id === 'C01') return { gio: 0.26, song: t > M('C01', 8) ? 0.3 : 0 };
    if (id === 'C02') return { gio: 0.22 };
    if (id === 'C03') return { gio: 0.12, song: t < M('C03', 3) ? 0.32 : 0.1, maybaynb: t > M('C03', 4) && t < M('C03', 7) ? 0.32 : 0, lua: t > M('C03', 6) ? 0.15 : 0 };
    if (id === 'C04') return { gio: 0.12, maybaynb: t > M('C04', 2) && t < M('C04', 9) ? 0.3 : 0, lua: t > M('C04', 5) ? 0.12 : 0 };
    if (id === 'C05') return { gio: 0.12, maybaynb: t > M('C05', 5) ? 0.22 : 0 };
    if (id === 'C06') return { gio: 0.18 };
    if (id === 'C07') return { gio: 0.14, maybaynb: t > M('C07', 10) && t < M('C07', 15) ? 0.4 : 0, lua: t > M('C07', 12) ? 0.4 : 0 };
    if (id === 'C08') return { gio: 0.2, song: t > M('C08', 4) && t < M('C08', 6) ? 0.2 : 0 };
    if (id === 'C09') return { gio: 0.1, maybaynb: t > M('C09', 3) && t < M('C09', 9) ? 0.22 : 0 };
    if (id === 'C10') return { gio: 0.12, song: 0.36 };
    if (id === 'C11') return { gio: 0.18 };
    return { gio: 0.26 }; };
  KS.amThem = (p, cp) => { let mb = 0; for (const k of Object.keys(MBB)) for (const o of MBB[k]) if (o.visible) mb = Math.max(mb, clamp(1.1 - cp.distanceTo(o.position) / (1500 * SB), 0, 1));
    for (const o of [...B52, ...MIG21]) if (o.visible) mb = Math.max(mb, clamp(1.1 - cp.distanceTo(o.position) / (2500 * SB), 0, 1));
    p.maybay = Math.max(p.maybay || 0, 0.75 * mb);
    let xe = 0; for (const X of DOAN) for (const o of X.xe) if (o.visible) xe = Math.max(xe, clamp(1 - cp.distanceTo(o.position) / 260, 0, 1));
    for (const X of TAUHOA) if (X.m[0].visible) xe = Math.max(xe, 0.8 * clamp(1 - cp.distanceTo(X.m[0].position) / 400, 0, 1));
    p.oto = Math.max(p.oto || 0, 0.8 * xe); return p; };
  KS.amMoc = () => { const L = [], cp = camera.position, vol = (p, r) => clamp(1.15 - cp.distanceTo(p) / r, 0, 1), xa = QB ? 60000 : 9000;
    for (const e of TL) { const v = vol(e.b.position, xa); if (v > 0.05) L.push([e.t0, 'vut', 0.9 * v]); const tp = viTri(e.o, e.i, e.tHit), v2 = vol(tp, xa * 1.5), tre = Math.min(3, cp.distanceTo(tp) / 340);
      if (v2 > 0.05) L.push([e.tHit + tre, 'no', 0.8 * v2]); if (e.trung) L.push([e.tHit + tre + 0.05, 'nongan', Math.max(0.45, v2)]); }
    for (const b of BOM) { if (Math.abs(b.t - T) > 30) continue; const v = vol(b.p, xa); if (v > 0.08 && L.length < 400) L.push([b.t + Math.min(2.5, cp.distanceTo(b.p) / 340), 'no', 0.55 * v]); }
    for (const b of BV) { if (Math.abs(b.t - T) > 30) continue; const v = vol(b.p, xa * 1.2); if (v > 0.05) L.push([b.t - 1.3, 'bomroi', Math.max(0.35, 0.9 * v)]); }
    for (const o of TOP) for (const ch of o.chet) { L.push([ch.t, 'nongan', 0.6]); L.push([ch.tRoi + 0.25, 'no', Math.max(0.35, vol(ch.roi, xa))]); }
    for (const o of MIGP) if (o.chet) { L.push([o.chet.t, 'nongan', 0.6]); L.push([o.chet.t + 9.2, 'no', Math.max(0.35, vol(o.chet.roi, xa))]); }
    for (const b of QBX.banHam || []) { const v = vol(tauVT(b.S, b.t), 30000); if (v > 0.05) L.push([b.t, 'daibac', 0.7 * v]); }
    for (const b of QBX.venBan || []) L.push([b.t, 'daibac', 0.55]);
    if (HN) L.push([M('C02', 5) - 0.5, 'coibd', 0.35]); if (QB) L.push([M('C08', 1) - 0.3, 'coibd', 0.4], [M('C03', 7) - 0.5, 'coibd', 0.35]); if (HR) L.push([M('C05', 6) - 1, 'coibd', 0.35]);
    return L; };
  KS.amLap = () => HR ? [[M('C05', 6), M('C05', 13), 'daibac', 0.3, 1.4, 1.4], [M('C05', 14), M('C05', 15), 'daibac', 0.28, 1.6, 1.6]]
    : QB ? [[M('C03', 8), M('C03', 11), 'daibac', 0.3, 1.4, 1.4], [M('C04', 4), M('C04', 8), 'daibac', 0.26, 1.6, 1.6], [M('C10', 5), M('C10', 7), 'daibac', 0.3, 1.2, 1.2], [M('C11', 9), M('C11', 11), 'daibac', 0.26, 1.6, 1.6]]
    : [[M('C06', 10), M('C06', 12), 'daibac', 0.26, 1.6, 1.6], [M('C09', 4), M('C09', 9), 'daibac', 0.3, 1.2, 1.4]];
  /* điểm xuất phát khi Khám phá / đi bộ: trên đất, gần chủ thể chính của tầng */
  { const p = HR ? (HRX.cauP ? HRX.cauP[0].clone().add(V3(-40, 0, 0)) : PM('hamrong')) : QB ? dpos('donghoi', -1500, -4500) : PM('hoankiem').clone().add(V3(120, 0, 60)); lenDat(p, 600); KS.diBo = [p.x, p.z]; }
  /* anh Thắng 26/11: bỏ chữ "CẦN ĐỐI CHIẾU TƯ LIỆU" ở góc thẻ tên — chỗ đó đặt nút trở về Trang chủ (địa chỉ: pack.json › ui.trangChu, mặc định "/") */
  KS.veTrang = () => { const u = (PACK.ui && PACK.ui.trangChu) || '/', ngoai = window.parent !== window && window.parent.__doiTang;
    if (ngoai) { if (/^https?:/.test(u)) window.open(u, '_blank', 'noopener'); else window.parent.__doiTang(''); } else location.href = u; };
  { const tag = document.querySelector('.card.title .tag'); if (tag) { const b = document.createElement('button'); b.id = 'btTrangChu'; b.type = 'button'; b.textContent = '⌂ Trang chủ'; b.title = 'Về Trang chủ'; b.onclick = () => KS.veTrang(); tag.replaceWith(b); } }
  hoBomTao();
}
