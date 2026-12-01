#!/usr/bin/env python3
"""Học Lịch Sử V6.9 — trang nội dung tĩnh cho Google, Bing và các trợ lý AI (ChatGPT, Gemini, Claude, Perplexity…).

    SITE_URL=https://hoclichsu.com python3 vietsu/tools/build_seo.py _site <noi_dung.json>

Thay cho trang trung gian "Đang mở…" của build_duong_dan.py. Với mỗi đường dẫn (hồ sơ nhân vật, triều đại, sự kiện,
mốc Hồ Chí Minh, bài SGK, sa bàn) dựng _site/<đường dẫn>/index.html có ĐỦ NỘI DUNG trong HTML (không cần chạy JavaScript):
tiêu đề, tóm tắt, bài viết, ghi chú nguồn, liên kết liên quan, đường dẫn phân cấp, dữ liệu cấu trúc schema.org (JSON-LD),
thẻ chia sẻ. Trang chuyên mục (Nhân vật A–Z, Triều đại, Sự kiện, SGK từng lớp…) liệt kê mọi bài để máy tìm kiếm đi hết trang.
Mỗi trang có nút mở bản tương tác (/?p=<đường dẫn>) — trải nghiệm dòng thời gian, popup, sa bàn 3D giữ nguyên.

Ngoài ra: Giới thiệu, Liên hệ, Chính sách bảo mật, Điều khoản; robots.txt; sitemap.xml (có lastmod); llms.txt và
llms-full.txt cho trợ lý AI; khoá IndexNow (Bing → ChatGPT, Copilot); static/seo/ban-ghi.json (băm nội dung + ngày cập nhật,
lần dựng sau đọc lại để giữ đúng ngày); dữ liệu cấu trúc WebSite + Organization cho trang chủ.
Bài quá ngắn (< NGUONG ký tự) vẫn có trang cho người đọc nhưng gắn noindex, không vào sitemap, để không kéo chất lượng
cả trang xuống trong mắt Google — viết dài thêm là tự vào lại sitemap.
Bản GitHub Pages (SITE_URL khác hoclichsu.com) gắn noindex toàn bộ và canonical về hoclichsu.com, tránh trùng nội dung.
"""
import datetime, hashlib, html, json, os, pathlib, re, sys, unicodedata, urllib.request

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import build_duong_dan as BD   # ảnh chia sẻ 1200×630 (the, the_web), thẻ meta

GOC = pathlib.Path(__file__).resolve().parents[1]
SITE = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
NGUON_ND = sys.argv[2] if len(sys.argv) > 2 else None
URL = os.environ.get("SITE_URL", "https://mrthangvt.github.io/hoclichsu").rstrip("/")
CHINH = "https://hoclichsu.com"
LA_CHINH = URL == CHINH
TEN = "Học Lịch Sử"
EMAIL = os.environ.get("HLS_EMAIL", "lienhe@hoclichsu.com")
INDEXNOW = "78a356685a73db59c301eabb3f7777f0"
NGUONG = 600          # ký tự nội dung tối thiểu để Google lập chỉ mục
HOM_NAY = datetime.date.today().isoformat()
e = lambda s: html.escape("" if s is None else str(s), quote=True)  # noqa: E731

MUC = {   # chuyên mục: tiêu đề, nhãn ngắn, mô tả
    "dong-thoi-gian-su-viet/": ("Dòng thời gian sử Việt", "Dòng thời gian",
        "Các triều đại và thời kỳ lịch sử Việt Nam từ thời dựng nước đến hiện đại, đặt cạnh Trung Quốc và phương Tây trên cùng một trục thời gian."),
    "nhan-vat-lich-su/": ("Nhân vật lịch sử Việt Nam", "Nhân vật",
        "Hồ sơ các nhân vật lịch sử Việt Nam: vua chúa, danh tướng, nhà văn hóa, anh hùng dân tộc — niên đại, vai trò, tiểu sử và nguồn sử liệu."),
    "su-kien/": ("Sự kiện lịch sử Việt Nam", "Sự kiện",
        "Các trận đánh, cuộc khởi nghĩa, cải cách và sự kiện tiêu biểu của lịch sử Việt Nam theo thứ tự thời gian."),
    "chu-tich-ho-chi-minh/": ("Chủ tịch Hồ Chí Minh — cuộc đời và sự nghiệp", "Hồ Chí Minh",
        "Dòng thời gian cuộc đời Chủ tịch Hồ Chí Minh qua 7 chặng, từ quê hương Kim Liên đến di sản để lại cho dân tộc."),
    "khong-gian-lich-su/": ("Không gian lịch sử 3D", "Sa bàn 3D",
        "Sa bàn 3D tái dựng mô phỏng các trận đánh và di tích tiêu biểu: xem phim có lời dẫn, khám phá địa hình, đi bộ trong trận địa."),
    "bao-tang-quan-su/": ("Bảo tàng quân sự 3D", "Bảo tàng",
        "Đi bộ tham quan khí tài quân sự các thời kỳ — xe tăng, pháo binh, máy bay, tàu chiến — kèm giới thiệu và các chiến dịch đã sử dụng."),
    "sach-giao-khoa-lich-su/": ("Sách giáo khoa Lịch sử lớp 6–12", "SGK",
        "Bài học Lịch sử lớp 6 đến lớp 12 theo bộ sách Kết nối tri thức với cuộc sống: tóm tắt nội dung, ghi nhớ, liên kết nhân vật và sự kiện."),
    "bo-de-on-su/": ("Bộ đề ôn Sử lớp 10, 11, 12", "Bộ đề",
        "Câu hỏi trắc nghiệm ôn tập Lịch sử lớp 10, 11, 12 có đáp án và lời giải, làm bài tính giờ ngay trên trang."),
}
MENU = ["dong-thoi-gian-su-viet/", "nhan-vat-lich-su/", "su-kien/", "chu-tich-ho-chi-minh/", "khong-gian-lich-su/",
        "bao-tang-quan-su/", "sach-giao-khoa-lich-su/", "bo-de-on-su/"]
LOAI_MUC = {"nhan-vat": "nhan-vat-lich-su/", "trieu-dai": "dong-thoi-gian-su-viet/", "su-kien": "su-kien/",
            "hcm": "chu-tich-ho-chi-minh/", "bai-hoc": "sach-giao-khoa-lich-su/", "khong-gian": "khong-gian-lich-su/"}
NHAN_LOAI = {"nhan-vat": "Nhân vật lịch sử", "trieu-dai": "Triều đại · Thời kỳ", "su-kien": "Sự kiện lịch sử",
             "hcm": "Chủ tịch Hồ Chí Minh", "bai-hoc": "Sách giáo khoa Lịch sử", "khong-gian": "Không gian lịch sử 3D"}


# ---------------------------------------------------------------- dữ liệu
def doc_noi_dung():
    """Nội dung mới xuất (xuat_noi_dung.py); không có thì dùng bản chụp trong repo (data/noi_dung_seo.json.gz)."""
    for f in (NGUON_ND, str(GOC / "data" / "noi_dung_seo.json.gz")):
        if f and pathlib.Path(f).exists():
            raw = pathlib.Path(f).read_bytes()
            if f.endswith(".gz"):
                import gzip; raw = gzip.decompress(raw)
            print("Nội dung:", f)
            return json.loads(raw)["muc"]
    print("Không có tệp nội dung — chỉ dùng mô tả ngắn trong duong_dan.json")
    ds = json.loads((GOC / "data" / "duong_dan.json").read_text(encoding="utf-8"))["duong_dan"]
    return {m["duong"]: dict(m, the=dict(m)) for m in ds}


def nam_dau(chu):
    """Năm đầu tiên trong chuỗi niên đại (TCN là số âm) — để xếp theo thời gian."""
    s = str(chu or "")
    m = re.search(r"(\d{1,4})\s*(TCN)?", s)
    if not m:
        r = re.search(r"thế k[ỷỉ]\s+([IVXL]+)\s*(TCN)?", s, re.I)
        if r:
            so = {"I": 1, "V": 5, "X": 10, "L": 50}
            v = [so[c] for c in r.group(1).upper()]
            n = sum(-a if i + 1 < len(v) and a < v[i + 1] else a for i, a in enumerate(v))
            return -(n * 100) + 50 if r.group(2) else (n - 1) * 100 + 50
        return 99999
    n = int(m.group(1))
    if m.group(2) or re.search(r"\d\s*TCN", s[:m.end() + 12]):
        n = -n
    return n


