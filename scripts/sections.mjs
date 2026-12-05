import { chromium } from "playwright";
import fs from "node:fs";

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await ctx.newPage();
await page.goto("http://localhost:3000/", { waitUntil: "load" });
await page.waitForTimeout(3500);

const height = await page.evaluate(() => document.documentElement.scrollHeight);
console.log("page height", height);
const stops = [900, 2100, 3400, 4700, 6000, 7300];
for (let i = 0; i < stops.length; i++) {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), stops[i]);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `/tmp/shots/home-s${i + 1}.jpg`, type: "jpeg", quality: 70 });
}

const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const mp = await mobile.newPage();
await mp.goto("http://localhost:3000/", { waitUntil: "load" });
await mp.waitForTimeout(2500);
await mp.screenshot({ path: "/tmp/shots/mobile-hero.jpg", type: "jpeg", quality: 70 });
await mp.evaluate(() => window.scrollTo(0, 1400));
await mp.waitForTimeout(1000);
await mp.screenshot({ path: "/tmp/shots/mobile-cats.jpg", type: "jpeg", quality: 70 });
await mp.goto("http://localhost:3000/product/wild-forest-honey", { waitUntil: "load" });
await mp.waitForTimeout(1800);
await mp.screenshot({ path: "/tmp/shots/mobile-product.jpg", type: "jpeg", quality: 70 });

console.log("done");
await browser.close();
