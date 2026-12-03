#!/usr/bin/env python3
"""Học Lịch Sử V7.0 — bảng EXP và cấp bậc khoa cử cho hệ thống tiến độ học tập.

    python3 vietsu/tools/build_v59.py            # (nếu chưa có Viet_Su_Timeline_V5.9_Offline.html)
    python3 vietsu/tools/xuat_bang_exp.py [thư mục site] [--tinh-lai-cap]

Ra: vietsu/static/v70/bang-exp.json — trình duyệt (static/v70.js, khong-gian/chung/tien-do.js) và máy chủ
(vs_tien_do.py) đọc cùng một tệp. Chạy lại khi thêm nhân vật, sự kiện, triều đại, sa bàn, khí tài hay câu hỏi.

Nguồn:
  - App (Chrome ẩn): HLS_DUONG_DAN (mọi đường dẫn bài) + details[*].people/events (thành phần của từng triều đại).
  - data/noi_dung_seo.json.gz: số chữ từng bài (tính EXP theo độ dài) và nhận diện bài trùng tên (như build_seo.py).
  - static/v46.js SCENES: sa bàn và độ dài phim (thời gian xem tối thiểu = 70 % phim).
  - static/khong-gian/bao-tang-quan-su/data/hien-vat.json: khí tài Bảo tàng quân sự.
  - static/on-thi/grade*.js: câu hỏi Bộ đề ôn Sử.
Không có thư mục site: tự dựng tạm từ vietsu/static.
"""
import asyncio, gzip, json, os, pathlib, re, sys, tempfile, unicodedata

GOC = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(GOC / "tools"))
from xuat_noi_dung import may_chu  # noqa: E402

RA = GOC / "static" / "v70" / "bang-exp.json"

# ---------------------------------------------------------------- quy tắc EXP
# V7.0 (02/12/2026): bài 5/10, triều đại 10/30/50, sa bàn 50, thưởng triều đại 50 — lên cấp quá nhanh.
# V8.2 (03/12/2026, chủ dự án yêu cầu “khó lên cấp hơn”): EXP theo công đọc — 5 EXP cho mỗi ~300 chữ
# (khoảng 1–1,5 phút đọc), bài ngắn nhất 5; sa bàn xem phim là việc thụ động nên còn 30; thông thạo triều đại 100.
CHU_MOI_5_EXP = 300
TRAN_BAI = {"trieu-dai": 100}                     # trần EXP một bài; loại khác: TRAN_MAC_DINH
TRAN_MAC_DINH = 60


def exp_bai(loai, so_chu):
    if loai not in ("trieu-dai", "nhan-vat", "su-kien", "hcm", "bai-hoc"):
        return 0
    return max(5, min(TRAN_BAI.get(loai, TRAN_MAC_DINH), 5 * round(so_chu / CHU_MOI_5_EXP)))


EXP_SA_BAN, EXP_KHI_TAI, EXP_CAU, THUONG_TRIEU_DAI = 30, 5, 2, 100
TI_LE_PHIM, PHUT_MAC_DINH = 0.7, 5               # xem ≥ 70 % thời lượng phim; sa bàn chưa có phim: 5 phút

