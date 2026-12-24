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
      <a className="article-back-link" href="/admin/">
        ← Volver al panel
      </a>
      <p className="eyebrow">Gestión de contenido</p>
      <h1>Noticias y estrategias</h1>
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
