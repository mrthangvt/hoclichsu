"""Học Lịch Sử V8.4 — Báo sai sót (biểu mẫu ở chân trang, static/v84.js) và trang quản trị › Báo sai sót.

Chủ dự án (03/12/2026): nút báo đặt ở chân trang, KHÔNG đặt trong sa bàn, để tránh bị báo rác. Các lớp chống rác:
  1. Ô bẫy (honeypot) `web` ẩn với người thật — bot điền vào → trả "đã nhận" nhưng không lưu.
  2. Thời gian điền tối thiểu 5 giây (đo trên trình duyệt) — nhanh hơn → cũng "đã nhận" mà không lưu.
  3. Giới hạn theo IP: 3 báo / 10 phút, 10 báo / ngày; cả trang tối đa 300 báo / ngày (chống đánh tràn).
  4. Nội dung 15–2000 ký tự, tối đa 3 liên kết, chặn trùng nội dung trong 24 giờ, chữ phải có tiếng Việt hoặc chữ cái thật.
  5. Không lưu IP thô — chỉ lưu mã băm (để chặn người phá, không định danh được người báo).
Báo mới: thư tóm tắt tới HLS_EMAIL_BAO (mặc định HLS_SMTP_USER) nếu máy chủ bật gửi thư, tối đa 1 thư / 10 phút.
"""
from __future__ import annotations

import hashlib
import hmac
import os
import re
import threading
import time
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

from vs_core import RateLimiter, client_ip, db, now
from vs_taikhoan import can_vai_tro

router = APIRouter()

han_10p = RateLimiter(3, 600)
han_ngay = RateLimiter(10, 86400)
han_toan_trang = RateLimiter(300, 86400)
_MUOI = (os.getenv("VIETSU_ADMIN_TOKEN") or "hls-bao-sai").encode()
LOAI = {"nien-dai": "Niên đại, ngày tháng", "ten-goi": "Tên người, địa danh", "dien-bien": "Diễn biến, số liệu",
        "vi-tri": "Vị trí trên bản đồ, sa bàn", "hinh-anh": "Trang phục, vũ khí, hình ảnh", "chinh-ta": "Chính tả, câu chữ",
        "khac": "Khác"}
TRANG_THAI = ("moi", "dang-xem", "da-sua", "khong-sua", "rac")
_thu = {"luc": 0.0}
_thu_lock = threading.Lock()


def init_bao_sai() -> None:
    with db() as con:
        con.executescript("""
        CREATE TABLE IF NOT EXISTS bao_sai_sot (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            luc TEXT NOT NULL,
            trang TEXT NOT NULL DEFAULT '',
            tieu_de_trang TEXT NOT NULL DEFAULT '',
            loai TEXT NOT NULL DEFAULT 'khac',
            noi_dung TEXT NOT NULL,
            nguon TEXT NOT NULL DEFAULT '',
            lien_he TEXT NOT NULL DEFAULT '',
            ip_bam TEXT NOT NULL DEFAULT '',
            bam_nd TEXT NOT NULL DEFAULT '',
            trang_thai TEXT NOT NULL DEFAULT 'moi',
            ghi_chu TEXT NOT NULL DEFAULT '',
            cap_nhat TEXT NOT NULL DEFAULT ''
        );
        CREATE INDEX IF NOT EXISTS bao_sai_tt ON bao_sai_sot(trang_thai, id);
        CREATE INDEX IF NOT EXISTS bao_sai_bam ON bao_sai_sot(bam_nd);
        """)


class BaoIn(BaseModel):
    trang: str = Field(default="", max_length=400)
    tieu_de_trang: str = Field(default="", max_length=200)
    loai: str = Field(default="khac", max_length=20)
    noi_dung: str = Field(default="", max_length=4000)
    nguon: str = Field(default="", max_length=1000)
    lien_he: str = Field(default="", max_length=200)
    web: str = Field(default="", max_length=200)      # ô bẫy
    giay: float = Field(default=0, ge=0, le=86400)    # số giây từ lúc mở biểu mẫu


def _sach(s: str, n: int) -> str:
    s = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", s or "")
    return re.sub(r"[ \t]+", " ", s).strip()[:n]


DA_NHAN = {"ok": True, "thong_bao": "Đã nhận góp ý. Cảm ơn bạn! Ban biên tập sẽ đối chiếu và sửa nếu đúng."}


