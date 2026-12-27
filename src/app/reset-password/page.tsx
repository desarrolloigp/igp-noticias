import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/ResetPasswordForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Restablecer contraseña" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <section className="auth-shell container">
      <p className="eyebrow">Seguridad de cuenta · IGP Noticias</p>
      <h1>Restablecer contraseña</h1>
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p className="form-message form-message-error" role="alert">
          El enlace de recuperación no contiene un token válido.
        </p>
      )}
      <p className="auth-switch">
        <a href="/login/">← Volver a iniciar sesión</a>
      </p>
    </section>
  );
}