MA_TQ = {"tan", "tayhan", "donghan", "dongngo", "tuy", "duong", "namtong", "mongco", "tong", "thanh", "nguyen", "minh"}


def la_tq(m):
    return m.get("ma") in MA_TQ or "Trung Quốc" in (m.get("phu_hien") or "")


def khong_dau(s):
    s = unicodedata.normalize("NFD", s.replace("Đ", "D").replace("đ", "d"))
    return "".join(c for c in s if unicodedata.category(c) != "Mn").lower()


def chu_cai(ten):
    c = (ten or "?").strip()[:1].upper()
    if c == "Đ":
        return "Đ"
    return khong_dau(c).upper() or "#"


def sach_nguon(s):
    """Ghi chú nguồn chỉ ghi sách + trang (như static/v67.js): bỏ chữ PDF, “bản điện tử … trang”."""
    if not s or not re.search(r"PDF|bản điện tử", s):
        return s
    s = re.sub(r"\s*Số trang (?:ghi theo|là trang của) (?:tệp|bản) PDF[^.;<\"]*\.?", "", s)
    s = re.sub(r"\s*\(bản điện tử \d+ trang\)", "", s)
    s = re.sub(r"\b(tr\.|trang)\s*PDF\s+", r"\1 ", s, flags=re.I)
    return re.sub(r"\bPDF\s+(?=\d)", "", s)


