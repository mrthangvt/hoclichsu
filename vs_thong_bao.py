"""Thông báo thành viên: đăng ký nhận tin có xác nhận, chiến dịch và hàng đợi bền.
Không tự gửi khi triển khai. Chỉ quản trị viên tạo/chốt lịch; gửi riêng từng địa chỉ.
"""
from __future__ import annotations

import hashlib
import html
import logging
import os
import secrets
import threading
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import HTMLResponse, JSONResponse
from pydantic import BaseModel, Field

import vs_thu
from vs_core import SITE_URL, RateLimiter, db, now
from vs_taikhoan import EMAIL_RE, can_vai_tro, ghi_nhat_ky, kiem_csrf

router = APIRouter()
LOG = logging.getLogger("hls.thong_bao")
API = "/api/v6/thu-thanh-vien"
QT = "/api/v6/quan-tri-thu"
PRIVATE = {"Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer"}
HOP_LE = """t.vai_tro='thanh-vien' AND t.trang_thai='hoat-dong'
AND p.trang_thai='dong-y' AND p.email=t.email COLLATE NOCASE"""
TITLE = "22/12 – Mở cửa Không gian lịch sử và Bảo tàng Quân sự 3D"
BODY = """Chào {ten},

Ngày 22/12 này, Học Lịch Sử dự kiến mở thêm Không gian lịch sử và Bảo tàng Quân sự 3D.

Thay vì chỉ đọc những mốc năm trong sách, bạn có thể khám phá các không gian được phục dựng, tìm hiểu địa danh, nhân vật và những hiện vật gắn với lịch sử Việt Nam. Các mô hình 3D có chú thích phân biệt với tư liệu lịch sử gốc.

Mời bạn trở lại Hoclichsu.com vào ngày 22/12 để trải nghiệm và góp ý cho những phiên bản tiếp theo.

Hẹn gặp bạn!
Đội ngũ Học Lịch Sử"""
TEST_LIMIT = RateLimiter(5, 3600)
OPT_LIMIT = RateLimiter(2, 3600)
STOP = threading.Event()
THREAD = None


def _enabled():
    try:
        return os.getenv("HLS_THONG_BAO_ENABLE", "0") == "1" and SITE_URL.startswith("https://") and vs_thu.co_thu()
    except (ValueError, TypeError):
        return False


def _limit():
    try:
        return max(1, min(5000, int(os.getenv("HLS_THONG_BAO_MAX_NGAY", "100"))))
    except ValueError:
        return 100


def _json(d):
    return JSONResponse(d, headers=PRIVATE)


def _bam(ma):
    return hashlib.sha256(ma.encode()).hexdigest()


def _moc(delta):
    return (datetime.now(timezone.utc) + delta).isoformat(timespec="seconds")


def init_thong_bao():
    with db() as con:
        con.executescript("""
        CREATE TABLE IF NOT EXISTS thu_tuy_chon(
            tai_khoan_id INTEGER PRIMARY KEY REFERENCES tai_khoan(id) ON DELETE CASCADE,
            email TEXT NOT NULL, trang_thai TEXT NOT NULL,
            ma_bam TEXT UNIQUE, het_han TEXT, sua_luc TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS thu_dot(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tieu_de TEXT NOT NULL, noi_dung TEXT NOT NULL,
            trang_thai TEXT NOT NULL DEFAULT 'nhap', gui_luc TEXT NOT NULL DEFAULT '',
            tao_boi INTEGER NOT NULL, tao_luc TEXT NOT NULL, sua_luc TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS thu_nguoi_nhan(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            dot_id INTEGER NOT NULL REFERENCES thu_dot(id) ON DELETE CASCADE,
            tai_khoan_id INTEGER NOT NULL REFERENCES tai_khoan(id) ON DELETE CASCADE,
            email TEXT NOT NULL, trang_thai TEXT NOT NULL DEFAULT 'cho',
            bat_dau TEXT, ket_thuc TEXT, huy_bam TEXT UNIQUE,
            UNIQUE(dot_id, tai_khoan_id), UNIQUE(dot_id, email COLLATE NOCASE)
        );
        CREATE INDEX IF NOT EXISTS thu_hang_doi ON thu_nguoi_nhan(trang_thai, dot_id);
        CREATE INDEX IF NOT EXISTS thu_luot_gui ON thu_nguoi_nhan(bat_dau);
        """)


