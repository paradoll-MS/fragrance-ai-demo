import gsap from "gsap";

/**
 * helpers.ts — 编舞原语。所有章节共用。
 * 规则:光标坐标永远通过 DOM 测量(getBoundingClientRect)获得,并按舞台缩放比换算回设计像素。
 */

export interface Pos {
  x: number;
  y: number;
}

export interface ChoreoCtx {
  tl: gsap.core.Timeline;
  root: HTMLElement;
  /** 在舞台范围内查询元素 */
  q: (sel: string) => HTMLElement[];
  /** 第一个匹配元素,可能为 null(手机端精简布局可能不含该元素) */
  q1: (sel: string) => HTMLElement | null;
  isMobile: boolean;
}

/** 以舞台左上角为原点、设计像素为单位,测量元素中心 */
export function measureCenter(ctx: ChoreoCtx, el: HTMLElement): Pos {
  const stage = ctx.root;
  const sr = stage.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const s = sr.width > 0 ? sr.width / stage.offsetWidth || 1 : 1;
  return {
    x: Math.round((r.left + r.width / 2 - sr.left) / s),
    y: Math.round((r.top + r.height / 2 - sr.top) / s),
  };
}

export function measureSelector(ctx: ChoreoCtx, sel: string): Pos | null {
  const el = ctx.q1(sel);
  return el ? measureCenter(ctx, el) : null;
}

function resolvePos(ctx: ChoreoCtx, target: Pos | string): Pos | null {
  return typeof target === "string" ? measureSelector(ctx, target) : target;
}

/**
 * 光标自然移动到目标:到达前短暂停顿由调用方通过 label 偏移控制。
 * duration 未给定时按距离自适应。
 */
export function moveCursor(
  ctx: ChoreoCtx,
  target: Pos | string,
  label: string,
  opts: { duration?: number; ease?: string } = {},
) {
  const pos = resolvePos(ctx, target);
  const cursor = ctx.q1("[data-film-cursor]");
  if (!pos || !cursor) return;
  let d = opts.duration;
  if (d == null) {
    const cur = { x: gsap.getProperty(cursor, "x") as number, y: gsap.getProperty(cursor, "y") as number };
    const dist = Math.hypot(pos.x - cur.x, pos.y - cur.y);
    d = gsap.utils.clamp(0.35, 1.05, dist / 900 + 0.3);
  }
  ctx.tl.to(cursor, { x: pos.x, y: pos.y, duration: d, ease: opts.ease ?? "sine.inOut" }, label);
}

/** 点击反馈:光标轻压 + 波纹扩散。波纹定位在点击点。 */
export function clickAt(ctx: ChoreoCtx, target: Pos | string, label: string) {
  const pos = resolvePos(ctx, target);
  const cursor = ctx.q1("[data-film-cursor]");
  const ripple = ctx.q1("[data-film-ripple]");
  if (!pos || !cursor) return;
  if (ripple) {
    ctx.tl
      .set(ripple, { x: pos.x, y: pos.y, scale: 0.25, autoAlpha: 0.55 }, label)
      .to(ripple, { scale: 2.8, autoAlpha: 0, duration: 0.5, ease: "power2.out" }, label);
  }
  ctx.tl
    .to(cursor, { scale: 0.85, duration: 0.08, ease: "power2.out" }, label)
    .to(cursor, { scale: 1, duration: 0.18, ease: "back.out(2.2)" }, `${label}+=0.09`);
}

/** 移动 → 停顿 → 点击,一次写完 */
export function moveAndClick(
  ctx: ChoreoCtx,
  target: Pos | string,
  label: string,
  opts: { duration?: number; pause?: number } = {},
) {
  moveCursor(ctx, target, label, { duration: opts.duration });
  clickAt(ctx, target, `${label}+=${(opts.pause ?? 0.32).toFixed(2)}`);
}

/**
 * 逐字输入:匀速(ease none),通过计数器切片字符串。
 * 在 chapter 起始处先用 set 清空文本,保证 seek / 重播状态正确。
 */
export function typeInto(
  ctx: ChoreoCtx,
  sel: string,
  text: string,
  label: string,
  opts: { charsPerSec?: number } = {},
) {
  const el = ctx.q1(sel);
  if (!el) return;
  const counter = { n: 0 };
  const cps = opts.charsPerSec ?? 14;
  ctx.tl
    .set(el, { textContent: "" }, label)
    .to(
      counter,
      {
        n: text.length,
        duration: text.length / cps,
        ease: "none",
        onUpdate: () => {
          el.textContent = text.slice(0, Math.round(counter.n));
        },
      },
      `${label}+=0.05`,
    )
    /* 打字完成后写入全文:seek 经过该点后也能呈现完整文本 */
    .set(el, { textContent: text }, `${label}+=${(text.length / cps + 0.06).toFixed(2)}`);
}

/** 数字滚动:从 from 到 to,格式化后写入元素 */
export function countTo(
  ctx: ChoreoCtx,
  sel: string,
  from: number,
  to: number,
  label: string,
  opts: { duration?: number; format?: (v: number) => string } = {},
) {
  const el = ctx.q1(sel);
  if (!el) return;
  const counter = { n: from };
  const fmt = opts.format ?? ((v: number) => String(Math.round(v)));
  ctx.tl.set(el, { textContent: fmt(from) }, label).to(
    counter,
    {
      n: to,
      duration: opts.duration ?? 0.7,
      ease: "power1.out",
      onUpdate: () => {
        el.textContent = fmt(counter.n);
      },
    },
    label,
  );
}

/** 呼吸停顿 */
export function dwell(ctx: ChoreoCtx, label: string, duration: number) {
  ctx.tl.to({}, { duration }, label);
}

/** 存在性守卫:目标不存在时跳过,避免 GSAP "target not found" 警告 */
export function exists(ctx: ChoreoCtx, sel: string): boolean {
  return ctx.q1(sel) != null;
}
