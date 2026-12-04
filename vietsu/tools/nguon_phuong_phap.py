#!/usr/bin/env python3
"""Học Lịch Sử V8.4 — nội dung trang "Nguồn & phương pháp" (/nguon-va-phuong-phap/), dựng trong build_seo.py.

Theo góp ý cộng đồng sau bài giới thiệu dự án (03/12/2026): người xem hỏi "nguồn lấy từ đâu", "làm sao bảo đảm chính xác".
Trang này trả lời công khai, một chỗ, ở chân trang:
  1. Thứ tự ưu tiên nguồn.
  2. Cách dựng sa bàn: phần nào theo tư liệu, phần nào ước lượng, phần nào minh họa.
  3. Danh mục nguồn của TỪNG sa bàn — đọc thẳng từ sources.json của gói (không gõ tay lần hai). Chỉ hiện nguồn công khai
     có đường dẫn kiểm chứng được; tài liệu nội bộ (kịch bản, ảnh, sơ đồ trên ổ của chủ dự án), dữ liệu bản đồ, mô hình,
     âm thanh không liệt kê ở đây.
  4. Báo sai sót (nút mở biểu mẫu ở chân trang — static/v84.js) và nhật ký đính chính (data/dinh_chinh.json).

Chạy thử riêng:  python3 vietsu/tools/nguon_phuong_phap.py  → in số nguồn mỗi sa bàn.
"""
import html
import json
import pathlib
import re
import urllib.parse

GOC = pathlib.Path(__file__).resolve().parents[1]
KG = GOC / "static" / "khong-gian"
e = lambda s: html.escape("" if s is None else str(s), quote=True)  # noqa: E731

# Sa bàn đang có trên trang (theo data/duong_dan.json) → tệp nguồn. Thứ tự: theo năm.
SA_BAN = [
    ("bach-dang-938", "Chiến thắng Bạch Đằng 938", "packs/bach-dang-938/sources.json"),
    ("rach-gam", "Rạch Gầm – Xoài Mút 1785", "packs/rach-gam-xoai-mut/sources.json"),
    ("ngoc-hoi-dong-da", "Ngọc Hồi – Đống Đa 1789", "packs/ngoc-hoi-dong-da/sources.json"),
    ("tran-da-nang-1858", "Liên quân Pháp – Tây Ban Nha đánh Đà Nẵng 1858", "tran-da-nang-1858/sources.json"),
    ("dien-bien-phu", "Điện Biên Phủ 1954", "dien-bien-phu/data/sources.json"),
    ("van-tuong-1965", "Vạn Tường 1965", "packs/van-tuong-1965/sources.json"),
    ("ban-pha-mien-bac-1965", "Miền Bắc 1965–1968 – Bầu trời rực lửa", "packs/ban-pha-mien-bac-1965/sources.json"),
    ("khe-sanh-1968", "Chiến dịch Đường 9 – Khe Sanh 1968", "packs/khe-sanh-1968/sources.json"),
    ("mau-than-1968", "Mậu Thân 1968", "packs/mau-than-1968/sources.json"),
    ("quang-tri", "Thành cổ Quảng Trị 1972", None),
    ("dien-bien-phu-tren-khong-1972", "Hà Nội – Điện Biên Phủ trên không 1972", "packs/dien-bien-phu-tren-khong-1972/sources.json"),
    ("chien-dich-tay-nguyen-1975", "Chiến dịch Tây Nguyên 1975", "packs/chien-dich-tay-nguyen-1975/sources.json"),
    ("chien-dich-binh-gia-1964", "Chiến dịch Bình Giã 1964–1965", "packs/chien-dich-binh-gia-1964/sources.json"),
    ("ho-chi-minh-1975", "Chiến dịch Hồ Chí Minh 1975", "packs/ho-chi-minh-1975/sources.json"),
]

