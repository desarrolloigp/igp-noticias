"use client";

import { useMemo, useState } from "react";
import {
  filterNewsArticles,
  NEWS_CATEGORY_FILTERS,
  NEWS_CATEGORY_LABELS,
  type NewsCategoryFilter,
  type NewsSortOrder,
} from "@/domain/news-discovery";
import type { NewsArticle } from "@/domain/content";
import { NewsCard } from "@/components/NewsCard";

export function Newsroom({ articles }: { articles: NewsArticle[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<NewsCategoryFilter>("all");
  const [sort, setSort] = useState<NewsSortOrder>("editorial");

  const results = useMemo(
    () => filterNewsArticles(articles, { query, category, sort }),
    [articles, category, query, sort],
  );
  const featuredArticle = results[0];
  const hasFilters = query.trim().length > 0 || category !== "all";

  function clearFilters() {
    setQuery("");
    setCategory("all");
    setSort("editorial");
  }

  return (
    <section aria-labelledby="news-list-title" className="igp-newsroom">
      <div className="igp-newsroom-toolbar">
        <div>
          <h2 className="igp-newsroom-title" id="news-list-title">
            Explora el <span className="igp-gradient-gold">centro editorial</span>
          </h2>
          <p className="igp-muted">
            Filtra por categoría o busca por palabra clave.
          </p>
        </div>
        <label className="igp-search-box">
          <span className="sr-only">Buscar por palabra clave</span>
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar noticias, educación, macro..."
            type="search"
            value={query}
          />
        </label>
      </div>

      <div className="igp-filter-bar">
        <div
          aria-label="Filtrar noticias por categoría"
          className="igp-filter-chips"
          role="group"
        >
          {NEWS_CATEGORY_FILTERS.map((filter) => {
            const count =
              filter.value === "all"
                ? articles.length
                : articles.filter((article) => article.category === filter.value)
                    .length;

            return (
              <button
                aria-pressed={category === filter.value}
                className={
                  category === filter.value
                    ? "igp-filter-pill is-active"
                    : "igp-filter-pill"
                }
                key={filter.value}
                onClick={() => setCategory(filter.value)}
                type="button"
              >
                <span>{filter.label}</span>
                <span className="igp-filter-count">{count}</span>
              </button>
            );
          })}
        </div>

        <label className="igp-sort-box">
          <span>Ordenar</span>
          <select
            onChange={(event) =>
              setSort(
                event.currentTarget.value === "title-asc"
                  ? "title-asc"
                  : "editorial",
              )
            }
            value={sort}
          >
            <option value="editorial">Selección editorial</option>
            <option value="title-asc">Título: A–Z</option>
          </select>
        </label>
      </div>

      <div aria-live="polite" className="igp-results-bar" role="status">
        <span className="igp-muted">
          {results.length} {results.length === 1 ? "artículo" : "artículos"}
        </span>
        {hasFilters && (
          <button
            className="igp-clear-btn"
            onClick={clearFilters}
            type="button"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {featuredArticle ? (
        <>
          <article className="igp-featured-card">
            <div className="igp-dark-card-meta">
              <span className="igp-pill-aqua">Lectura destacada</span>
              <span className="igp-pill-purple">
                {NEWS_CATEGORY_LABELS[featuredArticle.category]}
              </span>
            </div>
            <h3 className="igp-featured-heading">
              <a href={`/news/${featuredArticle.slug}/`}>
                {featuredArticle.title}
              </a>
            </h3>
            <p className="igp-featured-copy">{featuredArticle.summary}</p>
            <div className="igp-featured-footer">
              <span className="igp-muted">Redacción IGP · Revisión editorial</span>
              <a
                className="igp-btn-gold"
                href={`/news/${featuredArticle.slug}/`}
              >
                Abrir artículo <span aria-hidden="true">→</span>
              </a>
            </div>
          </article>

          {results.length > 1 && (
            <div className="igp-editorial-grid">
              {results.slice(1).map((article) => (
                <NewsCard article={article} key={article.id} />
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="igp-empty-card">
          <h3>No encontramos artículos con esos filtros</h3>
          <p className="igp-muted">
            Prueba otra palabra clave o vuelve a ver todas las categorías.
          </p>
          <button
            className="igp-btn-gold"
            onClick={clearFilters}
            type="button"
          >
            Ver todas las noticias
          </button>
        </div>
      )}
    </section>
  );
}
