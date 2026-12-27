# Plan — 017 Verificación de correo y recuperación

1. Conservar UI ya implementada (toggle de ojo, consentimiento legal y `/forgot-password/`).
2. Crear migración MySQL `003-email-auth.sql` y actualización idempotente en SQLite (`email_verified_at`, `auth_tokens`).
3. Implementar `src/lib/mailer.ts` (SMTP con variables `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`) y tokens SHA-256 con expiración.
4. Conectar `/api/auth/register`, `/api/auth/login`, `/api/auth/verify-email`, `/api/auth/forgot-password` y `/api/auth/reset-password`.
5. Probar localmente con transporte de prueba y validar en staging con buzón real de Hostinger.

## Gates
- Requiere buzón y credenciales SMTP configuradas en hPanel antes de activar en producción.
- Rollback: revertir despliegue y mantener `email_verified_at` poblado para cuentas previas.
