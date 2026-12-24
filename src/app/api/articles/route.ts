import { hasPermission } from "@/domain/permissions";
import {
  canTransitionArticleStatus,
  managedArticleInputSchema,
  validateEditorialReadiness,
  type ManagedArticle,
} from "@/domain/managed-article";
import {
  createManagedArticleWithMedia,
  listManagedArticles,
} from "@/lib/articles";
import { jsonError, readJsonBody } from "@/lib/http";
import { getCurrentUser, hasSameOrigin } from "@/lib/session";

export const runtime = "nodejs";

export async function GET(): Promise<Response> {
  const user = await getCurrentUser();
  if (!user) return jsonError("Inicia sesión para continuar.", 401);
  if (!hasPermission(user.role, "article:update")) {
    return jsonError("No tienes permiso para gestionar artículos.", 403);
  }

  return Response.json({ articles: await listManagedArticles() });
}

export async function POST(request: Request): Promise<Response> {
  if (!hasSameOrigin(request)) {
    return jsonError("Solicitud de origen no permitido.", 403);
  }

  const user = await getCurrentUser();
  if (!user) return jsonError("Inicia sesión para continuar.", 401);
  if (!hasPermission(user.role, "article:create")) {
    return jsonError("No tienes permiso para crear artículos.", 403);
  }

  const body = await readJsonBody(request);
  if (!body.ok) return jsonError("El cuerpo JSON no es válido.", 400);
  const parsed = managedArticleInputSchema.safeParse(body.value);
  if (!parsed.success) {
    return jsonError("Revisa los campos del artículo antes de guardarlo.", 400);
  }

  if (!canTransitionArticleStatus(user.role, "draft", parsed.data.status)) {
    return jsonError(
      "Tu rol no permite asignar ese estado editorial.",
      403,
    );
  }

  const readinessError = validateEditorialReadiness(
    parsed.data,
    parsed.data.status,
  );
  if (readinessError) return jsonError(readinessError, 400);

  let article: ManagedArticle;
  try {
    article = await createManagedArticleWithMedia(parsed.data, user.id);
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Una o más imágenes no pertenecen a este borrador."
    ) {
      return jsonError(error.message, 400);
    }
    throw error;
  }
  return Response.json({ article }, { status: 201 });
}
