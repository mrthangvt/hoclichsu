#!/usr/bin/env python3
"""Học Lịch Sử V8.3 — xếp các hồ sơ Nhân vật lịch sử theo dòng thời gian (thời kỳ, triều đại, vai trò, phạm vi, loại).

    python3 vietsu/tools/build_v59.py          # trước, để có ứng dụng mới nhất
    python3 vietsu/tools/phan_loai_nhan_vat.py

Đọc dữ liệu ngay từ ứng dụng đã dựng (mọi lớp dữ liệu persons + details của dòng thời gian), rồi ghi:
  - static/v83/nhan-vat.json        phân loại cho trang Nhân vật (static/v83.js đọc)
  - docs/NHAN_VAT_PHAN_LOAI.md      báo cáo: số hồ sơ mỗi nhóm, căn cứ, hồ sơ chưa phân loại, lỗi dữ liệu cần sửa

NGUYÊN TẮC (yêu cầu chủ dự án 03/12/2026): không suy đoán. Mỗi hồ sơ chỉ được xếp khi dữ liệu hiện có nói rõ:
  1. Dòng thời gian: hồ sơ có trong danh sách nhân vật của một triều đại / thời kỳ (details[*].people).
  2. Vai trò ghi rõ triều đại: “Vua thứ 2 · Nhà Lý”, “thời Trần”, “Tướng nhà Đông Hán”…
  3. Vai trò nhắc sự kiện định nghĩa thời kỳ: “khởi nghĩa Lam Sơn” (thời 6), “khởi nghĩa Hai Bà Trưng” (thời 2).
  4. Nhóm nguồn (trường kind) của bộ dữ liệu: “Thời Nguyễn – kháng Pháp thế kỉ XIX”, “Phong trào yêu nước đầu thế kỉ XX”.
  5. Năm sinh – mất ghi trong niên đại (chỉ cho nhân vật từ thế kỷ XIX trở đi, không có căn cứ 1–4).
Không đủ căn cứ → mục “Chưa phân loại”. Không đổi, không xoá, không thêm hồ sơ; không sửa nội dung.
"""
import asyncio, json, pathlib, re, sys, tempfile
from datetime import date

GOC = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(GOC / "tools"))
from xuat_noi_dung import may_chu  # noqa: E402

RA_JSON = GOC / "static" / "v83" / "nhan-vat.json"
RA_MD = GOC.parent / "docs" / "NHAN_VAT_PHAN_LOAI.md"
NAM_NAY = date.today().year

# ---------------------------------------------------------------- thời kỳ
THOI_KY = [
    ("dung-nuoc", "Thời dựng nước: Hồng Bàng – Âu Lạc", "Truyền thuyết – thế kỷ II TCN",
     "Thời Hồng Bàng – Văn Lang: niên đại ước lệ, theo truyền thuyết."),
    ("bac-thuoc", "Bắc thuộc và đấu tranh giành quyền tự chủ", "Thế kỷ II TCN – 938",
     "Các chính quyền tự chủ (Trưng Nữ Vương, Vạn Xuân, họ Khúc – Dương) xen giữa những thời thuộc Hán, Ngô, Tùy, Đường. "
     "Nam Việt – nhà Triệu và Sĩ Vương được sử cũ chép thành kỷ riêng; hồ sơ ghi rõ là quan điểm sử cổ."),
    ("ngo-dinh-tien-le", "Ngô – Đinh – Tiền Lê", "939 – 1009", "Gồm thời loạn mười hai sứ quân (965 – 968)."),
    ("ly", "Nhà Lý", "1009 – 1225", ""),
    ("tran-ho", "Nhà Trần – nhà Hồ", "1225 – 1407", "Cùng thời: Chăm-pa ở phía Nam; nhà Nguyên (Mông Cổ) ba lần xâm lược."),
    ("minh-thuoc", "Minh thuộc và khởi nghĩa Lam Sơn", "1407 – 1427",
     "Nhà Hậu Trần (1407 – 1414) kháng chiến cùng thời với ách đô hộ nhà Minh; khởi nghĩa Lam Sơn từ năm 1418."),
    ("le-so", "Lê sơ", "1428 – 1527", ""),
    ("mac-le-trinh-nguyen", "Nhà Mạc, Lê trung hưng và thời Trịnh – Nguyễn phân tranh", "1527 – cuối thế kỷ XVIII",
     "Các chính quyền cùng thời, không nối tiếp: nhà Mạc (1527 – 1592) và nhà Lê trung hưng (Nam – Bắc triều); "
     "từ thế kỷ XVII chúa Trịnh ở Đàng Ngoài và chúa Nguyễn ở Đàng Trong."),
    ("tay-son", "Tây Sơn", "Cuối thế kỷ XVIII – 1802",
     "Cùng thời với những năm cuối Lê – Trịnh ở Đàng Ngoài và lực lượng Nguyễn Ánh ở phía Nam."),
    ("nha-nguyen", "Nhà Nguyễn và quá trình Pháp xâm lược", "1802 – cuối thế kỷ XIX", ""),
    ("yeu-nuoc-1945", "Phong trào yêu nước và cách mạng đến năm 1945", "Đầu thế kỷ XX – 1945",
     "Nhà Nguyễn vẫn tồn tại dưới chế độ thuộc địa của Pháp đến năm 1945."),
    ("tu-1945", "Việt Nam từ năm 1945 đến nay", "1945 – nay",
     "1954 – 1975: đất nước chia hai miền với hai chính quyền cùng thời."),
]
THE_GIOI = ("the-gioi", "Nhân vật thế giới và đối chiếu lịch sử", "",
            "Nhân vật nước ngoài không trực tiếp tham gia sự kiện của lịch sử Việt Nam — để đối chiếu cùng thời.")
