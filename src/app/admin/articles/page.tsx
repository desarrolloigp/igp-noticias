import type { Metadata } from "next";
import { ArticleManager } from "@/components/ArticleManager";
import { listManagedArticles } from "@/lib/articles";
import { requirePermission } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Gestión de artículos" };

export default async function AdminArticlesPage() {
  const user = await requirePermission("article:create");
  const articles = await listManagedArticles();

  return (
    <section className="page-shell container admin-shell">
      <div>
        <a className="article-back-link" href="/admin/">
          ← Volver al panel
        </a>
      </div>
      <div className="igp-news-kicker">Gestión de contenido</div>
      <h1>
        Noticias y <span className="igp-gold-text">Estrategias</span>
      </h1>
      <p className="page-intro">
        Crea y revisa noticias o fichas de estrategia con auditoría de cambios.
        Solo un administrador puede aprobar y publicar contenido en el portal.
      </p>
      <ArticleManager
        initialArticles={articles}
        role={user.role}
      />
    </section>
  );
}
