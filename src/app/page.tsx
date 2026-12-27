import { DemoNotice } from "@/components/DemoNotice";
import { NewsCard } from "@/components/NewsCard";
import { StrategyCard } from "@/components/StrategyCard";
import { TelegramChannelBanner } from "@/components/TelegramChannelBanner";
import { demoArticle, demoStrategy } from "@/data/demo-content";
import { NEWS_CATEGORY_LABELS } from "@/domain/news-discovery";
import { listPublishedArticles } from "@/lib/articles";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [publishedNews, publishedStrategies] = await Promise.all([
    listPublishedArticles("news"),
    listPublishedArticles("strategy"),
  ]);
  const hasPublished = publishedNews.length > 0 || publishedStrategies.length > 0;

  return (
    <>
      <section className="hero">
        <div className="container hero-content">
          <p className="eyebrow">Innovación en Gestión Patrimonial</p>
          <h1>Noticias y contexto, con fuente y criterio.</h1>
          <p className="hero-copy">
            Protege y crece tu patrimonio. Consulta información financiera
            presentada con trazabilidad, claridad y revisión editorial.
          </p>
          <div className="button-row">
            <a className="button button-primary" href="/news/">
              Explorar noticias
            </a>
            <a className="button button-secondary" href="/strategies/">
              Ver estrategias
            </a>
          </div>
          {!hasPublished && <DemoNotice />}
          <TelegramChannelBanner />
        </div>
      </section>

      <section aria-labelledby="latest-title" className="section container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Centro editorial</p>
            <h2 id="latest-title">Últimas noticias</h2>
          </div>
          <a className="text-link" href="/news/">
            Ver todas
          </a>
        </div>
        <div className="card-grid">
          {publishedNews.length > 0 ? (
            publishedNews.slice(0, 3).map((article) => (
              <article className="content-card news-card" key={article.id}>
                <div aria-hidden="true" className={`card-art card-art-${article.category}`}>
                  <span>IGP / EDITORIAL</span>
                  <span className="card-art-monogram">IGP</span>
                </div>
                <div className="card-meta">
                  <span className="category-label">
                    {NEWS_CATEGORY_LABELS[article.category]}
                  </span>
                  {article.asset && <span className="status-tag">{article.asset}</span>}
                </div>
                <h3 className="card-title">
                  <a href={`/news/${article.slug}/`}>{article.title}</a>
                </h3>
                <p className="muted">{article.summary}</p>
                <div className="card-footer">
                  <span className="muted">
                    {article.sourceAttribution ?? "Redacción IGP"}
                  </span>
                  <a className="text-link" href={`/news/${article.slug}/`}>
                    Leer artículo <span aria-hidden="true">→</span>
                  </a>
                </div>
              </article>
            ))
          ) : (
            <NewsCard article={demoArticle} />
          )}
        </div>
      </section>

      <section aria-labelledby="strategy-title" className="section container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Lectura estructurada</p>
            <h2 id="strategy-title">Estrategias</h2>
          </div>
          <a className="text-link" href="/strategies/">
            Ver todas
          </a>
        </div>
        <div className="card-grid">
          {publishedStrategies.length > 0 ? (
            publishedStrategies.slice(0, 3).map((strategy) => (
              <article className="content-card" key={strategy.id}>
                <div className="card-meta">
                  <span className="status-tag">ESTRATEGIA</span>
                  <span className="muted">{strategy.asset ?? "Sin activo"}</span>
                </div>
                <h3 className="card-title">
                  <a href={`/strategies/${strategy.slug}/`}>{strategy.title}</a>
                </h3>
                <p className="muted">{strategy.summary}</p>
                <a className="text-link" href={`/strategies/${strategy.slug}/`}>
                  Ver ficha completa <span aria-hidden="true">→</span>
                </a>
              </article>
            ))
          ) : (
            <StrategyCard strategy={demoStrategy} />
          )}
        </div>
      </section>
    </>
  );
}