CHUA = ("chua-phan-loai", "Chưa phân loại", "", "Dữ liệu hiện có chưa đủ căn cứ để xếp vào một thời kỳ.")
SO_TK = {m: i for i, (m, *_) in enumerate(THOI_KY)}

# details (dòng thời gian) → (thời kỳ, tên triều đại / chính thể, phạm vi)
DONG_THOI_GIAN = {
    "xichquy": ("dung-nuoc", "Xích Quỷ (truyền thuyết)"), "vanlang": ("dung-nuoc", "Văn Lang – Hùng Vương"),
    "hongbang": ("dung-nuoc", "Văn Lang – Hùng Vương"), "aulac": ("dung-nuoc", "Âu Lạc"), "thuc": ("dung-nuoc", "Âu Lạc"),
    "namviet": ("bac-thuoc", "Nam Việt – nhà Triệu"), "bacthuoc": ("bac-thuoc", "Thời Bắc thuộc"),
    "tayhan-thuoc": ("bac-thuoc", "Thuộc Tây Hán"), "trung-vuong": ("bac-thuoc", "Trưng Nữ Vương"),
    "donghan-thuoc": ("bac-thuoc", "Thuộc Đông Hán"), "si-nhiep": ("bac-thuoc", "Sĩ Vương"),
    "ngo-tan-nam-trieu": ("bac-thuoc", "Thuộc Ngô, Tấn, Nam triều"), "vanxuan": ("bac-thuoc", "Vạn Xuân – Tiền Lý"),
    "tien-ly": ("bac-thuoc", "Vạn Xuân – Tiền Lý"), "trieu-viet-vuong": ("bac-thuoc", "Triệu Việt Vương"),
    "hau-ly": ("bac-thuoc", "Hậu Lý"), "tuy-duong": ("bac-thuoc", "Thuộc Tùy – Đường"),
    "khuc": ("bac-thuoc", "Họ Khúc – Dương Đình Nghệ"), "khuc-duong": ("bac-thuoc", "Họ Khúc – Dương Đình Nghệ"),
    "ngo": ("ngo-dinh-tien-le", "Nhà Ngô"), "su-quan": ("ngo-dinh-tien-le", "Loạn 12 sứ quân"),
    "dinh": ("ngo-dinh-tien-le", "Nhà Đinh"), "tienle": ("ngo-dinh-tien-le", "Nhà Tiền Lê"),
    "ly": ("ly", "Nhà Lý"), "tran": ("tran-ho", "Nhà Trần"), "ho": ("tran-ho", "Nhà Hồ"),
    "hautran": ("minh-thuoc", "Nhà Hậu Trần"), "hau-tran": ("minh-thuoc", "Nhà Hậu Trần"),
    "minhthuoc": ("minh-thuoc", "Thuộc Minh – khởi nghĩa Lam Sơn"), "minh-thuoc": ("minh-thuoc", "Thuộc Minh – khởi nghĩa Lam Sơn"),
    "leso": ("le-so", "Nhà Lê sơ"), "le-so": ("le-so", "Nhà Lê sơ"), "mac": ("mac-le-trinh-nguyen", "Nhà Mạc"),
    "letrung": ("mac-le-trinh-nguyen", "Lê trung hưng"), "le-trung-hung": ("mac-le-trinh-nguyen", "Lê trung hưng"),
    "tayson": ("tay-son", "Tây Sơn"), "nguyenvn": ("nha-nguyen", "Nhà Nguyễn"), "south": ("tu-1945", "Việt Nam Cộng hòa"),
}
# Triều đại Trung Quốc / chính thể khác trên dòng thời gian (chỉ để ghi chính thể, không xếp vào thời kỳ Việt Nam)
NUOC_NGOAI = {
    "nguyen": ("Nhà Nguyên", "cn"), "thanh": ("Nhà Thanh", "cn"), "tan": ("Nhà Tần", "cn"), "tayhan": ("Tây Hán", "cn"),
    "donghan": ("Đông Hán", "cn"), "dongngo": ("Đông Ngô", "cn"), "tuy": ("Nhà Tùy", "cn"), "duong": ("Nhà Đường", "cn"),
    "namtong": ("Nam Tống", "cn"), "tong": ("Bắc Tống", "cn"), "mongco": ("Đế quốc Mông Cổ", "khac"),
}
# Vai trò ghi rõ triều đại Việt Nam (“Vua thứ 2 · Nhà Lý”, “Phó tướng quân thủy thời Trần”)
VAI_TRIEU = [
    (r"Nhà Triệu \(Nam Việt\)", "bac-thuoc", "Nam Việt – nhà Triệu"), (r"Họ Khúc", "bac-thuoc", "Họ Khúc – Dương Đình Nghệ"),
    (r"Nhà Ngô\b", "ngo-dinh-tien-le", "Nhà Ngô"), (r"Nhà Đinh", "ngo-dinh-tien-le", "Nhà Đinh"),
    (r"Nhà Tiền Lê", "ngo-dinh-tien-le", "Nhà Tiền Lê"), (r"Nhà Lý\b|thời Lý\b", "ly", "Nhà Lý"),
    (r"Nhà Trần\b|thời Trần\b", "tran-ho", "Nhà Trần"), (r"Nhà Hồ\b", "tran-ho", "Nhà Hồ"),
    (r"Nhà Lê sơ", "le-so", "Nhà Lê sơ"), (r"Nhà Mạc", "mac-le-trinh-nguyen", "Nhà Mạc"),
    (r"Nhà Lê trung hưng", "mac-le-trinh-nguyen", "Lê trung hưng"), (r"Nhà Tây Sơn", "tay-son", "Tây Sơn"),
    (r"Nhà Nguyễn\b", "nha-nguyen", "Nhà Nguyễn"),
]
# Vai trò nhắc sự kiện định nghĩa thời kỳ
VAI_SU_KIEN = [(r"khởi nghĩa Lam Sơn|Lam Sơn", "minh-thuoc", "Thuộc Minh – khởi nghĩa Lam Sơn"),
               (r"Hai Bà Trưng", "bac-thuoc", "Trưng Nữ Vương")]
