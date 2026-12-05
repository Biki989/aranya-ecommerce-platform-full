import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await page.goto("http://localhost:3000/", { waitUntil: "load" });
await page.waitForTimeout(3000);
await page.evaluate(() => window.scrollTo(0, 2100));
await page.waitForTimeout(1500);
console.log(await page.evaluate(() => ({
  y: window.scrollY,
  header: document.querySelector("header")?.getBoundingClientRect().top,
  main: document.querySelector("main")?.getBoundingClientRect().top,
  bodyH: document.body.scrollHeight,
  htmlH: document.documentElement.scrollHeight,
  atPoint: document.elementFromPoint(700, 500)?.tagName,
})));
console.log("errors", errors.slice(0, 5));
await page.screenshot({ path: "/tmp/shots/debug-2100.jpg", type: "jpeg", quality: 70 });
await browser.close();
