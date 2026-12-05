import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto("http://localhost:3000/", { waitUntil: "load" });
await page.waitForTimeout(1500);
const hrefs = await page.evaluate(() => Array.from(document.querySelectorAll('a[href^="/"]')).map(a => a.getAttribute("href")));
const uniq = [...new Set(hrefs)].filter(h => h && !h.startsWith("/api") && !h.includes("logout"));
const results = [];
for (const href of uniq) {
  const res = await page.request.get(`http://localhost:3000${href}`, { maxRedirects: 0 });
  results.push({ href, status: res.status() });
}
console.log(JSON.stringify({ total: uniq.length, bad: results.filter(r => r.status >= 400) }, null, 2));
const sm = await page.request.get("http://localhost:3000/sitemap.xml");
const rb = await page.request.get("http://localhost:3000/robots.txt");
console.log("sitemap", sm.status(), "robots", rb.status());
await browser.close();
