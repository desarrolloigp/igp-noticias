# Plan — 020 Control de cambios integrales

Estado: APPROVED (Gate 2 aprobado).

## Stack y estrategia
Next.js 16.5.3 App Router, React, TypeScript, CSS global unificado, SQLite local y migración aditiva MySQL (`005-user-contact-fields.sql`). Validación 100 % en local (`http://127.0.0.1:4173`) antes de cualquier despliegue.

## Arquitectura por capa y agente
- **`@backend` (APIs, datos y migraciones):**
  - `src/app/api/market-quotes/route.ts`: proxy Finnhub (`SPY`, `QQQ`, `GLD`, `NVDA`) con caché 60 s, `FINNHUB_API_KEY` solo en servidor y fallback limpio.
  - `migrations/mysql/005-user-contact-fields.sql` + `src/lib/db.ts`: añade `contact_phone`, `contact_country` y `contact_consent_at` (nullables) en `users`.
  - `src/domain/auth.ts`, `src/lib/users.ts`, `src/app/api/profile/route.ts`: edición de datos personales de contacto en perfil con consentimiento explícito.
  - `src/app/api/admin/users/[id]/route.ts`: `PATCH` (editar usuario) y `DELETE` (eliminar usuario) con RBAC admin, Zod, same-origin y protección del último admin/auto-eliminación.
  - `src/domain/managed-article.ts`: relaja obligatoriedad de los 5 campos ocultos conservando columnas en BD; actualiza mensaje en `forgot-password/route.ts`.
- **`@frontend` (UX/UI, responsive y contenido):**
  - `IgpMotionShell.tsx` + `globals.css`: luz de cursor visible en todas las páginas con `requestAnimationFrame` y bajo costo GPU.
  - `IgpLandingClient.tsx`: cotizaciones en vivo (`/api/market-quotes` cada 60 s, `▲`/`▼`), modal simulador en portal (`document.body`, `z-index: 120` sobre header) y CTA asesor a `https://wa.me/59161794084`.
  - `SiteHeader.tsx`: sin hamburguesa; "Entrar con IGP" abre acceso/cuenta, botón destacado "Crear cuenta", más `Noticias` y `Estrategias` responsive (móvil/tablet/PC).
  - `SiteFooter.tsx`: retira `llms.txt` del footer visible (sigue activo en `/llms.txt` y cabecera `Link`).
  - `contact/page.tsx`, `terms/page.tsx`, `privacy/page.tsx`, `news/[slug]/page.tsx`, `strategies/[slug]/page.tsx`: canales oficiales, marco Colombia/Bolivia/LATAM y aviso legal recortado.
  - `ArticleManager.tsx`, `UserRoleManager.tsx`, `ProfileForm.tsx`: oculta 5 campos editoriales; habilita editar/eliminar usuarios y contacto personal en perfil.
- **`@devops`:** documentar `FINNHUB_API_KEY=` en `.env.example` (sin secretos).
- **`@appsec` y `@reviewer-qa` (solo lectura):** auditoría de seguridad/RBAC/cero secretos y validación con `docs:check`, `typecheck`, `npm test` y pruebas locales.
