#!/usr/bin/env python3
"""V5.9: dựng từ V5.8, thêm v59.css, v59-data.js và v59.js.

v59-data.js sinh từ vietsu/data/v59_nhan_vat.json, v59_su_kien.json, v59_hcm.json
(tổng hợp các sách mới trong "Tài liệu sử": Từ điển nhân vật lịch sử Việt Nam, Những tấm gương anh hùng liệt sĩ
của tuổi trẻ Việt Nam, Tiểu sử Chủ tịch Hồ Chí Minh, Việt sử toàn thư của Phạm Văn Sơn).
Nội dung viết lại bằng lời mới, không chép nguyên văn sách.
"""
from pathlib import Path
import json
import subprocess
import sys
HERE=Path(__file__).resolve().parent
STATIC=HERE.parent/"static"
DATA=HERE.parent/"data"
BIEU_TUONG="⚔✦⚑◈"

def doc(ten):
    return json.loads((DATA/ten).read_text(encoding="utf-8"))

def du_lieu():
    nv=doc("v59_nhan_vat.json"); sk=doc("v59_su_kien.json"); hcm=doc("v59_hcm.json")
    ids=set()
    for x in nv["nhan_vat"]:
        for k in ("id","name","period","role","bio","src"):
            if not x.get(k): raise AssertionError(f"Nhân vật {x.get('id')}: thiếu {k}")
        assert x["id"] not in ids, "Trùng id "+x["id"]; ids.add(x["id"])
        assert isinstance(x["bio"],list) and all(isinstance(t,str) and t.strip() for t in x["bio"]), x["id"]
    for e in sk["su_kien"]:
        for k in ("id","nam","bieu_tuong","ten","doan","src"):
            if k not in e: raise AssertionError(f"Sự kiện {e.get('id')}: thiếu {k}")
        assert e["bieu_tuong"] in BIEU_TUONG, e["id"]
        assert e["id"] not in ids, "Trùng id "+e["id"]; ids.add(e["id"])
    nam=[m["nam"] for m in hcm["moc"]]
    assert len(nam)==len(set(nam)), "Mốc Hồ Chí Minh trùng năm"
    for m in hcm["moc"]:
        for k in ("nam","ngay","ten","doan"):
            if k not in m: raise AssertionError(f"Mốc HCM {m.get('nam')}: thiếu {k}")
    chang=[b["chang"] for b in hcm.get("bai_viet",[])]
    assert len(chang)==len(set(chang)), "Bài viết chặng Hồ Chí Minh trùng"
    for b in hcm.get("bai_viet",[]):
        for k in ("chang","ten","trang","doan"):
            if not b.get(k): raise AssertionError(f"Bài viết chặng {b.get('chang')}: thiếu {k}")
    out={"phien_ban":"5.9.2","nhan_vat":nv["nhan_vat"],"su_kien":sk["su_kien"],"hcm":hcm["moc"],
         "hcm_nguon":hcm["nguon"],"hcm_ho_so":hcm["ho_so"],"hcm_bai_viet":hcm.get("bai_viet",[])}
    js=json.dumps(out,ensure_ascii=False,separators=(",",":")).replace("<","\\u003c")
    (STATIC/"v59-data.js").write_text("/* Học Lịch Sử V5.9 — nhân vật, sự kiện, dòng thời gian Hồ Chí Minh (sinh bởi tools/build_v59.py, đừng sửa tay) */\nwindow.VS59_DATA="+js+";\n",encoding="utf-8")
    return len(nv["nhan_vat"]),len(sk["su_kien"]),len(hcm["moc"])

