import type { Metadata } from "next";
import { VerifyEmailClient } from "@/components/VerifyEmailClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Confirmar correo" };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <section className="auth-shell container">
      <p className="eyebrow">Seguridad de cuenta · IGP Noticias</p>
      <h1>Confirmar correo electrónico</h1>
      {token ? (
        <VerifyEmailClient token={token} />
      ) : (
        <p className="form-message form-message-error" role="alert">
          El enlace de verificación no contiene un token válido.
        </p>
      )}
      <p className="auth-switch">
        <a href="/login/">Ir a iniciar sesión →</a>
      </p>
    </section>
  );
}
