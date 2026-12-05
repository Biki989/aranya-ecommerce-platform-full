import { chromium } from "playwright";

const url = process.argv[2] ?? "http://localhost:3000/";
const out = process.argv[3] ?? "/tmp/redesign/v";
const width = Number(process.argv[4] ?? 1440);
const height = Number(process.argv[5] ?? 900);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
const errors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});
page.on("pageerror", (err) => errors.push(`PAGEERROR: ${err.message}`));
await page.goto(url, { waitUntil: "load", timeout: 60000 });
await page.waitForTimeout(6000);
await page.evaluate(async () => {
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 8000))]);
});
// freeze animations for stable captures
await page.addStyleTag({
  content: `*, *::before, *::after { animation: none !important; transition: none !important; } html { scroll-behavior: auto !important; } canvas { visibility: hidden !important; }`,
});
// force all reveal elements visible
await page.evaluate(() => {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
});
await page.waitForTimeout(800);

const total = await page.evaluate(() => document.body.scrollHeight);
console.log(JSON.stringify({ total }));
let i = 0;
for (let y = 0; y < total; y += height) {
  await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: "instant" }), y);
  await page.waitForTimeout(1400);
  await page.screenshot({ path: `${out}-${String(i).padStart(2, "0")}.jpg`, type: "jpeg", quality: 70, timeout: 30000, animations: "disabled", caret: "hide" });
  i += 1;
  if (i > 24) break;
}
console.log(JSON.stringify({ ok: true, shots: i, errors: errors.slice(0, 10) }));
await browser.close();