# V5.9.2 — theo yêu cầu chủ dự án (24/11/2026): bỏ các nhãn kiểm duyệt ("chờ thẩm định", "nội dung mẫu",
# "thử nghiệm"…) khỏi giao diện để xuất bản nội dung. Giữ nguyên các ghi chú nguồn và ghi chú sử học
# (truyền thuyết, niên đại ước lệ, ảnh minh họa không phải chân dung tư liệu, "Tái dựng mô phỏng" của sa bàn).
XUAT_BAN=[
 # V8.3: trang Nhân vật xếp theo dòng thời gian — dòng giới thiệu mới
 ("characters:{title:'NHÂN VẬT LỊCH SỬ',description:'Khám phá chân dung, niên đại, câu chuyện và quan hệ giữa các nhân vật qua những thời kỳ lịch sử.'",
  "characters:{title:'NHÂN VẬT LỊCH SỬ',description:'Khám phá nhân vật theo dòng thời gian, triều đại, vai trò và sự kiện lịch sử.'"),
 ("<h1>NHÂN VẬT LỊCH SỬ</h1><p>Khám phá chân dung, niên đại, câu chuyện và những mối liên hệ giữa các nhân vật trong lịch sử. Mỗi hồ sơ có thể chia sẻ bằng đường dẫn riêng.</p>",
  "<h1>NHÂN VẬT LỊCH SỬ</h1><p>Khám phá nhân vật theo dòng thời gian, triều đại, vai trò và sự kiện lịch sử.</p>"),
 ("Hồ sơ đang được xây dựng. Một số nhân vật sử dụng hình minh họa, nội dung cần tiếp tục thẩm định sử liệu.",
  "Một số nhân vật dùng hình minh họa, không phải chân dung tư liệu."),
 (" Nội dung cần được chuyên gia thẩm định trước khi phát hành giáo dục.",""),
 ('<p class="mini">Thông tin biên tập mẫu để thiết kế giao diện; các mô tả cần được thẩm định trước khi sử dụng trong chương trình giáo dục chính thức.</p>',""),
 (" Những chi tiết chưa đủ nguồn đang ở trạng thái nội dung mẫu.",""),
 ("generic:'DỮ LIỆU MẪU'","generic:'DỮ LIỆU LỊCH SỬ'"),
 (" Đây là lớp kiến thức thử nghiệm, cần tiếp tục biên tập và thẩm định.",""),
 ("<p>Các đề mục này là nội dung mẫu, chưa phải bài nghiên cứu hoàn chỉnh.</p>","<p>Các câu chuyện tiêu biểu gắn với chủ đề này.</p>"),
 ("' · Điểm pin mẫu, chưa định vị địa lý. Sa bàn lịch sử cần thẩm định trước khi công bố.'","' · Vị trí minh họa trên bản đồ.'"),
 ("Nội dung đang ở dạng thử nghiệm · V3.7","Nguồn: Hồ Chí Minh – Tiểu sử (Bảo tàng Hồ Chí Minh)"),
 # (26/11/2026) bỏ nhãn của Làng Sen – Kim Liên: không gian này đã gỡ khỏi Không gian lịch sử theo yêu cầu chủ dự án
 (" Hiện tại đây là sơ đồ các điểm dừng mẫu và yêu cầu nội dung cần thẩm định.",""),
 ('"status":"tóm tắt biên tập mẫu · cần thẩm định"','"status":"tóm tắt biên tập"'),
 ('"status":"chờ biên tập"','"status":"đề mục"'),
 ('"curriculum":"Đề cương minh họa; cần đối chiếu với chương trình đang học"','"curriculum":"Đối chiếu với chương trình đang học"'),
 ("Đọc đề cương ↗","Đọc bài ↗"),
 ("<p>Đây là bản tóm tắt do đội biên tập tạo, cần thẩm định sử liệu trước khi sử dụng như học liệu chính thức.</p>","<p>Bản tóm tắt do Ban biên tập Học Lịch Sử biên soạn.</p>"),
 ("<dd>Bài biên soạn mẫu · chờ thẩm định</dd>","<dd>Ban biên tập Học Lịch Sử</dd>"),
 ("<h3>Ghi chú biên tập</h3><p>Dữ liệu hồ sơ đang được chuẩn hóa. Những thông tin cần kiểm chứng sẽ được đánh dấu trước khi công bố dưới dạng học liệu chính thức.</p>",
  "<h3>Ghi chú biên tập</h3><p>Hồ sơ do Ban biên tập Học Lịch Sử biên soạn từ các nguồn ghi trong bài.</p>"),
 ("'Ảnh có thể đổi trong CMS; đây là bản biên tập chờ thẩm định.</p>'","'</p>'"),
 (" Nội dung cần được chuyển ngữ và thẩm định trước khi đưa vào học liệu chính thức.",""),
 ("Minh họa AI; cần thẩm định độ xác thực phục trang trước khi xuất bản","Minh họa AI, không phải hình tư liệu"),
 ("HỒ SƠ NHÂN VẬT · BẢN THẢO","HỒ SƠ NHÂN VẬT"),
 ("CHUYÊN ĐỀ SỬ LIỆU · V3.4","CHUYÊN ĐỀ SỬ LIỆU"),
 ('"tag":"cần thẩm định"','"tag":"niên đại còn tranh luận"'),
 ("<h3>Đề cương bài viết cùng chặng</h3><p>Nội dung mẫu theo mục lục giai đoạn, chưa thay cho bài thẩm định chính thức.</p>","<h3>Bài viết cùng chặng</h3>"),
 # (01/12/2026, chuẩn bị ra mắt) ghi chú nội bộ còn hiện ra trang
 ("DÒNG THỜI GIAN NHÂN VẬT · 7 CHẶNG THEO TƯ LIỆU ANH GỬI","DÒNG THỜI GIAN CUỘC ĐỜI · 7 CHẶNG"),
 ('"Lê Trung hưng · cuối bản PDF","Tệp hiện tại kết thúc giữa câu tại năm 1656"',
  '"Lê Trung hưng · Trịnh – Nguyễn","Vua Lê, chúa Trịnh ở Đàng Ngoài; chúa Nguyễn ở Đàng Trong"'),
 ("Dữ liệu của Đại Việt Sử Ký Toàn Thư trong bản PDF anh gửi chỉ đến giữa thế kỷ XVII, vì vậy các diễn biến sau đó nên lấy Việt Nam Sử Lược hoặc nguồn khác làm nền, không ghi sai rằng có cả trong tệp Toàn Thư.",
  "Các diễn biến từ giữa thế kỷ XVII trở đi chủ yếu dựa theo Việt Nam sử lược và các nguồn khác."),
 ('<div class="eyebrow">Từ thời dựng nước đến hiện đại · Bản minh họa</div>','<div class="eyebrow">Từ thời dựng nước đến hiện đại</div>'),
 # V6.9 tải trang: đặt sẵn đúng câu mô tả mà mã (V24_MENU_DEFAULT) sẽ ghi vào — tránh vẽ lại đoạn văn lớn nhất màn hình sau khi
 # mã chạy (PageSpeed tính “Largest Contentful Paint” chậm 5 giây trên điện thoại vì lần vẽ lại này).
 ('<p>Cuộn dọc để đối chiếu Việt Nam, Trung Quốc và phương Tây, chạm vào Nhà Trần để xem hồ sơ triều đại chi tiết, sơ đồ nhân vật; khám phá những câu chuyện, trận chiến và kiểm tra kiến thức mà không rời timeline.</p>',
  '<p>Khám phá các thời kỳ Việt Nam, Trung Quốc và phương Tây trên cùng một trục thời gian; nhấn vào nhân vật để mở câu chuyện và bài học.</p>'),
 ('<div class="footer">VIỆT SỬ · Bản trải nghiệm V4.1 · từ thời dựng nước đến hiện đại</div>',
  '<div class="footer">HỌC LỊCH SỬ · từ thời dựng nước đến hiện đại</div>'),
 ('"note":"Bản PDF đang có kết thúc giữa một câu vào năm 1656; chưa đủ thời kỳ sau đó."',
  '"note":"Thời Lê trung hưng kéo dài đến năm 1789; các diễn biến từ giữa thế kỷ XVII trở đi xem thêm Việt Nam sử lược."'),
    # V7.5 (02/12/2026, chủ dự án): 7 nút nhảy theo 7 chặng cuộc đời Chủ tịch Hồ Chí Minh (thay 5 nút cũ).
    ('<button class="toolbtn" onclick="hcmGo(1911)">1911 · Ra đi</button><button class="toolbtn" onclick="hcmGo(1941)">1941 · Trở về</button><button class="toolbtn" onclick="hcmGo(1945)">1945 · Độc lập</button><button class="toolbtn" onclick="hcmGo(1969)">1969 · Di sản</button><button class="toolbtn" onclick="hcmGo(2026)">Đến hiện tại</button>',
     '<button class="toolbtn" onclick="hcmGo(1890)" title="Thơ ấu và trưởng thành (1890–1911)">1890 · Thơ ấu</button><button class="toolbtn" onclick="hcmGo(1911)" title="Bôn ba tìm đường cứu nước (1911–1924)">1911 · Tìm đường</button><button class="toolbtn" onclick="hcmGo(1924)" title="Hoạt động cách mạng tại nước ngoài (1924–1941)">1924 · Quốc tế</button><button class="toolbtn" onclick="hcmGo(1941)" title="Lãnh đạo Tổng khởi nghĩa Tháng Tám (1941–1945)">1941 · Về nước</button><button class="toolbtn" onclick="hcmGo(1945)" title="Lãnh đạo kháng chiến chống Pháp (1945–1954)">1945 · Chống Pháp</button><button class="toolbtn" onclick="hcmGo(1954)" title="Kháng chiến chống Mỹ và thống nhất đất nước (1954–1969)">1954 · Chống Mỹ</button><button class="toolbtn" onclick="hcmGo(1969)" title="Di sản Hồ Chí Minh (1969 – nay)">1969 · Di sản</button>'),
    # V7.5: mặc định giao diện SÁNG. Chỉ lựa chọn bấm nút mới được nhớ (khóa mới hls_giao_dien) — khóa cũ vietsutheme bị mã cũ
    # tự ghi "dark" ở mọi lần mở trang nên không dùng để biết người xem có chủ động chọn tối hay không.
    ("function v24ToggleTheme(){v24ApplyTheme(v24Theme==='light'?'dark':'light')}",
     "function v24ToggleTheme(){v24ApplyTheme(v24Theme==='light'?'dark':'light');try{localStorage.setItem('hls_giao_dien',v24Theme)}catch(_){}}"),
    ("v24ApplyTheme(localStorage.getItem('vietsutheme')||'dark')}catch(_){v24ApplyTheme('dark')}",
     "v24ApplyTheme(localStorage.getItem('hls_giao_dien')||'light')}catch(_){v24ApplyTheme('light')}"),
]

