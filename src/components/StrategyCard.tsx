import type { Strategy } from "@/domain/content";

export function StrategyCard({ strategy }: { strategy: Strategy }) {
  return (
    <article className="content-card">
      <div className="card-meta">
        <span className="status-tag">DEMO · NO OPERATIVA</span>
        <span className="muted">{strategy.asset}</span>
      </div>
      <h2 className="card-title">
        <a href={`/strategies/${strategy.slug}/`}>{strategy.title}</a>
      </h2>
      <p className="muted">{strategy.summary}</p>
      <a className="text-link" href={`/strategies/${strategy.slug}/`}>
        Ver estructura <span aria-hidden="true">→</span>
      </a>
    </article>
  );
}
