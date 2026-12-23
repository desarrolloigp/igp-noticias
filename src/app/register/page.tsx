import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/session";
import { isPublicReadOnlyMode } from "@/lib/public-mode";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Crear cuenta" };

export default async function RegisterPage() {
  if (isPublicReadOnlyMode()) redirect("/news/");
  const user = await getCurrentUser();
  if (user) redirect(user.role === "reader" ? "/news/" : "/admin/");

  return (
    <section className="auth-shell container">
      <p className="eyebrow">Registro IGP Noticias</p>
      <h1>Crear cuenta</h1>
      <p className="page-intro">
        Crea tu cuenta para acceder al portal. Las cuentas nuevas tienen
        permiso de lectura; solo un administrador puede asignar permisos de
        edición.
      </p>
      <AuthForm mode="register" />
      <p className="auth-switch">
        ¿Ya tienes cuenta? <a href="/login/">Inicia sesión</a>
      </p>
    </section>
  );
}
