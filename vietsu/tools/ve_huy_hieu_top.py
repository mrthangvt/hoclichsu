#!/usr/bin/env python3
"""Học Lịch Sử V8.2 — vẽ 3 huy hiệu Tam khôi cho hạng 1, 2, 3 trên Bảng xếp hạng (static/v70/hang/hang-<n>.svg).

    python3 vietsu/tools/ve_huy_hieu_top.py

Phong cách xưa: đài hoa văn mây (cánh sen) bằng kim loại vàng / bạc / đồng, hai dải lụa đỏ,
lòng sơn son thếp vàng mang chữ số Hán viết kiểu trang trọng 壹 · 貳 · 參 (Đệ nhất · Đệ nhị · Đệ tam danh);
hạng nhất thêm hỏa châu (ngọc lửa) trên đỉnh như mô-típ “lưỡng long tranh châu”.
Chữ chuyển thành đường nét (không cần phông Hán trên máy người xem) từ Noto Serif CJK Bold (giấy phép SIL OFL).
"""
import math, pathlib
from fontTools.ttLib import TTCollection
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

GOC = pathlib.Path(__file__).resolve().parents[1]
RA = GOC / "static" / "v70" / "hang"
PHONG = "/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc"

KIM = {  # sáng, giữa, tối, viền
    1: ("#fff1b8", "#e2b54a", "#8a5a12", "#5a3a08"),
    2: ("#ffffff", "#c9d0d6", "#6f7983", "#3e454c"),
    3: ("#ffd9b0", "#c27a43", "#6e3a17", "#46230c"),
}
CHU = {1: "壹", 2: "貳", 3: "參"}
CANH = {1: 12, 2: 10, 3: 8}          # số cánh đài hoa: hạng cao nhiều cánh hơn


def font():
    tc = TTCollection(PHONG)
    for f in tc.fonts:
        if "TC" in str(f["name"].getDebugName(1)):
            return f
    return tc.fonts[0]


def duong_chu(f, ch, cx, cy, co):
    gs = f.getGlyphSet(); cmap = f.getBestCmap(); g = cmap[ord(ch)]
    upm = f["head"].unitsPerEm
    s = co / upm
    pen = SVGPathPen(gs)
    # gốc chữ CJK: khung em từ -0.12 đến 0.88 upm theo chiều dọc
    tp = TransformPen(pen, (s, 0, 0, -s, cx - gs[g].width * s / 2, cy + co * 0.38))
    gs[g].draw(tp)
    return pen.getCommands()


def dai_hoa(cx, cy, r, n, sau):
    """Viền hoa văn mây: n cánh tròn nối nhau quanh tâm."""
    d = []
    for i in range(n + 1):
        a = -math.pi / 2 + 2 * math.pi * i / n
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        if i == 0:
            d.append(f"M{x:.2f},{y:.2f}")
        else:
            d.append(f"A{sau:.2f},{sau:.2f} 0 0 1 {x:.2f},{y:.2f}")
    return "".join(d) + "Z"


def ve(n, f):
    sang, giua, toi, vien = KIM[n]
    cx, cy = 50, 52
    h = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -14 100 126" role="img" aria-label="Đệ {["nhất","nhị","tam"][n-1]} danh">',
         '<defs>',
         f'<linearGradient id="k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{sang}"/><stop offset=".45" stop-color="{giua}"/><stop offset="1" stop-color="{toi}"/></linearGradient>',
         f'<linearGradient id="k2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{sang}"/><stop offset=".5" stop-color="{giua}"/><stop offset="1" stop-color="{toi}"/></linearGradient>',
         '<radialGradient id="son" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#c4302b"/><stop offset=".7" stop-color="#8e1414"/><stop offset="1" stop-color="#5c0a0a"/></radialGradient>',
         '<linearGradient id="lua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3221f"/><stop offset="1" stop-color="#6e0e0e"/></linearGradient>',
         '<linearGradient id="chu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".55" stop-color="#f0c75e"/><stop offset="1" stop-color="#b8821f"/></linearGradient>',
         '</defs>']
    # hai dải lụa đỏ
    h.append(f'<path d="M36,78 L26,110 L33,104 L39,111 L46,82Z" fill="url(#lua)" stroke="#4a0808" stroke-width="1"/>')
    h.append(f'<path d="M64,78 L74,110 L67,104 L61,111 L54,82Z" fill="url(#lua)" stroke="#4a0808" stroke-width="1"/>')
    k = CANH[n]
    r_ngoai = 40
    canh = 2 * r_ngoai * math.sin(math.pi / k) * 0.62
    h.append(f'<path d="{dai_hoa(cx, cy, r_ngoai, k, canh)}" fill="url(#k)" stroke="{vien}" stroke-width="1.6"/>')
    # hỏa châu cho hạng nhất: ngọc vàng giữa ngọn lửa, đặt trên đỉnh đài hoa
    if n == 1:
        h.append('<path d="M50,-13 C54,-8 60,-6 59,1 C63,-1 65,4 62,9 L38,9 C35,4 37,-1 41,1 C40,-6 46,-8 50,-13Z" fill="#e8592a" stroke="#7a1d08" stroke-width="1.2"/>')
        h.append('<path d="M50,-7 C52,-4 55,-2 54,3 L46,3 C45,-2 48,-4 50,-7Z" fill="#f6b23c"/>')
        h.append(f'<circle cx="50" cy="7" r="6.5" fill="url(#k)" stroke="{vien}" stroke-width="1.2"/>')
    h.append(f'<circle cx="{cx}" cy="{cy}" r="33" fill="url(#k2)" stroke="{vien}" stroke-width="1"/>')
    # vành hạt châu
    for i in range(24):
        a = 2 * math.pi * i / 24
        h.append(f'<circle cx="{cx+30*math.cos(a):.2f}" cy="{cy+30*math.sin(a):.2f}" r="1.1" fill="{vien}" opacity=".55"/>')
    h.append(f'<circle cx="{cx}" cy="{cy}" r="26.5" fill="url(#son)" stroke="{vien}" stroke-width="1.4"/>')
    h.append(f'<circle cx="{cx}" cy="{cy}" r="23.5" fill="none" stroke="#f0c75e" stroke-width=".8" opacity=".75"/>')
    h.append(f'<path d="{duong_chu(f, CHU[n], cx, cy, 30)}" fill="url(#chu)" stroke="#5c0a0a" stroke-width=".5"/>')
    h.append('</svg>')
    return "".join(h)


def main():
    f = font()
    RA.mkdir(parents=True, exist_ok=True)
    for n in (1, 2, 3):
        (RA / f"hang-{n}.svg").write_text(ve(n, f), encoding="utf-8")
        print(RA / f"hang-{n}.svg", (RA / f"hang-{n}.svg").stat().st_size, "byte")


if __name__ == "__main__":
    main()
