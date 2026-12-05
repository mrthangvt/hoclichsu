#!/usr/bin/env python3
"""Đối chiếu sidecar SEO với HTML đã dựng, không cần thư viện ngoài."""
import json
import pathlib
import sys
from html.parser import HTMLParser


class Head(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.fields = {}
        self.in_head = True
        self.capture = None
        self.buf = []
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "body":
            self.in_head = False
        if not self.in_head:
            return
        if tag == "title" or (tag == "script" and a.get("type") == "application/ld+json"):
            self.capture = tag
            self.buf = []
        elif tag == "link" and a.get("rel") == "canonical":
            self.add("canonical", a.get("href"))
        elif tag == "meta":
            k = a.get("property") or a.get("name") or ""
            if k in ("description", "robots") or k.startswith(("og:", "twitter:")):
                self.add(k, a.get("content"))

    def add(self, key, value):
        self.fields.setdefault(key, []).append(value)

    def handle_data(self, data):
        if self.capture:
            self.buf.append(data)

    def handle_endtag(self, tag):
        if tag == self.capture:
            v = "".join(self.buf)
            self.add(tag, json.loads(v) if tag == "script" else v)
            self.capture = None
        if tag == "head":
            self.in_head = False


def main():
    root = pathlib.Path(sys.argv[1])
    files = list(root.rglob("seo.json"))
    assert files, "Không có seo.json: hãy dựng website trước."
    for p in files:
        data = json.loads(p.read_text(encoding="utf-8"))
        relative = p.parent.relative_to(root).as_posix()
        route = "" if relative == "." else relative + "/"
        assert data["route"] == route, p
        actual = Head((p.parent / "index.html").read_text(encoding="utf-8")).fields
        side = Head(data["head"]).fields
        for key in ("title", "description", "canonical", "robots", "og:url", "og:title", "twitter:title", "script"):
            assert len(side.get(key, [])) == 1, (p, key, "thiếu hoặc trùng sidecar")
        assert side == actual, (p, "sidecar khác HTML", sorted(set(actual) ^ set(side)))
        assert side["canonical"] == side["og:url"], p
    assert (root / "bai-viet-su" / "seo.json").exists()
    assert (root / "khong-gian-lich-su" / "seo.json").exists()
    print(f"PASS: {len(files)} sidecar SEO khớp HTML.")


if __name__ == "__main__":
    main()
