import { chromium } from "playwright";
import fs from "node:fs";

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(`PAGEERROR ${e.message}`));
page.on("console", (m) => {
  if (m.type() === "error" && !m.text().includes("favicon")) errors.push(m.text());
});
fs.mkdirSync("/tmp/shots", { recursive: true });

await page.goto("http://localhost:3000/admin/login", { waitUntil: "load" });
await page.fill('input[type="email"]', "owner@aranya.in");
await page.fill('input[type="password"]', "AranyaOwner@2026");
await page.click('button[type="submit"]');
await page.waitForURL("**/admin", { timeout: 20000 });
await page.waitForTimeout(2500);
console.log("admin url:", page.url());
await page.screenshot({ path: "/tmp/shots/admin-overview.jpg", type: "jpeg", quality: 72 });

for (const p of ["/admin/orders", "/admin/products", "/admin/inventory", "/admin/content", "/admin/returns", "/admin/customers", "/admin/staff", "/admin/settings", "/admin/ai"]) {
  const res = await page.goto(`http://localhost:3000${p}`, { waitUntil: "load" });
  await page.waitForTimeout(600);
  console.log(p, res?.status());
}
await page.goto("http://localhost:3000/admin/orders", { waitUntil: "load" });
await page.waitForTimeout(1000);
await page.screenshot({ path: "/tmp/shots/admin-orders.jpg", type: "jpeg", quality: 72 });

// AI assistant test
await page.goto("http://localhost:3000/", { waitUntil: "load" });
await page.waitForTimeout(1500);
await page.getByRole("button", { name: /Open Aranya guide/ }).click();
await page.waitForTimeout(600);
const input = page.getByLabel("Message Aranya guide");
await input.fill("Which honey is best for tea?");
await input.press("Enter");
await page.waitForTimeout(6000);
const text = await page.locator("section[aria-label='Aranya shopping assistant']").innerText();
console.log("AI reply snippet:", text.slice(-400).replace(/\n/g, " | "));
await page.screenshot({ path: "/tmp/shots/ai-assistant.jpg", type: "jpeg", quality: 72 });

console.log(JSON.stringify({ errors: errors.slice(0, 10) }));
await browser.close();
