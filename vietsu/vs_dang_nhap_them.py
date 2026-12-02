"""Học Lịch Sử V7.2 — quên mật khẩu (thư đặt lại) và đăng nhập bằng Google.

QUÊN MẬT KHẨU (cần cấu hình gửi thư, xem vs_thu.py)
  POST /api/v6/quen-mat-khau {email}          → gửi thư có liên kết  <SITE_URL>/#dat-lai=<mã>  (hiệu lực 60 phút, dùng 1 lần).
       Trả cùng một câu dù email có tài khoản hay không (không lộ ai đã đăng ký).
  POST /api/v6/dat-lai-mat-khau {ma, mat_khau} → đổi mật khẩu, đăng xuất mọi thiết bị, đăng nhập luôn.
  Mã nằm sau dấu # nên không vào nhật ký máy chủ, Cloudflare hay Google Analytics.

ĐĂNG NHẬP BẰNG GOOGLE (OAuth 2.0 / OpenID Connect, luồng mã ủy quyền)
  Cấu hình trong /www/hoclichsu-du-lieu/.env:  HLS_GOOGLE_CLIENT_ID=…  HLS_GOOGLE_CLIENT_SECRET=…
  (Google Cloud Console → APIs & Services → Credentials → OAuth client ID loại "Web application";
   Authorized JavaScript origins: https://hoclichsu.com ; Authorized redirect URIs: https://hoclichsu.com/api/v6/google/ve)
  GET /api/v6/google?ve=/duong-dan/   → chuyển sang trang chọn tài khoản Google (state chống giả mạo trong cookie 10 phút).
  GET /api/v6/google/ve?code&state     → đổi mã lấy id_token trực tiếp từ Google (TLS), kiểm aud/iss/exp/email_verified,
       tìm tài khoản theo email (chưa có → tạo Thành viên), tạo phiên, quay lại trang cũ.
  Lần đầu đăng nhập Google với email đã đăng ký bằng mật khẩu: gộp vào tài khoản đó (Google đã xác minh chủ email).

GET /api/v6/tk-cau-hinh → {google: bool, quen_mat_khau: bool} — giao diện chỉ hiện nút khi máy chủ đã cấu hình.
"""
from __future__ import annotations

import base64
import hashlib
import json
import os
import re
import secrets
import time
from datetime import datetime, timedelta, timezone
from urllib.parse import urlencode

import requests
from fastapi import APIRouter, BackgroundTasks, HTTPException, Request
from fastapi.responses import JSONResponse, RedirectResponse
from pydantic import BaseModel, Field

import vs_thu
from vs_core import SITE_URL, RateLimiter, client_ip, db, now
from vs_taikhoan import (EMAIL_RE, SECURE, _dat_cookie, bam_mat_khau, dang_ky_limiter, ghi_nhat_ky, kiem_csrf,
                         kiem_mat_khau, tao_phien)

router = APIRouter()
HIEU_LUC_PHUT = 60
quen_ip = RateLimiter(5, 3600)        # 5 yêu cầu / giờ / IP
quen_email = RateLimiter(3, 3600)     # 3 thư / giờ / email
dat_lai_ip = RateLimiter(10, 900)     # 10 lần thử mã / 15 phút / IP
google_ip = RateLimiter(30, 900)
G_ID = os.getenv("HLS_GOOGLE_CLIENT_ID", "").strip()
G_SECRET = os.getenv("HLS_GOOGLE_CLIENT_SECRET", "").strip()
G_REDIRECT = SITE_URL + "/api/v6/google/ve"
COOKIE_STATE = "hls_gg"


def init_dang_nhap_them() -> None:
    with db() as con:
        con.executescript("""
        CREATE TABLE IF NOT EXISTS dat_lai_mk (
            ma_bam TEXT PRIMARY KEY,
            tai_khoan_id INTEGER NOT NULL REFERENCES tai_khoan(id) ON DELETE CASCADE,
            tao_luc TEXT NOT NULL,
            het_han TEXT NOT NULL,
            da_dung INTEGER NOT NULL DEFAULT 0,
            ip TEXT
        );
        CREATE TABLE IF NOT EXISTS tai_khoan_google (
            sub TEXT PRIMARY KEY,
            tai_khoan_id INTEGER NOT NULL REFERENCES tai_khoan(id) ON DELETE CASCADE,
            tao_luc TEXT NOT NULL
        );
        """)


