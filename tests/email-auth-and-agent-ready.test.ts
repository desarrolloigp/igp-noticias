import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import {
  consumeEmailVerificationToken,
  consumePasswordResetToken,
  EMAIL_VERIFY_TTL_MS,
  issueAuthToken,
  isUserEmailVerified,
  PASSWORD_RESET_TTL_MS,
} from "@/lib/auth-tokens";
import { createDatabase } from "@/lib/db";
import { checkCredentials, createReaderAccount } from "@/lib/users";
import { GET as getRobots } from "@/app/robots.txt/route";
import { GET as getLlms } from "@/app/llms.txt/route";
import { GET as getServerCard } from "@/app/.well-known/mcp/server-card.json/route";

test("Spec 017: verificación de correo usa token hasheado de un solo uso y respeta expiración", async () => {
  const database = createDatabase(":memory:");
  try {
    const user = await createReaderAccount(
      {
        name: "Nuevo Lector",
        email: "verify@igp.local",
        password: "ClaveSegura123!",
      },
      database,
    );

    assert.equal(await isUserEmailVerified(user.id, database), false);
    const now = 1_700_000_000_000;
    const rawToken = await issueAuthToken(
      user.id,
      "verify_email",
      EMAIL_VERIFY_TTL_MS,
      database,
      now,
    );

    const storedRow = await database.get<{ token_hash: string }>(
      "SELECT token_hash FROM auth_tokens WHERE user_id = ?",
      user.id,
    );
    assert.ok(storedRow);
    assert.notEqual(storedRow.token_hash, rawToken);
    assert.equal(storedRow.token_hash.length, 64);

    const expiredAttempt = await consumeEmailVerificationToken(
      rawToken,
      database,
      now + EMAIL_VERIFY_TTL_MS + 1,
    );
    assert.equal(expiredAttempt.ok, false);

    const validAttempt = await consumeEmailVerificationToken(
      rawToken,
      database,
      now + 1000,
    );
    assert.equal(validAttempt.ok, true);
    assert.equal(await isUserEmailVerified(user.id, database), true);

    const replayAttempt = await consumeEmailVerificationToken(
      rawToken,
      database,
      now + 2000,
    );
    assert.equal(replayAttempt.ok, false);
  } finally {
    database.close();
  }
});

test("Spec 017: recuperación de contraseña actualiza scrypt e invalida sesiones previas", async () => {
  const database = createDatabase(":memory:");
  try {
    const user = await createReaderAccount(
      {
        name: "Recuperación IGP",
        email: "reset@igp.local",
        password: "ClaveInicial123!",
      },
      database,
    );
    const now = 1_700_000_000_000;
    await database.run(
      "INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
      "a".repeat(64),
      user.id,
      now + 60_000,
      now,
    );

    const rawToken = await issueAuthToken(
      user.id,
      "reset_password",
      PASSWORD_RESET_TTL_MS,
      database,
      now,
    );

    const result = await consumePasswordResetToken(
      rawToken,
      "NuevaClaveSegura456!",
      database,
      now + 1000,
    );
    assert.equal(result.ok, true);
    assert.equal(
      await checkCredentials("reset@igp.local", "ClaveInicial123!", database),
      null,
    );
    assert.ok(
      await checkCredentials("reset@igp.local", "NuevaClaveSegura456!", database),
    );
    const remainingSessions = await database.all(
      "SELECT token_hash FROM sessions WHERE user_id = ?",
      user.id,
    );
    assert.equal(remainingSessions.length, 0);
  } finally {
    database.close();
  }
});

test("Spec 017: migración SQLite marca cuentas previas como verificadas", () => {
  const directory = mkdtempSync(join(tmpdir(), "igp-email-migrate-"));
  const databasePath = join(directory, "legacy-users.sqlite");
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
    INSERT INTO users VALUES (
      '00000000-0000-4000-8000-000000000099',
      'admin-previo@igp.local',
      'Admin Previo',
      'scrypt$salt$hash',
      'admin',
      1700000000000
    );
  `);
  legacy.close();

  const database = createDatabase(databasePath);
  try {
    const row = database
      .prepare("SELECT email_verified_at FROM users WHERE email = ?")
      .get("admin-previo@igp.local") as { email_verified_at: number | null } | undefined;
    assert.equal(row?.email_verified_at, 1700000000000);
  } finally {
    database.close();
    rmSync(directory, { recursive: true, force: true });
  }
});

test("Spec 013: endpoints Agent-Ready (robots.txt, llms.txt, server-card.json) cumplen formato", async () => {
  const robotsResponse = getRobots();
  const robotsBody = await robotsResponse.text();
  assert.match(robotsBody, /Content-Signal:\s*search=yes, ai-input=yes, ai-train=no/);
  assert.match(robotsBody, /Sitemap:\s*https?:\/\/.+\/sitemap\.xml/);
  assert.match(robotsBody, /Disallow:\s*\/admin\//);

  const llmsResponse = getLlms();
  assert.match(llmsResponse.headers.get("content-type") ?? "", /text\/markdown/);
  const llmsBody = await llmsResponse.text();
  assert.match(llmsBody, /# IGP Soluciones/);
  assert.match(llmsBody, /\/\.well-known\/mcp\/server-card\.json/);

  const cardResponse = getServerCard();
  const card = (await cardResponse.json()) as {
    name?: string;
    version?: string;
    endpoint?: string;
    capabilities?: Record<string, unknown>;
  };
  assert.equal(card.name, "igp-noticias");
  assert.ok(card.version);
  assert.ok(card.endpoint);
  assert.equal(card.capabilities?.webmcp, true);
});
