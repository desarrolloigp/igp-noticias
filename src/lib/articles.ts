import { randomUUID } from "node:crypto";
import { z } from "zod";
import {
  ARTICLE_STATUS_LABELS,
  articleAuditEntrySchema,
  editorialContentTypeSchema,
  editorialStatusSchema,
  managedArticleInputSchema,
  type ArticleAuditEntry,
  type EditorialContentType,
  type EditorialStatus,
  type ManagedArticle,
} from "@/domain/managed-article";
import { getDatabase, type IGPDatabase } from "@/lib/db";
import { deleteArticleMedia, reconcileArticleMedia } from "@/lib/media";
import { extractEditorialMediaIds } from "@/domain/rich-content";

export type ManagedArticleWriteInput = z.input<typeof managedArticleInputSchema>;

const articleRowSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  summary: z.string(),
  body: z.string(),
  category: z.enum(["markets", "macro", "options-flow", "strategy"]),
  content_type: editorialContentTypeSchema.default("news"),
  status: editorialStatusSchema.default("draft"),
  asset: z.string().nullable().default(null),
  source_attribution: z.string().nullable().default(null),
  entry_zone: z.string().nullable().default(null),
  target_zone: z.string().nullable().default(null),
  risk_management: z.string().nullable().default(null),
  scheduled_for: z.number().nullable().default(null),
  published_at: z.number().nullable().default(null),
  approved_by: z.string().nullable().default(null),
  approved_by_name: z.string().nullable().default(null),
  show_telegram_cta: z
    .union([z.number(), z.boolean()])
    .default(0)
    .transform((value) => Boolean(value)),
  created_by: z.string().nullable(),
  updated_by: z.string().nullable(),
  created_at: z.number(),
  updated_at: z.number(),
  author_name: z.string().nullable(),
  author_email: z.string().nullable(),
});

const auditRowSchema = z.object({
  id: z.string(),
  article_id: z.string(),
  actor_id: z.string().nullable(),
  actor_name: z.string().nullable(),
  actor_email: z.string().nullable(),
  action: z.enum(["created", "updated", "status_changed"]),
  from_status: editorialStatusSchema.nullable(),
  to_status: editorialStatusSchema,
  summary: z.string(),
  created_at: z.number(),
});

const ARTICLE_SELECT = `
  SELECT
    articles.*,
    author.name AS author_name,
    author.email AS author_email,
    approver.name AS approved_by_name
  FROM articles
  LEFT JOIN users AS author ON author.id = articles.created_by
  LEFT JOIN users AS approver ON approver.id = articles.approved_by
`;

function toManagedArticle(row: unknown): ManagedArticle {
  const article = articleRowSchema.parse(row);
  return {
    id: article.id,
    slug: article.slug,
    title: article.title,
    summary: article.summary,
    body: article.body,
    category: article.category,
    contentType: article.content_type,
    status: article.status,
    asset: article.asset,
    sourceAttribution: article.source_attribution,
    entryZone: article.entry_zone,
    targetZone: article.target_zone,
    riskManagement: article.risk_management,
    scheduledFor: article.scheduled_for
      ? new Date(article.scheduled_for).toISOString()
      : null,
    publishedAt: article.published_at
      ? new Date(article.published_at).toISOString()
      : null,
    approvedByName: article.approved_by_name,
    showTelegramCta: article.show_telegram_cta,
    authorName: article.author_name,
    authorEmail: article.author_email,
    createdAt: new Date(article.created_at).toISOString(),
    updatedAt: new Date(article.updated_at).toISOString(),
  };
}

function toAuditEntry(row: unknown): ArticleAuditEntry {
  const entry = auditRowSchema.parse(row);
  return articleAuditEntrySchema.parse({
    id: entry.id,
    articleId: entry.article_id,
    actorId: entry.actor_id,
    actorName: entry.actor_name,
    actorEmail: entry.actor_email,
    action: entry.action,
    fromStatus: entry.from_status,
    toStatus: entry.to_status,
    summary: entry.summary,
    createdAt: new Date(entry.created_at).toISOString(),
  });
}

