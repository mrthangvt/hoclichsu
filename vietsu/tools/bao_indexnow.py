#!/usr/bin/env python3
"""Học Lịch Sử V6.9 — báo IndexNow (Bing, Yandex, Seznam, Naver…; Bing là nguồn của ChatGPT tìm kiếm và Copilot)
những trang vừa thêm/sửa, để được đọc lại trong vài giờ thay vì vài tuần.

    python3 vietsu/tools/bao_indexnow.py <_vps | ban-ghi.json> [--doi 420]

So static/seo/ban-ghi.json của bản dựng mới với bản đang chạy trên https://hoclichsu.com (đọc TRƯỚC khi VPS cập nhật),
đợi VPS tự kéo bản mới (Cron 5 phút) rồi gửi danh sách địa chỉ đổi. Khoá: tệp <khoá>.txt ở gốc trang (build_seo.py tạo).
"""
import json, pathlib, sys, time, urllib.request

CHINH = "https://hoclichsu.com"
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from build_seo import INDEXNOW, UA  # noqa: E402


def main():
    nguon = pathlib.Path(sys.argv[1])
    doi = int(sys.argv[sys.argv.index("--doi") + 1]) if "--doi" in sys.argv else 420
    f = nguon if nguon.suffix == ".json" else nguon / "static" / "seo" / "ban-ghi.json"
    moi = json.loads(f.read_text(encoding="utf-8"))
    try:
        with urllib.request.urlopen(urllib.request.Request(CHINH + "/static/seo/ban-ghi.json", headers=UA), timeout=20) as r:
            cu = json.loads(r.read())
    except Exception:
        cu = {}
    doi_ds = [d for d, (h, _) in moi.items() if not cu.get(d) or cu[d][0] != h]
    if not cu:
        doi_ds = list(moi)          # lần đầu: báo tất cả
    if not doi_ds:
        print("IndexNow: không có trang nào đổi.")
        return
    url = [f"{CHINH}/{d}" for d in doi_ds][:10000]
    if "" not in doi_ds:
        url.insert(0, CHINH + "/")
    print(f"IndexNow: {len(url)} địa chỉ đổi; đợi {doi} giây cho VPS cập nhật…", flush=True)
    time.sleep(doi)
    body = json.dumps({"host": "hoclichsu.com", "key": INDEXNOW, "keyLocation": f"{CHINH}/{INDEXNOW}.txt",
                       "urlList": url}).encode()
    for lan in range(3):     # lần đầu Bing cần đọc được tệp khoá trên trang thật (VPS có thể chưa kịp cập nhật)
        req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body,
                                     headers={"Content-Type": "application/json; charset=utf-8"})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                print("IndexNow trả lời:", r.status)
                return
        except urllib.error.HTTPError as e:
            loi = e.read()[:300]
            print("IndexNow lỗi:", e.code, loi)
            if b"SiteVerification" not in loi:
                return
            time.sleep(240)


if __name__ == "__main__":
    main()