def _bam(t: str) -> str:
    return hashlib.sha256(t.encode()).hexdigest()


@router.get("/api/v6/tk-cau-hinh")
def cau_hinh():
    return JSONResponse({"google": bool(G_ID and G_SECRET), "quen_mat_khau": vs_thu.co_thu()},
                        headers={"Cache-Control": "no-store"})


# ------------------------------------------------------------------ quên mật khẩu
class QuenIn(BaseModel):
    email: str = Field(max_length=254)


THU_VAN_BAN = """Chào {ten},

Có người (có thể là bạn) vừa yêu cầu đặt lại mật khẩu tài khoản Học Lịch Sử của email này.
Mở liên kết dưới đây để đặt mật khẩu mới (hiệu lực {phut} phút, dùng một lần):

{link}

Nếu bạn không yêu cầu, hãy bỏ qua thư này — mật khẩu hiện tại vẫn giữ nguyên.

Học Lịch Sử · hoclichsu.com
"""
THU_HTML = """<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;color:#2b241c;line-height:1.55">
<h2 style="color:#8a5a12;margin:0 0 12px">Học Lịch Sử</h2>
<p>Chào {ten},</p>
<p>Có người (có thể là bạn) vừa yêu cầu đặt lại mật khẩu tài khoản Học Lịch Sử của email này.</p>
<p style="margin:22px 0"><a href="{link}" style="background:#c99a4a;color:#1b1408;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold">Đặt mật khẩu mới</a></p>
<p style="font-size:13px;color:#6b5d4b">Liên kết có hiệu lực {phut} phút và chỉ dùng được một lần. Nếu bạn không yêu cầu, hãy bỏ qua thư này — mật khẩu hiện tại vẫn giữ nguyên.</p>
<p style="font-size:12px;color:#8b7d6b;word-break:break-all">{link}</p>
</div>"""


@router.post("/api/v6/quen-mat-khau")
def quen_mat_khau(item: QuenIn, request: Request, nen: BackgroundTasks):
    kiem_csrf(request)
    if not vs_thu.co_thu():
        raise HTTPException(503, "Chức năng gửi thư đặt lại mật khẩu chưa bật. Liên hệ truongthangadw@gmail.com để được hỗ trợ.")
    ip = client_ip(request)
    email = item.email.strip().lower()
    if not EMAIL_RE.match(email):
        raise HTTPException(422, "Email không hợp lệ.")
    if not quen_ip.hit("q:" + ip):
        raise HTTPException(429, "Yêu cầu quá nhiều lần. Thử lại sau một giờ.")
    tra = {"ok": True, "thong_bao": "Nếu email này đã đăng ký, thư hướng dẫn đặt lại mật khẩu sẽ đến trong vài phút. Nhớ xem cả mục Thư rác / Quảng cáo."}
    if not quen_email.hit("e:" + email):
        return tra
    with db() as con:
        r = con.execute("SELECT id, ten, trang_thai FROM tai_khoan WHERE email=?", (email,)).fetchone()
        if not r or r["trang_thai"] != "hoat-dong":
            return tra
        ma = secrets.token_urlsafe(32)
        het = (datetime.now(timezone.utc) + timedelta(minutes=HIEU_LUC_PHUT)).isoformat()
        con.execute("DELETE FROM dat_lai_mk WHERE tai_khoan_id=? OR het_han < ?", (r["id"], datetime.now(timezone.utc).isoformat()))
        con.execute("INSERT INTO dat_lai_mk (ma_bam, tai_khoan_id, tao_luc, het_han, ip) VALUES (?,?,?,?,?)",
                    (_bam(ma), r["id"], now(), het, ip))
        ghi_nhat_ky(con, {"id": r["id"], "ten": r["ten"]}, "quen-mat-khau", email, request)
    link = SITE_URL + "/#dat-lai=" + ma
    ten = r["ten"]
    nen.add_task(vs_thu.gui_thu, email, "Đặt lại mật khẩu Học Lịch Sử",
                 THU_VAN_BAN.format(ten=ten, link=link, phut=HIEU_LUC_PHUT),
                 THU_HTML.format(ten=_esc(ten), link=link, phut=HIEU_LUC_PHUT))
    return tra


