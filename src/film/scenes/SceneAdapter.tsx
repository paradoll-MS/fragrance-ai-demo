import { CH1_CANDIDATES, CH1_PICK, CH5, peaksToLine } from "../../demoData";
import "./SceneAdapter.css";

const CW = 1100;
const CH = 96;
const BASE = 12;

/**
 * 第五章:香水改为个护。
 * 光标把「香水应用」配方卡拖入个护适配器 → 8 项检查逐项打勾 →
 * 左右版本对照(6 项自动调整)→ 开瓶闻感 / 冲洗后闻感两条香气曲线。
 * 手机端(compact)保留全部光标目标元素,仅由 CSS 媒体查询简化布局。
 */
export function SceneAdapter({ compact }: { compact?: boolean }) {
  void compact;
  const picked = CH1_CANDIDATES.find((c) => c.id === CH1_PICK);
  const leftAdj = CH5.adjustments.slice(0, 3);
  const rightAdj = CH5.adjustments.slice(3);

  return (
    <section className="scene scene--adapter" data-scene="adapter" aria-label="第五章 香水改为个护">
      <header data-fade>
        <h2 className="scene-heading">香水改为个护</h2>
        <p className="scene-sub">不是只改一个理化性质:八项检查之后,是六项逐项调整。</p>
      </header>

      <div className="adapter-top">
        <article className="formula-card" data-c5-card>
          <span className="chip">香水应用</span>
          <strong>{picked?.name}</strong>
          <p>{picked?.issue}</p>
        </article>

        <svg className="adapter-arrow" viewBox="0 0 48 16" aria-hidden="true">
          <path d="M2 8 H40 M33 2.5 41 8 33 13.5" />
        </svg>

        <div className="adapter" data-c5-adapter>
          <p className="adapter-title">个护适配器</p>
          <p className="adapter-hint" data-c5-adapter-hint>将配方卡拖入此处</p>
          <p className="adapter-loaded" data-c5-loaded>已载入配方 · 开始检查</p>
        </div>
      </div>

      <div className="adapter-main">
        <div className="panel adapter-checks" data-c5-checks>
          <p className="panel-title">
            系统依次检查 <span className="sim-tag">模拟</span>
          </p>
          <ul>
            {CH5.checks.map((c) => (
              <li key={c} data-c5-check>
                <span className="check-tick" data-c5-tick aria-hidden="true">
                  <svg viewBox="0 0 12 12">
                    <path d="M2 6.4 4.8 9.2 10 3" pathLength={1} />
                  </svg>
                </span>
                {c}
              </li>
            ))}
          </ul>
        </div>

        <div className="adapter-versions">
          <article className="panel version-card" data-c5-left>
            <p className="panel-title">{CH5.leftTitle}</p>
            <ul>
              {leftAdj.map((a) => (
                <li key={a} data-c5-adjust>
                  {a}
                </li>
              ))}
            </ul>
          </article>
          <article className="panel version-card version-card--adapted" data-c5-right>
            <p className="panel-title">
              {CH5.rightTitle} <span className="sim-tag">Preview</span>
            </p>
            <ul>
              {rightAdj.map((a) => (
                <li key={a} data-c5-adjust>
                  {a}
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>

      <div className="panel adapter-curves" data-c5-curves>
        <div className="curves-head">
          <p className="panel-title">
            香气曲线 <span className="sim-tag">模拟</span>
          </p>
          <p className="curve-legend">
            <span>
              <i className="sw sw--open" />
              开瓶闻感
            </span>
            <span>
              <i className="sw sw--dry" />
              冲洗后闻感
            </span>
          </p>
        </div>
        <svg
          className="curves-svg"
          viewBox={`0 0 ${CW} ${CH}`}
          preserveAspectRatio="none"
          role="img"
          aria-label="开瓶闻感与冲洗后闻感两条香气曲线"
        >
          <line className="curve-base" x1={0} x2={CW} y1={CH - BASE} y2={CH - BASE} />
          <path
            className="curve curve--open"
            data-c5-curve-open
            pathLength={1}
            d={peaksToLine(CH5.curves.open, CW, CH, BASE)}
          />
          <path
            className="curve curve--dry"
            data-c5-curve-dry
            pathLength={1}
            d={peaksToLine(CH5.curves.dry, CW, CH, BASE)}
          />
        </svg>
      </div>

      <p className="scene-caption" data-fade>
        品类迁移同时改变化学相容性、稳定性、法规与闻感结构,而非单一参数。 <span className="sim-tag">模拟数据</span>
      </p>
    </section>
  );
}
