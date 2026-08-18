import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FilmCursor } from "./FilmCursor";
import type { ChoreoCtx } from "./helpers";
import { CHAPTERS, buildTimeline, resetFilm } from "./choreo";
import { SceneBrief } from "./scenes/SceneBrief";
import { SceneGcms } from "./scenes/SceneGcms";
import { SceneFlash } from "./scenes/SceneFlash";
import { SceneBalance } from "./scenes/SceneBalance";
import { SceneAdapter } from "./scenes/SceneAdapter";
import { SceneV0 } from "./scenes/SceneV0";

gsap.registerPlugin(useGSAP);

export const DESIGN_W = 1280;
export const DESIGN_H = 720;
const MOBILE_W = 400;
const MOBILE_H = 760;

function formatTime(sec: number) {
  return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
}

export function FilmStage({ isMobile }: { isMobile: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const chapterRef = useRef(0);
  const playingRef = useRef(false);
  const resumeOnVisibleRef = useRef(false);

  const [scale, setScale] = useState(1);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [chapter, setChapter] = useState(0);

  /* 舞台按容器比例缩放;窗口尺寸变化只改变缩放比,光标目标在设计像素系中保持稳定 */
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const designW = isMobile ? MOBILE_W : DESIGN_W;
    let prevW = 0;
    const update = () => {
      const w = wrap.clientWidth;
      if (w === prevW || w <= 0) return;
      prevW = w;
      setScale(Math.min(w / designW, 1.6));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [isMobile]);

  const syncUI = useCallback(() => {
    const tl = tlRef.current;
    if (!tl) return;
    const t = tl.time();
    const total = tl.duration() || 1;
    if (progressRef.current) {
      progressRef.current.style.width = `${(t / total) * 100}%`;
    }
    if (timeRef.current) {
      timeRef.current.textContent = `${formatTime(t)} / ${formatTime(total)}`;
    }
    let ch = 0;
    CHAPTERS.forEach((c, i) => {
      if (t >= (tl.labels[c.label] ?? Infinity) - 0.001) ch = i + 1;
    });
    if (ch !== chapterRef.current) {
      chapterRef.current = ch;
      setChapter(ch);
    }
  }, []);

  /* 唯一时间控制器:一条 master timeline */
  useGSAP(
    () => {
      const stage = stageRef.current;
      if (!stage) return;
      const tl = gsap.timeline({ paused: true, defaults: { ease: "sine.out" } });
      const sel = gsap.utils.selector(stage);
      const ctx: ChoreoCtx = {
        tl,
        root: stage,
        q: (s: string) => sel(s) as HTMLElement[],
        q1: (s: string) => stage.querySelector<HTMLElement>(s),
        isMobile,
      };
      resetFilm(ctx);
      buildTimeline(ctx);
      tl.eventCallback("onUpdate", syncUI);
      tl.eventCallback("onComplete", () => {
        playingRef.current = false;
        setPlaying(false);
      });
      tlRef.current = tl;
      if (import.meta.env.DEV) {
        (window as unknown as { __tl?: gsap.core.Timeline }).__tl = tl;
      }
      return () => {
        tl.kill();
        tlRef.current = null;
      };
    },
    { scope: stageRef, dependencies: [isMobile] },
  );

  const toggle = useCallback(() => {
    const tl = tlRef.current;
    if (!tl) return;
    if (!started) {
      setStarted(true);
      playingRef.current = true;
      setPlaying(true);
      tl.play(0);
      return;
    }
    if (playingRef.current) {
      tl.pause();
      playingRef.current = false;
      setPlaying(false);
    } else {
      if (tl.progress() >= 1) tl.seek(0);
      tl.play();
      playingRef.current = true;
      setPlaying(true);
    }
  }, [started]);

  const restart = useCallback(() => {
    const tl = tlRef.current;
    if (!tl) return;
    setStarted(true);
    tl.pause();
    tl.seek(0);
    tl.play(0);
    playingRef.current = true;
    setPlaying(true);
  }, []);

  const jump = useCallback((index: number) => {
    const tl = tlRef.current;
    if (!tl) return;
    const label = CHAPTERS[index].label;
    setStarted(true);
    if (playingRef.current) {
      tl.play(label);
    } else {
      tl.seek(label);
      syncUI();
    }
  }, [syncUI]);

  const step = useCallback(
    (dir: 1 | -1) => {
      const cur = chapterRef.current;
      const next = Math.min(Math.max(cur + dir, 1), CHAPTERS.length) - 1;
      jump(next);
    },
    [jump],
  );

  /* 键盘:空格播放/暂停,←→ 切换章节,R 重播,1—6 选择章节 */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === " ") {
        e.preventDefault();
        toggle();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      } else if (e.key === "r" || e.key === "R") {
        restart();
      } else if (/^[1-6]$/.test(e.key)) {
        jump(Number(e.key) - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, step, restart, jump]);

  /* 自动播放只在页面可见时运行 */
  useEffect(() => {
    const onVis = () => {
      const tl = tlRef.current;
      if (!tl) return;
      if (document.hidden) {
        if (playingRef.current) {
          tl.pause();
          resumeOnVisibleRef.current = true;
        }
      } else if (resumeOnVisibleRef.current) {
        resumeOnVisibleRef.current = false;
        tl.play();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        const tl = tlRef.current;
        if (!tl) return;
        if (!entry.isIntersecting) {
          if (playingRef.current) {
            tl.pause();
            resumeOnVisibleRef.current = true;
          }
        } else if (resumeOnVisibleRef.current && !document.hidden) {
          resumeOnVisibleRef.current = false;
          tl.play();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(wrap);
    return () => io.disconnect();
  }, []);

  /* 暂停时也暂停 CSS 微动画(如角色眨眼) */
  useEffect(() => {
    stageRef.current?.classList.toggle("is-paused", !playing);
  }, [playing]);

  const stageW = isMobile ? MOBILE_W : DESIGN_W;
  const stageH = isMobile ? MOBILE_H : DESIGN_H;

  return (
    <div className="stage-wrap" ref={wrapRef} style={{ aspectRatio: `${stageW} / ${stageH}` }}>
      <div
        className="stage"
        ref={stageRef}
        style={{ width: stageW, height: stageH, transform: `scale(${scale})` }}
      >
        <nav className="chapter-nav" aria-label="章节">
          <span className="nav-title">香精研发演示</span>
          {CHAPTERS.map((c, i) => (
            <button
              key={c.label}
              className="chapter-tab"
              aria-current={chapter === i + 1 ? "true" : undefined}
              onClick={(e) => {
                jump(i);
                e.currentTarget.blur();
              }}
            >
              <span className="num">{c.num}</span>
              <span className="tab-name">{c.short}</span>
            </button>
          ))}
        </nav>

        <SceneBrief compact={isMobile} />
        <SceneGcms compact={isMobile} />
        <SceneFlash compact={isMobile} />
        <SceneBalance compact={isMobile} />
        <SceneAdapter compact={isMobile} />
        <SceneV0 compact={isMobile} />

        <FilmCursor />

        <div className="transport" role="group" aria-label="播放控制">
          <span className="time" ref={timeRef}>
            0:00 / 0:00
          </span>
          <button type="button" aria-label="上一步" onClick={(e) => { step(-1); e.currentTarget.blur(); }}>
            <svg viewBox="0 0 16 16"><path d="M11 2 L5 8 l6 6 V2z M4 2h1.6v12H4z" /></svg>
          </button>
          <button
            type="button"
            aria-label={playing ? "暂停" : "播放"}
            onClick={(e) => { toggle(); e.currentTarget.blur(); }}
          >
            {playing ? (
              <svg viewBox="0 0 16 16"><path d="M4 2h3v12H4zM9 2h3v12H9z" /></svg>
            ) : (
              <svg viewBox="0 0 16 16"><path d="M4 2l9 6-9 6V2z" /></svg>
            )}
          </button>
          <button type="button" aria-label="下一步" onClick={(e) => { step(1); e.currentTarget.blur(); }}>
            <svg viewBox="0 0 16 16"><path d="M5 2l6 6-6 6V2z M10.4 2H12v12h-1.6z" /></svg>
          </button>
          <button type="button" aria-label="重播" onClick={(e) => { restart(); e.currentTarget.blur(); }}>
            <svg viewBox="0 0 16 16"><path d="M8 2a6 6 0 1 1-5.66 4H4.6A4.4 4.4 0 1 0 8 3.6v2.7L4.4 3.4 8 .5V2z" /></svg>
          </button>
        </div>

        <div className="progress-rail" aria-hidden="true">
          <div className="progress-fill" ref={progressRef} />
        </div>

        {!started && (
          <div className="intro-overlay">
            <h1>从一句感觉,到一张可以被验证的配方</h1>
            <p className="sub">AI 辅助选香、仿香、预测、改香与迭代。</p>
            <button type="button" className="btn-ink" onClick={(e) => { toggle(); e.currentTarget.blur(); }}>
              观看一次配方如何诞生
            </button>
            <p className="intro-hint">约 80 秒 · 可暂停、可跳转章节 · 全部数据为模拟演示</p>
          </div>
        )}
      </div>
    </div>
  );
}
