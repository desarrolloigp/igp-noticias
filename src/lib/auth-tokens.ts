import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { getDatabase, type IGPDatabase } from "@/lib/db";
import { hashPassword } from "@/lib/passwords";

export type AuthTokenPurpose = "verify_email" | "reset_password";

export const EMAIL_VERIFY_TTL_MS = 24 * 60 * 60 * 1000;
export const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;

const tokenRowSchema = z.object({
  token_hash: z.string(),
  user_id: z.string(),
  purpose: z.enum(["verify_email", "reset_password"]),
  expires_at: z.number(),
  used_at: z.number().nullable(),
});

const verifiedRowSchema = z.object({
  email_verified_at: z.number().nullable(),
});

function hashToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

export async function issueAuthToken(
  userId: string,
  purpose: AuthTokenPurpose,
  ttlMs: number,
  database?: IGPDatabase,
  now = Date.now(),
): Promise<string> {
  const db = database ?? (await getDatabase());
  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(rawToken);

  await db.run(
    "DELETE FROM auth_tokens WHERE user_id = ? AND purpose = ? AND used_at IS NULL",
    userId,
    purpose,
  );
  await db.run(
    `INSERT INTO auth_tokens (token_hash, user_id, purpose, expires_at, used_at, created_at)
     VALUES (?, ?, ?, ?, NULL, ?)`,
    tokenHash,
    userId,
    purpose,
    now + ttlMs,
    now,
  );

  return rawToken;
}

export async function isUserEmailVerified(
  userId: string,
  database?: IGPDatabase,
): Promise<boolean> {
  const db = database ?? (await getDatabase());
  const row = await db.get(
    "SELECT email_verified_at FROM users WHERE id = ?",
    userId,
  );
  if (!row) return false;
  const parsed = verifiedRowSchema.parse(row);
  return parsed.email_verified_at !== null;
}

export async function markUserEmailVerified(
  userId: string,
  database?: IGPDatabase,
  now = Date.now(),
): Promise<void> {
  const db = database ?? (await getDatabase());
  await db.run(
    "UPDATE users SET email_verified_at = ? WHERE id = ?",
    now,
    userId,
  );
}

export async function consumeEmailVerificationToken(
  rawToken: string,
  database?: IGPDatabase,
  now = Date.now(),
): Promise<{ ok: true; userId: string } | { ok: false; error: string }> {
  const trimmed = rawToken.trim();
  if (!trimmed || trimmed.length > 128) {
    return { ok: false, error: "Enlace de verificación inválido." };
  }
  const db = database ?? (await getDatabase());
  const tokenHash = hashToken(trimmed);

  return db.transaction(async (tx) => {
    const rawRow = await tx.get(
      "SELECT token_hash, user_id, purpose, expires_at, used_at FROM auth_tokens WHERE token_hash = ?",
      tokenHash,
    );
    if (!rawRow) {
      return { ok: false, error: "El enlace de verificación no es válido." };
    }
    const row = tokenRowSchema.parse(rawRow);
    if (row.purpose !== "verify_email" || row.used_at !== null) {
      return { ok: false, error: "Este enlace ya fue utilizado." };
    }
    if (row.expires_at <= now) {
      return { ok: false, error: "El enlace de verificación ha expirado." };
    }

    await tx.run(
      "UPDATE auth_tokens SET used_at = ? WHERE token_hash = ?",
      now,
      tokenHash,
    );
    await tx.run(
      "UPDATE users SET email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ?",
      now,
      row.user_id,
    );
    return { ok: true, userId: row.user_id };
  });
}

export async function consumePasswordResetToken(
  rawToken: string,
  newPassword: string,
  database?: IGPDatabase,
  now = Date.now(),
): Promise<{ ok: true; userId: string } | { ok: false; error: string }> {
  const trimmed = rawToken.trim();
  if (!trimmed || trimmed.length > 128) {
    return { ok: false, error: "Enlace de recuperación inválido." };
  }
  if (newPassword.length < 12 || newPassword.length > 128) {
    return {
      ok: false,
      error: "La nueva contraseña debe tener entre 12 y 128 caracteres.",
    };
  }
  const db = database ?? (await getDatabase());
  const tokenHash = hashToken(trimmed);
  const passwordHash = await hashPassword(newPassword);

  return db.transaction(async (tx) => {
    const rawRow = await tx.get(
      "SELECT token_hash, user_id, purpose, expires_at, used_at FROM auth_tokens WHERE token_hash = ?",
      tokenHash,
    );
    if (!rawRow) {
      return { ok: false, error: "El enlace de recuperación no es válido." };
    }
    const row = tokenRowSchema.parse(rawRow);
    if (row.purpose !== "reset_password" || row.used_at !== null) {
      return { ok: false, error: "Este enlace de recuperación ya fue usado." };
    }
    if (row.expires_at <= now) {
      return { ok: false, error: "El enlace de recuperación ha expirado." };
    }

    await tx.run(
      "UPDATE auth_tokens SET used_at = ? WHERE token_hash = ?",
      now,
      tokenHash,
    );
    await tx.run(
      "UPDATE users SET password_hash = ?, email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ?",
      passwordHash,
      now,
      row.user_id,
    );
    await tx.run("DELETE FROM sessions WHERE user_id = ?", row.user_id);
    return { ok: true, userId: row.user_id };
  });
}
