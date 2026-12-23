import { getCurrentUser } from "@/lib/session";

export const runtime = "nodejs";

export async function GET(): Promise<Response> {
  const user = await getCurrentUser();
  return Response.json({ user });
}
