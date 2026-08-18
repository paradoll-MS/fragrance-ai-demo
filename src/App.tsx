import { FilmStage } from "./film/FilmStage";
import { StaticChapters } from "./film/StaticChapters";
import { useMediaQuery, usePrefersReducedMotion } from "./hooks";
import { DISCLAIMER } from "./demoData";

export default function App() {
  const reduced = usePrefersReducedMotion();
  const isMobile = useMediaQuery("(max-width: 768px)");

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="brand">香氛研究手册</p>
        <p className="tagline">AI 辅助香精研发 · 产品演示(全部为模拟数据)</p>
      </header>
      {reduced ? <StaticChapters /> : <FilmStage isMobile={isMobile} />}
      <footer className="app-footer">
        <p>{DISCLAIMER}</p>
      </footer>
    </div>
  );
}
