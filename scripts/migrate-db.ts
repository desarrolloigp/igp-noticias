import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import type { RowDataPacket } from "mysql2/promise";
import { createMySqlPool } from "../src/lib/mysql-db";

interface MigrationRow extends RowDataPacket {
  version: string;
}

async function main(): Promise<void> {
  try {
    process.loadEnvFile(".env.local");
  } catch (error) {
    if (
      !(error instanceof Error) ||
      !("code" in error) ||
      error.code !== "ENOENT"
    ) {
      throw error;
    }
  }
  const pool = createMySqlPool();
  const connection = await pool.getConnection();
  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version VARCHAR(255) NOT NULL PRIMARY KEY,
        applied_at BIGINT NOT NULL
      ) ENGINE=InnoDB
    `);
    const [rows] = await connection.query<MigrationRow[]>(
      "SELECT version FROM schema_migrations",
    );
    const applied = new Set(rows.map((row) => row.version));
    const directory = join(process.cwd(), "migrations", "mysql");
    const migrations = (await readdir(directory))
      .filter((name) => /^\d{3}-[a-z0-9-]+\.sql$/.test(name))
      .sort();

    for (const migration of migrations) {
      if (applied.has(migration)) continue;
      const sql = await readFile(join(directory, migration), "utf8");
      const statements = sql
        .split(/;\s*(?:\r?\n|$)/)
        .map((statement) => statement.trim())
        .filter(Boolean);
      for (const statement of statements) {
        await connection.query(statement);
      }
      await connection.execute(
        "INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)",
        [migration, Date.now()],
      );
      console.log(`Migración aplicada: ${migration}`);
    }
  } finally {
    connection.release();
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error("Falló la migración de la base MySQL.", error);
  process.exitCode = 1;
});
