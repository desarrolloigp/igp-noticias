import { z } from "zod";
import { adminUserUpdateSchema } from "@/domain/auth";
import { hasPermission } from "@/domain/permissions";
import { jsonError, readJsonBody } from "@/lib/http";
import { getCurrentUser, hasSameOrigin } from "@/lib/session";
import { adminDeleteUser, adminUpdateUser } from "@/lib/users";

export const runtime = "nodejs";

const idSchema = z.uuid();

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  if (!hasSameOrigin(request)) {
    return jsonError("Solicitud de origen no permitido.", 403);
  }

  const actor = await getCurrentUser();
  if (!actor) return jsonError("Inicia sesión para continuar.", 401);
  if (!hasPermission(actor.role, "user:manage")) {
    return jsonError("Solo un administrador puede editar usuarios.", 403);
  }

  const { id } = await params;
  if (!idSchema.safeParse(id).success) {
    return jsonError("Usuario no encontrado.", 404);
  }

  const body = await readJsonBody(request);
  if (!body.ok) return jsonError("El cuerpo JSON no es válido.", 400);
  const parsed = adminUserUpdateSchema.safeParse(body.value);
  if (!parsed.success) {
    return jsonError(
      "Revisa nombre, correo, rol y datos de contacto del usuario.",
      400,
    );
  }

  try {
    const updatedUser = await adminUpdateUser(id, parsed.data, actor.id);
    return updatedUser
      ? Response.json({ user: updatedUser })
      : jsonError("Usuario no encontrado.", 404);
  } catch (error) {
    if (error instanceof Error) {
      return jsonError(error.message, 409);
    }
    throw error;
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  if (!hasSameOrigin(request)) {
    return jsonError("Solicitud de origen no permitido.", 403);
  }

  const actor = await getCurrentUser();
  if (!actor) return jsonError("Inicia sesión para continuar.", 401);
  if (!hasPermission(actor.role, "user:manage")) {
    return jsonError("Solo un administrador puede eliminar usuarios.", 403);
  }

  const { id } = await params;
  if (!idSchema.safeParse(id).success) {
    return jsonError("Usuario no encontrado.", 404);
  }

  try {
    const deleted = await adminDeleteUser(id, actor.id);
    return deleted
      ? Response.json({ ok: true })
      : jsonError("Usuario no encontrado.", 404);
  } catch (error) {
    if (error instanceof Error) {
      return jsonError(error.message, 409);
    }
    throw error;
  }
}
