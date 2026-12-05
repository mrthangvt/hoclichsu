"""Học Lịch Sử V6.8 — đo lường truy cập (Google Analytics 4 + Google Tag Manager), cấu hình trong /admin.

- Mã đo lường GA4 (G-…) và mã vùng chứa GTM (GTM-…) nhập/đổi trong trang quản trị › Đo lường (chỉ vai trò Quản trị).
  Trang công khai đọc qua GET /api/v6/do-luong (không chứa gì bí mật); mã nhúng: static/khong-gian/chung/do-luong.js.
- Bảng số liệu trong quản trị: gọi Google Analytics Data API bằng tài khoản dịch vụ (service account) của Google Cloud.
  Khóa JSON của tài khoản dịch vụ lưu ở thư mục dữ liệu trên máy chủ (do_luong_khoa.json), KHÔNG trả về trình duyệt,
  không đưa lên repo. Cần thêm email tài khoản dịch vụ vào tài sản GA4 với quyền Người xem (Viewer).
"""
from __future__ import annotations

import json
import os
import re
import threading
import time
import urllib.error
import urllib.request

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from vs_core import read_json, tep_du_lieu, write_json
from vs_taikhoan import can_vai_tro

CAU_HINH = tep_du_lieu("do_luong.json")
KHOA = tep_du_lieu("do_luong_khoa.json")

# Mã anh Thắng gửi 01/12/2026 — dùng khi chưa lưu cấu hình trong quản trị.
MAC_DINH = {"bat": True, "ga4": "G-ZR9PJ58ZK5", "gtm": "GTM-TBDR4C2G", "property_id": ""}
GA4_RE = re.compile(r"^G-[A-Z0-9]{4,16}$")
GTM_RE = re.compile(r"^GTM-[A-Z0-9]{4,12}$")
PROP_RE = re.compile(r"^\d{5,15}$")
API = "https://analyticsdata.googleapis.com/v1beta/properties/{}:{}"

router = APIRouter()
_khoa_lock = threading.Lock()
_token: dict = {}
_cache: dict = {}


def cau_hinh() -> dict:
    c = read_json(CAU_HINH, None)
    if not isinstance(c, dict):
        return dict(MAC_DINH)
    return {**MAC_DINH, **{k: c[k] for k in MAC_DINH if k in c}}


def _khoa() -> dict | None:
    k = read_json(KHOA, None)
    return k if isinstance(k, dict) and k.get("client_email") and k.get("private_key") else None


# ---------------------------------------------------------------- công khai
@router.get("/api/v6/do-luong")
def do_luong_cong_khai():
    c = cau_hinh()
    ra = {"bat": bool(c["bat"]), "ga4": c["ga4"] if c["bat"] else "", "gtm": c["gtm"] if c["bat"] else ""}
    return JSONResponse(ra, headers={"Cache-Control": "public, max-age=300"})


# ---------------------------------------------------------------- quản trị: cấu hình
class CauHinhIn(BaseModel):
    bat: bool = True
    ga4: str = Field(default="", max_length=30)
    gtm: str = Field(default="", max_length=30)
    property_id: str = Field(default="", max_length=20)
    khoa_json: str | None = Field(default=None, max_length=20000)   # để trống = giữ khóa cũ; "xoa" = gỡ khóa


def _xem(c: dict) -> dict:
    k = _khoa()
    return {**c, "co_khoa": bool(k), "email_dich_vu": k["client_email"] if k else "", "project": k.get("project_id", "") if k else ""}


@router.get("/api/v6/do-luong/cai-dat")
def lay_cai_dat(request: Request):
    can_vai_tro(request, "quan-tri")
    return _xem(cau_hinh())


