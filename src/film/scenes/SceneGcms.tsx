import {
  CH2,
  CH2_LAYERS,
  CH2_TARGET_PEAKS,
  CH2_VERSIONS,
  CH2_VIEW,
  peaksToLine,
  peaksToPath,
} from "../../demoData";
import "./SceneGcms.css";

const { w: VW, h: VH } = CH2_VIEW;

/** 静态/首帧默认呈现最终停留的 Balance 结构;影片模式由编舞层覆盖 */
const DEFAULT_VERSION = CH2_VERSIONS.find((v) => v.id === "balance") ?? CH2_VERSIONS[0];

/**
 * 第二章:GC-MS 辅助反打与主韵保留。
 * 目标总图谱 → 拆解为 5 个半透明层 → 人工信息修正出建议保留范围 → 三个配方版本切换。
 */
export function SceneGcms({ compact }: { compact?: boolean }) {
  const showBlurb = !compact;

  return (
    <section className="scene scene--gcms" data-scene="gcms" aria-label="第二章 GC-MS 辅助反打与主韵保留">
      <div className="gcms-grid">
        <div className="gcms-left">
          <header data-fade>
            <h2 className="scene-heading">GC-MS 辅助反打与主韵保留</h2>
            <p className="scene-sub">图谱反打给出证据,主韵取舍由人决定。</p>
          </header>

          {CH2.humanInputs.map((h) => (
            <div className="panel gcms-human" data-fade key={h.title}>
              <p className="panel-title">{h.title}</p>
              <p className="gcms-human-text">{h.text}</p>
            </div>
          ))}
        </div>

        <div className="panel gcms-chart-panel" data-fade>
          <div className="gcms-chart-head">
            <p className="panel-title">
              目标样品总图谱 <span className="sim-tag">模拟</span>
            </p>
            <button type="button" className="btn-ink gcms-parse" data-c2-parse tabIndex={-1}>
              开始解析
            </button>
          </div>

          <svg
            className="gcms-chart"
            viewBox={`0 0 ${VW} ${VH}`}
            role="img"
            aria-label="目标样品 GC-MS 总图谱(模拟),可拆解为五个组成层"
          >
            <line className="gcms-baseline" x1={0} x2={VW} y1={VH - 1} y2={VH - 1} />
            <g data-c2-layers>
              {CH2_LAYERS.map((l) => (
                <path
                  key={l.id}
                  data-c2-layer={l.id}
                  className={`gcms-layer gcms-layer--${l.id}`}
                  d={peaksToPath(l.peaks, VW, VH)}
                />
              ))}
            </g>
            <path
              data-c2-target
              className="gcms-target"
              d={peaksToLine(CH2_TARGET_PEAKS, VW, VH)}
              fill="none"
            />
          </svg>

          <div className="gcms-legend">
            {CH2_LAYERS.map((l) => (
              <span className="gcms-legend-item" data-c2-legend key={l.id}>
                <i className={`gcms-sw gcms-sw--${l.id}`} aria-hidden="true" />
                {l.label}
              </span>
            ))}
          </div>
        </div>

        <div className="panel gcms-retention" data-c2-right>
          <p className="panel-title">{CH2.retentionTitle}</p>
          <p className="gcms-note" data-c2-note>
            <span className="chip">{CH2.retentionNote}</span>
          </p>
          <ul className="gcms-ret-list">
            {CH2.retention.map((r) => (
              <li data-c2-row key={r.label}>
                <span className="k">{r.label}</span>
                <span className="v">{r.value}</span>
              </li>
            ))}
          </ul>
          <p className="gcms-foot" data-c2-foot>
            {CH2.footnote}
          </p>
        </div>

        <div className="panel gcms-versions" data-c2-versions>
          <div className="gcms-ver-btns" role="group" aria-label="配方版本">
            {CH2_VERSIONS.map((v) => (
              <button
                key={v.id}
                type="button"
                tabIndex={-1}
                className={`gcms-ver${v.id === "balance" ? " is-active" : ""}`}
                data-c2-ver={v.id}
              >
                <strong>{v.name}</strong>
                {showBlurb && <span className="blurb">{v.blurb}</span>}
              </button>
            ))}
          </div>

          <div className="gcms-bands" data-c2-bands aria-label="配方结构条带(模拟)">
            {DEFAULT_VERSION.bands.map((b) => (
              <span
                key={b.tone}
                className={`gcms-band gcms-band--${b.tone}`}
                data-c2-band={b.tone}
                style={{ flexGrow: b.share }}
                title={b.label}
              >
                <em>{b.label}</em>
              </span>
            ))}
          </div>

          <div className="gcms-price">
            <p className="gcms-price-label">
              配方估价 <span className="sim-tag">Preview</span>
            </p>
            <p className="gcms-price-value">
              约 <span data-c2-price>{DEFAULT_VERSION.price}</span> 元/kg
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
