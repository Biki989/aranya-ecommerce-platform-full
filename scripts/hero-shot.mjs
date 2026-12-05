import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3000/", { waitUntil: "load" });
await page.waitForTimeout(4000);
await page.screenshot({ path: "/tmp/shots/hero-final.jpg", type: "jpeg", quality: 75 });
await browser.close();
