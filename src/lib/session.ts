import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { PublicUser } from "@/domain/auth";
import { type Permission, hasPermission } from "@/domain/permissions";
import { getDatabase } from "@/lib/db";
import { isPublicReadOnlyMode } from "@/lib/public-mode";
import { findUserById } from "@/lib/users";

const cookieName = "igp_session";
const sessionDurationMs = 12 * 60 * 60 * 1000;
const sessionRowSchema = z.object({
  user_id: z.string(),
  expires_at: z.number(),
});

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string): Promise<void> {
  if (isPublicReadOnlyMode()) {
    throw new Error("La autenticación está deshabilitada en el modo público.");
  }
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  const database = await getDatabase();

  await database.run("DELETE FROM sessions WHERE expires_at <= ?", now);
  await database.run(
    "INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
    hashToken(token),
    userId,
    now + sessionDurationMs,
    now,
  );

  const cookieStore = await cookies();
  cookieStore.set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: sessionDurationMs / 1000,
  });
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;
  if (token && !isPublicReadOnlyMode()) {
    const database = await getDatabase();
    await database.run("DELETE FROM sessions WHERE token_hash = ?", hashToken(token));
  }
  cookieStore.delete(cookieName);
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  if (isPublicReadOnlyMode()) return null;
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || token.length > 128) return null;

  const database = await getDatabase();
  const row = await database.get(
    "SELECT user_id, expires_at FROM sessions WHERE token_hash = ?",
    hashToken(token),
  );
  if (!row) return null;

  const session = sessionRowSchema.parse(row);
  if (session.expires_at <= Date.now()) {
    await database.run("DELETE FROM sessions WHERE token_hash = ?", hashToken(token));
    return null;
  }

  return findUserById(session.user_id, database);
}

export async function requireUser(): Promise<PublicUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login/");
  return user;
}

export async function requirePermission(
  permission: Permission,
): Promise<PublicUser> {
  const user = await requireUser();
  if (!hasPermission(user.role, permission)) redirect("/news/");
  return user;
}

export function hasSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;

  try {
    const originUrl = new URL(origin);
    const requestUrl = new URL(request.url);
    const protocol =
      request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ??
      requestUrl.protocol.slice(0, -1);
    return originUrl.origin === new URL(`${protocol}://${host}`).origin;
  } catch {
    return false;
  }
}
