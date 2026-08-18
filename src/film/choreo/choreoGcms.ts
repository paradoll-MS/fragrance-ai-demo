import type { ChoreoCtx } from "../helpers";
import { moveAndClick, countTo, dwell, measureSelector } from "../helpers";
import { enterScene, exitScene } from "./index";
import { CH2_VERSIONS } from "../../demoData";

const S = "[data-scene='gcms']";

/** 版本按钮配色:静态模式由 CSS .is-active 呈现,影片模式由编舞层内联覆盖 */
const VER_ACTIVE = { backgroundColor: "#27332e", color: "#f7f3ec", borderColor: "#27332e" };
const VER_IDLE = { backgroundColor: "rgba(255,255,255,0)", color: "#27332e", borderColor: "rgba(39,51,46,0.26)" };

/**
 * 等待期间光标不完全静止:从 from 元素朝 to 元素走 fraction 比例即停。
 * 起止都用 DOM 测量,不依赖光标实时坐标(构建期读不到播放期位置)。
 */
function driftToward(
  ctx: ChoreoCtx,
  fromSel: string,
  toSel: string,
  label: string,
  fraction = 0.25,
  duration = 1.2,
) {
  const cursor = ctx.q1("[data-film-cursor]");
  const from = measureSelector(ctx, fromSel);
  const to = measureSelector(ctx, toSel);
  if (!cursor || !from || !to) return;
  ctx.tl.to(
    cursor,
    {
      x: from.x + (to.x - from.x) * fraction,
      y: from.y + (to.y - from.y) * fraction,
      duration,
      ease: "sine.inOut",
    },
    label,
  );
}

/**
 * 第二章编舞(约 14.5 秒):
 * 进场 → 点击「开始解析」→ 目标图谱描画 → 5 层半透明图谱逐层叠加(图例同步)
 * → 建议保留范围逐行出现 → Value → Fine → Balance 三版本切换 → 呼吸 → 离场
 */
