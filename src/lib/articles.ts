import { randomUUID } from "node:crypto";
import { z } from "zod";
import type {
  ManagedArticle,
  ManagedArticleInput,
} from "@/domain/managed-article";
import { getDatabase, type IGPDatabase } from "@/lib/db";
import {
  deleteArticleMedia,
  reconcileArticleMedia,
} from "@/lib/media";
import { extractEditorialMediaIds } from "@/domain/rich-content";

const articleRowSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  summary: z.string(),
  body: z.string(),
  category: z.enum(["markets", "macro", "options-flow", "strategy"]),
  created_by: z.string().nullable(),
  updated_by: z.string().nullable(),
  created_at: z.number(),
  updated_at: z.number(),
  author_name: z.string().nullable(),
  author_email: z.string().nullable(),
});

function toManagedArticle(row: unknown): ManagedArticle {
  const article = articleRowSchema.parse(row);
  return {
    id: article.id,
    slug: article.slug,
    title: article.title,
    summary: article.summary,
    body: article.body,
    category: article.category,
    authorName: article.author_name,
    authorEmail: article.author_email,
    createdAt: new Date(article.created_at).toISOString(),
    updatedAt: new Date(article.updated_at).toISOString(),
  };
}

async function createUniqueSlug(
  title: string,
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
  const base = `borrador-${articleSlug}`;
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

export async function listManagedArticles(
  database?: IGPDatabase,
): Promise<ManagedArticle[]> {
  const db = database ?? (await getDatabase());
  const rows = await db.all(
    `SELECT articles.*, users.name AS author_name, users.email AS author_email
     FROM articles
     LEFT JOIN users ON users.id = articles.created_by
     ORDER BY articles.updated_at DESC`,
  );
  return rows.map(toManagedArticle);
}

export async function findManagedArticle(
  id: string,
  database?: IGPDatabase,
): Promise<ManagedArticle | null> {
  const db = database ?? (await getDatabase());
  const row = await db.get(
    `SELECT articles.*, users.name AS author_name, users.email AS author_email
     FROM articles
     LEFT JOIN users ON users.id = articles.created_by
     WHERE articles.id = ?`,
    id,
  );
  return row ? toManagedArticle(row) : null;
}

export async function findManagedArticleBySlug(
  slug: string,
  database?: IGPDatabase,
): Promise<ManagedArticle | null> {
  const db = database ?? (await getDatabase());
  const row = await db.get(
    `SELECT articles.*, users.name AS author_name, users.email AS author_email
     FROM articles
     LEFT JOIN users ON users.id = articles.created_by
     WHERE articles.slug = ?`,
    slug,
  );
  return row ? toManagedArticle(row) : null;
}

export async function createManagedArticle(
  input: ManagedArticleInput,
  userId: string,
  database?: IGPDatabase,
): Promise<ManagedArticle> {
  const db = database ?? (await getDatabase());
  const id = randomUUID();
  const now = Date.now();
  const slug = await createUniqueSlug(input.title, db);
  await db.run(
    `INSERT INTO articles
       (id, slug, title, summary, body, category, created_by, updated_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    slug,
    input.title,
    input.summary,
    input.body,
    input.category,
    userId,
    userId,
    now,
    now,
  );

  const created = await findManagedArticle(id, db);
  if (!created) throw new Error("No se pudo leer el artículo recién creado.");
  return created;
}

export async function createManagedArticleWithMedia(
  input: ManagedArticleInput,
  userId: string,
  database?: IGPDatabase,
): Promise<ManagedArticle> {
  const db = database ?? (await getDatabase());
  return db.transaction(async (transaction) => {
    const article = await createManagedArticle(input, userId, transaction);
    await reconcileArticleMedia(
      article.id,
      userId,
      extractEditorialMediaIds(input.body),
      transaction,
    );
    const saved = await findManagedArticle(article.id, transaction);
    if (!saved) throw new Error("No se pudo recuperar el borrador guardado.");
    return saved;
  });
}

export async function updateManagedArticle(
  id: string,
  input: ManagedArticleInput,
  userId: string,
  database?: IGPDatabase,
): Promise<ManagedArticle | null> {
  const db = database ?? (await getDatabase());
  if (!(await findManagedArticle(id, db))) return null;
  const now = Date.now();
  const slug = await createUniqueSlug(input.title, db, id);
  await db.run(
    `UPDATE articles
     SET slug = ?, title = ?, summary = ?, body = ?, category = ?, updated_by = ?, updated_at = ?
     WHERE id = ?`,
    slug,
    input.title,
    input.summary,
    input.body,
    input.category,
    userId,
    now,
    id,
  );

  return findManagedArticle(id, db);
}

export async function updateManagedArticleWithMedia(
  id: string,
  input: ManagedArticleInput,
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
      extractEditorialMediaIds(input.body),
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
