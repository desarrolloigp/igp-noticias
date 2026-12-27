import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Recuperar contraseña",
};

export default function ForgotPasswordPage() {
  return (
    <section className="auth-shell container">
      <p className="eyebrow">Seguridad de cuenta · IGP Noticias</p>
      <h1>Recuperar contraseña</h1>
      <p className="page-intro">
        Ingresa tu correo electrónico registrado para recibir un enlace seguro
        de restablecimiento (válido por 1 hora).
      </p>
      <ForgotPasswordForm />
      <p className="auth-switch">
        <a href="/login/">← Volver a iniciar sesión</a>
      </p>
    </section>
  );
}
