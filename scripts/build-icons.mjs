// Build the site icons from the real GAMEBASE app icon.
// Read only: the source app project is never modified.
// Run with: node scripts/build-icons.mjs

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE =
  process.env.ICON_SRC || "C:/GAMEBASE.0/Main/src-tauri/icons/icon.png";

const ICON_DIR = path.join(root, "assets", "img", "icon");
const OG_DIR = path.join(root, "assets", "img", "og");

// One PNG entry per size, packed into a single .ico file.
// Windows Vista and later read PNG data inside .ico files.
function buildIco(entries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(entries.length, 4);

  let offset = 6 + 16 * entries.length;
  const dir = [];

  for (const { size, data } of entries) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    dir.push(entry);
    offset += data.length;
  }

  return Buffer.concat([header, ...dir, ...entries.map((e) => e.data)]);
}

async function png(size) {
  return sharp(SOURCE)
    .resize(size, size, { fit: "cover" })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function webp(size) {
  return sharp(SOURCE)
    .resize(size, size, { fit: "cover" })
    .webp({ quality: 82 })
    .toBuffer();
}

// Open Graph card: 1200 x 630, the app mark on the brand colours.
// Every colour below is a token from assets/css/tokens.css:
//   #0d0d14 = --bg, #7c5cff = --accent, #3b6cff = --accent-2, #ffffff = --accent-contrast.
// No text is drawn: the card holds only the icon artwork.
const OG_W = 1200;
const OG_H = 630;
const OG_MARK = 280;

function ogBackground() {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_W}" height="${OG_H}">` +
      `<defs>` +
      `<linearGradient id="brand" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="#7c5cff"/>` +
      `<stop offset="1" stop-color="#3b6cff"/>` +
      `</linearGradient>` +
      `<radialGradient id="glow" cx="0.5" cy="0.5" r="0.62">` +
      `<stop offset="0" stop-color="#ffffff" stop-opacity="0.16"/>` +
      `<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>` +
      `</radialGradient>` +
      `</defs>` +
      `<rect width="${OG_W}" height="${OG_H}" fill="#0d0d14"/>` +
      `<rect width="${OG_W}" height="${OG_H}" fill="url(#brand)" opacity="0.42"/>` +
      `<rect width="${OG_W}" height="${OG_H}" fill="url(#glow)"/>` +
      `</svg>`,
  );
}

// The app icon file has white padding and white corners around its dark rounded
// square. Find the square, crop it and give it rounded corners again, so no white
// is left on the coloured card.
async function ogMark(size) {
  const { data, info } = await sharp(SOURCE).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const ch = info.channels;
  const ink = (x, y) => {
    const i = (y * info.width + x) * ch;
    return data[i + 3] > 8 && 255 - Math.min(data[i], data[i + 1], data[i + 2]) > 24;
  };

  let left = info.width, top = info.height, right = -1, bottom = -1;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      if (!ink(x, y)) continue;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
  }
  if (right < 0) throw new Error("no icon ink found in " + SOURCE);

  const w = right - left + 1;
  const h = bottom - top + 1;
  console.log(`og icon: crop ${w}x${h} at ${left},${top} of ${info.width}x${info.height}`);

  const cropped = await sharp(SOURCE)
    .extract({ left, top, width: w, height: h })
    .resize(size, size, { fit: "cover" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Key the white padding and the white outside the rounded corners to clear.
  // A pixel that is fully white becomes transparent; a partly white edge pixel
  // keeps part of its alpha, so the corner stays smooth.
  const px = cropped.data;
  const c = cropped.info.channels;
  for (let i = 0; i < px.length; i += c) {
    const min = Math.min(px[i], px[i + 1], px[i + 2]);
    const keep = min >= 250 ? 0 : min <= 200 ? 255 : Math.round((255 * (250 - min)) / 50);
    if (keep < px[i + 3]) px[i + 3] = keep;
  }

  return sharp(px, { raw: { width: size, height: size, channels: c } })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function buildOg() {
  await mkdir(OG_DIR, { recursive: true });
  const mark = await ogMark(OG_MARK);
  const card = sharp(ogBackground()).composite([
    { input: mark, left: Math.round((OG_W - OG_MARK) / 2), top: Math.round((OG_H - OG_MARK) / 2) },
  ]);
  const pngBuffer = await card.clone().png({ compressionLevel: 9 }).toBuffer();
  const webpBuffer = await card.clone().webp({ quality: 88 }).toBuffer();
  await writeFile(path.join(OG_DIR, "gamebase-og-1200x630.png"), pngBuffer);
  await writeFile(path.join(OG_DIR, "gamebase-og-1200x630.webp"), webpBuffer);
  const info = await sharp(path.join(OG_DIR, "gamebase-og-1200x630.png")).metadata();
  console.log(`og card: ${info.width}x${info.height} png ${pngBuffer.length} B, webp ${webpBuffer.length} B`);
}

await mkdir(ICON_DIR, { recursive: true });

const meta = await sharp(SOURCE).metadata();
console.log(`source: ${SOURCE} (${meta.width}x${meta.height})`);

await writeFile(path.join(ICON_DIR, "gamebase-icon-512.png"), await png(512));
await writeFile(path.join(ICON_DIR, "gamebase-icon-192.png"), await png(192));
// The wordmark shows the mark at 32 CSS px, so 64 px covers 2x screens.
await writeFile(path.join(ICON_DIR, "gamebase-icon-64.png"), await png(64));
// WebP copies of the two wordmark sizes: the same picture, much smaller file.
await writeFile(path.join(ICON_DIR, "gamebase-icon-64.webp"), await webp(64));
await writeFile(path.join(ICON_DIR, "gamebase-icon-192.webp"), await webp(192));
await writeFile(path.join(root, "favicon-32.png"), await png(32));
await writeFile(path.join(root, "apple-touch-icon.png"), await png(180));

const icoEntries = [];
for (const size of [16, 32, 48]) {
  icoEntries.push({ size, data: await png(size) });
}
await writeFile(path.join(root, "favicon.ico"), buildIco(icoEntries));

await buildOg();

console.log("wrote:", [
  "assets/img/icon/gamebase-icon-512.png",
  "assets/img/icon/gamebase-icon-192.png",
  "assets/img/icon/gamebase-icon-64.png",
  "assets/img/icon/gamebase-icon-64.webp",
  "assets/img/icon/gamebase-icon-192.webp",
  "favicon-32.png",
  "apple-touch-icon.png",
  "favicon.ico (16, 32, 48)",
  "assets/img/og/gamebase-og-1200x630.png",
  "assets/img/og/gamebase-og-1200x630.webp",
].join("\n       "));

// No SVG icon exists in the app project, so none is created here.
