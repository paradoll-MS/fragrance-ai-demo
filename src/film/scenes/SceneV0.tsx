import { CH6, DISCLAIMER } from "../../demoData";
import "./SceneV0.css";

/** 机器面板的五条模块条带(数值由编舞层 countTo / scaleX 驱动) */
const MACHINE_BARS = [
  { id: "air", label: "空气感" },
  { id: "grass", label: "青草" },
  { id: "sweet", label: "甜花香" },
  { id: "wood", label: "浅色木质" },
  { id: "musk", label: "白麝香" },
];

/** Delta 行前缀:不依赖颜色也不依赖 emoji,用文字符号 */
const DIR_PREFIX: Record<(typeof CH6.delta)[number]["dir"], string> = {
  down: "−",
  up: "+",
  lock: "锁",
};

/**
 * 第六章:普通人的创意成为 V0。
 * 普通人输入一句画面 → 系统解释为嗅觉结构 → 机器打印 V0 → 反馈「太甜了。」
 * → 配方目标 → 再次运行 + Delta → 打印 V1 → 点头 → 结尾文案定格。
 */
export function SceneV0({ compact }: { compact?: boolean }) {
  return (
    <section className="scene scene--v0" data-scene="v0" aria-label="第六章 创意成为 V0">
      <div className="v0-grid">
        <div className="v0-left">
          <header data-fade>
            <h2 className="scene-heading">普通人的创意成为 V0</h2>
            <p className="scene-sub">这一次,起点不是专业 Brief,而是一句画面。</p>
          </header>

          <div className="v0-people" data-fade>
            <div className="v0-person" data-c6-person>
              <svg viewBox="0 0 96 108" aria-hidden="true">
                <path
                  d="M18 108 C20 78 30 66 48 66 C66 66 76 78 78 108 Z"
                  fill="var(--sage)"
                />
                <g data-c6-person-head>
                  <circle cx="48" cy="38" r="22" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.5" />
                  <path
                    d="M27 34 Q27 15 48 15 Q69 15 69 34 Q60 26 48 27 Q36 26 27 34 Z"
                    fill="var(--ink)"
                  />
                  <circle className="v0-eye" cx="40" cy="40" r="2.4" fill="var(--ink)" />
                  <circle className="v0-eye" cx="56" cy="40" r="2.4" fill="var(--ink)" />
                  <path
                    d="M42 47 Q48 51 54 47"
                    stroke="var(--ink)"
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                  />
                </g>
              </svg>
              <span className="v0-person-name">普通人</span>
            </div>

            {!compact && (
              <div className="v0-perfumer" data-c6-perfumer>
                <svg viewBox="0 0 96 108" aria-hidden="true">
                  <path
                    d="M20 108 C22 80 32 70 48 70 C64 70 74 80 76 108 Z"
                    fill="#fffdf8"
                    stroke="var(--ink)"
                    strokeWidth="2"
                  />
                  <path d="M42 72 L48 80 L54 72 Z" fill="var(--rose)" />
                  <g data-c6-perfumer-head>
                    <circle cx="48" cy="40" r="20" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.5" />
                    <ellipse
                      cx="46"
                      cy="22"
                      rx="24"
                      ry="9"
                      fill="var(--gold)"
                      transform="rotate(-6 46 22)"
                    />
                    <circle cx="46" cy="12" r="2.5" fill="var(--gold)" />
                    <circle className="v0-eye" cx="41" cy="41" r="2.2" fill="var(--ink)" />
                    <circle className="v0-eye" cx="55" cy="41" r="2.2" fill="var(--ink)" />
                    <path
                      d="M38 51 Q43 47 48 51 Q53 47 58 51"
                      stroke="var(--ink)"
                      strokeWidth="2.4"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </g>
                </svg>
                <span className="v0-person-name">调香师</span>
              </div>
            )}
          </div>

          <div className="panel v0-input-panel" data-fade>
            <p className="panel-title">一位普通人输入:</p>
            <div className="v0-input" data-c6-input>
              <span className="v0-placeholder" data-c6-placeholder>
                例:描述一个画面、一种感觉……
              </span>
              <span className="v0-typed" data-c6-typed />
              <span className="v0-caret" data-c6-caret aria-hidden="true" />
            </div>
          </div>

          <div className="v0-bubble" data-c6-feedback>
            <span className="v0-bubble-label">闻后反馈</span>
            <p className="v0-bubble-text">{CH6.feedback}</p>
          </div>
        </div>

        <div className="v0-mid">
          <div className="panel v0-machine" data-c6-machine>
            <p className="panel-title">
              配方生成机器 <span className="sim-tag">Preview</span>
            </p>
            <ul className="v0-bars">
              {MACHINE_BARS.map((bar, i) => (
                <li key={bar.id}>
                  <span className="v0-bar-label">{bar.label}</span>
                  <span className="v0-bar-track">
                    <span className="v0-bar-fill" data-c6-fill={i} />
                  </span>
                  <span className="v0-bar-num" data-c6-num={i}>
                    0%
                  </span>
                </li>
              ))}
            </ul>
            <p className="v0-machine-status">
              <span className="v0-status-dot" aria-hidden="true" />
              <span data-c6-status>待机</span>
            </p>
            <div className="v0-slot" aria-hidden="true" />
          </div>

          <div className="v0-cards">
            <article className="v0-card" data-c6-v0>
              <header>
                <strong>Formula V0</strong>
                <span className="sim-tag">Preview</span>
              </header>
              <div className="v0-card-bands" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <p>小样卡 · 首次生成</p>
            </article>
            <article className="v0-card v0-card--v1" data-c6-v1>
              <header>
                <strong>Formula V1</strong>
                <span className="sim-tag">Preview</span>
              </header>
              <div className="v0-card-bands" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <p>小样卡 · 按反馈修订</p>
            </article>
          </div>
        </div>

        <div className="v0-right">
          <div className="panel v0-structure" data-c6-structure>
            <p className="panel-title">系统将画面语言解释成嗅觉结构:</p>
            <ul>
              {CH6.structure.map((row) => (
                <li key={row} data-c6-struct-row>
                  {row}
                </li>
              ))}
            </ul>
          </div>

          <div className="panel v0-goals" data-c6-goals>
            <p className="panel-title">系统将反馈转化成配方目标:</p>
            <ul>
              {CH6.goals.map((row) => (
                <li key={row} data-c6-goal-row>
                  {row}
                </li>
              ))}
            </ul>
          </div>

          <div className="panel v0-delta" data-c6-delta>
            <p className="panel-title">
              V0 与 V1 的 Delta <span className="sim-tag">模拟</span>
            </p>
            <ul>
              {CH6.delta.map((row) => (
                <li key={row.item} data-c6-delta-row data-dir={row.dir}>
                  <span className="v0-delta-prefix">{DIR_PREFIX[row.dir]}</span>
                  <span className="v0-delta-item">{row.item}</span>
                  <span className="v0-delta-change">{row.change}</span>
                  <span className="v0-delta-why">{row.why}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="v0-closing" data-c6-closing>
        <div className="v0-closing-inner">
          {CH6.closing.map((line) => (
            <p className="v0-close-line" data-c6-close-line key={line}>
              {line}
            </p>
          ))}
          <p className="v0-disclaimer" data-c6-disclaimer>
            {DISCLAIMER}
          </p>
        </div>
      </div>
    </section>
  );
}
