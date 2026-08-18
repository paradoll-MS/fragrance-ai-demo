/**
 * Playwright 验收脚本:
 * 1. 收集控制台错误/警告
 * 2. 桌面端:逐章 seek 截图 + 播放暂停恢复检查
 * 3. 手机端:逐章截图 + 水平滚动检查
 * 4. reduced-motion:静态模式截图
 * 用法: node scripts/shoot.mjs <baseURL> <outDir>
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const base = process.argv[2] ?? "http://localhost:5173";
const out = process.argv[3] ?? "shots";
mkdirSync(out, { recursive: true });

const chapters = ["chapter-1", "chapter-2", "chapter-3", "chapter-4", "chapter-5", "chapter-6"];
const consoleMsgs = [];

function attach(page, tag) {
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") consoleMsgs.push(`[${tag}] ${m.type()}: ${m.text()}`);
  });
  page.on("pageerror", (e) => consoleMsgs.push(`[${tag}] PAGEERROR: ${e.message}`));
}

const browser = await chromium.launch({ channel: "msedge" });

/* ---------- 桌面 ---------- */
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  attach(page, "desktop");
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.screenshot({ path: `${out}/d0-intro.png` });

  // 点击开始
  await page.getByRole("button", { name: "观看一次配方如何诞生" }).click();
  await page.waitForTimeout(1200);

  // 播放中:暂停/恢复检查
  await page.keyboard.press("Space");
  const t1 = await page.evaluate(() => window.__tl?.time());
  await page.waitForTimeout(600);
  const t2 = await page.evaluate(() => window.__tl?.time());
  consoleMsgs.push(`[check] 暂停后时间不变: ${t1?.toFixed(2)} vs ${t2?.toFixed(2)} → ${t1 === t2 ? "OK" : "FAIL"}`);
  await page.keyboard.press("Space");
  await page.waitForTimeout(600);
  const t3 = await page.evaluate(() => window.__tl?.time());
  consoleMsgs.push(`[check] 恢复后继续: ${t3?.toFixed(2)} > ${t1?.toFixed(2)} → ${t3 > t1 ? "OK" : "FAIL"}`);

  // 逐章截图(每章取开头+中部两个点)
  for (let i = 0; i < chapters.length; i++) {
    const label = chapters[i];
    await page.evaluate((l) => {
      const tl = window.__tl;
      tl.pause();
      tl.seek(l);
    }, label);
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${out}/d${i + 1}-start.png` });
    const mid = await page.evaluate((l) => {
      const tl = window.__tl;
      const start = tl.labels[l];
      const nextKeys = Object.keys(tl.labels).sort((a, b) => tl.labels[a] - tl.labels[b]);
      const next = nextKeys.find((k) => tl.labels[k] > start + 0.5 && k.startsWith("chapter"));
      const end = next ? tl.labels[next] : tl.duration();
      const mid = start + (end - start) * 0.62;
      tl.seek(String(mid));
      return mid;
    }, label);
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${out}/d${i + 1}-mid.png` });
    void mid;
  }

  // 总时长
  const dur = await page.evaluate(() => window.__tl?.duration());
  consoleMsgs.push(`[check] 总时长: ${dur?.toFixed(1)}s(目标 70—90s)`);

  // 重播重置检查:seek 到结尾再回 chapter-1,光标应回到输入框附近
  await page.evaluate(() => {
    const tl = window.__tl;
    tl.seek(tl.duration());
    tl.seek("chapter-1");
  });
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${out}/d-restart-c1.png` });

  // 水平滚动检查
  const hscroll = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  consoleMsgs.push(`[check] 桌面水平滚动: ${hscroll ? "FAIL" : "OK"}`);
  await page.close();
}

/* ---------- 手机 ---------- */
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  attach(page, "mobile");
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "观看一次配方如何诞生" }).click();
  await page.waitForTimeout(800);
  for (let i = 0; i < chapters.length; i++) {
    await page.evaluate((l) => {
      const tl = window.__tl;
      tl.pause();
      const start = tl.labels[l];
      const nextKeys = Object.keys(tl.labels).sort((a, b) => tl.labels[a] - tl.labels[b]);
      const next = nextKeys.find((k) => tl.labels[k] > start + 0.5 && k.startsWith("chapter"));
      tl.seek(String(start + ((next ? tl.labels[next] : tl.duration()) - start) * 0.62));
    }, chapters[i]);
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${out}/m${i + 1}.png` });
  }
  const hscroll = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  consoleMsgs.push(`[check] 手机水平滚动: ${hscroll ? "FAIL" : "OK"}`);
  await page.close();
}

/* ---------- reduced motion ---------- */
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  attach(page, "reduced");
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.screenshot({ path: `${out}/r0-static.png` });
  await page.getByRole("button", { name: /图谱反打/ }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/r1-static-c2.png` });
  await page.close();
}

await browser.close();
console.log(consoleMsgs.join("\n"));
console.log("DONE");