def van_ban(html_s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", html_s or ""))).strip()


def cat(s, n):
    s = re.sub(r"\s+", " ", s or "").strip()
    return s if len(s) <= n else s[:n - 1].rsplit(" ", 1)[0].rstrip(",;:·–-") + "…"


# ---------------------------------------------------------------- khung trang
def ve_goc(duong):
    return "../" * duong.count("/")


def lien_ket_noi(h, ve, co_trang):
    """href="/a/b/" trong bài → đường dẫn tương đối; bỏ liên kết tới trang không tồn tại."""
    def doi(m):
        d = m.group(1)
        if d in co_trang:
            return f'<a href="{ve}{d}">'
        return "<a>"
    h = re.sub(r'<a href="/([a-z0-9/-]+/)">', doi, h)
    h = re.sub(r"<a>(.*?)</a>", r"\1", h)
    return h


def dau_trang(ve, muc_hien):
    hien = ' aria-current="page"'
    menu = "".join(f'<a href="{ve}{m}"{hien if m == muc_hien else ""}>{MUC[m][1]}</a>' for m in MENU)
    return (f'<a class="bo-qua" href="#noi-dung">Bỏ qua, tới nội dung</a><header class="dau"><div class="dau-trong">'
            f'<a class="logo" href="{ve}" aria-label="{TEN} — trang chủ"><img src="{ve}static/v53/logo-chu-toi.webp" alt="{TEN}" width="122" height="40"></a>'
            f'<nav class="menu" aria-label="Chuyên mục">{menu}</nav>'
            f'<a class="nut-mo" href="{ve}">Mở bản tương tác</a></div></header>')


def chan_trang(ve):
    kp = "".join(f'<li><a href="{ve}{m}">{MUC[m][0].split(" — ")[0]}</a></li>' for m in MENU)
    return (f'<footer class="chan"><div class="chan-trong">'
            f'<div><h2>{TEN}</h2><p>Dòng thời gian lịch sử Việt Nam và thế giới: triều đại, nhân vật, sự kiện, cuộc đời Chủ tịch '
            f'Hồ Chí Minh, sách giáo khoa Lịch sử lớp 6–12, bộ đề ôn tập và các sa bàn 3D tái dựng những trận đánh tiêu biểu.</p>'
            f'<p>Nội dung do Ban biên tập {TEN} biên soạn từ các nguồn sử liệu ghi trong từng bài.</p></div>'
            f'<div><h2>Khám phá</h2><ul>{kp}</ul></div>'
            f'<div><h2>Về chúng tôi</h2><ul><li><a href="{ve}gioi-thieu/">Giới thiệu</a></li><li><a href="{ve}lien-he/">Liên hệ</a></li>'
            f'<li><a href="{ve}chinh-sach-bao-mat/">Chính sách bảo mật</a></li><li><a href="{ve}dieu-khoan-su-dung/">Điều khoản sử dụng</a></li>'
            f'<li><button type="button" onclick="window.HLS_DONG_Y&&HLS_DONG_Y.mo()">Cài đặt cookie</button></li></ul></div></div>'
            f'<div class="chan-cuoi">© 2026 {TEN} · hoclichsu.com · Hình ảnh, sa bàn ghi “Tái dựng mô phỏng” là minh họa, không phải tư liệu gốc.</div></footer>')


def ld_chuoi(x):
    return json.dumps(x, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


def trang(duong, tieu_de, mo_ta, anh, noi_dung, json_ld, muc_hien="", index=True, loai_og="article", chuan=None):
    ve = ve_goc(duong)
    url = f"{CHINH}/{chuan or duong}"
    robots = "index,follow,max-image-preview:large,max-snippet:-1" if (index and LA_CHINH) else "noindex,follow"
    meta = BD.the_meta(tieu_de, mo_ta, url, anh).replace('<meta property="og:type" content="website">',
                                                        f'<meta property="og:type" content="{loai_og}">', 1)
    return ('<!doctype html><html lang="vi"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width, initial-scale=1">' + meta +
            f'<meta name="robots" content="{robots}"><meta name="theme-color" content="#141c21">'
            f'<link rel="icon" href="{ve}static/favicon/favicon.ico" sizes="any">'
            f'<link rel="icon" type="image/png" sizes="32x32" href="{ve}static/favicon/favicon-32.png">'
            f'<link rel="apple-touch-icon" href="{ve}static/favicon/apple-touch-icon.png">'
            f'<link rel="preload" href="{ve}static/v69/font/be-vietnam-pro-regular.woff2" as="font" type="font/woff2" crossorigin>'
            f'<link rel="stylesheet" href="{ve}static/v69/trang.css">'
            f'<script type="application/ld+json">{ld_chuoi(json_ld)}</script>'
            f'<script async src="{ve}khong-gian/chung/do-luong.js"></script>'
            '</head><body>' + dau_trang(ve, muc_hien) + noi_dung + chan_trang(ve) + '</body></html>')


# ---------------------------------------------------------------- JSON-LD
ORG = {"@type": "Organization", "@id": CHINH + "/#to-chuc", "name": TEN, "url": CHINH + "/",
       "logo": {"@type": "ImageObject", "url": CHINH + "/static/favicon/icon-512.png", "width": 512, "height": 512},
       "email": EMAIL}
WEB = {"@type": "WebSite", "@id": CHINH + "/#web", "url": CHINH + "/", "name": TEN, "inLanguage": "vi",
       "description": BD.MO_TA_WEB, "publisher": {"@id": CHINH + "/#to-chuc"}}


def breadcrumb(ds):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": ten, "item": CHINH + "/" + d} for i, (ten, d) in enumerate(ds)]}


def nien_dai(phu):
    m = re.match(r"\s*(\d{3,4})\s*[–-]\s*(\d{3,4})(?!\s*TCN)", phu or "")
    return (m.group(1), m.group(2)) if m else (None, None)


# ---------------------------------------------------------------- bài viết
NHAN_THE = {"niên đại", "vai trò", "nguồn tư liệu", "thời gian", "thời kỳ"}
CAU_RE = re.compile(r"(?<=[.!?…])\s+(?=[A-ZÀ-ỸĐ“\"(])")


def loc_khoi(khoi, ten):
    """Bỏ phần lặp trong cửa sổ hồ sơ (cùng một đoạn hiện ở thẻ, bài và bảng tóm tắt), nhãn thẻ thông tin, ảnh đại diện
    chung theo vai trò. Đoạn văn bị bỏ nếu mọi câu của nó đã xuất hiện trước đó. Trả (khối đã lọc, số ký tự nội dung)."""
    ra, thay, tong, bo_dd = [], set(), 0, False
    for k in khoi or []:
        t = k.get("k")
        if t == "dt":
            bo_dd = k["c"].strip().lower() in NHAN_THE
            if not bo_dd:
                ra.append(k)
            continue
        if bo_dd and t == "p":
            bo_dd = False
            continue
        bo_dd = False
        if t == "img" and re.search(r"minh họa theo vai trò|portrait-\d|avatar-v45|v49/portrait", (k.get("alt") or "") + k.get("src", "")):
            continue
        if t in ("p", "q", "ul", "ol", "gc"):
            k = dict(k, c=[sach_nguon(x) for x in k["c"]] if isinstance(k["c"], list) else sach_nguon(k["c"]))
        if t in ("p", "q"):
            k = dict(k, c=k["c"].replace(" Viết lại bằng lời mới.", "").replace("Viết lại bằng lời mới.", ""))
            txt = van_ban(k["c"])
            if len(txt) < 70 and txt.upper() == txt and re.search(r"[A-ZÀ-Ỹ]{3}", txt):
                continue      # dòng nhãn in hoa (“1930 · KHỞI NGHĨA – PHONG TRÀO”)
            cau = [c.strip().lower() for c in CAU_RE.split(txt) if len(c.strip()) > 15] or [txt.lower()]
            if all(c in thay for c in cau):
                continue
            thay.update(cau)
            tong += len(txt)
        elif t in ("ul", "ol"):
            moi = [x for x in k["c"] if van_ban(x).lower() not in thay]
            if not moi:
                continue
            thay.update(van_ban(x).lower() for x in moi)
            tong += sum(len(van_ban(x)) for x in moi)
            k = dict(k, c=moi)
        elif t == "table":
            tong += sum(len(van_ban(o["c"])) for r in k["c"] for o in r)
        elif t == "h":
            if khong_dau(k["c"]) in thay:
                continue
            thay.add(khong_dau(k["c"]))
        ra.append(k)
    return ra, tong


def ve_khoi(khoi, ve, co_trang, ten):
    """Khối nội dung đã xuất → HTML. Trả (html, danh sách ghi chú, đoạn đầu)."""
    ra, gc, dau = [], [], ""
    for k in khoi or []:
        t = k.get("k")
        if t == "h":
            c = k["c"]
            if khong_dau(c) == khong_dau(ten) or re.fullmatch(r"[A-ZÀ-Ỹ0-9 ·–\-]+", c) and len(c) < 40:
                continue          # nhãn in hoa (“HỒ SƠ NHÂN VẬT”) hoặc lặp tên bài
            lv = 3 if k.get("lv", 2) >= 3 else 2
            ra.append(f"<h{lv}>{e(c)}</h{lv}>")
        elif t == "p":
            h = lien_ket_noi(k["c"], ve, co_trang)
            if not dau and len(van_ban(h)) > 60:
                dau = van_ban(h)
            ra.append(f"<p>{h}</p>")
        elif t == "q":
            ra.append(f"<blockquote>{lien_ket_noi(k['c'], ve, co_trang)}</blockquote>")
        elif t == "dt":
            ra.append(f'<p><strong>{e(k["c"])}</strong></p>')
        elif t in ("ul", "ol"):
            ra.append(f"<{t}>" + "".join(f"<li>{lien_ket_noi(x, ve, co_trang)}</li>" for x in k["c"]) + f"</{t}>")
        elif t == "table":
            hang = "".join("<tr>" + "".join(
                (f'<th scope="row">' if o.get("th") else "<td>") + lien_ket_noi(o["c"], ve, co_trang) + ("</th>" if o.get("th") else "</td>")
                for o in r) + "</tr>" for r in k["c"])
            ra.append(f"<table>{hang}</table>")
        elif t == "img":
            src = k.get("src", "")
            if src.startswith("static/") or src.startswith("https://"):
                s = src if src.startswith("https://") else ve + src
                cap = f"<figcaption>{e(k.get('cap'))}</figcaption>" if k.get("cap") else ""
                ra.append(f'<figure><img src="{e(s)}" alt="{e(k.get("alt") or k.get("cap") or ten)}" loading="lazy">{cap}</figure>')
        elif t == "gc":
            gc.extend(k["c"])
    # bỏ tiêu đề mồ côi (tiêu đề không có nội dung theo sau)
    sach = []
    for i, x in enumerate(ra):
        if re.match(r"<h[23]>", x) and (i + 1 == len(ra) or re.match(r"<h[23]>", ra[i + 1])):
            continue
        sach.append(x)
    return "\n".join(sach), gc, dau


def cau_dau(s, toi_da=300):
    """Lấy trọn câu từ đầu đoạn, không quá toi_da ký tự."""
    s = re.sub(r"\s+", " ", s or "").strip().rstrip("…")
    ra = ""
    for c in CAU_RE.split(s):
        if len(ra) + len(c) + 1 > toi_da:
            break
        ra = (ra + " " + c).strip()
    return ra or cat(s, toi_da)


def loi_dan(m, the, dau):
    """Câu mở đầu trả lời thẳng “X là ai / là gì” — câu trợ lý AI và đoạn trích của Google hay lấy."""
    ten = m["ten_hien"]
    if m["loai"] == "nhan-vat":
        vt = (m.get("vai_tro") or "").strip().rstrip(".")
        nd = m.get("nien_dai") or ""
        if vt:
            ten_chinh = ten.split(" – ")[0]
            khac = f", còn gọi là {ten.split(' – ', 1)[1]}" if " – " in ten else ""
            vt = vt[0].lower() + vt[1:] if vt[:2] != vt[:2].upper() else vt
            return f"{ten_chinh}{' (' + nd + ')' if nd and nd != '?' else ''}{khac} là {vt}."
    mt = (the.get("mo_ta") or "").strip()
    if mt and not mt.endswith("…") and len(mt) < 260 and not (dau and dau.startswith(mt[:50])):
        return mt
    return ""


def tieu_de_trang(m):
    loai, ten, phu = m["loai"], m["ten_hien"], m.get("phu_hien", "")
    nam = re.search(r"\d{3,4}(?:\s*TCN)?", phu or "")
    if loai == "nhan-vat":
        nd = m.get("nien_dai") or ""
        return f"{ten} ({nd}) – tiểu sử | {TEN}" if nd and nd != "?" else f"{ten} – tiểu sử | {TEN}"
    if loai == "trieu-dai":
        return f"{ten}{' (' + phu + ')' if phu and len(phu) < 30 else ''} – lịch sử, nhân vật, sự kiện | {TEN}"
    if loai == "su-kien":
        return f"{ten}{' (' + nam.group(0) + ')' if nam and nam.group(0) not in ten else ''} – diễn biến, ý nghĩa | {TEN}"
    if loai == "hcm":
        return f"{phu + ': ' if phu else ''}{ten} – Chủ tịch Hồ Chí Minh | {TEN}"
    if loai == "bai-hoc":
        return f"{ten} – Lịch sử lớp {m.get('lop', '')} | {TEN}"
    if loai == "khong-gian":
        return f"{ten} – sa bàn 3D tái dựng | {TEN}"
    return f"{ten} | {TEN}"


def dung_bai(duong, m, tat_ca, co_trang, anh_og, ngay, chi_muc):
    ve = ve_goc(duong)
    loai = m["loai"]
    ten = m["ten_hien"]
    muc = LOAI_MUC.get(loai, "")
    than, gc, dau = ve_khoi(m.get("khoi"), ve, co_trang, ten)
    tom = m["tom_tat"]
    # đường dẫn phân cấp
    bc = [(TEN, ""), (MUC[muc][0].split(" — ")[0], muc)] if muc else [(TEN, "")]
    if loai == "bai-hoc" and m.get("lop"):
        bc.append((f"Lớp {m['lop']}", f"sach-giao-khoa-lich-su/lop-{m['lop']}/"))
    bc.append((ten, duong))
    bc_html = '<nav class="duong-dan" aria-label="Đường dẫn"><ol>' + "".join(
        f'<li><a href="{ve}{d}">{e(t)}</a></li>' if i + 1 < len(bc) else f'<li aria-current="page">{e(t)}</li>'
        for i, (t, d) in enumerate(bc)) + "</ol></nav>"
    # nút mở bản tương tác
    nut = [f'<a class="nut chinh" href="{ve}?p={e(duong)}">◉ Xem trên dòng thời gian tương tác</a>']
    if loai == "khong-gian" and m.get("url3d"):
        nut = [f'<a class="nut chinh" href="{ve}{e(m["url3d"])}">3D Vào sa bàn 3D</a>',
               f'<a class="nut" href="{ve}?p={e(duong)}">Xem trên bản đồ Không gian lịch sử</a>']
    if loai == "bai-hoc":
        nut = [f'<a class="nut chinh" href="{ve}?p={e(duong)}">▤ Mở bài trong Sách giáo khoa tương tác</a>']
    # thẻ thông tin nhanh
    the = []
    if m.get("nien_dai"):
        the.append(("Niên đại", m["nien_dai"]))
    if m.get("vai_tro"):
        the.append(("Vai trò", m["vai_tro"]))
    if loai in ("trieu-dai", "su-kien", "hcm") and m.get("phu_hien") and m.get("phu_hien") != m.get("nien_dai"):
        the.append(("Thời gian", m["phu_hien"]))
    if loai == "bai-hoc" and m.get("lop"):
        the.append(("Lớp", f"{m['lop']} · Kết nối tri thức với cuộc sống"))
    if m.get("phan_loai") and m["phan_loai"] not in ("sử liệu",):
        the.append(("Phân loại", m["phan_loai"]))
    the_html = ('<dl class="su-kien-the">' + "".join(f"<dt>{e(a)}</dt><dd>{e(b)}</dd>" for a, b in the) + "</dl>") if the else ""
    gc_html = ""
    if gc:
        gc_html = '<section class="ghi-chu"><h2>Ghi chú nguồn</h2><ol>' + "".join(f"<li>{e(x)}</li>" for x in gc) + "</ol></section>"
    elif m.get("nguon"):
        gc_html = f'<section class="ghi-chu"><h2>Nguồn tư liệu</h2><p>{e(sach_nguon(m["nguon"]))}</p></section>'
    ngay_vn = datetime.date.fromisoformat(ngay).strftime("%d/%m/%Y")
    cuoi = (f'<p class="cuoi-bai">Biên soạn: Ban biên tập {TEN} · Cập nhật: <time datetime="{ngay}">{ngay_vn}</time> · '
            f'Thấy sai sót? <a href="{ve}lien-he/">Báo cho chúng tôi</a>.</p>')
    han = f'<span class="han" lang="zh">{e(m["han"])}</span>' if m.get("han") else ""
    phu = m.get("phu_hien") if loai not in ("trieu-dai", "su-kien", "hcm", "nhan-vat") else ""
    bai = (f'<article class="bai" id="noi-dung">{bc_html}<p class="tren">{e(NHAN_LOAI.get(loai, ""))}</p>'
           f'<h1>{han}{e(ten)}</h1>' + (f'<p class="phu">{e(phu)}</p>' if phu else "") +
           (f'<p class="tom-tat">{e(tom)}</p>' if tom else "") + f'<div class="nut-hang">{"".join(nut)}</div>' +
           the_html + than + gc_html + cuoi + "</article>")
    # cột bên: liên quan + cùng chuyên mục
    lq = [d for d in m.get("lien_quan", []) if d in co_trang and d != duong and d in tat_ca][:14]
    ben = ""
    if lq:
        ben += '<section><h2>Liên quan</h2><ul>' + "".join(
            f'<li><a href="{ve}{d}">{e(tat_ca[d]["ten_hien"])}</a><small>{e(NHAN_LOAI.get(tat_ca[d]["loai"], ""))}</small></li>' for d in lq) + "</ul></section>"
    cung = [d for d in chi_muc.get(loai, []) if d != duong]
    if cung:
        i = chi_muc[loai].index(duong) if duong in chi_muc[loai] else 0
        gan = chi_muc[loai][max(0, i - 6):i] + chi_muc[loai][i + 1:i + 7]
        tieu = {"nhan-vat": "Nhân vật khác", "trieu-dai": "Các thời kỳ kề cận", "su-kien": "Sự kiện cùng giai đoạn",
                "hcm": "Các mốc kề cận", "bai-hoc": "Bài cùng lớp", "khong-gian": "Sa bàn khác"}.get(loai, "Cùng chuyên mục")
        ben += f'<section><h2>{tieu}</h2><ul>' + "".join(
            f'<li><a href="{ve}{d}">{e(tat_ca[d]["ten_hien"])}</a>' +
            (f'<small>{e(tat_ca[d].get("phu_hien", ""))}</small>' if tat_ca[d].get("phu_hien") else "") + "</li>" for d in gan) + "</ul></section>"
    ben += '<section><h2>Chuyên mục</h2><ul>' + "".join(f'<li><a href="{ve}{x}">{MUC[x][0].split(" — ")[0]}</a></li>' for x in MENU) + "</ul></section>"
    noi = f'<div class="khung"><main>{bai}</main><aside class="ben" aria-label="Liên quan">{ben}</aside></div>'
    # JSON-LD
    url = f"{CHINH}/{duong}"
    bai_ld = {"@type": "Article", "@id": url + "#bai", "headline": cat(ten, 110), "description": m["mo_ta_meta"],
              "inLanguage": "vi", "url": url, "mainEntityOfPage": url, "image": anh_og, "dateModified": ngay,
              "author": {"@type": "Organization", "name": f"Ban biên tập {TEN}", "url": CHINH + "/gioi-thieu/"},
              "publisher": {"@id": CHINH + "/#to-chuc"}, "isPartOf": {"@id": CHINH + "/#web"}}
    if gc:
        bai_ld["citation"] = gc[:30]
    if loai == "nhan-vat":
        p = {"@type": "Person", "name": ten}
        sinh, mat = nien_dai(m.get("nien_dai"))
        if sinh: p["birthDate"] = sinh
        if mat: p["deathDate"] = mat
        if m.get("vai_tro"): p["description"] = m["vai_tro"]
        if " – " in ten: p["name"], p["alternateName"] = ten.split(" – ", 1)[0], ten.split(" – ", 1)[1]
        bai_ld["about"] = p
    elif loai == "su-kien":
        ev = {"@type": "Event", "name": ten, "description": cat(tom, 200)}
        n = nam_dau(m.get("phu_hien"))
        if 0 < n < 3000: ev["startDate"] = str(n)
        bai_ld["about"] = ev
    elif loai == "hcm":
        bai_ld["about"] = {"@type": "Person", "name": "Hồ Chí Minh", "birthDate": "1890-05-19", "deathDate": "1969-09-02"}
    elif loai == "trieu-dai":
        bai_ld["about"] = {"@type": "Thing", "name": ten, "description": m.get("phu_hien", "")}
    elif loai == "bai-hoc":
        bai_ld["@type"] = ["Article", "LearningResource"]
        bai_ld.update({"educationalLevel": f"Lớp {m.get('lop', '')}", "learningResourceType": "Bài học",
                       "isAccessibleForFree": True})
    ld = {"@context": "https://schema.org", "@graph": [bai_ld, breadcrumb(bc), ORG, WEB]}
    return trang(duong, m["tieu_de"], m["mo_ta_meta"], anh_og, noi, ld, muc, chi_muc_ok(m), chuan=m.get("ban_chinh"))


def chi_muc_ok(m):
    if m.get("ban_chinh"):          # bản trùng tên của một bài khác → để Google gộp về bản chính
        return False
    return m["so_chu"] >= NGUONG or m["loai"] in ("khong-gian",)


# ---------------------------------------------------------------- trang chuyên mục
def dung_muc(duong, tieu, gioi_thieu, nhom, anh, ngay, ve_extra="", thu_phap=True, nut=None):
    """nhom: [(tiêu đề nhóm | None, [(đường dẫn, tên, ghi chú)])]"""
    ve = ve_goc(duong)
    bc = [(TEN, "")] + ([("Sách giáo khoa Lịch sử", "sach-giao-khoa-lich-su/")] if duong.count("/") > 1 else []) + [(tieu, duong)]
    bc_html = '<nav class="duong-dan" aria-label="Đường dẫn"><ol>' + "".join(
        f'<li><a href="{ve}{d}">{e(t)}</a></li>' if i + 1 < len(bc) else f'<li aria-current="page">{e(t)}</li>' for i, (t, d) in enumerate(bc)) + "</ol></nav>"
    nhay = ""
    if len(nhom) > 6 and all(g for g, _ in nhom):
        nhay = '<nav class="chu-cai" aria-label="Nhảy tới">' + "".join(f'<a href="#n-{khong_dau(g)[:12]}">{e(g)}</a>' for g, _ in nhom) + "</nav>"
    than = ""
    tong = []
    for g, ds in nhom:
        if g:
            than += f'<h2 class="nhom" id="n-{khong_dau(g)[:12]}">{e(g)}</h2>'
        than += '<ul class="muc-luc">' + "".join(
            f'<li><a href="{ve}{d}">{e(t)}</a>' + (f"<small>{e(c)}</small>" if c else "") + "</li>" for d, t, c in ds) + "</ul>"
        tong.extend(ds)
    nut_html = '<div class="nut-hang">' + "".join(
        f'<a class="nut{" chinh" if i == 0 else ""}" href="{ve}{h}">{e(t)}</a>' for i, (t, h) in enumerate(nut or [("◉ Mở bản tương tác", f"?p={duong}")])) + "</div>"
    h1 = f'<h1 class="thu-phap">{e(tieu.split(" — ")[0])}</h1>' if thu_phap else f"<h1>{e(tieu)}</h1>"
    noi = (f'<div class="khung mot"><main class="bai" id="noi-dung">{bc_html}<p class="tren">{TEN}</p>{h1}'
           f'<p class="tom-tat">{e(gioi_thieu)}</p>{nut_html}{ve_extra}{nhay}{than}</main></div>')
    url = f"{CHINH}/{duong}"
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "@id": url + "#trang", "url": url, "name": tieu, "description": gioi_thieu, "inLanguage": "vi",
         "isPartOf": {"@id": CHINH + "/#web"}, "dateModified": ngay,
         "mainEntity": {"@type": "ItemList", "numberOfItems": len(tong), "itemListElement": [
             {"@type": "ListItem", "position": i + 1, "url": f"{CHINH}/{d}", "name": t} for i, (d, t, _) in enumerate(tong[:400])]}},
        breadcrumb(bc), ORG, WEB]}
    return trang(duong, f"{tieu} | {TEN}", cat(gioi_thieu, 158), anh, noi, ld, duong if duong in MUC else "", True, "website")


