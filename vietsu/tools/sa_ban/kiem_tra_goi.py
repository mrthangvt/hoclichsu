#!/usr/bin/env python3
"""Kiểm tra một gói sa bàn theo khung (docs/KHUNG_SA_BAN.md mục 3, 5).

- pack.json có đủ trường bắt buộc, đúng dải phiên bản bộ máy.
- Mọi tệp gói nhắc tới đều có thật.
- Mỗi loại quân trong placement.json có khai báo trong pack.json › units (và ngược lại báo loại thừa).
- Quy tắc phe: cờ lấy theo phe của loại quân; mỗi phe trong sides phải có ảnh cờ nếu có nhóm cầm cờ.
- Nhân vật đám đông units/*.nvz: mẫu ghi LỖI trong nhan_vat_chuan.json (tay không cầm súng, dáng đứng xấu…) → lỗi; mẫu cầm súng chưa duyệt → cảnh báo.
- Ước lượng dung lượng tải lần đầu (đã nén gzip, không tính âm thanh, không tính tệp khai báo trong pack.json › taiSau) so với ngân sách 15 MB:
  bộ máy + three.js + pack.json + địa hình + kịch bản + bố trí + loại quân xuất hiện ở 2 cảnh đầu.

Dùng:  python3 vietsu/tools/sa_ban/kiem_tra_goi.py ngoc-hoi-dong-da   (hoặc đường dẫn thư mục gói)
Trả mã 1 nếu có lỗi.
"""
import gzip, json, re, sys
from pathlib import Path

KG = Path(__file__).resolve().parents[2] / "static" / "khong-gian"
BAT_BUOC = ["id", "version", "engine", "kind", "title", "period", "year", "label", "terrain", "units", "placement"]

def gz(p: Path) -> int:
    b = p.read_bytes()
    if b[:2] == b"\x1f\x8b" or p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp", ".glb", ".ktx2", ".mp3", ".nvz"): return len(b)
    return len(gzip.compress(b, 6))

def nhan_vat(D, loi, canh):
    """anh Thắng 04/12/2026: tay bộ đội không cầm súng lặp lại ở nhiều trận vì mẫu lỗi bị chép từ gói này sang gói khác.
    Sổ nhan_vat_chuan.json ghi sha256 mẫu đã soi: 'loi' → không cho qua; mẫu có súng (dải màu phụ của nuong_nvz.py) chưa 'duyet' → cảnh báo."""
    import hashlib, struct
    S = json.loads((Path(__file__).with_name("nhan_vat_chuan.json")).read_text(encoding="utf-8"))
    for f in sorted((D / "units").glob("*.nvz")) if (D / "units").is_dir() else []:
        h = hashlib.sha256(f.read_bytes()).hexdigest()
        if h in S["loi"]: loi.append(f"units/{f.name}: mẫu đã biết lỗi — {S['loi'][h]['loi']} (dùng mẫu trong nhan_vat_chuan.json › duyet, xem KHUNG_SA_BAN mục 58–63)"); continue
        if h in S["duyet"]: continue
        try:
            b = gzip.open(f).read(); n = struct.unpack("<I", b[4:8])[0]; Hd = json.loads(b[8:8 + n]); o = 8 + n; o += (-o) % 4
            u0, u1 = Hd["uv"]; uv = struct.unpack(f"<{u1 // 4}f", b[o + u0:o + u0 + u1]); co_sung = sum(1 for i in range(0, len(uv), 2) if abs(uv[i] - 264 / 512) < 3e-3 and uv[i + 1] < 64 / 576) > 20
        except Exception: co_sung = False
        if co_sung: canh.append(f"units/{f.name}: mẫu cầm súng CHƯA DUYỆT tay cầm súng — soi bằng nhan_vat_lai/soi_nvz.py rồi ghi vào nhan_vat_chuan.json")
        else: canh.append(f"units/{f.name}: mẫu chưa có trong nhan_vat_chuan.json (soi dáng đứng, đi trước khi dùng)")

def nhip_buoc(D, loi, canh):
    """VB47 06/12/2026 (anh Thắng: lính Pháp dính chân — "sửa triệt để để các trận sau không dính lại"): chân trụ của động tác bước
    (di, chay, xung) phải trôi ra sau đúng tốc độ dời chỗ của bộ máy (TOC_DI 1,0, TOC_CHAY 3,3 m/s); động tác ít khung (< 24) thì chân giật
    theo từng khung. Sửa: python3 vietsu/tools/sa_ban/khop_nhip_nvz.py --sua --chen <gói>/units/*.nvz"""
    try:
        sys.path.insert(0, str(Path(__file__).parent)); import khop_nhip_nvz as K
    except Exception as e: canh.append(f"không đo được nhịp bước: {e}"); return
    for f in sorted((D / "units").glob("*.nvz")) if (D / "units").is_dir() else []:
        try: r = K.do_nvz(str(f)); H = K.doc(str(f))[0]
        except Exception as e: canh.append(f"units/{f.name}: không đo được nhịp bước ({e})"); continue
        for ten, v in r.items():
            lech = v["v"] / v["can"] - 1
            if abs(lech) > 0.08: loi.append(f"units/{f.name} › {ten}: chân trôi {v['v']} m/s, bộ máy dời {v['can']} m/s ({lech:+.0%}) → trượt / dính chân. Sửa: khop_nhip_nvz.py --sua --chen")
            elif H["clips"][ten]["n"] < 24: canh.append(f"units/{f.name} › {ten}: {H['clips'][ten]['n']} khung/chu kỳ — chân giật theo khung, nên chèn khung (khop_nhip_nvz.py --sua --chen)")

