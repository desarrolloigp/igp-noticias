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
    <section aria-labelledby="news-list-title" className="section newsroom-listing">
      <div className="newsroom-toolbar">
        <div>
          <p className="eyebrow">Explora el centro editorial</p>
          <h2 id="news-list-title">Noticias y contexto</h2>
          <p className="muted newsroom-description">
            Búsqueda y filtros locales para probar la experiencia. Las piezas
            son ejemplos, no noticias actuales.
          </p>
        </div>
        <label className="news-search">
          <span>Buscar por palabra clave</span>
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ej. opciones, fuente, macro"
            type="search"
            value={query}
          />
          <span aria-hidden="true" className="search-mark">
            /
          </span>
        </label>
      </div>

      <div className="newsroom-filters">
        <div aria-label="Filtrar noticias por categoría" className="category-filters" role="group">
          {NEWS_CATEGORY_FILTERS.map((filter) => {
            const count =
              filter.value === "all"
                ? articles.length
                : articles.filter((article) => article.category === filter.value)
                    .length;

            return (
              <button
                aria-pressed={category === filter.value}
                className={`filter-chip${category === filter.value ? " is-active" : ""}`}
                key={filter.value}
                onClick={() => setCategory(filter.value)}
                type="button"
              >
                {filter.label}
                <span>{count}</span>
              </button>
            );
          })}
        </div>
        <label className="sort-control">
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

      <div aria-live="polite" className="results-summary" role="status">
        <span>
          {results.length} {results.length === 1 ? "pieza" : "piezas"} de
          demostración
        </span>
        {hasFilters && (
          <button className="clear-filters" onClick={clearFilters} type="button">
            Limpiar filtros
          </button>
        )}
      </div>

      {featuredArticle ? (
        <>
          <article className="featured-story">
            <div className="featured-story-copy">
              <div className="card-meta">
                <span className="status-tag">LECTURA DESTACADA · DEMO</span>
                <span className="category-label">
                  {NEWS_CATEGORY_LABELS[featuredArticle.category]}
                </span>
              </div>
              <p className="featured-kicker">CONTENIDO ILUSTRATIVO</p>
              <h3 className="featured-title">
                <a href={`/news/${featuredArticle.slug}/`}>
                  {featuredArticle.title}
                </a>
              </h3>
              <p className="featured-summary">{featuredArticle.summary}</p>
              <div className="featured-story-footer">
                <span>Fuente no conectada · Sin revisión editorial</span>
                <a
                  className="text-link"
                  href={`/news/${featuredArticle.slug}/`}
                >
                  Abrir artículo <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
            <div aria-hidden="true" className="featured-art">
              <div className="featured-art-grid" />
              <div className="featured-art-orbit featured-art-orbit-one" />
              <div className="featured-art-orbit featured-art-orbit-two" />
              <span className="featured-art-monogram">IGP</span>
              <span className="featured-art-caption">
                INFORMACIÓN
                <br />
                CON CRITERIO
              </span>
              <span className="featured-art-index">EDITORIAL / 01</span>
            </div>
          </article>

          {results.length > 1 && (
            <div className="news-results-grid">
              {results.slice(1).map((article) => (
                <NewsCard article={article} key={article.id} />
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="news-empty-state">
          <span aria-hidden="true" className="empty-state-mark">
            0
          </span>
          <h3>No encontramos piezas con esos filtros</h3>
          <p>Prueba otra palabra o vuelve a ver todas las categorías.</p>
          <button className="button button-secondary" onClick={clearFilters} type="button">
            Ver todas las noticias demo
          </button>
        </div>
      )}
    </section>
  );
}
