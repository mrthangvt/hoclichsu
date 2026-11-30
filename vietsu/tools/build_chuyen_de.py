#!/usr/bin/env python3
"""V6.6: kiểm tra bài chuyên đề thời kỳ và lập mục lục.

Mỗi thời kỳ trên Dòng thời gian có thể có một bài khảo cứu đầy đủ ở
vietsu/static/v66/chuyen-de/<mã triều đại>.html (đoạn HTML, không có <html>/<body>).
Mã tệp trùng mã triều đại trong `details` của trang (ví dụ `ly` = Nhà Lý).

Tệp này:
  1. kiểm tra bài chỉ dùng thẻ mà trình biên tập CMS giữ lại (vs_lamsach.lam_sach không đổi gì),
     để người biên tập mở bài trong /admin sửa tiếp được mà không mất định dạng;
  2. kiểm tra mỗi bài có mục Điểm cần nhớ, Câu hỏi ôn tập, Nguồn tham khảo và ghi chú nguồn;
  3. ghi static/v66/chuyen-de/muc-luc.json (tên bài, mã phiên bản theo nội dung, số chữ, số ghi chú)
     để static/v66.js biết thời kỳ nào có bài và tải đúng bản mới nhất.

Chạy: python3 vietsu/tools/build_chuyen_de.py   (build_v59.py tự gọi)
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
GOC = HERE.parent
THU_MUC = GOC / "static" / "v66" / "chuyen-de"
sys.path.insert(0, str(GOC))
from vs_lamsach import lam_sach  # noqa: E402

MUC_BAT_BUOC = ("Điểm cần nhớ", "Câu hỏi ôn tập", "Nguồn tham khảo")
# Trang có nhiều mã triều đại trỏ cùng một thời kỳ (hàng trên Dòng thời gian, đường dẫn cũ).
# Bí danh → tệp bài: mở hồ sơ mã bí danh cũng hiện bài của tệp gốc.
BI_DANH = {"hongbang": "vanlang", "thuc": "aulac", "tien-ly": "vanxuan", "khuc-duong": "khuc",
           "hau-tran": "hautran", "minh-thuoc": "minhthuoc", "le-so": "leso", "le-trung-hung": "letrung"}
MA_RE = re.compile(r"^[a-z0-9-]{1,40}$")


def chuan(h: str) -> str:
    return re.sub(r"\s+", " ", h).strip()


def kiem_tra(ma: str, html: str) -> dict:
    if not MA_RE.match(ma):
        raise AssertionError(f"{ma}: tên tệp chỉ dùng chữ thường không dấu, số, gạch ngang")
    if re.search(r"<\s*(html|head|body|script|style)\b", html, re.I):
        raise AssertionError(f"{ma}: bài là đoạn HTML, không có html/head/body/script/style")
    if chuan(lam_sach(html)) != chuan(html):
        raise AssertionError(f"{ma}: có thẻ hoặc thuộc tính CMS không giữ được (so với vs_lamsach.lam_sach)")
    if re.search(r'<p>\s*(<span class="ghi-chu"[^>]*></span>\s*)+</p>', html):
        raise AssertionError(f"{ma}: đoạn chỉ có ghi chú sẽ bị trang xóa (đoạn trống) — gắn ghi chú vào câu/mục trước")
    tieu_de = re.findall(r"<h2>(.*?)</h2>", html)
    for m in MUC_BAT_BUOC:
        if m not in tieu_de:
            raise AssertionError(f"{ma}: thiếu mục “{m}”")
    so_gc = len(re.findall(r'<span class="ghi-chu" title="[^"<>]+"></span>', html))
    if so_gc < 5:
        raise AssertionError(f"{ma}: cần ghi chú nguồn (span.ghi-chu) cho các đoạn, mới có {so_gc}")
    ten = re.search(r"<strong>(.*?)</strong>", html)
    if not ten:
        raise AssertionError(f"{ma}: đoạn mở đầu cần tên thời kỳ in đậm")
    chu = re.sub(r"<[^>]+>", " ", html)
    return {"ten": re.sub(r"<[^>]+>", "", ten.group(1)),
            "v": hashlib.sha1(html.encode("utf-8")).hexdigest()[:10],
            "so_chu": len(chu.split()), "so_ghi_chu": so_gc, "so_muc": len(tieu_de)}


def build() -> dict:
    bai = {}
    for f in sorted(THU_MUC.glob("*.html")):
        bai[f.stem] = kiem_tra(f.stem, f.read_text(encoding="utf-8"))
    for bd, goc in BI_DANH.items():
        if bd in bai:
            raise AssertionError(f"{bd}: vừa là bí danh vừa có tệp bài riêng")
    muc_luc = {"phien_ban": "6.6",
               "ghi_chu": "Sinh tự động bởi vietsu/tools/build_chuyen_de.py — không sửa tay.",
               "bai": bai,
               "bi_danh": {bd: goc for bd, goc in sorted(BI_DANH.items()) if goc in bai}}
    (THU_MUC / "muc-luc.json").write_text(json.dumps(muc_luc, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return bai


if __name__ == "__main__":
    b = build()
    for ma, x in b.items():
        print(f"V6.6 chuyên đề {ma}: {x['ten']} · {x['so_chu']} chữ · {x['so_muc']} mục · {x['so_ghi_chu']} ghi chú · v={x['v']}")
