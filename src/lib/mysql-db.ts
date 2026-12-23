import {
  createPool,
  type Pool,
  type PoolConnection,
  type ResultSetHeader,
} from "mysql2/promise";
import { z } from "zod";
import type { DatabaseValue, IGPDatabase } from "@/lib/db";

type Executor = Pool | PoolConnection;

interface MySqlEnvironment {
  DB_HOST?: string;
  DB_PORT?: string;
  DB_NAME?: string;
  DB_USER?: string;
  DB_PASSWORD?: string;
  DB_SSL?: string;
}

class MySqlDatabase implements IGPDatabase {
  constructor(
    private readonly executor: Executor,
    private readonly rootPool?: Pool,
  ) {}

  async all<T extends object>(
    sql: string,
    ...params: DatabaseValue[]
  ): Promise<T[]> {
    const [rows] = await this.executor.execute(sql, params);
    if (!Array.isArray(rows)) {
      throw new Error("MySQL no devolvió filas para una consulta de lectura.");
    }
    return rows as T[];
  }

  async get<T extends object>(
    sql: string,
    ...params: DatabaseValue[]
  ): Promise<T | undefined> {
    return (await this.all<T>(sql, ...params))[0];
  }

  async run(
    sql: string,
    ...params: DatabaseValue[]
  ): Promise<{ changes: number }> {
    const [result] = await this.executor.execute(sql, params);
    return { changes: Number((result as ResultSetHeader).affectedRows) };
  }

  async recordLoginFailure(
    email: string,
    now: number,
    windowMs: number,
    maxFailures: number,
  ): Promise<number | null> {
    if (!this.rootPool) {
      throw new Error("No se permiten transacciones anidadas en MySQL.");
    }
    const connection = await this.rootPool.getConnection();
    let transactionStarted = false;
    try {
      await connection.beginTransaction();
      transactionStarted = true;
      await connection.execute(
        `INSERT IGNORE INTO login_attempts
           (email, failures, window_started_at, locked_until)
         VALUES (?, 0, ?, NULL)`,
        [email, now],
      );
      const [rows] = await connection.execute(
        `SELECT failures, window_started_at, locked_until
         FROM login_attempts WHERE email = ? FOR UPDATE`,
        [email],
      );
      if (!Array.isArray(rows) || rows.length !== 1) {
        throw new Error("No se pudo bloquear el registro del intento de acceso.");
      }
      const row = z
        .object({
          failures: z.number(),
          window_started_at: z.number(),
          locked_until: z.number().nullable(),
        })
        .parse(rows[0]);
      const withinWindow =
        row.window_started_at > now - windowMs &&
        (row.locked_until === null || row.locked_until > now);
      const failures = withinWindow ? row.failures + 1 : 1;
      const windowStartedAt = withinWindow ? row.window_started_at : now;
      const lockedUntil = failures >= maxFailures ? now + windowMs : null;
      await connection.execute(
        `UPDATE login_attempts
         SET failures = ?, window_started_at = ?, locked_until = ?
         WHERE email = ?`,
        [failures, windowStartedAt, lockedUntil, email],
      );
      await connection.commit();
      transactionStarted = false;
      return lockedUntil;
    } catch (error) {
      if (transactionStarted) {
        try {
          await connection.rollback();
        } catch (rollbackError) {
          throw new AggregateError(
            [error, rollbackError],
            "La transacción de bloqueo de acceso falló y no pudo revertirse.",
          );
        }
      }
      throw error;
    } finally {
      connection.release();
    }
  }

  async transaction<T>(
    work: (database: IGPDatabase) => Promise<T>,
  ): Promise<T> {
    if (!this.rootPool) {
      throw new Error("No se permiten transacciones anidadas en MySQL.");
    }
    const connection = await this.rootPool.getConnection();
    let transactionStarted = false;
    try {
      await connection.beginTransaction();
      transactionStarted = true;
      const result = await work(new MySqlDatabase(connection));
      await connection.commit();
      transactionStarted = false;
      return result;
    } catch (error) {
      if (transactionStarted) {
        try {
          await connection.rollback();
        } catch (rollbackError) {
          throw new AggregateError(
            [error, rollbackError],
            "La transacción MySQL falló y no pudo revertirse.",
          );
        }
      }
      throw error;
    } finally {
      connection.release();
    }
  }
}

export function createMySqlPool(
  environment: MySqlEnvironment = {
    DB_HOST: process.env.DB_HOST,
    DB_PORT: process.env.DB_PORT,
    DB_NAME: process.env.DB_NAME,
    DB_USER: process.env.DB_USER,
    DB_PASSWORD: process.env.DB_PASSWORD,
    DB_SSL: process.env.DB_SSL,
  },
): Pool {
  const host = environment.DB_HOST?.trim();
  const database = environment.DB_NAME?.trim();
  const user = environment.DB_USER?.trim();
  const password = environment.DB_PASSWORD;
  if (!host || !database || !user || !password) {
    throw new Error(
      "Faltan DB_HOST, DB_NAME, DB_USER o DB_PASSWORD para conectar MySQL.",
    );
  }

  const port = environment.DB_PORT?.trim()
    ? Number(environment.DB_PORT)
    : 3306;
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("DB_PORT debe ser un puerto TCP válido.");
  }
  const sslSetting = environment.DB_SSL?.trim().toLowerCase();
  if (sslSetting && sslSetting !== "true" && sslSetting !== "false") {
    throw new Error("DB_SSL solo acepta true o false.");
  }

  return createPool({
    host,
    port,
    user,
    password,
    database,
    charset: "utf8mb4",
    waitForConnections: true,
    connectionLimit: 5,
    maxIdle: 2,
    idleTimeout: 60_000,
    queueLimit: 0,
    supportBigNumbers: true,
    bigNumberStrings: false,
    ssl: sslSetting === "true" ? { rejectUnauthorized: true } : undefined,
  });
}

export async function createMySqlDatabase(): Promise<IGPDatabase> {
  const pool = createMySqlPool();
  try {
    await pool.query("SELECT 1");
    return new MySqlDatabase(pool, pool);
  } catch (error) {
    await pool.end();
    throw error;
  }
}
