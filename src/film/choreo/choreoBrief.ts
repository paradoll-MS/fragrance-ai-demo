import type { ChoreoCtx } from "../helpers";
import { moveCursor, clickAt, typeInto, dwell } from "../helpers";
import { enterScene, exitScene } from "./index";
import { CH1, CH1_PICK } from "../../demoData";

const S = "[data-scene='brief']";

/**
 * 第一章编舞(约 14 秒):
 * 光标进入 → 点击输入框 → 逐字输入 → 展开专业需求 → 检索结果分组 → 滚动查看 → 选中改香基底
 */
export function buildChapter1(ctx: ChoreoCtx) {
  const { tl, q, q1, isMobile } = ctx;

  tl.addLabel("chapter-1");

  /* 初始状态 */
  enterScene(ctx, S, "chapter-1");
  tl.set(q1(`${S} [data-c1-expand]`), { autoAlpha: 0, y: 14 }, "chapter-1");
  tl.set(q1(`${S} [data-c1-results]`), { autoAlpha: 0, y: 14 }, "chapter-1");
  tl.set(q(`${S} [data-c1-expand-row]`), { autoAlpha: 0, x: -10 }, "chapter-1");
  tl.set(q(`${S} [data-c1-cand]`), { autoAlpha: 0, y: 16 }, "chapter-1");
  tl.set(q(`${S} .brief-group`), { autoAlpha: 0 }, "chapter-1");
  tl.set(q1(`${S} [data-c1-caret]`), { autoAlpha: 0 }, "chapter-1");
  tl.set(q1(`${S} [data-c1-pricenote]`), { autoAlpha: 0 }, "chapter-1");
  tl.set(q1(`${S} [data-c1-rebase]`), { autoAlpha: 0 }, "chapter-1");
  tl.set(q(`${S} [data-c1-cand]`), { borderColor: "rgba(39,51,46,0.14)" }, "chapter-1");

  /* 标题与输入面板 */
  tl.to(q(`${S} [data-fade]`), { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.09 }, "chapter-1+=0.1");

  /* 光标进入并点击输入框 */
  tl.addLabel("c1-move-in", "chapter-1+=0.4");
  moveCursor(ctx, `${S} [data-c1-input]`, "c1-move-in", { duration: 0.95 });
  clickAt(ctx, `${S} [data-c1-input]`, "c1-focus");
  tl.set(q1(`${S} [data-c1-placeholder]`), { autoAlpha: 0 }, "c1-focus+=0.12");
  tl.set(q1(`${S} [data-c1-caret]`), { autoAlpha: 1 }, "c1-focus+=0.12");

  /* 逐字输入(33 字,约 2.4 秒,匀速) */
  tl.addLabel("c1-type", "c1-focus+=0.35");
  typeInto(ctx, `${S} [data-c1-typed]`, CH1.briefInput, "c1-type", { charsPerSec: 14 });
  const typeDur = CH1.briefInput.length / 14;

  /* 展开为专业需求 */
  tl.addLabel("c1-expand", `c1-type+=${(typeDur + 0.5).toFixed(2)}`);
  tl.to(q1(`${S} [data-c1-caret]`), { autoAlpha: 0, duration: 0.15 }, "c1-expand");
  tl.to(q1(`${S} [data-c1-expand]`), { autoAlpha: 1, y: 0, duration: 0.4 }, "c1-expand");
  tl.to(
    q(`${S} [data-c1-expand-row]`),
    { autoAlpha: 1, x: 0, duration: 0.32, stagger: 0.12 },
    "c1-expand+=0.1",
  );
  tl.to(q1(`${S} [data-c1-pricenote]`), { autoAlpha: 1, duration: 0.35 }, "c1-expand+=1.1");
  dwell(ctx, "c1-expand+=1.2", isMobile ? 0.6 : 1.0);

  /* 检索结果:候选逐个出现,分组标签随之 */
  tl.addLabel("c1-results", "c1-expand+=2.0");
  tl.to(q1(`${S} [data-c1-results]`), { autoAlpha: 1, y: 0, duration: 0.4 }, "c1-results");
  tl.to(q1(`${S} [data-c1-group-direct]`), { autoAlpha: 1, duration: 0.3 }, "c1-results");
  tl.to(
    q(`${S} [data-c1-cand]`),
    { autoAlpha: 1, y: 0, duration: 0.3, stagger: isMobile ? 0.22 : 0.11 },
    "c1-results+=0.15",
  );
  tl.to(
    q(`${S} .brief-group`),
    { autoAlpha: 1, duration: 0.3, stagger: 0.3 },
    "c1-results+=0.6",
  );

  /* 光标滚动查看列表 */
  const scroller = q1(`${S} [data-c1-scroll]`);
  if (scroller) {
    tl.addLabel("c1-scroll", "c1-results+=1.6");
    moveCursor(ctx, `${S} [data-c1-scroll]`, "c1-scroll", { duration: 0.55 });
    tl.to(scroller, { scrollTop: isMobile ? 300 : 420, duration: 1.0, ease: "sine.inOut" }, "c1-scroll+=0.4");
  }

  /* 选中「香水品类但气味最符合」的候选 */
  tl.addLabel("c1-pick", "c1-scroll+=1.7");
  moveCursor(ctx, `${S} [data-c1-cand='${CH1_PICK}']`, "c1-pick", { duration: 0.6 });
  clickAt(ctx, `${S} [data-c1-cand='${CH1_PICK}']`, "c1-pick+=0.35");
  tl.to(
    q1(`${S} [data-c1-cand='${CH1_PICK}']`),
    { borderColor: "rgba(180,155,114,0.8)", backgroundColor: "rgba(180,155,114,0.1)", duration: 0.3 },
    "c1-pick+=0.4",
  );
  tl.to(q1(`${S} [data-c1-rebase]`), { autoAlpha: 1, duration: 0.3 }, "c1-pick+=0.6");

  /* 点击「以此为基底改香」 */
  tl.addLabel("c1-rebase", "c1-pick+=1.2");
  moveCursor(ctx, `${S} [data-c1-rebase]`, "c1-rebase", { duration: 0.45 });
  clickAt(ctx, `${S} [data-c1-rebase]`, "c1-rebase+=0.32");
  dwell(ctx, "c1-rebase+=0.5", 1.1);

  /* 离场 */
  tl.addLabel("c1-exit", "c1-rebase+=1.7");
  exitScene(ctx, S, "c1-exit");
}