# ---------------------------------------------------------------- trang thông tin
def trang_tinh(duong, tieu, mo_ta, than_html, anh, ngay):
    ve = ve_goc(duong)
    bc = [(TEN, ""), (tieu, duong)]
    bc_html = (f'<nav class="duong-dan" aria-label="Đường dẫn"><ol><li><a href="{ve}">{TEN}</a></li>'
               f'<li aria-current="page">{e(tieu)}</li></ol></nav>')
    noi = (f'<div class="khung mot"><main class="bai" id="noi-dung">{bc_html}<h1>{e(tieu)}</h1>{than_html}'
           f'<p class="cuoi-bai">Cập nhật: <time datetime="{ngay}">{datetime.date.fromisoformat(ngay).strftime("%d/%m/%Y")}</time></p></main></div>')
    url = f"{CHINH}/{duong}"
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "AboutPage" if duong == "gioi-thieu/" else ("ContactPage" if duong == "lien-he/" else "WebPage"),
         "@id": url + "#trang", "url": url, "name": tieu, "description": mo_ta, "inLanguage": "vi", "isPartOf": {"@id": CHINH + "/#web"},
         "dateModified": ngay}, breadcrumb(bc), ORG, WEB]}
    return trang(duong, f"{tieu} | {TEN}", mo_ta, anh, noi, ld, "", True, "website")