def _trang(title, body):
    return HTMLResponse("""<!doctype html><html lang="vi"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>""" + html.escape(title) + """ · Học Lịch Sử</title>
<body style="font:16px/1.65 system-ui,sans-serif;color:#342b20;background:#f6f2e9;margin:0">
<main style="max-width:560px;padding:28px;margin:32px auto;background:white;border-radius:12px">
<h1 style="font-size:24px;color:#805622">""" + html.escape(title) + """</h1>""" + body + """
<p><a href="/">Về Học Lịch Sử</a></p></main></body></html>""", headers=PRIVATE)


@router.get(API + "/tuy-chon")
def tuy_chon(request: Request):
    tk = can_vai_tro(request)
    with db() as con:
        p = con.execute("SELECT trang_thai FROM thu_tuy_chon WHERE tai_khoan_id=? AND email=? COLLATE NOCASE",
                        (tk["id"], tk["email"])).fetchone()
    tt = {"dong-y": "Đang nhận thông báo", "cho-xac-nhan": "Chờ xác nhận qua email", "tu-choi": "Đã hủy nhận tin"}.get(p["trang_thai"] if p else "", "Chưa đăng ký nhận tin")
    return _trang("Thông báo qua email",
                  "<p>Email: " + html.escape(tk["email"]) + "</p><p>Trạng thái: <strong>" + tt +
                  """</strong></p><p>Tùy chọn tự nguyện nhận thông tin về bài viết, sa bàn, bảo tàng và các cập nhật của Học Lịch Sử. Không ảnh hưởng đến tài khoản hoặc tiến độ học tập.</p>
<button id="dang">Đăng ký nhận tin (xác nhận qua email)</button> <button id="huy">Hủy nhận tin</button>
<p id="kq" role="status"></p><script>
const buttons=[document.getElementById('dang'),document.getElementById('huy')];
async function gui(action){buttons.forEach(b=>b.disabled=true);const k=document.getElementById('kq');
try{const r=await fetch('/api/v6/thu-thanh-vien/'+action,{method:'POST',headers:{'X-HLS':'1'},credentials:'same-origin',cache:'no-store'});
const j=await r.json();k.textContent=r.ok?j.thong_bao:(typeof j.detail==='string'?j.detail:'Không thực hiện được.');}
catch(e){k.textContent='Lỗi kết nối.';}finally{buttons.forEach(b=>b.disabled=false);}}
buttons[0].onclick=()=>gui('dang-ky');buttons[1].onclick=()=>gui('huy-tai-khoan');
</script>""")