# Đổi tên website/app thành "Học Lịch Sử" (25/11/2026). Giữ tên sách "Đại Việt sử ký (toàn thư)".
import re as _re
DOI_TEN=[(_re.compile(r'VIỆT SỬ · 越史'),'HỌC LỊCH SỬ'),
         (_re.compile(r'(?<!Đại )Việt Sử(?! [Kk][ýí])'),'Học Lịch Sử'),
         (_re.compile(r'VIỆT SỬ'),'HỌC LỊCH SỬ'),
         (_re.compile(r'vietsu\.com\.vn'),'hoclichsu.com'),
         (_re.compile(r'越史'),'學史')]

TIEU_DE="Học Lịch Sử – Dòng thời gian lịch sử Việt Nam và thế giới"

def doi_ten(html):
    for p,r in DOI_TEN: html=p.sub(r,html)
    # Tiêu đề tab (25/11/2026): chữ thường, đủ ý; tên in hoa vẫn dùng cho chữ thương hiệu trong trang.
    cu1="<title>HỌC LỊCH SỬ · Bản đồ thời gian</title>"; cu2="document.title=config.name+' – Dòng thời gian lịch sử'"
    assert cu1 in html and cu2 in html, "Không thấy tiêu đề tab cần đổi"
    html=html.replace(cu1,"<title>"+TIEU_DE+"</title>",1).replace(cu2,"document.title="+repr(TIEU_DE),1)
    return html

def xuat_ban(html):
    for cu,moi in XUAT_BAN:
        if cu not in html: raise AssertionError("Không thấy nhãn cần bỏ: "+cu[:60])
        html=html.replace(cu,moi)
    return html

