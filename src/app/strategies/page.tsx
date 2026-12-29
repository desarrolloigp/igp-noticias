import type { Metadata } from "next";
import { DemoNotice } from "@/components/DemoNotice";
import { StrategyCard } from "@/components/StrategyCard";
import { TelegramChannelBanner } from "@/components/TelegramChannelBanner";
import { demoStrategy } from "@/data/demo-content";
import { listPublishedArticles } from "@/lib/articles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Estrategias",
};

export default async function StrategiesPage() {
  const publishedStrategies = await listPublishedArticles("strategy");

  return (
    <section className="page-shell container">
      <div className="igp-news-kicker">Contexto y gestión de riesgo</div>
      <h1>
        Estrategias <span className="igp-gold-text">IGP</span>
      </h1>
      <p className="page-intro">
        Fichas estructuradas con activo, zona de entrada, objetivo y gestión de
        riesgo. Contenido informativo; no constituye una orden de operación.
      </p>
      <div style={{ marginBlock: "1.75rem 2rem" }}>
        <TelegramChannelBanner />
      </div>
      {publishedStrategies.length > 0 ? (
        <div className="card-grid content-list">
          {publishedStrategies.map((strategy) => (
            <article className="content-card" key={strategy.id}>
              <div className="card-meta">
                <span className="status-tag">ESTRATEGIA</span>
                <span className="muted">{strategy.asset ?? "Sin activo"}</span>
              </div>
              <h2 className="card-title">
                <a href={`/strategies/${strategy.slug}/`}>{strategy.title}</a>
              </h2>
              <p className="muted">{strategy.summary}</p>
              <a className="text-link" href={`/strategies/${strategy.slug}/`}>
                Ver ficha completa <span aria-hidden="true">→</span>
              </a>
            </article>
          ))}
        </div>
      ) : (
        <>
          <DemoNotice />
          <div className="card-grid content-list">
            <StrategyCard strategy={demoStrategy} />
          </div>
        </>
      )}
    </section>
  );
}
