import type { MetadataRoute } from "next";
import { listPublishedArticles } from "@/lib/articles";

export const dynamic = "force-dynamic";

function resolveSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "https://igpsoluciones.com"
  );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = resolveSiteUrl();
  const staticPaths = [
    "/",
    "/news/",
    "/strategies/",
    "/about/",
    "/contact/",
    "/privacy/",
    "/terms/",
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
  }));

  try {
    const published = await listPublishedArticles();
    for (const item of published) {
      const prefix = item.contentType === "strategy" ? "/strategies" : "/news";
      entries.push({
        url: `${baseUrl}${prefix}/${item.slug}/`,
        lastModified: new Date(item.updatedAt),
      });
    }
  } catch {
    // Preserve static sitemap entries if DB is unavailable at generation time.
  }

  return entries;
}
