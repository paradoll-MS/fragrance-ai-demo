import type { ChoreoCtx } from "../helpers";
import { moveCursor, dwell } from "../helpers";
import { enterScene, exitScene } from "./index";

const S = "[data-scene='balance']";

/**
 * 第四章编舞(约 12.5 秒):
 * 标题 + Before 曲线进场 → 调香师滑入 → 抬手闻香 →
 * 三个想法气泡(协调/平衡/连贯)依次出现,Before/After 曲线分三步交叉过渡 →
 * 调香师点头 → 四条调整结论逐条出现 → 呼吸 → 离场
 */
export function buildChapter4(ctx: ChoreoCtx) {
  const { tl, q, q1 } = ctx;

  tl.addLabel("chapter-4", "c3-exit+=0.3");

  /* 存在性守卫:目标缺失(手机端精简)时跳过,避免 GSAP "target not found" */
  const setQ = (sel: string, vars: gsap.TweenVars, pos: string) => {
    const els = q(sel);
    if (els.length) tl.set(els, vars, pos);
  };
  const toQ = (sel: string, vars: gsap.TweenVars, pos: string) => {
    const els = q(sel);
    if (els.length) tl.to(els, vars, pos);
  };
  const to1 = (sel: string, vars: gsap.TweenVars, pos: string) => {
    const el = q1(sel);
    if (el) tl.to(el, vars, pos);
  };

  enterScene(ctx, S, "chapter-4");

  /* 初始状态:调香师在舞台左侧外待命,气泡/After 曲线/结论区隐藏 */
  const perfumer = q1(`${S} [data-c4-perfumer]`);
  if (perfumer) tl.set(perfumer, { x: -360, autoAlpha: 0 }, "chapter-4");
  setQ(
    `${S} [data-c4-bubble]`,
    { autoAlpha: 0, scale: 0.6, transformOrigin: "18% 100%" },
    "chapter-4",
  );
  const layerAfter = q1(`${S} [data-c4-layer-after]`);
  if (layerAfter) tl.set(layerAfter, { autoAlpha: 0 }, "chapter-4");
  const notesPanel = q1(`${S} [data-c4-notes]`);
  if (notesPanel) tl.set(notesPanel, { autoAlpha: 0, y: 14 }, "chapter-4");
  const adjsPanel = q1(`${S} [data-c4-adjs]`);
  if (adjsPanel) tl.set(adjsPanel, { autoAlpha: 0, y: 14 }, "chapter-4");
  setQ(`${S} [data-c4-note]`, { autoAlpha: 0, x: -10 }, "chapter-4");
  setQ(`${S} [data-c4-adj]`, { autoAlpha: 0, y: 6 }, "chapter-4");

  /* 1. 标题 + Before 曲线先出现(断裂感可见) */
  toQ(`${S} [data-fade]`, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.09 }, "chapter-4+=0.1");

  /* 2. c4-enter:调香师从左侧滑入,光标移向曲线区 */
  tl.addLabel("c4-enter", "chapter-4+=0.8");
  if (perfumer) {
    tl.to(perfumer, { x: 0, autoAlpha: 1, duration: 0.8, ease: "power2.out" }, "c4-enter");
  }
  moveCursor(ctx, `${S} [data-c4-curve-stack]`, "c4-enter+=0.2", { duration: 0.9 });

  /* 3. c4-smell:抬手,闻香纸举向鼻端 → 停顿 */
  tl.addLabel("c4-smell", "c4-enter+=1.2");
  to1(
    `${S} [data-c4-arm]`,
    { rotation: 10, y: -5, svgOrigin: "156 156", duration: 0.5, ease: "sine.inOut" },
    "c4-smell",
  );
  dwell(ctx, "c4-smell+=0.55", 0.55);

  /* 4–6. 三个气泡依次出现,Before/After 曲线分三步交叉过渡(40% → 70% → 100%) */
  const bubbles = q(`${S} [data-c4-bubble]`);
  const steps = [
    { label: "c4-bubble-1", at: "c4-smell+=1.2", before: 0.55, after: 0.4 },
    { label: "c4-bubble-2", at: "c4-bubble-1+=1.5", before: 0.25, after: 0.7 },
    { label: "c4-bubble-3", at: "c4-bubble-2+=1.5", before: 0.08, after: 1 },
  ];
  steps.forEach((st, i) => {
    tl.addLabel(st.label, st.at);
    if (bubbles[i]) {
      tl.to(
        bubbles[i],
        { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(1.5)" },
        st.label,
      );
    }
    if (i > 0 && bubbles[i - 1]) {
      tl.to(
        bubbles[i - 1],
        { autoAlpha: 0, scale: 0.85, duration: 0.22, ease: "sine.in" },
        st.label,
      );
    }
    to1(
      `${S} [data-c4-layer-before]`,
      { autoAlpha: st.before, duration: 0.7, ease: "sine.inOut" },
      `${st.label}+=0.15`,
    );
    to1(
      `${S} [data-c4-layer-after]`,
      { autoAlpha: st.after, duration: 0.7, ease: "sine.inOut" },
      `${st.label}+=0.15`,
    );
  });

  /* 气泡二期间光标朝横轴缓慢 drift,不静止 */
  moveCursor(ctx, `${S} [data-c4-axis]`, "c4-bubble-2+=0.7", { duration: 0.9 });

  /* 气泡三:After 完整呈现,调香师克制点头(0.28s,幅度 2.5px) */
  to1(
    `${S} [data-c4-head]`,
    { y: 2.5, duration: 0.14, repeat: 1, yoyo: true, ease: "sine.inOut" },
    "c4-bubble-3+=0.35",
  );
  /* 手臂稍回落,光标朝结论区 drift */
  to1(
    `${S} [data-c4-arm]`,
    { rotation: 4, y: -2, svgOrigin: "156 156", duration: 0.6, ease: "sine.inOut" },
    "c4-bubble-3+=0.9",
  );
  moveCursor(ctx, `${S} [data-c4-notes]`, "c4-bubble-3+=0.9", { duration: 1.0 });

  /* 7. c4-notes:四条结论逐条出现(每条一个叙事节拍,间隔大于成组进场 stagger) */
  tl.addLabel("c4-notes", "c4-bubble-3+=1.6");
  if (bubbles[2]) {
    tl.to(bubbles[2], { autoAlpha: 0, scale: 0.9, duration: 0.25, ease: "sine.in" }, "c4-notes+=0.1");
  }
  to1(`${S} [data-c4-notes]`, { autoAlpha: 1, y: 0, duration: 0.4 }, "c4-notes");
  to1(`${S} [data-c4-adjs]`, { autoAlpha: 1, y: 0, duration: 0.4 }, "c4-notes+=0.2");
  toQ(
    `${S} [data-c4-note]`,
    { autoAlpha: 1, x: 0, duration: 0.32, stagger: 0.45 },
    "c4-notes+=0.25",
  );
  toQ(
    `${S} [data-c4-adj]`,
    { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.3 },
    "c4-notes+=1.0",
  );

  /* 8. 呼吸 → 离场 */
  dwell(ctx, "c4-notes+=3.0", 1.2);
  tl.addLabel("c4-exit", "c4-notes+=4.4");
  exitScene(ctx, S, "c4-exit");
}
