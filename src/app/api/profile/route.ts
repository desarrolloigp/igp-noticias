import { profileUpdateSchema } from "@/domain/profile";
import { jsonError, readJsonBody } from "@/lib/http";
import { getCurrentUser, hasSameOrigin } from "@/lib/session";
import { updateProfileName } from "@/lib/users";

export const runtime = "nodejs";

export async function PATCH(request: Request): Promise<Response> {
  if (!hasSameOrigin(request)) {
    return jsonError("Solicitud de origen no permitido.", 403);
  }

  const user = await getCurrentUser();
  if (!user) return jsonError("Inicia sesión para continuar.", 401);

  const body = await readJsonBody(request);
  if (!body.ok) return jsonError("El cuerpo JSON no es válido.", 400);
  const parsed = profileUpdateSchema.safeParse(body.value);
  if (!parsed.success) {
    return jsonError(
      "Revisa tu nombre (2 a 80 caracteres) y los datos de contacto ingresados.",
      400,
    );
  }

  try {
    const updatedUser = await updateProfileName(user.id, parsed.data);
    if (!updatedUser) return jsonError("No se encontró la cuenta.", 404);
    return Response.json({ user: updatedUser });
  } catch (error) {
    if (error instanceof Error) {
      return jsonError(error.message, 400);
    }
    throw error;
  }
}
