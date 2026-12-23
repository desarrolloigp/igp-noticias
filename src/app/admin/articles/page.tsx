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
      <h1>Artículos</h1>
      <p className="page-intro">
        Los cambios se guardan como borradores privados. En esta etapa el panel
        no publica ni distribuye contenido automáticamente.
      </p>
      <ArticleManager
        initialArticles={articles}
        role={user.role}
      />
    </section>
  );
}
