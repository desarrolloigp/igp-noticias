import { loginInputSchema } from "@/domain/auth";
import { jsonError, readJsonBody } from "@/lib/http";
import { createSession, hasSameOrigin } from "@/lib/session";
import { isPublicReadOnlyMode } from "@/lib/public-mode";
import {
  checkCredentials,
  clearLoginFailures,
  isLoginLocked,
  recordLoginFailure,
} from "@/lib/users";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  if (isPublicReadOnlyMode()) {
    return jsonError("El acceso a cuentas no está disponible.", 404);
  }
  if (!hasSameOrigin(request)) {
    return jsonError("Solicitud de origen no permitido.", 403);
  }

  const body = await readJsonBody(request);
  if (!body.ok) return jsonError("El cuerpo JSON no es válido.", 400);
  const parsed = loginInputSchema.safeParse(body.value);
  if (!parsed.success) {
    return jsonError("Correo o contraseña incorrectos.", 400);
  }

  const { email, password } = parsed.data;
  if (await isLoginLocked(email)) {
    return Response.json(
      { error: "Demasiados intentos. Espera 15 minutos antes de volver a probar." },
      { status: 429, headers: { "Retry-After": "900" } },
    );
  }

  const user = await checkCredentials(email, password);
  if (!user) {
    const lockedUntil = await recordLoginFailure(email);
    if (lockedUntil) {
      return Response.json(
        { error: "Demasiados intentos. Espera 15 minutos antes de volver a probar." },
        { status: 429, headers: { "Retry-After": "900" } },
      );
    }
    return jsonError("Correo o contraseña incorrectos.", 401);
  }

  await clearLoginFailures(email);
  await createSession(user.id);
  return Response.json({ user });
}
