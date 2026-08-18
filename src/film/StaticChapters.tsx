import { useState } from "react";
import { CHAPTERS } from "./choreo";
import { SceneBrief } from "./scenes/SceneBrief";
import { SceneGcms } from "./scenes/SceneGcms";
import { SceneFlash } from "./scenes/SceneFlash";
import { SceneBalance } from "./scenes/SceneBalance";
import { SceneAdapter } from "./scenes/SceneAdapter";
import { SceneV0 } from "./scenes/SceneV0";

const SCENES = [SceneBrief, SceneGcms, SceneFlash, SceneBalance, SceneAdapter, SceneV0];

/**
 * 减少动态模式:不自动播放复杂动画。
 * 每章以清晰的静态分步状态呈现,观众通过章节按钮自行切换。
 */
export function StaticChapters() {
  const [active, setActive] = useState(0);
  const Scene = SCENES[active];
  return (
    <div className="reduced-shell">
      <p className="reduced-note">已按系统「减少动态效果」偏好显示静态分步演示。请选择章节查看。</p>
      <div className="reduced-nav" role="group" aria-label="章节">
        {CHAPTERS.map((c, i) => (
          <button
            key={c.label}
            type="button"
            className="chapter-tab"
            aria-current={active === i ? "true" : undefined}
            onClick={() => setActive(i)}
          >
            <span className="num">{c.num}</span>
            <span className="tab-name">{c.short}</span>
          </button>
        ))}
      </div>
      <div className="reduced-stage is-static">
        <Scene compact />
      </div>
    </div>
  );
}
