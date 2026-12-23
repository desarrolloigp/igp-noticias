import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/session";
import { isPublicReadOnlyMode } from "@/lib/public-mode";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Iniciar sesión" };

export default async function LoginPage() {
  if (isPublicReadOnlyMode()) redirect("/news/");
  const user = await getCurrentUser();
  if (user) redirect(user.role === "reader" ? "/news/" : "/admin/");

  return (
    <section className="auth-shell container">
      <p className="eyebrow">Acceso editorial IGP</p>
      <h1>Iniciar sesión</h1>
      <p className="page-intro">
        Entra a tu cuenta para consultar el portal o gestionar borradores
        según tu rol.
      </p>
      <AuthForm mode="login" />
      <p className="auth-switch">
        ¿Aún no tienes cuenta? <a href="/register/">Regístrate</a>
      </p>
    </section>
  );
}
