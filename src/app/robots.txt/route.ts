export const runtime = "nodejs";

function resolveSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "https://igpsoluciones.com"
  );
}

export function GET(): Response {
  const siteUrl = resolveSiteUrl();
  const body = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin/",
    "Disallow: /profile/",
    "Disallow: /api/",
    "",
    "Content-Signal: search=yes, ai-input=yes, ai-train=no",
    `Sitemap: ${siteUrl}/sitemap.xml`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