@router.post(API + "/dang-ky")
def dang_ky(request: Request):
    tk = can_vai_tro(request)
    if not _enabled():
        raise HTTPException(503, "Hệ thống thông báo chưa bật.")
    if not EMAIL_RE.fullmatch(tk["email"]):
        raise HTTPException(422, "Email tài khoản không hợp lệ.")
    if not OPT_LIMIT.hit(str(tk["id"])):
        raise HTTPException(429, "Vui lòng thử lại sau một giờ.")
    ma = secrets.token_urlsafe(32)
    with db() as con:
        con.execute("BEGIN IMMEDIATE")
        p = con.execute("SELECT * FROM thu_tuy_chon WHERE tai_khoan_id=?", (tk["id"],)).fetchone()
        if p and p["email"].lower() == tk["email"].lower() and p["trang_thai"] == "dong-y":
            return _json({"thong_bao": "Bạn đã đăng ký nhận thông báo."})
        con.execute("""INSERT INTO thu_tuy_chon(tai_khoan_id,email,trang_thai,ma_bam,het_han,sua_luc)
            VALUES(?,?,'cho-xac-nhan',?,?,?) ON CONFLICT(tai_khoan_id) DO UPDATE SET
            email=excluded.email,trang_thai='cho-xac-nhan',ma_bam=excluded.ma_bam,het_han=excluded.het_han,sua_luc=excluded.sua_luc""",
                    (tk["id"], tk["email"], _bam(ma), _moc(timedelta(hours=24)), now()))
    link = SITE_URL + API + "/xac-nhan#" + ma
    ok = vs_thu.gui_thu(tk["email"], "Xác nhận nhận tin Học Lịch Sử",
                       "Bạn vừa yêu cầu nhận thông báo Học Lịch Sử. Mở liên kết và xác nhận trong 24 giờ:\n" + link +
                       "\nNếu không yêu cầu, hãy bỏ qua thư này.")
    if not ok:
        raise HTTPException(503, "Chưa gửi được thư xác nhận. Vui lòng thử lại sau.")
    return _json({"thong_bao": "Đã gửi thư xác nhận; hãy mở email và bấm xác nhận trong 24 giờ."})


@router.post(API + "/huy-tai-khoan")
def huy_tai_khoan(request: Request):
    tk = can_vai_tro(request)
    with db() as con:
        con.execute("""INSERT INTO thu_tuy_chon(tai_khoan_id,email,trang_thai,sua_luc)
            VALUES(?,?,'tu-choi',?) ON CONFLICT(tai_khoan_id) DO UPDATE SET
            email=excluded.email,trang_thai='tu-choi',ma_bam=NULL,het_han=NULL,sua_luc=excluded.sua_luc""",
                    (tk["id"], tk["email"], now()))
    return _json({"thong_bao": "Đã hủy nhận thông báo."})


@router.get(API + "/xac-nhan")
@router.get(API + "/huy")
def trang_ma(request: Request):
    xac_nhan = request.url.path.endswith("/xac-nhan")
    action = "xac-nhan" if xac_nhan else "huy"
    title = "Xác nhận nhận tin" if xac_nhan else "Hủy nhận thông báo"
    # Token chỉ ở fragment; GET không thay đổi trạng thái (trình quét liên kết email).
    body = """<p>Nhấn nút để """ + ("đồng ý nhận thông báo." if xac_nhan else "ngừng nhận thông báo.") + """</p>
<button id="ok">""" + title + """</button><p id="kq" role="status"></p><script>
const ma=location.hash.slice(1);history.replaceState(null,'',location.pathname);
const b=document.getElementById('ok'),k=document.getElementById('kq');
if(!/^[A-Za-z0-9_-]{40,60}$/.test(ma)){b.disabled=true;k.textContent='Liên kết không hợp lệ.';}
b.onclick=async()=>{b.disabled=true;try{const r=await fetch('""" + API + "/" + action + """',{method:'POST',
headers:{'X-HLS':'1','Content-Type':'application/json'},body:JSON.stringify({ma}),cache:'no-store'});
const j=await r.json();k.textContent=r.ok?j.thong_bao:(typeof j.detail==='string'?j.detail:'Liên kết không hợp lệ.');
if(!r.ok)b.disabled=false;}catch(e){k.textContent='Lỗi kết nối.';b.disabled=false;}};
</script>"""
    return _trang(title, body)


class MaIn(BaseModel):
    ma: str = Field(min_length=40, max_length=60, pattern=r"^[A-Za-z0-9_-]+$")


