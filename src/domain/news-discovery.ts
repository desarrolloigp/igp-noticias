import type { NewsArticle } from "@/domain/content";

export type NewsCategoryFilter = NewsArticle["category"] | "all";
export type NewsSortOrder = "editorial" | "title-asc";

export const NEWS_CATEGORY_FILTERS: ReadonlyArray<{
  value: NewsCategoryFilter;
  label: string;
}> = [
  { value: "all", label: "Todas" },
  { value: "markets", label: "Mercados" },
  { value: "macro", label: "Macroeconomía" },
  { value: "options-flow", label: "Flujo de opciones" },
  { value: "strategy", label: "Estrategias" },
];

export const NEWS_CATEGORY_LABELS: Record<NewsArticle["category"], string> = {
  markets: "Mercados",
  macro: "Macroeconomía",
  "options-flow": "Flujo de opciones",
  strategy: "Estrategias",
};

export function filterNewsArticles(
  articles: readonly NewsArticle[],
  options: {
    query: string;
    category: NewsCategoryFilter;
    sort: NewsSortOrder;
  },
): NewsArticle[] {
  const query = options.query.trim().toLocaleLowerCase("es");
  const matches = articles.filter((article) => {
    if (options.category !== "all" && article.category !== options.category) {
      return false;
    }

    if (!query) return true;

    const searchableText = [
      article.title,
      article.summary,
      NEWS_CATEGORY_LABELS[article.category],
      ...article.assets,
    ]
      .join(" ")
      .toLocaleLowerCase("es");

    return searchableText.includes(query);
  });

  if (options.sort === "title-asc") {
    matches.sort((first, second) =>
      first.title.localeCompare(second.title, "es", { sensitivity: "base" }),
    );
  }

  return matches;
}
