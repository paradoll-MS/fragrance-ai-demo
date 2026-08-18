/** 键盘与章节跳转验收 */
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://localhost:5173";
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const msgs = [];
page.on("pageerror", (e) => msgs.push(`PAGEERROR: ${e.message}`));
await page.goto(base, { waitUntil: "domcontentloaded" });
await page.getByRole("button", { name: "观看一次配方如何诞生" }).click();
await page.waitForTimeout(500);

// 数字键跳转到第 4 章(暂停态 seek)
await page.keyboard.press("Space"); // 暂停
await page.keyboard.press("4");
await page.waitForTimeout(300);
const nav4 = await page.evaluate(() => document.querySelector('.chapter-tab[aria-current="true"]')?.textContent);
console.log("跳章4 导航高亮:", nav4?.trim(), nav4?.includes("04") ? "OK" : "FAIL");
const sc4 = await page.evaluate(() => {
  const el = document.querySelector("[data-scene='balance']");
  return el ? getComputedStyle(el).visibility : "missing";
});
console.log("第4章场景可见:", sc4, sc4 === "visible" ? "OK" : "FAIL");

// ArrowRight → 第 5 章
await page.keyboard.press("ArrowRight");
await page.waitForTimeout(300);
const nav5 = await page.evaluate(() => document.querySelector('.chapter-tab[aria-current="true"]')?.textContent);
console.log("ArrowRight→5:", nav5?.trim(), nav5?.includes("05") ? "OK" : "FAIL");

// ArrowLeft ×2 → 第 3 章
await page.keyboard.press("ArrowLeft");
await page.keyboard.press("ArrowLeft");
await page.waitForTimeout(300);
const nav3 = await page.evaluate(() => document.querySelector('.chapter-tab[aria-current="true"]')?.textContent);
console.log("ArrowLeft×2→3:", nav3?.trim(), nav3?.includes("03") ? "OK" : "FAIL");

// R 重播:应回到 chapter-1 并播放
await page.keyboard.press("r");
await page.waitForTimeout(800);
const t = await page.evaluate(() => window.__tl.time());
const nav1 = await page.evaluate(() => document.querySelector('.chapter-tab[aria-current="true"]')?.textContent);
console.log("R 重播: t=", t.toFixed(2), "nav:", nav1?.trim(), t > 0.3 && nav1?.includes("01") ? "OK" : "FAIL");

// 点击章节 tab(播放中跳转,应继续播放)
await page.getByRole("button", { name: /图谱反打/ }).click();
await page.waitForTimeout(600);
const t2 = await page.evaluate(() => window.__tl.time());
const playing = await page.evaluate(() => !window.__tl.paused());
console.log("播放中点击跳章: t=", t2.toFixed(2), "playing=", playing, t2 > 14 && playing ? "OK" : "FAIL");

// 暂停时 CSS 动画应停:is-paused 类
await page.keyboard.press("Space");
const pausedClass = await page.evaluate(() => document.querySelector(".stage")?.classList.contains("is-paused"));
console.log("暂停加 is-paused 类:", pausedClass ? "OK" : "FAIL");

console.log(msgs.length ? msgs.join("\n") : "no page errors");
await browser.close();
console.log("DONE");
