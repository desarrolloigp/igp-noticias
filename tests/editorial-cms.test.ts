import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import {
  canTransitionArticleStatus,
  validateEditorialReadiness,
} from "@/domain/managed-article";
import {
  createManagedArticle,
  findPublishedArticleBySlug,
  listArticleAuditLogs,
  listPublishedArticles,
  updateManagedArticle,
} from "@/lib/articles";
import { createDatabase } from "@/lib/db";
import {
  adminDeleteUser,
  adminUpdateUser,
  createReaderAccount,
  findUserById,
  updateProfileName,
  updateUserRole,
} from "@/lib/users";

test("RBAC editorial: editor solo envía a revisión y admin aprueba publicación y archivo", () => {
  assert.equal(canTransitionArticleStatus("editor", "draft", "review"), true);
  assert.equal(canTransitionArticleStatus("editor", "review", "draft"), true);
  assert.equal(canTransitionArticleStatus("editor", "draft", "published"), false);
  assert.equal(canTransitionArticleStatus("editor", "review", "published"), false);
  assert.equal(canTransitionArticleStatus("editor", "review", "scheduled"), false);
  assert.equal(canTransitionArticleStatus("editor", "published", "archived"), false);

  assert.equal(canTransitionArticleStatus("admin", "review", "published"), true);
  assert.equal(canTransitionArticleStatus("admin", "review", "scheduled"), true);
  assert.equal(canTransitionArticleStatus("admin", "published", "archived"), true);
  assert.equal(canTransitionArticleStatus("admin", "archived", "published"), true);

  assert.equal(canTransitionArticleStatus("reader", "draft", "review"), false);
});

test("estrategia y noticia permiten publicar sin campos técnicos ocultados en Spec 020", () => {
  const simplifiedStrategy = {
    contentType: "strategy" as const,
    asset: null,
    sourceAttribution: null,
    entryZone: null,
    targetZone: null,
    riskManagement: null,
  };

  assert.equal(validateEditorialReadiness(simplifiedStrategy, "draft"), null);
  assert.equal(validateEditorialReadiness(simplifiedStrategy, "review"), null);
  assert.equal(validateEditorialReadiness(simplifiedStrategy, "published"), null);
});

test("Spec 020: perfil exige consentimiento de privacidad para contacto y admin puede editar/eliminar usuarios", async () => {
  const database = createDatabase(":memory:");
  try {
    const admin = await createReaderAccount(
      {
        name: "Admin Principal",
        email: "admin-spec20@igp.local",
        password: "ClaveSegura123!",
      },
      database,
    );
    await database.run("UPDATE users SET role = 'admin' WHERE id = ?", admin.id);

    const reader = await createReaderAccount(
      {
        name: "Usuario Lector",
        email: "lector-spec20@igp.local",
        password: "ClaveSegura123!",
      },
      database,
    );

    await assert.rejects(
      () =>
        updateProfileName(
          reader.id,
          {
            name: "Usuario Lector",
            contactPhone: "+57 300 123 4567",
            contactCountry: "Colombia",
            acceptContactPrivacy: false,
          },
          database,
        ),
      /privacidad/,
    );

    const withContact = await updateProfileName(
      reader.id,
      {
        name: "Usuario Lector Actualizado",
        contactPhone: "+57 300 123 4567",
        contactCountry: "Colombia",
        acceptContactPrivacy: true,
      },
      database,
    );
    assert.equal(withContact?.contactPhone, "+57 300 123 4567");
    assert.equal(withContact?.contactCountry, "Colombia");
    assert.ok(withContact?.contactConsentAt);

    const edited = await adminUpdateUser(
      reader.id,
      {
        name: "Editor Promovido",
        email: "editor-spec20@igp.local",
        role: "editor",
        contactPhone: "+591 61794084",
        contactCountry: "Bolivia",
      },
      admin.id,
      database,
    );
    assert.equal(edited?.role, "editor");
    assert.equal(edited?.email, "editor-spec20@igp.local");

    await assert.rejects(
      () => adminDeleteUser(admin.id, admin.id, database),
      /propia cuenta/,
    );

    const deleted = await adminDeleteUser(reader.id, admin.id, database);
    assert.equal(deleted, true);
    assert.equal(await findUserById(reader.id, database), null);
  } finally {
    database.close();
  }
});

