// Membuat ikon PWA Belajar Psikologi (PNG 192/512/maskable/apple-touch) dari
// Saka asli, supaya repository hanya berisi file teks dan ikon selalu dibuat
// ulang otomatis saat `npm run dev` / `npm run build` (predev/prebuild).
// Piksel Saka ada di saka-icon-data.mjs (saka.webp yang sama dengan aplikasi,
// dikuantisasi 256 warna) — bukan huruf, bukan gambar ulang.
import { deflateSync, inflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SAKA_ICON } from "./saka-icon-data.mjs";

const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "icons");
mkdirSync(outDir, { recursive: true });

// Latar sama persis dengan latar aplikasi (--bg terang) dan lingkaran
// lavender lembut di belakang Saka, jadi ikon, splash, status bar, dan
// Beranda menyatu satu warna — tidak ada strip asing di atas.
const BG = [0xf3, 0xf0, 0xfc];
const CIRCLE = [0xdd, 0xd0, 0xfb];

// Bongkar Saka: palet RGBA + indeks piksel 512x512.
const palette = Buffer.from(SAKA_ICON.palette, "base64");
const indices = inflateSync(Buffer.from(SAKA_ICON.indices, "base64"));
const SRC = SAKA_ICON.size;
if (indices.length !== SRC * SRC) throw new Error("data ikon Saka rusak: ukuran indeks tidak cocok");
const saka = new Uint8Array(SRC * SRC * 4);
for (let i = 0; i < SRC * SRC; i++) {
  const p = indices[i] * 4;
  saka[i * 4] = palette[p]; saka[i * 4 + 1] = palette[p + 1];
  saka[i * 4 + 2] = palette[p + 2]; saka[i * 4 + 3] = palette[p + 3];
}

// Ambil warna Saka di titik (u,v) 0..1 dengan interpolasi bilinear
// premultiplied, supaya tepi bulunya halus dan tidak berfringe.
function sampleSaka(u, v) {
  const x = Math.min(SRC - 1.001, Math.max(0, u * SRC - 0.5));
  const y = Math.min(SRC - 1.001, Math.max(0, v * SRC - 0.5));
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  let r = 0, g = 0, b = 0, a = 0;
  for (const [dx, dy, w] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
    const i = ((y0 + dy) * SRC + (x0 + dx)) * 4, alpha = saka[i + 3] / 255;
    r += saka[i] * alpha * w; g += saka[i + 1] * alpha * w; b += saka[i + 2] * alpha * w; a += alpha * w;
  }
  return [r, g, b, a];
}

function drawIcon(size, scale) {
  const px = new Uint8Array(size * size * 3);
  const center = size / 2, circleR = size * 0.44;
  const sakaSize = size * scale, offset = (size - sakaSize) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Lingkaran dengan tepi anti-alias 1 piksel.
      const dist = Math.hypot(x + 0.5 - center, y + 0.5 - center);
      const t = Math.min(1, Math.max(0, circleR - dist + 0.5));
      let r = BG[0] + (CIRCLE[0] - BG[0]) * t;
      let g = BG[1] + (CIRCLE[1] - BG[1]) * t;
      let b = BG[2] + (CIRCLE[2] - BG[2]) * t;
      const u = (x + 0.5 - offset) / sakaSize, v = (y + 0.5 - offset) / sakaSize;
      if (u >= 0 && u < 1 && v >= 0 && v < 1) {
        const [sr, sg, sb, sa] = sampleSaka(u, v);
        r = sr + r * (1 - sa); g = sg + g * (1 - sa); b = sb + b * (1 - sa);
      }
      const i = (y * size + x) * 3;
      px[i] = Math.round(r); px[i + 1] = Math.round(g); px[i + 2] = Math.round(b);
    }
  }
  return px;
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function encodePng(size, rgb) {
  const raw = Buffer.alloc(size * (1 + size * 3));
  for (let y = 0; y < size; y++) {
    raw[y * (1 + size * 3)] = 0; // filter: none
    Buffer.from(rgb.buffer, y * size * 3, size * 3).copy(raw, y * (1 + size * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// Saka 86% untuk ikon biasa (telinga tidak terpotong mask membulat),
// 70% untuk maskable supaya seluruh Saka di dalam zona aman lingkaran 80%.
const icons = [
  ["icon-192.png", 192, 0.86],
  ["icon-512.png", 512, 0.86],
  ["icon-maskable-512.png", 512, 0.70],
  ["apple-touch-icon.png", 180, 0.86],
];
for (const [name, size, scale] of icons) {
  writeFileSync(join(outDir, name), encodePng(size, drawIcon(size, scale)));
  console.log(`ikon Saka dibuat: public/icons/${name} (${size}x${size})`);
}
