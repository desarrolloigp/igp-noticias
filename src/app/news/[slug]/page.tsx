import { notFound } from "next/navigation";
import { DemoNotice } from "@/components/DemoNotice";
import { RichArticleBody } from "@/components/RichArticleBody";
import { NEWS_CATEGORY_LABELS } from "@/domain/news-discovery";
import { demoArticles } from "@/data/demo-content";
import { hasPermission } from "@/domain/permissions";
import { findManagedArticleBySlug } from "@/lib/articles";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const demoArticle = demoArticles.find((item) => item.slug === slug);

  if (demoArticle) {
    return (
      <article className="page-shell container article-shell">
        <a className="article-back-link" href="/news/">
          ← Volver al centro editorial
        </a>
        <p className="eyebrow">
          {NEWS_CATEGORY_LABELS[demoArticle.category]} · CONTENIDO DE MUESTRA
        </p>
        <h1>{demoArticle.title}</h1>
        <p className="page-intro">{demoArticle.summary}</p>
        <div className="article-byline">
          <span className="status-tag">DEMO · NO PUBLICAR</span>
          <span>Fuente no conectada</span>
          <span>Sin fecha de origen</span>
        </div>
        <DemoNotice />
        <div className="article-content">
          <h2>Contexto editorial</h2>
          {demoArticle.body.split("\n\n").map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <dl className="source-details">
            <div>
              <dt>Fuente</dt>
              <dd>Sin fuente externa; ejemplo ilustrativo del portal</dd>
            </div>
            <div>
              <dt>Fecha de origen</dt>
              <dd>No aplica a este contenido demostrativo</dd>
            </div>
            <div>
              <dt>Revisión</dt>
              <dd>Sin revisión editorial; no publicar ni distribuir</dd>
            </div>
          </dl>
          <p className="disclaimer">
            La información financiera publicada en una versión futura será
            informativa y no constituirá una recomendación de inversión.
          </p>
        </div>
      </article>
    );
  }

  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "article:update")) notFound();
  const article = await findManagedArticleBySlug(slug);
  if (!article) notFound();

  return (
    <article className="page-shell container article-shell">
      <a className="article-back-link" href="/admin/articles/">
        ← Volver al panel editorial
      </a>
      <p className="eyebrow">{NEWS_CATEGORY_LABELS[article.category]} · BORRADOR PRIVADO</p>
      <h1>{article.title}</h1>
      <p className="page-intro">{article.summary}</p>
      <div className="article-byline">
        <span className="status-tag">BORRADOR · NO PUBLICADO</span>
        <span>Autor: {article.authorName ?? "No disponible"}</span>
        <span>Última edición: {new Date(article.updatedAt).toLocaleString("es")}</span>
      </div>
      <div className="article-content">
        <h2>Contenido del borrador</h2>
        <RichArticleBody body={article.body} />
        <dl className="source-details">
          <div>
            <dt>Visibilidad</dt>
            <dd>Privado; solo visible para usuarios con permisos editoriales</dd>
          </div>
          <div>
            <dt>Estado</dt>
            <dd>Borrador sin publicación ni distribución</dd>
          </div>
          <div>
            <dt>Edición</dt>
            <dd>Requiere revisión editorial humana antes de cualquier uso público</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