# Nhóm nguồn (trường kind) của bộ dữ liệu V5.9
KIND_THOI_KY = {"Thời Nguyễn – kháng Pháp thế kỉ XIX": "nha-nguyen", "Phong trào yêu nước đầu thế kỉ XX": "yeu-nuoc-1945"}

# Nhân vật nước ngoài có vai trò ghi rõ chính thể và mốc năm rơi vào một thời kỳ Việt Nam: xếp vào thời kỳ đó, phạm vi nước ngoài.
# (Các tướng, quan cai trị trong “Các triều Lý – Trần – Lê và nhân vật nước ngoài” của bộ dữ liệu SGK.)
NGOAI_VAI = [(r"nhà Đông Hán|Đông Hán", "Đông Hán", "cn"), (r"nhà Đường", "Nhà Đường", "cn"), (r"nhà Nguyên", "Nhà Nguyên", "cn"),
             (r"nhà Minh", "Nhà Minh", "cn"), (r"nhà Thanh", "Nhà Thanh", "cn"), (r"Thái thú Giao Chỉ", "Thời Bắc thuộc", "cn"),
             (r"Chăm-pa", "Chăm-pa", "khac")]

# Hồ sơ nhóm / chủ đề văn hóa: căn cứ là tên hồ sơ gộp nhiều người, hoặc vai trò ghi là danh xưng / biểu tượng văn hóa
def loai_ho_so(id_, p):
    ten, vai, nk = p["name"], p["role"], p["period"]
    loai, cc = [], []
    if p.get("classification") == "truyền thuyết" or "truyền thuyết" in (vai + " " + nk).lower():
        loai.append("truyen-thuyet"); cc.append("phân loại/niên đại/vai trò ghi “truyền thuyết”")
    if " / " in ten or vai.startswith("Danh xưng") or vai == "Nhân vật thời Sở Hán":
        loai.append("nhom"); cc.append("tên hoặc vai trò cho thấy hồ sơ gộp nhiều người")
    if "văn hóa" in vai.lower() and ("Biểu tượng" in vai or "Gợi nhớ" in vai):
        loai.append("van-hoa"); cc.append("vai trò ghi “" + vai + "”")
    if not [x for x in loai if x != "nhom"]:
        loai.insert(0, "lich-su")
    return loai, cc