def _esc(s: str) -> str:
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


class DatLaiIn(BaseModel):
    ma: str = Field(min_length=20, max_length=100)
    mat_khau: str = Field(max_length=200)


@router.post("/api/v6/dat-lai-mat-khau")
def dat_lai_mat_khau(item: DatLaiIn, request: Request):
    kiem_csrf(request)
    if not dat_lai_ip.hit("d:" + client_ip(request)):
        raise HTTPException(429, "Thử quá nhiều lần. Đợi 15 phút rồi thử lại.")
    kiem_mat_khau(item.mat_khau)
    with db() as con:
        r = con.execute("""SELECT d.tai_khoan_id, d.het_han, d.da_dung, t.email, t.ten, t.vai_tro, t.trang_thai
                           FROM dat_lai_mk d JOIN tai_khoan t ON t.id=d.tai_khoan_id WHERE d.ma_bam=?""",
                        (_bam(item.ma),)).fetchone()
        if not r or r["da_dung"] or r["het_han"] < datetime.now(timezone.utc).isoformat():
            raise HTTPException(410, "Liên kết đặt lại mật khẩu đã hết hạn hoặc đã dùng. Hãy yêu cầu thư mới.")
        if r["trang_thai"] != "hoat-dong":
            raise HTTPException(403, "Tài khoản đang bị khóa.")
        tk = {"id": r["tai_khoan_id"], "email": r["email"], "ten": r["ten"], "vai_tro": r["vai_tro"]}
        con.execute("UPDATE tai_khoan SET mat_khau=? WHERE id=?", (bam_mat_khau(item.mat_khau), tk["id"]))
        con.execute("UPDATE dat_lai_mk SET da_dung=1 WHERE tai_khoan_id=?", (tk["id"],))
        con.execute("DELETE FROM phien WHERE tai_khoan_id=?", (tk["id"],))   # đăng xuất mọi thiết bị
        token = tao_phien(con, tk, request)
        ghi_nhat_ky(con, tk, "dat-lai-mat-khau", "", request)
    resp = JSONResponse({"tai_khoan": tk})
    _dat_cookie(resp, token, tk)
    return resp


# ------------------------------------------------------------------ Google
def _ve_an_toan(ve: str | None) -> str:
    """Chỉ quay lại đường dẫn trong trang (chống chuyển hướng mở)."""
    ve = ve or "/"
    if not ve.startswith("/") or ve.startswith("//") or "\\" in ve or len(ve) > 300 or ve.startswith("/api/"):
        return "/"
    return ve


@router.get("/api/v6/google")
def google_bat_dau(request: Request, ve: str = "/"):
    if not (G_ID and G_SECRET):
        raise HTTPException(404, "Đăng nhập Google chưa bật.")
    if not google_ip.hit("g:" + client_ip(request)):
        raise HTTPException(429, "Thử lại sau ít phút.")
    state = secrets.token_urlsafe(24)
    nonce = secrets.token_urlsafe(16)
    q = urlencode({"client_id": G_ID, "redirect_uri": G_REDIRECT, "response_type": "code", "scope": "openid email profile",
                   "state": state, "nonce": nonce, "prompt": "select_account", "access_type": "online"})
    resp = RedirectResponse("https://accounts.google.com/o/oauth2/v2/auth?" + q, status_code=302)
    gia_tri = base64.urlsafe_b64encode(json.dumps({"s": state, "n": nonce, "v": _ve_an_toan(ve)}).encode()).decode()
    resp.set_cookie(COOKIE_STATE, gia_tri, max_age=600, httponly=True, secure=SECURE, samesite="lax", path="/api/v6/google")
    return resp


