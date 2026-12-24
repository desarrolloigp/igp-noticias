import { z } from "zod";
import { hasPermission } from "@/domain/permissions";
import { findManagedArticle, listArticleAuditLogs } from "@/lib/articles";
import { jsonError } from "@/lib/http";
import { getCurrentUser } from "@/lib/session";

export const runtime = "nodejs";

const idSchema = z.uuid();

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const user = await getCurrentUser();
  if (!user) return jsonError("Inicia sesión para continuar.", 401);
  if (!hasPermission(user.role, "article:update")) {
    return jsonError("No tienes permiso para consultar la auditoría.", 403);
  }

  const { id } = await params;
  if (!idSchema.safeParse(id).success) {
    return jsonError("Artículo no encontrado.", 404);
  }
  const article = await findManagedArticle(id);
  if (!article) return jsonError("Artículo no encontrado.", 404);

  return Response.json({ entries: await listArticleAuditLogs(id) });
}