VAI_TRO = [  # (mã, tên, mẫu trong trường vai trò)
    ("dung-dau", "Vua, chúa, người lập chính quyền",
     r"\bvua\b|hoàng đế|\bchúa\b|đại hãn|sáng lập|khai sáng|người lập|đặt nền móng|đứng đầu|danh xưng các vua|tiết độ sứ"),
    ("khoi-nghia", "Lãnh đạo khởi nghĩa, phong trào",
     r"khởi nghĩa|nổi dậy|thủ lĩnh|lãnh tụ|lãnh đạo chống|lãnh đạo kháng|nghĩa quân|cần vương|kháng pháp|phong trào|bình tây"),
    ("tuong-linh", "Tướng lĩnh, quân sự",
     r"vũ trang|tướng|tiết chế|quân sự|chỉ huy|tư lệnh|tham mưu|chiến sĩ|du kích|tiểu đội|pháo|binh|biệt động|công an"),
    ("chinh-tri", "Quan lại, chính trị, ngoại giao",
     r"quan\b|quan lại|quan văn|đại thần|thái sư|phụ chính|sứ thần|ngoại giao|chính trị|bộ trưởng|tổng đốc|thái thú|công thần|"
     r"văn thần|danh thần|mưu thần|cách mạng|lãnh đạo|chủ tịch|tổng bí thư|bí thư|ủy viên|xứ ủy|chính phủ|mặt trận|cố vấn|cải cách|canh tân|"
     r"chí sĩ|yêu nước|tổng binh|thục trưởng|hội chủ|tư sản|chuyển giao|phù lê|thế lực|khai phá"),
    ("van-hoa", "Văn hóa, giáo dục, khoa học",
     r"nhà thơ|thi nhân|thi hào|nữ sĩ|nhà văn|học giả|sử gia|nhà sử|nhà giáo|giáo sư|bác học|trạng nguyên|danh y|bác sĩ|nhạc sĩ|"
     r"nhà báo|khoa học|toán|dịch giả|tác giả|danh họa|văn hóa|ngôn ngữ|từ điển|nhà nho|học sinh|nhà dân tộc học|y học|địa học|"
     r"giáo dục|cung oán|văn thân|phu tử"),
    ("ton-giao", "Tôn giáo", r"thiền|tăng thống|phật|tổ thứ|đại sư|trúc lâm"),
    ("hoang-toc", "Hoàng tộc, hậu phi", r"hoàng hậu|công chúa|nguyên phi|thái hậu|con trưởng|hoàng thái|thân sinh|vợ "),
    ("anh-hung", "Anh hùng, liệt sĩ", r"anh hùng|liệt sĩ"),
]
TANG = {"dung-dau": 1, "khoi-nghia": 2, "anh-hung": 2, "tuong-linh": 3, "chinh-tri": 3, "hoang-toc": 3,
        "van-hoa": 4, "ton-giao": 4}
TEN_TANG = {1: "Vua, chúa và người lập chính quyền", 2: "Lãnh đạo khởi nghĩa, phong trào và anh hùng",
            3: "Tướng lĩnh, quan lại, nhà ngoại giao và hoạt động chính trị", 4: "Văn hóa, tôn giáo, học thuật và xã hội",
            5: "Nhân vật nước ngoài liên quan trực tiếp", 6: "Chưa xác định rõ vai trò"}