# Cấp bậc theo khoa cử (thang EXP tính bên dưới theo tổng EXP có thể đạt). Ảnh: static/v70/cap/<mã>.webp (xem dưới).
CAP = [
    ("hoc-tro", "Học trò", "Mới cắp sách đến trường, bắt đầu làm quen với sử nước nhà."),
    ("dong-sinh", "Đồng sinh", "Người đi học, đi thi nhưng chưa đỗ — đang dùi mài kinh sử."),
    ("tu-tai", "Tú tài", "Đỗ thi Hương bậc dưới (trước gọi là Sinh đồ) — đã nắm những mốc sử chính."),
    ("cu-nhan", "Cử nhân", "Đỗ thi Hương bậc trên (trước gọi là Hương cống) — đủ tư cách vào thi Hội."),
    ("pho-bang", "Phó bảng", "Đỗ thi Hội nhưng chưa đủ điểm Tiến sĩ, ghi tên ở bảng phụ (đặt từ năm 1829, đời Minh Mạng)."),
    ("dong-tien-si", "Đồng tiến sĩ", "Đệ tam giáp Đồng tiến sĩ xuất thân — đỗ thi Đình."),
    ("hoang-giap", "Hoàng giáp", "Đệ nhị giáp Tiến sĩ xuất thân — trên Đồng tiến sĩ, dưới Tam khôi."),
    ("tham-hoa", "Thám hoa", "Đệ nhất giáp, đệ tam danh — một trong Tam khôi."),
    ("bang-nhan", "Bảng nhãn", "Đệ nhất giáp, đệ nhị danh — một trong Tam khôi."),
    ("trang-nguyen", "Trạng nguyên", "Đệ nhất giáp, đệ nhất danh — đứng đầu khoa thi."),
]
# Ngưỡng theo phần trăm tổng EXP. V7.0: Tú tài 2 % (xem 2–3 sa bàn là đỗ) → V8.2: Tú tài 6 %, Trạng nguyên 90 %
# (phải học gần hết nội dung của trang). Đồng sinh vẫn đến nhanh (1,5 %) để người mới thấy mình tiến bộ.
TI_LE_CAP = [0, 0.015, 0.06, 0.13, 0.22, 0.32, 0.43, 0.56, 0.72, 0.90]


def khong_dau(s):
    s = unicodedata.normalize("NFD", (s or "").replace("Đ", "D").replace("đ", "d"))
    return "".join(c for c in s if unicodedata.category(c) != "Mn").lower()


def lam_tron(x):
    b = 10 if x < 500 else 50 if x < 3000 else 100
    return int(round(x / b) * b)


JS_APP = r"""
(() => {
 const B = HLS_DUONG_DAN.bang();
 const bai = {};
 for (const [d, m] of Object.entries(B.theoDuong)) bai[d] = {ma: m.ma, loai: m.loai};
 const td = {};
 for (const [id, d] of Object.entries(details)) {
   const duong = B.theoMa[id]; if (!duong) continue;
   const tp = new Set();
   for (const p of d.people || []) { const x = B.theoMa[p[3]]; if (x) tp.add(x); }
   for (const e of d.events || []) { const x = B.theoMa[e[1]]; if (x) tp.add(x); }
   td[duong] = [...tp];
 }
 return {bai, td};
})()
"""


async def doc_app(site):
    from playwright.async_api import async_playwright
    s = may_chu(site)
    goc = f"http://127.0.0.1:{s.server_port}/"
    async with async_playwright() as p:
        kw = {"args": ["--no-sandbox"]}
        if os.path.exists("/usr/bin/google-chrome"):
            kw["executable_path"] = "/usr/bin/google-chrome"
        b = await p.chromium.launch(**kw)
        ctx = await b.new_context(viewport={"width": 1440, "height": 900})
        await ctx.add_init_script("try{localStorage.setItem('hls_dong_y','khong')}catch(e){}")

        async def chan(route):
            u = route.request.url
            if u.startswith(goc) and "/api/" not in u:
                return await route.continue_()
            return await route.abort()
        await ctx.route("**/*", chan)
        pg = await ctx.new_page()
        await pg.goto(goc, wait_until="load")
        await pg.wait_for_function("window.HLS_DUONG_DAN && window.HLS_DUONG_DAN.bang && typeof details!=='undefined'", timeout=60000)
        await pg.wait_for_timeout(2000)
        kq = await pg.evaluate(JS_APP)
        await b.close()
    s.shutdown()
    return kq


def site_tam():
    tm = pathlib.Path(tempfile.mkdtemp(prefix="hls-exp-"))
    html = GOC / "static" / "Viet_Su_Timeline_V5.9_Offline.html"
    if not html.exists():
        sys.exit("Chưa có " + str(html) + " — chạy python3 vietsu/tools/build_v59.py trước.")
    (tm / "index.html").symlink_to(html)
    (tm / "static").symlink_to(GOC / "static")
    (tm / "khong-gian").symlink_to(GOC / "static" / "khong-gian")
    return tm