def trang_thong_tin(so):
    em = f'<a href="mailto:{EMAIL}">{EMAIL}</a>'
    return {
        "gioi-thieu/": ("Giới thiệu Học Lịch Sử", "Học Lịch Sử là trang học lịch sử Việt Nam trực quan: dòng thời gian, hồ sơ nhân vật, sự kiện, sách giáo khoa và sa bàn 3D.", f"""
<p class="tom-tat">{TEN} (hoclichsu.com) là trang học lịch sử Việt Nam trực quan, miễn phí, dành cho học sinh, giáo viên và mọi người yêu lịch sử.
Mục tiêu của chúng tôi: giúp người học thấy lịch sử như một dòng chảy liền mạch — ai, ở đâu, khi nào, vì sao — thay vì những mốc rời rạc.</p>
<h2>Trên Học Lịch Sử có gì</h2>
<ul><li><strong>Dòng thời gian sử Việt</strong>: {so['trieu-dai']} triều đại, thời kỳ đặt cạnh Trung Quốc và phương Tây; mỗi thời kỳ có bài chuyên đề với ghi chú nguồn.</li>
<li><strong>Nhân vật lịch sử</strong>: {so['nhan-vat']} hồ sơ nhân vật với niên đại, vai trò, tiểu sử và nguồn tư liệu.</li>
<li><strong>Sự kiện lịch sử</strong>: {so['su-kien']} trận đánh, cuộc khởi nghĩa, cải cách tiêu biểu.</li>
<li><strong>Chủ tịch Hồ Chí Minh</strong>: {so['hcm']} mốc cuộc đời, chia 7 chặng.</li>
<li><strong>Sách giáo khoa Lịch sử lớp 6–12</strong>: {so['bai-hoc']} bài học tóm tắt, liên kết với nhân vật và sự kiện.</li>
<li><strong>Không gian lịch sử 3D</strong>: {so['khong-gian']} sa bàn tái dựng mô phỏng các trận đánh có lời dẫn, và Bảo tàng quân sự 3D.</li>
<li><strong>Bộ đề ôn Sử</strong> lớp 10, 11, 12 có đáp án và lời giải.</li></ul>
<h2>Nguồn tư liệu và cách biên soạn</h2>
<p>Nội dung do Ban biên tập {TEN} biên soạn, dựa trên các bộ sử và tài liệu đã xuất bản: <em>Đại Việt sử ký toàn thư</em>,
<em>Việt Nam sử lược</em> (Trần Trọng Kim), <em>Lịch sử Việt Nam</em> (bộ 15 tập, Viện Sử học), <em>Từ điển nhân vật lịch sử Việt Nam</em>,
<em>Hồ Chí Minh – Tiểu sử</em>, sách giáo khoa Lịch sử bộ Kết nối tri thức với cuộc sống và các tài liệu khác. Mỗi bài ghi rõ nguồn;
bài chuyên đề có ghi chú đánh số đến từng trang sách.</p>
<p>Những chỗ các nguồn ghi khác nhau, chúng tôi nêu rõ các cách ghi. Nhân vật, sự kiện thuộc truyền thuyết được ghi nhãn “truyền thuyết”.
Chân dung nhân vật và các sa bàn 3D là <strong>tái dựng mô phỏng</strong> để minh họa, không phải tư liệu gốc.</p>
<h2>Sửa sai</h2>
<p>Lịch sử cần chính xác. Nếu bạn thấy sai sót về niên đại, tên gọi, số liệu hay cách diễn đạt, hãy gửi cho chúng tôi qua {em},
kèm nguồn tham khảo nếu có. Chúng tôi xem xét và sửa trong thời gian sớm nhất, ngày cập nhật ghi ở cuối mỗi bài.</p>
<h2>Thực hiện</h2>
<p>{TEN} do nhóm làm phim tài liệu lịch sử <strong>Trường Thắng Documentary</strong> xây dựng và phát triển.</p>"""),
        "lien-he/": ("Liên hệ", "Liên hệ Ban biên tập Học Lịch Sử: góp ý nội dung, báo sai sót, hợp tác giáo dục.", f"""
<p class="tom-tat">Ban biên tập {TEN} luôn cảm ơn mọi góp ý giúp nội dung chính xác và hữu ích hơn.</p>
<h2>Email</h2><p>{em}</p>
<h2>Bạn có thể gửi cho chúng tôi</h2>
<ul><li><strong>Báo sai sót nội dung</strong>: ghi rõ đường dẫn bài, đoạn cần sửa và nguồn tham khảo.</li>
<li><strong>Góp ý tính năng</strong>: dòng thời gian, sa bàn 3D, bộ đề ôn tập.</li>
<li><strong>Hợp tác giáo dục</strong>: nhà trường, giáo viên muốn dùng {TEN} trong giờ học.</li>
<li><strong>Yêu cầu về dữ liệu cá nhân</strong>: xem, sửa, xóa dữ liệu — theo <a href="../chinh-sach-bao-mat/">Chính sách bảo mật</a>.</li></ul>"""),
        "chinh-sach-bao-mat/": ("Chính sách bảo mật", "Học Lịch Sử thu thập dữ liệu gì, dùng vào việc gì, cookie đo lường và quyền của bạn theo Luật Bảo vệ dữ liệu cá nhân.", f"""
<p class="tom-tat">{TEN} tôn trọng quyền riêng tư của người dùng, đặc biệt là học sinh. Trang này cho biết chúng tôi thu thập dữ liệu gì,
dùng vào việc gì và bạn có những quyền nào, theo Luật Bảo vệ dữ liệu cá nhân (Luật số 91/2025/QH15).</p>
<h2>1. Bạn dùng trang mà không cần tài khoản</h2>
<p>Mọi nội dung — dòng thời gian, hồ sơ, bài học, sa bàn 3D, bộ đề — đều xem được mà không cần đăng ký hay cung cấp thông tin cá nhân.</p>
<h2>2. Dữ liệu chúng tôi có thể xử lý</h2>
<ul><li><strong>Cookie đo lường (Google Analytics)</strong>: chỉ khi bạn bấm “Đồng ý”. Dùng để đếm lượt xem, trang được đọc nhiều,
loại thiết bị, khu vực truy cập ở mức tổng hợp — giúp chúng tôi biết nên viết thêm, sửa gì. Bạn có thể đổi lựa chọn bất cứ lúc nào
bằng nút <em>Cài đặt cookie</em> ở chân trang.</li>
<li><strong>Nhật ký máy chủ</strong>: địa chỉ IP, thời điểm, trang được yêu cầu — lưu ngắn hạn để vận hành và chống tấn công.</li>
<li><strong>Bộ nhớ trên trình duyệt của bạn</strong> (localStorage): giao diện sáng/tối, lựa chọn cookie, tiến độ làm bài — chỉ nằm trên máy bạn.</li>
<li><strong>Tài khoản biên tập viên</strong>: email, tên và mật khẩu đã băm của thành viên Ban biên tập, dùng để đăng nhập trang quản trị.</li></ul>
<h2>3. Chúng tôi không làm</h2>
<ul><li>Không bán, không cho thuê, không trao đổi dữ liệu cá nhân.</li>
<li>Không cố ý thu thập dữ liệu cá nhân của trẻ em. Học sinh dùng trang không cần cung cấp bất kỳ thông tin nào.</li>
<li>Không dùng dữ liệu để quảng cáo nhắm mục tiêu.</li></ul>
<h2>4. Bên thứ ba</h2>
<p>Google Analytics (Google LLC) xử lý dữ liệu đo lường khi bạn đồng ý, theo chính sách của Google. Máy chủ của {TEN} đặt tại Việt Nam.</p>
<h2>5. Quyền của bạn</h2>
<p>Bạn có quyền được biết, đồng ý hoặc rút lại sự đồng ý, truy cập, chỉnh sửa, xóa dữ liệu cá nhân của mình và khiếu nại theo quy định
của pháp luật. Gửi yêu cầu tới {em}; chúng tôi trả lời trong thời hạn luật định.</p>
<h2>6. Thay đổi chính sách</h2><p>Khi chính sách thay đổi, ngày cập nhật ở cuối trang sẽ đổi theo.</p>"""),
        "dieu-khoan-su-dung/": ("Điều khoản sử dụng", "Điều khoản sử dụng nội dung trên Học Lịch Sử: mục đích học tập, trích dẫn có ghi nguồn, tính chất tái dựng mô phỏng.", f"""
<p class="tom-tat">Khi dùng {TEN}, bạn đồng ý với các điều khoản dưới đây.</p>
<h2>1. Mục đích</h2><p>{TEN} cung cấp nội dung lịch sử phục vụ học tập, giảng dạy và tìm hiểu. Nội dung không thay thế sách giáo khoa
chính thức hay tài liệu của cơ quan có thẩm quyền.</p>
<h2>2. Sử dụng và trích dẫn</h2>
<ul><li>Bạn được đọc, chia sẻ liên kết và dùng nội dung trong lớp học, bài thuyết trình, bài tập.</li>
<li>Khi trích dẫn, vui lòng ghi “Nguồn: {TEN} (hoclichsu.com)” kèm liên kết tới bài.</li>
<li>Không sao chép hàng loạt để đăng lại hoặc dùng vào mục đích thương mại khi chưa có đồng ý bằng văn bản.</li>
<li>Hình ảnh, mô hình 3D, lời dẫn và phim trong sa bàn thuộc {TEN}, không được tách ra để phát hành lại.</li></ul>
<h2>3. Tính chính xác</h2><p>Chúng tôi biên soạn cẩn thận từ các nguồn ghi trong bài, nhưng vẫn có thể có sai sót. Hình ảnh, chân dung và sa bàn
ghi “Tái dựng mô phỏng” là minh họa. Hãy báo cho chúng tôi qua {em} nếu bạn thấy chỗ cần sửa.</p>
<h2>4. Liên kết ngoài</h2><p>Liên kết tới trang khác chỉ để tham khảo; {TEN} không chịu trách nhiệm về nội dung của các trang đó.</p>
<h2>5. Thay đổi</h2><p>Điều khoản có thể được cập nhật; ngày cập nhật ghi ở cuối trang.</p>"""),
    }