@router.post(API + "/xac-nhan")
def xac_nhan(item: MaIn, request: Request):
    kiem_csrf(request)
    with db() as con:
        cur = con.execute("""UPDATE thu_tuy_chon SET trang_thai='dong-y',ma_bam=NULL,het_han=NULL,sua_luc=?
            WHERE ma_bam=? AND trang_thai='cho-xac-nhan' AND het_han>=?
            AND EXISTS(SELECT 1 FROM tai_khoan t WHERE t.id=thu_tuy_chon.tai_khoan_id
            AND t.email=thu_tuy_chon.email COLLATE NOCASE AND t.trang_thai='hoat-dong')""",
                          (now(), _bam(item.ma), now()))
        if cur.rowcount != 1:
            raise HTTPException(410, "Liên kết đã hết hạn hoặc đã dùng.")
    return _json({"thong_bao": "Đã xác nhận nhận thông báo. Bạn có thể hủy bất kỳ lúc nào."})


@router.post(API + "/huy")
def huy(item: MaIn, request: Request):
    kiem_csrf(request)
    with db() as con:
        r = con.execute("SELECT tai_khoan_id,email FROM thu_nguoi_nhan WHERE huy_bam=?", (_bam(item.ma),)).fetchone()
        if not r:
            raise HTTPException(410, "Liên kết không hợp lệ.")
        con.execute("""UPDATE thu_tuy_chon SET trang_thai='tu-choi',ma_bam=NULL,het_han=NULL,sua_luc=?
            WHERE tai_khoan_id=? AND email=? COLLATE NOCASE""", (now(), r["tai_khoan_id"], r["email"]))
    return _json({"thong_bao": "Đã hủy nhận thông báo. Tài khoản và tiến độ học vẫn giữ nguyên."})


def _audience(con):
    return con.execute("SELECT t.id,t.email FROM tai_khoan t JOIN thu_tuy_chon p ON p.tai_khoan_id=t.id WHERE " + HOP_LE + " ORDER BY t.id").fetchall()


def _render(tieu_de, noi_dung, ten, link_huy=None, test=False):
    text = noi_dung.replace("{ten}", ten or "bạn").strip()
    text += "\n\nKhông gian lịch sử: " + SITE_URL + "/khong-gian-lich-su/\nBảo tàng quân sự: " + SITE_URL + "/bao-tang-quan-su/"
    if link_huy:
        text += "\n\nBạn nhận thư này vì đã đăng ký nhận tin Học Lịch Sử. Hủy nhận tin: " + link_huy
    if test:
        text = "[THƯ THỬ – chỉ gửi tới quản trị viên]\n\n" + text
    e = html.escape
    paragraphs = "".join("<p style='margin:0 0 16px'>" + e(p).replace("\n", "<br>") + "</p>" for p in text.split("\n\n")[:-1 if link_huy else len(text.split("\n\n"))])
    # Nội dung HTML dùng escape; link CTA cố định, không chèn HTML do quản trị nhập.
    footer = ("<p style='font-size:12px;color:#776d60'>Bạn đã đăng ký nhận tin. <a href='" +
              e(link_huy, quote=True) + "'>Hủy nhận thông báo</a>.</p>") if link_huy else ""
    h = ("<div style='max-width:580px;margin:auto;font:16px/1.65 Arial,sans-serif;color:#342b20'>"
         "<p style='font-weight:bold;letter-spacing:2px;color:#805622'>HỌC LỊCH SỬ</p><h2>" + e(tieu_de) + "</h2>" +
         paragraphs + "<p><a style='display:inline-block;padding:12px 18px;background:#9b6c2c;color:#fff;border-radius:6px;text-decoration:none' href='" +
         e(SITE_URL + "/khong-gian-lich-su/", quote=True) + "'>Khám phá Không gian lịch sử</a></p><p><a href='" +
         e(SITE_URL + "/bao-tang-quan-su/", quote=True) + "'>Bảo tàng Quân sự 3D</a></p>" + footer + "</div>")
    return text, h


class DotIn(BaseModel):
    tieu_de: str = Field(min_length=3, max_length=180)
    noi_dung: str = Field(min_length=10, max_length=12000)


