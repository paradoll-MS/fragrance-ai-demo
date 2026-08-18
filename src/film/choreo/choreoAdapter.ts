import type { ChoreoCtx } from "../helpers";
import { moveCursor, clickAt, dwell, measureSelector } from "../helpers";
import { enterScene, exitScene } from "./index";

const S = "[data-scene='adapter']";

/**
 * 第五章编舞(约 13 秒):
 * 拖拽「香水应用」配方卡进入个护适配器 → 8 项检查逐项打勾 →
 * 左右版本对照与 6 项调整逐行出现 → 开瓶闻感 / 冲洗后闻感两条曲线依次描画 → 离场
 */
export function buildChapter5(ctx: ChoreoCtx) {
  const { tl, q, q1, isMobile } = ctx;

  tl.addLabel("chapter-5", "c4-exit+=0.3");

  /* ---------- 初始状态 ---------- */
  enterScene(ctx, S, "chapter-5");
  const panels = [
    q1(`${S} [data-c5-checks]`),
    q1(`${S} [data-c5-left]`),
    q1(`${S} [data-c5-right]`),
    q1(`${S} [data-c5-curves]`),
  ].filter((el): el is HTMLElement => el != null);
  tl.set(panels, { autoAlpha: 0, y: 16 }, "chapter-5");
  tl.set(q(`${S} [data-c5-check]`), { autoAlpha: 0, x: -10 }, "chapter-5");
  tl.set(q(`${S} [data-c5-adjust]`), { autoAlpha: 0, y: 10 }, "chapter-5");
  /* pathLength=1:dash 描画的初始态(未画出) */
  tl.set(q(`${S} [data-c5-tick] path`), { attr: { "stroke-dasharray": 1, "stroke-dashoffset": 1 } }, "chapter-5");
  tl.set(
    q(`${S} [data-c5-curve-open], ${S} [data-c5-curve-dry]`),
    { attr: { "stroke-dasharray": 1, "stroke-dashoffset": 1 } },
    "chapter-5",
  );
  const loaded = q1(`${S} [data-c5-loaded]`);
  if (loaded) tl.set(loaded, { autoAlpha: 0 }, "chapter-5");

  /* 进场:标题 + 配方卡 + 适配器容器 + 底部说明(data-fade) */
  tl.to(q(`${S} [data-fade]`), { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.1 }, "chapter-5+=0.1");

  /* ---------- c5-drag:点击按住配方卡,沿弧线拖入适配器 ---------- */
  tl.addLabel("c5-drag", "chapter-5+=0.9");
  moveCursor(ctx, `${S} [data-c5-card]`, "c5-drag", { duration: 0.8 });
  clickAt(ctx, `${S} [data-c5-card]`, "c5-drag+=0.85");

  const card = q1(`${S} [data-c5-card]`);
  const cursor = q1("[data-film-cursor]");
  const cardPos = measureSelector(ctx, `${S} [data-c5-card]`);
  const adapterPos = measureSelector(ctx, `${S} [data-c5-adapter]`);
  if (card && cursor && cardPos && adapterPos) {
    const dx = adapterPos.x - cardPos.x;
    const dy = adapterPos.y - cardPos.y;
    const dip = isMobile ? 16 : 26; // 中途略下沉再抬起
    /* 点击按住 */
    tl.to(cursor, { scale: 0.82, duration: 0.12, ease: "power2.out" }, "c5-drag+=1.12");
    /* 卡与光标同一 label、相同时长,两段 tween 拼出下沉弧线(共 0.9s) */
    tl.to(card, { x: dx * 0.5, y: dy * 0.5 + dip, duration: 0.45, ease: "sine.inOut" }, "c5-drag+=1.25");
    tl.to(
      cursor,
      { x: cardPos.x + dx * 0.5, y: cardPos.y + dy * 0.5 + dip, duration: 0.45, ease: "sine.inOut" },
      "c5-drag+=1.25",
    );
    tl.to(card, { x: dx, y: dy, duration: 0.45, ease: "sine.inOut" }, "c5-drag+=1.7");
    tl.to(cursor, { x: adapterPos.x, y: adapterPos.y, duration: 0.45, ease: "sine.inOut" }, "c5-drag+=1.7");
    /* 落入:卡淡出,光标松开 */
    tl.to(card, { autoAlpha: 0, scale: 0.9, duration: 0.3, ease: "sine.in" }, "c5-drag+=2.2");
    tl.to(cursor, { scale: 1, duration: 0.18, ease: "back.out(2)" }, "c5-drag+=2.2");
  }
  /* 适配器接收:边框变实并发光 */
  const adapter = q1(`${S} [data-c5-adapter]`);
  if (adapter) {
    tl.set(adapter, { borderStyle: "solid" }, "c5-drag+=2.2");
    tl.to(
      adapter,
      {
        borderColor: "rgba(180,155,114,0.75)",
        boxShadow: "0 0 0 4px rgba(180,155,114,0.16), 0 1px 2px rgba(39,51,46,0.05)",
        duration: 0.35,
      },
      "c5-drag+=2.2",
    );
  }
  const hint = q1(`${S} [data-c5-adapter-hint]`);
  if (hint) tl.to(hint, { autoAlpha: 0, duration: 0.22 }, "c5-drag+=2.2");
  if (loaded) tl.to(loaded, { autoAlpha: 1, duration: 0.3 }, "c5-drag+=2.4");

  /* ---------- c5-checks:8 项检查逐项出现并打勾(每项约 0.42s) ---------- */
  tl.addLabel("c5-checks", "c5-drag+=2.8");
  const checksPanel = q1(`${S} [data-c5-checks]`);
  if (checksPanel) tl.to(checksPanel, { autoAlpha: 1, y: 0, duration: 0.4 }, "c5-checks");
  tl.to(q(`${S} [data-c5-check]`), { autoAlpha: 1, x: 0, duration: 0.28, stagger: 0.42 }, "c5-checks+=0.2");
  tl.to(
    q(`${S} [data-c5-tick] path`),
    { attr: { "stroke-dashoffset": 0 }, duration: 0.22, ease: "power1.out", stagger: 0.42 },
    "c5-checks+=0.32",
  );
  /* 检查期间光标不完全静止:沿列表向下,随后朝版本卡 drift */
  moveCursor(ctx, `${S} [data-c5-checks]`, "c5-checks+=0.5", { duration: 1.3 });
  moveCursor(ctx, `${S} [data-c5-right]`, "c5-checks+=2.6", { duration: 1.1 });

  /* ---------- c5-adjust:左右版本对照,6 项调整逐行出现 ---------- */
  tl.addLabel("c5-adjust", "c5-checks+=3.7");
  const versionCards = [q1(`${S} [data-c5-left]`), q1(`${S} [data-c5-right]`)].filter(
    (el): el is HTMLElement => el != null,
  );
  tl.to(versionCards, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.15 }, "c5-adjust");
  tl.to(q(`${S} [data-c5-adjust]`), { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.3 }, "c5-adjust+=0.4");
  moveCursor(ctx, `${S} [data-c5-right]`, "c5-adjust+=0.6", { duration: 0.9 });
  moveCursor(ctx, `${S} [data-c5-curves]`, "c5-adjust+=2.0", { duration: 1.0 });

  /* ---------- c5-curves:先「开瓶闻感」后「冲洗后闻感」依次描画 ---------- */
  tl.addLabel("c5-curves", "c5-adjust+=2.6");
  const curvesPanel = q1(`${S} [data-c5-curves]`);
  if (curvesPanel) tl.to(curvesPanel, { autoAlpha: 1, y: 0, duration: 0.4 }, "c5-curves");
  tl.to(
    q(`${S} [data-c5-curve-open]`),
    { attr: { "stroke-dashoffset": 0 }, duration: 1.0, ease: "sine.inOut" },
    "c5-curves+=0.35",
  );
  tl.to(
    q(`${S} [data-c5-curve-dry]`),
    { attr: { "stroke-dashoffset": 0 }, duration: 1.0, ease: "sine.inOut" },
    "c5-curves+=1.5",
  );
  dwell(ctx, "c5-curves+=2.6", 0.8);

  /* 离场 */
  tl.addLabel("c5-exit", "c5-curves+=3.4");
  exitScene(ctx, S, "c5-exit");
}