# V6.9 (01/12/2026, chuẩn bị ra mắt): ~3 MB ảnh nhúng base64 (avatar, nền trống đồng, ảnh GIF…) làm trang chủ nặng 4,1 MB.
# Tách thành tệp riêng static/v69/anh/<băm>.<đuôi> (trình duyệt lưu đệm, tải song song, trang còn ~1,2 MB). Đường dẫn tương đối
# "static/…" đi theo <base> đặt ở đầu trang nên đúng cả trên VPS lẫn GitHub Pages. Giữ nguyên SVG nhúng (nhỏ, và mã cũ
# nhận diện ảnh giữ chỗ bằng /^data:image\/svg/).
# V6.9: câu ghi chú cho người biên tập (không phải nội dung cho người đọc) còn nằm trong hồ sơ cũ — bỏ khi dựng.
XOA_CAU=[
 "Cần nối các yếu tố chiến lược, địa hình và tổ chức lực lượng, không thu hẹp thành hình ảnh một người tướng đơn độc.",
 "Chiến thắng Bạch Đằng năm 1288 và tư tưởng quân sự của ông là chủ đề học tập trọng tâm.",
 "Các yếu tố linh dị cần được đánh dấu là truyện truyền thuyết, trong khi di tích Cổ Loa là đối tượng khảo cổ riêng.",
 "Hồ sơ nên đặt cạnh Khúc Thừa Dụ để phân biệt giai đoạn giành quyền với giai đoạn xây dựng nền quản trị tự chủ.",
 "Cần tránh chia thời kỳ 1527–1592 chỉ thành một dải duy nhất, bởi các chính quyền cạnh tranh tồn tại đồng thời trên những vùng khác nhau.",
 "Những biến cố đời sau của ông cần được đối chiếu thận trọng với phần chú giải và các công trình nghiên cứu.",
 "Cần liên kết với Lê Lợi, khởi nghĩa Lam Sơn và các bài văn chính luận.",
 "Nhân vật cần được đặt trong quan hệ giữa yêu cầu giữ nước và những tranh luận về tính chính thống của việc chuyển triều.",
 "Những khác biệt trong chi tiết mất của hai bà nên được đối chiếu theo các nguồn.",
 "Những biến động biên giới phía Nam cần được thể hiện bằng bản đồ sử học có chú giải.",
 "Nội dung về Pháp và chế độ thuộc địa cần được tách thành nhiều chặng, không gộp toàn bộ vào một đoạn nói về triều đại.",
 "Mọi mô hình thuyền chiến, trang bị và đội hình chưa có chứng cứ cần được đánh dấu là tái hiện dựa trên giả thuyết.",
 "Để hiểu thắng lợi nên đặt các yếu tố trên cùng một bản đồ: tuyến hành quân của quân Nguyên, các trung tâm quân sự Đại Việt, lưu vực sông Hồng và hoạt động của các cánh quân phối hợp.",
 "Khi trình bày, cần phân biệt diễn biến được ghi trong sử liệu với các bài thơ và truyền thuyết được gắn với cuộc chiến về sau.",
 "Sự nghiệp của bà cần được phân biệt giữa tư liệu biên niên và những chi tiết được kể lại ở các tác phẩm, truyền thuyết về sau.",
 "Các câu chuyện về ông thường được dùng để thảo luận sự liêm chính và trách nhiệm của quan lại, cần được đặt trong ngữ cảnh sử sách.",
]
def xoa_cau(html):
    n=0
    for c in XOA_CAU:
        k=html.count(c);n+=k
        html=html.replace(" "+c,"").replace(c,"")
    print(f"V6.9: bỏ {n} lần xuất hiện của {len(XOA_CAU)} câu ghi chú biên tập")
    return html