def nam_cua(chuoi):
    """Các năm trong một chuỗi niên đại (âm nếu TCN). Bỏ qua thế kỷ (không phải mốc năm)."""
    s = chuoi or ""
    tcn = "TCN" in s
    ds = [int(x) for x in re.findall(r"(?<![\dIVX])(\d{1,4})(?!\d)", s)]
    ds = [x for x in ds if 1 <= x <= NAM_NAY]
    return [-x for x in ds] if tcn else ds


def tk_theo_nam(nam):
    if nam < 1802:
        return None
    if nam < 1900:
        return "nha-nguyen"
    if nam <= 1945:
        return "yeu-nuoc-1945"
    return "tu-1945"


JS = r"""
(() => {
  const P = {}, D = {};
  for (const [k, v] of Object.entries(persons)) P[k] = {name: v.name || '', period: v.period || '', role: v.role || '',
    kind: v.kind || null, classification: v.classification || null, country: v.country || null, status: v.status || null,
    battles: (v.battles || []).map((b) => b[0]), ties: (v.ties || []).map((t) => t[0])};
  for (const [k, v] of Object.entries(details)) D[k] = {name: v.name || '', period: v.period || '', people: (v.people || []).map((x) => x[3] || '').filter(Boolean)};
  return {P, D};
})()
"""


async def doc_app():
    from playwright.async_api import async_playwright
    tm = pathlib.Path(tempfile.mkdtemp(prefix="hls-nv-"))
    (tm / "index.html").symlink_to(GOC / "static" / "Viet_Su_Timeline_V5.9_Offline.html")
    (tm / "static").symlink_to(GOC / "static")
    (tm / "khong-gian").symlink_to(GOC / "static" / "khong-gian")
    s = may_chu(tm)
    goc = f"http://127.0.0.1:{s.server_port}/"
    async with async_playwright() as p:
        kw = {"args": ["--no-sandbox"]}
        if pathlib.Path("/usr/bin/google-chrome").exists():
            kw["executable_path"] = "/usr/bin/google-chrome"
        b = await p.chromium.launch(**kw)
        ctx = await b.new_context()

        async def chan(route):
            u = route.request.url
            return await (route.continue_() if u.startswith(goc) and "/api/" not in u else route.abort())
        await ctx.route("**/*", chan)
        pg = await ctx.new_page()
        await pg.goto(goc, wait_until="load")
        await pg.wait_for_function("typeof persons!=='undefined' && typeof details!=='undefined'", timeout=60000)
        await pg.wait_for_timeout(2500)
        kq = await pg.evaluate(JS)
        await b.close()
    s.shutdown()
    return kq["P"], kq["D"]