def main():
    arg = sys.argv[1] if len(sys.argv) > 1 else "ngoc-hoi-dong-da"
    D = Path(arg) if Path(arg).is_dir() else KG / "packs" / arg
    loi, canh = [], []
    P = json.loads((D / "pack.json").read_text(encoding="utf-8"))
    if str(P.get("engine", "")).lstrip("^").startswith("2"):     # bộ máy 2.x (họ Bạch Đằng): tải mọi tệp trừ âm thanh khi mở
        loi = []
        for k in ("id", "version", "engine", "title", "script", "story", "placement"):
            if k not in P: loi.append(f"pack.json thiếu '{k}'")
        for f in [P.get("script"), P.get("story"), P.get("placement")] + [u.get("file") for u in P.get("units", {}).values()] + [u.get("image") for u in P.get("units", {}).values()] + [s_.get("flag") for s_ in P.get("sides", [])]:
            if f and not (D / f).exists(): loi.append("thiếu tệp " + f)
        for k, u in P.get("units", {}).items():
            if "side" not in u: loi.append(f"units.{k} thiếu 'side'")
        E = sorted((KG / "engine").glob("2.*"))[-1]
        eng = sum(gz(p) for p in [E / "loi.js", E / "khung.js", E / "sa-ban.css", E / "sa-ban.html", E / "vendor/three/three.module.min.js", E / "vendor/three/addons/controls/OrbitControls.js"])
        sau = set()                                                   # pack.json › taiSau: tệp tải sau khi sa bàn đã hiện (nhân vật theo cảnh, mô hình có xương)
        for g in P.get("taiSau", []): sau.update(p for p in D.glob(g) if p.is_file())
        goi = sum(gz(p) for p in D.rglob("*") if p.is_file() and p.suffix != ".mp3" and p not in sau)
        goi_sau = sum(gz(p) for p in sau if p.suffix != ".mp3")
        am = sum(p.stat().st_size for p in D.rglob("*.mp3")) / 1e6; ns = (P.get("budget") or {}).get("firstLoadMB", 15)
        print(f"Gói {P['id']} {P['version']} · bộ máy {P['engine']}")
        print(f"  Tải lần đầu (gzip, không tính âm thanh): {(eng + goi)/1e6:.1f} MB (bộ máy {eng/1e6:.1f} + gói {goi/1e6:.1f}) · ngân sách {ns} MB · âm thanh {am:.1f} MB")
        if sau: print(f"  Tải sau khi đã hiện (taiSau, {len(sau)} tệp): {goi_sau/1e6:.1f} MB")
        if (eng + goi) / 1e6 > ns: loi.append("vượt ngân sách tải lần đầu")
        canh = []; nhan_vat(D, loi, canh); nhip_buoc(D, loi, canh)
        for c in canh: print("  ⚠", c)
        for l in loi: print("  ✗", l)
        if not loi: print("  ✓ Gói hợp lệ")
        sys.exit(1 if loi else 0)
    for k in BAT_BUOC:
        if k not in P: loi.append(f"pack.json thiếu trường '{k}'")
    if not re.match(r"^[a-z0-9]+(-[a-z0-9]+)*$", P.get("id", "")): loi.append("id gói phải là chữ thường không dấu, gạch nối")
    if P.get("id") != D.name: loi.append(f"id '{P.get('id')}' khác tên thư mục '{D.name}'")
    eng = re.match(r"^\^?(\d+)", str(P.get("engine", "")))
    if not eng or not (KG / "engine").glob(f"{eng.group(1)}.*"): loi.append("không có bộ máy khớp " + str(P.get("engine")))

    can = []                                                      # tệp gói nhắc tới
    T = P.get("terrain", {})
    for k in ("data", "height", "image"): can.append(T.get(k))
    data = json.loads((D / T["data"]).read_text(encoding="utf-8")) if T.get("data") and (D / T["data"]).exists() else {}
    for p in (data.get("meta", {}).get("patches") or []):
        can += [T["patchHeight"].replace("{name}", p["name"]), T["patchImage"].replace("{name}", p["name"])]
    can += [P.get("story", "story.json"), P.get("placement"), P.get("sources", "sources.json")]
    for s in P.get("sides", []): can.append(s.get("flag"))
    for k, u in P.get("units", {}).items(): can += [u.get("file"), u.get("image"), u.get("glb")] + list(u.get("sails") or [])
    for md in P.get("props", {}).get("models", []): can.append(md.get("file"))
    can.append(P.get("script")); can.append(P.get("audio", {}).get("music"))
    for h in P.get("heroes", []): can.append(h.get("model"))
    A = P.get("audio", {})
    can.append(A.get("voice"))
    for n in set(A.get("beds", [])) | set(A.get("oneShots", [])) | {v[0] for v in A.get("layers", {}).values()}:
        can.append(A.get("dir", "audio/") + n + ".mp3")
    for f in filter(None, can):
        if not (D / f).exists(): loi.append("thiếu tệp " + f)

    Q = json.loads((D / P["placement"]).read_text(encoding="utf-8")) if P.get("placement") and (D / P["placement"]).exists() else {"groups": []}
    U = P.get("units", {})
    dung = {g["kind"] for g in Q["groups"]}
    for k in dung - set(U): loi.append(f"placement dùng loại quân '{k}' chưa khai báo trong pack.json › units")
    for k in set(U) - dung: canh.append(f"loại quân '{k}' khai báo nhưng không nhóm nào dùng")
    for k, u in U.items():
        if "side" not in u: loi.append(f"units.{k} thiếu 'side' (quy tắc phe: cờ, huy hiệu lấy theo phe)")
        elif u["side"] >= len(P.get("sides", [])): loi.append(f"units.{k}.side = {u['side']} không có trong sides")
    for g in Q["groups"]:
        if g.get("co"):
            s = U.get(g["kind"], {}).get("side", 0)
            if not (P.get("sides") or [{}])[s:s + 1] or not P["sides"][s].get("flag"):
                loi.append(f"nhóm {g['id']} cầm cờ nhưng phe {s} chưa có ảnh cờ")

    # tải lần đầu
    first = {}
    for g in Q["groups"]:
        ks = [int(x) for x in (g.get("sc") or {})]
        if ks: first[g["kind"]] = min(first.get(g["kind"], 99), min(ks))
        r = U.get(g["kind"], {}).get("rider")
        if r and ks: first[r["kind"]] = min(first.get(r["kind"], 99), min(ks))
    dau = [f for f in can[:3 + 2 * len(data.get("meta", {}).get("patches") or [])] if f] + ["pack.json", P.get("story", "story.json"), P["placement"]]
    dau += [s["flag"] for s in P.get("sides", []) if s.get("flag")]
    for k, u in U.items():
        if first.get(k, 99) <= 1: dau += [x for x in (u.get("file"), u.get("image"), u.get("glb"), *(u.get("sails") or [])) if x]
    dau += [md["file"] for md in P.get("props", {}).get("models", [])] + ([P["script"]] if P.get("script") else [])
    for h in P.get("heroes", []):
        ks = [int(x) for x in (Q.get(h.get("placement"), {}) or {})]
        if ks and min(ks) <= 1: dau.append(h["model"])
    ds = sorted((KG / "engine").glob(f"{eng.group(1) if eng else 1}.*"), key=lambda p: [int(x) for x in p.name.split(".")])
    E = ds[-1] if ds else KG / "engine" / "1.0.0"                 # bộ máy mới nhất cùng số chính
    eng_files = [E / "sa-ban.js", E / "khung.js", E / "sa-ban.css", E / "vendor/three/three.module.min.js"] + list((E / "vendor/three/addons").rglob("*.js"))
    tong_eng = sum(gz(p) for p in eng_files if p.exists())
    tong_goi = sum(gz(D / f) for f in dict.fromkeys(dau) if (D / f).exists())
    tong = (tong_eng + tong_goi) / 1e6
    ns = (P.get("budget") or {}).get("firstLoadMB", 15)
    tat_ca = sum(gz(p) for p in D.rglob("*") if p.is_file() and p.suffix != ".mp3") / 1e6
    am = sum(p.stat().st_size for p in D.rglob("*.mp3")) / 1e6

    print(f"Gói {P.get('id')} {P.get('version')} · bộ máy {P.get('engine')}")
    print(f"  Tải lần đầu (gzip, không tính âm thanh): {tong:.1f} MB  (bộ máy {tong_eng/1e6:.1f} + gói {tong_goi/1e6:.1f}) · ngân sách {ns} MB")
    print(f"  Toàn gói (gzip, không tính âm thanh): {tat_ca:.1f} MB · âm thanh {am:.1f} MB")
    if tong > ns: loi.append(f"tải lần đầu {tong:.1f} MB vượt ngân sách {ns} MB")
    nhan_vat(D, loi, canh); nhip_buoc(D, loi, canh)
    for c in canh: print("  ⚠", c)
    for l in loi: print("  ✗", l)
    if not loi: print("  ✓ Gói hợp lệ")
    sys.exit(1 if loi else 0)

if __name__ == "__main__": main()
