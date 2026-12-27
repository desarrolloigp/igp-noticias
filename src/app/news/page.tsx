import type { Metadata } from "next";
import { Newsroom } from "@/components/Newsroom";
import { TelegramChannelBanner } from "@/components/TelegramChannelBanner";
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
    <div className="igp-news-page">
      <div aria-hidden="true" className="igp-ambient-glow" />

      <section aria-labelledby="newsroom-title" className="igp-news-hero container">
        <a className="igp-back-pill" href="/">
          ← Volver al inicio
        </a>
        <div className="igp-news-badge">✦ Centro Editorial · IGP Soluciones</div>
        <h1 className="igp-news-h1" id="newsroom-title">
          Novedades y análisis{" "}
          <span className="igp-gradient-gold">IGP Noticias</span>
        </h1>
        <p className="igp-news-lead">
          Información financiera, macroeconomía, educación y contexto de mercado
          con trazabilidad de fuente y revisión editorial humana.
        </p>
        <div className="igp-news-pills">
          <span className="igp-marquee-pill">🔎 Fuente identificable</span>
          <span className="igp-marquee-pill">✅ Revisión humana</span>
          <span className="igp-marquee-pill">📊 Mercados &amp; Educación</span>
        </div>
      </section>

      <div className="container igp-news-body">
        <div className="igp-telegram-wrap" style={{ marginBottom: "2rem" }}>
          <TelegramChannelBanner />
        </div>

        {publishedNews.length > 0 ? (
          <div className="igp-editorial-grid">
            {publishedNews.map((article) => (
              <article className="igp-dark-card" key={article.id}>
                <div className="igp-dark-card-meta">
                  <span className="igp-pill-aqua">
                    {NEWS_CATEGORY_LABELS[article.category]}
                  </span>
                  {article.asset && (
                    <span className="igp-pill-purple">{article.asset}</span>
                  )}
                </div>
                <h2 className="igp-card-heading">
                  <a href={`/news/${article.slug}/`}>{article.title}</a>
                </h2>
                <p className="igp-muted">{article.summary}</p>
                <div className="igp-dark-card-foot">
                  <span>{article.sourceAttribution ?? "Redacción IGP"}</span>
                  <a href={`/news/${article.slug}/`}>
                    Leer artículo <span aria-hidden="true">→</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <Newsroom articles={demoArticles} />
        )}
      </div>
    </div>
  );
}
