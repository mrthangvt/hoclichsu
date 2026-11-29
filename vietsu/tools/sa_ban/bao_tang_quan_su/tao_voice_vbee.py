#!/usr/bin/env python3
"""Bảo tàng Quân sự 3D — tạo giọng đọc giới thiệu từng khí tài bằng Vbee (giọng riêng của chủ dự án).

Kết quả: vietsu/static/khong-gian/bao-tang-quan-su/audio/gioi-thieu/<mã>.mp3 — bảo tàng tự phát khi mở thẻ hiện vật.
Chỉ dùng thư viện chuẩn của Python 3, chạy trên máy Mac của anh (cần mạng).

1) Lấy App ID + Token: https://studio.vbee.vn/apps → "Tích hợp API" → "Tạo ứng dụng" (chọn "Vĩnh viễn") → mở ứng dụng để xem.
2) Đặt biến môi trường rồi xem mã giọng riêng (giọng PERSONAL của tài khoản):
     export VBEE_APP_ID=...  VBEE_TOKEN=...
     python3 tao_voice_vbee.py --giong
3) Tạo toàn bộ (bỏ qua tệp đã có; thêm --lam-lai để tạo lại):
     export VBEE_VOICE=<mã giọng>
     python3 tao_voice_vbee.py --tao            # hoặc: --tao t54b m48a3  (chỉ vài khí tài)
   Tuỳ chọn: VBEE_SPEED=1.0 (0,25–1,9).
Chỉ muốn tự dán văn bản vào studio.vbee.vn rồi tải mp3 về:  python3 tao_voice_vbee.py --kich-ban
   → in ra kich_ban_voice.txt; tải mp3 về và đặt tên đúng <mã>.mp3 vào thư mục audio/gioi-thieu/.

API (theo tài liệu api-docs.vbee.vn): POST https://api.vbee.vn/v1/tts (mode=async) → GET /v1/tts/requests/{requestId}
cho tới khi status=COMPLETED → tải audioLink (link sống 3 phút).
"""
import json, os, sys, time, urllib.request, urllib.error
from pathlib import Path

GOC = Path(__file__).resolve().parents[3] / "static/khong-gian/bao-tang-quan-su"
RA = GOC / "audio/gioi-thieu"


def du_lieu():
    return json.loads((GOC / "data/hien-vat.json").read_text(encoding="utf-8"))


def van_ban(h, cd_ds):
    """Giống hàm vanBanDoc() trong js/app.js để giọng đọc khớp nội dung thẻ."""
    cd = [cd_ds[i]["ten"] for i in h.get("chien_dich", []) if i in cd_ds]
    s = f"{h['ten']}. {h['loai']}, nguồn gốc {h['nguon_goc']}. {h['mo_ta']}"
    return s + (f" Được sử dụng trong: {', '.join(cd)}." if cd else "")


def goi(url, body=None):
    hd = {"Authorization": "Bearer " + os.environ["VBEE_TOKEN"], "App-Id": os.environ["VBEE_APP_ID"], "Content-Type": "application/json"}
    rq = urllib.request.Request(url, data=json.dumps(body).encode() if body is not None else None, headers=hd, method="POST" if body is not None else "GET")
    try:
        with urllib.request.urlopen(rq, timeout=60) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        raise SystemExit(f"Lỗi Vbee {e.code}: {e.read().decode(errors='replace')[:400]}")


def ds_giong():
    for kieu in ("PERSONAL", "VBEE"):
        r = goi(f"https://vbee.vn/api/public/v1/voices?voice_ownership={kieu}&voiceOwnership={kieu}&language_code=vi-VN&languageCode=vi-VN&limit=100")
        print(f"== Giọng {kieu} ==")
        for v in (r.get("result") or {}).get("voices", []):
            print(f"  {v.get('code'):45s} {v.get('name')}  ({v.get('gender')})")


def tao(ma_chon, lam_lai):
    d = du_lieu(); RA.mkdir(parents=True, exist_ok=True)
    giong = os.environ["VBEE_VOICE"]; toc = float(os.environ.get("VBEE_SPEED", "1.0"))
    for h in d["hien_vat"]:
        if ma_chon and h["ma"] not in ma_chon:
            continue
        ra = RA / f"{h['ma']}.mp3"
        if ra.exists() and not lam_lai:
            print("đã có", ra.name); continue
        r = goi("https://api.vbee.vn/v1/tts", {"text": van_ban(h, d["chien_dich"]), "voiceCode": giong, "mode": "async",
                                               "outputFormat": "mp3", "bitrate": 64, "speed": toc, "webhookUrl": "https://hoclichsu.com/"})
        rid = r.get("requestId") or (r.get("result") or {}).get("requestId")
        if not rid:
            raise SystemExit(f"Không nhận được requestId: {r}")
        for _ in range(120):
            time.sleep(3)
            k = goi(f"https://api.vbee.vn/v1/tts/requests/{rid}"); k = k.get("result", k)
            if k.get("status") == "COMPLETED":
                urllib.request.urlretrieve(k["audioLink"], ra); print("xong", ra.name, ra.stat().st_size // 1024, "KB"); break
            if k.get("status") == "FAILED":
                print("LỖI", h["ma"], k); break
        else:
            print("quá giờ chờ", h["ma"])


def kich_ban():
    d = du_lieu(); f = Path(__file__).with_name("kich_ban_voice.txt")
    f.write_text("\n\n".join(f"### {h['ma']}.mp3\n{van_ban(h, d['chien_dich'])}" for h in d["hien_vat"]) + "\n", encoding="utf-8")
    print("Đã ghi", f)


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] == "--kich-ban":
        kich_ban()
    elif a[0] == "--giong":
        ds_giong()
    elif a[0] == "--tao":
        lam_lai = "--lam-lai" in a
        tao([x for x in a[1:] if not x.startswith("--")], lam_lai)
    else:
        print(__doc__)
