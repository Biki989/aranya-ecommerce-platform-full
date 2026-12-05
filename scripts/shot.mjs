import { chromium } from "playwright";
import fs from "node:fs";

const url = process.argv[2] ?? "http://localhost:3000/";
const out = process.argv[3] ?? "/tmp/shot";
const width = Number(process.argv[4] ?? 1440);
const height = Number(process.argv[5] ?? 900);
const fullPage = process.argv[6] !== "viewport";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
const errors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});
page.on("pageerror", (err) => errors.push(`PAGEERROR: ${err.message}`));
await page.goto(url, { waitUntil: "load", timeout: 60000 });
await page.waitForTimeout(6000);
fs.mkdirSync("/tmp/shots", { recursive: true });
await page.screenshot({ path: `${out}.jpg`, type: "jpeg", quality: 72, fullPage });
console.log(JSON.stringify({ ok: true, errors: errors.slice(0, 10) }));
await browser.close();
