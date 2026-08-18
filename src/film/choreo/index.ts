import gsap from "gsap";
import type { ChoreoCtx } from "../helpers";
import { buildChapter1 } from "./choreoBrief";
import { buildChapter2 } from "./choreoGcms";
import { buildChapter3 } from "./choreoFlash";
import { buildChapter4 } from "./choreoBalance";
import { buildChapter5 } from "./choreoAdapter";
import { buildChapter6 } from "./choreoV0";

export const CHAPTERS = [
  { num: "01", label: "chapter-1", short: "Brief 匹配", title: "Brief 匹配" },
  { num: "02", label: "chapter-2", short: "图谱反打", title: "GC-MS 辅助反打与主韵保留" },
  { num: "03", label: "chapter-3", short: "闪点与工艺", title: "闪点预测与工艺推荐" },
  { num: "04", label: "chapter-4", short: "协调与平衡", title: "协调与平衡" },
  { num: "05", label: "chapter-5", short: "个护适配", title: "香水改为个护" },
  { num: "06", label: "chapter-6", short: "创意到 V0", title: "普通人的创意成为 V0" },
] as const;

/** 构建整条 master timeline:chapter-1 → chapter-6 六个 label */
export function buildTimeline(ctx: ChoreoCtx) {
  buildChapter1(ctx);
  buildChapter2(ctx);
  buildChapter3(ctx);
  buildChapter4(ctx);
  buildChapter5(ctx);
  buildChapter6(ctx);
}

/** 构建期一次性初始状态(光标在舞台外待命) */
export function resetFilm(ctx: ChoreoCtx) {
  const cursor = ctx.q1("[data-film-cursor]");
  const ripple = ctx.q1("[data-film-ripple]");
  if (cursor) gsap.set(cursor, { x: ctx.isMobile ? 360 : 1240, y: ctx.isMobile ? 700 : 660, scale: 1 });
  if (ripple) gsap.set(ripple, { autoAlpha: 0 });
}

/* ---------- 章节共享的进离场约定 ---------- */

/**
 * 进入场景:先把场景内待动画元素设为初始隐藏态,再显示场景容器。
 * 各章节在此基础上自行覆盖特定元素的初始状态。
 */
export function enterScene(ctx: ChoreoCtx, sceneSel: string, label: string) {
  const scene = ctx.q1(sceneSel);
  if (!scene) return;
  ctx.tl.set(ctx.q(`${sceneSel} [data-fade]`), { autoAlpha: 0, y: 14 }, label);
  ctx.tl.set(scene, { autoAlpha: 1 }, label);
}

/** 离开场景:略快于进入 */
export function exitScene(ctx: ChoreoCtx, sceneSel: string, label: string) {
  const scene = ctx.q1(sceneSel);
  if (!scene) return;
  ctx.tl.to(scene, { autoAlpha: 0, duration: 0.26, ease: "sine.in" }, label);
}
