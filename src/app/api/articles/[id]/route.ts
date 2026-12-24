import { z } from "zod";
import { hasPermission } from "@/domain/permissions";
import {
  canTransitionArticleStatus,
  managedArticleInputSchema,
  validateEditorialReadiness,
  type ManagedArticle,
} from "@/domain/managed-article";
import {
  deleteManagedArticle,
  findManagedArticle,
  updateManagedArticleWithMedia,
} from "@/lib/articles";
import { jsonError, readJsonBody } from "@/lib/http";
import { getCurrentUser, hasSameOrigin } from "@/lib/session";

export const runtime = "nodejs";

const idSchema = z.uuid();

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const user = await getCurrentUser();
  if (!user) return jsonError("Inicia sesión para continuar.", 401);
  if (!hasPermission(user.role, "article:update")) {
    return jsonError("No tienes permiso para consultar borradores.", 403);
  }

  const { id } = await params;
  if (!idSchema.safeParse(id).success) return jsonError("Artículo no encontrado.", 404);
  const article = await findManagedArticle(id);
  return article
    ? Response.json({ article })
    : jsonError("Artículo no encontrado.", 404);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  if (!hasSameOrigin(request)) {
    return jsonError("Solicitud de origen no permitido.", 403);
  }

  const user = await getCurrentUser();
  if (!user) return jsonError("Inicia sesión para continuar.", 401);
  if (!hasPermission(user.role, "article:update")) {
    return jsonError("No tienes permiso para editar artículos.", 403);
  }

  const { id } = await params;
  if (!idSchema.safeParse(id).success) return jsonError("Artículo no encontrado.", 404);
  const existing = await findManagedArticle(id);
  if (!existing) return jsonError("Artículo no encontrado.", 404);

  const body = await readJsonBody(request);
  if (!body.ok) return jsonError("El cuerpo JSON no es válido.", 400);
  const parsed = managedArticleInputSchema.safeParse(body.value);
  if (!parsed.success) {
    return jsonError("Revisa los campos del artículo antes de guardarlo.", 400);
  }

  if (
    !canTransitionArticleStatus(user.role, existing.status, parsed.data.status)
  ) {
    return jsonError(
      "Tu rol no permite realizar esta transición de estado editorial.",
      403,
    );
  }

  const readinessError = validateEditorialReadiness(
    parsed.data,
    parsed.data.status,
  );
  if (readinessError) return jsonError(readinessError, 400);

  let article: ManagedArticle | null;
  try {
    article = await updateManagedArticleWithMedia(id, parsed.data, user.id);
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Una o más imágenes no pertenecen a este borrador."
    ) {
      return jsonError(error.message, 400);
    }
    throw error;
  }
  return article
    ? Response.json({ article })
    : jsonError("Artículo no encontrado.", 404);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  if (!hasSameOrigin(request)) {
    return jsonError("Solicitud de origen no permitido.", 403);
  }

  const user = await getCurrentUser();
  if (!user) return jsonError("Inicia sesión para continuar.", 401);
  if (!hasPermission(user.role, "article:delete")) {
    return jsonError("Solo un administrador puede eliminar artículos.", 403);
  }

  const { id } = await params;
  if (!idSchema.safeParse(id).success) return jsonError("Artículo no encontrado.", 404);
  return (await deleteManagedArticle(id))
    ? Response.json({ ok: true })
    : jsonError("Artículo no encontrado.", 404);
}
