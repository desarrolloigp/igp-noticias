import { DatabaseSync } from "node:sqlite";
import { join, resolve } from "node:path";
import { z } from "zod";
import { createMySqlPool } from "../src/lib/mysql-db";
import { selectDatabaseDriver } from "../src/lib/db";

async function loadLocalEnvironment(): Promise<void> {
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
}

async function main(): Promise<void> {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Uso: npm run auth:promote -- correo@ejemplo.com");
  }
  await loadLocalEnvironment();
  const driver = selectDatabaseDriver(
    process.env.IGP_DATABASE_DRIVER,
    process.env.NODE_ENV,
  );

  if (driver === "mysql") {
    const pool = createMySqlPool();
    try {
      const [rows] = await pool.execute(
        "SELECT id, role FROM users WHERE email = ? LIMIT 1",
        [email],
      );
      if (!Array.isArray(rows) || rows.length === 0) {
        throw new Error(`No existe una cuenta registrada para ${email}.`);
      }
      const user = z
        .object({ id: z.string(), role: z.enum(["reader", "editor", "admin"]) })
        .parse(rows[0]);
      if (user.role !== "admin") {
        await pool.execute("UPDATE users SET role = 'admin' WHERE id = ?", [
          user.id,
        ]);
      }
      console.log(`Rol de administrador verificado para ${email} en MySQL.`);
    } finally {
      await pool.end();
    }
    return;
  }

  const databasePath =
    process.env.IGP_DATABASE_PATH?.trim() ||
    join(process.cwd(), "data", "igp-local.sqlite");
  const database = new DatabaseSync(resolve(databasePath));
  try {
    const rawUser = database
      .prepare("SELECT role FROM users WHERE email = ?")
      .get(email);
    const user = rawUser
      ? z.object({ role: z.enum(["reader", "editor", "admin"]) }).parse(rawUser)
      : undefined;
    if (!user) {
      throw new Error(`No existe una cuenta registrada para ${email}.`);
    }
    if (user.role !== "admin") {
      database
        .prepare("UPDATE users SET role = 'admin' WHERE email = ?")
        .run(email);
    }
    console.log(`Rol de administrador verificado para ${email} en SQLite.`);
  } finally {
    database.close();
  }
}

main().catch((error: unknown) => {
  console.error(
    "No se pudo promover la cuenta. Verifica el motor, la conexión y que la cuenta ya esté registrada.",
    error instanceof Error ? error.message : error,
  );
  process.exitCode = 1;
});
