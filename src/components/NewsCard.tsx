import type { NewsArticle } from "@/domain/content";
import { NEWS_CATEGORY_LABELS } from "@/domain/news-discovery";

export function NewsCard({ article }: { article: NewsArticle }) {
  return (
    <article className="content-card news-card">
      <div aria-hidden="true" className={`card-art card-art-${article.category}`}>
        <span>IGP / EDITORIAL</span>
        <span className="card-art-monogram">IGP</span>
      </div>
      <div className="card-meta">
        <span className="category-label">
          {NEWS_CATEGORY_LABELS[article.category]}
        </span>
        <span className="status-tag">DEMO</span>
      </div>
      <h3 className="card-title">
        <a href={`/news/${article.slug}/`}>{article.title}</a>
      </h3>
      <p className="muted">{article.summary}</p>
      <div className="card-footer">
        <span className="muted">Fuente no conectada</span>
        <a className="text-link" href={`/news/${article.slug}/`}>
          Leer artículo <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
}
