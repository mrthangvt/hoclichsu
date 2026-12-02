"""Học Lịch Sử V7.0 — tiến độ học tập và EXP của thành viên (cấp bậc theo khoa cử xưa).

Mỗi việc học xong là một KHÓA, chỉ tính một lần:
  b:<đường dẫn bài>    đọc hết một hồ sơ nhân vật / sự kiện / triều đại / mốc Hồ Chí Minh / bài SGK
  s:<mã sa bàn>        xem hết (≥ 70 % thời lượng phim) một sa bàn 3D
  k:<mã khí tài>       xem thông tin một khí tài trong Bảo tàng quân sự
  c:<mã câu hỏi>       trả lời đúng một câu trong Bộ đề ôn Sử (lần đầu)
  t:<đường dẫn triều đại>  thưởng khi đã đọc hết hồ sơ triều đại và mọi nhân vật, sự kiện của triều đại — máy chủ tự cộng
EXP của từng khóa do MÁY CHỦ tính theo static/v70/bang-exp.json (tools/xuat_bang_exp.py), trình duyệt chỉ báo khóa.
Khách chưa đăng nhập lưu tiến độ trên máy (localStorage); khi đăng nhập/đăng ký, trình duyệt gửi gộp lên đây.
"""
from __future__ import annotations

import json
import re
import threading
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from vs_core import STATIC, db, now
from vs_taikhoan import can_vai_tro, tai_khoan_hien_tai

router = APIRouter()
BANG_TEP = STATIC / "v70" / "bang-exp.json"
TOI_DA_MOI_NGAY = 2000          # số khóa mới tối đa / tài khoản / ngày (chống gửi tự động)
TOI_DA_MOI_LAN = 1000           # số khóa tối đa trong một yêu cầu (gộp tiến độ khách)
# Bài mới thêm sau khi chạy xuat_bang_exp.py: vẫn nhận nếu đúng dạng đường dẫn của mục, EXP mặc định.
MAC_DINH = {"nhan-vat-lich-su/": 10, "su-kien/": 10, "chu-tich-ho-chi-minh/": 10,
            "sach-giao-khoa-lich-su/": 10, "dong-thoi-gian-su-viet/": 10}
DUONG_RE = re.compile(r"^[a-z0-9-]+/(?:[a-z0-9-]+/){1,2}$")
MA_RE = re.compile(r"^[a-z0-9-]{1,80}$")

_bang = {"mtime": None, "du_lieu": None}
_khoa_bang = threading.Lock()


def bang() -> dict:
    """Đọc bang-exp.json (đọc lại khi tệp đổi)."""
    try:
        mt = BANG_TEP.stat().st_mtime
    except OSError:
        return {"bai": {}, "trung": {}, "trieu_dai": {}, "sa_ban": {}, "khi_tai": {}, "cau_hoi": [], "cap": [], "quy_tac": {}}
    with _khoa_bang:
        if _bang["mtime"] != mt:
            d = json.loads(BANG_TEP.read_text(encoding="utf-8"))
            d["_cau"] = set(d.get("cau_hoi", []))
            # triều đại có chứa mỗi bài (để chỉ kiểm thưởng những triều đại liên quan)
            ngc = {}
            for td, ds in d.get("trieu_dai", {}).items():
                for x in ds + [td]:
                    ngc.setdefault(x, []).append(td)
            d["_thuoc"] = ngc
            _bang.update(mtime=mt, du_lieu=d)
        return _bang["du_lieu"]


def init_tien_do() -> None:
    with db() as con:
        con.executescript("""
        CREATE TABLE IF NOT EXISTS tien_do (
            tai_khoan_id INTEGER NOT NULL REFERENCES tai_khoan(id) ON DELETE CASCADE,
            khoa TEXT NOT NULL,
            exp INTEGER NOT NULL,
            luc TEXT NOT NULL,
            PRIMARY KEY (tai_khoan_id, khoa)
        );
        CREATE INDEX IF NOT EXISTS tien_do_luc ON tien_do(tai_khoan_id, luc);
        """)


def exp_cua(khoa: str, B: dict) -> tuple[str, int] | None:
    """Khóa hợp lệ → (khóa chuẩn, EXP); không hợp lệ → None."""
    if not isinstance(khoa, str) or len(khoa) > 200 or ":" not in khoa:
        return None
    loai, ma = khoa.split(":", 1)
    q = B.get("quy_tac", {})
    if loai == "b":
        ma = B.get("trung", {}).get(ma, ma)
        if ma in B.get("bai", {}):
            return "b:" + ma, int(B["bai"][ma])
        if DUONG_RE.match(ma):
            for dau, e in MAC_DINH.items():
                if ma.startswith(dau) and ma != dau:
                    return "b:" + ma, e
        return None
    if loai == "s" and ma in B.get("sa_ban", {}):
        return khoa, int(B["sa_ban"][ma].get("exp", q.get("sa_ban", 50)))
    if loai == "k" and MA_RE.match(ma) and ma in B.get("khi_tai", {}):
        return khoa, int(B["khi_tai"][ma].get("exp", q.get("khi_tai", 5)))
    if loai == "c" and ma in B.get("_cau", ()):
        return khoa, int(q.get("cau", 2))
    return None


