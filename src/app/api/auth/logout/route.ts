import { jsonError } from "@/lib/http";
import { clearSession, hasSameOrigin } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  if (!hasSameOrigin(request)) {
    return jsonError("Solicitud de origen no permitido.", 403);
  }

  await clearSession();
  return Response.json({ ok: true });
}