# Không phải nguồn lịch sử (dữ liệu dựng hình, tư liệu nội bộ) → không liệt kê trong danh mục công khai.
BO_LOAI = re.compile(r"\b(osm|dem|mô hình|mẫu 3d|âm|nhạc|kịch bản|kich_ban|dia_ly|minh_hoa|minh hoạ|ảnh tham khảo|gói sa bàn|"
                     r"dữ liệu|danh mục)", re.I)
BO_TEN = re.compile(r"^Bài \d+|anh Thắng|_KHO-CHUNG|OpenStreetMap|Terrain Tiles|Natural Earth|Copernicus|Tripo|Mixamo", re.I)

# Nhóm hiển thị theo tên miền (nguồn trong nước, chính thống đứng trước).
CHINH_THONG = ("qdnd.vn", "nhandan.vn", "tapchiqptd.vn", "chinhphu.vn", "baochinhphu.vn", "mod.gov.vn", "baotanglichsu.vn",
               "dsvh.gov.vn", "vnanet.vn", "vietnamplus.vn", "archives.gov.vn", "gov.vn", "hvqp.edu.vn", "vksndtc.gov.vn",
               "danang.gov.vn", "quangngai.gov.vn", "dinhdoclap.gov.vn")


def mien(url):
    try:
        h = urllib.parse.urlparse(url).hostname or ""
    except ValueError:
        return ""
    return h[4:] if h.startswith("www.") else h


def nhom(url):
    m = mien(url)
    if any(m == d or m.endswith("." + d) for d in CHINH_THONG) or m.endswith(".gov.vn"):
        return 0          # cơ quan, báo, tạp chí, bảo tàng chính thống trong nước
    if m.endswith(".vn") or any(m == d or m.endswith("." + d) for d in TRONG_NUOC):
        return 1          # báo chí, tư liệu khác trong nước
    if "wikipedia" in m or "fandom" in m:
        return 3          # bách khoa mở: chỉ tra cứu, đối chiếu
    return 2              # lưu trữ, quân sử, bảo tàng nước ngoài


TRONG_NUOC = ("vnexpress.net", "baomoi.com", "sggp.org.vn", "tuoitre.vn", "thanhnien.vn", "vov.vn", "vtv.vn")
TEN_NHOM = ["Cơ quan, báo, tạp chí, bảo tàng chính thống", "Báo chí, tư liệu trong nước khác",
            "Lưu trữ, quân sử, bảo tàng nước ngoài (đối chiếu)", "Bách khoa mở (tra cứu, đối chiếu thông số)"]


