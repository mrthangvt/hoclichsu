"""Hồi quy lifecycle email tùy chọn: dùng thân hàm thực tế, không SMTP hay DB production."""
import ast
import unittest
from contextlib import asynccontextmanager
from pathlib import Path
from unittest.mock import Mock

class TestLifecycle(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        src = Path(__file__).resolve().parents[1] / "main.py"
        tree = ast.parse(src.read_text(encoding="utf-8"))
        fn = next(n for n in tree.body if isinstance(n, ast.AsyncFunctionDef) and n.name == "lifespan")
        self.mail = Mock()
        self.mail._enabled.return_value = True
        self.env = {"asynccontextmanager": asynccontextmanager, "thu_san_sang": True,
                    "vs_thong_bao": self.mail, "log": Mock()}
        exec(compile(ast.Module(body=[fn], type_ignores=[]), str(src), "exec"), self.env)
        self.fn = self.env["lifespan"]

    async def test_enabled(self):
        async with self.fn(None):
            self.mail.start_worker.assert_called_once()
        self.mail.stop_worker.assert_called_once()

    async def test_disabled(self):
        self.mail._enabled.return_value = False
        async with self.fn(None):
            self.mail.start_worker.assert_not_called()
        self.mail.stop_worker.assert_not_called()

    async def test_failed_start_does_not_block_cms(self):
        self.mail.start_worker.side_effect = RuntimeError("mock SMTP worker failure")
        async with self.fn(None):
            self.env["log"].exception.assert_called_once()
        self.mail.stop_worker.assert_not_called()

    async def test_failed_shutdown(self):
        self.mail.stop_worker.side_effect = RuntimeError("mock shutdown")
        async with self.fn(None):
            self.mail.start_worker.assert_called_once()
        self.env["log"].exception.assert_called_once()

    async def test_module_missing(self):
        self.env["vs_thong_bao"] = None
        self.env["thu_san_sang"] = False
        async with self.fn(None):
            self.mail.start_worker.assert_not_called()
