import type { Metadata } from "next";
import { DemoNotice } from "@/components/DemoNotice";
import { Newsroom } from "@/components/Newsroom";
import { demoArticles } from "@/data/demo-content";
import { NEWS_CATEGORY_LABELS } from "@/domain/news-discovery";
import { listPublishedArticles } from "@/lib/articles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Noticias",
};

export default async function NewsPage() {
  const publishedNews = await listPublishedArticles("news");

  return (
    <div className="news-page">
      <section aria-labelledby="newsroom-title" className="newsroom-hero container">
        <div className="newsroom-hero-copy">
          <p className="eyebrow">Centro editorial IGP</p>
          <h1 id="newsroom-title">
            Información con origen. Contexto para leerla.
          </h1>
          <p className="newsroom-hero-intro">
            Un espacio para noticias y análisis financiero con trazabilidad de
            fuente y revisión editorial humana.
          </p>
          <div className="newsroom-principles">
            <span>Fuente identificable</span>
            <span>Revisión humana</span>
            <span>Sin señales de operación</span>
          </div>
        </div>
        <div aria-hidden="true" className="newsroom-hero-art">
          <div className="hero-art-grid" />
          <div className="hero-art-orbit hero-art-orbit-one" />
          <div className="hero-art-orbit hero-art-orbit-two" />
          <div className="hero-art-monogram">IGP</div>
          <div className="hero-art-caption">
            <span>NOTICIAS</span>
            <span>CON CRITERIO</span>
          </div>
          <span className="hero-art-index">INNOVACIÓN EN GESTIÓN PATRIMONIAL</span>
        </div>
      </section>

      <div className="container newsroom-content">
        {publishedNews.length > 0 ? (
          <div className="card-grid content-list">
            {publishedNews.map((article) => (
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
                <h2 className="card-title">
                  <a href={`/news/${article.slug}/`}>{article.title}</a>
                </h2>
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
            ))}
          </div>
        ) : (
          <>
            <DemoNotice />
            <Newsroom articles={demoArticles} />
          </>
        )}
      </div>
    </div>
  );
}
