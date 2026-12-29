# Tareas — Spec 017

- [x] Implementar toggle de contraseña y consentimiento legal en `AuthForm.tsx`.
- [x] Crear vista inicial `/forgot-password/`.
- [x] Crear migración `003-email-auth.sql` y esquema SQLite (`email_verified_at`, `auth_tokens`).
- [x] Implementar servicio SMTP (`src/lib/mailer.ts`) y emisión/consumo de tokens con hash SHA-256 (`src/lib/auth-tokens.ts`).
- [x] Exigir verificación de correo en login para cuentas nuevas y habilitar `/verify-email/` y `/reset-password/`.
- [x] Añadir pruebas automatizadas locales (`tests/email-auth-and-agent-ready.test.ts`).
- [x] Validar con SMTP real en `noticias.igpsoluciones.com` (`notificacion@no-reply.igpsoluciones.com`).

## Estado
Completa y validada en vivo en `noticias.igpsoluciones.com` (2026-12-27). Registro con verificación obligatoria y recuperación de contraseña verificados end-to-end.
