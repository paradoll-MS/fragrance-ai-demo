import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage();
await page.goto("http://localhost:5173", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1500);
const labels = await page.evaluate(() => window.__tl.labels);
console.log(JSON.stringify(labels, null, 0));
await browser.close();
