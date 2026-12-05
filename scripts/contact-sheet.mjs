import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const dir = "/home/z/my-project/apps/storefront/public/images";
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".webp")).sort();
const cell = 300;
const cols = 5;
const rows = Math.ceil(files.length / cols);
const canvas = sharp({
  create: {
    width: cols * cell,
    height: rows * cell,
    channels: 3,
    background: "#ffffff",
  },
});
const composites = [];
for (let i = 0; i < files.length; i++) {
  const buf = await sharp(path.join(dir, files[i]))
    .resize(cell, cell, { fit: "cover" })
    .toBuffer();
  composites.push({ input: buf, left: (i % cols) * cell, top: Math.floor(i / cols) * cell });
}
await canvas.composite(composites).jpeg({ quality: 80 }).toFile("/tmp/shots/contact.jpg");
console.log(files.map((f, i) => `${i + 1}:${f}`).join("\n"));
