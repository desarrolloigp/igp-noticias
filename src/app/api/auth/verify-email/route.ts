import { z } from "zod";
import { consumeEmailVerificationToken } from "@/lib/auth-tokens";
import { jsonError, readJsonBody } from "@/lib/http";
import { isPublicReadOnlyMode } from "@/lib/public-mode";
import { hasSameOrigin } from "@/lib/session";

export const runtime = "nodejs";

const verifySchema = z.object({ token: z.string().trim().min(10).max(128) }).strict();

export async function POST(request: Request): Promise<Response> {
  if (isPublicReadOnlyMode()) {
    return jsonError("La verificación no está disponible.", 404);
  }
  if (!hasSameOrigin(request)) {
    return jsonError("Solicitud de origen no permitido.", 403);
  }

  const body = await readJsonBody(request);
  if (!body.ok) return jsonError("El cuerpo JSON no es válido.", 400);
  const parsed = verifySchema.safeParse(body.value);
  if (!parsed.success) {
    return jsonError("El enlace de verificación no es válido.", 400);
  }

  const result = await consumeEmailVerificationToken(parsed.data.token);
  if (!result.ok) return jsonError(result.error, 400);

  return Response.json({
    ok: true,
    message: "Correo confirmado correctamente. Ya puedes iniciar sesión.",
  });
}
