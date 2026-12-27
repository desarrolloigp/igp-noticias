"use client";

import { useEffect, useState } from "react";
import { z } from "zod";

const verifyResponseSchema = z.object({
  ok: z.boolean().optional(),
  message: z.string().optional(),
  error: z.string().optional(),
});

export function VerifyEmailClient({ token }: { token: string }) {
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [message, setMessage] = useState("Verificando tu correo electrónico...");

  useEffect(() => {
    let active = true;
    async function verify() {
      try {
        const response = await fetch("/api/auth/verify-email/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const parsed = verifyResponseSchema.safeParse(await response.json());
        if (!active) return;
        if (response.ok && parsed.success && parsed.data.ok) {
          setStatus("ok");
          setMessage(
            parsed.data.message ?? "Correo confirmado. Ya puedes iniciar sesión.",
          );
        } else {
          setStatus("error");
          setMessage(
            parsed.success
              ? parsed.data.error ?? "No se pudo confirmar tu correo."
              : "Respuesta inválida del servidor.",
          );
        }
      } catch {
        if (!active) return;
        setStatus("error");
        setMessage("No se pudo conectar con el servidor.");
      }
    }
    void verify();
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <p
      className={
        status === "error"
          ? "form-message form-message-error"
          : "form-message form-message-success"
      }
      role={status === "error" ? "alert" : "status"}
    >
      {message}
    </p>
  );
}