# V6.9 (theo yêu cầu chủ dự án 01/12/2026 — giữ nguyên giao diện, tối ưu tải trang): ~800 KB mã và ~400 KB CSS (gồm font
# nhúng) nằm thẳng trong HTML, mỗi lần mở trang lại tải lại. Tách các khối <script>/<style> lớn ra static/v69/app/<băm>.js|css
# (đúng vị trí, đúng thứ tự, script vẫn chạy đồng bộ như cũ) để trình duyệt lưu đệm giữa các trang; vỏ HTML còn ~60 KB, nhờ đó
# mỗi đường dẫn (/nhan-vat-lich-su/…/) có thể là một bản sao của ứng dụng kèm sẵn nội dung bài (tools/build_seo.py).
# Giữ trong HTML: script nhỏ (< 3 KB), script có document.write, script không phải JavaScript (JSON-LD…).
# url(...) tương đối trong CSS được đổi theo vị trí tệp mới (static/v69/app/ → gốc trang là ../../../).
def tach_ma(html):
    """(1) Khối <style> lớn → tệp; font nhúng base64 → static/v69/font/*.woff2 (tải song song, không chặn hiển thị).
    (2) Mọi khối mã trong <body> → tệp chạy `defer` (đúng thứ tự cũ, sau khi trang đã vẽ — điện thoại hiện nội dung sớm
        hơn nhiều; trước đây ~800 KB mã chạy đồng bộ giữa trang). Mã trong <head> giữ nguyên.
    (3) Gộp toàn bộ CSS (khối đã tách + static/v4x–v69.css) theo đúng thứ tự thành MỘT tệp đặt trong <head>: ~30 lượt tải
        chặn hiển thị còn 1.
    (4) Giao diện sáng áp ngay đầu <body> (trước đây do mã giữa trang áp — nay mã chạy sau, tránh nháy nền tối)."""
    import hashlib,base64
    thu=STATIC/"v69"/"app";thu.mkdir(parents=True,exist_ok=True)
    tf=STATIC/"v69"/"font";tf.mkdir(parents=True,exist_ok=True)
    for f in list(thu.glob("*"))+list(tf.glob("*")):
        f.unlink()
    dem={"js":[0,0],"css":[0,0],"font":[0,0]}
    def luu(noi,duoi):
        ten=hashlib.sha1(noi.encode()).hexdigest()[:16]+"."+duoi
        (thu/ten).write_text(noi,encoding="utf-8")
        dem[duoi][0]+=1;dem[duoi][1]+=len(noi.encode())
        return "static/v69/app/"+ten
    def font(m):
        b=base64.b64decode(m.group(2));ten=hashlib.sha1(b).hexdigest()[:16]+".woff2"
        (tf/ten).write_bytes(b);dem["font"][0]+=1;dem["font"][1]+=len(b)
        return "url(../font/"+ten+")"
    def doi_url(m,tien_to):
        u=m.group(2)
        if _re.match(r"(data:|https?:|/|#|about:)",u):return m.group(0)
        return "url("+m.group(1)+tien_to+u+m.group(1)+")"
    def lam_css(noi,tien_to):
        noi=_re.sub(r"url\(\s*(['\"]?)([^'\")]+)\1\s*\)",lambda m:doi_url(m,tien_to),noi)
        return _re.sub(r"url\(\s*(['\"]?)data:font/woff2;base64,([A-Za-z0-9+/=]+)\1\s*\)",font,noi)
    # (1)+(3): gom CSS theo ĐÚNG thứ tự xuất hiện trong trang (một lượt quét cho cả <style> và <link>)
    goi=[]
    def gom(m):
        if m.group(1) is not None:          # <style …>…</style> — mọi khối, kể cả khối nhỏ
            goi.append(lam_css(m.group(2),"../../../"));return "\x00CSS\x00"
        href=m.group(3)
        f=STATIC/href[len("static/"):]
        if not href.startswith("static/") or not f.is_file():return m.group(0)
        goi.append("/* "+href+" */\n"+lam_css(f.read_text(encoding="utf-8"),"../../"+("/".join(href.split("/")[1:-1])+"/" if href.count("/")>1 else "")))
        return "\x00CSS\x00"
    html=_re.sub(r'<style([^>]*)>(.*?)</style>|<link rel="stylesheet" href="([^"]+)"[^>]*>',gom,html,flags=_re.S)
    bo=luu("\n".join(goi),"css")
    noi_css=(thu/bo.split("/")[-1]).read_text(encoding="utf-8")
    nap=[]
    for m in _re.finditer(r"@font-face\s*\{([^}]*)\}",noi_css):
        k=m.group(1)
        if "Be Vietnam Pro" in k and "font-weight:400" in k and "font-style:normal" in k:
            u=_re.search(r"url\(\.\./font/([^)]+)\)",k)
            if u:nap.append('<link rel="preload" href="static/v69/font/'+u.group(1)+'" as="font" type="font/woff2" crossorigin>')
    html=html.replace("\x00CSS\x00",'<link rel="stylesheet" href="'+bo+'">'+"".join(nap[:2]),1).replace("\x00CSS\x00","")
    # (2) mã trong body → defer
    i=html.find("<body")
    dau,than=html[:i],html[i:]
    def js(m):
        attr,noi=m.group(1),m.group(2)
        tp=_re.search(r'type="([^"]+)"',attr)
        if tp and tp.group(1) not in ("text/javascript","application/javascript"):return m.group(0)
        if "src=" in attr:
            return m.group(0) if (" defer" in attr or " async" in attr) else "<script defer"+attr+">"+noi+"</script>"
        if "document.write" in noi:return m.group(0)
        idp=_re.search(r'\sid="[^"]+"',attr)
        return '<script defer src="'+luu(noi,"js")+'"'+(idp.group(0) if idp else "")+'></script>'
    than=_re.sub(r"<script([^>]*)>(.*?)</script>",js,than,flags=_re.S)
    # (4) giao diện sáng ngay khi có <body>
    j=than.find(">")+1
    than=than[:j]+"<script>try{if(localStorage.getItem('hls_giao_dien')!=='dark')document.body.classList.add('theme-light')}catch(e){document.body.classList.add('theme-light')}</script>"+than[j:]
    html=dau+than
    # (5) V7.0b: dấu phiên bản cho tệp tĩnh không có băm trong tên (static/v*.js, khong-gian/chung/*.js).
    # Máy chủ cho trình duyệt lưu đệm .js 24 giờ: thiếu dấu này, người đã vào trang vẫn chạy mã cũ (lỗi treo Bảo tàng 02/12/2026
    # đã sửa nhưng trình duyệt còn giữ v69.js cũ). Nội dung tệp đổi → ?v= đổi → trình duyệt tải bản mới ngay.
    def dau_pb(m):
        duong=m.group(2)
        f=(STATIC/duong[len("static/"):]) if duong.startswith("static/") else (STATIC/duong)
        if not f.is_file():return m.group(0)
        return m.group(1)+duong+"?v="+hashlib.sha1(f.read_bytes()).hexdigest()[:10]+'"'
    html=_re.sub(r'((?:src|href)=")((?:static/(?!v69/app/|v69/font/|v69/anh/)|khong-gian/chung/)[^"?#]+\.(?:js|css))"',dau_pb,html)
    # (6) V7.3: tải mã SAU lần vẽ đầu. Thẻ <script defer src> bị trình duyệt tải ngay từ đầu (~800 KB) và tranh băng thông với
    # chữ/ảnh trên màn hình đầu → điện thoại chậm hiện nội dung chính (LCP). Gom mọi thẻ defer trong <body> vào một đoạn nạp
    # ở cuối trang: chèn lại đúng thứ tự (async=false, giữ id) ngay sau khung hình đầu. Mã cũ đăng ký DOMContentLoaded/load
    # muộn vẫn được gọi (bọc addEventListener) — cách chạy giống hệt defer, chỉ bắt đầu tải muộn hơn vài trăm mili giây.
    i_than=html.find("<body")
    ds=[]
    def gom_js(m):
        ds.append([m.group(1)]+([m.group(2)] if m.group(2) else []))
        return ""
    than=_re.sub(r'<script defer src="([^"]+)"(?: id="([^"]+)")?></script>',gom_js,html[i_than:])
    nap=("<script>(function(){var D=document,W=window,L="+json.dumps(ds,separators=(",",":"))+",dcl=0,ld=0,da=0;"
         "D.addEventListener('DOMContentLoaded',function(){dcl=1});W.addEventListener('load',function(){ld=1});"
         "function bo(goc,dt){return function(t,f,o){if((t==='DOMContentLoaded'&&dcl)||(t==='load'&&ld&&dt===W)){"
         "setTimeout(function(){var e=new Event(t);if(typeof f==='function')f.call(dt,e);else if(f&&f.handleEvent)f.handleEvent(e)},0);return}"
         "return goc.call(this,t,f,o)}}"
         "D.addEventListener=bo(D.addEventListener,D);W.addEventListener=bo(W.addEventListener,W);"
         "function chay(){if(da)return;da=1;D.documentElement.classList.add('hls-da-ve');for(var i=0;i<L.length;i++){var s=D.createElement('script');s.src=L[i][0];"
         "if(L[i][1])s.id=L[i][1];s.async=false;D.body.appendChild(s)}}"
         # Đợi lần vẽ có chữ đầu tiên (FCP) — rAF có thể chạy trước khi chữ hiện (font đang tải); thẻ ẩn: nạp ngay.
         "var sau=function(){D.documentElement.classList.add('hls-da-ve');setTimeout(chay,0)};"
         "if(D.visibilityState==='hidden')sau();"
         "else{try{var po=new PerformanceObserver(function(l){if(l.getEntriesByName('first-contentful-paint').length){po.disconnect();sau()}});"
         "po.observe({type:'paint',buffered:true})}catch(e){if(W.requestAnimationFrame)requestAnimationFrame(sau);else sau()}"
         "setTimeout(chay,3000)}})();</script>")
    than=than.replace("</body>",nap+"</body>",1)
    html=html[:i_than]+than
    dem["nap_sau"]=len(ds)
    print(f"V6.9: {dem['js'][0]} khối mã ({dem['js'][1]/1e3:.0f} KB, chạy defer), 1 tệp CSS gộp ({dem['css'][1]/1e3:.0f} KB), "
          f"{dem['font'][0]} font woff2 ({dem['font'][1]/1e3:.0f} KB) ra static/v69/")
    return html