@router.post("/api/v8/bao-sai-sot")
def gui_bao(body: BaoIn, request: Request):
    ip = client_ip(request)
    ip_bam = hmac.new(_MUOI, ip.encode(), hashlib.sha256).hexdigest()[:20]
    if body.web.strip() or body.giay < 5:
        return DA_NHAN                                   # bot: không cho biết đã bị chặn
    nd = _sach(body.noi_dung, 2000)
    if len(nd) < 15:
        raise HTTPException(400, "Mô tả chỗ sai ngắn quá — ghi rõ hơn giúp chúng tôi nhé (ít nhất 15 ký tự).")
    if len(re.findall(r"https?://", nd + " " + body.nguon)) > 3:
        raise HTTPException(400, "Góp ý có quá nhiều liên kết.")
    if not re.search(r"[A-Za-zÀ-ỹ]{2,}", nd):
        raise HTTPException(400, "Nội dung chưa đọc được.")
    trang = _sach(body.trang, 400)
    bam_nd = hashlib.sha256((trang + "|" + re.sub(r"\W+", "", nd.lower())).encode()).hexdigest()[:24]
    with db() as con:
        moc = (datetime.now(timezone.utc) - timedelta(days=1)).isoformat(timespec="seconds")
        trung = con.execute("SELECT 1 FROM bao_sai_sot WHERE bam_nd=? AND luc>=?", (bam_nd, moc)).fetchone()
        if trung:
            return DA_NHAN
        # đếm giới hạn sau khi nội dung đã hợp lệ (gõ thiếu rồi sửa không bị tính là một lần gửi)
        if not han_10p.hit(ip_bam) or not han_ngay.hit(ip_bam):
            raise HTTPException(429, "Bạn vừa gửi nhiều góp ý. Vui lòng thử lại sau ít phút.")
        if not han_toan_trang.hit("tat-ca"):
            raise HTTPException(429, "Hôm nay hộp góp ý đã nhận quá nhiều báo. Vui lòng gửi thư cho chúng tôi.")
        con.execute(
            "INSERT INTO bao_sai_sot(luc,trang,tieu_de_trang,loai,noi_dung,nguon,lien_he,ip_bam,bam_nd,trang_thai,cap_nhat) "
            "VALUES(?,?,?,?,?,?,?,?,?,'moi',?)",
            (now(), trang, _sach(body.tieu_de_trang, 200), body.loai if body.loai in LOAI else "khac", nd,
             _sach(body.nguon, 1000), _sach(body.lien_he, 200), ip_bam, bam_nd, now()))
    _bao_thu(trang, nd)
    return DA_NHAN


def _bao_thu(trang: str, nd: str) -> None:
    """Thư báo cho Ban biên tập, tối đa 1 thư / 10 phút (chạy nền, không làm chậm người gửi)."""
    try:
        import vs_thu
    except Exception:
        return
    if not vs_thu.co_thu():
        return
    with _thu_lock:
        if time.time() - _thu["luc"] < 600:
            return
        _thu["luc"] = time.time()
    den = os.getenv("HLS_EMAIL_BAO") or os.getenv("HLS_SMTP_USER", "")
    if not den:
        return
    threading.Thread(target=vs_thu.gui_thu, daemon=True, args=(
        den, "[Học Lịch Sử] Có góp ý báo sai sót mới",
        f"Trang: {trang or '(không rõ)'}\n\n{nd[:800]}\n\nXem và xử lý: /quan-tri/#bao-sai-sot "
        "(thư gửi tối đa 10 phút một lần; các báo khác cùng lúc nằm trong trang quản trị).")).start()


# ---------------------------------------------------------------- quản trị
@router.get("/api/v8/bao-sai-sot")
def ds_bao(request: Request, trang_thai: str = "", trang: int = 1):
    can_vai_tro(request, "quan-tri", "bien-tap")
    trang = max(1, trang)
    dk, ts = "", []
    if trang_thai in TRANG_THAI:
        dk, ts = "WHERE trang_thai=?", [trang_thai]
    with db() as con:
        dem = {r["trang_thai"]: r["n"] for r in con.execute("SELECT trang_thai, COUNT(*) n FROM bao_sai_sot GROUP BY trang_thai")}
        rows = con.execute(f"SELECT id,luc,trang,tieu_de_trang,loai,noi_dung,nguon,lien_he,trang_thai,ghi_chu,cap_nhat "
                           f"FROM bao_sai_sot {dk} ORDER BY id DESC LIMIT 50 OFFSET ?", (*ts, (trang - 1) * 50)).fetchall()
    return {"dem": dem, "loai": LOAI, "ds": [dict(r) for r in rows]}


class SuaIn(BaseModel):
    trang_thai: str = Field(default="", max_length=20)
    ghi_chu: str | None = Field(default=None, max_length=2000)


@router.patch("/api/v8/bao-sai-sot/{ma}")
def sua_bao(ma: int, body: SuaIn, request: Request):
    can_vai_tro(request, "quan-tri", "bien-tap")
    if body.trang_thai and body.trang_thai not in TRANG_THAI:
        raise HTTPException(400, "Trạng thái không hợp lệ.")
    with db() as con:
        r = con.execute("SELECT id FROM bao_sai_sot WHERE id=?", (ma,)).fetchone()
        if not r:
            raise HTTPException(404, "Không có góp ý này.")
        if body.trang_thai:
            con.execute("UPDATE bao_sai_sot SET trang_thai=?, cap_nhat=? WHERE id=?", (body.trang_thai, now(), ma))
        if body.ghi_chu is not None:
            con.execute("UPDATE bao_sai_sot SET ghi_chu=?, cap_nhat=? WHERE id=?", (_sach(body.ghi_chu, 2000), now(), ma))
    return {"ok": True}


@router.delete("/api/v8/bao-sai-sot/{ma}")
def xoa_bao(ma: int, request: Request):
    can_vai_tro(request, "quan-tri")
    with db() as con:
        con.execute("DELETE FROM bao_sai_sot WHERE id=?", (ma,))
    return {"ok": True}
