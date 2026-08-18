import type { ChoreoCtx } from "../helpers";
import { moveCursor, clickAt, moveAndClick, typeInto, countTo, dwell } from "../helpers";
import { enterScene } from "./index";
import { CH6 } from "../../demoData";

const S = "[data-scene='v0']";

/** 机器五条条带(scaleX)与读数(%)在两次运行中的取值 */
const FILL_V0_MID = [0.32, 0.4, 0.35, 0.22, 0.3];
const FILL_V0 = [0.56, 0.63, 0.59, 0.38, 0.47];
const FILL_V1_MID = [0.62, 0.46, 0.5, 0.44, 0.4];
const FILL_V1 = [0.72, 0.86, 0.34, 0.53, 0.47];
const NUM_V0 = [18, 22, 20, 12, 16];
const NUM_V1 = [24, 30, 12, 18, 16];

/**
 * 第六章编舞(约 15.8 秒,最后一章,定格收尾,无 exitScene):
 * 输入画面 → 嗅觉结构 7 条 → 机器运行 + 打印 V0 → 闻后摇头「太甜了。」
 * → 配方目标 4 条 → 机器再运行 + Delta 5 行 + 打印 V1 → 双点头 → 结尾文案 + DISCLAIMER
 */
export function buildChapter6(ctx: ChoreoCtx) {
  const { tl, q, q1 } = ctx;

  tl.addLabel("chapter-6", "c5-exit+=0.3");

  /* ---------------- 初始状态(全部由编舞层设置) ---------------- */
  enterScene(ctx, S, "chapter-6");
  tl.set(q1(`${S} [data-c6-machine]`), { autoAlpha: 0, y: 14 }, "chapter-6");
  tl.set(q(`${S} [data-c6-fill]`), { scaleX: 0 }, "chapter-6");
  tl.set(q1(`${S} [data-c6-structure]`), { autoAlpha: 0, y: 14 }, "chapter-6");
  tl.set(q(`${S} [data-c6-struct-row]`), { autoAlpha: 0, x: -8 }, "chapter-6");
  tl.set(q1(`${S} [data-c6-goals]`), { autoAlpha: 0, y: 14 }, "chapter-6");
  tl.set(q(`${S} [data-c6-goal-row]`), { autoAlpha: 0, x: -8 }, "chapter-6");
  tl.set(q1(`${S} [data-c6-delta]`), { autoAlpha: 0, y: 14 }, "chapter-6");
  tl.set(q(`${S} [data-c6-delta-row]`), { autoAlpha: 0, x: -8 }, "chapter-6");
  tl.set(q1(`${S} [data-c6-v0]`), { autoAlpha: 0, y: -58, scale: 0.96 }, "chapter-6");
  tl.set(q1(`${S} [data-c6-v1]`), { autoAlpha: 0, y: -58, scale: 0.96 }, "chapter-6");
  tl.set(q1(`${S} [data-c6-feedback]`), { autoAlpha: 0, y: 8, scale: 0.97 }, "chapter-6");
  tl.set(q1(`${S} [data-c6-closing]`), { autoAlpha: 0 }, "chapter-6");
  tl.set(q(`${S} [data-c6-close-line]`), { autoAlpha: 0, y: 18 }, "chapter-6");
  tl.set(q1(`${S} [data-c6-disclaimer]`), { autoAlpha: 0 }, "chapter-6");
  tl.set(q1(`${S} [data-c6-caret]`), { autoAlpha: 0 }, "chapter-6");

  /* 手机端精简布局不含调香师,先判空 */
  const person = q1(`${S} [data-c6-person]`);
  const personHead = q1(`${S} [data-c6-person-head]`);
  const perfumerHead = q1(`${S} [data-c6-perfumer-head]`);
  if (personHead) tl.set(personHead, { transformOrigin: "50% 88%" }, "chapter-6");
  if (perfumerHead) tl.set(perfumerHead, { transformOrigin: "50% 88%" }, "chapter-6");

  /* 标题 + 普通人 + 输入面板进场 */
  tl.to(q(`${S} [data-fade]`), { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.09 }, "chapter-6+=0.1");

  /* ---------------- c6-type:点击输入框并逐字输入 ---------------- */
  tl.addLabel("c6-type", "chapter-6+=0.55");
  moveAndClick(ctx, `${S} [data-c6-input]`, "c6-type", { duration: 0.55, pause: 0.28 });
  tl.set(q1(`${S} [data-c6-placeholder]`), { autoAlpha: 0 }, "c6-type+=0.38");
  tl.set(q1(`${S} [data-c6-caret]`), { autoAlpha: 1 }, "c6-type+=0.38");
  typeInto(ctx, `${S} [data-c6-typed]`, CH6.userInput, "c6-type+=0.5", { charsPerSec: 16 });
  const typeEnd = 0.5 + CH6.userInput.length / 16;
  tl.to(q1(`${S} [data-c6-caret]`), { autoAlpha: 0, duration: 0.15 }, `c6-type+=${(typeEnd + 0.1).toFixed(2)}`);

  /* ---------------- c6-structure:画面 → 嗅觉结构 7 条 ---------------- */
  tl.addLabel("c6-structure", `c6-type+=${(typeEnd + 0.4).toFixed(2)}`);
  tl.to(q1(`${S} [data-c6-structure]`), { autoAlpha: 1, y: 0, duration: 0.4 }, "c6-structure");
  tl.to(
    q(`${S} [data-c6-struct-row]`),
    { autoAlpha: 1, x: 0, duration: 0.28, stagger: 0.07 },
    "c6-structure+=0.15",
  );
  tl.to(q1(`${S} [data-c6-machine]`), { autoAlpha: 1, y: 0, duration: 0.45 }, "c6-structure+=0.3");
  /* 光标朝机器 drift,不静止 */
  moveCursor(ctx, `${S} [data-c6-machine]`, "c6-structure+=0.55", { duration: 0.7 });

  /* ---------------- c6-run-v0:机器运转 → 打印 Formula V0 ---------------- */
  tl.addLabel("c6-run-v0", "c6-structure+=1.45");
  tl.set(q1(`${S} [data-c6-status]`), { textContent: "组合中…" }, "c6-run-v0");
  tl.to(
    q(`${S} [data-c6-fill]`),
    { scaleX: (i: number) => FILL_V0_MID[i], duration: 0.3, stagger: 0.04, ease: "sine.inOut" },
    "c6-run-v0",
  );
  tl.to(
    q(`${S} [data-c6-fill]`),
    { scaleX: (i: number) => FILL_V0[i], duration: 0.36, stagger: 0.04 },
    "c6-run-v0+=0.34",
  );
  NUM_V0.forEach((to, i) => {
    countTo(ctx, `${S} [data-c6-num='${i}']`, 0, to, "c6-run-v0+=0.34", {
      duration: 0.5,
      format: (v) => `${Math.round(v)}%`,
    });
  });
  tl.set(q1(`${S} [data-c6-status]`), { textContent: "已生成小样" }, "c6-run-v0+=0.85");
  /* 打印:小样卡从出卡口向下滑出 */
  tl.to(
    q1(`${S} [data-c6-v0]`),
    { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: "power2.out" },
    "c6-run-v0+=0.9",
  );

  /* ---------------- c6-taste:闻 V0 → 摇头 →「太甜了。」 ---------------- */
  tl.addLabel("c6-taste", "c6-run-v0+=1.65");
  moveCursor(ctx, `${S} [data-c6-v0]`, "c6-taste", { duration: 0.5 });
  clickAt(ctx, `${S} [data-c6-v0]`, "c6-taste+=0.35");
  /* 小样卡递向普通人,人物凑近 */
  tl.to(q1(`${S} [data-c6-v0]`), { x: -30, y: -8, rotation: -2, duration: 0.4 }, "c6-taste+=0.4");
  if (person) tl.to(person, { x: 14, duration: 0.4 }, "c6-taste+=0.45");
  /* 停顿闻香后摇头 */
  if (personHead) {
    tl.to(personHead, { rotation: 5, duration: 0.13, ease: "sine.inOut" }, "c6-taste+=1.05")
      .to(personHead, { rotation: -5, duration: 0.17, ease: "sine.inOut" }, "c6-taste+=1.18")
      .to(personHead, { rotation: 3, duration: 0.13, ease: "sine.inOut" }, "c6-taste+=1.35")
      .to(personHead, { rotation: 0, duration: 0.15, ease: "sine.out" }, "c6-taste+=1.48");
  }
  tl.to(q1(`${S} [data-c6-feedback]`), { autoAlpha: 1, y: 0, scale: 1, duration: 0.35 }, "c6-taste+=1.3");
  /* 卡片与人物归位 */
  tl.to(q1(`${S} [data-c6-v0]`), { x: 0, y: 0, rotation: 0, duration: 0.4 }, "c6-taste+=1.8");
  if (person) tl.to(person, { x: 0, duration: 0.4 }, "c6-taste+=1.8");

  /* ---------------- c6-goals:反馈 → 配方目标 4 条 ---------------- */
  tl.addLabel("c6-goals", "c6-taste+=2.1");
  tl.to(q1(`${S} [data-c6-goals]`), { autoAlpha: 1, y: 0, duration: 0.4 }, "c6-goals");
  tl.to(
    q(`${S} [data-c6-goal-row]`),
    { autoAlpha: 1, x: 0, duration: 0.3, stagger: 0.1 },
    "c6-goals+=0.15",
  );
  moveCursor(ctx, `${S} [data-c6-goals]`, "c6-goals+=0.25", { duration: 0.6 });

  /* ---------------- c6-run-v1:再次运行 + Delta + 打印 Formula V1 ---------------- */
  tl.addLabel("c6-run-v1", "c6-goals+=1.15");
  tl.set(q1(`${S} [data-c6-status]`), { textContent: "再次组合…" }, "c6-run-v1");
  tl.to(
    q(`${S} [data-c6-fill]`),
    { scaleX: (i: number) => FILL_V1_MID[i], duration: 0.3, stagger: 0.04, ease: "sine.inOut" },
    "c6-run-v1",
  );
  tl.to(
    q(`${S} [data-c6-fill]`),
    { scaleX: (i: number) => FILL_V1[i], duration: 0.36, stagger: 0.04 },
    "c6-run-v1+=0.34",
  );
  NUM_V1.forEach((to, i) => {
    countTo(ctx, `${S} [data-c6-num='${i}']`, NUM_V0[i], to, "c6-run-v1+=0.34", {
      duration: 0.5,
      format: (v) => `${Math.round(v)}%`,
    });
  });
  tl.set(q1(`${S} [data-c6-status]`), { textContent: "已生成修订小样" }, "c6-run-v1+=0.85");
  /* Delta 面板逐行出现 */
  tl.to(q1(`${S} [data-c6-delta]`), { autoAlpha: 1, y: 0, duration: 0.4 }, "c6-run-v1+=0.55");
  tl.to(
    q(`${S} [data-c6-delta-row]`),
    { autoAlpha: 1, x: 0, duration: 0.28, stagger: 0.1 },
    "c6-run-v1+=0.7",
  );
  tl.to(
    q1(`${S} [data-c6-v1]`),
    { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: "power2.out" },
    "c6-run-v1+=1.0",
  );

  /* ---------------- c6-nod:停顿后轻轻点头,调香师同步微点头 ---------------- */
  tl.addLabel("c6-nod", "c6-run-v1+=1.65");
  moveCursor(ctx, `${S} [data-c6-v1]`, "c6-nod", { duration: 0.45 });
  clickAt(ctx, `${S} [data-c6-v1]`, "c6-nod+=0.32");
  if (person) tl.to(person, { x: 14, duration: 0.35 }, "c6-nod+=0.35");
  /* 停顿一下,再点头 */
  if (personHead) {
    tl.to(personHead, { rotation: 4, y: 2, duration: 0.22, ease: "sine.inOut" }, "c6-nod+=1.0")
      .to(personHead, { rotation: 0, y: 0, duration: 0.26, ease: "sine.out" }, "c6-nod+=1.22");
  }
  if (perfumerHead) {
    tl.to(perfumerHead, { rotation: 3, y: 1.5, duration: 0.22, ease: "sine.inOut" }, "c6-nod+=1.08")
      .to(perfumerHead, { rotation: 0, y: 0, duration: 0.26, ease: "sine.out" }, "c6-nod+=1.3");
  }
  if (person) tl.to(person, { x: 0, duration: 0.35 }, "c6-nod+=1.55");

  /* ---------------- c6-closing:三句文案 + DISCLAIMER,定格结束 ---------------- */
  tl.addLabel("c6-closing", "c6-nod+=1.7");
  tl.to(q1(`${S} [data-c6-closing]`), { autoAlpha: 1, duration: 0.5 }, "c6-closing");
  tl.to(
    q(`${S} [data-c6-close-line]`),
    { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.42 },
    "c6-closing+=0.3",
  );
  tl.to(q1(`${S} [data-c6-disclaimer]`), { autoAlpha: 1, duration: 0.4 }, "c6-closing+=1.75");
  /* 光标任务完成,安静退场 */
  const cursor = q1("[data-film-cursor]");
  if (cursor) tl.to(cursor, { autoAlpha: 0, duration: 0.5 }, "c6-closing+=0.35");
  /* 留白后自然结束,不 exitScene */
  dwell(ctx, "c6-closing+=2.15", 1.3);
}
