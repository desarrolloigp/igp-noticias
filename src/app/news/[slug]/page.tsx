import { notFound } from "next/navigation";
import { DemoNotice } from "@/components/DemoNotice";
import { RichArticleBody } from "@/components/RichArticleBody";
import { TelegramChannelBanner } from "@/components/TelegramChannelBanner";
import { ARTICLE_STATUS_LABELS } from "@/domain/managed-article";
import { NEWS_CATEGORY_LABELS } from "@/domain/news-discovery";
import { demoArticles } from "@/data/demo-content";
import { hasPermission } from "@/domain/permissions";
import {
  findManagedArticleBySlug,
  findPublishedArticleBySlug,
} from "@/lib/articles";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const publishedArticle = await findPublishedArticleBySlug(slug, "news");
  if (publishedArticle) {
    return (
      <article className="page-shell container article-shell">
        <div>
          <a className="article-back-link" href="/news/">
            ← Volver a noticias
          </a>
        </div>
        <div className="igp-news-kicker">
          {NEWS_CATEGORY_LABELS[publishedArticle.category]}
          {publishedArticle.asset ? ` · ${publishedArticle.asset}` : ""}
        </div>
        <h1>{publishedArticle.title}</h1>
        <p className="page-intro">{publishedArticle.summary}</p>
        <div className="article-byline">
          <span>
            Publicado:{" "}
            {new Date(
              publishedArticle.publishedAt ?? publishedArticle.updatedAt,
            ).toLocaleString("es")}
          </span>
          {publishedArticle.authorName && (
            <span>Autor: {publishedArticle.authorName}</span>
          )}
          {publishedArticle.approvedByName && (
            <span>Aprobado por: {publishedArticle.approvedByName}</span>
          )}
        </div>
        <div className="article-content">
          <RichArticleBody body={publishedArticle.body} />
          <dl className="source-details">
            <div>
              <dt>Fuente / Atribución</dt>
              <dd>{publishedArticle.sourceAttribution ?? "Redacción IGP"}</dd>
            </div>
            {publishedArticle.asset && (
              <div>
                <dt>Activo</dt>
                <dd>{publishedArticle.asset}</dd>
              </div>
            )}
            <div>
              <dt>Revisión</dt>
              <dd>Aprobado editorialmente por equipo IGP</dd>
            </div>
          </dl>
          <p className="disclaimer">
            Contenido informativo. No constituye asesoría financiera,
            recomendación de inversión ni garantía de rentabilidad.
          </p>
          {publishedArticle.showTelegramCta && <TelegramChannelBanner />}
        </div>
      </article>
    );
  }

  const demoArticle = demoArticles.find((item) => item.slug === slug);
  if (demoArticle) {
    return (
      <article className="page-shell container article-shell">
        <div>
          <a className="article-back-link" href="/news/">
            ← Volver a noticias
          </a>
        </div>
        <div className="igp-news-kicker">
          {NEWS_CATEGORY_LABELS[demoArticle.category]} · CONTENIDO DE MUESTRA
        </div>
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
            La información financiera publicada es informativa y no constituye
            una recomendación de inversión.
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
      <div>
        <a className="article-back-link" href="/admin/articles/">
          ← Volver al panel editorial
        </a>
      </div>
      <div className="igp-news-kicker">
        {NEWS_CATEGORY_LABELS[article.category]} · VISTA PREVIA PRIVADA
      </div>
      <h1>{article.title}</h1>
      <p className="page-intro">{article.summary}</p>
      <div className="article-byline">
        <span className="status-tag">
          {ARTICLE_STATUS_LABELS[article.status].toUpperCase()} · NO PUBLICADO
        </span>
        <span>Autor: {article.authorName ?? "No disponible"}</span>
        <span>Última edición: {new Date(article.updatedAt).toLocaleString("es")}</span>
      </div>
      <div className="article-content">
        <h2>Contenido editorial</h2>
        <RichArticleBody body={article.body} />
        <dl className="source-details">
          <div>
            <dt>Visibilidad</dt>
            <dd>Privado; solo visible para usuarios con permisos editoriales</dd>
          </div>
          <div>
            <dt>Estado</dt>
            <dd>{ARTICLE_STATUS_LABELS[article.status]}</dd>
          </div>
          <div>
            <dt>Atribución</dt>
            <dd>{article.sourceAttribution ?? "Sin atribución registrada"}</dd>
          </div>
        </dl>
        {article.showTelegramCta && <TelegramChannelBanner />}
      </div>
    </article>
  );
}
