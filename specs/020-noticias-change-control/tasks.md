# Tareas — 020 Control de cambios integrales

Estado: APPROVED y completadas (2026-12-29).

## Fase 1 — Backend, migración y APIs (`@backend`, `@devops`)
- [x] T-01 | `@backend` | Crear `/api/market-quotes` (proxy Finnhub server-side con caché 60 s y fallback seguro) y documentar `FINNHUB_API_KEY=` en `.env.example` (`@devops`).
- [x] T-02 | `@backend` | Crear migración `005-user-contact-fields.sql` + migración SQLite (`contact_phone`, `contact_country`, `contact_consent_at` en `users`).
- [x] T-03 | `@backend` | Ampliar `src/domain/auth.ts`, `src/lib/users.ts` y `/api/profile` para editar datos de contacto con consentimiento de privacidad.
- [x] T-04 | `@backend` | Crear `/api/admin/users/[id]` (`PATCH` editar usuario y `DELETE` eliminar usuario) con RBAC admin, Zod, same-origin y protección de último admin/auto-eliminación.
- [x] T-05 | `@backend` | Relajar obligatoriedad de los 5 campos ocultos en `src/domain/managed-article.ts` y mejorar mensaje en `/api/auth/forgot-password` (sin mencionar "SMTP").

## Fase 2 — UX global, portada y cabecera (`@frontend`)
- [x] T-06 | `@frontend` | Corregir luz del cursor en todas las páginas (`IgpMotionShell.tsx`, `globals.css`) con `requestAnimationFrame` y bajo costo GPU.
- [x] T-07 | `@frontend` | Conectar `IgpLandingClient.tsx` a `/api/market-quotes` (cada 60 s, `▲`/`▼`), montar modal simulador en portal sobre el header (`z-index: 120`) y apuntar "Hablar con un Asesor" a `https://wa.me/59161794084`.
- [x] T-08 | `@frontend` | Cabecera en `SiteHeader.tsx`: sin hamburguesa para visitantes ("Entrar con IGP" + "Crear cuenta" + `Noticias` + `Estrategias`) y menú hamburguesa exclusivo para usuarios con sesión (`Mi perfil`, `Panel editorial`, `Usuarios`, `Cerrar sesión`).
- [x] T-09 | `@frontend` | Retirar `llms.txt` visible de `SiteFooter.tsx` (manteniendo `/llms.txt` y cabecera `Link`) y verificar botón directo Telegram sin texto provisional.

## Fase 3 — Contacto, Legal LATAM y Paneles (`@frontend`)
- [x] T-10 | `@frontend` | Actualizar `/contact/` (WhatsApp `+591 61794084`, Instagram, Facebook), `/terms/` y `/privacy/` (Colombia, Bolivia y LATAM), y aviso legal recortado en `/news/[slug]` y `/strategies/[slug]`.
- [x] T-11 | `@frontend` | Ocultar los 5 campos no aplicables en `ArticleManager.tsx`; añadir editar/eliminar usuarios en `UserRoleManager.tsx` y contacto personal con privacidad en `ProfileForm.tsx`.

## Fase 4 — Pruebas, Auditoría AppSec y QA local (`@appsec`, `@reviewer-qa`, `@architect-sdd`)
- [x] T-12 | `@backend` / `@reviewer-qa` | Actualizar y añadir pruebas unitarias (edición/borrado usuarios, contacto perfil, market-quotes, editorial) y ejecutar `npm run docs:check`, `npm run typecheck` y `npm test`.
- [x] T-13 | `@appsec` / `@architect-sdd` | Auditoría solo lectura (RBAC, cero secretos, consentimiento privacidad), registrar Spec 020 en `specs/README.md` y entregar reporte final obligatorio.
