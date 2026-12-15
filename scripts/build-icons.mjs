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

console.log("wrote:", [
  "assets/img/icon/gamebase-icon-512.png",
  "assets/img/icon/gamebase-icon-192.png",
  "assets/img/icon/gamebase-icon-64.png",
  "assets/img/icon/gamebase-icon-64.webp",
  "assets/img/icon/gamebase-icon-192.webp",
  "favicon-32.png",
  "apple-touch-icon.png",
  "favicon.ico (16, 32, 48)",
].join("\n       "));

// No SVG icon exists in the app project, so none is created here.