def phan_loai(P, D):
    thuoc = {}                                     # id → [(details id)]
    for did, d in D.items():
        for pid in d["people"]:
            thuoc.setdefault(pid, [])
            if did not in thuoc[pid]:
                thuoc[pid].append(did)
    loi = []                                       # lỗi dữ liệu phát hiện được
    kq, cc_all = {}, {}
    for id_, p in P.items():
        tks, trieu, pv, cc = [], [], "vn", []

        def them(tk, tr=None, can_cu=None):
            if tk and tk not in tks:
                tks.append(tk)
            if tr and tr not in trieu:
                trieu.append(tr)
            if can_cu and can_cu not in cc:
                cc.append(can_cu)
        ds_did = thuoc.get(id_, [])
        # Lỗi đã biết: mục “Nhà Nguyên” (Trung Quốc) của dòng thời gian trùng mã “nguyen” nên chứa cả vua quan nhà Nguyễn.
        if "nguyen" in ds_did and "nguyenvn" in ds_did:
            loi.append(f"`{id_}` ({p['name']}) nằm trong danh sách nhân vật của mục “Nhà Nguyên” (Trung Quốc, mã `nguyen`) "
                       "lẫn “Nhà Nguyễn” (`nguyenvn`) — bỏ qua “Nhà Nguyên” khi xếp.")
            ds_did = [x for x in ds_did if x != "nguyen"]
        ngoai = [x for x in ds_did if x in NUOC_NGOAI]
        for did in ds_did:
            if did in DONG_THOI_GIAN:
                tk, tr = DONG_THOI_GIAN[did]
                them(tk, tr, f"dòng thời gian: {D[did]['name']}")
        for mau, tk, tr in VAI_TRIEU:
            if re.search(mau, p["role"]):
                them(tk, tr, f"vai trò ghi “{p['role']}”")
        for mau, tk, tr in VAI_SU_KIEN:
            if re.search(mau, p["role"]):
                them(tk, tr, f"vai trò nhắc “{re.search(mau, p['role']).group(0)}”")
        k = KIND_THOI_KY.get(p.get("kind"))
        if k and (not tks or k == "yeu-nuoc-1945"):     # nhóm “phong trào đầu thế kỉ XX” thêm vào cả khi đã có “Nhà Nguyễn”
            them(k, None, f"nhóm nguồn “{p['kind']}”")
        nam = nam_cua(p["period"])
        # Nước ngoài
        for did in ngoai:
            ten, pham_vi = NUOC_NGOAI[did]
            if ten not in trieu:
                trieu.append(ten)
            pv = pham_vi
        sau_cham = p["period"].split("·", 1)[1] if "·" in p["period"] else ""
        for mau, ten, pham_vi in NGOAI_VAI:
            if re.search(mau, p["role"]) or re.search(mau, sau_cham, re.I):
                pv = pham_vi
                if ten not in trieu:
                    trieu.append(ten)
        if "Tây Ban Nha" in p["period"] or "Pháp" in p["period"].split("·")[-1] and "·" in p["period"]:
            pv = "khac"
        if pv != "vn" and not tks:
            # Nước ngoài: xếp vào thời kỳ Việt Nam khi có trận đánh / mốc năm gắn với thời kỳ đó; còn lại → thế giới.
            if p["battles"] and nam:
                # Hốt Tất Liệt: kháng chiến 1285, 1288 (thời Trần)
                if any(re.search(r"128[58]|1258", b) for b in p["battles"]):
                    them("tran-ho", None, "trận đánh liên quan: " + ", ".join(p["battles"]))
            elif re.search(r"Thái thú Giao Chỉ|Đông Hán", p["role"]) and (nam and max(nam) < 300 or "thế kỉ I" == p["period"]):
                them("bac-thuoc", None, f"vai trò “{p['role']}”, niên đại “{p['period']}”")
            elif "nhà Đường" in p["role"] and re.search(r"thế kỉ IX", p["period"]):
                them("bac-thuoc", None, f"vai trò “{p['role']}”, niên đại “{p['period']}”")
            elif nam and "nhà Nguyên" in p["role"] and 1258 <= max(nam) <= 1288:
                them("tran-ho", None, f"vai trò “{p['role']}”, mất năm {max(nam)} (kháng chiến chống Nguyên)")
            elif nam and "nhà Minh" in p["role"] and 1407 <= max(nam) <= 1427:
                them("minh-thuoc", None, f"vai trò “{p['role']}”, mất năm {max(nam)} (khởi nghĩa Lam Sơn)")
            elif nam and "nhà Thanh" in p["role"] and 1771 <= max(nam) <= 1802:
                them("tay-son", None, f"vai trò “{p['role']}”, mất năm {max(nam)} (thời Tây Sơn)")
        if pv == "vn" and "Chăm-pa" in p["role"]:
            pv = "khac"
        # Thế kỷ XIX – XX: theo năm sinh – mất (chỉ khi chưa có căn cứ khác)
        tk_chinh = None
        if not tks and pv == "vn" and nam and max(nam) >= 1802 and len(nam) >= 2 and nam[0] >= 1750:
            sinh, mat = nam[0], nam[1]
            if mat < sinh:
                mat = sinh
            tu, den = max(min(sinh + 18, mat), 1802), mat      # mất trước tuổi 18 (Kim Đồng…): tính cả đời
            for tk, a, b in (("nha-nguyen", 1802, 1899), ("yeu-nuoc-1945", 1900, 1945), ("tu-1945", 1945, NAM_NAY)):
                if tu <= b and den >= a and not (tk == "tu-1945" and den == 1945):
                    them(tk, None, f"năm sinh – mất {p['period']}")
            # Thời kỳ chính: mốc năm trong vai trò, nếu không thì: sống trên 10 năm sau 1945 → từ 1945; ngược lại thời trước.
            nv = [int(x) for x in re.findall(r"\b(1[89]\d\d|20\d\d)\b", p["role"])]
            if nv and tk_theo_nam(nv[0]) in tks:
                tk_chinh = tk_theo_nam(nv[0])
            elif "tu-1945" in tks and mat >= 1955:
                tk_chinh = "tu-1945"
            elif tks:                                   # thời kỳ chiếm nhiều năm trưởng thành nhất
                kh = {"nha-nguyen": (1802, 1899), "yeu-nuoc-1945": (1900, 1945), "tu-1945": (1946, NAM_NAY)}
                tk_chinh = max(tks, key=lambda t: min(den, kh[t][1]) - max(tu, kh[t][0]))
        # Nhân vật nhà Nguyễn có nhóm nguồn “Phong trào yêu nước đầu thế kỉ XX” → thời chính là phong trào
        if p.get("kind") == "Phong trào yêu nước đầu thế kỉ XX" and "yeu-nuoc-1945" in tks:
            tk_chinh = "yeu-nuoc-1945"
        # Vua nhà Nguyễn trị vì sang thế kỷ XX: thêm thời kỳ 11 (theo năm trị vì ghi trong niên đại)
        if "Nhà Nguyễn" in trieu and nam and max(nam) > 1900 and "Vua thứ" in p["role"]:
            them("yeu-nuoc-1945", None, f"trị vì {p['period']}")
        if tks and not tk_chinh:
            tk_chinh = min(tks, key=lambda t: SO_TK[t])
        if not tks:
            tk_chinh = THE_GIOI[0] if pv != "vn" else CHUA[0]
            if pv != "vn":
                cc.append("nhân vật nước ngoài, không có trận đánh / mốc gắn với một thời kỳ Việt Nam")
        tks.sort(key=lambda t: SO_TK.get(t, 99))
        vai = [m for m, _, mau in VAI_TRO if re.search(mau, p["role"].lower())]
        if "Vua thứ" in p["role"] and "dung-dau" not in vai:
            vai.insert(0, "dung-dau")
        if p.get("kind") == "Anh hùng liệt sĩ tuổi trẻ" and "anh-hung" not in vai:
            vai.append("anh-hung")
        loai, cc_loai = loai_ho_so(id_, p)
        tang = 5 if pv != "vn" else min([TANG[v] for v in vai] or [6])
        moc = nam[0] if nam else None                   # chỉ có “thế kỷ …” → chưa có mốc năm
        kq[id_] = {"tk": tk_chinh, "tks": tks, "tr": trieu, "vai": vai, "pv": pv, "loai": loai, "tang": tang, "moc": moc}
        if p.get("classification") == "quan điểm sử cổ":
            kq[id_]["ghi"] = "Quan điểm sử cổ"
        cc_all[id_] = cc + cc_loai
    return kq, cc_all, loi


