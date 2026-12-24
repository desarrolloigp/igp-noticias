import { z } from "zod";
import { hasPermission } from "@/domain/permissions";
import { findManagedArticle } from "@/lib/articles";
import { jsonError } from "@/lib/http";
import { getStoredMediaMetadata, readStoredMedia } from "@/lib/media";
import { getCurrentUser } from "@/lib/session";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return jsonError("Imagen no encontrada.", 404);
  const media = await getStoredMediaMetadata(id);
  if (!media) return jsonError("Imagen no encontrada.", 404);

  let isPublicPublishedArticleMedia = false;
  if (media.purpose === "article" && media.article_id) {
    const linkedArticle = await findManagedArticle(media.article_id);
    isPublicPublishedArticleMedia = linkedArticle?.status === "published";
  }

  if (!isPublicPublishedArticleMedia) {
    const user = await getCurrentUser();
    if (!user) return jsonError("Inicia sesión para continuar.", 401);

    const canRead =
      media.purpose === "avatar"
        ? media.owner_id === user.id
        : hasPermission(user.role, "article:update") &&
          (media.article_id !== null || media.owner_id === user.id);
    if (!canRead) return jsonError("Imagen no encontrada.", 404);
  }

  const stored = await readStoredMedia(id);
  if (!stored) return jsonError("Imagen no encontrada.", 404);
  const { bytes } = stored;

  return new Response(Uint8Array.from(bytes), {
    headers: {
      "Cache-Control": isPublicPublishedArticleMedia
        ? "public, max-age=300"
        : "private, no-store",
      "Content-Length": String(bytes.length),
      "Content-Type": media.mime_type,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