@router.put("/api/v6/do-luong/cai-dat")
def luu_cai_dat(item: CauHinhIn, request: Request):
    can_vai_tro(request, "quan-tri")
    ga4, gtm, prop = item.ga4.strip().upper(), item.gtm.strip().upper(), item.property_id.strip()
    if ga4 and not GA4_RE.match(ga4):
        raise HTTPException(422, "Mã đo lường GA4 phải có dạng G-XXXXXXXXXX.")
    if gtm and not GTM_RE.match(gtm):
        raise HTTPException(422, "Mã Google Tag Manager phải có dạng GTM-XXXXXXX.")
    if prop and not PROP_RE.match(prop):
        raise HTTPException(422, "Mã tài sản (Property ID) chỉ gồm chữ số, ví dụ 412345678 — không phải mã G-….")
    if item.khoa_json is not None and item.khoa_json.strip():
        t = item.khoa_json.strip()
        with _khoa_lock:
            if t == "xoa":
                write_json(KHOA, {})
            else:
                try:
                    k = json.loads(t)
                except ValueError:
                    raise HTTPException(422, "Khóa không phải JSON hợp lệ (tệp .json tải về từ Google Cloud).")
                if not isinstance(k, dict) or k.get("type") != "service_account" or not k.get("client_email") or "PRIVATE KEY" not in str(k.get("private_key", "")):
                    raise HTTPException(422, "Đây không phải khóa của tài khoản dịch vụ (cần \"type\": \"service_account\", client_email, private_key).")
                write_json(KHOA, {x: k.get(x) for x in ("type", "project_id", "private_key_id", "private_key", "client_email", "client_id", "token_uri")})
                try:
                    os.chmod(KHOA, 0o600)
                except OSError:
                    pass
            _token.clear()
    c = {"bat": bool(item.bat), "ga4": ga4, "gtm": gtm, "property_id": prop}
    write_json(CAU_HINH, c)
    _cache.clear()
    return _xem(c)


# ---------------------------------------------------------------- quản trị: số liệu (GA4 Data API)
def _access_token() -> str:
    k = _khoa()
    if not k:
        raise HTTPException(409, "Chưa có khóa tài khoản dịch vụ — nhập ở mục “Kết nối bảng số liệu”.")
    if _token.get("het", 0) > time.time() + 60 and _token.get("email") == k["client_email"]:
        return _token["tk"]
    try:
        from google.oauth2 import service_account
        from google.auth.transport.requests import Request as GReq
    except ImportError:
        raise HTTPException(500, "Máy chủ thiếu thư viện google-auth (pip install -r requirements.txt rồi dựng lại container).")
    try:
        cred = service_account.Credentials.from_service_account_info(k, scopes=["https://www.googleapis.com/auth/analytics.readonly"])
        cred.refresh(GReq())
    except Exception as e:  # khóa sai, đã thu hồi, đồng hồ máy chủ lệch…
        raise HTTPException(502, f"Google không chấp nhận khóa tài khoản dịch vụ: {str(e)[:200]}")
    _token.update(tk=cred.token, het=cred.expiry.timestamp() if cred.expiry else time.time() + 3000, email=k["client_email"])
    return cred.token


