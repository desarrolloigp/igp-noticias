import { mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { dirname, join, resolve } from "node:path";
import { z } from "zod";
import { createMySqlDatabase } from "@/lib/mysql-db";

export type DatabaseValue = string | number | null;

export interface IGPDatabase {
  all<T extends object>(sql: string, ...params: DatabaseValue[]): Promise<T[]>;
  get<T extends object>(
    sql: string,
    ...params: DatabaseValue[]
  ): Promise<T | undefined>;
  run(sql: string, ...params: DatabaseValue[]): Promise<{ changes: number }>;
  recordLoginFailure(
    email: string,
    now: number,
    windowMs: number,
    maxFailures: number,
  ): Promise<number | null>;
  transaction<T>(work: (database: IGPDatabase) => Promise<T>): Promise<T>;
}

export function selectDatabaseDriver(
  configuredDriver: string | undefined,
  nodeEnvironment: string | undefined,
): "sqlite" | "mysql" {
  const driver = configuredDriver?.trim().toLowerCase();
  if (driver === "sqlite" || driver === "mysql") return driver;
  if (!driver && nodeEnvironment !== "production") return "sqlite";
  throw new Error(
    "Configura IGP_DATABASE_DRIVER=mysql en producción o sqlite para desarrollo local.",
  );
}

const globalDatabase = globalThis as typeof globalThis & {
  igpDatabase?: Promise<IGPDatabase>;
};

const schema = `
  CREATE TABLE IF NOT EXISTS media (
    id TEXT PRIMARY KEY NOT NULL,
    storage_key TEXT NOT NULL UNIQUE,
    mime_type TEXT NOT NULL CHECK (mime_type IN ('image/png', 'image/jpeg', 'image/webp')),
    size_bytes INTEGER NOT NULL,
    purpose TEXT NOT NULL CHECK (purpose IN ('avatar', 'article')),
    owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    article_id TEXT REFERENCES articles(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY NOT NULL,
    email TEXT NOT NULL COLLATE NOCASE UNIQUE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('reader', 'editor', 'admin')),
    created_at INTEGER NOT NULL,
    avatar_media_id TEXT REFERENCES media(id) ON DELETE SET NULL,
    email_verified_at INTEGER,
    contact_phone TEXT,
    contact_country TEXT,
    contact_consent_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS auth_tokens (
    token_hash TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purpose TEXT NOT NULL CHECK (purpose IN ('verify_email', 'reset_password')),
    expires_at INTEGER NOT NULL,
    used_at INTEGER,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS articles (
    id TEXT PRIMARY KEY NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    body TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('markets', 'macro', 'options-flow', 'strategy')),
    content_type TEXT NOT NULL DEFAULT 'news' CHECK (content_type IN ('news', 'strategy')),
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'scheduled', 'published', 'archived')),
    asset TEXT,
    source_attribution TEXT,
    entry_zone TEXT,
    target_zone TEXT,
    risk_management TEXT,
    scheduled_for INTEGER,
    published_at INTEGER,
    approved_by TEXT REFERENCES users(id) ON DELETE SET NULL,
    show_telegram_cta INTEGER NOT NULL DEFAULT 0,
    created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
    updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS article_audit_logs (
    id TEXT PRIMARY KEY NOT NULL,
    article_id TEXT NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
    actor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    action TEXT NOT NULL CHECK (action IN ('created', 'updated', 'status_changed')),
    from_status TEXT CHECK (from_status IN ('draft', 'review', 'scheduled', 'published', 'archived')),
    to_status TEXT NOT NULL CHECK (to_status IN ('draft', 'review', 'scheduled', 'published', 'archived')),
    summary TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS login_attempts (
    email TEXT PRIMARY KEY NOT NULL COLLATE NOCASE,
    failures INTEGER NOT NULL,
    window_started_at INTEGER NOT NULL,
    locked_until INTEGER
  );

  CREATE INDEX IF NOT EXISTS sessions_expiration_idx ON sessions(expires_at);
  CREATE INDEX IF NOT EXISTS articles_updated_idx ON articles(updated_at DESC);
  CREATE INDEX IF NOT EXISTS article_audit_article_idx ON article_audit_logs(article_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS media_owner_purpose_idx ON media(owner_id, purpose);
  CREATE INDEX IF NOT EXISTS media_article_idx ON media(article_id);
`;

export class SqliteDatabase implements IGPDatabase {
  constructor(private readonly database: DatabaseSync) {}

  async all<T extends object>(
    sql: string,
    ...params: DatabaseValue[]
  ): Promise<T[]> {
    return this.database.prepare(sql).all(...params) as T[];
  }

  async get<T extends object>(
    sql: string,
    ...params: DatabaseValue[]
  ): Promise<T | undefined> {
    return this.database.prepare(sql).get(...params) as T | undefined;
  }

  async run(
    sql: string,
    ...params: DatabaseValue[]
  ): Promise<{ changes: number }> {
    const result = this.database.prepare(sql).run(...params);
    return { changes: Number(result.changes) };
  }

  async recordLoginFailure(
    email: string,
    now: number,
    windowMs: number,
    maxFailures: number,
  ): Promise<number | null> {
    return this.transaction(async (transaction) => {
      const current = await transaction.get(
        "SELECT failures, window_started_at, locked_until FROM login_attempts WHERE email = ?",
        email,
      );
      const row = current
        ? z
            .object({
              failures: z.number(),
              window_started_at: z.number(),
              locked_until: z.number().nullable(),
            })
            .parse(current)
        : null;
      const withinWindow =
        row !== null &&
        row.window_started_at > now - windowMs &&
        (row.locked_until === null || row.locked_until > now);
      const failures = row && withinWindow ? row.failures + 1 : 1;
      const windowStartedAt = row && withinWindow ? row.window_started_at : now;
      const lockedUntil =
        failures >= maxFailures ? now + windowMs : null;

      await transaction.run(
        `INSERT INTO login_attempts (email, failures, window_started_at, locked_until)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(email) DO UPDATE SET
           failures = excluded.failures,
           window_started_at = excluded.window_started_at,
           locked_until = excluded.locked_until`,
        email,
        failures,
        windowStartedAt,
        lockedUntil,
      );
      return lockedUntil;
    });
  }

  async transaction<T>(
    work: (database: IGPDatabase) => Promise<T>,
  ): Promise<T> {
    this.database.exec("BEGIN IMMEDIATE");
    try {
      const result = await work(this);
      this.database.exec("COMMIT");
      return result;
    } catch (error) {
      try {
        this.database.exec("ROLLBACK");
      } catch (rollbackError) {
        throw new AggregateError(
          [error, rollbackError],
          "La transacción SQLite falló y no pudo revertirse.",
        );
      }
      throw error;
    }
  }

  prepare(sql: string) {
    return this.database.prepare(sql);
  }

  exec(sql: string): void {
    this.database.exec(sql);
  }

  close(): void {
    this.database.close();
  }
}

export function createDatabase(databasePath: string): SqliteDatabase {
  if (databasePath !== ":memory:") {
    const absolutePath = resolve(databasePath);
    mkdirSync(dirname(absolutePath), { recursive: true });
    databasePath = absolutePath;
  }

  const database = new DatabaseSync(databasePath);
  database.exec("PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  if (databasePath !== ":memory:") {
    database.exec("PRAGMA journal_mode = WAL;");
  }
  database.exec(schema);
  const userColumns = z
    .array(z.object({ name: z.string() }))
    .parse(database.prepare("PRAGMA table_info(users)").all());
  if (!userColumns.some((column) => column.name === "avatar_media_id")) {
    database.exec(
      "ALTER TABLE users ADD COLUMN avatar_media_id TEXT REFERENCES media(id) ON DELETE SET NULL",
    );
  }
  if (!userColumns.some((column) => column.name === "email_verified_at")) {
    database.exec("ALTER TABLE users ADD COLUMN email_verified_at INTEGER");
    database.exec(
      "UPDATE users SET email_verified_at = created_at WHERE email_verified_at IS NULL",
    );
  }
  if (!userColumns.some((column) => column.name === "contact_phone")) {
    database.exec("ALTER TABLE users ADD COLUMN contact_phone TEXT");
  }
  if (!userColumns.some((column) => column.name === "contact_country")) {
    database.exec("ALTER TABLE users ADD COLUMN contact_country TEXT");
  }
  if (!userColumns.some((column) => column.name === "contact_consent_at")) {
    database.exec("ALTER TABLE users ADD COLUMN contact_consent_at INTEGER");
  }
  database.exec(
    "CREATE INDEX IF NOT EXISTS auth_tokens_user_purpose_idx ON auth_tokens(user_id, purpose);",
  );
  const articleColumns = z
    .array(z.object({ name: z.string() }))
    .parse(database.prepare("PRAGMA table_info(articles)").all());
  const existingArticleCols = new Set(articleColumns.map((column) => column.name));
  const articleMigrations: Array<[string, string]> = [
    ["content_type", "ALTER TABLE articles ADD COLUMN content_type TEXT NOT NULL DEFAULT 'news' CHECK (content_type IN ('news', 'strategy'))"],
    ["status", "ALTER TABLE articles ADD COLUMN status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'scheduled', 'published', 'archived'))"],
    ["asset", "ALTER TABLE articles ADD COLUMN asset TEXT"],
    ["source_attribution", "ALTER TABLE articles ADD COLUMN source_attribution TEXT"],
    ["entry_zone", "ALTER TABLE articles ADD COLUMN entry_zone TEXT"],
    ["target_zone", "ALTER TABLE articles ADD COLUMN target_zone TEXT"],
    ["risk_management", "ALTER TABLE articles ADD COLUMN risk_management TEXT"],
    ["scheduled_for", "ALTER TABLE articles ADD COLUMN scheduled_for INTEGER"],
    ["published_at", "ALTER TABLE articles ADD COLUMN published_at INTEGER"],
    ["approved_by", "ALTER TABLE articles ADD COLUMN approved_by TEXT REFERENCES users(id) ON DELETE SET NULL"],
    ["show_telegram_cta", "ALTER TABLE articles ADD COLUMN show_telegram_cta INTEGER NOT NULL DEFAULT 0"],
  ];
  for (const [colName, sql] of articleMigrations) {
    if (!existingArticleCols.has(colName)) {
      database.exec(sql);
    }
  }
  database.exec(
    "CREATE INDEX IF NOT EXISTS articles_public_idx ON articles(content_type, status, published_at DESC);",
  );
  return new SqliteDatabase(database);
}

export async function getDatabase(): Promise<IGPDatabase> {
  if (!globalDatabase.igpDatabase) {
    const driver = selectDatabaseDriver(
      process.env.IGP_DATABASE_DRIVER,
      process.env.NODE_ENV,
    );
    if (driver === "mysql") {
      globalDatabase.igpDatabase = createMySqlDatabase();
    } else {
      const databasePath =
        process.env.IGP_DATABASE_PATH?.trim() ||
        join(process.cwd(), "data", "igp-local.sqlite");
      globalDatabase.igpDatabase = Promise.resolve(createDatabase(databasePath));
    }
  }

  try {
    return await globalDatabase.igpDatabase;
  } catch (error) {
    globalDatabase.igpDatabase = undefined;
    throw error;
  }
}