def cap_cua(tong: int, B: dict) -> dict:
    ds = B.get("cap") or []
    i = 0
    for j, c in enumerate(ds):
        if tong >= c["exp"]:
            i = j
    hien = ds[i] if ds else {"ma": "", "ten": "", "exp": 0}
    tiep = ds[i + 1] if i + 1 < len(ds) else None
    return {"bac": i + 1, "ma": hien["ma"], "ten": hien["ten"], "exp": hien["exp"],
            "tiep": tiep and {"ma": tiep["ma"], "ten": tiep["ten"], "exp": tiep["exp"]}}


def _doc(con, tk_id: int) -> dict:
    return {r["khoa"]: r["exp"] for r in con.execute("SELECT khoa, exp FROM tien_do WHERE tai_khoan_id=?", (tk_id,))}


def _tra(ds: dict, B: dict, moi: dict | None = None) -> JSONResponse:
    tong = sum(ds.values())
    body = {"tong": tong, "cap": cap_cua(tong, B), "khoa": ds}
    if moi is not None:
        body["moi"] = moi
    return JSONResponse(body, headers={"Cache-Control": "no-store"})


@router.get("/api/v6/tien-do")
def xem_tien_do(request: Request):
    tk = tai_khoan_hien_tai(request)
    if not tk:
        return JSONResponse({"tai_khoan": None}, headers={"Cache-Control": "no-store"})
    with db() as con:
        ds = _doc(con, tk["id"])
    return _tra(ds, bang())


class GhiIn(BaseModel):
    khoa: list[str] = Field(max_length=TOI_DA_MOI_LAN)


@router.post("/api/v6/tien-do")
def ghi_tien_do(item: GhiIn, request: Request):
    tk = can_vai_tro(request)          # cần đăng nhập + chống CSRF (X-HLS)
    B = bang()
    hom_nay = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    moi = {}
    with db() as con:
        ds = _doc(con, tk["id"])
        da_hom_nay = con.execute("SELECT COUNT(*) FROM tien_do WHERE tai_khoan_id=? AND luc >= ?",
                                 (tk["id"], hom_nay)).fetchone()[0]
        con_lai = max(0, TOI_DA_MOI_NGAY - da_hom_nay)
        lien_quan = set()
        for k in item.khoa:
            r = exp_cua(k, B)
            if not r or r[0] in ds or r[0] in moi:
                continue
            if len(moi) >= con_lai:
                break
            moi[r[0]] = r[1]
            if r[0].startswith("b:"):
                lien_quan.update(B.get("_thuoc", {}).get(r[0][2:], ()))
        # Thưởng triều đại: đọc hết hồ sơ triều đại + mọi thành phần.
        da = set(ds) | set(moi)
        thuong = int(B.get("quy_tac", {}).get("thuong_trieu_dai", 50))
        for td in lien_quan:
            kt = "t:" + td
            if kt in da:
                continue
            if "b:" + td in da and all("b:" + x in da for x in B["trieu_dai"].get(td, ())):
                moi[kt] = thuong
        luc = now()
        con.executemany("INSERT OR IGNORE INTO tien_do (tai_khoan_id, khoa, exp, luc) VALUES (?,?,?,?)",
                        [(tk["id"], k, e, luc) for k, e in moi.items()])
        ds.update(moi)
    return _tra(ds, B, moi)


@router.get("/api/v6/tien-do/thong-ke")
def thong_ke(request: Request):
    """Cho trang quản trị: số thành viên đang học, phân bố cấp bậc, bài được đọc nhiều nhất."""
    can_vai_tro(request, "quan-tri", "bien-tap")
    B = bang()
    with db() as con:
        tong = con.execute("SELECT tai_khoan_id, SUM(exp) s, COUNT(*) n FROM tien_do GROUP BY tai_khoan_id").fetchall()
        doc = con.execute("SELECT khoa, COUNT(*) n FROM tien_do GROUP BY khoa ORDER BY n DESC LIMIT 30").fetchall()
    phan_bo = {}
    for r in tong:
        c = cap_cua(r["s"], B)["ten"]
        phan_bo[c] = phan_bo.get(c, 0) + 1
    return {"so_thanh_vien_hoc": len(tong), "phan_bo_cap": phan_bo,
            "doc_nhieu": [{"khoa": r["khoa"], "so_nguoi": r["n"]} for r in doc]}