class LichIn(BaseModel):
    gui_luc: str = Field(max_length=40)
    so_nguoi: int = Field(ge=1, le=50000)
    xac_nhan: str = Field(max_length=20)


def _validate(item):
    if any(c in item.tieu_de for c in "\r\n\x00") or not item.tieu_de.strip() or not item.noi_dung.strip():
        raise HTTPException(422, "Tiêu đề hoặc nội dung không hợp lệ.")


def _dot(con, dot_id):
    r = con.execute("SELECT * FROM thu_dot WHERE id=?", (dot_id,)).fetchone()
    if not r:
        raise HTTPException(404, "Không có chiến dịch này.")
    return r


@router.get(QT)
def ds_dot(request: Request):
    can_vai_tro(request, "quan-tri")
    with db() as con:
        tong = con.execute("SELECT COUNT(*) FROM tai_khoan WHERE vai_tro='thanh-vien' AND trang_thai='hoat-dong'").fetchone()[0]
        ds = []
        for r in con.execute("SELECT * FROM thu_dot ORDER BY id DESC LIMIT 100").fetchall():
            d = dict(r)
            d["dem"] = {x["trang_thai"]: x["n"] for x in con.execute("SELECT trang_thai,COUNT(*) n FROM thu_nguoi_nhan WHERE dot_id=? GROUP BY trang_thai", (r["id"],))}
            ds.append(d)
        return _json({"bat": _enabled(), "gioi_han": _limit(), "thanh_vien": tong, "dong_y": len(_audience(con)),
                      "chien_dich": ds, "mau": {"tieu_de": TITLE, "noi_dung": BODY}})


@router.post(QT)
def tao_dot(item: DotIn, request: Request):
    tk = can_vai_tro(request, "quan-tri")
    _validate(item)
    with db() as con:
        cur = con.execute("INSERT INTO thu_dot(tieu_de,noi_dung,tao_boi,tao_luc,sua_luc) VALUES(?,?,?,?,?)",
                          (item.tieu_de.strip(), item.noi_dung.strip(), tk["id"], now(), now()))
        ghi_nhat_ky(con, tk, "thu-tao-nhap", str(cur.lastrowid), request)
        return _json({"id": cur.lastrowid})


@router.put(QT + "/{dot_id}")
def sua_dot(dot_id: int, item: DotIn, request: Request):
    tk = can_vai_tro(request, "quan-tri")
    _validate(item)
    with db() as con:
        cur = con.execute("UPDATE thu_dot SET tieu_de=?,noi_dung=?,sua_luc=? WHERE id=? AND trang_thai='nhap'",
                          (item.tieu_de.strip(), item.noi_dung.strip(), now(), dot_id))
        if cur.rowcount != 1:
            raise HTTPException(409, "Chỉ sửa chiến dịch còn ở bản nháp.")
        ghi_nhat_ky(con, tk, "thu-sua-nhap", str(dot_id), request)
    return _json({"ok": True})


@router.post(QT + "/xem-truoc")
def xem_truoc(item: DotIn, request: Request):
    tk = can_vai_tro(request, "quan-tri")
    _validate(item)
    _, h = _render(item.tieu_de, item.noi_dung, tk["ten"], SITE_URL + API + "/huy#xem-truoc")
    return _json({"html": h})


@router.post(QT + "/gui-thu")
def gui_thu(item: DotIn, request: Request):
    tk = can_vai_tro(request, "quan-tri")
    _validate(item)
    if not _enabled():
        raise HTTPException(503, "Chưa bật SMTP cho thông báo.")
    if not TEST_LIMIT.hit(str(tk["id"])):
        raise HTTPException(429, "Tối đa 5 thư thử mỗi giờ.")
    t, h = _render(item.tieu_de, item.noi_dung, tk["ten"], test=True)
    if not vs_thu.gui_thu(tk["email"], "[THỬ] " + item.tieu_de, t, h):
        raise HTTPException(502, "SMTP chưa chấp nhận thư thử.")
    with db() as con:
        ghi_nhat_ky(con, tk, "thu-gui-thu", "", request)
    return _json({"thong_bao": "SMTP đã chấp nhận thư thử tới email quản trị của bạn."})


