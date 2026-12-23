import { z } from "zod";
import { roleUpdateSchema } from "@/domain/auth";
import { hasPermission } from "@/domain/permissions";
import { jsonError, readJsonBody } from "@/lib/http";
import { getCurrentUser, hasSameOrigin } from "@/lib/session";
import { updateUserRole } from "@/lib/users";

export const runtime = "nodejs";

const idSchema = z.uuid();

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  if (!hasSameOrigin(request)) {
    return jsonError("Solicitud de origen no permitido.", 403);
  }

  const user = await getCurrentUser();
  if (!user) return jsonError("Inicia sesión para continuar.", 401);
  if (!hasPermission(user.role, "user:manage")) {
    return jsonError("Solo un administrador puede cambiar roles.", 403);
  }

  const { id } = await params;
  if (!idSchema.safeParse(id).success) return jsonError("Usuario no encontrado.", 404);
  if (id === user.id) {
    return jsonError("No puedes cambiar tu propio rol desde esta pantalla.", 409);
  }

  const body = await readJsonBody(request);
  if (!body.ok) return jsonError("El cuerpo JSON no es válido.", 400);
  const parsed = roleUpdateSchema.safeParse(body.value);
  if (!parsed.success) return jsonError("El rol indicado no es válido.", 400);

  try {
    const updatedUser = await updateUserRole(id, parsed.data.role);
    return updatedUser
      ? Response.json({ user: updatedUser })
      : jsonError("Usuario no encontrado.", 404);
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "No se puede quitar el último rol de administrador."
    ) {
      return jsonError(error.message, 409);
    }
    throw error;
  }
}
