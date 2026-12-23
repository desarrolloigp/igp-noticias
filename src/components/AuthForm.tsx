"use client";

import { useState, type FormEvent } from "react";
import { authResponseSchema } from "@/domain/auth";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegistration = mode === "register";
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const form = new FormData(event.currentTarget);
    const payload = {
      ...(isRegistration ? { name: String(form.get("name") ?? "") } : {}),
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    };

    let response: Response;
    try {
      response = await fetch(`/api/auth/${mode}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {
      setError("No se pudo conectar con el servidor local. Intenta de nuevo.");
      setSubmitting(false);
      return;
    }

    const parsed = authResponseSchema.safeParse(await response.json());
    if (!parsed.success) {
      setError("El servidor devolvió una respuesta no válida.");
      setSubmitting(false);
      return;
    }

    if (!response.ok || !parsed.data.user) {
      setError(parsed.data.error ?? "No se pudo completar la solicitud.");
      setSubmitting(false);
      return;
    }

    window.location.assign(
      !isRegistration && parsed.data.user.role !== "reader"
        ? "/admin/"
        : "/news/",
    );
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      {isRegistration && (
        <label>
          Nombre
          <input autoComplete="name" maxLength={80} minLength={2} name="name" required />
        </label>
      )}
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
      <label>
        Contraseña
        <input
          autoComplete={isRegistration ? "new-password" : "current-password"}
          maxLength={128}
          minLength={isRegistration ? 12 : 1}
          name="password"
          required
          type="password"
        />
        {isRegistration && (
          <span className="field-hint">Usa al menos 12 caracteres.</span>
        )}
      </label>
      {isRegistration && (
        <p className="role-notice">
          El registro crea una cuenta de lector. Un administrador asigna
          permisos editoriales.
        </p>
      )}
      {error && (
        <p className="form-message form-message-error" role="alert">
          {error}
        </p>
      )}
      <button className="button button-primary" disabled={submitting} type="submit">
        {submitting
          ? "Procesando..."
          : isRegistration
            ? "Crear cuenta"
            : "Iniciar sesión"}
      </button>
    </form>
  );
}
