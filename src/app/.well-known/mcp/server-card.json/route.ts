export const runtime = "nodejs";

function resolveSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "https://igpsoluciones.com"
  );
}

export function GET(): Response {
  const siteUrl = resolveSiteUrl();
  const card = {
    name: "igp-noticias",
    version: "1.0.0",
    description:
      "IGP Soluciones — Portal editorial de noticias financieras, educación y fichas de estrategias.",
    endpoint: `${siteUrl}/api/markdown`,
    documentation: `${siteUrl}/llms.txt`,
    capabilities: {
      tools: false,
      resources: true,
      prompts: false,
      webmcp: true,
      markdownNegotiation: true,
    },
  };

  return Response.json(card, {
    headers: {
      "Cache-Control": "public, max-age=3600",
    },
  });
}
