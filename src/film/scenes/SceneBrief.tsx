import { CH1, CH1_CANDIDATES, CH1_PICK } from "../../demoData";

/**
 * 第一章:Brief 匹配。
 * 虚拟光标输入一句大白话 → 系统展开为专业需求 → 检索 10 个候选并分组 → 选中一个改香基底。
 */
export function SceneBrief({ compact }: { compact?: boolean }) {
  const expanded = compact ? CH1.expanded.slice(0, 5) : CH1.expanded;
  const candidates = compact
    ? CH1_CANDIDATES.filter((c) => ["c1", "c8", CH1_PICK].includes(c.id))
    : CH1_CANDIDATES;
  const direct = candidates.filter((c) => c.kind === "direct");
  const modify = candidates.filter((c) => c.kind === "modify");

  return (
    <section className="scene scene--brief" data-scene="brief" aria-label="第一章 Brief 匹配">
      <div className="brief-grid">
        <div className="brief-left">
          <header data-fade>
            <h2 className="scene-heading">Brief 匹配</h2>
            <p className="scene-sub">不需要专业词汇。用一句自己的话,就够了。</p>
          </header>

          <div className="panel brief-input-panel" data-fade>
            <p className="panel-title">你的描述</p>
            <div className="brief-input" data-c1-input>
              <span className="brief-placeholder" data-c1-placeholder>
                例:想要一种富家千金感的香……
              </span>
              <span className="brief-typed" data-c1-typed />
              <span className="brief-caret" data-c1-caret aria-hidden="true" />
            </div>
          </div>

          <div className="panel brief-expand-panel" data-c1-expand>
            <p className="panel-title">系统展开为专业需求</p>
            <ul className="brief-expand-list">
              {expanded.map((row) => (
                <li key={row.label} data-c1-expand-row>
                  <span className="k">{row.label}</span>
                  <span className="v">{row.value}</span>
                </li>
              ))}
            </ul>
            <p className="brief-price-note" data-c1-pricenote>
              {CH1.priceNote}
            </p>
          </div>
        </div>

        <div className="brief-right">
          <div className="panel brief-results" data-c1-results>
            <p className="panel-title">
              检索结果 <span className="sim-tag">模拟数据</span>
            </p>
            <div className="brief-scroll" data-c1-scroll>
              <p className="brief-group" data-c1-group-direct>
                <span className="dot dot--sage" />
                {compact ? "可以直接推荐" : CH1.groups.direct}
              </p>
              {direct.map((c) => (
                <article className="cand" key={c.id} data-c1-cand={c.id}>
                  <header>
                    <strong>{c.name}</strong>
                    <span className="price">{c.price} 元/kg</span>
                  </header>
                  <p>{c.reason}</p>
                </article>
              ))}
              <p className="brief-group" data-c1-group-modify>
                <span className="dot dot--rose" />
                {compact ? "建议修改后推荐" : CH1.groups.modify}
              </p>
              {modify.map((c) => (
                <article
                  className={`cand cand--modify${c.id === CH1_PICK ? " cand--pick" : ""}`}
                  key={c.id}
                  data-c1-cand={c.id}
                >
                  <header>
                    <strong>{c.name}</strong>
                    <span className="price">{c.price} 元/kg</span>
                  </header>
                  <p>{c.reason}</p>
                  {c.issue && <p className="issue">{c.issue}</p>}
                  {c.id === CH1_PICK && (
                    <button type="button" className="btn-ghost cand-rebase" data-c1-rebase tabIndex={-1}>
                      以此为基底改香
                    </button>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="scene-caption" data-fade>
        价格是排序目标,不是硬性等值条件;系统在 400—800 元/kg 区间检索。
      </p>
    </section>
  );
}