@router.post(QT + "/{dot_id}/dat-lich")
def dat_lich(dot_id: int, item: LichIn, request: Request):
    tk = can_vai_tro(request, "quan-tri")
    if not _enabled():
        raise HTTPException(503, "Chưa bật hệ thống gửi thông báo.")
    if item.xac_nhan != "DAT LICH":
        raise HTTPException(422, "Cần xác nhận rõ trước khi đặt lịch.")
    try:
        dt = datetime.fromisoformat(item.gui_luc.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            raise ValueError()
        dt = dt.astimezone(timezone.utc)
        if dt < datetime.now(timezone.utc) + timedelta(minutes=1):
            raise ValueError()
        luc = dt.isoformat(timespec="seconds")
    except ValueError:
        raise HTTPException(422, "Chọn giờ tương lai ít nhất 1 phút, có múi giờ.")
    with db() as con:
        con.execute("BEGIN IMMEDIATE")
        r = _dot(con, dot_id)
        if r["trang_thai"] != "nhap":
            raise HTTPException(409, "Chiến dịch đã được chốt.")
        ds = _audience(con)
        if not ds or len(ds) != item.so_nguoi:
            raise HTTPException(409, "Số người đồng ý đã thay đổi hoặc chưa có người nhận. Tải lại để xác nhận.")
        if len(ds) > _limit():
            raise HTTPException(422, "Số người nhận vượt giới hạn một đợt 24 giờ. Kiểm tra hạn mức SMTP trước.")
        con.executemany("INSERT INTO thu_nguoi_nhan(dot_id,tai_khoan_id,email) VALUES(?,?,?)",
                        [(dot_id, t["id"], t["email"]) for t in ds])
        con.execute("UPDATE thu_dot SET trang_thai='da-len-lich',gui_luc=?,sua_luc=? WHERE id=?", (luc, now(), dot_id))
        ghi_nhat_ky(con, tk, "thu-dat-lich", f"#{dot_id}; {len(ds)} người; {luc}", request)
    return _json({"ok": True, "so_nguoi": len(ds), "gui_luc": luc})


@router.post(QT + "/{dot_id}/huy")
def huy_dot(dot_id: int, request: Request):
    tk = can_vai_tro(request, "quan-tri")
    with db() as con:
        con.execute("BEGIN IMMEDIATE")
        cur = con.execute("UPDATE thu_dot SET trang_thai='da-huy',sua_luc=? WHERE id=? AND trang_thai IN ('nhap','da-len-lich')", (now(), dot_id))
        if cur.rowcount != 1:
            raise HTTPException(409, "Chiến dịch không thể hủy.")
        con.execute("UPDATE thu_nguoi_nhan SET trang_thai='bo-qua',ket_thuc=? WHERE dot_id=? AND trang_thai='cho'", (now(), dot_id))
        ghi_nhat_ky(con, tk, "thu-huy", str(dot_id), request)
    return _json({"ok": True})


def _claim():
    """Giữ giao dịch ngắn; claim trước SMTP, không tự gửi lại khi kết quả không rõ."""
    with db() as con:
        con.execute("BEGIN IMMEDIATE")
        luc = now()
        con.execute("""UPDATE thu_nguoi_nhan SET trang_thai='khong-ro',ket_thuc=?
                    WHERE trang_thai='dang-gui' AND bat_dau<?""", (luc, _moc(-timedelta(minutes=10))))
        con.execute("""UPDATE thu_nguoi_nhan SET trang_thai='bo-qua',ket_thuc=? WHERE trang_thai='cho'
                    AND dot_id IN(SELECT id FROM thu_dot WHERE trang_thai='da-len-lich' AND gui_luc<?)""",
                    (luc, _moc(-timedelta(hours=24))))
        con.execute("""UPDATE thu_dot SET trang_thai='da-xong',sua_luc=? WHERE trang_thai='da-len-lich'
                    AND NOT EXISTS(SELECT 1 FROM thu_nguoi_nhan n WHERE n.dot_id=thu_dot.id AND n.trang_thai IN ('cho','dang-gui'))""", (luc,))
        if con.execute("SELECT COUNT(*) FROM thu_nguoi_nhan WHERE bat_dau>=?", (_moc(-timedelta(hours=24)),)).fetchone()[0] >= _limit():
            return None
        r = con.execute("""SELECT n.*,d.tieu_de,d.noi_dung,t.ten,
                    CASE WHEN """ + HOP_LE + """ AND n.email=t.email COLLATE NOCASE THEN 1 ELSE 0 END AS hop_le
                    FROM thu_nguoi_nhan n JOIN thu_dot d ON d.id=n.dot_id JOIN tai_khoan t ON t.id=n.tai_khoan_id
                    LEFT JOIN thu_tuy_chon p ON p.tai_khoan_id=t.id
                    WHERE n.trang_thai='cho' AND d.trang_thai='da-len-lich' AND d.gui_luc<=?
                    ORDER BY d.gui_luc,n.id LIMIT 1""", (luc,)).fetchone()
        if not r:
            return None
        if not r["hop_le"] or not EMAIL_RE.fullmatch(r["email"]):
            con.execute("UPDATE thu_nguoi_nhan SET trang_thai='bo-qua',ket_thuc=? WHERE id=?", (luc, r["id"]))
            return None
        ma = secrets.token_urlsafe(32)
        con.execute("UPDATE thu_nguoi_nhan SET trang_thai='dang-gui',bat_dau=?,huy_bam=? WHERE id=?",
                    (luc, _bam(ma), r["id"]))
        return dict(r), SITE_URL + API + "/huy#" + ma


def _send_one():
    task = _claim()
    if not task:
        return
    r, huy_link = task
    # Kiểm tra lại hủy nhận tin/campaign ngay trước khi gửi.
    with db() as con:
        ok = con.execute("""SELECT 1 FROM thu_nguoi_nhan n JOIN thu_dot d ON d.id=n.dot_id
                JOIN tai_khoan t ON t.id=n.tai_khoan_id JOIN thu_tuy_chon p ON p.tai_khoan_id=t.id
                WHERE n.id=? AND n.trang_thai='dang-gui' AND d.trang_thai='da-len-lich' AND n.email=t.email COLLATE NOCASE AND """ + HOP_LE, (r["id"],)).fetchone()
    status = "bo-qua"
    if ok:
        try:
            t, h = _render(r["tieu_de"], r["noi_dung"], r["ten"], huy_link)
            status = "da-gui" if vs_thu.gui_thu(r["email"], r["tieu_de"], t, h) else "khong-ro"
        except Exception:
            status = "khong-ro"
            LOG.exception("Lỗi gửi thông báo id=%s", r["id"])
    with db() as con:
        con.execute("UPDATE thu_nguoi_nhan SET trang_thai=?,ket_thuc=? WHERE id=? AND trang_thai='dang-gui'",
                    (status, now(), r["id"]))


def _loop():
    while not STOP.is_set():
        try:
            if _enabled():
                _send_one()
        except Exception:
            LOG.exception("Hàng đợi thư: lỗi một lượt xử lý")
        STOP.wait(5)


def start_worker():
    global THREAD
    if THREAD and THREAD.is_alive():
        return
    STOP.clear()
    THREAD = threading.Thread(target=_loop, name="hls-thong-bao", daemon=True)
    THREAD.start()


def stop_worker():
    STOP.set()