def nen_anh(f):
    """Trả tên tệp WebP nhẹ hơn (tạo một lần) hoặc None. Linh vật hiển thị tối đa 84×110 px → giữ cao 220 px (2× màn hình nét)."""
    try:
        from PIL import Image
    except ImportError:
        return None
    ra=f.with_name(f.stem+"-n2.webp")   # V7.3: -n2 = cài đặt nén mới (linh vật cao 220 px q80; ảnh nền q72, kênh trong suốt q60)
    if not ra.exists():
        im=Image.open(f)
        if getattr(im,"n_frames",1)>1:
            fr,du=[],[]
            for i in range(im.n_frames):
                im.seek(i);x=im.convert("RGBA")
                if x.height>220:x=x.resize((round(x.width*220/x.height),220),Image.LANCZOS)
                fr.append(x);du.append(im.info.get("duration",100))
            fr[0].save(ra,save_all=True,append_images=fr[1:],duration=du,loop=0,quality=80,method=6)
        else:
            im.convert("RGBA").save(ra,quality=72,alpha_quality=60,method=6)
    return ra.name if ra.stat().st_size<f.stat().st_size*0.8 else None

def tach_anh(html):
    import base64,hashlib
    thu=STATIC/"v69"/"anh";thu.mkdir(parents=True,exist_ok=True)
    duoi={"image/webp":"webp","image/png":"png","image/jpeg":"jpg","image/gif":"gif"}
    dem=[0,0]
    def doi(m):
        b=m.group(2)
        if len(b)<2048:return m.group(0)
        ten=hashlib.sha1(b.encode()).hexdigest()[:16]+"."+duoi[m.group(1)]
        f=thu/ten
        if not f.exists():f.write_bytes(base64.b64decode(b))
        if len(b)>130000:   # ảnh lớn: GIF động (linh vật trợ lý, 323 KB) → WebP động thu nhỏ; ảnh nền → WebP nén (~3–5 lần nhẹ hơn)
            ten2=nen_anh(f)
            if ten2:ten=ten2
        dem[0]+=1;dem[1]+=len(b)
        return "static/v69/anh/"+ten
    html=_re.sub(r'data:(image/(?:webp|png|jpeg|gif));base64,([A-Za-z0-9+/=]+)',doi,html)
    print(f"V6.9: tách {dem[0]} ảnh nhúng ({dem[1]/1e6:.1f} MB base64) ra static/v69/anh/")
    return html

# V7.3: hộp hỏi đồng ý cookie dựng sẵn (ẩn bằng CSS v69.css, hiện khi <html> có lớp hls-hoi-cookie);
# khong-gian/chung/do-luong.js gắn nút Đồng ý / Không, hoặc gỡ hộp nếu máy chủ tắt đo lường.
HOP_COOKIE=('<div id="hlsDongY" data-san="1" role="dialog" aria-label="Đồng ý cookie đo lường">'
 '<p>Học Lịch Sử dùng cookie của Google Analytics để đếm lượt xem và cải thiện nội dung. Bạn có đồng ý không? '
 '<a href="chinh-sach-bao-mat/">Chính sách bảo mật</a></p>'
 '<div class="n"><button type="button" class="k">Không</button><button type="button" class="c">Đồng ý</button></div></div>')

