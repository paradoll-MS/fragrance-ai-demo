import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("http://localhost:5173", { waitUntil: "domcontentloaded" });
await page.getByRole("button", { name: "观看一次配方如何诞生" }).click();
await page.waitForTimeout(300);
// 第1章后段(选中候选)
await page.evaluate(() => { const tl = window.__tl; tl.pause(); tl.seek(tl.labels["chapter-2"] - 1.2); });
await page.waitForTimeout(200);
await page.screenshot({ path: "shots/m1-late.png" });
// 第3章中段
await page.evaluate(() => { const tl = window.__tl; tl.seek(tl.labels["chapter-3"] + 6); });
await page.waitForTimeout(200);
await page.screenshot({ path: "shots/m3-mid.png" });
// 第6章结尾
await page.evaluate(() => { const tl = window.__tl; tl.seek(tl.duration() - 0.5); });
await page.waitForTimeout(200);
await page.screenshot({ path: "shots/m6-end.png" });
await browser.close();
console.log("OK");
