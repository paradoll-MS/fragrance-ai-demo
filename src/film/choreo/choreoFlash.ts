import type { ChoreoCtx } from "../helpers";
import { measureSelector, moveCursor, moveAndClick, countTo, dwell } from "../helpers";
import { enterScene, exitScene } from "./index";

const S = "[data-scene='flash']";

/**
 * 第三章编舞(约 12.3 秒):
 * 进场 → 点击「配方可制造性」→ 配方表逐行出现(光标朝「预测」漂移)
 * → 点击「预测」,82°C 滚动 + 结果逐条出现 + 敏感行高亮
 * → 工艺 9 步逐步出现(光标缓慢下移)→ processWhy / previewNote → 呼吸 → 离场
 */
export function buildChapter3(ctx: ChoreoCtx) {
  const { tl, q, q1 } = ctx;

  tl.addLabel("chapter-3", "c2-exit+=0.3");

  /* 初始状态(reduced-motion 静态模式下 CSS 默认全部可见) */
  enterScene(ctx, S, "chapter-3");
  tl.set(q1(`${S} [data-c3-panel]`), { autoAlpha: 0, y: 16 }, "chapter-3");
  tl.set(q1(`${S} [data-c3-predict]`), { autoAlpha: 0 }, "chapter-3");
  tl.set(q1(`${S} [data-c3-flash-body]`), { autoAlpha: 0 }, "chapter-3");
  tl.set(q1(`${S} [data-c3-why]`), { autoAlpha: 0, y: 8 }, "chapter-3");
  tl.set(q1(`${S} [data-c3-note]`), { autoAlpha: 0 }, "chapter-3");
  const ings = q(`${S} [data-c3-ing]`);
  if (ings.length) tl.set(ings, { autoAlpha: 0, x: -10 }, "chapter-3");
  const metas = q(`${S} [data-c3-meta]`);
  if (metas.length) tl.set(metas, { autoAlpha: 0, y: 8 }, "chapter-3");
  const steps = q(`${S} [data-c3-step]`);
  if (steps.length) tl.set(steps, { autoAlpha: 0, y: 10 }, "chapter-3");

  /* 标题 + 顶部小结进场 */
  tl.to(q(`${S} [data-fade]`), { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.09 }, "chapter-3+=0.1");

  /* 点击「配方可制造性」,打开面板 */
  tl.addLabel("c3-open", "chapter-3+=0.6");
  moveAndClick(ctx, `${S} [data-c3-open]`, "c3-open", { duration: 0.7 });
  tl.to(q1(`${S} [data-c3-panel]`), { autoAlpha: 1, y: 0, duration: 0.45 }, "c3-open+=0.5");

  /* 配方表逐行 stagger;等待期间光标朝「预测」漂移约 28% */
  tl.addLabel("c3-formula", "c3-open+=0.65");
  if (ings.length) {
    tl.to(ings, { autoAlpha: 1, x: 0, duration: 0.28, stagger: 0.065 }, "c3-formula+=0.05");
  }
  tl.to(q1(`${S} [data-c3-predict]`), { autoAlpha: 1, duration: 0.3 }, "c3-formula+=0.95");
  const openPos = measureSelector(ctx, `${S} [data-c3-open]`);
  const predictPos = measureSelector(ctx, `${S} [data-c3-predict]`);
  if (openPos && predictPos) {
    moveCursor(
      ctx,
      {
        x: Math.round(openPos.x + (predictPos.x - openPos.x) * 0.28),
        y: Math.round(openPos.y + (predictPos.y - openPos.y) * 0.28),
      },
      "c3-formula+=0.2",
      { duration: 1.0 },
    );
  }

  /* 点击「预测」:82°C 从 40 滚到 82,结果逐条出现,敏感原料行同步高亮 */
  tl.addLabel("c3-predict", "c3-formula+=1.5");
  moveAndClick(ctx, `${S} [data-c3-predict]`, "c3-predict", { duration: 0.6 });
  tl.to(q1(`${S} [data-c3-flash-body]`), { autoAlpha: 1, duration: 0.35 }, "c3-predict+=0.5");
  countTo(ctx, `${S} [data-c3-flashnum]`, 40, 82, "c3-predict+=0.55", { duration: 0.9 });
  const sens = q(`${S} [data-c3-ing][data-sensitive]`);
  if (sens.length) {
    tl.to(
      sens,
      {
        borderColor: "rgba(199,167,157,0.75)",
        backgroundColor: "rgba(199,167,157,0.14)",
        duration: 0.4,
        stagger: 0.12,
      },
      "c3-predict+=0.7",
    );
  }
  if (metas.length) {
    tl.to(metas, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.35 }, "c3-predict+=0.8");
  }

  /* 工艺 9 步逐步出现;光标缓慢移向工艺说明,不完全静止 */
  tl.addLabel("c3-process", "c3-predict+=2.5");
  if (steps.length) {
    tl.to(steps, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.55 }, "c3-process");
  }
  moveCursor(ctx, `${S} [data-c3-note]`, "c3-process+=0.3", { duration: 3.6 });
  tl.to(q1(`${S} [data-c3-why]`), { autoAlpha: 1, y: 0, duration: 0.35 }, "c3-process+=4.8");
  tl.to(q1(`${S} [data-c3-note]`), { autoAlpha: 1, duration: 0.3 }, "c3-process+=5.15");

  /* 呼吸后离场 */
  dwell(ctx, "c3-process+=5.6", 1.1);
  tl.addLabel("c3-exit", "c3-process+=6.8");
  exitScene(ctx, S, "c3-exit");
}