# V6.9: chân trang có liên kết thật (công cụ tìm kiếm đọc được) — v69.js chuyển vào cuối cột nội dung.
CHAN_TRANG=('<footer class="hls-chan" aria-label="Chân trang"><div class="hls-chan-luoi">'
 '<div><h2>Học Lịch Sử</h2><p>Dòng thời gian lịch sử Việt Nam và thế giới: triều đại, nhân vật, sự kiện, cuộc đời Chủ tịch '
 'Hồ Chí Minh, sách giáo khoa Lịch sử lớp 6–12, bộ đề ôn tập và các sa bàn 3D tái dựng những trận đánh tiêu biểu.</p>'
 '<p>Nội dung do Ban biên tập Học Lịch Sử biên soạn từ các nguồn sử liệu ghi trong từng bài.</p></div>'
 '<div><h2>Khám phá</h2><ul>'
 '<li><a href="dong-thoi-gian-su-viet/" data-app="dong-thoi-gian-su-viet/">Dòng thời gian sử Việt</a></li>'
 '<li><a href="nhan-vat-lich-su/" data-app="nhan-vat-lich-su/">Nhân vật lịch sử</a></li>'
 '<li><a href="su-kien/">Sự kiện lịch sử</a></li>'
 '<li><a href="chu-tich-ho-chi-minh/" data-app="chu-tich-ho-chi-minh/">Chủ tịch Hồ Chí Minh</a></li>'
 '<li><a href="khong-gian-lich-su/" data-app="khong-gian-lich-su/">Không gian lịch sử 3D</a></li>'
 '<li><a href="bao-tang-quan-su/" data-app="bao-tang-quan-su/">Bảo tàng quân sự</a></li>'
 '<li><a href="bai-viet-su/" data-app="bai-viet-su/">Bài viết sử</a></li>'
 '<li><a href="sach-giao-khoa-lich-su/" data-app="sach-giao-khoa-lich-su/" data-vs-exam-linked="1">Sách giáo khoa Lịch sử</a></li>'
 '<li><a href="bo-de-on-su/" data-app="bo-de-on-su/">Bộ đề ôn Sử</a></li></ul></div>'
 '<div><h2>Về chúng tôi</h2><ul>'
 '<li><a href="gioi-thieu/">Giới thiệu</a></li><li><a href="nguon-va-phuong-phap/">Nguồn &amp; phương pháp</a></li>'
 '<li><button type="button" data-bao-sai>Báo sai sót</button></li><li><a href="lien-he/">Liên hệ</a></li>'
 '<li><a href="chinh-sach-bao-mat/">Chính sách bảo mật</a></li><li><a href="dieu-khoan-su-dung/">Điều khoản sử dụng</a></li>'
 '<li><button type="button" data-cookie>Cài đặt cookie</button></li></ul></div></div>'
 '<div class="hls-chan-cuoi"><span>© 2026 Học Lịch Sử · hoclichsu.com</span>'
 '<span>Hình ảnh, sa bàn ghi “Tái dựng mô phỏng” là minh họa, không phải tư liệu gốc.</span></div></footer>')

