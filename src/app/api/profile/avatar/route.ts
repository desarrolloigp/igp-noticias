import { avatarMaxBytes } from "@/domain/media";
import { hasSameOrigin, getCurrentUser } from "@/lib/session";
import { readImageUpload } from "@/lib/image-upload";
import { clearUserAvatar, saveUserAvatar } from "@/lib/media";
import { jsonError } from "@/lib/http";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  if (!hasSameOrigin(request)) {
    return jsonError("Solicitud de origen no permitido.", 403);
  }
  const user = await getCurrentUser();
  if (!user) return jsonError("Inicia sesión para continuar.", 401);

  const upload = await readImageUpload(request, avatarMaxBytes, "2 MiB");
  if (!upload.ok) return jsonError(upload.message, upload.status);

  try {
    const mediaId = await saveUserAvatar(user.id, upload.bytes, upload.mimeType);
    return Response.json({ avatarUrl: `/api/media/${mediaId}/` });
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
  if (!(await clearUserAvatar(user.id))) return jsonError("No se encontró la cuenta.", 404);
  return Response.json({ avatarUrl: null });
}
