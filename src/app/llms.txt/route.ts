export const runtime = "nodejs";

function resolveSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "https://igpsoluciones.com"
  );
}

export function GET(): Response {
  const siteUrl = resolveSiteUrl();
  const markdown = [
    "# IGP Soluciones — IGP Noticias",
    "",
    "> Centro editorial de IGP Soluciones (Innovación en Gestión Patrimonial): noticias financieras, macroeconomía, educación y fichas estructuradas de estrategias con revisión editorial humana.",
    "",
    "## Rutas principales",
    `- [Inicio](${siteUrl}/): Portada editorial y acceso rápido a noticias y estrategias.`,
    `- [Noticias](${siteUrl}/news/): Artículos y análisis por categoría (Mercados, Macroeconomía, Educación, Estrategias).`,
    `- [Estrategias](${siteUrl}/strategies/): Fichas estructuradas con activo, zona de entrada, objetivo y gestión de riesgo.`,
    `- [Acerca de IGP](${siteUrl}/about/): Información institucional de IGP Soluciones.`,
    `- [Contacto](${siteUrl}/contact/): Canales oficiales de soporte y contacto.`,
    "",
    "## Documentación legal y técnica",
    `- [Política de Privacidad](https://igpsoluciones.com/privacy/)`,
    `- [Términos y Condiciones](https://igpsoluciones.com/terms/)`,
    `- [Sitemap XML](${siteUrl}/sitemap.xml)`,
    `- [MCP Server Card (SEP-1649)](${siteUrl}/.well-known/mcp/server-card.json)`,
    "",
    "## Política de contenido",
    "- Todo el contenido publicado es estrictamente informativo y no constituye asesoría financiera ni recomendación de inversión.",
    "- Directiva Content-Signal: search=yes, ai-input=yes, ai-train=no.",
    "",
  ].join("\n");

  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
