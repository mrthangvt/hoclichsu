"""Kiểm thử hàng đợi trên SQLite tạm; không kết nối SMTP.
Chạy: cd vietsu && python -m unittest discover -s tests -p test_thong_bao.py
"""
import sqlite3
import tempfile
import unittest
from contextlib import contextmanager
from pathlib import Path
from unittest.mock import patch
import vs_thong_bao as m

class TestThu(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        path = Path(self.tmp.name) / "test.sqlite3"
        @contextmanager
        def db():
            con = sqlite3.connect(path)
            con.row_factory = sqlite3.Row
            try:
                yield con
                con.commit()
            except Exception:
                con.rollback()
                raise
            finally:
                con.close()
        self.db = db
        p = patch.object(m, "db", db)
        p.start()
        self.addCleanup(p.stop)
        with db() as con:
            con.execute("CREATE TABLE tai_khoan(id INTEGER PRIMARY KEY,email TEXT,ten TEXT,vai_tro TEXT,trang_thai TEXT)")
            con.executemany("INSERT INTO tai_khoan VALUES(?,?,?,?,?)", [
                (1,"a@example.invalid","A","thanh-vien","hoat-dong"),
                (2,"b@example.invalid","B","thanh-vien","hoat-dong"),
                (3,"c@example.invalid","C","thanh-vien","khoa"),
                (4,"d@example.invalid","D","quan-tri","hoat-dong")])
        m.init_thong_bao()
        with db() as con:
            con.executemany("INSERT INTO thu_tuy_chon(tai_khoan_id,email,trang_thai,sua_luc) VALUES(?,?,?,?)",
                [(1,"a@example.invalid","dong-y",m.now()),(2,"b@example.invalid","cho-xac-nhan",m.now()),
                 (3,"c@example.invalid","dong-y",m.now()),(4,"d@example.invalid","dong-y",m.now())])
    def seed(self, future=False):
        with self.db() as con:
            con.execute("INSERT INTO thu_dot(tieu_de,noi_dung,trang_thai,gui_luc,tao_boi,tao_luc,sua_luc) VALUES(?,?,?,?,?,?,?)",
                ("Thông báo","Chào {ten}","da-len-lich",m._moc(m.timedelta(hours=1 if future else -1)),4,m.now(),m.now()))
            con.execute("INSERT INTO thu_nguoi_nhan(dot_id,tai_khoan_id,email) VALUES(1,1,'a@example.invalid')")
    def test_audience(self):
        with self.db() as con:
            self.assertEqual([r["id"] for r in m._audience(con)],[1])
    def test_future(self):
        self.seed(True)
        self.assertIsNone(m._claim())
    def test_claim_once(self):
        self.seed()
        self.assertIsNotNone(m._claim())
        self.assertIsNone(m._claim())
    def test_unsub_before_claim(self):
        self.seed()
        with self.db() as con:
            con.execute("UPDATE thu_tuy_chon SET trang_thai='tu-choi' WHERE tai_khoan_id=1")
        self.assertIsNone(m._claim())
        with self.db() as con:
            self.assertEqual(con.execute("SELECT trang_thai FROM thu_nguoi_nhan").fetchone()[0],"bo-qua")
    def test_send_once(self):
        self.seed()
        with patch.object(m.vs_thu,"gui_thu",return_value=True) as send:
            m._send_one()
            m._send_one()
            self.assertEqual(send.call_count,1)
        with self.db() as con:
            self.assertEqual(con.execute("SELECT trang_thai FROM thu_nguoi_nhan").fetchone()[0],"da-gui")
    def test_uncertain_no_retry(self):
        self.seed()
        with patch.object(m.vs_thu,"gui_thu",return_value=False) as send:
            m._send_one()
            m._send_one()
            self.assertEqual(send.call_count,1)
        with self.db() as con:
            self.assertEqual(con.execute("SELECT trang_thai FROM thu_nguoi_nhan").fetchone()[0],"khong-ro")
    def test_html_escape(self):
        t,h=m._render("Test","Chào {ten}\n\n<script>x</script>","<b>A</b>","https://example.invalid/huy")
        self.assertIn("<b>A</b>",t)
        self.assertNotIn("<script>",h)
        self.assertIn("&lt;b&gt;A&lt;/b&gt;",h)
