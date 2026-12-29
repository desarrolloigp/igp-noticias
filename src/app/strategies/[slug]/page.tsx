import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoNotice } from "@/components/DemoNotice";
import { RichArticleBody } from "@/components/RichArticleBody";
import { TelegramChannelBanner } from "@/components/TelegramChannelBanner";
import { demoStrategy } from "@/data/demo-content";
import { ARTICLE_STATUS_LABELS } from "@/domain/managed-article";
import { hasPermission } from "@/domain/permissions";
import {
  findManagedArticleBySlug,
  findPublishedArticleBySlug,
} from "@/lib/articles";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Detalle de estrategia",
};

export default async function StrategyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const publishedStrategy = await findPublishedArticleBySlug(slug, "strategy");
  if (publishedStrategy) {
    return (
      <article className="page-shell container article-shell">
        <div>
          <a className="article-back-link" href="/strategies/">
            ← Volver a estrategias
          </a>
        </div>
        <div className="igp-news-kicker">
          Estrategias{publishedStrategy.asset ? ` · ${publishedStrategy.asset}` : ""}
        </div>
        <h1>{publishedStrategy.title}</h1>
        <p className="page-intro">{publishedStrategy.summary}</p>
        <div className="article-byline">
          <span>
            Publicado:{" "}
            {new Date(
              publishedStrategy.publishedAt ?? publishedStrategy.updatedAt,
            ).toLocaleString("es")}
          </span>
          {publishedStrategy.approvedByName && (
            <span>Aprobado por: {publishedStrategy.approvedByName}</span>
          )}
        </div>
        <div className="article-content">
          <dl className="source-details">
            <div>
              <dt>Activo</dt>
              <dd>{publishedStrategy.asset ?? "No especificado"}</dd>
            </div>
            <div>
              <dt>Zona de entrada</dt>
              <dd>{publishedStrategy.entryZone ?? "No especificada"}</dd>
            </div>
            <div>
              <dt>Objetivo</dt>
              <dd>{publishedStrategy.targetZone ?? "No especificado"}</dd>
            </div>
            <div>
              <dt>Gestión de riesgo / Invalidación</dt>
              <dd>{publishedStrategy.riskManagement ?? "No especificada"}</dd>
            </div>
            <div>
              <dt>Fuente / Atribución</dt>
              <dd>{publishedStrategy.sourceAttribution ?? "Redacción IGP"}</dd>
            </div>
          </dl>
          <h2>Contexto editorial</h2>
          <RichArticleBody body={publishedStrategy.body} />
          <p className="disclaimer">
            Ficha estrictamente informativa. No constituye asesoría financiera,
            señal de operación ni promesa de rentabilidad.
          </p>
          {publishedStrategy.showTelegramCta && <TelegramChannelBanner />}
        </div>
      </article>
    );
  }

  if (slug === demoStrategy.slug) {
    return (
      <article className="page-shell container article-shell">
        <div>
          <a className="article-back-link" href="/strategies/">
            ← Volver a estrategias
          </a>
        </div>
        <div className="igp-news-kicker">Estrategias · Ejemplo ilustrativo</div>
        <h1>{demoStrategy.title}</h1>
        <p className="page-intro">{demoStrategy.summary}</p>
        <DemoNotice />
        <div className="article-content">
          <p>{demoStrategy.context}</p>
          <dl className="source-details">
            <div>
              <dt>Activo</dt>
              <dd>{demoStrategy.asset}</dd>
            </div>
            <div>
              <dt>Zona de entrada</dt>
              <dd>No especificada</dd>
            </div>
            <div>
              <dt>Objetivo</dt>
              <dd>No especificado</dd>
            </div>
            <div>
              <dt>Riesgo</dt>
              <dd>No especificado</dd>
            </div>
          </dl>
          <p className="disclaimer">{demoStrategy.disclaimer}</p>
        </div>
        <a className="text-link" href="/strategies/">
          ← Volver a estrategias
        </a>
      </article>
    );
  }

  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, "article:update")) notFound();
  const previewStrategy = await findManagedArticleBySlug(slug);
  if (!previewStrategy || previewStrategy.contentType !== "strategy") notFound();

  return (
    <article className="page-shell container article-shell">
      <div>
        <a className="article-back-link" href="/admin/articles/">
          ← Volver al panel editorial
        </a>
      </div>
      <div className="igp-news-kicker">Estrategias · VISTA PREVIA PRIVADA</div>
      <h1>{previewStrategy.title}</h1>
      <p className="page-intro">{previewStrategy.summary}</p>
      <div className="article-byline">
        <span className="status-tag">
          {ARTICLE_STATUS_LABELS[previewStrategy.status].toUpperCase()} · NO PUBLICADO
        </span>
        <span>Autor: {previewStrategy.authorName ?? "No disponible"}</span>
      </div>
      <div className="article-content">
        <dl className="source-details">
          <div>
            <dt>Activo</dt>
            <dd>{previewStrategy.asset ?? "Pendiente"}</dd>
          </div>
          <div>
            <dt>Zona de entrada</dt>
            <dd>{previewStrategy.entryZone ?? "Pendiente"}</dd>
          </div>
          <div>
            <dt>Objetivo</dt>
            <dd>{previewStrategy.targetZone ?? "Pendiente"}</dd>
          </div>
          <div>
            <dt>Gestión de riesgo</dt>
            <dd>{previewStrategy.riskManagement ?? "Pendiente"}</dd>
          </div>
          <div>
            <dt>Fuente / Atribución</dt>
            <dd>{previewStrategy.sourceAttribution ?? "Pendiente"}</dd>
          </div>
        </dl>
        <h2>Contexto editorial</h2>
        <RichArticleBody body={previewStrategy.body} />
        {previewStrategy.showTelegramCta && <TelegramChannelBanner />}
      </div>
    </article>
  );
}