def sa_ban():
    t = (GOC / "static" / "v46.js").read_text(encoding="utf-8")
    i = t.index("SCENES = {")
    ds = {}
    for m in re.finditer(r"'([a-z0-9-]+)':\s*\{\s*title:\s*'([^']*)',\s*href:\s*'([^']*)',\s*subtitle:\s*'([^']*)'", t[i:i + 20000]):
        ma, ten, href, phu = m.groups()
        p = re.search(r"phim tự động (\d+):(\d\d)", phu)
        phut = (int(p.group(1)) + int(p.group(2)) / 60) * TI_LE_PHIM if p else PHUT_MAC_DINH
        ds[ma] = {"ten": ten, "href": href, "phut": round(phut, 1), "exp": EXP_SA_BAN}
    return ds


def khi_tai():
    d = json.loads((GOC / "static" / "khong-gian" / "bao-tang-quan-su" / "data" / "hien-vat.json").read_text(encoding="utf-8"))
    return {h["ma"]: {"ten": h["ten"], "exp": EXP_KHI_TAI} for h in d["hien_vat"]}


def cau_hoi():
    ds = []
    for g in (10, 11, 12):
        t = (GOC / "static" / "on-thi" / f"grade{g}.js").read_text(encoding="utf-8")
        ds += [q["id"] for q in json.loads(t[t.index("["):t.rindex("]") + 1])]
    return ds


