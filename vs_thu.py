"""Học Lịch Sử V7.2 — gửi thư (SMTP) cho chức năng quên mật khẩu.

Cấu hình trong /www/hoclichsu-du-lieu/.env (máy chủ) rồi khởi động lại container:
  HLS_SMTP_HOST=smtp.gmail.com
  HLS_SMTP_PORT=465                 # 465 = SSL; 587 = STARTTLS
  HLS_SMTP_USER=truongthangadw@gmail.com
  HLS_SMTP_PASS=<mật khẩu ứng dụng 16 ký tự của Google, KHÔNG phải mật khẩu Gmail>
  HLS_SMTP_FROM=Học Lịch Sử <truongthangadw@gmail.com>   # tùy chọn
Chưa cấu hình: API quên mật khẩu báo "chưa bật gửi thư", giao diện ẩn liên kết "Quên mật khẩu?".
"""
from __future__ import annotations

import logging
import os
import smtplib
import ssl
from email.message import EmailMessage
from email.utils import formataddr, make_msgid

log = logging.getLogger("hls.thu")


def _cfg():
    return {
        "host": os.getenv("HLS_SMTP_HOST", "").strip(),
        "port": int(os.getenv("HLS_SMTP_PORT", "465") or 465),
        "user": os.getenv("HLS_SMTP_USER", "").strip(),
        "pass": os.getenv("HLS_SMTP_PASS", "").replace(" ", ""),
        "from": os.getenv("HLS_SMTP_FROM", "").strip(),
    }


def co_thu() -> bool:
    c = _cfg()
    return bool(c["host"] and c["user"] and c["pass"])


def gui_thu(den: str, tieu_de: str, van_ban: str, html: str | None = None) -> bool:
    """Gửi một thư; trả False (và ghi log) nếu lỗi — không làm hỏng yêu cầu của người dùng."""
    c = _cfg()
    if not co_thu():
        return False
    m = EmailMessage()
    m["Subject"] = tieu_de
    m["From"] = c["from"] or formataddr(("Học Lịch Sử", c["user"]))
    m["To"] = den
    m["Message-ID"] = make_msgid(domain=c["user"].split("@")[-1])
    m.set_content(van_ban)
    if html:
        m.add_alternative(html, subtype="html")
    try:
        ctx = ssl.create_default_context()
        if c["port"] == 465:
            with smtplib.SMTP_SSL(c["host"], c["port"], context=ctx, timeout=20) as s:
                s.login(c["user"], c["pass"])
                s.send_message(m)
        else:
            with smtplib.SMTP(c["host"], c["port"], timeout=20) as s:
                s.starttls(context=ctx)
                s.login(c["user"], c["pass"])
                s.send_message(m)
        return True
    except Exception as e:  # noqa: BLE001
        log.warning("Gửi thư tới %s lỗi: %s", den, e)
        return False
