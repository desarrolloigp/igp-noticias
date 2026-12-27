"use client";

import { useState, type FormEvent } from "react";
import { authResponseSchema } from "@/domain/auth";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegistration = mode === "register";
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedLegal, setAcceptedLegal] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (isRegistration && !acceptedLegal) {
      setError(
        "Debes aceptar la Política de Privacidad y los Términos y Condiciones para crear tu cuenta.",
      );
      return;
    }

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
      setError("No se pudo conectar con el servidor. Intenta de nuevo.");
      setSubmitting(false);
      return;
    }

    const rawJson: unknown = await response.json();
    const parsed = authResponseSchema.safeParse(rawJson);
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

    if (
      isRegistration &&
      typeof rawJson === "object" &&
      rawJson !== null &&
      "verificationRequired" in rawJson &&
      rawJson.verificationRequired === true
    ) {
      setNotice(
        "message" in rawJson && typeof rawJson.message === "string"
          ? rawJson.message
          : "Cuenta creada. Revisa tu correo para confirmar tu cuenta.",
      );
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
        <div className="password-input-row" style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <input
            autoComplete={isRegistration ? "new-password" : "current-password"}
            maxLength={128}
            minLength={isRegistration ? 12 : 1}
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
            {showPassword ? (
              <svg aria-hidden="true" fill="none" height="18" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="18">
                <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-6.94" />
                <path d="M1 1l22 22" />
                <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-3.17 4.49" />
              </svg>
            ) : (
              <svg aria-hidden="true" fill="none" height="18" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="18">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
        {isRegistration && (
          <span className="field-hint">Usa al menos 12 caracteres.</span>
        )}
      </label>
      {!isRegistration && (
        <p className="field-hint">
          <a className="text-link" href="/forgot-password/">
            ¿Olvidaste tu contraseña?
          </a>
        </p>
      )}
      {isRegistration && (
        <>
          <label
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "flex-start",
              gap: "0.6rem",
              fontSize: "0.92rem",
            }}
          >
            <input
              checked={acceptedLegal}
              name="acceptLegal"
              onChange={(event) => setAcceptedLegal(event.currentTarget.checked)}
              required
              style={{ width: "auto", marginTop: "0.2rem" }}
              type="checkbox"
            />
            <span>
              Acepto la{" "}
              <a
                href="https://igpsoluciones.com/privacy/"
                rel="noopener noreferrer"
                target="_blank"
              >
                Política de Privacidad
              </a>{" "}
              y los{" "}
              <a
                href="https://igpsoluciones.com/terms/"
                rel="noopener noreferrer"
                target="_blank"
              >
                Términos y Condiciones
              </a>{" "}
              de IGP Soluciones.
            </span>
          </label>
          <p className="role-notice">
            El registro crea una cuenta de lector. Un administrador asigna
            permisos editoriales.
          </p>
        </>
      )}
      {error && (
        <p className="form-message form-message-error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="form-message form-message-success" role="status">
          {notice}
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
