import { z } from "zod";
import { editorialImageMaxBytes } from "@/domain/media";
import { hasPermission } from "@/domain/permissions";
import { jsonError } from "@/lib/http";
import { readImageUpload } from "@/lib/image-upload";
import { deleteUnattachedEditorialMedia, storeImage } from "@/lib/media";
import { getCurrentUser, hasSameOrigin } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  if (!hasSameOrigin(request)) {
    return jsonError("Solicitud de origen no permitido.", 403);
  }
  const user = await getCurrentUser();
  if (!user) return jsonError("Inicia sesión para continuar.", 401);
  if (!hasPermission(user.role, "article:create")) {
    return jsonError("No tienes permiso para cargar imágenes editoriales.", 403);
  }

  const upload = await readImageUpload(request, editorialImageMaxBytes, "5 MiB");
  if (!upload.ok) return jsonError(upload.message, upload.status);
  try {
    const media = await storeImage({
      bytes: upload.bytes,
      declaredMime: upload.mimeType,
      purpose: "article",
      ownerId: user.id,
    });
    return Response.json(
      { media: { id: media.id, url: `/api/media/${media.id}/` } },
      { status: 201 },
    );
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "El contenido no coincide con PNG, JPEG o WebP permitido."
    ) {
      return jsonError(error.message, 415);
    }
    throw error;
  }
}

export async function DELETE(request: Request): Promise<Response> {
  if (!hasSameOrigin(request)) {
    return jsonError("Solicitud de origen no permitido.", 403);
  }
  const user = await getCurrentUser();
  if (!user) return jsonError("Inicia sesión para continuar.", 401);
  if (!hasPermission(user.role, "article:create")) {
    return jsonError("No tienes permiso para eliminar imágenes editoriales.", 403);
  }
  const id = new URL(request.url).searchParams.get("id");
  if (!id || !z.uuid().safeParse(id).success) {
    return jsonError("Imagen no encontrada.", 404);
  }
  try {
    return (await deleteUnattachedEditorialMedia(id, user.id))
      ? Response.json({ ok: true })
      : jsonError("Imagen no encontrada.", 404);
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Solo se pueden eliminar imágenes propias aún no guardadas."
    ) {
      return jsonError(error.message, 403);
    }
    throw error;
  }
}
