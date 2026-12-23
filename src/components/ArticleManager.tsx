"use client";

import { useState, type FormEvent } from "react";
import { z } from "zod";
import {
  managedArticleInputSchema,
  managedArticleSchema,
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
  { value: "options-flow", label: "Flujo de opciones" },
  { value: "strategy", label: "Estrategias" },
] as const;

const emptyArticle: ManagedArticleInput = {
  title: "",
  summary: "",
  body: "",
  category: "markets",
};

function formatUpdatedAt(value: string): string {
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
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pendingMediaIds, setPendingMediaIds] = useState<string[]>([]);
  const [editorInstance, setEditorInstance] = useState(0);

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
    });
    setEditingId(article.id);
    setError(
      remainingMedia.length
        ? `No se pudieron quitar ${remainingMedia.length} imágenes temporales.`
        : null,
    );
    setNotice(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveArticle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const validated = managedArticleInputSchema.safeParse(draft);
    if (!validated.success) {
      setError("Revisa el titular, la bajada, el texto y la categoría.");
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
      setError("No se pudo conectar con el servidor local.");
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
      setError(parsed.data.error ?? "No se pudo guardar el artículo.");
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
        ? `Borrador guardado; ${remainingMedia.length} imagen(es) temporal(es) no se pudieron limpiar.`
        : editingId
          ? "Artículo actualizado."
          : "Borrador creado.",
    );
    setDraft(emptyArticle);
    setEditingId(null);
    setEditorInstance((current) => current + 1);
    setSubmitting(false);
  }

  async function deleteArticle(article: ManagedArticle) {
    if (!window.confirm(`¿Eliminar el borrador “${article.title}”?`)) return;
    setError(null);
    setNotice(null);

    let response: Response;
    try {
      response = await fetch(`/api/articles/${article.id}/`, {
        method: "DELETE",
      });
    } catch {
      setError("No se pudo conectar con el servidor local.");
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
    setNotice("Borrador eliminado.");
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
        <p className="eyebrow">{editingId ? "Edición" : "Nuevo contenido"}</p>
        <h2 id="article-form-title">
          {editingId ? "Editar borrador" : "Crear artículo"}
        </h2>
        <p className="muted">
          Guardar crea un borrador privado. En esta etapa el panel no publica ni
          distribuye contenido.
        </p>
        <form className="article-form" onSubmit={saveArticle}>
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
            Bajada
            <textarea
              maxLength={500}
              minLength={20}
              onChange={(event) => updateDraft("summary", event.target.value)}
              required
              rows={3}
              value={draft.summary}
            />
          </label>
          <div className="rich-editor-field">
            <span className="field-label">Texto del artículo</span>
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
                  : "Crear borrador"}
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
      </section>

      <section aria-labelledby="article-list-title" className="admin-panel">
        <p className="eyebrow">Contenido interno</p>
        <h2 id="article-list-title">Borradores ({articles.length})</h2>
        {articles.length === 0 ? (
          <p className="muted">Todavía no hay borradores. Crea el primero.</p>
        ) : (
          <div className="admin-record-list">
            {articles.map((article) => (
              <article className="admin-record" key={article.id}>
                <div>
                  <span className="status-tag">BORRADOR</span>
                  <h3>{article.title}</h3>
                  <p className="muted">{article.summary}</p>
                  <p className="record-meta">
                    Actualizado {formatUpdatedAt(article.updatedAt)}
                    {article.authorName ? ` · ${article.authorName}` : ""}
                  </p>
                </div>
                <div className="record-actions">
                  <a
                    className="text-button"
                    href={`/news/${article.slug}/`}
                  >
                    Ver borrador
                  </a>
                  <button
                    className="text-button"
                    onClick={() => { void editArticle(article); }}
                    type="button"
                  >
                    Editar
                  </button>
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
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
