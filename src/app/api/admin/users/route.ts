import { hasPermission } from "@/domain/permissions";
import { jsonError } from "@/lib/http";
import { getCurrentUser } from "@/lib/session";
import { listPublicUsers } from "@/lib/users";

export const runtime = "nodejs";

export async function GET(): Promise<Response> {
  const user = await getCurrentUser();
  if (!user) return jsonError("Inicia sesión para continuar.", 401);
  if (!hasPermission(user.role, "user:manage")) {
    return jsonError("Solo un administrador puede gestionar usuarios.", 403);
  }

  return Response.json({ users: await listPublicUsers() });
}