def _loi(ve: str, ma: str) -> RedirectResponse:
    resp = RedirectResponse(SITE_URL + ve + "#dang-nhap-loi=" + ma, status_code=302)
    resp.delete_cookie(COOKIE_STATE, path="/api/v6/google")
    return resp


def _giai_jwt(t: str) -> dict:
    phan = t.split(".")
    if len(phan) != 3:
        raise ValueError("id_token sai dạng")
    p = phan[1] + "=" * (-len(phan[1]) % 4)
    return json.loads(base64.urlsafe_b64decode(p))


@router.get("/api/v6/google/ve")
def google_ve(request: Request, code: str = "", state: str = "", error: str = ""):
    if not (G_ID and G_SECRET):
        raise HTTPException(404, "Đăng nhập Google chưa bật.")
    try:
        ck = json.loads(base64.urlsafe_b64decode(request.cookies.get(COOKIE_STATE, "") or "e30="))
    except Exception:  # noqa: BLE001
        ck = {}
    ve = _ve_an_toan(ck.get("v"))
    if error:
        return _loi(ve, "huy" if error == "access_denied" else "google")
    if not code or not state or not ck.get("s") or not secrets.compare_digest(state, ck["s"]):
        return _loi(ve, "phien")
    try:
        r = requests.post("https://oauth2.googleapis.com/token", timeout=15, data={
            "code": code, "client_id": G_ID, "client_secret": G_SECRET, "redirect_uri": G_REDIRECT,
            "grant_type": "authorization_code"})
        r.raise_for_status()
        # id_token nhận trực tiếp từ Google qua TLS (không qua trình duyệt) → theo OIDC Core 3.1.3.7 có thể dùng
        # mà không cần kiểm chữ ký; vẫn kiểm người nhận, nơi cấp, hạn dùng, nonce.
        tt = _giai_jwt(r.json()["id_token"])
    except Exception:  # noqa: BLE001
        return _loi(ve, "google")
    if (tt.get("aud") != G_ID or tt.get("iss") not in ("https://accounts.google.com", "accounts.google.com")
            or int(tt.get("exp", 0)) < time.time() or tt.get("nonce") != ck.get("n")):
        return _loi(ve, "google")
    email = (tt.get("email") or "").strip().lower()
    if not email or not tt.get("email_verified") or not EMAIL_RE.match(email):
        return _loi(ve, "email")
    sub = str(tt.get("sub") or "")
    ten = re.sub(r"[<>]", "", re.sub(r"\s+", " ", tt.get("name") or email.split("@")[0])).strip()[:80] or "Thành viên"
    with db() as con:
        row = con.execute("SELECT t.* FROM tai_khoan_google g JOIN tai_khoan t ON t.id=g.tai_khoan_id WHERE g.sub=?", (sub,)).fetchone()
        if not row:
            row = con.execute("SELECT * FROM tai_khoan WHERE email=?", (email,)).fetchone()
        moi = False
        if not row:
            if not dang_ky_limiter.hit("dk:" + client_ip(request)):
                return _loi(ve, "nhieu")
            cur = con.execute("INSERT INTO tai_khoan (email, ten, mat_khau, vai_tro, tao_luc) VALUES (?,?,?,?,?)",
                              (email, ten, bam_mat_khau(secrets.token_urlsafe(24)), "thanh-vien", now()))
            row = con.execute("SELECT * FROM tai_khoan WHERE id=?", (cur.lastrowid,)).fetchone()
            moi = True
        if row["trang_thai"] != "hoat-dong":
            return _loi(ve, "khoa")
        con.execute("INSERT OR IGNORE INTO tai_khoan_google (sub, tai_khoan_id, tao_luc) VALUES (?,?,?)", (sub, row["id"], now()))
        tk = {k: row[k] for k in ("id", "email", "ten", "vai_tro")}
        token = tao_phien(con, tk, request)
        ghi_nhat_ky(con, tk, "dang-ky-google" if moi else "dang-nhap-google", email, request)
    resp = RedirectResponse(SITE_URL + ve + ("#chao-moi" if moi else "#chao"), status_code=302)
    resp.delete_cookie(COOKIE_STATE, path="/api/v6/google")
    _dat_cookie(resp, token, tk)
    return resp
