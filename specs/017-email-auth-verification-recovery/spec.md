# 017 — Verificación de correo y recuperación de contraseña
Estado: aprobada / en implementación (Fase A del plan 2026-12-26).

## Objetivo
Habilitar confirmación obligatoria por correo para cuentas nuevas, recuperación de contraseña segura vía SMTP y mejoras de UX/consentimiento legal en autenticación.

## Alcance
- Toggle de previsualización de contraseña (ícono de ojo) en `/login/` y `/register/`.
- Consentimiento obligatorio en `/register/` enlazado a `igpsoluciones.com/privacy/` y `igpsoluciones.com/terms/`.
- Migración `003-email-auth.sql` (`email_verified_at` en `users` y tabla `auth_tokens` con hash SHA-256 y expiración).
- Flujos `/verify-email/` y `/forgot-password/` + `/reset-password/` usando SMTP de Hostinger (`MX`/`SPF`/`DKIM`/`DMARC` ya verificados en DNS).

## Restricciones
- Nunca guardar tokens en texto claro ni exponer secretos SMTP en cliente o repositorio.
- Cuentas existentes antes de la migración se marcan como verificadas para no bloquear al admin actual.
- Restablecer contraseña invalida sesiones previas y usa scrypt.

## Aceptación
- [x] Toggle de contraseña y consentimiento legal funcionando en `/login/` y `/register/`.
- [ ] Migración `003-email-auth.sql` y soporte SQLite/MySQL con pruebas automatizadas.
- [ ] Registro envía enlace de confirmación y bloquea login hasta verificar correo.
- [ ] Recuperación de contraseña funciona end-to-end con SMTP en Hostinger.
