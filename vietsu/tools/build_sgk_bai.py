#!/usr/bin/env python3
"""V7.1: kiểm tra bài SGK đầy đủ và lập mục lục.

Mỗi bài SGK (vietsu/data/sgk_kntt_lop<g>.json) có thể có một bài viết đầy đủ ở
vietsu/static/v71/sgk/lop<g>/bai-<so>.html (đoạn HTML, không có <html>/<body>).
<so> là số bài hai chữ số (bai-01.html) hoặc mã chủ đề chung viết thường không dấu (bai-cd1.html).
Mã bài trên trang: g<g>-sgk-<so> (trùng maBai() trong static/v58.js).

Tệp này:
  1. kiểm tra bài chỉ dùng thẻ mà trình biên tập CMS giữ lại (vs_lamsach.lam_sach không đổi gì);
  2. kiểm tra bài có các mục chính (h2), mục Nguồn tham khảo, đủ ghi chú nguồn (span.ghi-chu) và đủ dài
     (từ 1.500 chữ; mục tiêu 1.500–2.000 chữ theo yêu cầu chủ dự án 02/12/2026, lớp 6–9 viết trước đó dài hơn);
  3. ghi static/v71/sgk/muc-luc.json (tệp, mã phiên bản theo nội dung, số chữ, số ghi chú) để static/v71.js tải bài.

Bài viết là lời văn riêng của Học Lịch Sử theo mạch bài SGK (không chép nguyên văn sách, không dùng hình của sách).
Ghi nhớ và Câu hỏi ôn tập vẫn lấy từ sgk_kntt_lop<g>.json nên bài viết không lặp lại hai mục này.

Chạy: python3 vietsu/tools/build_sgk_bai.py   (build_v59.py tự gọi)
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
GOC = HERE.parent
THU_MUC = GOC / "static" / "v71" / "sgk"
DATA = GOC / "data"
sys.path.insert(0, str(GOC))
from vs_lamsach import lam_sach  # noqa: E402

TOI_THIEU_CHU = 1500   # 02/12/2026: anh Thắng chốt bài SGK 1.500–2.000 chữ là đủ (trước là 2.500)
TOI_THIEU_GHI_CHU = 6
CAM_H2 = ("Ghi nhớ", "Câu hỏi ôn tập")      # đã có từ dữ liệu JSON


def chuan(h: str) -> str:
    return re.sub(r"\s+", " ", h).strip()


def ten_tep(so) -> str:
    return f"bai-{so:02d}.html" if isinstance(so, int) else "bai-" + str(so).lower().replace("cđ", "cd") + ".html"


def ma_bai(g: int, so) -> str:
    return f"g{g}-sgk-" + str(so).lower().replace("cđ", "cd")


def kiem_tra(ten: str, html: str) -> dict:
    if re.search(r"<\s*(html|head|body|script|style)\b", html, re.I):
        raise AssertionError(f"{ten}: bài là đoạn HTML, không có html/head/body/script/style")
    if chuan(lam_sach(html)) != chuan(html):
        raise AssertionError(f"{ten}: có thẻ hoặc thuộc tính CMS không giữ được (so với vs_lamsach.lam_sach)")
    if re.search(r'<p>\s*(<span class="ghi-chu"[^>]*></span>\s*)+</p>', html):
        raise AssertionError(f"{ten}: đoạn chỉ có ghi chú sẽ bị xóa — gắn ghi chú vào câu trước")
    tieu_de = re.findall(r"<h2>(.*?)</h2>", html)
    if len(tieu_de) < 3:
        raise AssertionError(f"{ten}: cần ít nhất 3 mục h2, mới có {len(tieu_de)}")
    if "Nguồn tham khảo" not in tieu_de:
        raise AssertionError(f"{ten}: thiếu mục “Nguồn tham khảo”")
    for m in CAM_H2:
        if m in tieu_de:
            raise AssertionError(f"{ten}: không viết mục “{m}” trong bài (đã lấy từ dữ liệu JSON)")
    so_gc = len(re.findall(r'<span class="ghi-chu" title="[^"<>]+"></span>', html))
    if so_gc < TOI_THIEU_GHI_CHU:
        raise AssertionError(f"{ten}: cần ≥ {TOI_THIEU_GHI_CHU} ghi chú nguồn, mới có {so_gc}")
    chu = re.sub(r"<[^>]+>", " ", html)
    so_chu = len(chu.split())
    if so_chu < TOI_THIEU_CHU:
        raise AssertionError(f"{ten}: bài mới có {so_chu} chữ (cần ≥ {TOI_THIEU_CHU})")
    return {"v": hashlib.sha1(html.encode("utf-8")).hexdigest()[:10], "so_chu": so_chu,
            "so_ghi_chu": so_gc, "so_muc": len(tieu_de)}


def build() -> dict:
    bai = {}
    for g in range(6, 13):
        thu = THU_MUC / f"lop{g}"
        if not thu.is_dir():
            continue
        d = json.loads((DATA / f"sgk_kntt_lop{g}.json").read_text(encoding="utf-8"))
        theo_tep = {ten_tep(b["so"]): b for b in d["bai"]}
        for f in sorted(thu.glob("*.html")):
            b = theo_tep.get(f.name)
            if not b:
                raise AssertionError(f"lop{g}/{f.name}: không có bài tương ứng trong sgk_kntt_lop{g}.json")
            x = kiem_tra(f"lop{g}/{f.name}", f.read_text(encoding="utf-8"))
            bai[ma_bai(g, b["so"])] = {"tep": f"lop{g}/{f.name}", "lop": g, "so": b["so"], "ten": b["ten"], **x}
    muc_luc = {"phien_ban": "7.1",
               "ghi_chu": "Sinh tự động bởi vietsu/tools/build_sgk_bai.py — không sửa tay.",
               "bai": bai}
    THU_MUC.mkdir(parents=True, exist_ok=True)
    (THU_MUC / "muc-luc.json").write_text(json.dumps(muc_luc, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return bai


if __name__ == "__main__":
    b = build()
    for ma, x in b.items():
        print(f"V7.1 SGK {ma}: {x['ten'][:50]} · {x['so_chu']} chữ · {x['so_muc']} mục · {x['so_ghi_chu']} ghi chú")
    print(f"V7.1: {len(b)} bài SGK đầy đủ")
