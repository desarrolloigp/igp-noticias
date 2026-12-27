import type { NewsArticle } from "@/domain/content";
import { NEWS_CATEGORY_LABELS } from "@/domain/news-discovery";

export function NewsCard({ article }: { article: NewsArticle }) {
  return (
    <article className="igp-dark-card">
      <div className="igp-dark-card-meta">
        <span className="igp-pill-aqua">
          {NEWS_CATEGORY_LABELS[article.category]}
        </span>
        {article.assets[0] && (
          <span className="igp-pill-purple">{article.assets[0]}</span>
        )}
      </div>
      <h3 className="igp-card-heading">
        <a href={`/news/${article.slug}/`}>{article.title}</a>
      </h3>
      <p className="igp-muted">{article.summary}</p>
      <div className="igp-dark-card-foot">
        <span>Redacción IGP</span>
        <a href={`/news/${article.slug}/`}>
          Leer artículo <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
}