def nguon_cua(tep):
    """Danh sách (nhóm, tiêu đề, url) các nguồn công khai trong sources.json."""
    if not tep:
        return []
    try:
        d = json.loads((KG / tep).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return []
    ra, da = [], set()
    for s in d.get("sources", []) if isinstance(d, dict) else []:
        url = (s.get("url") or "").strip()
        ten = (s.get("title") or s.get("ten") or "").strip()
        loai = s.get("type") or s.get("loai") or ""
        if not url.startswith("http") or not ten or BO_LOAI.search(loai) or BO_TEN.search(ten) or url in da:
            continue
        da.add(url)
        ra.append((nhom(url), ten, url))
    ra.sort(key=lambda x: x[0])   # sắp ổn định: giữ thứ tự trong tệp trong cùng nhóm
    return ra


def dinh_chinh():
    """Nhật ký đính chính: data/dinh_chinh.json = {"dinh_chinh": [{"ngay": "2026-12-05", "muc": "...", "sua": "...", "nguon": "..."}]}."""
    try:
        d = json.loads((GOC / "data" / "dinh_chinh.json").read_text(encoding="utf-8"))
        return [x for x in d.get("dinh_chinh", []) if isinstance(x, dict) and x.get("ngay") and x.get("sua")]
    except (OSError, ValueError):
        return []


def html_trang(P, email):
    """Thân trang (HTML) — trang_tinh() trong build_seo.py bọc vào cửa sổ của ứng dụng."""
    em = f'<a href="mailto:{e(email)}">{e(email)}</a>'
    phan = [f"""
<p>Học Lịch Sử là sản phẩm phục vụ học tập. Trang này cho biết nội dung trên trang lấy từ đâu, sa bàn 3D được dựng
như thế nào, phần nào theo tư liệu và phần nào là minh họa — để thầy cô, học sinh và bạn đọc tự kiểm chứng.</p>
<h2>1. Thứ tự ưu tiên nguồn</h2>
<ol>
<li><strong>Sách giáo khoa Lịch sử lớp 6–12</strong> (bộ <em>Kết nối tri thức với cuộc sống</em>) — chuẩn cho niên đại, tên gọi,
cách diễn đạt mà học sinh dùng khi học và thi.</li>
<li><strong>Bộ sử và công trình sử học đã xuất bản</strong>: <em>Đại Việt sử ký toàn thư</em>, <em>Lịch sử Việt Nam</em> (bộ 15 tập,
Viện Sử học), <em>Từ điển nhân vật lịch sử Việt Nam</em>, <em>Hồ Chí Minh – Tiểu sử</em>. <em>Việt Nam sử lược</em> (Trần Trọng Kim,
soạn trước năm 1945) dùng để tham khảo, đối chiếu.</li>
<li><strong>Cơ quan, báo chí chính thống</strong>: Báo Quân đội nhân dân, Báo Nhân Dân, Tạp chí Quốc phòng toàn dân, Cổng thông tin
Chính phủ, Bộ Quốc phòng, TTXVN, Bảo tàng Lịch sử quốc gia, Cục Di sản văn hóa.</li>
<li><strong>Tư liệu nước ngoài</strong> (lưu trữ, quân sử, bảo tàng) — chỉ để đối chiếu tên chiến dịch, khí tài, sơ đồ căn cứ của phía bên kia.
Bách khoa mở (Wikipedia…) chỉ dùng tra cứu ban đầu và thông số kỹ thuật.</li>
</ol>
<p>Tiểu thuyết, truyện lịch sử và phim không được dùng làm nguồn cho niên đại hay diễn biến. Chỗ các nguồn ghi khác nhau,
chúng tôi theo nguồn ở bậc cao hơn và ghi rõ cách ghi khác. Nhân vật, sự kiện thuộc truyền thuyết được gắn nhãn “truyền thuyết”.</p>

<h2>2. Sa bàn 3D được dựng như thế nào</h2>
<ul>
<li><strong>Mốc thời gian, địa danh, diễn biến chính</strong>: theo các nguồn ở mục 1; lời dẫn do Ban biên tập viết lại, không chép nguyên văn.</li>
<li><strong>Số liệu thương vong, tổn thất</strong>: thường không đưa vào sa bàn. Khi có, con số phải lấy từ nguồn chính thống.</li>
<li><strong>Địa hình</strong>: dựng theo độ cao thật (dữ liệu độ cao vệ tinh) và bản đồ hiện nay (OpenStreetMap), trong vòng 5–10 km quanh
địa điểm lịch sử; sông, đường, làng, công trình chỉnh theo sơ đồ, bản đồ thời đó khi có. Độ cao có thể được phóng đại một chút để dễ nhìn,
như sa bàn thật trong bảo tàng.</li>
<li><strong>Nhân vật, trang phục, vũ khí, khí tài, nhà cửa</strong>: mô hình 3D minh họa, được giản lược để chạy được trên điện thoại —
chưa phải phục dựng khảo cổ.</li>
<li><strong>Đội hình, số người trên sa bàn</strong>: tượng trưng, không theo tỉ lệ quân số thật.</li>
</ul>

<h2>3. Ba mức độ trên sa bàn</h2>
<table class="hls-muc-do"><tr><th>Mức</th><th>Gồm những gì</th></tr>
<tr><td><b>Theo tư liệu</b></td><td>Ngày giờ, địa điểm, hướng tiến công chính, lực lượng tham chiến, kết quả trận đánh.</td></tr>
<tr><td><b>Ước lượng</b></td><td>Vị trí công trình nay không còn dấu vết, đường hành quân chi tiết, cách bố trí đơn vị nhỏ.</td></tr>
<tr><td><b>Minh họa</b></td><td>Động tác nhân vật, cảnh giao chiến, âm thanh, thời tiết, góc máy quay.</td></tr></table>
<p>Vì vậy mọi sa bàn đều mang nhãn <strong>“Tái dựng mô phỏng”</strong>: đây là hình minh họa giúp hình dung, không phải tư liệu gốc.</p>

<h2>4. Nguồn của từng sa bàn</h2>
<p>Danh mục dưới đây lấy thẳng từ hồ sơ dựng của mỗi sa bàn, chỉ gồm các nguồn công khai bạn có thể mở ra đối chiếu.</p>"""]
    for ma, ten, tep in SA_BAN:
        ds = nguon_cua(tep)
        lk = f'<a href="{P}khong-gian-lich-su/{ma}/">{e(ten)}</a>'
        if not ds:
            phan.append(f'<details class="hls-nguon-sb"><summary>{lk} <span>danh mục đang được bổ sung</span></summary>'
                        '<p>Danh mục nguồn công khai của sa bàn này đang được biên tập lại; diễn biến dựa trên sách giáo khoa '
                        'và các bộ sử ở mục 1.</p></details>')
            continue
        khoi = []
        for n in range(4):
            muc = [x for x in ds if x[0] == n]
            if muc:
                khoi.append(f"<h3>{TEN_NHOM[n]}</h3><ul>" + "".join(
                    f'<li><a href="{e(u)}" target="_blank" rel="noopener nofollow">{e(t)}</a> <span class="hls-mien">{e(mien(u))}</span></li>'
                    for _, t, u in muc) + "</ul>")
        phan.append(f'<details class="hls-nguon-sb"><summary>{lk} <span>{len(ds)} nguồn</span></summary>{"".join(khoi)}</details>')
    phan.append("""
<p class="hls-ghi">Dữ liệu dựng hình dùng chung: độ cao AWS Terrain Tiles (Mapzen/SRTM), Copernicus DEM; bản đồ © OpenStreetMap contributors (ODbL);
Natural Earth. Nhạc nền, tiếng động có giấy phép của chủ dự án.</p>""")
    phan.append(f"""
<h2 id="bao-sai-sot">5. Báo sai sót</h2>
<p>Thấy sai niên đại, tên gọi, vị trí, trang phục hay cách diễn đạt? Bấm <button type="button" class="hls-nut-bao" data-bao-sai>Báo sai sót</button>
(nút này cũng có ở chân trang) và ghi kèm nguồn nếu có. Mỗi góp ý được Ban biên tập đọc, đối chiếu rồi sửa;
chỗ đã sửa ghi ở nhật ký bên dưới. Bạn cũng có thể gửi thư tới {em}.</p>
<h2>6. Nhật ký đính chính</h2>""")
    dc = dinh_chinh()
    if dc:
        phan.append("<ul class=\"hls-dinh-chinh\">" + "".join(
            f'<li><b>{e(x["ngay"][8:10])}/{e(x["ngay"][5:7])}/{e(x["ngay"][:4])}</b> · {e(x.get("muc", ""))}: {e(x["sua"])}'
            + (f' <span class="hls-mien">(nguồn: {e(x["nguon"])})</span>' if x.get("nguon") else "") + "</li>"
            for x in sorted(dc, key=lambda x: x["ngay"], reverse=True)) + "</ul>")
    else:
        phan.append("<p>Chưa có đính chính nào kể từ khi ra mắt. Mỗi lần sửa theo góp ý sẽ được ghi tại đây kèm ngày.</p>")
    return "".join(phan)


if __name__ == "__main__":
    for ma, ten, tep in SA_BAN:
        ds = nguon_cua(tep)
        print(f"{ten:52s} {len(ds):3d} nguồn  " + " ".join(str(sum(1 for x in ds if x[0] == n)) for n in range(4)))
