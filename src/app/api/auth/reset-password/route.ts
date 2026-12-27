import { z } from "zod";
import { consumePasswordResetToken } from "@/lib/auth-tokens";
import { jsonError, readJsonBody } from "@/lib/http";
import { isPublicReadOnlyMode } from "@/lib/public-mode";
import { hasSameOrigin } from "@/lib/session";

export const runtime = "nodejs";

const resetSchema = z
  .object({
    token: z.string().trim().min(10).max(128),
    password: z.string().min(12).max(128),
  })
  .strict();

export async function POST(request: Request): Promise<Response> {
  if (isPublicReadOnlyMode()) {
    return jsonError("El restablecimiento no está disponible.", 404);
  }
  if (!hasSameOrigin(request)) {
    return jsonError("Solicitud de origen no permitido.", 403);
  }

  const body = await readJsonBody(request);
  if (!body.ok) return jsonError("El cuerpo JSON no es válido.", 400);
  const parsed = resetSchema.safeParse(body.value);
  if (!parsed.success) {
    return jsonError(
      "Revisa el enlace y usa una nueva contraseña de al menos 12 caracteres.",
      400,
    );
  }

  const result = await consumePasswordResetToken(
    parsed.data.token,
    parsed.data.password,
  );
  if (!result.ok) return jsonError(result.error, 400);

  return Response.json({
    ok: true,
    message:
      "Contraseña actualizada y sesiones anteriores cerradas. Ya puedes iniciar sesión.",
  });
}
