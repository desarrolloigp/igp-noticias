"use client";

import { useState } from "react";

export function SignOutButton() {
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function signOut() {
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/logout/", { method: "POST" });
      if (!response.ok) {
        setError("No se pudo cerrar la sesión. Intenta de nuevo.");
        setSubmitting(false);
        return;
      }
      window.location.assign("/news/");
    } catch {
      setError("No se pudo conectar con el servidor local.");
      setSubmitting(false);
    }
  }

  return (
    <span className="sign-out-wrap">
      <button className="header-action" disabled={submitting} onClick={signOut} type="button">
        {submitting ? "Saliendo..." : "Cerrar sesión"}
      </button>
      {error && <span role="alert">{error}</span>}
    </span>
  );
}
