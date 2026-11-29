"""Đóng gói Bảo tàng Quân sự 3D thành thư mục dist_artifact_btqs/ để đăng Artifact Claude (publish_files).
Máy chủ artifact không phục vụ .glb → GLB đổi thành base64 (.glb.b64.txt); tài nguyên dùng chung của
Thành cổ (three.js, mẫu người dân, động tác, vải áo) chép vào chung/; nút sa bàn trỏ về hoclichsu.com.
Chạy: python3 vietsu/tools/sa_ban/bao_tang_quan_su/dong_goi_artifact.py"""
import base64, json, shutil
from pathlib import Path
REPO = Path(__file__).resolve().parents[4]
KG = REPO / "vietsu/static/khong-gian"; SRC = KG / "bao-tang-quan-su"; TC = KG / "thanh-co-quang-tri"
D = REPO / "dist_artifact_btqs"
shutil.rmtree(D, ignore_errors=True); shutil.copytree(SRC, D); (D / "README.md").unlink(missing_ok=True)
V = TC / "vendor/three"
for f in ["three.module.min.js", "addons/loaders/GLTFLoader.js", "addons/libs/meshopt_decoder.module.js", "addons/controls/OrbitControls.js", "addons/utils/SkeletonUtils.js", "addons/utils/BufferGeometryUtils.js"]:
    (D / "chung/vendor/three" / f).parent.mkdir(parents=True, exist_ok=True); shutil.copy(V / f, D / "chung/vendor/three" / f)
(D / "chung/models").mkdir(parents=True); (D / "chung/data").mkdir(); (D / "chung/tex").mkdir()
for f in TC.glob("models/dan_*.glb"): shutil.copy(f, D / "chung/models" / f.name)
shutil.copy(TC / "data/clips_dan.json", D / "chung/data/clips_dan.json")
for f in list(TC.glob("tex/vay_*.webp")) + list(TC.glob("tex/aodai_*.webp")): shutil.copy(f, D / "chung/tex" / f.name)
for f in list(D.glob("models/*.glb")) + list(D.glob("chung/models/*.glb")):
    f.with_name(f.name + ".b64.txt").write_text(base64.b64encode(f.read_bytes()).decode()); f.unlink()
h = (D / "index.html").read_text(encoding="utf-8")
h = h.replace('"three":"../thanh-co-quang-tri/vendor/three/three.module.min.js","three/addons/":"../thanh-co-quang-tri/vendor/three/addons/"', '"three":"./chung/vendor/three/three.module.min.js","three/addons/":"./chung/vendor/three/addons/"')
h = h.replace('<link rel="stylesheet" href="../../static/fonts/be-vietnam-pro.css" onerror="this.remove()">', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap">')
assert "./chung/" in h; (D / "index.html").write_text(h, encoding="utf-8")
a = (D / "js/app.js").read_text(encoding="utf-8")
cu = "const napGLB = (u) => new Promise((ok, loi) => loader.load(u, ok, undefined, loi));"
assert cu in a and "const DUNG_CHUNG = '../thanh-co-quang-tri/';" in a
a = a.replace("const DUNG_CHUNG = '../thanh-co-quang-tri/';", "const DUNG_CHUNG = 'chung/';").replace(cu, """const napGLB = async (u) => {   // bản Artifact: GLB dạng base64
  const r = await fetch(u + '.b64.txt'); if (!r.ok) throw new Error('Không tải được ' + u);
  const s = atob((await r.text()).trim()); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return new Promise((ok, loi) => loader.parse(b.buffer, '', ok, loi));
};""")
(D / "js/app.js").write_text(a, encoding="utf-8")
d = json.loads((D / "data/hien-vat.json").read_text(encoding="utf-8"))
for c in d["chien_dich"].values():
    if c.get("url", "").startswith("../"): c["url"] = "https://hoclichsu.com/khong-gian/" + c["url"][3:]
(D / "data/hien-vat.json").write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
print("Đã đóng gói", sum(1 for _ in D.rglob("*") if _.is_file()), "tệp vào", D)
