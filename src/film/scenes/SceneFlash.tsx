import { CH3, CH3_FORMULA } from "../../demoData";
import "./SceneFlash.css";

/** 百分比条按最大占比归一,仅作视觉比例 */
const MAX_PCT = Math.max(...CH3_FORMULA.map((i) => i.pct));

/**
 * 第三章:闪点预测与工艺推荐。
 * 光标打开「配方可制造性」→ 配方表逐行出现 → 点击「预测」得到闭杯闪点 → 9 步工艺逐步出现。
 * 所有初始隐藏态由 choreoFlash.ts 的 gsap.set 完成,此处不写内联隐藏样式。
 */
export function SceneFlash({ compact }: { compact?: boolean }) {
  void compact;
  return (
    <section className="scene scene--flash" data-scene="flash" aria-label="第三章 闪点预测与工艺推荐">
      <header className="flash-head" data-fade>
        <div>
          <h2 className="scene-heading">闪点预测与工艺推荐</h2>
          <p className="scene-sub">打样之前先看清风险;参数只是建议,仍需实测。</p>
        </div>
        <div className="flash-topbar">
          <span className="chip">已选 Balance · 约 600 元/kg</span>
          <button type="button" className="btn-ink flash-open" data-c3-open tabIndex={-1}>
            配方可制造性
          </button>
        </div>
      </header>

      <div className="flash-panel" data-c3-panel>
        <div className="panel flash-formula">
          <p className="panel-title">
            模拟白花皂感个护香精配方 <span className="sim-tag">模拟配方</span>
          </p>
          <p className="flash-total">总量为 100% · 共 11 种原料</p>
          <ul className="flash-ing-list">
            {CH3_FORMULA.map((ing) => (
              <li key={ing.name} data-c3-ing data-sensitive={ing.sensitive ? "" : undefined}>
                <span className="ing-name">{ing.name}</span>
                <span className="ing-bar" aria-hidden="true">
                  <i style={{ width: `${(ing.pct / MAX_PCT) * 100}%` }} />
                </span>
                <span className="ing-pct">{ing.pct}%</span>
              </li>
            ))}
          </ul>
          <div className="flash-formula-foot">
            <span className="flash-sum">合计 100%</span>
            <button type="button" className="btn-ink flash-predict" data-c3-predict tabIndex={-1}>
              预测
            </button>
          </div>
        </div>

        <div className="flash-right">
          <div className="panel flash-result">
            <p className="panel-title">
              模拟闭杯闪点预测 <span className="sim-tag">模拟预测</span>
            </p>
            <div className="flash-body" data-c3-flash-body>
              <p className="flash-value">
                <span data-c3-flashnum>82</span>
                <span className="unit">°C</span>
              </p>
              <ul className="flash-meta">
                <li data-c3-meta>{CH3.flashpoint.range}</li>
                <li data-c3-meta>{CH3.flashpoint.confidence}</li>
                <li data-c3-meta>主要敏感组分:{CH3.flashpoint.sensitive.join("、")}</li>
                <li data-c3-meta className="flash-conclusion">
                  {CH3.flashpoint.conclusion}
                </li>
              </ul>
            </div>
          </div>

          <div className="panel flash-process">
            <p className="panel-title">
              模拟工艺参数 <span className="sim-tag">Preview</span>
            </p>
            <ol className="flash-steps">
              {CH3.process.map((step, i) => (
                <li key={step} data-c3-step>
                  <span className="no">{i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <p className="flash-why" data-c3-why>
              {CH3.processWhy}
            </p>
            <p className="flash-note" data-c3-note>
              {CH3.previewNote}
            </p>
          </div>
        </div>
      </div>

      <p className="scene-caption" data-fade>
        闪点关系运输与生产安全;预测用于提前预判风险,不能替代实测。
      </p>
    </section>
  );
}
