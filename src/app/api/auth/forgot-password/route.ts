import { z } from "zod";
import { issueAuthToken, PASSWORD_RESET_TTL_MS } from "@/lib/auth-tokens";
import { jsonError, readJsonBody } from "@/lib/http";
import { sendPasswordResetEmail } from "@/lib/mailer";
import { isPublicReadOnlyMode } from "@/lib/public-mode";
import { hasSameOrigin } from "@/lib/session";
import { findUserByEmail } from "@/lib/users";

export const runtime = "nodejs";

const forgotSchema = z
  .object({
    email: z.string().trim().toLowerCase().email().max(254),
  })
  .strict();

export async function POST(request: Request): Promise<Response> {
  if (isPublicReadOnlyMode()) {
    return jsonError("La recuperación no está disponible.", 404);
  }
  if (!hasSameOrigin(request)) {
    return jsonError("Solicitud de origen no permitido.", 403);
  }

  const body = await readJsonBody(request);
  if (!body.ok) return jsonError("El cuerpo JSON no es válido.", 400);
  const parsed = forgotSchema.safeParse(body.value);
  if (!parsed.success) {
    return jsonError("Ingresa un correo electrónico válido.", 400);
  }

  const user = await findUserByEmail(parsed.data.email);
  if (user) {
    const token = await issueAuthToken(
      user.id,
      "reset_password",
      PASSWORD_RESET_TTL_MS,
    );
    await sendPasswordResetEmail(user.email, user.name, token);
  }

  return Response.json({
    ok: true,
    message:
      "Si tu correo coincide con una cuenta registrada, te enviaremos en unos minutos un enlace seguro para crear una nueva contraseña. Revisa también tu carpeta de spam o correo no deseado.",
  });
}