export function buildChapter2(ctx: ChoreoCtx) {
  const { tl, q, q1 } = ctx;

  tl.addLabel("chapter-2", "c1-exit+=0.3");

  /* ---------------- 初始状态(全部由编舞层隐藏) ---------------- */
  enterScene(ctx, S, "chapter-2");

  const layers = q(`${S} [data-c2-layer]`);
  if (layers.length) tl.set(layers, { autoAlpha: 0, y: 10 }, "chapter-2");

  const legendItems = q(`${S} [data-c2-legend]`);
  if (legendItems.length) tl.set(legendItems, { autoAlpha: 0, x: -8 }, "chapter-2");

  const right = q1(`${S} [data-c2-right]`);
  if (right) tl.set(right, { autoAlpha: 0, y: 14 }, "chapter-2");

  const rows = q(`${S} [data-c2-row]`);
  if (rows.length) tl.set(rows, { autoAlpha: 0, x: -8 }, "chapter-2");

  const note = q1(`${S} [data-c2-note]`);
  if (note) tl.set(note, { autoAlpha: 0 }, "chapter-2");

  const foot = q1(`${S} [data-c2-foot]`);
  if (foot) tl.set(foot, { autoAlpha: 0 }, "chapter-2");

  const versions = q1(`${S} [data-c2-versions]`);
  if (versions) tl.set(versions, { autoAlpha: 0, y: 14 }, "chapter-2");

  const bands = q(`${S} [data-c2-band]`);
  if (bands.length) tl.set(bands, { autoAlpha: 0, flexGrow: 0.001 }, "chapter-2");

  CH2_VERSIONS.forEach((v) => {
    const btn = q1(`${S} [data-c2-ver='${v.id}']`);
    if (btn) tl.set(btn, { ...VER_IDLE }, "chapter-2");
  });

  /* 目标图谱线条:用 stroke-dashoffset 做描画进场 */
  const target = q1(`${S} [data-c2-target]`) as (HTMLElement & { getTotalLength?: () => number }) | null;
  let targetLen = 1100;
  if (target && typeof target.getTotalLength === "function") {
    try {
      targetLen = Math.ceil(target.getTotalLength());
    } catch {
      /* 测量失败时用回退值 */
    }
  }
  if (target) {
    tl.set(target, { attr: { "stroke-dasharray": targetLen, "stroke-dashoffset": targetLen } }, "chapter-2");
  }

  /* 标题、左侧人工信息、空图谱框架 */
  tl.to(q(`${S} [data-fade]`), { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08 }, "chapter-2+=0.1");

  /* ---------------- c2-parse:点击「开始解析」→ 目标图谱描画 ---------------- */
  tl.addLabel("c2-parse", "chapter-2+=0.75");
  moveAndClick(ctx, `${S} [data-c2-parse]`, "c2-parse", { duration: 0.65, pause: 0.85 });
  if (target) {
    tl.to(target, { attr: { "stroke-dashoffset": 0 }, duration: 1.2, ease: "power1.inOut" }, "c2-parse+=1.0");
  }

  /* ---------------- c2-layers:5 层半透明图谱逐层叠加,图例同步 ---------------- */
  tl.addLabel("c2-layers", "c2-parse+=2.5");
  if (layers.length) {
    tl.to(layers, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.35 }, "c2-layers");
  }
  if (legendItems.length) {
    tl.to(legendItems, { autoAlpha: 1, x: 0, duration: 0.3, stagger: 0.35 }, "c2-layers+=0.1");
  }
  /* 叠加期间光标朝右侧结果区 drift,不完全静止 */
  driftToward(ctx, `${S} [data-c2-parse]`, `${S} [data-c2-right]`, "c2-layers+=0.5", 0.22, 1.3);
  /* 整体略收透明度:与目标图谱接近但不完全重合 */
  if (layers.length) {
    tl.to(layers, { autoAlpha: 0.88, duration: 0.45, ease: "sine.inOut" }, "c2-layers+=2.05");
  }

  /* ---------------- c2-retention:建议保留范围逐行出现 ---------------- */
  tl.addLabel("c2-retention", "c2-layers+=2.7");
  if (right) tl.to(right, { autoAlpha: 1, y: 0, duration: 0.4 }, "c2-retention");
  if (note) tl.to(note, { autoAlpha: 1, duration: 0.3 }, "c2-retention+=0.15");
  if (rows.length) {
    tl.to(rows, { autoAlpha: 1, x: 0, duration: 0.3, stagger: 0.15 }, "c2-retention+=0.25");
  }
  if (foot) tl.to(foot, { autoAlpha: 1, duration: 0.35 }, "c2-retention+=1.2");
  /* 阅读保留范围期间,光标朝底部版本区 drift */
  driftToward(ctx, `${S} [data-c2-right]`, `${S} [data-c2-ver='value']`, "c2-retention+=1.1", 0.25, 1.1);

  /* ---------------- c2-versions:三版本出现,Value → Fine → Balance ---------------- */
  tl.addLabel("c2-versions", "c2-retention+=1.7");
  if (versions) tl.to(versions, { autoAlpha: 1, y: 0, duration: 0.4 }, "c2-versions");

  const clickVersion = (id: "value" | "fine" | "balance", label: string, moveDur: number, priceFrom: number) => {
    const v = CH2_VERSIONS.find((x) => x.id === id);
    if (!v) return;
    moveAndClick(ctx, `${S} [data-c2-ver='${id}']`, label, { duration: moveDur, pause: moveDur + 0.15 });
    const at = `${label}+=${(moveDur + 0.17).toFixed(2)}`;
    /* 激活态切换 */
    CH2_VERSIONS.forEach((x) => {
      const btn = q1(`${S} [data-c2-ver='${x.id}']`);
      if (btn) tl.to(btn, { ...(x.id === id ? VER_ACTIVE : VER_IDLE), duration: 0.25 }, at);
    });
    /* 条带宽度平滑变化(主韵结构保持可辨认:5 段顺序不变,只变占比) */
    v.bands.forEach((b) => {
      const band = q1(`${S} [data-c2-band='${b.tone}']`);
      if (band) tl.to(band, { flexGrow: Math.max(b.share, 0.001), duration: 0.7, ease: "sine.inOut" }, at);
    });
    /* 价格同步滚动 */
    countTo(ctx, `${S} [data-c2-price]`, priceFrom, v.price, at, { duration: 0.7 });
  };

  tl.addLabel("c2-v-value", "c2-versions+=0.55");
  if (bands.length) tl.to(bands, { autoAlpha: 1, duration: 0.3 }, "c2-v-value+=0.72");
  clickVersion("value", "c2-v-value", 0.55, 600);

  tl.addLabel("c2-v-fine", "c2-v-value+=1.9");
  clickVersion("fine", "c2-v-fine", 0.5, 420);

  tl.addLabel("c2-v-balance", "c2-v-fine+=1.9");
  clickVersion("balance", "c2-v-balance", 0.5, 780);

  /* 呼吸后离场 */
  dwell(ctx, "c2-v-balance+=1.55", 0.9);
  tl.addLabel("c2-exit", "c2-v-balance+=2.45");
  exitScene(ctx, S, "c2-exit");
}
