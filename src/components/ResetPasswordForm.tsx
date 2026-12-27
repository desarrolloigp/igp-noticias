"use client";

import { useState, type FormEvent } from "react";
import { z } from "zod";

const responseSchema = z.object({
  ok: z.boolean().optional(),
  message: z.string().optional(),
  error: z.string().optional(),
});

export function ResetPasswordForm({ token }: { token: string }) {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    setSubmitting(true);

    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");

    try {
      const response = await fetch("/api/auth/reset-password/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const parsed = responseSchema.safeParse(await response.json());
      if (!response.ok || !parsed.success || !parsed.data.ok) {
        setError(
          parsed.success
            ? parsed.data.error ?? "No se pudo restablecer la contraseña."
            : "Respuesta inválida del servidor.",
        );
      } else {
        setMessage(parsed.data.message ?? "Contraseña actualizada.");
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
        Nueva contraseña
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <input
            autoComplete="new-password"
            maxLength={128}
            minLength={12}
            name="password"
            required
            style={{ flex: 1 }}
            type={showPassword ? "text" : "password"}
          />
          <button
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={showPassword}
            className="button button-secondary"
            onClick={() => setShowPassword((current) => !current)}
            style={{ padding: "0.55rem 0.75rem", minWidth: "auto" }}
            type="button"
          >
            {showPassword ? "Ocultar" : "Ver"}
          </button>
        </div>
        <span className="field-hint">Usa al menos 12 caracteres.</span>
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
        {submitting ? "Actualizando..." : "Guardar nueva contraseña"}
      </button>
    </form>
  );
}
