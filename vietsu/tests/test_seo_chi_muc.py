"""Hồi quy chính sách SEO: trích đúng hàm từ build_seo.py, không cần Pillow hoặc mạng."""
import ast
import html
import re
import unicodedata
import unittest
from pathlib import Path

SRC = Path(__file__).resolve().parents[1] / "tools" / "build_seo.py"
TREE = ast.parse(SRC.read_text(encoding="utf-8"))
NAMES = {"van_ban", "khong_dau", "co_thong_tin", "chi_muc_ok", "loi_dan"}
ENV = {"html": html, "re": re, "unicodedata": unicodedata}
exec(compile(ast.Module(body=[n for n in TREE.body if isinstance(n, ast.FunctionDef) and n.name in NAMES], type_ignores=[]), str(SRC), "exec"), ENV)
ok = ENV["chi_muc_ok"]


class TestChinhSachSEO(unittest.TestCase):
    def ho_so(self, **kw):
        return dict({"ten_hien": "Ngô Quyền", "loai": "nhan-vat", "khoi": [], "tom_tat": "", "so_chu": 0}, **kw)

    def test_doan_ngan_co_ich(self):
        self.assertTrue(ok(self.ho_so(khoi=[{"k": "p", "c": "Năm 939, Ngô Quyền xưng vương."}], so_chu=34)))

    def test_tom_tat_va_vai_tro(self):
        self.assertTrue(ok(self.ho_so(tom_tat="Lãnh đạo chiến thắng Bạch Đằng năm 938.")))
        self.assertTrue(ok(self.ho_so(vai_tro="Vua nhà Ngô")))

    def test_danh_sach_va_bang(self):
        self.assertTrue(ok(self.ho_so(khoi=[{"k": "ul", "c": ["Lập chính quyền tự chủ năm 939."]}])))
        self.assertTrue(ok(self.ho_so(khoi=[{"k": "table", "c": [[{"th": True, "c": "Sự kiện"}, {"c": "Xưng vương năm 939"}]]}])))

    def test_rong_va_nhan(self):
        for k in ([], [{"k": "p", "c": "<b>Ngô Quyền</b>"}], [{"k": "h", "c": "Tiểu sử"}],
                  [{"k": "gc", "c": ["Đại Việt sử ký toàn thư"]}], [{"k": "img", "src": "static/x.jpg"}],
                  [{"k": "p", "c": "Đang cập nhật nội dung."}], [{"k": "p", "c": "Nguồn: Việt Nam sử lược"}],
                  [{"k": "p", "c": "https://example.invalid/"}], [{"k": "p", "c": "…"}],
                  [{"k": "table", "c": [[{"th": True, "c": "Sự kiện"}]]}]):
            self.assertFalse(ok(self.ho_so(khoi=k, so_chu=900)), k)

    def test_trung_va_khong_cong_khai(self):
        for kw in ({"ban_chinh": "nhan-vat-lich-su/ngo-quyen/"}, {"cho_index": False},
                   {"cho_index": 0}, {"trang_thai": "nhap"}, {"trang_thai": "da-len-lich"}, {"status": "private"}):
            self.assertFalse(ok(self.ho_so(tom_tat="Vua nhà Ngô.", **kw)))

    def test_sa_ban(self):
        self.assertTrue(ok(self.ho_so(loai="khong-gian", url3d="khong-gian/bach-dang-938/")))
        self.assertFalse(ok(self.ho_so(loai="khong-gian")))

    def test_khong_tao_tom_tat_tu_placeholder(self):
        self.assertEqual(ENV["loi_dan"](self.ho_so(vai_tro="Đang cập nhật"), {"mo_ta": "Chưa có nội dung, vui lòng quay lại."}, ""), "")
        self.assertFalse(ok(self.ho_so(tom_tat="Chưa có nội dung, vui lòng quay lại.")))

    def test_khong_ten(self):
        self.assertFalse(ok(self.ho_so(ten_hien="", tom_tat="Vua nhà Ngô.")))

    def test_cung_mot_dieu_kien_cho_meta_va_sitemap(self):
        src = SRC.read_text(encoding="utf-8")
        self.assertIn("ld, chi_muc_ok(m), chuan=m.get", src)
        self.assertIn('[(d, m["ngay"]) for d, m in tat_ca.items() if chi_muc_ok(m)]', src)
        self.assertIn("index and LA_CHINH", src)
        self.assertIn("Disallow: /admin", src)
        self.assertIn("Disallow: /api/", src)


if __name__ == "__main__":
    unittest.main()