def _goi(prop: str, kieu: str, body: dict) -> dict:
    req = urllib.request.Request(API.format(prop, kieu), data=json.dumps(body).encode(), method="POST",
                                 headers={"Authorization": "Bearer " + _access_token(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        try:
            msg = json.loads(e.read()).get("error", {}).get("message", "")
        except Exception:
            msg = ""
        if e.code == 403:
            raise HTTPException(502, "Tài khoản dịch vụ chưa có quyền đọc tài sản GA4 này — vào GA4 › Quản trị › Quản lý quyền truy cập "
                                     "tài sản, thêm email tài khoản dịch vụ với vai trò Người xem. " + msg[:200])
        raise HTTPException(502, f"Google Analytics báo lỗi {e.code}: {msg[:300]}")
    except urllib.error.URLError as e:
        raise HTTPException(502, f"Không kết nối được Google Analytics: {e.reason}")


def _bang(res: dict) -> list[dict]:
    dims = [d["name"] for d in res.get("dimensionHeaders", [])]
    mets = [m["name"] for m in res.get("metricHeaders", [])]
    ra = []
    for row in res.get("rows", []) or []:
        o = {d: v.get("value", "") for d, v in zip(dims, row.get("dimensionValues", []))}
        for m, v in zip(mets, row.get("metricValues", [])):
            try:
                o[m] = float(v.get("value", 0))
            except ValueError:
                o[m] = 0
        ra.append(o)
    return ra


@router.get("/api/v6/do-luong/kiem-tra")
def kiem_tra_ket_noi(request: Request):
    """Kiểm tra cấu hình đã lưu bằng đúng một yêu cầu GA4 Data API, không đổi dữ liệu."""
    can_vai_tro(request, "quan-tri")
    prop = cau_hinh()["property_id"]
    if not prop or not PROP_RE.fullmatch(prop):
        raise HTTPException(409, "Chưa lưu mã tài sản GA4 hợp lệ.")
    if not _khoa():
        raise HTTPException(409, "Chưa có khóa tài khoản dịch vụ.")
    res = _goi(prop, "runReport", {
        "dateRanges": [{"startDate": "today", "endDate": "today"}],
        "metrics": [{"name": "activeUsers"}], "limit": 1,
    })
    rows = _bang(res)
    return {"ok": True, "property_id": prop, "active_users_today": int(rows[0].get("activeUsers", 0)) if rows else 0}


@router.get("/api/v6/do-luong/bao-cao")
def bao_cao(request: Request, ngay: int = 28):
    can_vai_tro(request, "quan-tri", "bien-tap")
    c = cau_hinh()
    if not c["property_id"]:
        raise HTTPException(409, "Chưa nhập mã tài sản GA4 (Property ID) ở mục “Kết nối bảng số liệu”.")
    if ngay not in (1, 7, 28, 90, 365):
        ngay = 28
    khoa_cache = (c["property_id"], ngay)
    if khoa_cache in _cache and _cache[khoa_cache][0] > time.time():
        return _cache[khoa_cache][1]
    prop = c["property_id"]
    khoang = [{"startDate": "today" if ngay == 1 else f"{ngay - 1}daysAgo", "endDate": "today"}]
    tong_m = ["activeUsers", "newUsers", "sessions", "screenPageViews", "averageSessionDuration", "engagementRate"]

    def bc(dim, mets, n=10, order=None):
        body = {"dateRanges": khoang, "metrics": [{"name": m} for m in mets], "limit": n}
        if dim:
            body["dimensions"] = [{"name": d} for d in (dim if isinstance(dim, list) else [dim])]
        body["orderBys"] = [order] if order else [{"metric": {"metricName": mets[0]}, "desc": True}]
        return _bang(_goi(prop, "runReport", body))

    ra = {
        "ngay": ngay,
        "tong": (bc(None, tong_m, 1, {"metric": {"metricName": "activeUsers"}, "desc": True}) or [{}])[0],
        "theo_ngay": bc("date", ["activeUsers", "screenPageViews"], 400, {"dimension": {"dimensionName": "date"}}),
        "trang": bc(["pagePath", "pageTitle"], ["screenPageViews", "activeUsers", "userEngagementDuration"], 25),
        "nguon": bc("sessionDefaultChannelGroup", ["sessions", "activeUsers"], 10),
        "noi_gioi_thieu": bc("sessionSource", ["sessions"], 10),
        "thiet_bi": bc("deviceCategory", ["activeUsers"], 5),
        "tinh_thanh": bc(["country", "region"], ["activeUsers"], 15),
        "su_kien": bc("eventName", ["eventCount"], 15),
    }
    try:
        rt = _goi(prop, "runRealtimeReport", {"metrics": [{"name": "activeUsers"}]})
        ra["dang_truy_cap"] = int(float(((rt.get("rows") or [{}])[0].get("metricValues") or [{"value": 0}])[0]["value"]))
    except HTTPException:
        ra["dang_truy_cap"] = None
    ra["luc"] = time.strftime("%Y-%m-%dT%H:%M:%S%z")
    _cache[khoa_cache] = (time.time() + 600, ra)   # 10 phút: Data API có hạn mức theo giờ
    return ra
