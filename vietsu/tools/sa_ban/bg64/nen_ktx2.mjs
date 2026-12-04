// Nén ảnh màu địa hình thành KTX2 (ETC1S + mipmap + Zstd), Bình Giã 1964: node nen_ktx2.mjs <vào.png> <ra.ktx2> [chất lượng 1–255]
import { encodeToKTX2 } from 'ktx2-encoder'; import sharp from 'sharp'; import fs from 'fs';
const [,, inp, out, q] = process.argv;
const imageDecoder = async (b) => { const { data, info } = await sharp(Buffer.from(b)).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); return { width: info.width, height: info.height, data: new Uint8Array(data) }; };
const r = await encodeToKTX2(new Uint8Array(fs.readFileSync(inp)), { isUASTC: false, qualityLevel: +(q || 200), compressionLevel: 2, generateMipmap: true, needSupercompression: true, isPerceptual: true, imageDecoder });
fs.writeFileSync(out, r); console.log(out, (r.length / 1e6).toFixed(2), 'MB');