def main():
    ts = [a for a in sys.argv[1:] if not a.startswith("--")]
    site = pathlib.Path(ts[0]) if ts else site_tam()
    app = asyncio.run(doc_app(site))
    nd = json.load(gzip.open(GOC / "data" / "noi_dung_seo.json.gz"))["muc"]
    # Bài SGK đã có bài viết đầy đủ (V7.1+): số chữ của bài viết đó thay cho khối gạch đầu dòng cũ.
    ml = GOC / "static" / "v71" / "sgk" / "muc-luc.json"
    sgk = json.loads(ml.read_text(encoding="utf-8")).get("bai", {}) if ml.exists() else {}

    bai, thong_tin = {}, {}
    for d, m in app["bai"].items():
        if m["loai"] in ("muc", "lop", "khong-gian"):
            continue
        n = nd.get(d) or {}
        so_chu = n.get("so_chu") or 0
        ma = n.get("ma") or m.get("ma") or ""
        if ma.startswith("bai:") and ma[4:] in sgk:
            so_chu = max(so_chu, sgk[ma[4:]].get("so_chu") or 0)
        thong_tin[d] = (m["loai"], khong_dau(n.get("ten") or d), n.get("phu") or "", so_chu)
        e = exp_bai(m["loai"], so_chu)
        if e:
            bai[d] = e
    # Bài mới chưa có trong bản chụp nội dung (chưa biết số chữ): lấy mức EXP phổ biến của loại bài đó.
    theo_loai = {}
    for d, e in bai.items():
        if thong_tin[d][3]:
            theo_loai.setdefault(thong_tin[d][0], []).append(e)
    for d in bai:
        if not thong_tin[d][3] and theo_loai.get(thong_tin[d][0]):
            ds = sorted(theo_loai[thong_tin[d][0]])
            bai[d] = ds[len(ds) // 2]
    # Bài trùng tên (ví dụ hai hồ sơ “Âu Lạc”): chỉ tính một lần, về bản nhiều nội dung (như build_seo.py).
    nhom, trung = {}, {}
    for d, (loai, ten, phu, _) in thong_tin.items():
        if d in bai:
            nhom.setdefault((loai, ten, phu), []).append(d)
    for ds in nhom.values():
        if len(ds) > 1:
            chinh = max(ds, key=lambda d: (thong_tin[d][3], -len(d)))
            for d in ds:
                if d != chinh:
                    trung[d] = chinh
                    bai.pop(d, None)
    chuan = lambda d: trung.get(d, d)
    trieu_dai = {}
    for d, tp in app["td"].items():
        if d in trung or d not in bai:
            continue
        tp = sorted({chuan(x) for x in tp if chuan(x) in bai and chuan(x) != d})
        if len(tp) >= 2:
            trieu_dai[d] = tp

    sb, kt, ch = sa_ban(), khi_tai(), cau_hoi()
    tong = sum(bai.values()) + len(trieu_dai) * THUONG_TRIEU_DAI + len(sb) * EXP_SA_BAN + len(kt) * EXP_KHI_TAI + len(ch) * EXP_CAU
    cap = [{"ma": ma, "ten": ten, "mo_ta": mt, "exp": lam_tron(tong * tl), "anh": ""}
           for (ma, ten, mt), tl in zip(CAP, TI_LE_CAP)]
    cap[0]["exp"] = 0
    # Giữ ảnh chủ dự án đã gán và NGƯỠNG CẤP cũ (thêm bài không làm người học tụt cấp);
    # muốn tính lại ngưỡng theo tổng EXP mới: thêm --tinh-lai-cap.
    if RA.exists():
        cu = {c["ma"]: c for c in json.loads(RA.read_text(encoding="utf-8")).get("cap", [])}
        for c in cap:
            c["anh"] = cu.get(c["ma"], {}).get("anh", "")
            if "--tinh-lai-cap" not in sys.argv and c["ma"] in cu:
                c["exp"] = cu[c["ma"]]["exp"]
    # Ảnh cấp bậc: đặt tệp static/v70/cap/<mã cấp>.webp|.png|.jpg (ví dụ tu-tai.webp) rồi chạy lại công cụ.
    for c in cap:
        for duoi in ("webp", "png", "jpg", "jpeg"):
            if (GOC / "static" / "v70" / "cap" / f"{c['ma']}.{duoi}").exists():
                c["anh"] = f"static/v70/cap/{c['ma']}.{duoi}"
                break
    loai_dem = {}
    for d in bai:
        l = app["bai"][d]["loai"]
        loai_dem[l] = loai_dem.get(l, 0) + 1
    out = {
        "ghi_chu": "Tạo bằng vietsu/tools/xuat_bang_exp.py — không sửa tay (trừ trường 'anh' của cấp bậc).",
        "phien_ban": 2,
        "quy_tac": {"sa_ban": EXP_SA_BAN, "khi_tai": EXP_KHI_TAI, "cau": EXP_CAU, "thuong_trieu_dai": THUONG_TRIEU_DAI,
                    "chu_moi_5_exp": CHU_MOI_5_EXP, "tran_bai": TRAN_MAC_DINH, "tran_trieu_dai": TRAN_BAI["trieu-dai"]},
        "tong_exp": tong,
        "dem": {**loai_dem, "sa-ban": len(sb), "khi-tai": len(kt), "cau-hoi": len(ch), "thuong-trieu-dai": len(trieu_dai)},
        "cap": cap,
        "bai": dict(sorted(bai.items())),
        "trung": dict(sorted(trung.items())),
        "trieu_dai": dict(sorted(trieu_dai.items())),
        "sa_ban": sb,
        "khi_tai": kt,
        "cau_hoi": ch,
    }
    RA.parent.mkdir(parents=True, exist_ok=True)
    RA.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Bảng EXP: {len(bai)} bài ({loai_dem}), {len(trung)} bài trùng, {len(trieu_dai)} triều đại có thưởng, "
          f"{len(sb)} sa bàn, {len(kt)} khí tài, {len(ch)} câu hỏi — tổng {tong} EXP; {RA.stat().st_size // 1024} KB")
    print("Cấp:", ", ".join(f"{c['ten']} {c['exp']}" for c in cap))


if __name__ == "__main__":
    main()