# ---------------------------------------------------------------- chạy
def main():
    nd = doc_noi_dung()
    dd = {m["duong"]: m for m in json.loads((GOC / "data" / "duong_dan.json").read_text(encoding="utf-8"))["duong_dan"]}
    try:
        catalog = json.loads((GOC / "static" / "khong-gian" / "catalog.json").read_text(encoding="utf-8")).get("packs", [])
    except Exception:
        catalog = []
    # ngày cập nhật: đọc bản ghi lần dựng trước trên trang thật (giữ ngày khi nội dung không đổi)
    ban_ghi_cu = {}
    for nguon in (f"{CHINH}/static/seo/ban-ghi.json",):
        try:
            with urllib.request.urlopen(nguon, timeout=15) as r:
                ban_ghi_cu = json.loads(r.read())
        except Exception:
            pass
    if not ban_ghi_cu and (GOC / "data" / "seo_ban_ghi.json").exists():
        ban_ghi_cu = json.loads((GOC / "data" / "seo_ban_ghi.json").read_text(encoding="utf-8"))
    ban_ghi = {}

    # ---- chuẩn hóa từng mục
    tat_ca = {}
    for duong, m in nd.items():
        if m.get("loai") in ("muc", "lop") or not m.get("loai"):
            continue
        the = m.get("the") or dd.get(duong) or m
        m = dict(m)
        m["the"] = the
        m["ten_hien"] = (m.get("ten") or the.get("ten") or "").strip()
        if m["loai"] == "bai-hoc":
            m["ten_hien"] = the.get("ten") or m["ten_hien"]
            mm = re.search(r"lop-(\d+)/", duong)
            m["lop"] = int(mm.group(1)) if mm else ""
        m["phu_hien"] = (m.get("phu") if m.get("khoi") else the.get("phu")) or the.get("phu") or ""
        if m["loai"] in ("nhan-vat", "su-kien"):
            m["phu_hien"] = the.get("phu") or m["phu_hien"]
        m["khoi"], m["so_chu"] = loc_khoi(m.get("khoi"), m["ten_hien"])
        if not m["khoi"]:
            m["so_chu"] = len(the.get("mo_ta") or "")
        if m["loai"] == "nhan-vat":   # ảnh đại diện nhân vật là minh họa chung theo vai trò — không đưa vào trang
            m["khoi"] = [k for k in m["khoi"] if k.get("k") != "img" or k.get("cap")]
        _, _, dau = ve_khoi(m.get("khoi"), "", set(), m["ten_hien"])
        m["tom_tat"] = loi_dan(m, the, dau)
        m["mo_ta_meta"] = cat(m["tom_tat"] if m["loai"] == "nhan-vat" and len(m["tom_tat"]) > 80 else (dau or m["tom_tat"] or f"{m['ten_hien']} trên {TEN}."), 158)
        m["tieu_de"] = tieu_de_trang(m)
        if m["loai"] == "khong-gian":
            ma = duong.strip("/").split("/")[-1]
            for p in catalog:
                if p.get("id") == ma and p.get("url"):
                    m["url3d"] = p["url"].lstrip("/")
            if not m.get("url3d") and (GOC / "static" / "khong-gian" / ma).exists():
                m["url3d"] = f"khong-gian/{ma}/"
        tat_ca[duong] = m

    # ---- bài trùng tên (ví dụ hai hồ sơ “Âu Lạc”): bản ít nội dung trỏ canonical về bản nhiều nội dung
    nhom_trung = {}
    for d, m in tat_ca.items():
        nhom_trung.setdefault((m["loai"], khong_dau(m["ten_hien"]), m["phu_hien"]), []).append(d)
    so_trung = 0
    for ds in nhom_trung.values():
        if len(ds) > 1:
            chinh = max(ds, key=lambda d: (tat_ca[d]["so_chu"], -len(d)))
            for d in ds:
                if d != chinh:
                    tat_ca[d]["ban_chinh"] = chinh
                    so_trung += 1

    # ---- thứ tự trong chuyên mục
    chi_muc = {}
    for loai in ("nhan-vat", "trieu-dai", "su-kien", "hcm", "bai-hoc", "khong-gian"):
        ds = [d for d, m in tat_ca.items() if m["loai"] == loai and not m.get("ban_chinh")]
        if loai == "nhan-vat":
            ds.sort(key=lambda d: khong_dau(tat_ca[d]["ten_hien"]))
        elif loai in ("trieu-dai", "su-kien"):
            ds.sort(key=lambda d: (nam_dau(tat_ca[d]["phu_hien"] or tat_ca[d]["the"].get("phu")), khong_dau(tat_ca[d]["ten_hien"])))
        elif loai == "hcm":
            ds.sort(key=lambda d: d)
        chi_muc[loai] = ds

    co_trang = set(tat_ca) | set(MUC) | {f"sach-giao-khoa-lich-su/lop-{g}/" for g in range(6, 13)} | \
        {"gioi-thieu/", "lien-he/", "chinh-sach-bao-mat/", "dieu-khoan-su-dung/"}

    # ---- ảnh chia sẻ
    og = SITE / "static" / "og"
    og.mkdir(parents=True, exist_ok=True)
    BD.the_web().save(og / "hoc-lich-su.jpg", quality=86, optimize=True)
    anh_web = f"{URL}/static/og/hoc-lich-su.jpg"

    def anh_cho(duong, the):
        ma = hashlib.sha1(duong.encode()).hexdigest()[:10]
        ten_anh = duong.strip("/").replace("/", "--")[:90] + "-" + ma[:4] + ".jpg"
        f = og / ten_anh
        if not f.exists():
            BD.the({"ten": the.get("ten") or "", "phu": the.get("phu") or "", "nhan": the.get("nhan") or "",
                    "anh": the.get("anh") or ""}).save(f, quality=84, optimize=True)
        return f"{URL}/static/og/{ten_anh}"

    def ghi(duong, s):
        f = SITE / duong / "index.html"
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(s, encoding="utf-8")

    def ngay_cua(duong, noi):
        h = hashlib.sha1(noi.encode()).hexdigest()[:16]
        cu = ban_ghi_cu.get(duong)
        ngay = cu[1] if cu and cu[0] == h else HOM_NAY
        ban_ghi[duong] = [h, ngay]
        return ngay

    # ---- trang bài
    dem = {"index": 0, "noindex": 0}
    for duong, m in tat_ca.items():
        noi_bam = json.dumps([m.get("khoi"), m["ten_hien"], m["phu_hien"]], ensure_ascii=False)
        ngay = ngay_cua(duong, noi_bam)
        m["ngay"] = ngay
        ghi(duong, dung_bai(duong, m, tat_ca, co_trang, anh_cho(duong, m["the"]), ngay, chi_muc))
        dem["index" if chi_muc_ok(m) else "noindex"] += 1

    # ---- trang chuyên mục
    def ds_muc(loai, ghi_chu=lambda m: m.get("phu_hien", "")):
        return [(d, tat_ca[d]["ten_hien"], ghi_chu(tat_ca[d])) for d in chi_muc.get(loai, [])]

    nv = {}
    for d in chi_muc.get("nhan-vat", []):
        nv.setdefault(chu_cai(tat_ca[d]["ten_hien"]), []).append((d, tat_ca[d]["ten_hien"], tat_ca[d].get("phu_hien", "")))
    thu_tu = sorted(nv, key=lambda c: ("ĐĐ" if c == "Đ" else "") + khong_dau(c) if c != "Đ" else "d~")
    muc_trang = {
        "nhan-vat-lich-su/": [(c, nv[c]) for c in thu_tu],
        "dong-thoi-gian-su-viet/": [(g, ds) for g, ds in (
            ("Việt Nam", [x for x in ds_muc("trieu-dai") if not la_tq(tat_ca[x[0]])]),
            ("Trung Quốc (đối chiếu)", [x for x in ds_muc("trieu-dai") if la_tq(tat_ca[x[0]])])) if ds],
        "su-kien/": [(None, ds_muc("su-kien"))],
        "chu-tich-ho-chi-minh/": [(None, ds_muc("hcm"))],
        "khong-gian-lich-su/": [(None, ds_muc("khong-gian"))],
    }
    nut_rieng = {
        "khong-gian-lich-su/": [("◉ Mở bản đồ Không gian lịch sử", "?p=khong-gian-lich-su/")],
        "bao-tang-quan-su/": [("3D Vào Bảo tàng quân sự", "khong-gian/bao-tang-quan-su/"), ("Mở trong trang chính", "?p=bao-tang-quan-su/")],
        "bo-de-on-su/": [("Làm bài ôn tập", "on-thi/"), ("Mở trong trang chính", "?p=bo-de-on-su/")],
    }
    # SGK: theo lớp
    lop = {}
    for d in chi_muc.get("bai-hoc", []):
        lop.setdefault(tat_ca[d]["lop"], []).append((d, tat_ca[d]["ten_hien"], ""))
    muc_trang["sach-giao-khoa-lich-su/"] = [(f"Lịch sử lớp {g}", lop[g]) for g in sorted(lop)]
    muc_trang["bao-tang-quan-su/"] = []
    muc_trang["bo-de-on-su/"] = []
    them_bt = ""
    try:
        hv = json.loads((GOC / "static" / "khong-gian" / "bao-tang-quan-su" / "data" / "hien-vat.json").read_text(encoding="utf-8"))
        hv = hv.get("hien_vat", hv) if isinstance(hv, dict) else hv
        ten_hv = [x.get("ten") or x.get("name") for x in hv if isinstance(x, dict) and (x.get("ten") or x.get("name"))]
        if ten_hv:
            them_bt = "<h2>Hiện vật trưng bày</h2><ul>" + "".join(f"<li>{e(t)}</li>" for t in ten_hv) + "</ul>"
    except Exception:
        pass
    for duong, nhom in muc_trang.items():
        tieu, _, gt = MUC[duong]
        noi = json.dumps(nhom, ensure_ascii=False)
        extra = them_bt if duong == "bao-tang-quan-su/" else ""
        if duong == "bo-de-on-su/":
            extra = ("<h2>Các lớp</h2><ul><li>Lớp 10: lịch sử và sử học, các nền văn minh, cách mạng công nghiệp…</li>"
                     "<li>Lớp 11: cách mạng tư sản, chủ nghĩa xã hội, chiến tranh bảo vệ Tổ quốc, Biển Đông…</li>"
                     "<li>Lớp 12: thế giới sau 1945, cách mạng tháng Tám, kháng chiến chống Pháp, chống Mỹ, Đổi mới…</li></ul>")
        if duong == "dong-thoi-gian-su-viet/":
            extra = f'<p>Xem thêm: <a href="../su-kien/">Sự kiện lịch sử</a> · <a href="../nhan-vat-lich-su/">Nhân vật lịch sử</a></p>'
        ghi(duong, dung_muc(duong, tieu, gt, nhom, anh_web, ngay_cua(duong, noi + extra), extra, nut=nut_rieng.get(duong)))
    for g in sorted(lop):
        d = f"sach-giao-khoa-lich-su/lop-{g}/"
        gt = (f"Các bài học Lịch sử lớp {g} theo bộ sách Kết nối tri thức với cuộc sống: tóm tắt nội dung, ghi nhớ, "
              f"liên kết tới nhân vật và sự kiện trên dòng thời gian.")
        ghi(d, dung_muc(d, f"Lịch sử lớp {g}", gt, [(None, lop[g])], anh_web, ngay_cua(d, json.dumps(lop[g], ensure_ascii=False)),
                        thu_phap=False))

    # ---- trang thông tin
    so = {k: len(v) for k, v in chi_muc.items()}
    for duong, (tieu, mo_ta, than) in trang_thong_tin(so).items():
        ghi(duong, trang_tinh(duong, tieu, mo_ta, than, anh_web, ngay_cua(duong, than)))

    # ---- trang chủ (ứng dụng): thẻ chia sẻ, canonical, JSON-LD, robots
    chu = SITE / "index.html"
    s = chu.read_text(encoding="utf-8")
    i = s.find("<title>"); j = s.find("</title>", i) + len("</title>")
    tieu_de = html.unescape(s[i + 7:j - 8])
    s = re.sub(r'<meta name="description"[^>]*>', "", s, count=1)
    # Bản gốc V4.1 còn <meta name="robots" content="noindex, nofollow"> (thời chưa công khai) — trang chủ trên VPS đang bị
    # Google bỏ qua. Bỏ thẻ cũ, đặt lại theo môi trường.
    s = re.sub(r'<meta name="robots"[^>]*>', "", s)
    i = s.find("<title>"); j = s.find("</title>", i) + len("</title>")
    them = BD.the_meta(tieu_de, BD.MO_TA_WEB, CHINH + "/", anh_web).replace(f"<title>{html.escape(tieu_de)}</title>", "", 1)
    them += f'<meta name="robots" content="{"index,follow,max-image-preview:large" if LA_CHINH else "noindex,follow"}">'
    ld_chu = {"@context": "https://schema.org", "@graph": [WEB, ORG]}
    them += f'<script type="application/ld+json">{json.dumps(ld_chu, ensure_ascii=False, separators=(",", ":"))}</script>'
    s = s[:j] + them + s[j:]
    chu.write_text(s, encoding="utf-8")

    # ---- 404: địa chỉ của ứng dụng chưa có trang tĩnh → mở trong ứng dụng; còn lại: trang báo lỗi có liên kết
    (SITE / "404.html").write_text(
        '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="robots" content="noindex">'
        '<meta name="viewport" content="width=device-width, initial-scale=1"><title>Không tìm thấy trang | Học Lịch Sử</title><script>'
        '(function(){var p=location.pathname,m=p.match(/^(.*?\\/)(dong-thoi-gian-su-viet|chu-tich-ho-chi-minh|nhan-vat-lich-su|'
        'khong-gian-lich-su|sach-giao-khoa-lich-su|bo-de-on-su|bao-tang-quan-su|su-kien)(\\/.*|$)/);'
        'if(m)location.replace(m[1]+"?p="+encodeURIComponent(m[2]+(m[3]||"/")));})()</script>'
        '<style>body{background:#141c21;color:#ece4d3;font:17px/1.7 system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center}a{color:#f0c674}</style>'
        '</head><body><main><h1>Không tìm thấy trang</h1><p>Địa chỉ này không có hoặc đã đổi. '
        '<a href="/">Về trang chủ Học Lịch Sử</a> · <a href="/nhan-vat-lich-su/">Nhân vật</a> · <a href="/su-kien/">Sự kiện</a></p></main></body></html>',
        encoding="utf-8")

    # ---- sitemap, robots, llms, IndexNow, bản ghi
    vao = [("", HOM_NAY)] + [(d, ban_ghi[d][1]) for d in MUC] + \
          [(f"sach-giao-khoa-lich-su/lop-{g}/", ban_ghi[f"sach-giao-khoa-lich-su/lop-{g}/"][1]) for g in sorted(lop)] + \
          [(d, ban_ghi[d][1]) for d in ("gioi-thieu/", "lien-he/", "chinh-sach-bao-mat/", "dieu-khoan-su-dung/")] + \
          [(d, m["ngay"]) for d, m in tat_ca.items() if chi_muc_ok(m)]
    (SITE / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        "".join(f"<url><loc>{e(CHINH + '/' + d)}</loc><lastmod>{n}</lastmod></url>\n" for d, n in vao) + "</urlset>\n", encoding="utf-8")
    bot = ["Googlebot", "Bingbot", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User",
           "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot", "Applebot-Extended", "CCBot", "DuckDuckBot", "coccocbot"]
    if LA_CHINH:
        robots = ("# Học Lịch Sử — chào đón công cụ tìm kiếm và trợ lý AI đọc, trích dẫn nội dung (ghi nguồn hoclichsu.com).\n"
                  + "".join(f"User-agent: {b}\n" for b in bot) + "Allow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /quan-tri\n\n"
                  "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /quan-tri\n\n"
                  f"Sitemap: {CHINH}/sitemap.xml\n")
    else:
        robots = "# Bản xem thử — trang chính là https://hoclichsu.com\nUser-agent: *\nDisallow: /\n"
    (SITE / "robots.txt").write_text(robots, encoding="utf-8")
    (SITE / f"{INDEXNOW}.txt").write_text(INDEXNOW, encoding="utf-8")

    def dong(d):
        m = tat_ca[d]
        return f"- [{m['ten_hien']}]({CHINH}/{d}): {cat(m['mo_ta_meta'], 150)}"
    tieu_muc = [("Triều đại và thời kỳ", "trieu-dai"), ("Sự kiện lịch sử", "su-kien"), ("Nhân vật lịch sử", "nhan-vat"),
                ("Chủ tịch Hồ Chí Minh", "hcm"), ("Sách giáo khoa Lịch sử lớp 6–12", "bai-hoc"), ("Sa bàn 3D", "khong-gian")]
    llms = [f"# {TEN}", "",
            f"> {TEN} (hoclichsu.com) là trang học lịch sử Việt Nam bằng tiếng Việt: dòng thời gian các triều đại, "
            f"{so.get('nhan-vat', 0)} hồ sơ nhân vật, sự kiện, cuộc đời Chủ tịch Hồ Chí Minh, bài học Lịch sử lớp 6–12 (Kết nối tri thức), "
            "bộ đề ôn tập và sa bàn 3D tái dựng các trận đánh. Bài viết có ghi chú nguồn đến từng trang sách "
            "(Đại Việt sử ký toàn thư, Việt Nam sử lược, Lịch sử Việt Nam 15 tập, Từ điển nhân vật lịch sử Việt Nam…).", "",
            "Khi trích dẫn, vui lòng ghi nguồn “Học Lịch Sử (hoclichsu.com)” kèm liên kết tới bài.", "",
            "## Chuyên mục", ""] + [f"- [{MUC[d][0]}]({CHINH}/{d}): {MUC[d][2]}" for d in MENU] + [""]
    for tieu, loai in tieu_muc:
        ds = [d for d in chi_muc.get(loai, []) if chi_muc_ok(tat_ca[d])]
        if ds:
            llms += [f"## {tieu}", ""] + [dong(d) for d in ds] + [""]
    llms += ["## Về trang", "", f"- [Giới thiệu]({CHINH}/gioi-thieu/)", f"- [Chính sách bảo mật]({CHINH}/chinh-sach-bao-mat/)",
             f"- [Liên hệ]({CHINH}/lien-he/): {EMAIL}", f"- [Toàn văn nội dung cho mô hình ngôn ngữ]({CHINH}/llms-full.txt)", ""]
    (SITE / "llms.txt").write_text("\n".join(llms), encoding="utf-8")
    full = [f"# {TEN} — toàn văn nội dung (hoclichsu.com)", "",
            "Nguồn: Ban biên tập Học Lịch Sử. Mỗi mục có đường dẫn gốc để trích dẫn.", ""]
    for tieu, loai in tieu_muc:
        for d in chi_muc.get(loai, []):
            m = tat_ca[d]
            if not chi_muc_ok(m):
                continue
            full += [f"## {m['ten_hien']}", f"URL: {CHINH}/{d}"]
            if m.get("phu_hien"): full.append(f"Thời gian/niên đại: {m['phu_hien']}")
            for k in m.get("khoi") or []:
                if k["k"] == "h": full.append(f"### {k['c']}")
                elif k["k"] in ("p", "q"): full.append(van_ban(k["c"]))
                elif k["k"] in ("ul", "ol"): full += ["- " + van_ban(x) for x in k["c"]]
                elif k["k"] == "table": full += [" | ".join(van_ban(o["c"]) for o in r) for r in k["c"]]
                elif k["k"] == "gc": full += ["Nguồn: " + x for x in k["c"]]
            full.append("")
    (SITE / "llms-full.txt").write_text("\n".join(full), encoding="utf-8")
    (SITE / "static" / "seo").mkdir(parents=True, exist_ok=True)
    (SITE / "static" / "seo" / "ban-ghi.json").write_text(json.dumps(ban_ghi, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"SEO ({URL}): {len(tat_ca)} bài ({dem['index']} lập chỉ mục, {dem['noindex']} noindex: ngắn < {NGUONG} ký tự hoặc trùng {so_trung}), "
          f"{len(muc_trang) + len(lop)} trang chuyên mục, 4 trang thông tin, sitemap {len(vao)} địa chỉ, "
          f"llms-full.txt {len(chr(10).join(full)) // 1024} KB")


if __name__ == "__main__":
    main()
