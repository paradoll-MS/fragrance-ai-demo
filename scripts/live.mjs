/** 真实播放验收:从头播放,每 3.5s 截一帧,捕捉播放态(非 seek)画面 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const base = process.argv[2] ?? "http://localhost:5173";
const out = process.argv[3] ?? "shots-live";
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const msgs = [];
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning") msgs.push(`${m.type()}: ${m.text()}`);
});
page.on("pageerror", (e) => msgs.push(`PAGEERROR: ${e.message}`));

await page.goto(base, { waitUntil: "domcontentloaded" });
await page.getByRole("button", { name: "观看一次配方如何诞生" }).click();

let i = 0;
let lastT = -1;
let stall = 0;
const total = await page.evaluate(() => window.__tl.duration());
while (true) {
  const t = await page.evaluate(() => window.__tl.time());
  if (t >= total - 0.2) break;
  if (t === lastT) {
    stall++;
    if (stall > 5) {
      console.log("STALLED at", t);
      break;
    }
  } else {
    stall = 0;
  }
  lastT = t;
  await page.screenshot({ path: `${out}/p${String(i).padStart(2, "0")}-t${t.toFixed(0)}.png` });
  i++;
  await page.waitForTimeout(3500);
}
await page.screenshot({ path: `${out}/p${String(i).padStart(2, "0")}-end.png` });
await browser.close();
console.log(msgs.length ? msgs.join("\n") : "console clean");
console.log("DONE", i + 1, "frames");
