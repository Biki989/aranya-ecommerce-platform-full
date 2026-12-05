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

// 1. Customer sign in
await page.goto("http://localhost:3000/login", { waitUntil: "load" });
await page.fill('input[type="email"]', "demo@aranya.in");
await page.fill('input[type="password"]', "Demo@2026");
await page.click('button[type="submit"]');
await page.waitForURL("**/account", { timeout: 20000 });
console.log("signed in:", page.url());

// 2. Add product
await page.goto("http://localhost:3000/product/wild-forest-honey", { waitUntil: "load" });
await page.waitForTimeout(1200);
await page.getByRole("button", { name: "Add to bag" }).first().click();
await page.waitForTimeout(1200);
await page.screenshot({ path: "/tmp/shots/cart-drawer.jpg", type: "jpeg", quality: 72 });
console.log("cart count badge:", await page.locator('button[aria-label*="Open bag"]').innerText());

// 3. Checkout
await page.getByRole("link", { name: /Checkout/ }).first().click();
await page.waitForURL("**/checkout", { timeout: 20000 });
await page.waitForTimeout(1000);
await page.fill('input[type="email"]', "demo@aranya.in");
const textInputs = page.locator('input.field');
// Fill by placeholder/autocomplete
await page.fill('input[autocomplete="name"]', "Ananya Iyer");
await page.fill('input[autocomplete="tel"]', "9845012345");
await page.fill('input[autocomplete="address-line1"]', "14, 3rd Cross, Indiranagar");
await page.fill('input[autocomplete="address-level2"]', "Bengaluru");
await page.selectOption("select.field", "Karnataka");
const pin = page.locator('input[autocomplete="postal-code"]');
await pin.fill("560038");
await pin.blur();
await page.waitForTimeout(1200);
await page.screenshot({ path: "/tmp/shots/checkout.jpg", type: "jpeg", quality: 72 });

// 4. Place order
await page.getByRole("button", { name: /Place COD order|Pay ₹/ }).click();
await page.waitForTimeout(2500);
const simVisible = await page.getByText("Development payment simulator").isVisible().catch(() => false);
console.log("simulator visible:", simVisible);
await page.screenshot({ path: "/tmp/shots/checkout-payment.jpg", type: "jpeg", quality: 72 });

if (simVisible) {
  await page.getByRole("button", { name: /Simulate successful payment/ }).click();
  await page.waitForURL("**/order/**", { timeout: 25000 });
  await page.waitForTimeout(1500);
  console.log("order page:", page.url());
  await page.waitForTimeout(800);
  const badge = await page.locator('button[aria-label*="Open bag"]').innerText().catch(() => "?");
  console.log("bag badge after payment:", badge);
  await page.screenshot({ path: "/tmp/shots/order-confirmation.jpg", type: "jpeg", quality: 72 });
  const invoiceLink = page.locator('a[href*="/invoice"]').first();
  const href = await invoiceLink.getAttribute("href");
  const res = await page.request.get(`http://localhost:3000${href}`);
  console.log("invoice status:", res.status(), "type:", res.headers()["content-type"], "bytes:", (await res.body()).length);
}

console.log(JSON.stringify({ errors: errors.slice(0, 8) }));
await browser.close();
