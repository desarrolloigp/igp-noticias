"use client";

import { useState, type FormEvent } from "react";
import { z } from "zod";

const responseSchema = z.object({
  ok: z.boolean().optional(),
  message: z.string().optional(),
  error: z.string().optional(),
});

export function ForgotPasswordForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    setSubmitting(true);

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");

    try {
      const response = await fetch("/api/auth/forgot-password/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const parsed = responseSchema.safeParse(await response.json());
      if (!response.ok || !parsed.success) {
        setError(
          parsed.success
            ? parsed.data.error ?? "No se pudo procesar la solicitud."
            : "Respuesta inválida del servidor.",
        );
      } else {
        setMessage(
          parsed.data.message ??
            "Si el correo está registrado, recibirás instrucciones en breve.",
        );
      }
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={onSubmit}>
      <label>
        Correo electrónico
        <input
          autoComplete="email"
          maxLength={254}
          name="email"
          required
          type="email"
        />
      </label>
      {error && (
        <p className="form-message form-message-error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="form-message form-message-success" role="status">
          {message}
        </p>
      )}
      <button className="button button-primary" disabled={submitting} type="submit">
        {submitting ? "Enviando..." : "Enviar enlace de recuperación"}
      </button>
    </form>
  );
}
