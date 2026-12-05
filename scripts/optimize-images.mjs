import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const rawDir = "/home/z/my-project/apps/storefront/public/images/raw";
const outDir = "/home/z/my-project/apps/storefront/public/images";

fs.mkdirSync(outDir, { recursive: true });
const files = fs.readdirSync(rawDir).filter((f) => f.endsWith(".png"));

for (const file of files) {
  const input = path.join(rawDir, file);
  const base = file.replace(/\.png$/, "");
  const width = base.startsWith("hero") || base.startsWith("story") || base.startsWith("lifestyle") ? 1600 : 1200;
  const out = path.join(outDir, `${base}.webp`);
  await sharp(input)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 80, effort: 4 })
    .toFile(out);
  const stat = fs.statSync(out);
  console.log(`${base}.webp`, Math.round(stat.size / 1024), "KB");
}
console.log("done");
