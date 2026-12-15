// Optimize raw screenshots into WebP for the site.
// Reads:  <project>/../Screenshots raw  (read only, never written)
// Writes: assets/img/screenshots/*.webp, *.jpg and data/screenshots.json
// Run with: npm run images

import { readdir, mkdir, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RAW_DIR = process.env.RAW_DIR || path.join(root, "..", "Screenshots raw");
const OUT_DIR = path.join(root, "assets", "img", "screenshots");
const DATA_FILE = path.join(root, "data", "screenshots.json");

const WIDTHS = [480, 960, 1600];
const FALLBACK_WIDTH = 960;
const QUALITY = 80;
const NAME_RULE = /^[a-z0-9]+(?:-[a-z0-9]+)*-(dark|light)$/;

async function listRawFiles() {
  try {
    const entries = await readdir(RAW_DIR, { withFileTypes: true });
    return entries
      .filter((e) => e.isFile() && /\.(png|jpe?g)$/i.test(e.name))
      .map((e) => e.name)
      .sort();
  } catch (err) {
    if (err.code === "ENOENT") {
      return null;
    }
    throw err;
  }
}

function themeOf(id) {
  if (id.endsWith("-dark")) return "dark";
  if (id.endsWith("-light")) return "light";
  return "";
}

const files = await listRawFiles();

if (files === null || files.length === 0) {
  console.log("no raw screenshots found");
  console.log(`looked in: ${RAW_DIR}`);
  process.exit(0);
}

await mkdir(OUT_DIR, { recursive: true });

const images = [];
const skipped = [];

for (const name of files) {
  const id = path.basename(name, path.extname(name));

  if (!NAME_RULE.test(id)) {
    skipped.push(name);
    continue;
  }

  const source = path.join(RAW_DIR, name);
  const meta = await sharp(source).metadata();
  const sourceBytes = (await stat(source)).size;

  const variants = {};
  for (const width of WIDTHS) {
    if (!meta.width || meta.width < width) {
      continue;
    }
    const outName = `${id}-${width}.webp`;
    await sharp(source)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toFile(path.join(OUT_DIR, outName));
    variants[String(width)] = outName;
  }

  const fallbackWidth = Math.min(FALLBACK_WIDTH, meta.width || FALLBACK_WIDTH);
  const fallbackName = `${id}-${FALLBACK_WIDTH}.jpg`;
  await sharp(source)
    .resize({ width: fallbackWidth, withoutEnlargement: true })
    .jpeg({ quality: QUALITY })
    .toFile(path.join(OUT_DIR, fallbackName));

  images.push({
    id,
    theme: themeOf(id),
    alt: "",
    width: meta.width,
    height: meta.height,
    webp: variants,
    fallback: fallbackName,
    source: name,
    sourceBytes,
  });

  console.log(`${name}: ${meta.width}x${meta.height} -> ${Object.values(variants).join(", ")}, ${fallbackName}`);
}

const data = {
  generatedFrom: path.basename(RAW_DIR),
  widths: WIDTHS,
  quality: QUALITY,
  images,
};

await writeFile(DATA_FILE, JSON.stringify(data, null, 2) + "\n");

console.log("");
console.log(`images: ${images.length}`);
console.log(`skipped (name does not follow <what>-<theme>): ${skipped.length}`);
for (const name of skipped) {
  console.log(`  ${name}`);
}
console.log(`data file: data/screenshots.json`);
console.log("alt text is empty on purpose. Fill it in docs/ALT-TEXT.md and copy it into the data file.");
