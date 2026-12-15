// Read a GAMEBASE NSIS installer and write data/release.json plus the
// data-release attributes in index.html.
// Usage: npm run release -- "<path to installer .exe>" [--url <download url>]
// The installer is only read. Nothing is copied and nothing is run.

import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data", "release.json");
const HTML = path.join(ROOT, "index.html");

const NAME_RE = /^GAMEBASE_(.+)_x64-setup\.exe$/;
const KEYS = ["version", "file", "bytes", "size", "sha256"];

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

function parseArgs(argv) {
  const rest = [];
  let url = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--url") {
      url = argv[i + 1];
      if (url === undefined) fail("--url needs a value");
      i++;
    } else {
      rest.push(argv[i]);
    }
  }
  return { file: rest[0], url };
}

async function hashFile(file) {
  const hash = createHash("sha256");
  await new Promise((resolve, reject) => {
    createReadStream(file)
      .on("data", (chunk) => hash.update(chunk))
      .on("error", reject)
      .on("end", resolve);
  });
  return hash.digest("hex").toUpperCase();
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatBytes(bytes) {
  return bytes.toLocaleString("en-US");
}

function formatSize(bytes) {
  return `${(bytes / 1e6).toFixed(1)} MB`;
}

function today() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

async function readPreviousUrl() {
  try {
    const previous = JSON.parse(await readFile(DATA, "utf8"));
    return typeof previous.downloadUrl === "string" ? previous.downloadUrl : "";
  } catch {
    return "";
  }
}

// Replace the text inside every element that carries data-release="<key>".
function replaceKey(html, key, value) {
  const re = new RegExp(
    `(<([a-zA-Z][\\w-]*)\\b[^>]*\\bdata-release="${key}"[^>]*>)([\\s\\S]*?)(</\\2>)`,
    "g"
  );
  let count = 0;
  const next = html.replace(re, (_match, open, _tag, _inner, close) => {
    count++;
    return `${open}${escapeHtml(value)}${close}`;
  });
  return { html: next, count };
}

// Replace the whole download button so the two forms never mix.
function replaceLink(html, url) {
  const re = /(<(a|span)\b[^>]*\bdata-release-link\b[^>]*>)([\s\S]*?)<\/\2>/;
  if (!re.test(html)) fail("index.html has no element with data-release-link");
  const markup = url
    ? `<a class="btn-accent btn-lg download__cta" href="${escapeHtml(url)}" data-release-link>Download for Windows</a>`
    : `<span class="btn-accent btn-lg btn--disabled download__cta" aria-disabled="true" data-release-link>Installer link coming soon</span>`;
  const before = html.match(re)[0];
  const html2 = html.replace(re, markup);
  return { html: html2, changed: before !== markup };
}

const { file, url } = parseArgs(process.argv.slice(2));
if (!file) {
  fail('usage: npm run release -- "<path to installer .exe>" [--url <download url>]');
}

const installer = path.resolve(file);
let info;
try {
  info = await stat(installer);
} catch {
  fail(`file not found: ${installer}`);
}
if (!info.isFile()) fail(`not a file: ${installer}`);

const name = path.basename(installer);
const match = name.match(NAME_RE);
if (!match) {
  fail(`file name does not match GAMEBASE_<version>_x64-setup.exe: ${name}`);
}

if (url !== null) {
  if (!/^https:\/\/\S+$/.test(url)) fail(`--url must start with https:// and have no spaces: ${url}`);
}

const version = match[1];
const bytes = info.size;
const sha256 = await hashFile(installer);
const downloadUrl = url === null ? await readPreviousUrl() : url;

const release = { version, file: name, bytes, sha256, downloadUrl, updated: today() };

const releaseText = `${JSON.stringify(release, null, 2)}\n`;
let releaseChanged = true;
try {
  releaseChanged = (await readFile(DATA, "utf8")) !== releaseText;
} catch {
  releaseChanged = true;
}
await writeFile(DATA, releaseText);

const values = {
  version,
  file: name,
  bytes: formatBytes(bytes),
  size: formatSize(bytes),
  sha256,
};

const original = await readFile(HTML, "utf8");
let html = original;
const counts = {};
for (const key of KEYS) {
  const result = replaceKey(html, key, values[key]);
  html = result.html;
  counts[key] = result.count;
  if (result.count === 0) fail(`index.html has no element with data-release="${key}"`);
}

const link = replaceLink(html, downloadUrl);
html = link.html;

const htmlChanged = html !== original;
if (htmlChanged) await writeFile(HTML, html);

console.log(`release data -> data/release.json`);
console.log(`  version     ${version}`);
console.log(`  file        ${name}`);
console.log(`  bytes       ${bytes} (${formatBytes(bytes)})`);
console.log(`  size        ${formatSize(bytes)}`);
console.log(`  sha256      ${sha256}`);
console.log(`  downloadUrl ${downloadUrl ? downloadUrl : "(empty: installer link coming soon)"}`);
console.log(`  updated     ${release.updated}`);
console.log(`index.html elements updated: ${KEYS.map((k) => `${k}=${counts[k]}`).join(", ")}`);
console.log(`index.html button: ${link.changed ? (downloadUrl ? "now a link" : "now the coming-soon state") : "unchanged"}`);
console.log(releaseChanged || htmlChanged ? "written." : "no change: files already up to date.");
