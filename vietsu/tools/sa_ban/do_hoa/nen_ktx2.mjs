#!/usr/bin/env node
// Học Lịch Sử V8.4 (03/12/2026) — nén ảnh bề mặt sang KTX2 (Basis Universal) cho sa bàn bộ máy 2.2.0.
//
//   cd vietsu/tools/sa_ban/do_hoa && npm i
//   node nen_ktx2.mjs dia-hinh <id-gói> [--co 3072]        ảnh màu địa hình mọi tầng → terrain/…/color.ktx2 (+ color-nho.jpg 1536 cho bản đồ nhỏ),
//                                                           ghi "ktx2" vào pack.json
//   node nen_ktx2.mjs glb <tệp.glb> [<ra.glb>]             ảnh trong GLB → KTX2 (màu: ETC1S, pháp tuyến: UASTC), giữ nén meshopt
//
// Vì sao: ảnh JPEG/PNG phải giải nén ra điểm ảnh đầy đủ trên card đồ hoạ (ảnh 4096² ≈ 90 MB kể cả mipmap). KTX2 giữ nguyên dạng nén
// trên card (≈ 6–8 lần nhẹ hơn), tải lên không làm khựng hình. Điện thoại hết bộ nhớ đồ hoạ là lý do trình duyệt tải lại trang giữa phim.
// Bộ máy chỉ dùng KTX2 cho máy cảm ứng ở chất lượng thường; máy tính và chế độ "Chất lượng cao" vẫn dùng ảnh gốc.
// Giới hạn bộ mã hoá: ≤ 12 triệu điểm ảnh mỗi ảnh → ảnh địa hình 4096² được thu về 3072² (vẫn ~3,6 m/điểm ảnh với sa bàn 11 km).
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";
import { encodeToKTX2 } from "ktx2-encoder";

const KG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../static/khong-gian");
const arg = process.argv.slice(2);
const opt = (k, d) => { const i = arg.indexOf(k); return i >= 0 ? arg[i + 1] : d; };

async function anhSangKtx2(buf, { co = 3072, uastc = false, srgb = true } = {}) {
  const md = await sharp(buf).metadata();
  let w = md.width, h = md.height;
  const k = Math.min(1, co / Math.max(w, h), Math.sqrt(12e6 / (w * h)));
  w = Math.max(4, Math.round((w * k) / 4) * 4); h = Math.max(4, Math.round((h * k) / 4) * 4);
  const { data, info } = await sharp(buf).resize(w, h).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const ra = await encodeToKTX2(new Uint8Array(buf), {
    enableDebug: false, isUASTC: uastc, qualityLevel: 200, compressionLevel: 2, generateMipmap: true, isKTX2File: true,
    isSetKTX2SRGBTransferFunc: srgb, isPerceptual: srgb, enableRDO: uastc, needSupercompression: uastc,
    imageDecoder: async () => ({ data: new Uint8Array(data), width: info.width, height: info.height }),
  });
  return { ra: Buffer.from(ra), w: info.width, h: info.height, w0: md.width, h0: md.height };
}

async function diaHinh(id) {
  const goc = path.join(KG, "packs", id), tep = path.join(goc, "pack.json");
  const txt = fs.readFileSync(tep, "utf8"), P = JSON.parse(txt);
  const thut = (txt.split("\n")[1] || "").match(/^ */)[0].length || 2;
  const T = P.terrain || {}, tangs = T.tang || { "": T };
  for (const [ten, tt] of Object.entries(tangs)) {
    const anh = tt.image || "terrain/color.jpg";
    const t0 = Date.now();
    const { ra, w, h, w0, h0 } = await anhSangKtx2(fs.readFileSync(path.join(goc, anh)), { co: +opt("--co", 3072) });
    const dich = anh.replace(/\.(jpe?g|png|webp)$/i, ".ktx2");
    fs.writeFileSync(path.join(goc, dich), ra);
    // bản nhỏ vẽ được trên canvas (bản đồ nhỏ, bản đồ tư liệu): KTX2 không vẽ lên canvas được
    const nho = anh.replace(/\.(jpe?g|png|webp)$/i, "-nho.jpg");
    await sharp(fs.readFileSync(path.join(goc, anh))).resize(1536, 1536, { fit: "inside" }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(goc, nho));
    tt.ktx2 = dich;
    const goc_kb = fs.statSync(path.join(goc, anh)).size / 1024;
    console.log(`${id} ${ten || "(mặc định)"}: ${dich} ${w}×${h} ${(ra.length / 1024) | 0} KB (ảnh gốc ${goc_kb | 0} KB), ` +
      `bộ nhớ đồ hoạ ≈ ${((w * h * 0.5 * 1.33) / 1e6).toFixed(1)} MB thay vì ≈ ${((w0 * h0 * 4 * 1.33) / 1e6).toFixed(0)} MB (${w0}×${h0} RGBA) · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  if (T.tang) T.tang = tangs; else Object.assign(T, tangs[""]);
  P.terrain = T;
  fs.writeFileSync(tep, JSON.stringify(P, null, thut) + "\n");
}

async function glb(vao, ra) {
  const { NodeIO } = await import("@gltf-transform/core");
  const { ALL_EXTENSIONS, KHRTextureBasisu } = await import("@gltf-transform/extensions");
  const { MeshoptDecoder, MeshoptEncoder } = await import("meshoptimizer");
  await MeshoptDecoder.ready; await MeshoptEncoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
  const doc = await io.read(vao);
  doc.createExtension(KHRTextureBasisu).setRequired(true);
  let n = 0;
  for (const tex of doc.getRoot().listTextures()) {
    const anh = tex.getImage(); if (!anh || tex.getMimeType() === "image/ktx2") continue;
    // pháp tuyến / thô ráp / kim loại: dữ liệu tuyến tính, cần UASTC để không lỗi khối
    const vai = new Set(); for (const m of doc.getRoot().listMaterials()) {
      if (m.getNormalTexture() === tex) vai.add("n"); if (m.getMetallicRoughnessTexture() === tex || m.getOcclusionTexture() === tex) vai.add("l");
      if (m.getBaseColorTexture() === tex || m.getEmissiveTexture() === tex) vai.add("c"); }
    const tuyenTinh = !vai.has("c") && (vai.has("n") || vai.has("l"));
    const { ra: k } = await anhSangKtx2(Buffer.from(anh), { co: 2048, uastc: vai.has("n"), srgb: !tuyenTinh });
    tex.setImage(new Uint8Array(k)).setMimeType("image/ktx2"); n++;
  }
  await io.write(ra || vao, doc);
  console.log(`${vao}: ${n} ảnh → KTX2, ${(fs.statSync(vao).size / 1024) | 0} KB → ${(fs.statSync(ra || vao).size / 1024) | 0} KB`);
}

const [lenh, a1, a2] = arg;
if (lenh === "dia-hinh" && a1) await diaHinh(a1);
else if (lenh === "glb" && a1) await glb(a1, a2 && !a2.startsWith("--") ? a2 : null);
else { console.log("Dùng: node nen_ktx2.mjs dia-hinh <id-gói> [--co 3072]  |  node nen_ktx2.mjs glb <vào.glb> [ra.glb]"); process.exit(1); }
