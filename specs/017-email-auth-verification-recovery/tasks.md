# Tareas — Spec 017

- [x] Implementar toggle de contraseña y consentimiento legal en `AuthForm.tsx`.
- [x] Crear vista inicial `/forgot-password/`.
- [x] Crear migración `003-email-auth.sql` y esquema SQLite (`email_verified_at`, `auth_tokens`).
- [x] Implementar servicio SMTP (`src/lib/mailer.ts`) y emisión/consumo de tokens con hash SHA-256 (`src/lib/auth-tokens.ts`).
- [x] Exigir verificación de correo en login para cuentas nuevas y habilitar `/verify-email/` y `/reset-password/`.
- [x] Añadir pruebas automatizadas locales (`tests/email-auth-and-agent-ready.test.ts`).
- [ ] Validar con SMTP real en `noticias.igpsoluciones.com`.

## Estado
Implementada y verificada en local (2026-12-26). Pendiente configurar credenciales `SMTP_*` en Hostinger y probar envío real en staging.