def bao_cao(P, kq, cc, loi):
    dem = {}
    for v in kq.values():
        dem[v["tk"]] = dem.get(v["tk"], 0) + 1
    tat = THOI_KY + [THE_GIOI, CHUA]
    d = ["# Phân loại hồ sơ Nhân vật lịch sử (V8.3)", "",
         f"Tạo tự động bởi `vietsu/tools/phan_loai_nhan_vat.py` ngày {date.today():%d/%m/%Y}. "
         f"Tổng **{len(kq)} hồ sơ** (trước khi xếp: {len(P)}).", "",
         "Nguyên tắc: chỉ xếp khi dữ liệu hiện có nói rõ (dòng thời gian, vai trò ghi triều đại / sự kiện, nhóm nguồn, "
         "năm sinh – mất cho nhân vật từ thế kỷ XIX). Không đủ căn cứ → *Chưa phân loại*.", "",
         "## Số hồ sơ theo thời kỳ (thời kỳ chính — mỗi hồ sơ một lần)", "", "| Thời kỳ | Hồ sơ |", "|---|---|"]
    for m, ten, *_ in tat:
        d.append(f"| {ten} | {dem.get(m, 0)} |")
    d += ["", f"Hồ sơ gắn **nhiều thời kỳ** (hiện ở thời kỳ chính, bộ lọc thời kỳ khác vẫn tìm thấy): "
          f"{sum(1 for v in kq.values() if len(v['tks']) > 1)}.", ""]
    chua = [k for k, v in kq.items() if v["tk"] == CHUA[0]]
    d += ["## Hồ sơ chưa phân loại được", ""]
    d += [f"- `{k}` — {P[k]['name']} · niên đại “{P[k]['period']}” · vai trò “{P[k]['role']}”" for k in chua] or ["- (không có)"]
    tg = [k for k, v in kq.items() if v["tk"] == THE_GIOI[0]]
    d += ["", "## Nhân vật thế giới và đối chiếu", ""]
    d += [f"- `{k}` — {P[k]['name']} ({', '.join(kq[k]['tr']) or 'chưa rõ chính thể'})" for k in tg]
    khong_moc = [k for k, v in kq.items() if v["moc"] is None and v["tk"] != CHUA[0]]
    d += ["", f"## Hồ sơ chưa có mốc năm ({len(khong_moc)}) — xếp cuối thời kỳ, mục “Chưa xác định rõ niên đại”", ""]
    d += [f"- `{k}` — {P[k]['name']} · “{P[k]['period']}”" for k in khong_moc]
    khong_vai = [k for k, v in kq.items() if not v["vai"] and v["pv"] == "vn"]
    d += ["", f"## Hồ sơ chưa nhận ra vai trò từ trường vai trò ({len(khong_vai)})", ""]
    d += [f"- `{k}` — {P[k]['name']} · vai trò “{P[k]['role']}”" for k in khong_vai] or ["- (không có)"]
    d += ["", "## Lỗi dữ liệu phát hiện khi xếp", ""] + ([f"- {x}" for x in loi] or ["- (không có)"])
    d += ["", "## Trường dữ liệu nên bổ sung", "",
          "- `thoi_ky` / `trieu_dai` cho từng hồ sơ (hiện suy ra từ dòng thời gian và vai trò).",
          "- Năm sinh, năm mất, mốc hoạt động dạng số tách riêng khỏi chuỗi niên đại (nhiều hồ sơ chỉ ghi “thế kỷ XI”).",
          "- `ten_khac` (tên húy, miếu hiệu, tên hiệu) tách khỏi tên hồ sơ.",
          "- `vai_tro_nhom` chuẩn hoá (vua, tướng, quan, văn hóa…), `loai_ho_so` (lịch sử / truyền thuyết / nhóm / văn hóa).",
          "- `quoc_gia` cho nhân vật nước ngoài (trường `country` hiện ghi `vn` cho cả tướng nhà Hán, Đường, Minh, Thanh).",
          "", "## Căn cứ xếp từng hồ sơ", ""]
    for m, ten, *_ in tat:
        ds = sorted([k for k, v in kq.items() if v["tk"] == m], key=lambda k: (kq[k]["moc"] is None, kq[k]["moc"] or 0))
        if not ds:
            continue
        d.append(f"### {ten} ({len(ds)})")
        d.append("")
        for k in ds:
            v = kq[k]
            them = [t for t in v["tks"] if t != m]
            d.append(f"- {P[k]['name']} (`{k}`) — {'; '.join(cc[k]) or 'không có căn cứ'}"
                     + (f" · còn gắn: {', '.join(them)}" if them else ""))
        d.append("")
    RA_MD.write_text("\n".join(d), encoding="utf-8")


