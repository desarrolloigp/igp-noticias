import { listPublishedArticles } from "@/lib/articles";

export const runtime = "nodejs";

function resolveSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "https://igpsoluciones.com"
  );
}

export async function GET(): Promise<Response> {
  const siteUrl = resolveSiteUrl();
  const lines = [
    "# IGP Soluciones — IGP Noticias",
    "",
    `Fuente canónica: ${siteUrl}`,
    `Índice para agentes: ${siteUrl}/llms.txt`,
    "",
    "## Publicaciones recientes",
  ];

  try {
    const published = await listPublishedArticles();
    if (published.length === 0) {
      lines.push(
        "- Consulta las secciones públicas en `/news/` y `/strategies/`.",
      );
    } else {
      for (const item of published.slice(0, 20)) {
        const prefix = item.contentType === "strategy" ? "/strategies" : "/news";
        lines.push(
          `- [${item.title}](${siteUrl}${prefix}/${item.slug}/) — ${item.summary}`,
        );
      }
    }
  } catch {
    lines.push("- Consulta las secciones públicas en `/news/` y `/strategies/`.");
  }

  return new Response(`${lines.join("\n")}\n`, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      "Cache-Control": "public, max-age=300",
    },
  });
}
