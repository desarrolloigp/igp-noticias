"use client";

import { useState, type FormEvent } from "react";
import { z } from "zod";
import {
  ARTICLE_STATUS_LABELS,
  CONTENT_TYPE_LABELS,
  articleAuditEntrySchema,
  canTransitionArticleStatus,
  managedArticleInputSchema,
  managedArticleSchema,
  validateEditorialReadiness,
  type ArticleAuditEntry,
  type EditorialContentType,
  type EditorialStatus,
  type ManagedArticle,
  type ManagedArticleInput,
} from "@/domain/managed-article";
import { extractEditorialMediaIds } from "@/domain/rich-content";
import type { UserRole } from "@/domain/auth";
import { RichTextEditor } from "@/components/RichTextEditor";

const articleResponseSchema = z.object({
  article: managedArticleSchema.optional(),
  error: z.string().optional(),
});
const auditResponseSchema = z.object({
  entries: z.array(articleAuditEntrySchema).optional(),
  error: z.string().optional(),
});
const deleteResponseSchema = z.object({
  ok: z.boolean().optional(),
  error: z.string().optional(),
});
const mediaDeleteResponseSchema = z.object({
  ok: z.boolean().optional(),
  error: z.string().optional(),
});

const categoryOptions = [
  { value: "markets", label: "Mercados" },
  { value: "macro", label: "Macroeconomía" },
  { value: "options-flow", label: "Educación" },
  { value: "strategy", label: "Estrategias" },
] as const;

const contentTypeOptions: Array<{ value: EditorialContentType; label: string }> = [
  { value: "news", label: CONTENT_TYPE_LABELS.news },
  { value: "strategy", label: CONTENT_TYPE_LABELS.strategy },
];

const allStatuses: EditorialStatus[] = [
  "draft",
  "review",
  "scheduled",
  "published",
  "archived",
];