async function createUniqueSlug(
  title: string,
  status: EditorialStatus,
  database: IGPDatabase,
  excludingId?: string,
): Promise<string> {
  const articleSlug =
    title
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "articulo";
  const base = status === "published" ? articleSlug : `borrador-${articleSlug}`;
  let slug = base;
  let suffix = 2;

  while (true) {
    const existing = excludingId
      ? await database.get(
          "SELECT id FROM articles WHERE slug = ? AND id != ?",
          slug,
          excludingId,
        )
      : await database.get("SELECT id FROM articles WHERE slug = ?", slug);
    if (!existing) return slug;
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
}

async function recordArticleAudit(
  database: IGPDatabase,
  params: {
    articleId: string;
    actorId: string;
    action: "created" | "updated" | "status_changed";
    fromStatus: EditorialStatus | null;
    toStatus: EditorialStatus;
    summary: string;
    now: number;
  },
): Promise<void> {
  await database.run(
    `INSERT INTO article_audit_logs
       (id, article_id, actor_id, action, from_status, to_status, summary, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    randomUUID(),
    params.articleId,
    params.actorId,
    params.action,
    params.fromStatus,
    params.toStatus,
    params.summary,
    params.now,
  );
}

export async function listManagedArticles(
  database?: IGPDatabase,
): Promise<ManagedArticle[]> {
  const db = database ?? (await getDatabase());
  const rows = await db.all(`${ARTICLE_SELECT} ORDER BY articles.updated_at DESC`);
  return rows.map(toManagedArticle);
}

export async function listPublishedArticles(
  contentType?: EditorialContentType,
  database?: IGPDatabase,
): Promise<ManagedArticle[]> {
  const db = database ?? (await getDatabase());
  const rows = contentType
    ? await db.all(
        `${ARTICLE_SELECT}
         WHERE articles.status = 'published' AND articles.content_type = ?
         ORDER BY COALESCE(articles.published_at, articles.updated_at) DESC`,
        contentType,
      )
    : await db.all(
        `${ARTICLE_SELECT}
         WHERE articles.status = 'published'
         ORDER BY COALESCE(articles.published_at, articles.updated_at) DESC`,
      );
  return rows.map(toManagedArticle);
}

export async function findPublishedArticleBySlug(
  slug: string,
  contentType?: EditorialContentType,
  database?: IGPDatabase,
): Promise<ManagedArticle | null> {
  const db = database ?? (await getDatabase());
  const row = contentType
    ? await db.get(
        `${ARTICLE_SELECT}
         WHERE articles.slug = ? AND articles.status = 'published' AND articles.content_type = ?`,
        slug,
        contentType,
      )
    : await db.get(
        `${ARTICLE_SELECT}
         WHERE articles.slug = ? AND articles.status = 'published'`,
        slug,
      );
  return row ? toManagedArticle(row) : null;
}

export async function findManagedArticle(
  id: string,
  database?: IGPDatabase,
): Promise<ManagedArticle | null> {
  const db = database ?? (await getDatabase());
  const row = await db.get(`${ARTICLE_SELECT} WHERE articles.id = ?`, id);
  return row ? toManagedArticle(row) : null;
}

export async function findManagedArticleBySlug(
  slug: string,
  database?: IGPDatabase,
): Promise<ManagedArticle | null> {
  const db = database ?? (await getDatabase());
  const row = await db.get(`${ARTICLE_SELECT} WHERE articles.slug = ?`, slug);
  return row ? toManagedArticle(row) : null;
}

export async function listArticleAuditLogs(
  articleId: string,
  database?: IGPDatabase,
): Promise<ArticleAuditEntry[]> {
  const db = database ?? (await getDatabase());
  const rows = await db.all(
    `SELECT
       article_audit_logs.*,
       users.name AS actor_name,
       users.email AS actor_email
     FROM article_audit_logs
     LEFT JOIN users ON users.id = article_audit_logs.actor_id
     WHERE article_audit_logs.article_id = ?
     ORDER BY article_audit_logs.created_at DESC`,
    articleId,
  );
  return rows.map(toAuditEntry);
}

export async function createManagedArticle(
  rawInput: ManagedArticleWriteInput,
  userId: string,
  database?: IGPDatabase,
): Promise<ManagedArticle> {
  const input = managedArticleInputSchema.parse(rawInput);
  const db = database ?? (await getDatabase());
  const id = randomUUID();
  const now = Date.now();
  const slug = await createUniqueSlug(input.title, input.status, db);
  const scheduledForMs = input.scheduledFor ? Date.parse(input.scheduledFor) : null;
  const publishedAtMs = input.status === "published" ? now : null;
  const approvedBy =
    input.status === "published" || input.status === "scheduled" ? userId : null;

  await db.run(
    `INSERT INTO articles
       (id, slug, title, summary, body, category, content_type, status, asset,
        source_attribution, entry_zone, target_zone, risk_management,
        scheduled_for, published_at, approved_by, show_telegram_cta,
        created_by, updated_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    slug,
    input.title,
    input.summary,
    input.body,
    input.category,
    input.contentType,
    input.status,
    input.asset ?? null,
    input.sourceAttribution ?? null,
    input.entryZone ?? null,
    input.targetZone ?? null,
    input.riskManagement ?? null,
    scheduledForMs,
    publishedAtMs,
    approvedBy,
    input.showTelegramCta ? 1 : 0,
    userId,
    userId,
    now,
    now,
  );

  await recordArticleAudit(db, {
    articleId: id,
    actorId: userId,
    action: "created",
    fromStatus: null,
    toStatus: input.status,
    summary: `Creado como ${ARTICLE_STATUS_LABELS[input.status].toLowerCase()}.`,
    now,
  });

  const created = await findManagedArticle(id, db);
  if (!created) throw new Error("No se pudo leer el artículo recién creado.");
  return created;
}

export async function createManagedArticleWithMedia(
  input: ManagedArticleWriteInput,
  userId: string,
  database?: IGPDatabase,
): Promise<ManagedArticle> {
  const db = database ?? (await getDatabase());
  return db.transaction(async (transaction) => {
    const article = await createManagedArticle(input, userId, transaction);
    await reconcileArticleMedia(
      article.id,
      userId,
      extractEditorialMediaIds(article.body),
      transaction,
    );
    const saved = await findManagedArticle(article.id, transaction);
    if (!saved) throw new Error("No se pudo recuperar el borrador guardado.");
    return saved;
  });
}

export async function updateManagedArticle(
  id: string,
  rawInput: ManagedArticleWriteInput,
  userId: string,
  database?: IGPDatabase,
): Promise<ManagedArticle | null> {
  const input = managedArticleInputSchema.parse(rawInput);
  const db = database ?? (await getDatabase());
  const existing = await findManagedArticle(id, db);
  if (!existing) return null;

  const now = Date.now();
  const slug = await createUniqueSlug(input.title, input.status, db, id);
  const scheduledForMs = input.scheduledFor ? Date.parse(input.scheduledFor) : null;
  const publishedAtMs =
    input.status === "published"
      ? existing.publishedAt
        ? Date.parse(existing.publishedAt)
        : now
      : existing.publishedAt
        ? Date.parse(existing.publishedAt)
        : null;
  const statusChanged = existing.status !== input.status;
  const approvedBy =
    input.status === "published" || input.status === "scheduled"
      ? userId
      : null;

  await db.run(
    `UPDATE articles
     SET slug = ?, title = ?, summary = ?, body = ?, category = ?,
         content_type = ?, status = ?, asset = ?, source_attribution = ?,
         entry_zone = ?, target_zone = ?, risk_management = ?,
         scheduled_for = ?, published_at = ?,
         approved_by = COALESCE(?, approved_by),
         show_telegram_cta = ?,
         updated_by = ?, updated_at = ?
     WHERE id = ?`,
    slug,
    input.title,
    input.summary,
    input.body,
    input.category,
    input.contentType,
    input.status,
    input.asset ?? null,
    input.sourceAttribution ?? null,
    input.entryZone ?? null,
    input.targetZone ?? null,
    input.riskManagement ?? null,
    scheduledForMs,
    publishedAtMs,
    approvedBy,
    input.showTelegramCta ? 1 : 0,
    userId,
    now,
    id,
  );

  await recordArticleAudit(db, {
    articleId: id,
    actorId: userId,
    action: statusChanged ? "status_changed" : "updated",
    fromStatus: existing.status,
    toStatus: input.status,
    summary: statusChanged
      ? `Estado cambiado de ${ARTICLE_STATUS_LABELS[existing.status]} a ${ARTICLE_STATUS_LABELS[input.status]}.`
      : "Contenido y metadatos editoriales actualizados.",
    now,
  });

  return findManagedArticle(id, db);
}

export async function updateManagedArticleWithMedia(
  id: string,
  input: ManagedArticleWriteInput,
  userId: string,
  database?: IGPDatabase,
): Promise<ManagedArticle | null> {
  const db = database ?? (await getDatabase());
  return db.transaction(async (transaction) => {
    const article = await updateManagedArticle(id, input, userId, transaction);
    if (!article) return null;
    await reconcileArticleMedia(
      id,
      userId,
      extractEditorialMediaIds(article.body),
      transaction,
    );
    const saved = await findManagedArticle(id, transaction);
    if (!saved) throw new Error("No se pudo recuperar el borrador actualizado.");
    return saved;
  });
}

export async function deleteManagedArticle(
  id: string,
  database?: IGPDatabase,
): Promise<boolean> {
  const db = database ?? (await getDatabase());
  return db.transaction(async (transaction) => {
    const exists = await transaction.get("SELECT id FROM articles WHERE id = ?", id);
    if (!exists) return false;
    await deleteArticleMedia(id, transaction);
    const result = await transaction.run("DELETE FROM articles WHERE id = ?", id);
    return result.changes > 0;
  });
}
