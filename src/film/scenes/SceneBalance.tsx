import { CH4, peaksToLine } from "../../demoData";
import "./SceneBalance.css";

const VW = 560;
const VH = 200;

/**
 * 第四章:协调与平衡。
 * 卡通调香师从左侧滑入 → 闻香 → 头顶依次出现三个想法气泡(协调/平衡/连贯),
 * 每个词伴随 Before → After 香气结构曲线的渐进交叉过渡,最后逐条给出调整结论。
 * 纯 DOM,无 GSAP;初始隐藏全部由编舞层 gsap.set 完成。
 */
export function SceneBalance({ compact }: { compact?: boolean }) {
  const beforeLine = peaksToLine(CH4.before, VW, VH, 6);
  const afterLine = peaksToLine(CH4.after, VW, VH, 6);

  return (
    <section className="scene scene--balance" data-scene="balance" aria-label="第四章 协调与平衡">
      <div className="bal-grid">
        <div className="bal-left">
          <header data-fade>
            <h2 className="scene-heading">协调与平衡</h2>
            {!compact && (
              <p className="scene-sub">每一次调整都有依据,每一次确认仍靠闻香。</p>
            )}
          </header>

          <div className="bal-perfumer-zone">
            <div className="bal-perfumer" data-c4-perfumer>
              <div className="bal-bubbles" aria-hidden="true">
                {CH4.bubbles.map((b) => (
                  <span className="bal-bubble" key={b} data-c4-bubble>
                    {b}
                  </span>
                ))}
              </div>

              <svg className="bal-perfumer-svg" viewBox="0 0 220 280" role="img" aria-label="调香师">
                {/* 左臂(垂放) */}
                <path d="M64 152 C52 186 54 224 62 252" className="bal-sleeve-o" />
                <path d="M64 152 C52 186 54 224 62 252" className="bal-sleeve-i" />
                <circle cx="63" cy="258" r="8" className="bal-skin" />

                {/* 身体:实验服 */}
                <path d="M62 148 Q110 124 158 148 L170 262 Q110 278 50 262 Z" className="bal-coat" />
                <path d="M110 160 L110 266" className="bal-coat-seam" />
                <path d="M88 136 L110 162 L132 136 L125 130 L110 148 L95 130 Z" className="bal-collar" />
                <circle cx="119" cy="182" r="2.6" className="bal-btn" />
                <circle cx="119" cy="206" r="2.6" className="bal-btn" />
                <circle cx="119" cy="230" r="2.6" className="bal-btn" />

                {/* 颈 */}
                <rect x="101" y="104" width="18" height="20" rx="6" className="bal-skin" />

                {/* 右臂:持闻香纸,闻香时轻微抬起(svgOrigin 156 156) */}
                <g data-c4-arm>
                  <path d="M156 154 C176 168 180 192 166 210" className="bal-sleeve-o" />
                  <path d="M156 154 C176 168 180 192 166 210" className="bal-sleeve-i" />
                  <path d="M166 210 C152 204 140 194 134 180" className="bal-sleeve-o" />
                  <path d="M166 210 C152 204 140 194 134 180" className="bal-sleeve-i" />
                  <rect x="129" y="124" width="6.5" height="50" rx="3.2" className="bal-strip" />
                  <line x1="132.2" y1="132" x2="132.2" y2="164" className="bal-strip-mark" />
                  <circle cx="132" cy="172" r="8" className="bal-skin" />
                </g>

                {/* 头:点头时整体轻移 */}
                <g data-c4-head>
                  <circle cx="110" cy="72" r="35" className="bal-hair" />
                  <circle cx="110" cy="84" r="31" className="bal-skin" />
                  <circle cx="89" cy="99" r="4.5" className="bal-blush" />
                  <circle cx="131" cy="99" r="4.5" className="bal-blush" />
                  <ellipse cx="96" cy="86" rx="3" ry="3.6" className="bal-eye" />
                  <ellipse cx="124" cy="86" rx="3" ry="3.6" className="bal-eye" />
                  <path d="M89 77 q7 -4 13 -1" className="bal-brow" />
                  <path d="M118 76 q7 -3 13 1" className="bal-brow" />
                  <path d="M110 90 q3 8 -2 11" className="bal-nose" />
                  <path d="M101 112 q9 6 18 0" className="bal-mouth" />
                </g>
              </svg>
            </div>
          </div>
        </div>

        <div className="bal-right">
          <div className="panel bal-curves" data-fade>
            <p className="panel-title">
              香气结构曲线 · Before / After <span className="sim-tag">Preview 模拟</span>
            </p>
            <div className="bal-curve-stack" data-c4-curve-stack>
              <div className="bal-curve-layer" data-c4-layer-after>
                <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none" aria-hidden="true">
                  <line x1={0} y1={VH - 6} x2={VW} y2={VH - 6} className="bal-baseline" />
                  <path d={afterLine} className="bal-line bal-line--after" />
                </svg>
                <span className="chip bal-curve-tag bal-curve-tag--after">After</span>
              </div>
              <div className="bal-curve-layer" data-c4-layer-before>
                <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none" aria-hidden="true">
                  <line x1={0} y1={VH - 6} x2={VW} y2={VH - 6} className="bal-baseline" />
                  <path d={beforeLine} className="bal-line bal-line--before" />
                </svg>
                <span className="chip bal-curve-tag bal-curve-tag--before">Before</span>
              </div>
            </div>
            <div className="bal-axis" data-c4-axis aria-hidden="true">
              <span>前调</span>
              <span>中调</span>
              <span>尾调</span>
            </div>
          </div>

          <div className="bal-bottom">
            <div className="panel bal-notes" data-c4-notes>
              <p className="panel-title">
                调整结论 <span className="sim-tag">模拟</span>
              </p>
              <ul>
                {CH4.notes.map((n) => (
                  <li key={n} data-c4-note>
                    <svg className="bal-check" viewBox="0 0 12 12" aria-hidden="true">
                      <path d="M2 6.5 5 9.5 10 3" />
                    </svg>
                    {n}
                  </li>
                ))}
              </ul>
            </div>
            <div className="panel bal-adjs" data-c4-adjs>
              <p className="panel-title">本轮配方变化</p>
              <ul>
                {CH4.adjustments.map((a) => (
                  <li key={a} data-c4-adj>
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <p className="scene-caption" data-fade>
        香气结构曲线与调整结论均为 Preview 模拟,最终版本仍需调香师闻香确认。
      </p>
    </section>
  );
}
