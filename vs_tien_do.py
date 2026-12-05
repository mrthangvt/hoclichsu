"""Học Lịch Sử V7.0 — tiến độ học tập và EXP của thành viên (cấp bậc theo khoa cử xưa).

Mỗi việc học xong là một KHÓA, chỉ tính một lần:
  b:<đường dẫn bài>    đọc hết một hồ sơ nhân vật / sự kiện / triều đại / mốc Hồ Chí Minh / bài SGK
  s:<mã sa bàn>        xem hết (≥ 70 % thời lượng phim) một sa bàn 3D
  k:<mã khí tài>       xem thông tin một khí tài trong Bảo tàng quân sự
  c:<mã câu hỏi>       trả lời đúng một câu trong Bộ đề ôn Sử (lần đầu)
  t:<đường dẫn triều đại>  thưởng khi đã đọc hết hồ sơ triều đại và mọi nhân vật, sự kiện của triều đại — máy chủ tự cộng
EXP của từng khóa do MÁY CHỦ tính theo static/v70/bang-exp.json (tools/xuat_bang_exp.py), trình duyệt chỉ báo khóa.
Khách chưa đăng nhập lưu tiến độ trên máy (localStorage); khi đăng nhập/đăng ký, trình duyệt gửi gộp lên đây.

V8.2 (03/12/2026):
  - Đổi bảng EXP (bang-exp.json mới) thì EXP đã lưu của mọi thành viên được TÍNH LẠI theo bảng mới (dong_bo_exp).
  - Chỉ nhận khóa có trong bảng EXP (bỏ EXP mặc định cho đường dẫn lạ — bảng xếp hạng công khai, không để tự chế khóa
    lấy điểm). Thêm bài mới → chạy lại tools/xuat_bang_exp.py.
  - Tối đa TOI_DA_EXP_MOI_NGAY EXP / tài khoản / ngày; phần vượt trả về "hoan" để trình duyệt gửi lại hôm sau.
  - Bảng xếp hạng top 50 (GET /api/v6/tien-do/xep-hang); thành viên tự đặt BIỆT DANH hiện trên bảng (không đặt: tên
    tài khoản) hoặc ẩn hẳn khỏi bảng (POST, bảng xep_hang_cai_dat).
"""
from __future__ import annotations

import json
import re
import threading
import unicodedata
import time
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from vs_core import STATIC, RateLimiter, db, now
from vs_taikhoan import can_vai_tro, tai_khoan_hien_tai

router = APIRouter()
BANG_TEP = STATIC / "v70" / "bang-exp.json"
TOI_DA_MOI_NGAY = 2000          # số khóa mới tối đa / tài khoản / ngày (chống gửi tự động)
TOI_DA_MOI_LAN = 1000           # số khóa tối đa trong một yêu cầu (gộp tiến độ khách)
TOI_DA_EXP_MOI_NGAY = 2000      # ~1/8 tổng EXP, cỡ 8 giờ đọc: người học chăm nhất cũng khó vượt; chặn đua top bằng gửi tự động
XEP_HANG_SO = 50                # số người trên bảng xếp hạng
XEP_HANG_GIU = 30               # giây giữ kết quả xếp hạng trong bộ nhớ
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
            try:
                dong_bo_exp(d)
            except Exception as e:      # bảng chưa tạo (lần chạy đầu) — init_tien_do gọi lại sau
                print("tien-do: chưa tính lại EXP:", e)
        return _bang["du_lieu"]


def gia_tri(khoa: str, B: dict) -> int | None:
    """EXP hiện hành của một khóa đã lưu theo bảng EXP đang dùng; None nếu bảng không còn khóa đó (giữ EXP cũ)."""
    if khoa.startswith("t:"):
        return int(B.get("quy_tac", {}).get("thuong_trieu_dai", 50)) if khoa[2:] in B.get("trieu_dai", {}) else None
    r = exp_cua(khoa, B)
    return r[1] if r and r[0] == khoa else None


