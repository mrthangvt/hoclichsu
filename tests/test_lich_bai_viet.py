"""Hồi quy trạng thái Scheduled — không sửa DB thật.
python3 -m unittest discover -s vietsu/tests -p 'test_lich_bai_viet.py'
"""
import ast
import sqlite3
import unittest
from pathlib import Path
from contextlib import contextmanager

class TestLichBaiViet(unittest.TestCase):
    def setUp(self):
        self.con = sqlite3.connect(":memory:")
        self.addCleanup(self.con.close)
        self.con.row_factory = sqlite3.Row
        self.con.executescript("""
        CREATE TABLE bai_viet(id INTEGER, tieu_de TEXT, duong_dan TEXT, trang_thai TEXT, tac_gia TEXT, tac_gia_id INTEGER, sua_luc TEXT, xuat_ban_luc TEXT, anh_dai_dien TEXT, tu_khoa TEXT, the TEXT);
        CREATE TABLE bai_viet_cm(bai_id INTEGER, cm_id INTEGER);
        CREATE TABLE chuyen_muc(id INTEGER, ten TEXT);
        """)
        for i,tt,date in [(1,"xuat-ban","2026-12-06T00:30:00+00:00"),(2,"xuat-ban","2026-12-07T00:30:00+00:00"),(3,"xuat-ban","2026-12-07T05:15:00+00:00"),(4,"nhap","2026-12-08T00:30:00+00:00"),(5,"thung-rac",""),(6,"xuat-ban","")]:
            self.con.execute("INSERT INTO bai_viet VALUES(?,?,?,?,?,?,?,?,?,?,?)",(i,str(i),str(i),tt,"HLS",1,"2026-12-06",date,"","",""))
        self.moc="2026-12-06T14:00:00+00:00"
        @contextmanager
        def db():
            yield self.con
        src=Path(__file__).resolve().parents[1]/"vs_baiviet.py"
        tree=ast.parse(src.read_text(encoding="utf-8"))
        fns=[n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name in ("ds_bai","_cong_khai_dk")]
        for n in fns: n.decorator_list=[]
        env={"Request":object,"can_vai_tro":lambda *a:None,"VAI_TRO_SUA":(),"TRANG_THAI":("nhap","xuat-ban","thung-rac"),"db":db,"now":lambda:self.moc,"JSONResponse":lambda d,**kw:d}
        exec(compile(ast.Module(body=fns,type_ignores=[]),str(src),"exec"),env)
        self.api=env["ds_bai"]
    def test_counts(self):
        d=self.api(None)
        self.assertEqual(d["tong"],5)
        self.assertEqual(d["dem"],{"xuat-ban":2,"da-len-lich":2,"nhap":1,"thung-rac":1})
    def test_scheduled(self):
        d=self.api(None,trang_thai="da-len-lich")
        self.assertEqual([x["id"] for x in d["bai"]],[2,3])
        self.assertTrue(all(x["hien_thi"]=="da-len-lich" for x in d["bai"]))
    def test_public(self):
        self.assertEqual({x["id"] for x in self.api(None,trang_thai="xuat-ban")["bai"]},{1,6})
    def test_due(self):
        self.moc="2026-12-07T00:30:00+00:00"
        self.assertEqual(self.api(None,trang_thai="da-len-lich")["tong"],1)
        self.assertEqual(self.api(None,trang_thai="xuat-ban")["tong"],3)
    def test_author(self):
        self.assertEqual(self.api(None,tac_gia=2)["tong"],0)
        self.assertEqual(self.api(None,tac_gia=1,trang_thai="da-len-lich")["tong"],2)
if __name__=="__main__":
    unittest.main()
