import { randomUUID } from "node:crypto";
import { z } from "zod";
import {
  registrationInputSchema,
  type PublicUser,
  type RegistrationInput,
  type UserRole,
  publicUserSchema,
  userRoleSchema,
} from "@/domain/auth";
import {
  profileUpdateSchema,
  type ProfileUpdateInput,
} from "@/domain/profile";
import { getDatabase, type IGPDatabase } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/passwords";

const userRowSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  password_hash: z.string(),
  role: userRoleSchema,
  created_at: z.number(),
});

const publicUserRowSchema = userRowSchema.omit({ password_hash: true });
const loginLockRowSchema = z.object({ locked_until: z.number().nullable() });
const adminCountRowSchema = z.object({ count: z.number() });

function parseUserRow(value: unknown): z.infer<typeof userRowSchema> {
  return userRowSchema.parse(value);
}

function toPublicUser(row: z.infer<typeof userRowSchema>): PublicUser {
  const safeRow = publicUserRowSchema.parse(row);
  return publicUserSchema.parse({
    id: safeRow.id,
    email: safeRow.email,
    name: safeRow.name,
    role: safeRow.role,
    createdAt: new Date(safeRow.created_at).toISOString(),
  });
}

export async function findUserByEmail(
  email: string,
  database?: IGPDatabase,
) {
  const db = database ?? (await getDatabase());
  const row = await db.get(
    "SELECT * FROM users WHERE email = ?",
    email.trim().toLowerCase(),
  );
  return row ? parseUserRow(row) : null;
}

export async function findUserById(
  id: string,
  database?: IGPDatabase,
): Promise<PublicUser | null> {
  const db = database ?? (await getDatabase());
  const row = await db.get(
    "SELECT id, email, name, password_hash, role, created_at FROM users WHERE id = ?",
    id,
  );
  return row ? toPublicUser(parseUserRow(row)) : null;
}

export async function createReaderAccount(
  input: RegistrationInput,
  database?: IGPDatabase,
): Promise<PublicUser> {
  const db = database ?? (await getDatabase());
  const validatedInput = registrationInputSchema.parse(input);
  const id = randomUUID();
  const now = Date.now();
  const passwordHash = await hashPassword(validatedInput.password);
  await db.run(
    `INSERT INTO users (id, email, name, password_hash, role, created_at)
     VALUES (?, ?, ?, ?, 'reader', ?)`,
    id,
    validatedInput.email,
    validatedInput.name,
    passwordHash,
    now,
  );

  const created = await findUserById(id, db);
  if (!created) throw new Error("No se pudo leer la cuenta recién creada.");
  return created;
}

let dummyPasswordHash: Promise<string> | null = null;

export async function checkCredentials(
  email: string,
  password: string,
  database?: IGPDatabase,
): Promise<PublicUser | null> {
  const user = await findUserByEmail(email, database);
  if (!user) {
    if (!dummyPasswordHash) {
      dummyPasswordHash = hashPassword(
        "dummy-auth-timing-value-not-a-user-password",
      );
    }
    await verifyPassword(password, await dummyPasswordHash);
    return null;
  }

  if (!(await verifyPassword(password, user.password_hash))) return null;
  return toPublicUser(user);
}

export async function isLoginLocked(
  email: string,
  now: number = Date.now(),
  database?: IGPDatabase,
): Promise<boolean> {
  const db = database ?? (await getDatabase());
  const rawRow = await db.get(
    "SELECT locked_until FROM login_attempts WHERE email = ?",
    email,
  );
  const row = rawRow ? loginLockRowSchema.parse(rawRow) : null;
  return (
    row?.locked_until !== null &&
    row?.locked_until !== undefined &&
    row.locked_until > now
  );
}

export async function recordLoginFailure(
  email: string,
  now: number = Date.now(),
  database?: IGPDatabase,
): Promise<number | null> {
  const db = database ?? (await getDatabase());
  const windowMs = 15 * 60 * 1000;
  return db.recordLoginFailure(email, now, windowMs, 5);
}

export async function clearLoginFailures(
  email: string,
  database?: IGPDatabase,
): Promise<void> {
  const db = database ?? (await getDatabase());
  await db.run("DELETE FROM login_attempts WHERE email = ?", email);
}

export async function listPublicUsers(
  database?: IGPDatabase,
): Promise<PublicUser[]> {
  const db = database ?? (await getDatabase());
  const rows = await db.all(
    "SELECT id, email, name, password_hash, role, created_at FROM users ORDER BY created_at ASC",
  );
  return rows.map((row) => toPublicUser(parseUserRow(row)));
}

export async function updateProfileName(
  userId: string,
  input: ProfileUpdateInput,
  database?: IGPDatabase,
): Promise<PublicUser | null> {
  const db = database ?? (await getDatabase());
  const { name } = profileUpdateSchema.parse(input);
  await db.run("UPDATE users SET name = ? WHERE id = ?", name, userId);
  return findUserById(userId, db);
}

export async function updateUserRole(
  userId: string,
  role: UserRole,
  database?: IGPDatabase,
): Promise<PublicUser | null> {
  const db = database ?? (await getDatabase());
  return db.transaction(async (transaction) => {
    const target = await findUserById(userId, transaction);
    if (!target) return null;

    if (target.role === "admin" && role !== "admin") {
      const rawAdminCount = await transaction.get(
        "SELECT COUNT(*) AS count FROM users WHERE role = 'admin'",
      );
      const adminCount = adminCountRowSchema.parse(rawAdminCount);
      if (adminCount.count <= 1) {
        throw new Error("No se puede quitar el último rol de administrador.");
      }
    }

    await transaction.run("UPDATE users SET role = ? WHERE id = ?", role, userId);
    return findUserById(userId, transaction);
  });
}