const emptyArticle: ManagedArticleInput = {
  title: "",
  summary: "",
  body: "",
  category: "markets",
  contentType: "news",
  status: "draft",
  asset: null,
  sourceAttribution: null,
  entryZone: null,
  targetZone: null,
  riskManagement: null,
  scheduledFor: null,
  showTelegramCta: false,
};

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("es", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function ArticleManager({
  initialArticles,
  role,
}: {
  initialArticles: ManagedArticle[];
  role: UserRole;
}) {
  const [articles, setArticles] = useState(initialArticles);
  const [draft, setDraft] = useState<ManagedArticleInput>(emptyArticle);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingFromStatus, setEditingFromStatus] =
    useState<EditorialStatus>("draft");
  const [auditEntries, setAuditEntries] = useState<ArticleAuditEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pendingMediaIds, setPendingMediaIds] = useState<string[]>([]);
  const [editorInstance, setEditorInstance] = useState(0);

  const availableStatuses = allStatuses.filter((targetStatus) =>
    canTransitionArticleStatus(role, editingFromStatus, targetStatus),
  );

  async function loadAudit(articleId: string) {
    try {
      const response = await fetch(`/api/articles/${articleId}/audit/`);
      if (!response.ok) {
        setAuditEntries([]);
        return;
      }
      const parsed = auditResponseSchema.safeParse(await response.json());
      setAuditEntries(parsed.success && parsed.data.entries ? parsed.data.entries : []);
    } catch {
      setAuditEntries([]);
    }
  }

  async function discardTemporaryMedia(mediaIds: string[]): Promise<string[]> {
    const remaining: string[] = [];
    for (const mediaId of mediaIds) {
      try {
        const response = await fetch(
          `/api/media/editorial/?id=${encodeURIComponent(mediaId)}`,
          { method: "DELETE" },
        );
        if (response.status === 404) continue;
        const result = mediaDeleteResponseSchema.safeParse(await response.json());
        if (!response.ok || !result.success || !result.data.ok) {
          remaining.push(mediaId);
        }
      } catch {
        remaining.push(mediaId);
      }
    }
    return remaining;
  }

  async function resetForm() {
    const remainingMedia = await discardTemporaryMedia(pendingMediaIds);
    setPendingMediaIds(remainingMedia);
    setDraft(emptyArticle);
    setEditingId(null);
    setEditingFromStatus("draft");
    setAuditEntries([]);
    setError(
      remainingMedia.length
        ? `El formulario se limpió, pero no se pudieron quitar ${remainingMedia.length} imágenes temporales.`
        : null,
    );
    setNotice(null);
  }

  async function editArticle(article: ManagedArticle) {
    const remainingMedia = await discardTemporaryMedia(pendingMediaIds);
    setPendingMediaIds(remainingMedia);
    setDraft({
      title: article.title,
      summary: article.summary,
      body: article.body,
      category: article.category,
      contentType: article.contentType,
      status: article.status,
      asset: article.asset,
      sourceAttribution: article.sourceAttribution,
      entryZone: article.entryZone,
      targetZone: article.targetZone,
      riskManagement: article.riskManagement,
      scheduledFor: article.scheduledFor,
      showTelegramCta: article.showTelegramCta,
    });
    setEditingId(article.id);
    setEditingFromStatus(article.status);
    setError(
      remainingMedia.length
        ? `No se pudieron quitar ${remainingMedia.length} imágenes temporales.`
        : null,
    );
    setNotice(null);
    void loadAudit(article.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveArticle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const validated = managedArticleInputSchema.safeParse(draft);
    if (!validated.success) {
      setError("Revisa el titular, la bajada, el texto y los campos editoriales.");
      return;
    }

    const readinessError = validateEditorialReadiness(
      validated.data,
      validated.data.status,
    );
    if (readinessError) {
      setError(readinessError);
      return;
    }

    setSubmitting(true);
    let response: Response;
    try {
      response = await fetch(
        editingId ? `/api/articles/${editingId}/` : "/api/articles/",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(validated.data),
        },
      );
    } catch {
      setError("No se pudo conectar con el servidor.");
      setSubmitting(false);
      return;
    }

    const parsed = articleResponseSchema.safeParse(await response.json());
    if (!parsed.success) {
      setError("El servidor devolvió una respuesta no válida.");
      setSubmitting(false);
      return;
    }
    if (!response.ok || !parsed.data.article) {
      setError(parsed.data.error ?? "No se pudo guardar el contenido.");
      setSubmitting(false);
      return;
    }

    const savedArticle = parsed.data.article;
    setArticles((current) =>
      [
        savedArticle,
        ...current.filter((article) => article.id !== savedArticle.id),
      ].sort((first, second) =>
        second.updatedAt.localeCompare(first.updatedAt),
      ),
    );
    const savedMediaIds = new Set(extractEditorialMediaIds(savedArticle.body));
    const unusedMediaIds = pendingMediaIds.filter((id) => !savedMediaIds.has(id));
    const remainingMedia = await discardTemporaryMedia(unusedMediaIds);
    setPendingMediaIds(remainingMedia);
    setNotice(
      remainingMedia.length
        ? `Contenido guardado; ${remainingMedia.length} imagen(es) temporal(es) no se pudieron limpiar.`
        : editingId
          ? `Actualizado (${ARTICLE_STATUS_LABELS[savedArticle.status]}).`
          : `Creado (${ARTICLE_STATUS_LABELS[savedArticle.status]}).`,
    );
    setDraft(emptyArticle);
    setEditingId(null);
    setEditingFromStatus("draft");
    setAuditEntries([]);
    setEditorInstance((current) => current + 1);
    setSubmitting(false);
  }

  async function deleteArticle(article: ManagedArticle) {
    if (!window.confirm(`¿Eliminar “${article.title}”?`)) return;
    setError(null);
    setNotice(null);

    let response: Response;
    try {
      response = await fetch(`/api/articles/${article.id}/`, {
        method: "DELETE",
      });
    } catch {
      setError("No se pudo conectar con el servidor.");
      return;
    }

    const parsed = deleteResponseSchema.safeParse(await response.json());
    if (!parsed.success || !response.ok || !parsed.data.ok) {
      setError(
        parsed.success
          ? parsed.data.error ?? "No se pudo eliminar el artículo."
          : "El servidor devolvió una respuesta no válida.",
      );
      return;
    }

    setArticles((current) =>
      current.filter((item) => item.id !== article.id),
    );
    if (editingId === article.id) await resetForm();
    setNotice("Registro eliminado.");
  }

  function updateDraft<K extends keyof ManagedArticleInput>(
    key: K,
    value: ManagedArticleInput[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="admin-content-grid">
      <section aria-labelledby="article-form-title" className="admin-panel">
        <p className="eyebrow">{editingId ? "Edición editorial" : "Nuevo contenido"}</p>
        <h2 id="article-form-title">
          {editingId ? "Editar contenido" : "Crear noticia o estrategia"}
        </h2>
        <p className="muted">
          {role === "admin"
            ? "Como administrador puedes aprobar y pasar contenido a publicado, programado o archivado."
            : "Como editor puedes crear borradores y enviarlos a revisión para aprobación de un administrador."}
        </p>
        <form className="article-form" onSubmit={saveArticle}>
          <label>
            Tipo de contenido
            <select
              onChange={(event) => {
                const value = event.currentTarget.value as EditorialContentType;
                updateDraft("contentType", value);
                if (value === "strategy") updateDraft("category", "strategy");
              }}
              value={draft.contentType}
            >
              {contentTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Estado editorial
            <select
              onChange={(event) =>
                updateDraft(
                  "status",
                  event.currentTarget.value as EditorialStatus,
                )
              }
              value={draft.status}
            >
              {availableStatuses.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {ARTICLE_STATUS_LABELS[statusOption]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Titular
            <input
              maxLength={160}
              minLength={5}
              onChange={(event) => updateDraft("title", event.target.value)}
              required
              value={draft.title}
            />
          </label>
          <label>
            Bajada / Resumen
            <textarea
              maxLength={500}
              minLength={20}
              onChange={(event) => updateDraft("summary", event.target.value)}
              required
              rows={3}
              value={draft.summary}
            />
          </label>
          <label>
            Categoría
            <select
              onChange={(event) => {
                const option = categoryOptions.find(
                  (item) => item.value === event.currentTarget.value,
                );
                if (option) updateDraft("category", option.value);
              }}
              value={draft.category}
            >
              {categoryOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Activo / Ticker (opcional en noticias; obligatorio en estrategias para revisión/publicación)
            <input
              maxLength={80}
              onChange={(event) =>
                updateDraft("asset", event.target.value || null)
              }
              placeholder="Ej. SPY, NVDA, BTC/USD"
              value={draft.asset ?? ""}
            />
          </label>
          <label>
            Fuente / Atribución editorial
            <input
              maxLength={255}
              onChange={(event) =>
                updateDraft("sourceAttribution", event.target.value || null)
              }
              placeholder="Ej. Mesa de análisis IGP / Reporte trimestral"
              value={draft.sourceAttribution ?? ""}
            />
          </label>
          {draft.contentType === "strategy" && (
            <>
              <label>
                Zona de entrada (obligatoria en revisión/publicación)
                <input
                  maxLength={255}
                  onChange={(event) =>
                    updateDraft("entryZone", event.target.value || null)
                  }
                  placeholder="Ej. Consolidación sobre soporte técnico"
                  value={draft.entryZone ?? ""}
                />
              </label>
              <label>
                Objetivo (obligatorio en revisión/publicación)
                <input
                  maxLength={255}
                  onChange={(event) =>
                    updateDraft("targetZone", event.target.value || null)
                  }
                  placeholder="Ej. Resistencia primaria / rango superior"
                  value={draft.targetZone ?? ""}
                />
              </label>
              <label>
                Gestión de riesgo / Invalidación (obligatoria en revisión/publicación)
                <textarea
                  maxLength={1000}
                  onChange={(event) =>
                    updateDraft("riskManagement", event.target.value || null)
                  }
                  placeholder="Criterios de invalidación, exposición máxima y advertencia informativa."
                  rows={3}
                  value={draft.riskManagement ?? ""}
                />
              </label>
            </>
          )}
          <label className="checkbox-field">
            <input
              checked={draft.showTelegramCta}
              onChange={(event) =>
                updateDraft("showTelegramCta", event.currentTarget.checked)
              }
              type="checkbox"
            />
            <span>
              <strong>Mostrar botón de canal de Telegram en este artículo</strong>
              <small className="field-hint">
                Opcional: muestra el botón para unirse al canal de noticias en tiempo real al final de la lectura.
              </small>
            </span>
          </label>
          <div className="rich-editor-field">
            <span className="field-label">Cuerpo y contexto editorial</span>
            <RichTextEditor
              key={`${editingId ?? "new-article"}-${editorInstance}`}
              onChange={(value) => updateDraft("body", value)}
              onMediaUpload={(mediaId) =>
                setPendingMediaIds((current) =>
                  current.includes(mediaId) ? current : [...current, mediaId],
                )
              }
              value={draft.body}
            />
          </div>
          {error && (
            <p className="form-message form-message-error" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className="form-message form-message-success" role="status">
              {notice}
            </p>
          )}
          <div className="button-row">
            <button className="button button-primary" disabled={submitting} type="submit">
              {submitting
                ? "Guardando..."
                : editingId
                  ? "Guardar cambios"
                  : "Guardar contenido"}
            </button>
            {editingId && (
              <button
                className="button button-secondary"
                onClick={() => { void resetForm(); }}
                type="button"
              >
                Cancelar edición
              </button>
            )}
          </div>
        </form>

        {editingId && auditEntries.length > 0 && (
          <div className="audit-history">
            <h3>Historial de auditoría</h3>
            <ul className="admin-record-list">
              {auditEntries.map((entry) => (
                <li className="record-meta" key={entry.id}>
                  <strong>{entry.actorName ?? "Sistema"}</strong> ·{" "}
                  {formatDateTime(entry.createdAt)} — {entry.summary}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section aria-labelledby="article-list-title" className="admin-panel">
        <p className="eyebrow">Contenido editorial</p>
        <h2 id="article-list-title">Registros ({articles.length})</h2>
        {articles.length === 0 ? (
          <p className="muted">Todavía no hay contenido editorial. Crea el primero.</p>
        ) : (
          <div className="admin-record-list">
            {articles.map((article) => {
              const canEdit = canTransitionArticleStatus(
                role,
                article.status,
                article.status,
              );
              const detailHref =
                article.contentType === "strategy"
                  ? `/strategies/${article.slug}/`
                  : `/news/${article.slug}/`;
              return (
                <article className="admin-record" key={article.id}>
                  <div>
                    <span className="status-tag">
                      {CONTENT_TYPE_LABELS[article.contentType].toUpperCase()} ·{" "}
                      {ARTICLE_STATUS_LABELS[article.status].toUpperCase()}
                    </span>
                    <h3>{article.title}</h3>
                    <p className="muted">{article.summary}</p>
                    <p className="record-meta">
                      Actualizado {formatDateTime(article.updatedAt)}
                      {article.asset ? ` · ${article.asset}` : ""}
                      {article.authorName ? ` · ${article.authorName}` : ""}
                    </p>
                  </div>
                  <div className="record-actions">
                    <a className="text-button" href={detailHref}>
                      {article.status === "published" ? "Ver publicado" : "Vista previa"}
                    </a>
                    {canEdit && (
                      <button
                        className="text-button"
                        onClick={() => { void editArticle(article); }}
                        type="button"
                      >
                        Editar
                      </button>
                    )}
                    {role === "admin" && (
                      <button
                        className="text-button text-button-danger"
                        onClick={() => deleteArticle(article)}
                        type="button"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