def dong_bo_exp(B: dict) -> int:
    """Bảng EXP đổi → cập nhật EXP đã lưu (một lệnh UPDATE cho mỗi khóa khác giá trị). Trả về số khóa đã đổi."""
    doi = 0
    with db() as con:
        for r in con.execute("SELECT khoa, MIN(exp) a, MAX(exp) b FROM tien_do GROUP BY khoa").fetchall():
            g = gia_tri(r["khoa"], B)
            if g is not None and (r["a"] != g or r["b"] != g):
                con.execute("UPDATE tien_do SET exp=? WHERE khoa=?", (g, r["khoa"]))
                doi += 1
    if doi:
        _xh["luc"] = 0
    return doi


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
        CREATE TABLE IF NOT EXISTS xep_hang_cai_dat (
            tai_khoan_id INTEGER PRIMARY KEY REFERENCES tai_khoan(id) ON DELETE CASCADE,
            an INTEGER NOT NULL DEFAULT 0,
            biet_danh TEXT,
            luc TEXT NOT NULL
        );
        CREATE UNIQUE INDEX IF NOT EXISTS xep_hang_biet_danh ON xep_hang_cai_dat(biet_danh COLLATE NOCASE) WHERE biet_danh IS NOT NULL;
        """)
    _bang["mtime"] = None
    bang()                              # đọc bảng + tính lại EXP đã lưu nếu bảng đổi khi máy chủ tắt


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
        return None
    if loai == "s" and ma in B.get("sa_ban", {}):
        return khoa, int(B["sa_ban"][ma].get("exp", q.get("sa_ban", 50)))
    if loai == "k" and MA_RE.match(ma) and ma in B.get("khi_tai", {}):
        return khoa, int(B["khi_tai"][ma].get("exp", q.get("khi_tai", 5)))
    if loai == "c" and ma in B.get("_cau", ()):
        return khoa, int(q.get("cau", 2))
    if loai == "v":     # V8.7: đọc hết một Bài viết sử (bài CMS đang công khai, EXP theo độ dài — vs_baiviet.py)
        from vs_baiviet import bang_exp_bai_viet
        e = bang_exp_bai_viet().get(ma)
        return (khoa, int(e)) if e else None
    return None


def cap_cua(tong: int, B: dict) -> dict:
    ds = B.get("cap") or []
    i = 0
    for j, c in enumerate(ds):
        if tong >= c["exp"]:
            i = j
    hien = ds[i] if ds else {"ma": "", "ten": "", "exp": 0}
    tiep = ds[i + 1] if i + 1 < len(ds) else None
    return {"bac": i + 1, "ma": hien["ma"], "ten": hien["ten"], "exp": hien["exp"], "anh": hien.get("anh", ""),
            "tiep": tiep and {"ma": tiep["ma"], "ten": tiep["ten"], "exp": tiep["exp"]}}


def _doc(con, tk_id: int) -> dict:
    return {r["khoa"]: r["exp"] for r in con.execute("SELECT khoa, exp FROM tien_do WHERE tai_khoan_id=?", (tk_id,))}


def _tra(ds: dict, B: dict, moi: dict | None = None, hoan: list | None = None) -> JSONResponse:
    tong = sum(ds.values())
    body = {"tong": tong, "cap": cap_cua(tong, B), "khoa": ds}
    if moi is not None:
        body["moi"] = moi
    if hoan:
        body["hoan"] = hoan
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
        n_nay, exp_nay = con.execute("SELECT COUNT(*), COALESCE(SUM(exp), 0) FROM tien_do WHERE tai_khoan_id=? AND luc >= ?",
                                     (tk["id"], hom_nay)).fetchone()
        con_lai = max(0, TOI_DA_MOI_NGAY - n_nay)
        exp_con = max(0, TOI_DA_EXP_MOI_NGAY - exp_nay)
        lien_quan, hoan = set(), []
        for k in item.khoa:
            r = exp_cua(k, B)
            if not r or r[0] in ds or r[0] in moi:
                continue
            if len(moi) >= con_lai or r[1] > exp_con:
                hoan.append(r[0])       # quá mức trong ngày: trình duyệt giữ lại, gửi lại sau
                continue
            exp_con -= r[1]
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
    return _tra(ds, B, moi, hoan)


# ---------------------------------------------------------------- bảng xếp hạng
_xh = {"luc": 0.0, "ds": [], "vi_tri": {}}
_khoa_xh = threading.Lock()


def _xep_hang() -> dict:
    """Mọi thành viên đang học (đã sắp xếp), giữ XEP_HANG_GIU giây. Cùng EXP: ai đạt trước xếp trên.
    Chỉ tài khoản thành viên đang hoạt động, không ẩn tên; không tính tài khoản quản trị / biên tập (thử nghiệm)."""
    with _khoa_xh:
        if time.time() - _xh["luc"] < XEP_HANG_GIU:
            return _xh
        with db() as con:
            rows = con.execute("""
                SELECT t.id, COALESCE(c.biet_danh, t.ten) ten, c.biet_danh IS NOT NULL bd, SUM(d.exp) s, MAX(d.luc) l
                FROM tien_do d JOIN tai_khoan t ON t.id = d.tai_khoan_id
                LEFT JOIN xep_hang_cai_dat c ON c.tai_khoan_id = t.id
                WHERE t.trang_thai = 'hoat-dong' AND t.vai_tro = 'thanh-vien' AND COALESCE(c.an, 0) = 0
                GROUP BY t.id HAVING s > 0 ORDER BY s DESC, l ASC, t.id ASC""").fetchall()
        ds = [(r["id"], r["ten"] if r["bd"] else _ten_cong_khai(r["ten"]), r["s"]) for r in rows]
        _xh.update(luc=time.time(), ds=ds, vi_tri={r[0]: i + 1 for i, r in enumerate(ds)})
        return _xh


def _ten_cong_khai(ten: str) -> str:
    ten = " ".join(str(ten or "").split())
    if "@" in ten:                      # tên trông như email: chỉ để phần trước @, không lộ địa chỉ thư
        ten = ten.split("@", 1)[0]
    return (ten[:40] + "…") if len(ten) > 40 else (ten or "Thành viên")


@router.get("/api/v6/tien-do/xep-hang")
def xep_hang(request: Request):
    """Top 50 người học: hạng, tên hiển thị, cấp bậc, EXP. Kèm vị trí của chính mình nếu đã đăng nhập."""
    B = bang()
    xh = _xep_hang()
    top = [{"hang": i + 1, "ten": ten, "exp": s, "cap": cap_cua(s, B), "toi": False}
           for i, (_, ten, s) in enumerate(xh["ds"][:XEP_HANG_SO])]
    body = {"top": top, "so_nguoi": len(xh["ds"]), "toi": None}
    tk = tai_khoan_hien_tai(request)
    if tk:
        with db() as con:
            cd = con.execute("SELECT an, biet_danh FROM xep_hang_cai_dat WHERE tai_khoan_id=?", (tk["id"],)).fetchone()
            an, biet_danh = bool(cd and cd["an"]), (cd["biet_danh"] if cd else None)
            tong = con.execute("SELECT COALESCE(SUM(exp), 0) FROM tien_do WHERE tai_khoan_id=?", (tk["id"],)).fetchone()[0]
        hang = xh["vi_tri"].get(tk["id"])
        if not hang and not an and tong > 0 and tk["vai_tro"] == "thanh-vien":
            hang = 1 + sum(1 for _, _, s in xh["ds"] if s > tong)     # vừa có EXP, bảng giữ trong bộ nhớ chưa kịp làm mới
        if hang and hang <= XEP_HANG_SO:
            top[hang - 1]["toi"] = True
        body["toi"] = {"hang": hang, "exp": tong, "an": an, "tinh": tk["vai_tro"] == "thanh-vien",
                       "biet_danh": biet_danh, "ten": _ten_cong_khai(tk["ten"])}
    return JSONResponse(body, headers={"Cache-Control": "no-store"})


class CaiDatIn(BaseModel):
    an: bool | None = None
    biet_danh: str | None = Field(default=None, max_length=100)    # "" = bỏ biệt danh, dùng lại tên tài khoản


BIET_DANH_RE = re.compile(r"^[\w .'\-]{2,24}$")
# Từ thô tục / mạo danh hay gặp (so khớp trên chữ thường; viết tắt so theo từng từ). Quản trị khóa tài khoản nếu lọt.
TU_CAM = ("địt", "lồn", "cặc", "buồi", "đéo", "fuck", "shit", "porn")            # cấm cả khi nằm trong từ khác
TU_TAT_CAM = {"đụ", "đĩ", "đm", "đcm", "dm", "dmm", "dcm", "vcl", "vl", "clgt", "cl", "cc", "loz", "sex"}  # chỉ khi đứng riêng (“đụng”, “đĩa” vẫn được)
TEN_GIU = ("admin", "quản trị", "quan tri", "ban biên tập", "ban bien tap", "học lịch sử", "hoc lich su", "hoclichsu", "moderator")
doi_biet_danh = RateLimiter(5, 86400)          # 5 lần đổi / ngày / tài khoản


def kiem_biet_danh(s: str) -> str:
    s = unicodedata.normalize("NFC", " ".join(str(s).split()))
    if not BIET_DANH_RE.match(s) or not re.search(r"[^\W\d_]", s):      # phải có ít nhất một chữ cái
        raise HTTPException(400, "Biệt danh dài 2–24 ký tự, gồm chữ, số, khoảng trắng và . ' - _")
    thuong = s.lower()
    if any(x in thuong for x in TU_CAM) or set(re.split(r"[\s.'\-_]+", thuong)) & TU_TAT_CAM:
        raise HTTPException(400, "Biệt danh có từ không phù hợp. Bạn chọn biệt danh khác nhé.")
    if any(x in thuong for x in TEN_GIU):
        raise HTTPException(400, "Biệt danh này dành cho Ban biên tập. Bạn chọn biệt danh khác nhé.")
    if "@" in s or re.search(r"https?|www\.|\.(com|vn|net)\b", thuong):
        raise HTTPException(400, "Biệt danh không được chứa email hay địa chỉ trang web.")
    return s


@router.post("/api/v6/tien-do/xep-hang")
def cai_dat_xep_hang(item: CaiDatIn, request: Request):
    """Thành viên tự đặt biệt danh hiện trên bảng xếp hạng, hoặc ẩn / hiện tên mình."""
    tk = can_vai_tro(request)
    with db() as con:
        cd = con.execute("SELECT an, biet_danh FROM xep_hang_cai_dat WHERE tai_khoan_id=?", (tk["id"],)).fetchone()
        an = bool(cd and cd["an"]) if item.an is None else item.an
        biet_danh = cd["biet_danh"] if cd else None
        if item.biet_danh is not None:
            moi = kiem_biet_danh(item.biet_danh) if item.biet_danh.strip() else None
            if moi != biet_danh:
                if not doi_biet_danh.hit("bd:%d" % tk["id"]):
                    raise HTTPException(429, "Bạn đã đổi biệt danh nhiều lần hôm nay. Mai thử lại nhé.")
                if moi and con.execute("SELECT 1 FROM xep_hang_cai_dat WHERE biet_danh = ? COLLATE NOCASE AND tai_khoan_id != ?",
                                       (moi, tk["id"])).fetchone():
                    raise HTTPException(409, "Biệt danh này đã có người dùng. Bạn chọn biệt danh khác nhé.")
                biet_danh = moi
        con.execute("""INSERT INTO xep_hang_cai_dat (tai_khoan_id, an, biet_danh, luc) VALUES (?, ?, ?, ?)
                       ON CONFLICT(tai_khoan_id) DO UPDATE SET an=excluded.an, biet_danh=excluded.biet_danh, luc=excluded.luc""",
                    (tk["id"], int(an), biet_danh, now()))
    _xh["luc"] = 0
    return {"ok": True, "an": an, "biet_danh": biet_danh}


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
