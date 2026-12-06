"""Hồi quy bộ lọc thành viên V8.9; chạy python3 -m unittest discover -s vietsu/tests.
Chạy đúng thân hàm API trong module, SQLite trong bộ nhớ, không đọc DB/khóa thật.
"""
import ast
import sqlite3
import sys
import types
import unicodedata
import unittest
from contextlib import contextmanager
from pathlib import Path
from unittest.mock import patch

class TestThanhVien(unittest.TestCase):
    def setUp(self):
        self.con = sqlite3.connect(":memory:")
        self.addCleanup(self.con.close)
        self.con.row_factory = sqlite3.Row
        self.con.executescript("""
            CREATE TABLE tai_khoan(id INTEGER, email TEXT, ten TEXT, vai_tro TEXT, trang_thai TEXT, tao_luc TEXT, dang_nhap_luc TEXT);
            CREATE TABLE tien_do(tai_khoan_id INTEGER, exp INTEGER, luc TEXT);
            CREATE TABLE xep_hang_cai_dat(tai_khoan_id INTEGER, an INTEGER, biet_danh TEXT);
            CREATE TABLE bai_viet(tac_gia_id INTEGER, trang_thai TEXT);
            INSERT INTO tai_khoan VALUES(1,'a@example.test','Nguyễn An','thanh-vien','hoat-dong','',''),
              (2,'b@example.test','Bình','thanh-vien','hoat-dong','',''),(3,'c@example.test','Châu','quan-tri','hoat-dong','','');
            INSERT INTO tien_do VALUES(2,100,'2026-12-05'),(1,30,'2026-12-05');
            INSERT INTO bai_viet VALUES(1,'xuat-ban'),(1,'nhap'),(1,'thung-rac');
        """)
        caps = [{"ma":"a","ten":"Cấp 1","anh":"","exp":0},{"ma":"b","ten":"Cấp 2","anh":"","exp":100}]
        fake = types.SimpleNamespace(bang=lambda:{"cap":caps}, _xep_hang=lambda:{"vi_tri":{}},
            cap_cua=lambda exp,B:{**caps[exp>=100],"bac":2 if exp>=100 else 1})
        ph = patch.dict(sys.modules, {"vs_tien_do": fake})
        ph.start()
        self.addCleanup(ph.stop)
        @contextmanager
        def db():
            yield self.con
        src = Path(__file__).resolve().parents[1] / "vs_taikhoan.py"
        tree = ast.parse(src.read_text(encoding="utf-8"))
        fn = next(x for x in tree.body if isinstance(x, ast.FunctionDef) and x.name == "ds_tai_khoan")
        fn.decorator_list = []
        env = {"Request":object, "JSONResponse":lambda data,headers=None:data, "db":db,
               "can_vai_tro":lambda request,role:None, "unicodedata":unicodedata}
        exec(compile(ast.Module(body=[fn],type_ignores=[]),str(src),"exec"),env)
        self.api = env["ds_tai_khoan"]
    def get(self, **kw):
        return self.api(None, kem="exp", so=20, **kw)
    def ids(self,d):
        return [t["id"] for t in d["tai_khoan"]]
    def test_mac_dinh(self):
        d = self.get()
        self.assertEqual(self.ids(d),[2,1,3])
        self.assertEqual(d["dem"]["tong"],d["tong"])
    def test_cap_bac(self):
        self.assertEqual(self.ids(self.get(cap="2")),[2])
        self.assertEqual(self.ids(self.get(cap="1")),[1,3])
    def test_tinh_trang_hoc(self):
        self.assertEqual(self.ids(self.get(hoc="co")),[2,1])
        self.assertEqual(self.ids(self.get(hoc="chua")),[3])
    def test_tim_kiem(self):
        self.assertEqual(self.ids(self.get(q="nguyen")),[1])
        self.assertEqual(self.ids(self.get(vai="quan-tri")),[3])
    def test_bai_viet(self):
        self.assertEqual(self.get()["tai_khoan"][1]["bai_viet"],{"xuat-ban":1,"nhap":1})
    def test_phan_trang(self):
        self.con.executemany("INSERT INTO tai_khoan VALUES(?,?,?,?,?,?,?)",
            [(i,f"{i}@example.test",str(i),"thanh-vien","hoat-dong","","") for i in range(4,30)])
        p0=self.api(None,kem="exp",so=10,trang=0)
        p1=self.api(None,kem="exp",so=10,trang=1)
        p2=self.api(None,kem="exp",so=10,trang=2)
        self.assertEqual([len(p["tai_khoan"]) for p in (p0,p1,p2)],[10,10,9])
        self.assertEqual(len(set(self.ids(p0)+self.ids(p1)+self.ids(p2))),29)
        self.assertEqual(p0["tong"],29)
    def test_api_cu(self):
        self.assertEqual(len(self.api(None,kem="exp")["tai_khoan"]),3)

if __name__=="__main__":
    unittest.main()
