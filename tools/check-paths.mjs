import fs from "node:fs";
import path from "node:path";

const FRONTEND_DIR = path.resolve("frontend");
const TARGET_EXTS = new Set([".html", ".css", ".js"]);

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (TARGET_EXTS.has(path.extname(entry.name))) out.push(full);
  }
  return out;
}

function isExternalOrIgnored(ref) {
  return (
    !ref ||
    ref.startsWith("#") ||
    ref.startsWith("%23") ||
    ref.startsWith("http://") ||
    ref.startsWith("https://") ||
    ref.startsWith("data:") ||
    ref.startsWith("mailto:") ||
    ref.startsWith("tel:") ||
    ref.includes("${")
  );
}

function cleanRef(raw) {
  return raw.split("?")[0].split("#")[0].trim();
}

const files = walk(FRONTEND_DIR);
const broken = [];

for (const file of files) {
  const ext = path.extname(file);
  const content = fs.readFileSync(file, "utf8");
  const refs = [];

  if (ext === ".html") {
    for (const m of content.matchAll(/(?:href|src)=["']([^"']+)["']/g)) {
      refs.push(m[1]);
    }
    for (const m of content.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      refs.push(m[1]);
    }
  } else if (ext === ".css") {
    for (const m of content.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      refs.push(m[1]);
    }
  } else if (ext === ".js") {
    for (const m of content.matchAll(/["']((?:\.\.?\/)?(?:assets|css|js|pages)\/[^"']+\.(?:png|jpg|jpeg|webp|svg|css|js|html))["']/g)) {
      refs.push(m[1]);
    }
    for (const m of content.matchAll(/(?:href|src)=["']([^"']+)["']/g)) {
      refs.push(m[1]);
    }
  }

  for (const raw of refs) {
    if (isExternalOrIgnored(raw)) continue;
    const cleaned = cleanRef(raw);
    if (!cleaned) continue;

    // For JS files inside frontend/js/, HTML-relative paths like ../assets/... resolve from frontend/pages/
    const baseDir = ext === ".js" ? path.join(FRONTEND_DIR, "pages") : path.dirname(file);
    const resolved = path.resolve(baseDir, cleaned);

    if (!fs.existsSync(resolved)) {
      broken.push({
        file: path.relative(process.cwd(), file),
        ref: raw,
        resolved: path.relative(process.cwd(), resolved)
      });
    }
  }
}

if (broken.length) {
  console.error(`Found ${broken.length} broken reference(s):`);
  for (const b of broken) {
    console.error(`  - ${b.file}: "${b.ref}" -> missing ${b.resolved}`);
  }
  process.exit(1);
}

console.log(`OK: Checked ${files.length} files in frontend/ — 0 broken references.`);
