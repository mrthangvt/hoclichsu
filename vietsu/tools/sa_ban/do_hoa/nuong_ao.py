#!/usr/bin/env python3
"""Nướng sẵn bóng khuất (ambient occlusion, AO) cho địa hình sa bàn — bộ máy 2.2.0 (V8.4, 03/12/2026).

    python3 vietsu/tools/sa_ban/do_hoa/nuong_ao.py <id-gói> [--tang <tên>] [--manh 1.0] [--xem]

Đọc terrain/height.png + meta.json của gói (đúng phóng đại độ cao phongDai của tầng), tính "đường chân trời" theo
16 hướng cho mỗi điểm lưới → điểm nằm trong thung lũng, chân đồi, khe sông bị khuất trời nhiều hơn thì tối hơn.
Ghi terrain/ao.jpg (xám, cùng khung với color.jpg) và khai báo "ao" vào tầng trong pack.json.
Bộ máy nhân màu địa hình với ao.jpg trong shader (không tốn thêm tính toán lúc chạy, ~100–300 KB tải thêm).
--xem: ghi thêm /tmp/ao_xem_<gói>.jpg (màu × AO) để soi trước.
"""
import argparse, json, math, pathlib, sys
import numpy as np
from PIL import Image

KG = pathlib.Path(__file__).resolve().parents[3] / "static" / "khong-gian"


def tinh_ao(h, px, huong=16, buoc=40, xa=900.0):
    """h: lưới độ cao (m), px: cỡ ô (m). Trả AO 0..1 (1 = trống trải)."""
    n = h.shape[0]
    tong = np.zeros_like(h)
    # bước đi tăng dần (gần dày, xa thưa) tới khoảng cách `xa` mét
    kc = np.unique(np.clip(np.round(np.geomspace(1, max(2, xa / px), buoc)), 1, None)).astype(int)
    hp = np.pad(h, kc.max() + 1, mode="edge")
    o = kc.max() + 1
    for k in range(huong):
        a = 2 * math.pi * k / huong
        dx, dy = math.cos(a), math.sin(a)
        goc = np.full_like(h, -1e9)
        for d in kc:
            ox, oy = int(round(dx * d)), int(round(dy * d))
            if ox == 0 and oy == 0:
                continue
            s = hp[o + oy:o + oy + n, o + ox:o + ox + n]
            dist = math.hypot(ox, oy) * px
            goc = np.maximum(goc, (s - h) / dist)          # tan(góc ngẩng)
        tong += np.sin(np.arctan(np.maximum(goc, 0)))
    return 1.0 - tong / huong


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("goi"); ap.add_argument("--tang", default=None)
    ap.add_argument("--manh", type=float, default=1.0, help="độ đậm (1 = mặc định)")
    ap.add_argument("--xem", action="store_true")
    a = ap.parse_args()
    goc = KG / "packs" / a.goi
    goc_txt = (goc / "pack.json").read_text(encoding="utf-8")
    P = json.loads(goc_txt)
    thut = len(goc_txt.split("\n")[1]) - len(goc_txt.split("\n")[1].lstrip(" ")) if "\n" in goc_txt else 2   # giữ kiểu thụt dòng của tệp
    T = P.get("terrain") or {}
    tangs = T.get("tang") or {"": {"data": T.get("data", "terrain/meta.json"), "height": T.get("height", "terrain/height.png"),
                                   "image": T.get("image", "terrain/color.jpg"), "phongDai": T.get("phongDai", 1)}}
    chon = [a.tang] if a.tang else list(tangs)
    for ten in chon:
        tt = tangs[ten]
        meta = json.loads((goc / tt["data"]).read_text(encoding="utf-8"))
        im = np.asarray(Image.open(goc / tt["height"]).convert("RGB")).astype(np.float64)
        q = (im[..., 0] * 256 + im[..., 1]) / 65535.0
        exh = tt.get("phongDai") or T.get("phongDai") or 1
        h = (meta["hmin"] + q * (meta["hmax"] - meta["hmin"])) * exh
        nuoc = im[..., 2] > 127
        h = np.where(nuoc, np.minimum(h, np.percentile(h[nuoc], 50) if nuoc.any() else h), h)   # mặt nước phẳng, không đổ bóng giả
        px = 2 * meta["half"] / meta["N"]
        ao = tinh_ao(h, px)
        # đường cong: giữ vùng trống trải sáng nguyên, chỉ làm tối chỗ khuất; tối đa tối 45 %
        ao = np.clip((ao - 0.55) / 0.45, 0, 1) ** 0.8
        ao = 1 - (1 - ao) * 0.45 * a.manh
        ao[nuoc] = 1.0
        ra = goc / pathlib.Path(tt["height"]).parent / "ao.jpg"
        Image.fromarray(np.clip(ao * 255, 0, 255).astype(np.uint8), "L").save(ra, quality=88, optimize=True)
        tt["ao"] = str(ra.relative_to(goc))
        print(f"{a.goi} {ten or '(mặc định)'}: {ra.relative_to(KG)} {ra.stat().st_size // 1024} KB, ô {px:.1f} m, phóng đại {exh}, "
              f"AO nhỏ nhất {ao.min():.2f}, trung bình {ao.mean():.3f}")
        if a.xem:
            mau = Image.open(goc / tt["image"]).convert("RGB").resize(ao.shape[::-1])
            Image.fromarray((np.asarray(mau) * ao[..., None]).astype(np.uint8)).save(f"/tmp/ao_xem_{a.goi}_{ten}.jpg", quality=85)
    if T.get("tang"):
        T["tang"].update(tangs)
    else:
        T.update({k: v for k, v in tangs[""].items() if k == "ao"})
    P["terrain"] = T
    (goc / "pack.json").write_text(json.dumps(P, ensure_ascii=False, indent=thut or None) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
