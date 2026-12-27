import { registrationInputSchema } from "@/domain/auth";
import {
  EMAIL_VERIFY_TTL_MS,
  issueAuthToken,
  markUserEmailVerified,
} from "@/lib/auth-tokens";
import { readJsonBody, jsonError } from "@/lib/http";
import {
  isEmailVerificationRequired,
  sendVerificationEmail,
} from "@/lib/mailer";
import { createReaderAccount } from "@/lib/users";
import { createSession, hasSameOrigin } from "@/lib/session";
import { isPublicReadOnlyMode } from "@/lib/public-mode";

export const runtime = "nodejs";

function isDuplicateEmailError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (
    error.message.includes("UNIQUE constraint failed: users.email") ||
    ("code" in error && error.code === "ER_DUP_ENTRY")
  );
}

export async function POST(request: Request): Promise<Response> {
  if (isPublicReadOnlyMode()) {
    return jsonError("El registro no está disponible.", 404);
  }
  if (!hasSameOrigin(request)) {
    return jsonError("Solicitud de origen no permitido.", 403);
  }

  const body = await readJsonBody(request);
  if (!body.ok) return jsonError("El cuerpo JSON no es válido.", 400);
  const parsed = registrationInputSchema.safeParse(body.value);
  if (!parsed.success) {
    return jsonError(
      "Revisa nombre, correo y contraseña. La contraseña requiere al menos 12 caracteres.",
      400,
    );
  }

  let user;
  try {
    user = await createReaderAccount(parsed.data);
  } catch (error) {
    if (isDuplicateEmailError(error)) {
      return jsonError("No se pudo crear la cuenta con esos datos.", 409);
    }
    throw error;
  }

  if (isEmailVerificationRequired()) {
    const token = await issueAuthToken(
      user.id,
      "verify_email",
      EMAIL_VERIFY_TTL_MS,
    );
    await sendVerificationEmail(user.email, user.name, token);
    return Response.json(
      {
        user,
        verificationRequired: true,
        message:
          "Cuenta creada. Revisa tu correo electrónico para confirmar tu cuenta antes de iniciar sesión.",
      },
      { status: 201 },
    );
  }

  await markUserEmailVerified(user.id);
  await createSession(user.id);
  return Response.json({ user }, { status: 201 });
}