test("registra auditoría en creación/edición/cambio de estado y solo expone publicados", async () => {
  const database = createDatabase(":memory:");
  try {
    const admin = await createReaderAccount(
      {
        name: "Admin Editorial",
        email: "admin-cms@igp.local",
        password: "ClaveSegura123!",
      },
      database,
    );
    await database.run("UPDATE users SET role = 'admin' WHERE id = ?", admin.id);

    const editor = await createReaderAccount(
      {
        name: "Editor IGP",
        email: "editor-cms@igp.local",
        password: "ClaveSegura123!",
      },
      database,
    );
    await updateUserRole(editor.id, "editor", database);

    const strategyDraft = await createManagedArticle(
      {
        title: "Seguimiento técnico semanal en SPY",
        summary:
          "Resumen estructurado de niveles clave y contexto macro para el índice SPY.",
        body: "Análisis detallado del contexto macroeconómico y niveles técnicos relevantes para la semana.",
        category: "strategy",
        contentType: "strategy",
        status: "draft",
        asset: "SPY",
      },
      editor.id,
      database,
    );

    assert.equal(strategyDraft.status, "draft");
    assert.equal(strategyDraft.showTelegramCta, false);
    assert.equal((await listPublishedArticles("strategy", database)).length, 0);
    assert.equal(
      await findPublishedArticleBySlug(strategyDraft.slug, "strategy", database),
      null,
    );

    const publishedStrategy = await updateManagedArticle(
      strategyDraft.id,
      {
        title: strategyDraft.title,
        summary: strategyDraft.summary,
        body: strategyDraft.body,
        category: "strategy",
        contentType: "strategy",
        status: "published",
        asset: "SPY",
        sourceAttribution: "Mesa de análisis IGP",
        entryZone: "Soporte 580-585",
        targetZone: "Resistencia 605",
        riskManagement: "Invalidación debajo de 574; no es recomendación.",
        showTelegramCta: true,
      },
      admin.id,
      database,
    );

    assert.ok(publishedStrategy);
    assert.equal(publishedStrategy.status, "published");
    assert.equal(publishedStrategy.showTelegramCta, true);
    assert.ok(publishedStrategy.publishedAt);
    assert.equal(publishedStrategy.approvedByName, "Admin Editorial");
    assert.ok(!publishedStrategy.slug.startsWith("borrador-"));

    const publicStrategies = await listPublishedArticles("strategy", database);
    assert.equal(publicStrategies.length, 1);
    assert.equal(publicStrategies[0]?.id, strategyDraft.id);
    assert.equal((await listPublishedArticles("news", database)).length, 0);

    const audit = await listArticleAuditLogs(strategyDraft.id, database);
    assert.equal(audit.length, 2);
    assert.equal(audit[0]?.action, "status_changed");
    assert.equal(audit[0]?.fromStatus, "draft");
    assert.equal(audit[0]?.toStatus, "published");
    assert.equal(audit[0]?.actorId, admin.id);
    assert.equal(audit[1]?.action, "created");
    assert.equal(audit[1]?.actorId, editor.id);
  } finally {
    database.close();
  }
});

test("migra tablas articles antiguas en SQLite preservando borradores como privados", () => {
  const directory = mkdtempSync(join(tmpdir(), "igp-cms-migrate-"));
  const databasePath = join(directory, "legacy-articles.sqlite");
  const legacy = new DatabaseSync(databasePath);
  legacy.exec(`
    CREATE TABLE users (
      id TEXT PRIMARY KEY NOT NULL,
      email TEXT NOT NULL COLLATE NOCASE UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('reader', 'editor', 'admin')),
      created_at INTEGER NOT NULL
    );
    CREATE TABLE articles (
      id TEXT PRIMARY KEY NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      body TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('markets', 'macro', 'options-flow', 'strategy')),
      created_by TEXT,
      updated_by TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    INSERT INTO articles VALUES (
      '00000000-0000-4000-8000-000000000001',
      'borrador-previo',
      'Borrador previo existente',
      'Resumen de un borrador previo antes de Spec 011.',
      'Contenido del borrador previo que debe seguir privado tras migrar.',
      'markets',
      NULL,
      NULL,
      1700000000000,
      1700000000000
    );
  `);
  legacy.close();

  const database = createDatabase(databasePath);
  try {
    const row = database
      .prepare("SELECT content_type, status FROM articles WHERE slug = ?")
      .get("borrador-previo") as { content_type: string; status: string } | undefined;
    assert.equal(row?.content_type, "news");
    assert.equal(row?.status, "draft");
  } finally {
    database.close();
    rmSync(directory, { recursive: true, force: true });
  }
});