def main():
    P, D = asyncio.run(doc_app())
    kq, cc, loi = phan_loai(P, D)
    assert len(kq) == len(P), "mất hồ sơ"
    du_lieu = {
        "phien_ban": 1, "ngay": f"{date.today():%Y-%m-%d}", "tong": len(kq),
        "thoi_ky": [{"ma": m, "ten": t, "moc": mc, "ghi": g} for m, t, mc, g in THOI_KY + [THE_GIOI, CHUA]],
        "vai_tro": [{"ma": m, "ten": t} for m, t, _ in VAI_TRO],
        "tang": {str(k): v for k, v in TEN_TANG.items()},
        "loai": {"lich-su": "Nhân vật lịch sử", "truyen-thuyet": "Nhân vật truyền thuyết", "nhom": "Hồ sơ nhóm",
                 "van-hoa": "Nhân vật văn học / văn hóa"},
        "pham_vi": {"vn": "Việt Nam", "cn": "Trung Quốc", "khac": "Quốc gia / chính thể khác"},
        "ho_so": kq,
    }
    RA_JSON.parent.mkdir(parents=True, exist_ok=True)
    RA_JSON.write_text(json.dumps(du_lieu, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    bao_cao(P, kq, cc, loi)
    dem = {}
    for v in kq.values():
        dem[v["tk"]] = dem.get(v["tk"], 0) + 1
    print(f"{len(kq)} hồ sơ →", dem)
    print(RA_JSON, RA_JSON.stat().st_size, "byte;", RA_MD)


if __name__ == "__main__":
    main()