def build():
    subprocess.run([sys.executable,str(HERE/"build_v58.py")],check=True)
    # V6.6: kiểm tra bài chuyên đề thời kỳ (static/v66/chuyen-de) và lập mục lục
    subprocess.run([sys.executable,str(HERE/"build_chuyen_de.py")],check=True)
    # V7.1: kiểm tra bài SGK đầy đủ (static/v71/sgk/lop<g>/bai-<so>.html) và lập mục lục
    subprocess.run([sys.executable,str(HERE/"build_sgk_bai.py")],check=True)
    n=du_lieu()
    source=(STATIC/"Viet_Su_Timeline_V5.8_Offline.html").read_text(encoding="utf-8")
    # V6.8: mã đo lường Google Analytics / Tag Manager (mã nhập trong /admin › Đo lường, xem vs_do_luong.py)
    css='<script async src="khong-gian/chung/do-luong.js"></script><link rel="stylesheet" href="static/v59.css"><link rel="stylesheet" href="static/v61.css"><link rel="stylesheet" href="static/v62.css"><link rel="stylesheet" href="static/v63.css"><link rel="stylesheet" href="static/v64.css"><link rel="stylesheet" href="static/v65.css"><link rel="stylesheet" href="static/v67.css"><link rel="stylesheet" href="static/v69.css"><link rel="stylesheet" href="static/v70.css"><link rel="stylesheet" href="static/v75.css"><link rel="stylesheet" href="static/v83.css"><link rel="stylesheet" href="static/v84.css"><link rel="stylesheet" href="static/v85.css">'
    js='<script defer src="static/v59-data.js"></script><script defer src="static/v59.js"></script><script defer src="static/v59-duong-dan.js"></script><script defer src="static/v60-cms.js"></script><script defer src="static/v61.js"></script><script defer src="static/v62.js"></script><script defer src="static/v63.js"></script><script defer src="static/v65.js"></script><script defer src="static/v66.js"></script><script defer src="static/v67.js"></script><script defer src="static/v69.js"></script><script defer src="khong-gian/chung/tien-do.js"></script><script defer src="static/v70.js"></script><script defer src="static/v71.js"></script><script defer src="static/v75.js"></script><script defer src="static/v83.js"></script><script defer src="static/v84.js"></script><script defer src="static/v85.js"></script>'
    if source.count("</head>")!=1 or source.count("</body>")!=1:
        raise AssertionError("Không đúng cấu trúc V5.8")
    if "static/v59" in source:
        raise AssertionError("V5.8 không được chứa mã V5.9")
    for f in ["v59.css","v59.js","v59-data.js","v59-duong-dan.js","v60-cms.js","v61.css","v61.js","v62.css","v62.js","v63.css","v63.js","v64.css","v65.css","v65.js","v66.js","v66/chuyen-de/muc-luc.json","v67.css","v67.js","v67/lovefilm.woff2","v67/trong-dong.webp","khong-gian/chung/do-luong.js","v69.css","v69.js","v70.css","v70.js","v75.css","v75.js","v70/bang-exp.json","khong-gian/chung/tien-do.js","v71.js","v71/sgk/muc-luc.json","v83.css","v83.js","v83/nhan-vat.json","v84.css","v84.js","v85.css","v85.js"]:
        if not (STATIC/f).is_file():
            raise AssertionError("Thiếu tệp "+f)
    result=source.replace("</head>",css+"</head>",1).replace("</body>",js+"</body>",1)
    assert result.replace(css,"",1).replace(js,"",1)==source, "Không được thay nội dung V5.8"
    result=doi_ten(xuat_ban(result))
    # Đường dẫn rõ ràng (25/11/2026): đặt <base> theo thư mục gốc của trang để tài nguyên tương đối
    # vẫn đúng khi địa chỉ đổi thành /nhan-vat-lich-su/... (xem static/v59-duong-dan.js).
    goc=('<script>(function(){var p=location.pathname,m=p.match(/^(.*?\\/)(?:dong-thoi-gian-su-viet|chu-tich-ho-chi-minh|'
         'nhan-vat-lich-su|khong-gian-lich-su|sach-giao-khoa-lich-su|bo-de-on-su|bao-tang-quan-su|bai-viet-su|su-kien|'
         'gioi-thieu|nguon-va-phuong-phap|lien-he|chinh-sach-bao-mat|dieu-khoan-su-dung)(?:\\/|$)/);'
         'var b=m?m[1]:p.replace(/[^\\/]*$/,"");window.HLS_GOC=b;'
         'if(/^https?:$/.test(location.protocol))document.write(\'<base href="\'+b+\'">\');})();</script>')
    assert result.find('<head><meta charset="utf-8">')>=0
    # V6.7 (01/12/2026): chống nháy khi mới tải. Trên web, câu trích dẫn + khung ứng dụng ẩn cho tới khi v60-cms.js
    # biết cài đặt CMS (lớp hls-cho-cms); cài đặt lần trước nhớ trong localStorage 'hls_trang_chu' nên lần sau hiện đúng ngay.
    cho=('<script>(function(){var c=document.documentElement.classList;'
         'if(/^https?:$/.test(location.protocol)){var s=null;try{s=JSON.parse(localStorage.getItem("hls_trang_chu")||"null")}catch(e){}'
         'if(s){if(s.quote_bat===false)c.add("hls-an-quote");if(s.app_bat===false)c.add("hls-an-app")}else c.add("hls-cho-cms");'
         'setTimeout(function(){c.remove("hls-cho-cms")},9000);'
         # V7.3: chưa chọn đồng ý cookie → hiện ngay hộp hỏi dựng sẵn trong HTML (vẽ cùng lần đầu, không đợi mã) — trước đây
         # hộp do do-luong.js chèn sau khi gọi API nên thành phần lớn nhất vẽ muộn (LCP điện thoại 5,7 s).
         'try{if(localStorage.getItem("hls_dong_y")===null)c.add("hls-hoi-cookie")}catch(e){}'
         # V7.5: trang web (không phải tệp offline) → bản đồ Không gian dùng OSM, giấu bản đồ SVG cũ ngay từ đầu (v62.js gỡ nếu OSM lỗi).
         'c.add("hls-web");'
         # V7.5: độ rộng cột menu đã chỉnh (v75.js) áp ngay từ đầu, không nhảy bố cục
         'try{var w=+localStorage.getItem("hls_cot");if(w&&matchMedia("(min-width:761px)").matches){document.documentElement.style.setProperty("--hls-cot",w+"px");c.add("hls-cot");if(w<=132)c.add("hls-cot-gon")}}catch(e){}'
         # V7.5: mở thẳng một MỤC (Không gian, Nhân vật, HCM, Bảo tàng, Bộ đề, SGK) bằng đường dẫn hoặc ?p= → giấu nội dung trang chủ
         # tới khi v59-duong-dan.js chuyển xong (trước đây trang chủ hiện ra rồi mới nhảy sang mục — "nháy").
         'try{var dd=location.pathname+(new URLSearchParams(location.search).get("p")||"");'
         'if(/(bao-tang-quan-su|bai-viet-su|bo-de-on-su|chu-tich-ho-chi-minh|khong-gian-lich-su|nhan-vat-lich-su|sach-giao-khoa-lich-su)\/(lop-\d+\/)?$/.test(dd)){'
         'c.add("hls-cho-muc");setTimeout(function(){c.remove("hls-cho-muc")},6000)}}catch(e){}}})();</script>')
    result=result.replace('<head><meta charset="utf-8">','<head><meta charset="utf-8">'+goc+cho,1)
    # Nạp sớm chữ thư pháp cho tiêu đề lớn (v67.css).
    result=result.replace("</head>",'<link rel="preload" href="static/v67/lovefilm.woff2" as="font" type="font/woff2" crossorigin></head>',1)
    # Favicon Học Lịch Sử (25/11/2026): chữ "Sử" vàng trên nền xanh đen, tệp trong static/favicon/.
    fav=('<link rel="icon" href="static/favicon/favicon.ico" sizes="any">'
         '<link rel="icon" type="image/png" sizes="32x32" href="static/favicon/favicon-32.png">'
         '<link rel="apple-touch-icon" href="static/favicon/apple-touch-icon.png">'
         '<link rel="manifest" href="static/favicon/site.webmanifest"><meta name="theme-color" content="#1f2930">')
    assert 'rel="icon"' not in result.split("</head>")[0]
    result=result.replace("</head>",fav+"</head>",1)
    result=xoa_cau(tach_anh(result))
    assert result.count("</body>")==1
    result=result.replace("</body>",CHAN_TRANG+"</body>",1)
    mb=_re.search(r"<body[^>]*>",result)
    result=result[:mb.end()]+HOP_COOKIE+result[mb.end():]
    result=tach_ma(result)
    (STATIC/"Viet_Su_Timeline_V5.9_Offline.html").write_text(result,encoding="utf-8")
    print(f"V5.9: nội dung V5.8 bỏ {len(XUAT_BAN)} nhãn kiểm duyệt; thêm v59.css, v59-data.js ({n[0]} nhân vật, {n[1]} sự kiện, {n[2]} mốc Hồ Chí Minh, bài viết 7 chặng), v59.js")

if __name__=="__main__":
    build()
